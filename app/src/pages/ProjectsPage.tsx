import { projects } from '../data/projects'
import MaskReveal from '../components/motion/MaskReveal'
import ProjectCard from '../components/projects/ProjectCard'

export default function ProjectsPage() {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-32 sm:px-6 md:pt-40">
      <MaskReveal>
        <p className="font-mono2 text-[11px] uppercase tracking-[0.35em] text-oasis">Selected work</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-fg md:text-5xl">精选项目</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-muted md:text-base">
          不只展示技术名词，也说明我做了什么、怎样取舍，以及哪些结果还没有被证据支持。
        </p>
      </MaskReveal>
      <div className="mt-14 grid gap-5 lg:grid-cols-3">
        {projects.map((project, index) => (
          <MaskReveal key={project.slug} delay={index * 0.06} className="h-full [&>div]:h-full">
            <ProjectCard project={project} index={index} />
          </MaskReveal>
        ))}
      </div>
    </div>
  )
}
