import { app, BrowserWindow, dialog, ipcMain, session } from 'electron'
import path from 'path'
import { setupLoopbackHandler } from './audio-loopback'

const Store = require('electron-store')
const store = new Store()

let mainWindow: BrowserWindow | null = null
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function createWindow() {
  setupLoopbackHandler()

  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://127.0.0.1:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist-renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (mainWindow === null) createWindow()
})

// store
ipcMain.handle('store:get', (_e, key: string) => store.get(key))
ipcMain.handle('store:set', (_e, key: string, value: unknown) => {
  store.set(key, value)
})
ipcMain.handle('store:getAll', () => store.store)

// sessions (simple JSON file in userData)
function getSessionsPath() {
  return path.join(app.getPath('userData'), 'sessions.json')
}

function readSessions(): Array<{ id: string; startTime: number; endTime?: number; transcript: string; summary?: string; minutes?: string }> {
  try {
    const fs = require('fs')
    const data = fs.readFileSync(getSessionsPath(), 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

function writeSessions(sessions: Array<{ id: string; startTime: number; endTime?: number; transcript: string; summary?: string; minutes?: string }>) {
  const fs = require('fs')
  fs.writeFileSync(getSessionsPath(), JSON.stringify(sessions, null, 2), 'utf-8')
}

ipcMain.handle('sessions:list', () => readSessions())
ipcMain.handle('sessions:get', (_e, id: string) => {
  const list = readSessions()
  return list.find((s) => s.id === id) ?? null
})
ipcMain.handle('sessions:save', (_e, session: { id?: string; startTime: number; endTime?: number; transcript: string; summary?: string; minutes?: string }) => {
  const list = readSessions()
  const id = session.id ?? `sess_${Date.now()}`
  const existing = list.findIndex((s) => s.id === id)
  const record = { ...session, id }
  if (existing >= 0) {
    list[existing] = record
  } else {
    list.unshift(record)
  }
  writeSessions(list)
  return id
})
ipcMain.handle('sessions:delete', (_e, id: string) => {
  const list = readSessions().filter((s) => s.id !== id)
  writeSessions(list)
})

// export file (save dialog)
ipcMain.handle('export:file', async (_e, content: string, defaultName: string, ext: string) => {
  const parent = BrowserWindow.getFocusedWindow() ?? mainWindow
  const { filePath, canceled } = await dialog.showSaveDialog(parent!, {
    defaultPath: defaultName,
    filters: [{ name: 'Text', extensions: [ext === 'md' ? 'md' : 'txt'] }],
  })
  if (canceled || !filePath) return { canceled: true }
  const fs = require('fs')
  fs.writeFileSync(filePath, content, 'utf-8')
  return { canceled: false, filePath }
})
