// Tarih yardımcıları. Haftalar pazartesi başlar (Türkiye'deki alışkanlık).
// Tarihler "YYYY-MM-DD" metni olarak tutulur, böylece saat dilimi karışıklığı olmaz.

export function toKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key: string, n: number): string {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** Verilen günün haftasının pazartesisi. */
export function startOfWeek(key: string): string {
  const d = fromKey(key)
  const dow = (d.getDay() + 6) % 7 // pazartesi=0 … pazar=6
  d.setDate(d.getDate() - dow)
  return toKey(d)
}

/** Pazartesiden pazara 7 günün anahtarları. */
export function weekDays(anyDayKey: string): string[] {
  const start = startOfWeek(anyDayKey)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

/** Bugünün anahtarı. Sabah kaydedilen rüya o günün tarihine yazılır. */
export function todayKey(now: Date = new Date()): string {
  return toKey(now)
}

const DAY_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function dayShort(key: string): string {
  return DAY_SHORT[(fromKey(key).getDay() + 6) % 7]
}

export function formatLong(key: string): string {
  return fromKey(key).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** "24 – 30 Kasım 2026" ya da "28 Eki – 3 Kas 2026" biçiminde hafta başlığı. */
export function formatWeekRange(anyDayKey: string): string {
  const days = weekDays(anyDayKey)
  const a = fromKey(days[0])
  const b = fromKey(days[6])
  const year = b.getFullYear()
  if (a.getMonth() === b.getMonth()) {
    const month = b.toLocaleDateString('tr-TR', { month: 'long' })
    return `${a.getDate()} – ${b.getDate()} ${month} ${year}`
  }
  const fa = a.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
  const fb = b.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
  return `${fa} – ${fb} ${year}`
}
