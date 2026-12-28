import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import videos from './api/videos.js'
import calendar from './api/calendar.js'

const firebaseKeys = [
  'API_KEY',
  'AUTH_DOMAIN',
  'PROJECT_ID',
  'STORAGE_BUCKET',
  'MESSAGING_SENDER_ID',
  'APP_ID',
].map((name) => 'VITE_FIREBASE_' + name)

function validateFirebase({ env }) {
  const missing = firebaseKeys.filter((name) => !env[name]?.trim())
  if (missing.length) {
    throw new Error('Firebase 환경변수 누락 (.env 또는 Vercel 설정 확인) ' + missing.join(', '))
  }
}

function api(server) {
  // Vite loads .env into config.env. Vercel injects the same key into process.env.
  process.env.VITE_FIREBASE_PROJECT_ID = server.config.env.VITE_FIREBASE_PROJECT_ID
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
  optimizeDeps: {
    include: [
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'firebase/storage',
      'firebase/functions',
      'write-excel-file/browser',
    ],
  },
  plugins: [
    react(),
    {
      name: 'local-api',
      configResolved: validateFirebase,
      configureServer: api,
      configurePreviewServer: api,
    },
  ],
  server: {
    fs: {
      deny: ['**/.env*', '**/*.{crt,pem}', '**/.git/**', '**/참고자료/**', '**/tmp/**', '**/*log.txt'],
    },
  },
})
