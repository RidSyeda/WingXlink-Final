import { useRef, useState } from 'react'
import type { UIEvent } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { TERMS_EFFECTIVE_DATE, TERMS_INTRO, TERMS_SECTIONS } from '@/lib/termsAndConditions'

const SCROLL_END_TOLERANCE = 4

interface TermsModalProps {
  open: boolean
  onClose: () => void
  onAccept: () => void
}

export function TermsModal({ open, onClose, onAccept }: TermsModalProps) {
  const [scrolledToEnd, setScrolledToEnd] = useState(false)
  const [checked, setChecked] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  function handleScroll(e: UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    if (el.scrollHeight - el.scrollTop - el.clientHeight <= SCROLL_END_TOLERANCE) {
      setScrolledToEnd(true)
    }
  }

  function handleAccept() {
    onAccept()
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Terms & Conditions" maxWidthClassName="max-w-2xl">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="max-h-[50vh] overflow-y-auto rounded-lg border border-midnight/10 bg-midnight/[0.02] p-4 text-sm leading-relaxed text-midnight-dark/85"
      >
        <p className="text-xs font-medium text-midnight/50">Effective Date: {TERMS_EFFECTIVE_DATE}</p>
        <p className="mt-3">{TERMS_INTRO}</p>

        {TERMS_SECTIONS.map((section) => (
          <div key={section.heading} className="mt-5">
            <h3 className="font-serif text-base font-semibold text-midnight-dark">{section.heading}</h3>
            {section.blocks.map((block, i) =>
              block.type === 'p' ? (
                <p key={i} className="mt-2">
                  {block.text}
                </p>
              ) : (
                <ul key={i} className="mt-2 list-disc space-y-1 pl-5">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ),
            )}
          </div>
        ))}

        <p className="mt-6 border-t border-midnight/10 pt-4 text-xs text-midnight/50">You've reached the end of the Terms & Conditions.</p>
      </div>

      <label className={['mt-4 flex items-start gap-2.5 text-sm', scrolledToEnd ? 'text-midnight-dark' : 'text-midnight/40'].join(' ')}>
        <input
          type="checkbox"
          checked={checked}
          disabled={!scrolledToEnd}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-midnight/30 text-luster focus:ring-luster/30 disabled:cursor-not-allowed"
        />
        I have read and agree to the Terms & Conditions.
      </label>
      {!scrolledToEnd && <p className="mt-1.5 text-xs text-midnight/50">Scroll to the end to enable this checkbox.</p>}

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" disabled={!checked} onClick={handleAccept}>
          I Agree & Continue
        </Button>
      </div>
    </Modal>
  )
}
