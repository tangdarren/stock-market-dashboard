import { usePageTitle } from '@/hooks/usePageTitle'
import { FadeContent } from '@/features/ui/components/FadeContent'

const stats = [
  { label: 'Focus', value: 'SPY Forecast Education' },
  { label: 'Founded', value: '2026' },
  { label: 'Status', value: 'Educational' },
]

const capabilities = [
  '1D & 5D Outlooks',
  'Explainable Factors',
  'Historical Analogues',
  'Market Replay Lab',
  'Model Monitor',
  'Walk-Forward Evaluation',
]

const timeline = [
  {
    index: '01',
    period: 'Computer Science',
    title: 'Building the Foundation',
    subtitle: 'Engineering Fundamentals',
    description:
      'Developed a strong foundation in software engineering through computer science studies, hands-on projects, and continuous experimentation across frontend, backend, algorithms, and data-driven systems.',
  },
  {
    index: '02',
    period: '2024 — 2025',
    title: 'Building Real-World Tools',
    subtitle: 'Software Engineering',
    description:
      'Built internal applications for inventory, production scheduling, and operational workflows. Focused on turning manual processes into reliable, approachable software that people could use every day.',
  },
  {
    index: '03',
    period: '2026 — Present',
    title: 'Exploring AI-Powered Workflows',
    subtitle: 'AI Agents & Automation',
    description:
      'Expanded into AI agent development, workflow automation, API integrations, and evaluation systems — combining traditional software engineering with practical applications of modern AI.',
  },
  {
    index: '04',
    period: '2026 — Ongoing',
    title: 'Building Market Intelligence',
    subtitle: 'Tempest',
    description:
      'Created Tempest — an educational SPY dashboard with explainable directional forecasts, historical analogues, replay practice, and model monitoring built for study, not trade execution.',
  },
]

const principles = [
  {
    index: '01',
    title: 'Clarity Over Complexity',
    description:
      'Software should make difficult information easier to understand. I prioritize clear interfaces, focused workflows, and architecture that can be explained and maintained.',
  },
  {
    index: '02',
    title: 'Build for Real Use',
    description:
      'A project is more meaningful when it solves an actual problem. I begin with the user’s workflow, identify the friction, and build around the outcome rather than the technology alone.',
  },
  {
    index: '03',
    title: 'Iterate With Evidence',
    description:
      'The first implementation is rarely the final one. I use testing, feedback, data, and careful evaluation to improve both the product experience and the underlying system.',
  },
]


