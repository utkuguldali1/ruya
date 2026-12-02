import { describe, expect, it } from 'vitest'
import { buildIcs, fold, REMINDERS } from './ics'

describe('hatırlatma takvimi', () => {
  const ics = buildIcs('https://ornek.github.io/ruya/')

  it('her hatırlatma için günlük tekrar eden, uyarılı bir etkinlik üretir', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(REMINDERS.length)
    expect(ics.match(/RRULE:FREQ=DAILY/g)).toHaveLength(REMINDERS.length)
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(REMINDERS.length)
    expect(ics).toContain('DTSTART:20261201T073000\r\n')
    expect(ics).toContain('URL:https://ornek.github.io/ruya/#/test')
  })

  it('satırları 75 baytı aşmayacak şekilde böler', () => {
    const enc = new TextEncoder()
    for (const line of ics.split('\r\n')) expect(enc.encode(line).length).toBeLessThanOrEqual(75)
    const long = 'DESCRIPTION:' + 'ğüşıöç'.repeat(20)
    expect(fold(long).replace(/\r\n /g, '')).toBe(long)
  })
})
