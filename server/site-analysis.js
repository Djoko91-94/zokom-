import { createAiProvider } from './providers/index.js'
import { authenticateSupabaseUser, getSupabaseConfig } from './site-analysis/auth.js'
import { consumeSiteAnalysisQuota } from './site-analysis/quota.js'
import { orchestrateSiteAnalysis } from './site-analysis/orchestrator.js'
import { AnalysisError, apiResponse } from './site-analysis/errors.js'
import { readRequestBody, validateAnalysisRequest } from './site-analysis/validation.js'

function getHeader(headers, name) {
  const key = Object.keys(headers || {}).find((header) => header.toLowerCase() === name)
  const value = key ? headers[key] : ''
  return Array.isArray(value) ? value[0] : value
}

function parseOriginList(value) {
  if (!value) return []
  return value.split(',').map((item) => {
    const origin = item.trim()
    try {
      const parsed = new URL(origin)
      if (parsed.origin !== origin || !['https:', 'http:'].includes(parsed.protocol)) return null
      return origin
    } catch {
      return null
    }
  }).filter(Boolean)
}

export async function processSiteAnalysis(event, env = process.env, fetchImpl = fetch) {
  const method = event.httpMethod || event.method
  if (method !== 'POST') throw new AnalysisError(405, 'Method not allowed.')

  const allowedOrigins = parseOriginList(env.SITE_ANALYSIS_ALLOWED_ORIGINS)
  if (allowedOrigins.length === 0) {
    throw new AnalysisError(503, 'The site analysis origin is not configured.')
  }
  const origin = getHeader(event.headers, 'origin')
  if (!origin || !allowedOrigins.includes(origin)) {
    throw new AnalysisError(403, 'This origin cannot run site analysis.')
  }

  const authorization = getHeader(event.headers, 'authorization')
  const tokenMatch = typeof authorization === 'string' && authorization.match(/^Bearer ([^\s]+)$/)
  if (!tokenMatch || tokenMatch[1].length > 4096) {
    throw new AnalysisError(401, 'Please sign in to run a site analysis.')
  }

  const request = readRequestBody(event.body)
  const context = validateAnalysisRequest(request)
  const providerName = env.AI_PROVIDER || 'openai'
  if (providerName !== 'openai') {
    throw new AnalysisError(503, 'The configured AI provider is not supported yet.')
  }
  if (!env.OPENAI_API_KEY) throw new AnalysisError(503, 'The AI provider is not configured.')

  const supabaseConfig = getSupabaseConfig(env)
  const userId = await authenticateSupabaseUser({ token: tokenMatch[1], config: supabaseConfig, fetchImpl })
  await consumeSiteAnalysisQuota({ userId, config: supabaseConfig, fetchImpl })

  const provider = createAiProvider({
    name: providerName,
    apiKey: env.OPENAI_API_KEY,
    fetchImpl,
  })
  return orchestrateSiteAnalysis({ context, provider, env })
}

export default async function handler(req, res) {
  try {
    const response = apiResponse(200, await processSiteAnalysis(req))
    res.statusCode = response.statusCode
    Object.entries(response.headers).forEach(([name, value]) => res.setHeader(name, value))
    res.end(response.body)
  } catch (error) {
    const statusCode = error instanceof AnalysisError ? error.statusCode : 502
    if (!(error instanceof AnalysisError)) {
      console.error('Site analysis request failed:', error instanceof Error ? error.name : 'UnknownError')
    }
    const response = apiResponse(statusCode, {
      error: error instanceof AnalysisError ? error.message : 'The site analysis could not be completed.',
    })
    res.statusCode = response.statusCode
    Object.entries(response.headers).forEach(([name, value]) => res.setHeader(name, value))
    res.end(response.body)
  }
}

export { apiResponse }
