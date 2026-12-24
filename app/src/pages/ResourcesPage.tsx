import { ArrowUpRight } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import MaskReveal from '../components/motion/MaskReveal'
import { getResourceSection, resourceSections } from '../data/resource-sections'

export default function ResourcesPage() {
  const { hash } = useLocation()
  const legacySection = getResourceSection(hash.slice(1))

  if (legacySection) {
    return <Navigate to={`/resources/${legacySection.slug}`} replace />
  }

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-32 md:px-8 md:pt-40">
      <MaskReveal>
        <span className="font-mono2 text-[11px] uppercase tracking-[0.4em] text-sand">AI Oasis · Resources</span>
        <h1 className="mt-4 font-display text-4xl font-bold text-fg md:text-5xl">AI绿洲 · 资源区</h1>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted">
          这里保留我审核过的资源指南、AI 工具、学习路径和小游戏。它们是主站的附属内容，不替代项目与博客，也不承诺第三方链接长期可用。
        </p>
      </MaskReveal>

      <nav aria-label="资源区导航" className="mt-14">
        <div className="grid gap-5 md:grid-cols-2">
          {resourceSections.map((section) => (
            <Link
              key={section.slug}
              to={`/resources/${section.slug}`}
              className="glass glass-hover group flex min-h-56 flex-col justify-between rounded-2xl p-7"
            >
              <div>
                <span className="font-mono2 text-[11px] uppercase tracking-[0.3em] text-sand">{section.english}</span>
                <h2 className="mt-4 font-display text-3xl font-semibold text-fg group-hover:text-oasis">{section.title}</h2>
                <p className="mt-4 max-w-md leading-relaxed text-muted">{section.description}</p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm text-oasis">进入{section.title} <ArrowUpRight size={15} aria-hidden /></span>
            </Link>
          ))}
        </div>
      </nav>

      <section id="about-oasis" aria-label="为什么是 AI绿洲" className="mt-24 scroll-mt-28 border-t border-fg/10 pt-14">
        <MaskReveal>
          <span className="font-mono2 text-[11px] uppercase tracking-[0.4em] text-sand">Why AI Oasis</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-fg">为什么是 AI绿洲</h2>
          <p className="mt-4 max-w-[36em] text-muted">
            在漫天的噪音里，过滤出少量真正解渴的东西。AI绿洲是主站的资源区：整理我实际用过、研究过或认为值得参考的工具与路线，不代表我在持续运营一个大型资源平台。
          </p>
          <p className="mt-4 max-w-[36em] text-muted">资源区保留参考价值；个人经历、项目证据与复盘分别以项目页和博客为准。</p>
        </MaskReveal>
      </section>
    </div>
  )
}
