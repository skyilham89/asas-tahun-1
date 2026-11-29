// Modul Pendidikan Islam Tahun 1 — rukun Islam, rukun iman, huruf hijaiyah,
// solat fardu, serta doa & adab harian. Kandungan asas; semak dengan guru/DSKP.
import type { SubjectCard, SubjectModule, SubjectQuestion } from './types'

/** 28 huruf hijaiyah tunggal mengikut tertib, dengan nama sebutan lazim di Malaysia. */
const HIJAIYAH: { glyph: string; name: string }[] = [
  { glyph: 'ا', name: 'Alif' },
  { glyph: 'ب', name: 'Ba' },
  { glyph: 'ت', name: 'Ta' },
  { glyph: 'ث', name: 'Tsa' },
  { glyph: 'ج', name: 'Jim' },
  { glyph: 'ح', name: 'Ha' },
  { glyph: 'خ', name: 'Kho' },
  { glyph: 'د', name: 'Dal' },
  { glyph: 'ذ', name: 'Zal' },
  { glyph: 'ر', name: 'Ro' },
  { glyph: 'ز', name: 'Zai' },
  { glyph: 'س', name: 'Sin' },
  { glyph: 'ش', name: 'Syin' },
  { glyph: 'ص', name: 'Sod' },
  { glyph: 'ض', name: 'Dhod' },
  { glyph: 'ط', name: 'Tho' },
  { glyph: 'ظ', name: 'Zho' },
  { glyph: 'ع', name: '‘Ain' },
  { glyph: 'غ', name: 'Ghain' },
  { glyph: 'ف', name: 'Fa' },
  { glyph: 'ق', name: 'Qof' },
  { glyph: 'ك', name: 'Kaf' },
  { glyph: 'ل', name: 'Lam' },
  { glyph: 'م', name: 'Mim' },
  { glyph: 'ن', name: 'Nun' },
  { glyph: 'و', name: 'Wau' },
  { glyph: 'ه', name: 'Ha' },
  { glyph: 'ي', name: 'Ya' },
]

const hijaiyahCards: SubjectCard[] = HIJAIYAH.map((h, i) => ({
  emoji: '📖',
  glyph: h.glyph,
  title: h.name,
  desc: `Huruf ke-${i + 1}`,
  speak: h.name,
}))

// Satu soalan bagi setiap huruf: tunjuk huruf, pilih namanya. Pengganggu ialah
// dua huruf berikutnya — tiada dua "Ha" (ح dan ه) dalam satu soalan.
const hijaiyahQuestions: SubjectQuestion[] = HIJAIYAH.map((h, i) => {
  const a = HIJAIYAH[(i + 1) % HIJAIYAH.length]
  const b = HIJAIYAH[(i + 2) % HIJAIYAH.length]
  return {
    kind: 'pilih',
    prompt: 'Apakah nama huruf ini?',
    speak: 'Apakah nama huruf ini?',
    glyph: h.glyph,
    choices: [h.name, a.name, b.name],
    answer: h.name,
    solution: `Huruf ${h.glyph} dibaca "${h.name}".`,
  }
})

