import { BadgeCheck } from 'lucide-react'

export function VerifiedBadge({ verified }: { verified: boolean }) {
  if (!verified) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-midnight/8 px-2.5 py-1 text-xs font-semibold text-midnight">
      <BadgeCheck size={14} className="text-luster" aria-hidden="true" />
      Verified
    </span>
  )
}
