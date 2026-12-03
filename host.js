/**
 * Prompt library: durable saved prompts, scoped to one workspace or to every
 * workspace, plus the agent tool that maintains them.
 *
 * The prompts live in this plugin row's own `prompts` volatile field, so the
 * agent tool can rewrite them through the profile configuration editor without
 * remounting the plugin, and the Web Client reads the same values through the
 * existing `settings.describe` Remote namespace. No extra Remote namespace or
 * HTTP route is registered.
 */
import { randomUUID } from 'node:crypto'
import Schema from '@deepseek-ai/schemastery'

/** Upper bounds keep the persisted configuration small enough to stay editable. */
const MAX_PROMPTS = 100
const MAX_TITLE = 120
const MAX_TEXT = 8000

/**
 * Where a picked prompt lands in the composer: at the live caret (the default,
 * replacing any selection), before the draft, or after it. Each prompt carries
 * its own position.
 */
const INSERTION_MODES = ['cursor', 'start', 'end']

const Prompt = Schema.object({
  id: Schema.string().required(),
  title: Schema.string().required(),
  text: Schema.string().required(),
  scope: Schema.union(['workspace', 'global']).default('workspace'),
  workspace: Schema.string().default(''),
  updatedAt: Schema.string().default(''),
  insertion: Schema.union(INSERTION_MODES).default('cursor'),
})

/**
 * The persisted prompt list. Marking the array volatile lets a save update this
 * running plugin in place: the Loader commits the new value into the reference
 * and emits `loader/volatile-update` instead of remounting the row.
 */
/**
 * The persisted prompt list plus the two feature switches. Marking a field
 * volatile lets a save update this running plugin in place: the Loader commits
 * the new value into the reference and emits `loader/volatile-update` instead
 * of remounting the row. The Web Client reads both the prompts and the
 * switches through `settings.describe` and hides the composer buttons whose
 * switch is off.
 */
export const Config = Schema.object({
  prompts: Schema.array(Prompt).default([]).volatile(),
  insertPrompt: Schema.boolean().default(true).volatile()
    .description('Show the insert-prompt bookmark button beside the composer and offer the /prompt command.'),
  optimizePrompt: Schema.boolean().default(true).volatile()
    .description('Show the prompt-optimization button beside the composer and accept /prompt-optimize runs.'),
})

export const inject = ['tools']

/** Read the current prompt list from the volatile configuration reference. */
function readPrompts(config) {
  const value = config.prompts
  if (Array.isArray(value)) return value
  if (value !== null && typeof value === 'object' && typeof value.get === 'function') {
    const current = value.get()
    return Array.isArray(current) ? current : []
  }
  return []
}

/** Read a volatile boolean switch from the configuration reference; absent means enabled. */
function readFlag(config, key) {
  const value = config[key]
  if (typeof value === 'boolean') return value
  if (value !== null && typeof value === 'object' && typeof value.get === 'function') {
    return value.get() !== false
  }
  return value !== false
}

/** Compare directory spellings after separator and trailing-slash normalization. */
function normalizePath(value) {
  return String(value ?? '').replace(/\\/g, '/').replace(/\/+$/, '')
}

/**
 * Resolve the workspace that owns this session. Membership in the registry's
 * session account is the same fact the picker uses, so Host and Client agree on
 * which workspace prompts are visible.
 * @returns the canonical workspace directory, or undefined outside a workspace.
 */
function workspaceOf(ctx, agent) {
  const session = agent?.session
  if (session === undefined) return undefined
  const registry = ctx.get('workspaceRegistry')
  if (registry === undefined) return undefined
  try {
    const owned = registry.list().find(workspace => workspace.sessionIds.includes(session.id))
    return owned?.path
  } catch {
    return undefined
  }
}

/** Whether one stored prompt is offered in the given workspace. */
function visibleIn(prompt, workspacePath, scope) {
  if (scope === 'global') return prompt.scope === 'global'
  if (scope === 'workspace') {
    return prompt.scope === 'workspace'
      && workspacePath !== undefined
      && normalizePath(prompt.workspace) === normalizePath(workspacePath)
  }
  return prompt.scope === 'global'
    || (prompt.scope === 'workspace'
      && workspacePath !== undefined
      && normalizePath(prompt.workspace) === normalizePath(workspacePath))
}

/** The prompts offered in one workspace, optionally limited to one scope. */
function selectPrompts(prompts, workspacePath, scope) {
  return prompts.filter(prompt => visibleIn(prompt, workspacePath, scope))
}

/** The insertion position one stored prompt carries; older rows default to the caret. */
function insertionOf(prompt) {
  return INSERTION_MODES.includes(prompt.insertion) ? prompt.insertion : 'cursor'
}

