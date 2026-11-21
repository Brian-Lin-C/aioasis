import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProjectsPage from '../src/pages/ProjectsPage'
import ProjectDetailPage from '../src/pages/ProjectDetailPage'
import { projects } from '../src/data/projects'

function renderDetail(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('精选项目', () => {
  it('收录头条、医院原型和 NILM 三个真实项目，且都有 TL;DR', () => {
    expect(projects.map((project) => project.slug)).toEqual([
      'toutiao-content-pipeline',
      'puri-ai-ops',
      'nilm-dissertation',
    ])
    for (const project of projects) expect(project.tldr.length).toBeGreaterThan(12)
  })

  it('列表展示项目状态、技术栈、TL;DR 和详情入口', () => {
    render(<MemoryRouter><ProjectsPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: '精选项目' })).toBeInTheDocument()
    expect(screen.getAllByText('头条内容生产与数据复盘管线').length).toBeGreaterThan(0)
    expect(screen.getAllByText('医院设备运维管理系统原型').length).toBeGreaterThan(0)
    expect(screen.getAllByText('CNN-Transformer 非侵入式负荷分解').length).toBeGreaterThan(0)
    expect(screen.getAllByText('TL;DR')).toHaveLength(3)
    expect(screen.getAllByRole('link', { name: /查看项目详情/ })).toHaveLength(3)
  })

  it('医院详情明确 Agent 辅助、个人原型和未正式采用', () => {
    renderDetail('/projects/puri-ai-ops')
    expect(screen.getByText('个人全栈原型 · 未获公司正式采用')).toBeInTheDocument()
    expect(screen.getAllByText(/Agent 辅助/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Vue3 企业微信 H5/).length).toBeGreaterThan(0)
    expect(screen.getByText('TL;DR')).toBeInTheDocument()
    const overview = screen.getByRole('region', { name: '项目速览' })
    for (const label of ['项目与角色', '技术', '证据', '边界']) {
      expect(within(overview).getByText(label)).toBeInTheDocument()
    }
    expect(screen.getByText('公开材料：暂不公开')).toBeInTheDocument()
    expect(screen.queryByText(/质量评分引擎/)).not.toBeInTheDocument()
  })

  it('头条详情明确短期测试、人工确认和半自动边界', () => {
    renderDetail('/projects/toutiao-content-pipeline')
    expect(screen.getByText('2026.06—2026.07 · 短期测试，已归档')).toBeInTheDocument()
    expect(screen.getAllByText(/人工确认/).length).toBeGreaterThan(0)
    expect(screen.getByText(/FAL 图片生成/)).toBeInTheDocument()
    expect(screen.getByText('公开材料：暂不公开')).toBeInTheDocument()
  })

  it('NILM 详情不将最终论文指标冒充现存代码复现结果', () => {
    renderDetail('/projects/nilm-dissertation')
    expect(screen.getByText(/现存代码与论文最终配置和结果尚未完全对齐/)).toBeInTheDocument()
    expect(screen.queryByText(/MAE\s*39\.3/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /查看论文材料/ })).toHaveAttribute(
      'href',
      'https://github.com/Brian-Lin-C/msc-dissertation-nilm',
    )
    expect(screen.getByRole('link', { name: /查看论文材料/ })).toHaveAttribute(
      'rel',
      expect.stringContaining('noopener'),
    )
  })

  it('未知项目返回可恢复的 404', () => {
    renderDetail('/projects/not-exist')
    expect(screen.getByText(/没有找到这个项目/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /返回精选项目/ })).toHaveAttribute('href', '/projects')
  })
})
