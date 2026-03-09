/**
 * Ollama 本地模型：总结与会议纪要
 */

import type { LLMAdapter, LLMConfigOllama } from './types'

const SUMMARY_PROMPT = (t: string) =>
  `请对以下会议/视频转写内容做简明总结，保留要点与结论，使用中文。\n\n转写内容：\n${t}`

const MINUTES_PROMPT = (t: string, template?: string) =>
  template
    ? `请根据以下模板撰写会议纪要，使用中文。\n\n模板：\n${template}\n\n转写内容：\n${t}`
    : `请将以下会议/视频转写整理为会议纪要，包含：时间、参与人（若可推断）、讨论要点、结论与待办，使用中文。\n\n转写内容：\n${t}`

export function createOllamaLLM(config: LLMConfigOllama): LLMAdapter {
  const base = (config.baseURL ?? 'http://localhost:11434').replace(/\/$/, '')
  const model = config.model ?? 'llama3.2'

  async function chat(userContent: string): Promise<string> {
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: userContent }],
        stream: false,
      }),
    })
    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Ollama ${res.status}: ${err}`)
    }
    const data = (await res.json()) as { message?: { content?: string } }
    return (data.message?.content ?? '').trim()
  }

  return {
    id: 'ollama',
    async generateSummary(transcript: string) {
      return chat(SUMMARY_PROMPT(transcript))
    },
    async generateMinutes(transcript: string, template?: string) {
      return chat(MINUTES_PROMPT(transcript, template))
    },
  }
}
