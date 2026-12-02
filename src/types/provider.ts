import type { HttpsUrl, PluginEnvelope, PluginId } from './common.js'

export type ProviderKind = 'openai' | 'anthropic' | 'gemini'
export type ProviderCategory = 'vendor' | 'relay' | 'local'
export type RegionId = 'global' | 'cn'
export type ThinkingFormat = 'openai' | 'deepseek' | 'qwen' | 'openrouter' | 'zai'
export type MaxTokensField = 'max_tokens' | 'max_completion_tokens'
export type ThinkingLevel = 'low' | 'medium' | 'high'

export type ProviderCompat = {
  thinkingFormat?: ThinkingFormat
  requiresReasoningContentOnAssistantMessages?: boolean
  maxTokensField?: MaxTokensField
  supportsDeveloperRole?: boolean
  supportsStore?: boolean
  supportsReasoningEffort?: boolean
  supportsUsageInStreaming?: boolean
  supportsStrictMode?: boolean
}

export type ModelCapabilities = {
  contextWindow?: number
  maxOutputTokens?: number
  supportsTools?: boolean
  supportsParallelToolCalls?: boolean
  supportsReasoning?: boolean
}

export type ModelPricing = {
  inputPerMillion: number
  outputPerMillion: number
  cacheReadPerMillion?: number
}

export type ProviderModel = ModelCapabilities & {
  id: string
  displayName?: string
  thinkingLevel?: ThinkingLevel
  pricing?: ModelPricing
}

export type ProviderRegion = {
  id: RegionId
  baseUrl: string
  keysUrl?: HttpsUrl
}

export type ProviderDefinition = {
  id: PluginId
  name: string
  icon?: HttpsUrl
  kind: ProviderKind
  category?: ProviderCategory
  baseUrl: string
  regions?: ProviderRegion[]
  requiresKey?: boolean
  keysUrl?: HttpsUrl
  compat?: ProviderCompat
  models?: ProviderModel[]
  suggestedModels?: string[]
  modelDefaults?: ModelCapabilities
}

export type ProviderPlugin = PluginEnvelope & {
  type: 'provider'
  providers: ProviderDefinition[]
}