// Enumerator teks sebutan (dibundel oleh esbuild, diimport oleh collect-phrases.mjs).
// Mengimport DATA SEBENAR app supaya liputan klip audio sentiasa jujur & menyeluruh,
// bukan bergantung pada imbasan regex yang rapuh.

import { JAWI_UNITS } from '../src/data/jawi'
import { SCIENCE_UNITS } from '../src/data/science'
import { READING_LEVELS } from '../src/data/reading'
import { SUBJECT_MODULES } from '../src/data/subjects'
import { WRITING_HINT, WRITING_PRAISE, WRITING_UNITS } from '../src/data/writing'
import { REVIEW_PHRASES, reviewPool } from '../src/lib/review'
import { COACH_PHRASES, COACH_PHRASES_EN, sayAnswer, saySolution } from '../src/lib/coach'
import { MENU_PHRASES, sayTopic } from '../src/lib/menuSpeech'
import { sayable } from '../src/lib/sayable'
import { LESSON_DONE, SET_DONE } from '../src/components/Lesson'
import { TOPICS } from '../src/data/topics'
import { DATA_SETS, measureSolutions, SHAPES_2D, SHAPES_3D } from '../src/lib/questionGenerator'

export interface Phrase {
  text: string
  module: string
}

export function collectPhrases(): {
  phrases: Phrase[]
  englishPhrases: string[]
  syllables: string[]
  bandingCombos: number
} {
  const out: Phrase[] = []
  const add = (text: string, module: string) => {
    const t = (text || '').trim()
    if (t) out.push({ text: t, module })
  }

  // --- JAWI: card.speak + question.speak ---
  for (const unit of JAWI_UNITS) {
    for (const c of unit.learn) add(c.speak, 'jawi')
    for (const q of unit.questions) if ('speak' in q && q.speak) add(q.speak, 'jawi')
  }

  // --- SAINS: learn `${title}. ${desc}` + question.speak ---
  for (const unit of SCIENCE_UNITS) {
    for (const c of unit.learn) add(`${c.title}. ${c.desc}`, 'sains')
    for (const q of unit.questions) if ('speak' in q && q.speak) add(q.speak, 'sains')
  }

  // --- MODUL SUBJEK GENERIK (Islam, Moral, Kesihatan, Seni, Muzik) ---
  // Modul Inggeris dilangkau: ia dibaca dengan suara Inggeris peranti, bukan klip Melayu.
  for (const mod of SUBJECT_MODULES) {
    if (mod.lang !== 'ms') continue
    for (const unit of mod.units) {
      for (const c of unit.learn) add(c.speak ?? `${c.title}. ${c.desc}`, mod.id)
      for (const q of unit.questions) add(q.speak, mod.id)
    }
  }

  // --- MENULIS ---
  for (const unit of WRITING_UNITS) for (const it of unit.items) add(it.speak, 'menulis')
  add(WRITING_HINT, 'menulis')
  add(WRITING_PRAISE, 'menulis')

  // --- ULANG KAJI (arahan tambahan; soalan lain guna klip subjek asal) ---
  for (const p of REVIEW_PHRASES) add(p, 'ulangkaji')

  // --- MENU: nama subjek, tajuk dan unit ---
  for (const p of MENU_PHRASES) add(p, 'menu')
  for (const t of TOPICS) add(sayTopic(t), 'menu')
  for (const units of [READING_LEVELS, SCIENCE_UNITS, JAWI_UNITS, WRITING_UNITS]) for (const u of units) add(sayable(u.subtitle), 'menu')
  for (const m of SUBJECT_MODULES) if (m.lang === 'ms') for (const u of m.units) add(sayable(u.subtitle), 'menu')

  // --- BANTUAN: petua, penjelasan jawapan dan penghujung set ---
  for (const p of [...COACH_PHRASES, SET_DONE, LESSON_DONE]) add(p, 'bantuan')
  for (const item of reviewPool().values()) {
    if (item.lang === 'en' || item.subject === 'menulis') continue
    const { text, parts } = saySolution(item)
    for (const p of parts ?? [text]) add(p, 'bantuan')
  }
  // Jawapan Matematik (nombor 0–100 sudah dirakam di bawah).
  for (let sen = 10; sen <= 200; sen += 5) add(sayAnswer(sen >= 100 ? `RM${sen % 100 ? (sen / 100).toFixed(2) : sen / 100}` : `${sen} sen`), 'bantuan')
  for (let h = 1; h <= 12; h++) for (const m of ['', ' suku', ' setengah', ' tiga suku']) add(`Pukul ${h}${m}`, 'bantuan')
  for (const s of [...SHAPES_2D, ...SHAPES_3D]) add(s.name, 'bantuan')
  for (const f of ['1/2', '1/3', '1/4']) add(sayAnswer(f), 'bantuan')
  for (const set of DATA_SETS) for (const it of set.items) add(it.label, 'bantuan')
  for (const p of measureSolutions()) add(sayable(p), 'bantuan')

  // --- MEMBACA ---
  for (const lvl of READING_LEVELS) {
    // Peringkat 1: carta suku kata (setiap petak boleh ditekan)
    if (lvl.syllableChart) for (const syl of lvl.syllableChart.flat()) add(syl, 'membaca')
    // Peringkat 2–4: perkataan + setiap suku kata (ketik untuk dengar)
    for (const w of lvl.words) {
      add(w.word, 'membaca')
      for (const syl of w.syllables) add(syl, 'membaca')
    }
    // Peringkat 5: petikan penuh + kefahaman (petikan + soalan)
    if (lvl.passages) {
      for (const p of lvl.passages) {
        const full = p.sentences.join(' ')
        add(full, 'membaca')
        for (const qq of p.questions) add(`${full} ${qq.q}`, 'membaca')
      }
    }
  }

  // --- MATEMATIK (template questionGenerator.ts; nombor TERHAD sahaja) ---
  // Statik
  add('Berapakah jumlah semua wang syiling ini?', 'matematik')
  add('Lihat muka jam. Pukul berapakah ini?', 'matematik')
  add('Apakah nama bentuk ini?', 'matematik')
  // Tertib (statik, tiada nombor dalam sebutan)
  add('Bilang secara tertib menaik. Nombor manakah yang hilang?', 'matematik')
  add('Bilang secara tertib menurun. Nombor manakah yang hilang?', 'matematik')
  // Cerakin: tens 10..90, ones 1..9  → total 11..99 (unik)
  for (let tens = 10; tens <= 90; tens += 10) {
    for (let ones = 1; ones <= 9; ones++) {
      const total = tens + ones
      add(`Cerakinkan nombor ${total}. ${total} sama dengan ${tens} tambah berapa?`, 'matematik')
      add(`Cerakinkan nombor ${total}. ${total} sama dengan berapa tambah ${ones}?`, 'matematik')
    }
  }
  // Tambah: a 1..9, bb 1..(10-a)
  for (let a = 1; a <= 9; a++) {
    for (let bb = 1; bb <= 10 - a; bb++) {
      add(`${a} tambah ${bb} sama dengan berapa?`, 'matematik')
    }
  }
  // Tolak: a 3..10, b 1..(a-1)
  for (let a = 3; a <= 10; a++) {
    for (let b = 1; b <= a - 1; b++) {
      add(`${a} tolak ${b} sama dengan berapa?`, 'matematik')
    }
  }

  // Banding: `Nombor mana lebih besar/kecil? {a} atau {b}?` dengan a,b ∈ 1..100.
  // ~2 × 100 × 99 = 19 800 ayat penuh — terlalu banyak untuk pra-rakam. Jadi kita
  // GUBAH daripada serpihan: ayat awalan + nombor + "atau" + nombor (lihat speak()).
  // gTTS(ms) menyebut digit sebagai perkataan Melayu (cth "45" → "empat puluh lima"),
  // jadi klip nombor boleh dikunci terus dengan digit.
  add('Nombor mana lebih besar?', 'matematik')
  add('Nombor mana lebih kecil?', 'matematik')
  add('atau', 'matematik')
  for (let n = 0; n <= 100; n++) add(String(n), 'matematik')
  const bandingCombos = 2 * 100 * 99

  // Pecahan
  add('Berapakah pecahan bahagian yang berwarna?', 'matematik')
  add('Bentuk ini dibahagi kepada berapa bahagian sama besar?', 'matematik')
  for (const parts of [2, 4]) add(`Bentuk ini ada ${parts} bahagian. Berapa bahagian ialah separuh?`, 'matematik')
  // Ukuran & sukatan
  for (const w of ['panjang', 'pendek']) add(`Pensel mana paling ${w}?`, 'matematik')
  for (const w of ['banyak', 'sedikit']) add(`Gelas mana berisi air paling ${w}?`, 'matematik')
  for (const w of ['berat', 'ringan']) add(`Yang mana lebih ${w}?`, 'matematik')
  // Pengurusan data (piktograf)
  for (const set of DATA_SETS) for (const it of set.items) add(`Berapa banyak ${it.label.toLowerCase()}?`, 'matematik')
  for (const w of ['banyak', 'sedikit']) add(`Yang mana paling ${w}?`, 'matematik')

  // --- ENGLISH: dijana dengan suara Inggeris (manifest berasingan) ---
  const englishPhrases: string[] = []
  for (const mod of SUBJECT_MODULES) {
    if (mod.lang !== 'en') continue
    for (const unit of mod.units) {
      for (const c of unit.learn) englishPhrases.push((c.speak ?? `${c.title}. ${c.desc}`).trim())
      for (const q of unit.questions) englishPhrases.push(q.speak.trim(), sayable(q.solution, 'en'))
      englishPhrases.push(sayable(unit.subtitle, 'en'))
    }
  }
  englishPhrases.push(...COACH_PHRASES_EN)

  // --- SUKU KATA: dijana dengan gTTS (suara neural bergegar pada bunyi sependek ini) ---
  const syllables = new Set<string>()
  for (const lvl of READING_LEVELS) {
    if (lvl.syllableChart) for (const syl of lvl.syllableChart.flat()) syllables.add(syl.trim())
    for (const w of lvl.words) for (const syl of w.syllables) syllables.add(syl.trim())
  }
  // Bunyi huruf dalam aktiviti "dengar" Jawi (cth "ba", "nga") — satu suku kata.
  for (const unit of JAWI_UNITS) {
    for (const q of unit.questions) if (q.kind === 'dengar' && !q.speak.includes(' ')) syllables.add(q.speak.trim())
  }

  return {
    phrases: out,
    englishPhrases: [...new Set(englishPhrases)].sort(),
    syllables: [...syllables].sort(),
    bandingCombos,
  }
}
