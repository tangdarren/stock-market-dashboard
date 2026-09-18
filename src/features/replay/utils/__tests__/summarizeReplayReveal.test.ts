import { describe, expect, it } from 'vitest'
import { summarizeReplayReveal } from '../summarizeReplayReveal'

describe('summarizeReplayReveal', () => {
  it('explains you vs model vs realized outcome in one sentence', () => {
    const text = summarizeReplayReveal(
      {
        horizon: 1,
        direction: 'up',
        confidence: 70,
        probUp: 0.7,
      },
      {
        horizon_days: 1,
        prob_up: 0.58,
        direction_predicted: 'up',
        realized_return: -0.0123,
        direction_actual: 'down',
        predicted: 1,
        actual: 0,
        correct: false,
      },
    )

    expect(text).toMatch(/one trading session/i)
    expect(text).toMatch(/you called up at 70%/i)
    expect(text).toMatch(/were wrong/i)
    expect(text).toMatch(/model leaned up/i)
    expect(text).toMatch(/was wrong/i)
    expect(text).toMatch(/moved down/i)
    expect(text).toMatch(/-1\.23%/)
  })

  it('marks both as right when directions match reality', () => {
    const text = summarizeReplayReveal(
      {
        horizon: 5,
        direction: 'down',
        confidence: 60,
        probUp: 0.4,
      },
      {
        horizon_days: 5,
        prob_up: 0.42,
        direction_predicted: 'down',
        realized_return: -0.02,
        direction_actual: 'down',
        predicted: 0,
        actual: 0,
        correct: true,
      },
    )

    expect(text).toMatch(/five trading sessions/i)
    expect(text).toMatch(/were right/i)
    expect(text).toMatch(/was right/i)
  })
})
