import { describe, expect, it } from 'vitest'
import { getPost } from '../src/lib/blog'

describe('公开内容证据边界', () => {
  it('架构复盘不再声称系统真实在生产运行', () => {
    const post = getPost('no-redis-no-mq')
    expect(post).toBeDefined()
    expect(post!.title).toContain('维保原型')
    expect(post!.html).toContain('个人全栈原型')
    expect(post!.html).toContain('未获公司正式采用')
    expect(post!.html).not.toContain('真实在跑')
    expect(post!.html).not.toContain('生产环境跑了')
  })

  it('企微复盘不使用未核实的代码行数和生产事故叙事', () => {
    const post = getPost('wxwork-integration')
    expect(post).toBeDefined()
    expect(post!.title).toContain('维保原型')
    expect(post!.html).toContain('Agent 辅助')
    expect(post!.html).not.toContain('1200 行')
    expect(post!.html).not.toContain('一千两百多行')
    expect(post!.html).not.toContain('刚部署时通知发不出去')
  })
})
