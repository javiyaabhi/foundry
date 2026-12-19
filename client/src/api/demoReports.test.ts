import { describe, expect, it } from 'vitest';
import { createDemoReport, deleteDemoReport, listDemoReports, updateDemoReport } from './demoReports';

describe('demo reports', () => {
  it('starts with 15 reports and supports search and type filters', () => {
    expect(listDemoReports('', 'all')).toHaveLength(15);
    expect(listDemoReports('water bottle', 'all').map((report) => report.itemName)).toEqual(['Blue water bottle']);
    expect(listDemoReports('mountain sticker', 'all').map((report) => report.itemName)).toEqual(['Blue water bottle']);
    expect(listDemoReports('Main Library', 'all').map((report) => report.itemName)).toEqual(['Blue water bottle']);
    expect(listDemoReports('+1 202-555-0140', 'all')).toHaveLength(1);
    expect(listDemoReports('', 'found').every((report) => report.reportType === 'found')).toBe(true);
    const reportDate = listDemoReports('', 'all')[0].date;
    expect(listDemoReports('', 'all', reportDate, reportDate).map((report) => report.itemName)).toContain('Blue water bottle');
    const localDate = new Date(reportDate);
    const typedDate = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`;
    expect(listDemoReports(typedDate, 'all').map((report) => report.itemName)).toContain('Blue water bottle');
    expect(listDemoReports('', 'all').find((item) => item.reportType === 'found')?.contactPhone).toBeTruthy();
  });

  it('adds and removes reports in the demo session', () => {
    const report = createDemoReport({
      itemName: 'Demo test item',
      reportType: 'found',
      location: 'Test location',
      date: new Date().toISOString().slice(0, 10),
      description: 'Temporary sample for the demo test.',
    });

    expect(listDemoReports('Demo test item', 'all')).toHaveLength(1);
    deleteDemoReport(report._id);
    expect(listDemoReports('Demo test item', 'all')).toHaveLength(0);
    expect(listDemoReports('', 'all')).toHaveLength(15);
  });

  it('updates report details and the update timestamp', () => {
    const original = listDemoReports('', 'all')[0];
    const updated = updateDemoReport(original._id, {
      itemName: 'Updated demo item',
      reportType: original.reportType,
      location: 'Updated location',
      date: new Date(Date.now() - 60_000).toISOString(),
      description: 'Updated description for this sample report.',
    });

    expect(updated.itemName).toBe('Updated demo item');
    expect(updated.location).toBe('Updated location');
    expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(new Date(original.updatedAt).getTime());
    expect(listDemoReports('Updated demo item', 'all')).toHaveLength(1);
  });
});
