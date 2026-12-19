import { Router } from 'express';
import mongoose from 'mongoose';
import { createReport, listReports, removeReport, updateReport } from '../services/reportService.js';
import { createReportSchema } from '../validators/report.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 100) : '';
    const type = req.query.type;
    if (type !== undefined && !['lost', 'found'].includes(type)) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Type must be lost or found.' } });
    }
    const reports = await listReports({ search, type });
    return res.json(reports);
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const input = createReportSchema.parse(req.body);
    const report = await createReport(input);
    return res.status(201).json(report);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, error: { code: 'INVALID_ID', message: 'Report ID must be a valid MongoDB ObjectId.' } });
  }
  try {
    const input = createReportSchema.parse(req.body);
    const report = await updateReport(req.params.id, input);
    if (!report) return res.status(404).json({ success: false, error: { code: 'REPORT_NOT_FOUND', message: 'Report not found.' } });
    return res.json(report);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, error: { code: 'INVALID_ID', message: 'Report ID must be a valid MongoDB ObjectId.' } });
  }
  try {
    const report = await removeReport(req.params.id);
    if (!report) return res.status(404).json({ success: false, error: { code: 'REPORT_NOT_FOUND', message: 'Report not found.' } });
    return res.json({ message: 'Report removed.' });
  } catch (error) {
    return next(error);
  }
});

export default router;
