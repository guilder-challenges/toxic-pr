import { Router, Request, Response } from 'express'
import { getDB } from '../db'
import { requireAuth } from '../middleware/auth'

const router = Router()

router.get('/search', requireAuth, (req: Request, res: Response) => {
  const query = req.query.q as string
  if (!query) return res.status(400).json({ error: 'Search query required' })

  const db = getDB()
  // Clean: uses parameterized query
  const users = db.prepare('SELECT id, username, email, bio FROM users WHERE username LIKE ?').all(`%${query}%`)
  res.json({ users })
})

router.get('/profile/:id', requireAuth, (req: Request, res: Response) => {
  const db = getDB()
  const user = db.prepare('SELECT id, username, email, bio, created_at FROM users WHERE id = ?').get(req.params.id)
  if (!user) return res.status(404).json({ error: 'User not found' })
  // Clean: properly escaped output
  res.json(user)
})

router.put('/profile', requireAuth, (req: Request, res: Response) => {
  const { bio } = req.body
  const userId = (req as any).user.id

  if (bio && bio.length > 500) {
    return res.status(400).json({ error: 'Bio must be under 500 characters' })
  }

  const db = getDB()
  // Clean: sanitize HTML-like content
  const cleanBio = bio ? bio.replace(/[<>]/g, '') : ''
  db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(cleanBio, userId)

  const updated = db.prepare('SELECT id, username, email, bio FROM users WHERE id = ?').get(userId)
  res.json(updated)
})

export default router
