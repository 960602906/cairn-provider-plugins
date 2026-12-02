/** Shared catalog and plugin envelope fields. */

export type PluginId = string

export type PluginSource = 'official' | 'third-party'

export type SchemaVersion = 1

/** Display or localized string (1–80 chars in envelope `name`). */
export type Name = string

export type HttpsUrl = string

export type LocalizedText = {
  'zh-CN'?: string
  'en-US'?: string
}

/** Fields required in this catalog in addition to Cairn's install-time rules. */
export type CatalogEnvelopeFields = {
  type: string
  version: string
  source: PluginSource
  author: Name
  homepage?: HttpsUrl
  icon?: HttpsUrl
  description?: string
}

export type PluginEnvelope = CatalogEnvelopeFields & {
  $schema?: string
  schemaVersion: SchemaVersion
  id: PluginId
  name: Name
}