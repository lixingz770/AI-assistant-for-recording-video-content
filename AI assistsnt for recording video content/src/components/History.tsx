import { useState, useEffect } from 'react'
import type { SessionRecord } from '../global'
import { createLLMAdapter } from '../services/llm'
import { appApi } from '../lib/api'

export function History() {
  const [sessions, setSessions] = useState<SessionRecord[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [generatingId, setGeneratingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    appApi.sessions.list().then(setSessions).catch(() => setSessions([]))
  }
  useEffect(load, [])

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

  const onGenerateMinutes = async (session: SessionRecord) => {
    setError(null)
    setGeneratingId(session.id)
    try {
      const adapter = await getAdapter()
      const template = (await appApi.getStore('app.minutesTemplate')) as string | undefined
      const minutes = await adapter.generateMinutes(session.transcript, template)
      await appApi.sessions.save({
        id: session.id,
        startTime: session.startTime,
        transcript: session.transcript,
        summary: session.summary,
        minutes,
      })
      load()
      setExpandedId(session.id)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setGeneratingId(null)
    }
  }

  const formatTime = (ts: number) => {
    const d = new Date(ts)
    return d.toLocaleString('zh-CN')
  }

  const commonStyle = {
    padding: 12,
    borderBottom: '1px solid #e4e4e7',
    background: '#fff',
  } as const

  return (
    <div style={{ padding: 24, background: '#fafafa', minHeight: '100%' }}>
      <h2 style={{ marginTop: 0, color: '#18181b' }}>历史会话</h2>
      {error && (
        <div style={{ marginBottom: 16, padding: 12, background: '#fef2f2', color: '#b91c1c', borderRadius: 8, border: '1px solid #fecaca' }}>
          {error}
        </div>
      )}
      {sessions.length === 0 ? (
        <p style={{ color: '#52525b' }}>暂无历史记录。停止采集后会自动保存当前会话。</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {sessions.map((s) => (
            <li key={s.id} style={commonStyle}>
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
              >
                <div>
                  <div style={{ fontWeight: 500, color: '#18181b' }}>{formatTime(s.startTime)}</div>
                  <div style={{ fontSize: 13, color: '#71717a', marginTop: 4 }}>
                    {s.transcript.slice(0, 80)}
                    {s.transcript.length > 80 ? '…' : ''}
                  </div>
                </div>
                <span style={{ color: '#71717a' }}>{expandedId === s.id ? '▼' : '▶'}</span>
              </div>
              {expandedId === s.id && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e4e4e7' }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, color: '#71717a', marginBottom: 4 }}>转写全文</div>
                    <div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{s.transcript}</div>
                  </div>
                  {s.summary && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, color: '#71717a', marginBottom: 4 }}>总结</div>
                      <div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{s.summary}</div>
                    </div>
                  )}
                  {s.minutes && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, color: '#71717a', marginBottom: 4 }}>会议纪要</div>
                      <div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{s.minutes}</div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onGenerateMinutes(s)
                    }}
                    disabled={!!generatingId}
                    style={{
                      padding: '8px 16px',
                      background: '#3b82f6',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      cursor: generatingId === s.id ? 'wait' : 'pointer',
                      fontWeight: 500,
                    }}
                  >
                    {generatingId === s.id ? '生成中…' : '为此会话生成纪要'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
