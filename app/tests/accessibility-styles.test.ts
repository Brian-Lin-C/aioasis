import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8')

describe('可访问性基础样式', () => {
  it('保留焦点可见、reduced-motion 和窄屏横向溢出保护', () => {
    expect(css).toContain(':focus-visible')
    expect(css).toContain('prefers-reduced-motion: reduce')
    expect(css).toContain('overflow-x: clip')
    expect(css).toContain('.skip-link')
  })
})
