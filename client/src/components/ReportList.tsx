import { useEffect, useRef } from 'react';
import { CalendarDays, MapPin, Pencil, Phone, Search, Trash2 } from 'lucide-react';
import type { Report, ReportType } from '../api/reports';

type Props = {
  reports: Report[];
  loading: boolean;
  error: string;
  search: string;
  type: 'all' | ReportType;
  dateFrom: string;
  dateTo: string;
  view: 'cards' | 'table';
  onSearch: (value: string) => void;
  onType: (value: 'all' | ReportType) => void;
  onDateFrom: (value: string) => void;
  onDateTo: (value: string) => void;
  onView: (value: 'cards' | 'table') => void;
  onEdit: (report: Report) => void;
  onDelete: (report: Report) => void;
};

function formattedDateTime(value: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function phoneLink(phone: string) {
  return phone.replace(/[^\d+]/g, '');
}

export default function ReportList({ reports, loading, error, search, type, dateFrom, dateTo, view, onSearch, onType, onDateFrom, onDateTo, onView, onEdit, onDelete }: Props) {
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  return (
    <section className="board" aria-labelledby="board-title">
      <div className="board-title-row">
        <div><p className="eyebrow">Community board</p><h2 id="board-title">Recently reported</h2></div>
        <span className="report-count"><strong>{loading ? '—' : reports.length}</strong> {reports.length === 1 ? 'report' : 'reports'}</span>
      </div>
      <div className="toolbar">
        <label className="search-box">
          <Search size={17} />
          <input ref={searchRef} value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search names, details, location, date…" aria-label="Search reports" />
          <kbd>/</kbd>
          {search && <button className="clear-search" type="button" onClick={() => onSearch('')} aria-label="Clear search">×</button>}
        </label>
        <div className="date-filter-row">
          <label>From <input type="date" value={dateFrom} max={dateTo || new Date().toISOString().slice(0, 10)} onChange={(event) => onDateFrom(event.target.value)} aria-label="Filter from date" /></label>
          <label>To <input type="date" value={dateTo} min={dateFrom || undefined} max={new Date().toISOString().slice(0, 10)} onChange={(event) => onDateTo(event.target.value)} aria-label="Filter to date" /></label>
          {(dateFrom || dateTo) && <button type="button" className="clear-date-filter" onClick={() => { onDateFrom(''); onDateTo(''); }}>Clear dates</button>}
        </div>
        <div className="toolbar-bottom">
          <div className="filter-tabs" aria-label="Filter reports">
            {(['all', 'lost', 'found'] as const).map((filter) => (
              <button key={filter} type="button" className={type === filter ? 'active' : ''} onClick={() => onType(filter)} aria-pressed={type === filter}>{filter[0].toUpperCase() + filter.slice(1)}</button>
            ))}
          </div>
          <div className="view-switch" aria-label="Display mode">
            <button type="button" className={view === 'cards' ? 'active' : ''} onClick={() => onView('cards')} aria-pressed={view === 'cards'}>Cards</button>
            <button type="button" className={view === 'table' ? 'active' : ''} onClick={() => onView('table')} aria-pressed={view === 'table'}>Table</button>
          </div>
        </div>
      </div>
      {error && <div className="inline-error" role="alert">{error}</div>}
      {loading ? (
        <div className={`report-grid ${view}`} aria-label="Loading reports">{[0, 1, 2].map((item) => <div className="skeleton-card" key={item}><span /><span /><span /><span /></div>)}</div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Search size={22} /></div>
          <h3>{search || type !== 'all' || dateFrom || dateTo ? 'No matching reports' : 'A little too quiet here'}</h3>
          <p>{search || type !== 'all' || dateFrom || dateTo ? 'Try another search or filter, or be the first to post.' : 'No reports yet. If something is missing, let the community know.'}</p>
        </div>
      ) : view === 'cards' ? (
        <div className="report-grid">
          {reports.map((report) => <article className={`report-card ${report.reportType}`} key={report._id}>
            <div className="card-topline"><span className={`status-badge ${report.reportType}`}><i />{report.reportType === 'lost' ? 'Lost item' : 'Found item'}</span><div className="card-actions"><button className="edit-button" onClick={() => onEdit(report)} aria-label={`Edit ${report.itemName}`} title="Edit report"><Pencil size={15} /></button><button className="delete-button" onClick={() => onDelete(report)} aria-label={`Delete ${report.itemName}`} title="Remove report"><Trash2 size={16} /></button></div></div>
            <h3>{report.itemName}</h3>
            <p className="card-description">{report.description}</p>
            <div className="card-meta"><span><MapPin size={14} />{report.location}</span><span><CalendarDays size={14} />{formattedDateTime(report.date)}</span></div>
            <div className="report-contact">{report.contactPhone
              ? <a className="contact-link" href={`tel:${phoneLink(report.contactPhone)}`} aria-label={`Call reporter at ${report.contactPhone}`}><Phone size={13} />Call reporter</a>
              : <span>No phone shared</span>}</div>
            <p className="updated-label">Updated {formattedDateTime(report.updatedAt)}</p>
          </article>)}
        </div>
      ) : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Item</th><th>Status</th><th>Location</th><th>Date &amp; time</th><th>Contact</th><th>Last updated</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{reports.map((report) => <tr key={report._id}>
              <td><strong>{report.itemName}</strong><small>{report.description}</small></td>
              <td><span className={`status-badge ${report.reportType}`}><i />{report.reportType === 'lost' ? 'Lost' : 'Found'}</span></td>
              <td>{report.location}</td><td>{formattedDateTime(report.date)}</td>
              <td>{report.contactPhone
                ? <a className="contact-link" href={`tel:${phoneLink(report.contactPhone)}`} aria-label={`Call reporter at ${report.contactPhone}`}><Phone size={13} />Call</a>
                : '—'}</td>
              <td>{formattedDateTime(report.updatedAt)}</td>
              <td><div className="card-actions"><button className="edit-button" onClick={() => onEdit(report)} aria-label={`Edit ${report.itemName}`} title="Edit report"><Pencil size={15} /></button><button className="delete-button" onClick={() => onDelete(report)} aria-label={`Delete ${report.itemName}`} title="Remove report"><Trash2 size={16} /></button></div></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
      {!loading && reports.length > 0 && <p className="board-footnote">Showing {reports.length} {reports.length === 1 ? 'report' : 'reports'} · Newest first</p>}
    </section>
  );
}
