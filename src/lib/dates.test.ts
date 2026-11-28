import { describe, expect, it } from 'vitest'
import { addDays, formatWeekRange, startOfWeek, weekDays, toKey, dayShort } from './dates'

describe('tarih yardımcıları', () => {
  it('haftayı pazartesiden başlatır', () => {
    expect(startOfWeek('2026-11-28')).toBe('2026-11-23') // cumartesi → pazartesi
    expect(startOfWeek('2026-11-23')).toBe('2026-11-23')
    expect(startOfWeek('2026-11-29')).toBe('2026-11-23') // pazar aynı haftada
  })
  it('7 gün üretir ve ay/yıl geçişlerini doğru yapar', () => {
    const days = weekDays('2026-12-31')
    expect(days).toHaveLength(7)
    expect(days[0]).toBe('2026-12-28')
    expect(days[6]).toBe('2027-01-03')
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30') // yaz saati geçişi
  })
  it('gün kısaltması ve hafta başlığı', () => {
    expect(dayShort('2026-11-23')).toBe('Pzt')
    expect(dayShort('2026-11-29')).toBe('Paz')
    expect(formatWeekRange('2026-11-25')).toContain('23 – 29')
    expect(toKey(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
