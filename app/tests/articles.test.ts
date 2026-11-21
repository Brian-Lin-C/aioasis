import { describe, expect, it } from 'vitest'
import { getFeaturedArticles } from '../src/data/articles'
import { getBlogPostUrl } from '../src/config/site'

describe('首页精选文章', () => {
  it('固定为三篇，包含日期、分类、摘要和正确的新入口', () => {
    const articles = getFeaturedArticles()
    expect(articles).toHaveLength(3)
    expect(articles.map((article) => article.slug)).toEqual([
      'no-redis-no-mq',
      'wxwork-integration',
      'powerbi-epc-dashboard',
    ])
    expect(articles.map((article) => article.title)).toEqual([
      '运维原型复盘（一）：没有 Redis 和 MQ，怎样做架构取舍',
      '运维原型复盘（二）：企业微信登录、通知与回调',
      '从多表合并到单页联动：住宅能效看板复盘',
    ])
    expect(articles.map((article) => article.category)).toEqual(['项目复盘', '项目复盘', '数据分析'])
    expect(articles.map((article) => article.date)).toEqual(['2026-10-18', '2026-10-26', '2026-11-08'])
    expect(articles.every((article) => article.external)).toBe(true)
    expect(articles[0].href).toBe(getBlogPostUrl('no-redis-no-mq'))
    expect(articles[1].href).toBe(getBlogPostUrl('wxwork-integration'))
    expect(articles[2].href).toBe(getBlogPostUrl('powerbi-epc-dashboard'))
    for (const article of articles) {
      expect(article.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(article.category.length).toBeGreaterThan(0)
      expect(article.excerpt.length).toBeGreaterThan(10)
    }
  })
})
