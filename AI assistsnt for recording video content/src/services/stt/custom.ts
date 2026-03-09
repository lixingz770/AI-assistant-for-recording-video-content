/**
 * 自定义转写 API 适配器
 * 用户配置 URL、Method、Headers；请求体为 multipart/form-data file 或 raw body，响应为 JSON { text: string } 或纯文本
 */

import type { STTAdapter, STTSessionOptions } from './types'

export function createCustomAdapter(config: {
  url: string
  method: string
  headers?: Record<string, string>
}): STTAdapter {
  const { url, method, headers = {} } = config
  let finalCb: (text: string) => void = () => {}
  let errorCb: (err: Error) => void = () => {}

  return {
    id: 'custom',
    async startSession(_options?: STTSessionOptions) {},
    async stopSession() {},
    async sendAudioChunk(data: Blob | ArrayBuffer) {
      const blob = data instanceof Blob ? data : new Blob([data], { type: 'audio/webm' })
      if (blob.size === 0) return
      try {
        const form = new FormData()
        form.append('file', blob, 'audio.webm')
        const res = await fetch(url, {
          method: method.toUpperCase() || 'POST',
          headers: { ...headers },
          body: form,
        })
        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Custom STT ${res.status}: ${errText}`)
        }
        const contentType = res.headers.get('content-type') ?? ''
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as { text?: string }
          const text = (data.text ?? '').trim()
          if (text) finalCb(text)
        } else {
          const text = (await res.text()).trim()
          if (text) finalCb(text)
        }
      } catch (e) {
        errorCb(e instanceof Error ? e : new Error(String(e)))
      }
    },
    onPartialResult() {},
    onFinalResult(cb) {
      finalCb = cb
    },
    onError(cb) {
      errorCb = cb
    },
  }
}
