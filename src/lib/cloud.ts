import type { SupabaseClient } from '@supabase/supabase-js'
import type { Design } from '../types/design'

export type Bucket = 'design-assets' | 'stickers'

/** Lo que la sincronización necesita de la nube. Se separa de Supabase para poder probarla. */
export interface Cloud {
  listDesigns(): Promise<{ id: string; updatedAt: number }[]>
  getDesign(id: string): Promise<Design | null>
  insertDesign(design: Design, thumbnailName: string | null): Promise<void>
  /** Solo actualiza si en la nube sigue la versión `base`. Devuelve `false` si ha cambiado. */
  updateDesign(design: Design, thumbnailName: string | null, base: number): Promise<boolean>
  deleteDesign(id: string): Promise<void>
  listFiles(bucket: Bucket): Promise<string[]>
  /** Sin `replace`, si el archivo ya existe se da por bueno. */
  upload(bucket: Bucket, name: string, blob: Blob, replace?: boolean): Promise<void>
  download(bucket: Bucket, name: string): Promise<Blob>
  removeFiles(bucket: Bucket, names: string[]): Promise<void>
}

const PAGE = 500

interface DesignRow {
  id: string
  name: string
  kindle_model: string
  canvas: Pick<Design, 'size' | 'background' | 'elements' | 'templateId' | 'colors'>
  created_at: string
  updated_at: string
}

const iso = (ms: number) => new Date(ms).toISOString()

export function createSupabaseCloud(client: SupabaseClient, userId: string): Cloud {
  const path = (name: string) => `${userId}/${name}`
  const toRow = (d: Design, thumbnailName: string | null) => ({
    name: d.name,
    kindle_model: d.modelId,
    canvas: {
      size: d.size,
      background: d.background,
      elements: d.elements,
      templateId: d.templateId,
      colors: d.colors,
    },
    thumbnail_path: thumbnailName && path(thumbnailName),
    updated_at: iso(d.updatedAt),
  })

  return {
    async listDesigns() {
      const all: { id: string; updatedAt: number }[] = []
      // El servidor puede devolver menos filas de las pedidas: se sigue hasta tener todas,
      // porque un diseño que falte aquí se interpretaría como borrado.
      for (;;) {
        const { data, count, error } = await client
          .from('designs')
          .select('id, updated_at', { count: 'exact' })
          .order('id')
          .range(all.length, all.length + PAGE - 1)
        if (error) throw error
        all.push(...data.map((r) => ({ id: r.id as string, updatedAt: Date.parse(r.updated_at as string) })))
        if (count === null) throw new Error('La nube no ha dicho cuántos diseños hay')
        if (all.length >= count) return all
        if (data.length === 0) throw new Error('Lista de diseños incompleta')
      }
    },

    async getDesign(id) {
      const { data, error } = await client
        .from('designs')
        .select('id, name, kindle_model, canvas, created_at, updated_at')
        .eq('id', id)
        .maybeSingle<DesignRow>()
      if (error) throw error
      return (
        data && {
          id: data.id,
          name: data.name,
          modelId: data.kindle_model,
          ...data.canvas,
          createdAt: Date.parse(data.created_at),
          updatedAt: Date.parse(data.updated_at),
        }
      )
    },

    async insertDesign(design, thumbnailName) {
      const { error } = await client
        .from('designs')
        .insert({ id: design.id, user_id: userId, created_at: iso(design.createdAt), ...toRow(design, thumbnailName) })
      if (error) throw error
    },

    async updateDesign(design, thumbnailName, base) {
      const { data, error } = await client
        .from('designs')
        .update(toRow(design, thumbnailName))
        .eq('id', design.id)
        .eq('updated_at', iso(base))
        .select('id')
      if (error) throw error
      return data.length > 0
    },

    async deleteDesign(id) {
      const { error } = await client.from('designs').delete().eq('id', id)
      if (error) throw error
    },

    async listFiles(bucket) {
      const names: string[] = []
      for (let offset = 0; ; offset += PAGE) {
        const { data, error } = await client.storage.from(bucket).list(userId, { limit: PAGE, offset })
        if (error) throw error
        // Las carpetas vienen sin id.
        names.push(...data.filter((f) => f.id).map((f) => f.name))
        if (data.length < PAGE) return names
      }
    },

    async upload(bucket, name, blob, replace = false) {
      const { error } = await client.storage
        .from(bucket)
        .upload(path(name), blob, { contentType: blob.type, upsert: replace })
      if (!error) return
      const { status, statusCode } = error as { status?: number; statusCode?: string }
      if (!replace && (status === 409 || String(statusCode) === '409')) return
      throw error
    },

    async download(bucket, name) {
      const { data, error } = await client.storage.from(bucket).download(path(name))
      if (error) throw error
      return data
    },

    async removeFiles(bucket, names) {
      if (names.length === 0) return
      const { error } = await client.storage.from(bucket).remove(names.map(path))
      if (error) throw error
    },
  }
}
