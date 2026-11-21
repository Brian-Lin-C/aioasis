import { marked } from 'marked'
import { computeReadingMinutes, parseFrontmatter } from './markdown'

export interface Guide {
  slug: string
  title: string
  date: string
  category: string
  tags: string[]
  excerpt: string
  readingMinutes: number
  html: string
}

const modules = import.meta.glob('../content/guides/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export function loadGuides(): Guide[] {
  return Object.entries(modules)
    .map(([path, raw]) => {
      const slug = path.split('/').pop()!.replace(/\.md$/, '')
      const { data, body } = parseFrontmatter(raw)
      const tags = Array.isArray(data.tags) ? (data.tags as string[]) : []
      return {
        slug,
        title: String(data.title ?? slug),
        date: String(data.date ?? '1970-01-01'),
        category: tags[0] ?? '资源指南',
        tags,
        excerpt: String(data.excerpt ?? ''),
        readingMinutes: computeReadingMinutes(body),
        html: marked.parse(body, { async: false }) as string,
      }
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function getGuide(slug?: string) {
  return loadGuides().find((guide) => guide.slug === slug)
}
