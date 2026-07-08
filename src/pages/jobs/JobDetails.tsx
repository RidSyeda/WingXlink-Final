import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Bookmark, Briefcase, Calendar, CircleCheck, Clock, MapPin, Mic2, Wifi } from 'lucide-react'
import { useJobsStore } from '@/store/jobsStore'
import { getProfileById } from '@/data/profiles'
import { useProjectsStore } from '@/store/projectsStore'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { Tag } from '@/components/ui/Tag'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextareaField } from '@/components/ui/FormField'
import { AttachmentPicker } from '@/components/ui/AttachmentPicker'
import { ConnectionAction } from '@/components/ConnectionAction'
import { formatDate, formatDeadline } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import { useApplications } from '@/hooks/useApplications'

export function JobDetails() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const job = useJobsStore().find((j) => j.id === jobId)
  const projects = useProjectsStore()
  const { currentUser } = useAuth()
  const isTalent = currentUser?.role === 'talent'
  const { savedJobIds, toggleSave } = useSavedJobs(isTalent ? currentUser.id : undefined)
  const { hasAppliedTo, applyToJob } = useApplications(isTalent ? currentUser.id : undefined)
  const [applyOpen, setApplyOpen] = useState(false)
  const [coverNote, setCoverNote] = useState('')
  const [attachment, setAttachment] = useState<File | null>(null)
  const [justApplied, setJustApplied] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)

  if (!job) return <Navigate to="/jobs" replace />

  const poster = getProfileById(job.hiringManagerId)
  const project = job.projectId ? projects.find((p) => p.id === job.projectId) : undefined
  const alreadyApplied = isTalent && hasAppliedTo(job.id)
  const saved = isTalent && savedJobIds.includes(job.id)
  const deadlineLabel = formatDeadline(job.deadline)
  const attachmentRequired = job.applicationType === 'portfolio'

  function handlePrimaryAction() {
    if (!currentUser) {
      navigate('/join/talent')
      return
    }
    if (job!.applicationType === 'audition') {
      navigate(`/audition/${job!.id}`)
      return
    }
    setApplyError(null)
    setApplyOpen(true)
  }

  async function confirmApply() {
    if (attachmentRequired && !attachment) {
      setApplyError('This role requires a CV, portfolio, or supporting work to be attached.')
      return
    }
    setSubmitting(true)
    try {
      await applyToJob(job!.id, coverNote || undefined, attachment ?? undefined)
      setApplyOpen(false)
      setJustApplied(true)
    } catch {
      setApplyError('Something went wrong submitting your application. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-page section-y">
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <Tag variant="caramel">{job.productionType}</Tag>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-midnight-dark sm:text-4xl">{job.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            {poster && (
              <Link to={`/profile/${poster.id}`} className="flex items-center gap-2.5 hover:opacity-80">
                <Avatar name={poster.fullName} size="sm" />
                <span className="text-sm font-medium text-midnight-dark">
                  {poster.role === 'hiring-manager' ? poster.organisation : poster.fullName}
                </span>
                <VerifiedBadge verified={poster.verified} />
              </Link>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-midnight/65">
            <span className="inline-flex items-center gap-1.5">
              {job.remote ? <Wifi size={15} /> : <MapPin size={15} />} {job.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase size={15} /> {job.compensation}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={15} /> Opened {formatDate(job.openingDate)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-plum-dark">
              <Clock size={15} /> {deadlineLabel}
            </span>
          </div>

          {project && (
            <Link to={`/projects/${project.id}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-aspire/25 px-4 py-2 text-sm font-medium text-midnight-dark hover:bg-aspire/40">
              Part of production: <span className="font-semibold">{project.title}</span>
            </Link>
          )}

          <section className="mt-8">
            <h2 className="font-serif text-xl font-semibold text-midnight-dark">Role Description</h2>
            <p className="mt-3 leading-relaxed text-midnight-dark/85">{job.roleDescription}</p>
          </section>

          <section className="mt-8">
            <h2 className="font-serif text-xl font-semibold text-midnight-dark">Requirements</h2>
            <ul className="mt-3 space-y-2">
              {job.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5 text-midnight-dark/85">
                  <CircleCheck size={16} className="mt-0.5 shrink-0 text-luster-dark" aria-hidden="true" />
                  {req}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="font-serif text-xl font-semibold text-midnight-dark">Discipline</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.disciplineRequirements.map((d) => (
                <Tag key={d} variant="aspire">
                  {d}
                </Tag>
              ))}
            </div>
          </section>

          {job.applicationType === 'audition' && (
            <section className="mt-8 rounded-2xl bg-caramel/20 p-6">
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-plum-dark">
                <Mic2 size={20} /> Audition Requirements
              </h2>
              <p className="mt-3 text-midnight-dark/85">{job.auditionRequirements}</p>
              {job.auditionSkills && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.auditionSkills.map((skill) => (
                    <Tag key={skill} variant="caramel">
                      {skill}
                    </Tag>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="h-fit lg:sticky lg:top-24">
          <div className="card-surface p-6">
            {justApplied || alreadyApplied ? (
              <div className="flex items-center gap-2 rounded-lg bg-luster/15 px-4 py-3 text-sm font-semibold text-luster-dark">
                <CircleCheck size={18} /> Application submitted
              </div>
            ) : (
              <Button variant="primary" fullWidth size="lg" onClick={handlePrimaryAction}>
                {job.applicationType === 'audition' ? 'Start Audition' : job.applicationType === 'portfolio' ? 'Apply with Portfolio' : 'Apply Now'}
              </Button>
            )}

            <Button
              variant="ghost"
              fullWidth
              className="mt-3 border border-midnight/10"
              icon={<Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />}
              onClick={() => (isTalent ? toggleSave(job.id) : navigate('/join/talent'))}
            >
              {saved ? 'Saved' : 'Save Job'}
            </Button>

            <div className="mt-3">
              <ConnectionAction targetId={job.hiringManagerId} label="Message Hiring Manager" />
            </div>

            <dl className="mt-6 space-y-3 border-t border-midnight/8 pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-midnight/55">Application opens</dt>
                <dd className="font-medium text-midnight-dark">{formatDate(job.openingDate)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-midnight/55">Application deadline</dt>
                <dd className="font-medium text-midnight-dark">{formatDate(job.deadline)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-midnight/55">Application type</dt>
                <dd className="font-medium capitalize text-midnight-dark">{job.applicationType}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply — ${job.title}`}>
        <p className="text-sm text-midnight/65">
          {job.applicationType === 'portfolio'
            ? 'Attach your portfolio, CV, or supporting work along with a short note.'
            : 'Add a short note to accompany your application.'}
        </p>
        {applyError && (
          <p role="alert" className="mt-3 rounded-lg bg-plum/8 px-4 py-3 text-sm font-medium text-plum-dark">
            {applyError}
          </p>
        )}
        <div className="mt-4">
          <TextareaField label="Note to hiring manager" value={coverNote} onChange={(e) => setCoverNote(e.target.value)} placeholder="Tell them why you're a great fit..." />
        </div>
        {job.applicationType === 'portfolio' && (
          <div className="mt-4">
            <AttachmentPicker
              label="Portfolio, CV, or supporting work"
              required
              file={attachment}
              onChange={setAttachment}
              hint="Required for this role."
            />
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setApplyOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirmApply} disabled={submitting || (attachmentRequired && !attachment)}>
            {submitting ? 'Submitting…' : 'Submit Application'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
