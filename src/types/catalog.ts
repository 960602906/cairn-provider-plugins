import type { HttpsUrl, Name, PluginId, PluginSource, SchemaVersion } from './common.js'

export type CatalogPluginEntry = {
  id: PluginId
  type: string
  name: Name
  version: string
  description?: string
  source: PluginSource
  author: Name
  homepage?: HttpsUrl
  icon?: HttpsUrl | string
  url: string
}

export type CatalogIndex = {
  $schema?: string
  schemaVersion: SchemaVersion
  plugins: CatalogPluginEntry[]
}