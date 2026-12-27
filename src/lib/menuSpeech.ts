// Teks menu yang dibaca kuat. Dikongsi dengan pengumpul klip suara.
import { SUBJECT_MODULES } from '../data/subjects'
import { sayable } from './sayable'

export const MENU = {
  prompt: 'Nak belajar apa hari ini?',
  start: 'Mula di sini',
  resume: 'Sambung belajar',
  review: 'Ulang Kaji Harian',
  timed: 'Cabaran Masa. Jawab sebanyak mungkin dalam 60 saat.',
  relaxed: 'Cabaran Santai. Soalan campuran, tanpa had masa.',
}

/** Nama subjek pada menu utama; "English" dibaca dalam Bahasa Melayu bersama yang lain. */
export const sayTile = (title: string) => (title === 'English' ? 'Bahasa Inggeris' : title)

export const sayTopic = (t: { title: string; subtitle: string }) => sayable(`${t.title}. ${t.subtitle}.`)

export const MENU_PHRASES = [
  ...Object.values(MENU),
  ...['Matematik', 'Membaca', 'Menulis', 'Sains', 'Jawi', ...SUBJECT_MODULES.map((m) => m.title)].map(sayTile),
]
