// Enjin "subjek" generik — satu set skrin (Unit → Belajar / Kuiz) yang dipacu
// sepenuhnya oleh data. Untuk menambah mata pelajaran baharu, cukup tulis satu
// fail data yang mengeksport `SubjectModule` dan daftarkannya dalam index.ts.

import type { Badge, DuoColor } from '../../types'
import type { Note } from '../../lib/audio'

/** Bahasa bacaan kuat: 'ms' guna klip/suara Melayu, 'en' guna suara Inggeris. */
export type SubjectLang = 'ms' | 'en'

/** Satu kad dalam Mod Belajar. */
export interface SubjectCard {
  emoji: string
  title: string
  desc: string
  /** Teks besar pilihan (cth huruf hijaiyah) — dipapar dengan `glyphClass` modul. */
  glyph?: string
  /** Teks dibaca kuat; lalai `${title}. ${desc}`. */
  speak?: string
  /** Bunyi contoh (Muzik). */
  sound?: Note[]
}

interface QuestionBase {
  /** Arahan dipapar besar. */
  prompt: string
  /** Terjemahan/petunjuk kecil di bawah arahan (cth BM untuk soalan Inggeris). */
  hint?: string
  /** Teks dibaca kuat secara automatik. */
  speak: string
  /** Penjelasan ditunjuk bila jawapan salah. */
  solution: string
}

export type SubjectQuestion =
  /** Pilih satu jawapan daripada 2–4 pilihan. */
  | (QuestionBase & {
      kind: 'pilih'
      image?: string
      glyph?: string
      choices: string[]
      answer: string
    })
  /** Kelaskan satu benda ke dalam salah satu daripada dua kumpulan. */
  | (QuestionBase & {
      kind: 'sort'
      image: string
      itemLabel: string
      bins: [string, string]
      answer: string
    })
  /** Dengar bunyi, kemudian pilih jawapan (Muzik). */
  | (QuestionBase & {
      kind: 'dengar'
      sound: Note[]
      choices: string[]
      answer: string
    })

export interface SubjectUnit {
  level: number
  title: string
  subtitle: string
  emoji: string
  color: DuoColor
  learn: SubjectCard[]
  questions: SubjectQuestion[]
}

export interface SubjectModule {
  /** Kunci unik — juga kunci kemajuan dalam profil. */
  id: string
  title: string
  emoji: string
  /** Satu baris ringkas di kad kategori. */
  tagline: string
  color: DuoColor
  lang: SubjectLang
  /** Kelas CSS untuk `glyph` (cth 'jawi' untuk tulisan Arab). */
  glyphClass?: string
  badge: Badge
  units: SubjectUnit[]
}
