import { formatPercent, formatProbability } from '@/features/forecast/utils/format'
import type { ReplayHorizonOutcome } from '../api/types'
import {
  directionLabel,
  horizonLabel,
  type LockedReplayPrediction,
} from './prediction'

/** One plain-English sentence for the reveal panel. */
export function summarizeReplayReveal(
  prediction: LockedReplayPrediction,
  outcome: ReplayHorizonOutcome,
): string {
  const horizon = horizonLabel(prediction.horizon).toLowerCase()
  const you = directionLabel(prediction.direction).toLowerCase()
  const model = directionLabel(outcome.direction_predicted).toLowerCase()
  const actual = directionLabel(outcome.direction_actual).toLowerCase()
  const realized = formatPercent(outcome.realized_return * 100, 2)
  const modelProb = formatProbability(outcome.prob_up)

  const youResult = prediction.direction === outcome.direction_actual ? 'right' : 'wrong'
  const modelResult = outcome.correct ? 'right' : 'wrong'

  return (
    `Over the ${horizon}, you called ${you} at ${prediction.confidence}% confidence ` +
    `and were ${youResult}; the model leaned ${model} (${modelProb} up) and was ${modelResult}; ` +
    `SPY actually moved ${actual} (${realized}).`
  )
}
