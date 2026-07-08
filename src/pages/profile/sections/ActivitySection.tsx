import { useState } from 'react'
import { Heart, MessageSquare, Pencil, Trash2 } from 'lucide-react'
import type { ActivityPost } from '@/types'
import { SectionCard } from '../SectionCard'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextareaField } from '@/components/ui/FormField'
import { EmptyState } from '@/components/ui/EmptyState'
import { timeAgo } from '@/lib/format'

interface ActivitySectionProps {
  posts: ActivityPost[]
  isOwn: boolean
  onAdd: (content: string) => void
  onEdit: (id: string, content: string) => void
  onRemove: (id: string) => void
}

export function ActivitySection({ posts, isOwn, onAdd, onEdit, onRemove }: ActivitySectionProps) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  function openAdd() {
    setEditingId(null)
    setDraft('')
    setOpen(true)
  }

  function openEdit(post: ActivityPost) {
    setEditingId(post.id)
    setDraft(post.content)
    setOpen(true)
  }

  function save() {
    if (editingId) onEdit(editingId, draft)
    else onAdd(draft)
    setOpen(false)
  }

  function remove(id: string) {
    onRemove(id)
  }

  return (
    <SectionCard title="Activity" onAdd={isOwn ? openAdd : undefined} addLabel="New Post">
      {posts.length === 0 ? (
        isOwn ? (
          <EmptyState icon={MessageSquare} title="Share an update" description="Post about your latest work, wins, or availability." action={<Button size="sm" onClick={openAdd}>Create Post</Button>} />
        ) : (
          <p className="text-sm text-midnight/50">No posts yet.</p>
        )
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post.id} className="rounded-xl border border-midnight/8 p-4">
              <p className="text-sm text-midnight-dark/85">{post.content}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-midnight/50">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1"><Heart size={13} /> {post.likes}</span>
                  <span className="inline-flex items-center gap-1"><MessageSquare size={13} /> {post.comments}</span>
                  <span>{timeAgo(post.createdAt)}</span>
                </div>
                {isOwn && (
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => openEdit(post)} aria-label="Edit post" className="rounded-full p-1.5 hover:bg-midnight/5">
                      <Pencil size={13} />
                    </button>
                    <button type="button" onClick={() => remove(post.id)} aria-label="Delete post" className="rounded-full p-1.5 text-plum hover:bg-plum/5">
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? 'Edit Post' : 'New Post'}>
        <TextareaField label="What's on your mind?" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={!draft.trim()}>
            {editingId ? 'Save' : 'Post'}
          </Button>
        </div>
      </Modal>
    </SectionCard>
  )
}
