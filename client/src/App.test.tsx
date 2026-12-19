import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

vi.mock('./api/reports', () => ({
  isDemoMode: false,
  listReports: vi.fn(),
  createReport: vi.fn(),
  updateReport: vi.fn(),
  deleteReport: vi.fn(),
}));

import { createReport, deleteReport, listReports, updateReport } from './api/reports';

const mockedList = vi.mocked(listReports);
const mockedCreate = vi.mocked(createReport);
const mockedUpdate = vi.mocked(updateReport);
const mockedDelete = vi.mocked(deleteReport);
afterEach(cleanup);
const report = {
  _id: 'abc123',
  itemName: 'Blue water bottle',
  reportType: 'lost' as const,
  location: 'Main library',
  date: '2026-01-20',
  description: 'Blue steel bottle with a sticker',
  createdAt: '2026-01-20T12:00:00.000Z',
  updatedAt: '2026-01-20T12:00:00.000Z',
};

describe('Campus Lost & Found app', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedList.mockResolvedValue([report]);
  });

  it('loads reports and lets the user confirm removal', async () => {
    render(<App />);
    expect(await screen.findByText('Blue water bottle')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Blue water bottle' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    mockedDelete.mockResolvedValue();
    fireEvent.click(screen.getByRole('button', { name: /Remove report/ }));
    await waitFor(() => expect(screen.queryByText('Blue water bottle')).not.toBeInTheDocument());
    expect(await screen.findByText('Report removed from the board.')).toBeInTheDocument();
  });

  it('validates required fields before making a create request', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Post to the board' }));
    expect(await screen.findAllByText('Add at least 2 characters.')).toHaveLength(2);
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it('surfaces a create error and preserves the form values', async () => {
    mockedCreate.mockRejectedValue(new Error('Could not save report.'));
    render(<App />);
    fireEvent.change(screen.getByLabelText('Item name'), { target: { value: 'Lost key' } });
    fireEvent.change(screen.getByLabelText('Where?'), { target: { value: 'Science hall' } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Small brass key with a blue tag' } });
    fireEvent.click(screen.getByRole('button', { name: 'Post to the board' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save report.');
    expect(screen.getByLabelText('Item name')).toHaveValue('Lost key');
  });

  it('loads a report into the form and saves edits', async () => {
    const updated = { ...report, location: 'North library', updatedAt: '2026-12-19T10:00:00.000Z' };
    mockedUpdate.mockResolvedValue(updated);
    mockedList.mockResolvedValueOnce([report]).mockResolvedValue([updated]);
    render(<App />);
    expect(await screen.findByText('Blue water bottle')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Edit Blue water bottle' }));
    expect(screen.getByRole('heading', { name: 'Edit report' })).toBeInTheDocument();
    expect(screen.getByLabelText('Item name')).toHaveValue('Blue water bottle');
    fireEvent.change(screen.getByLabelText('Where?'), { target: { value: 'North library' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Your report has been updated.')).toBeInTheDocument();
    expect(mockedUpdate).toHaveBeenCalledWith('abc123', expect.objectContaining({
      location: 'North library',
      date: expect.any(String),
    }));
    expect(await screen.findByText('North library')).toBeInTheDocument();
  });
});