export function AboutPage() {
  usePageTitle('About')

  return (
    <div className="min-h-screen">
      {/* ── Creator + Platform side by side ──────────────────────── */}
      <section className="relative overflow-hidden pb-24 pt-32">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-green-500/[0.04] blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col gap-36 lg:flex-row">
            {/* Creator card — left, ~1/3 */}
            <FadeContent delay={0} className="lg:w-[38%] lg:-translate-x-4">
              <div className="relative h-full">
                <span className="absolute -left-4 -top-4 h-8 w-8 border-l border-t border-green-500/20" />
                <span className="absolute -right-4 -top-4 h-8 w-8 border-r border-t border-green-500/20" />
                <span className="absolute -bottom-4 -left-4 h-8 w-8 border-b border-l border-green-500/20" />
                <span className="absolute -bottom-4 -right-4 h-8 w-8 border-b border-r border-green-500/20" />
              <div className="flex h-full flex-col rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 sm:p-8">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-400/60">
                  N°001 — Creator
                </p>
                <h2 className="mt-3 text-2xl font-bold uppercase tracking-tight text-white">
                  DARREN TANG
                </h2>
                <p className="mt-1 text-sm font-medium text-green-400/80">
                  Founder & Developer
                </p>

                <div className="relative mt-6 overflow-hidden rounded-xl">
                  <span className="absolute -left-2 -top-2 z-10 h-5 w-5 border-l border-t border-green-500/25" />
                  <span className="absolute -bottom-2 -right-2 z-10 h-5 w-5 border-b border-r border-green-500/25" />
                  <img
                    src="/darren.png"
                    alt="Darren Tang"
                    className="aspect-[4/3] w-full rounded-xl object-cover object-top grayscale-[20%]"
                  />
                </div>

                <p className="mt-6 text-sm leading-relaxed text-slate-400">
                  22-year-old developer and active trader. Built Tempest to make
                  SPY forecasts clearer, explainable, and easier to study.
                </p>

                <div className="mt-8 space-y-4 border-t border-white/[0.04] pt-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Location</span>
                    <span className="text-sm text-white">United States</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Trading Since</span>
                    <span className="text-sm text-white">2019</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Focus</span>
                    <span className="text-sm text-white">Equities & Price Action</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Stack</span>
                    <span className="text-sm text-white">React · TypeScript · FastAPI</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Philosophy</span>
                    <span className="text-sm text-white">Preparation Over Prediction</span>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/[0.04] pt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">Mission</p>
                  <p className="mt-2 text-sm italic leading-relaxed text-slate-400">
                    "Make SPY outlooks, factors, and historical context easy
                    enough to study without institutional tooling."
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  {['Developer', 'Trader', 'Designer', 'Builder'].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-slate-400"
                      >
                        {tag}
                      </span>
                    ),
                  )}
                </div>
              </div>
              </div>
            </FadeContent>

            {/* Platform card — right, ~2/3 (unchanged content) */}
            <FadeContent delay={100} className="lg:w-[62%] lg:translate-x-4">
              <div className="relative h-full">
                <span className="absolute -left-4 -top-4 h-8 w-8 border-l border-t border-green-500/20" />
                <span className="absolute -right-4 -top-4 h-8 w-8 border-r border-t border-green-500/20" />
                <span className="absolute -bottom-4 -left-4 h-8 w-8 border-b border-l border-green-500/20" />
                <span className="absolute -bottom-4 -right-4 h-8 w-8 border-b border-r border-green-500/20" />

                <div className="flex h-full flex-col rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 sm:p-8">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-400/60">
                        N°002 — Platform
                      </p>
                      <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
                        TEMPEST
                      </h1>
                      <p className="mt-2 text-sm font-medium text-green-400/80">
                        Educational SPY Forecast Lab
                      </p>
                    </div>
                    <img
                      src="/tempest-logo.png"
                      alt="Tempest"
                      className="h-14 w-14 shrink-0 object-contain sm:mr-12 sm:mt-4"
                    />
                  </div>

                  <div className="mt-8 flex flex-wrap gap-8 border-t border-white/[0.04] pt-8">
                    {stats.map((stat) => (
                      <div key={stat.label}>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-600">
                          {stat.label}
                        </span>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="mt-8 max-w-2xl text-sm leading-relaxed text-slate-400">
                    Tempest is an educational dashboard for studying SPY
                    directional forecasts. It surfaces next-day and five-session
                    outlooks with explainable factors, similar historical
                    sessions, and model reliability context — so you can inspect
                    methodology, not chase a tip.
                  </p>

                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400">
                    Every surface is built around one idea: forecasts are more
                    useful when you can see the drivers, compare analogous setups,
                    practice on past sessions, and check how the model behaves
                    over time. Probabilistic and educational — not financial
                    advice.
                  </p>

                  <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/[0.04] pt-8">
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <span className="text-2xl font-bold text-green-400">2</span>
                      <p className="mt-1 text-xs text-slate-500">Forecast horizons (1D / 5D)</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <span className="text-2xl font-bold text-green-400">1</span>
                      <p className="mt-1 text-xs text-slate-500">Ticker focus — SPY only</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <span className="text-2xl font-bold text-green-400">3</span>
                      <p className="mt-1 text-xs text-slate-500">Study tools beyond the outlook</p>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <span className="text-2xl font-bold text-green-400">0</span>
                      <p className="mt-1 text-xs text-slate-500">Trade execution or advice</p>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap gap-2">
                    {capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-xs text-slate-400"
                      >
                        ★ {cap}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-white/[0.04] pt-6 text-[10px] font-medium uppercase tracking-[0.15em] text-slate-700">
                    <span>Built by Darren Tang</span>
                    <span>2026 — Present</span>
                  </div>
                </div>
              </div>
            </FadeContent>
          </div>
        </div>
      </section>

      {/* ── Timeline / Story ────────────────────────────────────────── */}
      <section className="relative border-t border-white/[0.04] py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <FadeContent>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Journey
            </h2>
          </FadeContent>

          <div className="relative mt-16">
            <div className="absolute bottom-0 left-[23px] top-0 w-px bg-gradient-to-b from-green-500/20 via-green-500/10 to-transparent sm:left-[31px]" />

            <div className="space-y-12">
              {timeline.map((item, i) => (
                <FadeContent key={item.index} delay={i * 100}>
                  <div className="flex gap-6 sm:gap-10">
                    <div className="relative flex shrink-0 flex-col items-center">
                      <span className="text-[10px] font-bold text-green-400/40">
                        {item.index}
                      </span>
                      <div className="mt-2 h-3 w-3 rounded-full border border-green-500/40 bg-green-500/20" />
                    </div>

                    <div className="group flex-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-6 transition-all duration-300 hover:border-green-500/15 hover:bg-white/[0.03]">
                      <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-600">
                        {item.period}
                      </span>
                      <h3 className="mt-2 text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      <span className="mt-1 block text-xs font-medium text-green-400/60">
                        {item.subtitle}
                      </span>
                      <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </FadeContent>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Philosophy ──────────────────────────────────────────────── */}
      <section className="border-t border-white/[0.04] py-24">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <FadeContent>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-400/80">
              Engineering Philosophy
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              How I Build
            </h2>
          </FadeContent>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {principles.map((principle, i) => (
              <FadeContent key={principle.index} delay={i * 100}>
                <article className="group relative flex h-full flex-col rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-all duration-300 hover:border-green-500/15 hover:bg-white/[0.03] sm:p-7">
                  <span
                    aria-hidden
                    className="absolute -left-px top-6 h-10 w-px bg-gradient-to-b from-green-500/60 to-green-500/0"
                  />

                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-400/60">
                      N°{principle.index} — Principle
                    </span>
                    <span
                      aria-hidden
                      className="font-mono text-xs text-slate-600"
                    >
                      {principle.index}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">
                    {principle.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {principle.description}
                  </p>
                </article>
              </FadeContent>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
