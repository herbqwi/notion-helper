import koffi from 'koffi'
import type { WindowInfo } from '../@types'

const user32 = koffi.load('user32.dll')
const kernel32 = koffi.load('kernel32.dll')
const psapi = koffi.load('psapi.dll')

const GetForegroundWindow = user32.func('GetForegroundWindow', 'void*', [])
const GetWindowTextW = user32.func('GetWindowTextW', 'int', ['void*', 'str16', 'int'])
const GetWindowThreadProcessId = user32.func('GetWindowThreadProcessId', 'uint32', [
  'void*',
  'uint32*',
])

const OpenProcess = kernel32.func('OpenProcess', 'void*', ['uint32', 'bool', 'uint32'])
const CloseHandle = kernel32.func('CloseHandle', 'bool', ['void*'])

const GetModuleBaseNameW = psapi.func('GetModuleBaseNameW', 'uint32', [
  'void*',
  'void*',
  'str16',
  'uint32',
])

const PROCESS_QUERY_INFORMATION = 0x0400
const PROCESS_VM_READ = 0x0010

export function getActiveWindow(): WindowInfo | null {
  try {
    const hwnd = GetForegroundWindow()
    if (!hwnd) {
      return null
    }

    const titleBuffer = Buffer.alloc(512)
    GetWindowTextW(hwnd, titleBuffer, 256)
    const title = titleBuffer.toString('utf16le').replace(/\0/g, '').trim()

    const pidBuffer = Buffer.alloc(4)
    GetWindowThreadProcessId(hwnd, pidBuffer)
    const processId = pidBuffer.readUInt32LE(0)

    let processName = 'Unknown'
    const hProcess = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, false, processId)
    if (hProcess) {
      const nameBuffer = Buffer.alloc(512)
      const length = GetModuleBaseNameW(hProcess, null, nameBuffer, 256)
      if (length > 0) {
        processName = nameBuffer.toString('utf16le').replace(/\0/g, '').trim()
      }
      CloseHandle(hProcess)
    }

    return {
      title,
      processName,
      processId,
      timestamp: new Date(),
    }
  } catch (error) {
    console.error('Error getting active window:', error)
    return null
  }
}
