import type { ReactNode } from 'react'

interface TagProps {
  children: ReactNode
  variant?: 'neutral' | 'caramel' | 'aspire' | 'outline'
  className?: string
  /** Renders the tag as a toggle button instead of a static span. */
  onClick?: () => void
  /** Only meaningful together with onClick — reuses the caramel look for the active state. */
  selected?: boolean
}

const variantClasses = {
  neutral: 'bg-midnight/5 text-midnight-dark',
  caramel: 'bg-caramel/40 text-plum-dark',
  aspire: 'bg-aspire/30 text-midnight-dark',
  outline: 'border border-midnight/15 text-midnight-dark',
}

const baseClasses = 'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150'
const selectedClasses = 'bg-caramel/40 text-plum-dark hover:bg-caramel/60'
const unselectedInteractiveClasses =
  'border border-midnight/15 text-midnight-dark/70 hover:border-luster/40 hover:text-midnight-dark'

export function Tag({ children, variant = 'neutral', className = '', onClick, selected }: TagProps) {
  if (onClick) {
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className={[baseClasses, selected ? selectedClasses : unselectedInteractiveClasses, className].join(' ')}
      >
        {children}
      </button>
    )
  }

  return (
    <span className={[baseClasses, variantClasses[variant], className].join(' ')}>
      {children}
    </span>
  )
}
