import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  filterAttemptsByResult,
  ReplayPerformancePanel,
} from '../ReplayPerformancePanel'
import type { ReplayAttempt, ReplayPerformanceSummary } from '../../history'

function sampleAttempt(overrides: Partial<ReplayAttempt> = {}): ReplayAttempt {
  return {
    id: 'a1',
    replayDate: '2024-09-16',
    horizon: 1,
    userDirection: 'up',
    userConfidence: 60,
    userProbUp: 0.6,
    modelProbUp: 0.55,
    modelDirection: 'up',
    actualDirection: 'up',
    realizedReturn: 0.01,
    userCorrect: true,
    modelCorrect: true,
    brierScore: 0.16,
    completedAt: '2024-09-16T20:00:00.000Z',
    ...overrides,
  }
}

const summary: ReplayPerformanceSummary = {
  totalAttempts: 2,
  userAccuracy: 0.5,
  modelAccuracy: 0.5,
  averageBrierScore: 0.2,
  currentStreak: 0,
  bestStreak: 1,
}

describe('filterAttemptsByResult', () => {
  const attempts = [
    sampleAttempt({ id: 'ok', userCorrect: true }),
    sampleAttempt({ id: 'miss', userCorrect: false, actualDirection: 'down' }),
  ]

  it('filters to correct, incorrect, or all', () => {
    expect(filterAttemptsByResult(attempts, 'all')).toHaveLength(2)
    expect(filterAttemptsByResult(attempts, 'correct').map((a) => a.id)).toEqual([
      'ok',
    ])
    expect(filterAttemptsByResult(attempts, 'incorrect').map((a) => a.id)).toEqual([
      'miss',
    ])
  })
})

describe('ReplayPerformancePanel history filter', () => {
  it('lets the learner filter recent attempts by result', async () => {
    const user = userEvent.setup()
    render(
      <ReplayPerformancePanel
        summary={summary}
        recent={[
          sampleAttempt({ id: 'ok', replayDate: '2024-09-16', userCorrect: true }),
          sampleAttempt({
            id: 'miss',
            replayDate: '2024-09-13',
            userCorrect: false,
            actualDirection: 'down',
            realizedReturn: -0.01,
          }),
        ]}
        onClear={vi.fn()}
      />,
    )

    expect(screen.getByText(/showing 2 of 2 recent/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^correct$/i }))
    expect(screen.getByText(/showing 1 of 2 recent/i)).toBeInTheDocument()
    expect(screen.getByText(/correct only/i)).toBeInTheDocument()
    expect(screen.getAllByText('2024-09-16').length).toBeGreaterThan(0)
    expect(screen.queryByText('2024-09-13')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^incorrect$/i }))
    expect(screen.getAllByText('2024-09-13').length).toBeGreaterThan(0)
    expect(screen.queryByText('2024-09-16')).not.toBeInTheDocument()
  })
})

describe('ReplayPerformancePanel empty state', () => {
  it('offers a CTA to load a random session when history is empty', async () => {
    const user = userEvent.setup()
    const onStartPractice = vi.fn()
    const emptySummary: ReplayPerformanceSummary = {
      totalAttempts: 0,
      userAccuracy: null,
      modelAccuracy: null,
      averageBrierScore: null,
      currentStreak: 0,
      bestStreak: 0,
    }

    render(
      <ReplayPerformancePanel
        summary={emptySummary}
        recent={[]}
        onClear={vi.fn()}
        onStartPractice={onStartPractice}
      />,
    )

    expect(screen.getByText(/no completed forecasts yet/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /start a practice session/i }))
    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })
})
