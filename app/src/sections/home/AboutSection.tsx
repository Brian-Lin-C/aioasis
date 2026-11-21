import { Github, Mail } from 'lucide-react'
import MaskReveal from '../../components/motion/MaskReveal'
import { EMAIL, GITHUB_URL } from '../../config/site'

export function SectionHeading({ en, zh }: { en: string; zh: string }) {
  return (
    <MaskReveal>
      <div className="mb-12">
        <p className="font-mono2 text-[11px] uppercase tracking-[0.35em] text-sand">{en}</p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-fg md:text-4xl">{zh}</h2>
      </div>
    </MaskReveal>
  )
}

export default function AboutSection() {
  return (
    <section id="about" aria-label="关于我" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-24 sm:px-6 md:py-32">
      <SectionHeading en="About" zh="关于我" />
      <MaskReveal>
        <div className="space-y-4 text-base leading-8 text-muted">
          <p>硕士阶段做过 CNN-Transformer 非侵入式负荷分解研究，目前聚焦数据科学与 AI 应用。</p>
          <p>把需求做成项目原型，关注数据建模、后端接口、前端交互与工程验证。</p>
          <p>也写下实现过程中的取舍、证据边界和可复用经验，欢迎通过 Email 或 GitHub 交流。</p>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={`mailto:${EMAIL}`}
            className="glass inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm text-fg transition-colors hover:border-oasis/50 hover:text-oasis"
          >
            <Mail aria-hidden size={17} /> {EMAIL}
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="glass inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm text-fg transition-colors hover:border-oasis/50 hover:text-oasis"
          >
            <Github aria-hidden size={17} /> GitHub
          </a>
        </div>
      </MaskReveal>
    </section>
  )
}
