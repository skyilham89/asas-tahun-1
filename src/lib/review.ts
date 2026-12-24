// Ulang Kaji Harian — campuran soalan semua subjek + soalan yang pernah silap.
//
// Setiap jenis soalan ditukar kepada satu bentuk umum (`ReviewItem`) supaya satu
// skrin boleh memaparkan semuanya. Soalan yang silap disimpan dalam profil dan
// dianggap dikuasai selepas dijawab betul pada dua hari yang berbeza.
import type { Badge, Profile, Question, QuestionVisual, ReviewState } from '../types'
import type { Note } from './audio'
import type { ReadingQuestion } from './readingGenerator'
import type { SubjectModule, SubjectQuestion } from '../data/subjects/types'
import { READING_LEVELS, type ReadingWord } from '../data/reading'
import { SCIENCE_UNITS, type ScienceQuestion } from '../data/science'
import { JAWI_UNITS, type JawiQuestion } from '../data/jawi'
import { SUBJECT_MODULES } from '../data/subjects'
import { WRITING_UNITS, type WritingItem } from '../data/writing'
import { generateRandomQuestion } from './questionGenerator'

export const REVIEW_COUNT = 10
/** Bahagian maksimum sesi untuk soalan yang pernah silap — selebihnya soalan baharu. */
const MAX_MISTAKES_PER_SESSION = 5
/** Betul pada bilangan hari ini → soalan dikeluarkan daripada senarai silap. */
const HITS_TO_MASTER = 2
const MAX_STORED = 60

export const REVIEW_PROGRESS = 'ulangkaji'
export const REVIEW_BADGE: Badge = {
  id: 'juara-ulang-kaji',
  name: 'Juara Ulang Kaji',
  emoji: '🏆',
  requiredCorrect: 30,
}

export type ReviewBody =
  | { kind: 'visual'; visual: QuestionVisual }
  | { kind: 'picture'; image?: string; caption?: string; glyph?: string; glyphClass?: string }
  | { kind: 'sound'; notes: Note[] }
  /** `speak` ialah bunyi yang perlu dicam. */
  | { kind: 'listen' }
  | { kind: 'passage'; image: string; sentences: string[] }
  | { kind: 'gap'; image: string; syllables: string[]; missing: number }
  | { kind: 'label'; q: Extract<ScienceQuestion, { kind: 'label' }>; letterOf: string[] }
  | { kind: 'trace'; itemId: string }

export interface ReviewItem {
  /** Sama bagi soalan yang sama, walaupun pilihan jawapan dikocok. */
  key: string
  subject: string
  level: number
  lang?: 'en'
  prompt: string
  hint?: string
  speak: string
  speakParts?: string[]
  body: ReviewBody
  choices: string[]
  /** Pilihan ada susunan tetap (dua kumpulan, huruf A–D). */
  fixedOrder?: boolean
  jawiChoices?: boolean
  answer: string
  solution: string
}

// ---------------------------------------------------------------------------
// Frasa arahan yang hanya wujud dalam Ulang Kaji (turut dirakam sebagai klip)
// ---------------------------------------------------------------------------
const SAY_WORD = 'Pilih perkataan yang betul.'
const SAY_GAP = 'Cari suku kata yang hilang.'
const SAY_JAWI = 'Pilih tulisan Jawi yang betul.'
export const REVIEW_PHRASES = [SAY_WORD, SAY_GAP, SAY_JAWI]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Jawapan + pengganggu unik daripada kolam. */
function withDistractors(answer: string, pool: string[], count: number): string[] {
  return [answer, ...shuffle([...new Set(pool)].filter((x) => x !== answer)).slice(0, count - 1)]
}

export function subjectLabel(id: string): string {
  const fixed: Record<string, string> = {
    matematik: '🧮 Matematik',
    membaca: '📖 Membaca',
    menulis: '✏️ Menulis',
    sains: '🔬 Sains',
    jawi: '✍️ Jawi',
  }
  const mod = SUBJECT_MODULES.find((m) => m.id === id)
  return fixed[id] ?? (mod ? `${mod.emoji} ${mod.title}` : '')
}

// ---------------------------------------------------------------------------
// Penukar bagi setiap subjek
// ---------------------------------------------------------------------------
export function fromMath(q: Question): ReviewItem {
  return {
    key: `matematik:${q.speak}|${q.prompt}|${JSON.stringify(q.visual)}|${q.answer}`,
    subject: 'matematik',
    level: 1,
    prompt: q.prompt,
    speak: q.speak,
    speakParts: q.speakParts,
    body: { kind: 'visual', visual: q.visual },
    choices: q.choices,
    answer: q.answer,
    solution: q.solution,
  }
}

