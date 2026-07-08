import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface FieldWrapperProps {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
}

function FieldWrapper({ label, htmlFor, hint, error, required, children }: FieldWrapperProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label-base">
        {label}
        {required && <span className="text-plum" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-midnight/60">{hint}</p>}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-plum" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  { label, hint, error, id, required, className = '', ...rest },
  ref,
) {
  const fieldId = id ?? `field-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <FieldWrapper label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <input
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={!!error}
        className={['input-base', error ? 'border-plum focus:ring-plum/20' : '', className].join(' ')}
        {...rest}
      />
    </FieldWrapper>
  )
})

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  hint?: string
  error?: string
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { label, hint, error, id, required, className = '', rows = 4, ...rest },
  ref,
) {
  const fieldId = id ?? `field-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <FieldWrapper label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={!!error}
        className={['input-base resize-y', error ? 'border-plum focus:ring-plum/20' : '', className].join(' ')}
        {...rest}
      />
    </FieldWrapper>
  )
})

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  hint?: string
  error?: string
  children: ReactNode
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, hint, error, id, required, className = '', children, ...rest },
  ref,
) {
  const fieldId = id ?? `field-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <FieldWrapper label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <select
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={!!error}
        className={['input-base', error ? 'border-plum focus:ring-plum/20' : '', className].join(' ')}
        {...rest}
      >
        {children}
      </select>
    </FieldWrapper>
  )
})
