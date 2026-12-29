const TILE = 384
const LABEL = 44

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Не удалось открыть картинку для голосования'))
    image.src = url
  })
}

/** Один лист для судей: исходное фото и пронумерованные варианты. */
export async function contactSheet(sourceUrl: string, urls: string[]): Promise<Blob> {
  const images = await Promise.all([sourceUrl, ...urls].map(load))
  const height = Math.round((TILE * images[1].height) / images[1].width)
  const columns = Math.min(4, images.length)
  const canvas = document.createElement('canvas')
  canvas.width = columns * TILE
  canvas.height = Math.ceil(images.length / columns) * (height + LABEL)
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.font = 'bold 32px sans-serif'
  images.forEach((image, i) => {
    const x = (i % columns) * TILE
    const y = Math.floor(i / columns) * (height + LABEL)
    context.fillStyle = '#000'
    context.fillText(i === 0 ? 'SOURCE' : String(i), x + 12, y + 34)
    const scale = Math.min(TILE / image.width, height / image.height)
    context.drawImage(image, x + 4, y + LABEL, image.width * scale - 8, image.height * scale - 8)
  })
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Не удалось собрать лист'))), 'image/jpeg', 0.9),
  )
}
