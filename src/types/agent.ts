import type { LocalizedText, PluginEnvelope, PluginId } from './common.js'

/** Cairn validates `primary` when `mode` is `fixed`; JSON Schema encodes the same rule. */
export type AgentModelSelection = {
  mode: 'inherit' | 'fixed'
  primary?: { providerId: string; modelId: string }
  fallbacks?: { providerId: string; modelId: string }[]
  auxiliary?: { providerId: string; modelId: string }
  params?: {
    temperature?: number
    maxOutputTokens?: number
    reasoningEffort?: 'low' | 'medium' | 'high'
  }
}

export type AgentToolSelection = {
  allow: string[]
  deny?: string[]
}

export type AgentSkillSelection = {
  allow: string[]
  deny?: string[]
  pinned?: string[]
}

export type AgentContextPolicy = {
  includeProjectInstructions: boolean
  compaction: 'auto' | 'off'
  reserveOutputTokens?: number
}

export type AgentMemoryPolicy = {
  scopes: ('session' | 'project' | 'global')[]
  write: 'never' | 'propose' | 'auto'
}

export type AgentPathPolicy = {
  write?: string[]
}

export type JsonSchemaFragment = Record<string, unknown>

export type AgentDraftFields = {
  name: LocalizedText
  description: LocalizedText
  icon?: string
  color?: string
  instructions: string
  model: AgentModelSelection
  tools: AgentToolSelection
  skills: AgentSkillSelection
  permissions: 'read-only' | 'ask' | 'auto'
  pathPolicy?: AgentPathPolicy
  limits: Record<string, unknown>
  context: AgentContextPolicy
  memory: AgentMemoryPolicy
  delegation?: Record<string, unknown>
  inputSchema?: JsonSchemaFragment
  outputSchema?: JsonSchemaFragment
  tags?: string[]
}

export type AgentBundledDraft = AgentDraftFields & {
  id: PluginId
}

export type AgentPlugin = PluginEnvelope & {
  type: 'agent'
  agent: AgentDraftFields
}