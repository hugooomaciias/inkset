import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'

/** Ejecuta las migraciones en un Postgres en memoria, con lo mínimo que Supabase trae de serie. */
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create schema storage;
  grant usage on schema auth, storage, public to anon, authenticated;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id), name text,
    unique (bucket_id, name)
  );
  alter table storage.objects enable row level security;
  grant all on storage.objects to anon, authenticated;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select (string_to_array(name, '/'))[1 : array_length(string_to_array(name, '/'), 1) - 1] $$;
`

const ANA = '00000000-0000-4000-8000-00000000000a'
const BEA = '00000000-0000-4000-8000-00000000000b'
const DESIGN = '00000000-0000-4000-8000-000000000001'

let db: PGlite

const as = (user: string | null) =>
  db.exec(
    `reset role; select set_config('request.jwt.claim.sub', '${user ?? ''}', false);
     set role ${user ? 'authenticated' : 'anon'};`,
  )
const rows = async (sql: string) => (await db.query(sql)).rows
const insertDesign = (id: string, extra = '') =>
  db.exec(`insert into designs (id, kindle_model, canvas${extra && ', user_id'}) values ('${id}', 'oasis', '{}'${extra})`)

beforeAll(async () => {
  db = new PGlite()
  await db.exec(SUPABASE_STUB)
  const dir = new URL('./migrations/', import.meta.url)
  const migrations = readdirSync(dir).sort().map((f) => readFileSync(new URL(f, dir), 'utf8'))
  // Dos veces: volver a ejecutarlas no debe fallar.
  for (const sql of [...migrations, ...migrations]) await db.exec(sql)
  await db.exec(`insert into auth.users values ('${ANA}'), ('${BEA}')`)
}, 60_000)

beforeEach(async () => {
  await db.exec('reset role; truncate designs; truncate storage.objects')
  await as(ANA)
  await insertDesign(DESIGN)
  await db.exec(`insert into storage.objects (bucket_id, name) values ('stickers', '${ANA}/gato')`)
})

describe('seguridad por usuario', () => {
  it('el diseño queda a nombre de quien lo crea', async () => {
    expect(await rows('select user_id from designs')).toEqual([{ user_id: ANA }])
  })

  it('otra usuaria no puede ver, cambiar ni borrar el diseño', async () => {
    await as(BEA)
    expect(await rows('select id from designs')).toEqual([])
    expect(await rows(`update designs set name = 'x' returning id`)).toEqual([])
    expect(await rows('delete from designs returning id')).toEqual([])
    await as(ANA)
    expect(await rows('select name from designs')).toEqual([{ name: '' }])
  })

  it('no se puede crear un diseño a nombre de otra persona ni regalárselo', async () => {
    await expect(insertDesign('00000000-0000-4000-8000-000000000002', `, '${BEA}'`)).rejects.toThrow(/row-level security/)
    await expect(db.exec(`update designs set user_id = '${BEA}'`)).rejects.toThrow(/row-level security/)
  })

  it('sin sesión no hay acceso a los diseños', async () => {
    await as(null)
    await expect(rows('select * from designs')).rejects.toThrow(/permission denied/)
  })

  it('los archivos solo se ven y se tocan desde la carpeta propia', async () => {
    await as(BEA)
    expect(await rows('select name from storage.objects')).toEqual([])
    expect(await rows('delete from storage.objects returning name')).toEqual([])
    await expect(
      db.exec(`insert into storage.objects (bucket_id, name) values ('design-assets', '${ANA}/intruso')`),
    ).rejects.toThrow(/row-level security/)
    await as(null)
    expect(await rows('select name from storage.objects')).toEqual([])
  })

  it('los buckets son privados', async () => {
    await db.exec('reset role')
    expect(await rows('select id, public from storage.buckets order by id')).toEqual([
      { id: 'design-assets', public: false },
      { id: 'stickers', public: false },
    ])
  })
})
