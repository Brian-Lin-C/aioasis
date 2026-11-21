import { describe, it, expect } from 'vitest'
import { loadGuides } from '../src/lib/guides'

describe('资源指南', () => {
  it('仅收录审核后的 ai-toolbox 和 learning-path，并按日期降序', () => {
    const guides = loadGuides()
    expect(guides.map((guide) => guide.slug)).toEqual(['ai-toolbox-2026', 'learning-path'])
    for (let i = 1; i < guides.length; i++) {
      expect(guides[i - 1].date >= guides[i].date).toBe(true)
    }
  })

  it('每篇有标题、摘要、分类和真实正文', () => {
    for (const guide of loadGuides()) {
      expect(guide.title.length).toBeGreaterThan(4)
      expect(guide.excerpt.length).toBeGreaterThan(10)
      expect(guide.category.length).toBeGreaterThan(0)
      expect(guide.html.length).toBeGreaterThan(500)
      expect(guide.readingMinutes).toBeGreaterThanOrEqual(1)
    }
    expect(loadGuides().some((guide) => guide.slug === 'why-oasis')).toBe(false)
  })
})
