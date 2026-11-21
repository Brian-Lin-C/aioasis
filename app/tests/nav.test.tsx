import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ResourcesPage from '../src/pages/ResourcesPage'

const sections = [
  ['资源指南', '/resources/guides'],
  ['工具驿站', '/resources/tools'],
  ['学习小径', '/resources/trails'],
  ['小实验', '/resources/experiments'],
] as const

describe('AI绿洲资源目录页', () => {
  it('只展示四个独立页面入口，不再堆叠全部栏目正文', () => {
    render(<MemoryRouter><ResourcesPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'AI绿洲 · 资源区', level: 1 })).toBeInTheDocument()
    const navigation = screen.getByRole('navigation', { name: '资源区导航' })
    for (const [name, href] of sections) {
      expect(screen.getByRole('link', { name: new RegExp(name) })).toHaveAttribute('href', href)
      expect(navigation).toBeInTheDocument()
    }
    expect(screen.getByRole('region', { name: '为什么是 AI绿洲' })).toHaveAttribute('id', 'about-oasis')
    expect(screen.queryByPlaceholderText('搜索工具…')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'AI 工具驿站' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /打开小实验/ })).not.toBeInTheDocument()
    expect(screen.getByText(/在漫天的噪音里，过滤出少量真正解渴的东西/)).toBeInTheDocument()
  })
})
