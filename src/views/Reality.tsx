import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { todayKey } from '../lib/dates'
import { go } from '../lib/router'
import { DAILY_GOAL, markTestDone, pickTest, testsDone } from '../lib/reality'
import { tagStats } from '../lib/signs'
import TopBar from '../components/TopBar'

/** Gerçeklik testi ekranı: bir test öner, yapınca işaretle. */
export default function Reality() {
  const today = todayKey()
  const [test, setTest] = useState(() => pickTest())
  const [done, setDone] = useState(() => testsDone(today))
  const [justDid, setJustDid] = useState(false)
  // En sık 3 rüya işareti: gün içinde bunlarla karşılaşınca da test yap.
  const signs = useLiveQuery(async () => tagStats(await db.dreams.toArray()).slice(0, 3), [])

  const mark = () => {
    setDone(markTestDone(today))
    setJustDid(true)
  }

  return (
    <div className="reality">
      <TopBar title="Gerçeklik testi" onBack={() => go('', true)} />

      <section className="reality-main">
        <p className="eyebrow">Dur ve sor</p>
        <h1 className="reality-q">Şu an rüyada mısın?</h1>

        <div className="reality-card" key={test.title}>
          <h2>{test.title}</h2>
          <p>{test.how}</p>
        </div>

        {justDid ? (
          <p className="reality-after">
            Güzel. Etrafına bir kez daha bak: renkler, sesler, ışık. Uyanık olduğunu bilerek bu anı hatırla.
          </p>
        ) : (
          <div className="reality-actions">
            <button className="pill-btn big" onClick={mark}>Yaptım</button>
            <button className="link-btn small" onClick={() => setTest(pickTest(test.title))}>Başka bir test</button>
          </div>
        )}

        <div className="reality-progress" aria-label={`Bugün ${done} test, hedef ${DAILY_GOAL}`}>
          {Array.from({ length: DAILY_GOAL }, (_, i) => (
            <span key={i} className={'rp-dot' + (i < done ? ' on' : '')} />
          ))}
          <span className="muted small">
            Bugün {done}/{DAILY_GOAL}
          </span>
        </div>
      </section>

      {signs && signs.length > 0 && (
        <section className="card">
          <h2>Rüya işaretlerin</h2>
          <p className="muted">Bugün bunlardan biriyle karşılaşırsan hemen test yap:</p>
          <div className="tags">
            {signs.map((s) => (
              <span key={s.tag} className="tag">{s.tag}</span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