/** Detach one stored prompt for the tool result. */
function promptView(prompt) {
  return {
    id: prompt.id,
    title: prompt.title,
    text: prompt.text,
    scope: prompt.scope,
    workspace: prompt.workspace,
    insertion: insertionOf(prompt),
  }
}

/** Build the canonical tool value; only `list` carries every visible prompt body. */
function toolValue(action, workspacePath, total, extra) {
  return {
    action,
    workspace: workspacePath ?? '',
    total,
    ...extra,
  }
}

/** Persist the complete next list through the profile configuration editor. */
async function persistPrompts(ctx, prompts) {
  const editor = ctx.get('configEditor')
  if (editor === undefined || typeof editor.edit !== 'function') {
    throw new Error('Prompts cannot be saved because this deployment has no profile configuration editor.')
  }
  const entry = ctx.fiber?.entry
  if (entry === undefined) {
    throw new Error('Prompts cannot be saved because this plugin is not a profile row.')
  }
  await editor.edit(entry, current => ({ ...current, prompts }))
}

const PROMPT_VALUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    title: { type: 'string' },
    text: { type: 'string' },
    scope: { type: 'string', enum: ['workspace', 'global'] },
    workspace: { type: 'string' },
    insertion: { type: 'string', enum: INSERTION_MODES },
  },
}

const VALUE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['action', 'workspace', 'total'],
  properties: {
    action: { type: 'string', enum: ['list', 'save', 'delete'] },
    workspace: { type: 'string' },
    total: { type: 'integer' },
    prompts: { type: 'array', items: PROMPT_VALUE_SCHEMA },
    change: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'id', 'title'],
      properties: {
        kind: { type: 'string', enum: ['saved', 'deleted'] },
        id: { type: 'string' },
        title: { type: 'string' },
      },
    },
  },
}

const PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  required: ['action'],
  properties: {
    action: {
      type: 'string',
      enum: ['list', 'save', 'delete'],
      description: 'list reads saved prompts; save creates or replaces one; delete removes one.',
    },
    title: {
      type: 'string',
      description: `Prompt title shown in the picker. Required for save, and for delete when no id is given. At most ${MAX_TITLE} characters.`,
    },
    text: {
      type: 'string',
      description: `Prompt body inserted into the composer verbatim; required for save. At most ${MAX_TEXT} characters.`,
    },
    scope: {
      type: 'string',
      enum: ['workspace', 'global'],
      description: "Where the prompt is offered: 'workspace' (default) only in the current workspace, "
        + "'global' in every workspace. Also limits what list returns. When save names an id without scope, "
        + 'the prompt keeps the scope it already had.',
    },
    id: {
      type: 'string',
      description: 'Exact prompt id returned by list or save; when given, save replaces that prompt and delete removes it.',
    },
    insertion: {
      type: 'string',
      enum: INSERTION_MODES,
      description: "Where this prompt lands in the composer when picked: 'cursor' (default) at the caret, "
        + "'start' before the existing draft, or 'end' after it. Each prompt keeps its own position; when save "
        + 'replaces a prompt without naming one, that prompt keeps the position it already had.',
    },
  },
}

const DESCRIPTION =
  'Manage the user\'s saved prompts for the chat composer. The bookmark button beside the composer lets the '
  + 'user insert a saved prompt into the draft, so save reusable instructions here instead of repeating them. '
  + 'A workspace prompt appears only in the workspace where it was saved; a global prompt appears in every '
  + 'workspace. Each prompt also carries its own insertion position: at the caret (default), before the '
  + 'existing draft, or after it. Actions: list (returns every prompt visible in this workspace with its text), '
  + 'save (create, or replace the prompt with the same title in the same scope and workspace, or the prompt '
  + 'named by id), and delete. Prompts are stored in plain text in the profile configuration, so never save '
  + 'credentials.'

/** Validate raw model arguments; the registry forwards them without the defineTool wrapper. */
function parseInput(raw) {
  const input = raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  if (input.action !== 'list' && input.action !== 'save' && input.action !== 'delete') {
    throw new Error('action must be list, save, or delete.')
  }
  if (input.scope !== undefined && input.scope !== 'workspace' && input.scope !== 'global') {
    throw new Error('scope must be "workspace" or "global".')
  }
  if (input.title !== undefined && typeof input.title !== 'string') throw new Error('title must be a string.')
  if (input.text !== undefined && typeof input.text !== 'string') throw new Error('text must be a string.')
  if (input.id !== undefined && typeof input.id !== 'string') throw new Error('id must be a string.')
  if (input.insertion !== undefined && !INSERTION_MODES.includes(input.insertion)) {
    throw new Error(`insertion must be one of ${INSERTION_MODES.join(', ')}.`)
  }
  return input
}

