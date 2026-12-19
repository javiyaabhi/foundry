import { Report } from '../models/Report.js';
import { escapeRegex } from '../validators/report.js';

export async function createReport(input) {
  return Report.create(input);
}

export async function updateReport(id, input) {
  return Report.findByIdAndUpdate(
    id,
    { ...input, contactPhone: input.contactPhone || null },
    { new: true, runValidators: true },
  ).lean();
}

function typedDateRange(search, tzOffset = 0) {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(search);
  if (day) {
    const utcCalendarDate = new Date(Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3])));
    if (Number.isNaN(utcCalendarDate.getTime()) || utcCalendarDate.toISOString().slice(0, 10) !== search) return null;
    const localStart = new Date(utcCalendarDate.getTime() + tzOffset * 60 * 1000);
    return { $gte: localStart, $lt: new Date(localStart.getTime() + 24 * 60 * 60 * 1000) };
  }

  const month = /^(\d{4})-(\d{2})$/.exec(search);
  if (!month) return null;
  const year = Number(month[1]);
  const monthIndex = Number(month[2]) - 1;
  if (monthIndex < 0 || monthIndex > 11) return null;
  const start = Date.UTC(year, monthIndex, 1) + tzOffset * 60 * 1000;
  return {
    $gte: new Date(start),
    $lt: new Date(Date.UTC(year, monthIndex + 1, 1) + tzOffset * 60 * 1000),
  };
}

export async function listReports({ search = '', type, from, to, tzOffset } = {}) {
  const filter = {};
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: 'i' };
    const searchConditions = [
      { itemName: regex },
      { description: regex },
      { location: regex },
      { contactPhone: regex },
    ];
    const dateRange = typedDateRange(search, tzOffset);
    if (dateRange) searchConditions.push({ date: dateRange });
    filter.$or = searchConditions;
  }
  if (type) filter.reportType = type;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  return Report.find(filter).sort({ createdAt: -1 }).lean();
}

export async function removeReport(id) {
  return Report.findByIdAndDelete(id).lean();
}
