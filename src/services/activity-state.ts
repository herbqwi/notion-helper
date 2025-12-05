import type { WindowInfo, WindowSession, ActivityState } from '../@types'
import { env } from '../config'
import { logger, formatDuration } from '../utils'
import { syncWindowSession, finalizeWindowSession } from './notion-sync'
import { getIdleTimeMs, getIdleStartTime } from './idle-tracker'

const state: ActivityState = {
  window: null,
}

let isCurrentlyIdle = false

function isWindowChanged(current: WindowInfo, session: WindowSession): boolean {
  return current.processName !== session.processName || current.title !== session.windowTitle
}

function shouldSyncWindow(session: WindowSession): boolean {
  const timeSinceLastUpdate = Date.now() - session.lastUpdateTime.getTime()
  return timeSinceLastUpdate >= env.SYNC_INTERVAL_MS
}

function isUserIdle(audioPlaying: boolean): boolean {
  // Don't consider user idle if media is playing
  if (audioPlaying) {
    return false
  }
  return getIdleTimeMs() >= env.IDLE_THRESHOLD_MS
}

export async function processWindowActivity(windowInfo: WindowInfo, audioPlaying: boolean): Promise<void> {
  const now = new Date()

  // Check idle state
  const idle = isUserIdle(audioPlaying)

  // Transitioning to idle
  if (idle && !isCurrentlyIdle) {
    isCurrentlyIdle = true
    if (state.window) {
      // Set end time to when idle started (not now)
      const idleStartTime = getIdleStartTime()
      state.window.endTime = idleStartTime
      state.window.durationMs = idleStartTime.getTime() - state.window.startTime.getTime()
      await finalizeWindowSession(state.window)
      logger.window.ended(state.window.processName, formatDuration(state.window.durationMs), 'idle')
      state.window = null
    }
    logger.idle.detected()
    return
  }

  // Still idle, do nothing
  if (idle && isCurrentlyIdle) {
    return
  }

  // Coming back from idle
  if (!idle && isCurrentlyIdle) {
    isCurrentlyIdle = false
    logger.idle.resumed()
    // Will start a new session below
  }

  // Normal processing (not idle)
  if (!state.window) {
    state.window = {
      processName: windowInfo.processName,
      windowTitle: windowInfo.title,
      startTime: now,
      endTime: null,
      lastUpdateTime: now,
      durationMs: 0,
      notionPageId: null,
    }
    const pageId = await syncWindowSession(state.window)
    state.window.notionPageId = pageId
    logger.window.started(windowInfo.processName, windowInfo.title)
    return
  }

  if (isWindowChanged(windowInfo, state.window)) {
    state.window.endTime = now
    state.window.durationMs = now.getTime() - state.window.startTime.getTime()
    await finalizeWindowSession(state.window)
    logger.window.ended(state.window.processName, formatDuration(state.window.durationMs))

    state.window = {
      processName: windowInfo.processName,
      windowTitle: windowInfo.title,
      startTime: now,
      endTime: null,
      lastUpdateTime: now,
      durationMs: 0,
      notionPageId: null,
    }
    const pageId = await syncWindowSession(state.window)
    state.window.notionPageId = pageId
    logger.window.started(windowInfo.processName, windowInfo.title)
    return
  }

  state.window.durationMs = now.getTime() - state.window.startTime.getTime()

  if (shouldSyncWindow(state.window)) {
    await syncWindowSession(state.window)
    state.window.lastUpdateTime = now
    logger.window.updated(state.window.processName, formatDuration(state.window.durationMs))
  }
}

export async function flushSessions(): Promise<void> {
  const now = new Date()

  if (state.window) {
    state.window.endTime = now
    state.window.durationMs = now.getTime() - state.window.startTime.getTime()
    await finalizeWindowSession(state.window)
    logger.window.flushed(state.window.processName, formatDuration(state.window.durationMs))
  }

}
