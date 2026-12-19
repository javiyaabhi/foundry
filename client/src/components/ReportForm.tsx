import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, LoaderCircle, PackagePlus, Pencil } from 'lucide-react';
import { z } from 'zod';
import type { Report, ReportInput, ReportType } from '../api/reports';

const formSchema = z.object({
  itemName: z.string().trim().min(2, 'Add at least 2 characters.').max(100, 'Keep the name under 100 characters.'),
  reportType: z.enum(['lost', 'found']),
  location: z.string().trim().min(2, 'Add at least 2 characters.').max(120, 'Keep the location under 120 characters.'),
  date: z.string()
    .min(1, 'Choose when it was lost or found.')
    .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Choose a valid date and time.')
    .refine((value) => new Date(value).getTime() <= Date.now(), 'Date and time cannot be in the future.'),
  contactPhone: z.union([
    z.literal(''),
    z.string().trim().max(25).regex(/^\+?[0-9][0-9\s()-]{6,23}$/, 'Enter a valid phone number.'),
  ]).optional().transform((value) => value || undefined),
  description: z.string().trim().min(5, 'Add a little more detail (at least 5 characters).').max(500, 'Keep the description under 500 characters.'),
});

type FieldErrors = Partial<Record<keyof ReportInput, string>>;
type Props = {
  initialReport?: Report | null;
  onSubmit: (input: ReportInput, reportId?: string) => Promise<void>;
  onCancel?: () => void;
};

function toLocalDateTime(value: string | Date = new Date()) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function emptyValues(): ReportInput {
  return { itemName: '', reportType: 'lost', location: '', date: toLocalDateTime(), contactPhone: '', description: '' };
}

export default function ReportForm({ initialReport, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<ReportInput>(() => initialReport
    ? { ...initialReport, contactPhone: initialReport.contactPhone ?? '', date: toLocalDateTime(initialReport.date) }
    : emptyValues());
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  function update<K extends keyof ReportInput>(key: K, value: ReportInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = formSchema.safeParse(values);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(result.data, initialReport?._id);
      setValues(emptyValues());
      setErrors({});
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : 'Could not save your report.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-panel" aria-labelledby="form-title">
      <div className="panel-heading">
        <div className="icon-tile">{initialReport ? <Pencil size={18} strokeWidth={1.8} /> : <PackagePlus size={19} strokeWidth={1.8} />}</div>
        <div><p className="eyebrow">{initialReport ? 'Update report details' : 'Help your campus'}</p><h2 id="form-title">{initialReport ? 'Edit report' : 'Post a report'}</h2></div>
      </div>
      <form className="report-form" onSubmit={submit} noValidate>
        <fieldset className="type-picker">
          <legend>I'm reporting an item</legend>
          {(['lost', 'found'] as ReportType[]).map((type) => (
            <button key={type} type="button" className={`type-option ${type} ${values.reportType === type ? 'selected' : ''}`} onClick={() => update('reportType', type)} aria-pressed={values.reportType === type}>
              <span className="radio-dot">{values.reportType === type && <Check size={11} />}</span>
              <span>{type === 'lost' ? 'I lost something' : 'I found something'}</span>
            </button>
          ))}
        </fieldset>
        <label className="field">
          <span>Item name</span>
          <input value={values.itemName} onChange={(event) => update('itemName', event.target.value)} placeholder="e.g. Blue water bottle" maxLength={100} aria-invalid={Boolean(errors.itemName)} />
          {errors.itemName && <small className="field-error">{errors.itemName}</small>}
        </label>
        <div className="field-row">
          <label className="field">
            <span>Where?</span>
            <input value={values.location} onChange={(event) => update('location', event.target.value)} placeholder="e.g. Main library" maxLength={120} aria-invalid={Boolean(errors.location)} />
            {errors.location && <small className="field-error">{errors.location}</small>}
          </label>
          <label className="field">
            <span>Date and time</span>
            <input type="datetime-local" value={values.date} max={toLocalDateTime()} onChange={(event) => update('date', event.target.value)} aria-invalid={Boolean(errors.date)} />
            {errors.date && <small className="field-error">{errors.date}</small>}
          </label>
        </div>
        <label className="field">
          <span>Phone number <em>Optional · visible to anyone on the board</em></span>
          <input type="tel" value={values.contactPhone ?? ''} onChange={(event) => update('contactPhone', event.target.value)} placeholder="+1 (555) 123-4567" maxLength={25} aria-invalid={Boolean(errors.contactPhone)} />
          {errors.contactPhone && <small className="field-error">{errors.contactPhone}</small>}
        </label>
        <label className="field">
          <span>Description <em>Color, brand, or other identifying details</em></span>
          <textarea value={values.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a few details that might help identify it..." rows={3} maxLength={500} aria-invalid={Boolean(errors.description)} />
          {errors.description && <small className="field-error">{errors.description}</small>}
          <small className="character-count">{values.description.length}/500</small>
        </label>
        <button className="submit-button" type="submit" disabled={submitting}>
          {submitting
            ? <><LoaderCircle size={16} className="spin" /> {initialReport ? 'Updating…' : 'Posting…'}</>
            : <>{initialReport ? 'Save changes' : 'Post to the board'} <ArrowUpRight size={17} /></>}
        </button>
        {initialReport && <button className="form-cancel-button" type="button" onClick={onCancel} disabled={submitting}>Cancel editing</button>}
        {submitError && <p className="field-error" role="alert">{submitError}</p>}
      </form>
      <p className="privacy-note"><span className="privacy-dot" /> Your report is visible to the campus community</p>
    </section>
  );
}
