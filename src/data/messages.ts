import type { Conversation } from '@/types'

export function getOtherParticipant(conversation: Conversation, userId: string) {
  const [a, b] = conversation.participantIds
  return a === userId ? b : a
}
