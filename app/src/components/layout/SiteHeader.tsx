import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import OasisMark from '../brand/OasisMark'
import ThemeToggle from '../motion/ThemeToggle'
import RollingText from '../motion/RollingText'
import { BLOG_URL, SITE_NAME } from '../../config/site'

const NAV = [
  { zh: '首页', to: '/' },
  { zh: '项目', to: '/projects' },
  { zh: '资源', to: '/resources' },
]

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (open) closeRef.current?.focus()
    else if (wasOpen.current) triggerRef.current?.focus()
    wasOpen.current = open
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `nav-item link-sweep inline-flex min-h-11 items-center px-3 text-sm transition-colors duration-150 ${isActive ? 'text-fg font-medium' : 'text-muted hover:text-fg'}`

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[80] flex items-center justify-between gap-2 px-4 transition-colors sm:px-6 md:px-10 ${scrolled ? 'border-b border-fg/10 bg-bg/80 py-2 backdrop-blur-xl' : 'border-b border-transparent py-3'}`}>
        <Link to="/" className="shrink-0 whitespace-nowrap font-display text-base font-semibold text-fg sm:text-lg">
          <OasisMark className="oasis-mark mr-2" />{SITE_NAME}
        </Link>
        <div className="flex items-center gap-1 sm:gap-3">
          <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkCls} end={item.to === '/'} aria-label={item.zh}>
                {({ isActive }) => (
                  <span data-active={isActive} className="contents">
                    <RollingText text={item.zh} />
                  </span>
                )}
              </NavLink>
            ))}
            <a
              href={BLOG_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="博客"
              className="nav-item link-sweep inline-flex min-h-11 items-center gap-1 px-3 text-sm text-muted transition-colors duration-150 hover:text-fg"
            >
              <RollingText text="博客" />
              <ArrowUpRight aria-hidden size={13} className="opacity-60" />
            </a>
          </nav>
          <ThemeToggle />
          <button ref={triggerRef} type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-fg lg:hidden" onClick={() => setOpen(true)} aria-label="打开菜单" aria-expanded={open} aria-controls="mobile-menu">
            <Menu aria-hidden size={22} />
          </button>
        </div>
      </header>

      {open && (
          <motion.div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="站点菜单"
            className="fixed inset-0 z-[95] flex flex-col overflow-y-auto overscroll-contain bg-bg/95 px-4 backdrop-blur sm:px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}
          >
            <div className="flex justify-end py-3">
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="关闭菜单" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-fg">
                <X aria-hidden size={24} />
              </button>
            </div>
            <nav aria-label="移动导航" className="flex flex-1 flex-col items-center justify-center gap-5 py-10">
              {NAV.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center px-5 font-display text-3xl text-fg">
                  {item.zh}
                </NavLink>
              ))}
              <a href={BLOG_URL} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center px-5 font-display text-3xl text-fg">博客↗</a>
            </nav>
          </motion.div>
      )}
    </>
  )
}
