import { autumnTemplates } from './autumn'
import { darkTemplates } from './dark'
import { fantasyTemplates } from './fantasy'
import { featuredTemplates } from './featured'
import type { CategoryId, Template } from './kit'
import { romanceTemplates } from './romance'
import { springTemplates } from './spring'
import { summerTemplates } from './summer'
import { winterTemplates } from './winter'

export interface Category {
  id: CategoryId
  name: string
  templates: Template[]
}

/** Categorías de la biblioteca, en el orden en que se enseñan. */
export const CATEGORIES: Category[] = [
  { id: 'destacados', name: 'Destacados', templates: featuredTemplates },
  { id: 'otono', name: 'Otoño', templates: autumnTemplates },
  { id: 'invierno', name: 'Invierno', templates: winterTemplates },
  { id: 'verano', name: 'Verano', templates: summerTemplates },
  { id: 'primavera', name: 'Primavera', templates: springTemplates },
  { id: 'romance', name: 'Novela romántica', templates: romanceTemplates },
  { id: 'fantasia', name: 'Novela fantástica', templates: fantasyTemplates },
  { id: 'dark', name: 'Dark romance', templates: darkTemplates },
]

/** Separa las plantillas por los libros en los que se inspiran. Sin saga, quedan todas juntas. */
export function bySaga(templates: Template[]): { saga?: string; templates: Template[] }[] {
  const sagas = [...new Set(templates.map((t) => t.saga))]
  return sagas.map((saga) => ({ saga, templates: templates.filter((t) => t.saga === saga) }))
}
