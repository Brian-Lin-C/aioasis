import { ArrowRight, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function OasisBanner() {
  return (
    <section id="oasis-resources" aria-label="AI绿洲资源区" className="mx-auto max-w-6xl px-4 pb-28 pt-4 sm:px-6">
      <div className="glass flex flex-col gap-6 rounded-3xl p-7 sm:p-9 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="flex items-center gap-2 font-mono2 text-[11px] uppercase tracking-[0.28em] text-sand">
            <Sprout aria-hidden size={16} /> AI绿洲
          </p>
          <h2 className="mt-3 font-display text-2xl font-semibold text-fg">主站里的资源区</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">工具驿站、学习小径、资源指南和小游戏，集中放在同一个入口。</p>
        </div>
        <Link to="/resources" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-oasis px-6 text-sm font-medium text-bg">
          进入AI绿洲 <ArrowRight aria-hidden size={17} />
        </Link>
      </div>
    </section>
  )
}
