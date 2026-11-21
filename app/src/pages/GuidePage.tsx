import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getGuide } from '../lib/guides'

export default function GuidePage() {
  const { slug } = useParams()
  const guide = getGuide(slug)

  if (!guide) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-start justify-center px-4 py-32 sm:px-6">
        <p className="font-mono2 text-xs uppercase tracking-[0.3em] text-sand">Guide not found</p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-fg">没有找到这篇资源指南</h1>
        <Link to="/resources#guides" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-oasis">
          <ArrowLeft aria-hidden size={16} /> 返回资源指南
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-3xl px-4 pb-28 pt-32 sm:px-6 md:pt-40">
      <Link to="/resources#guides" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-oasis">
        <ArrowLeft aria-hidden size={16} /> 返回资源指南
      </Link>
      <header className="mt-10 border-b border-fg/10 pb-10">
        <div className="flex flex-wrap gap-3 font-mono2 text-[11px] text-sand">
          <time dateTime={guide.date}>{guide.date}</time><span>{guide.category}</span><span>{guide.readingMinutes} 分钟阅读</span>
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold leading-tight text-fg md:text-5xl">{guide.title}</h1>
        <p className="mt-5 text-base leading-8 text-muted">{guide.excerpt}</p>
      </header>
      <div className="prose-oasis mt-10" dangerouslySetInnerHTML={{ __html: guide.html }} />
    </article>
  )
}
