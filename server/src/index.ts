import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import './db.js'
import { seedDatabase } from './seed.js'
import { attachUser } from './middleware/auth.js'
import { authRouter } from './routes/auth.js'
import { companiesRouter } from './routes/companies.js'
import { profilesRouter } from './routes/profiles.js'
import { jobsRouter } from './routes/jobs.js'
import { projectsRouter } from './routes/projects.js'
import { pitchedProjectsRouter } from './routes/pitchedProjects.js'
import { applicationsRouter } from './routes/applications.js'
import { pipelineRouter } from './routes/pipeline.js'
import { savedJobsRouter, savedProjectsRouter } from './routes/savedItems.js'
import { networkRouter } from './routes/network.js'
import { messagesRouter } from './routes/messages.js'
import { notificationsRouter } from './routes/notifications.js'
import { CLIENT_DIST_DIR, PORT, UPLOADS_DIR } from './env.js'

seedDatabase()

const app = express()

app.use(express.json())
app.use('/uploads', express.static(UPLOADS_DIR))
app.use(attachUser)

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/auth', authRouter)
app.use('/api/companies', companiesRouter)
app.use('/api/profiles', profilesRouter)
app.use('/api/jobs', jobsRouter)
app.use('/api/projects', projectsRouter)
app.use('/api/pitched-projects', pitchedProjectsRouter)
app.use('/api/applications', applicationsRouter)
app.use('/api/pipeline', pipelineRouter)
app.use('/api/saved-jobs', savedJobsRouter)
app.use('/api/saved-projects', savedProjectsRouter)
app.use('/api/follow', networkRouter)
app.use('/api/conversations', messagesRouter)
app.use('/api/notifications', notificationsRouter)

// Serves the built frontend (present in the production Docker image; absent
// in local dev, where Vite's own dev server proxies /api and /uploads here
// instead — see vite.config.ts).
if (fs.existsSync(CLIENT_DIST_DIR)) {
  app.use(express.static(CLIENT_DIST_DIR))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next()
      return
    }
    res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'))
  })
}

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // eslint-disable-next-line no-console
  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
})

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`WingXLink API listening on http://localhost:${PORT}`)
})
