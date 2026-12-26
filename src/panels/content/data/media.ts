import dayjs from 'dayjs'
import type { Media } from '../media'

interface Palette {
  wall: string
  floor: string
  main: string
  dark: string
  accent: string
}
const PALETTES: Palette[] = [
  { wall: '#e8eef7', floor: '#c9d6ea', main: '#3f6fb5', dark: '#2b4d82', accent: '#f2b84b' },
  { wall: '#f6ebe1', floor: '#e2cdb8', main: '#c0673f', dark: '#8a4527', accent: '#4d7c6f' },
  { wall: '#e7f1ea', floor: '#c7dccd', main: '#4f8a68', dark: '#35614a', accent: '#e08a5b' },
  { wall: '#f3eaf4', floor: '#dccbe0', main: '#84589a', dark: '#5d3c6e', accent: '#e9b44c' },
]

const DRAWINGS: Record<string, (p: Palette) => string> = {
  sofa: ({ main, dark, accent }) =>
    `<rect x="250" y="330" width="700" height="190" rx="40" fill="${dark}"/><rect x="290" y="440" width="620" height="110" rx="24" fill="${main}"/><rect x="215" y="410" width="110" height="170" rx="36" fill="${main}"/><rect x="875" y="410" width="110" height="170" rx="36" fill="${main}"/><rect x="380" y="365" width="120" height="105" rx="18" fill="${accent}"/><path d="M280 580v40M920 580v40" stroke="${dark}" stroke-width="18" stroke-linecap="round"/>`,
  armchair: ({ main, dark, accent }) =>
    `<path d="M440 540V330q0-70 70-70h180q70 0 70 70v210z" fill="${dark}"/><rect x="395" y="420" width="90" height="160" rx="34" fill="${main}"/><rect x="715" y="420" width="90" height="160" rx="34" fill="${main}"/><rect x="470" y="470" width="260" height="100" rx="22" fill="${main}"/><circle cx="600" cy="400" r="48" fill="${accent}"/><path d="M450 580l-22 50M750 580l22 50" stroke="${dark}" stroke-width="16" stroke-linecap="round"/>`,
  table: ({ main, dark, accent }) =>
    `<rect x="270" y="400" width="660" height="34" rx="12" fill="${dark}"/><path d="M330 434l-30 190M870 434l30 190" stroke="${dark}" stroke-width="22" stroke-linecap="round"/><path d="M560 400q-20-90 40-90t40 90z" fill="${main}"/><path d="M600 310q-10-80-60-100M600 310q0-90 50-120" stroke="${accent}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  bed: ({ main, dark, accent }) =>
    `<rect x="230" y="270" width="740" height="250" rx="36" fill="${dark}"/><rect x="250" y="430" width="700" height="160" rx="26" fill="#fff"/><rect x="250" y="485" width="700" height="110" rx="22" fill="${main}"/><rect x="310" y="380" width="220" height="80" rx="26" fill="#fff"/><rect x="670" y="380" width="220" height="80" rx="26" fill="${accent}"/><path d="M270 595v35M930 595v35" stroke="${dark}" stroke-width="20" stroke-linecap="round"/>`,
  lamp: ({ main, dark, accent }) =>
    `<path d="M520 250h160l55 130H465z" fill="${accent}"/><path d="M600 380v230" stroke="${dark}" stroke-width="14"/><ellipse cx="600" cy="618" rx="90" ry="16" fill="${dark}"/><circle cx="600" cy="400" r="190" fill="${accent}" opacity=".16"/><rect x="800" y="470" width="150" height="150" rx="16" fill="${main}"/>`,
  shelf: ({ main, dark, accent }) =>
    `<rect x="360" y="180" width="480" height="440" rx="14" fill="${dark}"/><path d="M385 205h430v110H385zM385 340h430v110H385zM385 475h430v120H385z" fill="#fff" opacity=".85"/><path d="M405 235h26v80h-26zM437 225h22v90h-22zM466 245h28v70h-28zM640 370h24v80h-24zM670 360h30v90h-30z" fill="${main}"/><circle cx="700" cy="280" r="34" fill="${accent}"/><path d="M430 595v-60h80v60z" fill="${accent}"/><path d="M450 450v-55h70v55z" fill="${accent}"/>`,
  plant: ({ main, dark, accent }) =>
    `<path d="M520 470h160l-24 150H544z" fill="${accent}"/><path d="M600 470q-10-190-130-230 10 170 130 230zM600 470q10-220 140-260-10 200-140 260zM600 470q-4-170 0-290" fill="${main}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>`,
  window: ({ main, dark, accent }) =>
    `<rect x="420" y="130" width="360" height="360" rx="10" fill="#fff"/><rect x="440" y="150" width="150" height="320" fill="#cfe6f7"/><rect x="610" y="150" width="150" height="320" fill="#cfe6f7"/><circle cx="685" cy="230" r="38" fill="${accent}"/><path d="M340 110h170q-10 260-110 450h-60zM860 110H690q10 260 110 450h60z" fill="${main}"/><rect x="310" y="92" width="580" height="22" rx="11" fill="${dark}"/>`,
}

