/**
 * 从 MediaStream 按固定时长切片，产出 Blob（webm）供转写 API 使用
 */

const CHUNK_MS = 3000

export interface AudioChunkCallback {
  (blob: Blob, isLast: boolean): void
}

export function startRecording(
  stream: MediaStream,
  onChunk: AudioChunkCallback
): () => void {
  const mime = getSupportedMime()
  const rec = new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 64000 })
  let chunkIndex = 0

  rec.ondataavailable = (e) => {
    if (e.data.size > 0) {
      onChunk(e.data, false)
    }
    chunkIndex += 1
  }

  rec.onstop = () => {
    // 最后一段可能在 stop 前已通过 ondataavailable 发出，这里不重复
  }

  rec.start(CHUNK_MS)
  const stop = () => {
    rec.stop()
  }
  return stop
}

export function getSupportedMime(): string {
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return 'audio/webm;codecs=opus'
  if (MediaRecorder.isTypeSupported('audio/webm')) return 'audio/webm'
  return 'audio/ogg'
}
