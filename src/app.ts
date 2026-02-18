import express from 'express'
import userRoutes from './routes/users'
import adminRoutes from './routes/admin'

const app = express()
app.use(express.json())
app.get('/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/users', userRoutes)
app.use('/admin', adminRoutes)

export default app

if (require.main === module) {
  const PORT = process.env.PORT || 3000
  app.listen(PORT, () => console.log(`Server on port ${PORT}`))
}
