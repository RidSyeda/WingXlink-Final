import { Avatar } from '@/components/ui/Avatar'

interface Slot {
  position: string
  size: 'sm' | 'md' | 'lg'
}

const SLOTS: Slot[] = [
  { position: 'left-[4%] top-[4%]', size: 'lg' },
  { position: 'left-[28%] top-[0%]', size: 'sm' },
  { position: 'right-[6%] top-[12%]', size: 'md' },
  { position: 'left-[2%] top-[48%]', size: 'md' },
  { position: 'right-[16%] top-[52%]', size: 'sm' },
  { position: 'left-[22%] bottom-[2%]', size: 'md' },
  { position: 'right-[2%] bottom-[4%]', size: 'lg' },
]

interface AvatarClusterProps {
  names: string[]
  className?: string
}

export function AvatarCluster({ names, className = '' }: AvatarClusterProps) {
  return (
    <div className={['pointer-events-none absolute inset-0', className].join(' ')} aria-hidden="true">
      {names.slice(0, SLOTS.length).map((name, i) => (
        <div key={name} className={['absolute', SLOTS[i].position].join(' ')}>
          <Avatar name={name} size={SLOTS[i].size} ring />
        </div>
      ))}
    </div>
  )
}
