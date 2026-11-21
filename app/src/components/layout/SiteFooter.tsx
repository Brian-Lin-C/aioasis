import { BookOpen, FolderGit2, Github, Mail, Rss, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BLOG_RSS_URL, BLOG_URL, EMAIL, GITHUB_URL, SITE_NAME } from '../../config/site'

export default function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-fg/10 px-4 py-10 sm:px-6 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <div>
          <p className="font-display text-lg font-semibold text-fg">{SITE_NAME}</p>
          <p className="mt-2 text-sm text-muted">在数字沙漠里，种一片自己的绿洲。</p>
        </div>
        <nav aria-label="页脚导航" className="flex flex-wrap gap-x-3 gap-y-2">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-oasis"><Github aria-hidden size={17} />GitHub</a>
          <a href={BLOG_URL} target="_blank" rel="noopener noreferrer" aria-label="博客" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-oasis"><BookOpen aria-hidden size={17} />博客</a>
          <a href={BLOG_RSS_URL} target="_blank" rel="noopener noreferrer" aria-label="RSS" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-oasis"><Rss aria-hidden size={17} />RSS</a>
          <a href={`mailto:${EMAIL}`} aria-label="Email" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-oasis"><Mail aria-hidden size={17} />Email</a>
          <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-oasis"><FolderGit2 aria-hidden size={17} />项目</Link>
          <Link to="/resources" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-oasis"><Sprout aria-hidden size={17} />资源</Link>
        </nav>
        <p className="border-t border-fg/10 pt-6 font-mono2 text-xs text-muted">© 2026 {SITE_NAME}</p>
      </div>
    </footer>
  )
}
