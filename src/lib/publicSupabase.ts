import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readSupabaseConfig } from './supabaseConfig';

let client: SupabaseClient | null = null;
let checked = false;
let configError: string | null = null;

/**
 * Read-only client for published content in the public app. Returns null (and
 * the caller shows the bundled local content) when the hosting environment has
 * no valid Supabase configuration, instead of throwing at import time and
 * leaving a blank page.
 */
export function getPublicSupabase(): SupabaseClient | null {
  if (!checked) {
    checked = true;
    const config = readSupabaseConfig();
    if (config.ok) {
      client = createClient(config.url, config.key, {
        auth: {
          // Visitors never sign in on the public site; keep this client from
          // touching the admin session stored by the admin client.
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
          storageKey: 'dalili-public-reader',
        },
      });
    } else {
      configError = config.error;
    }
  }
  return client;
}

export function publicSupabaseConfigError(): string | null {
  getPublicSupabase();
  return configError;
}
