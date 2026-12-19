import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, CircleHelp, Compass, Heart, LoaderCircle, Search, X } from 'lucide-react';
import { isDemoMode, type Report, type ReportInput, type ReportType } from './api/reports';
import { createReport, deleteReport, listReports, updateReport } from './api/reports';
import ReportForm from './components/ReportForm';
import ReportList from './components/ReportList';
import './demo.css';
import './report-actions.css';

type Toast = { id: number; message: string; kind: 'success' | 'error' };

export default function App() {
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [type, setType] = useState<'all' | ReportType>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [view, setView] = useState<'cards' | 'table'>('cards');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState<Report | null>(null);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const toastId = useRef(0);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const deletingRef = useRef(deleting);
  deletingRef.current = deleting;

  const notify = useCallback((message: string, kind: Toast['kind'] = 'success') => {
    const id = ++toastId.current;
    setToasts((current) => [...current, { id, message, kind }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3600);
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    if (editingReport) document.getElementById('post-report')?.scrollIntoView?.({ block: 'start' });
  }, [editingReport]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listReports(debouncedSearch, type, dateFrom, dateTo)
      .then((data) => { if (active) { setReports(data); setError(''); } })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load reports.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [debouncedSearch, type, dateFrom, dateTo, refresh]);

  async function submitReport(input: ReportInput, reportId?: string) {
    try {
      if (reportId) {
        const updated = await updateReport(reportId, input);
        setReports((current) => current.map((report) => report._id === reportId ? updated : report));
        notify('Your report has been updated.');
        setEditingReport(null);
      } else {
        await createReport(input);
        notify('Your report is on the board. Thanks for helping!');
      }
      setSearch('');
      setDebouncedSearch('');
      setType('all');
      setDateFrom('');
      setDateTo('');
      setRefresh((current) => current + 1);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : 'Could not post your report.', 'error');
      throw cause;
    }
  }

  function startEditing(report: Report) {
    setEditingReport(report);
  }

  async function removeReport() {
    if (!confirming) return;
    setDeleting(true);
    try {
      await deleteReport(confirming._id);
      setReports((current) => current.filter((report) => report._id !== confirming._id));
      notify('Report removed from the board.');
      setConfirming(null);
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : 'Could not remove the report.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  useEffect(() => {
    if (!confirming) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    cancelButtonRef.current?.focus();
    function handleModalKeys(event: KeyboardEvent) {
      if (event.key === 'Escape' && !deletingRef.current) {
        setConfirming(null);
        return;
      }
      if (event.key !== 'Tab') return;
      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.confirm-modal button:not([disabled])'));
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    window.addEventListener('keydown', handleModalKeys);
    return () => {
      window.removeEventListener('keydown', handleModalKeys);
      previousFocus?.focus();
    };
  }, [confirming]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Foundry home"><span className="brand-mark"><Compass size={21} strokeWidth={1.8} /></span><span>foundry<span className="brand-period">.</span></span></a>
        <nav className="header-links" aria-label="Main navigation"><a href="#board">The board</a><a href="#how-it-works">How it works</a><span className="campus-label"><span /> Campus community</span></nav>
        <a className="header-cta" href="#post-report">Post a report <span>↗</span></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="live-dot" /> A little help goes a long way</div>
            <h1>Lost something?<br /><em>Found something?</em></h1>
            <p className="hero-description">Good things find their way back. Connect with your campus community and help reunite people with the things they thought were gone.</p>
            <div className="hero-actions"><a className="primary-link" href="#board">Browse the board <span>↓</span></a><span className="hero-note"><Heart size={14} /> Built for campus, by campus</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="sun-disc" />
            <div className="floating-card card-back"><span className="mini-label">FOUND · TODAY</span><strong>Someone's keys</strong><span className="mini-location">↗ Student Centre</span></div>
            <div className="floating-card card-front"><span className="item-illustration">⌁</span><span className="mini-label">LOST · YESTERDAY</span><strong>Green notebook</strong><span className="mini-location">↗ Arts Building</span></div>
            <div className="art-sticker"><span>Good finds<br />happen here</span><span className="sticker-star">✳</span></div>
          </div>
          <div className="hero-bottomline"><span>01 — A community-powered lost &amp; found</span><span>Made for the things that matter</span></div>
        </section>

        <section className="content-layout" id="board">
          <div className="board-column">{isDemoMode && <p className="demo-notice">Demo board · Sample reports · Changes reset when you refresh</p>}<ReportList reports={reports} loading={loading} error={error} search={search} type={type} dateFrom={dateFrom} dateTo={dateTo} view={view} onSearch={setSearch} onType={setType} onDateFrom={setDateFrom} onDateTo={setDateTo} onView={setView} onEdit={startEditing} onDelete={setConfirming} /></div>
          <aside className="sidebar" id="post-report"><ReportForm key={editingReport?._id ?? 'new'} initialReport={editingReport} onSubmit={submitReport} onCancel={() => setEditingReport(null)} />
            <div className="sidebar-tip"><div className="tip-icon"><CircleHelp size={17} /></div><div><strong>A small tip</strong><p>A specific location and a few details make all the difference. Keep personal contact info private.</p></div></div>
            <div className="sidebar-note"><span>Made with care</span><span>for the campus community <Heart size={12} fill="currentColor" /></span></div>
          </aside>
        </section>
        <section className="how-section" id="how-it-works"><div className="how-title"><p className="eyebrow">Simple as it should be</p><h2>One campus.<br /><em>Many helping hands.</em></h2></div><div className="how-steps"><article><span>01</span><Search size={21} /><h3>Look around</h3><p>Search recent reports or filter by lost and found to see if your item is already here.</p></article><article><span>02</span><Check size={21} /><h3>Share the details</h3><p>Post what went missing or what you picked up. A few useful details go a long way.</p></article><article><span>03</span><Heart size={21} /><h3>Find its way home</h3><p>When an item is reunited with its owner, remove the report and keep the board fresh.</p></article></div></section>
      </main>
      <footer className="site-footer"><a className="brand" href="#"><span className="brand-mark"><Compass size={19} /></span><span>foundry<span className="brand-period">.</span></span></a><p>A little more care, a little less lost.</p><span>© {new Date().getFullYear()} · Campus community board</span></footer>

      {confirming && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) setConfirming(null); }}>
        <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description">
          <button className="modal-close" type="button" onClick={() => setConfirming(null)} aria-label="Close dialog" disabled={deleting}><X size={18} /></button>
          <div className="modal-icon"><Trash2Icon /></div><p className="eyebrow">Remove a report</p><h2 id="confirm-title">Are you sure?</h2><p id="confirm-description">This will remove <strong>{confirming.itemName}</strong> from the campus board. This action can't be undone.</p>
          <div className="modal-actions"><button ref={cancelButtonRef} type="button" className="cancel-button" onClick={() => setConfirming(null)} disabled={deleting}>Keep report</button><button type="button" className="confirm-delete" onClick={removeReport} disabled={deleting}>{deleting ? <><LoaderCircle size={15} className="spin" /> Removing…</> : <><Trash2Icon /> Remove report</>}</button></div>
        </section>
      </div>}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">{toasts.map((toast) => <div className={`toast ${toast.kind}`} key={toast.id}><span>{toast.kind === 'success' ? <Check size={16} /> : <CircleHelp size={16} />}</span>{toast.message}<button onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))} aria-label="Dismiss notification"><X size={15} /></button></div>)}</div>
    </div>
  );
}

function Trash2Icon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6" /></svg>;
}
