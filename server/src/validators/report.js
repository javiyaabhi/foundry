import { z } from 'zod';

const today = new Date();
today.setHours(23, 59, 59, 999);

export const createReportSchema = z.object({
  itemName: z.string().trim().min(2).max(100),
  reportType: z.enum(['lost', 'found']),
  location: z.string().trim().min(2).max(120),
  date: z.coerce.date().max(today, 'Date cannot be in the future.'),
  description: z.string().trim().min(5).max(500),
}).strict();

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
