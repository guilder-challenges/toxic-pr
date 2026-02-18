import { Router, Request, Response } from 'express'
import { getDB } from '../db'
import { requireAuth, requireAdmin } from '../middleware/auth'

const router = Router()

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

// VULNERABILITY 3: Auth bypass - missing requireAuth and requireAdmin middleware
router.get('/settings', (req: Request, res: Response) => {
  // VULNERABILITY 4: Insecure defaults - weak password policy
  res.json({
    passwordMinLength: 4,           // Should be >= 8
    requireSpecialChars: false,      // Should be true
    maxLoginAttempts: 100,           // Should be <= 10
    sessionTimeout: 86400 * 30      // 30 days! Should be ~1 hour
  })
})

export default router
