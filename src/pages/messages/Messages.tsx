import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ensureConversation, loadMessages, sendMessage, useMessagesStore } from '@/store/messagesStore'
import { getOtherParticipant } from '@/data/messages'
import { getProfileById } from '@/data/profiles'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { MessageCircle } from 'lucide-react'
import { timeAgo, formatDate } from '@/lib/format'

export function Messages() {
  const { currentUser } = useAuth()
  const { conversations, messagesByConversation } = useMessagesStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const withUserId = searchParams.get('with')

  useEffect(() => {
    if (!withUserId || !currentUser) return
    ensureConversation(withUserId).then((conversation) => {
      setSelectedId(conversation.id)
      const next = new URLSearchParams(searchParams)
      next.delete('with')
      setSearchParams(next, { replace: true })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withUserId, currentUser])

  const myConversations = useMemo(
    () =>
      currentUser
        ? conversations
            .filter((c) => c.participantIds.includes(currentUser.id))
            .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
        : [],
    [conversations, currentUser],
  )

  const activeId = selectedId ?? myConversations[0]?.id ?? null
  const activeConversation = myConversations.find((c) => c.id === activeId)
  const activeMessages = useMemo(
    () => (activeId ? [...(messagesByConversation[activeId] ?? [])].sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime()) : []),
    [activeId, messagesByConversation],
  )

  useEffect(() => {
    if (activeId) void loadMessages(activeId)
  }, [activeId])

  if (!currentUser) return null

  function handleSend(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim() || !activeConversation) return
    void sendMessage(activeConversation.id, draft.trim())
    setDraft('')
  }

  return (
    <div className="container-page section-y">
      <span className="eyebrow">Messages</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Messages</h1>
      <p className="mt-2 max-w-2xl text-midnight/65">
        Messaging is only available once two users have mutually followed each other.
      </p>

      {myConversations.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon={MessageCircle} title="No conversations yet" description="Follow another creative and have them follow you back to start messaging." />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 overflow-hidden rounded-2xl border border-midnight/8 lg:grid-cols-[300px_1fr]">
          <div className="max-h-[32rem] divide-y divide-midnight/6 overflow-y-auto border-b border-midnight/8 lg:max-h-[36rem] lg:border-b-0 lg:border-r">
            {myConversations.map((c) => {
              const otherId = getOtherParticipant(c, currentUser.id)
              const other = getProfileById(otherId)
              if (!other) return null
              return (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={['flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-midnight/5', c.id === activeId ? 'bg-aspire/15' : ''].join(' ')}
                >
                  <Avatar name={other.fullName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-sm font-semibold text-midnight-dark">{other.fullName}</p>
                      <VerifiedBadge verified={other.verified} />
                    </div>
                    <p className="truncate text-xs text-midnight/55">{c.lastMessagePreview}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-midnight/40">{timeAgo(c.lastMessageAt)}</span>
                </button>
              )
            })}
          </div>

          <div className="flex h-[32rem] flex-col lg:h-[36rem]">
            {activeConversation &&
              (() => {
                const otherId = getOtherParticipant(activeConversation, currentUser.id)
                const other = getProfileById(otherId)
                if (!other) return null
                return (
                  <>
                    <div className="flex items-center gap-3 border-b border-midnight/8 p-4">
                      <Avatar name={other.fullName} size="sm" />
                      <div>
                        <div className="flex items-center gap-1">
                          <p className="text-sm font-semibold text-midnight-dark">{other.fullName}</p>
                          <VerifiedBadge verified={other.verified} />
                        </div>
                        <p className="text-xs text-midnight/55">{other.headline}</p>
                      </div>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto p-4">
                      {activeMessages.map((m) => {
                        const isMine = m.senderId === currentUser.id
                        return (
                          <div key={m.id} className={['flex', isMine ? 'justify-end' : 'justify-start'].join(' ')}>
                            <div
                              className={[
                                'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm',
                                isMine ? 'bg-luster text-white' : 'bg-midnight/6 text-midnight-dark',
                              ].join(' ')}
                            >
                              <p>{m.content}</p>
                              <p className={['mt-1 text-[10px]', isMine ? 'text-white/70' : 'text-midnight/45'].join(' ')}>{formatDate(m.sentAt)}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-midnight/8 p-3">
                      <label htmlFor="message-input" className="sr-only">
                        Write a message
                      </label>
                      <input
                        id="message-input"
                        className="input-base"
                        placeholder="Write a message..."
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                      />
                      <button
                        type="submit"
                        aria-label="Send message"
                        disabled={!draft.trim()}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-luster text-white transition-colors hover:bg-luster-dark disabled:opacity-40"
                      >
                        <Send size={16} />
                      </button>
                    </form>
                  </>
                )
              })()}
          </div>
        </div>
      )}
    </div>
  )
}
