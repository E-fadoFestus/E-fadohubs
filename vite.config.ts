import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const isPlayStoreCbtOnly =
    process.env.VITE_PLAYSTORE_CBT_ONLY === 'true' || env.VITE_PLAYSTORE_CBT_ONLY === 'true';
  return {
    plugins: [
      react(), 
      tailwindcss(),
      VitePWA({
        disable: isPlayStoreCbtOnly,
        registerType: 'autoUpdate',
        devOptions: {
          enabled: false
        },
        workbox: {
          mode: 'development',
          globPatterns: ['**/*.{js,css,html,ico,woff,woff2}'],
          globIgnores: ['assets/aistudio/**', 'assets/deepsea-jet.*'],
          maximumFileSizeToCacheInBytes: 25 * 1024 * 1024, // 25MB to precache all 4,800 JAMB CBT questions offline
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /\/efado_(nexus|game)_hub_.*\.png$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'efado-hub-icons-cache',
                expiration: { maxEntries: 24, maxAgeSeconds: 60 * 60 * 24 * 90 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        includeAssets: [
          'efado_super_app_192.png',
          'efado_super_app_512.png',
          'efado_super_app_maskable_512.png',
          'efado_jamb_cbt_192.png',
          'efado_jamb_cbt_512.png',
          'efado_jamb_cbt_maskable_512.png',
          'efado_nexus_hub_180.png',
          'efado_nexus_hub_192.png',
          'efado_nexus_hub_512.png',
          'efado_nexus_hub_maskable_512.png',
          'efado_game_hub_180.png',
          'efado_game_hub_192.png',
          'efado_game_hub_512.png',
          'efado_game_hub_maskable_512.png',
          'manifest.json',
          'manifests/*.json',
        ],
        manifest: false,
      })
    ],
    define: {
      'import.meta.env.VITE_FLW_PUBLIC_KEY': JSON.stringify(env.VITE_FLW_PUBLIC_KEY || env.VITE_FLW_PUBLIC_KE || ''),
      'import.meta.env.VITE_FLW_PUBLIC_KE': JSON.stringify(env.VITE_FLW_PUBLIC_KE || ''),
      'import.meta.env.VITE_FLW_SECRET_KEY': JSON.stringify(env.VITE_FLW_SECRET_KEY || ''),
      'import.meta.env.VITE_PAYPAL_HOSTED_BUTTON_ID': JSON.stringify(env.VITE_PAYPAL_HOSTED_BUTTON_ID || ''),
      'import.meta.env.VITE_PAYPAL_CLIENT_ID': JSON.stringify(env.VITE_PAYPAL_CLIENT_ID || ''),
      'import.meta.env.VITE_PAYSTACK_PUBLIC_KEY': JSON.stringify(env.VITE_PAYSTACK_PUBLIC_KEY || env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || ''),
      'import.meta.env.VITE_PLAYSTORE_CBT_ONLY': JSON.stringify(isPlayStoreCbtOnly ? 'true' : 'false'),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@app-entry': path.resolve(
          __dirname,
          isPlayStoreCbtOnly ? 'src/PlayStoreCbtApp.tsx' : 'src/App.tsx'
        ),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      reportCompressedSize: false,
      cssMinify: 'esbuild',
      chunkSizeWarningLimit: 3000,
      rollupOptions: {
        maxParallelFileOps: 2,
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('firebase') || id.includes('@firebase')) return 'vendor-firebase';
              if (id.includes('three') || id.includes('@react-three')) return 'vendor-three';
              if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-pdf';
              if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
              if (id.includes('lucide-react')) return 'vendor-icons';
              if (id.includes('motion') || id.includes('framer-motion')) return 'vendor-motion';
              if (id.includes('@google/genai') || id.includes('@google/generative-ai')) return 'vendor-ai';
              if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            }
            if (id.includes('/src/data/questions/')) return 'data-jamb';
            if (id.includes('/src/data/waecQuestions/')) return 'data-waec';
            if (id.includes('/src/data/necoQuestions/')) return 'data-neco';
            if (id.includes('/src/data/schoolSpecificPostUtme') || id.includes('/src/data/postUtme')) return 'data-postutme';
            if (id.includes('/src/components/education/')) return 'app-education';
            if (
              id.includes('CeoPortal') ||
              id.includes('EfadoGistHub') ||
              id.includes('EfadoDomainHub') ||
              id.includes('EfadoCommunityHubs')
            ) {
              return 'app-hubs';
            }
          },
        },
      },
    },
  };
});
