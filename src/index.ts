import app from './app'
import { db } from './services/dbService.js'
import { env } from './config/env.js'

const port = parseInt(env.PORT, 10)

// Init database connection before starting server
await db.connect()
  .then(() => {
    console.log(`🚀 Database connected. Server starting on port ${port}`)
  })
  .catch((error) => {
    console.error('❌ Failed to connect database:', error)
    process.exit(1)
  })

// Export server config for Bun
export default {
  port,
  fetch: app.fetch,
}

// Graceful shutdown
const shutdown = async () => {
  console.log('\n⏹️  Shutting down gracefully...')
  await db.disconnect()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
