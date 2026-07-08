import { useCallback, useMemo } from 'react'
import {
  createJob as createJobInStore,
  deleteJob as deleteJobInStore,
  updateJob as updateJobInStore,
  useJobsStore,
  type JobDraft,
} from '@/store/jobsStore'

export type { JobDraft }

export function useJobPostings(companyId: string | undefined) {
  const allJobs = useJobsStore()

  const jobs = useMemo(() => (companyId ? allJobs.filter((j) => j.companyId === companyId) : []), [allJobs, companyId])

  const createJob = useCallback((draft: JobDraft) => createJobInStore(draft), [])
  const updateJob = useCallback(updateJobInStore, [])
  const deleteJob = useCallback(deleteJobInStore, [])

  return { jobs, createJob, updateJob, deleteJob }
}
