// Uygulama içi konuşmayı yazıya çevirme (Web Speech API).
// iPhone ana ekran modunda her zaman çalışmayabilir; çalışmazsa klavyedeki
// mikrofon (dikte) düğmesi kullanılır. Bu yüzden her şey "varsa kullan" mantığında.
import { useCallback, useEffect, useRef, useState } from 'react'

interface RecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: { error: string }) => void) | null
}

function getCtor(): (new () => RecognitionLike) | undefined {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => RecognitionLike) | undefined
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && !!getCtor()
}

/** onText: kesinleşen her cümle parçası için çağrılır. */
export function useSpeech(onText: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const recRef = useRef<RecognitionLike | null>(null)
  const cb = useRef(onText)
  cb.current = onText

  const stop = useCallback(() => {
    recRef.current?.stop()
  }, [])

  const start = useCallback(() => {
    const Ctor = getCtor()
    if (!Ctor) return
    setError(null)
    const rec = new Ctor()
    rec.lang = 'tr-TR'
    rec.continuous = true
    rec.interimResults = false
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) cb.current(r[0].transcript.trim())
      }
    }
    rec.onerror = (e) => {
      setError(
        e.error === 'not-allowed'
          ? 'Mikrofon izni verilmedi. Klavyedeki mikrofon düğmesiyle de konuşabilirsin.'
          : 'Ses tanıma durdu. Klavyedeki mikrofon düğmesini deneyebilirsin.',
      )
    }
    rec.onend = () => setListening(false)
    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      setError('Ses tanıma başlatılamadı.')
    }
  }, [])

  useEffect(() => () => recRef.current?.stop(), [])

  return { listening, error, start, stop }
}
