// Data Modul Menulis (surih huruf, nombor & Jawi) — KSSR Semakan.
import type { Badge, DuoColor } from '../types'
import { DIGITS, JAWI, LINES, LOWER, UPPER, wordGlyph, type Glyph } from './strokes'

export const WRITING_BADGE: Badge = {
  id: 'tangan-emas',
  name: 'Tangan Emas',
  emoji: '🏅',
  requiredCorrect: 15,
}

export interface WritingItem {
  id: string
  /** Teks pada butang pemilih (cth "a", "ب"). */
  label: string
  title: string
  /** Contoh perkataan, cth "a untuk ayam". */
  example?: string
  emoji?: string
  speak: string
  glyph: Glyph
}

export interface WritingUnit {
  level: number
  title: string
  subtitle: string
  emoji: string
  color: DuoColor
  /** Papar garis tulisan (atas, tengah, tapak). */
  ruled: boolean
  /** Label menggunakan tulisan Jawi. */
  jawi?: boolean
  items: WritingItem[]
}

/** Dibaca selepas satu surihan siap / apabila murid mula di tempat yang salah. */
export const WRITING_PRAISE = 'Bagus! Cantik tulisan kamu.'
export const WRITING_HINT = 'Mula di titik hijau.'

// Huruf q dan x tiada contoh kerana jarang memulakan perkataan Melayu yang mudah.
const EXAMPLES: Record<string, [string, string]> = {
  a: ['ayam', '🐔'], b: ['bola', '⚽'], c: ['cawan', '☕'], d: ['dadu', '🎲'], e: ['epal', '🍎'],
  f: ['filem', '🎞️'], g: ['gajah', '🐘'], h: ['harimau', '🐯'], i: ['ikan', '🐟'], j: ['jam', '⏰'],
  k: ['kucing', '🐱'], l: ['lembu', '🐄'], m: ['monyet', '🐵'], n: ['nanas', '🍍'], o: ['oren', '🍊'],
  p: ['pisang', '🍌'], r: ['rama-rama', '🦋'], s: ['singa', '🦁'], t: ['tikus', '🐭'],
  u: ['ular', '🐍'], v: ['van', '🚐'], w: ['wau', '🪁'], y: ['yoyo', '🪀'], z: ['zirafah', '🦒'],
}

function letters(range: string, upper: boolean): WritingItem[] {
  return [...range].map((ch) => {
    const label = upper ? ch.toUpperCase() : ch
    const ex = EXAMPLES[ch]
    const title = upper ? `Huruf besar ${label}` : `Huruf kecil ${label}`
    return {
      id: `huruf-${label}`,
      label,
      title,
      example: ex && `${label} untuk ${ex[0]}`,
      emoji: ex?.[1],
      speak: `${title}.${ex ? ` ${label} untuk ${ex[0]}.` : ''}`,
      glyph: (upper ? UPPER : LOWER)[label],
    }
  })
}

const LINE_NAMES: [string, string, string][] = [
  ['tegak', 'Garis tegak', '❘'],
  ['mendatar', 'Garis mendatar', '―'],
  ['condong', 'Garis condong', '╱'],
  ['lengkung', 'Garis lengkung', '⌒'],
  ['ombak', 'Garis ombak', '∿'],
  ['zigzag', 'Garis zigzag', '⩘⩘'],
  ['bulatan', 'Bulatan', '○'],
  ['kotak', 'Segi empat', '□'],
  ['lingkaran', 'Lingkaran', '◎'],
]

