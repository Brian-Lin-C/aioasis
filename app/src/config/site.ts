export const SITE_NAME = '过拟合的炸鱼薯条'
export const SITE_URL = 'https://aioasis.top'
export const EMAIL = 'lincheng0206@foxmail.com'
export const GITHUB_URL = 'https://github.com/Brian-Lin-C'

const configuredBlogUrl = import.meta.env.VITE_BLOG_URL?.trim() || 'https://blog.aioasis.top'
export const BLOG_URL = configuredBlogUrl.replace(/\/+$/, '')
export const BLOG_RSS_URL =
  import.meta.env.VITE_BLOG_RSS_URL?.trim() || `${BLOG_URL}/rss.xml`

export function getBlogPostUrl(slug: 'no-redis-no-mq' | 'wxwork-integration' | 'powerbi-epc-dashboard') {
  return `${BLOG_URL}/posts/${slug}/`
}