function wordItem(word: ReadingWord, level: number, choices: string[]): ReviewItem {
  return {
    key: `membaca:kata:${word.word}`,
    subject: 'membaca',
    level,
    prompt: 'Pilih perkataan yang betul:',
    speak: SAY_WORD,
    body: { kind: 'picture', image: word.image },
    choices,
    answer: word.word,
    solution: `Perkataan yang betul ialah "${word.word}".`,
  }
}

export function fromReading(q: ReadingQuestion, level: number): ReviewItem {
  switch (q.kind) {
    case 'pilih':
      return wordItem(q.word, level, q.choices)
    case 'susun': {
      // Susun suku kata diulang sebagai "pilih perkataan" bagi gambar yang sama.
      const words = READING_LEVELS.find((l) => l.level === level)?.words ?? []
      return wordItem(q.word, level, withDistractors(q.word.word, words.map((w) => w.word), 3))
    }
    case 'hilang':
      return {
        key: `membaca:hilang:${q.word.word}:${q.missingIndex}`,
        subject: 'membaca',
        level,
        prompt: 'Cari suku kata yang hilang:',
        speak: SAY_GAP,
        body: { kind: 'gap', image: q.word.image, syllables: q.word.syllables, missing: q.missingIndex },
        choices: q.choices,
        answer: q.word.syllables[q.missingIndex],
        solution: `Suku kata yang betul ialah "${q.word.syllables[q.missingIndex]}" — perkataan penuh "${q.word.word}".`,
      }
    case 'dengar':
      return {
        key: `membaca:dengar:${q.syllable}`,
        subject: 'membaca',
        level,
        prompt: 'Dengar, kemudian pilih suku kata yang betul',
        speak: q.syllable,
        body: { kind: 'listen' },
        choices: q.choices,
        answer: q.syllable,
        solution: `Bunyi tadi ialah "${q.syllable}".`,
      }
    case 'kefahaman': {
      const pq = q.passage.questions[q.qIndex]
      return {
        key: `membaca:petikan:${q.passage.sentences[0]}#${pq.q}`,
        subject: 'membaca',
        level,
        prompt: pq.q,
        speak: `${q.passage.sentences.join(' ')} ${pq.q}`,
        body: { kind: 'passage', image: q.passage.image, sentences: q.passage.sentences },
        choices: pq.choices,
        answer: pq.answer,
        solution: `Jawapan yang betul ialah "${pq.answer}".`,
      }
    }
  }
}

export function fromScience(q: ScienceQuestion, level: number): ReviewItem {
  const base = { subject: 'sains', level, prompt: q.prompt, speak: q.speak, solution: q.solution }
  if (q.kind === 'label') {
    const letterOf = shuffle(['A', 'B', 'C', 'D', 'E'].slice(0, q.parts.length))
    return {
      ...base,
      key: `sains:label:${q.subject}|${q.prompt}|${q.parts[q.targetIndex].label}`,
      body: { kind: 'label', q, letterOf },
      choices: [...letterOf].sort(),
      fixedOrder: true,
      answer: letterOf[q.targetIndex],
    }
  }
  const key = `sains:${q.kind}:${q.prompt}|${q.image}|${q.answer}`
  if (q.kind === 'sort') {
    return { ...base, key, body: { kind: 'picture', image: q.image, caption: q.itemLabel }, choices: q.bins, fixedOrder: true, answer: q.answer }
  }
  return {
    ...base,
    key,
    // Gambar disembunyikan jika ia salah satu pilihan (elak bocor jawapan).
    body: { kind: 'picture', image: q.choices.includes(q.image) ? undefined : q.image },
    choices: q.choices,
    answer: q.answer,
  }
}

export function fromJawi(q: JawiQuestion, level: number): ReviewItem {
  const base = { subject: 'jawi', level, prompt: q.prompt, speak: q.speak, answer: q.answer, solution: q.solution }
  switch (q.kind) {
    case 'padan':
      return { ...base, key: `jawi:padan:${q.rumi}|${q.answer}`, body: { kind: 'picture', glyph: q.rumi }, choices: q.choices, jawiChoices: true }
    case 'dengar':
      return { ...base, key: `jawi:dengar:${q.speak}|${q.answer}`, body: { kind: 'listen' }, choices: q.choices, jawiChoices: true }
    case 'pilih':
      return { ...base, key: `jawi:pilih:${q.image}|${q.answer}`, body: { kind: 'picture', image: q.image }, choices: q.choices, jawiChoices: true }
    case 'asing':
      return {
        ...base,
        key: `jawi:asing:${q.letter}|${q.answer}`,
        body: { kind: 'picture', glyph: q.letter, glyphClass: 'jawi', caption: q.rumi },
        choices: q.bins,
        fixedOrder: true,
      }
    case 'sambung': {
      // Bina perkataan diulang sebagai "pilih tulisan yang betul".
      const others = (JAWI_UNITS.find((u) => u.level === level)?.questions ?? []).flatMap((o) =>
        o.kind === 'sambung' ? [o.answer] : [],
      )
      return {
        ...base,
        key: `jawi:sambung:${q.rumiMeaning}|${q.answer}`,
        prompt: `Pilih tulisan Jawi untuk "${q.rumiMeaning}".`,
        speak: SAY_JAWI,
        body: { kind: 'picture', image: q.image, caption: q.rumiMeaning },
        choices: withDistractors(q.answer, others, 4),
        jawiChoices: true,
      }
    }
  }
}