/**
 * The slash command the composer optimization button dispatches through the
 * `commands.execute` Remote. The draft rides as the command's raw input, and
 * the settled result text is the optimized prompt the client writes back into
 * the composer. Naming it also offers `/prompt-optimize <draft>` in the slash
 * menu, so the same optimization is reachable without the button.
 */
const OPTIMIZE_COMMAND = 'prompt-optimize'

/** Output cap for one optimization call, independent of the conversation's cap. */
const OPTIMIZE_MAX_TOKENS = 4096

const OPTIMIZE_SYSTEM = `You rewrite rough prompt drafts into clear, effective instructions for an AI assistant.

Rules:
- Keep the draft's original language (Chinese stays Chinese, English stays English).
- Remove filler, hedging, and conversational or colloquial wording.
- State the task directly and unambiguously; make implicit goals and expected results explicit.
- Preserve every concrete requirement, constraint, name, and technical detail; add nothing new.
- Stay concise; structure the rewrite (task, details, expected result) only when the draft is complex.
- Output ONLY the rewritten prompt text: no preamble, no explanation, no quotes, no code fences.`

/**
 * The model route one optimization runs on: the session agent's current
 * selection first, then the deployment default, so a session that never made
 * a request still resolves.
 */
function resolveOptimizeRoute(ctx, agent) {
  try {
    const current = agent?.model?.current?.()
    if (current !== null && typeof current === 'object' && current.provider && current.model) {
      return { provider: current.provider, model: current.model }
    }
  } catch {
    // fall through to the deployment default
  }
  try {
    const fallback = ctx.get('agentDefaultModel')?.currentSelection?.()
    if (fallback !== null && typeof fallback === 'object' && fallback.provider && fallback.model) {
      return { provider: fallback.provider, model: fallback.model }
    }
  } catch {
    // no default route either
  }
  return undefined
}

/**
 * Stream one auxiliary optimization request and return the rewritten text.
 * The call is one-shot and never enters conversation history. Only a `stop`
 * finish is accepted: a truncated or failed stream must not replace the draft.
 */
async function runOptimization(ctx, route, text, signal) {
  let output = ''
  let finish
  for await (const chunk of ctx.llm.stream({
    provider: route.provider,
    model: route.model,
    system: OPTIMIZE_SYSTEM,
    messages: [{ role: 'user', content: [{ type: 'text', text }] }],
    maxTokens: OPTIMIZE_MAX_TOKENS,
    signal,
  })) {
    if (chunk.type === 'text-delta') output += chunk.text
    else if (chunk.type === 'finish') finish = chunk
  }
  if (finish === undefined) {
    throw new Error('The model stream ended without a finish chunk.')
  }
  if (finish.reason.kind === 'error' || finish.reason.kind === 'aborted') {
    const failure = finish.reason.failure
    throw new Error(failure?.message ?? `Prompt optimization failed (${finish.reason.kind}).`)
  }
  if (finish.reason.kind !== 'stop') {
    throw new Error(`Prompt optimization stopped early (${finish.reason.kind}); the draft was left unchanged.`)
  }
  const optimized = output.trim()
  if (optimized === '') throw new Error('The model returned an empty optimization.')
  return optimized
}

