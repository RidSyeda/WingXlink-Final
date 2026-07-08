import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import type { Project } from '@/types'

let state: Project[] = []
const listeners = new Set<() => void>()

function setState(next: Project[]) {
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

export function getProjectById(id: string) {
  return state.find((p) => p.id === id)
}

export async function loadProjects() {
  try {
    setState((await api.get('/api/projects')) as Project[])
  } catch {
    setState([])
  }
}

export const ready = loadProjects()

export interface ProjectDraft {
  title: string
  description: string
  fundingRequest?: string
  startDate: string
  endDate: string
  allocateCapitalEnabled: boolean
}

function projectFormData(draft: Partial<ProjectDraft>, files?: File[]) {
  const form = new FormData()
  if (draft.title !== undefined) form.append('title', draft.title)
  if (draft.description !== undefined) form.append('description', draft.description)
  if (draft.fundingRequest !== undefined) form.append('fundingRequest', draft.fundingRequest ?? '')
  if (draft.startDate !== undefined) form.append('startDate', draft.startDate)
  if (draft.endDate !== undefined) form.append('endDate', draft.endDate)
  if (draft.allocateCapitalEnabled !== undefined) form.append('allocateCapitalEnabled', String(draft.allocateCapitalEnabled))
  files?.forEach((file) => form.append('attachments', file))
  return form
}

export async function createProject(draft: ProjectDraft, files?: File[]) {
  const project = (await api.upload('POST', '/api/projects', projectFormData(draft, files))) as Project
  setState([...state, project])
  return project
}

export async function updateProject(id: string, patch: Partial<ProjectDraft>, files?: File[], removeAttachmentNames?: string[]) {
  const form = projectFormData(patch, files)
  if (removeAttachmentNames?.length) form.append('removeAttachments', JSON.stringify(removeAttachmentNames))
  const project = (await api.upload('PATCH', `/api/projects/${id}`, form)) as Project
  setState(state.map((p) => (p.id === id ? project : p)))
  return project
}

export async function deleteProject(id: string) {
  await api.delete(`/api/projects/${id}`)
  setState(state.filter((p) => p.id !== id))
}

export function useProjectsStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
