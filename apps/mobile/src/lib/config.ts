import { z } from 'zod';

/**
 * Public build-time config. Only the Supabase URL and anon key ship in the app (rulebook);
 * every secret lives in Edge Functions. Without them the app runs in prototype mode:
 * mock data, no sign-in, sync to a mock gateway.
 */
const configSchema = z.object({
  supabaseUrl: z.url(),
  supabaseAnonKey: z.string().min(1),
});

export type BackendConfig = z.infer<typeof configSchema>;

export function readBackendConfig(
  env: Record<string, string | undefined> = {
    EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  },
): BackendConfig | null {
  const parsed = configSchema.safeParse({
    supabaseUrl: env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  });
  return parsed.success ? parsed.data : null;
}
