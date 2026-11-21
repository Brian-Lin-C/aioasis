export type ResourceSectionSlug = 'guides' | 'tools' | 'trails' | 'experiments'

export interface ResourceSection {
  slug: ResourceSectionSlug
  title: string
  english: string
  description: string
}

export const resourceSections: ResourceSection[] = [
  {
    slug: 'guides',
    title: '资源指南',
    english: 'Guides',
    description: '经过审核的工具箱、学习路径和建站复盘文章。',
  },
  {
    slug: 'tools',
    title: '工具驿站',
    english: 'Stations',
    description: '按用途、价格和访问条件整理 AI 工具，保留搜索与分类筛选。',
  },
  {
    slug: 'trails',
    title: '学习小径',
    english: 'Trails',
    description: '把官方文档与课程排成可以逐步完成的学习路线。',
  },
  {
    slug: 'experiments',
    title: '小实验',
    english: 'Lab',
    description: '保留真正能用的小工具，不承诺完整产品或持续服务。',
  },
]

export function getResourceSection(slug: string): ResourceSection | undefined {
  return resourceSections.find((section) => section.slug === slug)
}
