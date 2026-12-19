import { Router } from 'express';
import mongoose from 'mongoose';
import { createReport, listReports, removeReport, updateReport } from '../services/reportService.js';
import { createReportSchema, listReportsQuerySchema } from '../validators/report.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const query = listReportsQuerySchema.parse(req.query);
    if (query.from && query.to && new Date(query.from) > new Date(query.to)) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'From date must be before To date.' } });
    }
    const reports = await listReports(query);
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
