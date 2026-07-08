import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import fixWebmDuration from 'fix-webm-duration'
import { CircleCheck, FileText, Loader2, Mic, RotateCcw, Video } from 'lucide-react'
import { useJobsStore } from '@/store/jobsStore'
import { getProfileById } from '@/data/profiles'
import { Tag } from '@/components/ui/Tag'
import { Button } from '@/components/ui/Button'
import { AttachmentPicker } from '@/components/ui/AttachmentPicker'
import { useAuth } from '@/context/AuthContext'
import { useApplications } from '@/hooks/useApplications'

type Mode = 'video' | 'audio' | 'document'
type Status = 'idle' | 'recording' | 'processing' | 'recorded' | 'submitted'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

// MediaRecorder-produced WebM blobs are muxed without a final duration (the recorder
// doesn't know the total length upfront), so Chrome reports `duration: Infinity` when
// played back directly from a blob URL — the native controls then show no length and
// scrubbing/playback looks stuck. Seeking to a huge timestamp forces Chrome to walk the
// file and compute the real duration; this is the standard workaround for that bug.
function fixBlobDuration(media: HTMLMediaElement) {
  if (media.duration !== Infinity && !Number.isNaN(media.duration)) return
  const onTimeUpdate = () => {
    media.currentTime = 0
    media.removeEventListener('timeupdate', onTimeUpdate)
  }
  media.addEventListener('timeupdate', onTimeUpdate)
  media.currentTime = 1e101
}

function pickMimeType(kind: 'video' | 'audio') {
  const candidates =
    kind === 'video'
      ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
      : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
  return candidates.find((c) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(c)) ?? ''
}

const modeMeta: Record<Mode, { label: string; icon: typeof Video }> = {
  video: { label: 'Record Video', icon: Video },
  audio: { label: 'Record Audio', icon: Mic },
  document: { label: 'Upload Document', icon: FileText },
}

