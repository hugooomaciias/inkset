-- Inkset: diseños y archivos de cada usuario.
-- Se puede ejecutar más de una vez sin perder datos.

-- Diseños ---------------------------------------------------------------------

create table if not exists public.designs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 80),
  kindle_model text not null,
  -- Medidas, fondo y elementos. El formato está en src/types/design.ts
  canvas jsonb not null,
  -- Ruta dentro del bucket design-assets
  thumbnail_path text,
  created_at timestamptz not null default now(),
  -- La pone la app, no un trigger: así distingue si un diseño cambió en otro dispositivo
  updated_at timestamptz not null default now()
);

create index if not exists designs_user_id_updated_at_idx on public.designs (user_id, updated_at desc);

alter table public.designs enable row level security;

revoke all on public.designs from anon, authenticated;
grant select, insert, update, delete on public.designs to authenticated;

drop policy if exists "Cada usuario ve sus diseños" on public.designs;
create policy "Cada usuario ve sus diseños" on public.designs
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario crea sus diseños" on public.designs;
create policy "Cada usuario crea sus diseños" on public.designs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario edita sus diseños" on public.designs;
create policy "Cada usuario edita sus diseños" on public.designs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Cada usuario borra sus diseños" on public.designs;
create policy "Cada usuario borra sus diseños" on public.designs
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Archivos --------------------------------------------------------------------
-- Buckets privados. Cada archivo va en una carpeta con el id de su dueño: <user_id>/<archivo>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('stickers', 'stickers', false, 20971520, array['image/png', 'image/jpeg', 'image/webp']),
  ('design-assets', 'design-assets', false, 20971520, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Inkset: cada usuario ve sus archivos" on storage.objects;
create policy "Inkset: cada usuario ve sus archivos" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('stickers', 'design-assets')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Inkset: cada usuario sube sus archivos" on storage.objects;
create policy "Inkset: cada usuario sube sus archivos" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('stickers', 'design-assets')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Inkset: cada usuario reemplaza sus archivos" on storage.objects;
create policy "Inkset: cada usuario reemplaza sus archivos" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('stickers', 'design-assets')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('stickers', 'design-assets')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Inkset: cada usuario borra sus archivos" on storage.objects;
create policy "Inkset: cada usuario borra sus archivos" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('stickers', 'design-assets')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
