import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import GuidePage from '../src/pages/GuidePage'
import GlossaryPage from '../src/pages/GlossaryPage'

describe('资源指南与词典下架页', () => {
  it('指南详情保留审核后的正文', () => {
    render(
      <MemoryRouter initialEntries={['/guides/learning-path']}>
        <Routes>
          <Route path="/guides/:slug" element={<GuidePage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: /从爱好者到创作者/, level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/先玩，再用，最后才造/)).toBeInTheDocument()
  })

  it('未知指南显示可恢复的 404', () => {
    render(
      <MemoryRouter initialEntries={['/guides/not-exist']}>
        <Routes>
          <Route path="/guides/:slug" element={<GuidePage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByText(/没有找到这篇资源指南/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /返回资源指南/ })).toHaveAttribute(
      'href',
      '/resources/guides',
    )
  })

  it('旧词典只显示明确下架说明与替代入口，不渲染词条内容', () => {
    render(<MemoryRouter><GlossaryPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'AI 黑话词典已下架' })).toBeInTheDocument()
    expect(screen.getByText(/词典正文与术语数据已从主站移除/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /查看资源指南/ })).toHaveAttribute(
      'href',
      '/resources/guides',
    )
    expect(screen.getByRole('link', { name: /返回首页/ })).toHaveAttribute('href', '/')
    expect(screen.queryByText(/复制追问/)).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByText(/410/)).not.toBeInTheDocument()
  })
})
