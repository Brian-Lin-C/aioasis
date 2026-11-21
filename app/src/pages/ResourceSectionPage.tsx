import { useMemo } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { loadGuides } from '../lib/guides'
import { toys } from '../data/toys'
import { resourceSections, type ResourceSectionSlug } from '../data/resource-sections'
import ResourceSectionLayout from '../components/layout/ResourceSectionLayout'
import NavPage from './NavPage'
import TrailsPage from './TrailsPage'
import MaskReveal from '../components/motion/MaskReveal'

export type { ResourceSectionSlug } from '../data/resource-sections'

function GuidesSection() {
  const guides = useMemo(() => loadGuides(), [])
  return (
    <section id="guides" aria-label="资源指南" className="mt-12 scroll-mt-28">
      <MaskReveal>
        <span className="font-mono2 text-[11px] uppercase tracking-[0.4em] text-sand">Guides</span>
        <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.5rem)] font-bold text-fg">资源指南</h1>
        <p className="mt-4 max-w-[36em] text-muted">
          工具箱、学习路径和建站复盘。内容基于本地材料审核；外部链接、工具政策与可用性请以官方页面为准。
        </p>
      </MaskReveal>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {guides.map((guide) => (
          <Link key={guide.slug} to={`/guides/${guide.slug}`} className="glass glass-hover group flex min-h-56 flex-col justify-between rounded-2xl p-6">
            <div>
              <span className="font-mono2 text-[11px] uppercase tracking-[0.25em] text-sand">{guide.date}</span>
              <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-fg group-hover:text-oasis">{guide.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{guide.excerpt}</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-sm text-oasis">阅读指南 <ArrowUpRight size={14} aria-hidden /></span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function ExperimentsSection() {
  return (
    <section id="experiments" aria-label="小实验" className="mt-12 scroll-mt-28">
      <MaskReveal>
        <span className="font-mono2 text-[11px] uppercase tracking-[0.4em] text-sand">Lab</span>
        <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.5rem)] font-bold text-fg">小实验</h1>
        <p className="mt-4 max-w-[36em] text-muted">保留几个浏览器里就能使用的小实验。只描述当前功能，不承诺完整产品、账号系统或持续服务。</p>
      </MaskReveal>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {toys.map((toy) => (
          <Link key={toy.slug} to={`/toys/${toy.slug}`} className="glass glass-hover group flex min-h-56 flex-col justify-between rounded-2xl p-6">
            <div>
              <span className="font-mono2 text-[11px] uppercase tracking-[0.25em] text-sand">{toy.nameEn}</span>
              <h2 className="mt-4 font-display text-xl font-semibold text-fg group-hover:text-oasis">{toy.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{toy.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">{toy.tags.map((tag) => <span key={tag} className="rounded-full border border-fg/15 px-2.5 py-0.5 font-mono2 text-[10px] text-muted">{tag}</span>)}</div>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-sm text-oasis">打开小实验 <ArrowUpRight size={14} aria-hidden /></span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function ResourceSectionPage({ section }: { section: ResourceSectionSlug }) {
  if (!resourceSections.some((item) => item.slug === section)) return null
  return (
    <ResourceSectionLayout section={section}>
      {section === 'guides' && <GuidesSection />}
      {section === 'tools' && <NavPage embedded headingLevel="h1" />}
      {section === 'trails' && <TrailsPage embedded headingLevel="h1" />}
      {section === 'experiments' && <ExperimentsSection />}
    </ResourceSectionLayout>
  )
}
