export const CATEGORIES = [
  '对话',
  '绘画',
  '视频',
  '音频',
  '编程',
  '办公效率',
  '搜索研究',
  '开源模型',
  'Agent工作流',
  '提示词社区',
  '模型API',
  '云服务器',
  '设计3D',
  '实用工具',
] as const

export type Category = (typeof CATEGORIES)[number]

export type Pricing = '免费' | '部分免费' | '付费'
export type Origin = '国产' | '海外'

export interface Tool {
  id: string
  name: string
  nameEn?: string
  description: string
  url: string
  category: Category
  featured: boolean
  pricing: Pricing
  origin: Origin
  /** 国内是否可直连使用 */
  direct: boolean
  /** 一句话说明适合谁 / 什么场景 */
  bestFor: string
}

/* ── 绿洲小径 · Trails ───────────────────── */

export type TrailLevel = '新手' | '进阶' | '硬核'
export type TrailLang = '中文' | '英文' | '中英'
export type TrailKind = '官方文档' | '教程' | '练手项目' | '视频课' | '社区' | '工具书'

/** 小径上的一个路标：一条策展过的第三方学习资源 */
export interface TrailStep {
  id: string
  title: string
  /** 策展人一句话：为什么推荐它 */
  note: string
  url: string
  lang: TrailLang
  level: TrailLevel
  kind: TrailKind
  free: boolean
  /** 国内是否可直连访问（策展原则：同质量资源，直连优先） */
  direct: boolean
  /** 所属阶段名（如 "STAGE 1 · 编程地基"）；与上一个路标不同则渲染阶段分隔 */
  stage?: string
  /** 该阶段走完后的可验证产出（写在阶段第一个路标上） */
  stageGoal?: string
}

/** 一条学习路线：一串有序的路标 */
export interface Trail {
  id: string
  title: string
  en: string
  level: TrailLevel
  description: string
  steps: TrailStep[]
}

/* ── 绿洲游戏厅 · Arcade ────────────────── */

/** 一个挂载的小游戏：只收原创。本地静态文件放 public/toys/<slug>/，或填 embedUrl 远程嵌入 */
export interface Toy {
  /** 目录名，同时是路由 /toys/<slug> */
  slug: string
  /** 中文名 */
  name: string
  /** 英文小标 */
  nameEn: string
  /** 一句话简介（展示在卡片上） */
  description: string
  tags: string[]
  /** 远程嵌入地址（如 GitHub Pages 自动部署的试玩地址）：填了 iframe 优先加载它，游戏更新无需重发主站 */
  embedUrl?: string
  /** 本地入口文件名，默认 index.html（未填 embedUrl 时使用） */
  entry?: string
  author?: string
  /** 原仓库地址（合规署名用） */
  repo?: string
  /** 自制游戏标记：为 true 时展示「自制」标识 */
  original?: boolean
  /** 原许可证（如 MIT）；LICENSE 原文随游戏目录附带 */
  license?: string
}

