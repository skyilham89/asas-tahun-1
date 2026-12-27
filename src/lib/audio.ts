// Kesan bunyi ringkas melalui Web Audio API (tiada fail audio diperlukan)
// dan bacaan soalan melalui klip audio pra-rakam (paling natural & sama di
// semua peranti). Jika klip tiada untuk sesuatu teks (cth soalan matematik
// dinamik), ia jatuh balik ke Web Speech API (TTS peranti).

import ttsManifest from '../data/ttsManifest.json'
import ttsManifestEn from '../data/ttsManifestEn.json'

// ---------------------------------------------------------------------------
// Senyap: matikan bacaan automatik & kesan bunyi (pilihan diingat pada peranti).
// ---------------------------------------------------------------------------
const MUTED_KEY = 'matematik-t1:muted'
const mutedListeners = new Set<() => void>()
let muted = false
try {
  muted = localStorage.getItem(MUTED_KEY) === '1'
} catch {
  // Storan dihalang — bermula dengan bunyi.
}

export const isMuted = () => muted

export function setMuted(value: boolean) {
  muted = value
  if (value) stopSpeaking()
  try {
    localStorage.setItem(MUTED_KEY, value ? '1' : '0')
  } catch {
    // Pilihan hanya kekal sehingga app ditutup.
  }
  mutedListeners.forEach((fn) => fn())
}

export function onMutedChanged(fn: () => void): () => void {
  mutedListeners.add(fn)
  return () => mutedListeners.delete(fn)
}

/** Bunyi yang bermula SENDIRI (bukan kerana butang dengar ditekan) mesti melalui ini. */
export function autoPlay(play: () => void) {
  if (!muted) play()
}

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  // Pelayar menghentikan audio sehingga ada interaksi pengguna.
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

