import { Github } from 'lucide-react'
import { GITHUB_URL } from '../../config/site'
import RollingText from '../../components/motion/RollingText'

export function SectionHeading({ en, zh }: { en: string; zh: string }) {
  return (
    <div className="mb-12 md:mb-14">
      <p className="font-mono2 text-xs text-oasis">{en}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-fg md:text-4xl">{zh}</h2>
    </div>
  )
}

export default function AboutSection() {
  return (
    <section id="about" aria-label="关于我" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <div className="border-t border-[color:var(--line)] pt-16 md:pt-20">
        <SectionHeading en="03 · About" zh="关于我" />
        <div className="grid gap-10 lg:grid-cols-12">
          <p className="font-display text-2xl font-medium leading-snug text-fg lg:col-span-5 md:text-3xl">
            把需求做成原型，把取舍写清楚。
          </p>
          <div className="space-y-5 leading-8 text-muted lg:col-span-6 lg:col-start-7">
            <p>硕士阶段做过 CNN-Transformer 非侵入式负荷分解研究，目前聚焦数据科学与 AI 应用。</p>
            <p>把需求做成项目原型，关注数据建模、后端接口、前端交互与工程验证。</p>
            <p>也写下实现过程中的取舍、证据边界和可复用经验，欢迎通过 GitHub 交流。</p>
            <div className="pt-3">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-fg link-underline hover:text-oasis"
              >
                <Github aria-hidden size={16} /> <RollingText text="GitHub" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
