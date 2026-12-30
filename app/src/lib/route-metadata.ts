import { SITE_NAME } from '../config/site'
import { getProject } from '../data/projects'
import { getResourceSection } from '../data/resource-sections'
import { getGuide } from './guides'

export interface RouteMetadataValue {
  title: string
  description: string
}

export function getRouteMetadata(pathname: string): RouteMetadataValue {
  if (pathname === '/') return {
    title: `${SITE_NAME}｜数据科学、AI 应用与技术写作`,
    description: '匿名个人主站：精选数据科学与 AI 应用项目、技术文章，以及 AI绿洲资源区。',
  }
  if (pathname === '/projects') return {
    title: `项目｜${SITE_NAME}`,
    description: '三个真实项目的需求、实现取舍、TL;DR 与证据边界。',
  }
  if (pathname.startsWith('/projects/')) {
    const project = getProject(decodeURIComponent(pathname.slice('/projects/'.length)).replace(/\/+$/, ''))
    return project ? { title: `${project.title}｜${SITE_NAME}`, description: project.tldr } : {
      title: `404 项目未找到｜${SITE_NAME}`,
      description: '没有找到该项目，请返回项目列表查看已公开的真实项目。',
    }
  }
  if (pathname === '/resources') return {
    title: `AI绿洲资源区｜${SITE_NAME}`,
    description: '集中浏览审核后的资源指南、AI 工具驿站、学习小径和浏览器小游戏。',
  }
  if (pathname.startsWith('/resources/')) {
    const section = getResourceSection(pathname.slice('/resources/'.length).replace(/\/+$/, ''))
    if (section) return {
      title: `${section.title}｜AI绿洲资源区｜${SITE_NAME}`,
      description: section.description,
    }
  }
  if (pathname.startsWith('/guides/')) {
    const guide = getGuide(decodeURIComponent(pathname.slice('/guides/'.length)).replace(/\/+$/, ''))
    return guide ? { title: `${guide.title}｜资源指南｜${SITE_NAME}`, description: guide.excerpt } : {
      title: `404 指南未找到｜${SITE_NAME}`,
      description: '没有找到这篇资源指南，请返回 AI绿洲资源区。',
    }
  }
  if (pathname === '/glossary' || pathname.startsWith('/glossary/')) return {
    title: `AI 黑话词典已下架｜${SITE_NAME}`,
    description: '词典正文与术语数据已从主站移除，可前往资源指南或返回首页。',
  }
  if (pathname.startsWith('/toys/')) return {
    title: `小游戏｜${SITE_NAME}`,
    description: '浏览器里点开即玩的原创小游戏，包含持续迭代的不同玩法版本。',
  }
  if (pathname === '/blog' || pathname.startsWith('/blog/')) return {
    title: `正在前往新博客｜${SITE_NAME}`,
    description: '主站不再维护博客正文，正在跳往独立的新博客。',
  }
  return {
    title: `404 页面未找到｜${SITE_NAME}`,
    description: '这个页面不存在或已经移动，请返回首页继续浏览项目、文章与资源。',
  }
}
