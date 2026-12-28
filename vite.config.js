import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import videos from './api/videos.js'
import calendar from './api/calendar.js'
function api(server) {
  server.middlewares.use(async (req, res, next) => {
    const path = req.url.split('?')[0]
    if (!['/api/videos', '/api/calendar'].includes(path)) return next()
    res.status = (code) => {
      res.statusCode = code
      return res
    }
    res.json = (value) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(value))
    }
    try {
      const handler = path === '/api/videos' ? videos : calendar
      await handler(req, res)
    } catch {
      res.status(500).json({ error: true })
    }
  })
}
export default defineConfig({
  plugins: [react(), { name: 'local-api', configureServer: api, configurePreviewServer: api }],
  server: {
    fs: {
      deny: ['**/.env*', '**/*.{crt,pem}', '**/.git/**', '**/참고자료/**', '**/tmp/**', '**/*log.txt'],
    },
  },
})
