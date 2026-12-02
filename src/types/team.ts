import type { LocalizedText, PluginEnvelope } from './common.js'
import type { AgentBundledDraft } from './agent.js'

export type TeamPattern = 'delegate' | 'review-loop' | 'pipeline'

export type TeamReviewLoop = {
  maker: string
  checker: string
  maxRounds: number
}

export type TeamPipelineStage = {
  stage: string
  agent: string
  dependsOn?: string[]
}

export type TeamDelegationOverrides = {
  enabled?: boolean
  allowedAgents?: string[]
  maxDepth?: number
  maxChildrenPerTurn?: number
  maxParallel?: number
  childBudgetShare?: number
  defaultWorkspace?: 'auto' | 'shared' | 'isolated'
  mergeReview?: 'user' | 'parent-then-user'
}

export type TeamDraft = {
  name: LocalizedText
  description: LocalizedText
  coordinator: string
  members: string[]
  pattern: TeamPattern
  reviewLoop?: TeamReviewLoop
  pipeline?: TeamPipelineStage[]
  delegationOverrides?: TeamDelegationOverrides
}

export type TeamPlugin = PluginEnvelope & {
  type: 'team'
  agents?: AgentBundledDraft[]
  team: TeamDraft
}