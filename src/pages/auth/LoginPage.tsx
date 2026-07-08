import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { InputField } from '@/components/ui/FormField'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/context/AuthContext'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const result = await login(email, password)
    if (!result.ok || !result.profile) {
      setError(result.error ?? 'Something went wrong.')
      return
    }
    navigate(result.profile.role === 'talent' ? '/home' : '/hiring/dashboard')
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-aspire/10 px-4 py-16">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-panel">
        <h1 className="font-serif text-2xl font-semibold text-midnight-dark">Sign in to WingXLink</h1>
        <p className="mt-1.5 text-sm text-midnight/60">Enter the email you registered with.</p>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-plum/8 px-4 py-3 text-sm font-medium text-plum-dark">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <InputField label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <InputField label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" variant="primary" fullWidth size="lg">
            Log In
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-midnight/50">
          Demo tip: try <span className="font-medium text-midnight-dark">amara.okafor@example.com</span> (talent) or{' '}
          <span className="font-medium text-midnight-dark">sofia.bianchi@meridianpictures.example</span> (hiring manager) with the password{' '}
          <span className="font-medium text-midnight-dark">password123</span>.
        </p>

        <p className="mt-6 text-center text-sm text-midnight/60">
          New to WingXLink?{' '}
          <Link to="/join/talent" className="font-semibold text-luster-dark hover:text-luster">
            Join as talent
          </Link>{' '}
          or{' '}
          <Link to="/join/hiring-manager" className="font-semibold text-luster-dark hover:text-luster">
            post a role
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
