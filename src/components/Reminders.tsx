// Hatırlatmalar: iPhone'un kendi Takvim uygulaması üzerinden.
// iOS, web uygulamalarının kendi başına saatli bildirim kurmasına izin vermiyor.
// Bu yüzden her gün tekrar eden uyarılı etkinlikleri tek dokunuşla Takvim'e ekliyoruz;
// bildirimi telefon kendisi gösterir. Sunucu yok, üçüncü parti yok.
import { REMINDERS } from '../lib/ics'

export default function Reminders() {
  const icsUrl = `${import.meta.env.BASE_URL}hatirlatmalar.ics`

  return (
    <section className="card">
      <h2>Hatırlatmalar</h2>
      <p className="muted">
        Sabah kayıt hatırlatması ve gün içinde gerçeklik testleri, iPhone’un kendi <strong>Takvim</strong>{' '}
        bildirimi olarak gelir. Bir kez eklersin, her gün kendiliğinden çalar.
      </p>
      <a className="pill-btn link-pill" href={icsUrl} target="_blank" rel="noopener">
        Takvime ekle
      </a>
      <p className="muted small hint-after">
        Açılan pencerede <strong>Tümünü Ekle</strong>’ye dokun. Kaldırmak istersen Takvim’de bir hatırlatmaya dokunup{' '}
        <strong>Etkinliği Sil → Gelecekteki Tüm Etkinlikler</strong> de.
      </p>
      <ul className="reminder-list">
        {REMINDERS.map((r) => (
          <li key={r.time}>
            <span className="reminder-time">{r.time}</span>
            <span className="reminder-text">
              <strong>{r.title}</strong> {r.text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
