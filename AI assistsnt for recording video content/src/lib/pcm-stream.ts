/**
 * 将 MediaStream 音频实时转为 16kHz PCM16 单声道帧，并按固定帧长回调
 * 默认 40ms 一帧：1280 bytes（16k * 0.04s * 2 bytes）
 */

export interface PcmStreamOptions {
  targetSampleRate?: number
  frameBytes?: number
}

function downsampleTo(
  input: Float32Array,
  inputSampleRate: number,
  targetSampleRate: number
): Float32Array {
  if (targetSampleRate === inputSampleRate) return input
  const ratio = inputSampleRate / targetSampleRate
  const outLength = Math.floor(input.length / ratio)
  const out = new Float32Array(outLength)
  let offset = 0
  for (let i = 0; i < outLength; i++) {
    const nextOffset = Math.floor((i + 1) * ratio)
    let sum = 0
    let count = 0
    for (let j = offset; j < nextOffset && j < input.length; j++) {
      sum += input[j]
      count += 1
    }
    out[i] = count ? sum / count : 0
    offset = nextOffset
  }
  return out
}

function floatToPcm16(f: Float32Array): Int16Array {
  const out = new Int16Array(f.length)
  for (let i = 0; i < f.length; i++) {
    const s = Math.max(-1, Math.min(1, f[i]))
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }
  return out
}

export function startPcm16Stream(
  stream: MediaStream,
  onFrame: (frame: ArrayBuffer) => void,
  options: PcmStreamOptions = {}
): () => void {
  const targetSampleRate = options.targetSampleRate ?? 16000
  const frameBytes = options.frameBytes ?? 1280

  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
  const source = audioCtx.createMediaStreamSource(stream)

  // ScriptProcessor 虽然 deprecated，但兼容性最好且够用
  const processor = audioCtx.createScriptProcessor(4096, 1, 1)

  let pending = new Uint8Array(0)

  processor.onaudioprocess = (e) => {
    const input = e.inputBuffer.getChannelData(0)
    const down = downsampleTo(input, audioCtx.sampleRate, targetSampleRate)
    const pcm16 = floatToPcm16(down)
    const bytes = new Uint8Array(pcm16.buffer)

    const merged = new Uint8Array(pending.length + bytes.length)
    merged.set(pending, 0)
    merged.set(bytes, pending.length)
    pending = merged

    while (pending.length >= frameBytes) {
      const frame = pending.slice(0, frameBytes)
      pending = pending.slice(frameBytes)
      onFrame(frame.buffer)
    }
  }

  source.connect(processor)
  processor.connect(audioCtx.destination)

  return () => {
    try {
      processor.disconnect()
    } catch {}
    try {
      source.disconnect()
    } catch {}
    try {
      audioCtx.close()
    } catch {}
  }
}

