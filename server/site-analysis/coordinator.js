import { validateCoordinatorResult } from './validation.js'
import { coordinatorInput, coordinatorInstructions, visionInput } from './prompts.js'

export async function coordinateAnalysis({ provider, context, specialistReviews, language, model }) {
  const result = await provider.generateJson({
    model,
    maxOutputTokens: 1300,
    instructions: coordinatorInstructions(language),
    input: visionInput(coordinatorInput(context, specialistReviews), context.screenshots),
  })
  return validateCoordinatorResult(result)
}
