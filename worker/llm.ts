// Общие мелочи для разговора с текстовыми и зрячими моделями.
import type { AiBinding } from './consultant.ts'

type Output = {
  choices?: Array<{ message?: { content?: unknown } }>
  response?: unknown
  usage?: { prompt_tokens?: number; completion_tokens?: number }
} | null

export function textOf(output: unknown): string {
  const value = (output as Output)?.choices?.[0]?.message?.content ?? (output as Output)?.response
  if (typeof value === 'string') return value.replace(/^\s*thought\b/i, '').trim()
  return value ? JSON.stringify(value) : ''
}

export function jsonOf(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as Record<string, unknown>
  } catch {
    return {}
  }
}

// Нейроны за миллион токенов (вход, выход): developers.cloudflare.com/workers-ai/platform/pricing
const PRICES: Record<string, [number, number]> = {
  '@cf/google/gemma-4-26b-a4b-it': [9091, 27273],
  '@cf/meta/llama-4-scout-17b-16e-instruct': [24545, 77273],
  '@cf/meta/llama-3.2-11b-vision-instruct': [4410, 61493],
  '@cf/mistralai/mistral-small-3.1-24b-instruct': [31876, 50488],
}
// Картинка FLUX.2 klein до 1 мегапикселя.
export const IMAGE_NEURONS = 104.2

/** Та же модель, но расход складывается в счётчик. */
export function metered(ai: AiBinding, add: (neurons: number) => void): AiBinding {
  return {
    async run(model, input) {
      const output = await ai.run(model, input)
      const price = PRICES[model]
      const usage = (output as Output)?.usage
      if (price) add(((usage?.prompt_tokens ?? 0) * price[0] + (usage?.completion_tokens ?? 0) * price[1]) / 1_000_000)
      else if (model.includes('flux')) add(IMAGE_NEURONS)
      return output
    },
  }
}
