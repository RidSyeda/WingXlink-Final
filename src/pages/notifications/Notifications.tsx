import { Link } from 'react-router-dom'
import { Bell, BellRing, Coins, MessageCircle, UserPlus, Workflow } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { markAllRead, markNotificationRead, useNotificationsStore } from '@/store/notificationsStore'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { timeAgo } from '@/lib/format'
import type { NotificationType } from '@/types'

const iconByType: Record<NotificationType, typeof Bell> = {
  'application-status': BellRing,
  'pipeline-update': Workflow,
  message: MessageCircle,
  connection: UserPlus,
  funding: Coins,
}

function linkForNotification(type: NotificationType, relatedId?: string) {
  if (!relatedId) return undefined
  switch (type) {
    case 'application-status':
    case 'pipeline-update':
      return `/jobs/${relatedId}`
    case 'connection':
      return `/profile/${relatedId}`
    case 'funding':
      return `/pitched-projects/${relatedId}`
    case 'message':
      return '/messages'
  }
}

export function Notifications() {
  const { currentUser } = useAuth()
  const allNotifications = useNotificationsStore()

  if (!currentUser) return null

  const myNotifications = [...allNotifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <div className="container-page section-y max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Updates</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Notifications</h1>
        </div>
        {myNotifications.some((n) => !n.read) && (
          <Button variant="ghost" size="sm" className="border border-midnight/10" onClick={() => markAllRead()}>
            Mark all as read
          </Button>
        )}
      </div>

      <div className="mt-8">
        {myNotifications.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications yet" description="Application updates, pipeline changes and messages will appear here." />
        ) : (
          <div className="space-y-2">
            {myNotifications.map((n) => {
              const Icon = iconByType[n.type]
              const href = linkForNotification(n.type, n.relatedId)
              const content = (
                <div
                  className={[
                    'flex items-start gap-3 rounded-xl border p-4 transition-colors',
                    n.read ? 'border-midnight/8 bg-white' : 'border-luster/25 bg-luster/5',
                  ].join(' ')}
                >
                  <span className={['flex h-9 w-9 shrink-0 items-center justify-center rounded-full', n.read ? 'bg-midnight/8 text-midnight/50' : 'bg-luster/15 text-luster-dark'].join(' ')}>
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-midnight-dark">{n.title}</p>
                    <p className="mt-0.5 text-sm text-midnight-dark/70">{n.message}</p>
                    <p className="mt-1 text-xs text-midnight/45">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-luster" aria-label="Unread" />}
                </div>
              )
              return href ? (
                <Link key={n.id} to={href} onClick={() => markNotificationRead(n.id)} className="block">
                  {content}
                </Link>
              ) : (
                <button type="button" key={n.id} onClick={() => markNotificationRead(n.id)} className="block w-full text-left">
                  {content}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
