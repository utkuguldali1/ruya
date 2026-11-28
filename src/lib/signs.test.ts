import { describe, expect, it } from 'vitest'
import type { Dream } from './db'
import { searchDreams, tagStats } from './signs'

const dream = (p: Partial<Dream>): Dream => ({
  id: Math.random().toString(),
  date: '2026-11-01',
  title: '',
  text: '',
  lucid: false,
  tags: [],
  createdAt: 0,
  updatedAt: 0,
  ...p,
})

const dreams = [
  dream({ date: '2026-11-03', text: 'Okulda uçuyordum', tags: ['uçmak', 'okul'], lucid: true }),
  dream({ date: '2026-11-05', text: 'İstanbul’da bir otel', tags: ['otel'] }),
  dream({ date: '2026-11-07', text: 'Yine uçtum, deniz üstünde', tags: ['uçmak', 'deniz'] }),
]

describe('rüya işaretleri', () => {
  it('etiketleri sayar ve sıralar', () => {
    const s = tagStats(dreams)
    expect(s[0]).toEqual({ tag: 'uçmak', count: 2, lucid: 1, lastDate: '2026-11-07' })
    expect(s.map((x) => x.tag)).toEqual(['uçmak', 'deniz', 'otel', 'okul'])
  })
  it('Türkçe harflere duyarlı arar, tüm kelimeler geçmeli', () => {
    expect(searchDreams(dreams, 'İSTANBUL')).toHaveLength(1)
    expect(searchDreams(dreams, 'uç deniz')).toHaveLength(1)
    expect(searchDreams(dreams, 'okul').length).toBe(1)
    expect(searchDreams(dreams, '').map((d) => d.date)).toEqual(['2026-11-07', '2026-11-05', '2026-11-03'])
  })
})
