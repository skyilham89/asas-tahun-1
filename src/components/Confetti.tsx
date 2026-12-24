const COLORS = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#f472b6']

/** Hujan confetti ringkas berasaskan CSS. Letak dalam bekas `fixed inset-0`. */
export function Confetti({ pieces = 60 }: { pieces?: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {Array.from({ length: pieces }, (_, i) => {
        const left = (i * 97) % 100
        const delay = (i % 10) * 0.12
        const duration = 1.8 + ((i * 7) % 12) / 10
        const color = COLORS[i % COLORS.length]
        const size = 8 + (i % 4) * 3
        return (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: `${left}%`,
              top: '-10vh',
              width: size,
              height: size * 1.4,
              background: color,
              borderRadius: i % 2 ? '50%' : '2px',
              animation: `confetti-fall ${duration}s linear ${delay}s forwards`,
            }}
          />
        )
      })}
    </div>
  )
}
