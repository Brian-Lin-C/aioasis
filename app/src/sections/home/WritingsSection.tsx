import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { getFeaturedArticles, type FeaturedArticle } from '../../data/articles'
import { BLOG_URL } from '../../config/site'
import { SectionHeading } from './AboutSection'
import MaskReveal from '../../components/motion/MaskReveal'

function ArticleCard({ article }: { article: FeaturedArticle }) {
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono2 text-[11px] text-sand">
        <time dateTime={article.date}>{article.date}</time>
        <span aria-hidden>·</span>
        <span>{article.category}</span>
      </div>
      <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-fg transition-colors group-hover:text-oasis">
        {article.title}
      </h3>
      <p className="mt-3 text-sm leading-7 text-muted">{article.excerpt}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm text-oasis">
        {article.external ? '前往新博客阅读' : '阅读资源指南'} <ArrowUpRight aria-hidden size={15} />
      </span>
    </>
  )
  const className = 'group block h-full rounded-2xl border border-fg/10 p-6 transition-colors hover:border-oasis/40'

  return (
    <article className="h-full">
      {article.external ? (
        <a href={article.href} target="_blank" rel="noopener noreferrer" className={className}>{body}</a>
      ) : (
        <Link to={article.href} className={className}>{body}</Link>
      )}
    </article>
  )
}

export default function WritingsSection() {
  return (
    <section id="writing" aria-label="精选文章" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 md:py-32">
      <SectionHeading en="Selected writing" zh="精选文章" />
      <div className="grid gap-5 md:grid-cols-3">
        {getFeaturedArticles().map((article, index) => (
          <MaskReveal key={article.slug} delay={index * 0.06} className="h-full [&>div]:h-full">
            <ArticleCard article={article} />
          </MaskReveal>
        ))}
      </div>
      <div className="mt-10 text-center">
        <a
          href={BLOG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border border-fg/20 px-8 font-mono2 text-xs uppercase tracking-[0.22em] text-fg transition-colors hover:border-oasis hover:text-oasis"
        >
          前往新博客 ↗
        </a>
      </div>
    </section>
  )
}
