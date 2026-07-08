import { useState } from 'react'
import { Award, Pencil, Trash2 } from 'lucide-react'
import type { Credential } from '@/types'
import { SectionCard } from '../SectionCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField } from '@/components/ui/FormField'
import { EmptyState } from '@/components/ui/EmptyState'

interface CredentialsSectionProps {
  records: Credential[]
  isOwn: boolean
  onAdd: (draft: Omit<Credential, 'id'>) => void
  onEdit: (id: string, patch: Omit<Credential, 'id'>) => void
  onRemove: (id: string) => void
}

const blankDraft = { title: '', issuer: '', year: '' }

export function CredentialsSection({ records, isOwn, onAdd, onEdit, onRemove }: CredentialsSectionProps) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState(blankDraft)

  function openAdd() {
    setEditingId(null)
    setDraft(blankDraft)
    setOpen(true)
  }

  function openEdit(record: Credential) {
    setEditingId(record.id)
    setDraft({ title: record.title, issuer: record.issuer, year: record.year })
    setOpen(true)
  }

  function save() {
    if (editingId) onEdit(editingId, draft)
    else onAdd(draft)
    setOpen(false)
  }

  function remove(id: string) {
    onRemove(id)
  }

  return (
    <SectionCard title="Credentials" onAdd={isOwn ? openAdd : undefined} addLabel="Add Credential">
      {records.length === 0 ? (
        isOwn ? (
          <EmptyState icon={Award} title="Add a credential" description="Union memberships, certifications, awards." action={<Button size="sm" onClick={openAdd}>Add Credential</Button>} />
        ) : (
          <p className="text-sm text-midnight/50">No credentials added yet.</p>
        )
      ) : (
        <ul className="space-y-4">
          {records.map((record) => (
            <li key={record.id} className="flex items-start justify-between gap-3 border-b border-midnight/6 pb-4 last:border-0 last:pb-0">
              <div className="flex items-start gap-2.5">
                <Award size={18} className="mt-0.5 shrink-0 text-luster-dark" />
                <div>
                  <p className="font-serif text-base font-semibold text-midnight-dark">{record.title}</p>
                  <p className="text-sm text-midnight-dark/75">{record.issuer} · {record.year}</p>
                </div>
              </div>
              {isOwn && (
                <div className="flex shrink-0 gap-1.5">
                  <button type="button" onClick={() => openEdit(record)} aria-label="Edit credential" className="rounded-full p-1.5 hover:bg-midnight/5">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => remove(record.id)} aria-label="Delete credential" className="rounded-full p-1.5 text-plum hover:bg-plum/5">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Credential' : 'Add Credential'}>
        <div className="space-y-4">
          <InputField label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Equity Membership" />
          <InputField label="Issuer" value={draft.issuer} onChange={(e) => setDraft({ ...draft, issuer: e.target.value })} />
          <InputField label="Year" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} placeholder="2023" />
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
