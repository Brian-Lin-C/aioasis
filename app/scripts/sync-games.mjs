#!/usr/bin/env node
/**
 * 自动检测 game-prototypes 仓库里新增的试玩子游戏，并把新条目写进 src/data/toys.ts。
 *
 * 检测规则：
 * - 列出 Brian-Lin-C/game-prototypes 根目录下的子目录
 * - 跳过 -source 结尾的源码目录、隐藏目录和已知非游戏目录
 * - 必须能在线上 https://brian-lin-c.github.io/game-prototypes/<目录>/ 打开，
 *   且不是开发态源码页（不含 /src/main.）
 * - 若 toys.ts 里还没有收录这个地址，就抓它的 <title> 自动新增一条卡片记录
 *
 * 在 GitHub Actions 里通过 GITHUB_TOKEN 环境变量提高 API 限额；本地直接 node 运行也可（匿名）。
 * 不会修改已有卡片的手写文案，不会删除已有游戏。
 */
import { readFileSync, writeFileSync } from 'node:fs'

const OWNER = 'Brian-Lin-C'
const PROTOTYPES_REPO = 'game-prototypes'
const BASE_PAGES = `https://brian-lin-c.github.io/${PROTOTYPES_REPO}`
const TOYS_FILE = new URL('../src/data/toys.ts', import.meta.url)

const IGNORE_DIRS = new Set(['node_modules', 'docs', 'scripts', 'dist', 'public', '.github'])
const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'aioasis-game-sync-bot',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
}

async function fetchJson(url, headers = GITHUB_HEADERS) {
  const res = await fetch(url, { headers })
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`)
  return res.json()
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function quote(s) {
  return `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
}

const contents = await fetchJson(`https://api.github.com/repos/${OWNER}/${PROTOTYPES_REPO}/contents/`)
const candidateDirs = contents
  .filter((item) => item.type === 'dir')
  .map((item) => item.name)
  .filter((name) => !name.startsWith('.') && !name.endsWith('-source') && !IGNORE_DIRS.has(name))

const currentSource = readFileSync(TOYS_FILE, 'utf8')
const existingSlugs = new Set([...currentSource.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]))

const added = []
for (const dir of candidateDirs) {
  const url = `${BASE_PAGES}/${dir}/`
  if (currentSource.includes(url)) continue // 已收录

  // 检查线上页面真实可玩
  const page = await fetch(url, { redirect: 'follow' })
  if (!page.ok) continue
  const html = await page.text()
  if (/<script[^>]+src=["']\/?src\/main\./i.test(html)) continue // Vite 源码入口，不是构建产物

  const titleMatch = html.match(/<title>([^<]*)<\/title>/i)
  const rawTitle = decodeEntities(titleMatch?.[1] ?? dir).trim()
  const name = rawTitle || dir
  const isAsciiTitle = /^[\x20-\x7E]+$/.test(name)

  added.push({
    slug: dir,
    name,
    nameEn: isAsciiTitle ? name : dir,
    description: `来自我的游戏原型合集的新试玩《${name}》，点开即玩。`,
    tags: ['原型试玩', '自动上新'],
    embedUrl: url,
  })
}

if (added.length === 0) {
  console.log(`检查完成：${candidateDirs.length} 个候选目录，没有新游戏需要上架。`)
  process.exit(0)
}

const blocks = added.map((t) => {
  const tags = t.tags.map(quote).join(', ')
  return [
    '  {',
    `    slug: ${quote(t.slug)},`,
    `    name: ${quote(t.name)},`,
    `    nameEn: ${quote(t.nameEn)},`,
    `    description: ${quote(t.description)},`,
    `    tags: [${tags}],`,
    '    original: true,',
    `    embedUrl: ${quote(t.embedUrl)},`,
    `    repo: ${quote(`https://github.com/${OWNER}/${PROTOTYPES_REPO}`)},`,
    '  },',
  ].join('\n')
})

const endIndex = currentSource.lastIndexOf('\n]')
if (endIndex === -1) throw new Error('未找到 toys 数组结尾，拒绝写入')

const nextSource = `${currentSource.slice(0, endIndex)}\n${blocks.join('\n')}${currentSource.slice(endIndex)}`
writeFileSync(TOYS_FILE, nextSource)
console.log(`已新增 ${added.length} 款游戏到玩具表：${added.map((t) => `${t.slug} (${t.name})`).join('、')}`)
