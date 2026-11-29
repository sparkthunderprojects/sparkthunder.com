import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client that uses the service role key. It bypasses row
 * level security, so it must only ever be imported from API routes and server
 * code, never from a component that runs in the browser. Returns null when the
 * keys are not set, so callers can answer politely instead of crashing.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
