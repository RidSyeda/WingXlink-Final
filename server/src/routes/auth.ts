import { Router } from 'express'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { signAuthToken } from '../lib/jwt.js'
import { createProfile, getFullProfile, getProfileRowByEmail } from '../repos/profiles.js'
import { resolveOrCreateCompany } from '../repos/companies.js'
import { requireAuth } from '../middleware/auth.js'

export const authRouter = Router()

authRouter.post('/signup', (req, res) => {
  const { role, fullName, email, password, phone, location, headline, discipline, interests, companyId, companyName, jobTitle } = req.body ?? {}

  if (!role || !fullName || !email || !password) {
    res.status(400).json({ error: 'fullName, email, password and role are required' })
    return
  }
  if (getProfileRowByEmail(email)) {
    res.status(409).json({ error: 'An account with that email already exists' })
    return
  }

  let resolvedCompany: { id: string; name: string } | undefined
  if (role === 'hiring-manager') {
    if (!companyId && !companyName) {
      res.status(400).json({ error: 'companyId or companyName is required for hiring-manager accounts' })
      return
    }
    const result = resolveOrCreateCompany({ companyId, companyName })
    if ('error' in result) {
      res.status(400).json({ error: result.error })
      return
    }
    resolvedCompany = result
  }

  const profile = createProfile({
    role,
    fullName,
    email,
    passwordHash: hashPassword(password),
    phone: phone ?? '',
    location: location ?? '',
    headline: headline ?? '',
    discipline: discipline ?? '',
    interests: Array.isArray(interests) ? interests : [],
    organisation: resolvedCompany?.name,
    jobTitle,
    companyId: resolvedCompany?.id,
  })

  const token = signAuthToken(profile.id)
  res.setHeader('X-Auth-Token', token)
  res.status(201).json(profile)
})

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body ?? {}
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' })
    return
  }

  const row = getProfileRowByEmail(email)
  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }

  const token = signAuthToken(row.id)
  res.setHeader('X-Auth-Token', token)
  res.json(getFullProfile(row.id))
})

authRouter.post('/logout', (_req, res) => {
  res.status(204).send()
})

authRouter.get('/me', requireAuth, (req, res) => {
  const profile = getFullProfile(req.userId!)
  if (!profile) {
    res.status(404).json({ error: 'Profile not found' })
    return
  }
  res.json(profile)
})
