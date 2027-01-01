import { installPageTransition } from './PageTransition'

/**
 * Side-effect entry for the motion system: publish the motion preference on the
 * document so CSS can key off it, and put the page transition on the router.
 *
 * Importing anything from `./index` runs this, so a slice gets both by using any
 * primitive. The shell can also import this file once from `main.tsx`.
 */

function paint() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
}

function start() {
  paint()
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  query.addEventListener('change', paint)
  installPageTransition()
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true })
  } else {
    start()
  }
}
