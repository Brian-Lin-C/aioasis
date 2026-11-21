import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { resolveLegacyRoute } from '../../lib/legacy-routes'

export function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => {
    window.location.replace(to)
  }, [to])

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-6 py-32">
      <p className="font-mono2 text-xs uppercase tracking-[0.3em] text-oasis">Blog has moved</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-fg">正在前往新博客</h1>
      <p className="mt-4 leading-7 text-muted">如果没有自动跳转，请使用下面的明确入口。</p>
      <a
        href={to}
        rel="noopener noreferrer"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-oasis px-6 text-sm font-medium text-bg"
      >
        继续前往
      </a>
    </div>
  )
}

export default function LegacyRedirect() {
  const { pathname } = useLocation()
  const target = resolveLegacyRoute(pathname)
  return target.type === 'internal' ? (
    <Navigate to={target.to} replace />
  ) : (
    <ExternalRedirect to={target.to} />
  )
}
