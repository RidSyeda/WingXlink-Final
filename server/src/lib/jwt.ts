import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../env.js'

export interface AuthTokenPayload {
  sub: string
}

export function signAuthToken(profileId: string) {
  return jwt.sign({ sub: profileId } satisfies AuthTokenPayload, JWT_SECRET, { expiresIn: '30d' })
}

export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload
  } catch {
    return null
  }
}
