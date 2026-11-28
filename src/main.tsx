import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App'
import './styles.css'

// Servis çalışanı: uygulamayı çevrimdışı açılabilir yapar ve yeni sürümü sessizce yükler.
registerSW({ immediate: true })

// iOS'un depolamayı "kalıcı" saymasını iste (destekleniyorsa). Rüyaların silinme riskini azaltır.
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
