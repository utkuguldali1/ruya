import { useRef, useState, type ChangeEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { importBackup, parseBackup } from '../lib/backup'
import { lastBackupAt, lastBackupText, saveBackup } from '../lib/saveBackup'
import { go } from '../lib/router'
import TopBar from '../components/TopBar'
import Reminders from '../components/Reminders'

export default function Settings() {
  const count = useLiveQuery(() => db.dreams.count(), [])
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const doExport = async () => {
    const r = await saveBackup()
    if (r === 'shared') setMsg({ ok: true, text: 'Yedek kaydedildi.' })
    if (r === 'downloaded') setMsg({ ok: true, text: 'Yedek indirildi.' })
  }

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      const parsed = parseBackup(await f.text())
      const r = await importBackup(parsed)
      setMsg({ ok: true, text: `${r.added} rüya eklendi, ${r.updated} rüya güncellendi.` })
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message })
    }
  }

  return (
    <div className="settings">
      <TopBar title="Ayarlar" onBack={() => go('', true)} />

      <section className="card">
        <h2>Yedek</h2>
        <p className="muted">
          Rüyaların sadece bu uygulamada duruyor. <strong>Ana ekrandaki simgeyi silersen rüyalar da silinir.</strong>{' '}
          Haftada bir yedek al ve paylaşım menüsünden <strong>Dosyalar’a Kaydet → iCloud Drive</strong>’ı seç;
          telefon değişse bile yedekten geri yükleyebilirsin.{' '}
          {count !== undefined && (
            <>
              Şu an <strong>{count}</strong> rüya kayıtlı. {lastBackupText(lastBackupAt())}
            </>
          )}
        </p>
        <div className="row">
          <button className="pill-btn" onClick={doExport} disabled={!count}>Yedeği dışa aktar</button>
          <button className="pill-btn ghost" onClick={() => fileRef.current?.click()}>Yedekten yükle</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
        </div>
        {msg && <p className={msg.ok ? 'ok-text' : 'error-text'}>{msg.text}</p>}
      </section>

      <Reminders />

      <section className="card">
        <h2>İpucu</h2>
        <p className="muted">
          Safari’de Paylaş düğmesine dokunup <strong>Ana Ekrana Ekle</strong> dersen uygulama gibi açılır ve
          verilerin daha güvende olur.
        </p>
      </section>

      <p className="version">Sürüm {__APP_VERSION__}</p>
    </div>
  )
}
