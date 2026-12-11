import assert from 'node:assert/strict';
import test from 'node:test';
import { validateSupabaseConfig } from '../../src/lib/supabaseConfig';

test('missing Supabase settings are reported instead of thrown', () => {
  const result = validateSupabaseConfig(undefined, undefined);
  assert.equal(result.ok, false);
  const blank = validateSupabaseConfig('  ', ' ');
  assert.equal(blank.ok, false);
});

test('only HTTPS Supabase project URLs are accepted', () => {
  assert.equal(validateSupabaseConfig('http://abc.supabase.co', 'sb_publishable_x').ok, false);
  assert.equal(validateSupabaseConfig('https://evil.example.com', 'sb_publishable_x').ok, false);
  assert.equal(validateSupabaseConfig('not a url', 'sb_publishable_x').ok, false);
  const good = validateSupabaseConfig(' https://abc.supabase.co ', ' sb_publishable_x ');
  assert.deepEqual(good, { ok: true, url: 'https://abc.supabase.co', key: 'sb_publishable_x' });
});

test('secret and service-role keys are rejected in the browser', () => {
  assert.equal(validateSupabaseConfig('https://abc.supabase.co', 'sb_secret_abc').ok, false);
  assert.equal(validateSupabaseConfig('https://abc.supabase.co', 'my-service_role-key').ok, false);
});
