import { z } from 'zod';

export const createReportSchema = z.object({
  itemName: z.string().trim().min(2).max(100),
  reportType: z.enum(['lost', 'found']),
  location: z.string().trim().min(2).max(120),
  date: z.coerce.date().refine((value) => value <= new Date(), 'Date and time cannot be in the future.'),
  description: z.string().trim().min(5).max(500),
}).strict();

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
