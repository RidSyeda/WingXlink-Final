import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, Rewind, ThumbsDown, ThumbsUp, Users, Zap } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useJobPostings } from '@/hooks/useJobPostings'
import { useApplicationsStore, setApplicationStatus } from '@/store/applicationsStore'
import { upsertPipelineCandidate } from '@/store/pipelineStore'
import { getProfileById } from '@/data/profiles'
import { AttachmentPreview } from '@/components/AttachmentPreview'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { Tag } from '@/components/ui/Tag'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/lib/format'
import type { Application, Profile } from '@/types'

const SWIPE_THRESHOLD = 110
const EXIT_DISTANCE = 700
const EXIT_DURATION = 220

type SwipeDirection = 'left' | 'right' | 'up' | 'down'

interface SwipeCardProps {
  candidate: Profile
  application: Application
  onReject: () => void
  onAccept: () => void
  onMaybe: () => void
  onFastTrack: () => void
}

function SwipeCard({ candidate, application, onReject, onAccept, onMaybe, onFastTrack }: SwipeCardProps) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [exiting, setExiting] = useState<SwipeDirection | null>(null)
  const startRef = useRef({ x: 0, y: 0 })

  function trigger(direction: SwipeDirection) {
    if (exiting) return
    setExiting(direction)
    setDragging(false)
    setPos((prev) => {
      if (direction === 'left') return { x: -EXIT_DISTANCE, y: prev.y }
      if (direction === 'right') return { x: EXIT_DISTANCE, y: prev.y }
      if (direction === 'up') return { x: prev.x, y: -EXIT_DISTANCE }
      return { x: prev.x, y: EXIT_DISTANCE }
    })
    window.setTimeout(() => {
      if (direction === 'left') onReject()
      else if (direction === 'right') onAccept()
      else if (direction === 'up') onFastTrack()
      else onMaybe()
    }, EXIT_DURATION)
  }

  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (exiting) return
    e.currentTarget.setPointerCapture(e.pointerId)
    startRef.current = { x: e.clientX, y: e.clientY }
    setDragging(true)
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging) return
    setPos({ x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y })
  }

  function handlePointerUp() {
    if (!dragging || exiting) return
    setDragging(false)
    const { x, y } = pos
    const absX = Math.abs(x)
    const absY = Math.abs(y)
    if (absX < SWIPE_THRESHOLD && absY < SWIPE_THRESHOLD) {
      setPos({ x: 0, y: 0 })
      return
    }
    if (absX >= absY) trigger(x > 0 ? 'right' : 'left')
    else trigger(y < 0 ? 'up' : 'down')
  }

  const rotate = Math.max(-18, Math.min(18, pos.x / 12))
  const rightOpacity = Math.min(1, Math.max(0, pos.x / SWIPE_THRESHOLD))
  const leftOpacity = Math.min(1, Math.max(0, -pos.x / SWIPE_THRESHOLD))
  const upOpacity = Math.min(1, Math.max(0, -pos.y / SWIPE_THRESHOLD))
  const downOpacity = Math.min(1, Math.max(0, pos.y / SWIPE_THRESHOLD))

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: `translate(${pos.x}px, ${pos.y}px) rotate(${rotate}deg)`,
        transition: dragging ? 'none' : `transform ${EXIT_DURATION}ms ease`,
        touchAction: 'none',
      }}
      className="card-surface relative cursor-grab select-none overflow-hidden p-8 text-center active:cursor-grabbing"
    >
      <span
        className="pointer-events-none absolute left-5 top-5 -rotate-12 rounded-lg border-4 border-plum px-3 py-1 text-lg font-bold uppercase tracking-wide text-plum"
        style={{ opacity: leftOpacity }}
      >
        Reject
      </span>
      <span
        className="pointer-events-none absolute right-5 top-5 rotate-12 rounded-lg border-4 border-luster px-3 py-1 text-lg font-bold uppercase tracking-wide text-luster"
        style={{ opacity: rightOpacity }}
      >
        Accept
      </span>
      <span
        className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-lg border-4 border-caramel-dark px-3 py-1 text-lg font-bold uppercase tracking-wide text-caramel-dark"
        style={{ opacity: upOpacity }}
      >
        Fast Track
      </span>
      <span
        className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg border-4 border-midnight/40 px-3 py-1 text-lg font-bold uppercase tracking-wide text-midnight/60"
        style={{ opacity: downOpacity }}
      >
        Maybe
      </span>

      <Avatar name={candidate.fullName} size="xl" className="mx-auto" />
      <div className="mt-4 flex items-center justify-center gap-1.5">
        <h2 className="font-serif text-xl font-semibold text-midnight-dark">{candidate.fullName}</h2>
        <VerifiedBadge verified={candidate.verified} />
      </div>
      <p className="text-sm text-midnight/60">{candidate.headline}</p>
      <p className="mt-1 text-xs text-midnight/45">{candidate.location}</p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {candidate.skills.slice(0, 5).map((s) => (
          <Tag key={s} variant="aspire">
            {s}
          </Tag>
        ))}
      </div>

      <p className="mt-4 line-clamp-3 text-sm text-midnight-dark/75">{candidate.bio}</p>
      <p className="mt-4 text-xs font-medium text-midnight/50">Applied {formatDate(application.appliedAt)}</p>

      {application.attachment && (
        <div
          className="mt-4 border-t border-midnight/8 pt-4 text-left"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-midnight/50">Submission</p>
          <AttachmentPreview attachment={application.attachment} />
        </div>
      )}

      <Link to={`/profile/${candidate.id}`} className="mt-3 inline-block text-sm font-semibold text-luster-dark hover:text-luster">
        View full profile &rarr;
      </Link>
    </div>
  )
}

