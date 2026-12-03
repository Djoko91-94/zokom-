import { specialistAgents } from './agents/index.js'
import { runSpecialistAgent } from './agent-runner.js'
import { coordinateAnalysis } from './coordinator.js'
import { outputLanguage } from './prompts.js'

export async function orchestrateSiteAnalysis({ context, provider, env }) {
  const language = outputLanguage(context.locale)
  const specialists = await Promise.all(specialistAgents.map((agent) => runSpecialistAgent({
    agent,
    provider,
    context,
    language,
    model: env.OPENAI_ANALYSIS_MODEL || 'gpt-4.1-mini',
  })))
  const coordinator = await coordinateAnalysis({
    provider,
    context,
    specialistReviews: specialists,
    language,
    model: env.OPENAI_COORDINATOR_MODEL || 'gpt-4.1',
  })

  return {
    specialists,
    coordinator,
    screenshotCount: context.screenshots.length,
    functionalChecks: context.functionalChecks,
  }
}
