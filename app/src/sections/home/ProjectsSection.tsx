import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { projects, type Project } from '../../data/projects'
import { SectionHeading } from './AboutSection'
import RollingText from '../../components/motion/RollingText'

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      aria-label="精选项目"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28"
    >
      <div className="flex items-end justify-between gap-4">
        <SectionHeading en="01 · Selected work" zh="精选项目" />
        <Link to="/projects" className="mb-12 inline-flex shrink-0 items-center gap-1.5 text-sm text-muted hover:text-fg md:mb-14">
          <RollingText text="全部项目" />
          <ArrowUpRight aria-hidden size={15} />
        </Link>
      </div>

      <div className="border-b border-[color:var(--line)]">
        {projects.slice(0, 3).map((project: Project) => (
          <article key={project.slug} className="border-t border-[color:var(--line)] first:border-t-0">
            <Link
              to={`/projects/${project.slug}`}
              className="group block rounded-sm py-7 transition-colors duration-150 md:py-8"
            >
              <div className="grid items-baseline gap-3 md:grid-cols-12 md:gap-6">
                <span className="font-mono2 text-xs text-muted md:col-span-2">{project.period}</span>
                <div className="md:col-span-8">
                  <h3 className="font-display text-2xl font-semibold leading-snug text-fg transition-colors duration-150 group-hover:text-oasis md:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{project.subtitle}</p>
                  <p className="mt-3 font-mono2 text-[11px] text-muted/80">{project.tech.slice(0, 3).join(' / ')}</p>
                </div>
                <span className="flex items-center justify-end gap-2 text-sm text-muted transition-colors duration-150 group-hover:text-fg md:col-span-2">
                  <ArrowUpRight aria-hidden size={20} className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}
