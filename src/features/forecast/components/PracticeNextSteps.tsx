import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils/cn'

export interface PracticeNextStepLink {
  to: string
  label: string
}

interface PracticeNextStepsProps {
  prompt: string
  links: PracticeNextStepLink[]
  className?: string
  'data-testid'?: string
}

/**
 * Compact “do something with this” strip under a forecast section.
 */
export function PracticeNextSteps({
  prompt,
  links,
  className,
  'data-testid': testId,
}: PracticeNextStepsProps) {
  if (links.length === 0) return null

  return (
    <p
      data-testid={testId}
      className={cn(
        'mt-5 border-t border-white/[0.04] pt-4 text-xs leading-relaxed text-slate-500',
        className,
      )}
    >
      <span className="font-medium text-slate-400">{prompt}</span>
      {links.map((link, index) => (
        <span key={link.to}>
          {index === 0 ? ' ' : <span className="text-slate-600"> · </span>}
          <Link
            to={link.to}
            className="font-medium text-[#00FFB2]/90 transition-colors hover:text-[#5dffd0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FFB2]/60"
          >
            {link.label}
          </Link>
        </span>
      ))}
    </p>
  )
}
