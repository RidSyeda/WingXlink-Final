import { useEffect, useRef, useState } from 'react'
import type { InputHTMLAttributes } from 'react'

interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'className'> {
  label: string
  value: string
  onChange: (value: string) => void
  options: string[]
  hint?: string
  error?: string
}

export function Combobox({ label, value, onChange, options, hint, error, id, required, placeholder, ...rest }: ComboboxProps) {
  const fieldId = id ?? `field-${label.replace(/\s+/g, '-').toLowerCase()}`
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)

  const filtered = value.trim() ? options.filter((o) => o.toLowerCase().includes(value.trim().toLowerCase())) : options

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function selectOption(option: string) {
    onChange(option)
    setOpen(false)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true)
      return
    }
    if (!open || filtered.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlighted((h) => (h + 1) % filtered.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlighted((h) => (h - 1 + filtered.length) % filtered.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      selectOption(filtered[highlighted])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor={fieldId} className="label-base">
        {label}
        {required && <span className="text-plum" aria-hidden="true"> *</span>}
      </label>
      <input
        id={fieldId}
        required={required}
        placeholder={placeholder}
        aria-invalid={!!error}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        className={['input-base', error ? 'border-plum focus:ring-plum/20' : ''].join(' ')}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setHighlighted(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        {...rest}
      />
      {open && filtered.length > 0 && (
        <ul role="listbox" className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-midnight/10 bg-white py-1.5 shadow-panel">
          {filtered.map((option, i) => (
            <li key={option} role="option" aria-selected={i === highlighted}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectOption(option)}
                onMouseEnter={() => setHighlighted(i)}
                className={['block w-full px-4 py-2 text-left text-sm', i === highlighted ? 'bg-luster/10 text-luster-dark' : 'text-midnight-dark hover:bg-midnight/5'].join(' ')}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
      {hint && !error && <p className="mt-1.5 text-xs text-midnight/60">{hint}</p>}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-plum" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
