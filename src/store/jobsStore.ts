import { useSyncExternalStore } from 'react'
import { api } from '@/lib/api'
import { loadProjects } from '@/store/projectsStore'
import type { ApplicationType, Discipline, Job } from '@/types'

// Shared global store for all job postings, backed by the real API so any
// page — Explore, Home, a job's own detail page, or another hiring manager's
// dashboard — sees the same live data.

let state: Job[] = []
const listeners = new Set<() => void>()

function setState(next: Job[]) {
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

export function getJobById(id: string) {
  return state.find((j) => j.id === id)
}

export async function loadJobs() {
  try {
    setState((await api.get('/api/jobs')) as Job[])
  } catch {
    setState([])
  }
}

export const ready = loadJobs()

export interface JobDraft {
  title: string
  productionType: string
  roleDescription: string
  requirements: string[]
  disciplineRequirements: Discipline[]
  applicationType: ApplicationType
  auditionSkills?: string[]
  auditionRequirements?: string
  openingDate: string
  deadline: string
  projectId?: string
  location: string
  remote: boolean
  compensation: string
}

export async function createJob(draft: JobDraft) {
  const job = (await api.post('/api/jobs', draft)) as Job
  setState([...state, job])
  if (job.projectId) void loadProjects()
  return job
}

export async function updateJob(id: string, patch: Partial<Job>) {
  const existing = getJobById(id)
  const job = (await api.patch(`/api/jobs/${id}`, patch)) as Job
  setState(state.map((j) => (j.id === id ? job : j)))
  if (existing?.projectId !== job.projectId) void loadProjects()
  return job
}

export async function deleteJob(id: string) {
  const existing = getJobById(id)
  await api.delete(`/api/jobs/${id}`)
  setState(state.filter((j) => j.id !== id))
  if (existing?.projectId) void loadProjects()
}

export function useJobsStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
