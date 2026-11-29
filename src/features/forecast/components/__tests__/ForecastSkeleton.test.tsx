import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ForecastSkeleton } from '../ForecastSkeleton'

describe('ForecastSkeleton', () => {
  it('announces loading to assistive tech while pulse blocks stay decorative', () => {
    render(<ForecastSkeleton />)

    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveTextContent(/loading market outlook/i)
  })
})
