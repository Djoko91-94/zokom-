export function createOpenAiProvider({ apiKey, fetchImpl = fetch }) {
  return {
    async generateJson({ model, instructions, input, maxOutputTokens }) {
      const response = await fetchImpl('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          store: false,
          max_output_tokens: maxOutputTokens,
          instructions,
          input,
          text: { format: { type: 'json_object' } },
        }),
        signal: AbortSignal.timeout(20_000),
      })

      if (!response.ok) throw new Error(`OpenAI returned ${response.status}.`)
      const result = await response.json()
      const output = result.output
        ?.flatMap((item) => item.content || [])
        .find((item) => item.type === 'output_text')
        ?.text
      if (typeof output !== 'string') throw new Error('OpenAI returned no structured text.')
      return JSON.parse(output)
    },
  }
}
