// Pendaftaran semua modul subjek generik. Tambah modul baharu di sini dan ia
// akan muncul secara automatik pada skrin kategori.
import type { SubjectModule, SubjectQuestion, SubjectUnit } from './types'
import { ENGLISH } from './english'
import { ISLAM } from './islam'
import { MORAL } from './moral'
import { KESIHATAN } from './kesihatan'
import { SENI } from './seni'
import { MUZIK } from './muzik'

export const SUBJECT_MODULES: SubjectModule[] = [ENGLISH, ISLAM, MORAL, KESIHATAN, SENI, MUZIK]

export function getSubject(id: string): SubjectModule | undefined {
  return SUBJECT_MODULES.find((m) => m.id === id)
}

export function getSubjectUnit(mod: SubjectModule, level: number): SubjectUnit | undefined {
  return mod.units.find((u) => u.level === level)
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Pilih `count` soalan rawak daripada unit, dengan pilihan jawapan dikocok. */
export function generateSubjectQuiz(mod: SubjectModule, level: number, count: number): SubjectQuestion[] {
  const unit = getSubjectUnit(mod, level)
  if (!unit) return []
  return shuffle(unit.questions)
    .slice(0, Math.min(count, unit.questions.length))
    .map((q) => (q.kind === 'sort' ? q : { ...q, choices: shuffle(q.choices) }))
}

/** Jumlah tempoh bunyi (saat) — untuk menunggu sebelum membaca arahan. */
export function soundDuration(notes: { d: number }[]): number {
  return notes.reduce((t, n) => t + n.d + 0.04, 0)
}
