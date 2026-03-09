import { useState, useEffect } from 'react'
import { appApi } from '../lib/api'

export function Settings() {
  const [sttProvider, setSttProvider] = useState('openai')
  const [openaiKey, setOpenaiKey] = useState('')
  const [openaiBaseURL, setOpenaiBaseURL] = useState('')
  const [azureKey, setAzureKey] = useState('')
  const [azureRegion, setAzureRegion] = useState('')
  const [xfyunAppId, setXfyunAppId] = useState('')
  const [xfyunApiKey, setXfyunApiKey] = useState('')
  const [xfyunApiSecret, setXfyunApiSecret] = useState('')
  const [customUrl, setCustomUrl] = useState('')
  const [customMethod, setCustomMethod] = useState('POST')
  const [llmProvider, setLlmProvider] = useState('openai')
  const [llmOpenaiKey, setLlmOpenaiKey] = useState('')
  const [llmOpenaiBaseURL, setLlmOpenaiBaseURL] = useState('')
  const [llmOpenaiModel, setLlmOpenaiModel] = useState('')
  const [llmAnthropicKey, setLlmAnthropicKey] = useState('')
  const [llmAnthropicModel, setLlmAnthropicModel] = useState('')
  const [llmOllamaBaseURL, setLlmOllamaBaseURL] = useState('')
  const [llmOllamaModel, setLlmOllamaModel] = useState('')
  const [llmCustomBaseURL, setLlmCustomBaseURL] = useState('')
  const [llmCustomModel, setLlmCustomModel] = useState('')
  const [llmCustomKey, setLlmCustomKey] = useState('')
  const [minutesTemplate, setMinutesTemplate] = useState('')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const all = await appApi.getAllStore()
        if (cancelled) return
        setSttProvider((all['stt.provider'] as string) ?? 'openai')
        setOpenaiKey((all['stt.openai.apiKey'] as string) ?? '')
        setOpenaiBaseURL((all['stt.openai.baseURL'] as string) ?? '')
        setAzureKey((all['stt.azure.key'] as string) ?? '')
        setAzureRegion((all['stt.azure.region'] as string) ?? '')
        setXfyunAppId((all['stt.xfyun.appId'] as string) ?? '')
        setXfyunApiKey((all['stt.xfyun.apiKey'] as string) ?? '')
        setXfyunApiSecret((all['stt.xfyun.apiSecret'] as string) ?? '')
        setCustomUrl((all['stt.custom.url'] as string) ?? '')
        setCustomMethod((all['stt.custom.method'] as string) ?? 'POST')
        setLlmProvider((all['llm.provider'] as string) ?? 'openai')
        setLlmOpenaiKey((all['llm.openai.apiKey'] as string) ?? '')
        setLlmOpenaiBaseURL((all['llm.openai.baseURL'] as string) ?? '')
        setLlmOpenaiModel((all['llm.openai.model'] as string) ?? '')
        setLlmAnthropicKey((all['llm.anthropic.apiKey'] as string) ?? '')
        setLlmAnthropicModel((all['llm.anthropic.model'] as string) ?? '')
        setLlmOllamaBaseURL((all['llm.ollama.baseURL'] as string) ?? '')
        setLlmOllamaModel((all['llm.ollama.model'] as string) ?? '')
        setLlmCustomBaseURL((all['llm.custom.baseURL'] as string) ?? 'https://api.deepseek.com')
        setLlmCustomModel((all['llm.custom.model'] as string) ?? 'deepseek-chat')
        setLlmCustomKey((all['llm.custom.apiKey'] as string) ?? '')
        setMinutesTemplate((all['app.minutesTemplate'] as string) ?? '')
      } finally {
        if (!cancelled) setLoaded(true)
      }
    }
    load()
    const t = setTimeout(() => setLoaded(true), 1500)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [])

  const save = (key: string, value: unknown) => {
    appApi.setStore(key, value)
  }

  const inputStyle: React.CSSProperties = {
    padding: 8,
    background: '#fff',
    border: '1px solid #d4d4d8',
    borderRadius: 6,
    color: '#18181b',
    width: '100%',
  }

  if (!loaded) {
    return (
      <div style={{ padding: 20, color: '#52525b' }}>
        加载中…
      </div>
    )
  }

  return (
    <div style={{ padding: 24, maxWidth: 560 }}>
      <h2 style={{ marginTop: 0, color: '#18181b' }}>转写服务</h2>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>服务商</label>
        <select
          value={sttProvider}
          onChange={(e) => {
            setSttProvider(e.target.value)
            save('stt.provider', e.target.value)
          }}
          style={inputStyle}
        >
          <option value="openai">OpenAI (Whisper)</option>
          <option value="azure">Azure Speech</option>
          <option value="xfyun">科大讯飞（听写·流式）</option>
          <option value="custom">自定义 API</option>
        </select>
      </div>
      {sttProvider === 'openai' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              OpenAI API Key
            </label>
            <input
              type="password"
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              onBlur={() => save('stt.openai.apiKey', openaiKey)}
              placeholder="sk-..."
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              API Base URL（可选）
            </label>
            <input
              type="url"
              value={openaiBaseURL}
              onChange={(e) => setOpenaiBaseURL(e.target.value)}
              onBlur={() => save('stt.openai.baseURL', openaiBaseURL)}
              placeholder="https://api.openai.com"
              style={inputStyle}
            />
          </div>
        </>
      )}
      {sttProvider === 'azure' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              Azure Speech Key
            </label>
            <input
              type="password"
              value={azureKey}
              onChange={(e) => setAzureKey(e.target.value)}
              onBlur={() => save('stt.azure.key', azureKey)}
              placeholder="..."
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              Region（如 eastasia）
            </label>
            <input
              value={azureRegion}
              onChange={(e) => setAzureRegion(e.target.value)}
              onBlur={() => save('stt.azure.region', azureRegion)}
              placeholder="eastasia"
              style={inputStyle}
            />
          </div>
        </>
      )}
      {sttProvider === 'xfyun' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              APPID
            </label>
            <input
              value={xfyunAppId}
              onChange={(e) => setXfyunAppId(e.target.value.trim())}
              onBlur={() => save('stt.xfyun.appId', xfyunAppId)}
              placeholder="在讯飞控制台获取"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              APIKey
            </label>
            <input
              type="password"
              value={xfyunApiKey}
              onChange={(e) => setXfyunApiKey(e.target.value.trim())}
              onBlur={() => save('stt.xfyun.apiKey', xfyunApiKey)}
              placeholder="在讯飞控制台获取"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              APISecret
            </label>
            <input
              type="password"
              value={xfyunApiSecret}
              onChange={(e) => setXfyunApiSecret(e.target.value.trim())}
              onBlur={() => save('stt.xfyun.apiSecret', xfyunApiSecret)}
              placeholder="在讯飞控制台获取"
              style={inputStyle}
            />
          </div>
          <p style={{ marginTop: 0, marginBottom: 16, fontSize: 12, color: '#71717a' }}>
            提示：讯飞流式听写要求音频为 16kHz/16bit/单声道 PCM，本工具会自动转换并推流。
          </p>
        </>
      )}
      {sttProvider === 'custom' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              转写 API URL（POST 接收 multipart file）
            </label>
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              onBlur={() => save('stt.custom.url', customUrl)}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              HTTP Method
            </label>
            <select
              value={customMethod}
              onChange={(e) => {
                setCustomMethod(e.target.value)
                save('stt.custom.method', e.target.value)
              }}
              style={inputStyle}
            >
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
            </select>
          </div>
        </>
      )}

      <h2 style={{ marginTop: 32, color: '#18181b' }}>大模型（总结 / 纪要）</h2>
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>服务商</label>
        <select
          value={llmProvider}
          onChange={(e) => {
            setLlmProvider(e.target.value)
            save('llm.provider', e.target.value)
          }}
          style={inputStyle}
        >
          <option value="openai">OpenAI (GPT)</option>
          <option value="anthropic">Anthropic (Claude)</option>
          <option value="ollama">Ollama (本地)</option>
          <option value="custom">自定义 OpenAI 兼容</option>
        </select>
      </div>
      {llmProvider === 'openai' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              OpenAI API Key
            </label>
            <input
              type="password"
              value={llmOpenaiKey}
              onChange={(e) => setLlmOpenaiKey(e.target.value)}
              onBlur={() => save('llm.openai.apiKey', llmOpenaiKey)}
              placeholder="sk-..."
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              Base URL（可选）
            </label>
            <input
              type="url"
              value={llmOpenaiBaseURL}
              onChange={(e) => setLlmOpenaiBaseURL(e.target.value)}
              onBlur={() => save('llm.openai.baseURL', llmOpenaiBaseURL)}
              placeholder="https://api.openai.com"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              模型（可选）
            </label>
            <input
              value={llmOpenaiModel}
              onChange={(e) => setLlmOpenaiModel(e.target.value)}
              onBlur={() => save('llm.openai.model', llmOpenaiModel)}
              placeholder="gpt-4o-mini"
              style={inputStyle}
            />
          </div>
        </>
      )}
      {llmProvider === 'anthropic' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              Anthropic API Key
            </label>
            <input
              type="password"
              value={llmAnthropicKey}
              onChange={(e) => setLlmAnthropicKey(e.target.value)}
              onBlur={() => save('llm.anthropic.apiKey', llmAnthropicKey)}
              placeholder="sk-ant-..."
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              模型（可选）
            </label>
            <input
              value={llmAnthropicModel}
              onChange={(e) => setLlmAnthropicModel(e.target.value)}
              onBlur={() => save('llm.anthropic.model', llmAnthropicModel)}
              placeholder="claude-3-5-sonnet-20241022"
              style={inputStyle}
            />
          </div>
        </>
      )}
      {llmProvider === 'ollama' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              Ollama 地址
            </label>
            <input
              type="url"
              value={llmOllamaBaseURL}
              onChange={(e) => setLlmOllamaBaseURL(e.target.value)}
              onBlur={() => save('llm.ollama.baseURL', llmOllamaBaseURL)}
              placeholder="http://localhost:11434"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              模型名
            </label>
            <input
              value={llmOllamaModel}
              onChange={(e) => setLlmOllamaModel(e.target.value)}
              onBlur={() => save('llm.ollama.model', llmOllamaModel)}
              placeholder="llama3.2"
              style={inputStyle}
            />
          </div>
        </>
      )}
      {llmProvider === 'custom' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              API Base URL
            </label>
            <input
              type="url"
              value={llmCustomBaseURL}
              onChange={(e) => setLlmCustomBaseURL(e.target.value)}
              onBlur={() => save('llm.custom.baseURL', llmCustomBaseURL)}
              placeholder="https://api.deepseek.com"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              模型名
            </label>
            <input
              value={llmCustomModel}
              onChange={(e) => setLlmCustomModel(e.target.value)}
              onBlur={() => save('llm.custom.model', llmCustomModel)}
              placeholder="deepseek-chat 或 deepseek-reasoner"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
              API Key（必填，在 platform.deepseek.com 获取）
            </label>
            <input
              type="password"
              value={llmCustomKey}
              onChange={(e) => setLlmCustomKey(e.target.value)}
              onBlur={() => save('llm.custom.apiKey', llmCustomKey)}
              placeholder="sk-..."
              style={inputStyle}
            />
          </div>
        </>
      )}

      <div style={{ marginTop: 24, marginBottom: 16 }}>
        <label style={{ display: 'block', marginBottom: 6, color: '#52525b' }}>
          会议纪要模板（可选，用于「生成会议纪要」时参考）
        </label>
        <textarea
          value={minutesTemplate}
          onChange={(e) => setMinutesTemplate(e.target.value)}
          onBlur={() => save('app.minutesTemplate', minutesTemplate)}
          placeholder="例如：## 会议纪要\n### 时间\n### 参与人\n### 讨论要点\n### 结论与待办"
          rows={4}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      <p style={{ marginTop: 24, fontSize: 12, color: '#71717a' }}>
        所有 API Key 仅保存在本机，不会上传到任何第三方服务器。
      </p>
    </div>
  )
}
