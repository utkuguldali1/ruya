// Hatırlatma takvimi (.ics): iPhone'un kendi Takvim uygulamasına her gün tekrar eden,
// uyarılı etkinlikler ekler. Bildirimleri telefon kendisi gösterir: sunucu yok, üçüncü parti yok,
// tek tek hatırlatma girmek yok. Dosya derleme sırasında üretilir (vite.config.ts) ve
// sitede /hatirlatmalar.ics adresinde durur.

export interface Reminder {
  time: string // "HH:MM", telefonun yerel saati
  title: string
  text: string
  /** Bildirimden açılacak ekran (#/ses kayıt, #/test gerçeklik testi) */
  path: string
}

export const REMINDERS: Reminder[] = [
  { time: '07:30', title: 'Rüyanı kaydet', text: 'Gözünü açmadan rüyanı hatırla. Sonra Rüya’yı aç ve kaydet.', path: 'ses' },
  { time: '10:00', title: 'Şu an rüyada mısın?', text: 'Burnunu tut ve nefes almayı dene.', path: 'test' },
  { time: '12:30', title: 'Şu an rüyada mısın?', text: 'Ellerine bak, parmaklarını say.', path: 'test' },
  { time: '15:00', title: 'Şu an rüyada mısın?', text: 'Bir yazıyı oku, başka yere bak, tekrar oku.', path: 'test' },
  { time: '17:30', title: 'Şu an rüyada mısın?', text: 'Buraya nasıl geldiğini hatırla.', path: 'test' },
  { time: '20:00', title: 'Şu an rüyada mısın?', text: 'Saate bak, gözünü çek, yeniden bak.', path: 'test' },
  { time: '22:30', title: 'Bu gece fark edeceğim', text: 'Uyumadan önce kendine söyle: “Bu gece rüyada olduğumu fark edeceğim.”', path: '' },
]

/** ICS metin kaçışı: ters bölü, virgül, noktalı virgül ve satır sonu. */
function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}

/** ICS satırları 75 bayttan uzun olamaz; uzunsa boşlukla başlayan alt satırlara bölünür. Türkçe harfler 2 bayttır. */
export function fold(line: string): string {
  const enc = new TextEncoder()
  const out: string[] = []
  let cur = ''
  for (const ch of line) {
    const limit = out.length === 0 ? 75 : 74 // devam satırlarındaki baştaki boşluk da sayılır
    if (enc.encode(cur + ch).length > limit) {
      out.push(cur)
      cur = ch
    } else cur += ch
  }
  out.push(cur)
  return out.join('\r\n ')
}

/**
 * Her gün tekrar eden etkinlikler. Saatler "kayan saat" (saat dilimi yok) olarak yazılır,
 * yani telefon hangi saat dilimindeyse o saatte çalar.
 */
export function buildIcs(appUrl: string, reminders: Reminder[] = REMINDERS, start = '20261201'): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ruya Gunlugu//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Rüya',
  ]
  for (const r of reminders) {
    const hhmm = r.time.replace(':', '')
    lines.push(
      'BEGIN:VEVENT',
      `UID:ruya-${hhmm}@ruya-gunlugu`,
      `DTSTAMP:${start}T000000Z`,
      `DTSTART:${start}T${hhmm}00`,
      'DURATION:PT5M',
      'RRULE:FREQ=DAILY',
      `SUMMARY:${esc(r.title)}`,
      `DESCRIPTION:${esc(r.text)}`,
      `URL:${appUrl}#/${r.path}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:PT0M',
      `DESCRIPTION:${esc(r.title)}`,
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}
