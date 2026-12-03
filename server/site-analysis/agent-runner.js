import { validateSpecialistResult } from './validation.js'
import { specialistInput, specialistInstructions, visionInput } from './prompts.js'

export async function runSpecialistAgent({ agent, provider, context, language, model }) {
  const { prompt, screenshots } = specialistInput(context, agent)
  const result = await provider.generateJson({
    model,
    maxOutputTokens: 650,
    instructions: specialistInstructions(agent, language),
    input: visionInput(prompt, screenshots),
  })
  return {
    id: agent.id,
    name: agent.name,
    ...validateSpecialistResult(result, agent.id),
  }
}
