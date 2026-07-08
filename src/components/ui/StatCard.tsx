import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number
}

export function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <div className="card-surface p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-luster/12 text-luster-dark">
        <Icon size={17} />
      </div>
      <p className="mt-3 font-serif text-2xl font-semibold text-midnight-dark">{value}</p>
      <p className="text-xs font-medium text-midnight/55">{label}</p>
    </div>
  )
}
