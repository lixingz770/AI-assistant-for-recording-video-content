import { create } from 'zustand'

export interface TranscriptSegment {
  id: string
  text: string
  timestamp: number
  isPartial?: boolean
}

interface TranscriptState {
  isCapturing: boolean
  mediaStream: MediaStream | null
  segments: TranscriptSegment[]
  summary: string
  minutes: string
  sessionId: string | null
  sessionStartTime: number | null
  setCapturing: (v: boolean) => void
  setMediaStream: (s: MediaStream | null) => void
  appendSegment: (seg: Omit<TranscriptSegment, 'id' | 'timestamp'>) => void
  updateLastPartial: (text: string) => void
  setSummary: (s: string) => void
  setMinutes: (s: string) => void
  setSession: (id: string | null, startTime: number | null) => void
  clearSegments: () => void
  resetSession: () => void
}

let segId = 0
export const useTranscriptStore = create<TranscriptState>((set) => ({
  isCapturing: false,
  mediaStream: null,
  segments: [],
  summary: '',
  minutes: '',
  sessionId: null,
  sessionStartTime: null,
  setCapturing: (v) => set({ isCapturing: v }),
  setMediaStream: (s) => set({ mediaStream: s }),
  appendSegment: (seg) =>
    set((state) => ({
      segments: [
        ...state.segments,
        { ...seg, id: `seg_${++segId}`, timestamp: Date.now() },
      ],
    })),
  updateLastPartial: (text) =>
    set((state) => {
      const segs = [...state.segments]
      const last = segs[segs.length - 1]
      if (last?.isPartial) {
        segs[segs.length - 1] = { ...last, text }
        return { segments: segs }
      }
      if (text) {
        segs.push({
          id: `seg_${++segId}`,
          text,
          timestamp: Date.now(),
          isPartial: true,
        })
        return { segments: segs }
      }
      return {}
    }),
  setSummary: (s) => set({ summary: s }),
  setMinutes: (s) => set({ minutes: s }),
  setSession: (id, startTime) => set({ sessionId: id, sessionStartTime: startTime }),
  clearSegments: () => set({ segments: [] }),
  resetSession: () =>
    set({
      segments: [],
      summary: '',
      minutes: '',
      sessionId: null,
      sessionStartTime: null,
    }),
}))
