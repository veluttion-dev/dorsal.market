import { z } from 'zod';

/** `GET /api/v1/admin/usage`: totales anónimos de los embudos en los últimos días. */
export const UsageSummary = z.object({
  days: z.number().int(),
  totals: z.record(z.number().int()),
  median_hours_to_accept: z.number().nullable(),
});
export type UsageSummary = z.infer<typeof UsageSummary>;
