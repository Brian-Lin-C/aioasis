import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from '../src/pages/Home'
import { BLOG_URL } from '../src/config/site'

describe('首页', () => {
  it('按首屏、项目、文章、关于、AI绿洲横幅的顺序呈现核心内容', () => {
    render(<MemoryRouter><Home /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: '过拟合的炸鱼薯条', level: 1 })).toBeVisible()
    expect(screen.getByText('数据科学 · AI 应用 · 项目原型 · 技术写作')).toBeInTheDocument()
    expect(screen.getByText('记录我把需求做成作品、把问题写成文章的过程。')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '查看项目' })).toHaveAttribute('href', '/projects')
    expect(screen.getByRole('link', { name: '阅读博客' })).toHaveAttribute('href', BLOG_URL)
    expect(screen.getByRole('link', { name: /最近更新/ })).toHaveAttribute(
      'href',
      '/projects/puri-ai-ops',
    )

    const projects = screen.getByRole('region', { name: '精选项目' })
    const articles = screen.getByRole('region', { name: '精选文章' })
    const about = screen.getByRole('region', { name: '关于我' })
    const oasis = screen.getByRole('region', { name: 'AI绿洲资源区' })
    expect(within(projects).getAllByRole('article')).toHaveLength(3)
    expect(within(articles).getAllByRole('article')).toHaveLength(3)
    expect(projects.compareDocumentPosition(articles)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(articles.compareDocumentPosition(about)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(about.compareDocumentPosition(oasis)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(screen.queryByRole('region', { name: '绿洲驿站' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: '绿洲小径' })).not.toBeInTheDocument()
  })

  it('精选文章有日期、分类、摘要，关于区匿名且仅保留指定联系方式', () => {
    render(<MemoryRouter><Home /></MemoryRouter>)
    const articles = screen.getByRole('region', { name: '精选文章' })
    for (const article of within(articles).getAllByRole('article')) {
      expect(article.querySelector('time')).toHaveAttribute('datetime')
      expect(article.textContent).toMatch(/项目复盘|数据分析/)
      expect(article.textContent!.length).toBeGreaterThan(60)
    }

    const about = screen.getByRole('region', { name: '关于我' })
    expect(within(about).getByRole('link', { name: /lincheng0206@foxmail\.com/ })).toHaveAttribute(
      'href',
      'mailto:lincheng0206@foxmail.com',
    )
    expect(within(about).getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/Brian-Lin-C',
    )
    expect(about).not.toHaveTextContent(/Brian|开放机会|完整简历/)
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
  })
})
