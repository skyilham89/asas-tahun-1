// Modul Pendidikan Moral Tahun 1 — nilai murni melalui senario harian.
import type { SubjectModule, SubjectQuestion } from './types'

const BAIK: [string, string] = ['Baik 👍', 'Tidak baik 👎']

/** Senario "baik atau tidak baik" — kanak-kanak mengasingkan tingkah laku. */
function nilai(image: string, itemLabel: string, baik: boolean, solution: string): SubjectQuestion {
  return {
    kind: 'sort',
    prompt: 'Perbuatan ini baik atau tidak baik?',
    speak: `${itemLabel}. Baik atau tidak baik?`,
    image,
    itemLabel,
    bins: BAIK,
    answer: baik ? BAIK[0] : BAIK[1],
    solution,
  }
}

export const MORAL: SubjectModule = {
  id: 'moral',
  title: 'Pendidikan Moral',
  emoji: '💖',
  tagline: 'Hormat, jujur, sayang & tolong-menolong',
  color: 'purple',
  lang: 'ms',
  badge: { id: 'murid-mulia', name: 'Murid Mulia', emoji: '💖', requiredCorrect: 15 },
  units: [
    {
      level: 1,
      title: 'Unit 1',
      subtitle: 'Hormat & Sopan',
      emoji: '🙇',
      color: 'purple',
      learn: [
        { emoji: '🤝', title: 'Bersalam dengan orang tua', desc: 'Salam dan cium tangan ibu, bapa, datuk dan nenek.' },
        { emoji: '🙋', title: 'Angkat tangan', desc: 'Angkat tangan dahulu sebelum bercakap di dalam kelas.' },
        { emoji: '🗣️', title: 'Bercakap dengan sopan', desc: 'Guna perkataan "tolong", "terima kasih" dan "maaf".' },
        { emoji: '👂', title: 'Dengar dengan teliti', desc: 'Dengar apabila guru atau ibu bapa bercakap.' },
        { emoji: '🚶', title: 'Tumpang lalu', desc: 'Tunduk dan cakap "tumpang lalu" apabila lalu di depan orang tua.' },
      ],
      questions: [
        nilai('🤝', 'Bersalam dengan datuk', true, 'Bersalam dengan orang tua tanda hormat.'),
        nilai('📢', 'Menjerit kepada ibu', false, 'Kita bercakap dengan lembut kepada ibu.'),
        nilai('🙋', 'Angkat tangan sebelum bercakap di kelas', true, 'Angkat tangan ialah cara sopan di dalam kelas.'),
        nilai('😝', 'Mengejek kawan', false, 'Mengejek menyakitkan hati kawan.'),
        nilai('🚶', 'Cakap "tumpang lalu" di depan orang tua', true, 'Itu tanda hormat kepada orang tua.'),
        { kind: 'pilih', prompt: 'Cikgu sedang bercakap. Apa patut kamu buat?', speak: 'Cikgu sedang bercakap. Apa patut kamu buat?', image: '👩‍🏫', choices: ['Dengar dengan teliti 👂', 'Bermain dengan kawan 🤸', 'Tidur 😴'], answer: 'Dengar dengan teliti 👂', solution: 'Kita dengar dengan teliti apabila cikgu bercakap.' },
        { kind: 'pilih', prompt: 'Kamu mahu pinjam pensel kawan. Apa kamu cakap?', speak: 'Kamu mahu pinjam pensel kawan. Apa kamu cakap?', image: '✏️', choices: ['Boleh saya pinjam, tolong?', 'Bagi pensel itu!', 'Saya ambil, ya.'], answer: 'Boleh saya pinjam, tolong?', solution: 'Minta dengan sopan dan guna perkataan "tolong".' },
      ],
    },
    {
      level: 2,
      title: 'Unit 2',
      subtitle: 'Jujur & Amanah',
      emoji: '🤍',
      color: 'blue',
      learn: [
        { emoji: '👛', title: 'Pulangkan barang yang dijumpai', desc: 'Serahkan kepada guru atau pemiliknya.' },
        { emoji: '🗣️', title: 'Cakap benar', desc: 'Sentiasa bercakap benar walaupun kita buat salah.' },
        { emoji: '📝', title: 'Buat kerja sendiri', desc: 'Jangan meniru kerja kawan.' },
        { emoji: '🙅', title: 'Jangan ambil hak orang', desc: 'Minta izin sebelum guna barang orang lain.' },
      ],
      questions: [
        nilai('👛', 'Pulangkan dompet yang dijumpai kepada guru', true, 'Itu perbuatan jujur.'),
        nilai('📝', 'Meniru jawapan kawan', false, 'Kita buat kerja sendiri dengan jujur.'),
        nilai('🍬', 'Ambil gula-gula kawan tanpa izin', false, 'Minta izin dahulu sebelum ambil barang orang.'),
        nilai('🗣️', 'Mengaku apabila terpecahkan cawan', true, 'Bercakap benar ialah sikap jujur.'),
        { kind: 'pilih', prompt: 'Kamu jumpa wang di lantai kelas. Apa patut kamu buat?', speak: 'Kamu jumpa wang di lantai kelas. Apa patut kamu buat?', image: '💵', choices: ['Serah kepada guru 👩‍🏫', 'Simpan sendiri 🙈', 'Beli gula-gula 🍬'], answer: 'Serah kepada guru 👩‍🏫', solution: 'Serahkan kepada guru supaya pemiliknya dapat semula.' },
        { kind: 'pilih', prompt: 'Kamu terpecahkan pasu ibu. Apa patut kamu buat?', speak: 'Kamu terpecahkan pasu ibu. Apa patut kamu buat?', image: '🏺', choices: ['Beritahu ibu dan minta maaf', 'Sorokkan pasu itu', 'Salahkan adik'], answer: 'Beritahu ibu dan minta maaf', solution: 'Jujur dan minta maaf ialah perbuatan yang betul.' },
      ],
    },
    {
      level: 3,
      title: 'Unit 3',
      subtitle: 'Kasih Sayang & Tolong-menolong',
      emoji: '🤗',
      color: 'red',
      learn: [
        { emoji: '🤕', title: 'Bantu kawan yang jatuh', desc: 'Tanya "kamu okey?" dan bantu dia bangun.' },
        { emoji: '🐱', title: 'Sayangi haiwan', desc: 'Beri makan dan jangan sakiti haiwan.' },
        { emoji: '🧹', title: 'Bantu ibu bapa', desc: 'Tolong kemas rumah dan sidai baju.' },
        { emoji: '🍪', title: 'Berkongsi', desc: 'Kongsi makanan dan mainan dengan kawan.' },
        { emoji: '👵', title: 'Bantu orang tua', desc: 'Tolong bawa barang nenek yang berat.' },
      ],
      questions: [
        nilai('🤕', 'Bantu kawan yang jatuh', true, 'Membantu kawan ialah tanda kasih sayang.'),
        nilai('🐕', 'Membaling batu kepada kucing', false, 'Kita sayangi haiwan dan tidak menyakitinya.'),
        nilai('🍪', 'Berkongsi biskut dengan kawan', true, 'Berkongsi menggembirakan orang lain.'),
        nilai('🧸', 'Merampas mainan adik', false, 'Kita bergilir-gilir bermain dengan adik.'),
        nilai('🧺', 'Tolong ibu sidai baju', true, 'Menolong ibu bapa ialah perbuatan mulia.'),
        { kind: 'pilih', prompt: 'Kawan kamu menangis. Apa patut kamu buat?', speak: 'Kawan kamu menangis. Apa patut kamu buat?', image: '😢', choices: ['Pujuk dan tanya kenapa', 'Ketawakan dia', 'Biarkan sahaja'], answer: 'Pujuk dan tanya kenapa', solution: 'Kita ambil berat tentang perasaan kawan.' },
        { kind: 'pilih', prompt: 'Nenek bawa beg yang berat. Apa patut kamu buat?', speak: 'Nenek bawa beg yang berat. Apa patut kamu buat?', image: '👵', choices: ['Tolong bawakan beg', 'Jalan dahulu', 'Main telefon'], answer: 'Tolong bawakan beg', solution: 'Kita bantu orang tua dengan ikhlas.' },
      ],
    },
    {
      level: 4,
      title: 'Unit 4',
      subtitle: 'Bertanggungjawab',
      emoji: '🎒',
      color: 'orange',
      learn: [
        { emoji: '🧸', title: 'Simpan mainan', desc: 'Kemas mainan selepas bermain.' },
        { emoji: '🗑️', title: 'Buang sampah ke dalam tong', desc: 'Jaga kebersihan kelas dan kawasan sekolah.' },
        { emoji: '🎒', title: 'Kemas beg sekolah', desc: 'Sediakan buku mengikut jadual waktu.' },
        { emoji: '📚', title: 'Siapkan kerja sekolah', desc: 'Buat kerja rumah sebelum bermain.' },
        { emoji: '🧹', title: 'Ikut jadual bertugas', desc: 'Bersihkan kelas apabila tiba giliran kamu.' },
      ],
      questions: [
        nilai('🗑️', 'Buang sampah ke dalam tong', true, 'Itu sikap bertanggungjawab menjaga kebersihan.'),
        nilai('🍬', 'Buang pembalut gula-gula di lantai', false, 'Sampah mesti dibuang ke dalam tong.'),
        nilai('🧸', 'Kemas mainan selepas bermain', true, 'Kita bertanggungjawab atas barang sendiri.'),
        nilai('📚', 'Tidak siapkan kerja sekolah', false, 'Murid bertanggungjawab menyiapkan kerja sekolah.'),
        nilai('🧹', 'Menyapu kelas ikut jadual bertugas', true, 'Bertugas ikut giliran ialah tanggungjawab murid.'),
        { kind: 'pilih', prompt: 'Selepas bermain, apa patut kamu buat dengan mainan?', speak: 'Selepas bermain, apa patut kamu buat dengan mainan?', image: '🧩', choices: ['Simpan di tempatnya', 'Tinggal di lantai', 'Baling ke luar'], answer: 'Simpan di tempatnya', solution: 'Simpan mainan supaya rumah kemas dan mainan tidak rosak.' },
      ],
    },
  ],
}
