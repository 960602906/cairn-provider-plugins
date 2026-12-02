import type { PluginEnvelope } from './common.js'

export type ThemeTokens = Record<string, string>

export type ThemeEntry = {
  id: string
  name: string
  description?: string
  appearance?: 'light' | 'dark'
  tokens?: ThemeTokens
  light?: ThemeTokens
  dark?: ThemeTokens
}

export type ThemePlugin = PluginEnvelope & {
  type: 'theme'
  themes: ThemeEntry[]
}