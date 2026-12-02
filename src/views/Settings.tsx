import { useRef, useState, type ChangeEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { backupFileName, exportBackup, importBackup, parseBackup } from '../lib/backup'
import { go } from '../lib/router'
import TopBar from '../components/TopBar'
import Reminders from '../components/Reminders'

export default function Settings() {
  const count = useLiveQuery(() => db.dreams.count(), [])
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const doExport = async () => {
    const data = await exportBackup()
    const name = backupFileName()
    const file = new File([JSON.stringify(data, null, 2)], name, { type: 'application/json' })
    // iPhone'da paylaşım menüsü açılır: "Dosyalar'a Kaydet" ya da kendine gönder.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Rüya yedeği' })
        setMsg({ ok: true, text: 'Yedek paylaşıldı.' })
        return
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return
      }
    }
    // Diğer tarayıcılar: dosyayı indir.
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg({ ok: true, text: 'Yedek indirildi.' })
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
          Rüyaların sadece bu telefonda duruyor. Ara sıra yedek al; telefon değişirse ya da uygulama silinirse
          yedekten geri yükleyebilirsin.{' '}
          {count !== undefined && (
            <>
              Şu an <strong>{count}</strong> rüya kayıtlı.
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
