import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-midnight/15 bg-aspire/10 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-midnight/40 shadow-card">
        <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-midnight-dark">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-midnight/60">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
