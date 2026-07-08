import type { Job } from '@/types'

export function isJobOpen(job: Job, now: Date = new Date()) {
  if (job.status === 'closed') return false
  return new Date(job.deadline).getTime() >= now.getTime()
}
