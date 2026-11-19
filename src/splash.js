// Lifts the splash screen from index.html away like a curtain.
// First visit in a session: the brand intro plays for a moment before the site appears.
// Later loads in the same session: the splash lifts as soon as the app is ready.

const KEY = 'astra:splash-seen'
const FIRST_VISIT_MS = 1600

function seenThisSession() {
  try {
    if (sessionStorage.getItem(KEY)) return true
    sessionStorage.setItem(KEY, '1')
  } catch { /* storage blocked: treat as first visit */ }
  return false
}

/** Waits for the splash's minimum time, then calls `show` and lifts the splash. */
export function runSplash(show) {
  const el = document.getElementById('splash')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!el || reduce) { el?.remove(); show(); return }

  const wait = seenThisSession() ? 0 : Math.max(0, FIRST_VISIT_MS - performance.now())
  setTimeout(() => {
    show()
    // Next frame: the page is in place underneath, so the curtain reveals it (and the hero's intro plays).
    requestAnimationFrame(() => {
      el.classList.add('is-leaving')
      el.addEventListener('transitionend', () => el.remove(), { once: true })
      setTimeout(() => el.remove(), 1500) // fallback if the transition event never fires
    })
  }, wait)
}
