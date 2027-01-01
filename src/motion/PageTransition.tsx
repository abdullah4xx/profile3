import { useEffect } from 'react'
import { animate } from 'motion/react'
import { duration, easing } from './tokens'

/**
 * The page transition.
 *
 * The site has one document and a router that swaps the path in place, so the
 * transition is a curtain the router never has to know about: an internal link is
 * intercepted, a panel of the page colour rises from the bottom edge with a hairline
 * of accent on its leading edge, and the next document loads behind it. In-app
 * `navigate()` calls (the `app:navigate` event) get the same panel closing and then
 * continuing up and off the top, which is the only difference between the two.
 *
 * Nothing covers the page on arrival: there is no hook in the document before first
 * paint that a slice owns, so an arrival cover would flash. The shell can opt in
 * later with a one-line inline script if it wants one.
 */

const TICK = 'mo-curtain'
let curtain: HTMLDivElement | null = null
let installed = false

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function ensureCurtain(): HTMLDivElement {
  if (curtain && curtain.isConnected) return curtain
  const el = document.createElement('div')
  el.id = TICK
  el.className = 'mo-curtain'
  el.setAttribute('aria-hidden', 'true')
  el.dataset.state = 'idle'
  const edge = document.createElement('span')
  edge.className = 'mo-curtain__edge'
  el.appendChild(edge)
  document.body.appendChild(el)
  curtain = el
  return el
}

/** Slide the panel up over the page. Resolves when it is fully covering. */
export async function coverPage(): Promise<void> {
  if (prefersReduced()) return
  const el = ensureCurtain()
  el.dataset.state = 'cover'
  await animate(el, { y: ['100%', '0%'] }, { duration: duration.medium, ease: easing.in })
}

/** Continue the panel up and off the top, uncovering whatever is underneath. */
export async function revealPage(): Promise<void> {
  const el = curtain
  if (!el) return
  if (prefersReduced()) {
    el.dataset.state = 'idle'
    return
  }
  await animate(el, { y: ['0%', '-100%'] }, { duration: duration.large, ease: easing.wipe })
  el.dataset.state = 'idle'
  await animate(el, { y: '100%' }, { duration: 0 })
}

function isInternal(anchor: HTMLAnchorElement): boolean {
  if (anchor.dataset.noTransition !== undefined) return false
  if (anchor.hasAttribute('download')) return false
  if (anchor.target && anchor.target !== '_self') return false
  const raw = anchor.getAttribute('href')
  if (!raw || raw.startsWith('#')) return false
  if (/^(mailto|tel|javascript):/i.test(raw)) return false
  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin) return false
  if (url.pathname === window.location.pathname && url.search === window.location.search) return false
  return true
}

function onDocumentClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (prefersReduced()) return
  const target = event.target as Element | null
  const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!anchor || !isInternal(anchor)) return
  const url = new URL(anchor.href, window.location.href)
  event.preventDefault()
  void coverPage().then(() => window.location.assign(url.href))
}

let revealToken = 0

function onAppNavigate() {
  if (prefersReduced()) return
  const token = ++revealToken
  void coverPage().then(() => {
    if (token !== revealToken) return
    void revealPage()
  })
}

/**
 * Wire the transition to the router. Idempotent: calling it twice is a no-op, and
 * the returned function removes everything it added.
 */
export function installPageTransition(): () => void {
  if (typeof window === 'undefined' || installed) return () => {}
  installed = true
  ensureCurtain()
  document.addEventListener('click', onDocumentClick)
  window.addEventListener('app:navigate', onAppNavigate)

  return () => {
    document.removeEventListener('click', onDocumentClick)
    window.removeEventListener('app:navigate', onAppNavigate)
    curtain?.remove()
    curtain = null
    installed = false
  }
}

/** Mount this once, inside the shell, and the transition is live. */
export function PageTransition() {
  useEffect(() => installPageTransition(), [])
  return null
}

export default PageTransition
