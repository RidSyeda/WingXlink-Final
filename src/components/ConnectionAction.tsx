import { Link } from 'react-router-dom'
import { MessageCircle, UserPlus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { toggleFollow, useConnectionStatus } from '@/store/networkStore'
import { Button } from '@/components/ui/Button'

interface ConnectionActionProps {
  targetId: string
  label?: string
}

// Messaging only opens up once two users mutually follow each other. This is
// the shared gate + deep-link used everywhere a "Message" action appears
// next to someone else's content (job posters, project/pitch creators,
// profile headers): mutual connections get a direct link into that
// conversation, everyone else gets a one-click Follow that unlocks it.
export function ConnectionAction({ targetId, label = 'Message' }: ConnectionActionProps) {
  const { currentUser } = useAuth()
  const isSelf = currentUser?.id === targetId
  const status = useConnectionStatus(currentUser && !isSelf ? targetId : undefined)

  if (!currentUser || isSelf) return null

  if (status === 'mutual') {
    return (
      <Link to={`/messages?with=${targetId}`}>
        <Button variant="secondary" fullWidth icon={<MessageCircle size={16} />}>
          {label}
        </Button>
      </Link>
    )
  }

  return (
    <Button
      variant="ghost"
      fullWidth
      className="border border-midnight/10"
      icon={<UserPlus size={16} />}
      onClick={() => toggleFollow(targetId)}
    >
      {status === 'following' ? 'Awaiting follow back' : 'Follow to Message'}
    </Button>
  )
}
