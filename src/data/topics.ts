import type { Topic } from '../types'

export const TOPICS: Topic[] = [
  {
    id: 'nombor',
    title: 'Nombor hingga 100',
    subtitle: 'Banding & susun nombor',
    emoji: '🔢',
    gradient: 'from-sky-400 to-blue-500',
    color: 'blue',
    badge: { id: 'raja-nombor', name: 'Raja Nombor', emoji: '👑', requiredCorrect: 10 },
  },
  {
    id: 'tambah-tolak',
    title: 'Tambah & Tolak',
    subtitle: 'Campur dan tolak',
    emoji: '➕',
    gradient: 'from-emerald-400 to-green-500',
    color: 'green',
    badge: { id: 'raja-tambah', name: 'Raja Tambah', emoji: '🦸', requiredCorrect: 10 },
  },
  {
    id: 'wang',
    title: 'Wang',
    subtitle: 'Sen dan Ringgit',
    emoji: '💰',
    gradient: 'from-amber-400 to-orange-500',
    color: 'orange',
    badge: { id: 'kaya-raya', name: 'Kaya Raya', emoji: '🤑', requiredCorrect: 10 },
  },
  {
    id: 'masa',
    title: 'Masa & Waktu',
    subtitle: 'Baca muka jam',
    emoji: '🕐',
    gradient: 'from-violet-400 to-purple-500',
    color: 'purple',
    badge: { id: 'pakar-jam', name: 'Pakar Jam', emoji: '⏰', requiredCorrect: 10 },
  },
  {
    id: 'bentuk',
    title: 'Bentuk',
    subtitle: 'Bulatan, segi tiga, kubus & lagi',
    emoji: '🔺',
    gradient: 'from-pink-400 to-rose-500',
    color: 'red',
    badge: { id: 'raja-bentuk', name: 'Raja Bentuk', emoji: '🎨', requiredCorrect: 10 },
  },
  {
    id: 'pecahan',
    title: 'Pecahan',
    subtitle: 'Separuh & suku',
    emoji: '🍕',
    gradient: 'from-orange-400 to-amber-500',
    color: 'orange',
    badge: { id: 'raja-pecahan', name: 'Raja Pecahan', emoji: '🍰', requiredCorrect: 10 },
  },
  {
    id: 'ukuran',
    title: 'Panjang, Berat & Isi',
    subtitle: 'Banding dan pilih',
    emoji: '📏',
    gradient: 'from-sky-400 to-cyan-500',
    color: 'blue',
    badge: { id: 'pakar-ukur', name: 'Pakar Ukur', emoji: '⚖️', requiredCorrect: 10 },
  },
  {
    id: 'data',
    title: 'Carta Gambar',
    subtitle: 'Kira gambar dalam carta',
    emoji: '📊',
    gradient: 'from-emerald-400 to-teal-500',
    color: 'green',
    badge: { id: 'pakar-data', name: 'Pakar Data', emoji: '🏆', requiredCorrect: 10 },
  },
]

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id)
}
