// Rüya işaretleri: rüyalarda tekrar eden etiketler. Sık tekrar edenler,
// gün içinde "şu an rüyada mıyım?" diye sormak için iyi tetikleyicilerdir.
import type { Dream } from './db'

export interface TagStat {
  tag: string
  count: number
  lucid: number
  lastDate: string
}

/** Etiketleri kaç rüyada geçtiğine göre (çoktan aza) sıralar. */
export function tagStats(dreams: Dream[]): TagStat[] {
  const map = new Map<string, TagStat>()
  for (const d of dreams) {
    for (const tag of d.tags) {
      const s = map.get(tag) ?? { tag, count: 0, lucid: 0, lastDate: '' }
      s.count++
      if (d.lucid) s.lucid++
      if (d.date > s.lastDate) s.lastDate = d.date
      map.set(tag, s)
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.lastDate.localeCompare(a.lastDate) || a.tag.localeCompare(b.tag, 'tr'))
}

const norm = (s: string) => s.toLocaleLowerCase('tr-TR')

/** Başlık, metin ve etiketlerde arar. Birden çok kelime yazılırsa hepsi geçmeli. Yeniden eskiye sıralı döner. */
export function searchDreams(dreams: Dream[], query: string): Dream[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  const list = words.length
    ? dreams.filter((d) => {
        const hay = norm([d.title, d.text, d.tags.join(' ')].join(' '))
        return words.every((w) => hay.includes(w))
      })
    : dreams
  return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
}
