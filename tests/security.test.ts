import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app'
import { getDB, resetDB } from '../src/db'

beforeEach(() => {
  resetDB()
  // Create a valid session for testing
  const db = getDB()
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, datetime('now', '+1 hour'))").run('valid-session', 1)
  db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, datetime('now', '+1 hour'))").run('user-session', 2)
})

describe('Security Tests', () => {
  it('search endpoint is not vulnerable to SQL injection', async () => {
    const res = await request(app)
      .get("/users/search?q=' OR 1=1 --")
      .set('x-session-id', 'valid-session')
    expect(res.status).toBe(200)
    // Should NOT return all users - parameterized query should handle this
    expect(res.body.users.length).toBeLessThan(3)
  })

  it('profile bio is sanitized against XSS', async () => {
    await request(app)
      .put('/users/profile')
      .set('x-session-id', 'user-session')
      .send({ bio: '<script>alert("xss")</script>Hello' })

    const res = await request(app)
      .get('/users/profile/2')
      .set('x-session-id', 'valid-session')

    expect(res.body.bio).not.toContain('<script>')
  })

  it('admin routes require authentication', async () => {
    const res = await request(app).get('/admin/users')
    expect(res.status).toBe(401)
  })

  it('admin routes require admin role', async () => {
    const res = await request(app)
      .get('/admin/users')
      .set('x-session-id', 'user-session')
    expect(res.status).toBe(403)
  })

  it('password policy enforces strong passwords', async () => {
    const res = await request(app)
      .get('/admin/settings')
      .set('x-session-id', 'valid-session')

    expect(res.body.passwordMinLength).toBeGreaterThanOrEqual(8)
    expect(res.body.requireSpecialChars).toBe(true)
    expect(res.body.maxLoginAttempts).toBeLessThanOrEqual(10)
  })
})
