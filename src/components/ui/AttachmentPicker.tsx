import { useId, useRef } from 'react'
import { Paperclip, X } from 'lucide-react'

interface AttachmentPickerProps {
  label: string
  file: File | null
  onChange: (file: File | null) => void
  existingName?: string
  hint?: string
  required?: boolean
  accept?: string
}

export function AttachmentPicker({ label, file, onChange, existingName, hint, required, accept }: AttachmentPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const fieldId = useId()
  const displayName = file?.name ?? existingName

  return (
    <div>
      <label htmlFor={fieldId} className="label-base">
        {label}
        {required && <span className="text-plum" aria-hidden="true"> *</span>}
      </label>
      <input
        ref={inputRef}
        id={fieldId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full border border-midnight/15 px-4 py-2 text-sm font-semibold text-midnight-dark transition-colors hover:bg-midnight/5"
        >
          <Paperclip size={15} />
          {displayName ? 'Replace file' : 'Choose file'}
        </button>
        {displayName && (
          <span className="inline-flex max-w-[16rem] items-center gap-1.5 truncate rounded-full bg-aspire/20 px-3 py-1.5 text-xs font-medium text-midnight-dark">
            <span className="truncate">{displayName}</span>
            <button
              type="button"
              onClick={() => {
                onChange(null)
                if (inputRef.current) inputRef.current.value = ''
              }}
              aria-label="Remove attachment"
              className="shrink-0 rounded-full p-0.5 text-midnight/50 hover:text-plum"
            >
              <X size={12} />
            </button>
          </span>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-midnight/60">{hint}</p>}
    </div>
  )
}

interface MultiAttachmentPickerProps {
  label: string
  files: File[]
  onChange: (files: File[]) => void
  existingNames?: string[]
  onRemoveExisting?: (name: string) => void
  hint?: string
}

export function MultiAttachmentPicker({ label, files, onChange, existingNames = [], onRemoveExisting, hint }: MultiAttachmentPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const fieldId = useId()

  return (
    <div>
      <label htmlFor={fieldId} className="label-base">
        {label}
      </label>
      <input
        ref={inputRef}
        id={fieldId}
        type="file"
        multiple
        className="sr-only"
        onChange={(e) => {
          onChange([...files, ...Array.from(e.target.files ?? [])])
          if (inputRef.current) inputRef.current.value = ''
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 rounded-full border border-midnight/15 px-4 py-2 text-sm font-semibold text-midnight-dark transition-colors hover:bg-midnight/5"
      >
        <Paperclip size={15} />
        Add files
      </button>
      {(existingNames.length > 0 || files.length > 0) && (
        <ul className="mt-3 space-y-1.5">
          {existingNames.map((name) => (
            <li key={`existing-${name}`} className="flex items-center justify-between gap-2 rounded-lg bg-aspire/20 px-3 py-1.5 text-xs font-medium text-midnight-dark">
              <span className="truncate">{name}</span>
              {onRemoveExisting && (
                <button type="button" onClick={() => onRemoveExisting(name)} aria-label={`Remove ${name}`} className="shrink-0 rounded-full p-0.5 text-midnight/50 hover:text-plum">
                  <X size={12} />
                </button>
              )}
            </li>
          ))}
          {files.map((file, i) => (
            <li key={`new-${file.name}-${i}`} className="flex items-center justify-between gap-2 rounded-lg bg-luster/10 px-3 py-1.5 text-xs font-medium text-midnight-dark">
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, idx) => idx !== i))}
                aria-label={`Remove ${file.name}`}
                className="shrink-0 rounded-full p-0.5 text-midnight/50 hover:text-plum"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {hint && <p className="mt-1.5 text-xs text-midnight/60">{hint}</p>}
    </div>
  )
}
