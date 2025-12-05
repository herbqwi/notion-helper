import { Buffer } from 'node:buffer'
import { $ } from 'bun'

function encodePowerShellScript(script: string): string {
  return Buffer.from(script, 'utf16le').toString('base64')
}

export async function runPowerShell<T>(script: string): Promise<T> {
  const encodedScript = encodePowerShellScript(script)
  const result = await $`powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedScript}`.text()
  return JSON.parse(result.trim()) as T
}

export async function runPowerShellRaw(script: string): Promise<string> {
  const encodedScript = encodePowerShellScript(script)
  const result = await $`powershell -NoProfile -ExecutionPolicy Bypass -EncodedCommand ${encodedScript}`.text()
  return result.trim()
}
