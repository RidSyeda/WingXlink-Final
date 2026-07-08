const PALETTE = ['bg-midnight', 'bg-plum', 'bg-luster-dark', 'bg-aspire-dark', 'bg-plum-light', 'bg-midnight-light']

function hashString(value: string) {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-28 w-28 text-2xl',
}

interface AvatarProps {
  name: string
  size?: keyof typeof sizeClasses
  className?: string
  ring?: boolean
}

export function Avatar({ name, size = 'md', className = '', ring = false }: AvatarProps) {
  const bg = PALETTE[hashString(name) % PALETTE.length]
  return (
    <div
      role="img"
      aria-label={name}
      className={[
        'flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
        bg,
        sizeClasses[size],
        ring ? 'ring-4 ring-white' : '',
        className,
      ].join(' ')}
    >
      {initials(name)}
    </div>
  )
}
