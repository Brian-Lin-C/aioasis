import { ArrowRight, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import OasisScene from '../../components/canvas/OasisScene'
import OasisMark from '../../components/brand/OasisMark'
import { BLOG_URL } from '../../config/site'

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 py-28 sm:px-6">
      <OasisScene />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <p className="font-mono2 text-[10px] uppercase leading-6 tracking-[0.18em] text-sand sm:text-[11px] sm:tracking-[0.28em]">
          数据科学 · AI 应用 · 项目原型 · 技术写作
        </p>
        <h1 className="mt-7 flex max-w-full items-center justify-center gap-[0.12em] font-display text-[clamp(2rem,9vw,6.5rem)] font-bold leading-tight tracking-tight text-fg">
          <OasisMark className="oasis-mark shrink-0" />
          <span>过拟合的炸鱼薯条</span>
        </h1>
        <p className="mt-7 max-w-[30em] text-base leading-8 text-muted md:text-lg">
          记录我把需求做成作品、把问题写成文章的过程。
        </p>
        <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            to="/projects"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-oasis px-7 text-sm font-medium text-bg transition-colors hover:bg-oasis/85"
          >
            查看项目 <ArrowRight aria-hidden size={17} />
          </Link>
          <a
            href={BLOG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-7 text-sm font-medium text-fg transition-colors hover:border-oasis/50 hover:text-oasis"
          >
            阅读博客 <BookOpen aria-hidden size={17} />
          </a>
        </div>
        <Link
          to="/projects/puri-ai-ops"
          className="mt-8 inline-flex min-h-11 items-center rounded-full px-3 text-center font-mono2 text-[11px] leading-5 tracking-[0.08em] text-sand underline decoration-sand/30 underline-offset-4 transition-colors hover:text-oasis"
        >
          最近更新 · 医院设备运维管理系统原型
        </Link>
      </div>
    </section>
  )
}