export const ISLAM: SubjectModule = {
  id: 'islam',
  title: 'Pendidikan Islam',
  emoji: '🕌',
  tagline: 'Rukun, huruf hijaiyah, solat & adab',
  color: 'green',
  lang: 'ms',
  glyphClass: 'jawi',
  badge: { id: 'anak-soleh', name: 'Anak Soleh', emoji: '🕌', requiredCorrect: 15 },
  units: [
    {
      level: 1,
      title: 'Unit 1',
      subtitle: 'Rukun Islam',
      emoji: '🕋',
      color: 'green',
      learn: [
        { emoji: '☝️', title: '1. Mengucap dua kalimah syahadah', desc: 'Mengaku tiada Tuhan selain Allah dan Nabi Muhammad pesuruh Allah.' },
        { emoji: '🧎', title: '2. Solat lima waktu', desc: 'Solat Subuh, Zohor, Asar, Maghrib dan Isyak setiap hari.' },
        { emoji: '🌙', title: '3. Berpuasa pada bulan Ramadan', desc: 'Menahan diri daripada makan dan minum dari subuh hingga maghrib.' },
        { emoji: '🤲', title: '4. Mengeluarkan zakat', desc: 'Memberi sebahagian harta kepada orang yang berhak.' },
        { emoji: '🕋', title: '5. Menunaikan haji', desc: 'Pergi ke Mekah bagi orang yang mampu.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Berapakah bilangan rukun Islam?', speak: 'Berapakah bilangan rukun Islam?', image: '🕌', choices: ['5', '6', '4'], answer: '5', solution: 'Rukun Islam ada 5 perkara.' },
        { kind: 'pilih', prompt: 'Apakah rukun Islam yang PERTAMA?', speak: 'Apakah rukun Islam yang pertama?', image: '☝️', choices: ['Mengucap dua kalimah syahadah', 'Berpuasa', 'Menunaikan haji'], answer: 'Mengucap dua kalimah syahadah', solution: 'Rukun Islam pertama ialah mengucap dua kalimah syahadah.' },
        { kind: 'pilih', prompt: 'Rukun Islam yang kedua ialah …', speak: 'Rukun Islam yang kedua ialah?', image: '🧎', choices: ['Solat lima waktu', 'Zakat', 'Haji'], answer: 'Solat lima waktu', solution: 'Rukun Islam kedua ialah solat lima waktu.' },
        { kind: 'pilih', prompt: 'Kita berpuasa pada bulan …', speak: 'Kita berpuasa pada bulan apa?', image: '🌙', choices: ['Ramadan', 'Syawal', 'Muharam'], answer: 'Ramadan', solution: 'Umat Islam berpuasa pada bulan Ramadan.' },
        { kind: 'pilih', prompt: 'Haji ditunaikan di …', speak: 'Haji ditunaikan di mana?', image: '🕋', choices: ['Mekah', 'Kuala Lumpur', 'Madinah'], answer: 'Mekah', solution: 'Haji ditunaikan di Mekah.' },
        { kind: 'pilih', prompt: 'Rukun Islam yang keempat ialah …', speak: 'Rukun Islam yang keempat ialah?', image: '🤲', choices: ['Mengeluarkan zakat', 'Solat lima waktu', 'Berpuasa'], answer: 'Mengeluarkan zakat', solution: 'Rukun Islam keempat ialah mengeluarkan zakat.' },
        { kind: 'pilih', prompt: 'Rukun Islam yang KELIMA ialah …', speak: 'Rukun Islam yang kelima ialah?', image: '✈️', choices: ['Menunaikan haji bagi yang mampu', 'Berpuasa', 'Mengucap'], answer: 'Menunaikan haji bagi yang mampu', solution: 'Rukun Islam kelima ialah menunaikan haji bagi yang mampu.' },
        { kind: 'pilih', prompt: 'Rukun Islam yang ketiga ialah …', speak: 'Rukun Islam yang ketiga ialah?', image: '🌙', choices: ['Berpuasa pada bulan Ramadan', 'Menunaikan haji', 'Mengeluarkan zakat'], answer: 'Berpuasa pada bulan Ramadan', solution: 'Rukun Islam ketiga ialah berpuasa pada bulan Ramadan.' },
      ],
    },
    {
      level: 2,
      title: 'Unit 2',
      subtitle: 'Rukun Iman',
      emoji: '💚',
      color: 'blue',
      learn: [
        { emoji: '☝️', title: '1. Beriman kepada Allah', desc: 'Allah Yang Maha Esa, pencipta segala-galanya.' },
        { emoji: '✨', title: '2. Beriman kepada malaikat', desc: 'Malaikat dicipta daripada cahaya dan sentiasa taat kepada Allah.' },
        { emoji: '📖', title: '3. Beriman kepada kitab', desc: 'Kitab-kitab Allah, termasuk al-Quran.' },
        { emoji: '🌟', title: '4. Beriman kepada rasul', desc: 'Pesuruh Allah. Nabi Muhammad ialah rasul terakhir.' },
        { emoji: '🌅', title: '5. Beriman kepada hari akhirat', desc: 'Hari selepas dunia ini berakhir.' },
        { emoji: '🤍', title: '6. Beriman kepada qada’ dan qadar', desc: 'Ketentuan baik dan buruk daripada Allah.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Berapakah bilangan rukun iman?', speak: 'Berapakah bilangan rukun iman?', image: '💚', choices: ['6', '5', '7'], answer: '6', solution: 'Rukun iman ada 6 perkara.' },
        { kind: 'pilih', prompt: 'Rukun iman yang PERTAMA ialah beriman kepada …', speak: 'Rukun iman yang pertama ialah beriman kepada?', image: '☝️', choices: ['Allah', 'Malaikat', 'Kitab'], answer: 'Allah', solution: 'Rukun iman pertama ialah beriman kepada Allah.' },
        { kind: 'pilih', prompt: 'Malaikat dicipta daripada …', speak: 'Malaikat dicipta daripada apa?', image: '✨', choices: ['Cahaya', 'Tanah', 'Api'], answer: 'Cahaya', solution: 'Malaikat dicipta daripada cahaya.' },
        { kind: 'pilih', prompt: 'Apakah kitab suci umat Islam?', speak: 'Apakah kitab suci umat Islam?', image: '📖', choices: ['Al-Quran', 'Kamus', 'Buku cerita'], answer: 'Al-Quran', solution: 'Kitab suci umat Islam ialah al-Quran.' },
        { kind: 'pilih', prompt: 'Siapakah rasul terakhir?', speak: 'Siapakah rasul terakhir?', image: '🌟', choices: ['Nabi Muhammad', 'Nabi Adam', 'Nabi Musa'], answer: 'Nabi Muhammad', solution: 'Nabi Muhammad ialah rasul terakhir.' },
        { kind: 'pilih', prompt: 'Rukun iman yang KEDUA ialah beriman kepada …', speak: 'Rukun iman yang kedua ialah beriman kepada?', image: '✨', choices: ['Malaikat', 'Hari akhirat', 'Rasul'], answer: 'Malaikat', solution: 'Rukun iman kedua ialah beriman kepada malaikat.' },
        { kind: 'pilih', prompt: 'Rukun iman yang KEENAM ialah beriman kepada …', speak: 'Rukun iman yang keenam ialah beriman kepada?', image: '🤍', choices: ['Qada’ dan qadar', 'Kitab', 'Allah'], answer: 'Qada’ dan qadar', solution: 'Rukun iman keenam ialah beriman kepada qada’ dan qadar.' },
      ],
    },
    {
      level: 3,
      title: 'Unit 3',
      subtitle: 'Huruf Hijaiyah',
      emoji: '📖',
      color: 'orange',
      learn: hijaiyahCards,
      questions: hijaiyahQuestions,
    },
    {
      level: 4,
      title: 'Unit 4',
      subtitle: 'Solat Fardu',
      emoji: '🧎',
      color: 'purple',
      learn: [
        { emoji: '🌄', title: 'Subuh — 2 rakaat', desc: 'Waktu awal pagi sebelum matahari terbit.' },
        { emoji: '☀️', title: 'Zohor — 4 rakaat', desc: 'Waktu tengah hari.' },
        { emoji: '🌤️', title: 'Asar — 4 rakaat', desc: 'Waktu petang.' },
        { emoji: '🌇', title: 'Maghrib — 3 rakaat', desc: 'Waktu matahari terbenam.' },
        { emoji: '🌙', title: 'Isyak — 4 rakaat', desc: 'Waktu malam.' },
        { emoji: '💧', title: 'Ambil wuduk dahulu', desc: 'Kita mesti suci dan berwuduk sebelum solat.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Berapa kali kita solat fardu sehari?', speak: 'Berapa kali kita solat fardu sehari?', image: '🧎', choices: ['5', '3', '7'], answer: '5', solution: 'Kita solat fardu 5 kali sehari.' },
        { kind: 'pilih', prompt: 'Solat Subuh ada berapa rakaat?', speak: 'Solat Subuh ada berapa rakaat?', image: '🌄', choices: ['2', '3', '4'], answer: '2', solution: 'Solat Subuh ada 2 rakaat.' },
        { kind: 'pilih', prompt: 'Solat Maghrib ada berapa rakaat?', speak: 'Solat Maghrib ada berapa rakaat?', image: '🌇', choices: ['3', '2', '4'], answer: '3', solution: 'Solat Maghrib ada 3 rakaat.' },
        { kind: 'pilih', prompt: 'Solat Zohor ada berapa rakaat?', speak: 'Solat Zohor ada berapa rakaat?', image: '☀️', choices: ['4', '2', '3'], answer: '4', solution: 'Solat Zohor ada 4 rakaat.' },
        { kind: 'pilih', prompt: 'Solat apa ketika matahari terbenam?', speak: 'Solat apa ketika matahari terbenam?', image: '🌇', choices: ['Maghrib', 'Subuh', 'Zohor'], answer: 'Maghrib', solution: 'Solat Maghrib ditunaikan ketika matahari terbenam.' },
        { kind: 'pilih', prompt: 'Solat apa pada waktu malam?', speak: 'Solat apa pada waktu malam?', image: '🌙', choices: ['Isyak', 'Asar', 'Subuh'], answer: 'Isyak', solution: 'Solat Isyak ditunaikan pada waktu malam.' },
        { kind: 'pilih', prompt: 'Apa kita buat sebelum solat?', speak: 'Apa kita buat sebelum solat?', image: '💧', choices: ['Ambil wuduk', 'Makan', 'Tidur'], answer: 'Ambil wuduk', solution: 'Kita ambil wuduk sebelum solat.' },
        { kind: 'pilih', prompt: 'Solat apa pada waktu awal pagi?', speak: 'Solat apa pada waktu awal pagi?', image: '🌄', choices: ['Subuh', 'Isyak', 'Maghrib'], answer: 'Subuh', solution: 'Solat Subuh ditunaikan pada awal pagi.' },
      ],
    },
    {
      level: 5,
      title: 'Unit 5',
      subtitle: 'Doa & Adab Harian',
      emoji: '🤲',
      color: 'red',
      learn: [
        { emoji: '🍽️', title: 'Bismillah', desc: 'Dibaca sebelum makan dan sebelum memulakan kerja.' },
        { emoji: '😋', title: 'Alhamdulillah', desc: 'Dibaca selepas makan — tanda bersyukur kepada Allah.' },
        { emoji: '👋', title: 'Assalamualaikum', desc: 'Beri salam apabila berjumpa dan masuk ke rumah.' },
        { emoji: '🫱', title: 'Guna tangan kanan', desc: 'Makan dan minum dengan tangan kanan.' },
        { emoji: '🚻', title: 'Masuk tandas dengan kaki kiri', desc: 'Keluar tandas dengan kaki kanan.' },
        { emoji: '🕌', title: 'Masuk masjid dengan kaki kanan', desc: 'Keluar masjid dengan kaki kiri.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Apa kita baca SEBELUM makan?', speak: 'Apa kita baca sebelum makan?', image: '🍽️', choices: ['Bismillah', 'Alhamdulillah', 'Assalamualaikum'], answer: 'Bismillah', solution: 'Kita baca Bismillah sebelum makan.' },
        { kind: 'pilih', prompt: 'Apa kita baca SELEPAS makan?', speak: 'Apa kita baca selepas makan?', image: '😋', choices: ['Alhamdulillah', 'Bismillah', 'Assalamualaikum'], answer: 'Alhamdulillah', solution: 'Kita baca Alhamdulillah selepas makan.' },
        { kind: 'pilih', prompt: 'Apa kita ucap apabila berjumpa kawan?', speak: 'Apa kita ucap apabila berjumpa kawan?', image: '👋', choices: ['Assalamualaikum', 'Alhamdulillah', 'Bismillah'], answer: 'Assalamualaikum', solution: 'Kita memberi salam: Assalamualaikum.' },
        { kind: 'pilih', prompt: 'Kita makan dengan tangan …', speak: 'Kita makan dengan tangan apa?', image: '🍚', choices: ['Kanan', 'Kiri'], answer: 'Kanan', solution: 'Kita makan dengan tangan kanan.' },
        { kind: 'pilih', prompt: 'Masuk tandas dengan kaki …', speak: 'Masuk tandas dengan kaki apa?', image: '🚻', choices: ['Kiri', 'Kanan'], answer: 'Kiri', solution: 'Kita masuk tandas dengan kaki kiri.' },
        { kind: 'pilih', prompt: 'Masuk masjid dengan kaki …', speak: 'Masuk masjid dengan kaki apa?', image: '🕌', choices: ['Kanan', 'Kiri'], answer: 'Kanan', solution: 'Kita masuk masjid dengan kaki kanan.' },
        { kind: 'sort', prompt: 'Adab yang baik atau tidak?', speak: 'Makan sambil berjalan. Baik atau tidak baik?', image: '🚶', itemLabel: 'Makan sambil berjalan', bins: ['Baik 👍', 'Tidak baik 👎'], answer: 'Tidak baik 👎', solution: 'Kita makan sambil duduk dengan sopan.' },
        { kind: 'sort', prompt: 'Adab yang baik atau tidak?', speak: 'Memberi salam kepada ibu bapa. Baik atau tidak baik?', image: '👨‍👩‍👧', itemLabel: 'Memberi salam kepada ibu bapa', bins: ['Baik 👍', 'Tidak baik 👎'], answer: 'Baik 👍', solution: 'Memberi salam ialah adab yang baik.' },
      ],
    },
  ],
}
