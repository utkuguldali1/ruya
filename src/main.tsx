import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './styles.css'

// Servis çalışanı: uygulamayı çevrimdışı açılabilir yapar ve yeni sürümü sessizce yükler.
registerSW({ immediate: true })

// iOS'un depolamayı "kalıcı" saymasını iste (destekleniyorsa). Rüyaların silinme riskini azaltır.
navigator.storage?.persist?.().catch(() => {})

/**
 * Ana ekran (tam ekran) modunda uygulamayı ekranın gerçek yüksekliğine yayar.
 * Bazı iOS sürümlerinde sayfa ev çubuğu kadar kısa kalıyor ve altta siyah şerit oluşuyordu.
 */
function fitToScreen() {
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    matchMedia('(display-mode: standalone)').matches
  const root = document.documentElement
  root.classList.toggle('standalone', standalone)
  if (!standalone) return
  const portrait = innerHeight >= innerWidth
  const screenH = portrait ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width)
  root.style.setProperty('--app-h', Math.max(screenH, innerHeight) + 'px')
}
fitToScreen()
addEventListener('resize', fitToScreen)
addEventListener('orientationchange', fitToScreen)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
