import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { getProject } from '../data/projects'
import MaskReveal from '../components/motion/MaskReveal'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const project = getProject(slug)

  if (!project) {
    return (
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-start justify-center px-4 py-32 sm:px-6">
        <p className="font-mono2 text-xs uppercase tracking-[0.3em] text-oasis">Project not found</p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-fg">没有找到这个项目</h1>
        <Link to="/projects" className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm text-oasis hover:underline">
          <ArrowLeft aria-hidden size={16} /> 返回精选项目
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto min-h-screen max-w-4xl px-4 pb-28 pt-32 sm:px-6 md:pt-40">
      <MaskReveal>
        <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-oasis">
          <ArrowLeft aria-hidden size={16} /> 返回精选项目
        </Link>
        <p className="mt-10 font-mono2 text-[10px] leading-5 tracking-[0.12em] text-oasis">{project.status}</p>
        <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-fg md:text-5xl">{project.title}</h1>
        <p className="mt-5 text-base leading-8 text-muted">{project.subtitle}</p>
        <p className="mt-4 font-mono2 text-xs text-sand">{project.period}</p>
        <section className="mt-8 border-l-2 border-sand/50 pl-5" aria-label="项目速览">
          <h2 className="font-mono2 text-xs uppercase tracking-[0.25em] text-sand">TL;DR</h2>
          <dl className="mt-4 space-y-4 text-sm leading-7 text-muted">
            <div>
              <dt className="font-mono2 text-xs text-sand">项目与角色</dt>
              <dd className="mt-1">{project.title}：{project.tldr}</dd>
            </div>
            <div>
              <dt className="font-mono2 text-xs text-sand">技术</dt>
              <dd className="mt-1">{project.tech.join(' · ')}</dd>
            </div>
            <div>
              <dt className="font-mono2 text-xs text-sand">证据</dt>
              <dd className="mt-1">{project.highlights[0]}</dd>
            </div>
            <div>
              <dt className="font-mono2 text-xs text-sand">边界</dt>
              <dd className="mt-1">{project.boundaries[0]}</dd>
            </div>
          </dl>
        </section>
        <div className="mt-7 flex flex-wrap gap-2">
          {project.tech.map((item) => (
            <span key={item} className="rounded-full border border-fg/10 px-3 py-1 text-xs text-muted">{item}</span>
          ))}
        </div>
      </MaskReveal>

      <MaskReveal delay={0.06}>
        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold text-fg">我做了什么</h2>
          <ul className="mt-6 space-y-4">
            {project.highlights.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-7 text-muted">
                <span aria-hidden className="mt-3 h-1 w-1 shrink-0 rounded-full bg-oasis" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </MaskReveal>

      <div className="mt-14 grid gap-5 md:grid-cols-2">
        {project.decisions.map((decision, index) => (
          <MaskReveal key={decision.title} delay={0.08 + index * 0.04}>
            <section className="glass h-full rounded-2xl p-6">
              <h2 className="font-display text-xl font-semibold text-fg">{decision.title}</h2>
              <p className="mt-4 text-sm leading-7 text-muted">{decision.body}</p>
            </section>
          </MaskReveal>
        ))}
      </div>

      <MaskReveal delay={0.12}>
        <section className="mt-14 border-l-2 border-oasis/50 pl-6">
          <h2 className="font-display text-2xl font-semibold text-fg">证据与边界</h2>
          <ul className="mt-5 space-y-3">
            {project.boundaries.map((item) => (
              <li key={item} className="text-sm leading-7 text-muted">{item}</li>
            ))}
          </ul>
        </section>
      </MaskReveal>

      <MaskReveal delay={0.16}>
        {project.links && project.links.length > 0 ? (
          <div className="mt-12 flex flex-wrap gap-4">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-oasis/40 px-6 text-sm text-oasis transition-colors hover:bg-oasis hover:text-bg"
              >
                {link.label} <ArrowUpRight aria-hidden size={16} />
              </a>
            ))}
          </div>
        ) : (
          <p className="mt-12 rounded-2xl border border-fg/10 p-5 text-sm leading-7 text-muted">
            公开材料：暂不公开
          </p>
        )}
      </MaskReveal>
    </article>
  )
}
