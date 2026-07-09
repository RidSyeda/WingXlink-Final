import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clapperboard, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { InputField } from '@/components/ui/FormField'
import { Combobox } from '@/components/ui/Combobox'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Tag'
import { TermsModal } from '@/components/TermsModal'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { DISCIPLINES, INTEREST_OPTIONS } from '@/lib/constants'
import { UK_LOCATIONS } from '@/lib/ukLocations'
import type { Company, Discipline, UserRole } from '@/types'

const DEFAULT_COMPANY_NAME = 'Meridian Pictures'

interface AuthPageProps {
  role: UserRole
  initialMode?: 'signup' | 'login'
}

const roleCopy: Record<
  UserRole,
  { eyebrow: string; heading: string; description: string; points: string[]; gradient: string; accentEyebrow: string; accentIcon: string }
> = {
  talent: {
    eyebrow: 'For Talent',
    heading: 'Showcase your work. Get discovered.',
    gradient: 'bg-midnight-gradient',
    accentEyebrow: 'bg-luster/20 text-luster-light',
    accentIcon: 'text-luster-light',
    description:
      'Build an audition-ready profile, track every application in one place, and pitch your own projects to hiring managers actively looking for collaborators.',
    points: ['Personalised home feed matched to your discipline', 'Application & pitched project tracking', 'Direct messaging with mutual connections'],
  },
  'hiring-manager': {
    eyebrow: 'For Hiring Managers',
    heading: 'Find your next cast and crew, faster.',
    gradient: 'bg-hiring-gradient',
    accentEyebrow: 'bg-caramel/20 text-caramel',
    accentIcon: 'text-caramel',
    description:
      'Post standalone jobs or full productions, review candidates with a swipe-based interface, and move shortlisted talent through a structured pipeline.',
    points: ['Swipe-based candidate review: Reject, Accept, Maybe, Fast Track', 'Talent Pipeline from Shortlisted to Hired', 'Discover pitched projects worth backing'],
  },
}

