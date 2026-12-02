import type { AgentDraftFields, AgentPlugin, AgentBundledDraft } from '../types/agent.js'
import type { ProviderPlugin } from '../types/provider.js'
import type { TeamDraft, TeamPlugin } from '../types/team.js'
import type { ThemePlugin } from '../types/theme.js'

export type FailFn = (file: string, message: string) => void

const AGENT_RUNTIME_KEYS = ['id', 'source', 'status', 'version', 'createdAt', 'updatedAt', 'schemaVersion'] as const

function agentDraftHasText(value: { 'zh-CN'?: string; 'en-US'?: string } | undefined): boolean {
  return (value?.['zh-CN'] ?? '').trim() !== '' || (value?.['en-US'] ?? '').trim() !== ''
}

/** Rules the schema cannot express for agent plugins. */
export function checkAgentPlugin(file: string, plugin: AgentPlugin, fail: FailFn): void {
  const agent = plugin.agent
  if (!agent) {
    fail(file, '/agent is required')
    return
  }
  for (const key of AGENT_RUNTIME_KEYS) {
    if ((agent as Record<string, unknown>)[key] !== undefined) {
      fail(file, `/agent must not include ${key} (Cairn sets these on install)`)
    }
  }
  if (!agentDraftHasText(agent.name)) fail(file, '/agent/name needs zh-CN or en-US text')
  if (!agentDraftHasText(agent.description)) fail(file, '/agent/description needs zh-CN or en-US text')
}

function teamReferencedAgentIds(team: TeamDraft): Set<string> {
  const refs = new Set(team.members)
  if (team.reviewLoop) {
    refs.add(team.reviewLoop.maker)
    refs.add(team.reviewLoop.checker)
  }
  for (const stage of team.pipeline ?? []) refs.add(stage.agent)
  return refs
}

function checkTeamBundledAgents(
  file: string,
  team: TeamDraft,
  bundled: AgentBundledDraft[] | undefined,
  fail: FailFn,
): void {
  const list = bundled ?? []
  const bundledIds = new Set<string>()
  for (const [i, entry] of list.entries()) {
    if (bundledIds.has(entry.id)) fail(file, `/agents/${i}/id duplicate "${entry.id}"`)
    bundledIds.add(entry.id)
    for (const key of ['source', 'status', 'version', 'createdAt', 'updatedAt', 'schemaVersion'] as const) {
      if ((entry as Record<string, unknown>)[key] !== undefined) {
        fail(file, `/agents/${i} must not include ${key}`)
      }
    }
  }
  for (const ref of teamReferencedAgentIds(team)) {
    if (ref.startsWith('builtin.')) continue
    if (!bundledIds.has(ref)) fail(file, `team references "${ref}" but agents[] has no entry with that id`)
  }
}

/** Rules the schema cannot express for team templates (aligned with @cairn/core validateAgentTeam). */
export function checkTeamPlugin(file: string, plugin: TeamPlugin, fail: FailFn): void {
  const team = plugin.team
  if (!team) {
    fail(file, '/team is required')
    return
  }
  if (!agentDraftHasText(team.name)) fail(file, '/team/name needs zh-CN or en-US text')
  if (!agentDraftHasText(team.description)) fail(file, '/team/description needs zh-CN or en-US text')
  if (team.members.includes(team.coordinator)) fail(file, '/team/members must not include coordinator')
  const seen = new Set<string>()
  team.members.forEach((member, index) => {
    if (seen.has(member)) fail(file, `/team/members/${index} duplicate member "${member}"`)
    seen.add(member)
  })
  checkTeamBundledAgents(file, team, plugin.agents, fail)
  const referenced = new Set([team.coordinator, ...team.members])
  if (team.pattern === 'review-loop') {
    const loop = team.reviewLoop
    if (!loop) fail(file, '/team/reviewLoop is required for review-loop pattern')
    else {
      for (const [path, agent] of [
        ['reviewLoop.maker', loop.maker],
        ['reviewLoop.checker', loop.checker],
      ] as const) {
        if (!referenced.has(agent)) fail(file, `/team/${path} must be coordinator or a member`)
      }
      if (loop.maker === loop.checker) fail(file, '/team/reviewLoop maker and checker must differ')
    }
  }
  if (team.pattern === 'pipeline') {
    const stages = team.pipeline ?? []
    if (stages.length === 0) fail(file, '/team/pipeline is required for pipeline pattern')
    else {
      const stageIds = new Set<string>()
      stages.forEach((stage, index) => {
        if (stageIds.has(stage.stage)) {
          fail(file, `/team/pipeline/${index}/stage duplicate stage id "${stage.stage}"`)
        }
        stageIds.add(stage.stage)
        if (!referenced.has(stage.agent)) {
          fail(file, `/team/pipeline/${index}/agent must be coordinator or a member`)
        }
        for (const dep of stage.dependsOn ?? []) {
          if (!stages.some((candidate) => candidate.stage === dep)) {
            fail(file, `/team/pipeline/${index}/dependsOn unknown stage "${dep}"`)
          }
        }
      })
    }
  }
}

