import { describe, expect, it } from 'vitest'
import { projects } from '../src/data/projects'

const firstPartySources = import.meta.glob('../src/**/*.{ts,tsx,md}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

describe('公开内容证据边界', () => {
  it('运维原型不声称系统真实在生产运行，并保留 Agent 辅助和未正式采用边界', () => {
    const project = projects.find((item) => item.slug === 'puri-ai-ops')!
    const text = JSON.stringify(project)
    expect(project.title).toBe('医院设备运维管理系统原型')
    expect(text).toContain('个人全栈原型')
    expect(text).toContain('未获公司正式采用')
    expect(text).toContain('Agent 辅助')
    expect(text).not.toContain('真实在跑')
    expect(text).not.toContain('生产环境跑了')
  })

  it('不使用未核实的代码行数和生产事故叙事', () => {
    const text = JSON.stringify(projects)
    expect(text).not.toContain('1200 行')
    expect(text).not.toContain('一千两百多行')
    expect(text).not.toContain('刚部署时通知发不出去')
  })

  it('第一方源码不含真实姓名、旧联系邮箱、维保旧称或词典正文数据', () => {
    expect(
      Object.keys(firstPartySources).some((path) =>
        /(?:data|content)\/(?:glossary|dictionary)|(?:^|\/)dictionary(?:\/|\.)/i.test(path),
      ),
    ).toBe(false)
    for (const [path, source] of Object.entries(firstPartySources)) {
      expect(source, path).not.toContain('Brian_LC@foxmail.com')
      expect(source, path).not.toContain('你好，我是 Brian')
      expect(source, path).not.toContain('维保')
    }
  })
})
