import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: '/werewolf/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Ma Sói - Trợ lý Quản trò',
        short_name: 'Ma Sói MC',
        description: 'Ứng dụng hỗ trợ quản trò dẫn dắt ván Ma Sói offline',
        theme_color: '#111827',
        background_color: '#111827',
        display: 'standalone',
        start_url: '/werewolf/',
        scope: '/werewolf/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
      },
    }),
  ],
})
