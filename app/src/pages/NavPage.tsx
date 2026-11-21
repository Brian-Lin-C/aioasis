import { useMemo, useState } from 'react'
import { ArrowUpRight, Search } from 'lucide-react'
import { tools } from '../data/tools'
import { CATEGORIES, type Category } from '../types/content'
import { filterTools } from '../lib/filter-tools'
import MaskReveal from '../components/motion/MaskReveal'

export default function NavPage({
  embedded = false,
  headingLevel: Heading = 'h2',
}: {
  embedded?: boolean
  headingLevel?: 'h1' | 'h2'
}) {
  const [category, setCategory] = useState<Category | '全部'>('全部')
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => filterTools(tools, category, query), [category, query])

  return (
    <section id="tools" aria-label="AI 工具驿站" className={embedded ? 'mt-12 scroll-mt-28' : 'mx-auto max-w-6xl px-6 pb-32 pt-32 md:pt-40'}>
      <MaskReveal>
        <span className="font-mono2 text-[11px] uppercase tracking-[0.4em] text-sand">Stations</span>
      </MaskReveal>
      <MaskReveal delay={0.12}>
        <Heading className="mt-3 font-display text-[clamp(2rem,6vw,3.5rem)] font-bold text-fg">AI 工具驿站</Heading>
      </MaskReveal>
      <MaskReveal delay={0.2}>
        <p className="mt-4 max-w-[36em] text-muted">
          沿路标记的水源——{tools.length} 个策展过的 AI 工具。最后审核：2026-11-20；价格、可用性与直连状态可能变化，请以官方页面为准。
        </p>
      </MaskReveal>

      <div className="mt-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['全部', ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`min-h-11 rounded-full px-4 py-1.5 font-mono2 text-xs tracking-[0.2em] transition-colors duration-500 ${
                category === c
                  ? 'border border-oasis bg-oasis text-bg'
                  : 'glass text-muted hover:border-oasis/50 hover:text-fg'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="glass flex min-h-11 items-center gap-2 rounded-full px-4 py-2 transition-colors duration-500 focus-within:border-oasis/50 md:w-64">
          <span className="sr-only">搜索工具</span>
          <Search aria-hidden size={16} className="shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索工具…"
            className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted"
          />
        </label>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <a
            key={t.id}
            href={t.url}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="进入"
            className="glass glass-hover group flex h-full flex-col justify-between gap-8 rounded-2xl p-6"
          >
            <div className="flex items-start justify-between">
              <span className="font-mono2 text-[10px] uppercase tracking-[0.3em] text-sand">
                {t.category}
                {t.featured && <span className="ml-2 text-oasis">· 精选</span>}
              </span>
              <ArrowUpRight
                size={16}
                className="text-muted transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-oasis"
              />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-fg transition-colors duration-500 group-hover:text-oasis">
                {t.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.description}</p>
              <p className="mt-3 text-xs text-fg/70">适合：{t.bestFor}</p>
              <div className="mt-4 flex flex-wrap gap-2 font-mono2 text-[10px] tracking-[0.15em]">
                <span className="rounded-full border border-oasis/30 px-2.5 py-0.5 text-oasis">
                  {t.pricing}
                </span>
                <span className="rounded-full border border-fg/15 px-2.5 py-0.5 text-muted">
                  {t.origin}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 ${
                    t.direct ? 'border-sand/40 text-sand' : 'border-fg/15 text-muted'
                  }`}
                >
                  {t.direct ? '国内直连' : '需代理'}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-16 text-center font-mono2 text-sm text-muted">
          这片沙漠暂时没有水源，换个关键词试试。
        </p>
      )}
    </section>
  )
}
