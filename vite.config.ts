import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(), 
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        devOptions: {
          enabled: false
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff,woff2}'],
          maximumFileSizeToCacheInBytes: 25 * 1024 * 1024, // 25MB to precache all 4,800 JAMB CBT questions offline
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true
        },
        manifest: {
          id: '/?app=jamb-cbt',
          name: 'EFADO JAMB CBT',
          short_name: 'EFADO CBT',
          description: 'EFADO JAMB CBT - Practice. Pass. Excel. Full Mock Exam + Yearly Repeated Questions + Answers.',
          theme_color: '#065F46',
          background_color: '#022C22',
          display: 'standalone',
          orientation: 'portrait',
          scope: '/',
          start_url: '/?hub=EDUCATION',
          icons: [
            {
              src: '/efado_jamb_cbt_192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/efado_jamb_cbt_512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/efado_jamb_cbt_maskable_512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ],
          categories: ['education', 'books', 'reference'],
          shortcuts: [
            {
              name: 'Start Practice CBT',
              short_name: 'Practice',
              description: 'Practice 4,800 JAMB questions offline',
              url: '/?hub=EDUCATION',
              icons: [{ src: '/efado_jamb_cbt_192.png', sizes: '192x192', type: 'image/png' }]
            },
            {
              name: 'EFADO Hubs Connect',
              short_name: 'EFADO Hubs',
              description: 'Explore EFADO Main App',
              url: '/',
              icons: [{ src: '/efado_logo_192.jpg', sizes: '192x192', type: 'image/jpeg' }]
            }
          ]
        }
      })
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'import.meta.env.VITE_FLW_PUBLIC_KEY': JSON.stringify(env.VITE_FLW_PUBLIC_KEY || env.VITE_FLW_PUBLIC_KE || ''),
      'import.meta.env.VITE_FLW_PUBLIC_KE': JSON.stringify(env.VITE_FLW_PUBLIC_KE || ''),
      'import.meta.env.VITE_FLW_SECRET_KEY': JSON.stringify(env.VITE_FLW_SECRET_KEY || ''),
      'import.meta.env.VITE_PAYPAL_HOSTED_BUTTON_ID': JSON.stringify(env.VITE_PAYPAL_HOSTED_BUTTON_ID || ''),
      'import.meta.env.VITE_PAYPAL_CLIENT_ID': JSON.stringify(env.VITE_PAYPAL_CLIENT_ID || ''),
      'import.meta.env.VITE_PAYSTACK_PUBLIC_KEY': JSON.stringify(env.VITE_PAYSTACK_PUBLIC_KEY || env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
