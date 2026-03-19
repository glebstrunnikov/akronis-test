// NOTE: The API key is exposed in the client bundle (VITE_ prefix).
// In production this call should be proxied through a backend endpoint.
export const AI_ENABLED = import.meta.env.VITE_AI_ENABLED === 'true'
export const AI_READY = AI_ENABLED && !!import.meta.env.VITE_OPENAI_API_KEY

export async function summarizeDeal(description: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: `Summarize the following business deal description in 2-3 concise sentences. Try to be as simple as possible:\n\n${description}`,
        },
      ],
      max_tokens: 200,
    }),
  })

  if (!res.ok) {
    throw new Error(`OpenAI API error: ${res.status}`)
  }

  const data = (await res.json()) as { choices: Array<{ message: { content: string } }> }
  return data.choices[0]!.message.content.trim()
}
