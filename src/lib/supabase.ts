import { createClient } from '@supabase/supabase-js';
import { readSupabaseConfig } from './supabaseConfig';

// Strict client for the admin area only: a misconfigured deployment must fail
// loudly there. The public app uses ./publicSupabase, which falls back to the
// bundled local content instead of crashing the whole site.
const config = readSupabaseConfig();
if (!config.ok) {
  throw new Error(config.error);
}

export const supabase = createClient(config.url, config.key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
