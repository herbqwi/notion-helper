import type { EnvConfig } from '../@types'

function getEnvVar(key: string): string {
  const value = process.env[key]
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

function getEnvVarNumber(key: string, defaultValue: number): number {
  const value = process.env[key]
  if (!value) {
    return defaultValue
  }
  const parsed = parseInt(value, 10)
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a number`)
  }
  return parsed
}

export function loadEnvConfig(): EnvConfig {
  return {
    NOTION_API_KEY: getEnvVar('NOTION_API_KEY'),
    NOTION_WINDOW_DATABASE_ID: getEnvVar('NOTION_WINDOW_DATABASE_ID'),
    POLLING_INTERVAL_MS: getEnvVarNumber('POLLING_INTERVAL_MS', 3000),
    SYNC_INTERVAL_MS: getEnvVarNumber('SYNC_INTERVAL_MS', 60000),
    IDLE_THRESHOLD_MS: getEnvVarNumber('IDLE_THRESHOLD_MS', 300000), // 5 minutes default
  }
}

export const env = loadEnvConfig()
