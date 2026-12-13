import { useEffect } from 'react'
import { site } from '../content'

export function useMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} · ${site.owner}`
    let m = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!m) {
      m = document.createElement('meta')
      m.name = 'description'
      document.head.append(m)
    }
    m.content = description
    const og = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
    if (og) og.content = document.title
    const ogd = document.querySelector<HTMLMetaElement>('meta[property="og:description"]')
    if (ogd) ogd.content = description
  }, [title, description])
}
