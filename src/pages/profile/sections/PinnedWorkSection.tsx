import { useState } from 'react'
import { FileImage, FileText, Music2, Pencil, Trash2, Video } from 'lucide-react'
import type { PortfolioItem } from '@/types'
import { SectionCard } from '../SectionCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField, SelectField, TextareaField } from '@/components/ui/FormField'
import { EmptyState } from '@/components/ui/EmptyState'
import { AttachmentPicker } from '@/components/ui/AttachmentPicker'

const mediaIcons: Record<PortfolioItem['mediaKind'], typeof Video> = {
  video: Video,
  audio: Music2,
  image: FileImage,
  document: FileText,
}

const acceptByKind: Record<PortfolioItem['mediaKind'], string> = {
  video: 'video/*',
  audio: 'audio/*',
  image: 'image/*',
  document: '.pdf,.doc,.docx,.txt',
}

interface PinnedWorkSectionProps {
  items: PortfolioItem[]
  isOwn: boolean
  onAdd: (draft: { title: string; type: string; description: string; mediaKind: PortfolioItem['mediaKind'] }, file?: File) => void
  onEdit: (id: string, draft: { title: string; type: string; description: string; mediaKind: PortfolioItem['mediaKind'] }, file?: File) => void
  onRemove: (id: string) => void
}

const blankDraft = { title: '', type: '', description: '', mediaKind: 'video' as PortfolioItem['mediaKind'] }

function MediaPreview({ item }: { item: PortfolioItem }) {
  if (item.mediaUrl) {
    if (item.mediaKind === 'image') {
      return <img src={item.mediaUrl} alt={item.title} className="h-28 w-full rounded-lg object-cover" />
    }
    if (item.mediaKind === 'video') {
      return <video src={item.mediaUrl} controls className="h-28 w-full rounded-lg bg-black object-contain" />
    }
    if (item.mediaKind === 'audio') {
      return (
        <div className="flex h-28 flex-col items-center justify-center gap-2 rounded-lg bg-aspire/20 text-midnight/40">
          <Music2 size={28} strokeWidth={1.5} aria-hidden="true" />
          <audio src={item.mediaUrl} controls className="h-8 w-full px-3" />
        </div>
      )
    }
  }
  const Icon = mediaIcons[item.mediaKind]
  return (
    <a
      href={item.mediaUrl || undefined}
      target={item.mediaUrl ? '_blank' : undefined}
      rel="noreferrer"
      className="flex h-28 items-center justify-center rounded-lg bg-aspire/20 text-midnight/40"
    >
      <Icon size={32} strokeWidth={1.5} aria-hidden="true" />
    </a>
  )
}

export function PinnedWorkSection({ items, isOwn, onAdd, onEdit, onRemove }: PinnedWorkSectionProps) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState(blankDraft)
  const [file, setFile] = useState<File | null>(null)
  const [existingMediaUrl, setExistingMediaUrl] = useState<string | undefined>(undefined)

  function openAdd() {
    setEditingId(null)
    setDraft(blankDraft)
    setFile(null)
    setExistingMediaUrl(undefined)
    setOpen(true)
  }

  function openEdit(item: PortfolioItem) {
    setEditingId(item.id)
    setDraft({ title: item.title, type: item.type, description: item.description, mediaKind: item.mediaKind })
    setFile(null)
    setExistingMediaUrl(item.mediaUrl ? item.mediaUrl.split('/').pop() : undefined)
    setOpen(true)
  }

  function save() {
    if (editingId) onEdit(editingId, draft, file ?? undefined)
    else onAdd(draft, file ?? undefined)
    setOpen(false)
  }

  return (
    <SectionCard title="Pinned Work" onAdd={isOwn ? openAdd : undefined} addLabel="Add Work">
      {items.length === 0 ? (
        isOwn ? (
          <EmptyState icon={FileImage} title="Showcase your portfolio" description="Add reels, stills, scripts or audio samples." action={<Button size="sm" onClick={openAdd}>Add Portfolio Item</Button>} />
        ) : (
          <p className="text-sm text-midnight/50">No portfolio items added yet.</p>
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-midnight/8 p-4">
              <MediaPreview item={item} />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-luster-dark">{item.type}</p>
              <p className="mt-0.5 font-serif text-base font-semibold text-midnight-dark">{item.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-midnight-dark/70">{item.description}</p>
              {isOwn && (
                <div className="mt-3 flex gap-2">
                  <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<Pencil size={13} />} onClick={() => openEdit(item)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="border border-midnight/10 text-plum" icon={<Trash2 size={13} />} onClick={() => onRemove(item.id)}>
                    Delete
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Portfolio Item' : 'Add Portfolio Item'}>
        <div className="space-y-4">
          <InputField label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Showreel 2026" />
          <InputField label="Type" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })} placeholder="Showreel, Feature Film, Script..." />
          <SelectField label="Media type" value={draft.mediaKind} onChange={(e) => setDraft({ ...draft, mediaKind: e.target.value as PortfolioItem['mediaKind'] })}>
            <option value="video">Video</option>
            <option value="audio">Audio</option>
            <option value="image">Image</option>
            <option value="document">Document</option>
          </SelectField>
          <TextareaField label="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
          <AttachmentPicker
            label="Media file"
            file={file}
            onChange={setFile}
            existingName={existingMediaUrl}
            accept={acceptByKind[draft.mediaKind]}
            hint="Upload the reel, still, script or audio sample this entry showcases."
          />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={!draft.title}>
            Save
          </Button>
        </div>
      </Modal>
    </SectionCard>
  )
}
