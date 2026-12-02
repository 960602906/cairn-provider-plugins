import type { AgentPlugin } from '../types/agent.js'
import type { ProviderPlugin } from '../types/provider.js'
import type { TeamPlugin } from '../types/team.js'
import type { ThemePlugin } from '../types/theme.js'
import type { PluginTypeName } from '../types/plugin.js'
import {
  checkAgentPlugin,
  checkProviderPlugin,
  checkTeamPlugin,
  checkThemePlugin,
  type FailFn,
} from './checks.js'

export type PluginCheckFn = (file: string, plugin: never, fail: FailFn) => void

export const PLUGIN_DIRS: Record<PluginTypeName, string> = {
  agent: 'agents',
  provider: 'plugins',
  team: 'teams',
  theme: 'themes',
}

export const PLUGIN_CHECKS: Record<PluginTypeName, PluginCheckFn> = {
  agent: checkAgentPlugin as PluginCheckFn,
  provider: checkProviderPlugin as PluginCheckFn,
  team: checkTeamPlugin as PluginCheckFn,
  theme: checkThemePlugin as PluginCheckFn,
}

export const PLUGIN_TYPE_NAMES = Object.keys(PLUGIN_DIRS) as PluginTypeName[]

export const SCHEMA_BY_TYPE: Record<PluginTypeName, string> = {
  agent: 'schema/agent-plugin.schema.json',
  provider: 'schema/provider-plugin.schema.json',
  team: 'schema/team-plugin.schema.json',
  theme: 'schema/theme-plugin.schema.json',
}

export function isKnownPluginType(type: string): type is PluginTypeName {
  return Object.hasOwn(PLUGIN_DIRS, type)
}

export type LoadedPlugin =
  | { type: 'agent'; data: AgentPlugin }
  | { type: 'provider'; data: ProviderPlugin }
  | { type: 'team'; data: TeamPlugin }
  | { type: 'theme'; data: ThemePlugin }