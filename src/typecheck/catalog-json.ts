/**
 * Typechecks committed catalog JSON against TypeScript definitions (npm run typecheck).
 * Published paths stay `index.json`, `agents/`, `plugins/`, `teams/`, and `themes/`.
 */
import type {
  AgentPluginFromJson,
  CatalogIndexFromJson,
  ProviderPluginFromJson,
  TeamPluginFromJson,
  ThemePluginFromJson,
} from './json-shapes.js'

import index from '../../index.json' with { type: 'json' }

import agentExplorer from '../../agents/agent-explorer.json' with { type: 'json' }
import agentPlanner from '../../agents/agent-planner.json' with { type: 'json' }
import agentReviewer from '../../agents/agent-reviewer.json' with { type: 'json' }
import agentTester from '../../agents/agent-tester.json' with { type: 'json' }
import agentWriter from '../../agents/agent-writer.json' with { type: 'json' }

import cerebras from '../../plugins/cerebras.json' with { type: 'json' }
import groq from '../../plugins/groq.json' with { type: 'json' }
import llamaCpp from '../../plugins/llama-cpp.json' with { type: 'json' }
import together from '../../plugins/together.json' with { type: 'json' }
import vllm from '../../plugins/vllm.json' with { type: 'json' }

import teamDocs from '../../teams/team-docs.json' with { type: 'json' }
import teamExploreBuild from '../../teams/team-explore-build.json' with { type: 'json' }
import teamPipeline from '../../teams/team-pipeline.json' with { type: 'json' }
import teamReviewLoop from '../../teams/team-review-loop.json' with { type: 'json' }

import prismOptical from '../../themes/prism-optical.json' with { type: 'json' }

import exampleAcme from '../../examples/acme.json' with { type: 'json' }

void (index satisfies CatalogIndexFromJson)
void (agentExplorer satisfies AgentPluginFromJson)
void (agentPlanner satisfies AgentPluginFromJson)
void (agentReviewer satisfies AgentPluginFromJson)
void (agentTester satisfies AgentPluginFromJson)
void (agentWriter satisfies AgentPluginFromJson)
void (cerebras satisfies ProviderPluginFromJson)
void (groq satisfies ProviderPluginFromJson)
void (llamaCpp satisfies ProviderPluginFromJson)
void (together satisfies ProviderPluginFromJson)
void (vllm satisfies ProviderPluginFromJson)
void (teamDocs satisfies TeamPluginFromJson)
void (teamExploreBuild satisfies TeamPluginFromJson)
void (teamPipeline satisfies TeamPluginFromJson)
void (teamReviewLoop satisfies TeamPluginFromJson)
void (prismOptical satisfies ThemePluginFromJson)
void (exampleAcme satisfies ProviderPluginFromJson)