export function CastingReview() {
  const { currentUser } = useAuth()
  const companyId = currentUser?.role === 'hiring-manager' ? currentUser.companyId : undefined
  const { jobs } = useJobPostings(companyId)
  const allApplications = useApplicationsStore()
  const [selectedJobId, setSelectedJobId] = useState<string>('')
  const [queue, setQueue] = useState<string[]>([])

  const openJobs = jobs.filter((j) => j.status === 'open')

  useEffect(() => {
    if (!selectedJobId && openJobs.length > 0) setSelectedJobId(openJobs[0].id)
  }, [openJobs, selectedJobId])

  const pendingForJob = useMemo(() => {
    return allApplications
      .filter((a) => a.jobId === selectedJobId && !a.withdrawn && (a.status === 'Applied' || a.status === 'Reviewing'))
      .sort((a, b) => new Date(a.appliedAt).getTime() - new Date(b.appliedAt).getTime())
  }, [allApplications, selectedJobId])

  useEffect(() => {
    setQueue(pendingForJob.map((a) => a.id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedJobId])

  // Jobs load at app boot (jobsStore fetches immediately on import) while applications only
  // start loading after login resolves, so `selectedJobId` above routinely gets set — and
  // resets `queue` from `pendingForJob` — before the applications fetch has completed. That
  // leaves `queue` stuck at `[]` even once real pending applications arrive a moment later.
  // Catch that case: if the queue is empty but pending applications do exist for this job,
  // populate it. Guarded on `pendingForJob.length > 0` so a queue that's legitimately empty
  // (every application already reviewed) is left alone.
  useEffect(() => {
    if (selectedJobId && queue.length === 0 && pendingForJob.length > 0) {
      setQueue(pendingForJob.map((a) => a.id))
    }
  }, [pendingForJob, selectedJobId, queue.length])

  const currentApplicationId = queue[0]
  const currentApplication = allApplications.find((a) => a.id === currentApplicationId)
  const candidate = currentApplication ? getProfileById(currentApplication.talentId) : undefined

  if (!currentUser || currentUser.role !== 'hiring-manager') {
    return (
      <div className="container-page section-y text-center">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">Casting Review is for hiring managers</h1>
        <Link to="/join/hiring-manager" className="mt-6 inline-block">
          <Button variant="primary">Create Hiring Manager Account</Button>
        </Link>
      </div>
    )
  }

  function reject(applicationId: string) {
    void setApplicationStatus(applicationId, 'Rejected')
    setQueue((q) => q.filter((id) => id !== applicationId))
  }

  function accept(applicationId: string, talentId: string, jobId: string) {
    void setApplicationStatus(applicationId, 'Shortlisted')
    void upsertPipelineCandidate(applicationId, talentId, jobId, 'Shortlisted')
    setQueue((q) => q.filter((id) => id !== applicationId))
  }

  function maybe(applicationId: string) {
    void setApplicationStatus(applicationId, 'Reviewing')
    setQueue((q) => [...q.filter((id) => id !== applicationId), applicationId])
  }

  function fastTrack(applicationId: string, talentId: string, jobId: string) {
    void setApplicationStatus(applicationId, 'Shortlisted')
    void upsertPipelineCandidate(applicationId, talentId, jobId, 'Shortlisted')
    queue.filter((id) => id !== applicationId).forEach((id) => void setApplicationStatus(id, 'Rejected'))
    setQueue([])
  }

  return (
    <div className="container-page section-y">
      <span className="eyebrow">Hiring</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Casting Review</h1>
      <p className="mt-2 max-w-2xl text-midnight/65">
        Drag a candidate's card — right to Accept, left to Reject, up to Fast Track, down for Maybe — or use the buttons below.
      </p>

      <div className="mt-6 max-w-xs">
        <label htmlFor="review-job" className="label-base">
          Reviewing applications for
        </label>
        <select id="review-job" className="input-base" value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)}>
          {openJobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-8 flex justify-center">
        {!candidate || !currentApplication ? (
          <div className="w-full max-w-xl">
            <EmptyState icon={Users} title="No applications waiting for review" description="New applications for this role will appear here." />
          </div>
        ) : (
          <div className="w-full max-w-xl">
            <SwipeCard
              key={currentApplication.id}
              candidate={candidate}
              application={currentApplication}
              onReject={() => reject(currentApplication.id)}
              onAccept={() => accept(currentApplication.id, currentApplication.talentId, currentApplication.jobId)}
              onMaybe={() => maybe(currentApplication.id)}
              onFastTrack={() => fastTrack(currentApplication.id, currentApplication.talentId, currentApplication.jobId)}
            />

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Button variant="danger" icon={<ThumbsDown size={16} />} onClick={() => reject(currentApplication.id)}>
                Reject
              </Button>
              <Button variant="ghost" className="border border-midnight/15" icon={<Clock3 size={16} />} onClick={() => maybe(currentApplication.id)}>
                Maybe
              </Button>
              <Button variant="secondary" icon={<ThumbsUp size={16} />} onClick={() => accept(currentApplication.id, currentApplication.talentId, currentApplication.jobId)}>
                Accept
              </Button>
              <Button variant="primary" icon={<Zap size={16} />} onClick={() => fastTrack(currentApplication.id, currentApplication.talentId, currentApplication.jobId)}>
                Fast Track
              </Button>
            </div>
            {queue.length > 1 && (
              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-midnight/50">
                <Rewind size={13} /> {queue.length - 1} more waiting in the queue
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
