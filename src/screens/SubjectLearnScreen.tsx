import { useEffect, useState } from 'react'
import type { SubjectModule } from '../data/subjects/types'
import { getSubjectUnit } from '../data/subjects'
import { playNotes, playTap, speak, speakEnglish, stopSpeaking } from '../lib/audio'
import { langOf, useCardAnnouncement } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { BackButton } from './ProfileScreen'

export function SubjectLearnScreen({ mod, level, card: startCard = 0, onCard, onBack }: { mod: SubjectModule; level: number; card?: number; onCard: (card: number) => void; onBack: () => void }) {
  const unit = getSubjectUnit(mod, level)
  const [index, setIndex] = useState(startCard)

  // Ingat kad semasa untuk "Sambung belajar".
  useEffect(() => onCard(index), [index])

  // Hentikan bacaan kad lama apabila bertukar kad atau keluar.
  useEffect(() => stopSpeaking, [index])

  const card = unit?.learn[index % unit.learn.length]
  useCardAnnouncement(index, `${card?.title}. ${card?.desc}`, mod.lang)

  if (!unit || !card) return null

  const readAloud = card.speak ?? `${card.title}. ${card.desc}`
  const say = (t: string) => (mod.lang === 'en' ? speakEnglish(t) : speak(t))

  return (
    <div className="page page-learn flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <SoundButton />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold text-slate-700">
            {mod.emoji} <span lang={mod.lang}>{unit.subtitle}</span> · Belajar
          </h1>
          <p className="font-bold text-slate-600">Ketik 🔊 untuk dengar</p>
        </div>
      </div>

      <div key={index} className="learn-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
        {card.glyph ? (
          <div lang={langOf(card.glyph, mod.lang)} className={`text-8xl font-bold text-slate-800 sm:text-9xl ${mod.glyphClass ?? ''}`}>{card.glyph}</div>
        ) : null}
        <div className={card.glyph ? 'text-5xl' : 'text-8xl'}>{card.emoji}</div>
        <h2 lang={mod.lang} className="text-3xl font-extrabold text-slate-800">{card.title}</h2>
        <p lang={mod.lang} className="max-w-md text-xl font-bold text-slate-600">{card.desc}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => say(readAloud)} className="duo-btn duo-blue px-6 py-3 text-xl">
            🔊 Dengar
          </button>
          {card.sound && (
            <button onClick={() => playNotes(card.sound!)} className="duo-btn duo-purple px-6 py-3 text-xl">
              🎵 Main bunyi
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => {
            playTap()
            setIndex((i) => Math.max(0, i - 1))
          }}
          disabled={index === 0}
          className="duo-btn duo-white whitespace-nowrap px-4 py-3 text-base sm:px-6 sm:text-lg"
        >
          ⬅️ Sebelum
        </button>
        <span className="font-extrabold text-slate-600">
          {index + 1} / {unit.learn.length}
        </span>
        <button
          onClick={() => {
            playTap()
            setIndex((i) => Math.min(unit.learn.length - 1, i + 1))
          }}
          disabled={index >= unit.learn.length - 1}
          className="duo-btn duo-white whitespace-nowrap px-4 py-3 text-base sm:px-6 sm:text-lg"
        >
          Seterusnya ➡️
        </button>
      </div>
    </div>
  )
}
