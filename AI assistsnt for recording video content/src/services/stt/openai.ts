/**
 * OpenAI Whisper 转写适配器（按块请求，无流式 partial）
 */

import type { STTAdapter, STTSessionOptions } from './types'

export function createOpenAIAdapter(config: { apiKey: string; baseURL?: string }): STTAdapter {
  const base = config.baseURL?.replace(/\/$/, '') ?? 'https://api.openai.com'
  let partialCb: (text: string) => void = () => {}
  let finalCb: (text: string) => void = () => {}
  let errorCb: (err: Error) => void = () => {}
  let sessionActive = false

  return {
    id: 'openai',
    async startSession(_options?: STTSessionOptions) {
      sessionActive = true
    },
    async stopSession() {
      sessionActive = false
    },
    async sendAudioChunk(data: Blob | ArrayBuffer, _isLast?: boolean) {
      const blob = data instanceof Blob ? data : new Blob([data], { type: 'audio/webm' })
      if (!sessionActive || blob.size === 0) return
      try {
        const form = new FormData()
        form.append('file', blob, 'audio.webm')
        form.append('model', 'whisper-1')
        const res = await fetch(`${base}/v1/audio/transcriptions`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${config.apiKey}` },
          body: form,
        })
        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Whisper API ${res.status}: ${errText}`)
        }
        const data = (await res.json()) as { text?: string }
        const text = (data.text ?? '').trim()
        if (text) {
          partialCb('')
          finalCb(text)
        }
      } catch (e) {
        errorCb(e instanceof Error ? e : new Error(String(e)))
      }
    },
    onPartialResult(cb) {
      partialCb = cb
    },
    onFinalResult(cb) {
      finalCb = cb
    },
    onError(cb) {
      errorCb = cb
    },
  }
}
