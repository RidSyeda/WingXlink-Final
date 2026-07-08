import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Users, Workflow, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useJobPostings } from '@/hooks/useJobPostings'
import { usePipelineStore, useTalentPoolStore, setPipelineStage } from '@/store/pipelineStore'
import { useApplicationsStore } from '@/store/applicationsStore'
import { getProfileById } from '@/data/profiles'
import { AttachmentPreview } from '@/components/AttachmentPreview'
import { PageHero } from '@/components/layout/PageHero'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Tabs } from '@/components/ui/Tabs'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import type { PipelineStage } from '@/types'

const stages: PipelineStage[] = ['Shortlisted', 'Callback', 'Offer', 'Hired']
const nextStage: Partial<Record<PipelineStage, PipelineStage>> = {
  Shortlisted: 'Callback',
  Callback: 'Offer',
  Offer: 'Hired',
}

export function TalentPipeline() {
  const { currentUser } = useAuth()
  const companyId = currentUser?.role === 'hiring-manager' ? currentUser.companyId : undefined
  const { jobs } = useJobPostings(companyId)
  const pipeline = usePipelineStore()
  const talentPool = useTalentPoolStore()
  const allApplications = useApplicationsStore()
  const [view, setView] = useState<'pipeline' | 'talent-pool'>('pipeline')

  if (!currentUser || currentUser.role !== 'hiring-manager') {
    return (
      <div className="container-page section-y text-center">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">Talent Pipeline is for hiring managers</h1>
        <Link to="/join/hiring-manager" className="mt-6 inline-block">
          <Button variant="primary">Create Hiring Manager Account</Button>
        </Link>
      </div>
    )
  }

  const jobsById = new Map(jobs.map((j) => [j.id, j]))
  const myCandidates = pipeline.filter((c) => jobsById.has(c.jobId) && c.stage !== 'Rejected')

  return (
    <div>
      <PageHero
        eyebrow="Hiring"
        title="Talent Pipeline"
        description="Move shortlisted candidates through Callback, Offer and Hired. Every movement notifies the candidate automatically."
      />

      <div className="container-page pb-16 pt-10 sm:pb-20">
      <Tabs
        variant="pill"
        value={view}
        onChange={(v) => setView(v as 'pipeline' | 'talent-pool')}
        items={[
          { value: 'pipeline', label: 'Active Pipeline', count: myCandidates.length },
          { value: 'talent-pool', label: 'Talent Pool', count: talentPool.length },
        ]}
      />

      {view === 'pipeline' &&
        (myCandidates.length === 0 ? (
          <div className="mt-8">
            <EmptyState icon={Workflow} title="No candidates in your pipeline yet" description="Accept applicants in Casting Review to see them here." />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-4">
            {stages.map((stage) => {
              const candidates = myCandidates.filter((c) => c.stage === stage)
              return (
                <div key={stage} className="rounded-2xl bg-aspire/10 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-midnight-dark">{stage}</h2>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-midnight/55">{candidates.length}</span>
                  </div>
                  <div className="space-y-3">
                    {candidates.map((candidate) => {
                      const talent = getProfileById(candidate.talentId)
                      const job = jobsById.get(candidate.jobId)
                      if (!talent || !job) return null
                      const advanceTo = nextStage[stage]
                      const application = allApplications.find((a) => a.id === candidate.applicationId)
                      return (
                        <div key={candidate.id} className="card-surface p-4">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={talent.fullName} size="sm" />
                            <div>
                              <Link to={`/profile/${talent.id}`} className="text-sm font-semibold text-midnight-dark hover:text-luster-dark">
                                {talent.fullName}
                              </Link>
                              <p className="text-xs text-midnight/50">{job.title}</p>
                            </div>
                          </div>
                          {application?.attachment && (
                            <div className="mt-2">
                              <AttachmentPreview attachment={application.attachment} variant="link" />
                            </div>
                          )}
                          <div className="mt-3 flex gap-2">
                            {advanceTo && (
                              <Button variant="secondary" size="sm" icon={<ArrowRight size={13} />} onClick={() => setPipelineStage(candidate.id, advanceTo)}>
                                {advanceTo}
                              </Button>
                            )}
                            {stage !== 'Hired' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="border border-midnight/10 text-plum"
                                icon={<X size={13} />}
                                onClick={() => setPipelineStage(candidate.id, 'Rejected')}
                              >
                                Reject
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        ))}

      {view === 'talent-pool' &&
        (talentPool.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={Users}
              title="No candidates in your talent pool yet"
              description="Anyone who ever reached Callback, Offer or Hired stays here so you can rediscover them for future roles — even if they were later rejected."
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {talentPool.map((candidate) => {
              const talent = getProfileById(candidate.talentId)
              const job = jobsById.get(candidate.jobId)
              if (!talent) return null
              const application = allApplications.find((a) => a.id === candidate.applicationId)
              return (
                <div key={candidate.id} className="card-surface p-4">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={talent.fullName} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Link to={`/profile/${talent.id}`} className="truncate text-sm font-semibold text-midnight-dark hover:text-luster-dark">
                          {talent.fullName}
                        </Link>
                        <VerifiedBadge verified={talent.verified} />
                      </div>
                      <p className="truncate text-xs text-midnight/50">{job?.title ?? 'Role no longer listed'}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-medium text-midnight/55">
                    Current stage: <span className="text-midnight-dark">{candidate.stage}</span>
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Link to={`/profile/${talent.id}`} className="inline-block text-xs font-semibold text-luster-dark hover:text-luster">
                      View profile &rarr;
                    </Link>
                    {application?.attachment && <AttachmentPreview attachment={application.attachment} variant="link" />}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
