import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import reportsRouter from './routes/reports.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '16kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/api/v1/health', (_req, res) => {
  const db = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(db === 'connected' ? 200 : 503).json({ status: 'ok', db, timestamp: new Date().toISOString() });
});
app.use('/api/v1/reports', reportsRouter);

if (process.env.NODE_ENV === 'production') {
  const clientBuild = path.resolve(currentDirectory, '../../client/dist');
  app.use(express.static(clientBuild));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(clientBuild, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
