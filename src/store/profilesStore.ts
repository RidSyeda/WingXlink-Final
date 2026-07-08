import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type {
  Credential,
  EducationRecord,
  ExperienceRecord,
  PortfolioItem,
  Profile,
} from '@/types'

// Live profiles cache, populated from the backend. Every other part of the
// app resolves a profile by id via `getProfileById` (see @/data/profiles),
// which reads this same module-level cache synchronously — the fetch itself
// is kicked off once, as early as possible (see `ready` below).

let state: Profile[] = []
const listeners = new Set<() => void>()

function setState(next: Profile[]) {
  state = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return state
}

export function getProfilesSnapshot() {
  return state
}

export function upsertLocalProfile(profile: Profile) {
  const idx = state.findIndex((p) => p.id === profile.id)
  if (idx >= 0) {
    const copy = [...state]
    copy[idx] = profile
    setState(copy)
  } else {
    setState([...state, profile])
  }
}

export async function loadProfiles() {
  try {
    const data = (await api.get('/api/profiles')) as Profile[]
    setState(data)
  } catch {
    setState([])
  }
}

export const ready = loadProfiles()

export function useProfilesStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

// --- "me" mutations -------------------------------------------------------
// Every function below operates on the signed-in user (the backend infers
// the id from the auth cookie) and folds the server's updated profile back
// into the shared cache so every view of that profile stays in sync.

export async function updateProfileFields(patch: Record<string, unknown>) {
  const profile = (await api.patch('/api/profiles/me', patch)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function verifyCurrentUser() {
  const profile = (await api.patch('/api/profiles/me/verify')) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function setSkills(skills: string[]) {
  const profile = (await api.patch('/api/profiles/me/skills', { skills })) as Profile
  upsertLocalProfile(profile)
  return profile
}

export interface PinnedWorkDraft {
  title: string
  type: string
  description: string
  mediaKind: PortfolioItem['mediaKind']
}

function pinnedWorkFormData(draft: Partial<PinnedWorkDraft>, file?: File) {
  const form = new FormData()
  if (draft.title !== undefined) form.append('title', draft.title)
  if (draft.type !== undefined) form.append('type', draft.type)
  if (draft.description !== undefined) form.append('description', draft.description)
  if (draft.mediaKind !== undefined) form.append('mediaKind', draft.mediaKind)
  if (file) form.append('media', file)
  return form
}

export async function addPinnedWork(draft: PinnedWorkDraft, file?: File) {
  const profile = (await api.upload('POST', '/api/profiles/me/pinned-work', pinnedWorkFormData(draft, file))) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function updatePinnedWork(itemId: string, draft: Partial<PinnedWorkDraft>, file?: File) {
  const profile = (await api.upload('PATCH', `/api/profiles/me/pinned-work/${itemId}`, pinnedWorkFormData(draft, file))) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function removePinnedWork(itemId: string) {
  const profile = (await api.delete(`/api/profiles/me/pinned-work/${itemId}`)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function addExperience(draft: Omit<ExperienceRecord, 'id'>) {
  const profile = (await api.post('/api/profiles/me/experience', draft)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function updateExperience(itemId: string, patch: Partial<Omit<ExperienceRecord, 'id'>>) {
  const profile = (await api.patch(`/api/profiles/me/experience/${itemId}`, patch)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function removeExperience(itemId: string) {
  const profile = (await api.delete(`/api/profiles/me/experience/${itemId}`)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function addEducation(draft: Omit<EducationRecord, 'id'>) {
  const profile = (await api.post('/api/profiles/me/education', draft)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function updateEducation(itemId: string, patch: Partial<Omit<EducationRecord, 'id'>>) {
  const profile = (await api.patch(`/api/profiles/me/education/${itemId}`, patch)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function removeEducation(itemId: string) {
  const profile = (await api.delete(`/api/profiles/me/education/${itemId}`)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function addCredential(draft: Omit<Credential, 'id'>) {
  const profile = (await api.post('/api/profiles/me/credentials', draft)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function updateCredential(itemId: string, patch: Partial<Omit<Credential, 'id'>>) {
  const profile = (await api.patch(`/api/profiles/me/credentials/${itemId}`, patch)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function removeCredential(itemId: string) {
  const profile = (await api.delete(`/api/profiles/me/credentials/${itemId}`)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function addActivityPost(content: string) {
  const profile = (await api.post('/api/profiles/me/activity', { content })) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function updateActivityPost(postId: string, content: string) {
  const profile = (await api.patch(`/api/profiles/me/activity/${postId}`, { content })) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function removeActivityPost(postId: string) {
  const profile = (await api.delete(`/api/profiles/me/activity/${postId}`)) as Profile
  upsertLocalProfile(profile)
  return profile
}

export async function viewProfile(id: string) {
  const profile = (await api.get(`/api/profiles/${id}`)) as Profile
  upsertLocalProfile(profile)
  return profile
}
