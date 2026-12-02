/**
 * Helpers for authoring plugins in TypeScript before writing JSON to the catalog paths.
 * Cairn still installs committed `*.json` files; use `JSON.stringify(define*(...), null, 2)` to emit them.
 */
import type { AgentPlugin } from '../types/agent.js'
import type { CatalogIndex } from '../types/catalog.js'
import type { ProviderPlugin } from '../types/provider.js'
import type { TeamPlugin } from '../types/team.js'
import type { ThemePlugin } from '../types/theme.js'

export function defineCatalogIndex<const T extends CatalogIndex>(index: T): T {
  return index
}

export function defineAgentPlugin<const T extends AgentPlugin>(plugin: T): T {
  return plugin
}

export function defineProviderPlugin<const T extends ProviderPlugin>(plugin: T): T {
  return plugin
}

export function defineTeamPlugin<const T extends TeamPlugin>(plugin: T): T {
  return plugin
}

export function defineThemePlugin<const T extends ThemePlugin>(plugin: T): T {
  return plugin
}