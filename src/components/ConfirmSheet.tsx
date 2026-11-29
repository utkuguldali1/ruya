// Alttan açılan onay kutusu. Tarayıcının kaba "confirm" penceresi yerine,
// uygulamanın kendi görünümüne uyan sakin bir soru.
import { useEffect } from 'react'

export default function ConfirmSheet({
  open,
  title,
  text,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  text?: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onCancel}>
      <div className="sheet" role="alertdialog" aria-modal="true" aria-labelledby="sheet-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="sheet-title">{title}</h2>
        {text && <p className="muted">{text}</p>}
        <div className="sheet-actions">
          <button className="sheet-btn danger" onClick={onConfirm} autoFocus>
            {confirmLabel}
          </button>
          <button className="sheet-btn" onClick={onCancel}>
            Vazgeç
          </button>
        </div>
      </div>
    </div>
  )
}