const JAWI_NAMES: [string, string][][] = [
  [
    ['ا', 'alif'], ['ب', 'ba'], ['ت', 'ta'], ['ث', 'sa'], ['ن', 'nun'], ['ڽ', 'nya'],
    ['ج', 'jim'], ['چ', 'ca'], ['ح', 'ha'], ['خ', 'kha'],
    ['د', 'dal'], ['ذ', 'zal'], ['ر', 'ra'], ['ز', 'zai'], ['و', 'wau'], ['ۏ', 'va'],
  ],
  [
    ['س', 'sin'], ['ش', 'syin'], ['ص', 'sad'], ['ض', 'dad'], ['ط', 'tho'], ['ظ', 'zho'],
    ['ع', 'ain'], ['غ', 'ghain'], ['ڠ', 'nga'], ['ف', 'fa'], ['ڤ', 'pa'], ['ق', 'qaf'],
    ['ک', 'kaf'], ['ݢ', 'ga'], ['ل', 'lam'], ['م', 'mim'], ['ه', 'ha'], ['ء', 'hamzah'], ['ي', 'ya'],
  ],
]

function jawi(group: number): WritingItem[] {
  return JAWI_NAMES[group].map(([ch, name]) => ({
    id: `jawi-${ch}`,
    label: ch,
    title: `Huruf ${name}`,
    speak: `Huruf ${name}.`,
    glyph: JAWI[ch],
  }))
}

const WORDS: [string, string][] = [
  ['ibu', '👩'], ['bapa', '👨'], ['buku', '📚'], ['bola', '⚽'], ['mata', '👁️'],
  ['ikan', '🐟'], ['gigi', '🦷'], ['kaki', '🦵'], ['susu', '🥛'], ['epal', '🍎'],
]

export const WRITING_UNITS: WritingUnit[] = [
  {
    level: 1, title: 'Unit 1', subtitle: 'Garisan Asas', emoji: '〰️', color: 'green', ruled: false,
    items: LINE_NAMES.map(([id, title, label]) => ({ id, label, title, speak: `${title}.`, glyph: LINES[id] })),
  },
  {
    level: 2, title: 'Unit 2', subtitle: 'Nombor 0–9', emoji: '🔢', color: 'blue', ruled: true,
    items: [...'0123456789'].map((n) => ({
      id: `nombor-${n}`, label: n, title: `Nombor ${n}`, speak: `Nombor ${n}.`, glyph: DIGITS[n],
    })),
  },
  { level: 3, title: 'Unit 3', subtitle: 'Huruf Kecil a–m', emoji: '🔡', color: 'orange', ruled: true, items: letters('abcdefghijklm', false) },
  { level: 4, title: 'Unit 4', subtitle: 'Huruf Kecil n–z', emoji: '🔡', color: 'orange', ruled: true, items: letters('nopqrstuvwxyz', false) },
  { level: 5, title: 'Unit 5', subtitle: 'Huruf Besar A–M', emoji: '🔠', color: 'purple', ruled: true, items: letters('abcdefghijklm', true) },
  { level: 6, title: 'Unit 6', subtitle: 'Huruf Besar N–Z', emoji: '🔠', color: 'purple', ruled: true, items: letters('nopqrstuvwxyz', true) },
  {
    level: 7, title: 'Unit 7', subtitle: 'Perkataan Mudah', emoji: '📝', color: 'red', ruled: true,
    items: WORDS.map(([word, emoji]) => ({
      id: `kata-${word}`, label: word, title: `Perkataan ${word}`, emoji, speak: `Tulis perkataan ${word}.`, glyph: wordGlyph(word),
    })),
  },
  { level: 8, title: 'Unit 8', subtitle: 'Jawi: Alif hingga Va', emoji: '🖋️', color: 'green', ruled: false, jawi: true, items: jawi(0) },
  { level: 9, title: 'Unit 9', subtitle: 'Jawi: Sin hingga Ya', emoji: '🖋️', color: 'blue', ruled: false, jawi: true, items: jawi(1) },
]

export function getWritingUnit(level: number): WritingUnit | undefined {
  return WRITING_UNITS.find((u) => u.level === level)
}

/** Bilangan tersasar yang masih dikira kemas. */
export function maxTraceMistakes(glyph: Glyph): number {
  return Math.max(2, glyph.strokes.length)
}

/** Pilih `count` item rawak untuk cabaran. */
export function pickWritingItems(level: number, count: number): WritingItem[] {
  const pool = [...(getWritingUnit(level)?.items ?? [])]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}
