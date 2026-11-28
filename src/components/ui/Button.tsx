import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg'

const base =
  'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-md font-display font-semibold uppercase tracking-[0.12em] whitespace-nowrap transition-all duration-300 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none select-none'

const variants: Record<Variant, string> = {
  primary:
    'text-night-950 bg-gradient-to-r from-brand-soft via-cyan-300 to-ice shadow-glow hover:-translate-y-0.5 hover:brightness-110',
  secondary:
    'text-white border border-white/25 bg-white/[0.04] backdrop-blur-md hover:border-cyan-300/70 hover:bg-cyan-300/10 hover:-translate-y-0.5',
  ghost: 'text-ink-2 hover:text-white',
}

const sizes: Record<Size, string> = {
  md: 'min-h-11 px-5 text-[12px]',
  lg: 'min-h-14 px-8 text-[13px] sm:px-10',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type LinkProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

function Shine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] skew-x-[-20deg] bg-white/40 blur-md transition-transform duration-700 group-hover:translate-x-[420%]"
    />
  )
}

export function Button(props: ButtonProps | LinkProps) {
  const { variant = 'primary', size = 'md', className, children, ...rest } = props
  const classes = cn(base, variants[variant], sizes[size], className)
  const inner = (
    <>
      {variant === 'primary' && <Shine />}
      <span className="relative inline-flex items-center gap-2.5">{children}</span>
    </>
  )

  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={classes} {...(rest)}>
        {inner}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...(rest)}>
      {inner}
    </button>
  )
}
