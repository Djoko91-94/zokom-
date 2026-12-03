import { AnalysisError } from './errors.js'

export function getSupabaseConfig(env) {
  const config = {
    url: env.SUPABASE_URL || env.VITE_SUPABASE_URL,
    anonKey: env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  }
  if (!config.url || !config.anonKey || !config.serviceRoleKey) {
    throw new AnalysisError(503, 'Site analysis authentication is not configured.')
  }
  return config
}

export async function authenticateSupabaseUser({ token, config, fetchImpl }) {
  const response = await fetchImpl(`${config.url.replace(/\/$/, '')}/auth/v1/user`, {
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(10_000),
  })
  if (response.status === 401 || response.status === 403) {
    throw new AnalysisError(401, 'Please sign in to run a site analysis.')
  }
  if (!response.ok) throw new AnalysisError(503, 'Could not verify the signed-in user.')
  const user = await response.json()
  if (typeof user.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(user.id)) {
    throw new AnalysisError(401, 'Please sign in to run a site analysis.')
  }
  return user.id
}
