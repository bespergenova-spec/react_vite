// Общие правила для любого товара: добавляются к каждому промпту картинки и к проверке.
import { products } from '../src/data/products.ts'

// Строки ниже добавляются к каждому промпту, каждая чинит одну найденную проблему (см. README).
// Без первой товар сливается с фоном, особенно тёмный на тёмном.
const KEEP_VISIBLE =
  'The product from the input image must stand out clearly: it is prominent in the frame, in sharp focus and brightly lit, with strong contrast against the background. Make the background noticeably lighter than a dark product, or darker than a light product, softly blurred. This applies to any scene and time of day.'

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
// Без этого книга выходила то размером с ладонь, то со стол.
const KEEP_SCALE =
  'Keep true real-life proportions: the product has its correct size relative to hands, people and furniture; to show it bigger, move the camera closer instead of enlarging the object.'
export const PROMPT_RULES = [KEEP_VISIBLE, KEEP_SCALE, KEEP_SOLID, KEEP_FRONT, KEEP_UNCOVERED, KEEP_COLOR, NO_NEW_TEXT].join(' ')

// Буквы на обложке искажались («Есперген» превращалась в «Бесперген»), поэтому модели даётся точное написание.
export function coverText(productId: string): string {
  const product = products.find(p => p.id === productId)!
  return `The Cyrillic lettering on the front cover is copied letter for letter: the author "${product.author}" and the title "${product.title}".`
}

// Картинки к новостям: без исходного фото, без настоящих людей и логотипов.
export const NEWS_RULES = [
  'Editorial illustration for a news item, in one consistent painterly style.',
  'No real people and no recognizable faces: any people are invented and seen from behind or from far away.',
  'No logos, no trademarks, no brand names, no characters from existing books, films or games.',
  'No letters, words or numbers anywhere in the picture.',
  'Objects, people and furniture keep true real-life proportions.',
].join(' ')
