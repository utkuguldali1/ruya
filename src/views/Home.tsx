import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { dayShort, fromKey, todayKey, weekDays } from '../lib/dates'
import { go } from '../lib/router'
import { primeKeyboard } from '../lib/keyboard'
import { speechSupported } from '../lib/speech'
import BackupNudge from '../components/BackupNudge'

function greeting(h: number) {
  if (h < 5) return 'İyi geceler'
  if (h < 12) return 'Günaydın'
  if (h < 18) return 'İyi günler'
  return 'İyi akşamlar'
}

export default function Home() {
  const today = todayKey()
  const days = weekDays(today)
  // Bu haftanın rüyaları; veritabanı değişince ekran kendiliğinden güncellenir.
  const dreams = useLiveQuery(() => db.dreams.where('date').between(days[0], days[6], true, true).toArray(), [days[0]])
  const countByDay = new Map<string, { n: number; lucid: boolean }>()
  for (const d of dreams ?? []) {
    const c = countByDay.get(d.date) ?? { n: 0, lucid: false }
    countByDay.set(d.date, { n: c.n + 1, lucid: c.lucid || d.lucid })
  }
  const total = useLiveQuery(() => db.dreams.count(), [])

  const record = () => {
    // Ses tanıma yoksa klavyeyi hemen aç ki dikte düğmesi hazır olsun.
    if (!speechSupported()) primeKeyboard()
    go('ses')
  }
  const write = () => {
    primeKeyboard()
    go('yaz')
  }

  return (
    <div className="home">
      <header className="home-top">
        <div>
          <p className="eyebrow">{fromKey(today).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="home-greeting">{greeting(new Date().getHours())}</h1>
        </div>
        <div className="home-actions">
        <button className="icon-btn" onClick={() => go('test')} aria-label="Gerçeklik testi">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></svg>
        </button>
        <button className="icon-btn" onClick={() => go('isaretler')} aria-label="Rüya işaretleri ve arama">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>
        </button>
        <button className="icon-btn" onClick={() => go('ayarlar')} aria-label="Ayarlar">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
        </button>
        </div>
      </header>

      <section className="home-center">
        <button className="record-btn" onClick={record}>
          <span className="record-orb" aria-hidden="true" />
          <span className="record-label">Rüyanı kaydet</span>
        </button>
        <button className="link-btn" onClick={write}>Yaz</button>
      </section>

      {total ? <BackupNudge dreamCount={total} /> : null}

      <button className="week-strip" onClick={() => go('hafta')} aria-label="Haftalık takvimi aç">
        <div className="week-strip-head">
          <span>Bu hafta</span>
          <span className="muted">{total ? `${total} rüya` : ''}</span>
        </div>
        <div className="week-strip-days">
          {days.map((k) => {
            const c = countByDay.get(k)
            return (
              <div key={k} className={'wday' + (k === today ? ' is-today' : '')}>
                <span className="wday-name">{dayShort(k)}</span>
                <span className={'wday-dot' + (c ? ' has' : '') + (c?.lucid ? ' lucid' : '')}>{c && c.n > 1 ? c.n : ''}</span>
              </div>
            )
          })}
        </div>
      </button>
    </div>
  )
}
