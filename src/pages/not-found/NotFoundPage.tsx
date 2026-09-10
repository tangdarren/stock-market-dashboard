import { Link } from 'react-router-dom'
import { ROUTES } from '@/lib/constants/routes'
import { usePageTitle } from '@/hooks/usePageTitle'

const shortcuts = [
  { to: ROUTES.DAILY, label: 'Market Outlook', hint: 'SPY forecasts & factors' },
  { to: ROUTES.REPLAY, label: 'Replay Lab', hint: 'Practice on past sessions' },
  { to: ROUTES.LEARN, label: 'Learn', hint: 'How Tempest works' },
] as const

export function NotFoundPage() {
  usePageTitle('404')

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-black text-white/[0.04]">404</p>
      <p className="-mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#00FFB2]/80">
        Page Not Found
      </p>
      <h1 className="mt-4 text-3xl font-bold text-white">
        This page doesn&apos;t exist.
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-500">
        You may have followed a broken link or typed the wrong URL. Jump back
        into Tempest from one of these surfaces.
      </p>

      <ul className="mt-8 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
        {shortcuts.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="flex h-full flex-col rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition-colors hover:border-[#00FFB2]/25 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
            >
              <span className="text-sm font-semibold text-white">{item.label}</span>
              <span className="mt-1 text-xs text-slate-500">{item.hint}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        to={ROUTES.HOME}
        className="mt-8 inline-flex h-10 items-center rounded-xl bg-[#00FFB2] px-6 text-sm font-semibold !text-black shadow-[0_0_20px_rgba(0,255,178,0.2)] transition-all hover:shadow-[0_0_30px_rgba(0,255,178,0.3)]"
      >
        Back to Home
      </Link>
    </div>
  )
}
