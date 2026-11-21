import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import App from '../src/App'

describe('应用语义与首屏可访问性', () => {
  it('提供 skip link、唯一 main 和语义化页眉页脚，不显示长预加载遮罩', () => {
    window.location.hash = '#/'
    render(<App />)
    expect(screen.getByRole('link', { name: '跳到主要内容' })).toHaveAttribute('href', '#main-content')
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.queryByText(/LOCATING OASIS/)).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '过拟合的炸鱼薯条', level: 1 })).toBeVisible()

    fireEvent.click(screen.getByRole('link', { name: '跳到主要内容' }))
    expect(screen.getByRole('main')).toHaveFocus()
    expect(window.location.hash).toBe('#/')
  })
})