// Safari (dan sesetengah pelayar) memulakan AudioContext dalam keadaan
// "suspended" dan resume() berjalan secara tak segerak. Jadi nada PERTAMA
// selepas sentuhan boleh hilang kerana ia dijadualkan sebelum konteks bangun.
// Kita "buka kunci" audio pada interaksi pertama: cipta konteks, resume, dan
// mainkan satu bunyi senyap supaya konteks benar-benar hidup selepas itu.
if (typeof window !== 'undefined') {
  let unlocked = false
  const unlock = () => {
    if (unlocked) return
    const ac = getCtx()
    if (!ac) return
    void ac.resume()
    // Bunyi senyap untuk "menghidupkan" konteks pada Safari.
    try {
      const buffer = ac.createBuffer(1, 1, 22050)
      const src = ac.createBufferSource()
      src.buffer = buffer
      src.connect(ac.destination)
      src.start(0)
    } catch {
      // abaikan — tidak kritikal
    }
    if (ac.state === 'running') {
      unlocked = true
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('touchstart', unlock)
  window.addEventListener('keydown', unlock)
}

// iPhone/iPad: secara lalai Web Audio disenyapkan oleh suis senyap peranti
// (berbeza dengan klip suara <audio>). Safari 17+ membenarkan kita meminta
// sesi "playback" supaya kesan bunyi tetap kedengaran.
if (typeof navigator !== 'undefined') {
  try {
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'playback'
  } catch {
    // abaikan — pelayar lain tidak menyokongnya
  }
}

/** Kesan bunyi dikuatkan berbanding nilai `gain` asal (diukur: dahulu ~−30 dB, terlalu perlahan). */
const SFX_BOOST = 3

/**
 * AudioContext yang baru dicipta melaporkan currentTime = 0 sehingga peranti
 * audio benar-benar bermula. Bunyi yang dijadualkan pada masa itu sudah "lepas"
 * apabila jam mula bergerak, lalu senyap — punca ketikan PERTAMA tiada bunyi.
 * Tunggu sebentar (maks ~200 ms) sehingga jam bergerak.
 */
function whenClockRunning(ac: AudioContext, fn: () => void, tries = 0) {
  if (ac.currentTime > 0 || tries >= 10) {
    fn()
    return
  }
  setTimeout(() => whenClockRunning(ac, fn, tries + 1), 20)
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = 'sine', gain = 0.2) {
  if (muted) return
  const ac = getCtx()
  if (!ac) return
  whenClockRunning(ac, () => {
    // Sedikit masa hadapan supaya peristiwa tidak jatuh pada masa yang sudah lepas.
    const t0 = ac.currentTime + 0.015 + start
    const level = Math.min(1, gain * SFX_BOOST)
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    // Serangan pantas, tahan separuh tempoh, kemudian reput — lebih jelas
    // daripada sampul yang mula pudar serta-merta.
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(level, t0 + 0.008)
    g.gain.setValueAtTime(level, t0 + duration * 0.5)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
    osc.connect(g)
    g.connect(getMusicOut(ac))
    osc.start(t0)
    osc.stop(t0 + duration + 0.02)
  })
}

/** Melodi ceria naik — jawapan betul. */
export function playCorrect() {
  tone(523.25, 0, 0.14, 'triangle') // C5
  tone(659.25, 0.12, 0.14, 'triangle') // E5
  tone(783.99, 0.24, 0.22, 'triangle') // G5
}

/** Nada lembut turun — jawapan salah (tidak menakutkan). */
export function playWrong() {
  tone(392.0, 0, 0.18, 'sine') // G4
  tone(293.66, 0.16, 0.26, 'sine') // D4
}

/** Fanfare tamat kuiz. */
export function playFinish() {
  tone(523.25, 0, 0.15, 'triangle')
  tone(659.25, 0.13, 0.15, 'triangle')
  tone(783.99, 0.26, 0.15, 'triangle')
  tone(1046.5, 0.39, 0.3, 'triangle')
}

/** Bunyi "pop" ringkas untuk setiap ketikan butang. */
export function playTap() {
  tone(880, 0, 0.1, 'triangle', 0.18)
}

// ---------------------------------------------------------------------------
// Text-to-Speech
// ---------------------------------------------------------------------------

// Senarai suara dimuatkan secara tak segerak oleh pelayar. Kita simpan (cache)
// dan "panaskan" awal supaya tidak kosong semasa ketikan pertama pengguna
// (punca biasa "tiada bunyi" di Safari / pelayar lain selain localhost).
let cachedVoices: SpeechSynthesisVoice[] = []

function refreshVoices() {
  const v = window.speechSynthesis?.getVoices?.() ?? []
  if (v.length) cachedVoices = v
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  refreshVoices()
  // Event ini terpicu apabila senarai suara siap dimuatkan.
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices)
}

// Beri markah setiap suara supaya kita pilih yang paling NATURAL, bukan sekadar
// yang pertama dijumpai. Keutamaan: bahasa yang betul (ms, kemudian id yang
// hampir sama) + suara berkualiti tinggi (Google/neural/enhanced/online).
// Suara macOS "compact" (cth Amira) bunyi robotik; suara Google dalam talian
// (cth "Google Bahasa Indonesia") jauh lebih semula jadi — jadi kita utamakannya.
function scoreVoice(v: SpeechSynthesisVoice): number {
  const lang = (v.lang || '').toLowerCase()
  const name = (v.name || '').toLowerCase()
  let score = 0

  // Padanan bahasa (perkataan asas Melayu = Indonesia, jadi id sangat hampir).
  if (/ms[-_]?my|^ms\b/.test(lang)) score += 1000
  else if (/id[-_]?id|^id\b/.test(lang)) score += 800
  else if (/^en[-_]?/.test(lang)) score += 100

  // Bonus kualiti: suara neural / Google / enhanced bunyi lebih semula jadi.
  if (/google|natural|neural|wavenet|enhanced|premium|siri/.test(name)) score += 400

  // Suara dalam talian (localService === false) biasanya lebih berkualiti
  // daripada suara "compact" tempatan.
  if (v.localService === false) score += 120

  return score
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  if (!cachedVoices.length) refreshVoices()
  const voices = cachedVoices
  if (!voices.length) return undefined
  // Pilih markah tertinggi; jika seri, kekal pada yang pertama.
  let best = voices[0]
  let bestScore = scoreVoice(best)
  for (const v of voices) {
    const s = scoreVoice(v)
    if (s > bestScore) {
      best = v
      bestScore = s
    }
  }
  // Jika tiada satu pun suara relevan (ms/id/en), biar undefined supaya
  // utter() guna lalai pelayar.
  return bestScore > 0 ? best : voices[0]
}

function utter(text: string, voice: SpeechSynthesisVoice | undefined) {
  const synth = window.speechSynthesis
  if (!synth) return
  const u = new SpeechSynthesisUtterance(text)
  if (voice) {
    u.voice = voice
    u.lang = voice.lang
  } else {
    // Tiada suara dikenali — biar pelayar guna suara lalai (jangan paksa ms-MY
    // kerana sesetengah pelayar terus senyap jika tiada suara ms-MY).
    u.lang = 'ms-MY'
  }
  // Sedikit perlahan + nada hampir semula jadi: lebih jelas & mesra untuk
  // kanak-kanak, dan mengurangkan kesan "robot".
  u.rate = 0.92
  u.pitch = 1.05
  synth.speak(u)
}

// Bacaan menerusi Web Speech API (TTS peranti) — digunakan sebagai sandaran
// apabila tiada klip pra-rakam untuk teks berkenaan.
function webSpeak(text: string) {
  const synth = window.speechSynthesis
  if (!synth) return
  synth.cancel()

  const voice = pickVoice()
  if (voice || cachedVoices.length) {
    utter(text, voice)
    return
  }

  // Suara belum siap dimuatkan: cuba sekali lagi sebaik sahaja ia tersedia.
  const once = () => {
    refreshVoices()
    synth.removeEventListener?.('voiceschanged', once)
    utter(text, pickVoice())
  }
  synth.addEventListener?.('voiceschanged', once)
  // Jaring keselamatan jika event tidak terpicu.
  setTimeout(() => {
    if (!cachedVoices.length) return
    synth.removeEventListener?.('voiceschanged', once)
    utter(text, pickVoice())
  }, 250)
}

// ---------------------------------------------------------------------------
// Klip audio pra-rakam (MP3 statik di public/tts/) — suara paling natural dan
// sama di semua peranti/pelayar. Manifest memetakan teks → nama fail.
// ---------------------------------------------------------------------------
const CLIP_MANIFEST = ttsManifest as Record<string, string>
const CLIP_BASE = (import.meta.env.BASE_URL || '/') + 'tts/'
let currentAudio: HTMLAudioElement | null = null
// Token jujukan: setiap main baharu / stop menaikkannya supaya onended lama
// berhenti meneruskan jujukan klip yang telah dibatalkan.
let playToken = 0

/**
 * Baca teks dengan suara paling natural yang ada:
 *  1. Klip pra-rakam untuk teks penuh (paling baik), jika ada.
 *  2. Jika `parts` diberi & setiap serpihan ada klip → gubah (main berturutan).
 *     Berguna untuk teks dinamik (cth banding nombor rawak).
 *  3. Jika tidak → TTS peranti (Web Speech API).
 */
export function speak(text: string, parts?: string[]) {
  const key = text.trim()
  const file = CLIP_MANIFEST[key]
  if (file) {
    playClips([file], text)
    return
  }

  // Cuba gubah daripada serpihan — hanya jika SEMUA serpihan ada klipnya.
  if (parts && parts.length) {
    const files: string[] = []
    let complete = true
    for (const p of parts) {
      const f = CLIP_MANIFEST[p.trim()]
      if (!f) {
        complete = false
        break
      }
      files.push(f)
    }
    if (complete) {
      playClips(files, text)
      return
    }
  }

  // Tiada klip (cth teks dinamik tanpa serpihan) → guna TTS peranti.
  webSpeak(text)
}

// Mainkan satu atau beberapa klip berturutan. `fallbackText` dibaca oleh TTS
// peranti jika klip PERTAMA gagal dimuatkan/dimainkan (cth autoplay disekat).
function playClips(files: string[], fallbackText: string, fallback: (t: string) => void = webSpeak) {
  stopSpeaking()
  const token = ++playToken
  let i = 0
  const playNext = () => {
    if (token !== playToken) return // dibatalkan oleh stop / main baharu
    if (i >= files.length) {
      currentAudio = null
      return
    }
    const first = i === 0
    const audio = new Audio(CLIP_BASE + files[i++])
    currentAudio = audio
    audio.onended = playNext
    audio.play().catch(() => {
      if (token !== playToken) return
      currentAudio = null
      // Hanya jatuh balik ke TTS jika klip pertama gagal; jika tidak, biar senyap.
      if (first) fallback(fallbackText)
    })
  }
  playNext()
}

let onListEnd: (() => void) | null = null

/**
 * Baca satu senarai (cth menu) satu demi satu. `onStep` menerima indeks yang
 * sedang dibaca supaya skrin boleh menyerlahkannya, dan null apabila tamat/dihentikan.
 */
export function speakList(texts: string[], onStep: (index: number | null) => void) {
  stopSpeaking()
  const token = playToken
  onListEnd = () => onStep(null)
  const step = (i: number) => {
    if (token !== playToken) return
    if (i >= texts.length) {
      stopSpeaking()
      return
    }
    onStep(i)
    const next = () => step(i + 1)
    const file = CLIP_MANIFEST[texts[i]]
    if (!file) {
      setTimeout(next, 800)
      return
    }
    const audio = new Audio(CLIP_BASE + file)
    currentAudio = audio
    audio.onended = next
    audio.play().catch(() => setTimeout(next, 800))
  }
  step(0)
}

/** Not muzik yang sedang/bakal berbunyi — supaya boleh dihentikan. */
let activeNotes: OscillatorNode[] = []

/** Hentikan semua suara dan muzik (kesan bunyi butang tidak terjejas). */
export function stopSpeaking() {
  playToken++
  const ended = onListEnd
  onListEnd = null
  ended?.()
  for (const o of activeNotes) o.stop()
  activeNotes = []
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
  window.speechSynthesis?.cancel()
}

// ---------------------------------------------------------------------------
// Bahasa Inggeris — guna suara Inggeris peranti (bukan klip Melayu).
// ---------------------------------------------------------------------------
function pickEnglishVoice(): SpeechSynthesisVoice | undefined {
  if (!cachedVoices.length) refreshVoices()
  let best: SpeechSynthesisVoice | undefined
  let bestScore = -1
  for (const v of cachedVoices) {
    const lang = (v.lang || '').toLowerCase()
    if (!/^en[-_]?/.test(lang)) continue
    const name = (v.name || '').toLowerCase()
    let score = 0
    if (/en[-_](gb|us)/.test(lang)) score += 50
    if (/google|natural|neural|enhanced|premium|siri/.test(name)) score += 400
    if (v.localService === false) score += 120
    if (score > bestScore) {
      best = v
      bestScore = score
    }
  }
  return best
}

const CLIP_MANIFEST_EN = ttsManifestEn as Record<string, string>

/** Baca teks Inggeris: klip pra-rakam (suara Inggeris) jika ada, jika tidak suara peranti. */
export function speakEnglish(text: string) {
  const file = CLIP_MANIFEST_EN[text.trim()]
  if (file) {
    playClips([file], text, webSpeakEnglish)
    return
  }
  webSpeakEnglish(text)
}

function webSpeakEnglish(text: string) {
  stopSpeaking()
  const synth = window.speechSynthesis
  if (!synth) return
  const u = new SpeechSynthesisUtterance(text)
  const voice = pickEnglishVoice()
  if (voice) u.voice = voice
  u.lang = voice?.lang || 'en-GB'
  u.rate = 0.85
  u.pitch = 1.05
  synth.speak(u)
}

// ---------------------------------------------------------------------------
// Muzik — mainkan jujukan nada (frekuensi 0 = senyap/rehat).
// ---------------------------------------------------------------------------
export interface Note {
  /** Frekuensi Hz; 0 = rehat. */
  f: number
  /** Tempoh dalam saat. */
  d: number
  /** Kekuatan relatif 0–1 (lalai 0.7). */
  g?: number
}

// Rantai keluaran muzik: pemampat menangkap puncak sahaja (ambang tinggi) supaya
// bunyi boleh dikuatkan tanpa pecah, tetapi beza "kuat" dan "lembut" kekal jelas.
let musicOut: AudioNode | null = null

function getMusicOut(ac: AudioContext): AudioNode {
  if (musicOut) return musicOut
  const comp = ac.createDynamicsCompressor()
  comp.threshold.value = -6
  comp.knee.value = 6
  comp.ratio.value = 4
  comp.attack.value = 0.003
  comp.release.value = 0.15
  const master = ac.createGain()
  master.gain.value = 0.9
  comp.connect(master)
  master.connect(ac.destination)
  musicOut = comp
  return comp
}

/**
 * Satu not muzik yang jelas pada pembesar suara telefon:
 *  - segi tiga (asas lembut) + gigi gergaji ditapis (harmonik) — harmonik
 *    membolehkan nada rendah "kedengaran" walaupun pembesar suara kecil
 *    tidak dapat memainkan frekuensi asasnya;
 *  - sampul tahan (sustain): bunyi kekal kuat sepanjang tempoh, bukan pudar
 *    serta-merta seperti tone().
 */
function musicNote(ac: AudioContext, freq: number, start: number, duration: number, level: number) {
  const t0 = ac.currentTime + start
  const release = Math.min(0.08, duration / 3)
  const env = ac.createGain()
  env.gain.setValueAtTime(0, t0)
  env.gain.linearRampToValueAtTime(level, t0 + 0.012)
  env.gain.setValueAtTime(level, t0 + duration - release)
  env.gain.linearRampToValueAtTime(0, t0 + duration)

  const filter = ac.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = Math.min(4000, freq * 6)

  const body = ac.createOscillator()
  body.type = 'triangle'
  body.frequency.value = freq
  const bodyGain = ac.createGain()
  bodyGain.gain.value = 0.7

  const edge = ac.createOscillator()
  edge.type = 'sawtooth'
  edge.frequency.value = freq
  const edgeGain = ac.createGain()
  edgeGain.gain.value = 0.35

  body.connect(bodyGain).connect(filter)
  edge.connect(edgeGain).connect(filter)
  filter.connect(env).connect(getMusicOut(ac))
  for (const o of [body, edge]) {
    o.start(t0)
    o.stop(t0 + duration + 0.02)
    activeNotes.push(o)
  }
}

/** Mainkan jujukan not. `g` 0–1 ialah kekuatan relatif (lalai 0.7). */
export function playNotes(notes: Note[]) {
  stopSpeaking()
  const ac = getCtx()
  if (!ac) return
  let at = 0.03
  for (const n of notes) {
    if (n.f > 0) musicNote(ac, n.f, at, n.d, n.g ?? 0.7)
    at += n.d + 0.04
  }
}
