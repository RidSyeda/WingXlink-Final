import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'outline-light' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-luster text-white hover:bg-luster-dark active:bg-luster-dark disabled:bg-luster/40',
  secondary:
    'bg-midnight text-white hover:bg-midnight-light active:bg-midnight-dark disabled:bg-midnight/40',
  'outline-light':
    'border border-white/70 text-white hover:bg-white/10 active:bg-white/15 disabled:opacity-40',
  ghost:
    'bg-transparent text-midnight-dark hover:bg-midnight/5 active:bg-midnight/10 disabled:opacity-40',
  danger:
    'bg-plum text-white hover:bg-plum-dark active:bg-plum-dark disabled:bg-plum/40',
}

const sizeClasses: Record<Size, string> = {
  sm: 'text-sm px-3.5 py-2 gap-1.5',
  md: 'text-sm px-5 py-2.5 gap-2',
  lg: 'text-base px-7 py-3.5 gap-2.5',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, iconPosition = 'left', fullWidth, className = '', children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={[
        'inline-flex items-center justify-center rounded-full font-semibold transition-colors duration-150',
        'disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>}
      {children}
      {icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </button>
  )
})