export function fromSubject(mod: SubjectModule, q: SubjectQuestion, level: number): ReviewItem {
  const detail = q.kind === 'dengar' ? JSON.stringify(q.sound) : q.kind === 'sort' ? q.itemLabel : `${q.image ?? ''}${q.glyph ?? ''}`
  const body: ReviewBody =
    q.kind === 'dengar'
      ? { kind: 'sound', notes: q.sound }
      : q.kind === 'sort'
        ? { kind: 'picture', image: q.image, caption: q.itemLabel }
        : { kind: 'picture', image: q.image, glyph: q.glyph, glyphClass: mod.glyphClass }
  return {
    key: `${mod.id}:${q.prompt}|${detail}|${q.answer}`,
    subject: mod.id,
    level,
    lang: mod.lang === 'en' ? 'en' : undefined,
    prompt: q.prompt,
    hint: q.hint,
    speak: q.speak,
    body,
    choices: q.kind === 'sort' ? q.bins : q.choices,
    fixedOrder: q.kind === 'sort',
    answer: q.answer,
    solution: q.solution,
  }
}

export function fromWriting(item: WritingItem, level: number): ReviewItem {
  return {
    key: `menulis:${item.id}`,
    subject: 'menulis',
    level,
    prompt: item.title,
    hint: 'Tulis dengan jari kamu',
    speak: item.speak,
    body: { kind: 'trace', itemId: item.id },
    choices: [],
    answer: '',
    solution: 'Ikut garisan perlahan-lahan, mula di titik hijau.',
  }
}

export function findWriting(itemId: string) {
  for (const unit of WRITING_UNITS) {
    const item = unit.items.find((i) => i.id === itemId)
    if (item) return { unit, item }
  }
  return undefined
}

// ---------------------------------------------------------------------------
// Kolam soalan tetap (semua subjek kecuali Matematik, yang dijana)
// ---------------------------------------------------------------------------
let pool: Map<string, ReviewItem> | null = null

export function reviewPool(): Map<string, ReviewItem> {
  if (pool) return pool
  const items: ReviewItem[] = []
  for (const l of READING_LEVELS) {
    const chart = l.syllableChart?.flat() ?? []
    for (const syllable of chart) {
      items.push(fromReading({ kind: 'dengar', syllable, choices: withDistractors(syllable, chart, 4) }, l.level))
    }
    const syllables = l.words.flatMap((w) => w.syllables)
    for (const word of l.words) {
      items.push(fromReading({ kind: 'pilih', word, choices: withDistractors(word.word, l.words.map((w) => w.word), 3) }, l.level))
      if (word.syllables.length < 2) continue
      word.syllables.forEach((s, missingIndex) =>
        items.push(fromReading({ kind: 'hilang', word, missingIndex, choices: withDistractors(s, syllables, 4) }, l.level)),
      )
    }
    for (const passage of l.passages ?? []) {
      passage.questions.forEach((_, qIndex) => items.push(fromReading({ kind: 'kefahaman', passage, qIndex }, l.level)))
    }
  }
  for (const u of SCIENCE_UNITS) for (const q of u.questions) items.push(fromScience(q, u.level))
  for (const u of JAWI_UNITS) for (const q of u.questions) items.push(fromJawi(q, u.level))
  for (const m of SUBJECT_MODULES) for (const u of m.units) for (const q of u.questions) items.push(fromSubject(m, q, u.level))
  for (const u of WRITING_UNITS) for (const i of u.items) items.push(fromWriting(i, u.level))
  pool = new Map(items.map((i) => [i.key, i]))
  return pool
}

// ---------------------------------------------------------------------------
// Tarikh & kemajuan harian
// ---------------------------------------------------------------------------
/** Tarikh tempatan YYYY-MM-DD (bukan UTC, supaya hari bertukar pada tengah malam di sini). */
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function yesterdayKey(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return dayKey(d)
}

const EMPTY: ReviewState = { mistakes: [], lastDay: null, streak: 0 }
const stateOf = (p: Profile): ReviewState => p.review ?? EMPTY

const isDue = (m: ReviewState['mistakes'][number], today: string) => !(m.hits > 0 && m.last === today)

