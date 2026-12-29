import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { toys } from '../src/data/toys'

/** 保护远程 iframe 嵌入：CSP 必须放行玩具表里用到的外部域名 */
describe('远程游戏嵌入的响应头白名单', () => {
  it('vercel.json 的 frame-src 放行所有外部嵌入地址的域名', () => {
    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'))
    const allCsp = (vercel.headers as Array<{ headers: Array<{ key: string; value: string }> }>)
      .flatMap((entry) => entry.headers)
      .filter((h) => h.key.toLowerCase() === 'content-security-policy')
      .map((h) => h.value)
      .join(' ')
    const frameSrc = allCsp.match(/frame-src ([^;]+)/)?.[1] ?? ''
    const externalOrigins = new Set(
      toys
        .map((t) => t.embedUrl)
        .filter((u): u is string => Boolean(u))
        .map((u) => new URL(u).origin),
    )
    for (const origin of externalOrigins) {
      expect(frameSrc.split(/\s+/)).toContain(origin)
    }
  })
})
