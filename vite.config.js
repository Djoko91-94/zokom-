import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { intlayer } from 'vite-intlayer'
import { processSiteAnalysis } from './server/site-analysis.js'
import { siteAnalysisContextPlugin } from './vite-plugins/site-analysis-context.js'
import { localCodeAssistantPlugin } from './vite-plugins/local-code-assistant.js'
import { maxRequestBytes } from './shared/site-analysis.js'
const projectRoot = fileURLToPath(new URL('.', import.meta.url))

function siteAnalysisDevPlugin(env) {
  const localOrigins = 'http://localhost:5180,http://127.0.0.1:5180'
  const serverEnv = {
    ...env,
    SITE_ANALYSIS_ALLOWED_ORIGINS: env.SITE_ANALYSIS_ALLOWED_ORIGINS || localOrigins,
  }

  return {
    name: 'yenly-site-analysis-api',
    configureServer(server) {
      server.middlewares.use('/api/site-analysis', async (req, res) => {
        const chunks = []
        let size = 0
        let tooLarge = false
        req.on('data', (chunk) => {
          size += chunk.length
          if (size > maxRequestBytes) {
            tooLarge = true
            return
          }
          chunks.push(chunk)
        })
        req.on('end', async () => {
          if (tooLarge) {
            res.statusCode = 413
            res.end(JSON.stringify({ error: 'Request is too large.' }))
            return
          }
          try {
            const result = await processSiteAnalysis({
              httpMethod: req.method,
              headers: req.headers,
              body: Buffer.concat(chunks).toString('utf8'),
            }, serverEnv)
            res.statusCode = 200
            Object.entries({
              'Cache-Control': 'no-store',
              'Content-Type': 'application/json; charset=utf-8',
              'X-Content-Type-Options': 'nosniff',
            }).forEach(([name, value]) => res.setHeader(name, value))
            res.end(JSON.stringify(result))
          } catch (error) {
            res.statusCode = error.statusCode || 502
            res.setHeader('Cache-Control', 'no-store')
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({
              error: error.message || 'The site analysis could not be completed.',
            }))
          }
        })
        req.on('error', () => {
          if (!res.headersSent) res.statusCode = 400
          res.end(JSON.stringify({ error: 'Could not read the request.' }))
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, '')
  return {
    plugins: [
      react(),
      intlayer(),
      siteAnalysisContextPlugin(projectRoot),
      siteAnalysisDevPlugin(env),
      localCodeAssistantPlugin({ projectRoot, env }),
    ],
    server: {
      host: '127.0.0.1',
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
  }
})
