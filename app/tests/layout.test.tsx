import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SiteHeader from '../src/components/layout/SiteHeader'
import SiteFooter from '../src/components/layout/SiteFooter'
import { BLOG_RSS_URL, BLOG_URL } from '../src/config/site'

describe('布局', () => {
  it('Header 使用主品牌且顶部仅有首页、项目、资源和博客', () => {
    render(<MemoryRouter><SiteHeader /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /过拟合的炸鱼薯条/ })).toHaveClass('shrink-0')
    const nav = screen.getByRole('navigation', { name: '主导航' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('aria-label'))).toEqual(['首页', '项目', '资源', '博客'])
    expect(links[0]).toHaveAttribute('href', '/')
    expect(links[1]).toHaveAttribute('href', '/projects')
    expect(links[2]).toHaveAttribute('href', '/resources')
    expect(links[3]).toHaveAttribute('href', BLOG_URL)
    expect(links[3]).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(screen.getByRole('button', { name: '打开菜单' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('移动菜单同步 aria-expanded，支持 Escape、链接点击关闭和焦点返回', async () => {
    render(<MemoryRouter><SiteHeader /></MemoryRouter>)
    const trigger = screen.getByRole('button', { name: '打开菜单' })
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const dialog = screen.getByRole('dialog', { name: '站点菜单' })
    await waitFor(() => expect(screen.getByRole('button', { name: '关闭菜单' })).toHaveFocus())

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(dialog).not.toBeInTheDocument()

    fireEvent.click(trigger)
    const reopenedDialog = screen.getByRole('dialog', { name: '站点菜单' })
    fireEvent.click(within(reopenedDialog).getByRole('link', { name: '项目' }))
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('Footer 含 GitHub、博客、RSS、项目和资源（不含 Email），外链带 noopener', () => {
    render(<MemoryRouter><SiteFooter /></MemoryRouter>)
    expect(screen.queryByRole('link', { name: /Email|mailto/i })).not.toBeInTheDocument()
    const expected = new Map([
      ['GitHub', 'https://github.com/Brian-Lin-C'],
      ['博客', BLOG_URL],
      ['RSS', BLOG_RSS_URL],
      ['项目', '/projects'],
      ['资源', '/resources'],
    ])
    for (const [name, href] of expected) {
      const link = screen.getByRole('link', { name: new RegExp(name, 'i') })
      expect(link).toHaveAttribute('href', href)
      if (link.getAttribute('target') === '_blank') {
        expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
      }
    }
    expect(screen.getByText(/© 2026 过拟合的炸鱼薯条/)).toBeInTheDocument()
  })
})
