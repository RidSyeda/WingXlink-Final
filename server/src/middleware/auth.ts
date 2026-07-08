import type { NextFunction, Request, Response } from 'express'
import { verifyAuthToken } from '../lib/jwt.js'
import { db } from '../db.js'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string
      userRole?: 'talent' | 'hiring-manager'
      userCompanyId?: string
    }
  }
}

export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length) : undefined
  if (token) {
    const payload = verifyAuthToken(token)
    if (payload) {
      const row = db.prepare('SELECT id, role, company_id FROM profiles WHERE id = ?').get(payload.sub) as
        | { id: string; role: 'talent' | 'hiring-manager'; company_id: string | null }
        | undefined
      if (row) {
        req.userId = row.id
        req.userRole = row.role
        req.userCompanyId = row.company_id ?? undefined
      }
    }
  }
  next()
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }
  next()
}

export function requireRole(role: 'talent' | 'hiring-manager') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }
    if (req.userRole !== role) {
      res.status(403).json({ error: `This action requires a ${role} account` })
      return
    }
    next()
  }
}
