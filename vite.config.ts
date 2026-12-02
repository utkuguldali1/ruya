import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { buildIcs } from './src/lib/ics'

// base: GitHub Pages'te uygulama /ruya/ altında yayınlanır.
// Yerelde ve başka hostlarda "/" kullanılır. (BASE_PATH ortam değişkeniyle ayarlanır.)
const base = process.env.BASE_PATH ?? '/'
// Takvim hatırlatmalarındaki bağlantı için uygulamanın tam adresi
const appUrl = 'https://utkuguldali1.github.io/ruya/'

/** Hatırlatma takvimini (hatirlatmalar.ics) üretir: derlemede dosya olarak, geliştirmede adres olarak. */
function remindersIcs(): Plugin {
  return {
    name: 'ruya-reminders-ics',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'hatirlatmalar.ics', source: buildIcs(appUrl) })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.endsWith('/hatirlatmalar.ics')) return next()
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8')
        res.end(buildIcs(appUrl))
      })
    },
  }
}

export default defineConfig({
  base,
  plugins: [
    react(),
    remindersIcs(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'favicon.svg'],
      // Takvim dosyası servis çalışanına takılmasın, doğrudan iPhone Takvim'e gitsin
      workbox: { navigateFallbackDenylist: [/\.ics$/] },
      manifest: {
        name: 'Rüya Günlüğü',
        short_name: 'Rüya',
        description: 'Rüyalarını kaydet, haftalık takvimde gör, lucid rüyaya çalış.',
        lang: 'tr',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0c1124',
        theme_color: '#0c1124',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
