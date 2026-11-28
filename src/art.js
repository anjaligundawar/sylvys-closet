// Sticker-style SVG drawings used for the sample pieces (until real photos are added).
import { colorHex } from './data.js'

const S = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

const SHAPES = {
  tanks: (f) => `<path d="M35 14 L42 14 Q50 30 58 14 L65 14 L66 34 Q73 52 70 88 L30 88 Q27 52 34 34 Z" fill="${f}" ${S}/>`,
  shirts: (f) => `<path d="M30 15 L42 11 L50 22 L58 11 L70 15 L88 33 L78 43 L70 37 L70 88 L30 88 L30 37 L22 43 L12 33 Z" fill="${f}" ${S}/>
    <path d="M42 11 L46 26 L50 22 L54 26 L58 11" fill="#fff" ${S}/><path d="M50 26 V86" fill="none" ${S}/>
    <circle cx="53" cy="40" r="1.8" fill="#111"/><circle cx="53" cy="55" r="1.8" fill="#111"/><circle cx="53" cy="70" r="1.8" fill="#111"/>`,
  baggy: (f) => `<path d="M26 15 L41 11 Q50 22 59 11 L74 15 L93 38 L80 47 L74 41 L76 90 L24 90 L26 41 L20 47 L7 38 Z" fill="${f}" ${S}/>
    <path d="M38 50 L62 50 M44 58 L56 58" fill="none" ${S}/><path d="M50 36 l3 6 6 1-5 4 2 6-6-3-6 3 2-6-5-4 6-1z" fill="#ffe14d" stroke="#111" stroke-width="2"/>`,
  'full sleeves': (f) => `<path d="M30 15 L42 12 Q50 22 58 12 L70 15 L84 40 L91 83 L80 85 L72 50 L70 88 L30 88 L28 50 L20 85 L9 83 L16 40 Z" fill="${f}" ${S}/>`,
  sweaters: (f) => `<path d="M27 16 L41 12 Q50 22 59 12 L73 16 L87 40 L93 82 L80 86 L74 52 L74 88 L26 88 L26 52 L20 86 L7 82 L13 40 Z" fill="${f}" ${S}/>
    <path d="M27 80 H73 M10 76 L21 79 M90 76 L79 79" fill="none" ${S}/><path d="M34 40 H66 M34 52 H66 M34 64 H66" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="3 4"/>`,
  corsets: (f) => `<path d="M31 14 Q50 24 69 14 L64 50 Q72 70 67 88 L33 88 Q28 70 36 50 Z" fill="${f}" ${S}/>
    <path d="M44 28 L56 36 M56 28 L44 36 M44 42 L56 50 M56 42 L44 50 M44 58 L56 66 M56 58 L44 66" fill="none" stroke="#111" stroke-width="2"/>`,
  'going out': (f) => `<path d="M38 8 L40 30 M62 8 L60 30" fill="none" ${S}/><path d="M40 30 Q50 38 60 30 L66 72 Q50 80 34 72 Z" fill="${f}" ${S}/>
    <path d="M70 20 l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M26 46 l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#ffe14d" stroke="#111" stroke-width="1.6"/>`,
  jeans: (f) => `<path d="M28 10 L72 10 L77 92 L56 92 L50 40 L44 92 L23 92 Z" fill="${f}" ${S}/><path d="M28 18 H72 M50 18 V34 M34 18 Q36 28 44 28 M66 18 Q64 28 56 28" fill="none" stroke="#111" stroke-width="2"/>`,
  'jorts/pants': (f) => `<path d="M28 12 L72 12 L79 64 L54 66 L50 38 L46 66 L21 64 Z" fill="${f}" ${S}/><path d="M28 20 H72 M24 60 l3 4 3-4 3 4 3-4 3 4 M58 62 l3 4 3-4 3 4 3-4 3 4" fill="none" stroke="#111" stroke-width="2"/>`,
  shorts: (f) => `<path d="M27 22 L73 22 L80 58 L55 60 L50 40 L45 60 L20 58 Z" fill="${f}" ${S}/><path d="M27 30 H73" fill="none" stroke="#111" stroke-width="2"/>`,
  skirts: (f) => `<path d="M33 18 L67 18 L85 80 L15 80 Z" fill="${f}" ${S}/><path d="M33 26 H67 M42 26 L36 80 M50 26 V80 M58 26 L64 80" fill="none" stroke="#111" stroke-width="2"/>`,
  jackets: (f) => `<path d="M28 14 L42 10 L50 20 L58 10 L72 14 L88 40 L93 84 L80 87 L74 52 L74 90 L26 90 L26 52 L20 87 L7 84 L12 40 Z" fill="${f}" ${S}/>
    <path d="M42 10 L38 30 L50 20 L62 30 L58 10" fill="#111" ${S}/><path d="M50 20 V90" fill="none" ${S}/><path d="M34 60 h8 v8 M58 60 h8" fill="none" stroke="#111" stroke-width="2"/>
    <circle cx="66" cy="44" r="5" fill="#ffe14d" stroke="#111" stroke-width="2"/><path d="M64 42 l4 4 M68 42 l-4 4" stroke="#111" stroke-width="1.6"/>`,
  shoes: (f) => `<path d="M8 66 L11 40 Q28 40 40 30 L52 33 Q60 50 88 56 Q94 62 92 70 L10 70 Z" fill="${f}" ${S}/><path d="M8 70 H92 V78 H8 Z" fill="#fff" ${S}/>
    <path d="M40 36 l6 6 M46 34 l6 6 M52 38 l5 5" stroke="#111" stroke-width="2"/>`,
  purse: (f) => `<path d="M33 42 Q50 4 67 42" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M20 42 L80 42 L86 86 L14 86 Z" fill="${f}" ${S}/><path d="M20 56 H80" stroke="#111" stroke-width="2"/>
    <path d="M50 62 c-6-8-14 0-6 7 l6 6 6-6 c8-7 0-15-6-7z" fill="#ff4fa0" stroke="#111" stroke-width="2"/>`,
  backpack: (f) => `<path d="M40 18 Q50 6 60 18" fill="none" ${S}/><rect x="22" y="18" width="56" height="70" rx="20" fill="${f}" ${S}/><rect x="32" y="56" width="36" height="24" rx="6" fill="${f}" ${S}/><path d="M32 64 H68" stroke="#111" stroke-width="2"/>`,
  jewelry: (f) => `<path d="M18 16 Q50 76 82 16" fill="none" stroke="#111" stroke-width="7" stroke-dasharray="2 5" stroke-linecap="round"/><path d="M18 16 Q50 76 82 16" fill="none" stroke="${f}" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>
    <path d="M50 58 c-8-11-20 0-8 10 l8 8 8-8 c12-10 0-21-8-10z" fill="${f}" ${S}/>`,
  scarf: (f) => `<path d="M20 22 Q50 34 80 22 L80 38 Q50 50 20 38 Z M58 42 L68 86 L52 88 L46 44 Z" fill="${f}" ${S}/><path d="M52 88 l-2 6 M57 87 l0 6 M62 87 l1 6 M67 86 l2 6" stroke="#111" stroke-width="2"/>`,
}

