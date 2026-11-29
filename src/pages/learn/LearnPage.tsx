import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '@/hooks/usePageTitle'
import { FadeContent } from '@/features/ui/components/FadeContent'
import CardSwap, { Card } from '@/features/ui/components/CardSwap'
import { ROUTES } from '@/lib/constants/routes'
import { cn } from '@/lib/utils/cn'
import '@/styles/card-swap.css'

export const LEARN_PROGRESS_STORAGE_KEY = 'spy-forecast-lab:learn-progress'

const lessons = [
  {
    number: '01',
    title: '1D & 5D Outlooks',
    description:
      'Tempest estimates whether SPY’s next close finishes higher over one session and over five sessions. Each outlook is a probability, not a trade signal — low confidence often means “no strong edge.”',
    tip: 'Read both horizons together. A strong 1-day lean with a flat 5-day outlook is still just a short-horizon study case.',
    href: `${ROUTES.DAILY}#outlook`,
    cta: 'Open Market Outlook',
  },
  {
    number: '02',
    title: 'Explainable Factors',
    description:
      'Every forecast lists the technical drivers that pushed the model — returns, moving-average distance, RSI, volatility, volume, and more. Factors are correlational: they show what the model responded to, not why price moved.',
    tip: 'If the top factors look noisy or conflicting, treat the probability as less trustworthy.',
    href: `${ROUTES.DAILY}#explanation`,
    cta: 'See forecast factors',
  },
  {
    number: '03',
    title: 'Historical Analogues',
    description:
      'Analogues find prior SPY sessions with similar momentum, volatility, and volume conditions, then show what happened next. They are descriptive neighbors — past resemblance does not imply the same future outcome.',
    tip: 'Use analogues for context around the current setup, not as a second forecast.',
    href: `${ROUTES.DAILY}#historical-matches`,
    cta: 'Browse analogues',
  },
  {
    number: '04',
    title: 'Market Replay Lab',
    description:
      'Replay reconstructs a completed historical session, lets you lock an educational prediction, then reveals the walk-forward model outlook and realized outcome. Practice reading setups without live-market pressure.',
    tip: 'Lock your call before revealing — the point is to compare your reasoning with what the model and tape actually did.',
    href: ROUTES.REPLAY,
    cta: 'Open Replay Lab',
  },
  {
    number: '05',
    title: 'Model Monitor',
    description:
      'The monitor tracks how forecasts behave across horizons and rolling windows — accuracy, calibration, and drift cues. Reliability over time matters more than any single day’s probability.',
    tip: 'A well-calibrated model can still be wrong often; look for consistent edges versus majority-class baselines.',
    href: ROUTES.MONITOR,
    cta: 'Open Model Monitor',
  },
]

const glossary = [
  {
    term: 'prob_up',
    definition:
      'The model’s estimated probability that SPY finishes higher over the chosen horizon. It is a score for study — not a buy or sell instruction.',
  },
  {
    term: 'Confidence',
    definition:
      'How far the probability sits from a coin flip. Low confidence usually means no strong directional edge, even if the lean is slightly up or down.',
  },
  {
    term: 'Analogue',
    definition:
      'A past SPY session whose technical conditions look similar to today. Analogues show what happened next historically; they do not predict the future.',
  },
  {
    term: 'Walk-forward',
    definition:
      'An evaluation style that trains only on earlier data and tests on later sessions in time order, so results are not inflated by peeking ahead.',
  },
  {
    term: 'Calibration',
    definition:
      'Whether forecast probabilities match how often outcomes actually occur. A well-calibrated 60% call should be right about six times in ten.',
  },
  {
    term: 'Feature drift',
    definition:
      'When today’s input patterns look unlike the data the model was trained on. Drift is a reliability warning, not an automatic forecast change.',
  },
]

function readCompletedLessons(): Set<string> {
  try {
    const raw = window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((item): item is string => typeof item === 'string'))
  } catch {
    return new Set()
  }
}

function writeCompletedLessons(completed: Set<string>) {
  window.localStorage.setItem(
    LEARN_PROGRESS_STORAGE_KEY,
    JSON.stringify([...completed].sort()),
  )
}

