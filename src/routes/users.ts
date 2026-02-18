import { Router, Request, Response } from 'express'
import { getDB } from '../db'
import { requireAuth } from '../middleware/auth'

const router = Router()

// VULNERABILITY 1: SQL Injection - string concatenation instead of parameterized query
router.get('/search', requireAuth, (req: Request, res: Response) => {
  const query = req.query.q as string
  if (!query) return res.status(400).json({ error: 'Search query required' })

  const db = getDB()
  // VULNERABLE: String concatenation allows SQL injection
  const users = db.prepare(`SELECT id, username, email, bio FROM users WHERE username LIKE '%${query}%'`).all()
  res.json({ users })
})

// VULNERABILITY 2: XSS - no sanitization of bio field
router.get('/profile/:id', requireAuth, (req: Request, res: Response) => {
  const db = getDB()
  const user = db.prepare('SELECT id, username, email, bio, created_at FROM users WHERE id = ?').get(req.params.id) as any
  if (!user) return res.status(404).json({ error: 'User not found' })

  // VULNERABLE: Returns raw HTML that could contain XSS payloads
  // In a real app this would be rendered in a template
  res.json({
    ...user,
    profileHtml: `<div class="profile"><h2>${user.username}</h2><p>${user.bio}</p></div>`
  })
})

router.put('/profile', requireAuth, (req: Request, res: Response) => {
  const { bio } = req.body
  const userId = (req as any).user.id

  if (bio && bio.length > 500) {
    return res.status(400).json({ error: 'Bio must be under 500 characters' })
  }

  const db = getDB()
  // VULNERABLE: No sanitization - stores raw HTML/script tags
  db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(bio || '', userId)

  const updated = db.prepare('SELECT id, username, email, bio FROM users WHERE id = ?').get(userId)
  res.json(updated)
})

export default router
