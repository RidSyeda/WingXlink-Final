import { Link } from 'react-router-dom'
import { UserPlus, UserCheck } from 'lucide-react'
import type { Profile } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { Tag } from '@/components/ui/Tag'
import { useAuth } from '@/context/AuthContext'
import { toggleFollow, useConnectionStatus } from '@/store/networkStore'

interface ProfileCardProps {
  profile: Profile
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const { currentUser } = useAuth()
  const showFollow = Boolean(currentUser && currentUser.id !== profile.id)
  const connectionStatus = useConnectionStatus(showFollow ? profile.id : undefined)
  const subtitle = profile.role === 'hiring-manager' ? `${profile.jobTitle} · ${profile.organisation}` : profile.headline

  return (
    <div className="card-surface card-surface-hover flex flex-col items-center p-6 text-center">
      <Avatar name={profile.fullName} size="lg" />
      <div className="mt-3 flex items-center gap-1.5">
        <Link to={`/profile/${profile.id}`} className="font-serif text-base font-semibold text-midnight-dark hover:text-luster-dark">
          {profile.fullName}
        </Link>
        <VerifiedBadge verified={profile.verified} />
      </div>
      <p className="mt-0.5 text-sm text-midnight/60">{subtitle}</p>
      <p className="mt-0.5 text-xs text-midnight/45">{profile.location}</p>

      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        <Tag variant="aspire">{profile.discipline}</Tag>
      </div>

      {showFollow && (
        <button
          type="button"
          onClick={() => toggleFollow(profile.id)}
          className={[
            'mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors',
            connectionStatus === 'none'
              ? 'bg-luster text-white hover:bg-luster-dark'
              : 'bg-midnight/5 text-midnight-dark hover:bg-midnight/10',
          ].join(' ')}
        >
          {connectionStatus === 'none' ? <UserPlus size={14} /> : <UserCheck size={14} />}
          {connectionStatus === 'mutual' ? 'Connected' : connectionStatus === 'following' ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  )
}
