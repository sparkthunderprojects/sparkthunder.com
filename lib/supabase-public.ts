import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase client with the public (anon) key. The values are public by design and are
 * set in next.config.js. Applications are saved through a database function, so no
 * secret key is needed on this site.
 */
export function getSupabasePublic(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
