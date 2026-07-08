import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { daysUntil, formatDeadline } from '@/lib/format'

interface HeroProductionCardProps {
  to: string
  title: string
  synopsis: string
  location: string
  roles: string[]
  deadline?: string
}

export function HeroProductionCard({ to, title, synopsis, location, roles, deadline }: HeroProductionCardProps) {
  const closingSoon = deadline ? daysUntil(deadline) <= 5 : false

  return (
    <Link
      to={to}
      className="card-surface card-surface-hover flex w-[300px] shrink-0 snap-start flex-col p-5 sm:w-[340px]"
    >
      <h3 className="font-serif text-lg font-semibold leading-snug text-midnight-dark">&lsquo;{title}&rsquo;</h3>
      <p className="mt-2 line-clamp-3 text-sm text-midnight-dark/75">{synopsis}</p>

      {roles.length > 1 && (
        <ul className="mt-3 space-y-1 text-xs text-midnight/60">
          {roles.slice(0, 4).map((role) => (
            <li key={role} className="truncate">
              &middot; {role}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-1 items-end justify-between gap-3 border-t border-midnight/8 pt-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-midnight/40">Location</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-midnight-dark">
            <MapPin size={13} className="shrink-0 text-midnight/40" aria-hidden="true" />
            {location}
          </p>
        </div>
        {deadline && (
          <span className={['shrink-0 text-xs font-semibold', closingSoon ? 'text-plum-dark' : 'text-midnight/50'].join(' ')}>
            {formatDeadline(deadline)}
          </span>
        )}
      </div>
    </Link>
  )
}
