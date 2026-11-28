import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { formatLong } from '../lib/dates'
import { go } from '../lib/router'
import { searchDreams, tagStats } from '../lib/signs'
import TopBar from '../components/TopBar'
import DreamCard from '../components/DreamCard'

/** Rüya işaretleri ve arama. tag verilirse o etiketin rüyaları listelenir. */
export default function Signs({ tag }: { tag?: string }) {
  const all = useLiveQuery(() => db.dreams.toArray(), [])
  const [query, setQuery] = useState('')
  if (!all) return null

  if (tag) {
    const list = searchDreams(all.filter((d) => d.tags.includes(tag)), '')
    return (
      <div className="signs">
        <TopBar title={tag} onBack={() => go('isaretler', true)} />
        <p className="muted center-text">{list.length} rüyada geçiyor</p>
        <div className="stack">
          {list.map((d) => (
            <div key={d.id}>
              <p className="eyebrow list-date">{formatLong(d.date)}</p>
              <DreamCard dream={d} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  const stats = tagStats(all)
  const results = query.trim() ? searchDreams(all, query) : []

  return (
    <div className="signs">
      <TopBar title="Rüya işaretleri" onBack={() => go('', true)} />

      <input
        className="search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rüyalarında ara…"
        enterKeyHint="search"
      />

      {query.trim() ? (
        <div className="stack">
          <p className="muted small">{results.length ? `${results.length} rüya bulundu` : 'Bir şey bulunamadı.'}</p>
          {results.map((d) => (
            <div key={d.id}>
              <p className="eyebrow list-date">{formatLong(d.date)}</p>
              <DreamCard dream={d} />
            </div>
          ))}
        </div>
      ) : stats.length === 0 ? (
        <p className="muted hint">
          Rüyalarına etiket ekledikçe (ör. uçmak, okul, eski ev) burada tekrar edenler görünecek. Sık görünenler senin
          rüya işaretlerin: gün içinde onlarla karşılaşınca “şu an rüyada mıyım?” diye sor.
        </p>
      ) : (
        <ul className="sign-list">
          {stats.map((s) => (
            <li key={s.tag}>
              <button className="sign-row" onClick={() => go(`isaretler/${encodeURIComponent(s.tag)}`)}>
                <span className="sign-name">{s.tag}</span>
                <span className="sign-bar" aria-hidden="true">
                  <span style={{ width: `${(s.count / stats[0].count) * 100}%` }} />
                </span>
                <span className="sign-count">
                  {s.count}
                  {s.lucid > 0 && <span className="sign-lucid"> · {s.lucid} lucid</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
