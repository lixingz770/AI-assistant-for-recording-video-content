"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const audio_loopback_1 = require("./audio-loopback");
const Store = require('electron-store');
const store = new Store();
let mainWindow = null;
const isDev = process.env.NODE_ENV === 'development' || !electron_1.app.isPackaged;
function createWindow() {
    (0, audio_loopback_1.setupLoopbackHandler)();
    mainWindow = new electron_1.BrowserWindow({
        width: 1000,
        height: 700,
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    if (isDev) {
        mainWindow.loadURL('http://127.0.0.1:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path_1.default.join(__dirname, '../dist-renderer/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
electron_1.app.whenReady().then(createWindow);
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
electron_1.app.on('activate', () => {
    if (mainWindow === null)
        createWindow();
});
// store
electron_1.ipcMain.handle('store:get', (_e, key) => store.get(key));
electron_1.ipcMain.handle('store:set', (_e, key, value) => {
    store.set(key, value);
});
electron_1.ipcMain.handle('store:getAll', () => store.store);
// sessions (simple JSON file in userData)
function getSessionsPath() {
    return path_1.default.join(electron_1.app.getPath('userData'), 'sessions.json');
}
function readSessions() {
    try {
        const fs = require('fs');
        const data = fs.readFileSync(getSessionsPath(), 'utf-8');
        return JSON.parse(data);
    }
    catch {
        return [];
    }
}
function writeSessions(sessions) {
    const fs = require('fs');
    fs.writeFileSync(getSessionsPath(), JSON.stringify(sessions, null, 2), 'utf-8');
}
electron_1.ipcMain.handle('sessions:list', () => readSessions());
electron_1.ipcMain.handle('sessions:get', (_e, id) => {
    const list = readSessions();
    return list.find((s) => s.id === id) ?? null;
});
electron_1.ipcMain.handle('sessions:save', (_e, session) => {
    const list = readSessions();
    const id = session.id ?? `sess_${Date.now()}`;
    const existing = list.findIndex((s) => s.id === id);
    const record = { ...session, id };
    if (existing >= 0) {
        list[existing] = record;
    }
    else {
        list.unshift(record);
    }
    writeSessions(list);
    return id;
});
electron_1.ipcMain.handle('sessions:delete', (_e, id) => {
    const list = readSessions().filter((s) => s.id !== id);
    writeSessions(list);
});
// export file (save dialog)
electron_1.ipcMain.handle('export:file', async (_e, content, defaultName, ext) => {
    const parent = electron_1.BrowserWindow.getFocusedWindow() ?? mainWindow;
    const { filePath, canceled } = await electron_1.dialog.showSaveDialog(parent, {
        defaultPath: defaultName,
        filters: [{ name: 'Text', extensions: [ext === 'md' ? 'md' : 'txt'] }],
    });
    if (canceled || !filePath)
        return { canceled: true };
    const fs = require('fs');
    fs.writeFileSync(filePath, content, 'utf-8');
    return { canceled: false, filePath };
});
