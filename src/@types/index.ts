export interface WindowInfo {
  title: string
  processName: string
  processId: number
  timestamp: Date
}

export interface WindowSession {
  processName: string
  windowTitle: string
  startTime: Date
  endTime: Date | null
  lastUpdateTime: Date
  durationMs: number
  notionPageId: string | null
}

export interface ActivityState {
  window: WindowSession | null
}

export interface EnvConfig {
  NOTION_API_KEY: string
  NOTION_WINDOW_DATABASE_ID: string
  POLLING_INTERVAL_MS: number
  SYNC_INTERVAL_MS: number
  IDLE_THRESHOLD_MS: number
}
