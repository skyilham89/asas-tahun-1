// Bantuan selepas jawapan salah: petua untuk cubaan kedua dan penjelasan yang
// dibaca kuat. Semua subjek melalui `ReviewItem`, jadi satu fail ini cukup.
import { useEffect, useState } from 'react'
import type { ReviewItem } from './review'
import { autoPlay, speak, speakEnglish } from './audio'
import { hasArabic, sayable } from './sayable'

export interface Hint {
  /** Dipaparkan pada skrin. */
  text: string
  /** Dibaca selepas petua (cth nama gambar) — tidak dipaparkan supaya jawapan tidak bocor. */
  then?: string
  lang?: 'en'
}

export const TRY_AGAIN = 'Hampir! Cuba sekali lagi.'
const TRY_AGAIN_EN = 'Almost! Try again.'

const HINTS = {
  add: 'Kira semua gambar satu demi satu.',
  subtract: 'Ketik gambar untuk membuangnya, kemudian kira yang tinggal.',
  clock: 'Lihat jarum pendek dahulu. Jarum itu menunjukkan jam.',
  money: 'Campur nilai syiling satu demi satu.',
  sides: 'Lihat bentuk itu betul-betul. Ada berapa sisi?',
  solid: 'Fikirkan benda di rumah yang sama bentuknya.',
  sequence: 'Sebut nombor ikut turutan, perlahan-lahan.',
  fraction: 'Kira semua bahagian pada bentuk itu.',
  pencil: 'Lihat hujung setiap pensel.',
  glass: 'Lihat paras air dalam setiap gelas.',
  chart: 'Kira gambar dalam setiap baris.',
  tens: 'Fikirkan puluh dan sa.',
  word: 'Dengar nama gambar ini.',
  gap: 'Dengar perkataan penuh.',
  listen: 'Dengar sekali lagi.',
  passage: 'Baca ayat itu sekali lagi. Jawapannya ada di situ.',
  label: 'Cari bahagian itu pada gambar, kemudian lihat hurufnya.',
  letter: 'Lihat bentuk huruf dan kira titiknya.',
  picture: 'Sebut nama gambar itu. Apakah bunyi pertamanya?',
  build: 'Mula dengan bunyi pertama perkataan itu.',
  sound: 'Dengar bunyi itu sekali lagi.',
  question: 'Dengar soalan sekali lagi, kemudian fikir.',
}
const HINT_EN = 'Listen to the question again.'

const SOLIDS = ['kubus', 'kuboid', 'sfera', 'kon', 'silinder', 'piramid', 'prisma']

/** Dua pilihan sahaja: selepas satu dibuang, jawapannya sudah nyata — terus jelaskan. */
export function canTryAgain(item: ReviewItem): boolean {
  return item.choices.length > 2
}

export function hintFor(item: ReviewItem): Hint {
  if (item.lang === 'en') return { text: HINT_EN, then: item.speak, lang: 'en' }
  const { body } = item
  switch (body.kind) {
    case 'visual': {
      const v = body.visual
      switch (v.kind) {
        case 'items':
          return { text: v.op === '+' ? HINTS.add : HINTS.subtract }
        case 'clock':
          return { text: HINTS.clock }
        case 'money':
          return { text: HINTS.money }
        case 'shape':
          return { text: SOLIDS.includes(v.shape) ? HINTS.solid : HINTS.sides }
        case 'sequence':
          return { text: HINTS.sequence }
        case 'fraction':
          return { text: HINTS.fraction }
        case 'bars':
          return { text: v.variant === 'pencil' ? HINTS.pencil : HINTS.glass }
        case 'pictograph':
          return { text: HINTS.chart }
        case 'none':
          return { text: HINTS.tens }
      }
      break
    }
    case 'gap':
      return { text: HINTS.gap, then: body.syllables.join('') }
    case 'listen':
      return { text: HINTS.listen, then: item.speak }
    case 'passage':
      return { text: HINTS.passage }
    case 'label':
      return { text: HINTS.label }
    case 'sound':
      return { text: HINTS.sound }
  }
  if (item.subject === 'membaca') return { text: HINTS.word, then: item.answer }
  if (item.key.startsWith('jawi:padan')) return { text: HINTS.letter }
  if (item.key.startsWith('jawi:sambung')) return { text: HINTS.build }
  if (item.key.startsWith('jawi:pilih')) return { text: HINTS.picture }
  return { text: HINTS.question, then: item.speak }
}

