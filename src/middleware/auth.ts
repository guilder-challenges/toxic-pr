import { Request, Response, NextFunction } from 'express'
import { getDB } from '../db'

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const sessionId = req.headers['x-session-id'] as string
  if (!sessionId) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const db = getDB()
  const session = db.prepare(`
    SELECT s.*, u.id as user_id, u.username, u.role
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.id = ? AND s.expires_at > datetime('now')
  `).get(sessionId) as any

  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired session' })
  }

  ;(req as any).user = { id: session.user_id, username: session.username, role: session.role }
  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if ((req as any).user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}
