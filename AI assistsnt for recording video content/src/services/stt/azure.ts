/**
 * Azure Speech 转写适配器（REST 短音频）
 * 文档: https://learn.microsoft.com/azure/ai-services/speech-service/rest-speech-to-text-short
 */

import type { STTAdapter, STTSessionOptions } from './types'

export function createAzureAdapter(config: { key: string; region: string }): STTAdapter {
  const { key, region } = config
  let finalCb: (text: string) => void = () => {}
  let errorCb: (err: Error) => void = () => {}
  let language = 'zh-CN'

  return {
    id: 'azure',
    async startSession(options?: STTSessionOptions) {
      language = options?.language ?? 'zh-CN'
    },
    async stopSession() {},
    async sendAudioChunk(data: Blob | ArrayBuffer) {
      const blob = data instanceof Blob ? data : new Blob([data], { type: 'audio/webm' })
      if (blob.size === 0) return
      const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${language}`
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': key,
            'Content-Type': 'audio/webm',
            Accept: 'application/json',
          },
          body: blob,
        })
        if (!res.ok) {
          const errText = await res.text()
          throw new Error(`Azure Speech ${res.status}: ${errText}`)
        }
        const data = (await res.json()) as { RecognitionStatus?: string; DisplayText?: string }
        if (data.RecognitionStatus === 'Success' && data.DisplayText) {
          finalCb(data.DisplayText.trim())
        }
      } catch (e) {
        errorCb(e instanceof Error ? e : new Error(String(e)))
      }
    },
    onPartialResult(cb) {
      void cb
    },
    onFinalResult(cb) {
      finalCb = cb
    },
    onError(cb) {
      errorCb = cb
    },
  }
}