/** Rules the schema cannot express: catalog policy plus Cairn refinements. */
export function checkProviderPlugin(file: string, plugin: ProviderPlugin, fail: FailFn): void {
  const providerIds = new Set<string>()
  for (const [i, p] of plugin.providers.entries()) {
    const at = `/providers/${i}`
    if (providerIds.has(p.id)) fail(file, `${at}/id duplicate provider id "${p.id}"`)
    providerIds.add(p.id)
    if (p.regions) {
      const regionIds = p.regions.map((r) => r.id)
      if (new Set(regionIds).size !== regionIds.length) fail(file, `${at}/regions duplicate region id`)
      if (!p.regions.some((r) => r.baseUrl === p.baseUrl)) {
        fail(file, `${at}/baseUrl must be one of the regions' baseUrl`)
      }
    }
    const local = p.category === 'local'
    for (const url of [p.baseUrl, ...(p.regions ?? []).map((r) => r.baseUrl)]) {
      if (!local && !url.startsWith('https://')) fail(file, `${at} hosted services must use https (${url})`)
    }
    if (p.requiresKey === false && !local) fail(file, `${at}/requiresKey only local services may be keyless`)
  }
}

/** Rules the schema cannot express for theme plugins. */
export function checkThemePlugin(file: string, plugin: ThemePlugin, fail: FailFn): void {
  const ids = new Set<string>()
  const forbidden = /[;{}\r\n]|\/\*|\*\/|@import|expression\s*\(|javascript:/i
  for (const [i, entry] of (plugin.themes ?? []).entries()) {
    const at = `/themes/${i}`
    if (ids.has(entry.id)) fail(file, `${at}/id duplicate theme id "${entry.id}"`)
    ids.add(entry.id)
    const hasSingle = entry.tokens !== undefined
    const hasDual = entry.light !== undefined || entry.dark !== undefined
    if (hasSingle && hasDual) {
      fail(file, `${at} must use either appearance+tokens or light+dark, not both`)
    } else if (hasSingle) {
      if (!entry.appearance) fail(file, `${at}/appearance is required for single-mode theme`)
    } else if (!entry.light || !entry.dark) {
      fail(file, `${at} must define either appearance+tokens or both light and dark tokens`)
    }
    for (const group of [entry.tokens, entry.light, entry.dark].filter(Boolean)) {
      for (const [k, v] of Object.entries(group!)) {
        if (!k.startsWith('--')) fail(file, `${at} token "${k}" must start with "--"`)
        if (k !== '--select-chevron' && (forbidden.test(v) || /url\s*\(/i.test(v))) {
          fail(file, `${at} token "${k}" has unsafe CSS value`)
        }
      }
    }
  }
}

export function checkCatalogFields(
  file: string,
  plugin: Record<string, unknown>,
  type: string,
  dir: string,
  fail: FailFn,
): void {
  const OFFICIAL_AUTHOR = 'Cairn'
  for (const field of ['type', 'version', 'source', 'author']) {
    if (plugin[field] === undefined) fail(file, `/${field} is required in this catalog`)
  }
  if (plugin.type !== undefined && plugin.type !== type) {
    fail(file, `/type must be "${type}" for files in ${dir}/`)
  }
  if (plugin.source === 'official' && plugin.author !== OFFICIAL_AUTHOR) {
    fail(file, `/author official plugins must use "${OFFICIAL_AUTHOR}"`)
  }
  if (
    plugin.source === 'third-party' &&
    typeof plugin.author === 'string' &&
    plugin.author.trim().toLowerCase() === OFFICIAL_AUTHOR.toLowerCase()
  ) {
    fail(file, `/author third-party plugins must name their own author, not "${OFFICIAL_AUTHOR}"`)
  }
}