import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FadeContent } from '@/features/ui/components/FadeContent'
import { GlassCard } from '@/features/ui/components/GlassCard'
import { ReplayIndicatorsPanel } from '@/features/replay/components/ReplayIndicatorsPanel'
import { ReplayLockedPrediction } from '@/features/replay/components/ReplayLockedPrediction'
import { ReplayOutcomeComparison } from '@/features/replay/components/ReplayOutcomeComparison'
import { ReplayPerformancePanel } from '@/features/replay/components/ReplayPerformancePanel'
import { ReplayPredictionForm } from '@/features/replay/components/ReplayPredictionForm'
import { ReplayPriceChart } from '@/features/replay/components/ReplayPriceChart'
import { ReplaySessionControls } from '@/features/replay/components/ReplaySessionControls'
import { ReplaySessionSummary } from '@/features/replay/components/ReplaySessionSummary'
import { ReplayStatusPanel } from '@/features/replay/components/ReplayStatusPanel'
import { ReplayWorkflowStepper } from '@/features/replay/components/ReplayWorkflowStepper'
import {
  buildReplayAttempt,
  REPLAY_ATTEMPT_NOTE_MAX,
} from '@/features/replay/history'
import { useReplayHistory } from '@/features/replay/hooks/useReplayHistory'
import { useReplayPrediction } from '@/features/replay/hooks/useReplayPrediction'
import { useReplayResult } from '@/features/replay/hooks/useReplayResult'
import { useReplaySession } from '@/features/replay/hooks/useReplaySession'
import type { ReplaySessionRequest } from '@/features/replay/api/types'
import {
  isValidIsoDate,
  normalizeDateInput,
  readDateQueryParam,
} from '@/features/replay/utils/dateValidation'
import { useSimulatedDataMode } from '@/features/simulated/useSimulatedDataMode'
import { SimulatedDataNotice } from '@/features/simulated/SimulatedDataNotice'
import { BackendUnavailableError } from '@/lib/api/client'
import { ROUTES } from '@/lib/constants/routes'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils/cn'

export function ReplayLabPage() {
  usePageTitle('Market Replay Lab')
  const { enabled: simulated } = useSimulatedDataMode()
  // Remount on mode change so session/prediction/history state cannot leak.
  return <ReplayLabPageContent key={simulated ? 'simulated' : 'live'} simulated={simulated} />
}

