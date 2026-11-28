// Taslak: yazarken uygulama kapanırsa (uykulu sabahlar!) metin kaybolmasın.
const KEY = 'ruya-taslak'

export interface Draft {
  id?: string
  date: string
  title: string
  text: string
  tags: string
  lucid: boolean
}

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

export function saveDraft(d: Draft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* depolama doluysa sessizce geç */
  }
}

export function clearDraft() {
  localStorage.removeItem(KEY)
}
