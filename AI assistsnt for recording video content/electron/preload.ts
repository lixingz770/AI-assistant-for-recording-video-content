import { contextBridge, ipcRenderer } from 'electron'

export type StoreKeys = 
  | 'stt.provider' | 'stt.openai.apiKey' | 'stt.openai.baseURL'
  | 'stt.azure.key' | 'stt.azure.region'
  | 'stt.xfyun.appId' | 'stt.xfyun.apiKey' | 'stt.xfyun.apiSecret'
  | 'stt.custom.url' | 'stt.custom.method' | 'stt.custom.headers'
  | 'llm.provider' | 'llm.openai.apiKey' | 'llm.openai.baseURL' | 'llm.openai.model'
  | 'llm.anthropic.apiKey' | 'llm.anthropic.model'
  | 'llm.ollama.baseURL' | 'llm.ollama.model'
  | 'llm.custom.baseURL' | 'llm.custom.model' | 'llm.custom.apiKey'
  | 'app.language' | 'app.chunkSeconds' | 'app.minutesTemplate'

contextBridge.exposeInMainWorld('electronAPI', {
  getStore: (key: StoreKeys) => ipcRenderer.invoke('store:get', key),
  setStore: (key: StoreKeys, value: unknown) => ipcRenderer.invoke('store:set', key, value),
  getAllStore: () => ipcRenderer.invoke('store:getAll'),
  sessions: {
    list: () => ipcRenderer.invoke('sessions:list'),
    get: (id: string) => ipcRenderer.invoke('sessions:get', id),
    save: (session: { id?: string; startTime: number; endTime?: number; transcript: string; summary?: string; minutes?: string }) =>
      ipcRenderer.invoke('sessions:save', session),
    delete: (id: string) => ipcRenderer.invoke('sessions:delete', id),
  },
  exportFile: (content: string, defaultName: string, ext: string) =>
    ipcRenderer.invoke('export:file', content, defaultName, ext),
})