export function AuditionRecording() {
  const { jobId } = useParams()
  const jobs = useJobsStore()
  const job = jobId ? jobs.find((j) => j.id === jobId) : undefined
  const { currentUser } = useAuth()
  const { applyToJob } = useApplications(currentUser?.role === 'talent' ? currentUser.id : undefined)

  const [mode, setMode] = useState<Mode>('video')
  const [status, setStatus] = useState<Status>('idle')
  const [seconds, setSeconds] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [recordedFile, setRecordedFile] = useState<File | null>(null)
  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const liveVideoRef = useRef<HTMLVideoElement>(null)
  const recordingStartedAtRef = useRef(0)

  useEffect(() => {
    if (status === 'recording') {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [status])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The live-preview <video> only mounts once `status` becomes 'recording', so the stream
  // can't be attached inside `startRecording` itself (the ref is still null at that point).
  // Attach it here instead, once the element has actually mounted.
  useEffect(() => {
    if (status === 'recording' && mode === 'video' && liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current
      void liveVideoRef.current.play().catch(() => {})
    }
  }, [status, mode])

  if (!job) return <Navigate to="/jobs" replace />
  if (!currentUser) return <Navigate to="/join/talent" replace />

  const poster = getProfileById(job.hiringManagerId)

  function stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }

  async function startRecording(kind: 'video' | 'audio') {
    setError(null)

    if (!window.isSecureContext) {
      setError('Recording requires a secure connection (HTTPS, or localhost during development). Try Upload Document instead.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser doesn't support in-browser recording. Try Upload Document instead.")
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia(kind === 'video' ? { video: true, audio: true } : { audio: true })
      streamRef.current = stream

      const mimeType = pickMimeType(kind)
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = async () => {
        stopStream()
        setStatus('processing')

        const rawType = mimeType || (kind === 'video' ? 'video/webm' : 'audio/webm')
        const rawBlob = new Blob(chunksRef.current, { type: rawType })
        // MediaRecorder's WebM output has no duration/seek metadata (the recorder doesn't
        // know the final length upfront), which leaves Chrome unable to play the blob back
        // at all — `paused` reports false but `currentTime` never advances. Patching in the
        // duration we tracked ourselves is the standard fix for this.
        const durationMs = Date.now() - recordingStartedAtRef.current
        const blob = rawType.includes('webm') ? await fixWebmDuration(rawBlob, durationMs, { logger: false }) : rawBlob

        const extension = blob.type.includes('mp4') ? (kind === 'video' ? 'mp4' : 'm4a') : 'webm'
        const file = new File([blob], `audition-${kind}.${extension}`, { type: blob.type })
        setRecordedFile(file)
        setPreviewUrl(URL.createObjectURL(blob))
        setStatus('recorded')
      }
      recorderRef.current = recorder
      chunksRef.current = []
      setSeconds(0)
      recordingStartedAtRef.current = Date.now()
      recorder.start()
      setStatus('recording')
    } catch (err) {
      const name = err instanceof DOMException ? err.name : ''
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        setError(
          `${kind === 'video' ? 'Camera' : 'Microphone'} access is blocked for this site. Click the camera/lock icon in your browser's address bar, allow access, then try again — or use Upload Document instead.`,
        )
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setError(`No ${kind === 'video' ? 'camera' : 'microphone'} was found on this device. Try Upload Document instead.`)
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        setError(`Your ${kind === 'video' ? 'camera' : 'microphone'} is already in use by another application. Close it and try again.`)
      } else {
        setError('Camera/microphone access was denied or unavailable. Try Upload Document instead.')
      }
    }
  }

  function stopRecording() {
    recorderRef.current?.stop()
  }

  function retake() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setRecordedFile(null)
    setDocumentFile(null)
    setSeconds(0)
    setError(null)
    setStatus('idle')
  }

  function changeMode(next: Mode) {
    retake()
    setMode(next)
  }

  async function submitAudition() {
    const file = mode === 'document' ? documentFile : recordedFile
    if (!file) return
    setSubmitting(true)
    try {
      await applyToJob(job!.id, undefined, file)
      setStatus('submitted')
    } catch {
      setError('Something went wrong submitting your audition. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const hasSubmission = mode === 'document' ? Boolean(documentFile) : status === 'recorded'

  return (
    <div className="container-page section-y max-w-3xl">
      <span className="eyebrow">Audition</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">{job.title}</h1>
      <p className="mt-1 text-sm text-midnight/55">{poster?.role === 'hiring-manager' ? poster.organisation : poster?.fullName}</p>

      <div className="mt-6 rounded-2xl bg-caramel/15 p-5">
        <h2 className="text-sm font-semibold text-plum-dark">Audition Requirements</h2>
        <p className="mt-2 text-sm text-midnight-dark/85">{job.auditionRequirements}</p>
        {job.auditionSkills && (
          <div className="mt-3 flex flex-wrap gap-2">
            {job.auditionSkills.map((s) => (
              <Tag key={s} variant="caramel">
                {s}
              </Tag>
            ))}
          </div>
        )}
      </div>

      <div className="card-surface mt-6 p-8 text-center">
        {status === 'submitted' ? (
          <div className="py-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-luster/15 text-luster-dark">
              <CircleCheck size={32} />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-midnight-dark">Audition submitted</h2>
            <p className="mt-2 text-sm text-midnight/60">Your audition has been sent to {poster?.fullName}. You can track its status in your Application Tracker.</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/applications">
                <Button variant="primary">Go to Application Tracker</Button>
              </Link>
              <Link to="/jobs">
                <Button variant="ghost" className="border border-midnight/10">
                  Browse More Jobs
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {status === 'idle' && (
              <div className="mb-6 flex justify-center gap-2">
                {(Object.keys(modeMeta) as Mode[]).map((m) => {
                  const { label, icon: Icon } = modeMeta[m]
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => changeMode(m)}
                      aria-pressed={mode === m}
                      className={[
                        'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors',
                        mode === m ? 'bg-luster text-white' : 'bg-midnight/5 text-midnight-dark hover:bg-midnight/10',
                      ].join(' ')}
                    >
                      <Icon size={14} /> {label}
                    </button>
                  )
                })}
              </div>
            )}

            {error && (
              <p role="alert" className="mb-4 rounded-lg bg-plum/8 px-4 py-3 text-sm font-medium text-plum-dark">
                {error}
              </p>
            )}

            {mode === 'document' ? (
              <div className="mx-auto max-w-sm text-left">
                <AttachmentPicker
                  label="Audition document"
                  file={documentFile}
                  onChange={setDocumentFile}
                  hint="Upload a self-tape file, sides reading, or any supporting document for this audition."
                />
              </div>
            ) : (
              <>
                <div
                  className={[
                    'mx-auto flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl',
                    status === 'recording' ? 'bg-plum-gradient' : 'bg-midnight-gradient',
                  ].join(' ')}
                >
                  {status === 'processing' ? (
                    <div className="flex flex-col items-center gap-2 text-white/80">
                      <Loader2 size={32} className="animate-spin" />
                      <span className="text-xs font-medium">Finalizing your recording…</span>
                    </div>
                  ) : status === 'recorded' && previewUrl ? (
                    mode === 'video' ? (
                      <video
                        src={previewUrl}
                        controls
                        onLoadedMetadata={(e) => fixBlobDuration(e.currentTarget)}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex w-full flex-col items-center gap-4 px-6">
                        <div className="flex items-end gap-1.5">
                          {[8, 16, 24, 14, 30, 18, 10, 22, 12, 28].map((h, i) => (
                            <span key={i} className="w-2 rounded-full bg-caramel" style={{ height: `${h * 3}px` }} />
                          ))}
                        </div>
                        <audio src={previewUrl} controls onLoadedMetadata={(e) => fixBlobDuration(e.currentTarget)} className="w-full max-w-sm" />
                      </div>
                    )
                  ) : status === 'recording' && mode === 'video' ? (
                    <video ref={liveVideoRef} muted autoPlay playsInline className="h-full w-full object-contain" />
                  ) : status === 'recording' && mode === 'audio' ? (
                    <Mic size={64} className="animate-pulse text-white/80" />
                  ) : mode === 'video' ? (
                    <Video size={64} className="text-white/70" />
                  ) : (
                    <Mic size={64} className="text-white/70" />
                  )}
                </div>

                <p className="mt-4 font-mono text-lg font-semibold text-midnight-dark">{formatTime(seconds)}</p>
                <p className="mt-1 text-xs text-midnight/50">
                  {status === 'idle' && `Ready to record your ${mode === 'video' ? 'self-tape' : 'voice audition'}`}
                  {status === 'recording' && 'Recording in progress…'}
                  {status === 'processing' && 'Preparing your recording for playback…'}
                  {status === 'recorded' && 'Preview ready — review before submitting'}
                </p>

                <div className="mt-6 flex justify-center gap-3">
                  {status === 'idle' && (
                    <Button variant="primary" size="lg" icon={mode === 'video' ? <Video size={16} /> : <Mic size={16} />} onClick={() => startRecording(mode)}>
                      Start Recording
                    </Button>
                  )}
                  {status === 'recording' && (
                    <Button variant="danger" size="lg" onClick={stopRecording}>
                      Stop Recording
                    </Button>
                  )}
                  {status === 'recorded' && (
                    <Button variant="ghost" className="border border-midnight/10" icon={<RotateCcw size={15} />} onClick={retake}>
                      Retake
                    </Button>
                  )}
                </div>
              </>
            )}

            {hasSubmission && (
              <div className="mt-6 flex justify-center">
                <Button variant="primary" onClick={submitAudition} disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit Audition'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
