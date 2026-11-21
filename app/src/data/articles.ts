import { getBlogPostUrl } from '../config/site'

export interface FeaturedArticle {
  slug: string
  title: string
  date: string
  category: string
  excerpt: string
  href: string
  external: boolean
}

const migratedArticles: FeaturedArticle[] = [
  {
    slug: 'no-redis-no-mq',
    title: '运维原型复盘（一）：没有 Redis 和 MQ，怎样做架构取舍',
    date: '2026-10-18',
    category: '项目复盘',
    excerpt: '个人全栈原型的轻量通知设计：数据库 outbox、即时任务与定时兜底如何组合，以及它不等于生产业绩的边界。',
    href: getBlogPostUrl('no-redis-no-mq'),
    external: true,
  },
  {
    slug: 'wxwork-integration',
    title: '运维原型复盘（二）：企业微信登录、通知与回调',
    date: '2026-10-26',
    category: '项目复盘',
    excerpt: '把企业微信免登、可信域名、回调和本地联调串起来，记录 Agent 辅助原型中的真实问题与调试顺序。',
    href: getBlogPostUrl('wxwork-integration'),
    external: true,
  },
  {
    slug: 'powerbi-epc-dashboard',
    title: '从多表合并到单页联动：住宅能效看板复盘',
    date: '2026-11-08',
    category: '数据分析',
    excerpt: '单页 Power BI 住宅能效看板：8 表、8 条 M 查询与两个 ONS Excel 数据源，记录隐式聚合、重叠五年窗口和中位数估算 CO2 的边界。',
    href: getBlogPostUrl('powerbi-epc-dashboard'),
    external: true,
  },
]

export function getFeaturedArticles(): FeaturedArticle[] {
  return [...migratedArticles]
}
