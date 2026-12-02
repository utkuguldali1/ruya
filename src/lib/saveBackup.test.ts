import { describe, expect, it } from 'vitest'
import { lastBackupText, needsBackup } from './saveBackup'

const DAY = 24 * 60 * 60 * 1000
const now = Date.UTC(2026, 11, 2, 12)

describe('yedek hatırlatması', () => {
  it('rüya yoksa göstermez, hiç yedek yoksa ya da 7 gün geçtiyse gösterir', () => {
    expect(needsBackup(0, null, now)).toBe(false)
    expect(needsBackup(1, null, now)).toBe(true)
    expect(needsBackup(5, now - 6 * DAY, now)).toBe(false)
    expect(needsBackup(5, now - 7 * DAY, now)).toBe(true)
  })
  it('son yedeği yazıyla söyler', () => {
    expect(lastBackupText(null, now)).toMatch(/hiç/)
    expect(lastBackupText(now - 1000, now)).toMatch(/bugün/)
    expect(lastBackupText(now - 3 * DAY, now)).toBe('Son yedek 3 gün önce alındı.')
  })
})
