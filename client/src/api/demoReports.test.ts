import { describe, expect, it } from 'vitest';
import { createDemoReport, deleteDemoReport, listDemoReports } from './demoReports';

describe('demo reports', () => {
  it('starts with 15 reports and supports search and type filters', () => {
    expect(listDemoReports('', 'all')).toHaveLength(15);
    expect(listDemoReports('water bottle', 'all').map((report) => report.itemName)).toEqual(['Blue water bottle']);
    expect(listDemoReports('', 'found').every((report) => report.reportType === 'found')).toBe(true);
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
});
