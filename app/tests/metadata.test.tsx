import { afterEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RouteMetadata from '../src/components/layout/RouteMetadata'
import { getRouteMetadata } from '../src/lib/route-metadata'

describe('页面元信息', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('各路由有唯一 title 和有效 description，未知路由也有 404 标题', () => {
    const paths = [
      '/',
      '/projects',
      '/projects/puri-ai-ops',
      '/resources',
      '/resources/guides',
      '/resources/tools',
      '/resources/trails',
      '/resources/experiments',
      '/guides/ai-toolbox-2026',
      '/glossary',
      '/not-exist',
    ]
    const metadata = paths.map(getRouteMetadata)
    expect(new Set(metadata.map((item) => item.title)).size).toBe(paths.length)
    for (const item of metadata) expect(item.description.length).toBeGreaterThan(12)
    expect(metadata.at(-1)!.title).toContain('404')
  })

  it('正式模式不 noindex，预览环境可通过 VITE_NOINDEX 开启', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/projects']}>
        <RouteMetadata />
      </MemoryRouter>,
    )
    expect(document.title).toBe(getRouteMetadata('/projects').title)
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'index,follow')
    unmount()

    vi.stubEnv('VITE_NOINDEX', 'true')
    render(
      <MemoryRouter initialEntries={['/resources']}>
        <RouteMetadata />
      </MemoryRouter>,
    )
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow')
  })
})
