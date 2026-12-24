// Data goresan (strokes) untuk Modul Menulis.
//
// Setiap goresan ialah laluan SVG yang disusun mengikut TERTIB dan ARAH menulis.
// Laluan yang sama digunakan untuk melukis panduan dan menyemak surihan murid,
// jadi bentuk yang dilihat sentiasa sama dengan bentuk yang dinilai.
//
// Ruang koordinat: y = 20 (garis atas), 55 (garis tengah), 90 (garis tapak),
// 118 (ekor huruf seperti g, p, y). Lebar berbeza bagi setiap huruf.

export type Stroke =
  | { kind: 'line'; d: string }
  /** Titik — ketik sekali (cth titik pada "i" atau huruf Jawi). */
  | { kind: 'dot'; x: number; y: number }

export interface Glyph {
  w: number
  strokes: Stroke[]
}

const line = (d: string): Stroke => ({ kind: 'line', d })
const dot = (x: number, y: number): Stroke => ({ kind: 'dot', x, y })
const g = (w: number, ...strokes: (string | Stroke)[]): Glyph => ({
  w,
  strokes: strokes.map((s) => (typeof s === 'string' ? line(s) : s)),
})

// Bulatan huruf kecil. Lawan arah jam (a, d, g, o, q) atau ikut arah jam (b, p).
const BOWL = 'M39.8 62.5 A17.5 17.5 0 1 0 39.8 82.5 A17.5 17.5 0 0 0 39.8 62.5'
const BOWL_CW = 'M11.2 62.5 A17.5 17.5 0 1 1 11.2 82.5 A17.5 17.5 0 0 1 11.2 62.5'

export const LOWER: Record<string, Glyph> = {
  a: g(51, BOWL, 'M43 55 V90'),
  b: g(51, 'M8 20 V90', BOWL_CW),
  c: g(48, 'M39.8 62.5 A17.5 17.5 0 1 0 39.8 82.5'),
  d: g(51, BOWL, 'M43 20 V90'),
  e: g(51, 'M9 72.5 H43 A17.5 17.5 0 1 0 38.5 84'),
  f: g(40, 'M34 26 Q30 20 25 20 Q16 20 16 33 V90', 'M6 55 H30'),
  g: g(51, BOWL, 'M43 55 V102 Q43 118 27 118 Q14 118 9 109'),
  h: g(46, 'M8 20 V90', 'M8 68 Q12 55 24 55 Q38 55 38 70 V90'),
  i: g(20, 'M10 55 V90', dot(10, 38)),
  j: g(30, 'M22 55 V104 Q22 118 7 117', dot(22, 38)),
  k: g(43, 'M8 20 V90', 'M34 55 L8 75', 'M17 68 L36 90'),
  l: g(20, 'M10 20 V90'),
  m: g(60, 'M8 55 V90', 'M8 66 Q11 55 19 55 Q30 55 30 68 V90', 'M30 66 Q33 55 41 55 Q52 55 52 68 V90'),
  n: g(46, 'M8 55 V90', 'M8 68 Q12 55 24 55 Q38 55 38 70 V90'),
  o: g(51, BOWL),
  p: g(51, 'M8 55 V118', BOWL_CW),
  q: g(56, BOWL, 'M43 55 V118 L51 110'),
  r: g(35, 'M8 55 V90', 'M8 70 Q12 55 29 56'),
  s: g(43, 'M35 61 C30 53 10 52 10 63 C10 74 36 71 36 81 C36 93 13 92 8 83'),
  t: g(41, 'M18 30 V78 Q18 90 28 90 Q32 90 35 87', 'M6 55 H32'),
  u: g(46, 'M8 55 V75 Q8 90 23 90 Q38 90 38 75', 'M38 55 V90'),
  v: g(44, 'M6 55 L22 90 L38 55'),
  w: g(58, 'M6 55 L17 90 L29 58 L41 90 L52 55'),
  x: g(44, 'M8 55 L36 90', 'M36 55 L8 90'),
  y: g(46, 'M8 55 L24 88', 'M38 55 L13 118'),
  z: g(44, 'M8 55 H36 L8 90 H36'),
}

