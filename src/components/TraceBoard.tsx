import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import type { Glyph } from '../data/strokes'
import { playTap } from '../lib/audio'

interface Pt {
  x: number
  y: number
}

type Sampled =
  | { kind: 'dot'; pts: [Pt] }
  | { kind: 'line'; d: string; len: number; pts: Pt[] }

/** Jarak antara titik sampel di sepanjang laluan (unit papan). */
const STEP = 2
/** Berapa jauh ke hadapan surihan boleh melompat bagi setiap langkah. */
const LOOKAHEAD = Math.round(20 / STEP)
/** Goresan dikira siap apabila tinggal sebanyak ini (murid sering angkat jari awal). */
const FINISH_SLACK = Math.round(7 / STEP)

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)

function sampleGlyph(glyph: Glyph): Sampled[] {
  return glyph.strokes.map((s) => {
    if (s.kind === 'dot') return { kind: 'dot', pts: [{ x: s.x, y: s.y }] }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', s.d)
    const len = path.getTotalLength()
    const n = Math.max(2, Math.round(len / STEP))
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const p = path.getPointAtLength((len * i) / n)
      return { x: p.x, y: p.y }
    })
    return { kind: 'line', d: s.d, len, pts }
  })
}

/**
 * Papan surih: murid mengikut garisan dengan jari mengikut tertib goresan.
 * Dakwat hanya bergerak ke hadapan apabila jari hampir dengan laluan, jadi arah
 * dan tertib yang salah tidak diterima. Untuk mula semula, tukar `key`.
 */
