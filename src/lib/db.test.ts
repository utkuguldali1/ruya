import { beforeEach, describe, expect, it } from 'vitest'
import { db, deleteDream, displayTitle, parseTags, saveDream } from './db'
import { exportBackup, importBackup, parseBackup } from './backup'

beforeEach(async () => {
  await db.dreams.clear()
})

describe('rüya kaydı', () => {
  it('kaydeder, günceller ve siler', async () => {
    const d = await saveDream({ date: '2026-11-28', text: '  Bulutların üstünde bir ev  ', tags: ['Uçmak', 'uçmak '] })
    expect(d.text).toBe('Bulutların üstünde bir ev')
    expect(d.tags).toEqual(['uçmak'])
    const u = await saveDream({ id: d.id, date: d.date, text: 'Değişti', lucid: true })
    expect(u.createdAt).toBe(d.createdAt)
    expect(u.lucid).toBe(true)
    expect(u.tags).toEqual(['uçmak'])
    expect(await db.dreams.count()).toBe(1)
    await deleteDream(d.id)
    expect(await db.dreams.count()).toBe(0)
  })
  it('başlık ve etiket yardımcıları', () => {
    expect(parseTags('Okul, , İSTANBUL,okul')).toEqual(['okul', 'istanbul'])
    expect(displayTitle({ title: '', text: 'İlk satır\nikinci' })).toBe('İlk satır')
    expect(displayTitle({ title: '', text: '' })).toBe('Başlıksız rüya')
  })
})

describe('yedekleme', () => {
  it('dışa aktarılanı geri yükler, tekrar yüklemede çoğaltmaz', async () => {
    await saveDream({ date: '2026-11-27', text: 'bir' })
    await saveDream({ date: '2026-11-28', text: 'iki' })
    const json = JSON.stringify(await exportBackup())
    await db.dreams.clear()
    const parsed = parseBackup(json)
    expect(await importBackup(parsed)).toEqual({ added: 2, updated: 0 })
    expect(await importBackup(parsed)).toEqual({ added: 0, updated: 0 })
    expect(await db.dreams.count()).toBe(2)
  })
  it('bozuk dosyayı reddeder', () => {
    expect(() => parseBackup('merhaba')).toThrow(/JSON/)
    expect(() => parseBackup('{"app":"baska"}')).toThrow(/yedeği/)
    expect(() => parseBackup('{"app":"ruya","dreams":[{"id":1}]}')).toThrow(/1\. rüya/)
  })
})
