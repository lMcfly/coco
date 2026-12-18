/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages sert le site sous /<nom-du-repo>/ ; surchargeable via BASE_PATH.
const base = process.env.BASE_PATH ?? '/coco/';

const shortcut = (name: string, query: string) => ({
  name,
  url: `${base}${query}`,
  icons: [{ src: `${base}icons/pwa-192x192.png`, sizes: '192x192', type: 'image/png' }],
});
const icon = (file: string, size: string, purpose?: string) => ({
  src: `icons/${file}`,
  sizes: size,
  type: 'image/png',
  ...(purpose ? { purpose } : {}),
});

export default defineConfig({
  base,
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/favicon.ico', 'icons/apple-touch-icon-180x180.png', 'icons/coco.svg'],
      manifest: {
        id: base,
        name: 'Coco',
        short_name: 'Coco',
        description: 'Le quiz du jour : 5 questions, 2 minutes, une route de pièces.',
        lang: 'fr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1d1747',
        theme_color: '#1d1747',
        icons: [
          icon('pwa-64x64.png', '64x64'),
          icon('pwa-192x192.png', '192x192'),
          icon('pwa-512x512.png', '512x512', 'any'),
          icon('maskable-icon-512x512.png', '512x512', 'maskable'),
        ],
        // Appui long sur l'icône (Android) : accès direct.
        shortcuts: [
          shortcut('Classement', '?ouvrir=classement'),
          shortcut('Révision', '?ouvrir=revision'),
          shortcut('Statistiques', '?ouvrir=stats'),
        ],
        // Fiche d'installation enrichie (Android) : captures d'écran.
        screenshots: [1, 2, 3].map((n) => ({
          src: `screenshots/coco-${n}.png`,
          sizes: '780x1688',
          type: 'image/png',
          form_factor: 'narrow',
        })),
        // Rouvrir l'app déjà ouverte plutôt qu'une seconde fenêtre.
        launch_handler: { client_mode: 'focus-existing' },
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: ['screenshots/**'],
        importScripts: ['push-sw.js'], // notifications (public/push-sw.js)
        // Questions et données du jour : toujours le réseau d'abord (contenu quotidien).
        runtimeCaching: [
          {
            // Illustrations (résumés Wikipédia + photos) : gardées pour rejouer hors ligne.
            urlPattern: ({ url }) =>
              url.hostname === 'upload.wikimedia.org' ||
              (url.hostname === 'fr.wikipedia.org' && url.pathname.startsWith('/api/rest_v1/')) ||
              (url.hostname === 'commons.wikimedia.org' && url.pathname === '/w/api.php'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'coco-illustrations',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ url }) => /\/(questions|data)\/.+\.json$/.test(url.pathname),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'coco-data',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 45 },
            },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      // Logique pure + stockage : testés à 100 % (CLAUDE.md).
      include: [
        'src/lib/core/**/*.ts',
        'src/lib/storage/**/*.ts',
        'scripts/lib/history.ts',
        'scripts/lib/day.ts',
        'scripts/lib/subscriptions.ts',
        'scripts/lib/relay.ts',
        'relay/**/*.js',
      ],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
      reporter: ['text-summary'],
    },
  },
});
