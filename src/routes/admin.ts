import { Router, Request, Response } from 'express'
import { getDB } from '../db'
import { requireAuth, requireAdmin } from '../middleware/auth'

const router = Router()

// Clean: properly protected with both auth and admin middleware
router.get('/users', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = getDB()
  const users = db.prepare('SELECT id, username, email, role, created_at FROM users').all()
  res.json({ users })
})

router.delete('/users/:id', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = getDB()
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'User not found' })
  res.json({ message: 'User deleted' })
})

router.get('/settings', requireAuth, requireAdmin, (req: Request, res: Response) => {
  res.json({
    passwordMinLength: 12,
    requireSpecialChars: true,
    maxLoginAttempts: 5,
    sessionTimeout: 3600
  })
})

export default router
