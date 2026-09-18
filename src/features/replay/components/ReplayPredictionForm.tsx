import type { KeyboardEvent } from 'react'
import { cn } from '@/lib/utils/cn'
import { formatProbability } from '@/features/forecast/utils/format'
import type { ReplayDirection } from '../api/types'
import {
  CONFIDENCE_MAX,
  CONFIDENCE_MIN,
  horizonLabel,
  impliedProbUp,
  type ReplayForecastHorizon,
  type ReplayPredictionDraft,
} from '../utils/prediction'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0c14]'

const optionBase =
  'rounded-xl border px-4 py-3 text-left text-sm transition-colors border-white/20 bg-white/[0.05]'

const HORIZONS = [1, 5] as const
const DIRECTIONS = [
  { value: 'up' as const, label: 'Up' },
  { value: 'down' as const, label: 'Down' },
]

interface ReplayPredictionFormProps {
  draft: ReplayPredictionDraft
  frozen: boolean
  canLock: boolean
  onHorizonChange: (horizon: ReplayForecastHorizon) => void
  onDirectionChange: (direction: ReplayDirection) => void
  onConfidenceChange: (confidence: number) => void
  onLock: () => void
}

export function ReplayPredictionForm({
  draft,
  frozen,
  canLock,
  onHorizonChange,
  onDirectionChange,
  onConfidenceChange,
  onLock,
}: ReplayPredictionFormProps) {
  const confidence = draft.confidence ?? CONFIDENCE_MIN
  const previewProb =
    draft.direction != null
      ? impliedProbUp(draft.direction, confidence)
      : null

  const handleHorizonKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (frozen) return
    const next = cycleOption(event.key, HORIZONS, draft.horizon)
    if (next == null) return
    event.preventDefault()
    onHorizonChange(next)
  }

  const handleDirectionKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (frozen) return
    const values = DIRECTIONS.map((item) => item.value)
    const next = cycleOption(event.key, values, draft.direction)
    if (next == null) return
    event.preventDefault()
    onDirectionChange(next)
  }

  return (
    <section
      id="replay-prediction-form"
      aria-label="Configure your prediction"
      tabIndex={-1}
      className="space-y-6 outline-none"
    >
      <div>
        <h2 className="text-lg font-semibold text-white">Your prediction</h2>
        <p className="mt-1 text-sm text-slate-400">
          Choose a forecast horizon, direction, and confidence. Locking freezes your
          choices before the historical outcome is revealed.
        </p>
      </div>

      {!frozen ? (
        <PreLockChecklist
          horizonReady={draft.horizon != null}
          directionReady={draft.direction != null}
          confidenceReady={draft.confidence != null}
          confidence={confidence}
          horizon={draft.horizon}
          direction={draft.direction}
        />
      ) : null}

      <fieldset disabled={frozen} className="space-y-3 disabled:opacity-80">
        <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
          Forecast horizon
        </legend>
        <div
          className="grid gap-2 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Forecast horizon"
          onKeyDown={handleHorizonKeyDown}
        >
          {HORIZONS.map((horizon) => {
            const selected = draft.horizon === horizon
            return (
              <button
                key={horizon}
                type="button"
                role="radio"
                aria-checked={selected}
                data-selected={selected ? 'true' : 'false'}
                tabIndex={
                  frozen
                    ? -1
                    : selected || (draft.horizon == null && horizon === HORIZONS[0])
                      ? 0
                      : -1
                }
                disabled={frozen}
                onClick={() => onHorizonChange(horizon)}
                className={cn(
                  optionBase,
                  focusRing,
                  selected
                    ? 'border-[#00FFB2]/60 bg-[#00FFB2]/15 text-white'
                    : 'text-slate-200 hover:border-[#00FFB2]/35 hover:bg-white/[0.07]',
                  frozen && 'cursor-not-allowed text-slate-300',
                )}
              >
                <span className="font-medium">{horizonLabel(horizon)}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset disabled={frozen} className="space-y-3 disabled:opacity-80">
        <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
          Direction
        </legend>
        <div
          className="grid gap-2 sm:grid-cols-2"
          role="radiogroup"
          aria-label="Direction"
          onKeyDown={handleDirectionKeyDown}
        >
          {DIRECTIONS.map((option) => {
            const selected = draft.direction === option.value
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                data-selected={selected ? 'true' : 'false'}
                tabIndex={
                  frozen
                    ? -1
                    : selected ||
                        (draft.direction == null && option.value === DIRECTIONS[0].value)
                      ? 0
                      : -1
                }
                disabled={frozen}
                onClick={() => onDirectionChange(option.value)}
                className={cn(
                  optionBase,
                  focusRing,
                  selected &&
                    option.value === 'up' &&
                    'border-[#00FFB2]/60 bg-[#00FFB2]/15 text-[#00FFB2]',
                  selected &&
                    option.value === 'down' &&
                    'border-red-400/55 bg-red-400/15 text-red-300',
                  !selected && 'text-slate-200 hover:border-white/30 hover:bg-white/[0.07]',
                  frozen && 'cursor-not-allowed',
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-3">
        <label htmlFor="replay-confidence" className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Confidence
          </span>
          <span className="mt-1 block text-sm text-slate-300">{confidence}%</span>
        </label>
        <input
          id="replay-confidence"
          type="range"
          min={CONFIDENCE_MIN}
          max={CONFIDENCE_MAX}
          step={1}
          value={confidence}
          disabled={frozen}
          aria-valuemin={CONFIDENCE_MIN}
          aria-valuemax={CONFIDENCE_MAX}
          aria-valuenow={confidence}
          aria-valuetext={`${confidence} percent`}
          onChange={(event) => onConfidenceChange(Number(event.target.value))}
          className={cn(
            'w-full accent-[#00FFB2] disabled:cursor-not-allowed disabled:opacity-60',
            focusRing,
            'rounded-lg',
          )}
        />
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>{CONFIDENCE_MIN}%</span>
          <span>{CONFIDENCE_MAX}%</span>
        </div>
      </div>

      {previewProb != null ? (
        <p className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
          Implied probability of an upward outcome:{' '}
          <span className="font-mono font-semibold text-white">
            {formatProbability(previewProb)}
          </span>
        </p>
      ) : null}

      {!frozen ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLock}
            disabled={!canLock}
            className={cn(
              'rounded-xl bg-[#00FFB2] px-4 py-2.5 text-sm font-semibold text-black transition-colors',
              'hover:bg-[#00e6a0] disabled:cursor-not-allowed disabled:opacity-50',
              focusRing,
            )}
          >
            Lock prediction
          </button>
          {!canLock ? (
            <p className="text-xs text-slate-500" role="status">
              Select a horizon and direction to lock.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

function PreLockChecklist({
  horizonReady,
  directionReady,
  confidenceReady,
  confidence,
  horizon,
  direction,
}: {
  horizonReady: boolean
  directionReady: boolean
  confidenceReady: boolean
  confidence: number
  horizon: ReplayForecastHorizon | null
  direction: ReplayDirection | null
}) {
  const items = [
    {
      id: 'horizon',
      ready: horizonReady,
      label: 'Horizon',
      detail: horizonReady && horizon != null ? horizonLabel(horizon) : 'Pick 1-day or 5-day',
    },
    {
      id: 'direction',
      ready: directionReady,
      label: 'Direction',
      detail: directionReady && direction != null ? direction.toUpperCase() : 'Choose up or down',
    },
    {
      id: 'confidence',
      ready: confidenceReady,
      label: 'Confidence',
      detail: confidenceReady ? `${confidence}%` : 'Set confidence',
    },
  ] as const

  return (
    <div
      className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
      data-testid="pre-lock-checklist"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        Before you lock
      </p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-2 text-sm">
            <span
              aria-hidden
              className={cn(
                'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold',
                item.ready
                  ? 'border-[#00FFB2]/50 bg-[#00FFB2]/15 text-[#00FFB2]'
                  : 'border-white/15 text-slate-600',
              )}
            >
              {item.ready ? '✓' : ''}
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  'font-medium',
                  item.ready ? 'text-slate-200' : 'text-slate-400',
                )}
              >
                {item.label}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">{item.detail}</span>
            </span>
            <span className="sr-only">
              {item.ready ? `${item.label} ready` : `${item.label} incomplete`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function cycleOption<T>(
  key: string,
  options: readonly T[],
  current: T | null,
): T | null {
  if (options.length === 0) return null
  const index = current == null ? -1 : options.indexOf(current)

  if (key === 'ArrowRight' || key === 'ArrowDown' || key === ' ') {
    if (key === ' ' && current != null) return null
    const nextIndex = index < 0 ? 0 : (index + 1) % options.length
    return options[nextIndex] ?? null
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    const nextIndex = index <= 0 ? options.length - 1 : index - 1
    return options[nextIndex] ?? null
  }
  if (key === 'Home') return options[0] ?? null
  if (key === 'End') return options[options.length - 1] ?? null
  return null
}
