import type { Question, ShapeKind, TopicId } from '../types'

/** Nombor rawak antara min dan max (termasuk kedua-duanya). */
function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Bina senarai pilihan: jawapan betul + beberapa "pengganggu" berdekatan,
 * tiada pendua, kemudian dikocok.
 */
function numberChoices(answer: number, count = 4, spread = 5): string[] {
  const set = new Set<number>([answer])
  let guard = 0
  while (set.size < count && guard++ < 50) {
    const delta = rand(-spread, spread)
    const candidate = answer + delta
    if (candidate >= 0 && candidate !== answer) set.add(candidate)
  }
  return shuffle([...set]).map(String)
}

// ---------------------------------------------------------------------------
// Tajuk: Nombor hingga 100
// ---------------------------------------------------------------------------
const FRUITS = ['🍎', '🍊', '🍓', '🍇', '🍌', '🫐', '🍉', '🍍']

function genNombor(): Question {
  const mode = pick(['banding', 'tertib', 'cerakin'] as const)

  if (mode === 'banding') {
    const a = rand(1, 100)
    let b = rand(1, 100)
    while (b === a) b = rand(1, 100)
    const bigger = Math.random() < 0.5
    const answer = bigger ? Math.max(a, b) : Math.min(a, b)
    const word = bigger ? 'lebih BESAR' : 'lebih KECIL'
    const bandingPrefix = `Nombor mana ${bigger ? 'lebih besar' : 'lebih kecil'}?`
    return {
      topicId: 'nombor',
      prompt: `Nombor mana ${word}?`,
      speak: `${bandingPrefix} ${a} atau ${b}?`,
      // Digubah daripada klip: awalan + nombor + "atau" + nombor (nombor rawak 1–100).
      speakParts: [bandingPrefix, String(a), 'atau', String(b)],
      visual: { kind: 'none' },
      choices: shuffle([String(a), String(b)]),
      answer: String(answer),
      solution: `${Math.max(a, b)} lebih besar daripada ${Math.min(a, b)}.`,
    }
  }

  if (mode === 'tertib') {
    const start = rand(1, 94)
    const ascending = Math.random() < 0.5
    const step = 1
    const seq = ascending
      ? [start, start + step, start + 2 * step, start + 3 * step]
      : [start + 3 * step, start + 2 * step, start + step, start]
    const hideIndex = rand(1, 2)
    const answer = seq[hideIndex]
    const shown: (number | null)[] = seq.map((n, i) => (i === hideIndex ? null : n))
    return {
      topicId: 'nombor',
      prompt: ascending ? 'Isi nombor yang hilang (menaik) ⬆️' : 'Isi nombor yang hilang (menurun) ⬇️',
      speak: `Bilang secara tertib ${ascending ? 'menaik' : 'menurun'}. Nombor manakah yang hilang?`,
      visual: { kind: 'sequence', numbers: shown },
      choices: numberChoices(answer, 4, 3),
      answer: String(answer),
      solution: `Turutannya ialah ${seq.join(', ')}.`,
    }
  }

  // cerakin: puluh + sa
  const tens = rand(1, 9) * 10
  const ones = rand(1, 9)
  const total = tens + ones
  const askOnes = Math.random() < 0.5
  const answer = askOnes ? ones : tens
  return {
    topicId: 'nombor',
    prompt: askOnes ? `${total} = ${tens} + ❓` : `${total} = ❓ + ${ones}`,
    speak: `Cerakinkan nombor ${total}. ${total} sama dengan ${askOnes ? `${tens} tambah berapa` : `berapa tambah ${ones}`}?`,
    visual: { kind: 'none' },
    choices: numberChoices(answer, 4, askOnes ? 4 : 20),
    answer: String(answer),
    solution: `${total} = ${tens} + ${ones}. Puluh ialah ${tens}, sa ialah ${ones}.`,
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Tambah & Tolak
// ---------------------------------------------------------------------------
function genTambahTolak(): Question {
  const isAdd = Math.random() < 0.5

  if (isAdd) {
    // Kekal kecil supaya boleh ditunjuk secara visual
    const a = rand(1, 9)
    const b = rand(1, 10 - a < 1 ? 1 : 9)
    const safeB = Math.min(b, 10 - a >= 1 ? b : 1)
    const bb = Math.max(1, Math.min(safeB, 10 - a))
    const total = a + bb
    const fruit = pick(FRUITS)
    return {
      topicId: 'tambah-tolak',
      prompt: `${a} + ${bb} = ❓`,
      speak: `${a} tambah ${bb} sama dengan berapa?`,
      visual: { kind: 'items', emoji: fruit, groups: [a, bb], op: '+' },
      choices: numberChoices(total, 4, 3),
      answer: String(total),
      solution: `${a} ${fruit} dan ${bb} ${fruit} jadi ${total} ${fruit}.`,
    }
  }

  // Tolak
  const a = rand(3, 10)
  const b = rand(1, a - 1)
  const result = a - b
  const fruit = pick(FRUITS)
  return {
    topicId: 'tambah-tolak',
    prompt: `${a} - ${b} = ❓`,
    speak: `${a} tolak ${b} sama dengan berapa?`,
    visual: { kind: 'items', emoji: fruit, groups: [a, b], op: '-' },
    choices: numberChoices(result, 4, 3),
    answer: String(result),
    solution: `Ada ${a} ${fruit}, ambil ${b}, tinggal ${result} ${fruit}.`,
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Wang
// ---------------------------------------------------------------------------
const COINS = [
  { sen: 5, label: '5 sen' },
  { sen: 10, label: '10 sen' },
  { sen: 20, label: '20 sen' },
  { sen: 50, label: '50 sen' },
]

function formatMoney(sen: number): string {
  if (sen >= 100) {
    const rm = sen / 100
    return `RM${Number.isInteger(rm) ? rm : rm.toFixed(2)}`
  }
  return `${sen} sen`
}

function genWang(): Question {
  const count = rand(2, 4)
  const coins = Array.from({ length: count }, () => pick(COINS))
  const total = coins.reduce((s, c) => s + c.sen, 0)
  // Pengganggu dalam sebutan sen
  const set = new Set<number>([total])
  let guard = 0
  while (set.size < 4 && guard++ < 50) {
    const delta = pick([-20, -10, -5, 5, 10, 20])
    const c = total + delta
    if (c > 0) set.add(c)
  }
  return {
    topicId: 'wang',
    prompt: 'Berapa jumlah wang ini? 💰',
    speak: 'Berapakah jumlah semua wang syiling ini?',
    visual: { kind: 'money', coins },
    choices: shuffle([...set]).map(formatMoney),
    answer: formatMoney(total),
    solution: `Campur semua: ${coins.map((c) => c.sen).join(' + ')} = ${formatMoney(total)}.`,
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Masa & Waktu
// ---------------------------------------------------------------------------
function timeLabel(hour: number, minute: number): string {
  if (minute === 0) return `Pukul ${hour}`
  if (minute === 30) return `Pukul ${hour} setengah`
  if (minute === 15) return `Pukul ${hour} suku`
  if (minute === 45) return `Pukul ${hour} tiga suku`
  return `${hour}:${String(minute).padStart(2, '0')}`
}

function genMasa(): Question {
  const hour = rand(1, 12)
  const minute = pick([0, 15, 30, 45])
  const answer = timeLabel(hour, minute)

  const distractors = new Set<string>([answer])
  let guard = 0
  while (distractors.size < 4 && guard++ < 50) {
    const h = rand(1, 12)
    const m = pick([0, 15, 30, 45])
    distractors.add(timeLabel(h, m))
  }

  return {
    topicId: 'masa',
    prompt: 'Pukul berapa sekarang? 🕐',
    speak: 'Lihat muka jam. Pukul berapakah ini?',
    visual: { kind: 'clock', hour, minute },
    choices: shuffle([...distractors]),
    answer,
    solution: `Jarum pendek di ${hour} dan jarum panjang menunjukkan ${minute} minit — iaitu "${answer}".`,
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Bentuk
// ---------------------------------------------------------------------------
export const SHAPES_2D: { shape: ShapeKind; name: string }[] = [
  { shape: 'bulatan', name: 'Bulatan' },
  { shape: 'segi-tiga', name: 'Segi tiga' },
  { shape: 'segi-empat', name: 'Segi empat sama' },
  { shape: 'segi-empat-tepat', name: 'Segi empat tepat' },
  { shape: 'bujur', name: 'Bujur' },
  { shape: 'segi-lima', name: 'Segi lima' },
  { shape: 'segi-enam', name: 'Segi enam' },
  { shape: 'bintang', name: 'Bintang' },
]
export const SHAPES_3D: { shape: ShapeKind; name: string }[] = [
  { shape: 'kubus', name: 'Kubus' },
  { shape: 'kuboid', name: 'Kuboid' },
  { shape: 'sfera', name: 'Sfera' },
  { shape: 'kon', name: 'Kon' },
  { shape: 'silinder', name: 'Silinder' },
  { shape: 'piramid', name: 'Piramid' },
  { shape: 'prisma', name: 'Prisma' },
]

// Simpan bentuk yang baru ditunjuk supaya soalan bentuk tidak berulang.
// Had disimpan lebih kecil daripada kolam 2D (4) supaya sentiasa ada calon baharu.
let recentShapes: ShapeKind[] = []
const MAX_RECENT_SHAPES = SHAPES_2D.length - 1

function genBentuk(): Question {
  const is3D = Math.random() < 0.5
  const pool = is3D ? SHAPES_3D : SHAPES_2D

  // Elak bentuk yang baru sahaja ditunjuk; jika semua baru ditunjuk, benarkan semula.
  const fresh = pool.filter((s) => !recentShapes.includes(s.shape))
  const target = pick(fresh.length > 0 ? fresh : pool)

  recentShapes.push(target.shape)
  while (recentShapes.length > MAX_RECENT_SHAPES) recentShapes.shift()

  const distractors = new Set<string>([target.name])
  const names = pool.map((s) => s.name)
  let guard = 0
  while (distractors.size < Math.min(4, names.length) && guard++ < 50) {
    distractors.add(pick(names))
  }

  return {
    topicId: 'bentuk',
    prompt: 'Apakah nama bentuk ini?',
    speak: 'Apakah nama bentuk ini?',
    visual: { kind: 'shape', shape: target.shape },
    choices: shuffle([...distractors]),
    answer: target.name,
    solution: `Ini ialah ${target.name}.`,
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Pecahan (satu perdua & satu perempat)
// ---------------------------------------------------------------------------
const FRACTION_NAMES: Record<string, string> = {
  '1/2': 'satu perdua',
  '1/4': 'satu perempat',
  '1/3': 'satu pertiga',
}

function genPecahan(): Question {
  const mode = pick(['kenal', 'bahagian', 'separuh'] as const)
  const shape = pick(['circle', 'rect'] as const)

  if (mode === 'kenal') {
    const parts = pick([2, 4])
    const answer = `1/${parts}`
    return {
      topicId: 'pecahan',
      prompt: 'Berapakah pecahan bahagian yang berwarna?',
      speak: 'Berapakah pecahan bahagian yang berwarna?',
      visual: { kind: 'fraction', shape, parts, shaded: 1 },
      choices: shuffle(['1/2', '1/4', '1/3']),
      answer,
      solution: `Bentuk ini dibahagi kepada ${parts} bahagian sama besar. 1 bahagian berwarna, jadi ${answer} (${FRACTION_NAMES[answer]}).`,
    }
  }

  if (mode === 'bahagian') {
    const parts = pick([2, 3, 4])
    return {
      topicId: 'pecahan',
      prompt: 'Bentuk ini dibahagi kepada berapa bahagian SAMA besar?',
      speak: 'Bentuk ini dibahagi kepada berapa bahagian sama besar?',
      visual: { kind: 'fraction', shape, parts, shaded: 0 },
      choices: shuffle(['2', '3', '4']),
      answer: String(parts),
      solution: `Kira bahagiannya: ada ${parts} bahagian sama besar.`,
    }
  }

  // separuh: berapa bahagian perlu diwarnakan untuk dapat separuh?
  const parts = pick([2, 4])
  const half = parts / 2
  return {
    topicId: 'pecahan',
    prompt: `Bentuk ini ada ${parts} bahagian. Berapa bahagian ialah SEPARUH (1/2)?`,
    speak: `Bentuk ini ada ${parts} bahagian. Berapa bahagian ialah separuh?`,
    visual: { kind: 'fraction', shape, parts, shaded: 0 },
    choices: shuffle(['1', '2', '3']),
    answer: String(half),
    solution: `Separuh bermaksud bahagi dua sama rata. Separuh daripada ${parts} ialah ${half}.`,
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Ukuran & Sukatan (panjang, berat, isi padu)
// ---------------------------------------------------------------------------
const HEAVY_LIGHT: { heavy: string; light: string; heavyName: string; lightName: string }[] = [
  { heavy: '🐘', light: '🐁', heavyName: 'gajah', lightName: 'tikus' },
  { heavy: '🍉', light: '🍓', heavyName: 'tembikai', lightName: 'strawberi' },
  { heavy: '🚗', light: '🚲', heavyName: 'kereta', lightName: 'basikal' },
  { heavy: '📚', light: '✏️', heavyName: 'buku-buku', lightName: 'pensel' },
  { heavy: '🪨', light: '🪶', heavyName: 'batu', lightName: 'bulu pelepah' },
  { heavy: '🎃', light: '🍒', heavyName: 'labu', lightName: 'ceri' },
]

function distinctValues(count: number, min: number, max: number): number[] {
  const set = new Set<number>()
  while (set.size < count) set.add(rand(min, max))
  return [...set]
}

const pencilSolution = (answer: string, longest: boolean) =>
  `Banding hujung pensel dari garis mula yang sama. Pensel ${answer} ${longest ? 'paling panjang' : 'paling pendek'}.`
const glassSolution = (answer: string, most: boolean) =>
  `Lihat paras air. Gelas ${answer} berisi air paling ${most ? 'banyak' : 'sedikit'}.`
const weightSolution = (p: (typeof HEAVY_LIGHT)[number], heavier: boolean) =>
  heavier
    ? `${p.heavy} ${p.heavyName} lebih berat daripada ${p.light} ${p.lightName}.`
    : `${p.light} ${p.lightName} lebih ringan daripada ${p.heavy} ${p.heavyName}.`

/** Semua penjelasan Ukuran, untuk dirakam sebagai klip suara. */
export function measureSolutions(): string[] {
  return [true, false].flatMap((most) => [
    ...['A', 'B', 'C'].flatMap((l) => [pencilSolution(l, most), glassSolution(l, most)]),
    ...HEAVY_LIGHT.map((p) => weightSolution(p, most)),
  ])
}

function genUkuran(): Question {
  const mode = pick(['panjang', 'berat', 'isipadu'] as const)
  const labels = ['A', 'B', 'C']

  if (mode === 'panjang') {
    const values = distinctValues(3, 3, 10)
    const longest = Math.random() < 0.5
    const target = longest ? Math.max(...values) : Math.min(...values)
    const answer = labels[values.indexOf(target)]
    const word = longest ? 'PALING PANJANG' : 'PALING PENDEK'
    return {
      topicId: 'ukuran',
      prompt: `Pensel mana ${word}?`,
      speak: `Pensel mana ${longest ? 'paling panjang' : 'paling pendek'}?`,
      visual: { kind: 'bars', variant: 'pencil', bars: labels.map((label, i) => ({ label, value: values[i] })) },
      choices: [...labels],
      answer,
      solution: pencilSolution(answer, longest),
    }
  }

  if (mode === 'isipadu') {
    const values = distinctValues(3, 2, 9)
    const most = Math.random() < 0.5
    const target = most ? Math.max(...values) : Math.min(...values)
    const answer = labels[values.indexOf(target)]
    return {
      topicId: 'ukuran',
      prompt: `Gelas mana berisi air PALING ${most ? 'BANYAK' : 'SEDIKIT'}?`,
      speak: `Gelas mana berisi air paling ${most ? 'banyak' : 'sedikit'}?`,
      visual: { kind: 'bars', variant: 'glass', bars: labels.map((label, i) => ({ label, value: values[i] })) },
      choices: [...labels],
      answer,
      solution: glassSolution(answer, most),
    }
  }

  const pair = pick(HEAVY_LIGHT)
  const heavier = Math.random() < 0.5
  return {
    topicId: 'ukuran',
    prompt: `Yang mana lebih ${heavier ? 'BERAT' : 'RINGAN'}?`,
    speak: `Yang mana lebih ${heavier ? 'berat' : 'ringan'}?`,
    visual: { kind: 'none' },
    choices: shuffle([pair.heavy, pair.light]),
    answer: heavier ? pair.heavy : pair.light,
    solution: weightSolution(pair, heavier),
  }
}

// ---------------------------------------------------------------------------
// Tajuk: Pengurusan Data (piktograf)
// ---------------------------------------------------------------------------
export const DATA_SETS: { title: string; items: { emoji: string; label: string }[] }[] = [
  { title: 'Buah kegemaran murid', items: [{ emoji: '🍎', label: 'Epal' }, { emoji: '🍌', label: 'Pisang' }, { emoji: '🍊', label: 'Oren' }] },
  { title: 'Haiwan di ladang', items: [{ emoji: '🐔', label: 'Ayam' }, { emoji: '🐄', label: 'Lembu' }, { emoji: '🐐', label: 'Kambing' }] },
  { title: 'Kenderaan di jalan', items: [{ emoji: '🚗', label: 'Kereta' }, { emoji: '🚌', label: 'Bas' }, { emoji: '🚲', label: 'Basikal' }] },
  { title: 'Bunga di taman', items: [{ emoji: '🌻', label: 'Matahari' }, { emoji: '🌹', label: 'Mawar' }, { emoji: '🌷', label: 'Tulip' }] },
]

function genData(): Question {
  const set = pick(DATA_SETS)
  const counts = distinctValues(3, 1, 8)
  const rows = set.items.map((it, i) => ({ ...it, count: counts[i] }))
  const mode = pick(['kira', 'paling-banyak', 'paling-sedikit'] as const)

  if (mode === 'kira') {
    const row = pick(rows)
    return {
      topicId: 'data',
      prompt: `${set.title}. Berapa banyak ${row.label.toLowerCase()} ${row.emoji}?`,
      speak: `Berapa banyak ${row.label.toLowerCase()}?`,
      visual: { kind: 'pictograph', rows },
      choices: numberChoices(row.count, 4, 3).filter((c) => Number(c) > 0).slice(0, 4),
      answer: String(row.count),
      solution: `Kira gambar ${row.emoji} dalam baris ${row.label}: ada ${row.count}.`,
    }
  }

  const most = mode === 'paling-banyak'
  const target = most ? Math.max(...counts) : Math.min(...counts)
  const row = rows.find((r) => r.count === target)!
  return {
    topicId: 'data',
    prompt: `${set.title}. Yang mana PALING ${most ? 'BANYAK' : 'SEDIKIT'}?`,
    speak: `Yang mana paling ${most ? 'banyak' : 'sedikit'}?`,
    visual: { kind: 'pictograph', rows },
    choices: shuffle(rows.map((r) => `${r.emoji} ${r.label}`)),
    answer: `${row.emoji} ${row.label}`,
    solution: `${row.label} ada ${row.count} — paling ${most ? 'banyak' : 'sedikit'} dalam piktograf.`,
  }
}

// ---------------------------------------------------------------------------
const GENERATORS: Record<TopicId, () => Question> = {
  nombor: genNombor,
  'tambah-tolak': genTambahTolak,
  wang: genWang,
  masa: genMasa,
  bentuk: genBentuk,
  pecahan: genPecahan,
  ukuran: genUkuran,
  data: genData,
}

export function generateQuestion(topicId: TopicId): Question {
  return GENERATORS[topicId]()
}

/** Satu soalan daripada tajuk rawak — untuk Mod Cabaran Masa. */
export function generateRandomQuestion(): Question {
  const topics = Object.keys(GENERATORS) as TopicId[]
  return generateQuestion(pick(topics))
}
