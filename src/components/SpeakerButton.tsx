import { speak } from '../lib/audio'

/** Butang pembesar suara — baca teks soalan dengan kuat (Text-to-Speech). */
export function SpeakerButton({
  text,
  parts,
  onSpeak,
  className = '',
}: {
  text: string
  /** Serpihan untuk gubahan klip (cth banding nombor) — lihat speak(). */
  parts?: string[]
  /** Ganti cara bacaan (cth suara Inggeris). */
  onSpeak?: (text: string) => void
  className?: string
}) {
  return (
    <button
      onClick={() => (onSpeak ? onSpeak(text) : speak(text, parts))}
      aria-label="Dengar soalan"
      className={`duo-btn duo-white h-14 w-14 shrink-0 !rounded-full text-2xl ${className}`}
    >
      🔊
    </button>
  )
}