export function sampleArt(sub, colorName) {
  const fill = colorHex(colorName)
  const f = fill.startsWith('conic') ? '#ff4fa0' : fill
  const shape = (SHAPES[sub] || SHAPES.shirts)(f)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${shape}</svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

const SAMPLE_LIST = [
  ['Pink baby tank', 'tops', 'tanks', 'pink', 'solid', 'summer'],
  ['Black lace corset', 'tops', 'corsets', 'black', 'lace', 'all year'],
  ['Striped button-up', 'tops', 'shirts', 'light blue', 'striped', 'spring/fall'],
  ['Oversized star tee', 'tops', 'baggy', 'grey', 'graphic', 'all year'],
  ['Red long sleeve', 'tops', 'full sleeves', 'red', 'solid', 'spring/fall'],
  ['Sparkle cami', 'tops', 'going out', 'purple', 'solid', 'summer'],
  ['Cream knit sweater', 'tops', 'sweaters', 'cream', 'solid', 'winter'],
  ['Baggy blue jeans', 'bottoms', 'jeans', 'denim', 'denim', 'all year'],
  ['Black jorts', 'bottoms', 'jorts/pants', 'black', 'denim', 'summer'],
  ['Plaid mini skirt', 'bottoms', 'skirts', 'red', 'plaid', 'spring/fall'],
  ['White shorts', 'bottoms', 'shorts', 'white', 'solid', 'summer'],
  ['Leather jacket', 'jackets', 'jackets', 'black', 'solid', 'winter'],
  ['Yellow windbreaker', 'jackets', 'jackets', 'yellow', 'solid', 'spring/fall'],
  ['Heart necklace', 'accessories', 'jewelry', 'pink', 'solid', 'all year'],
  ['Cyan scarf', 'accessories', 'scarf', 'light blue', 'checked', 'winter'],
  ['Chunky sneakers', 'shoes', 'shoes', 'white', 'solid', 'all year'],
  ['Platform boots', 'shoes', 'shoes', 'black', 'solid', 'winter'],
  ['Pink mini purse', 'bags', 'purse', 'pink', 'solid', 'all year'],
  ['Black backpack', 'bags', 'backpack', 'black', 'solid', 'all year'],
]

export function sampleItems(uid) {
  const now = Date.now()
  return SAMPLE_LIST.map(([name, cat, sub, color, pattern, season], i) => ({
    id: uid(), name, cat, sub, color, pattern, season,
    img: sampleArt(sub, color), fav: i % 5 === 0, sample: true, createdAt: now - i * 1000,
  }))
}
