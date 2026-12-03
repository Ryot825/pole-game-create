import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages などサブパスで公開しても動くよう相対パスにする
  base: './',
  // Phaser 本体だけで約 1.3MB あるため警告の基準を上げる
  build: { chunkSizeWarningLimit: 1600 },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'タケモン',
        short_name: 'タケモン',
        description: 'タケモンを捕まえて育てる冒険RPG',
        lang: 'ja',
        display: 'fullscreen',
        orientation: 'portrait',
        background_color: '#1b2a1b',
        theme_color: '#1b2a1b',
        start_url: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Phaser 本体が大きいのでキャッシュ上限を引き上げる
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,png,json,mp3,ogg}'],
      },
    }),
  ],
});
