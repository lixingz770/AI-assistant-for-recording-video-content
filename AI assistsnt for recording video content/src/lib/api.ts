/**
 * 统一 API：Electron 下用 electronAPI，浏览器下用 localStorage + 下载
 */

const STORAGE_KEY = 'ai-meeting-notes-store'
const SESSIONS_KEY = 'ai-meeting-notes-sessions'

export interface SessionRecord {
  id: string
  startTime: number
  endTime?: number
  transcript: string
  summary?: string
  minutes?: string
}

function getStorage(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function setStorage(all: Record<string, unknown>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {}
}

export const appApi = {
  async getStore(key: string): Promise<unknown> {
    if (typeof window !== 'undefined' && window.electronAPI) {
      return window.electronAPI.getStore(key)
    }
    return getStorage()[key]
  },

  async setStore(key: string, value: unknown): Promise<void> {
    if (typeof window !== 'undefined' && window.electronAPI) {
      return window.electronAPI.setStore(key, value)
    }
    const all = getStorage()
    all[key] = value
    setStorage(all)
  },

  async getAllStore(): Promise<Record<string, unknown>> {
    if (typeof window !== 'undefined' && window.electronAPI) {
      return window.electronAPI.getAllStore()
    }
    return getStorage()
  },

  sessions: {
    async list(): Promise<SessionRecord[]> {
      if (typeof window !== 'undefined' && window.electronAPI) {
        return window.electronAPI.sessions.list()
      }
      try {
        const raw = localStorage.getItem(SESSIONS_KEY)
        return raw ? JSON.parse(raw) : []
      } catch {
        return []
      }
    },
    async get(id: string): Promise<SessionRecord | null> {
      if (typeof window !== 'undefined' && window.electronAPI) {
        return window.electronAPI.sessions.get(id)
      }
      const list = await appApi.sessions.list()
      return list.find((s) => s.id === id) ?? null
    },
    async save(
      session: Partial<SessionRecord> & { startTime: number; transcript: string }
    ): Promise<string> {
      if (typeof window !== 'undefined' && window.electronAPI) {
        return window.electronAPI.sessions.save(session)
      }
      const list = await appApi.sessions.list()
      const id = session.id ?? `sess_${Date.now()}`
      const idx = list.findIndex((s) => s.id === id)
      const record: SessionRecord = {
        id,
        startTime: session.startTime,
        endTime: session.endTime,
        transcript: session.transcript,
        summary: session.summary,
        minutes: session.minutes,
      }
      if (idx >= 0) list[idx] = record
      else list.unshift(record)
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(list))
      return id
    },
    async delete(id: string): Promise<void> {
      if (typeof window !== 'undefined' && window.electronAPI) {
        return window.electronAPI.sessions.delete(id)
      }
      const list = (await appApi.sessions.list()).filter((s) => s.id !== id)
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(list))
    },
  },

  async exportFile(
    content: string,
    defaultName: string,
    ext: string
  ): Promise<{ canceled: boolean; filePath?: string }> {
    if (typeof window !== 'undefined' && window.electronAPI) {
      return window.electronAPI.exportFile(content, defaultName, ext)
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    a.download = `${defaultName}.${ext === 'md' ? 'md' : 'txt'}`
    a.click()
    URL.revokeObjectURL(a.href)
    return { canceled: false }
  },
}
