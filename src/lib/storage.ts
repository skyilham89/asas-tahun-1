import type { Profile } from '../types'

const KEY = 'matematik-t1:profiles'
const ACTIVE_KEY = 'matematik-t1:active'

/** Digunakan hanya jika Local Storage dihalang/penuh, supaya app masih boleh dimainkan. */
let memory: Profile[] | null = null

export function loadProfiles(): Profile[] {
  if (memory) return memory
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Profile[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Ubah profil berdasarkan data TERKINI dalam storan — bukan salinan dalam
 * memori tab ini, yang mungkin sudah lama jika app dibuka dalam dua tab.
 */
export function changeProfiles(change: (latest: Profile[]) => Profile[]): Profile[] {
  const next = change(loadProfiles())
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    memory = null
  } catch {
    memory = next
  }
  return next
}

/** Panggil `fn` apabila tab lain menyimpan profil, atau apabila tab ini dibuka semula. */
export function onProfilesChanged(fn: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) fn()
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') fn()
  }
  window.addEventListener('storage', onStorage)
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    window.removeEventListener('storage', onStorage)
    document.removeEventListener('visibilitychange', onVisible)
  }
}

export function getActiveName(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY)
  } catch {
    return null
  }
}

export function setActiveName(name: string | null): void {
  try {
    if (name) localStorage.setItem(ACTIVE_KEY, name)
    else localStorage.removeItem(ACTIVE_KEY)
  } catch {
    // Storan dihalang — pilihan pemain hanya kekal sehingga app ditutup.
  }
}

export function createProfile(name: string, avatar: string): Profile {
  return { name, avatar, stars: 0, badges: [], progress: {} }
}
