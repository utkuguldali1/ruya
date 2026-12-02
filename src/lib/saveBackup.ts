// Yedeği telefona kaydetme ve "son yedek ne zaman alındı" takibi.
// iPhone'da paylaşım menüsü açılır: "Dosyalar'a Kaydet" → iCloud Drive önerilir.
// Ana ekrandaki simge silinirse uygulamanın verisi de silinir; tek güvence bu yedek dosyası.
import { backupFileName, exportBackup } from './backup'

const KEY = 'ruya-son-yedek'

export function lastBackupAt(): number | null {
  try {
    const v = Number(localStorage.getItem(KEY))
    return v > 0 ? v : null
  } catch {
    return null
  }
}

function markBackedUp(now = Date.now()) {
  try {
    localStorage.setItem(KEY, String(now))
  } catch {
    /* depolama yoksa hatırlatma yine görünür, sorun değil */
  }
}

/** Yedek hatırlatması gösterilmeli mi? Rüya varsa ve hiç yedek yoksa ya da son yedek 7 günden eskiyse. */
export function needsBackup(dreamCount: number, last: number | null, now = Date.now()): boolean {
  if (dreamCount === 0) return false
  if (last === null) return true
  return now - last >= 7 * 24 * 60 * 60 * 1000
}

/** Kaç gün önce yedek alındığını yazıyla söyler. */
export function lastBackupText(last: number | null, now = Date.now()): string {
  if (last === null) return 'Henüz hiç yedek almadın.'
  const days = Math.floor((now - last) / (24 * 60 * 60 * 1000))
  if (days === 0) return 'Son yedek bugün alındı.'
  return `Son yedek ${days} gün önce alındı.`
}

/** Yedeği paylaşım menüsüyle (ya da indirerek) kaydeder. İptal edilirse 'cancelled' döner. */
export async function saveBackup(): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const data = await exportBackup()
  const name = backupFileName()
  const file = new File([JSON.stringify(data, null, 2)], name, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Rüya yedeği' })
      markBackedUp()
      return 'shared'
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled'
    }
  }
  // Paylaşım yoksa (bilgisayar tarayıcısı) dosyayı indir.
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  markBackedUp()
  return 'downloaded'
}
