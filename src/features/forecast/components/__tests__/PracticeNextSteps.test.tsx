import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PracticeNextSteps } from '../PracticeNextSteps'
import { ROUTES } from '@/lib/constants/routes'

describe('PracticeNextSteps', () => {
  it('renders the prompt and practice links', () => {
    render(
      <MemoryRouter>
        <PracticeNextSteps
          data-testid="practice-next"
          prompt="Next:"
          links={[
            { to: ROUTES.REPLAY, label: 'Open Replay Lab' },
            { to: `${ROUTES.LEARN}#lesson-03`, label: 'Read lesson 03' },
          ]}
        />
      </MemoryRouter>,
    )

    const strip = screen.getByTestId('practice-next')
    expect(strip).toHaveTextContent(/^Next:/)
    expect(within(strip).getByRole('link', { name: /open replay lab/i })).toHaveAttribute(
      'href',
      ROUTES.REPLAY,
    )
    expect(within(strip).getByRole('link', { name: /read lesson 03/i })).toHaveAttribute(
      'href',
      `${ROUTES.LEARN}#lesson-03`,
    )
  })
})
