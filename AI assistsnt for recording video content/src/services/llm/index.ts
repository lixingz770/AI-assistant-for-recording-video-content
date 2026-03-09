import type { LLMAdapter, LLMConfigOpenAI, LLMConfigAnthropic, LLMConfigOllama, LLMConfigCustom } from './types'
import { createOpenAILLM } from './openai'
import { createAnthropicLLM } from './anthropic'
import { createOllamaLLM } from './ollama'
import { createCustomLLM } from './custom'

export type { LLMAdapter, LLMProviderId } from './types'

export function createLLMAdapter(
  provider: 'openai' | 'anthropic' | 'ollama' | 'custom',
  config: LLMConfigOpenAI | LLMConfigAnthropic | LLMConfigOllama | LLMConfigCustom
): LLMAdapter {
  switch (provider) {
    case 'openai':
      return createOpenAILLM(config as LLMConfigOpenAI)
    case 'anthropic':
      return createAnthropicLLM(config as LLMConfigAnthropic)
    case 'ollama':
      return createOllamaLLM(config as LLMConfigOllama)
    case 'custom':
      return createCustomLLM(config as LLMConfigCustom)
    default:
      return createOpenAILLM(config as LLMConfigOpenAI)
  }
}
