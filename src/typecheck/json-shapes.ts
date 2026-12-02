/**
 * JSON modules widen string and number literals. These shapes match committed files;
 * `npm run validate` enforces enum values and catalog rules.
 */
import type { AgentPlugin } from '../types/agent.js'
import type { CatalogIndex } from '../types/catalog.js'
import type { ProviderPlugin } from '../types/provider.js'
import type { TeamPlugin } from '../types/team.js'
import type { ThemePlugin } from '../types/theme.js'

type WidenLiterals<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer U)[]
        ? WidenLiterals<U>[]
        : T extends object
          ? { [K in keyof T]: WidenLiterals<T[K]> }
          : T

export type CatalogIndexFromJson = WidenLiterals<CatalogIndex>
export type AgentPluginFromJson = WidenLiterals<AgentPlugin>
export type ProviderPluginFromJson = WidenLiterals<ProviderPlugin>
export type TeamPluginFromJson = WidenLiterals<TeamPlugin>
export type ThemePluginFromJson = WidenLiterals<ThemePlugin>