export const UPPER: Record<string, Glyph> = {
  A: g(70, 'M35 20 L8 90', 'M35 20 L62 90', 'M18 64 H52'),
  B: g(64, 'M12 20 V90', 'M12 20 H30 Q48 20 48 37 Q48 54 30 54 H12', 'M12 54 H32 Q54 54 54 72 Q54 90 32 90 H12'),
  C: g(74, 'M67 31 A35 35 0 1 0 67 79'),
  D: g(72, 'M12 20 V90', 'M12 20 H28 Q62 20 62 55 Q62 90 28 90 H12'),
  E: g(58, 'M12 20 V90', 'M12 20 H50', 'M12 54 H44', 'M12 90 H50'),
  F: g(58, 'M12 20 V90', 'M12 20 H50', 'M12 54 H44'),
  G: g(84, 'M67 31 A35 35 0 1 0 77 58 H52'),
  H: g(70, 'M12 20 V90', 'M58 20 V90', 'M12 54 H58'),
  I: g(50, 'M25 20 V90', 'M10 20 H40', 'M10 90 H40'),
  J: g(54, 'M42 20 V72 Q42 90 26 90 Q11 90 10 76'),
  K: g(66, 'M12 20 V90', 'M54 20 L12 60', 'M24 49 L56 90'),
  L: g(58, 'M12 20 V90 H50'),
  M: g(80, 'M12 20 V90', 'M12 20 L40 72 L68 20', 'M68 20 V90'),
  N: g(70, 'M12 20 V90', 'M12 20 L58 90', 'M58 20 V90'),
  O: g(90, 'M45 20 A35 35 0 0 0 45 90 A35 35 0 0 0 45 20'),
  P: g(64, 'M12 20 V90', 'M12 20 H34 Q54 20 54 38 Q54 56 34 56 H12'),
  Q: g(90, 'M45 20 A35 35 0 0 0 45 90 A35 35 0 0 0 45 20', 'M52 66 L77 95'),
  R: g(66, 'M12 20 V90', 'M12 20 H34 Q54 20 54 38 Q54 56 34 56 H12', 'M30 56 L56 90'),
  S: g(62, 'M52 32 C46 16 12 14 12 36 C12 56 54 52 54 73 C54 96 14 94 8 76'),
  T: g(70, 'M35 20 V90', 'M8 20 H62'),
  U: g(70, 'M12 20 V62 Q12 90 35 90 Q58 90 58 62 V20'),
  V: g(70, 'M8 20 L35 90 L62 20'),
  W: g(90, 'M6 20 L24 90 L45 30 L66 90 L84 20'),
  X: g(68, 'M10 20 L58 90', 'M58 20 L10 90'),
  Y: g(70, 'M10 20 L35 55', 'M60 20 L35 55 V90'),
  Z: g(68, 'M10 20 H58 L10 90 H58'),
}

export const DIGITS: Record<string, Glyph> = {
  '0': g(70, 'M35 20 C2 20 2 90 35 90 C68 90 68 20 35 20'),
  '1': g(50, 'M16 34 L32 20 V90'),
  '2': g(64, 'M12 38 C12 14 52 14 52 38 C52 56 22 72 10 90 H54'),
  '3': g(64, 'M12 30 C20 14 50 16 50 36 C50 50 36 53 26 53 C40 53 54 58 54 72 C54 94 18 96 10 78'),
  '4': g(66, 'M32 20 L10 66 H58', 'M44 42 V90'),
  '5': g(64, 'M18 20 L14 50 C26 42 54 44 54 68 C54 94 18 96 10 80', 'M18 20 H50'),
  '6': g(66, 'M46 22 C24 28 12 48 12 68 C12 98 54 98 54 70 C54 46 18 46 12.5 66'),
  '7': g(62, 'M10 20 H54 L26 90'),
  '8': g(68, 'M50 30 C44 14 14 16 14 35 C14 54 54 52 54 72 C54 96 12 96 12 72 C12 52 52 54 52 36 C52 33 51 32 50 30'),
  '9': g(64, 'M50 38 C50 14 12 14 12 40 C12 62 48 62 50 38 V90'),
}

/** Garisan asas — latihan kawalan tangan sebelum menulis huruf. */
export const LINES: Record<string, Glyph> = {
  tegak: g(100, 'M50 14 V112'),
  mendatar: g(100, 'M6 64 H94'),
  condong: g(100, 'M84 18 L16 108'),
  lengkung: g(100, 'M8 92 Q50 -4 92 92'),
  ombak: g(100, 'M6 64 Q20 24 35 64 Q50 104 65 64 Q80 24 94 64'),
  zigzag: g(100, 'M6 92 L28 36 L50 92 L72 36 L94 92'),
  bulatan: g(100, 'M50 24 A40 40 0 0 0 50 104 A40 40 0 0 0 50 24'),
  kotak: g(100, 'M18 30 V98 H82 V30 H18'),
  lingkaran: g(100, 'M50 64 A9 9 0 0 1 68 64 A18 18 0 0 1 32 64 A27 27 0 0 1 86 64 A36 36 0 0 1 14 64'),
}