function ReplayLabPageContent({ simulated }: { simulated: boolean }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialDateQuery = readDateQueryParam(searchParams.get('date'))

  // Prefer ?date=YYYY-MM-DD when present; otherwise load a random session.
  const [request, setRequest] = useState<ReplaySessionRequest>(() =>
    initialDateQuery.date
      ? { kind: 'date', date: initialDateQuery.date, nonce: 0 }
      : { kind: 'random', nonce: 0 },
  )
  const [draftDate, setDraftDate] = useState(initialDateQuery.date ?? '')
  const [editingDate, setEditingDate] = useState(false)
  const [attemptNote, setAttemptNote] = useState('')
  const [clientError, setClientError] = useState<string | null>(
    initialDateQuery.invalid ? 'Enter a valid date as YYYY-MM-DD.' : null,
  )

  const writeDateQuery = (date: string | null) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (date) next.set('date', date)
        else next.delete('date')
        return next
      },
      { replace: true },
    )
  }

  const prediction = useReplayPrediction()
  const {
    phase,
    revealRequested,
    revealId,
    locked,
    draft,
    controlsFrozen,
    canLock,
    canCancel,
    canRestart,
    canReveal,
    reset,
    beginConfiguring,
    setHorizon,
    setDirection,
    setConfidence,
    lock,
    cancelLock,
    restart,
    requestReveal,
    markRevealed,
  } = prediction
  const sessionQuery = useReplaySession(request)
  const { summary, recent, recordAttempt, clear } = useReplayHistory()
  const recordedRevealIdsRef = useRef(new Set<string>())

  const selectedDate = sessionQuery.data?.available
    ? sessionQuery.data.selected_date
    : null

  // Request the result only after an explicit Reveal outcome action.
  const resultQuery = useReplayResult(selectedDate, {
    enabled: revealRequested,
  })

  useEffect(() => {
    if (
      revealRequested &&
      phase === 'locked' &&
      resultQuery.isSuccess &&
      resultQuery.data
    ) {
      markRevealed()
    }
  }, [
    revealRequested,
    phase,
    markRevealed,
    resultQuery.isSuccess,
    resultQuery.data,
  ])

  // Persist one completed attempt per reveal session after a successful outcome.
  useEffect(() => {
    if (phase !== 'revealed' || !locked || !revealId || !selectedDate) return
    const result = resultQuery.data
    if (!result?.available) return
    const outcome = locked.horizon === 1 ? result.one_day : result.five_day
    if (!outcome) return
    if (recordedRevealIdsRef.current.has(revealId)) return

    const attempt = buildReplayAttempt({
      id: revealId,
      replayDate: selectedDate,
      prediction: locked,
      outcome,
      note: attemptNote,
    })
    const appendResult = recordAttempt(attempt)
    if (appendResult.status === 'added' || appendResult.status === 'duplicate') {
      recordedRevealIdsRef.current.add(revealId)
    }
  }, [
    phase,
    locked,
    revealId,
    selectedDate,
    resultQuery.data,
    recordAttempt,
    attemptNote,
  ])

  const serverDate =
    sessionQuery.data?.available && sessionQuery.data.selected_date
      ? sessionQuery.data.selected_date
      : null
  const dateInput = editingDate ? draftDate : (serverDate ?? draftDate)

  const resetPredictionWorkflow = () => {
    setAttemptNote('')
    reset()
  }

  const scrollToElement = (el: HTMLElement) => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    el.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const continueToPrediction = () => {
    beginConfiguring()
    const form = document.getElementById('replay-prediction-form')
    if (form && typeof form.scrollIntoView === 'function') {
      scrollToElement(form)
    }
    // Defer focus until after scroll/layout so the form receives keyboard focus.
    requestAnimationFrame(() => {
      form?.focus({ preventScroll: true })
    })
  }

  const loadByDate = (rawDate: string) => {
    const date = normalizeDateInput(rawDate)
    if (!isValidIsoDate(date)) {
      setClientError('Enter a valid date as YYYY-MM-DD.')
      return
    }
    setClientError(null)
    setDraftDate(date)
    setEditingDate(false)
    resetPredictionWorkflow()
    writeDateQuery(date)
    setRequest((prev) => ({ kind: 'date', date, nonce: prev.nonce + 1 }))
  }

  const loadRandom = () => {
    setClientError(null)
    setDraftDate('')
    setEditingDate(false)
    resetPredictionWorkflow()
    writeDateQuery(null)
    setRequest((prev) => ({ kind: 'random', nonce: prev.nonce + 1 }))
  }

  const startPracticeFromEmptyHistory = () => {
    loadRandom()
    const controls = document.getElementById('replay-session-controls')
    if (controls && typeof controls.scrollIntoView === 'function') {
      scrollToElement(controls)
    }
  }

  const retry = () => {
    setClientError(null)
    resetPredictionWorkflow()
    setRequest((prev) =>
      prev.kind === 'date'
        ? { kind: 'date', date: prev.date, nonce: prev.nonce + 1 }
        : { kind: 'random', nonce: prev.nonce + 1 },
    )
  }

  const session = sessionQuery.data
  const backendUnavailable = sessionQuery.error instanceof BackendUnavailableError
  const isBusy = sessionQuery.isLoading || sessionQuery.isFetching
  const showLoadingPanel = isBusy && !session?.available
  const showStatusPanel =
    showLoadingPanel ||
    Boolean(clientError) ||
    backendUnavailable ||
    Boolean(sessionQuery.error) ||
    Boolean(session && !session.available)

  const eligibleMin = session?.min_eligible_date ?? null
  const eligibleMax = session?.max_eligible_date ?? null

  const resultLoading = resultQuery.isLoading || resultQuery.isFetching
  const showOutcomePanel =
    revealRequested &&
    (phase === 'locked' || phase === 'revealed') &&
    locked

  return (
    <div className="min-h-screen overflow-x-hidden pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <FadeContent>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00FFB2]/80">
            Educational forecasting exercise
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Market Replay Lab
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-400">
            {simulated
              ? 'Review a fictional scenario session from the synthetic workbook using only information available through that date, lock a directional forecast, then reveal the scenario walk-forward prediction and outcome.'
              : 'Review a historical SPY session using only information available through that date, lock a directional forecast, then reveal the model’s out-of-sample walk-forward prediction and the realized outcome.'}
          </p>
        </FadeContent>

        {simulated ? (
          <FadeContent className="mt-6">
            <SimulatedDataNotice />
          </FadeContent>
        ) : null}

        <FadeContent className="mt-10">
          <div id="replay-session-controls" className="scroll-mt-28">
            <GlassCard className="p-6 sm:p-8">
              <ReplaySessionControls
                dateInput={dateInput}
                onDateChange={(value) => {
                  setEditingDate(true)
                  setDraftDate(value)
                  if (clientError) setClientError(null)
                }}
                onLoadSession={() => loadByDate(dateInput)}
                onRandomSession={loadRandom}
                isLoading={isBusy}
                minEligibleDate={eligibleMin}
                maxEligibleDate={eligibleMax}
              />
            </GlassCard>
          </div>
        </FadeContent>

        {showStatusPanel ? (
          <FadeContent className="mt-6">
            <ReplayStatusPanel
              isLoading={showLoadingPanel}
              backendUnavailable={backendUnavailable}
              clientError={clientError}
              unavailableReason={session && !session.available ? session.reason : null}
              unavailableDetail={session && !session.available ? session.detail : null}
              nearestBefore={session?.nearest_eligible_before}
              nearestAfter={session?.nearest_eligible_after}
              errorMessage={
                sessionQuery.error && !backendUnavailable
                  ? sessionQuery.error.message
                  : null
              }
              onRetry={retry}
              onSelectNearby={loadByDate}
            />
          </FadeContent>
        ) : null}

        {session?.available && selectedDate ? (
          <FadeContent className="mt-6 space-y-6">
            <GlassCard className="p-6 sm:p-8">
              <ReplayWorkflowStepper phase={phase} />
            </GlassCard>

            <GlassCard className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-white">Selected session</h2>
                  <p className="mt-2 text-sm text-slate-400">
                    Data available through{' '}
                    <span className="font-medium text-slate-200">{selectedDate}</span>.
                    Pre-reveal market context only — no model probabilities or
                    future outcomes.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CopySessionDateButton date={selectedDate} />
                  <ShareSessionLinkButton date={selectedDate} />
                </div>
              </div>
              <div className="mt-6">
                <ReplaySessionSummary session={session} />
              </div>
              {session.disclaimer ? (
                <p className="mt-5 text-xs leading-relaxed text-slate-600">
                  {session.disclaimer}
                </p>
              ) : null}
            </GlassCard>

            <ReplayPriceChart series={session.series} selectedDate={selectedDate} />

            <GlassCard className="p-6 sm:p-8">
              <ReplayIndicatorsPanel
                indicators={session.indicators}
                selectedDate={selectedDate}
              />
              <p className="mt-5 text-xs leading-relaxed text-slate-500">
                Every chart point and indicator above is engineered from prices and volume
                on or before {selectedDate}. Nothing after that session is included.
              </p>
              {phase === 'reviewing' ? (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={continueToPrediction}
                    className={cn(
                      'rounded-xl bg-[#00FFB2] px-4 py-2.5 text-sm font-semibold text-black transition-colors',
                      'hover:bg-[#00e6a0] focus-visible:outline-none focus-visible:ring-2',
                      'focus-visible:ring-[#00FFB2]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0c14]',
                    )}
                  >
                    Continue to prediction
                  </button>
                </div>
              ) : null}
            </GlassCard>

            <GlassCard className="p-6 sm:p-8 space-y-6">
              <ReplayPredictionForm
                draft={draft}
                frozen={controlsFrozen}
                canLock={canLock}
                onHorizonChange={setHorizon}
                onDirectionChange={setDirection}
                onConfidenceChange={setConfidence}
                onLock={lock}
              />

              {locked && (phase === 'locked' || phase === 'revealed') ? (
                <ReplayLockedPrediction
                  prediction={locked}
                  revealRequested={revealRequested}
                  isResultLoading={resultLoading}
                  canCancel={canCancel && phase === 'locked'}
                  canRestart={canRestart}
                  canReveal={canReveal}
                  note={attemptNote}
                  noteMaxLength={REPLAY_ATTEMPT_NOTE_MAX}
                  onNoteChange={setAttemptNote}
                  onReveal={requestReveal}
                  onCancel={() => {
                    setAttemptNote('')
                    cancelLock()
                  }}
                  onRestart={() => {
                    setAttemptNote('')
                    restart()
                  }}
                />
              ) : null}

              {showOutcomePanel && locked ? (
                <ReplayOutcomeComparison
                  prediction={locked}
                  result={resultQuery.data}
                  isLoading={resultLoading}
                  isError={resultQuery.isError}
                  errorMessage={
                    resultQuery.error instanceof Error
                      ? resultQuery.error.message
                      : null
                  }
                  onRetry={() => {
                    void resultQuery.refetch()
                  }}
                  onRestart={() => {
                    setAttemptNote('')
                    restart()
                  }}
                />
              ) : null}
            </GlassCard>
          </FadeContent>
        ) : null}

        <FadeContent className="mt-6">
          <GlassCard className="p-6 sm:p-8">
            <ReplayPerformancePanel
              summary={summary}
              recent={recent}
              onClear={clear}
              onStartPractice={startPracticeFromEmptyHistory}
            />
          </GlassCard>
        </FadeContent>
      </div>
    </div>
  )
}