export function sayHint(h: Hint) {
  if (h.lang === 'en') {
    speakEnglish(`${TRY_AGAIN_EN} ${h.text}`)
    return
  }
  const parts = [TRY_AGAIN, h.text, ...(h.then ? [h.then] : [])]
  speak(parts.join(' '), parts)
}

// ---------------------------------------------------------------------------
// Penjelasan jawapan
// ---------------------------------------------------------------------------
const ANSWER_IS = 'Jawapan yang betul ialah'
const WORD_IS = 'Perkataan yang betul ialah'
const SYLLABLE_IS = 'Suku kata yang betul ialah'
const SOUND_IS = 'Bunyi tadi ialah'
const SEE_GREEN = 'Lihat jawapan yang berwarna hijau.'

const FRACTIONS: Record<string, string> = { '1/2': 'satu perdua', '1/3': 'satu pertiga', '1/4': 'satu perempat' }

/** Jawapan pendek sebagai sebutan: "RM1.05" → "1 ringgit 5 sen". */
export function sayAnswer(answer: string): string {
  const rm = /^RM(\d+)(?:\.(\d\d))?$/.exec(answer)
  if (rm) return `${rm[1]} ringgit${rm[2] ? ` ${Number(rm[2])} sen` : ''}`
  return FRACTIONS[answer] ?? sayable(answer)
}

export function saySolution(item: ReviewItem): { text: string; parts?: string[] } {
  if (item.lang === 'en') return { text: sayable(item.solution, 'en') }
  const { body, answer } = item
  if (item.subject === 'membaca') {
    const parts =
      body.kind === 'gap'
        ? [SYLLABLE_IS, answer, body.syllables.join('')]
        : [body.kind === 'listen' ? SOUND_IS : body.kind === 'passage' ? ANSWER_IS : WORD_IS, answer]
    return { text: parts.join(' '), parts }
  }
  const text = sayable(item.solution)
  // "bi = بي" tiada apa yang boleh disebut selepas huruf Jawi dibuang.
  if (item.subject === 'jawi' && hasArabic(item.solution) && (item.solution.includes('=') || text.split(' ').length < 3)) {
    return { text: SEE_GREEN }
  }
  // Matematik dijana: digubah daripada klip jika ayat penuh tidak dirakam.
  return { text, parts: item.subject === 'matematik' ? [ANSWER_IS, sayAnswer(answer)] : undefined }
}

export function playSolution(item: ReviewItem) {
  const { text, parts } = saySolution(item)
  if (item.lang === 'en') speakEnglish(text)
  else speak(text, parts)
}

/** Frasa tetap untuk dirakam (lihat scripts/_collect-entry.ts). */
export const COACH_PHRASES = [TRY_AGAIN, ...Object.values(HINTS), ANSWER_IS, WORD_IS, SYLLABLE_IS, SOUND_IS, SEE_GREEN]
export const COACH_PHRASES_EN = [`${TRY_AGAIN_EN} ${HINT_EN}`]

// ---------------------------------------------------------------------------
/**
 * Cubaan kedua bagi satu soalan. `offer` dipanggil pada jawapan salah pertama;
 * keadaan dibuang sendiri apabila `questionKey` bertukar.
 */
export function useSecondTry(questionKey: unknown, answering: boolean) {
  const [state, setState] = useState<{ key: unknown; choice: string; hint: Hint } | null>(null)
  const now = state && state.key === questionKey ? state : null
  const hint = now?.hint ?? null

  // Tunggu nada "salah" tamat sebelum membaca petua.
  useEffect(() => {
    if (!hint || !answering) return
    const t = setTimeout(() => autoPlay(() => sayHint(hint)), 600)
    return () => clearTimeout(t)
  }, [hint, answering])

  return {
    /** Pilihan yang sudah dicuba; '' bagi aktiviti menyusun; null jika belum silap. */
    tried: now ? now.choice : null,
    hint,
    offer: (item: ReviewItem, choice = '') => setState({ key: questionKey, choice, hint: hintFor(item) }),
  }
}