// Huruf Jawi (bentuk tunggal). Badan huruf ditulis dahulu dari kanan ke kiri,
// kemudian titik. Huruf serumpun berkongsi badan dan hanya berbeza titik.
const BA = 'M88 50 Q92 78 50 78 Q8 78 12 50'
const HA = 'M26 42 Q38 28 54 36 Q66 42 78 38 C44 44 24 62 26 86 C28 112 62 116 80 102'
const DAL = 'M40 36 Q66 52 66 70 Q64 82 30 80'
const RA = 'M62 46 Q72 80 30 102'
const SIN = 'M92 52 Q92 70 82 70 Q73 70 73 54 Q73 70 64 70 Q54 70 54 52 V74 Q54 100 33 100 Q10 100 12 74'
const SAD = 'M52 70 C62 46 90 38 92 56 C92 72 72 70 56 70 Q50 70 49 58 V78 Q49 102 30 102 Q9 102 12 78'
const TO = 'M32 74 C42 46 84 40 86 60 C86 78 54 76 18 76'
const TO_BAR = 'M38 18 V74'
const AIN = 'M66 36 C50 22 32 34 36 48 C40 58 56 56 70 52 C40 58 24 72 26 90 C28 112 60 114 78 102'
const FA = 'M86 58 C70 62 62 54 64 44 C66 32 86 32 88 48 C90 72 74 82 50 82 Q8 82 12 58'
const QAF = 'M76 56 C60 60 50 50 54 40 C58 28 76 30 78 48 C82 84 66 100 46 100 Q14 100 20 68'
const KAF = 'M46 42 Q86 56 86 70 Q84 80 50 80 Q8 80 12 56'
const KAF_BAR = 'M84 20 L46 42'
const NUN = 'M82 50 V66 Q82 100 50 100 Q18 100 18 66 V56'
const WAU = 'M68 58 C50 62 42 52 48 42 C54 32 70 36 70 52 C72 80 56 96 32 102'

/** Tiga titik: dua di bawah (kanan dahulu), satu di atas. */
const three = (x: number, y: number) => [dot(x + 8, y), dot(x - 8, y), dot(x, y - 14)]
const two = (x: number, y: number) => [dot(x + 8, y), dot(x - 8, y)]

export const JAWI: Record<string, Glyph> = {
  ا: g(100, 'M50 18 V92'),
  ب: g(100, BA, dot(50, 98)),
  ت: g(100, BA, ...two(50, 50)),
  ث: g(100, BA, ...three(50, 54)),
  ج: g(100, HA, dot(56, 80)),
  چ: g(100, HA, dot(64, 74), dot(48, 74), dot(56, 88)),
  ح: g(100, HA),
  خ: g(100, HA, dot(52, 14)),
  د: g(100, DAL),
  ذ: g(100, DAL, dot(46, 14)),
  ر: g(100, RA),
  ز: g(100, RA, dot(60, 24)),
  س: g(100, SIN),
  ش: g(100, SIN, ...three(73, 34)),
  ص: g(100, SAD),
  ض: g(100, SAD, dot(72, 26)),
  ط: g(100, TO, TO_BAR),
  ظ: g(100, TO, TO_BAR, dot(66, 30)),
  ع: g(100, AIN),
  غ: g(100, AIN, dot(52, 10)),
  ڠ: g(100, AIN, ...three(52, 13)),
  ف: g(100, FA, dot(76, 18)),
  ڤ: g(100, FA, ...three(76, 20)),
  ق: g(100, QAF, ...two(66, 14)),
  ک: g(100, KAF, KAF_BAR),
  ݢ: g(100, KAF, KAF_BAR, dot(52, 16)),
  ل: g(100, 'M70 14 V78 Q70 104 45 104 Q18 104 22 76'),
  م: g(100, 'M42 62 C44 44 70 42 70 58 C70 74 50 74 42 62 C36 66 34 74 34 84 V112'),
  ن: g(100, NUN, dot(50, 56)),
  و: g(100, WAU),
  ۏ: g(100, WAU, dot(60, 16)),
  ه: g(100, 'M50 36 C34 50 22 62 26 78 C30 94 70 94 74 78 C78 62 66 48 50 36'),
  ء: g(100, 'M62 46 C50 34 36 46 42 56 C46 64 58 62 66 59 L34 78'),
  ي: g(100, 'M80 44 C62 32 44 44 52 55 C60 65 80 64 74 77 C64 92 14 92 18 60', ...two(50, 108)),
  ڽ: g(100, NUN, ...three(50, 60)),
}

/** Susun huruf kecil menjadi satu perkataan untuk disurih dari kiri ke kanan. */
export function wordGlyph(word: string): Glyph {
  let x = 0
  const strokes: Stroke[] = []
  for (const ch of word) {
    const letter = LOWER[ch]
    if (!letter) throw new Error(`Tiada data goresan untuk "${ch}"`)
    for (const s of letter.strokes) {
      strokes.push(s.kind === 'dot' ? dot(s.x + x, s.y) : line(shiftX(s.d, x)))
    }
    x += letter.w + 4
  }
  return { w: x - 4, strokes }
}

/** Anjak laluan SVG mutlak (M L H V Q C A) secara mendatar. */
function shiftX(d: string, dx: number): string {
  return d.replace(/([MLHVQCA])([^MLHVQCA]*)/g, (_m, cmd: string, rest: string) => {
    const n = (rest.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
    const out = n.map((v, i) => {
      if (cmd === 'V') return v
      if (cmd === 'H') return v + dx
      if (cmd === 'A') return i % 7 === 5 ? v + dx : v
      return i % 2 === 0 ? v + dx : v
    })
    return `${cmd}${out.map((v) => +v.toFixed(2)).join(' ')} `
  })
}
