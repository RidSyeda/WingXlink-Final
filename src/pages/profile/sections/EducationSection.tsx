import { useState } from 'react'
import { GraduationCap, Pencil, Trash2 } from 'lucide-react'
import type { EducationRecord } from '@/types'
import { SectionCard } from '../SectionCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { InputField } from '@/components/ui/FormField'
import { EmptyState } from '@/components/ui/EmptyState'

interface EducationSectionProps {
  records: EducationRecord[]
  isOwn: boolean
  onAdd: (draft: Omit<EducationRecord, 'id'>) => void
  onEdit: (id: string, patch: Omit<EducationRecord, 'id'>) => void
  onRemove: (id: string) => void
}

const blankDraft = { institution: '', qualification: '', yearsAttended: '' }

export function EducationSection({ records, isOwn, onAdd, onEdit, onRemove }: EducationSectionProps) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState(blankDraft)

  function openAdd() {
    setEditingId(null)
    setDraft(blankDraft)
    setOpen(true)
  }

  function openEdit(record: EducationRecord) {
    setEditingId(record.id)
    setDraft({ institution: record.institution, qualification: record.qualification, yearsAttended: record.yearsAttended })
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
    <SectionCard title="Education" onAdd={isOwn ? openAdd : undefined} addLabel="Add Education">
      {records.length === 0 ? (
        isOwn ? (
          <EmptyState icon={GraduationCap} title="Add your education" action={<Button size="sm" onClick={openAdd}>Add Education</Button>} />
        ) : (
          <p className="text-sm text-midnight/50">No education added yet.</p>
        )
      ) : (
        <ul className="space-y-4">
          {records.map((record) => (
            <li key={record.id} className="flex items-start justify-between gap-3 border-b border-midnight/6 pb-4 last:border-0 last:pb-0">
              <div>
                <p className="font-serif text-base font-semibold text-midnight-dark">{record.institution}</p>
                <p className="text-sm text-midnight-dark/75">{record.qualification}</p>
                <p className="mt-0.5 text-xs text-midnight/50">{record.yearsAttended}</p>
              </div>
              {isOwn && (
                <div className="flex shrink-0 gap-1.5">
                  <button type="button" onClick={() => openEdit(record)} aria-label="Edit education" className="rounded-full p-1.5 hover:bg-midnight/5">
                    <Pencil size={14} />
                  </button>
                  <button type="button" onClick={() => remove(record.id)} aria-label="Delete education" className="rounded-full p-1.5 text-plum hover:bg-plum/5">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Education' : 'Add Education'}>
        <div className="space-y-4">
          <InputField label="Institution" value={draft.institution} onChange={(e) => setDraft({ ...draft, institution: e.target.value })} />
          <InputField label="Qualification" value={draft.qualification} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} />
          <InputField label="Years attended" value={draft.yearsAttended} onChange={(e) => setDraft({ ...draft, yearsAttended: e.target.value })} placeholder="2019 – 2022" />
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={!draft.institution}>
            Save
          </Button>
        </div>
      </Modal>
    </SectionCard>
  )
}
