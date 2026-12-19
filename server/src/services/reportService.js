import { Report } from '../models/Report.js';
import { escapeRegex } from '../validators/report.js';

export async function createReport(input) {
  return Report.create(input);
}

export async function updateReport(id, input) {
  return Report.findByIdAndUpdate(id, input, { new: true, runValidators: true }).lean();
}

export async function listReports({ search = '', type } = {}) {
  const filter = {};
  if (search) filter.itemName = { $regex: escapeRegex(search), $options: 'i' };
  if (type) filter.reportType = type;
  return Report.find(filter).sort({ createdAt: -1 }).lean();
}

export async function removeReport(id) {
  return Report.findByIdAndDelete(id).lean();
}
