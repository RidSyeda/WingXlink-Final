import { CheckCircle2, Circle, Clock, Star, XCircle } from 'lucide-react'
import type { ApplicationStatus, PipelineStage } from '@/types'

type Status = ApplicationStatus | PipelineStage | 'Open' | 'Closed'

const config: Record<Status, { classes: string; Icon: typeof Circle }> = {
  Applied: { classes: 'bg-aspire/30 text-midnight-dark', Icon: Circle },
  Reviewing: { classes: 'bg-caramel/40 text-plum-dark', Icon: Clock },
  Shortlisted: { classes: 'bg-luster/15 text-luster-dark', Icon: Star },
  'Call back': { classes: 'bg-luster/15 text-luster-dark', Icon: Star },
  Callback: { classes: 'bg-luster/15 text-luster-dark', Icon: Star },
  Offer: { classes: 'bg-midnight/10 text-midnight', Icon: Star },
  // 'Call back' (ApplicationStatus) and Callback (PipelineStage) are distinct string
  // literals from two different unions, not a duplicate — both need an entry here.
  Hired: { classes: 'bg-luster/15 text-luster-dark', Icon: CheckCircle2 },
  Rejected: { classes: 'bg-plum/10 text-plum-dark', Icon: XCircle },
  Open: { classes: 'bg-luster/15 text-luster-dark', Icon: CheckCircle2 },
  Closed: { classes: 'bg-midnight/10 text-midnight/60', Icon: XCircle },
}

export function StatusPill({ status, className = '' }: { status: Status; className?: string }) {
  const { classes, Icon } = config[status]
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
        classes,
        className,
      ].join(' ')}
    >
      <Icon size={13} strokeWidth={2.5} aria-hidden="true" />
      {status}
    </span>
  )
}
