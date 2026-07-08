import { useCallback, useMemo } from 'react'
import { applyToJob as applyToJobInStore, useApplicationsStore, withdrawApplication as withdrawInStore } from '@/store/applicationsStore'

export function useApplications(talentId: string | undefined) {
  const allApplications = useApplicationsStore()

  const applications = useMemo(() => (talentId ? allApplications.filter((a) => a.talentId === talentId) : []), [allApplications, talentId])

  const hasAppliedTo = useCallback((jobId: string) => applications.some((a) => a.jobId === jobId && !a.withdrawn), [applications])

  const applyToJob = useCallback(
    (jobId: string, coverNote?: string, file?: File) => applyToJobInStore(jobId, coverNote, file),
    [],
  )

  const withdrawApplication = useCallback((applicationId: string) => withdrawInStore(applicationId), [])

  return { applications, applyToJob, withdrawApplication, hasAppliedTo }
}
