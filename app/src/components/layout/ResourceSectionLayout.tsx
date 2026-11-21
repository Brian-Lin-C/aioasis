import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { resourceSections, type ResourceSectionSlug } from '../../data/resource-sections'

export default function ResourceSectionLayout({
  section,
  children,
}: {
  section: ResourceSectionSlug
  children: ReactNode
}) {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-32 md:px-8 md:pt-40">
      <Link
        to="/resources"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-oasis"
      >
        <ArrowLeft size={15} aria-hidden />
        返回资源区
      </Link>
      <nav aria-label="资源区导航" className="mt-8 flex flex-wrap gap-2 border-b border-fg/10 pb-6">
        {resourceSections.map((item) => (
          <Link
            key={item.slug}
            to={`/resources/${item.slug}`}
            aria-current={item.slug === section ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-center font-mono2 text-xs tracking-[0.12em] transition-colors ${
              item.slug === section
                ? 'border border-oasis bg-oasis text-bg'
                : 'glass text-muted hover:border-oasis/50 hover:text-fg'
            }`}
          >
            {item.title}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  )
}
