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
      <nav aria-label="资源区导航" className="mt-8 flex flex-wrap gap-x-2 gap-y-1 border-b border-fg/10">
        {resourceSections.map((item) => (
          <Link
            key={item.slug}
            to={`/resources/${item.slug}`}
            aria-current={item.slug === section ? 'page' : undefined}
            className={`-mb-px inline-flex min-h-11 items-center justify-center border-b-2 px-4 text-sm transition-colors duration-150 ${
              item.slug === section
                ? 'border-oasis font-medium text-fg'
                : 'border-transparent text-muted hover:text-fg'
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
