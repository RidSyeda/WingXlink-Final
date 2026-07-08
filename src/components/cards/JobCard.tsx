import { Link } from 'react-router-dom'
import { ArrowUpRight, Bookmark, Clapperboard, MapPin, Mic2, Wifi } from 'lucide-react'
import type { Job } from '@/types'
import { getProfileById } from '@/data/profiles'
import { Tag } from '@/components/ui/Tag'
import { formatDeadline } from '@/lib/format'

const typeMeta: Record<Job['applicationType'], { label: string; Icon: typeof Mic2 }> = {
  audition: { label: 'Audition required', Icon: Mic2 },
  portfolio: { label: 'Portfolio / CV', Icon: Clapperboard },
  standard: { label: 'Standard application', Icon: MapPin },
}

interface JobCardProps {
  job: Job
  saved?: boolean
  onToggleSave?: (jobId: string) => void
}

export function JobCard({ job, saved, onToggleSave }: JobCardProps) {
  const poster = getProfileById(job.hiringManagerId)
  const orgName = poster && poster.role === 'hiring-manager' ? poster.organisation : poster?.fullName
  const { label, Icon } = typeMeta[job.applicationType]
  const deadlineLabel = formatDeadline(job.deadline)
  const closingSoon = deadlineLabel !== 'Closed' && job.deadline && new Date(job.deadline).getTime() - Date.now() < 5 * 86_400_000

  return (
    <div className="card-surface card-surface-hover flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Tag variant="caramel">{job.productionType}</Tag>
          <Link to={`/jobs/${job.id}`} className="mt-3 block font-serif text-lg font-semibold leading-snug text-midnight-dark hover:text-luster-dark">
            {job.title}
          </Link>
          <p className="mt-0.5 text-sm text-midnight/60">{orgName}</p>
        </div>
        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(job.id)}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
            className={['rounded-full p-2 transition-colors', saved ? 'bg-luster/15 text-luster-dark' : 'text-midnight/40 hover:bg-midnight/5 hover:text-midnight-dark'].join(' ')}
          >
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-midnight-dark/80">{job.roleDescription}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.disciplineRequirements.map((d) => (
          <Tag key={d} variant="aspire">
            {d}
          </Tag>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-midnight/60">
        <span className="inline-flex items-center gap-1.5">
          <Icon size={14} aria-hidden="true" /> {label}
        </span>
        <span className="inline-flex items-center gap-1.5">
          {job.remote ? <Wifi size={14} aria-hidden="true" /> : <MapPin size={14} aria-hidden="true" />} {job.location}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-midnight/8 pt-4">
        <span className={['text-xs font-semibold', closingSoon ? 'text-plum-dark' : 'text-midnight/50'].join(' ')}>
          {deadlineLabel}
        </span>
        <Link
          to={`/jobs/${job.id}`}
          aria-label={`View role: ${job.title}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-midnight/5 text-midnight-dark transition-colors duration-150 hover:bg-luster hover:text-white focus-visible:bg-luster focus-visible:text-white"
        >
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  )
}
