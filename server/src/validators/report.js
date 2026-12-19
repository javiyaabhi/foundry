import { z } from 'zod';

export const createReportSchema = z.object({
  itemName: z.string().trim().min(2).max(100),
  reportType: z.enum(['lost', 'found']),
  location: z.string().trim().min(2).max(120),
  date: z.coerce.date().refine((value) => value <= new Date(), 'Date and time cannot be in the future.'),
  description: z.string().trim().min(5).max(500),
  contactPhone: z.union([
    z.literal(''),
    z.string().trim().max(25).regex(/^\+?[0-9][0-9\s()-]{6,23}$/, 'Enter a valid phone number.'),
  ]).optional().transform((value) => value || undefined),
}).strict();

export const listReportsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  type: z.enum(['lost', 'found']).optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
  tzOffset: z.coerce.number().int().min(-840).max(840).optional(),
}).strict();

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
