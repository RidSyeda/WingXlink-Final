import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { usePitchedProjects, type PitchedProjectDraft } from '@/hooks/usePitchedProjects'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField, TextareaField } from '@/components/ui/FormField'
import { Combobox } from '@/components/ui/Combobox'
import { AttachmentPicker } from '@/components/ui/AttachmentPicker'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate, parsePledgeGoal } from '@/lib/format'
import { INTEREST_OPTIONS } from '@/lib/constants'

const blankDraft: PitchedProjectDraft = { title: '', description: '', fundingRequest: '', category: INTEREST_OPTIONS[0] }

export function PitchedProjectTracker() {
  const { currentUser } = useAuth()
  const { pitches, createPitch, updatePitch, deletePitch } = usePitchedProjects(currentUser?.id)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<PitchedProjectDraft>(blankDraft)
  const [attachment, setAttachment] = useState<File | null>(null)
  const [existingAttachmentName, setExistingAttachmentName] = useState<string | undefined>(undefined)
  const [saving, setSaving] = useState(false)

  if (!currentUser) return null

  function openAdd() {
    setEditingId(null)
    setDraft(blankDraft)
    setAttachment(null)
    setExistingAttachmentName(undefined)
    setOpen(true)
  }

  function openEdit(id: string) {
    const pitch = pitches.find((p) => p.id === id)
    if (!pitch) return
    setEditingId(id)
    setDraft({ title: pitch.title, description: pitch.description, fundingRequest: pitch.fundingRequest, category: pitch.category })
    setAttachment(null)
    setExistingAttachmentName(pitch.attachment?.name)
    setOpen(true)
  }

  async function save() {
    setSaving(true)
    try {
      if (editingId) await updatePitch(editingId, draft, attachment ?? undefined)
      else await createPitch(draft, attachment ?? undefined)
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHero
        eyebrow="Talent"
        title="Pitched Project Tracker"
        description="Manage your own creative ideas seeking funding, collaboration, creative partners, or industry support."
        actions={
          <Button variant="primary" icon={<Plus size={16} />} onClick={openAdd}>
            Pitch a Project
          </Button>
        }
      />

      <div className="container-page pb-16 pt-10 sm:pb-20">
        {pitches.length === 0 ? (
          <EmptyState icon={Lightbulb} title="You haven't pitched a project yet" description="Share an idea to attract funding, collaborators, or industry support." action={<Button size="sm" onClick={openAdd}>Pitch a Project</Button>} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {pitches.map((pitch) => {
              const goal = parsePledgeGoal(pitch.fundingRequest)
              const progress = Math.min(100, Math.round((pitch.fundedAmount / goal) * 100))
              return (
                <div key={pitch.id} className="card-surface p-5">
                  <Link to={`/pitched-projects/${pitch.id}`} className="font-serif text-lg font-semibold text-midnight-dark hover:text-luster-dark">
                    {pitch.title}
                  </Link>
                  <p className="mt-1 text-xs text-midnight/50">Pitched {formatDate(pitch.createdAt)}</p>
                  <p className="mt-3 line-clamp-3 text-sm text-midnight-dark/80">{pitch.description}</p>
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs font-semibold text-midnight-dark">
                      <span>${pitch.fundedAmount.toLocaleString()} pledged</span>
                      <span className="text-midnight/50">{pitch.fundingRequest}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-midnight/8">
                      <div className="h-full rounded-full bg-luster" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2 border-t border-midnight/8 pt-4">
                    <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<Pencil size={13} />} onClick={() => openEdit(pitch.id)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="border border-midnight/10 text-plum" icon={<Trash2 size={13} />} onClick={() => deletePitch(pitch.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Pitched Project' : 'Pitch a Project'}>
        <div className="space-y-4">
          <InputField label="Project title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <TextareaField label="Description" rows={4} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          <InputField label="Funding request" value={draft.fundingRequest} onChange={(e) => setDraft({ ...draft, fundingRequest: e.target.value })} placeholder="$10,000 development funding" />
          <Combobox label="Category" value={draft.category} onChange={(value) => setDraft({ ...draft, category: value })} options={INTEREST_OPTIONS} />
          <AttachmentPicker
            label="Supporting attachment"
            file={attachment}
            onChange={setAttachment}
            existingName={existingAttachmentName}
            hint="A treatment, deck, script excerpt or sizzle reel that supports your pitch."
          />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={!draft.title || !draft.description || saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
