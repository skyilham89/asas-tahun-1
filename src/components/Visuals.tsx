import { useState } from 'react'
import type { QuestionVisual, ShapeKind } from '../types'
import { playTap } from '../lib/audio'

/** Kedudukan jarum dalam perkataan — bukan masa itu sendiri, kerana itulah soalannya. */
function clockText(hour: number, minute: number) {
  const h = hour % 12 || 12
  const short = minute === 0 ? `tepat pada ${h}` : `antara ${h} dan ${(h % 12) + 1}`
  return `Muka jam. Jarum pendek ${short}. Jarum panjang pada ${minute / 5 || 12}.`
}

/** Ciri bentuk tanpa menyebut namanya, supaya soalan masih perlu difikirkan. */
const SHAPE_TEXT: Record<ShapeKind, string> = {
  bulatan: 'Bentuk rata yang bulat, tiada sisi lurus dan tiada bucu',
  'segi-tiga': 'Bentuk rata dengan 3 sisi lurus dan 3 bucu',
  'segi-empat': 'Bentuk rata dengan 4 sisi yang sama panjang dan 4 bucu',
  'segi-empat-tepat': 'Bentuk rata dengan 4 bucu, 2 sisi panjang dan 2 sisi pendek',
  bujur: 'Bentuk rata seperti telur, tiada sisi lurus dan tiada bucu',
  'segi-lima': 'Bentuk rata dengan 5 sisi dan 5 bucu',
  'segi-enam': 'Bentuk rata dengan 6 sisi dan 6 bucu',
  bintang: 'Bentuk rata dengan 5 bucu tajam yang menonjol keluar',
  kubus: 'Bongkah dengan 6 muka yang semuanya sama besar',
  kuboid: 'Bongkah seperti kotak panjang, 6 muka yang tidak semuanya sama besar',
  sfera: 'Bongkah bulat seperti bola',
  kon: 'Bongkah dengan tapak bulat dan satu puncak tajam',
  silinder: 'Bongkah seperti tin, dengan 2 muka bulat di atas dan di bawah',
  piramid: 'Bongkah dengan tapak segi empat dan sisi segi tiga yang bertemu di puncak',
  prisma: 'Bongkah dengan 2 muka segi tiga yang sama di kedua-dua hujung',
}

/** Lukis muka jam analog dengan SVG. */
function ClockFace({ hour, minute }: { hour: number; minute: number }) {
  const size = 200
  const c = size / 2
  const r = c - 10

  // Sudut: 12 di atas, 0 darjah = atas, mengikut arah jam.
  const minuteAngle = (minute / 60) * 360
  const hourAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30

  const hand = (angleDeg: number, length: number) => {
    const a = ((angleDeg - 90) * Math.PI) / 180
    return { x: c + length * Math.cos(a), y: c + length * Math.sin(a) }
  }
  const mh = hand(minuteAngle, r * 0.78)
  const hh = hand(hourAngle, r * 0.5)

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-44 w-44 drop-shadow-md sm:h-52 sm:w-52" role="img" aria-label={clockText(hour, minute)}>
      <circle cx={c} cy={c} r={r} fill="#fffdf5" stroke="#8b5cf6" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 - 90) * Math.PI) / 180
        const x = c + (r - 20) * Math.cos(a)
        const y = c + (r - 20) * Math.sin(a)
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="18"
            fontWeight="700"
            fill="#6d28d9"
          >
            {i === 0 ? 12 : i}
          </text>
        )
      })}
      {/* jarum jam */}
      <line x1={c} y1={c} x2={hh.x} y2={hh.y} stroke="#4c1d95" strokeWidth="8" strokeLinecap="round" />
      {/* jarum minit */}
      <line x1={c} y1={c} x2={mh.x} y2={mh.y} stroke="#a855f7" strokeWidth="5" strokeLinecap="round" />
      <circle cx={c} cy={c} r="8" fill="#4c1d95" />
    </svg>
  )
}

