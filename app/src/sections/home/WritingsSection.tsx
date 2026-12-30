import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { getFeaturedArticles, type FeaturedArticle } from '../../data/articles'
import { BLOG_URL } from '../../config/site'
import { SectionHeading } from './AboutSection'
import RollingText from '../../components/motion/RollingText'

function ArticleRow({ article }: { article: FeaturedArticle }) {
  const body = (
    <div className="grid items-baseline gap-2 md:grid-cols-12 md:gap-6">
      <div className="font-mono2 text-xs text-muted md:col-span-3">
        <time dateTime={article.date}>{article.date}</time>
        <span className="ml-3 text-fg/70">{article.category}</span>
      </div>
      <div className="md:col-span-8">
        <h3 className="font-display text-xl font-semibold leading-snug text-fg transition-colors duration-150 group-hover:text-oasis md:text-2xl">
          {article.title}
        </h3>
        <p className="mt-2 max-w-[42em] text-sm leading-7 text-muted">{article.excerpt}</p>
      </div>
      <div className="flex justify-end md:col-span-1">
        <ArrowUpRight aria-hidden size={20} className="text-muted transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
      </div>
    </div>
  )
  const className =
    'group block rounded-sm py-7 transition-colors duration-150 hover:bg-[color:var(--bg-2)] md:py-8'

  return (
    <article>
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
    <section id="writing" aria-label="精选文章" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
      <div className="flex items-end justify-between gap-4">
        <SectionHeading en="02 · Writing" zh="精选文章" />
        <a
          href={BLOG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-12 inline-flex shrink-0 items-center gap-1.5 text-sm text-muted hover:text-fg md:mb-14"
        >
          <RollingText text="前往博客" />
          <ArrowUpRight aria-hidden size={15} />
        </a>
      </div>

      <div className="border-b border-[color:var(--line)]">
        {getFeaturedArticles().map((article) => (
          <div key={article.slug} className="border-t border-[color:var(--line)] first:border-t-0">
            <ArticleRow article={article} />
          </div>
        ))}
      </div>
    </section>
  )
}
