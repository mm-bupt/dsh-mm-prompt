# dsh-mm-prompt

A saved-prompt picker for the chat composer, maintained by the agent.

The package name, the profile row id, and the client module id are all `dsh-mm-prompt`; the settings namespace and the prompt tool share that row id.

## What it adds

- A round **bookmark** button (`aria-label: Insert a saved prompt`) at the right of the chat composer, before Send, plus the `/prompt` slash command.
- Both open **the same picker**: the composer's command popup. Its search field is focused, typing filters locally, `↑`/`↓` walk the rows, `Enter`/`Tab` accept, and `Esc`/`Shift+Tab` return to the composer. The button opens that popup directly through the command surface, so the two entry points cannot drift apart.
- Prompts are grouped into **This workspace** and **Global**, alphabetically.
- Choosing a prompt inserts it at **that prompt's own position** — the caret (default), the start of the composer, or its end — then the picker closes and the composer regains focus. At the caret an active selection is replaced; `/prompt` replaces its own token.
- An agent tool `dsh-mm-prompt` that lists, saves, and deletes prompts. Ask the agent to remember a prompt and it appears the next time the picker opens.
- A **prompt-optimization** button (sparkles) to the left of the bookmark button — see below.

## Languages

All UI copy — the bookmark button tooltip, the `/prompt` picker, and the Settings page — follows the language chosen in **Settings → General**:

| Language | | Language | |
|---|---|---|---|
| `zh` 中文 | full | `en` English | full |
| `ja` 日本語 | full | `es` Español | full |
| `fr` Français | full | `de` Deutsch | full |
| `ru` Русский | full | `pt` Português | full |

Switching the language re-renders the button, the picker, and the Settings page in place — no reload. Languages other than `zh`/`en` fall back to English per key, the same chain the Client locale service applies. The Plugins page description is localized per language under `locale/*.json` (`meta.title`, `meta.description`).

## Entry points

- **Bookmark button**: click it; the picker opens with the search field focused.
- **`/prompt`**: type it in the composer and press `Enter` or `Space`; the same picker opens. The `/prompt` token is consumed, so the command line never becomes a message.
- **Keyboard** (needs the companion `dsh-mm-keyboard` plugin): an `Alt+P` prefix chord, with the second key choosing the action — see below.

Typing in the picker filters on the prompt title and body (the collapsed body is what the shell searches), not on the composer text.

## Prompt optimization

The **sparkles** button at the left of the bookmark button rewrites the current composer draft with the session's own model: colloquial and filler wording is cut, and the task and expected result are stated explicitly, in the draft's original language. The same rewrite is reachable as the `/prompt-optimize <draft>` slash command and, with `dsh-mm-keyboard`, the `Alt+P` → `O` chord.

- The button is disabled while the composer is empty, submitting, or a rewrite is running; a spinning arc replaces the icon for the duration.
- The draft rides to the Host as the `/prompt-optimize` command input, the settled rewrite replaces the whole draft in one undo step, and the run renders as a persistent command node in the conversation, so a failure or a discarded result stays visible there.
- If the draft is edited while the model runs, the rewrite is **not** applied (the insertion is revision-guarded) — the button flashes the reason and the rewrite remains in the command node.

## Feature switches

The Settings page (Settings → Prompts) opens with a **Features** section holding two switches:

| Switch | When off |
|---|---|
| **Insert prompt** (`insertPrompt`) | The bookmark button disappears from the composer and `/prompt` leaves the command menu. |
| **Prompt optimization** (`optimizePrompt`) | The sparkles button disappears, and a typed `/prompt-optimize` is refused by the Host handler. |

Both default to on, are stored as volatile fields beside the prompt list, and apply in place — no reload.

## Keyboard shortcuts

When `dsh-mm-keyboard` is installed and enabled, this plugin registers one keymap module (shown as a `Prompts` / `提示词` group on **Settings → Keyboard**) with an `Alt+P` prefix:

| Chord | Action |
|---|---|
| `Alt+P` → `C` | **Open prompt settings** — the Settings → Prompts page opens as a modal panel; `Esc` or clicking the backdrop closes it. |
| `Alt+P` → `J` | **Insert a saved prompt** — opens the same picker as `/prompt` for the session the main view shows. |
| `Alt+P` → `O` | **Optimize the current prompt** — rewrites the main view's composer draft with the session model, exactly like the optimize button; an empty draft or the switched-off feature does nothing. |
| `Alt+P` → `1`…`9`, `0` | **Insert preset prompt 1–10** — inserts the Nth prompt of the picker's offer (workspace prompts first, then global, each alphabetically), honoring that prompt's own insertion position and focusing the composer. A missing Nth prompt does nothing. |

The actions work in the main window state (no dialog open) regardless of where the focus sits. Keep `Alt` held or release it after the prefix — both complete the chord. Like every keymap action, each binding can be changed, cleared, or reset on the Keyboard settings page, and the bindings are stored per browser (`dsh-mm-keyboard.v1` in `localStorage`). Without `dsh-mm-keyboard` nothing changes: the button, `/prompt`, and the Settings page keep working, and this plugin simply registers no shortcuts.

## Settings page

Open **Settings → Prompts** (`提示词` in Chinese), beside the General section. The page manages the feature switches (above) and the prompt list:

