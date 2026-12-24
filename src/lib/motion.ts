/** Peranti ditetapkan kepada "kurangkan pergerakan"? */
export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Skrol lancar, kecuali jika peranti ditetapkan kepada "kurangkan pergerakan". */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}
