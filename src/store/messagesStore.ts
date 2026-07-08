import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { Conversation, Message } from '@/types'

let conversations: Conversation[] = []
let messagesByConversation: Record<string, Message[]> = {}
let snapshot = { conversations, messagesByConversation }
const listeners = new Set<() => void>()

function notify() {
  snapshot = { conversations, messagesByConversation }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return snapshot
}

export async function loadConversations() {
  try {
    conversations = (await api.get('/api/conversations')) as Conversation[]
  } catch {
    conversations = []
  }
  notify()
}

export function clear() {
  conversations = []
  messagesByConversation = {}
  notify()
}

export async function loadMessages(conversationId: string) {
  try {
    const msgs = (await api.get(`/api/conversations/${conversationId}/messages`)) as Message[]
    messagesByConversation = { ...messagesByConversation, [conversationId]: msgs }
    notify()
  } catch {
    // leave existing cache untouched on failure
  }
}

export async function sendMessage(conversationId: string, content: string) {
  const message = (await api.post(`/api/conversations/${conversationId}/messages`, { content })) as Message
  messagesByConversation = {
    ...messagesByConversation,
    [conversationId]: [...(messagesByConversation[conversationId] ?? []), message],
  }
  conversations = conversations.map((c) =>
    c.id === conversationId ? { ...c, lastMessagePreview: message.content, lastMessageAt: message.sentAt } : c,
  )
  notify()
  return message
}

export async function ensureConversation(otherUserId: string) {
  const conversation = (await api.post(`/api/conversations/ensure/${otherUserId}`)) as Conversation
  if (!conversations.find((c) => c.id === conversation.id)) {
    conversations = [...conversations, conversation]
    notify()
  }
  return conversation
}

export function useMessagesStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