/** Lukis bentuk 2D/3D dengan SVG. */
function ShapeDrawing({ shape }: { shape: ShapeKind }) {
  const stroke = '#be185d'
  const fill = '#fda4af'
  const common = { stroke, strokeWidth: 4, strokeLinejoin: 'round' as const }

  const content = () => {
    switch (shape) {
      case 'bulatan':
        return <circle cx="100" cy="100" r="70" fill={fill} {...common} />
      case 'segi-tiga':
        return <polygon points="100,25 175,170 25,170" fill={fill} {...common} />
      case 'segi-empat':
        return <rect x="35" y="35" width="130" height="130" rx="6" fill={fill} {...common} />
      case 'segi-empat-tepat':
        return <rect x="20" y="55" width="160" height="90" rx="6" fill={fill} {...common} />
      case 'bujur':
        return <ellipse cx="100" cy="100" rx="82" ry="52" fill={fill} {...common} />
      case 'segi-lima':
        return <polygon points="100,25 171,77 144,161 56,161 29,77" fill={fill} {...common} />
      case 'segi-enam':
        return <polygon points="100,25 165,62 165,138 100,175 35,138 35,62" fill={fill} {...common} />
      case 'bintang':
        return (
          <polygon
            points="100,20 119,74 176,75 130,110 147,165 100,132 53,165 70,110 24,75 81,74"
            fill={fill}
            {...common}
          />
        )
      case 'kubus':
        return (
          <g>
            <rect x="45" y="70" width="90" height="90" fill={fill} {...common} />
            <polygon points="45,70 75,40 165,40 135,70" fill="#fecdd3" {...common} />
            <polygon points="135,70 165,40 165,130 135,160" fill="#fb7185" {...common} />
          </g>
        )
      case 'kuboid':
        return (
          <g>
            <rect x="35" y="75" width="110" height="80" fill={fill} {...common} />
            <polygon points="35,75 60,45 170,45 145,75" fill="#fecdd3" {...common} />
            <polygon points="145,75 170,45 170,125 145,155" fill="#fb7185" {...common} />
          </g>
        )
      case 'sfera':
        return (
          <g>
            <circle cx="100" cy="100" r="70" fill={fill} {...common} />
            <ellipse cx="100" cy="100" rx="70" ry="24" fill="none" stroke={stroke} strokeWidth="3" strokeDasharray="6 6" />
            <circle cx="78" cy="78" r="14" fill="#ffe4e6" />
          </g>
        )
      case 'kon':
        return (
          <g>
            <polygon points="100,30 160,150 40,150" fill={fill} {...common} />
            <ellipse cx="100" cy="150" rx="60" ry="18" fill="#fb7185" {...common} />
          </g>
        )
      case 'silinder':
        return (
          <g>
            <rect x="45" y="55" width="110" height="90" fill={fill} stroke={stroke} strokeWidth="4" />
            <ellipse cx="100" cy="145" rx="55" ry="18" fill="#fb7185" {...common} />
            <ellipse cx="100" cy="55" rx="55" ry="18" fill="#fecdd3" {...common} />
          </g>
        )
      case 'piramid':
        return (
          <g>
            {/* tapak (perspektif) */}
            <polygon points="40,160 160,160 185,130 65,130" fill="#fb7185" {...common} />
            {/* muka hadapan */}
            <polygon points="100,35 40,160 160,160" fill={fill} {...common} />
            {/* muka kanan */}
            <polygon points="100,35 160,160 185,130" fill="#fda4af" {...common} />
          </g>
        )
      case 'prisma':
        return (
          <g>
            {/* muka kanan (segi empat) */}
            <polygon points="130,160 85,70 113,46 158,136" fill="#fb7185" {...common} />
            {/* muka hadapan (segi tiga) */}
            <polygon points="40,160 130,160 85,70" fill={fill} {...common} />
          </g>
        )
    }
  }

  return (
    <svg viewBox="0 0 200 200" className="h-40 w-40 drop-shadow-md sm:h-48 sm:w-48" role="img" aria-label={SHAPE_TEXT[shape]}>
      {content()}
    </svg>
  )
}

/**
 * Tolak interaktif ("ambil keluar"): tunjuk SEMUA buah dahulu, kemudian murid
 * mengetik untuk membuang `remove` biji satu per satu — jadi mereka sendiri yang
 * membuat operasi tolak dan mengira baki, bukannya diberi jawapan. Ketik buah
 * yang telah dibuang untuk memulihkannya (boleh betulkan tersilap).
 */
