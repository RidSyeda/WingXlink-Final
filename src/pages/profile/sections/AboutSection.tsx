import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { SectionCard } from '../SectionCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextareaField } from '@/components/ui/FormField'
import { EmptyState } from '@/components/ui/EmptyState'
import { FileText } from 'lucide-react'

interface AboutSectionProps {
  bio: string
  isOwn: boolean
  onChange: (bio: string) => void
}

export function AboutSection({ bio, isOwn, onChange }: AboutSectionProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(bio)

  function save() {
    onChange(draft)
    setOpen(false)
  }

  return (
    <SectionCard title="About">
      {bio ? (
        <div>
          <p className="whitespace-pre-line leading-relaxed text-midnight-dark/85">{bio}</p>
          {isOwn && (
            <div className="mt-4 flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="border border-midnight/10"
                icon={<Pencil size={13} />}
                onClick={() => {
                  setDraft(bio)
                  setOpen(true)
                }}
              >
                Edit
              </Button>
              <Button variant="ghost" size="sm" className="border border-midnight/10 text-plum" icon={<Trash2 size={13} />} onClick={() => onChange('')}>
                Delete
              </Button>
            </div>
          )}
        </div>
      ) : isOwn ? (
        <EmptyState
          icon={FileText}
          title="Add a biography"
          description="Introduce yourself to hiring managers and collaborators."
          action={
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setDraft('')
                setOpen(true)
              }}
            >
              Add Biography
            </Button>
          }
        />
      ) : (
        <p className="text-sm text-midnight/50">No biography added yet.</p>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Edit Biography">
        <TextareaField label="Biography" rows={6} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tell your story..." />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            Save
          </Button>
        </div>
      </Modal>
    </SectionCard>
  )
}
