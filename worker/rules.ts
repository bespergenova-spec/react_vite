// Общие правила для любого товара: добавляются к каждому промпту картинки и к проверке.
import { products } from '../src/data/products.ts'

// Строки ниже добавляются к каждому промпту, каждая чинит одну найденную проблему (см. README).
// Без первой товар сливается с фоном, особенно тёмный на тёмном.
const KEEP_VISIBLE =
  'The product from the input image must stand out clearly: it is large, in sharp focus and brightly lit, with strong contrast against the background. Make the background noticeably lighter than a dark product, or darker than a light product, softly blurred. This applies to any scene and time of day.'

// Книга выходила плоской наклейкой со свечением, висящей в воздухе.
const KEEP_SOLID =
  'It is a real hardcover book of normal thickness, physically resting on a surface or held in hands, with natural shadows. It is not a flat card or sticker, and there is no glow or outline around it.'
// Книга поворачивалась к камере пустой стороной, и обложка пропадала.
const KEEP_FRONT =
  'Its front cover, with the original design and title, faces the camera.'
// Пальцы закрывали название.
const KEEP_UNCOVERED =
  'Every letter of the front cover is fully visible: the book is held or supported only by its bottom corners, and no finger or object reaches the title or the author name.'
// Синяя обложка становилась чёрной или серой.
const KEEP_COLOR =
  'The cover keeps exactly the same colour as in the input image, the same hue and saturation, even in warm or dim light.'
// Помогает не всегда: на корешке и обороте всё ещё бывают выдуманные буквы.
const NO_NEW_TEXT =
  'Do not invent any new text: the spine and the back cover are completely plain, without letters or symbols.'
export const PROMPT_RULES = [KEEP_VISIBLE, KEEP_SOLID, KEEP_FRONT, KEEP_UNCOVERED, KEEP_COLOR, NO_NEW_TEXT].join(' ')

// Буквы на обложке искажались («Есперген» превращалась в «Бесперген»), поэтому модели даётся точное написание.
export function coverText(productId: string): string {
  const product = products.find(p => p.id === productId)!
  return `The Cyrillic lettering on the front cover is copied letter for letter: the author "${product.author}" and the title "${product.title}".`
}
