import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { toys } from '../data/toys'
import { scrollToTop, setScrollLocked } from '../hooks/useLenis'

/** 全屏游玩页：顶部一条返回栏，其余全部留给游戏 iframe（沙盒隔离）。锁定外层滚动防止滚轮穿透导致画面跑偏 */
export default function ToyPlayPage() {
  const { slug } = useParams<{ slug: string }>()
  const toy = toys.find((t) => t.slug === slug)

  useEffect(() => {
    scrollToTop()
    window.scrollTo(0, 0)
    setScrollLocked(true)
    const prevOverscroll = document.documentElement.style.overscrollBehavior
    document.documentElement.style.overscrollBehavior = 'none'
    return () => {
      setScrollLocked(false)
      document.documentElement.style.overscrollBehavior = prevOverscroll
      scrollToTop()
    }
  }, [])

  if (!toy) {
    return (
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-5 px-6 text-center">
        <p className="font-display text-2xl font-bold text-fg">没有找到这个小游戏</p>
        <Link
          to="/resources/experiments"
          className="rounded-full border border-oasis/40 px-5 py-2 font-mono2 text-xs tracking-[0.2em] text-oasis transition-all duration-500 hover:bg-oasis hover:text-bg"
        >
          返回小游戏
        </Link>
      </div>
    )
  }

  const src = toy.embedUrl ?? `${import.meta.env.BASE_URL}toys/${toy.slug}/${toy.entry ?? 'index.html'}`

  return (
    <div className="flex h-screen flex-col overflow-hidden pt-16 md:pt-20">
      <div className="flex items-center justify-between gap-4 border-b border-fg/10 px-4 py-2.5 md:px-6">
        <Link
          to="/resources/experiments"
          className="flex min-h-11 items-center gap-2 rounded-full px-2 font-mono2 text-xs tracking-[0.2em] text-muted transition-colors duration-500 hover:text-fg"
        >
          <ArrowLeft size={14} />
          小游戏
        </Link>
        <div className="flex min-w-0 items-baseline gap-2">
          <h1 className="truncate font-display text-sm font-semibold text-fg">{toy.name}</h1>
          {toy.original && <span className="shrink-0 rounded-full border border-oasis/40 bg-oasis/10 px-1.5 py-0.5 text-[10px] font-medium text-oasis">自制</span>}
          <span className="hidden font-mono2 text-[10px] uppercase tracking-[0.2em] text-sand sm:inline">
            {toy.nameEn}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {toy.repo && (
            <a
              href={toy.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 font-mono2 text-xs tracking-[0.15em] text-muted transition-colors duration-500 hover:text-sand sm:flex"
            >
              {toy.original ? '源码' : `原作${toy.license ? ` · ${toy.license}` : ''}`}
            </a>
          )}
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 font-mono2 text-xs tracking-[0.15em] text-muted transition-colors duration-500 hover:text-oasis"
          >
            <ExternalLink size={13} />
            <span className="hidden sm:inline">新窗口</span>
          </a>
        </div>
      </div>
      <iframe
        src={src}
        title={toy.name}
        data-lenis-prevent
        allow="autoplay; fullscreen; gamepad; pointer-lock"
        className="w-full flex-1 border-0 bg-bg"
      />
    </div>
  )
}
