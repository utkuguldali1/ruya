import { describe, expect, it } from 'vitest'
import { parseHash } from './router'

describe('yönlendirme', () => {
  it('adresleri ekranlara çevirir', () => {
    expect(parseHash('')).toEqual({ name: 'home' })
    expect(parseHash('#/ses')).toEqual({ name: 'write', voice: true })
    expect(parseHash('#/duzenle/abc')).toEqual({ name: 'write', voice: false, id: 'abc' })
    expect(parseHash('#/hafta/2026-11-23')).toEqual({ name: 'week', anchor: '2026-11-23' })
    expect(parseHash('#/ruya')).toEqual({ name: 'home' })
    expect(parseHash('#/isaretler/u%C3%A7mak')).toEqual({ name: 'signs', tag: 'uçmak' })
    expect(parseHash('#/test')).toEqual({ name: 'reality' })
    expect(parseHash('#/bilinmeyen')).toEqual({ name: 'home' })
  })
})
