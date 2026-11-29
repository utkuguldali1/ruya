// Hatırlatmalar: iPhone'daki Kestirmeler (Shortcuts) uygulamasıyla, sunucusuz ve ücretsiz.
// Uygulama kendi başına belirli saatte bildirim gönderemez (iOS buna izin vermiyor),
// bu yüzden saatli bildirimleri telefonun kendi otomasyonu gösterir.
import { useState } from 'react'

const REMINDERS = [
  { time: '07:30', text: 'Gözünü açmadan rüyanı hatırla. Sonra Rüya’yı aç ve kaydet.' },
  { time: '10:00', text: 'Şu an rüyada mısın? Burnunu tut ve nefes almayı dene.' },
  { time: '12:30', text: 'Şu an rüyada mısın? Ellerine bak, parmaklarını say.' },
  { time: '15:00', text: 'Şu an rüyada mısın? Bir yazıyı oku, başka yere bak, tekrar oku.' },
  { time: '17:30', text: 'Şu an rüyada mısın? Buraya nasıl geldiğini hatırla.' },
  { time: '20:00', text: 'Şu an rüyada mısın? Saate bak, gözünü çek, yeniden bak.' },
  { time: '22:30', text: 'Uyumadan önce kendine söyle: “Bu gece rüyada olduğumu fark edeceğim.”' },
]

export default function Reminders() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      setTimeout(() => setCopied(null), 1500)
    } catch {
      /* kopyalanamazsa metin zaten seçilebilir durumda */
    }
  }

  return (
    <section className="card">
      <h2>Hatırlatmalar</h2>
      <p className="muted">
        Sabah kayıt hatırlatması ve gün içinde gerçeklik testleri için iPhone’un <strong>Kestirmeler</strong>{' '}
        uygulamasını kullanıyoruz. Bir kez kurarsın, her gün kendiliğinden çalışır.
      </p>
      {!open ? (
        <button className="pill-btn ghost" onClick={() => setOpen(true)}>Nasıl kurulur?</button>
      ) : (
        <>
          <ol className="steps">
            <li>Kestirmeler uygulamasını aç, alttan <strong>Otomasyon</strong> sekmesine geç.</li>
            <li><strong>Yeni Otomasyon</strong> (ya da sağ üstteki +) → <strong>Günün Saati</strong>.</li>
            <li>Aşağıdaki saatlerden birini seç, <strong>Hemen Çalıştır</strong>’ı işaretle, İleri’ye dokun.</li>
            <li><strong>Yeni Boş Otomasyon</strong> → eylem ara: <strong>Bildirim Göster</strong>. Metne aşağıdaki cümleyi yapıştır.</li>
            <li>Her saat için tekrarla. İstemediğini atlayabilirsin.</li>
          </ol>
          <ul className="reminder-list">
            {REMINDERS.map((r) => (
              <li key={r.time}>
                <span className="reminder-time">{r.time}</span>
                <span className="reminder-text">{r.text}</span>
                <button className="link-btn small" onClick={() => copy(r.text)}>
                  {copied === r.text ? 'Kopyalandı' : 'Kopyala'}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
