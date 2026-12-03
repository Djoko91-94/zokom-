import { dailyRequestLimit, globalDailyRequestLimit } from './constants.js'
import { AnalysisError } from './errors.js'

export async function consumeSiteAnalysisQuota({ userId, config, fetchImpl }) {
  const response = await fetchImpl(
    `${config.url.replace(/\/$/, '')}/rest/v1/rpc/consume_site_analysis_quota`,
    {
      method: 'POST',
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_user_id: userId,
        p_daily_limit: dailyRequestLimit,
        p_global_daily_limit: globalDailyRequestLimit,
      }),
      signal: AbortSignal.timeout(10_000),
    },
  )
  if (!response.ok) throw new AnalysisError(503, 'Could not check the analysis usage limit.')
  if (await response.json() !== true) {
    throw new AnalysisError(429, 'The daily analysis limit has been reached.')
  }
}
