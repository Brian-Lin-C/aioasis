import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ResourceSectionPage, { type ResourceSectionSlug } from '../src/pages/ResourceSectionPage'
import ResourcesPage from '../src/pages/ResourcesPage'

function renderSection(section: ResourceSectionSlug) {
  return render(<MemoryRouter><ResourceSectionPage section={section} /></MemoryRouter>)
}

describe('资源区四个独立页面', () => {
  it.each([
    ['guides', '资源指南', '/resources/guides'],
    ['tools', '工具驿站', '/resources/tools'],
    ['trails', '学习小径', '/resources/trails'],
    ['experiments', '小游戏', '/resources/experiments'],
  ] as const)('%s 有返回资源区、独立栏目导航和当前页面状态', (section, label, href) => {
    renderSection(section)
    expect(screen.getByRole('link', { name: /返回资源区/ })).toHaveAttribute('href', '/resources')
    const navigation = screen.getByRole('navigation', { name: '资源区导航' })
    expect(within(navigation).getByRole('link', { name: label })).toHaveAttribute('href', href)
    expect(within(navigation).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page')
  })

  it('四个栏目按钮使用一致的弹性垂直水平居中布局', () => {
    renderSection('guides')
    const navigation = screen.getByRole('navigation', { name: '资源区导航' })
    const links = within(navigation).getAllByRole('link')
    expect(links).toHaveLength(4)
    for (const link of links) {
      expect(link).toHaveClass('inline-flex', 'items-center', 'justify-center')
    }
  })

  it('资源指南独立页保留指南列表', () => {
    renderSection('guides')
    expect(screen.getByRole('heading', { name: '资源指南', level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/我的 AI 工具箱/)).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('搜索工具…')).not.toBeInTheDocument()
  })

  it('工具驿站独立页保留分类与搜索筛选', () => {
    renderSection('tools')
    expect(screen.getByRole('heading', { name: 'AI 工具驿站', level: 1 })).toBeInTheDocument()
    const tools = screen.getByRole('region', { name: 'AI 工具驿站' })
    expect(within(tools).getByRole('button', { name: '全部' })).toBeInTheDocument()
    expect(within(tools).getByPlaceholderText('搜索工具…')).toBeInTheDocument()
    expect(within(tools).getAllByRole('link').length).toBeGreaterThanOrEqual(24)
  })

  it('学习小径独立页保留学习路线', () => {
    renderSection('trails')
    expect(screen.getByRole('heading', { name: '学习小径', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('AI 扫盲小径')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('搜索路标…')).toBeInTheDocument()
  })

  it('小游戏独立页保留游戏入口并全部展示自制标识（只收原创）', () => {
    renderSection('experiments')
    expect(screen.getByRole('heading', { name: '小游戏', level: 1 })).toBeInTheDocument()
    const links = screen.getAllByRole('link', { name: /打开小游戏/ })
    expect(links.length).toBeGreaterThan(0)
    expect(screen.getAllByText('自制').length).toBe(links.length)
    expect(screen.queryByPlaceholderText('搜索工具…')).not.toBeInTheDocument()
  })

  it.each([
    ['guides', '资源指南'],
    ['tools', 'AI 工具驿站'],
    ['trails', '学习小径'],
    ['experiments', '小游戏'],
  ] as const)('旧资源锚点 #%s 映射到独立页面', (section, heading) => {
    render(
      <MemoryRouter initialEntries={[`/resources#${section}`]}>
        <Routes>
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/resources/guides" element={<ResourceSectionPage section="guides" />} />
          <Route path="/resources/tools" element={<ResourceSectionPage section="tools" />} />
          <Route path="/resources/trails" element={<ResourceSectionPage section="trails" />} />
          <Route path="/resources/experiments" element={<ResourceSectionPage section="experiments" />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: heading, level: 1 })).toBeInTheDocument()
  })
})
