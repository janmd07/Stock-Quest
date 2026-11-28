import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  id,
}: {
  eyebrow: string
  title: ReactNode
  description?: string
  align?: 'center' | 'left'
  id?: string
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      <p
        className={cn(
          'mono flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-cyan-300',
          align === 'center' && 'justify-center',
        )}
      >
        <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-transparent to-cyan-300" />
        {eyebrow}
        {align === 'center' && (
          <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-transparent to-cyan-300" />
        )}
      </p>
      <h2
        id={id}
        className="display mt-5 text-balance text-4xl font-bold uppercase leading-[0.98] text-white sm:text-5xl lg:text-6xl"
      >
        {title}
      </h2>
      {description && (
        <p className="mt-5 text-pretty text-base leading-relaxed text-ink-2/80 sm:text-lg">{description}</p>
      )}
    </div>
  )
}
