export type SupabaseConfigResult =
  | { ok: true; url: string; key: string }
  | { ok: false; error: string };

/**
 * Pure validation so it can be unit-tested and shared by the strict admin
 * client and the optional public client.
 */
export function validateSupabaseConfig(rawUrl: string | undefined, rawKey: string | undefined): SupabaseConfigResult {
  const url = rawUrl?.trim();
  const key = rawKey?.trim();

  if (!url || !key) {
    return {
      ok: false,
      error: 'Supabase environment variables are missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the hosting environment.',
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { ok: false, error: 'VITE_SUPABASE_URL is not a valid URL.' };
  }

  if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname.endsWith('.supabase.co')) {
    return { ok: false, error: 'VITE_SUPABASE_URL must use HTTPS and point to a Supabase project.' };
  }

  if (/service[_-]?role|sb_secret_/i.test(key)) {
    return { ok: false, error: 'A secret/service-role Supabase key must never be used in the browser.' };
  }

  return { ok: true, url, key };
}

export function readSupabaseConfig(): SupabaseConfigResult {
  return validateSupabaseConfig(
    import.meta.env.VITE_SUPABASE_URL as string | undefined,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
  );
}
