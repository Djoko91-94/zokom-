function normalizeBaseUrl(value) {
  let url
  try {
    url = new URL(value || 'http://127.0.0.1:11434/v1')
  } catch {
    throw new Error('OLLAMA_BASE_URL must be a valid local URL.')
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase()
  if (url.protocol !== 'http:'
    || !['127.0.0.1', 'localhost', '::1'].includes(hostname)
    || url.username || url.password || url.search || url.hash
    || !url.pathname.replace(/\/+$/, '').endsWith('/v1')) {
    throw new Error('Ollama must use an HTTP loopback URL ending in /v1.')
  }
  return url.toString().replace(/\/+$/, '')
}

export function createOllamaProvider({
  baseUrl = 'http://127.0.0.1:11434/v1',
  model,
  fetchImpl = fetch,
}) {
  const endpoint = normalizeBaseUrl(baseUrl)
  if (typeof model !== 'string' || !model.trim() || model.trim().length > 128) {
    throw new Error('OLLAMA_MODEL must name a local model.')
  }

  return {
    async listModels() {
      const response = await fetchImpl(`${endpoint}/models`, {
        signal: AbortSignal.timeout(5_000),
      })
      if (!response.ok) throw new Error(`Ollama returned ${response.status} while listing models.`)
      const result = await response.json()
      if (!Array.isArray(result.data)) throw new Error('Ollama returned an invalid model list.')
      return result.data
        .map((item) => item?.id)
        .filter((name) => typeof name === 'string')
    },

    async generateJson({ model: requestedModel, instructions, input, maxOutputTokens }) {
      if (typeof input !== 'string') throw new Error('Ollama accepts text input only for code proposals.')
      const response = await fetchImpl(`${endpoint}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: requestedModel || model,
          messages: [
            { role: 'system', content: instructions },
            { role: 'user', content: input },
          ],
          temperature: 0,
          max_tokens: maxOutputTokens,
          response_format: { type: 'json_object' },
        }),
        signal: AbortSignal.timeout(120_000),
      })
      if (!response.ok) throw new Error(`Ollama returned ${response.status} while generating a proposal.`)
      const result = await response.json()
      const output = result.choices?.[0]?.message?.content
      if (typeof output !== 'string') throw new Error('Ollama returned no structured text.')
      return JSON.parse(output)
    },
  }
}
