import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ResourcesPage from '../src/pages/ResourcesPage'

describe('AI绿洲资源页', () => {
  it('合并工具、小径、指南与小实验，并保留工具筛选', () => {
    render(<MemoryRouter><ResourcesPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'AI绿洲 · 资源区', level: 1 })).toBeInTheDocument()
    for (const [id, name] of [
      ['guides', '资源指南'],
      ['tools', 'AI 工具驿站'],
      ['trails', '学习小径'],
      ['experiments', '小实验'],
      ['about-oasis', '为什么是 AI绿洲'],
    ] as const) {
      const section = screen.getByRole('region', { name })
      expect(section).toHaveAttribute('id', id)
    }
    const tools = screen.getByRole('region', { name: 'AI 工具驿站' })
    expect(within(tools).getByRole('button', { name: '全部' })).toBeInTheDocument()
    expect(within(tools).getAllByRole('link').length).toBeGreaterThanOrEqual(24)
    expect(screen.getByText(/我的 AI 工具箱/)).toBeInTheDocument()
    expect(screen.getByText(/从爱好者到创作者/)).toBeInTheDocument()
    expect(screen.getByText(/在漫天的噪音里，过滤出少量真正解渴的东西/)).toBeInTheDocument()
    expect(screen.getAllByText(/最后审核：2026-11-20/).length).toBeGreaterThanOrEqual(3)
    expect(within(screen.getByRole('navigation', { name: '资源区导航' })).getByRole('link', { name: '资源指南' })).toHaveAttribute('href', '/resources#guides')
    expect(screen.queryByText(/这个站的三块内容/)).not.toBeInTheDocument()
  })
})
