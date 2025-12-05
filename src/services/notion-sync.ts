// TODO: Remove mock and restore Notion integration
// import { Client } from '@notionhq/client'
import type { WindowSession } from '../@types'
import { logger, formatDuration } from '../utils'

// const notion = new Client({
//   auth: env.NOTION_API_KEY,
// })

let mockWindowPageId = 0;

export async function syncWindowSession(session: WindowSession): Promise<string> {
  // MOCK: Log instead of syncing to Notion
  if (session.notionPageId) {
    logger.notion.syncing('window', 'update', `${session.processName} [${formatDuration(session.durationMs)}]`)
    return session.notionPageId
  }
  mockWindowPageId++
  const pageId = `mock-window-${mockWindowPageId}`
  logger.notion.syncing('window', 'create', session.processName)
  return pageId
}

export async function finalizeWindowSession(session: WindowSession): Promise<void> {
  // MOCK: Log final update
  logger.notion.syncing('window', 'finalize', `${session.processName} [${formatDuration(session.durationMs)}]`)
}

export async function validateDatabaseConnection(): Promise<boolean> {
  // MOCK: Always return true
  logger.notion.mock('Database validation skipped (mock mode)')
  return true
}
