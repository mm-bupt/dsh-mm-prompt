/**
 * Client half: one prompt picker shared by two entry points — the bookmark
 * button at the right of the composer and the client-owned `/prompt` command.
 * Both open the command popupSelect shell, so the focused search field, grouped
 * rows, arrow-key highlight, Enter/Tab acceptance, and Escape return are
 * identical whichever way the picker was opened.
 *
 * It also contributes the Settings page (Settings → Built-in plugins →
 * dsh-mm-prompt), which edits the same list through the shared settings form.
 * The picker reads this plugin's volatile prompt list through the existing
 * `settings.describe` Remote namespace; no extra endpoint is registered.
 */
window.__ModuleLoader__.load({
  id: 'dsh-mm-prompt',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Loader entry id and settings namespace of the Host row. */
    const ENTRY_ID = 'dsh-mm-prompt'
    const NS = 'promptLibrary'

    const EN = {
      tooltip: 'Insert a saved prompt',
      search: 'Search prompts',
      workspaceGroup: 'This workspace',
      globalGroup: 'Global',
      empty: 'No prompts saved yet.',
      noResults: 'No matching prompt.',
      commandLabel: 'Prompts',
      commandDescription: 'Insert a saved prompt',
      stale: 'This prompt is no longer loaded; open the picker again.',
      sessionGone: 'This conversation is no longer open.',
      pageTitle: 'Prompts',
      pageHint: 'These prompts appear in the composer /prompt picker and the bookmark button. Changes take effect the next time the picker opens. Prompts are stored in plain text in the profile configuration; do not store secrets.',
      add: 'New prompt',
      searchPlaceholder: 'Search title or body',
      insertionLabel: 'Insert at',
      insertionCursor: 'Cursor position',
      insertionStart: 'Start of the composer',
      insertionEnd: 'End of the composer',
      insertionHint: 'Where this prompt lands in the composer. The default is the cursor position.',
      insertBlocked: 'The composer did not accept the prompt; try again.',
      workspacePrompts: 'Workspace prompts',
      globalPrompts: 'Global prompts',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Delete this prompt?',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving…',
      titleLabel: 'Title',
      textLabel: 'Prompt body',
      scopeLabel: 'Scope',
      scopeWorkspace: 'Workspace',
      workspaceLabel: 'Workspace',
      workspacePlaceholder: 'Choose a workspace',
      noWorkspaces: 'No workspace is registered yet, so workspace prompts cannot be saved.',
      loadingWorkspaces: 'Loading workspaces…',
      workspacesUnavailable: 'Workspaces could not be loaded.',
      workspaceMissing: 'This workspace is no longer registered. Choose another one.',
      workspaceOrphan: 'workspace not registered',
      loadingConfig: 'Loading configuration…',
      unavailable: 'Configuration is unavailable.',
      readOnly: 'Configuration is read-only.',
      errTitle: 'A title is required.',
      errTitleLength: 'The title must be at most 120 characters.',
      errText: 'The prompt body is required.',
      errTextLength: 'The prompt body must be at most 8000 characters.',
      errWorkspace: 'Choose a workspace for a workspace prompt.',
      errDuplicate: 'A prompt with this title already exists in that scope and workspace.',
      errConflict: 'This prompt changed or was deleted elsewhere. Reopen it.',
      errLimit: 'At most 100 prompts can be saved.',
      errSave: 'Not saved — the configuration changed or was refused. Review the values and try again.',
      retry: 'Retry',
    }

    const ZH = {
      tooltip: '插入已保存的提示词',
      search: '搜索提示词',
      workspaceGroup: '当前工作区',
      globalGroup: '全局',
      empty: '还没有保存提示词。',
      noResults: '没有匹配的提示词。',
      commandLabel: '提示词',
      commandDescription: '插入已保存的提示词',
      stale: '这条提示词已不再加载，请重新打开选择。',
      sessionGone: '当前对话已关闭。',
      pageTitle: '提示词',
      pageHint: '这里的提示词会出现在输入框的 /prompt 选择器和书签按钮中，修改后下次打开选择器时生效。提示词以明文保存在配置档中，请勿存放密钥。',
      add: '新增提示词',
      searchPlaceholder: '搜索标题或正文',
      insertionLabel: '插入位置',
      insertionCursor: '光标位置',
      insertionStart: '输入区开头',
      insertionEnd: '输入区末尾',
      insertionHint: '这条提示词被选中时落在输入框的哪个位置，默认为光标当前位置。',
      insertBlocked: '输入框没有接受这段提示词，请重试。',
      workspacePrompts: '工作区提示词',
      globalPrompts: '全局提示词',
      edit: '编辑',
      delete: '删除',
      confirmDelete: '删除这条提示词？',
      cancel: '取消',
      save: '保存',
      saving: '保存中…',
      titleLabel: '标题',
      textLabel: '正文',
      scopeLabel: '作用域',
      scopeWorkspace: '工作区',
      workspaceLabel: '工作区',
      workspacePlaceholder: '选择工作区',
      noWorkspaces: '还没有注册工作区，暂时无法保存工作区提示词。',
      loadingWorkspaces: '正在读取工作区…',
      workspacesUnavailable: '无法读取工作区。',
      workspaceMissing: '该工作区已不存在，请重新选择。',
      workspaceOrphan: '工作区未注册',
      loadingConfig: '正在读取配置…',
      unavailable: '配置暂不可用。',
      readOnly: '当前配置为只读。',
      errTitle: '请填写标题。',
      errTitleLength: '标题最多 120 个字符。',
      errText: '请填写正文。',
      errTextLength: '正文最多 8000 个字符。',
      errWorkspace: '工作区提示词需要选择一个工作区。',
      errDuplicate: '该作用域和工作区下已有同名提示词。',
      errConflict: '这条提示词已被其他窗口修改或删除，请重新打开编辑。',
      errLimit: '最多保存 100 条提示词。',
      errSave: '未保存——配置已被修改或被拒绝，请检查后重试。',
      retry: '重试',
    }

    const CSS = `
.dsh-mm-prompt-button {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-specific-selector);
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-mm-prompt-button:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover-solid);
  }
}
.dsh-mm-prompt-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-mm-prompt-button:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dsh-mm-prompt-pageHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.dsh-mm-prompt-pageHeadText {
  min-width: 0;
}
.dsh-mm-prompt-pageTitle {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-pageHint {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-mm-prompt-search {
  flex: 1;
  min-width: 0;
  height: 34px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-mm-prompt-search::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-mm-prompt-search:focus-visible,
.dsh-mm-prompt-input:focus-visible,
.dsh-mm-prompt-textarea:focus-visible,
.dsh-mm-prompt-select:focus-visible {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
}
.dsh-mm-prompt-primary {
  flex: none;
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-state-business-tertiary);
  color: var(--dsw-alias-state-business-primary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-mm-prompt-primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-business-tertiary), var(--dsw-alias-state-business-primary) 6%);
  }
}
.dsh-mm-prompt-primary:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-mm-prompt-secondary {
  flex: none;
  height: 32px;
  padding: 0 14px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
@media (hover: hover) {
  .dsh-mm-prompt-secondary:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-mm-prompt-secondary:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-mm-prompt-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dsh-mm-prompt-groupTitle {
  padding: 10px 0 4px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: transparent;
}
.dsh-mm-prompt-rowMain {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-mm-prompt-rowTitle {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-rowMeta {
  overflow-wrap: anywhere;
  font-size: 11px;
  line-height: 16px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-mm-prompt-rowPreview {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-rowActions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
}
.dsh-mm-prompt-textButton {
  padding: 4px 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.dsh-mm-prompt-textButton:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-textButton:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-danger {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-mm-prompt-error {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
}
.dsh-mm-prompt-empty {
  padding: 24px 12px;
  text-align: center;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-mm-prompt-editor {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
}
.dsh-mm-prompt-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dsh-mm-prompt-label {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--dsw-alias-label-primary);
}
.dsh-mm-prompt-input,
.dsh-mm-prompt-select,
.dsh-mm-prompt-textarea {
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-mm-prompt-input,
.dsh-mm-prompt-select {
  height: 34px;
  padding: 0 12px;
}
.dsh-mm-prompt-textarea {
  min-height: 120px;
  padding: 8px 12px;
  resize: vertical;
  line-height: 1.5;
}
.dsh-mm-prompt-segmented {
  display: inline-flex;
  gap: 6px;
}
.dsh-mm-prompt-segment {
  height: 28px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: 999px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.dsh-mm-prompt-segment[aria-pressed="true"] {
  border-color: transparent;
  background: var(--dsw-alias-state-business-tertiary);
  color: var(--dsw-alias-state-business-primary);
}
@media (hover: hover) {
  .dsh-mm-prompt-segment:hover:not(:disabled):not([aria-pressed="true"]) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-mm-prompt-segment:disabled {
  opacity: 0.5;
  cursor: default;
}
.dsh-mm-prompt-editorActions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
`

    const normalizePath = value => String(value ?? '').replace(/\\/g, '/').replace(/\/+$/, '')

    const isStoredPrompt = value => value !== null && typeof value === 'object'
      && typeof value.id === 'string' && typeof value.title === 'string' && typeof value.text === 'string'
      && (value.scope === 'global' || value.scope === 'workspace')

    const offeredIn = (prompt, workspacePath) => prompt.scope === 'global'
      || (typeof workspacePath === 'string' && workspacePath !== ''
        && normalizePath(prompt.workspace) === normalizePath(workspacePath))

    /** The workspace a session is accounted to, from the same snapshot the button hook reads. */
    const workspacePathOf = (models, sessionId) => {
      if (models === undefined || models.list === undefined) return null
      const snapshot = models.list.getSnapshot()
      for (const workspace of snapshot.items) {
        if (workspace.sessionIds.includes(sessionId)) return workspace.path
      }
      return null
    }

    /** Where a picked prompt lands in the composer; matches the Host schema. */
    const INSERTION_MODES = ['cursor', 'start', 'end']
    const INSERTION_LABELS = { cursor: 'insertionCursor', start: 'insertionStart', end: 'insertionEnd' }
    const normalizeInsertion = value => INSERTION_MODES.includes(value) ? value : 'cursor'

    /** The insertion position one stored prompt carries; older rows default to the caret. */
    const insertionOf = prompt => normalizeInsertion(prompt.insertion)

    /** Context marker the bookmark button adds, so the pick knows the draft is not the trigger token. */
    const BUTTON_OPENED = 'dsh-mm-prompt-button'

    /** Read this plugin's stored prompt list through the settings namespace. */
    const loadPrompts = async (ctx) => {
      const response = await ctx.remote.settings.describe()
      if (!response.ok) throw new Error(response.error?.message ?? 'prompts could not be loaded')
      const namespace = response.value.namespaces.find(row => row.ns === ENTRY_ID)
      const stored = namespace !== undefined && Array.isArray(namespace.value?.prompts)
        ? namespace.value.prompts : []
      return stored.filter(isStoredPrompt)
    }

    /** Collapse whitespace and bound one row size; the shell searches this text. */
    const previewOf = (text, limit) => {
      const collapsed = text.replace(/\s+/g, ' ').trim()
      return collapsed.length > limit ? `${collapsed.slice(0, limit)}…` : collapsed
    }

    /** Same bounds the Host tool enforces. */
    const MAX_PROMPTS = 100
    const MAX_TITLE = 120
    const MAX_TEXT = 8000

    /** Local prompt identity; `crypto.randomUUID` is unavailable outside secure contexts. */
    const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

    return {
      inject: ['slots', 'locale', 'remote', 'remote.settings', 'commandUi', 'sessions', 'workspaces'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dsh-mm-prompt: dictionaries')

        const promptTexts = new Map()

        /**
         * The detect-coordinate span one prompt overwrites. The typed `/prompt`
         * entry leaves its token as the whole draft, so that path replaces the
         * token; the bookmark button keeps the draft and honours the prompt's own
         * position (caret, start, or end).
         * @param caret - the draft revision a splice must match, plus the live
         * selection span (which the open picker's search field may have cleared).
         * @param detectText - the draft in detect coordinates, or null when unavailable.
         * @param mode - the picked prompt's insertion position.
         * @param options.replaceToken - whether the whole draft is the trigger token.
         * @param options.openCaret - the selection captured when the button was clicked.
         * @returns the ordered [start, end) span to replace.
         */
        const insertionSpan = (caret, detectText, mode, options) => {
          const { replaceToken, openCaret } = options
          if (replaceToken) {
            return {
              start: 0,
              end: detectText === null ? caret.end : detectText.length,
              draftRev: caret.draftRev,
            }
          }
          if (mode === 'start') return { start: 0, end: 0, draftRev: caret.draftRev }
          if (mode === 'end') {
            const at = detectText === null ? caret.end : detectText.length
            return { start: at, end: at, draftRev: caret.draftRev }
          }
          // The picker's search field takes focus, so the live selection may be
          // gone by pick time; the click-time caret is what the user saw.
          if (openCaret !== undefined) {
            return { start: openCaret.start, end: openCaret.end, draftRev: caret.draftRev }
          }
          return caret
        }

        // One spec serves both entry points: the `/prompt` contribution and the
        // button's direct opening of the same popup shell.
        const promptSpec = {
          kind: 'popupSelect',
          searchMode: 'substring',
          searchLabels: () => ({
            placeholder: t('search'),
            empty: t('empty'),
            noResults: t('noResults'),
          }),
          options: async (session, signal) => {
            const stored = await loadPrompts(ctx)
            if (signal.aborted) return []
            const workspacePath = workspacePathOf(ctx.workspaces, session.sessionId)
            const visible = stored.filter(prompt => offeredIn(prompt, workspacePath))
            const byTitle = (left, right) => left.title.localeCompare(right.title)
            const groups = [
              {
                name: 'workspace',
                label: t('workspaceGroup'),
                rows: visible.filter(prompt => prompt.scope === 'workspace').sort(byTitle),
              },
              {
                name: 'global',
                label: t('globalGroup'),
                rows: visible.filter(prompt => prompt.scope === 'global').sort(byTitle),
              },
            ]
            const options = []
            for (const group of groups) {
              for (const prompt of group.rows) {
                promptTexts.set(prompt.id, { text: prompt.text, insertion: insertionOf(prompt) })
                options.push({
                  id: prompt.id,
                  label: prompt.title,
                  // The shell filters on label + detail, so the collapsed body
                  // makes full-text search work while the row stays one line.
                  detail: previewOf(prompt.text, 2000),
                  group: { name: group.name, label: group.label },
                })
              }
            }
            return options
          },
          onSelect: (option, context) => {
            const choice = promptTexts.get(option.id)
            if (choice === undefined) throw new Error(t('stale'))
            const sessionId = context?.sessionId
            const sessionScope = sessionId === undefined ? undefined : ctx.sessions.scope(sessionId)
            if (sessionScope === undefined) throw new Error(t('sessionGone'))
            const conversation = ctx.get('conversation')
            if (conversation === undefined) throw new Error(t('sessionGone'))
            const input = conversation.input.for(sessionScope)
            // A typed `/prompt` fills the whole draft, so the token is what the
            // prompt replaces; the button keeps whatever the user wrote.
            const openedByButton = context?.openedBy === BUTTON_OPENED
            const openCaret = openedByButton && context.caret !== null && typeof context.caret === 'object'
              ? context.caret : undefined
            const caret = input.actions.captureInsertion()
            const detectText = typeof input.projection?.detectText === 'string'
              ? input.projection.detectText : null
            const span = insertionSpan(caret, detectText, choice.insertion, {
              replaceToken: !openedByButton,
              openCaret,
            })
            // The shell consumes its trigger token afterwards and restores the
            // composer focus; the revision it guards against has already moved.
            if (!input.actions.insertText(choice.text, span)) throw new Error(t('insertBlocked'))
          },
        }

        ctx.effect(() => ctx.commandUi.register({
          name: 'prompt',
          label: () => t('commandLabel'),
          description: () => t('commandDescription'),
          available: () => true,
          ui: promptSpec,
        }), 'dsh-mm-prompt: /prompt command')

        const localeSubscribe = listener => ctx.locale.subscribe(listener)
        const localeSnapshot = () => ctx.locale.getSnapshot()
        const useLocale = () => React.useSyncExternalStore(localeSubscribe, localeSnapshot)
        const Style = () => h('style', { 'data-dsh-mm-prompt': '' }, CSS)

        const PromptIcon = () => h('svg', {
          width: 16,
          height: 16,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('path', { d: 'M6.6 4.6h10.8a1 1 0 0 1 1 1v14.1l-6.4-4.3-6.4 4.3V5.6a1 1 0 0 1 1-1z' }))

        /** Open the shared picker for one session, exactly as `/prompt` does. */
        const openPicker = (sessionId, insertion) => {
          const sessionScope = ctx.sessions.scope(sessionId)
          if (sessionScope === undefined) return
          let controller
          try {
            controller = ctx.commandUi.popupFor(sessionScope)
          } catch {
            return
          }
          if (controller === null || typeof controller !== 'object' || typeof controller.open !== 'function') return
          // The button inserted no `/prompt` token: a deliberately stale span
          // makes the shell's post-selection token consume a no-op, and the
          // context carries the click-time caret the pick must splice into.
          controller.open('prompt', promptSpec, {
            sessionId,
            openedBy: BUTTON_OPENED,
            caret: { start: insertion.start, end: insertion.end },
          }, {
            via: 'menu',
            span: { start: insertion.start, end: insertion.end, draftRev: -1 },
          })
        }

        function ComposerButton(props) {
          useLocale()
          const phase = props.useInput(state => state.phase)
          return h(React.Fragment, null,
            h(Style),
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-button',
              title: `${t('tooltip')} (/prompt)`,
              'aria-label': t('tooltip'),
              'aria-haspopup': 'dialog',
              disabled: phase !== 'plain',
              onClick: () => { openPicker(props.sessionId, props.inputActions.captureInsertion()) },
            }, h(PromptIcon)))
        }

        ctx.effect(() => ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: 'dsh-mm-prompt',
          order: 20,
          label: () => t('tooltip'),
        }, ComposerButton)), 'dsh-mm-prompt: composer button')

        // The Settings page reads and writes the namespace through the settings
        // Remote directly, so a client-side schema decode cannot leave it stuck
        // on a loading state; every outcome (loading, error, unavailable, ready)
        // is rendered explicitly.
        const workspaceSource = ctx.workspaces.list
        const workspaceSubscribe = listener => workspaceSource.subscribe(listener)
        const workspaceSnapshot = () => workspaceSource.getSnapshot()

        const workspaceTitleOf = (workspaces, path) => {
          const found = workspaces.find(workspace => normalizePath(workspace.path) === normalizePath(path))
          return found === undefined ? path : found.title
        }

        function PromptSettingsPage() {
          useLocale()
          const workspaceState = React.useSyncExternalStore(workspaceSubscribe, workspaceSnapshot)
          const workspaces = Array.isArray(workspaceState?.items) ? workspaceState.items : []
          const workspacesReady = workspaceState?.phase === 'ready'
          const workspacesFailed = workspaceState?.state === 'error'
          const [view, setView] = React.useState({
            status: 'loading',
            prompts: [],
            revision: undefined,
            writable: true,
            error: null,
          })
          const [editing, setEditing] = React.useState(null)
          const [confirming, setConfirming] = React.useState(null)
          const [saving, setSaving] = React.useState(false)
          const [error, setError] = React.useState(null)
          const [fieldErrors, setFieldErrors] = React.useState({})
          const [query, setQuery] = React.useState('')
          const [focusToken, setFocusToken] = React.useState(0)
          const titleRef = React.useRef(null)
          const confirmRef = React.useRef(null)
          const addRef = React.useRef(null)
          const searchRef = React.useRef(null)
          const wasEditing = React.useRef(false)
          const wasConfirming = React.useRef(null)

          const readRevision = async () => {
            try {
              const response = await ctx.remote.settings.describe()
              if (!response.ok) return undefined
              return response.value.namespaces.find(row => row.ns === ENTRY_ID)?.revision
            } catch {
              return undefined
            }
          }

          const refresh = async () => {
            try {
              const response = await ctx.remote.settings.describe()
              if (!response.ok) {
                setView({
                  status: 'error',
                  prompts: [],
                  revision: undefined,
                  writable: false,
                  error: response.error?.message ?? null,
                })
                return
              }
              const namespace = response.value.namespaces.find(row => row.ns === ENTRY_ID)
              if (namespace === undefined) {
                setView({
                  status: 'unavailable',
                  prompts: [],
                  revision: undefined,
                  writable: response.value.writable,
                  error: null,
                })
                return
              }
              setView({
                status: 'ready',
                prompts: Array.isArray(namespace.value?.prompts) ? namespace.value.prompts : [],
                revision: namespace.revision,
                writable: response.value.writable,
                error: null,
              })
            } catch (reason) {
              setView({
                status: 'error',
                prompts: [],
                revision: undefined,
                writable: false,
                error: reason instanceof Error ? reason.message : String(reason),
              })
            }
          }

          React.useEffect(() => { void refresh() }, [])
          React.useEffect(() => {
            let off = () => {}
            try {
              off = ctx.remote.$on('settings/document-updated', () => { void refresh() })
            } catch {
              return undefined
            }
            return off
          }, [])

          const raw = Array.isArray(view.prompts) ? view.prompts : []
          const stored = raw.filter(isStoredPrompt)
          const writable = view.status === 'ready' && view.writable
          const needle = query.trim().toLowerCase()
          const matching = stored.filter(prompt => needle === ''
            || prompt.title.toLowerCase().includes(needle)
            || prompt.text.toLowerCase().includes(needle))
          const byTitle = (left, right) => left.title.localeCompare(right.title)
          const workspaceRows = matching.filter(prompt => prompt.scope === 'workspace').sort(byTitle)
          const globalRows = matching.filter(prompt => prompt.scope === 'global').sort(byTitle)
          const knowsWorkspace = path => workspaces.some(workspace => normalizePath(workspace.path) === normalizePath(path))

          React.useEffect(() => {
            if (focusToken === 0 || titleRef.current === null) return
            titleRef.current.focus()
          }, [focusToken])

          React.useEffect(() => {
            if (confirming !== null && confirmRef.current !== null) confirmRef.current.focus()
          }, [confirming])

          React.useEffect(() => {
            if (editing === null && wasEditing.current && addRef.current !== null) addRef.current.focus()
            wasEditing.current = editing !== null
          }, [editing])

          React.useEffect(() => {
            if (wasConfirming.current !== null && confirming === null && searchRef.current !== null) searchRef.current.focus()
            wasConfirming.current = confirming
          }, [confirming])

          const update = patch => {
            setEditing(current => current === null ? current : { ...current, ...patch })
            setFieldErrors(current => {
              const next = { ...current }
              if ('title' in patch) delete next.title
              if ('text' in patch) delete next.text
              if ('scope' in patch || 'workspace' in patch) delete next.workspace
              return next
            })
          }

          const startAdd = () => {
            setError(null)
            setFieldErrors({})
            setConfirming(null)
            setEditing({
              id: null,
              title: '',
              text: '',
              scope: 'global',
              workspace: workspaces[0]?.path ?? '',
              insertion: 'cursor',
              revision: view.revision,
              updatedAt: '',
            })
            setFocusToken(token => token + 1)
          }

          const startEdit = prompt => {
            setError(null)
            setFieldErrors({})
            setConfirming(null)
            setEditing({
              id: prompt.id,
              title: prompt.title,
              text: prompt.text,
              scope: prompt.scope,
              workspace: prompt.workspace,
              insertion: insertionOf(prompt),
              revision: view.revision,
              updatedAt: prompt.updatedAt ?? '',
            })
            setFocusToken(token => token + 1)
          }

          const cancelEdit = () => {
            setEditing(null)
            setError(null)
            setFieldErrors({})
          }

          const validate = () => {
            const title = editing.title.trim()
            const errors = {}
            if (title === '') errors.title = t('errTitle')
            else if (title.length > MAX_TITLE) errors.title = t('errTitleLength')
            if (editing.text.trim() === '') errors.text = t('errText')
            else if (editing.text.length > MAX_TEXT) errors.text = t('errTextLength')
            if (editing.scope === 'workspace') {
              if (editing.workspace === '') errors.workspace = t('errWorkspace')
              else if (workspacesReady && !knowsWorkspace(editing.workspace)) errors.workspace = t('workspaceMissing')
            }
            if (editing.id === null) {
              const workspace = editing.scope === 'global' ? '' : editing.workspace
              if (stored.some(prompt => prompt.scope === editing.scope
                && normalizePath(prompt.workspace) === normalizePath(workspace)
                && prompt.title.toLowerCase() === title.toLowerCase())) {
                errors.title = t('errDuplicate')
              }
            }
            return errors
          }

          const write = async (next, revision) => {
            try {
              const response = await ctx.remote.settings.mutate(
                ENTRY_ID,
                [{ op: 'set', path: ['prompts'], value: next }],
                revision,
              )
              if (!response.ok) {
                return {
                  accepted: false,
                  conflict: response.error?.code === 'settings/conflict',
                  message: response.error?.message ?? null,
                }
              }
              const namespace = response.value
              setView(current => ({
                status: 'ready',
                prompts: Array.isArray(namespace?.value?.prompts) ? namespace.value.prompts : next,
                revision: namespace?.revision ?? current.revision,
                writable: current.writable,
                error: null,
              }))
              return { accepted: true, conflict: false, message: null }
            } catch (reason) {
              return {
                accepted: false,
                conflict: false,
                message: reason instanceof Error ? reason.message : String(reason),
              }
            }
          }

          const save = async () => {
            if (editing === null || saving) return
            const errors = validate()
            if (errors.title !== undefined || errors.text !== undefined || errors.workspace !== undefined) {
              setFieldErrors(errors)
              setError(null)
              return
            }
            if (editing.id === null && raw.length >= MAX_PROMPTS) {
              setError(t('errLimit'))
              return
            }
            const title = editing.title.trim()
            const text = editing.text
            const scope = editing.scope
            const workspace = scope === 'global' ? '' : editing.workspace
            const saved = {
              id: editing.id ?? newId(),
              title,
              text,
              scope,
              workspace,
              insertion: normalizeInsertion(editing.insertion),
              updatedAt: new Date().toISOString(),
            }
            if (editing.id !== null) {
              const current = raw.find(prompt => isStoredPrompt(prompt) && prompt.id === editing.id)
              if (current === undefined || (current.updatedAt ?? '') !== (editing.updatedAt ?? '')) {
                setError(t('errConflict'))
                void refresh()
                return
              }
            }
            const next = editing.id === null
              ? [...raw, saved]
              : raw.map(prompt => isStoredPrompt(prompt) && prompt.id === editing.id ? saved : prompt)
            setSaving(true)
            setError(null)
            setFieldErrors({})
            const result = await write(next, editing.revision)
            setSaving(false)
            if (result.accepted) {
              setEditing(null)
              setQuery('')
              return
            }
            if (result.conflict) {
              const revision = await readRevision()
              setEditing(current => current === null ? current : { ...current, revision })
              setError(t('errConflict'))
              return
            }
            setError(result.message ?? t('errSave'))
          }

          const remove = async id => {
            if (saving) return
            setSaving(true)
            setError(null)
            const next = raw.filter(prompt => !isStoredPrompt(prompt) || prompt.id !== id)
            const result = await write(next, view.revision)
            setSaving(false)
            setConfirming(null)
            if (!result.accepted) {
              if (result.conflict) void refresh()
              setError(result.conflict
                ? t('errConflict')
                : (result.message ?? t('errSave')))
            }
          }

          const row = prompt => {
            const confirmingThis = confirming === prompt.id
            return h('div', {
              key: prompt.id,
              className: 'dsh-mm-prompt-row',
              onKeyDown: event => {
                if (confirmingThis && event.key === 'Escape') {
                  event.stopPropagation()
                  setConfirming(null)
                }
              },
            },
            h('div', { className: 'dsh-mm-prompt-rowMain' },
              h('div', { className: 'dsh-mm-prompt-rowTitle' }, prompt.title),
              confirmingThis
                ? h('div', { className: 'dsh-mm-prompt-rowMeta' }, t('confirmDelete'))
                : h(React.Fragment, null,
                  h('div', { className: 'dsh-mm-prompt-rowMeta' },
                    prompt.scope === 'global'
                      ? t('globalGroup')
                      : `${t('scopeWorkspace')} · ${workspaceTitleOf(workspaces, prompt.workspace)}`
                        + (knowsWorkspace(prompt.workspace) ? '' : ` · ${t('workspaceOrphan')}`),
                    ` · ${t('insertionLabel')}: ${t(INSERTION_LABELS[insertionOf(prompt)])}`),
                  h('div', { className: 'dsh-mm-prompt-rowPreview' }, previewOf(prompt.text, 180)))),
            h('div', { className: 'dsh-mm-prompt-rowActions' },
              confirmingThis
                ? [
                  h('button', {
                    key: 'yes',
                    ref: confirmRef,
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton dsh-mm-prompt-danger',
                    disabled: saving || !writable,
                    onClick: () => { void remove(prompt.id) },
                  }, t('delete')),
                  h('button', {
                    key: 'no',
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton',
                    disabled: saving,
                    onClick: () => { setConfirming(null) },
                  }, t('cancel')),
                ]
                : [
                  h('button', {
                    key: 'edit',
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton',
                    disabled: saving || !writable,
                    onClick: () => { startEdit(prompt) },
                  }, t('edit')),
                  h('button', {
                    key: 'delete',
                    type: 'button',
                    className: 'dsh-mm-prompt-textButton dsh-mm-prompt-danger',
                    disabled: saving || !writable,
                    onClick: () => { setConfirming(prompt.id) },
                  }, t('delete')),
                ]))
          }

          const group = (label, rows) => rows.length === 0 ? null : h('div', { className: 'dsh-mm-prompt-group' },
            h('div', { className: 'dsh-mm-prompt-groupTitle' }, `${label} (${rows.length})`),
            rows.map(row))

          const fieldError = (key, id) => fieldErrors[key] === undefined
            ? null
            : h('div', { className: 'dsh-mm-prompt-error', id }, fieldErrors[key])

          // The editor subtrees are built lazily: `editing` is null whenever the
          // list view is shown, so dereferencing it here would throw on the
          // first render and the slot boundary would replace the page with an
          // empty node (a white page).
          const scopeField = () => h('div', { className: 'dsh-mm-prompt-field' },
            h('span', { className: 'dsh-mm-prompt-label', id: 'dsh-mm-prompt-scope-label' }, t('scopeLabel')),
            h('div', {
              className: 'dsh-mm-prompt-segmented',
              role: 'group',
              'aria-labelledby': 'dsh-mm-prompt-scope-label',
            },
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-segment',
              'aria-pressed': editing.scope === 'global',
              disabled: saving,
              onClick: () => { update({ scope: 'global' }) },
            }, t('globalGroup')),
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-segment',
              'aria-pressed': editing.scope === 'workspace',
              disabled: saving || !workspacesReady || workspaces.length === 0,
              onClick: () => {
                update({
                  scope: 'workspace',
                  workspace: editing.workspace === '' ? (workspaces[0]?.path ?? '') : editing.workspace,
                })
              },
            }, t('scopeWorkspace'))))

          const workspaceField = () => editing.scope !== 'workspace' ? null : h('div', { className: 'dsh-mm-prompt-field' },
            h('label', { className: 'dsh-mm-prompt-label', htmlFor: 'dsh-mm-prompt-workspace' }, t('workspaceLabel')),
            h('select', {
              id: 'dsh-mm-prompt-workspace',
              className: 'dsh-mm-prompt-select',
              value: editing.workspace,
              disabled: saving || !workspacesReady || workspaces.length === 0,
              'aria-invalid': fieldErrors.workspace !== undefined ? true : undefined,
              'aria-describedby': fieldErrors.workspace !== undefined ? 'dsh-mm-prompt-workspace-error' : undefined,
              onChange: event => { update({ workspace: event.target.value }) },
            },
            h('option', { value: '' }, t('workspacePlaceholder')),
            editing.workspace !== '' && !knowsWorkspace(editing.workspace)
              ? h('option', { value: editing.workspace }, `${editing.workspace} · ${t('workspaceOrphan')}`)
              : null,
            workspaces.map(workspace => h('option', {
              key: workspace.workspaceId,
              value: workspace.path,
            }, workspace.title))),
            workspacesFailed
              ? h('div', { className: 'dsh-mm-prompt-error' }, t('workspacesUnavailable'))
              : !workspacesReady
                ? h('div', { className: 'dsh-mm-prompt-pageHint' }, t('loadingWorkspaces'))
                : workspaces.length === 0
                  ? h('div', { className: 'dsh-mm-prompt-pageHint' }, t('noWorkspaces'))
                  : null,
            fieldError('workspace', 'dsh-mm-prompt-workspace-error'))

          // Each prompt carries its own position; the editor offers it beside the
          // scope so a saved prompt can be retargeted later.
          const insertionField = () => h('div', { className: 'dsh-mm-prompt-field' },
            h('span', {
              className: 'dsh-mm-prompt-label',
              id: 'dsh-mm-prompt-insertion-label',
            }, t('insertionLabel')),
            h('div', {
              className: 'dsh-mm-prompt-segmented',
              role: 'group',
              'aria-labelledby': 'dsh-mm-prompt-insertion-label',
            },
            INSERTION_MODES.map(mode => h('button', {
              key: mode,
              type: 'button',
              className: 'dsh-mm-prompt-segment',
              'aria-pressed': normalizeInsertion(editing.insertion) === mode,
              disabled: saving,
              onClick: () => { update({ insertion: mode }) },
            }, t(INSERTION_LABELS[mode])))),
            h('p', { className: 'dsh-mm-prompt-pageHint' }, t('insertionHint')))

          const editor = editing === null ? null : h('div', {
            className: 'dsh-mm-prompt-editor',
            onKeyDown: event => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                cancelEdit()
              }
            },
          },
          h('div', { className: 'dsh-mm-prompt-field' },
            h('label', { className: 'dsh-mm-prompt-label', htmlFor: 'dsh-mm-prompt-title' }, t('titleLabel')),
            h('input', {
              id: 'dsh-mm-prompt-title',
              ref: titleRef,
              className: 'dsh-mm-prompt-input',
              value: editing.title,
              disabled: saving,
              maxLength: MAX_TITLE,
              placeholder: t('titleLabel'),
              'aria-invalid': fieldErrors.title !== undefined ? true : undefined,
              'aria-describedby': fieldErrors.title !== undefined ? 'dsh-mm-prompt-title-error' : undefined,
              onChange: event => { update({ title: event.target.value }) },
            }),
            fieldError('title', 'dsh-mm-prompt-title-error')),
          scopeField(),
          workspaceField(),
          insertionField(),
          h('div', { className: 'dsh-mm-prompt-field' },
            h('label', { className: 'dsh-mm-prompt-label', htmlFor: 'dsh-mm-prompt-body' }, t('textLabel')),
            h('textarea', {
              id: 'dsh-mm-prompt-body',
              className: 'dsh-mm-prompt-textarea',
              rows: 6,
              value: editing.text,
              disabled: saving,
              maxLength: MAX_TEXT,
              'aria-invalid': fieldErrors.text !== undefined ? true : undefined,
              'aria-describedby': fieldErrors.text !== undefined ? 'dsh-mm-prompt-text-error' : undefined,
              onChange: event => { update({ text: event.target.value }) },
            }),
            fieldError('text', 'dsh-mm-prompt-text-error')),
          error === null ? null : h('div', { className: 'dsh-mm-prompt-error', role: 'alert' }, error),
          h('div', { className: 'dsh-mm-prompt-editorActions' },
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-secondary',
              disabled: saving,
              onClick: cancelEdit,
            }, t('cancel')),
            h('button', {
              type: 'button',
              className: 'dsh-mm-prompt-primary',
              disabled: saving || !writable,
              onClick: () => { void save() },
            }, saving ? t('saving') : t('save'))))

          const head = h('div', { className: 'dsh-mm-prompt-pageHead' },
            h('div', { className: 'dsh-mm-prompt-pageHeadText' },
              h('h2', { className: 'dsh-mm-prompt-pageTitle' }, t('pageTitle')),
              h('p', { className: 'dsh-mm-prompt-pageHint' }, t('pageHint'))),
            editing === null
              ? h('button', {
                ref: addRef,
                type: 'button',
                className: 'dsh-mm-prompt-primary',
                disabled: saving || !writable,
                onClick: startAdd,
              }, t('add'))
              : null)

          if (view.status === 'loading') {
            return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head,
              h('div', { className: 'dsh-mm-prompt-empty' }, t('loadingConfig')))
          }
          if (view.status === 'unavailable') {
            return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head,
              h('div', { className: 'dsh-mm-prompt-empty' }, t('unavailable')))
          }
          if (view.status === 'error') {
            return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head,
              h('div', { className: 'dsh-mm-prompt-empty' },
                h('div', null, view.error ?? t('unavailable')),
                h('button', {
                  type: 'button',
                  className: 'dsh-mm-prompt-secondary',
                  onClick: () => {
                    setView(current => ({ ...current, status: 'loading' }))
                    void refresh()
                  },
                }, t('retry'))))
          }

          const body = editing !== null
            ? editor
            : h(React.Fragment, null,
              h('div', { className: 'dsh-mm-prompt-toolbar' },
                h('input', {
                  ref: searchRef,
                  className: 'dsh-mm-prompt-search',
                  type: 'search',
                  value: query,
                  placeholder: t('searchPlaceholder'),
                  'aria-label': t('searchPlaceholder'),
                  onChange: event => { setQuery(event.target.value) },
                })),
              !writable ? h('div', { className: 'dsh-mm-prompt-pageHint' }, t('readOnly')) : null,
              error === null ? null : h('div', { className: 'dsh-mm-prompt-error', role: 'alert' }, error),
              matching.length === 0
                ? h('div', { className: 'dsh-mm-prompt-empty' }, needle === '' ? t('empty') : t('noResults'))
                : h(React.Fragment, null,
                  group(t('workspacePrompts'), workspaceRows),
                  group(t('globalPrompts'), globalRows)))

          return h('div', { className: 'dsh-mm-prompt-page' }, h(Style), head, body)
        }

        // A first-class Settings section beside General, so prompt CRUD does
        // not hide behind the Built-in plugins inventory tab.
        ctx.effect(() => ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'dsh-mm-prompt',
          order: 5,
          label: () => t('pageTitle'),
          locale: NS,
        }, PromptSettingsPage)), 'dsh-mm-prompt: settings section')
      },
    }
  },
})
