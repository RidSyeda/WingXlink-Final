import { Link } from 'react-router-dom'
import { Bookmark, Briefcase, Coins } from 'lucide-react'
import type { Project } from '@/types'
import { getProfileById } from '@/data/profiles'
import { formatDate } from '@/lib/format'

interface ProjectCardProps {
  project: Project
  saved?: boolean
  onToggleSave?: (projectId: string) => void
}

export function ProjectCard({ project, saved, onToggleSave }: ProjectCardProps) {
  const creator = getProfileById(project.creatorId)

  return (
    <div className="card-surface card-surface-hover group relative flex flex-col overflow-hidden">
      <Link to={`/projects/${project.id}`} className="flex flex-1 flex-col">
        <div className={['flex h-28 items-end p-5', project.coverColor].join(' ')}>
          <h3 className="font-serif text-lg font-semibold text-white leading-snug">{project.title}</h3>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="line-clamp-2 text-sm text-midnight-dark/80">{project.description}</p>
          <p className="mt-3 text-xs text-midnight/55">
            {creator?.role === 'hiring-manager' ? creator.organisation : creator?.fullName} · {formatDate(project.startDate)} – {formatDate(project.endDate)}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-midnight/8 pt-4 text-xs font-semibold text-midnight/60">
            <span className="inline-flex items-center gap-1.5">
              <Briefcase size={14} aria-hidden="true" /> {project.jobIds.length} open role{project.jobIds.length === 1 ? '' : 's'}
            </span>
            {project.allocateCapitalEnabled && (
              <span className="inline-flex items-center gap-1.5 text-luster-dark">
                <Coins size={14} aria-hidden="true" /> Allocate Capital
              </span>
            )}
          </div>
        </div>
      </Link>
      {onToggleSave && (
        <button
          type="button"
          onClick={() => onToggleSave(project.id)}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from saved projects' : 'Save project'}
          className={[
            'absolute right-3 top-3 rounded-full p-2 backdrop-blur transition-colors',
            saved ? 'bg-white/90 text-luster-dark' : 'bg-black/20 text-white hover:bg-white/90 hover:text-luster-dark',
          ].join(' ')}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      )}
    </div>
  )
}
