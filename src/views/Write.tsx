import { useEffect, useRef, useState } from 'react'
import { db, parseTags, saveDream } from '../lib/db'
import { todayKey } from '../lib/dates'
import { clearDraft, loadDraft, saveDraft, type Draft } from '../lib/draft'
import { go } from '../lib/router'
import { speechSupported, useSpeech } from '../lib/speech'
import TopBar from '../components/TopBar'

const empty = (): Draft => ({ date: todayKey(), title: '', text: '', tags: '', lucid: false })

export default function Write({ voice, id }: { voice: boolean; id?: string }) {
  const [form, setForm] = useState<Draft | null>(null)
  const [restored, setRestored] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const useMic = voice && speechSupported()

  // Başlangıç: düzenleniyorsa rüyayı yükle, değilse yarım kalan taslağı ya da boş formu aç.
  useEffect(() => {
    let alive = true
    ;(async () => {
      if (id) {
        const d = await db.dreams.get(id)
        if (!alive) return
        if (!d) return go('', true)
        setForm({ id: d.id, date: d.date, title: d.title, text: d.text, tags: d.tags.join(', '), lucid: d.lucid })
        setShowDetails(true)
      } else {
        const draft = loadDraft()
        if (draft && !draft.id && draft.text.trim()) {
          setForm(draft)
          setRestored(true)
        } else setForm(empty())
      }
    })()
    return () => {
      alive = false
    }
  }, [id])

  const speech = useSpeech((t) => {
    setForm((f) => (f ? { ...f, text: f.text ? f.text.replace(/\s*$/, ' ') + t : t } : f))
  })

  const ready = form !== null
  // Form ilk açıldığında: sesle kayıtta dinlemeyi başlat, değilse metin kutusuna odaklan.
  useEffect(() => {
    if (!ready || id) return
    if (useMic) {
      if (!restored) speech.start()
    } else {
      textRef.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  // Her değişiklikte taslağı sakla (yeni rüyalar için).
  useEffect(() => {
    if (form && !form.id) saveDraft(form)
  }, [form])

  // Metin kutusu yazdıkça uzasın.
  useEffect(() => {
    const el = textRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.max(el.scrollHeight, 220) + 'px'
    }
  }, [form?.text])

  if (!form) return null
  const set = (patch: Partial<Draft>) => setForm({ ...form, ...patch })
  const canSave = form.text.trim().length > 0 && !saving

  const save = async () => {
    if (!canSave) return
    setSaving(true)
    speech.stop()
    const d = await saveDream({
      id: form.id,
      date: form.date || todayKey(),
      title: form.title,
      text: form.text,
      tags: parseTags(form.tags),
      lucid: form.lucid,
    })
    if (!form.id) clearDraft()
    go(`ruya/${d.id}`, true)
  }

  const discardDraft = () => {
    clearDraft()
    setRestored(false)
    setForm(empty())
  }

  return (
    <div className="write">
      <TopBar
        title={form.id ? 'Düzenle' : 'Yeni rüya'}
        right={
          <button className="pill-btn" onClick={save} disabled={!canSave}>
            Kaydet
          </button>
        }
      />

      {restored && (
        <div className="notice">
          <span>Yarım kalan taslağın geri geldi.</span>
          <button className="link-btn small" onClick={discardDraft}>Sil, baştan başla</button>
        </div>
      )}

      {useMic && (
        <div className="mic-row">
          <button
            className={'mic-btn' + (speech.listening ? ' on' : '')}
            onClick={speech.listening ? speech.stop : speech.start}
            aria-label={speech.listening ? 'Dinlemeyi durdur' : 'Konuşarak anlat'}
          >
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
          </button>
          <span className="muted">{speech.listening ? 'Dinliyorum… anlat.' : 'Mikrofona dokun ve anlat'}</span>
        </div>
      )}
      {speech.error && <p className="error-text">{speech.error}</p>}

      <textarea
        ref={textRef}
        className="dream-text"
        value={form.text}
        onChange={(e) => set({ text: e.target.value })}
        placeholder={
          voice && !useMic
            ? 'Klavyedeki mikrofon simgesine dokun ve rüyanı anlat…'
            : 'Ne gördün? Aklında kalan her şeyi yaz: yerler, hisler, renkler…'
        }
        autoCapitalize="sentences"
      />

      {!showDetails ? (
        <button className="link-btn" onClick={() => setShowDetails(true)}>Başlık, etiket, lucid…</button>
      ) : (
        <div className="details">
          <label className="field">
            <span>Başlık</span>
            <input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="İsteğe bağlı" />
          </label>
          <label className="field">
            <span>Etiketler</span>
            <input value={form.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="uçmak, okul, deniz" autoCapitalize="none" />
          </label>
          <label className="field">
            <span>Tarih</span>
            <input type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
          </label>
          <label className="toggle">
            <input type="checkbox" checked={form.lucid} onChange={(e) => set({ lucid: e.target.checked })} />
            <span className="toggle-track" aria-hidden="true" />
            <span>Rüyada olduğumu fark ettim (lucid)</span>
          </label>
        </div>
      )}
    </div>
  )
}