export function reviewSummary(p: Profile): { doneToday: boolean; streak: number; due: number } {
  const s = stateOf(p)
  const today = dayKey()
  return {
    doneToday: s.lastDay === today,
    streak: s.lastDay === today || s.lastDay === yesterdayKey() ? s.streak : 0,
    due: s.mistakes.filter((m) => isDue(m, today)).length,
  }
}

/** Tandakan ulang kaji hari ini siap dan kemas kini bilangan hari berturut-turut. */
export function completeReviewDay(p: Profile): ReviewState {
  const s = stateOf(p)
  const today = dayKey()
  if (s.lastDay === today) return s
  return { ...s, lastDay: today, streak: s.lastDay === yesterdayKey() ? s.streak + 1 : 1 }
}

/** Simpan jawapan: silap → masuk senarai; betul → hanya mengubah soalan yang pernah silap. */
export function recordAnswer(p: Profile, item: ReviewItem, right: boolean): Profile {
  const s = stateOf(p)
  const old = s.mistakes.find((m) => m.item.key === item.key)
  if (right && !old) return p
  const rest = s.mistakes.filter((m) => m !== old)
  const hits = right ? (old?.hits ?? 0) + 1 : 0
  const mistakes = hits >= HITS_TO_MASTER ? rest : [...rest, { item, hits, last: dayKey() }].slice(-MAX_STORED)
  return { ...p, review: { ...s, mistakes } }
}

// ---------------------------------------------------------------------------
// Bina satu sesi
// ---------------------------------------------------------------------------
/**
 * Subjek yang tidak diambil oleh semua murid (Islam / Moral / Jawi) hanya
 * dimasukkan jika murid pernah bermain modul itu.
 */
const OPT_IN = new Set(['islam', 'moral', 'jawi'])

export interface ReviewSessionItem extends ReviewItem {
  /** Soalan ini pernah dijawab salah. */
  retry: boolean
}

export function buildReviewSession(p: Profile): ReviewSessionItem[] {
  const today = dayKey()
  const all = reviewPool()
  const { mistakes } = stateOf(p)
  const plays = (id: string) => (p.progress[id] ?? 0) > 0 || mistakes.some((m) => m.item.subject === id)

  // Senarai silap sudah tersusun daripada yang paling lama.
  const due = mistakes
    .filter((m) => isDue(m, today))
    .map((m) => all.get(m.item.key) ?? m.item)
    .filter((i) => i.body.kind !== 'trace' || findWriting(i.body.itemId))
    // Surihan mengambil masa lebih lama — paling banyak satu bagi setiap sesi.
    .filter((i, n, arr) => i.body.kind !== 'trace' || arr.findIndex((x) => x.body.kind === 'trace') === n)
    .slice(0, MAX_MISTAKES_PER_SESSION)

  const used = new Set(mistakes.map((m) => m.item.key))
  const fresh: ReviewItem[] = []
  const bySubject = new Map<string, ReviewItem[]>()
  for (const item of all.values()) {
    if (used.has(item.key) || (OPT_IN.has(item.subject) && !plays(item.subject))) continue
    if (item.body.kind === 'trace' && findWriting(item.body.itemId)?.unit.jawi && !plays('jawi')) continue
    // Murid yang baru bermula hanya mendapat unit awal.
    if (item.level > 2 && (p.progress[item.subject] ?? 0) < 10) continue
    const list = bySubject.get(item.subject)
    if (list) list.push(item)
    else bySubject.set(item.subject, [item])
  }

  const takeFrom = (subject: string) => {
    if (subject === 'matematik') {
      for (let i = 0; i < 20; i++) {
        const q = fromMath(generateRandomQuestion())
        if (used.has(q.key)) continue
        used.add(q.key)
        fresh.push(q)
        return
      }
      return
    }
    const list = bySubject.get(subject)
    if (!list?.length) return
    const [item] = list.splice(Math.floor(Math.random() * list.length), 1)
    fresh.push(item)
  }

  // Satu soalan bagi setiap subjek secara bergilir.
  const hasTrace = due.some((i) => i.body.kind === 'trace')
  const need = REVIEW_COUNT - due.length
  const subjects = ['matematik', ...bySubject.keys()]
  for (let round = 0; fresh.length < need && round < REVIEW_COUNT; round++) {
    for (const s of shuffle(subjects)) {
      if (fresh.length >= need) break
      if (s === 'menulis' && (hasTrace || round > 0)) continue
      takeFrom(s)
    }
  }

  return shuffle([...due.map((i) => ({ ...i, retry: true })), ...fresh.map((i) => ({ ...i, retry: false }))]).map((i) =>
    i.fixedOrder ? i : { ...i, choices: shuffle(i.choices) },
  )
}
