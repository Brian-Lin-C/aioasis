import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'
import MaskReveal from '../components/motion/MaskReveal'

export default function ProjectsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 pb-28 pt-32 md:pt-40">
      <MaskReveal>
        <p className="font-mono2 text-[11px] uppercase tracking-[0.35em] text-oasis">Selected work</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-fg md:text-5xl">精选项目</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted md:text-base">
          不只展示技术名词，也说明我做了什么、怎样取舍，以及哪些结果还没有被证据支持。
        </p>
      </MaskReveal>

      <div className="mt-14 space-y-5">
        {projects.map((project, index) => (
          <MaskReveal key={project.slug} delay={index * 0.08}>
            <Link
              to={`/projects/${project.slug}`}
              className="glass glass-hover group block rounded-2xl p-6 md:p-9"
            >
              <div className="flex items-start justify-between gap-6">
                <span className="font-mono2 text-xs text-sand">0{index + 1}</span>
                <ArrowUpRight
                  size={20}
                  className="shrink-0 text-muted transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-oasis"
                />
              </div>
              <p className="mt-5 font-mono2 text-[10px] tracking-[0.12em] text-oasis">{project.status}</p>
              <h2 className="mt-3 font-display text-2xl font-semibold text-fg md:text-3xl">{project.title}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">{project.summary}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {project.tech.map((item) => (
                  <span key={item} className="rounded-full border border-fg/10 px-3 py-1 text-xs text-muted">
                    {item}
                  </span>
                ))}
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-sm text-oasis">
                查看项目详情 <ArrowUpRight size={16} />
              </span>
            </Link>
          </MaskReveal>
        ))}
      </div>
    </main>
  )
}
