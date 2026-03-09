import { useTranscriptStore } from '../store/transcript'
import { useRef } from 'react'
import { useAudioToSTT } from '../hooks/useAudioToSTT'

export function RecordControl() {
  const {
    isCapturing,
    mediaStream,
    setCapturing,
    setMediaStream,
    clearSegments,
    setSession,
  } = useTranscriptStore()
  const streamRef = useRef<MediaStream | null>(null)
  useAudioToSTT(mediaStream, isCapturing)

  const startCapture = async () => {
    try {
      // 部分环境需先请求 video，再移除视频轨道，才能稳定拿到系统音频
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      })
      stream.getVideoTracks().forEach((t) => {
        stream.removeTrack(t)
        t.stop()
      })
      streamRef.current = stream
      setMediaStream(stream)
      setCapturing(true)
      setSession(null, Date.now())
      clearSegments()
      stream.getTracks().forEach((t) => {
        t.onended = () => {
          stopCapture()
        }
      })
    } catch (err) {
      console.error('getDisplayMedia error:', err)
      alert('无法获取系统音频。请选择“整个屏幕”或“窗口”并勾选“共享音频”。')
    }
  }

  const stopCapture = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setMediaStream(null)
    setCapturing(false)
    const transcriptText = useTranscriptStore.getState().segments
      .filter((s) => !s.isPartial)
      .map((s) => s.text)
      .join(' ')
      .trim()
    if (transcriptText) {
      const { sessionStartTime, summary, minutes } = useTranscriptStore.getState()
      import('../lib/api').then(({ appApi }) => {
        appApi.sessions.save({
        startTime: sessionStartTime ?? Date.now(),
        endTime: Date.now(),
        transcript: transcriptText,
        summary: summary || undefined,
        minutes: minutes || undefined,
      })
      })
    }
  }

  return (
    <div style={{ padding: 16, borderBottom: '1px solid #e4e4e7', background: '#fff' }}>
      <button
        type="button"
        onClick={isCapturing ? stopCapture : startCapture}
        style={{
          padding: '10px 24px',
          background: isCapturing ? '#dc2626' : '#16a34a',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {isCapturing ? '停止采集' : '开始采集系统音频'}
      </button>
      <span style={{ marginLeft: 12, fontSize: 13, color: '#52525b' }}>
        {isCapturing
          ? '正在收听电脑播放的音频，请保持窗口/屏幕共享并勾选“共享音频”'
          : '点击后选择要共享的屏幕或窗口，并勾选“共享音频”以采集系统声音'}
      </span>
    </div>
  )
}
