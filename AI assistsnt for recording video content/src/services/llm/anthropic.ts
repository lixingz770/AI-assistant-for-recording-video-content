/**
 * Anthropic Claude API：总结与会议纪要
 */

import type { LLMAdapter, LLMConfigAnthropic } from './types'

const SUMMARY_PROMPT = (t: string) =>
  `请对以下会议/视频转写内容做简明总结，保留要点与结论，使用中文。\n\n转写内容：\n${t}`

const MINUTES_PROMPT = (t: string, template?: string) =>
  template
    ? `请根据以下模板撰写会议纪要，使用中文。\n\n模板：\n${template}\n\n转写内容：\n${t}`
    : `请将以下会议/视频转写整理为会议纪要，包含：时间、参与人（若可推断）、讨论要点、结论与待办，使用中文。\n\n转写内容：\n${t}`

export function createAnthropicLLM(config: LLMConfigAnthropic): LLMAdapter {
  const model = config.model ?? 'claude-3-5-sonnet-20241022'

  async function chat(userContent: string): Promise<string> {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        messages: [{ role: 'user', content: userContent }],
      }),
    })
    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Anthropic API ${res.status}: ${err}`)
    }
    const data = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>
    }
    const block = data.content?.find((c) => c.type === 'text')
    return (block && 'text' in block ? (block.text ?? '') : '').trim()
  }

  return {
    id: 'anthropic',
    async generateSummary(transcript: string) {
      return chat(SUMMARY_PROMPT(transcript))
    },
    async generateMinutes(transcript: string, template?: string) {
      return chat(MINUTES_PROMPT(transcript, template))
    },
  }
}
