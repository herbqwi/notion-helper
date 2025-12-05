import { $ } from 'bun'

const APP_NAME = 'NotionHelper'
const SCRIPT_PATH = `${import.meta.dir}/../src/index.ts`
const BUN_PATH = 'bun'

async function createStartupShortcut(): Promise<void> {
  const startupFolder = `${process.env.APPDATA}\\Microsoft\\Windows\\Start Menu\\Programs\\Startup`
  const vbsContent = `
Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "${BUN_PATH} run ${SCRIPT_PATH}", 0, False
`

  const vbsPath = `${startupFolder}\\${APP_NAME}.vbs`

  await Bun.write(vbsPath, vbsContent.trim())
  console.log(`✅ Startup script created at: ${vbsPath}`)
  console.log('Notion Helper will now start automatically with Windows.')
}

async function removeStartupShortcut(): Promise<void> {
  const startupFolder = `${process.env.APPDATA}\\Microsoft\\Windows\\Start Menu\\Programs\\Startup`
  const vbsPath = `${startupFolder}\\${APP_NAME}.vbs`

  try {
    await $`del "${vbsPath}"`
    console.log('✅ Startup script removed.')
  } catch {
    console.log('No startup script found to remove.')
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const command = args[0]

  switch (command) {
    case 'install':
      await createStartupShortcut()
      break
    case 'uninstall':
      await removeStartupShortcut()
      break
    default:
      console.log('Usage: bun run scripts/install-service.ts [install|uninstall]')
      console.log('  install   - Add Notion Helper to Windows startup')
      console.log('  uninstall - Remove Notion Helper from Windows startup')
  }
}

main().catch(console.error)
