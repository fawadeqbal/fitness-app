import { z } from 'zod';

/**
 * Public build-time config. Only the Supabase URL and anon key ship to the browser; admin
 * rights are enforced by Postgres (staff_members + RLS), never by this app.
 */
const configSchema = z.object({
  supabaseUrl: z.url(),
  supabaseAnonKey: z.string().min(1),
});

export type BackendConfig = z.infer<typeof configSchema>;

export function readBackendConfig(
  env: Record<string, string | undefined> = {
    // Next inlines NEXT_PUBLIC_* only when written out in full like this.
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
): BackendConfig | null {
  const parsed = configSchema.safeParse({
    supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
  return parsed.success ? parsed.data : null;
}
