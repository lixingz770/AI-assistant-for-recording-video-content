/**
 * 科大讯飞语音听写（流式版）WebSocket 适配器
 * - 接口：wss://iat-api.xfyun.cn/v2/iat
 * - 音频：16kHz, 16bit, 单声道 PCM（raw）
 * - 发送：建议 40ms 一帧（16k * 0.04s * 2bytes = 1280 bytes）
 */

import type { STTAdapter, STTSessionOptions } from './types'

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

async function hmacSha256Base64(secret: string, data: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return arrayBufferToBase64(sig)
}

function base64OfUtf8(s: string): string {
  return btoa(unescape(encodeURIComponent(s)))
}

async function buildAuthUrl(apiKey: string, apiSecret: string): Promise<string> {
  const host = 'iat-api.xfyun.cn'
  const date = new Date().toUTCString()
  const requestLine = 'GET /v2/iat HTTP/1.1'
  const signatureOrigin = `host: ${host}\ndate: ${date}\n${requestLine}`
  const signature = await hmacSha256Base64(apiSecret, signatureOrigin)
  const authOrigin = `api_key="${apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signature}"`
  const authorization = base64OfUtf8(authOrigin)
  return `wss://${host}/v2/iat?authorization=${encodeURIComponent(authorization)}&date=${encodeURIComponent(date)}&host=${host}`
}

export function createXFYunAdapter(config: { appId: string; apiKey: string; apiSecret: string }): STTAdapter {
  let ws: WebSocket | null = null
  let opened = false
  let started = false
  let partialCb: (text: string) => void = () => {}
  let finalCb: (text: string) => void = () => {}
  let errorCb: (err: Error) => void = () => {}
  let sessionActive = false

  // 讯飞返回可能会“动态修正”，这里用一个累计文本做展示；最终完成时再提交 final
  let currentText = ''
  let language = 'zh_cn'

  const sendFrame = (status: 0 | 1 | 2, audioBase64: string) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return
    const payload =
      status === 0
        ? {
            common: { app_id: config.appId },
            business: {
              language,
              domain: 'iat',
              accent: 'mandarin',
              // 开启动态修正（若控制台未开通也能正常返回，但格式可能不同）
              dwa: 'wpgs',
              vad_eos: 5000,
            },
            data: {
              status,
              format: 'audio/L16;rate=16000',
              encoding: 'raw',
              audio: audioBase64,
            },
          }
        : {
            data: {
              status,
              format: 'audio/L16;rate=16000',
              encoding: 'raw',
              audio: audioBase64,
            },
          }
    ws.send(JSON.stringify(payload))
  }

  const ensureOpen = async () => {
    if (opened && ws && ws.readyState === WebSocket.OPEN) return
    const url = await buildAuthUrl(config.apiKey, config.apiSecret)
    ws = new WebSocket(url)
    opened = true
    started = false
    currentText = ''
    ws.onopen = () => {
      // 等待第一帧 status=0 时携带 common+business
    }
    ws.onerror = () => {
      errorCb(new Error('科大讯飞 WebSocket 连接失败'))
    }
    ws.onclose = () => {
      // 服务端会在最终返回后主动关闭
    }
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as any
        if (msg.code && msg.code !== 0) {
          errorCb(new Error(`科大讯飞错误 ${msg.code}: ${msg.message || 'unknown'}`))
          return
        }
        const result = msg?.data?.result
        const wsArr = result?.ws
        if (Array.isArray(wsArr)) {
          const text = wsArr
            .map((w: any) => (Array.isArray(w.cw) ? w.cw.map((c: any) => c.w).join('') : ''))
            .join('')
          // 简化处理：动态修正时也直接追加/替换展示
          if (text) {
            if (result?.pgs === 'apd' || !result?.pgs) {
              currentText += text
            } else {
              // rpl 等其它情况：以最新片段替换展示（简单策略）
              currentText += text
            }
            partialCb(currentText)
          }
        }
        if (msg?.data?.status === 2) {
          const finalText = currentText.trim()
          partialCb('')
          if (finalText) finalCb(finalText)
        }
      } catch (e) {
        errorCb(e instanceof Error ? e : new Error(String(e)))
      }
    }
  }

  return {
    id: 'xfyun',
    async startSession(options?: STTSessionOptions) {
      sessionActive = true
      language = options?.language?.toLowerCase().startsWith('en') ? 'en_us' : 'zh_cn'
      await ensureOpen()
    },
    async stopSession() {
      sessionActive = false
      try {
        if (ws && ws.readyState === WebSocket.OPEN) {
          // 发送结束帧
          sendFrame(2, '')
        }
      } catch {}
      try {
        ws?.close(1000, 'client done')
      } catch {}
      ws = null
      opened = false
      started = false
    },
    async sendAudioChunk(data: Blob | ArrayBuffer, _isLast?: boolean) {
      if (!sessionActive) return
      const buf = data instanceof Blob ? await data.arrayBuffer() : data
      if (!buf.byteLength) return
      await ensureOpen()
      const audioBase64 = arrayBufferToBase64(buf)
      if (!started) {
        started = true
        sendFrame(0, audioBase64)
      } else {
        sendFrame(1, audioBase64)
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

