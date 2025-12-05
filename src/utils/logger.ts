/**
 * Centralized logger with timestamps, colors, and consistent formatting
 */

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',

  // Foreground colors
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',

  // Background colors
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m',
} as const

type LogLevel = 'info' | 'success' | 'warn' | 'error' | 'debug'
type LogCategory = 'system' | 'window' | 'audio' | 'idle' | 'notion' | 'config'

function getTimestamp(): string {
  const now = new Date()
  return now.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function getLevelStyle(level: LogLevel): { color: string; icon: string } {
  switch (level) {
    case 'info':
      return { color: colors.blue, icon: '●' }
    case 'success':
      return { color: colors.green, icon: '✓' }
    case 'warn':
      return { color: colors.yellow, icon: '⚠' }
    case 'error':
      return { color: colors.red, icon: '✗' }
    case 'debug':
      return { color: colors.dim, icon: '·' }
  }
}

function getCategoryStyle(category: LogCategory): { color: string; label: string; icon: string } {
  switch (category) {
    case 'system':
      return { color: colors.magenta, label: 'SYS', icon: '⚡' }
    case 'window':
      return { color: colors.cyan, label: 'WIN', icon: '🪟' }
    case 'audio':
      return { color: colors.yellow, label: 'AUD', icon: '🎵' }
    case 'idle':
      return { color: colors.blue, label: 'IDL', icon: '💤' }
    case 'notion':
      return { color: colors.white, label: 'API', icon: '📡' }
    case 'config':
      return { color: colors.green, label: 'CFG', icon: '⚙️' }
  }
}

function formatMessage(
  level: LogLevel,
  category: LogCategory,
  action: string,
  details?: string
): string {
  const timestamp = getTimestamp()
  const levelStyle = getLevelStyle(level)
  const categoryStyle = getCategoryStyle(category)

  const timestampStr = `${colors.dim}${timestamp}${colors.reset}`
  const levelStr = `${levelStyle.color}${levelStyle.icon}${colors.reset}`
  const categoryStr = `${categoryStyle.color}${categoryStyle.icon} ${categoryStyle.label}${colors.reset}`
  const actionStr = `${colors.bold}${action}${colors.reset}`
  const detailsStr = details ? `${colors.dim}→${colors.reset} ${details}` : ''

  return `${timestampStr} ${levelStr} ${categoryStr} ${actionStr} ${detailsStr}`.trim()
}

export const logger = {
  // System logs
  startup: (message: string) => {
    console.log(formatMessage('info', 'system', 'Starting', message))
  },

  ready: (message: string) => {
    console.log(formatMessage('success', 'system', 'Ready', message))
  },

  shutdown: (message: string) => {
    console.log(formatMessage('warn', 'system', 'Shutdown', message))
  },

  error: (message: string, error?: unknown) => {
    console.error(formatMessage('error', 'system', 'Error', message))
    if (error) console.error(error)
  },

  // Config logs
  config: (key: string, value: string | number) => {
    console.log(formatMessage('info', 'config', key, String(value)))
  },

  // Window session logs
  window: {
    started: (app: string, title: string) => {
      const truncatedTitle = title.length > 50 ? title.substring(0, 47) + '...' : title
      console.log(formatMessage('success', 'window', 'Session started', `${app} "${truncatedTitle}"`))
    },

    ended: (app: string, duration: string, reason?: string) => {
      const reasonStr = reason ? ` (${reason})` : ''
      console.log(formatMessage('info', 'window', 'Session ended', `${app} [${duration}]${reasonStr}`))
    },

    updated: (app: string, duration: string) => {
      console.log(formatMessage('debug', 'window', 'Session active', `${app} [${duration}]`))
    },

    flushed: (app: string, duration: string) => {
      console.log(formatMessage('warn', 'window', 'Session flushed', `${app} [${duration}]`))
    },
  },

  // Audio session logs
  audio: {
    started: (source: string, title: string | null) => {
      const displayTitle = title ?? 'Unknown media'
      console.log(formatMessage('success', 'audio', 'Playback started', `${source} "${displayTitle}"`))
    },

    ended: (source: string, duration: string) => {
      console.log(formatMessage('info', 'audio', 'Playback ended', `${source} [${duration}]`))
    },

    updated: (source: string, duration: string) => {
      console.log(formatMessage('debug', 'audio', 'Playing', `${source} [${duration}]`))
    },

    flushed: (source: string, duration: string) => {
      console.log(formatMessage('warn', 'audio', 'Session flushed', `${source} [${duration}]`))
    },
  },

  // Idle state logs
  idle: {
    detected: () => {
      console.log(formatMessage('info', 'idle', 'User idle', 'Pausing activity tracking'))
    },

    resumed: () => {
      console.log(formatMessage('success', 'idle', 'User active', 'Resuming activity tracking'))
    },
  },

  // Notion API logs
  notion: {
    connected: () => {
      console.log(formatMessage('success', 'notion', 'Connected', 'Database connection established'))
    },

    syncing: (type: 'window' | 'audio', action: 'create' | 'update' | 'finalize', name: string) => {
      const typeLabel = type === 'window' ? 'Window' : 'Audio'
      console.log(formatMessage('debug', 'notion', `${typeLabel} ${action}`, name))
    },

    mock: (message: string) => {
      console.log(formatMessage('warn', 'notion', 'Mock mode', message))
    },
  },

  // Divider for visual separation
  divider: () => {
    console.log(`${colors.dim}${'─'.repeat(60)}${colors.reset}`)
  },

  // Banner for startup
  banner: () => {
    console.log('')
    console.log(`${colors.cyan}${colors.bold}  ╔═══════════════════════════════════════╗${colors.reset}`)
    console.log(`${colors.cyan}${colors.bold}  ║         NOTION ACTIVITY HELPER        ║${colors.reset}`)
    console.log(`${colors.cyan}${colors.bold}  ╚═══════════════════════════════════════╝${colors.reset}`)
    console.log('')
  },
}

// Duration formatter helper (exported for use in other modules)
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`
  }
  return `${seconds}s`
}