function buildReplayShareUrl(date: string): string {
  const url = new URL(ROUTES.REPLAY, window.location.origin)
  url.searchParams.set('date', date)
  return url.toString()
}

function ClipboardActionButton({
  text,
  idleLabel,
  copiedAriaLabel,
  failedAriaLabel,
  idleAriaLabel,
}: {
  text: string
  idleLabel: string
  copiedAriaLabel: string
  failedAriaLabel: string
  idleAriaLabel: string
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const id = window.setTimeout(() => setStatus('idle'), 2000)
    return () => window.clearTimeout(id)
  }, [status])

  async function copyText() {
    try {
      if (typeof navigator.clipboard?.writeText !== 'function') {
        setStatus('failed')
        return
      }
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const label =
    status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : idleLabel
  const ariaLabel =
    status === 'copied'
      ? copiedAriaLabel
      : status === 'failed'
        ? failedAriaLabel
        : idleAriaLabel

  return (
    <button
      type="button"
      onClick={() => {
        void copyText()
      }}
      aria-label={ariaLabel}
      aria-live="polite"
      className="inline-flex shrink-0 items-center rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
    >
      {label}
    </button>
  )
}

function CopySessionDateButton({ date }: { date: string }) {
  return (
    <ClipboardActionButton
      text={date}
      idleLabel="Copy date"
      idleAriaLabel={`Copy session date ${date}`}
      copiedAriaLabel={`Session date ${date} copied to clipboard`}
      failedAriaLabel="Could not copy session date"
    />
  )
}

function ShareSessionLinkButton({ date }: { date: string }) {
  return (
    <ClipboardActionButton
      text={buildReplayShareUrl(date)}
      idleLabel="Copy link"
      idleAriaLabel={`Copy share link for session ${date}`}
      copiedAriaLabel={`Share link for ${date} copied to clipboard`}
      failedAriaLabel="Could not copy share link"
    />
  )
}
