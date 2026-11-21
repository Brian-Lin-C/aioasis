import { Link } from 'react-router-dom'
import { projects } from '../../data/projects'
import { SectionHeading } from './AboutSection'
import MaskReveal from '../../components/motion/MaskReveal'
import ProjectCard from '../../components/projects/ProjectCard'

export default function ProjectsSection() {
  return (
    <section id="projects" aria-label="精选项目" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
      <SectionHeading en="Selected work" zh="精选项目" />
      <div className="grid gap-5 md:grid-cols-3">
        {projects.slice(0, 3).map((project, index) => (
          <MaskReveal key={project.slug} delay={index * 0.06} className="h-full [&>div]:h-full">
            <ProjectCard project={project} index={index} />
          </MaskReveal>
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link
          to="/projects"
          className="inline-flex min-h-11 items-center rounded-full border border-oasis/40 px-8 font-mono2 text-xs uppercase tracking-[0.22em] text-oasis transition-colors hover:bg-oasis hover:text-bg"
        >
          查看全部项目 →
        </Link>
      </div>
    </section>
  )
}