export function TraceBoard({
  glyph,
  ruled,
  guided,
  demo,
  label,
  onComplete,
  onMistake,
}: {
  glyph: Glyph
  ruled: boolean
  /** Papar nombor mula, anak panah dan garis putus-putus. */
  guided: boolean
  /** Naikkan nilai ini untuk memainkan tunjuk cara. */
  demo: number
  label: string
  onComplete: (mistakes: number) => void
  onMistake?: () => void
}) {
  const strokes = useMemo(() => sampleGlyph(glyph), [glyph])
  const svgRef = useRef<SVGSVGElement>(null)
  const [pos, setPos] = useState({ stroke: 0, idx: 0 })
  const posRef = useRef(pos)
  const mistakes = useRef(0)
  const last = useRef<Pt | null>(null)
  const pointer = useRef<number | null>(null)
  /** Jari sedang terkeluar — satu kesilapan dikira sekali sahaja. */
  const strayed = useRef(false)
  const [nudge, setNudge] = useState(0)
  const [pen, setPen] = useState<{ stroke: number; idx: number } | null>(null)

  const move = useCallback((next: { stroke: number; idx: number }) => {
    posRef.current = next
    setPos(next)
  }, [])

  // Tunjuk cara: pensel bergerak mengikut setiap goresan.
  useEffect(() => {
    if (!demo) return
    let raf = 0
    let start: number | null = null
    // Masa mula setiap goresan (ms), dengan jeda antara goresan.
    const spans = strokes.map((s) => (s.kind === 'dot' ? 250 : Math.max(450, s.len * 13)))
    const frame = (now: number) => {
      start ??= now
      let t = now - start
      for (let i = 0; i < strokes.length; i++) {
        if (t <= spans[i] + 250) {
          setPen({ stroke: i, idx: Math.round(Math.min(1, t / spans[i]) * (strokes[i].pts.length - 1)) })
          raf = requestAnimationFrame(frame)
          return
        }
        t -= spans[i] + 250
      }
      setPen(null)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      setPen(null)
    }
  }, [demo, strokes])

  const width = Math.max(120, glyph.w + 16)
  const left = (glyph.w - width) / 2
  const done = pos.stroke >= strokes.length

  function toBoard(e: { clientX: number; clientY: number }): { p: Pt; tol: number } | null {
    const m = svgRef.current?.getScreenCTM()
    if (!m) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    // Kira-kira 26 px pada skrin (selebar jari), tetapi tidak terlalu longgar.
    return { p: { x: p.x, y: p.y }, tol: Math.min(16, Math.max(10, 26 / m.a)) }
  }

  function mistake() {
    if (strayed.current) return
    strayed.current = true
    mistakes.current += 1
    setNudge((n) => n + 1)
    onMistake?.()
  }

  function finishStroke() {
    last.current = null
    pointer.current = null // angkat jari sebelum goresan seterusnya
    const next = posRef.current.stroke + 1
    move({ stroke: next, idx: 0 })
    if (next >= strokes.length) onComplete(mistakes.current)
    else playTap()
  }

  /** Majukan dakwat ke arah `p`; pulangkan true jika goresan siap. */
  function advance(p: Pt, tol: number): boolean {
    const { stroke, idx } = posRef.current
    const pts = strokes[stroke].pts
    let best = idx
    let bestD = Infinity
    for (let i = idx; i <= Math.min(pts.length - 1, idx + LOOKAHEAD); i++) {
      const d = dist(p, pts[i])
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    if (bestD <= tol) {
      strayed.current = false
      if (best > idx) move({ stroke, idx: best })
      return best >= pts.length - 1 - FINISH_SLACK
    }
    if (bestD > tol * 1.6) mistake()
    return false
  }

  function onDown(e: PointerEvent<SVGSVGElement>) {
    if (done || pointer.current !== null || (e.pointerType === 'mouse' && e.button !== 0)) return
    const b = toBoard(e)
    if (!b) return
    setPen(null)
    const cur = strokes[posRef.current.stroke]
    strayed.current = false
    if (dist(b.p, cur.pts[posRef.current.idx]) > b.tol * 1.5) {
      mistake()
      return
    }
    if (cur.kind === 'dot') {
      finishStroke()
      return
    }
    pointer.current = e.pointerId
    last.current = b.p
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Penunjuk sudah dilepaskan — surihan masih berfungsi di dalam papan.
    }
  }

  function onMove(e: PointerEvent<SVGSVGElement>) {
    if (pointer.current !== e.pointerId || !last.current) return
    const b = toBoard(e)
    if (!b) return
    // Isi ruang antara dua peristiwa supaya gerakan laju tidak terputus.
    const from = last.current
    const n = Math.max(1, Math.ceil(dist(from, b.p) / STEP))
    for (let i = 1; i <= n; i++) {
      const p = { x: from.x + ((b.p.x - from.x) * i) / n, y: from.y + ((b.p.y - from.y) * i) / n }
      if (advance(p, b.tol)) {
        finishStroke()
        return
      }
    }
    last.current = b.p
  }

  function onUp(e: PointerEvent<SVGSVGElement>) {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    last.current = null
  }

  const ink = (s: Sampled, idx: number, color: string, key: string) =>
    s.kind === 'dot' ? (
      <circle key={key} cx={s.pts[0].x} cy={s.pts[0].y} r={5.5} fill={color} />
    ) : (
      <path
        key={key}
        d={s.d}
        fill="none"
        stroke={color}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${(s.len * idx) / (s.pts.length - 1)} ${s.len + 20}`}
      />
    )

  const active = done ? null : strokes[pos.stroke]
  const target = active?.pts[pos.idx]
  const penAt = pen && strokes[pen.stroke]?.pts[pen.idx]

  return (
    <svg
      ref={svgRef}
      viewBox={`${left} -8 ${width} 136`}
      role="img"
      aria-label={`Surih ${label}`}
      className="w-full touch-none select-none"
      style={{ maxHeight: '42vh', aspectRatio: `${width} / 136` }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {ruled &&
        [20, 55, 90].map((y) => (
          <line
            key={y}
            x1={left}
            x2={left + width}
            y1={y}
            y2={y}
            stroke={y === 90 ? '#8fd3f7' : '#d5e9f5'}
            strokeWidth={1}
            strokeDasharray={y === 55 ? '4 3' : undefined}
          />
        ))}

      {/* Bentuk penuh sebagai panduan: saluran cerah bertepi gelap, supaya bentuknya
          jelas (kontras tepi >= 3:1) dan dakwat menonjol di dalamnya. */}
      {[
        { color: '#7c8798', grow: 2 },
        { color: '#eef1f5', grow: 0 },
      ].map(({ color, grow }) =>
        strokes.map((s, i) =>
          s.kind === 'dot' ? (
            <circle key={`${color}-${i}`} cx={s.pts[0].x} cy={s.pts[0].y} r={5.5 + grow / 2} fill={color} />
          ) : (
            <path key={`${color}-${i}`} d={s.d} fill="none" stroke={color} strokeWidth={10 + grow} strokeLinecap="round" strokeLinejoin="round" />
          ),
        ),
      )}

      {/* Dakwat murid */}
      {strokes.slice(0, pos.stroke).map((s, i) => ink(s, s.pts.length - 1, 'var(--color-duo-green)', `siap-${i}`))}
      {active?.kind === 'line' && pos.idx > 0 && ink(active, pos.idx, 'var(--color-duo-blue)', 'aktif')}

      {/* Arah goresan semasa */}
      {guided && !pen && active?.kind === 'line' && (
        <g pointerEvents="none">
          <path d={active.d} fill="none" stroke="#64748b" strokeWidth={1} strokeDasharray="3 3" />
          {[0.25, 0.55, 0.85].map((f) => {
            const i = Math.round((active.pts.length - 1) * f)
            if (i <= pos.idx + 4 || active.len < 20) return null
            const a = active.pts[i - 1]
            const b = active.pts[i]
            const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
            return (
              <path
                key={f}
                d="M-3 -3.2 L2 0 L-3 3.2"
                transform={`translate(${b.x} ${b.y}) rotate(${deg})`}
                fill="none"
                stroke="#334155"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          })}
        </g>
      )}

      {/* Titik mula */}
      {(guided || nudge > 0) && !pen && target && (
        <g key={`${pos.stroke}-${nudge}`} pointerEvents="none">
          <circle cx={target.x} cy={target.y} r={6} fill="var(--color-duo-green-bright)" opacity={0.35} className="animate-start-pulse" />
          <circle cx={target.x} cy={target.y} r={6} fill="var(--color-duo-green-dark)" />
          <text x={target.x} y={target.y + 3} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#fff">
            {pos.stroke + 1}
          </text>
        </g>
      )}

      {/* Tunjuk cara */}
      {pen && (
        <g pointerEvents="none">
          {strokes.slice(0, pen.stroke).map((s, i) => ink(s, s.pts.length - 1, 'var(--color-duo-orange)', `demo-${i}`))}
          {ink(strokes[pen.stroke], pen.idx, 'var(--color-duo-orange)', 'demo-aktif')}
          {penAt && <circle cx={penAt.x} cy={penAt.y} r={7} fill="var(--color-duo-orange-dark)" stroke="#fff" strokeWidth={2} />}
        </g>
      )}
    </svg>
  )
}
