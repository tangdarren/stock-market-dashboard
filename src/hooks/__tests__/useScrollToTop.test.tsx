import { useEffect } from 'react'
import { render, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useScrollToTop } from '../useScrollToTop'

function ScrollHost() {
  useScrollToTop()
  return (
    <div>
      <section id="explanation">Explanation</section>
      <section id="historical-matches">Analogues</section>
    </div>
  )
}

function NavigateOnMount({ to }: { to: string }) {
  const navigate = useNavigate()
  useEffect(() => {
    navigate(to)
  }, [navigate, to])
  return null
}

describe('useScrollToTop', () => {
  const scrollIntoView = vi.fn()
  const scrollTo = vi.fn()

  beforeEach(() => {
    scrollIntoView.mockReset()
    scrollTo.mockReset()
    Element.prototype.scrollIntoView = scrollIntoView
    window.scrollTo = scrollTo as typeof window.scrollTo
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('scrolls to top when the URL has no hash', async () => {
    render(
      <MemoryRouter initialEntries={['/market']}>
        <ScrollHost />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
    })
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('scrolls the matching section into view when a hash is present', async () => {
    render(
      <MemoryRouter initialEntries={['/market#explanation']}>
        <ScrollHost />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(scrollIntoView).toHaveBeenCalled()
    })
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('scrolls to a hash after in-app navigation', async () => {
    render(
      <MemoryRouter initialEntries={['/learn']}>
        <Routes>
          <Route
            path="/learn"
            element={
              <>
                <NavigateOnMount to="/market#historical-matches" />
                <ScrollHost />
              </>
            }
          />
          <Route path="/market" element={<ScrollHost />} />
        </Routes>
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(scrollIntoView).toHaveBeenCalled()
    })
  })
})
