import type { SupabaseClient } from '@supabase/supabase-js';
import { readSupabaseConfig } from './supabaseConfig';

let clientPromise: Promise<SupabaseClient | null> | null = null;

/**
 * Read-only client for published content in the public app. Resolves to null
 * (and the caller shows the bundled local content) when the hosting
 * environment has no valid Supabase configuration, instead of throwing at
 * import time and leaving a blank page.
 *
 * The Supabase library is imported on first use so it is not part of the
 * first page the reader downloads; the bundled content shows meanwhile.
 */
export function getPublicSupabase(): Promise<SupabaseClient | null> {
  if (!clientPromise) {
    const config = readSupabaseConfig();
    clientPromise = config.ok
      ? import('@supabase/supabase-js').then(({ createClient }) =>
          createClient(config.url, config.key, {
            auth: {
              // Visitors never sign in on the public site; keep this client from
              // touching the admin session stored by the admin client.
              persistSession: false,
              autoRefreshToken: false,
              detectSessionInUrl: false,
              storageKey: 'dalili-public-reader',
            },
          })
        )
      : Promise.resolve(null);
  }
  return clientPromise;
}

export function publicSupabaseConfigError(): string | null {
  const config = readSupabaseConfig();
  return config.ok ? null : config.error;
}
