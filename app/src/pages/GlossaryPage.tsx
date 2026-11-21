import { ArrowLeft, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function GlossaryPage() {
  return (
    <section className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-start justify-center px-4 py-32 sm:px-6">
      <p className="font-mono2 text-xs uppercase tracking-[0.3em] text-sand">Content retired</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-fg md:text-4xl">AI 黑话词典已下架</h1>
      <p className="mt-5 text-base leading-8 text-muted">
        词典正文与术语数据已从主站移除。工具与学习资源现在集中在 AI绿洲资源区，技术文章由独立博客维护。
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/resources#guides" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-oasis px-6 text-sm font-medium text-bg">
          <BookOpen aria-hidden size={17} /> 查看资源指南
        </Link>
        <Link to="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-fg/20 px-6 text-sm text-fg">
          <ArrowLeft aria-hidden size={17} /> 返回首页
        </Link>
      </div>
    </section>
  )
}
