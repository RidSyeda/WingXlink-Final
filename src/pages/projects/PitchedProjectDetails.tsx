import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Coins, FileText, Heart, Paperclip } from 'lucide-react'
import { allocatePitchFunding, expressInterest, usePitchedProjectsStore } from '@/store/pitchedProjectsStore'
import { getProfileById } from '@/data/profiles'
import { Avatar } from '@/components/ui/Avatar'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge'
import { Tag } from '@/components/ui/Tag'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField } from '@/components/ui/FormField'
import { ConnectionAction } from '@/components/ConnectionAction'
import { formatDate, parsePledgeGoal } from '@/lib/format'
import { useAuth } from '@/context/AuthContext'

export function PitchedProjectDetails() {
  const { pitchId } = useParams()
  const pitch = usePitchedProjectsStore().find((p) => p.id === pitchId)
  const { currentUser } = useAuth()
  const [allocateOpen, setAllocateOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [interested, setInterested] = useState(false)
  const [interestSubmitting, setInterestSubmitting] = useState(false)
  const [allocating, setAllocating] = useState(false)

  if (!pitch) return <Navigate to="/jobs?tab=pitched" replace />

  const creator = getProfileById(pitch.creatorId)
  const goal = parsePledgeGoal(pitch.fundingRequest)
  const progress = Math.min(100, Math.round((pitch.fundedAmount / goal) * 100))
  const isOwner = currentUser?.id === pitch.creatorId

  async function handleExpressInterest() {
    if (interested) return
    setInterestSubmitting(true)
    try {
      await expressInterest(pitch!.id)
      setInterested(true)
    } finally {
      setInterestSubmitting(false)
    }
  }

  async function confirmAllocation() {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return
    setAllocating(true)
    try {
      await allocatePitchFunding(pitch!.id, value)
      setConfirmed(true)
    } finally {
      setAllocating(false)
    }
  }

  return (
    <div className="container-page section-y">
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <Tag variant="caramel">{pitch.category}</Tag>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-midnight-dark sm:text-4xl">{pitch.title}</h1>
          {creator && (
            <Link to={`/profile/${creator.id}`} className="mt-4 flex items-center gap-2.5 hover:opacity-80">
              <Avatar name={creator.fullName} size="sm" />
              <span className="text-sm font-medium text-midnight-dark">{creator.fullName}</span>
              <VerifiedBadge verified={creator.verified} />
            </Link>
          )}
          <p className="mt-3 text-sm text-midnight/55">Pitched {formatDate(pitch.createdAt)}</p>

          <p className="mt-6 leading-relaxed text-midnight-dark/85">{pitch.description}</p>

          {pitch.attachment && (
            <div className="mt-6 flex items-center gap-2 text-sm text-midnight-dark/80">
              <Paperclip size={15} className="text-midnight/45" />
              {pitch.attachment.url ? (
                <a href={pitch.attachment.url} target="_blank" rel="noreferrer" className="hover:text-luster-dark hover:underline">
                  {pitch.attachment.name}
                </a>
              ) : (
                pitch.attachment.name
              )}
            </div>
          )}
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="card-surface p-6">
            <div className="mb-1.5 flex items-center justify-between text-sm font-semibold text-midnight-dark">
              <span>${pitch.fundedAmount.toLocaleString()} pledged</span>
              <span className="text-midnight/50">{pitch.fundingRequest}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-midnight/8">
              <div className="h-full rounded-full bg-luster" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-midnight/55">
              <Heart size={13} /> {pitch.interestedCount} people interested
            </p>

            {!isOwner && (
              <div className="mt-5 space-y-2.5">
                <Button variant="primary" fullWidth icon={<Coins size={16} />} onClick={() => setAllocateOpen(true)} disabled={!currentUser}>
                  Allocate Funding
                </Button>
                <Button
                  variant={interested ? 'secondary' : 'ghost'}
                  fullWidth
                  className={interested ? '' : 'border border-midnight/10'}
                  icon={<Heart size={16} fill={interested ? 'currentColor' : 'none'} />}
                  onClick={handleExpressInterest}
                  disabled={!currentUser || interested || interestSubmitting}
                >
                  {interested ? 'Interested' : 'Express Interest'}
                </Button>
                <ConnectionAction targetId={pitch.creatorId} label="Message Creator" />
              </div>
            )}
            {!currentUser && <p className="mt-3 text-xs text-midnight/50">Sign in to support this pitch.</p>}
          </div>
        </aside>
      </div>

      <Modal
        open={allocateOpen}
        onClose={() => {
          setAllocateOpen(false)
          setConfirmed(false)
        }}
        title="Allocate Funding"
      >
        {confirmed ? (
          <div className="rounded-lg bg-luster/15 px-4 py-3 text-sm font-medium text-luster-dark">
            Thank you — your pledge of ${amount || '0'} has been recorded for this prototype. No real funds were transferred.
          </div>
        ) : (
          <>
            <p className="flex items-start gap-2 text-sm text-midnight/65">
              <FileText size={16} className="mt-0.5 shrink-0 text-midnight/40" />
              This is a frontend demonstration only. No real financial transaction will take place.
            </p>
            <div className="mt-4">
              <InputField label="Amount (USD)" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setAllocateOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={confirmAllocation} disabled={!amount || allocating}>
                {allocating ? 'Confirming…' : 'Confirm Pledge'}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
