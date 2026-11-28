import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Dream } from '../lib/db'
import { addDays, dayShort, fromKey, formatWeekRange, startOfWeek, todayKey, weekDays } from '../lib/dates'
import { go } from '../lib/router'
import TopBar from '../components/TopBar'
import DreamCard from '../components/DreamCard'

export default function Week({ anchor }: { anchor?: string }) {
  const today = todayKey()
  const start = startOfWeek(anchor && /^\d{4}-\d{2}-\d{2}$/.test(anchor) ? anchor : today)
  const days = weekDays(start)
  const isThisWeek = start === startOfWeek(today)

  const dreams = useLiveQuery(
    () => db.dreams.where('date').between(days[0], days[6], true, true).sortBy('createdAt'),
    [start],
  )
  const byDay = new Map<string, Dream[]>()
  for (const d of dreams ?? []) byDay.set(d.date, [...(byDay.get(d.date) ?? []), d])
  const lucidCount = (dreams ?? []).filter((d) => d.lucid).length

  // Haftalar arasında geçerken geçmişi doldurmamak için replace kullanıyoruz.
  const shift = (n: number) => go(`hafta/${addDays(start, n * 7)}`, true)

  return (
    <div className="week">
      <TopBar title="Takvim" onBack={() => go('', true)} />
      <div className="week-nav">
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Önceki hafta">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <div className="week-nav-title">
          <span>{formatWeekRange(start)}</span>
          <span className="muted small">
            {dreams?.length ? `${dreams.length} rüya${lucidCount ? ` · ${lucidCount} lucid` : ''}` : 'Kayıt yok'}
          </span>
        </div>
        <button className="icon-btn" onClick={() => shift(1)} aria-label="Sonraki hafta" disabled={isThisWeek}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
        </button>
      </div>
      {!isThisWeek && (
        <button className="link-btn small center" onClick={() => go('hafta', true)}>Bu haftaya dön</button>
      )}

      <ol className="week-days">
        {days.map((k) => {
          const list = byDay.get(k) ?? []
          const future = k > today
          return (
            <li key={k} className={'week-day' + (k === today ? ' is-today' : '') + (future ? ' is-future' : '')}>
              <div className="week-day-label">
                <span className="wd-name">{dayShort(k)}</span>
                <span className="wd-num">{fromKey(k).getDate()}</span>
              </div>
              <div className="week-day-list">
                {list.length ? (
                  list.map((d) => <DreamCard key={d.id} dream={d} />)
                ) : (
                  <span className="week-day-empty">{future ? '' : '—'}</span>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
