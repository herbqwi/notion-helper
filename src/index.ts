import { env } from './config'
import { logger } from './utils'
import { getActiveWindow, validateDatabaseConnection, processWindowActivity, flushSessions } from './services'

async function trackActivity(): Promise<void> {
  const windowInfo = getActiveWindow()
  if (windowInfo) {
    await processWindowActivity(windowInfo, false)
  }
}

async function main(): Promise<void> {
  logger.banner()
  logger.startup('Initializing services...')
  logger.divider()
  logger.config('Polling interval', `${env.POLLING_INTERVAL_MS / 1000}s`)
  logger.config('Sync interval', `${env.SYNC_INTERVAL_MS / 1000}s`)
  logger.config('Idle threshold', `${env.IDLE_THRESHOLD_MS / 1000}s (${env.IDLE_THRESHOLD_MS / 60000} min)`)
  logger.divider()

  const isConnected = await validateDatabaseConnection()
  if (!isConnected) {
    logger.error('Cannot connect to Notion. Please check your API key and database ID.')
    process.exit(1)
  }

  process.on('SIGINT', async () => {
    logger.divider()
    logger.shutdown('Received SIGINT, flushing sessions...')
    await flushSessions()
    logger.ready('All sessions saved. Goodbye!')
    process.exit(0)
  })

  logger.ready('Activity tracking is now active. Press Ctrl+C to stop.')
  logger.divider()

  while (true) {
    try {
      await trackActivity()
    } catch (error) {
      logger.error('Error in tracking loop', error)
    }

    await Bun.sleep(env.POLLING_INTERVAL_MS)
  }
}

main().catch((error) => logger.error('Fatal error', error))
