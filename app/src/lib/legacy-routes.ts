import { BLOG_URL, getBlogPostUrl } from '../config/site'

export type LegacyRouteTarget =
  | { type: 'internal'; to: string }
  | { type: 'external'; to: string }

const resourceTargets: Record<string, string> = {
  '/nav': '/resources#tools',
  '/trails': '/resources#trails',
  '/toys': '/resources#experiments',
}

const blogTargets: Record<string, LegacyRouteTarget> = {
  'no-redis-no-mq': { type: 'external', to: getBlogPostUrl('no-redis-no-mq') },
  'wxwork-integration': { type: 'external', to: getBlogPostUrl('wxwork-integration') },
  'ai-toolbox-2026': { type: 'internal', to: '/guides/ai-toolbox-2026' },
  'learning-path': { type: 'internal', to: '/guides/learning-path' },
  'why-oasis': { type: 'internal', to: '/resources#about-oasis' },
}

export function resolveLegacyRoute(pathname: string): LegacyRouteTarget {
  if (resourceTargets[pathname]) return { type: 'internal', to: resourceTargets[pathname] }
  if (pathname === '/blog') return { type: 'external', to: BLOG_URL }
  if (pathname.startsWith('/blog/')) {
    const slug = decodeURIComponent(pathname.slice('/blog/'.length)).replace(/\/+$/, '')
    return blogTargets[slug] ?? { type: 'external', to: BLOG_URL }
  }
  return { type: 'internal', to: '/' }
}
