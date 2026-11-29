// Modul Pendidikan Kesihatan Tahun 1 — anggota badan, kebersihan diri,
// makanan sihat dan keselamatan diri.
import type { SubjectModule, SubjectQuestion } from './types'

const SIHAT: [string, string] = ['Sihat 💪', 'Kurang sihat 🚫']

function makanan(image: string, itemLabel: string, sihat: boolean, solution: string): SubjectQuestion {
  return {
    kind: 'sort',
    prompt: 'Makanan sihat atau kurang sihat?',
    speak: `${itemLabel}. Sihat atau kurang sihat?`,
    image,
    itemLabel,
    bins: SIHAT,
    answer: sihat ? SIHAT[0] : SIHAT[1],
    solution,
  }
}

const SELAMAT: [string, string] = ['Selamat ✅', 'Bahaya ⚠️']

function keselamatan(image: string, itemLabel: string, selamat: boolean, solution: string): SubjectQuestion {
  return {
    kind: 'sort',
    prompt: 'Selamat atau bahaya?',
    speak: `${itemLabel}. Selamat atau bahaya?`,
    image,
    itemLabel,
    bins: SELAMAT,
    answer: selamat ? SELAMAT[0] : SELAMAT[1],
    solution,
  }
}

export const KESIHATAN: SubjectModule = {
  id: 'kesihatan',
  title: 'Pendidikan Kesihatan',
  emoji: '🩺',
  tagline: 'Badan, kebersihan, makanan & keselamatan',
  color: 'blue',
  lang: 'ms',
  badge: { id: 'jaguh-sihat', name: 'Jaguh Sihat', emoji: '💪', requiredCorrect: 15 },
  units: [
    {
      level: 1,
      title: 'Unit 1',
      subtitle: 'Anggota Badan',
      emoji: '🧍',
      color: 'blue',
      learn: [
        { emoji: '👁️', title: 'Mata', desc: 'Untuk melihat.' },
        { emoji: '👂', title: 'Telinga', desc: 'Untuk mendengar.' },
        { emoji: '👃', title: 'Hidung', desc: 'Untuk menghidu dan bernafas.' },
        { emoji: '👄', title: 'Mulut', desc: 'Untuk makan dan bercakap.' },
        { emoji: '✋', title: 'Tangan', desc: 'Untuk memegang dan menulis.' },
        { emoji: '🦶', title: 'Kaki', desc: 'Untuk berjalan dan berlari.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Anggota mana untuk MENULIS?', speak: 'Anggota mana untuk menulis?', image: '✏️', choices: ['✋', '🦶', '👂'], answer: '✋', solution: 'Kita menulis dengan tangan ✋.' },
        { kind: 'pilih', prompt: 'Anggota mana untuk BERLARI?', speak: 'Anggota mana untuk berlari?', image: '🏃', choices: ['🦶', '👁️', '👄'], answer: '🦶', solution: 'Kita berlari dengan kaki 🦶.' },
        { kind: 'pilih', prompt: 'Apakah nama anggota ini?', speak: 'Apakah nama anggota ini?', image: '👂', choices: ['Telinga', 'Hidung', 'Mata'], answer: 'Telinga', solution: 'Ini ialah telinga — untuk mendengar.' },
        { kind: 'pilih', prompt: 'Apakah nama anggota ini?', speak: 'Apakah nama anggota ini?', image: '👃', choices: ['Hidung', 'Mulut', 'Tangan'], answer: 'Hidung', solution: 'Ini ialah hidung — untuk menghidu.' },
        { kind: 'pilih', prompt: 'Anggota mana untuk MAKAN?', speak: 'Anggota mana untuk makan?', image: '🍎', choices: ['👄', '👂', '🦶'], answer: '👄', solution: 'Kita makan dengan mulut 👄.' },
        { kind: 'pilih', prompt: 'Berapa jari pada SATU tangan?', speak: 'Berapa jari pada satu tangan?', image: '🖐️', choices: ['5', '4', '10'], answer: '5', solution: 'Satu tangan ada 5 jari.' },
        { kind: 'pilih', prompt: 'Anggota mana untuk MELIHAT?', speak: 'Anggota mana untuk melihat?', image: '🌈', choices: ['👁️', '✋', '👃'], answer: '👁️', solution: 'Kita melihat dengan mata 👁️.' },
      ],
    },
    {
      level: 2,
      title: 'Unit 2',
      subtitle: 'Kebersihan Diri',
      emoji: '🧼',
      color: 'green',
      learn: [
        { emoji: '🪥', title: 'Gosok gigi', desc: 'Gosok gigi sekurang-kurangnya 2 kali sehari — pagi dan sebelum tidur.' },
        { emoji: '🧼', title: 'Basuh tangan', desc: 'Basuh tangan dengan sabun sebelum makan dan selepas ke tandas.' },
        { emoji: '🚿', title: 'Mandi', desc: 'Mandi setiap hari supaya badan bersih dan wangi.' },
        { emoji: '💅', title: 'Potong kuku', desc: 'Potong kuku apabila panjang supaya kotoran tidak terkumpul.' },
        { emoji: '👕', title: 'Pakaian bersih', desc: 'Tukar pakaian bersih setiap hari.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Berapa kali kita gosok gigi sehari?', speak: 'Berapa kali kita gosok gigi sehari?', image: '🪥', choices: ['2 kali', 'Sekali seminggu', 'Tidak perlu'], answer: '2 kali', solution: 'Gosok gigi sekurang-kurangnya 2 kali sehari.' },
        { kind: 'pilih', prompt: 'Bilakah kita basuh tangan?', speak: 'Bilakah kita basuh tangan?', image: '🧼', choices: ['Sebelum makan', 'Semasa tidur', 'Tidak perlu'], answer: 'Sebelum makan', solution: 'Basuh tangan sebelum makan dan selepas ke tandas.' },
        { kind: 'pilih', prompt: 'Apa kita guna untuk basuh tangan?', speak: 'Apa kita guna untuk basuh tangan?', image: '🫧', choices: ['Sabun dan air 🧼', 'Pasir 🏖️', 'Minyak 🛢️'], answer: 'Sabun dan air 🧼', solution: 'Sabun dan air membunuh kuman.' },
        { kind: 'sort', prompt: 'Amalan bersih atau tidak?', speak: 'Tidak mandi seminggu. Bersih atau kotor?', image: '🦨', itemLabel: 'Tidak mandi seminggu', bins: ['Bersih ✨', 'Kotor 🦠'], answer: 'Kotor 🦠', solution: 'Kita mandi setiap hari.' },
        { kind: 'sort', prompt: 'Amalan bersih atau tidak?', speak: 'Potong kuku yang panjang. Bersih atau kotor?', image: '💅', itemLabel: 'Potong kuku yang panjang', bins: ['Bersih ✨', 'Kotor 🦠'], answer: 'Bersih ✨', solution: 'Kuku pendek lebih bersih.' },
        { kind: 'sort', prompt: 'Amalan bersih atau tidak?', speak: 'Gigit kuku. Bersih atau kotor?', image: '😬', itemLabel: 'Gigit kuku', bins: ['Bersih ✨', 'Kotor 🦠'], answer: 'Kotor 🦠', solution: 'Kuman dari kuku boleh masuk ke dalam mulut.' },
        { kind: 'pilih', prompt: 'Apa kita guna untuk gosok gigi?', speak: 'Apa kita guna untuk gosok gigi?', image: '🦷', choices: ['🪥', '🧹', '🥄'], answer: '🪥', solution: 'Kita guna berus gigi 🪥 dan ubat gigi.' },
      ],
    },
    {
      level: 3,
      title: 'Unit 3',
      subtitle: 'Makanan Sihat',
      emoji: '🥗',
      color: 'orange',
      learn: [
        { emoji: '🍎', title: 'Buah-buahan', desc: 'Kaya dengan vitamin. Makan buah setiap hari.' },
        { emoji: '🥦', title: 'Sayur-sayuran', desc: 'Membantu badan membesar dengan sihat.' },
        { emoji: '🥛', title: 'Susu', desc: 'Menguatkan tulang dan gigi.' },
        { emoji: '💧', title: 'Air kosong', desc: 'Minum air kosong yang cukup setiap hari.' },
        { emoji: '🍭', title: 'Kurangkan manisan', desc: 'Terlalu banyak gula boleh merosakkan gigi.' },
      ],
      questions: [
        makanan('🍎', 'Epal', true, 'Buah-buahan ialah makanan sihat.'),
        makanan('🍭', 'Gula-gula', false, 'Terlalu banyak gula merosakkan gigi.'),
        makanan('🥦', 'Brokoli', true, 'Sayur-sayuran membantu kita membesar.'),
        makanan('🍟', 'Kentang goreng', false, 'Makanan bergoreng berminyak — makan sedikit sahaja.'),
        makanan('🥛', 'Susu', true, 'Susu menguatkan tulang dan gigi.'),
        makanan('🥤', 'Air bergas', false, 'Air bergas banyak gula. Minum air kosong.'),
        makanan('🍌', 'Pisang', true, 'Pisang ialah buah yang sihat.'),
        makanan('🍩', 'Donut', false, 'Donut manis dan berminyak.'),
        { kind: 'pilih', prompt: 'Minuman mana paling sihat?', speak: 'Minuman mana paling sihat?', image: '🥵', choices: ['💧', '🥤', '🧋'], answer: '💧', solution: 'Air kosong 💧 paling sihat.' },
      ],
    },
    {
      level: 4,
      title: 'Unit 4',
      subtitle: 'Keselamatan Diri',
      emoji: '🚦',
      color: 'red',
      learn: [
        { emoji: '🚸', title: 'Lintas di lintasan pejalan kaki', desc: 'Pandang kanan, kiri, kanan semula sebelum melintas.' },
        { emoji: '🚦', title: 'Lampu isyarat', desc: 'Merah — berhenti. Hijau — boleh jalan (lihat dahulu).' },
        { emoji: '🚗', title: 'Pakai tali pinggang keledar', desc: 'Pakai tali pinggang keledar setiap kali naik kereta.' },
        { emoji: '🙅', title: 'Jangan ikut orang tidak dikenali', desc: 'Katakan "Tidak!", lari, dan beritahu orang dewasa yang dipercayai.' },
        { emoji: '🔌', title: 'Jauhi suis dan soket elektrik', desc: 'Jangan sentuh suis dengan tangan basah.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Lampu isyarat MERAH bermaksud …', speak: 'Lampu isyarat merah bermaksud?', image: '🔴', choices: ['Berhenti 🛑', 'Jalan 🚶', 'Lari 🏃'], answer: 'Berhenti 🛑', solution: 'Merah bermaksud berhenti.' },
        { kind: 'pilih', prompt: 'Di mana kita patut melintas jalan?', speak: 'Di mana kita patut melintas jalan?', image: '🛣️', choices: ['Lintasan pejalan kaki 🚸', 'Di tengah selekoh', 'Di belakang bas'], answer: 'Lintasan pejalan kaki 🚸', solution: 'Melintas di lintasan pejalan kaki lebih selamat.' },
        keselamatan('🚗', 'Pakai tali pinggang keledar dalam kereta', true, 'Tali pinggang keledar melindungi kita.'),
        keselamatan('🍬', 'Ikut orang tidak dikenali yang beri gula-gula', false, 'Katakan "Tidak!" dan beritahu orang dewasa.'),
        keselamatan('🔌', 'Main dengan soket elektrik', false, 'Elektrik boleh menyebabkan renjatan.'),
        keselamatan('🚸', 'Pegang tangan ibu semasa melintas', true, 'Itu cara selamat melintas jalan.'),
        keselamatan('🔥', 'Main mancis', false, 'Mancis boleh menyebabkan kebakaran.'),
        { kind: 'pilih', prompt: 'Orang tidak dikenali ajak kamu ikut dia. Apa kamu buat?', speak: 'Orang tidak dikenali ajak kamu ikut dia. Apa kamu buat?', image: '🙅', choices: ['Kata "Tidak!" dan beritahu guru', 'Ikut dia', 'Diam sahaja'], answer: 'Kata "Tidak!" dan beritahu guru', solution: 'Katakan "Tidak!", lari, dan beritahu orang dewasa yang dipercayai.' },
      ],
    },
  ],
}
