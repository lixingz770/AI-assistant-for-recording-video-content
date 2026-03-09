/**
 * OpenAI 兼容 API：总结与会议纪要
 */

import type { LLMAdapter, LLMConfigOpenAI } from './types'

const SUMMARY_PROMPT = (t: string) =>
  `请对以下会议/视频转写内容做简明总结，保留要点与结论，使用中文。\n\n转写内容：\n${t}`

const MINUTES_PROMPT = (t: string, template?: string) =>
  template
    ? `请根据以下模板撰写会议纪要，使用中文。\n\n模板：\n${template}\n\n转写内容：\n${t}`
    : `请将以下会议/视频转写整理为会议纪要，包含：时间、参与人（若可推断）、讨论要点、结论与待办，使用中文。\n\n转写内容：\n${t}`

export function createOpenAILLM(config: LLMConfigOpenAI): LLMAdapter {
  const base = (config.baseURL ?? 'https://api.openai.com').replace(/\/$/, '')
  const model = config.model ?? 'gpt-4o-mini'

  async function chat(messages: Array<{ role: 'user' | 'assistant'; content: string }>): Promise<string> {
    const res = await fetch(`${base}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 2048,
      }),
    })
    if (!res.ok) {
      const err = await res.text()
      throw new Error(`OpenAI API ${res.status}: ${err}`)
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
    const content = data.choices?.[0]?.message?.content ?? ''
    return content.trim()
  }

  return {
    id: 'openai',
    async generateSummary(transcript: string) {
      return chat([{ role: 'user', content: SUMMARY_PROMPT(transcript) }])
    },
    async generateMinutes(transcript: string, template?: string) {
      return chat([{ role: 'user', content: MINUTES_PROMPT(transcript, template) }])
    },
  }
}
