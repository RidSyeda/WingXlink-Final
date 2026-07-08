import { useState } from 'react'
import { MapPin, MessageCircle, Pencil, UserCheck, UserPlus } from 'lucide-react'
import type { Profile } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField } from '@/components/ui/FormField'
import { Combobox } from '@/components/ui/Combobox'
import { Link } from 'react-router-dom'
import { toggleFollow, useConnectionStatus } from '@/store/networkStore'
import { UK_LOCATIONS } from '@/lib/ukLocations'

interface ProfileHeaderProps {
  profile: Profile
  isOwnProfile: boolean
  viewerId?: string
  onUpdate: (patch: Partial<Profile>) => void
}

export function ProfileHeader({ profile, isOwnProfile, viewerId, onUpdate }: ProfileHeaderProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [fullName, setFullName] = useState(profile.fullName)
  const [headline, setHeadline] = useState(profile.headline)
  const [location, setLocation] = useState(profile.location)
  const connection = useConnectionStatus(viewerId && viewerId !== profile.id ? profile.id : undefined)

  function saveEdit() {
    onUpdate({ fullName, headline, location })
    setEditOpen(false)
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className={['h-28', profile.coverColor].join(' ')} />
      <div className="px-6 pb-6 sm:px-8">
        <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
          <Avatar name={profile.fullName} size="xl" ring />
          {isOwnProfile ? (
            <Button variant="ghost" className="border border-midnight/10" icon={<Pencil size={15} />} onClick={() => setEditOpen(true)}>
              Edit Profile
            </Button>
          ) : viewerId ? (
            <div className="flex gap-2">
              <Button
                variant={connection === 'none' ? 'primary' : 'secondary'}
                icon={connection === 'none' ? <UserPlus size={15} /> : <UserCheck size={15} />}
                onClick={() => toggleFollow(profile.id)}
              >
                {connection === 'mutual' ? 'Connected' : connection === 'following' ? 'Following' : 'Follow'}
              </Button>
              {connection === 'mutual' && (
                <Link to={`/messages?with=${profile.id}`}>
                  <Button variant="ghost" className="border border-midnight/10" icon={<MessageCircle size={15} />}>
                    Message
                  </Button>
                </Link>
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <h1 className="font-serif text-2xl font-semibold text-midnight-dark sm:text-3xl">{profile.fullName}</h1>
          <VerifiedBadge verified={profile.verified} />
        </div>
        <p className="mt-1 text-base text-midnight-dark/75">
          {profile.headline}
          {profile.role === 'hiring-manager' && <span className="text-midnight/50"> · {profile.organisation}</span>}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-midnight/55">
          <MapPin size={14} /> {profile.location}
        </p>

        <div className="mt-5 flex flex-wrap gap-6 border-t border-midnight/8 pt-5">
          <Stat label="Profile Views" value={profile.profileViews} />
          <Stat label="Connections" value={profile.connections} />
          {profile.role === 'talent' && <Stat label="Credits" value={profile.credits} />}
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
        <div className="space-y-4">
          <InputField label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <InputField label="Professional headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
          <Combobox label="Location" value={location} onChange={setLocation} options={UK_LOCATIONS} />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setEditOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={saveEdit}>
            Save Changes
          </Button>
        </div>
      </Modal>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="font-serif text-xl font-semibold text-midnight-dark">{value.toLocaleString()}</p>
      <p className="text-xs font-medium text-midnight/55">{label}</p>
    </div>
  )
}
