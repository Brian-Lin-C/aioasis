import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../../data/projects'
import { SectionHeading } from './AboutSection'
import MaskReveal from '../../components/motion/MaskReveal'
import Magnetic from '../../components/motion/Magnetic'

export default function ProjectsSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-28 md:py-40">
      <SectionHeading en="Selected work" zh="精选项目" />
      <div className="grid gap-5 md:grid-cols-3">
        {projects.map((project, index) => (
          <MaskReveal key={project.slug} delay={index * 0.08} className="h-full [&>div]:h-full">
            <Link
              to={`/projects/${project.slug}`}
              className="glass glass-hover group flex h-full flex-col rounded-2xl p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono2 text-xs text-sand">0{index + 1}</span>
                <ArrowUpRight size={17} className="text-muted transition-colors group-hover:text-oasis" />
              </div>
              <h3 className="mt-8 font-display text-xl font-semibold leading-snug text-fg">{project.title}</h3>
              <p className="mt-4 flex-1 text-sm leading-7 text-muted">{project.summary}</p>
              <p className="mt-7 border-t border-fg/10 pt-4 font-mono2 text-[10px] leading-5 text-oasis">{project.period}</p>
            </Link>
          </MaskReveal>
        ))}
      </div>
      <MaskReveal delay={0.2}>
        <div className="mt-10 text-center">
          <Magnetic>
            <Link
              to="/projects"
              className="inline-block rounded-full border border-oasis/40 px-8 py-3 font-mono2 text-xs uppercase tracking-[0.3em] text-oasis transition-all duration-500 hover:bg-oasis hover:text-bg active:scale-95"
            >
              查看项目详情 →
            </Link>
          </Magnetic>
        </div>
      </MaskReveal>
    </section>
  )
}
