// Pelajaran panjang dipecahkan kepada set pendek supaya murid nampak penghujungnya.
import { useEffect, useState } from 'react'
import { stopSpeaking } from './audio'

const SET_SIZE = 8
/** Carta suku kata: baris bagi setiap set (5 baris × 5 suku kata). */
export const CHART_ROWS = 5
/** Pelajaran sependek ini kekal satu set. */
const SINGLE_SET = 10

export interface LessonSet {
  start: number
  /** Eksklusif. */
  end: number
}

/** Set hampir sama besar (cth 36 kad → 8+7+7+7+7). */
export function lessonSets(total: number, size = SET_SIZE): LessonSet[] {
  const count = total <= SINGLE_SET ? 1 : Math.ceil(total / size)
  const base = Math.floor(total / count)
  const extra = total % count
  let start = 0
  return Array.from({ length: count }, (_, i) => {
    const set = { start, end: start + base + (i < extra ? 1 : 0) }
    start = set.end
    return set
  })
}

export function setAt(sets: LessonSet[], index: number): number {
  const at = sets.findIndex((s) => index < s.end)
  return at === -1 ? sets.length - 1 : at
}

export type Lesson = ReturnType<typeof useLesson>

/** Kedudukan dalam pelajaran bersiri. `onCard` menyimpan kad untuk "Sambung belajar". */
export function useLesson(total: number, startCard: number, onCard: (card: number) => void, size?: number) {
  const sets = lessonSets(total, size)
  const [index, setIndex] = useState(() => Math.max(0, Math.min(startCard, total - 1)))
  const [done, setDone] = useState(false)
  const setNo = setAt(sets, index)
  const isLastSet = setNo === sets.length - 1

  useEffect(() => onCard(index), [index])

  function goTo(i: number) {
    setDone(false)
    setIndex(i)
  }

  function finish() {
    stopSpeaking()
    setDone(true)
    // Jika murid keluar sekarang: sambung pada set seterusnya, atau kuiz selepas set terakhir.
    onCard(isLastSet ? total - 1 : sets[setNo].end)
  }

  return {
    sets,
    index,
    setNo,
    set: sets[setNo],
    isLastSet,
    /** Set semasa sudah tamat — papar skrin "Bagus!". */
    done,
    goTo,
    openSet: (n: number) => goTo(sets[n].start),
    prev: () => goTo(Math.max(0, index - 1)),
    next() {
      if (index + 1 < sets[setNo].end) goTo(index + 1)
      else finish()
    },
    finish,
  }
}
