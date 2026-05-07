import { app, shell, BrowserWindow, ipcMain, dialog, nativeImage } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import iconPath from '../../resources/icon.png?asset'
import { initDb, dbService } from './db'
import { processBatch } from './generator'

// Initialize Database
initDb()

// Set the application name for development
if (is.dev) {
  app.setName('BulkCode Studio')
}

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  // Create the browser window.
  const icon = nativeImage.createFromPath(iconPath)

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    title: 'BulkCode Studio',
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      
    }
  })

  // Set Dock icon for macOS
  if (process.platform === 'darwin') {
    app.dock.setIcon(icon)
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// IPC Handlers
ipcMain.handle('db:getHistory', () => dbService.getHistory())
ipcMain.handle('db:addHistory', (_, item) => dbService.addHistory(item))
ipcMain.handle('db:deleteHistory', (_, id) => dbService.deleteHistory(id))
ipcMain.handle('db:clearHistory', () => dbService.clearHistory())

ipcMain.handle('db:getPresets', () => dbService.getPresets())
ipcMain.handle('db:savePreset', (_, preset) => dbService.savePreset(preset))
ipcMain.handle('db:deletePreset', (_, id) => dbService.deletePreset(id))

ipcMain.handle('db:getSettings', () => dbService.getSettings())
ipcMain.handle('db:updateSettings', (_, config) => dbService.updateSettings(config))

ipcMain.handle('dialog:openDirectory', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openDirectory']
  })
  return result.filePaths[0]
})

ipcMain.handle('shell:openPath', (_, path) => {
  if (path) shell.openPath(path)
})

ipcMain.handle('shell:openExternal', (_, url) => {
  if (url) shell.openExternal(url)
})

ipcMain.handle('batch:process', async (_, { data, config }) => {
  return await processBatch(data, config, (success, failed) => {
    mainWindow?.webContents.send('batch:progress', { success, failed })
  })
})

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.bulkcode.studio')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
