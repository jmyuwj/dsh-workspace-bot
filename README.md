# dsh-workspace-bot

简体中文 · [English](./README.en.md)

DeepSeek Harness（DSH）工作区 Bot 插件。无需外部网关，直接复用 DSH 原生会话与模型能力，将常用的工作区、模型、推理档位、权限策略与固定职责保存为 Bot 预设，并在侧栏一键恢复或新建会话。

适配 DeepSeek Harness Desktop 与 Web（测试版本 `0.2.2-rc.5`），支持 Windows 与 macOS，内置中英文界面。

## 界面预览

### 侧栏 Bot 快捷入口与当前 Bot 会话
![侧栏 Bot 快捷入口与当前 Bot 会话](./assets/preview-sidebar.png)

### Bots 管理面板
![Bots 管理面板](./assets/preview-settings.png)

### 会话职责快照与单会话模型切换
![会话职责快照与单会话模型切换](./assets/preview-session-model.png)

## 功能特性

- **工作区绑定 Bot 预设**：为每个 Bot 指定绑定工作区、默认模型、推理档位、权限策略与固定职责提示词，支持自定义图标颜色或上传方图头像。
- **侧栏常驻快捷入口与头像徽章**：开启侧栏常驻展示后，可在工作区上方一键新建该 Bot 的会话，并支持配置工作区会话行中的头像位置（右侧 / 左侧 / 关闭）。
- **管理页复用或新建会话**：在 **Bots** 管理页既可点击列表右侧按钮恢复该 Bot 的最近会话，也可在编辑区点击 **+ 新建会话** 开启全新会话。
- **会话层实时切换 Bot 与外置一键移除**：在会话标题旁或空白会话选项中点击当前 Bot 名称（未绑定会话显示 **选择 Bot**），可展开按工作区分组的 Bot 列表并实时替换当前会话的职责提示词、模型与推理档位、权限策略与头像；点击外置 `×` 按钮可一键移除当前会话 Bot（保留当前会话模型与权限不变）。
- **侧栏插件收起状态记忆**：可选开启记忆通过图钉收进更多的侧栏插件，重启 DSH 后保持隐藏状态。

## 安装方式

> **DSH 桌面端提示**：在终端执行 `dsh plugin --profile web add ...` 会安装到 `profiles/web`，与桌面端使用的 profile 相互独立，不会出现在桌面应用中。**DSH 桌面端请优先使用方式一（应用内插件页）**。无论哪种方式，安装或升级后均需重启 DSH 使宿主侧生效。

### 方式一：应用内插件页直装（Desktop 与 Web 通用，推荐）

1. 打开 DSH 的 **插件 -> 添加插件**。
2. 任选以下一种来源填写或选择：
   - npm 包名 `dsh-workspace-bot`（发布到 npm 后可用）；
   - GitHub Release 预构建 `.tgz` 下载链接（`https://github.com/jmyuwj/dsh-workspace-bot/releases/download/v0.3.0/dsh-workspace-bot-0.3.0.tgz`）；
   - 本地打包生成的 `.tgz` 文件。
3. 点击 **安装** 并启用，重启 DSH 即可。

### 方式二：GitHub Release 预构建包命令行安装（免本地构建）

将命令中的 `web` 替换为实际使用的 profile 名称：

```bash
dsh plugin --profile web add https://github.com/jmyuwj/dsh-workspace-bot/releases/download/v0.3.0/dsh-workspace-bot-0.3.0.tgz
```

### 方式三：GitHub 仓库直装（命令行）

本仓库已包含预构建的 `dist/client.js`，可直接从 `main` 分支安装最新代码：

```bash
dsh plugin --profile web add github:jmyuwj/dsh-workspace-bot
```

### 方式四：发提示词让 DSH Agent 自动安装

复制以下提示词发给任意有终端权限的 DSH 会话（按实际 profile 名称替换 `web`；桌面端请走方式一）：

```text
帮我安装 DeepSeek Harness 插件 dsh-workspace-bot：
1. 执行：dsh plugin --profile web add https://github.com/jmyuwj/dsh-workspace-bot/releases/download/v0.3.0/dsh-workspace-bot-0.3.0.tgz
2. 检查配置中已包含 workspace-bot
3. 完成后提醒我重启 DSH 并硬刷新浏览器（Ctrl+Shift+R / Cmd+Shift+R）
```

### 方式五：npm / 插件市场安装，或本地源码打包

发布到 npm（或通过 `awesome-dsh-plugin` 收录至 DSH 插件市场）后，可直接在插件市场搜索安装或执行：

```bash
dsh plugin --profile web add dsh-workspace-bot@latest
```

如需从源码自行打包安装：

```bash
git clone https://github.com/jmyuwj/dsh-workspace-bot.git
cd dsh-workspace-bot
npm ci
npm run build
npm pack
```

执行后会在根目录生成 `dsh-workspace-bot-0.3.0.tgz`，可通过 **插件 -> 添加插件** 安装，或执行 `dsh plugin --profile web add ./dsh-workspace-bot-0.3.0.tgz`。

## 使用说明

1. **创建与管理 Bot**：从侧栏点击 **Bots**（或 **更多 -> Bots**）进入管理界面，新建 Bot 并配置名称、绑定工作区、默认模型、推理档位、权限、固定职责和头像；支持调整排序与删除。
2. **侧栏快捷新建会话**：开启 **侧栏常驻展示该 Bot** 后，该 Bot 会固定在侧栏工作区上方；点击常驻入口即可按其预设快速新建会话。
3. **管理页恢复最近会话或新建**：在 **已配置 Bot** 列表点击右侧打开图标可恢复该 Bot 在绑定工作区内的最近会话，点击编辑区 **+ 新建会话** 则新建独立会话；删除 Bot 后，历史会话仍保留在 DSH 工作区会话列表中可正常打开。
4. **会话层实时切换与移除 Bot**：在会话标题旁（或空白会话选项中）点击 Bot 名称或 **选择 Bot**，即可展开列表实时替换当前会话 Bot 并立即应用其职责、模型与权限；点击右侧外置 `×` 按钮可一键移除当前会话 Bot，同时保留当前会话的模型与权限不变。

> 说明：修改 Bot 的职责与头像会实时同步到已有会话；修改工作区、默认模型与权限仅对新建会话生效。

## 开发与校验

```bash
npm ci
npm run build   # 使用 esbuild 构建 dist/client.js
npm run check   # 语法检查 index.js、src/protocol.js 与 dist/client.js
npm pack        # 生成可安装的 .tgz 插件包
```

## 数据存储

- **Bot 配置列表**：通过 DSH Config Editor 写入当前 profile 的配置中（插件 ID 为 `workspace-bot`）。
- **会话关联与职责快照**：通过 DSH Storage Domain 保存在 `workspace_bot` 存储域中。
- **模型、推理档位与权限**：记录在对应的 DSH 原生会话中。
- **侧栏界面偏好**：头像位置与插件收起记忆保存在浏览器 `localStorage` 中。

## License

[MIT](./LICENSE)