- **New prompt** opens an inline editor for the title, scope, workspace (when the scope is workspace), insertion position, and body.
- **Insert at** is per prompt: the editor lets it be the cursor position (default), the start of the composer, or its end, and every row shows the position it carries.
- **Edit** and **Delete** sit on every row; deleting asks for confirmation inline.
- The search field filters the title and body.
- Writes go through the shared settings form, so the namespace revision fences every change; a concurrent write surfaces an error instead of overwriting silently.

This page and the `dsh-mm-prompt` tool edit the same list. The picker reads the list when it opens, so a change made here appears the next time it opens.

## Insertion position

Each prompt carries its own position, set when it is created or edited, and decides where **that** prompt lands relative to what is already in the composer:

| Position | Result |
|---|---|
| `cursor` (default) | Inserted at the caret; an active selection is replaced. |
| `start` | Inserted before everything already in the composer. |
| `end` | Inserted after everything already in the composer. |

The position is stored on the prompt itself (`prompts[].insertion`) and read again every time the picker opens. Opening the picker by typing `/prompt` leaves only the token in the composer, so that entry point always ends up with the prompt text alone, whichever position the prompt carries.

## Scopes

| Scope | Where the prompt appears |
|---|---|
| `workspace` (default) | Only sessions accounted to the workspace chosen when the prompt was saved. |
| `global` | Every workspace. |

The tool resolves the current workspace from the session's workspace membership — the same account the picker reads — so both agree on which workspace prompts are visible. A conversation outside a workspace offers global prompts only.

## Tool

`dsh-mm-prompt` takes an `action`:

- `list` — returns every prompt visible in this workspace, with its text and its insertion position (optionally limited with `scope`).
- `save` — requires `title` and `text`; identifies the prompt by `id`, otherwise by the same `title` in the same `scope` and workspace, so saving the same title again replaces it. `insertion` sets that prompt's position; when it is omitted the prompt keeps the one it already had (a new prompt starts at the caret). With an `id` and no `scope`, the prompt keeps its current scope.
- `delete` — removes the prompt named by `id`, or by `title` in the given `scope`.

`save` and `delete` return the change and the new visible count; only `list` returns prompt bodies. Limits: at most 100 prompts, 120 characters per title, and 8000 characters per prompt body. Prompts are stored in plain text in the profile configuration, so they are not a place for secrets.

## Storage

Prompts — each with its own insertion position — live in this plugin row's `prompts` field in the profile's `cordis.patch.yml`, and the two feature switches live beside it as `insertPrompt` and `optimizePrompt`. These fields are volatile, so a save updates the running plugin without a restart. The Web Client reads the same values through the existing `settings.describe` Remote namespace and writes them through `settings.mutate`; no extra endpoint is registered. Optimization runs go through the Host `prompt-optimize` command (`commands.execute` Remote) and stream one auxiliary request through `ctx.llm` on the session's current model route, falling back to the deployment default model.

Turning the plugin off removes the buttons, the `/prompt` and `/prompt-optimize` commands, the settings section, and the tool. Saved prompts and their positions stay in the configuration, so turning it back on restores them.

## Install

Published on npm as [`dsh-mm-prompt`](https://www.npmjs.com/package/dsh-mm-prompt). Install it through the Harness **Plugins** > **Add plugin** flow with the package name `dsh-mm-prompt`, which fetches it from the npm registry.

To install from source instead, clone the repository — the repository root is the plugin package — and install its own dependencies once before linking the directory as a bundle:

```sh
git clone https://github.com/mm-bupt/dsh-mm-prompt.git
cd dsh-mm-prompt
pnpm install --node-linker=hoisted
```

Then install that directory as a bundle (for example with **Plugins** > **Add plugin**, or the `plugin_manager` tool). After the bundle is enabled, refresh the Harness page once so the browser loads the client module.

## Files

- `host.js` — the `dsh-mm-prompt` tool, the volatile configuration store (prompts, insertion positions, feature switches), and the `/prompt-optimize` command that runs the optimization request through `ctx.llm`.
- `client.js` — the composer buttons (optimize at the left, bookmark at the right), the `/prompt` command contribution, the `Alt+P` keymap module and its settings overlay, and the Settings page with the feature switches; both picker entry points open the command popup over one picker spec. Dictionaries for the eight shipped languages register into the Client locale service under the `promptLibrary` namespace.
- `locale/*.json` — localized plugin title and description for the Plugins page (`meta.*`), one file per language.
- `index.js` — compatibility re-export of `host.js` for a Harness process that resolved the package before an on-disk entry change.
- `cordis.patch.yml` — the bundle row (`id: dsh-mm-prompt`).

## Limitations

- Workspace prompts need a session accounted to a registered workspace; outside one, only global prompts are offered and the tool refuses `workspace` scope.
- The picker only inserts text. Create, edit, and delete prompts on the Settings page or through the `dsh-mm-prompt` tool.
- The picker reads prompts when it opens, so a change made by the agent appears the next time it opens.
- Prompt optimization needs the session's model route (or the deployment default) and spends one auxiliary model request per click; the result is text only, so reference chips in the draft are replaced by their text form.
- The `Alt+P` chords require `dsh-mm-keyboard`; the engine dispatches DOM keyboard events, so the chords apply to the Web client window (see the keyboard plugin's notes on desktop platforms).
