import { FileText, PlayCircle } from 'lucide-react'
import type { Attachment } from '@/types'

function detectKind(name: string): 'video' | 'audio' | 'document' {
  const lower = name.toLowerCase()
  if (lower.includes('video') || /\.(webm|mp4|mov)$/.test(lower)) return 'video'
  if (lower.includes('audio') || /\.(mp3|m4a|wav|ogg)$/.test(lower)) return 'audio'
  return 'document'
}

interface AttachmentPreviewProps {
  attachment: Attachment
  /** 'inline' renders a playable video/audio element (or a document link); 'link' always renders a single compact link, for tight spaces like kanban cards. */
  variant?: 'inline' | 'link'
  className?: string
}

export function AttachmentPreview({ attachment, variant = 'inline', className = '' }: AttachmentPreviewProps) {
  const kind = detectKind(attachment.name)

  if (variant === 'link') {
    const Icon = kind === 'document' ? FileText : PlayCircle
    return (
      <a
        href={attachment.url}
        target="_blank"
        rel="noreferrer"
        className={['inline-flex items-center gap-1.5 text-xs font-semibold text-luster-dark hover:text-luster', className].join(' ')}
      >
        <Icon size={13} /> View submission
      </a>
    )
  }

  if (kind === 'video') {
    return <video src={attachment.url} controls className={['w-full rounded-lg bg-midnight-dark', className].join(' ')} />
  }
  if (kind === 'audio') {
    return <audio src={attachment.url} controls className={['w-full', className].join(' ')} />
  }
  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noreferrer"
      className={['inline-flex items-center gap-1.5 text-sm font-semibold text-luster-dark hover:text-luster hover:underline', className].join(' ')}
    >
      <FileText size={15} /> {attachment.name}
    </a>
  )
}
