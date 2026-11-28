import { describe, expect, it } from 'vitest'
import { parseHash } from './router'

describe('yönlendirme', () => {
  it('adresleri ekranlara çevirir', () => {
    expect(parseHash('')).toEqual({ name: 'home' })
    expect(parseHash('#/ses')).toEqual({ name: 'write', voice: true })
    expect(parseHash('#/duzenle/abc')).toEqual({ name: 'write', voice: false, id: 'abc' })
    expect(parseHash('#/hafta/2026-11-23')).toEqual({ name: 'week', anchor: '2026-11-23' })
    expect(parseHash('#/ruya')).toEqual({ name: 'home' })
    expect(parseHash('#/bilinmeyen')).toEqual({ name: 'home' })
  })
})
