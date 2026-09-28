import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function scrollToHashTarget(id: string): boolean {
  const target = document.getElementById(id)
  if (!target || typeof target.scrollIntoView !== 'function') return false
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  })
  return true
}

/**
 * On pathname changes: scroll to top, unless the URL has a section hash —
 * then scroll that element into view (retrying briefly while async page
 * content mounts).
 */
export function useScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const rawId = hash.startsWith('#') ? hash.slice(1) : hash
    const id = rawId ? decodeURIComponent(rawId) : ''

    if (!id) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    let cancelled = false
    let timeoutId: number | undefined
    let attempts = 0
    const maxAttempts = 40

    const tryScroll = () => {
      if (cancelled) return
      if (scrollToHashTarget(id)) return
      attempts += 1
      if (attempts < maxAttempts) {
        timeoutId = window.setTimeout(tryScroll, 50)
      }
    }

    const rafId = window.requestAnimationFrame(tryScroll)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [pathname, hash])
}
