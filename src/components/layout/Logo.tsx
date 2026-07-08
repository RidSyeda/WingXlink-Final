import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

type LogoSize = 'sm' | 'md' | 'lg'

const iconSizeClasses: Record<LogoSize, number> = {
  sm: 22,
  md: 28,
  lg: 36,
}

const textSizeClasses: Record<LogoSize, string> = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
}

export function Logo({ light = false, size = 'md' }: { light?: boolean; size?: LogoSize }) {
  const iconSize = iconSizeClasses[size]
  const { currentUser } = useAuth()
  const location = useLocation()
  const target = currentUser ? (currentUser.role === 'hiring-manager' ? '/hiring/dashboard' : '/home') : '/'

  function handleClick() {
    if (location.pathname === target) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <Link
      to={target}
      onClick={handleClick}
      className={['inline-flex items-center gap-2 font-serif font-bold tracking-tight', textSizeClasses[size]].join(' ')}
    >
      <svg width={iconSize} height={iconSize} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="8" className={light ? 'fill-caramel' : 'fill-midnight'} />
        <path
          d="M6 10 L11 22 L16 12 L21 22 L26 10"
          className={light ? 'stroke-plum' : 'stroke-luster'}
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={light ? 'text-white' : 'text-midnight-dark'}>
        WingX<span className={light ? 'text-caramel' : 'text-luster'}>Link</span>
      </span>
    </Link>
  )
}
