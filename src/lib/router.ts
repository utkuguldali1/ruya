// Çok basit yönlendirme: adres çubuğundaki # sonrası hangi ekranda olduğumuzu söyler.
// Örnekler: #/  #/yaz  #/ses  #/duzenle/<id>  #/hafta/2026-11-23  #/ruya/<id>  #/isaretler[/<etiket>]  #/test  #/ayarlar
import { useEffect, useState } from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'write'; voice: boolean; id?: string }
  | { name: 'week'; anchor?: string }
  | { name: 'dream'; id: string }
  | { name: 'settings' }
  | { name: 'signs'; tag?: string }
  | { name: 'reality' }

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  switch (parts[0]) {
    case 'yaz':
      return { name: 'write', voice: false }
    case 'ses':
      return { name: 'write', voice: true }
    case 'duzenle':
      return parts[1] ? { name: 'write', voice: false, id: parts[1] } : { name: 'home' }
    case 'hafta':
      return { name: 'week', anchor: parts[1] }
    case 'ruya':
      return parts[1] ? { name: 'dream', id: parts[1] } : { name: 'home' }
    case 'test':
      return { name: 'reality' }
    case 'isaretler':
      return { name: 'signs', tag: parts[1] }
    case 'ayarlar':
      return { name: 'settings' }
    default:
      return { name: 'home' }
  }
}

export function go(path: string, replace = false) {
  const hash = '#/' + path.replace(/^\//, '')
  if (replace) history.replaceState(null, '', hash)
  else history.pushState(null, '', hash)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash))
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    window.addEventListener('popstate', onChange)
    return () => {
      window.removeEventListener('hashchange', onChange)
      window.removeEventListener('popstate', onChange)
    }
  }, [])
  return route
}

/** Geri: uygulama içinde geçmiş varsa geri git, yoksa ana sayfaya. */
export function back(fallback = '') {
  if (history.state !== null || history.length > 1) {
    const before = location.hash
    history.back()
    // Geçmiş boşsa (uygulama doğrudan bu ekranda açıldıysa) ana sayfaya düş.
    setTimeout(() => {
      if (location.hash === before) go(fallback, true)
    }, 120)
  } else {
    go(fallback, true)
  }
}
