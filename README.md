# dsh-workspace-bot

English · [简体中文](./README.zh-CN.md)

Workspace-bound Bot shortcuts and per-session settings plugin for DeepSeek Harness (DSH). No external gateway required—it builds directly on native DSH sessions and models, letting you save reusable presets of workspace, model, reasoning effort, permission policy, and role instructions and launch them from the sidebar.

Tested with DeepSeek Harness Desktop and Web (`0.2.2-rc.5`). Works on Windows and macOS with built-in English and Chinese UI locales.

## Preview

### Sidebar Bot Shortcuts & Active Bot Session
![Sidebar Bot shortcuts and active Bot session](./assets/preview-sidebar.png)

### Bots Management Panel
![Bots management panel](./assets/preview-settings.png)

### Session Role Snapshot & Per-Session Model Switcher
![Session role snapshot and per-session model switcher](./assets/preview-session-model.png)

## Features

- **Workspace-bound Bot presets**: Configure each Bot with a bound workspace, default model, reasoning effort, permission policy, role prompt, and custom avatar color or uploaded square image.
- **Sidebar shortcuts and session row badges**: Pin a Bot in the sidebar above workspaces to launch a new Bot session in one click, and choose where its avatar appears on workspace session rows (`Right`, `Left`, or `Off`).
- **Resume or start fresh from the Bots panel**: In **Bots**, open a Bot's latest session from the list or click **+ New session** in the editor to start a new one.
- **Real-time session Bot switching and one-click detach**: Click the Bot trigger in the conversation header or empty session options to open a grouped Bot list (current workspace first, other workspaces labeled) and switch the active Bot preset (role prompt, model, reasoning effort, permissions, and avatar) in real time, or click the external `×` button to detach the Bot while keeping the session's current model and permissions.
- **Persist unpinned sidebar plugins**: Optionally remember plugins unpinned into **More** so their hidden state is restored after restarting DSH.

## Installation

> **DSH Desktop note**: Running `dsh plugin --profile web add ...` in a terminal installs into `profiles/web`, which is separate from the Desktop app profile. For **DSH Desktop**, use **Option 1 (In-app Plugins panel)** below. After any install or upgrade, restart DSH so the host side reloads.

### Option 1: In-app Plugins panel (Recommended for Desktop & Web)

1. Open **Plugins -> Add Plugin** inside DeepSeek Harness.
2. Enter one of the following:
   - The npm package name `dsh-workspace-bot` (once published to npm), or
   - A GitHub Release tarball URL (`https://github.com/jmyuwj/dsh-workspace-bot/releases/download/v0.3.0/dsh-workspace-bot-0.3.0.tgz`), or
   - A local `.tgz` package built from source.
3. Click **Install**, enable the plugin, and restart DSH.

### Option 2: GitHub Release prebuilt tarball (CLI, no build required)

Download or install directly from a GitHub Release `.tgz` asset (replace `web` with your target profile name):

```bash
dsh plugin --profile web add https://github.com/jmyuwj/dsh-workspace-bot/releases/download/v0.3.0/dsh-workspace-bot-0.3.0.tgz
```

### Option 3: Direct from GitHub repository (CLI)

This repository includes prebuilt `dist/client.js`, so you can install the latest `main` branch directly:

```bash
dsh plugin --profile web add github:jmyuwj/dsh-workspace-bot
```

### Option 4: Ask a DSH Agent to install it

Paste the following prompt into any DSH session with terminal access (replace `web` with your profile name, or use the in-app Plugins panel on Desktop):

```text
Install the dsh-workspace-bot plugin for DeepSeek Harness:
1. Run: dsh plugin --profile web add https://github.com/jmyuwj/dsh-workspace-bot/releases/download/v0.3.0/dsh-workspace-bot-0.3.0.tgz
2. Verify workspace-bot appears in the profile configuration.
3. Remind me to restart DSH and hard-refresh the browser (Ctrl+Shift+R / Cmd+Shift+R).
```

### Option 5: npm / DSH Plugin Market or build from source

Once published to npm (or listed in `awesome-dsh-plugin` / DSH Plugin Market):

```bash
dsh plugin --profile web add dsh-workspace-bot@latest
```

To pack locally from source instead:

```bash
git clone https://github.com/jmyuwj/dsh-workspace-bot.git
cd dsh-workspace-bot
npm ci
npm run build
npm pack
```

This generates `dsh-workspace-bot-0.3.0.tgz`, which can be installed via **Plugins -> Add Plugin** or `dsh plugin --profile web add ./dsh-workspace-bot-0.3.0.tgz`.

## Usage

1. **Create and manage Bots**: Open **Bots** in the sidebar (or **More -> Bots**) to create, reorder, edit, or delete Bots with their workspace, default model, reasoning effort, permission, role instructions, and avatar.
2. **Launch from sidebar shortcuts**: Enable **Pin this Bot in the sidebar** to pin a Bot above workspaces; clicking a pinned Bot starts a new session with its preset workspace, model, permissions, and role.
3. **Resume or create from the Bots panel**: Click the launch icon on a Bot row in **Configured Bots** to resume its latest session in the bound workspace, or click **+ New session** in the editor to start a fresh one. Existing sessions remain accessible in the DSH workspace session list even after a Bot is deleted.
4. **Switch or remove a Bot in any session**: Click the Bot name (or **Select Bot** on an unbound session) in the conversation header or empty session options to switch to any configured Bot in real time; click the external `×` button to detach the current Bot without resetting the session's model or permissions.

> Note: Role and avatar updates sync to existing sessions immediately; workspace, default model, and permission changes apply to newly created sessions.

## Development

```bash
npm ci
npm run build   # Bundle dist/client.js with esbuild
npm run check   # Syntax-check index.js, src/protocol.js, and dist/client.js
npm pack        # Pack an installable .tgz archive
```

## Data Storage

- **Bot definitions**: Saved to the active DSH profile via the DSH Config Editor under plugin ID `workspace-bot`.
- **Session links and role snapshots**: Stored via DSH Storage Domain in the `workspace_bot` domain.
- **Model, reasoning effort, and permissions**: Stored on the native DSH session itself.
- **Sidebar UI preferences**: Session row avatar placement and remembered unpinned plugins are stored in browser `localStorage`.

## License

[MIT](./LICENSE)
