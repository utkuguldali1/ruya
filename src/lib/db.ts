// Veritabanı: rüyalar sadece bu cihazda, tarayıcının IndexedDB deposunda tutulur.
// Dexie, IndexedDB'yi kolay kullanmamızı sağlayan küçük bir kütüphane.
import Dexie, { type Table } from 'dexie'

export interface Dream {
  id: string
  /** Rüyanın görüldüğü gece, "YYYY-MM-DD" (yerel saat). Takvim bunu kullanır. */
  date: string
  /** İsteğe bağlı kısa başlık. Boşsa metnin başı gösterilir. */
  title: string
  text: string
  /** Rüyada rüya gördüğünü fark ettin mi? */
  lucid: boolean
  /** Etiketler / rüya işaretleri (ör. "uçmak", "okul"). */
  tags: string[]
  createdAt: number
  updatedAt: number
}

class DreamDB extends Dexie {
  dreams!: Table<Dream, string>

  constructor() {
    super('ruya')
    // Sürüm 1 şeması. Alan eklemek için yeni bir .version(2) yazılır, eskisi silinmez.
    this.version(1).stores({
      dreams: 'id, date, createdAt, lucid, *tags',
    })
  }
}

export const db = new DreamDB()

export function newId(): string {
  return crypto.randomUUID()
}

/** Yeni rüya ekler ya da var olanı günceller. */
export async function saveDream(input: Partial<Dream> & Pick<Dream, 'text' | 'date'>): Promise<Dream> {
  const now = Date.now()
  const existing = input.id ? await db.dreams.get(input.id) : undefined
  const dream: Dream = {
    id: input.id ?? newId(),
    date: input.date,
    title: (input.title ?? existing?.title ?? '').trim(),
    text: input.text.trim(),
    lucid: input.lucid ?? existing?.lucid ?? false,
    tags: normalizeTags(input.tags ?? existing?.tags ?? []),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  await db.dreams.put(dream)
  return dream
}

export async function deleteDream(id: string): Promise<void> {
  await db.dreams.delete(id)
}

/** Etiketleri küçük harfe çevirir, boşları ve tekrarları atar. */
export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>()
  for (const t of tags) {
    const clean = t.trim().toLocaleLowerCase('tr-TR')
    if (clean) seen.add(clean)
  }
  return [...seen]
}

/** Virgülle yazılmış etiket metnini diziye çevirir: "uçmak, okul" → ["uçmak","okul"]. */
export function parseTags(text: string): string[] {
  return normalizeTags(text.split(','))
}

/** Listede gösterilecek başlık: başlık yoksa metnin ilk satırı. */
export function displayTitle(d: Pick<Dream, 'title' | 'text'>, max = 60): string {
  if (d.title) return d.title
  const first = d.text.split('\n')[0].trim()
  if (!first) return 'Başlıksız rüya'
  return first.length > max ? first.slice(0, max - 3) + '…' : first
}
