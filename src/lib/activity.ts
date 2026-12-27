// "Sambung belajar": ingat pelajaran/kuiz terakhir setiap murid dan cadangkan
// langkah seterusnya di menu utama.
import type { Screen } from '../App'
import type { DuoColor, Profile } from '../types'
import { getReadingLevel } from '../data/reading'
import { getScienceUnit } from '../data/science'
import { getJawiUnit } from '../data/jawi'
import { getWritingUnit } from '../data/writing'
import { getSubject, getSubjectUnit } from '../data/subjects'
import { getTopic, TOPICS } from '../data/topics'
import { CHART_ROWS, lessonSets, setAt } from './lessonSets'

export type Activity = Extract<Screen, { name: `${string}-learn` | `${string}-quiz` | 'quiz' }>

const FIRST: Activity = { name: 'reading-learn', level: 1 }

export function isActivity(s: Screen): s is Activity {
  return s.name === 'quiz' || s.name.endsWith('-learn') || s.name.endsWith('-quiz')
}

export interface ActivityInfo {
  emoji: string
  subject: string
  title: string
  color: DuoColor
  isQuiz: boolean
  /** Bilangan kad pelajaran (baris bagi carta suku kata; 0 = kuiz sahaja). */
  cards: number
}

/** Kedudukan ringkas untuk jubin "Sambung belajar". */
export function activityStep(a: Activity, info: ActivityInfo): string {
  if (info.isQuiz) return 'Kuiz'
  const card = 'card' in a ? (a.card ?? 0) : 0
  const sets = lessonSets(info.cards, a.name === 'reading-learn' && getReadingLevel(a.level)?.syllableChart ? CHART_ROWS : undefined)
  if (sets.length > 1) return `Set ${setAt(sets, card) + 1}/${sets.length}`
  return card > 0 ? `Kad ${card + 1}/${info.cards}` : 'Belajar'
}

/** Maklumat paparan; null jika unit itu sudah tiada (cth data daripada versi lama). */
export function describeActivity(a: Activity): ActivityInfo | null {
  if (a.name === 'quiz') {
    if (a.mode.kind === 'challenge')
      return a.mode.relaxed
        ? { emoji: '🌈', subject: 'Matematik', title: 'Cabaran Santai', color: 'green', isQuiz: true, cards: 0 }
        : { emoji: '⏱️', subject: 'Matematik', title: 'Cabaran Masa', color: 'red', isQuiz: true, cards: 0 }
    const t = getTopic(a.mode.topicId)
    return t ? { emoji: t.emoji, subject: 'Matematik', title: t.title, color: t.color, isQuiz: true, cards: 0 } : null
  }
  const isQuiz = a.name.endsWith('-quiz')
  switch (a.name) {
    case 'reading-learn':
    case 'reading-quiz': {
      const u = getReadingLevel(a.level)
      return u
        ? { emoji: u.emoji, subject: 'Membaca', title: u.subtitle, color: u.color, isQuiz, cards: (u.syllableChart ?? u.passages ?? u.words).length }
        : null
    }
    case 'science-learn':
    case 'science-quiz': {
      const u = getScienceUnit(a.level)
      return u ? { emoji: u.emoji, subject: 'Sains', title: u.subtitle, color: u.color, isQuiz, cards: u.learn.length } : null
    }
    case 'jawi-learn':
    case 'jawi-quiz': {
      const u = getJawiUnit(a.level)
      return u ? { emoji: '✍️', subject: 'Jawi', title: u.subtitle, color: u.color, isQuiz, cards: u.learn.length } : null
    }
    case 'writing-learn':
    case 'writing-quiz': {
      const u = getWritingUnit(a.level)
      return u ? { emoji: '✏️', subject: 'Menulis', title: u.subtitle, color: u.color, isQuiz, cards: u.items.length } : null
    }
    case 'subject-learn':
    case 'subject-quiz': {
      const mod = getSubject(a.moduleId)
      const u = mod && getSubjectUnit(mod, a.level)
      return mod && u ? { emoji: u.emoji, subject: mod.title, title: u.subtitle, color: u.color, isQuiz, cards: u.learn.length } : null
    }
  }
}

/** Unit yang sama? (abaikan nombor kad) */
export function sameActivity(a: Screen, b: Screen): boolean {
  return JSON.stringify({ ...a, card: 0 }) === JSON.stringify({ ...b, card: 0 })
}

/** Selepas kuiz lulus (≥60%): unit seterusnya. null = kekalkan aktiviti sekarang. */
export function nextAfterResult(s: Screen): Activity | null {
  if (!('data' in s) || s.name === 'review-result' || s.data.correct / s.data.total < 0.6) return null
  let next: Activity
  switch (s.name) {
    case 'result': {
      const { mode } = s.data
      const topic = mode.kind === 'topic' ? TOPICS[TOPICS.findIndex((t) => t.id === mode.topicId) + 1] : undefined
      if (!topic) return null
      next = { name: 'quiz', mode: { kind: 'topic', topicId: topic.id } }
      break
    }
    case 'reading-result':
      next = { name: 'reading-learn', level: s.data.level + 1 }
      break
    case 'science-result':
      next = { name: 'science-learn', level: s.data.level + 1 }
      break
    case 'jawi-result':
      next = { name: 'jawi-learn', level: s.data.level + 1 }
      break
    case 'writing-result':
      next = { name: 'writing-learn', level: s.data.level + 1 }
      break
    case 'subject-result':
      next = { name: 'subject-learn', moduleId: s.moduleId, level: s.data.level + 1 }
      break
  }
  return describeActivity(next) ? next : null
}

/** Aktiviti untuk jubin "Sambung belajar". */
export function suggestActivity(p: Profile): { activity: Activity; info: ActivityInfo; isNew: boolean } {
  const last = p.last
  const info = last && describeActivity(last)
  if (!last || !info) return { activity: FIRST, info: describeActivity(FIRST)!, isNew: true }
  // Pelajaran sudah sampai kad terakhir → cadangkan kuiz unit yang sama.
  if ('card' in last && last.card !== undefined && info.cards > 1 && last.card >= info.cards - 1) {
    const quiz = { ...last, name: last.name.replace('-learn', '-quiz'), card: undefined } as Activity
    return { activity: quiz, info: describeActivity(quiz)!, isNew: false }
  }
  return { activity: last, info, isNew: false }
}
