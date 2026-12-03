import { createOpenAiProvider } from './openai.js'
import { createOllamaProvider } from './ollama.js'

export function createAiProvider({ name, ...options }) {
  if (name === 'openai') return createOpenAiProvider(options)
  if (name === 'ollama') return createOllamaProvider(options)
  throw new Error(`Unsupported AI provider: ${name || 'unspecified'}.`)
}
