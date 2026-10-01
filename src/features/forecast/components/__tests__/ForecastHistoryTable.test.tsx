import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ForecastHistoryTable } from '../ForecastHistoryTable'
import { ROUTES } from '@/lib/constants/routes'

describe('ForecastHistoryTable', () => {
  it('shows a learner-friendly empty state instead of training runbook copy', () => {
    render(
      <MemoryRouter>
        <ForecastHistoryTable records={[]} />
      </MemoryRouter>,
    )

    const empty = screen.getByTestId('forecast-history-empty-state')
    expect(
      within(empty).getByRole('heading', {
        name: /no historical forecasts to review yet/i,
      }),
    ).toBeInTheDocument()
    expect(empty.textContent).toMatch(/walk-forward history/i)
    expect(empty.textContent).not.toMatch(/train the models/i)
    expect(
      within(empty).getByRole('link', { name: /replay lab/i }),
    ).toHaveAttribute('href', ROUTES.REPLAY)
    expect(
      within(empty).getByRole('link', { name: /learn lesson 01/i }),
    ).toHaveAttribute('href', `${ROUTES.LEARN}#lesson-01`)
  })
})
