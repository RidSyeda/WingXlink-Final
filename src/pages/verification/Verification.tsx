import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Camera, CircleCheck, FileText, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { verifyCurrentUser } from '@/store/profilesStore'
import { Button } from '@/components/ui/Button'

const steps = [
  { title: 'Upload identification', description: 'A government-issued ID would be uploaded and checked here in a production system.', Icon: FileText },
  { title: 'Take a verification selfie', description: 'A live selfie would be matched against the uploaded ID in a production system.', Icon: Camera },
  { title: 'Review & submit', description: 'Your details would be submitted to a verification provider in a production system.', Icon: ShieldCheck },
]

export function Verification() {
  const { currentUser } = useAuth()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)

  if (!currentUser) {
    return (
      <div className="container-page section-y text-center">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">Sign in to verify your account</h1>
        <Link to="/login" className="mt-6 inline-block">
          <Button variant="primary">Sign In</Button>
        </Link>
      </div>
    )
  }

  function complete() {
    void verifyCurrentUser()
    setDone(true)
  }

  return (
    <div className="container-page section-y max-w-2xl">
      <span className="eyebrow">Trust &amp; Safety</span>
      <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Identity Verification</h1>
      <p className="mt-2 text-midnight/65">
        This is a frontend demonstration of the verification flow. No real identification documents, government
        data, or biometric information are processed or stored.
      </p>

      {currentUser.verified && !done ? (
        <div className="card-surface mt-8 flex items-center gap-3 p-6">
          <BadgeCheck size={28} className="text-luster" />
          <div>
            <p className="font-serif text-lg font-semibold text-midnight-dark">Your account is verified</p>
            <p className="text-sm text-midnight/60">A verified badge now appears on your profile and applications.</p>
          </div>
        </div>
      ) : done ? (
        <div className="card-surface mt-8 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-luster/15 text-luster-dark">
            <CircleCheck size={32} />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-midnight-dark">Verification complete</h2>
          <p className="mt-2 text-sm text-midnight/60">A verified badge has been added to your profile.</p>
          <Link to={`/profile/${currentUser.id}`} className="mt-6 inline-block">
            <Button variant="primary">View Your Profile</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          <ol className="mb-8 flex items-center gap-2">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-1 items-center gap-2">
                <span
                  className={[
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                    i <= step ? 'bg-luster text-white' : 'bg-midnight/8 text-midnight/50',
                  ].join(' ')}
                >
                  {i + 1}
                </span>
                {i < steps.length - 1 && <span className={['h-0.5 flex-1', i < step ? 'bg-luster' : 'bg-midnight/10'].join(' ')} />}
              </li>
            ))}
          </ol>

          <div className="card-surface p-8 text-center">
            {(() => {
              const { title, description, Icon } = steps[step]
              return (
                <>
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-caramel/30 text-plum-dark">
                    <Icon size={28} />
                  </div>
                  <h2 className="mt-4 font-serif text-xl font-semibold text-midnight-dark">{title}</h2>
                  <p className="mt-2 text-sm text-midnight/60">{description}</p>
                  <div className="mt-6 rounded-xl border border-dashed border-midnight/20 px-4 py-10 text-sm text-midnight/45">
                    Demo only — no file upload or camera access occurs
                  </div>
                </>
              )
            })()}

            <div className="mt-6 flex justify-center gap-3">
              {step > 0 && (
                <Button variant="ghost" className="border border-midnight/10" onClick={() => setStep((s) => s - 1)}>
                  Back
                </Button>
              )}
              {step < steps.length - 1 ? (
                <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                  Continue
                </Button>
              ) : (
                <Button variant="primary" onClick={complete}>
                  Submit for Verification
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