function TakeAway({ emoji, total, remove }: { emoji: string; total: number; remove: number }) {
  const [gone, setGone] = useState<boolean[]>(() => Array(total).fill(false))
  const goneCount = gone.reduce((n, g) => n + (g ? 1 : 0), 0)
  const done = goneCount >= remove

  const toggle = (i: number) => {
    setGone((prev) => {
      // Pulihkan jika sudah dibuang.
      if (prev[i]) {
        const next = [...prev]
        next[i] = false
        return next
      }
      // Jangan benarkan buang lebih daripada yang sepatutnya.
      if (prev.reduce((n, g) => n + (g ? 1 : 0), 0) >= remove) return prev
      const next = [...prev]
      next[i] = true
      return next
    })
    playTap()
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="status"
        className={`duo-chip text-center text-sm font-extrabold sm:text-base ${
          done ? 'text-[color:var(--color-duo-green-dark)]' : 'text-slate-600'
        }`}
      >
        {done ? '✅ Berapa yang tinggal? Kira! 🤔' : `👆 Ketik untuk buang ${remove} ${emoji} · ${goneCount}/${remove}`}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 text-4xl sm:text-5xl">
        {gone.map((isGone, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            aria-label={`Buang ${emoji} ${i + 1} daripada ${total}`}
            aria-pressed={isGone}
            className={`relative transition-transform active:scale-90 ${
              isGone ? 'opacity-40' : done ? 'animate-bounce-soft' : 'hover:scale-110'
            }`}
          >
            <span className={isGone ? 'grayscale' : ''}>{emoji}</span>
            {isGone && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-black text-[color:var(--color-duo-red)]">
                ✕
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

function ItemGroups({ emoji, groups }: { emoji: string; groups: number[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 text-4xl sm:text-5xl">
      <span role="img" aria-label={`${groups[0]} ${emoji}`} className="flex flex-wrap justify-center gap-1 rounded-2xl bg-white/60 p-2">
        {Array.from({ length: groups[0] }, (_, i) => (
          <span key={i}>{emoji}</span>
        ))}
      </span>
      <span className="text-3xl font-black text-slate-600">➕</span>
      <span role="img" aria-label={`${groups[1]} ${emoji}`} className="flex flex-wrap justify-center gap-1 rounded-2xl bg-white/60 p-2">
        {Array.from({ length: groups[1] }, (_, i) => (
          <span key={i}>{emoji}</span>
        ))}
      </span>
    </div>
  )
}

function Coin({ sen, label }: { sen: number; label: string }) {
  const color = sen >= 50 ? '#fbbf24' : sen >= 20 ? '#f59e0b' : '#d4d4d8'
  const ring = sen >= 50 ? '#b45309' : sen >= 20 ? '#92400e' : '#71717a'
  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16 sm:h-20 sm:w-20" role="img" aria-label={label}>
      <circle cx="40" cy="40" r="36" fill={color} stroke={ring} strokeWidth="4" />
      <circle cx="40" cy="40" r="28" fill="none" stroke={ring} strokeWidth="2" opacity="0.6" />
      <text x="40" y="36" textAnchor="middle" fontSize="20" fontWeight="800" fill={ring}>
        {sen}
      </text>
      <text x="40" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill={ring}>
        sen
      </text>
    </svg>
  )
}

function MoneyRow({ coins }: { coins: { sen: number; label: string }[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {coins.map((c, i) => (
        <Coin key={i} sen={c.sen} label={c.label} />
      ))}
    </div>
  )
}

function Sequence({ numbers }: { numbers: (number | null)[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
      {numbers.map((n, i) => (
        <div
          key={i}
          className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-black shadow sm:h-20 sm:w-20 sm:text-4xl ${
            n === null ? 'animate-bounce-soft bg-yellow-200 text-yellow-700' : 'bg-white text-sky-600'
          }`}
        >
          {n === null ? <span role="img" aria-label="nombor yang hilang">❓</span> : n}
        </div>
      ))}
    </div>
  )
}

/** Pecahan: bulatan (pai) atau segi empat tepat dibahagi sama rata. */
function FractionView({ shape, parts, shaded }: { shape: 'circle' | 'rect'; parts: number; shaded: number }) {
  const fill = 'var(--color-duo-orange-bright)'
  const empty = '#ffffff'
  const edge = '#9a3412'
  if (shape === 'rect') {
    const w = 180 / parts
    return (
      <svg viewBox="0 0 200 110" className="h-32 w-56 sm:h-36 sm:w-64" role="img" aria-label={`${shaded} daripada ${parts} bahagian berwarna`}>
        {Array.from({ length: parts }, (_, i) => (
          <rect key={i} x={10 + i * w} y={10} width={w} height={90} fill={i < shaded ? fill : empty} stroke={edge} strokeWidth="3" />
        ))}
      </svg>
    )
  }
  const c = 60
  const r = 52
  const sector = (i: number) => {
    const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2
    const a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2
    const x0 = c + r * Math.cos(a0)
    const y0 = c + r * Math.sin(a0)
    const x1 = c + r * Math.cos(a1)
    const y1 = c + r * Math.sin(a1)
    const large = 1 / parts > 0.5 ? 1 : 0
    return `M${c} ${c} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`
  }
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36 sm:h-44 sm:w-44" role="img" aria-label={`${shaded} daripada ${parts} bahagian berwarna`}>
      {parts === 1 ? (
        <circle cx={c} cy={c} r={r} fill={shaded ? fill : empty} stroke={edge} strokeWidth="3" />
      ) : (
        Array.from({ length: parts }, (_, i) => (
          <path key={i} d={sector(i)} fill={i < shaded ? fill : empty} stroke={edge} strokeWidth="3" strokeLinejoin="round" />
        ))
      )}
    </svg>
  )
}

/** Ukuran: pensel mendatar (panjang) atau gelas menegak berisi air (isi padu). */
function BarsView({ variant, bars }: { variant: 'pencil' | 'glass'; bars: { label: string; value: number }[] }) {
  if (variant === 'glass') {
    return (
      <div className="flex items-end justify-center gap-6">
        {bars.map((b) => (
          <div key={b.label} role="img" aria-label={`Gelas ${b.label}: air separas ${b.value} daripada 10`} className="flex flex-col items-center gap-2">
            <div className="relative h-32 w-16 overflow-hidden rounded-b-2xl border-4 border-t-0 border-slate-400 bg-white">
              <div
                className="absolute inset-x-0 bottom-0 bg-[color:var(--color-duo-blue-bright)] opacity-80"
                style={{ height: `${b.value * 10}%` }}
              />
            </div>
            <span className="text-2xl font-extrabold text-slate-700">{b.label}</span>
          </div>
        ))}
      </div>
    )
  }
  return (
    // Lebar tetap: bekas visual dipusatkan tanpa lebar, jadi peratus perlu rujukan sebenar.
    <div className="flex w-72 flex-col gap-3 sm:w-80">
      {bars.map((b) => (
        <div key={b.label} role="img" aria-label={`Pensel ${b.label}: panjang ${b.value} unit`} className="flex items-center gap-3">
          <span className="w-8 shrink-0 text-2xl font-extrabold text-slate-700">{b.label}</span>
          <div className="flex-1 border-l-4 border-slate-400 pl-0.5">
            <div className="flex items-center" style={{ width: `${b.value * 10}%` }}>
              <div className="h-6 flex-1 rounded-l-md bg-[color:var(--color-duo-yellow)] ring-2 ring-amber-600" />
              <div
                className="h-0 w-0 shrink-0 border-y-[12px] border-l-[18px] border-y-transparent border-l-amber-300"
                aria-hidden
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Piktograf: setiap emoji mewakili satu objek. */
function Pictograph({ rows }: { rows: { emoji: string; label: string; count: number }[] }) {
  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-2xl border-2 border-[color:var(--color-duo-swan)] bg-white p-3">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-3 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
          <span className="w-20 shrink-0 text-right text-base font-extrabold text-slate-600">{r.label}</span>
          <span role="img" aria-label={`${r.count} ${r.emoji}`} className="flex flex-wrap gap-1 text-2xl sm:text-3xl">
            {Array.from({ length: r.count }, (_, i) => (
              <span key={i}>{r.emoji}</span>
            ))}
          </span>
        </div>
      ))}
      <p className="text-center text-sm font-bold text-slate-500">Setiap gambar mewakili 1 benda</p>
    </div>
  )
}

export function QuestionVisualView({ visual }: { visual: QuestionVisual }) {
  switch (visual.kind) {
    case 'none':
      return null
    case 'items':
      return visual.op === '-' ? (
        <TakeAway emoji={visual.emoji} total={visual.groups[0]} remove={visual.groups[1]} />
      ) : (
        <ItemGroups emoji={visual.emoji} groups={visual.groups} />
      )
    case 'clock':
      return <ClockFace hour={visual.hour} minute={visual.minute} />
    case 'shape':
      return <ShapeDrawing shape={visual.shape} />
    case 'money':
      return <MoneyRow coins={visual.coins} />
    case 'sequence':
      return <Sequence numbers={visual.numbers} />
    case 'fraction':
      return <FractionView shape={visual.shape} parts={visual.parts} shaded={visual.shaded} />
    case 'bars':
      return <BarsView variant={visual.variant} bars={visual.bars} />
    case 'pictograph':
      return <Pictograph rows={visual.rows} />
  }
}
