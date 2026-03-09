/**
 * 可插拔 LLM 统一接口：总结、会议纪要
 */

export type LLMProviderId = 'openai' | 'anthropic' | 'ollama' | 'custom'

export interface LLMAdapter {
  readonly id: LLMProviderId
  generateSummary(transcript: string): Promise<string>
  generateMinutes(transcript: string, template?: string): Promise<string>
}

export interface LLMConfigOpenAI {
  apiKey: string
  baseURL?: string
  model?: string
}

export interface LLMConfigAnthropic {
  apiKey: string
  model?: string
}

export interface LLMConfigOllama {
  baseURL?: string
  model?: string
}

export interface LLMConfigCustom {
  baseURL: string
  model: string
  apiKey?: string
}
