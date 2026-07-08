import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface SectionCardProps {
  title: string
  children: ReactNode
  onAdd?: () => void
  addLabel?: string
  id?: string
}

export function SectionCard({ title, children, onAdd, addLabel = 'Add', id }: SectionCardProps) {
  return (
    <section id={id} className="card-surface p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-midnight-dark">{title}</h2>
        {onAdd && (
          <Button variant="ghost" size="sm" className="border border-midnight/10" icon={<Plus size={14} />} onClick={onAdd}>
            {addLabel}
          </Button>
        )}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
