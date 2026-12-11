-- Published content snapshot.
--
-- 20260923050650_owner_admin_security_hardening.sql grants on
-- public.published_content_items and revokes on private.stamp_content_actor()
-- and private.sync_published_content_snapshot(), but no earlier migration
-- created them, so building a fresh database from this folder failed there.
--
-- Every statement below only creates what is missing. On a database that
-- already has these objects (the live project) it changes nothing, and it
-- never replaces an existing table, function or trigger.

do $migration$
begin
  if to_regclass('public.published_content_items') is null then
    create table public.published_content_items (
      content_id uuid primary key references public.content_items(id) on delete cascade,
      content_type text not null,
      slug text not null,
      title_ar text,
      title_en text,
      payload jsonb not null default '{}'::jsonb,
      version integer not null,
      published_at timestamptz,
      published_by uuid references public.admin_profiles(id) on delete set null,
      synced_at timestamptz not null default now(),
      constraint published_content_items_type_slug_key unique (content_type, slug)
    );

    create index published_content_items_type_idx
      on public.published_content_items(content_type);

    alter table public.published_content_items enable row level security;

    -- Anyone may read what is published; nobody writes here directly.
    -- Rows are written only by the security-definer trigger below.
    create policy published_content_items_public_read
      on public.published_content_items for select
      to anon, authenticated
      using (true);

    revoke all on public.published_content_items from anon, authenticated;
    grant select on public.published_content_items to anon, authenticated;
  end if;

  -- Kept for compatibility with the grants in the hardening migration.
  -- private.prepare_content_write() already stamps created_by/updated_by, so
  -- on a fresh database this is not attached to any trigger.
  if to_regprocedure('private.stamp_content_actor()') is null then
    execute $fn$
      create function private.stamp_content_actor()
      returns trigger
      language plpgsql
      security definer
      set search_path = ''
      as $body$
      begin
        return new;
      end;
      $body$
    $fn$;
  end if;

  if to_regprocedure('private.sync_published_content_snapshot()') is null then
    execute $fn$
      create function private.sync_published_content_snapshot()
      returns trigger
      language plpgsql
      security definer
      set search_path = ''
      as $body$
      begin
        if tg_op = 'DELETE' then
          delete from public.published_content_items where content_id = old.id;
          return old;
        end if;

        if new.status = 'published' then
          insert into public.published_content_items (
            content_id, content_type, slug, title_ar, title_en, payload,
            version, published_at, published_by, synced_at
          ) values (
            new.id, new.content_type, new.slug, new.title_ar, new.title_en, new.payload,
            new.version, new.published_at, new.published_by, now()
          )
          on conflict (content_id) do update set
            content_type = excluded.content_type,
            slug = excluded.slug,
            title_ar = excluded.title_ar,
            title_en = excluded.title_en,
            payload = excluded.payload,
            version = excluded.version,
            published_at = excluded.published_at,
            published_by = excluded.published_by,
            synced_at = excluded.synced_at;
        else
          -- Archived, rejected or back in review: take it off the public snapshot.
          delete from public.published_content_items where content_id = new.id;
        end if;

        return new;
      end;
      $body$
    $fn$;

    -- Only attach the trigger when this migration created the function, so a
    -- database that already syncs snapshots its own way is left alone.
    create trigger content_items_sync_published_snapshot
      after insert or update or delete on public.content_items
      for each row execute function private.sync_published_content_snapshot();

    -- Bring over anything already published before the trigger existed.
    insert into public.published_content_items (
      content_id, content_type, slug, title_ar, title_en, payload,
      version, published_at, published_by
    )
    select id, content_type, slug, title_ar, title_en, payload,
           version, published_at, published_by
    from public.content_items
    where status = 'published'
    on conflict (content_id) do nothing;
  end if;
end
$migration$;
