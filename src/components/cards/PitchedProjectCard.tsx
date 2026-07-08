import { Link } from 'react-router-dom'
import { Coins, Heart, Sparkles } from 'lucide-react'
import type { PitchedProject } from '@/types'
import { getProfileById } from '@/data/profiles'
import { Tag } from '@/components/ui/Tag'
import { parsePledgeGoal } from '@/lib/format'

export function PitchedProjectCard({ pitch }: { pitch: PitchedProject }) {
  const creator = getProfileById(pitch.creatorId)
  const progress = Math.min(100, Math.round((pitch.fundedAmount / parsePledgeGoal(pitch.fundingRequest)) * 100))

  return (
    <div className="card-surface card-surface-hover flex flex-col p-5">
      <div className="flex items-center justify-between">
        <Tag variant="caramel">
          <Sparkles size={12} className="mr-1 inline" aria-hidden="true" />
          {pitch.category}
        </Tag>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-midnight/50">
          <Heart size={13} aria-hidden="true" /> {pitch.interestedCount}
        </span>
      </div>

      <Link to={`/pitched-projects/${pitch.id}`} className="mt-3 font-serif text-lg font-semibold text-midnight-dark hover:text-luster-dark">
        {pitch.title}
      </Link>
      <p className="mt-0.5 text-xs text-midnight/55">by {creator?.fullName}</p>
      <p className="mt-3 line-clamp-3 text-sm text-midnight-dark/80">{pitch.description}</p>

      <div className="mt-4 border-t border-midnight/8 pt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-midnight-dark">
          <span className="inline-flex items-center gap-1">
            <Coins size={13} className="text-luster-dark" aria-hidden="true" /> ${pitch.fundedAmount.toLocaleString()} pledged
          </span>
          <span className="text-midnight/50">{pitch.fundingRequest}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-midnight/8">
          <div className="h-full rounded-full bg-luster" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}
