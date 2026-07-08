import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { X } from 'lucide-react'
import { SectionCard } from '../SectionCard'
import { Tag } from '@/components/ui/Tag'

interface SkillsSectionProps {
  skills: string[]
  isOwn: boolean
  onChange: (skills: string[]) => void
}

export function SkillsSection({ skills, isOwn, onChange }: SkillsSectionProps) {
  const [draft, setDraft] = useState('')

  function addSkill() {
    const value = draft.trim()
    if (value && !skills.includes(value)) onChange([...skills, value])
    setDraft('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSkill()
    }
  }

  function remove(skill: string) {
    onChange(skills.filter((s) => s !== skill))
  }

  return (
    <SectionCard title="Skills">
      {skills.length === 0 && !isOwn && <p className="text-sm text-midnight/50">No skills added yet.</p>}
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) =>
          isOwn ? (
            <span key={skill} className="inline-flex items-center gap-1.5 rounded-full bg-aspire/30 px-3 py-1 text-xs font-medium text-midnight-dark">
              {skill}
              <button type="button" onClick={() => remove(skill)} aria-label={`Remove ${skill}`} className="rounded-full hover:text-plum">
                <X size={12} />
              </button>
            </span>
          ) : (
            <Tag key={skill} variant="aspire">
              {skill}
            </Tag>
          ),
        )}
      </div>
      {isOwn && (
        <div className="mt-4 flex gap-2">
          <label htmlFor="add-skill" className="sr-only">
            Add a skill
          </label>
          <input
            id="add-skill"
            className="input-base"
            placeholder="Add a skill and press Enter"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      )}
    </SectionCard>
  )
}
