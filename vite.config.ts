import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// base: GitHub Pages'te uygulama /ruya/ altında yayınlanır.
// Yerelde ve başka hostlarda "/" kullanılır. (BASE_PATH ortam değişkeniyle ayarlanır.)
const base = process.env.BASE_PATH ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'favicon.svg'],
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
