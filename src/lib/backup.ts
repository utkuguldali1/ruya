// Yedekleme: tüm rüyaları tek bir JSON dosyasına yazar ve geri yükler.
// Veri sadece telefonda olduğu için ara sıra yedek almak önemli.
import { db, normalizeTags, type Dream } from './db'

export interface BackupFile {
  app: 'ruya'
  version: 1
  exportedAt: string
  dreams: Dream[]
}

export async function exportBackup(): Promise<BackupFile> {
  const dreams = await db.dreams.orderBy('date').toArray()
  return { app: 'ruya', version: 1, exportedAt: new Date().toISOString(), dreams }
}

/** Yedek dosyasını kontrol eder; bozuksa açıklayıcı bir hata fırlatır. */
export function parseBackup(text: string): BackupFile {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Dosya okunamadı: geçerli bir JSON değil.')
  }
  const f = data as Partial<BackupFile>
  if (!f || f.app !== 'ruya' || !Array.isArray(f.dreams)) {
    throw new Error('Bu dosya bir Rüya Günlüğü yedeği gibi görünmüyor.')
  }
  const dreams: Dream[] = f.dreams.map((d, i) => {
    if (!d || typeof d.id !== 'string' || typeof d.text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.date ?? '')) {
      throw new Error(`Yedekteki ${i + 1}. rüya bozuk.`)
    }
    return {
      id: d.id,
      date: d.date,
      title: typeof d.title === 'string' ? d.title : '',
      text: d.text,
      lucid: Boolean(d.lucid),
      tags: normalizeTags(Array.isArray(d.tags) ? d.tags.filter((t) => typeof t === 'string') : []),
      createdAt: Number(d.createdAt) || Date.now(),
      updatedAt: Number(d.updatedAt) || Date.now(),
    }
  })
  return { app: 'ruya', version: 1, exportedAt: String(f.exportedAt ?? ''), dreams }
}

/**
 * Yedeği içe aktarır. Var olan rüyalar silinmez: aynı kimlikli rüya varsa
 * daha yeni güncellenmiş olan kalır. Kaç rüyanın eklendiğini/güncellendiğini döner.
 */
export async function importBackup(file: BackupFile): Promise<{ added: number; updated: number }> {
  let added = 0
  let updated = 0
  await db.transaction('rw', db.dreams, async () => {
    for (const d of file.dreams) {
      const existing = await db.dreams.get(d.id)
      if (!existing) {
        await db.dreams.put(d)
        added++
      } else if (d.updatedAt > existing.updatedAt) {
        await db.dreams.put(d)
        updated++
      }
    }
  })
  return { added, updated }
}

export function backupFileName(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `ruya-yedek-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`
}
