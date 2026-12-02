// Validates index.json, each plugin type's folder and examples/*.json against schema/ and catalog rules.
// Usage: npm run validate
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020Import from 'ajv/dist/2020.js'

type Ajv2020Constructor = new (options?: object) => {
  compile: (schema: object) => (data: unknown) => boolean
}
const Ajv2020 = Ajv2020Import as unknown as Ajv2020Constructor
import type { CatalogIndex } from '../types/catalog.js'
import {
  checkCatalogFields,
  type FailFn,
} from './checks.js'
import {
  isKnownPluginType,
  PLUGIN_CHECKS,
  PLUGIN_DIRS,
  PLUGIN_TYPE_NAMES,
  SCHEMA_BY_TYPE,
  type LoadedPlugin,
} from './registry.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const PLUGIN_MAX_BYTES = 256 * 1024

const errors: string[] = []
const fail: FailFn = (file, message) => errors.push(`${file}: ${message}`)

function readJson(path: string): { json: unknown; bytes: number } {
  const text = readFileSync(path, 'utf8')
  return { json: JSON.parse(text.replace(/^\uFEFF/, '')), bytes: Buffer.byteLength(text) }
}

const ajv = new Ajv2020({ allErrors: true, strict: true })
const compile = (schemaPath: string) =>
  ajv.compile(readJson(join(root, schemaPath)).json as object)

const validators = Object.fromEntries(
  PLUGIN_TYPE_NAMES.map((type) => [type, compile(SCHEMA_BY_TYPE[type])]),
) as Record<(typeof PLUGIN_TYPE_NAMES)[number], ReturnType<typeof compile>>

const validateIndex = compile('schema/index.schema.json')

function schemaErrors(file: string, validate: (data: unknown) => boolean, data: unknown): boolean {
  if (validate(data)) return true
  const ajvErrors = (validate as { errors?: { instancePath: string; message?: string }[] }).errors ?? []
  for (const e of ajvErrors) fail(file, `${e.instancePath || '/'} ${e.message}`)
  return false
}

const typeNames = PLUGIN_TYPE_NAMES.join(', ')

function loadPlugin(path: string, type?: string): LoadedPlugin | undefined {
  const file = relative(root, path)
  let parsed: { json: unknown; bytes: number }
  try {
    parsed = readJson(path)
  } catch (e) {
    fail(file, `not valid JSON: ${e instanceof Error ? e.message : String(e)}`)
    return undefined
  }
  if (parsed.bytes > PLUGIN_MAX_BYTES) fail(file, `larger than ${PLUGIN_MAX_BYTES} bytes`)
  const plugin = parsed.json as Record<string, unknown>
  type ??= typeof plugin?.type === 'string' ? plugin.type : undefined
  if (!type || !isKnownPluginType(type)) {
    fail(file, `/type must be one of: ${typeNames}`)
    return undefined
  }
  const dir = PLUGIN_DIRS[type]
  if (!schemaErrors(file, validators[type], plugin)) return undefined
  checkCatalogFields(file, plugin, type, dir, fail)
  PLUGIN_CHECKS[type](file, plugin as never, fail)
  return { type, data: plugin as never } as LoadedPlugin
}

const jsonFiles = (dir: string) =>
  readdirSync(join(root, dir))
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => join(root, dir, name))

const isFile = (path: string) => {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

const index = readJson(join(root, 'index.json')).json as CatalogIndex
if (schemaErrors('index.json', validateIndex, index)) {
  const ids = index.plugins.map((entry) => entry.id)
  if (new Set(ids).size !== ids.length) fail('index.json', 'duplicate plugin id')
  if (ids.join('\n') !== [...ids].sort().join('\n')) fail('index.json', 'plugins must be sorted by id')

  const listed = new Set<string>()
  for (const [i, entry] of index.plugins.entries()) {
    const at = `index.json /plugins/${i}`
    if (!isKnownPluginType(entry.type)) {
      fail(at, `type "${entry.type}" is not listed by this catalog yet (known: ${typeNames})`)
      continue
    }
    const dir = PLUGIN_DIRS[entry.type]
    if (entry.url.startsWith('https://')) {
      fail(at, `plugins in this catalog must be files in ${dir}/ (use a relative url)`)
      continue
    }
    if (entry.icon && !entry.icon.startsWith('https://') && !isFile(join(root, entry.icon))) {
      fail(at, `icon file not found: ${entry.icon}`)
    }
    const pluginPath = join(root, entry.url)
    if (relative(root, dirname(pluginPath)) !== dir || !isFile(pluginPath)) {
      fail(at, `url must point at an existing file in ${dir}/: ${entry.url}`)
      continue
    }
    listed.add(pluginPath)
    const loaded = loadPlugin(pluginPath, entry.type)
    if (!loaded) continue
    const plugin = loaded.data as Record<string, unknown>
    if (relative(root, pluginPath) !== `${dir}/${String(plugin.id)}.json`) {
      fail(at, `file must be named ${dir}/${String(plugin.id)}.json`)
    }
    for (const field of ['id', 'type', 'name', 'version', 'source', 'author', 'homepage'] as const) {
      if (plugin[field] !== entry[field]) {
        fail(
          at,
          `${field} "${String(entry[field] ?? '(none)')}" differs from the plugin's "${String(plugin[field] ?? '(none)')}"`,
        )
      }
    }
  }
  for (const dir of Object.values(PLUGIN_DIRS)) {
    for (const path of jsonFiles(dir)) {
      if (!listed.has(path)) fail(relative(root, path), 'not listed in index.json')
    }
  }
}

for (const path of jsonFiles('examples')) loadPlugin(path)

if (errors.length > 0) {
  for (const e of errors) console.error(`✗ ${e}`)
  process.exitCode = 1
} else {
  const count = Object.values(PLUGIN_DIRS).reduce((n, dir) => n + jsonFiles(dir).length, 0)
  console.log(`✓ index.json and ${count} plugins are valid`)
}