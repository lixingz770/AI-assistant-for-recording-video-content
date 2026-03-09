"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    getStore: (key) => electron_1.ipcRenderer.invoke('store:get', key),
    setStore: (key, value) => electron_1.ipcRenderer.invoke('store:set', key, value),
    getAllStore: () => electron_1.ipcRenderer.invoke('store:getAll'),
    sessions: {
        list: () => electron_1.ipcRenderer.invoke('sessions:list'),
        get: (id) => electron_1.ipcRenderer.invoke('sessions:get', id),
        save: (session) => electron_1.ipcRenderer.invoke('sessions:save', session),
        delete: (id) => electron_1.ipcRenderer.invoke('sessions:delete', id),
    },
    exportFile: (content, defaultName, ext) => electron_1.ipcRenderer.invoke('export:file', content, defaultName, ext),
});
