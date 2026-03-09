/**
 * STT 工厂：根据 provider 和配置创建适配器
 */

import type { STTAdapter, STTConfigOpenAI, STTConfigAzure, STTConfigCustom, STTConfigXFYun } from './types'
import { createOpenAIAdapter } from './openai'
import { createAzureAdapter } from './azure'
import { createCustomAdapter } from './custom'
import { createXFYunAdapter } from './xfyun'

export type { STTAdapter, STTProviderId, STTSessionOptions } from './types'

export function createSTTAdapter(
  provider: 'openai' | 'azure' | 'custom' | 'xfyun',
  config: STTConfigOpenAI | STTConfigAzure | STTConfigCustom | STTConfigXFYun
): STTAdapter {
  switch (provider) {
    case 'openai':
      return createOpenAIAdapter(config as STTConfigOpenAI)
    case 'azure':
      return createAzureAdapter(config as STTConfigAzure)
    case 'custom':
      return createCustomAdapter(config as STTConfigCustom)
    case 'xfyun':
      return createXFYunAdapter(config as STTConfigXFYun)
    default:
      return createOpenAIAdapter(config as STTConfigOpenAI)
  }
}
