/** Skrol lancar, kecuali jika peranti ditetapkan kepada "kurangkan pergerakan". */
export function scrollBehavior(): ScrollBehavior {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}
