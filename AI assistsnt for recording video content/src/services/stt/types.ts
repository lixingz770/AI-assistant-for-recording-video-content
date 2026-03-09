/**
 * 可插拔 STT 统一接口
 * 输入：音频块流（Blob 或 ArrayBuffer）；输出：文本片段（partial / final）
 */

export type STTProviderId = 'openai' | 'azure' | 'custom' | 'xfyun'

export interface STTSessionOptions {
  language?: string
  sampleRate?: number
}

export interface STTAdapter {
  readonly id: STTProviderId
  startSession(options?: STTSessionOptions): Promise<void>
  stopSession(): Promise<void>
  sendAudioChunk(data: Blob | ArrayBuffer, isLast?: boolean): Promise<void>
  onPartialResult(cb: (text: string) => void): void
  onFinalResult(cb: (text: string) => void): void
  onError(cb: (err: Error) => void): void
}

export interface STTConfigOpenAI {
  apiKey: string
  baseURL?: string
}

export interface STTConfigAzure {
  key: string
  region: string
}

export interface STTConfigCustom {
  url: string
  method: string
  headers?: Record<string, string>
}

export interface STTConfigXFYun {
  appId: string
  apiKey: string
  apiSecret: string
}
