import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BLOG_URL } from '../../config/site'
import RollingText from '../../components/motion/RollingText'

export default function HeroSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-32 pb-24 sm:px-6 md:pt-44 md:pb-32">
      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-10 lg:col-start-2">
          <p className="flex items-center gap-2 text-sm text-muted">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-oasis" aria-hidden />
            个人主页 · 数据科学与 AI 应用
          </p>
          <h1 className="mt-8 font-display text-[clamp(2.5rem,7vw,5.4rem)] font-semibold leading-[1.14] tracking-tight text-fg">
            过拟合的炸鱼薯条
          </h1>
          <p className="mt-10 max-w-[22em] text-xl leading-relaxed text-fg md:text-2xl">
            记录我把需求做成作品、把问题写成文章的过程。
          </p>
          <p className="mt-4 max-w-[34em] leading-8 text-muted">
            数据科学出身，平时写 Python 和 TypeScript。一边做数据与 AI 原型，一边折腾自己的小网站和小游戏——复盘里只写证据撑得住的结论。
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-4 text-base">
            <Link to="/projects" className="pressable group inline-flex items-center gap-2 text-fg link-sweep">
              <RollingText text="查看项目" />
              <ArrowUpRight aria-hidden size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <a href={BLOG_URL} target="_blank" rel="noopener noreferrer" className="pressable group inline-flex items-center gap-2 text-fg link-sweep">
              <RollingText text="阅读博客" />
              <ArrowUpRight aria-hidden size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <Link to="/resources/experiments" className="pressable group inline-flex items-center gap-2 text-fg link-sweep">
              <RollingText text="玩小游戏" />
              <ArrowUpRight aria-hidden size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <Link
            to="/projects/puri-ai-ops"
            className="mt-12 inline-flex items-center gap-2 font-mono2 text-xs text-muted underline decoration-[color:var(--line)] underline-offset-4 transition-colors duration-150 hover:text-oasis"
          >
            最近更新 · 医院设备运维管理系统原型
          </Link>
        </div>
      </div>
    </section>
  )
}
