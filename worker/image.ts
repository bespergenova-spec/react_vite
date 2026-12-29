// Рисует картинку моделью FLUX.2 klein: по исходному фото или без него.
import type { AiBinding } from './consultant.ts'

export const IMAGE_MODEL = '@cf/black-forest-labs/flux-2-klein-4b'

export function imageType(bytes: Uint8Array): 'image/png' | 'image/jpeg' | undefined {
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  return undefined
}

/** Склеивает промпт и дописанные строки в обычные предложения. */
export const sentences = (lines: string[]) => lines.map(line => `${line.replace(/[.\s]+$/, '')}.`).join(' ')

export async function drawImage(
  ai: AiBinding,
  { prompt, width, height, source }: { prompt: string; width: number; height: number; source?: ArrayBuffer },
): Promise<Uint8Array> {
  const form = new FormData()
  if (source) {
    form.append('input_image_0', new Blob([source], { type: imageType(new Uint8Array(source)) }), 'source')
  }
  form.append('prompt', prompt)
  form.append('width', String(width))
  form.append('height', String(height))
  // Response нужен только чтобы получить поток формы и заголовок с её границей.
  const wrapped = new Response(form)

  const output = (await ai.run(IMAGE_MODEL, {
    multipart: { body: wrapped.body, contentType: wrapped.headers.get('content-type') },
  })) as { image?: unknown } | null
  if (typeof output?.image !== 'string') throw new Error('модель не вернула картинку')
  return Uint8Array.from(atob(output.image), char => char.charCodeAt(0))
}