export function apply(ctx, config) {
  // This plugin owns its picker UI, so no generated settings page is needed for
  // the volatile prompt form. The values stay readable through settings.describe.
  ctx.inject(['settings'], (settingsCtx) => {
    settingsCtx.effect(
      () => settingsCtx.settings.configure({ auto: false }, ctx.fiber),
      'dsh-mm-prompt: no generated settings page',
    )
  })

  /**
   * The optimization command needs both the human-command registry (the only
   * client-callable Host entry point a plugin can add) and the LLM service.
   * Both stay optional: without them the prompt library keeps working and only
   * the optimization is absent. The handler re-checks the volatile switch, so
   * a typed `/prompt-optimize` respects the toggle even though the composer
   * button is already hidden.
   */
  ctx.inject(['commands', 'llm'], (optimizeCtx) => {
    optimizeCtx.effect(
      () => optimizeCtx.commands.register({
        name: OPTIMIZE_COMMAND,
        description: 'Optimize a prompt draft: remove colloquial wording and state the task clearly.',
        input: { hint: '<prompt draft>' },
        handler: async ({ agent, rawInput, signal }) => {
          if (!readFlag(config, 'optimizePrompt')) {
            return { kind: 'error', text: 'Prompt optimization is disabled in the dsh-mm-prompt settings.' }
          }
          const text = rawInput.trim()
          if (text === '') {
            return { kind: 'error', text: 'Nothing to optimize: the prompt draft is empty.' }
          }
          if (text.length > MAX_TEXT) {
            return { kind: 'error', text: `Prompt drafts longer than ${MAX_TEXT} characters cannot be optimized.` }
          }
          const route = resolveOptimizeRoute(optimizeCtx, agent)
          if (route === undefined) {
            return { kind: 'error', text: 'No model route is available for prompt optimization.' }
          }
          try {
            const optimized = await runOptimization(optimizeCtx, route, text, signal)
            return { kind: 'success', text: optimized }
          } catch (error) {
            return { kind: 'error', text: error instanceof Error ? error.message : String(error) }
          }
        },
      }),
      'dsh-mm-prompt: /prompt-optimize command',
    )
  })

  ctx.tools.register({
    name: 'dsh-mm-prompt',
    description: DESCRIPTION,
    parameters: PARAMETERS,
    output: {
      schema: VALUE_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    async execute(rawArgs, exec) {
      const args = parseInput(rawArgs)
      const workspacePath = workspaceOf(ctx, exec.agent)
      const stored = readPrompts(config)
      const action = args.action

      if (action === 'list') {
        const visible = selectPrompts(stored, workspacePath, args.scope)
        return toolValue('list', workspacePath, visible.length, { prompts: visible.map(promptView) })
      }

      if (action === 'save') {
        const title = (args.title ?? '').trim()
        const text = args.text ?? ''
        if (title === '') throw new Error('A saved prompt needs a non-empty title.')
        if (title.length > MAX_TITLE) throw new Error(`Prompt titles must be at most ${MAX_TITLE} characters.`)
        if (text.trim() === '') throw new Error('A saved prompt needs a non-empty text.')
        if (text.length > MAX_TEXT) throw new Error(`Prompt text must be at most ${MAX_TEXT} characters.`)

        // An id addresses one prompt the picker can show here; without an id,
        // the same title in the same scope and workspace is replaced.
        const existing = args.id === undefined
          ? undefined
          : stored.find(prompt => prompt.id === args.id && visibleIn(prompt, workspacePath))
        if (args.id !== undefined && existing === undefined) {
          throw new Error(`No saved prompt has id "${args.id}" in this workspace.`)
        }
        const scope = args.scope ?? existing?.scope ?? 'workspace'
        if (scope === 'workspace' && workspacePath === undefined) {
          throw new Error('This session is not accounted to a workspace, so a workspace prompt has nowhere to appear. '
            + 'Save it with scope "global", or open the session from a workspace.')
        }
        const workspace = scope === 'global'
          ? ''
          : (existing !== undefined && existing.scope === 'workspace' ? existing.workspace : workspacePath)
        const target = existing ?? stored.find(prompt => prompt.scope === scope
          && normalizePath(prompt.workspace) === normalizePath(workspace)
          && prompt.title.toLowerCase() === title.toLowerCase())
        const updatedAt = new Date().toISOString()
        // Each prompt owns its position; replacing one without naming a position
        // keeps the position it already had.
        const insertion = args.insertion ?? (target === undefined ? 'cursor' : insertionOf(target))
        const saved = target === undefined
          ? { id: randomUUID(), title, text, scope, workspace, updatedAt, insertion }
          : { ...target, title, text, scope, workspace, updatedAt, insertion }
        if (target === undefined && stored.length >= MAX_PROMPTS) {
          throw new Error(`At most ${MAX_PROMPTS} prompts can be saved; delete one first.`)
        }
        const next = target === undefined
          ? [...stored, saved]
          : stored.map(prompt => prompt.id === target.id ? saved : prompt)
        await persistPrompts(ctx, next)
        return toolValue('save', workspacePath, selectPrompts(next, workspacePath).length, {
          change: { kind: 'saved', id: saved.id, title: saved.title },
        })
      }

      // delete
      let target
      if (args.id !== undefined) {
        target = stored.find(prompt => prompt.id === args.id && visibleIn(prompt, workspacePath))
        if (target === undefined) throw new Error(`No saved prompt has id "${args.id}" in this workspace.`)
      } else {
        const title = (args.title ?? '').trim()
        const scope = args.scope ?? 'workspace'
        if (title === '') throw new Error('Deleting a prompt needs its exact title or id.')
        if (scope === 'workspace' && workspacePath === undefined) {
          throw new Error('This session is not accounted to a workspace, so it has no workspace prompt to delete.')
        }
        const workspace = scope === 'global' ? '' : workspacePath
        target = stored.find(prompt => prompt.scope === scope
          && normalizePath(prompt.workspace) === normalizePath(workspace)
          && prompt.title.toLowerCase() === title.toLowerCase())
        if (target === undefined) throw new Error(`No saved prompt titled "${title}" exists in that scope.`)
      }
      const next = stored.filter(prompt => prompt.id !== target.id)
      await persistPrompts(ctx, next)
      return toolValue('delete', workspacePath, selectPrompts(next, workspacePath).length, {
        change: { kind: 'deleted', id: target.id, title: target.title },
      })
    },
  })
}
