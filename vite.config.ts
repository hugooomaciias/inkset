import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const YEAR_S = 365 * 24 * 60 * 60

/** Permiten usar varios hilos, que aceleran mucho el recorte de fotos. Iguales que en vercel.json. */
const headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

export default defineConfig({
  server: { headers },
  preview: { headers },
  // El recortador de fotos carga partes de su código bajo demanda.
  worker: { format: 'es' },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // La app avisa y la actualización se aplica al aceptarla, para no interrumpir a quien está diseñando.
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: 'Inkset',
        short_name: 'Inkset',
        description: 'Diseña e imprime láminas para la carcasa transparente de tu Kindle.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#f7f0e3',
        background_color: '#f7f0e3',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // El recortador de fotos pesa mucho: se guarda solo si se usa.
        globIgnores: ['**/ort*', '**/removeBackground*'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/assets\/(ort|removeBackground)/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'recortador-codigo', expiration: { maxEntries: 10, maxAgeSeconds: YEAR_S } },
          },
          {
            urlPattern: ({ url }) => url.hostname === 'staticimgly.com',
            handler: 'CacheFirst',
            options: {
              cacheName: 'recortador-modelo',
              expiration: { maxEntries: 60, maxAgeSeconds: YEAR_S },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
})
