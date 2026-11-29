import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, deleteDream, displayTitle } from '../lib/db'
import { formatLong, startOfWeek } from '../lib/dates'
import { go } from '../lib/router'
import TopBar from '../components/TopBar'
import ConfirmSheet from '../components/ConfirmSheet'

export default function DreamView({ id }: { id: string }) {
  // undefined = yükleniyor, null = bulunamadı
  const dream = useLiveQuery(async () => (await db.dreams.get(id)) ?? null, [id])
  const [asking, setAsking] = useState(false)
  if (dream === undefined) return null
  if (dream === null) {
    return (
      <div>
        <TopBar title="" onBack={() => go('', true)} />
        <p className="empty">Bu rüya bulunamadı.</p>
      </div>
    )
  }

  const weekPath = `hafta/${startOfWeek(dream.date)}`
  const remove = async () => {
    setAsking(false)
    await deleteDream(id)
    go(weekPath, true)
  }

  return (
    <article className="dream-view">
      <TopBar
        onBack={() => go(weekPath, true)}
        right={
          <button className="pill-btn ghost" onClick={() => go(`duzenle/${id}`)}>
            Düzenle
          </button>
        }
      />
      <p className="eyebrow">{formatLong(dream.date)}</p>
      <h1 className="dream-title">
        {displayTitle(dream, 140)}
        {dream.lucid && <span className="badge">lucid</span>}
      </h1>
      <div className="dream-body">
        {dream.text.split('\n').map((p, i) => (p.trim() ? <p key={i}>{p}</p> : null))}
      </div>
      {dream.tags.length > 0 && (
        <div className="tags">
          {dream.tags.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      )}
      <button className="danger-link" onClick={() => setAsking(true)}>Rüyayı sil</button>
      <ConfirmSheet
        open={asking}
        title="Bu rüya silinsin mi?"
        text="Silinen rüya geri getirilemez."
        confirmLabel="Sil"
        onConfirm={remove}
        onCancel={() => setAsking(false)}
      />
    </article>
  )
}
