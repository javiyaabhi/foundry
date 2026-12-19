import type { Report, ReportInput, ReportType } from './reports';

const sampleReports = [
  { itemName: 'Blue water bottle', reportType: 'lost', location: 'Main Library, 2nd floor', description: 'Insulated bottle with a small mountain sticker.', daysAgo: 1 },
  { itemName: 'Set of silver keys', reportType: 'found', location: 'Student Centre, front desk', description: 'Three keys on a green fabric keychain.', contactPhone: '+1 202-555-0140', daysAgo: 1 },
  { itemName: 'Black wireless earbuds', reportType: 'lost', location: 'Science Building, Room 204', description: 'Small black case; last seen during the afternoon lecture.', daysAgo: 2 },
  { itemName: 'Red and grey umbrella', reportType: 'found', location: 'Cafeteria entrance', description: 'Compact umbrella left beside the coat rack.', contactPhone: '+1 202-555-0141', daysAgo: 2 },
  { itemName: 'Green spiral notebook', reportType: 'lost', location: 'Arts Building, studio hall', description: 'A5 notebook with handwritten notes and a name label inside.', daysAgo: 3 },
  { itemName: 'Student ID card', reportType: 'found', location: 'Library self-checkout', description: 'Found near the self-checkout machines. Please verify your name when collecting.', contactPhone: '+1 202-555-0142', daysAgo: 4 },
  { itemName: 'Wireless headphones', reportType: 'lost', location: 'Campus gym, lockers', description: 'Over-ear headphones in a dark blue soft case.', daysAgo: 4 },
  { itemName: 'Canvas pencil case', reportType: 'found', location: 'Lecture Hall B, row 6', description: 'Natural canvas pouch with pens and a yellow highlighter.', daysAgo: 5 },
  { itemName: 'Silver laptop charger', reportType: 'lost', location: 'Engineering Lab 1', description: 'USB-C charger with a short braided cable.', daysAgo: 6 },
  { itemName: 'Brown leather wallet', reportType: 'found', location: 'North Quad benches', description: 'Small brown wallet. Handed in to the campus help desk.', contactPhone: '+1 202-555-0143', daysAgo: 7 },
  { itemName: 'Prescription glasses', reportType: 'lost', location: 'Cafeteria, window seats', description: 'Black rectangular frames in a navy hard case.', daysAgo: 8 },
  { itemName: 'Reusable lunch bag', reportType: 'found', location: 'Business School, lobby', description: 'Grey insulated lunch bag with a small orange patch.', daysAgo: 9 },
  { itemName: 'Red USB flash drive', reportType: 'lost', location: 'Computer Lab 3', description: 'Small red USB drive, likely left beside a desktop computer.', daysAgo: 10 },
  { itemName: 'Wool scarf', reportType: 'found', location: 'West Building coat area', description: 'Long charcoal grey scarf, folded on the bench.', daysAgo: 12 },
  { itemName: 'Sketchbook', reportType: 'lost', location: 'Art studio, ground floor', description: 'A5 black sketchbook with pencil drawings inside.', daysAgo: 14 },
] satisfies Array<{ itemName: string; reportType: ReportType; location: string; description: string; contactPhone?: string; daysAgo: number }>;

function daysAgo(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

let nextId = sampleReports.length + 1;
let reports: Report[] = sampleReports.map((sample, index) => {
  const createdAt = daysAgo(sample.daysAgo).toISOString();
  return {
    _id: `demo-${index + 1}`,
    itemName: sample.itemName,
    reportType: sample.reportType,
    location: sample.location,
    date: daysAgo(sample.daysAgo).toISOString(),
    description: sample.description,
    contactPhone: sample.contactPhone,
    createdAt,
    updatedAt: createdAt,
  };
});

function matchesTypedDate(search: string, value: string) {
  const date = new Date(value);
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  return /^\d{4}(?:-\d{2})?(?:-\d{2})?$/.test(search)
    && localDate.slice(0, search.length) === search;
}

export function listDemoReports(
  search: string,
  type: 'all' | ReportType,
  from?: string,
  to?: string,
): Report[] {
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const fromTime = from ? new Date(from).getTime() : Number.NEGATIVE_INFINITY;
  const toTime = to ? new Date(to).getTime() : Number.POSITIVE_INFINITY;
  return reports
    .filter((report) => type === 'all' || report.reportType === type)
    .filter((report) => {
      const reportTime = new Date(report.date).getTime();
      return reportTime >= fromTime && reportTime <= toTime;
    })
    .filter((report) => !normalizedSearch
      || [report.itemName, report.description, report.location, report.contactPhone ?? ''].some((value) => value.toLocaleLowerCase().includes(normalizedSearch))
      || matchesTypedDate(normalizedSearch, report.date))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map((report) => ({ ...report }));
}

export function createDemoReport(input: ReportInput): Report {
  const now = new Date().toISOString();
  const report: Report = {
    ...input,
    _id: `demo-${nextId++}`,
    createdAt: now,
    updatedAt: now,
  };
  reports = [report, ...reports];
  return { ...report };
}

export function updateDemoReport(id: string, input: ReportInput): Report {
  const reportIndex = reports.findIndex((report) => report._id === id);
  if (reportIndex === -1) throw new Error('Report not found.');
  const updated: Report = {
    ...reports[reportIndex],
    ...input,
    date: new Date(input.date).toISOString(),
    contactPhone: input.contactPhone || undefined,
    updatedAt: new Date().toISOString(),
  };
  reports = reports.map((report, index) => index === reportIndex ? updated : report);
  return { ...updated };
}

export function deleteDemoReport(id: string): void {
  const remaining = reports.filter((report) => report._id !== id);
  if (remaining.length === reports.length) throw new Error('Report not found.');
  reports = remaining;
}
