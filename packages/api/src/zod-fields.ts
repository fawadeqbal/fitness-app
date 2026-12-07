import { z } from 'zod';

/** A count from Postgres (bigint may arrive as a string). */
export const count = z.coerce.number().int().min(0);

/** A Postgres timestamp, as epoch ms. */
export const timestamp = z.string().transform((value, ctx) => {
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) {
    ctx.addIssue({ code: 'custom', message: 'timestamp' });
    return z.NEVER;
  }
  return ms;
});
