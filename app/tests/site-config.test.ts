import { afterEach, describe, expect, it, vi } from 'vitest'

describe('站点集中配置', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('默认使用正式博客和 RSS 地址', async () => {
    const config = await import('../src/config/site')
    expect(config.BLOG_URL).toBe('https://blog.aioasis.top')
    expect(config.BLOG_RSS_URL).toBe('https://blog.aioasis.top/rss.xml')
    expect(config.getBlogPostUrl('no-redis-no-mq')).toBe(
      'https://blog.aioasis.top/posts/no-redis-no-mq/',
    )
    expect(config.getBlogPostUrl('wxwork-integration')).toBe(
      'https://blog.aioasis.top/posts/wxwork-integration/',
    )
    expect(config.getBlogPostUrl('powerbi-epc-dashboard')).toBe(
      'https://blog.aioasis.top/posts/powerbi-epc-dashboard/',
    )
  })

  it('可用 VITE_BLOG_URL 联调，RSS 默认随博客地址变化', async () => {
    vi.stubEnv('VITE_BLOG_URL', 'http://localhost:4321/')
    const config = await import('../src/config/site')
    expect(config.BLOG_URL).toBe('http://localhost:4321')
    expect(config.BLOG_RSS_URL).toBe('http://localhost:4321/rss.xml')
    expect(config.getBlogPostUrl('wxwork-integration')).toBe(
      'http://localhost:4321/posts/wxwork-integration/',
    )
  })
})