/** Örnek resimler kodla çizilir; böylece depoya fotoğraf dosyası girmez. */
function draw(kind: string, palette: Palette): string {
  const { wall, floor, dark } = palette
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800"><rect width="1200" height="800" fill="${wall}"/><path d="M0 590h1200v210H0z" fill="${floor}"/><ellipse cx="600" cy="640" rx="430" ry="32" fill="${dark}" opacity=".14"/>${DRAWINGS[kind]?.(palette) ?? ''}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** Son üçünün açıklaması bilerek boştur: Galeri sayfası bunları gösterir. */
const FILES: { kind: string; palette: number; name: string; alt: string }[] = [
  {
    kind: 'sofa',
    palette: 0,
    name: 'mavi-koltuk.webp',
    alt: 'Açık renk duvar önünde mavi üçlü koltuk',
  },
  { kind: 'sofa', palette: 1, name: 'kiremit-koltuk.webp', alt: 'Kiremit renkli üçlü koltuk' },
  {
    kind: 'armchair',
    palette: 2,
    name: 'yesil-berjer.webp',
    alt: 'Yeşil berjer ve yuvarlak yastık',
  },
  { kind: 'armchair', palette: 3, name: 'mor-berjer.webp', alt: 'Mor kadife berjer' },
  {
    kind: 'table',
    palette: 1,
    name: 'yemek-masasi.webp',
    alt: 'Üzerinde vazo duran ahşap yemek masası',
  },
  { kind: 'table', palette: 2, name: 'bahce-masasi.webp', alt: 'Yeşil tonlarda bahçe masası' },
  { kind: 'bed', palette: 0, name: 'mavi-yatak-odasi.webp', alt: 'Mavi örtülü çift kişilik yatak' },
  { kind: 'bed', palette: 3, name: 'mor-yatak-odasi.webp', alt: 'Mor örtülü çift kişilik yatak' },
  { kind: 'lamp', palette: 0, name: 'ayakli-lamba.webp', alt: 'Yanan ayaklı lamba ve mavi puf' },
  {
    kind: 'lamp',
    palette: 1,
    name: 'okuma-kosesi.webp',
    alt: 'Okuma köşesinde yeşil şapkalı lamba',
  },
  {
    kind: 'shelf',
    palette: 2,
    name: 'kitaplik.webp',
    alt: 'Kitap ve süs eşyası dolu yeşil kitaplık',
  },
  { kind: 'shelf', palette: 0, name: 'duvar-unitesi.webp', alt: 'Üç raflı mavi duvar ünitesi' },
  {
    kind: 'plant',
    palette: 2,
    name: 'salon-bitkisi.webp',
    alt: 'Turuncu saksıda geniş yapraklı bitki',
  },
  {
    kind: 'window',
    palette: 1,
    name: 'salon-perdesi.webp',
    alt: 'İki yana açılmış kiremit renkli perde',
  },
  { kind: 'window', palette: 3, name: 'IMG_2041.webp', alt: '' },
  { kind: 'plant', palette: 1, name: 'IMG_2044.webp', alt: '' },
  { kind: 'table', palette: 3, name: 'magaza-cekimi-3.webp', alt: '' },
]

export const createMedia = (now: string): Media[] =>
  FILES.map(({ kind, palette, name, alt }, i) => ({
    id: `media-${i + 1}`,
    name,
    alt,
    src: draw(kind, PALETTES[palette] as Palette),
    width: 1200,
    height: 800,
    bytes: 84_000 + ((i * 37_411) % 210_000),
    createdAt: dayjs(now)
      .subtract((FILES.length - i) * 6, 'day')
      .toISOString(),
  })).reverse()
