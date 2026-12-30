import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import RollingText from '../../components/motion/RollingText'

export default function OasisBanner() {
  return (
    <section id="oasis-resources" aria-label="AI绿洲资源区" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="flex flex-col gap-6 rounded-lg border border-[color:var(--line)] bg-[color:var(--bg-2)] px-6 py-8 md:flex-row md:items-center md:justify-between md:px-9 md:py-10">
        <div>
          <p className="font-mono2 text-xs text-oasis">AI 绿洲 · 资源区</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-fg md:text-3xl">工具、学习小径和小游戏</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
            工具驿站、学习路线、词典和小游戏收在同一个入口里，随用随取。
          </p>
        </div>
        <Link
          to="/resources"
          className="inline-flex shrink-0 items-center gap-2 text-base text-fg link-underline hover:text-oasis"
        >
          <RollingText text="进入 AI 绿洲" />
          <ArrowUpRight aria-hidden size={18} />
        </Link>
      </div>
    </section>
  )
}
