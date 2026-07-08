interface TabItem {
  value: string
  label: string
  count?: number
}

interface TabsProps {
  items: TabItem[]
  value: string
  onChange: (value: string) => void
  className?: string
  /** 'underline' (default) for dense in-page tabs; 'pill' for the rounded filter-row look. */
  variant?: 'underline' | 'pill'
}

export function Tabs({ items, value, onChange, className = '', variant = 'underline' }: TabsProps) {
  if (variant === 'pill') {
    return (
      <div role="tablist" className={['flex flex-wrap items-center gap-2', className].join(' ')}>
        {items.map((item) => {
          const active = item.value === value
          return (
            <button
              key={item.value}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              className={[
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-150',
                active
                  ? 'border-midnight/20 bg-aspire/30 text-midnight-dark'
                  : 'border-midnight/15 bg-white text-midnight/65 hover:border-midnight/25 hover:text-midnight-dark',
              ].join(' ')}
            >
              {item.label}
              {item.count !== undefined && (
                <span className={['rounded-full px-2 py-0.5 text-xs', active ? 'bg-white/70 text-midnight-dark' : 'bg-midnight/5 text-midnight/60'].join(' ')}>
                  {item.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div role="tablist" className={['flex flex-wrap gap-2 border-b border-midnight/10', className].join(' ')}>
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={[
              'relative -mb-px flex items-center gap-2 rounded-t-lg px-4 py-3 text-sm font-semibold transition-colors',
              active ? 'border-b-2 border-luster text-luster-dark' : 'border-b-2 border-transparent text-midnight/60 hover:text-midnight-dark',
            ].join(' ')}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                className={[
                  'rounded-full px-2 py-0.5 text-xs',
                  active ? 'bg-luster/15 text-luster-dark' : 'bg-midnight/5 text-midnight/60',
                ].join(' ')}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
