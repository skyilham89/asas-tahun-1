// Tukar teks paparan kepada teks yang sedap didengar: tanpa emoji, simbol atau
// huruf Arab. Dikongsi oleh app dan pengumpul klip suara (scripts/_collect-entry.ts)
// supaya teks yang dibaca sentiasa sepadan dengan klip yang dirakam.

const ARABIC = '[\\u0600-\\u06ff\\u0750-\\u077f]+'

export const hasArabic = (text: string) => new RegExp(ARABIC).test(text)

export function sayable(text: string, lang: 'ms' | 'en' = 'ms'): string {
  const en = lang === 'en'
  return text
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f\u20e3]/gu, '')
    .replace(new RegExp(`Huruf ${ARABIC}`, 'g'), 'Huruf ini')
    .replace(new RegExp(`\\s*ialah ${ARABIC}(?=\\s*[—.])`, 'g'), '')
    .replace(new RegExp(ARABIC, 'g'), '')
    .replace(/["“”]/g, '')
    .replace(/\s*&\s*/g, en ? ' and ' : ' dan ')
    .replace(/(\w)–(\w)/g, en ? '$1 to $2' : '$1 hingga $2')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s*\+\s*/g, en ? ' and ' : ' campur ')
    .replace(/\s*=\s*/g, en ? ' makes ' : ' jadi ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?:])/g, '$1')
    .replace(/!,/g, '!')
    .trim()
}
