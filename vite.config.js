import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { intlayer } from 'vite-intlayer'
const projectRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [react(), intlayer()],
  server: {
    host: '0.0.0.0',
    port: 5180,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(projectRoot, 'index.html'),
        guide: resolve(projectRoot, 'guide/index.html'),
        halalTokyo: resolve(projectRoot, 'guide/restaurants-halal-tokyo.html'),
        shibuyaMoney: resolve(projectRoot, 'guide/change-yens-shibuya.html'),
        chargeSpot: resolve(projectRoot, 'guide/chargespot-konbini.html'),
        travelBasics: resolve(projectRoot, 'guide/premiers-reflexes-japon.html'),
        travelPhrases: resolve(projectRoot, 'guide/phrases-japon-voyage.html'),
      },
    },
  },
})
