import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Project } from '../../data/projects'

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="h-full">
      <Link
        to={`/projects/${project.slug}`}
        className="glass glass-hover group flex h-full flex-col rounded-2xl p-6 md:p-7"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono2 text-xs text-sand">0{index + 1}</span>
          <ArrowUpRight aria-hidden size={18} className="shrink-0 text-muted transition-colors group-hover:text-oasis" />
        </div>
        <div className="mt-6 flex flex-col gap-1 font-mono2 text-[10px] leading-5 tracking-[0.08em]">
          <span className="text-sand">{project.period}</span>
          <span className="text-oasis">{project.status}</span>
        </div>
        <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-fg md:text-2xl">{project.title}</h3>
        <p className="mt-4 text-sm leading-7 text-muted">{project.summary}</p>
        <div className="mt-5 border-l-2 border-sand/50 pl-4">
          <p className="font-mono2 text-[10px] uppercase tracking-[0.2em] text-sand">TL;DR</p>
          <p className="mt-2 flex-1 text-sm leading-7 text-muted">{project.tldr}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {project.tech.slice(0, 4).map((item) => (
            <span key={item} className="rounded-full border border-fg/10 px-3 py-1 text-xs text-muted">{item}</span>
          ))}
        </div>
        <span className="mt-7 inline-flex min-h-11 items-center gap-2 border-t border-fg/10 pt-4 text-sm text-oasis">
          查看项目详情 <ArrowUpRight aria-hidden size={16} />
        </span>
      </Link>
    </article>
  )
}
