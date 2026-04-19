import http from 'http'
import { createApp } from './app.js'
import { connectDB, disconnectDB } from './config/database.js'
import { env } from './config/env.js'

const SHUTDOWN_TIMEOUT_MS = 10_000

const startServer = async (): Promise<void> => {
  await connectDB()

  const app = createApp()
  const server = http.createServer(app)

  server.listen(env.PORT, () => {
    console.log(`\n API is running`)
    console.log(`   Port        : ${env.PORT}`)
    console.log(`   Environment : ${env.NODE_ENV}`)
    console.log(`   Health      : http://localhost:${env.PORT}/api/health\n`)
  })

  const shutdown = (signal: string): void => {
    console.log(`\n  ${signal} received  shutting down `)
    server.close(async () => {
      try { await disconnectDB() } catch (err) { console.error(err) }
      process.exit(0)
    })
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref()
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

startServer().catch((err: unknown) => {
  console.error(`\n  Fatal startup error: ${err instanceof Error ? err.message : err}\n`)
  process.exit(1)
})