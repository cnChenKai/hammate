import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/hammate/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: [
        'favicon.svg',
        'images/LK0944.jpg',
        'icons/hammate-192.png',
        'icons/hammate-512.png',
      ],
      manifest: {
        id: '/hammate/',
        lang: 'zh-CN',
        name: 'HamMate 火腿助手',
        short_name: 'HamMate',
        description: '业余无线电 A 类备考、频段查询和通联日志工具',
        start_url: '/hammate/',
        scope: '/hammate/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#174a78',
        icons: [
          {
            src: 'icons/hammate-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/hammate-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg,json,webmanifest}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
