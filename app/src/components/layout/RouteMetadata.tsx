import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getRouteMetadata } from '../../lib/route-metadata'

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.content = content
}

export default function RouteMetadata() {
  const { pathname } = useLocation()
  useEffect(() => {
    const metadata = getRouteMetadata(pathname)
    document.documentElement.lang = 'zh-CN'
    document.title = metadata.title
    setMeta('meta[name="description"]', 'name', 'description', metadata.description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', metadata.title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', metadata.description)
    setMeta('meta[name="robots"]', 'name', 'robots', import.meta.env.VITE_NOINDEX === 'true' ? 'noindex,nofollow' : 'index,follow')
  }, [pathname])
  return null
}
