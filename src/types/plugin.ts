import type { AgentPlugin } from './agent.js'
import type { ProviderPlugin } from './provider.js'
import type { TeamPlugin } from './team.js'
import type { ThemePlugin } from './theme.js'

/** Discriminated union of every plugin kind in this catalog. */
export type CatalogPlugin = AgentPlugin | ProviderPlugin | TeamPlugin | ThemePlugin

export type PluginTypeName = CatalogPlugin['type']

export type PluginByType = {
  agent: AgentPlugin
  provider: ProviderPlugin
  team: TeamPlugin
  theme: ThemePlugin
}