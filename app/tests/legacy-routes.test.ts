import { describe, expect, it } from 'vitest'
import { resolveLegacyRoute } from '../src/lib/legacy-routes'
import { BLOG_URL, getBlogPostUrl } from '../src/config/site'

describe('旧路由明确映射', () => {
  it('资源旧入口落到对应的独立栏目页面', () => {
    expect(resolveLegacyRoute('/nav')).toEqual({ type: 'internal', to: '/resources/tools' })
    expect(resolveLegacyRoute('/trails')).toEqual({ type: 'internal', to: '/resources/trails' })
    expect(resolveLegacyRoute('/toys')).toEqual({ type: 'internal', to: '/resources/experiments' })
  })

  it('博客首页和两篇运维文章跳往新博客', () => {
    expect(resolveLegacyRoute('/blog')).toEqual({ type: 'external', to: BLOG_URL })
    expect(resolveLegacyRoute('/blog/no-redis-no-mq')).toEqual({
      type: 'external',
      to: getBlogPostUrl('no-redis-no-mq'),
    })
    expect(resolveLegacyRoute('/blog/wxwork-integration')).toEqual({
      type: 'external',
      to: getBlogPostUrl('wxwork-integration'),
    })
  })

  it('保留为主站指南的旧文章落到新指南或资源介绍，未知文章回博客首页', () => {
    expect(resolveLegacyRoute('/blog/ai-toolbox-2026')).toEqual({
      type: 'internal',
      to: '/guides/ai-toolbox-2026',
    })
    expect(resolveLegacyRoute('/blog/learning-path')).toEqual({
      type: 'internal',
      to: '/guides/learning-path',
    })
    expect(resolveLegacyRoute('/blog/why-oasis')).toEqual({
      type: 'internal',
      to: '/resources#about-oasis',
    })
    expect(resolveLegacyRoute('/blog/not-exist')).toEqual({ type: 'external', to: BLOG_URL })
  })
})
