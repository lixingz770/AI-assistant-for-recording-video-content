import { useState } from 'react'
import { useTranscriptStore } from '../store/transcript'
import { createLLMAdapter } from '../services/llm'
import { appApi } from '../lib/api'

export function SummaryPanel() {
  const { segments, summary, minutes, setSummary, setMinutes } = useTranscriptStore()
  const [loading, setLoading] = useState<'summary' | 'minutes' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const transcriptText = segments
    .filter((s) => !s.isPartial)
    .map((s) => s.text)
    .join(' ')
    .trim()

  const getAdapter = async () => {
    const provider = (await appApi.getStore('llm.provider')) as string
    if (!provider) throw new Error('请在设置中选择大模型服务商')
    if (provider === 'openai') {
      const apiKey = (await appApi.getStore('llm.openai.apiKey')) as string
      const baseURL = (await appApi.getStore('llm.openai.baseURL')) as string | undefined
      const model = (await appApi.getStore('llm.openai.model')) as string | undefined
      if (!apiKey) throw new Error('请填写 OpenAI API Key')
      return createLLMAdapter('openai', { apiKey, baseURL, model })
    }
    if (provider === 'anthropic') {
      const apiKey = (await appApi.getStore('llm.anthropic.apiKey')) as string
      const model = (await appApi.getStore('llm.anthropic.model')) as string | undefined
      if (!apiKey) throw new Error('请填写 Anthropic API Key')
      return createLLMAdapter('anthropic', { apiKey, model })
    }
    if (provider === 'ollama') {
      const baseURL = (await appApi.getStore('llm.ollama.baseURL')) as string | undefined
      const model = (await appApi.getStore('llm.ollama.model')) as string | undefined
      return createLLMAdapter('ollama', { baseURL, model })
    }
    if (provider === 'custom') {
      const baseURL = (await appApi.getStore('llm.custom.baseURL')) as string
      const model = (await appApi.getStore('llm.custom.model')) as string
      const apiKey = (await appApi.getStore('llm.custom.apiKey')) as string | undefined
      if (!baseURL || !model) throw new Error('请填写自定义 API 的 Base URL 与模型名')
      return createLLMAdapter('custom', { baseURL, model, apiKey })
    }
    throw new Error('未知服务商')
  }

  const onGenerateSummary = async () => {
    if (!transcriptText) {
      setError('暂无转写内容')
      return
    }
    setError(null)
    setLoading('summary')
    try {
      const adapter = await getAdapter()
      const text = await adapter.generateSummary(transcriptText)
      setSummary(text)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(null)
    }
  }

  const onGenerateMinutes = async () => {
    if (!transcriptText) {
      setError('暂无转写内容')
      return
    }
    setError(null)
    setLoading('minutes')
    try {
      const adapter = await getAdapter()
      const template = (await appApi.getStore('app.minutesTemplate')) as string | undefined
      const text = await adapter.generateMinutes(transcriptText, template)
      setMinutes(text)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(null)
    }
  }

  const btnStyle: React.CSSProperties = {
    padding: '8px 16px',
    marginRight: 8,
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 500,
  }

  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: 12,
          borderBottom: '1px solid #e4e4e7',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 600, color: '#18181b' }}>AI 总结 / 纪要</span>
        <button
          type="button"
          onClick={onGenerateSummary}
          disabled={!!loading || !transcriptText}
          style={btnStyle}
        >
          {loading === 'summary' ? '生成中…' : '生成总结'}
        </button>
        <button
          type="button"
          onClick={onGenerateMinutes}
          disabled={!!loading || !transcriptText}
          style={btnStyle}
        >
          {loading === 'minutes' ? '生成中…' : '生成会议纪要'}
        </button>
        <button
          type="button"
          onClick={async () => {
            if (!minutes) return
            const name = `会议纪要_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`
            await appApi.exportFile(minutes, name, 'md')
          }}
          disabled={!minutes}
          style={{ ...btnStyle, background: '#e4e4e7', color: '#18181b' }}
        >
          导出纪要
        </button>
      </div>
      {error && (
        <div
          role="alert"
          style={{ padding: '8px 16px', background: '#7f1d1d', color: '#fecaca', fontSize: 13, cursor: 'pointer' }}
          onClick={() => setError(null)}
        >
          {error}（点击关闭）
        </div>
      )}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: 16,
          fontSize: 14,
          lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          background: '#fff',
          color: '#18181b',
        }}
      >
        {summary && (
          <>
            <div style={{ marginBottom: 12, color: '#71717a' }}>总结</div>
            <div style={{ marginBottom: 24 }}>{summary}</div>
          </>
        )}
        {minutes && (
          <>
            <div style={{ marginBottom: 12, color: '#71717a' }}>会议纪要</div>
            <div>{minutes}</div>
          </>
        )}
        {!summary && !minutes && !error && (
          <span style={{ color: '#71717a' }}>
            转写完成后可点击「生成总结」或「生成会议纪要」（需在设置中配置大模型）
          </span>
        )}
      </div>
    </div>
  )
}
