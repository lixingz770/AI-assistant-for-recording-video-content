import { useEffect, useRef } from 'react'
import { startRecording } from '../lib/audio-chunk'
import { startPcm16Stream } from '../lib/pcm-stream'
import { createSTTAdapter } from '../services/stt'
import { useTranscriptStore } from '../store/transcript'

export function useAudioToSTT(stream: MediaStream | null, isCapturing: boolean) {
  const stopRecordingRef = useRef<(() => void) | null>(null)
  const adapterRef = useRef<ReturnType<typeof createSTTAdapter> | null>(null)
  const appendSegment = useTranscriptStore((s) => s.appendSegment)
  const updateLastPartial = useTranscriptStore((s) => s.updateLastPartial)

  useEffect(() => {
    if (!stream || !isCapturing) {
      stopRecordingRef.current?.()
      stopRecordingRef.current = null
      adapterRef.current?.stopSession()
      adapterRef.current = null
      return
    }

    let mounted = true
    const init = async () => {
      const { appApi } = await import('../lib/api')
      const provider = (await appApi.getStore('stt.provider')) as string
      const key = (await appApi.getStore('stt.openai.apiKey')) as string
      const baseURL = (await appApi.getStore('stt.openai.baseURL')) as string | undefined
      if (!provider || (provider === 'openai' && !key)) {
        return
      }
      let config:
        | { apiKey: string; baseURL?: string }
        | { key: string; region: string }
        | { url: string; method: string }
        | { appId: string; apiKey: string; apiSecret: string }
      if (provider === 'openai') {
        config = { apiKey: key, baseURL }
      } else if (provider === 'azure') {
        config = {
          key: (await appApi.getStore('stt.azure.key')) as string,
          region: (await appApi.getStore('stt.azure.region')) as string,
        }
      } else if (provider === 'xfyun') {
        config = {
          appId: (await appApi.getStore('stt.xfyun.appId')) as string,
          apiKey: (await appApi.getStore('stt.xfyun.apiKey')) as string,
          apiSecret: (await appApi.getStore('stt.xfyun.apiSecret')) as string,
        }
      } else {
        config = {
          url: (await appApi.getStore('stt.custom.url')) as string,
          method: (await appApi.getStore('stt.custom.method')) as string,
        }
      }
      const adapter = createSTTAdapter(provider as 'openai' | 'azure' | 'custom' | 'xfyun', config)
      adapterRef.current = adapter
      adapter.onFinalResult((text) => {
        if (mounted && text) appendSegment({ text, isPartial: false })
      })
      adapter.onPartialResult((text) => {
        if (mounted) updateLastPartial(text)
      })
      adapter.onError((err) => {
        console.error('STT error:', err)
      })
      await adapter.startSession({})

      const stop =
        provider === 'xfyun'
          ? startPcm16Stream(stream, (frame) => {
              if (!mounted || !adapterRef.current) return
              adapterRef.current.sendAudioChunk(frame, false)
            })
          : startRecording(stream, (blob, isLast) => {
              if (!mounted || !adapterRef.current) return
              adapterRef.current.sendAudioChunk(blob, isLast)
            })
      stopRecordingRef.current = stop
    }

    init()
    return () => {
      mounted = false
      stopRecordingRef.current?.()
      adapterRef.current?.stopSession()
    }
  }, [stream, isCapturing, appendSegment, updateLastPartial])
}
