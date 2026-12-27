// Готовит исходное фото в браузере: модель принимает картинки меньше 512×512.
const MAX_SIDE = 511

async function toSmallPng(src: string): Promise<{ blob: Blob; width: number; height: number }> {
  const image = new Image()
  image.src = src
  await image.decode()

  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Не удалось прочитать картинку')
  return { blob, width: canvas.width, height: canvas.height }
}

export async function fileToSource(file: File) {
  const url = URL.createObjectURL(file)
  try {
    return await toSmallPng(url)
  } catch {
    throw new Error('Этот файл не открывается как картинка')
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Превращает нарисованную в SVG обложку в картинку. */
export async function coverToSource(svg: SVGSVGElement) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', '600')
  copy.setAttribute('height', '900')
  // Стили страницы внутрь картинки не попадают, поэтому шрифт задаётся атрибутом.
  copy.querySelectorAll('.font-heading').forEach(node => node.setAttribute('font-family', 'Georgia, serif'))
  copy.querySelectorAll('text:not(.font-heading text)').forEach(node => node.setAttribute('font-family', 'Arial, sans-serif'))
  const markup = new XMLSerializer().serializeToString(copy)
  return toSmallPng(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`)
}