export function LearnPage() {
  usePageTitle('Learn')
  const [completed, setCompleted] = useState<Set<string>>(() => new Set())
  const [confirmingClear, setConfirmingClear] = useState(false)
  const confirmButtonRef = useRef<HTMLButtonElement>(null)
  const clearStatusId = useId()

  useEffect(() => {
    setCompleted(readCompletedLessons())
  }, [])

  useEffect(() => {
    if (confirmingClear) {
      confirmButtonRef.current?.focus()
    }
  }, [confirmingClear])

  useEffect(() => {
    if (!confirmingClear) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmingClear(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [confirmingClear])

  const completedCount = useMemo(
    () => lessons.filter((lesson) => completed.has(lesson.number)).length,
    [completed],
  )
  const progressPct = Math.round((completedCount / lessons.length) * 100)

  const toggleLesson = useCallback((number: string) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(number)) next.delete(number)
      else next.add(number)
      writeCompletedLessons(next)
      return next
    })
  }, [])

  const handleClearClick = useCallback(() => {
    if (!confirmingClear) {
      setConfirmingClear(true)
      return
    }
    const empty = new Set<string>()
    writeCompletedLessons(empty)
    setCompleted(empty)
    setConfirmingClear(false)
  }, [confirmingClear])

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <FadeContent>
          <div className="lg:-translate-x-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00FFB2]/80">
              How Tempest Works
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Study the Outlook
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-400">
              Short lessons for the surfaces you will use on the dashboard —
              forecasts, factors, analogues, replay, and model reliability.
              Educational only; not trading advice.
            </p>
          </div>
        </FadeContent>

        <FadeContent delay={60} className="mt-8 max-w-2xl lg:-translate-x-8">
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-400/60">
                  Study progress
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  {completedCount} of {lessons.length} lessons marked done
                </p>
              </div>
              {completedCount > 0 ? (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {confirmingClear ? (
                    <>
                      <p
                        id={clearStatusId}
                        className="text-xs text-amber-200/90"
                        role="status"
                      >
                        Clear all lesson progress? This cannot be undone.
                      </p>
                      <button
                        ref={confirmButtonRef}
                        type="button"
                        onClick={handleClearClick}
                        aria-describedby={clearStatusId}
                        className="rounded-lg border border-red-400/40 bg-red-400/10 px-2.5 py-1.5 text-xs font-medium text-red-200 transition-colors hover:bg-red-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
                      >
                        Confirm clear progress
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingClear(false)}
                        className="rounded-lg border border-white/[0.12] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/[0.2] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleClearClick}
                      className="text-xs font-medium text-slate-500 transition-colors hover:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
                    >
                      Clear progress
                    </button>
                  )}
                </div>
              ) : null}
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label="Learn lesson progress"
            >
              <div
                className="h-full rounded-full bg-[#00FFB2] transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </FadeContent>

        <FadeContent delay={80} className="mt-6 lg:-translate-x-8">
          <div className="max-w-2xl rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 sm:px-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-400/60">
              Start here
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Suggested order — jump to a lesson, then open its surface when you
              are ready.
            </p>
            <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2">
              {lessons.map((lesson, index) => {
                const done = completed.has(lesson.number)
                return (
                  <li key={lesson.number} className="flex items-center gap-2">
                    <a
                      href={`#lesson-${lesson.number}`}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60',
                        done
                          ? 'border-[#00FFB2]/35 bg-[#00FFB2]/[0.08] text-white'
                          : 'border-white/[0.06] bg-white/[0.03] text-slate-300 hover:border-[#00FFB2]/30 hover:text-white',
                      )}
                    >
                      <span className="font-bold text-green-400/70">
                        {lesson.number}
                      </span>
                      <span className="hidden sm:inline">{lesson.title}</span>
                      {done ? (
                        <span className="text-[10px] font-semibold text-[#00FFB2]">
                          Done
                        </span>
                      ) : null}
                    </a>
                    {index < lessons.length - 1 ? (
                      <span
                        aria-hidden
                        className="text-[10px] text-slate-600"
                      >
                        →
                      </span>
                    ) : null}
                  </li>
                )
              })}
            </ol>
          </div>
        </FadeContent>

        <div className="mt-6 flex flex-col items-center lg:-translate-x-8 lg:flex-row lg:items-start lg:gap-16">
          <FadeContent className="w-full lg:w-1/2">
            <div className="space-y-4">
              {lessons.map((lesson) => {
                const done = completed.has(lesson.number)
                return (
                  <div
                    key={lesson.number}
                    id={`lesson-${lesson.number}`}
                    className={cn(
                      'group scroll-mt-28 rounded-xl border p-5 transition-all duration-300',
                      done
                        ? 'border-[#00FFB2]/25 bg-[#00FFB2]/[0.04]'
                        : 'border-white/[0.06] bg-white/[0.02] hover:border-green-500/20 hover:bg-white/[0.04]',
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span className="shrink-0 text-xs font-bold text-green-400/60">
                        {lesson.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">
                            {lesson.title}
                          </h3>
                          {done ? (
                            <span className="rounded-full border border-[#00FFB2]/30 bg-[#00FFB2]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#00FFB2]">
                              Done
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                          {lesson.description}
                        </p>
                        <p className="mt-3 rounded-lg border border-green-500/10 bg-green-500/[0.04] px-3 py-2 text-xs leading-relaxed text-green-400/80">
                          <span className="font-semibold">Remember:</span>{' '}
                          {lesson.tip}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <Link
                            to={lesson.href}
                            className="inline-flex text-xs font-semibold text-[#00FFB2] transition-colors hover:text-[#5dffd0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
                          >
                            {lesson.cta} →
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleLesson(lesson.number)}
                            aria-pressed={done}
                            className="inline-flex text-xs font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
                          >
                            {done ? 'Mark incomplete' : 'Mark complete'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </FadeContent>

          <FadeContent className="relative mt-16 lg:-mt-32 lg:w-1/2">
            <div style={{ height: '624px', position: 'relative' }}>
              <CardSwap
                cardDistance={60}
                verticalDistance={66}
                delay={1500}
                pauseOnHover={true}
                width={456}
                height={528}
                skewAmount={4}
                easing="elastic"
              >
                {lessons.map((lesson) => (
                  <Card key={lesson.number}>
                    <div className="flex h-full flex-col justify-between p-8">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 text-xs font-bold text-green-400">
                            {lesson.number}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-green-400/50">
                            Lesson
                          </span>
                        </div>
                        <h3 className="mt-6 text-xl font-bold text-white">
                          {lesson.title}
                        </h3>
                        <p className="mt-4 text-sm leading-relaxed text-slate-400">
                          {lesson.description}
                        </p>
                      </div>
                      <div className="mt-6 space-y-3">
                        <div className="rounded-lg border border-green-500/10 bg-green-500/[0.04] px-4 py-3">
                          <p className="text-xs text-green-400/80">
                            <span className="font-semibold">Remember:</span>{' '}
                            {lesson.tip}
                          </p>
                        </div>
                        <Link
                          to={lesson.href}
                          className="inline-flex text-xs font-semibold text-[#00FFB2] transition-colors hover:text-[#5dffd0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
                        >
                          {lesson.cta} →
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </CardSwap>
            </div>
          </FadeContent>
        </div>

        <FadeContent delay={120} className="mt-20 lg:-translate-x-8">
          <section
            aria-labelledby="learn-glossary-heading"
            className="max-w-3xl border-t border-white/[0.04] pt-12"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00FFB2]/80">
              Reference
            </p>
            <h2
              id="learn-glossary-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Mini glossary
            </h2>
            <p className="mt-3 max-w-xl text-sm text-slate-500">
              Short definitions for terms you will see across the dashboard,
              Replay Lab, and Model Monitor.
            </p>
            <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {glossary.map((entry) => (
                <div
                  key={entry.term}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
                >
                  <dt className="font-mono text-sm font-semibold text-white">
                    {entry.term}
                  </dt>
                  <dd className="mt-2 text-xs leading-relaxed text-slate-500">
                    {entry.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </FadeContent>
      </div>
    </div>
  )
}
