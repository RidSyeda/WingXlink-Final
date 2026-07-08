import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { Application, ApplicationStatus, UserRole } from '@/types'

// Scoped to whichever role is signed in: a talent's own applications, or the
// full queue across a hiring manager's jobs. AuthContext calls `loadMine`
// once the current user's role is known, and `clear` on logout.

let state: Application[] = []
const listeners = new Set<() => void>()

function setState(next: Application[]) {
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

export async function loadMine(role: UserRole) {
  try {
    const query = role === 'hiring-manager' ? 'forMyJobs=1' : 'mine=1'
    setState((await api.get(`/api/applications?${query}`)) as Application[])
  } catch {
    setState([])
  }
}

export function clear() {
  setState([])
}

export async function applyToJob(jobId: string, coverNote?: string, file?: File) {
  const form = new FormData()
  form.append('jobId', jobId)
  if (coverNote) form.append('coverNote', coverNote)
  if (file) form.append('attachment', file)
  const application = (await api.upload('POST', '/api/applications', form)) as Application
  setState([...state, application])
  return application
}

export async function withdrawApplication(applicationId: string) {
  const application = (await api.patch(`/api/applications/${applicationId}/withdraw`)) as Application
  setState(state.map((a) => (a.id === applicationId ? application : a)))
  return application
}

export async function setApplicationStatus(applicationId: string, status: ApplicationStatus) {
  const application = (await api.patch(`/api/applications/${applicationId}/status`, { status })) as Application
  setState(state.map((a) => (a.id === applicationId ? application : a)))
  return application
}

export function useApplicationsStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
