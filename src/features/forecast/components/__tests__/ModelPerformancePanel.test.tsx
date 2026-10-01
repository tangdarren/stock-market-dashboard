import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ModelPerformancePanel } from '../ModelPerformancePanel'
import { ROUTES } from '@/lib/constants/routes'

describe('ModelPerformancePanel', () => {
  it('shows a learner-friendly empty state instead of training runbook copy', () => {
    render(
      <MemoryRouter>
        <ModelPerformancePanel />
      </MemoryRouter>,
    )

    const empty = screen.getByTestId('performance-empty-state')
    expect(
      within(empty).getByRole('heading', {
        name: /reliability metrics are not loaded yet/i,
      }),
    ).toBeInTheDocument()
    expect(empty.textContent).toMatch(/accuracy, calibration/i)
    expect(empty.textContent).not.toMatch(/train_models\.py/i)
    expect(
      within(empty).getByRole('link', { name: /model monitor/i }),
    ).toHaveAttribute('href', ROUTES.MONITOR)
    expect(
      within(empty).getByRole('link', { name: /learn lesson 05/i }),
    ).toHaveAttribute('href', `${ROUTES.LEARN}#lesson-05`)
  })
})
