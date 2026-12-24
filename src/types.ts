import type { ReviewItem } from './lib/review'
import type { Activity } from './lib/activity'

export type TopicId =
  | 'nombor'
  | 'tambah-tolak'
  | 'wang'
  | 'masa'
  | 'bentuk'
  | 'pecahan'
  | 'ukuran'
  | 'data'

/** Duolingo-style solid colour name — maps to a `duo-*` button variant. */
export type DuoColor = 'green' | 'blue' | 'orange' | 'red' | 'purple'

export interface Topic {
  id: TopicId
  title: string
  subtitle: string
  emoji: string
  /** Tailwind gradient classes for the topic card */
  gradient: string
  /** Solid Duolingo-style colour for the lesson tile */
  color: DuoColor
  badge: Badge
}

export interface Badge {
  id: string
  name: string
  emoji: string
  /** Betul berturut-turut / jumlah betul diperlukan untuk buka lencana */
  requiredCorrect: number
}

/** What picture to draw above a question, if any. */
export type QuestionVisual =
  | { kind: 'none' }
  | { kind: 'items'; emoji: string; groups: number[]; op: '+' | '-' }
  | { kind: 'clock'; hour: number; minute: number }
  | { kind: 'shape'; shape: ShapeKind }
  | { kind: 'money'; coins: MoneyPiece[] }
  | { kind: 'sequence'; numbers: (number | null)[] }
  /** Bentuk dibahagi `parts` bahagian sama besar; `shaded` bahagian berwarna. */
  | { kind: 'fraction'; shape: 'circle' | 'rect'; parts: number; shaded: number }
  /** Banding panjang (pensel mendatar) atau isi padu (gelas menegak); nilai 1–10. */
  | { kind: 'bars'; variant: 'pencil' | 'glass'; bars: { label: string; value: number }[] }
  /** Piktograf ringkas — satu baris emoji bagi setiap kategori. */
  | { kind: 'pictograph'; rows: { emoji: string; label: string; count: number }[] }

export type ShapeKind =
  | 'bulatan'
  | 'segi-empat'
  | 'segi-tiga'
  | 'segi-empat-tepat'
  | 'bujur'
  | 'segi-lima'
  | 'segi-enam'
  | 'bintang'
  | 'kubus'
  | 'kuboid'
  | 'sfera'
  | 'kon'
  | 'silinder'
  | 'piramid'
  | 'prisma'

/** A coin/note value in sen (so RM1 = 100). */
export interface MoneyPiece {
  sen: number
  label: string
}

export interface Question {
  topicId: TopicId
  /** Bacaan teks soalan (dipaparkan besar). */
  prompt: string
  /** Teks untuk dibaca kuat oleh Text-to-Speech. */
  speak: string
  /**
   * Pilihan: senarai serpihan teks untuk DIGUBAH daripada klip audio pra-rakam
   * (dimainkan berturutan). Digunakan apabila ayat penuh terlalu banyak variasi
   * untuk dirakam (cth banding nombor rawak). Setiap serpihan mesti ada klipnya.
   */
  speakParts?: string[]
  visual: QuestionVisual
  choices: string[]
  answer: string
  /** Penjelasan ringkas ditunjuk bila jawapan salah. */
  solution: string
}

export interface Profile {
  name: string
  avatar: string
  stars: number
  badges: string[]
  /** topicId -> jumlah jawapan betul sepanjang masa */
  progress: Record<string, number>
  /** Ulang Kaji Harian — tiada dalam profil lama. */
  review?: ReviewState
  /** Aktiviti terakhir untuk "Sambung belajar" — tiada dalam profil lama. */
  last?: Activity
}

export interface ReviewState {
  /** Soalan yang pernah silap, paling lama dahulu. `hits` = kali betul selepas itu. */
  mistakes: { item: ReviewItem; hits: number; last: string }[]
  /** Hari terakhir ulang kaji disiapkan (YYYY-MM-DD). */
  lastDay: string | null
  streak: number
}
