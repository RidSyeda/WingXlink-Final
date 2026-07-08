import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Bookmark, Coins, FileText, Paperclip } from 'lucide-react'
import { useProjectsStore } from '@/store/projectsStore'
import { useJobsStore } from '@/store/jobsStore'
import { getProfileById } from '@/data/profiles'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField } from '@/components/ui/FormField'
import { JobCard } from '@/components/cards/JobCard'
import { ConnectionAction } from '@/components/ConnectionAction'
import { formatDate } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useSavedProjects } from '@/hooks/useSavedProjects'

export function ProjectDetails() {
  const { projectId } = useParams()
  const project = useProjectsStore().find((p) => p.id === projectId)
  const allJobs = useJobsStore()
  const { currentUser } = useAuth()
  const isTalent = currentUser?.role === 'talent'
  const { savedProjectIds, toggleSave } = useSavedProjects(isTalent ? currentUser.id : undefined)
  const [allocateOpen, setAllocateOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  if (!project) return <Navigate to="/jobs?tab=projects" replace />

  const creator = getProfileById(project.creatorId)
  const jobs = project.jobIds.map((id) => allJobs.find((j) => j.id === id)).filter((j) => j !== undefined)
  const saved = isTalent && savedProjectIds.includes(project.id)

  return (
    <div>
      <div className={['h-52 sm:h-64', project.coverColor].join(' ')} />
      <div className="container-page -mt-16 pb-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="card-surface p-6 sm:p-8">
            <h1 className="font-serif text-3xl font-semibold text-midnight-dark sm:text-4xl">{project.title}</h1>
            {creator && (
              <Link to={`/profile/${creator.id}`} className="mt-4 flex items-center gap-2.5 hover:opacity-80">
                <Avatar name={creator.fullName} size="sm" />
                <span className="text-sm font-medium text-midnight-dark">
                  {creator.role === 'hiring-manager' ? creator.organisation : creator.fullName}
                </span>
                <VerifiedBadge verified={creator.verified} />
              </Link>
            )}
            <p className="mt-3 text-sm text-midnight/55">
              {formatDate(project.startDate)} – {formatDate(project.endDate)}
            </p>

            <p className="mt-6 leading-relaxed text-midnight-dark/85">{project.description}</p>

            {project.attachments.length > 0 && (
              <div className="mt-6">
                <h2 className="font-serif text-lg font-semibold text-midnight-dark">Attachments</h2>
                <ul className="mt-3 space-y-2">
                  {project.attachments.map((a) => (
                    <li key={a.name} className="flex items-center gap-2 text-sm text-midnight-dark/80">
                      <Paperclip size={15} className="text-midnight/45" />
                      {a.url ? (
                        <a href={a.url} target="_blank" rel="noreferrer" className="hover:text-luster-dark hover:underline">
                          {a.name}
                        </a>
                      ) : (
                        a.name
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-10">
              <h2 className="font-serif text-xl font-semibold text-midnight-dark">Open Roles ({jobs.length})</h2>
              {jobs.length > 0 ? (
                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  {jobs.map((job) => (
                    <JobCard key={job!.id} job={job!} />
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-midnight/55">No roles have been posted for this production yet.</p>
              )}
            </div>
          </div>

          <aside className="h-fit lg:sticky lg:top-24 space-y-4">
            {project.allocateCapitalEnabled && (
              <div className="card-surface p-6">
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-midnight-dark">
                  <Coins size={18} className="text-luster-dark" /> Allocate Capital
                </h3>
                <p className="mt-2 text-sm text-midnight/60">
                  Support this production financially while showing your interest in the project.
                </p>
                {project.fundingRequest && <p className="mt-2 text-sm font-semibold text-plum-dark">Goal: {project.fundingRequest}</p>}
                <Button variant="primary" fullWidth className="mt-4" onClick={() => setAllocateOpen(true)} disabled={!currentUser}>
                  Allocate Capital
                </Button>
                {!currentUser && <p className="mt-2 text-xs text-midnight/50">Sign in to allocate capital.</p>}
              </div>
            )}

            <div className="card-surface p-6">
              <h3 className="font-serif text-lg font-semibold text-midnight-dark">Interested?</h3>
              <p className="mt-2 text-sm text-midnight/60">Reach out directly to the project creator.</p>
              <div className="mt-4">
                <ConnectionAction targetId={project.creatorId} label="Message Creator" />
              </div>
              {isTalent && (
                <Button
                  variant="ghost"
                  fullWidth
                  className="mt-3 border border-midnight/10"
                  icon={<Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />}
                  onClick={() => toggleSave(project.id)}
                >
                  {saved ? 'Saved' : 'Save Project'}
                </Button>
              )}
            </div>
          </aside>
        </div>
      </div>

      <Modal
        open={allocateOpen}
        onClose={() => {
          setAllocateOpen(false)
          setConfirmed(false)
        }}
        title="Allocate Capital"
      >
        {confirmed ? (
          <div className="rounded-lg bg-luster/15 px-4 py-3 text-sm font-medium text-luster-dark">
            Thank you — your allocation of ${amount || '0'} has been recorded for this prototype. No real funds were transferred.
          </div>
        ) : (
          <>
            <p className="text-sm text-midnight/65 flex items-start gap-2">
              <FileText size={16} className="mt-0.5 shrink-0 text-midnight/40" />
              This is a frontend demonstration only. No real financial transaction will take place.
            </p>
            <div className="mt-4">
              <InputField label="Amount (USD)" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setAllocateOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setConfirmed(true)} disabled={!amount}>
                Confirm Allocation
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
