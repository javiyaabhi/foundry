import { createDemoReport, deleteDemoReport, listDemoReports, updateDemoReport } from './demoReports';

export type ReportType = 'lost' | 'found';
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

export interface Report {
  _id: string;
  itemName: string;
  reportType: ReportType;
  location: string;
  date: string;
  description: string;
  contactPhone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReportInput {
  itemName: string;
  reportType: ReportType;
  location: string;
  date: string;
  description: string;
  contactPhone?: string;
}

function serializeReportInput(input: ReportInput): ReportInput {
  const date = new Date(input.date);
  if (Number.isNaN(date.getTime())) throw new Error('Choose a valid date and time.');
  return { ...input, date: date.toISOString(), contactPhone: input.contactPhone?.trim() || undefined };
}

interface ApiError {
  success: false;
  error: { code: string; message: string; details?: unknown };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body: T | ApiError = await response.json();
  if (!response.ok) {
    const error = body as ApiError;
    throw new Error(error.error?.message ?? 'Something went wrong. Please try again.');
  }
  return body as T;
}

export function listReports(search: string, type: 'all' | ReportType, from?: string, to?: string): Promise<Report[]> {
  const fromDate = from ? new Date(`${from}T00:00:00`).toISOString() : undefined;
  const toDate = to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined;
  if (isDemoMode) return Promise.resolve(listDemoReports(search, type, fromDate, toDate));
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (type !== 'all') params.set('type', type);
  if (fromDate) params.set('from', fromDate);
  if (toDate) params.set('to', toDate);
  if (/^\d{4}-\d{2}(?:-\d{2})?$/.test(search.trim())) {
    params.set('tzOffset', String(new Date().getTimezoneOffset()));
  }
  const query = params.toString();
  return request<Report[]>(`/api/v1/reports${query ? `?${query}` : ''}`);
}

export function createReport(input: ReportInput): Promise<Report> {
  const serializedInput = serializeReportInput(input);
  if (isDemoMode) return Promise.resolve(createDemoReport(serializedInput));
  return request<Report>('/api/v1/reports', {
    method: 'POST',
    body: JSON.stringify(serializedInput),
  });
}

export function updateReport(id: string, input: ReportInput): Promise<Report> {
  const serializedInput = serializeReportInput(input);
  if (isDemoMode) return Promise.resolve(updateDemoReport(id, serializedInput));
  return request<Report>(`/api/v1/reports/${id}`, {
    method: 'PUT',
    body: JSON.stringify(serializedInput),
  });
}

export async function deleteReport(id: string): Promise<void> {
  if (isDemoMode) {
    deleteDemoReport(id);
    return;
  }
  await request<{ message: string }>(`/api/v1/reports/${id}`, { method: 'DELETE' });
}