export function AuthPage({ role, initialMode = 'signup' }: AuthPageProps) {
  const [mode, setMode] = useState<'signup' | 'login'>(initialMode)
  const { signUp, login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [headline, setHeadline] = useState('')
  const [discipline, setDiscipline] = useState<Discipline>(DISCIPLINES[0])
  const [interests, setInterests] = useState<string[]>([])

  const [companies, setCompanies] = useState<Company[]>([])
  const [companyName, setCompanyName] = useState('')

  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [termsModalOpen, setTermsModalOpen] = useState(false)

  const copy = roleCopy[role]

  useEffect(() => {
    api.get('/api/companies').then((list) => {
      const result = list as Company[]
      setCompanies(result)
      const defaultCompany = result.find((c) => c.name === DEFAULT_COMPANY_NAME) ?? result[0]
      if (defaultCompany) setCompanyName(defaultCompany.name)
    })
  }, [])

  function toggleInterest(interest: string) {
    setInterests((prev) => (prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]))
  }

  async function handleSignUp(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (interests.length === 0) {
      setError('Select at least one interest so we can personalise your feed.')
      return
    }
    if (role === 'hiring-manager' && !companyName.trim()) {
      setError('Enter or select a company.')
      return
    }
    if (!agreedToTerms) {
      setError('You must read and agree to the Terms & Conditions to create an account.')
      return
    }
    const matchedCompany = companies.find((c) => c.name.toLowerCase() === companyName.trim().toLowerCase())
    const result = await signUp({
      role,
      fullName,
      email,
      password,
      phone,
      location,
      headline,
      discipline,
      interests,
      ...(role === 'hiring-manager' ? (matchedCompany ? { companyId: matchedCompany.id } : { companyName: companyName.trim() }) : {}),
    })
    if (!result.ok || !result.profile) {
      setError(result.error ?? 'Something went wrong.')
      return
    }
    navigate(`/profile/${result.profile.id}`)
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const result = await login(email, password)
    if (!result.ok || !result.profile) {
      setError(result.error ?? 'Something went wrong.')
      return
    }
    navigate(result.profile.role === 'talent' ? '/home' : '/hiring/dashboard')
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className={['hidden flex-col justify-between p-12 text-white lg:flex', copy.gradient].join(' ')}>
        <div>
          <span className={['eyebrow px-3 py-1', copy.accentEyebrow].join(' ')}>{copy.eyebrow}</span>
          <h1 className="mt-5 max-w-md font-serif text-3xl font-semibold leading-tight text-white">{copy.heading}</h1>
          <p className="mt-4 max-w-md text-white/70">{copy.description}</p>
          <ul className="mt-8 space-y-3">
            {copy.points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-white/80">
                <Sparkles size={16} className={['mt-0.5 shrink-0', copy.accentIcon].join(' ')} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-6 text-white/50">
          <span className="inline-flex items-center gap-1.5 text-xs"><ShieldCheck size={14} /> Verified profiles</span>
          <span className="inline-flex items-center gap-1.5 text-xs"><Users size={14} /> Mutual-follow messaging</span>
          <span className="inline-flex items-center gap-1.5 text-xs"><Clapperboard size={14} /> Audition workflows</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex rounded-full bg-midnight/5 p-1">
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={['flex-1 rounded-full py-2 text-sm font-semibold transition-colors', mode === 'signup' ? 'bg-white shadow-card text-midnight-dark' : 'text-midnight/55'].join(' ')}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={['flex-1 rounded-full py-2 text-sm font-semibold transition-colors', mode === 'login' ? 'bg-white shadow-card text-midnight-dark' : 'text-midnight/55'].join(' ')}
            >
              Log In
            </button>
          </div>

          <h2 className="font-serif text-2xl font-semibold text-midnight-dark">
            {mode === 'signup' ? `Create your ${role === 'talent' ? 'talent' : 'hiring manager'} account` : 'Welcome back'}
          </h2>
          <p className="mt-1.5 text-sm text-midnight/60">
            {mode === 'signup' ? 'Full functionality unlocks instantly for this prototype.' : 'Enter the email you registered with.'}
          </p>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-plum/8 px-4 py-3 text-sm font-medium text-plum-dark">
              {error}
            </p>
          )}

          {mode === 'signup' ? (
            <form onSubmit={handleSignUp} className="mt-6 space-y-4">
              <InputField label="Full name" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jordan Reyes" />
              <InputField label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <InputField label="Password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} hint="At least 8 characters." />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Phone number" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 000 1234" />
                <Combobox label="Location" required value={location} onChange={setLocation} options={UK_LOCATIONS} placeholder="City, Country" />
              </div>
              <InputField
                label="Professional headline"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={role === 'talent' ? 'Screen Actor & Voice Artist' : 'Casting Director, Studio Name'}
              />
              {role === 'hiring-manager' && (
                <Combobox
                  label="Company"
                  required
                  value={companyName}
                  onChange={setCompanyName}
                  options={companies.map((c) => c.name)}
                  placeholder="e.g. Meridian Pictures"
                  hint="Pick an existing company or type a new one."
                />
              )}
              <Combobox label="Discipline" required value={discipline} onChange={setDiscipline} options={DISCIPLINES} />

              <div>
                <span className="label-base">
                  Interests <span className="text-plum">*</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((interest) => {
                    const selected = interests.includes(interest)
                    return (
                      <Tag key={interest} onClick={() => toggleInterest(interest)} selected={selected}>
                        {interest}
                      </Tag>
                    )
                  })}
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-sm text-midnight-dark/80">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  readOnly
                  onClick={() => setTermsModalOpen(true)}
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded border-midnight/30 text-luster focus:ring-luster/30"
                />
                I have read and agree to the{' '}
                <button type="button" onClick={() => setTermsModalOpen(true)} className="font-semibold text-luster-dark underline hover:text-luster">
                  Terms &amp; Conditions
                </button>
              </label>

              <Button type="submit" variant="primary" fullWidth size="lg" disabled={!agreedToTerms}>
                Create Account
              </Button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <InputField label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              <InputField label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              <Button type="submit" variant="primary" fullWidth size="lg">
                Log In
              </Button>
              <p className="text-center text-xs text-midnight/50">
                Demo tip: try <span className="font-medium text-midnight-dark">amara.okafor@example.com</span> (talent) or{' '}
                <span className="font-medium text-midnight-dark">sofia.bianchi@meridianpictures.example</span> (hiring manager) with the password{' '}
                <span className="font-medium text-midnight-dark">password123</span>.
              </p>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-midnight/60">
            {role === 'talent' ? (
              <>
                Hiring instead?{' '}
                <Link to="/join/hiring-manager" className="font-semibold text-luster-dark hover:text-luster">
                  Post a role
                </Link>
              </>
            ) : (
              <>
                Looking for work?{' '}
                <Link to="/join/talent" className="font-semibold text-luster-dark hover:text-luster">
                  Join as talent
                </Link>
              </>
            )}
          </p>
        </div>
      </div>

      <TermsModal open={termsModalOpen} onClose={() => setTermsModalOpen(false)} onAccept={() => setAgreedToTerms(true)} />
    </div>
  )
}
