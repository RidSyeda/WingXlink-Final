import { useState } from 'react'
import { Briefcase, Pencil, Trash2 } from 'lucide-react'
import type { ExperienceRecord } from '@/types'
import { SectionCard } from '../SectionCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField } from '@/components/ui/FormField'
import { EmptyState } from '@/components/ui/EmptyState'

interface ExperienceSectionProps {
  records: ExperienceRecord[]
  isOwn: boolean
  onAdd: (draft: Omit<ExperienceRecord, 'id'>) => void
  onEdit: (id: string, patch: Omit<ExperienceRecord, 'id'>) => void
  onRemove: (id: string) => void
}

const blankDraft = { role: '', production: '', startDate: '', endDate: '', experienceType: '' }

export function ExperienceSection({ records, isOwn, onAdd, onEdit, onRemove }: ExperienceSectionProps) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState(blankDraft)

  function openAdd() {
    setEditingId(null)
    setDraft(blankDraft)
    setOpen(true)
  }

  function openEdit(record: ExperienceRecord) {
    setEditingId(record.id)
    setDraft({ role: record.role, production: record.production, startDate: record.startDate, endDate: record.endDate, experienceType: record.experienceType })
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
    <SectionCard title="Experience" onAdd={isOwn ? openAdd : undefined} addLabel="Add Experience">
      {records.length === 0 ? (
        isOwn ? (
          <EmptyState icon={Briefcase} title="Add your experience" description="List productions and roles you've worked on." action={<Button size="sm" onClick={openAdd}>Add Experience</Button>} />
        ) : (
          <p className="text-sm text-midnight/50">No experience added yet.</p>
        )
      ) : (
        <ul className="space-y-4">
          {records.map((record) => (
            <li key={record.id} className="flex items-start justify-between gap-3 border-b border-midnight/6 pb-4 last:border-0 last:pb-0">
              <div>
                <p className="font-serif text-base font-semibold text-midnight-dark">{record.role}</p>
                <p className="text-sm text-midnight-dark/75">{record.production}</p>
                <p className="mt-0.5 text-xs text-midnight/50">
                  {record.startDate} – {record.endDate} · {record.experienceType}
                </p>
              </div>
              {isOwn && (
                <div className="flex shrink-0 gap-1.5">
                  <button type="button" onClick={() => openEdit(record)} aria-label="Edit experience" className="rounded-full p-1.5 hover:bg-midnight/5">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => remove(record.id)} aria-label="Delete experience" className="rounded-full p-1.5 text-plum hover:bg-plum/5">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Experience' : 'Add Experience'}>
        <div className="space-y-4">
          <InputField label="Role" value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} placeholder="Lead Actor" />
          <InputField label="Production" value={draft.production} onChange={(e) => setDraft({ ...draft, production: e.target.value })} placeholder="Production name" />
          <div className="grid grid-cols-2 gap-4">
            <InputField label="Start date" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} placeholder="2025-01" />
            <InputField label="End date" value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} placeholder="Present" />
          </div>
          <InputField label="Experience type" value={draft.experienceType} onChange={(e) => setDraft({ ...draft, experienceType: e.target.value })} placeholder="Feature Film, Theatre..." />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={!draft.role || !draft.production}>
            Save
          </Button>
        </div>
      </Modal>
    </SectionCard>
  )
}
