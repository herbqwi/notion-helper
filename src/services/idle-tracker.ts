import koffi from 'koffi'

const user32 = koffi.load('user32.dll')
const kernel32 = koffi.load('kernel32.dll')

// Define LASTINPUTINFO structure
const LASTINPUTINFO = koffi.struct('LASTINPUTINFO', {
  cbSize: 'uint32',
  dwTime: 'uint32',
})

const GetLastInputInfo = user32.func('GetLastInputInfo', 'bool', [koffi.inout(koffi.pointer(LASTINPUTINFO))])
const GetTickCount = kernel32.func('GetTickCount', 'uint32', [])

/**
 * Get the number of milliseconds since the last user input (mouse/keyboard)
 */
export function getIdleTimeMs(): number {
  const info = { cbSize: 8, dwTime: 0 }
  if (GetLastInputInfo(info)) {
    const currentTick = GetTickCount()
    return currentTick - info.dwTime
  }
  return 0
}

/**
 * Get the timestamp when the user became idle
 */
export function getIdleStartTime(): Date {
  const idleMs = getIdleTimeMs()
  return new Date(Date.now() - idleMs)
}


