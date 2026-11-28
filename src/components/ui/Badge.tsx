import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Tone = 'blue' | 'violet' | 'cyan' | 'neutral' | 'amber'

const tones: Record<Tone, string> = {
  blue: 'text-brand-soft border-brand/50 bg-brand/10',
  violet: 'text-violet-300 border-violet-400/40 bg-violet-500/10',
  cyan: 'text-cyan-200 border-cyan-300/40 bg-cyan-400/10',
  neutral: 'text-ink-2 border-white/20 bg-white/5',
  amber: 'text-amber-200 border-amber-300/40 bg-amber-400/10',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'mono inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
