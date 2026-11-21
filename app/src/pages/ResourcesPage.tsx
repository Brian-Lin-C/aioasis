import { Link } from 'react-router-dom'
import { ArrowUpRight, BookOpen, Play } from 'lucide-react'
import { loadGuides } from '../lib/guides'
import { toys } from '../data/toys'
import MaskReveal from '../components/motion/MaskReveal'
import NavPage from './NavPage'
import TrailsPage from './TrailsPage'

const resourceLinks = [
  ['#guides', '资源指南'],
  ['#tools', '工具驿站'],
  ['#trails', '学习小径'],
  ['#experiments', '小实验'],
] as const

export default function ResourcesPage() {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-32 sm:px-6 md:pt-40">
      <MaskReveal>
        <p className="font-mono2 text-[11px] uppercase tracking-[0.35em] text-sand">AI Oasis resources</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-fg md:text-5xl">AI绿洲 · 资源区</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted md:text-base">
          在漫天的噪音里，过滤出少量真正解渴的东西。驿站与小径合并在这里，原游戏厅只保留小实验入口。
        </p>
      </MaskReveal>

      <nav aria-label="资源区导航" className="mt-8 flex flex-wrap gap-2">
        {resourceLinks.map(([href, label]) => (
          <Link key={href} to={`/resources${href}`} className="glass inline-flex min-h-11 items-center rounded-full px-4 text-xs text-muted transition-colors hover:border-oasis/50 hover:text-oasis">
            {label}
          </Link>
        ))}
      </nav>

      <section id="guides" aria-label="资源指南" className="mt-20 scroll-mt-28">
        <MaskReveal>
          <p className="font-mono2 text-[11px] uppercase tracking-[0.3em] text-sand">Guides</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-fg">资源指南</h2>
          <p className="mt-4 text-sm leading-7 text-muted">只保留审核后的工具箱与学习路线；运维文章统一在新博客维护。最后审核：2026-11-20。</p>
        </MaskReveal>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {loadGuides().map((guide) => (
            <article key={guide.slug}>
              <Link to={`/guides/${guide.slug}`} className="glass glass-hover group flex h-full flex-col rounded-2xl p-6">
                <BookOpen aria-hidden size={20} className="text-oasis" />
                <div className="mt-5 flex gap-3 font-mono2 text-[11px] text-sand">
                  <time dateTime={guide.date}>{guide.date}</time><span>{guide.category}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-fg group-hover:text-oasis">{guide.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-7 text-muted">{guide.excerpt}</p>
                <span className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm text-oasis">阅读指南 <ArrowUpRight aria-hidden size={15} /></span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <NavPage embedded />
      <TrailsPage embedded />

      <section id="experiments" aria-label="小实验" className="mt-24 scroll-mt-28">
        <MaskReveal>
          <p className="font-mono2 text-[11px] uppercase tracking-[0.3em] text-sand">Small experiments</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-fg">小实验</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">轻量的浏览器互动与开源小游戏，不再单独占据主导航。</p>
        </MaskReveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {toys.map((toy) => (
            <article key={toy.slug} className="glass rounded-2xl p-5">
              <h3 className="font-display text-lg font-semibold text-fg">{toy.name}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{toy.description}</p>
              <Link to={`/toys/${toy.slug}`} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-oasis">
                <Play aria-hidden size={15} /> 打开小实验
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="about-oasis" aria-label="为什么是 AI绿洲" className="mt-24 scroll-mt-28 border-l-2 border-sand/50 pl-5 sm:pl-7">
        <h2 className="font-display text-2xl font-semibold text-fg">为什么是 AI绿洲</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">
          AI绿洲不是另一个主品牌，而是主站里的资源角落：收藏真正用过的工具、能循着走的学习路标，以及经过审核的指南。它帮助内容被找到，不替代项目与技术写作。
        </p>
      </section>
    </div>
  )
}
