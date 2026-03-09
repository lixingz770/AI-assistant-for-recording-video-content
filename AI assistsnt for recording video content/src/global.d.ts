export {}

declare global {
  interface Window {
    electronAPI?: {
      getStore: (key: string) => Promise<unknown>
      setStore: (key: string, value: unknown) => Promise<void>
      getAllStore: () => Promise<Record<string, unknown>>
      sessions: {
        list: () => Promise<Array<SessionRecord>>
        get: (id: string) => Promise<SessionRecord | null>
        save: (session: Partial<SessionRecord> & { startTime: number; transcript: string }) => Promise<string>
        delete: (id: string) => Promise<void>
      }
      exportFile: (content: string, defaultName: string, ext: string) => Promise<{ canceled: boolean; filePath?: string }>
    }
  }
}

export interface SessionRecord {
  id: string
  startTime: number
  endTime?: number
  transcript: string
  summary?: string
  minutes?: string
}
