import { createLocalCodeAssistant } from '../server/local-code-assistant.js'

export function localCodeAssistantPlugin({ projectRoot, env }) {
  const handleRequest = createLocalCodeAssistant({ projectRoot, env })
  return {
    name: 'yenly-local-code-assistant',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url, 'http://127.0.0.1').pathname
        if (!pathname.startsWith('/__site-analysis/code-assistant/')) return next()
        void handleRequest(req, res)
      })
    },
  }
}
