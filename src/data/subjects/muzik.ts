// Modul Pendidikan Muzik Tahun 1 — alat muzik dan konsep bunyi asas
// (tinggi/rendah, kuat/lembut, cepat/perlahan, panjang/pendek). Bunyi dijana
// terus dengan Web Audio, jadi tiada fail audio diperlukan.
import type { Note } from '../../lib/audio'
import type { SubjectModule, SubjectQuestion } from './types'

const REST: Note = { f: 0, d: 0.5 }
const C4 = 262
const G4 = 392
const C5 = 523
// A3 (220 Hz): nada rendah paling bawah yang masih jelas pada pembesar suara telefon.
const LOW = 220
const A5 = 880

/** Dua bunyi berturut — murid banding bunyi KEDUA dengan yang pertama. */
const pair = (a: Note, b: Note): Note[] => [a, REST, b]
const beat = (gap: number, count = 6): Note[] =>
  Array.from({ length: count }, () => [{ f: C5, d: 0.12 }, { f: 0, d: gap }]).flat()

function banding(sound: Note[], prompt: string, choices: [string, string], answer: string, solution: string): SubjectQuestion {
  return { kind: 'dengar', prompt, speak: prompt, sound, choices: [...choices], answer, solution }
}

export const MUZIK: SubjectModule = {
  id: 'muzik',
  title: 'Pendidikan Muzik',
  emoji: '🎵',
  tagline: 'Alat muzik, tinggi-rendah & rentak',
  color: 'purple',
  lang: 'ms',
  badge: { id: 'bintang-muzik', name: 'Bintang Muzik', emoji: '🎵', requiredCorrect: 15 },
  units: [
    {
      level: 1,
      title: 'Unit 1',
      subtitle: 'Alat Muzik',
      emoji: '🥁',
      color: 'purple',
      learn: [
        { emoji: '🥁', title: 'Dram', desc: 'Dipalu dengan kayu pemukul.' },
        { emoji: '🪘', title: 'Kompang', desc: 'Alat muzik tradisional Melayu yang dipalu dengan tangan.' },
        { emoji: '🎸', title: 'Gitar', desc: 'Talinya dipetik.' },
        { emoji: '🎻', title: 'Biola', desc: 'Talinya digesek.' },
        { emoji: '🎺', title: 'Trompet', desc: 'Ditiup.' },
        { emoji: '🎹', title: 'Piano', desc: 'Kekunci ditekan.' },
      ],
      questions: [
        { kind: 'pilih', prompt: 'Apakah nama alat muzik ini?', speak: 'Apakah nama alat muzik ini?', image: '🎸', choices: ['Gitar', 'Biola', 'Piano'], answer: 'Gitar', solution: 'Ini ialah gitar.' },
        { kind: 'pilih', prompt: 'Apakah nama alat muzik ini?', speak: 'Apakah nama alat muzik ini?', image: '🎹', choices: ['Piano', 'Dram', 'Trompet'], answer: 'Piano', solution: 'Ini ialah piano.' },
        { kind: 'pilih', prompt: 'Apakah nama alat muzik ini?', speak: 'Apakah nama alat muzik ini?', image: '🎺', choices: ['Trompet', 'Gitar', 'Biola'], answer: 'Trompet', solution: 'Ini ialah trompet.' },
        { kind: 'pilih', prompt: 'Alat muzik mana yang DITIUP?', speak: 'Alat muzik mana yang ditiup?', choices: ['🎺', '🥁', '🎸'], answer: '🎺', solution: 'Trompet 🎺 dimainkan dengan ditiup.' },
        { kind: 'pilih', prompt: 'Alat muzik mana yang DIPALU?', speak: 'Alat muzik mana yang dipalu?', choices: ['🥁', '🎻', '🎹'], answer: '🥁', solution: 'Dram 🥁 dimainkan dengan dipalu.' },
        { kind: 'pilih', prompt: 'Alat muzik mana yang talinya DIGESEK?', speak: 'Alat muzik mana yang talinya digesek?', choices: ['🎻', '🎺', '🥁'], answer: '🎻', solution: 'Biola 🎻 dimainkan dengan menggesek tali.' },
        { kind: 'sort', prompt: 'Bagaimana alat ini dimainkan?', speak: 'Kompang. Dipalu atau ditiup?', image: '🪘', itemLabel: 'Kompang', bins: ['Dipalu ✋', 'Ditiup 💨'], answer: 'Dipalu ✋', solution: 'Kompang dipalu dengan tangan.' },
        { kind: 'sort', prompt: 'Bagaimana alat ini dimainkan?', speak: 'Gitar. Dipetik atau ditiup?', image: '🎸', itemLabel: 'Gitar', bins: ['Dipetik 🤏', 'Ditiup 💨'], answer: 'Dipetik 🤏', solution: 'Tali gitar dipetik.' },
      ],
    },
    {
      level: 2,
      title: 'Unit 2',
      subtitle: 'Tinggi & Rendah',
      emoji: '🎼',
      color: 'blue',
      learn: [
        { emoji: '🐦', title: 'Bunyi tinggi', desc: 'Nyaring seperti kicauan burung.', sound: [{ f: A5, d: 0.6 }] },
        { emoji: '🐻', title: 'Bunyi rendah', desc: 'Dalam seperti suara beruang.', sound: [{ f: LOW, d: 0.6 }] },
        { emoji: '⬆️', title: 'Bunyi naik', desc: 'Dari rendah ke tinggi.', sound: [{ f: C4, d: 0.3 }, { f: 330, d: 0.3 }, { f: G4, d: 0.3 }, { f: C5, d: 0.4 }] },
        { emoji: '⬇️', title: 'Bunyi turun', desc: 'Dari tinggi ke rendah.', sound: [{ f: C5, d: 0.3 }, { f: G4, d: 0.3 }, { f: 330, d: 0.3 }, { f: C4, d: 0.4 }] },
      ],
      questions: [
        banding(pair({ f: C4, d: 0.5 }, { f: C5, d: 0.5 }), 'Dengar. Bunyi KEDUA lebih tinggi atau lebih rendah?', ['Lebih tinggi ⬆️', 'Lebih rendah ⬇️'], 'Lebih tinggi ⬆️', 'Bunyi kedua lebih tinggi.'),
        banding(pair({ f: A5, d: 0.5 }, { f: C4, d: 0.5 }), 'Dengar. Bunyi KEDUA lebih tinggi atau lebih rendah?', ['Lebih tinggi ⬆️', 'Lebih rendah ⬇️'], 'Lebih rendah ⬇️', 'Bunyi kedua lebih rendah.'),
        banding(pair({ f: LOW, d: 0.5 }, { f: G4, d: 0.5 }), 'Dengar. Bunyi KEDUA lebih tinggi atau lebih rendah?', ['Lebih tinggi ⬆️', 'Lebih rendah ⬇️'], 'Lebih tinggi ⬆️', 'Bunyi kedua lebih tinggi.'),
        banding(pair({ f: C5, d: 0.5 }, { f: LOW, d: 0.5 }), 'Dengar. Bunyi KEDUA lebih tinggi atau lebih rendah?', ['Lebih tinggi ⬆️', 'Lebih rendah ⬇️'], 'Lebih rendah ⬇️', 'Bunyi kedua lebih rendah.'),
        banding([{ f: C4, d: 0.3 }, { f: 330, d: 0.3 }, { f: G4, d: 0.3 }, { f: C5, d: 0.4 }], 'Dengar. Bunyi ini naik atau turun?', ['Naik ⬆️', 'Turun ⬇️'], 'Naik ⬆️', 'Bunyi itu naik dari rendah ke tinggi.'),
        banding([{ f: C5, d: 0.3 }, { f: G4, d: 0.3 }, { f: 330, d: 0.3 }, { f: C4, d: 0.4 }], 'Dengar. Bunyi ini naik atau turun?', ['Naik ⬆️', 'Turun ⬇️'], 'Turun ⬇️', 'Bunyi itu turun dari tinggi ke rendah.'),
        { kind: 'pilih', prompt: 'Haiwan mana bunyinya TINGGI?', speak: 'Haiwan mana bunyinya tinggi?', choices: ['🐦', '🐻', '🐄'], answer: '🐦', solution: 'Kicauan burung 🐦 bunyinya tinggi.' },
      ],
    },
    {
      level: 3,
      title: 'Unit 3',
      subtitle: 'Kuat & Lembut',
      emoji: '🔊',
      color: 'red',
      learn: [
        { emoji: '🔊', title: 'Bunyi kuat', desc: 'Seperti guruh dan dram.', sound: [{ f: G4, d: 0.6, g: 1 }] },
        { emoji: '🔈', title: 'Bunyi lembut', desc: 'Seperti bisikan.', sound: [{ f: G4, d: 0.6, g: 0.18 }] },
        { emoji: '🤫', title: 'Bila perlu lembut?', desc: 'Di perpustakaan dan ketika adik sedang tidur.' },
      ],
      questions: [
        banding(pair({ f: G4, d: 0.5, g: 0.18 }, { f: G4, d: 0.5, g: 1 }), 'Dengar. Bunyi KEDUA lebih kuat atau lebih lembut?', ['Lebih kuat 🔊', 'Lebih lembut 🔈'], 'Lebih kuat 🔊', 'Bunyi kedua lebih kuat.'),
        banding(pair({ f: G4, d: 0.5, g: 1 }, { f: G4, d: 0.5, g: 0.18 }), 'Dengar. Bunyi KEDUA lebih kuat atau lebih lembut?', ['Lebih kuat 🔊', 'Lebih lembut 🔈'], 'Lebih lembut 🔈', 'Bunyi kedua lebih lembut.'),
        banding(pair({ f: C5, d: 0.5, g: 0.18 }, { f: C5, d: 0.5, g: 1 }), 'Dengar. Bunyi KEDUA lebih kuat atau lebih lembut?', ['Lebih kuat 🔊', 'Lebih lembut 🔈'], 'Lebih kuat 🔊', 'Bunyi kedua lebih kuat.'),
        { kind: 'pilih', prompt: 'Yang mana bunyinya KUAT?', speak: 'Yang mana bunyinya kuat?', choices: ['⛈️', '🐜', '🍃'], answer: '⛈️', solution: 'Guruh ⛈️ bunyinya kuat.' },
        { kind: 'pilih', prompt: 'Di mana kita perlu bercakap dengan LEMBUT?', speak: 'Di mana kita perlu bercakap dengan lembut?', choices: ['Perpustakaan 📚', 'Padang 🏟️', 'Taman permainan 🛝'], answer: 'Perpustakaan 📚', solution: 'Kita bercakap dengan lembut di perpustakaan.' },
      ],
    },
    {
      level: 4,
      title: 'Unit 4',
      subtitle: 'Cepat & Perlahan',
      emoji: '🐇',
      color: 'green',
      learn: [
        { emoji: '🐇', title: 'Rentak cepat', desc: 'Laju seperti arnab berlari.', sound: beat(0.08) },
        { emoji: '🐢', title: 'Rentak perlahan', desc: 'Lambat seperti kura-kura berjalan.', sound: beat(0.6, 4) },
        { emoji: '🎵', title: 'Bunyi panjang', desc: 'Bunyi yang berterusan lama.', sound: [{ f: C5, d: 1.4 }] },
        { emoji: '🎶', title: 'Bunyi pendek', desc: 'Bunyi yang cepat berhenti.', sound: [{ f: C5, d: 0.12 }] },
      ],
      questions: [
        banding(beat(0.08), 'Dengar. Rentak ini cepat atau perlahan?', ['Cepat 🐇', 'Perlahan 🐢'], 'Cepat 🐇', 'Rentak itu cepat seperti arnab.'),
        banding(beat(0.6, 4), 'Dengar. Rentak ini cepat atau perlahan?', ['Cepat 🐇', 'Perlahan 🐢'], 'Perlahan 🐢', 'Rentak itu perlahan seperti kura-kura.'),
        banding(beat(0.1, 8), 'Dengar. Rentak ini cepat atau perlahan?', ['Cepat 🐇', 'Perlahan 🐢'], 'Cepat 🐇', 'Rentak itu cepat.'),
        banding([{ f: C5, d: 1.4 }], 'Dengar. Bunyi ini panjang atau pendek?', ['Panjang 🎵', 'Pendek 🎶'], 'Panjang 🎵', 'Bunyi itu berterusan lama — panjang.'),
        banding([{ f: C5, d: 0.12 }], 'Dengar. Bunyi ini panjang atau pendek?', ['Panjang 🎵', 'Pendek 🎶'], 'Pendek 🎶', 'Bunyi itu cepat berhenti — pendek.'),
        banding(pair({ f: G4, d: 0.15 }, { f: G4, d: 1.2 }), 'Dengar. Bunyi KEDUA lebih panjang atau lebih pendek?', ['Lebih panjang 🎵', 'Lebih pendek 🎶'], 'Lebih panjang 🎵', 'Bunyi kedua lebih panjang.'),
        { kind: 'pilih', prompt: 'Haiwan mana bergerak dengan PERLAHAN?', speak: 'Haiwan mana bergerak dengan perlahan?', choices: ['🐢', '🐇', '🐆'], answer: '🐢', solution: 'Kura-kura 🐢 bergerak perlahan.' },
      ],
    },
  ],
}
