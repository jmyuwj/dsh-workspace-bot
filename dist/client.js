window.__ModuleLoader__.load({ id: 'dsh-workspace-bot', factory(require) { const module = { exports: {} };
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.jsx
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react = __toESM(require("react"), 1);

// src/protocol.js
var import_zod = require("zod");
var packageName = "dsh-workspace-bot";
var panelId = "workspace-bot";
var avatarColorIds = ["cobalt", "emerald", "amber", "coral", "violet", "teal", "rose", "slate"];
var identifier = import_zod.z.string().min(1).max(256);
var token = import_zod.z.string().regex(/^[0-9a-f]{64}$/);
var botId = import_zod.z.string().uuid();
var avatarColorSchema = import_zod.z.enum(avatarColorIds);
var avatarImageSchema = import_zod.z.string().max(65536).regex(
  /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/
);
var modelFields = {
  provider: identifier,
  model: identifier,
  reasoningEffort: identifier.optional()
};
var botSchema = import_zod.z.strictObject({
  id: botId,
  name: import_zod.z.string().trim().min(1).max(32),
  workspaceId: identifier,
  ...modelFields,
  permission: identifier,
  role: import_zod.z.string().max(16e3),
  showSessionRowBadge: import_zod.z.boolean().optional(),
  avatarColor: avatarColorSchema.optional(),
  avatarImage: avatarImageSchema.optional()
});
var botsSchema = import_zod.z.array(botSchema).refine(
  (bots) => new Set(bots.map((bot) => bot.id)).size === bots.length,
  "Bot IDs must be unique"
);
var configSchema = import_zod.z.strictObject({ version: token, bots: botsSchema });
var sessionSelectionSchema = import_zod.z.strictObject(modelFields);
var historyRequest = import_zod.z.strictObject({ offset: import_zod.z.number().int().min(0) });
var historySchema = import_zod.z.strictObject({
  sessions: import_zod.z.array(import_zod.z.strictObject({ id: identifier, name: import_zod.z.string(), lastOpenedAt: import_zod.z.number() })),
  nextOffset: import_zod.z.number().int().positive().nullable()
});
var changeModelRequest = import_zod.z.strictObject({ sessionId: identifier, ...modelFields });
var roleSchema = import_zod.z.strictObject({
  name: import_zod.z.string(),
  role: import_zod.z.string(),
  avatarColor: avatarColorSchema.optional(),
  avatarImage: avatarImageSchema.optional()
});
var sessionBotSchema = import_zod.z.strictObject({
  id: botId,
  name: import_zod.z.string(),
  role: import_zod.z.string(),
  avatarColor: avatarColorSchema.optional(),
  avatarImage: avatarImageSchema.optional()
});
var sessionBadgesSchema = import_zod.z.record(identifier, roleSchema);
var workspaceSchema = import_zod.z.strictObject({ id: identifier, title: import_zod.z.string() });
var sessionStateSchema = import_zod.z.strictObject({
  bot: sessionBotSchema.nullable(),
  workspaceId: identifier.nullable(),
  workspaces: import_zod.z.array(workspaceSchema)
});
var assignRequest = import_zod.z.strictObject({ sessionId: identifier, botId });
var modelSchema = import_zod.z.strictObject({
  id: identifier,
  name: import_zod.z.string(),
  reasoning: import_zod.z.strictObject({
    efforts: import_zod.z.array(import_zod.z.strictObject({ id: identifier, name: import_zod.z.string() })),
    defaultEffort: identifier.optional()
  }).optional()
});
var permissionOptionSchema = import_zod.z.strictObject({
  value: identifier,
  name: import_zod.z.string(),
  description: import_zod.z.string().optional()
});
var catalogSchema = import_zod.z.strictObject({
  workspaces: import_zod.z.array(workspaceSchema),
  groups: import_zod.z.array(import_zod.z.strictObject({ id: identifier, name: import_zod.z.string(), models: import_zod.z.array(modelSchema) })),
  defaultModel: import_zod.z.strictObject(modelFields),
  permissions: import_zod.z.array(permissionOptionSchema),
  defaultPermission: identifier
});
var saveRequest = import_zod.z.strictObject({ version: token, bots: botsSchema });
var openRequest = import_zod.z.strictObject({ id: botId, fresh: import_zod.z.boolean() });
function descriptor(method, result, argument) {
  const id = packageName + "#workspaceBot/" + method;
  const codec = (schema, suffix) => ({
    mode: "strict",
    typeSymbol: id + ":" + suffix,
    create: () => schema
  });
  const parameters = argument === void 0 ? [] : [{
    name: "request",
    wire: "request",
    source: "json",
    codec: codec(argument, "request"),
    strictCodec: codec(argument, "request")
  }];
  return {
    id,
    service: "workspaceBot",
    namespace: "workspaceBot",
    method,
    invocation: { kind: "direct" },
    parameters,
    result: codec(result, "result")
  };
}
var workspaceBotRemote = {
  package: packageName,
  descriptors: [
    descriptor("list", configSchema),
    descriptor("catalog", catalogSchema),
    descriptor("save", configSchema, saveRequest),
    descriptor("open", import_zod.z.strictObject({ sessionId: identifier }), openRequest),
    descriptor("view", roleSchema.nullable(), identifier),
    descriptor("history", historySchema, historyRequest),
    descriptor("reopen", import_zod.z.strictObject({ sessionId: identifier }), identifier),
    descriptor("sessionModel", sessionSelectionSchema.nullable(), identifier),
    descriptor("changeModel", sessionSelectionSchema, changeModelRequest),
    descriptor("sessionBadges", sessionBadgesSchema),
    descriptor("sessionIds", import_zod.z.array(identifier)),
    descriptor("detach", import_zod.z.strictObject({ detached: import_zod.z.boolean() }), identifier),
    descriptor("sessionState", sessionStateSchema, identifier),
    descriptor("assign", sessionStateSchema, assignRequest)
  ]
};

// locale/en.json
var en_default = {
  meta: {
    title: "Bots",
    description: "Open or start Bot conversations from the sidebar and set each Bot's workspace, model, permissions, and role."
  },
  title: "Bots",
  subtitle: "Save reusable presets of workspace, model, permissions, and role instructions, and launch them from the sidebar.",
  bots: "Bots",
  botList: "Configured Bots",
  back: "Back to chat",
  newBot: "New Bot",
  createFirstBot: "Create your first Bot",
  createBot: "Create Bot",
  openBot: "Open session",
  name: "Bot name",
  namePlaceholder: "e.g. Backend Debugger",
  workspace: "Workspace",
  model: "Default model",
  effort: "Reasoning effort",
  defaultEffort: "Model default",
  permission: "Permission",
  pickPermission: "Choose permission",
  role: "Role instructions",
  rolePlaceholder: "Describe this Bot's responsibilities, workflow, and constraints\u2026",
  noRole: "This session has no role instructions.",
  newSession: "New session",
  save: "Save changes",
  delete: "Delete Bot",
  confirmDelete: "Confirm delete",
  deleteHint: "Existing sessions will remain accessible from history.",
  up: "Move up",
  down: "Move down",
  cancel: "Cancel",
  close: "Close",
  saved: "Saved",
  loading: "Loading settings\u2026",
  retry: "Retry",
  pickWorkspace: "Choose a workspace",
  pickModel: "Choose a model",
  empty: "No Workspace Bots yet",
  emptyDesc: "Create a Bot to resume its latest session or launch a fresh conversation with preset model, permissions, and role.",
  unavailable: "Unavailable",
  selectBot: "Select a Bot from the list to configure",
  newSessionsOnly: "Role and avatar sync to existing sessions; workspace, model, and permissions apply to new sessions.",
  sectionBasic: "Basics & Model",
  sectionPermission: "Permission Policy",
  sectionRole: "Role Prompt",
  roleTitle: "Session role",
  requiredFields: "Enter a Bot name and choose both a workspace and a model.",
  loadFailed: "Could not load workspace Bots: ",
  saveFailed: "Could not save workspace Bots: ",
  settings: "Manage Bots",
  history: "Bot session history",
  noHistory: "No Bot sessions to open",
  loadMore: "Load more",
  actionFailed: "Action failed: ",
  sessionModel: "Session model & reasoning",
  saveSessionModel: "Apply to this session",
  sessionRowBadgeTitle: "Pin this Bot in the sidebar",
  sessionRowBadgeDesc: "Off by default. When enabled, pins a shortcut for this Bot above workspaces and shows its avatar on its session rows and hover cards.",
  sessionRowHoverLabel: "Workspace Bot",
  avatar: "Bot avatar",
  avatarColor: "Icon color",
  uploadAvatar: "Upload image",
  clearAvatar: "Reset to robot icon",
  avatarHint: "PNG / JPG / WebP supported; automatically cropped and compressed.",
  avatarFailed: "Could not process the image. Try a smaller file.",
  openingBot: "Opening Bot session\u2026",
  detachBot: "Remove Bot from session",
  chooseBot: "Select Bot",
  switchBot: "Switch session Bot",
  currentWorkspaceGroup: "Current workspace",
  otherWorkspacesGroup: "Other workspaces",
  noBotsConfigured: "No Bots configured yet",
  persistPinsTitle: "Remember unpinned sidebar plugins",
  persistPinsDesc: "Automatically remembers plugins unpinned into More and restores their hidden state after restarting DSH.",
  persistPinsCount: "Saved hidden items: ",
  persistPinsClear: "Clear saved",
  rowBadgePosTitle: "Session row avatar placement",
  rowBadgePosDesc: "Choose where pinned Bot avatars appear on workspace session rows. Right keeps the loading status dot visible.",
  rowBadgePosTrailing: "Right",
  rowBadgePosLeading: "Left",
  rowBadgePosOff: "Off"
};

// locale/zh.json
var zh_default = {
  meta: {
    title: "Bots",
    description: "\u4ECE\u4FA7\u680F\u6253\u5F00\u6216\u65B0\u5EFA Bot \u4F1A\u8BDD\uFF0C\u4E3A\u6BCF\u4E2A Bot \u8BBE\u7F6E\u5DE5\u4F5C\u533A\u3001\u6A21\u578B\u3001\u6743\u9650\u548C\u804C\u8D23\u3002"
  },
  title: "Bots",
  subtitle: "\u5C06\u5E38\u7528\u5DE5\u4F5C\u533A\u3001\u6A21\u578B\u63A8\u7406\u3001\u6743\u9650\u4E0E\u56FA\u5B9A\u804C\u8D23\u4FDD\u5B58\u4E3A Bot\uFF0C\u968F\u65F6\u4ECE\u4FA7\u680F\u4E00\u952E\u542F\u52A8\u3002",
  bots: "Bot",
  botList: "\u5DF2\u914D\u7F6E Bot",
  back: "\u8FD4\u56DE\u4F1A\u8BDD",
  newBot: "\u65B0\u5EFA Bot",
  createFirstBot: "\u65B0\u5EFA\u7B2C\u4E00\u4E2A Bot",
  createBot: "\u521B\u5EFA Bot",
  openBot: "\u6253\u5F00\u4F1A\u8BDD",
  name: "Bot \u540D\u79F0",
  namePlaceholder: "\u4F8B\u5982\uFF1A\u540E\u7AEF\u6392\u67E5\u52A9\u624B",
  workspace: "\u7ED1\u5B9A\u5DE5\u4F5C\u533A",
  model: "\u9ED8\u8BA4\u6A21\u578B",
  effort: "\u63A8\u7406\u6863\u4F4D",
  defaultEffort: "\u8DDF\u968F\u6A21\u578B\u9ED8\u8BA4",
  permission: "\u6743\u9650",
  pickPermission: "\u9009\u62E9\u6743\u9650",
  role: "\u56FA\u5B9A\u804C\u8D23",
  rolePlaceholder: "\u5199\u4E0B\u8FD9\u4E2A Bot \u7684\u89D2\u8272\u5B9A\u4F4D\u3001\u5DE5\u4F5C\u6D41\u7A0B\u4E0E\u8FB9\u754C\u7EA6\u675F\u2026",
  noRole: "\u6B64\u4F1A\u8BDD\u672A\u8BBE\u7F6E\u804C\u8D23\u8BF4\u660E\u3002",
  newSession: "\u65B0\u5EFA\u4F1A\u8BDD",
  save: "\u4FDD\u5B58\u8BBE\u7F6E",
  delete: "\u5220\u9664 Bot",
  confirmDelete: "\u786E\u8BA4\u5220\u9664",
  deleteHint: "\u5220\u9664\u540E\u4E0D\u4F1A\u6E05\u9664\u5386\u53F2\u8BB0\u5F55\uFF0C\u5DF2\u6709\u4F1A\u8BDD\u4ECD\u53EF\u6253\u5F00\u3002",
  up: "\u4E0A\u79FB",
  down: "\u4E0B\u79FB",
  cancel: "\u53D6\u6D88",
  close: "\u5173\u95ED",
  saved: "\u5DF2\u4FDD\u5B58",
  loading: "\u6B63\u5728\u52A0\u8F7D\u914D\u7F6E\u2026",
  retry: "\u91CD\u8BD5",
  pickWorkspace: "\u9009\u62E9\u5DE5\u4F5C\u533A",
  pickModel: "\u9009\u62E9\u6A21\u578B",
  empty: "\u8FD8\u6CA1\u6709\u914D\u7F6E\u5DE5\u4F5C\u533A Bot",
  emptyDesc: "\u521B\u5EFA Bot \u540E\uFF0C\u53EF\u5728\u4FA7\u8FB9\u680F\u4E00\u952E\u6062\u590D\u8BE5\u5DE5\u4F5C\u533A\u7684\u6700\u8FD1\u4F1A\u8BDD\uFF0C\u6216\u6309\u9884\u8BBE\u6A21\u578B\u4E0E\u804C\u8D23\u5FEB\u901F\u5F00\u542F\u65B0\u4F1A\u8BDD\u3002",
  unavailable: "\u5F53\u524D\u4E0D\u53EF\u7528",
  selectBot: "\u4ECE\u5DE6\u4FA7\u9009\u62E9\u4E00\u4E2A Bot \u67E5\u770B\u6216\u4FEE\u6539\u914D\u7F6E",
  newSessionsOnly: "\u804C\u8D23\u4E0E\u5934\u50CF\u4F1A\u5B9E\u65F6\u540C\u6B65\u5230\u5DF2\u6709\u4F1A\u8BDD\uFF1B\u5DE5\u4F5C\u533A\u3001\u6A21\u578B\u4E0E\u6743\u9650\u4EC5\u5BF9\u65B0\u4F1A\u8BDD\u751F\u6548\u3002",
  sectionBasic: "\u57FA\u7840\u4E0E\u6A21\u578B",
  sectionPermission: "\u6743\u9650\u7B56\u7565",
  sectionRole: "\u804C\u8D23\u63D0\u793A\u8BCD",
  roleTitle: "\u4F1A\u8BDD\u804C\u8D23",
  requiredFields: "\u8BF7\u586B\u5199 Bot \u540D\u79F0\uFF0C\u5E76\u9009\u62E9\u5DE5\u4F5C\u533A\u4E0E\u6A21\u578B\u3002",
  loadFailed: "\u65E0\u6CD5\u52A0\u8F7D\u5DE5\u4F5C\u533A Bot\uFF1A",
  saveFailed: "\u65E0\u6CD5\u4FDD\u5B58\u5DE5\u4F5C\u533A Bot\uFF1A",
  settings: "\u7BA1\u7406 Bot",
  history: "Bot \u4F1A\u8BDD\u8BB0\u5F55",
  noHistory: "\u6682\u65E0\u53EF\u6253\u5F00\u7684 Bot \u4F1A\u8BDD",
  loadMore: "\u52A0\u8F7D\u66F4\u591A",
  actionFailed: "\u64CD\u4F5C\u5931\u8D25\uFF1A",
  sessionModel: "\u672C\u4F1A\u8BDD\u6A21\u578B\u4E0E\u63A8\u7406",
  saveSessionModel: "\u4EC5\u5E94\u7528\u5230\u672C\u4F1A\u8BDD",
  sessionRowBadgeTitle: "\u4FA7\u680F\u5E38\u9A7B\u5C55\u793A\u8BE5 Bot",
  sessionRowBadgeDesc: "\u9ED8\u8BA4\u5173\u95ED\uFF1B\u5F00\u542F\u540E\u4F1A\u5728\u4FA7\u680F\u5DE5\u4F5C\u533A\u4E0A\u65B9\u5E38\u9A7B\u663E\u793A\u8BE5 Bot \u5FEB\u6377\u5165\u53E3\uFF0C\u5E76\u6309\u9876\u90E8\u8BBE\u7F6E\u5728\u5176\u4F1A\u8BDD\u884C\u4E0E\u60AC\u505C\u5361\u7247\u5C55\u793A\u4E13\u5C5E\u5934\u50CF\u3002",
  sessionRowHoverLabel: "\u5DE5\u4F5C\u533A Bot",
  avatar: "Bot \u5934\u50CF",
  avatarColor: "\u56FE\u6807\u989C\u8272",
  uploadAvatar: "\u4E0A\u4F20\u56FE\u7247",
  clearAvatar: "\u6062\u590D\u9ED8\u8BA4\u56FE\u6807",
  avatarHint: "\u652F\u6301 PNG / JPG / WebP\uFF0C\u81EA\u52A8\u88C1\u5207\u538B\u7F29\u4E3A\u65B9\u56FE\u3002",
  avatarFailed: "\u56FE\u7247\u5904\u7406\u5931\u8D25\uFF0C\u8BF7\u6362\u4E00\u5F20\u8F83\u5C0F\u7684\u56FE\u7247\u3002",
  openingBot: "\u6B63\u5728\u6253\u5F00 Bot \u4F1A\u8BDD\u2026",
  detachBot: "\u79FB\u9664\u5F53\u524D\u4F1A\u8BDD Bot",
  chooseBot: "\u9009\u62E9 Bot",
  switchBot: "\u5207\u6362\u672C\u4F1A\u8BDD Bot",
  currentWorkspaceGroup: "\u5F53\u524D\u5DE5\u4F5C\u533A",
  otherWorkspacesGroup: "\u5176\u4ED6\u5DE5\u4F5C\u533A",
  noBotsConfigured: "\u8FD8\u6CA1\u6709\u914D\u7F6E\u4EFB\u4F55 Bot",
  persistPinsTitle: "\u8BB0\u4F4F\u4FA7\u680F\u63D2\u4EF6\u53D6\u6D88\u56FA\u5B9A\u72B6\u6001",
  persistPinsDesc: "\u5F00\u542F\u540E\u81EA\u52A8\u8BB0\u4F4F\u4FA7\u680F\u4E2D\u901A\u8FC7\u56FE\u9489\u6536\u8FDB\u66F4\u591A\u7684\u63D2\u4EF6\uFF0C\u5B8C\u5168\u9000\u51FA\u91CD\u542F\u540E\u4FDD\u6301\u9690\u85CF\u3002",
  persistPinsCount: "\u5DF2\u8BB0\u4F4F\u6536\u8D77\u9879\uFF1A",
  persistPinsClear: "\u6E05\u9664\u8BB0\u5F55",
  rowBadgePosTitle: "\u5DE5\u4F5C\u533A\u4F1A\u8BDD\u884C\u5934\u50CF\u5C55\u793A",
  rowBadgePosDesc: "\u63A7\u5236\u5F00\u542F\u4FA7\u680F\u5E38\u9A7B\u7684 Bot \u5728\u5DE5\u4F5C\u533A\u4F1A\u8BDD\u884C\u4E2D\u7684\u5934\u50CF\u4F4D\u7F6E\uFF1B\u53F3\u4FA7\u53EF\u540C\u65F6\u4FDD\u7559\u52A0\u8F7D\u72B6\u6001\u70B9\u3002",
  rowBadgePosTrailing: "\u53F3\u4FA7",
  rowBadgePosLeading: "\u5DE6\u4FA7",
  rowBadgePosOff: "\u5173\u95ED"
};

// src/client.css
var client_default = `/* Workspace Bot \u2014 aligned with DeepSeek Harness design tokens & main panel geometry */

.wb-page,
.wb-dialog,
.wb-launcher,
.wb-session-switcher,
.wb-switcher-menu {
  color: var(--dsw-alias-label-primary, #1f2328);
  font-family: inherit;
  box-sizing: border-box;
}

.wb-page *,
.wb-dialog *,
.wb-session-switcher *,
.wb-switcher-menu * {
  box-sizing: border-box;
}

/* Main Panel Shell (mirrors DSH official TaskManagerPage / Plugins page) */
.wb-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, #fafafa);
  font-size: 14px;
  line-height: 1.55;
}

.wb-scroll {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
  --dsh-scrollbar-width: 9px;
  --dsh-scrollbar-thumb-border: 2px;
}

.wb-container {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 48px;
}

.wb-page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 24px;
}

[data-platform='darwin'] .wb-page-header {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}

.wb-page-heading {
  min-width: 0;
  flex: 1 1 280px;
}

.wb-page-heading h1 {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.wb-page-heading h1:focus {
  outline: none;
}

.wb-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--dsw-alias-label-secondary);
}

.wb-page-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  padding-top: 1px;
}

/* Shared Buttons */
.wb-btn,
.wb-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
}

.wb-btn {
  height: 32px;
  padding: 0 12px;
}

.wb-btn-sm {
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
}

.wb-btn-lg {
  height: 36px;
  padding: 0 16px;
  font-size: 13px;
}

.wb-icon-btn {
  width: 28px;
  height: 28px;
  min-width: 28px;
  min-height: 28px;
  padding: 0;
  flex: none;
  border-color: transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}

.wb-icon-btn svg {
  width: 15px;
  height: 15px;
  flex: none;
  display: block;
}

.wb-dialog .wb-dialog-close,
.wb-modal .wb-dialog-close {
  width: 28px;
  height: 28px;
  min-width: 28px;
  min-height: 28px;
  padding: 0 !important;
  border: 1px solid transparent;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #555);
}

.wb-modal .wb-dialog-close {
  opacity: 0;
  pointer-events: none;
}

.wb-modal:hover .wb-dialog-close,
.wb-modal .wb-dialog-close:focus-visible {
  opacity: 1;
  pointer-events: auto;
}

@media (hover: none) {
  .wb-modal .wb-dialog-close {
    opacity: 1;
    pointer-events: auto;
  }
}

.wb-dialog .wb-dialog-close:hover,
.wb-modal .wb-dialog-close:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06));
  color: var(--dsw-alias-label-primary, #1f2328);
}

.wb-dialog .wb-dialog-close svg,
.wb-modal .wb-dialog-close svg {
  width: 16px;
  height: 16px;
  flex: none;
  display: block;
}

.wb-btn:not(:disabled):hover,
.wb-icon-btn:not(:disabled):hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-primary);
}

.wb-btn:disabled,
.wb-icon-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.wb-btn-ghost {
  border-color: transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}

.wb-btn-primary {
  border-color: transparent;
  background: var(--dsw-alias-state-business-primary, #3659d6);
  color: var(--dsw-alias-label-on-color, #fff);
}

.wb-btn-primary:not(:disabled):hover {
  background: var(--dsw-alias-state-business-primary, #3659d6);
  color: var(--dsw-alias-label-on-color, #fff);
  filter: brightness(0.93);
}

.wb-btn-danger {
  border-color: transparent;
  background: transparent;
  color: var(--dsw-alias-state-error-primary, #c43731);
}

.wb-btn-danger:not(:disabled):hover {
  background: var(--dsw-alias-interactive-bg-hover-danger, rgba(196, 55, 49, 0.1));
  color: var(--dsw-alias-state-error-primary, #c43731);
}

.wb-btn-danger-solid {
  border-color: transparent;
  background: var(--dsw-alias-state-error-primary, #c43731);
  color: var(--dsw-alias-label-on-color, #fff);
}

.wb-btn-danger-solid:not(:disabled):hover {
  background: var(--dsw-alias-state-error-primary, #c43731);
  color: var(--dsw-alias-label-on-color, #fff);
  filter: brightness(0.92);
}

/* Sidebar Preferences Card */
.wb-pref-card {
  display: flex;
  flex-direction: column;
  margin-bottom: 18px;
  border-radius: var(--dsw-radius-lg, 14px);
  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.08));
  background: var(--dsw-alias-bg-layer-1, #fff);
  overflow: hidden;
}

.wb-pref-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 13px 16px;
}

.wb-pref-row + .wb-pref-row {
  border-top: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06));
}

.wb-segmented {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.08));
  background: var(--dsw-alias-bg-base, rgba(0, 0, 0, 0.04));
}

.wb-segmented-item {
  height: 24px;
  padding: 0 10px;
  border: 0;
  border-radius: calc(var(--dsw-radius-md, 8px) - 2px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}

.wb-segmented-item:hover:not(.is-selected) {
  color: var(--dsw-alias-label-primary);
}

.wb-segmented-item.is-selected {
  background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.wb-pref-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.wb-pref-count {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}

/* Per-Bot Inline Switch */
.wb-inline-switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border-radius: var(--dsw-radius-md, 10px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  background: var(--dsw-alias-bg-base, #fafafa);
}

.wb-pref-text {
  min-width: 0;
  flex: 1;
}

.wb-pref-text strong {
  display: block;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.wb-pref-text p {
  margin: 2px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--dsw-alias-label-secondary);
}

.wb-switch {
  position: relative;
  flex: none;
  width: 38px;
  height: 22px;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.16));
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.1));
  cursor: pointer;
  transition: background-color 160ms ease, border-color 160ms ease, opacity 140ms ease;
}

.wb-switch.is-on {
  border-color: var(--dsw-alias-state-business-primary, #3659d6);
  background: var(--dsw-alias-state-business-primary, #3659d6);
}

.wb-switch:disabled {
  opacity: 0.5;
  cursor: default;
}

.wb-switch-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: var(--dsw-alias-label-on-color, #fff);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
  transform: translateX(0);
  transition: transform 160ms ease;
}

.wb-switch.is-on .wb-switch-thumb {
  transform: translateX(16px);
}

/* Sidebar Session Row Badge & Hover Card */
.wb-row-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

[data-slot="sidebar.session.row.trailing"]:has(.wb-row-badge),
[data-slot="sidebar.session.row.trailing"] > [data-slot-item]:has(.wb-row-badge),
[data-slot="sidebar.session.row.trailing"] .wb-row-badge {
  order: -1;
}

.wb-row-hover {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-block: 4px;
}

.wb-row-hover-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--dsw-alias-hovercard-label-primary, var(--dsw-alias-label-primary));
}

.wb-row-hover-head strong {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-row-hover-head span {
  flex: none;
  font-size: 11px;
  color: var(--dsw-alias-hovercard-label-tertiary, var(--dsw-alias-label-secondary));
}

.wb-row-hover-role {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--dsw-alias-hovercard-label-secondary, var(--dsw-alias-label-secondary));
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Empty & Loading State Cards */
.wb-empty-card,
.wb-state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: 300px;
  padding: 40px 24px;
  border-radius: var(--dsw-radius-lg, 14px);
  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.08));
  background: var(--dsw-alias-bg-layer-1, #fff);
}

.wb-empty-icon {
  display: inline-grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 14px;
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.04));
  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06));
  color: var(--dsw-alias-label-secondary);
}

.wb-empty-card h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.wb-empty-card p,
.wb-state-text {
  margin: 8px 0 20px;
  max-width: 420px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--dsw-alias-label-secondary);
}

/* Master-Detail Workspace Grid */
.wb-workspace-grid {
  display: grid;
  grid-template-columns: 268px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.wb-list-card,
.wb-editor-card {
  min-width: 0;
  border-radius: var(--dsw-radius-lg, 14px);
  border: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.08));
  background: var(--dsw-alias-bg-layer-1, #fff);
}

/* Left List Card */
.wb-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06));
  font-size: 12px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}

.wb-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 11px;
  background: var(--dsw-alias-bg-layer-2, rgba(0, 0, 0, 0.05));
  color: var(--dsw-alias-label-secondary);
}

.wb-list-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  max-height: min(64vh, 520px);
  overflow: auto;
}

.wb-list-item {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: var(--dsw-radius-md, 10px);
  border: 1px solid transparent;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.wb-list-item:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.04));
}

.wb-list-item.is-selected {
  background: var(--dsw-alias-interactive-bg-active, rgba(0, 0, 0, 0.06));
  border-color: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
}

.wb-list-item.is-draft {
  border-style: dashed;
}

.wb-list-select {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

.wb-list-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wb-list-meta strong {
  font-size: 13px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-list-meta small {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-list-launch {
  flex: none;
  margin-inline-end: 4px;
  opacity: 0;
}

.wb-list-item:hover .wb-list-launch,
.wb-list-item:focus-within .wb-list-launch,
.wb-list-item.is-selected .wb-list-launch {
  opacity: 1;
}

/* Avatars (multi-color robot icon & uploaded image) */
.wb-avatar {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  overflow: hidden;
  color: var(--wb-tone, var(--dsw-alias-state-business-primary, #3659d6));
  background: color-mix(in srgb, var(--wb-tone, #3659d6) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--wb-tone, #3659d6) 24%, transparent);
}

.wb-avatar-xs {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.wb-avatar-sm {
  width: 22px;
  height: 22px;
  border-radius: 6px;
}

.wb-avatar-md {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.wb-avatar-lg {
  width: 40px;
  height: 40px;
  border-radius: 11px;
}

.wb-avatar-panel {
  border-radius: 5px;
}

.wb-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* Avatar Picker inside Bot Editor */
.wb-avatar-picker {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  border-radius: var(--dsw-radius-md, 10px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  background: var(--dsw-alias-bg-base, #fafafa);
}

.wb-avatar-controls {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
  flex: 1;
}

.wb-color-swatches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.wb-swatch {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 999px;
  border: 2px solid transparent;
  background: var(--wb-tone);
  color: #fff;
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 140ms ease;
}

.wb-swatch:hover:not(:disabled) {
  transform: scale(1.1);
}

.wb-swatch.is-selected {
  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-1, #fff), 0 0 0 4px var(--wb-tone);
}

.wb-avatar-upload-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.wb-hidden-input {
  display: none;
}

.wb-avatar-hint {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}

.wb-launch-name {
  margin: 12px 0 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

/* Right Editor Card */
.wb-editor-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  padding: 32px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
}

.wb-editor-form {
  display: flex;
  flex-direction: column;
}

.wb-editor-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 22px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06));
}

.wb-editor-title {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex: 1;
}

.wb-editor-title-text {
  min-width: 0;
}

.wb-editor-title-text h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}

.wb-editor-title-text p {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}

.wb-editor-tools {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
}

/* Form Sections */
.wb-form-sections {
  border: 0;
  margin: 0;
  padding: 18px 22px 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.wb-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-section-title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: var(--dsw-alias-label-secondary);
}

.wb-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 12px;
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}

.wb-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.wb-field-wide {
  grid-column: 1 / -1;
}

.wb-field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.wb-field-extra {
  font-size: 11px;
  font-weight: 400;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
  font-variant-numeric: tabular-nums;
}

.wb-field-help {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}

.wb-field :is(input, select, textarea) {
  width: 100%;
  min-width: 0;
  font: inherit;
  font-size: 13px;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base, #fafafa);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.14));
  border-radius: var(--dsw-radius-md, 8px);
  padding: 7px 10px;
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}

.wb-field :is(input, select) {
  height: 34px;
}

.wb-field textarea {
  resize: vertical;
  min-height: 108px;
  line-height: 1.6;
}

.wb-field :is(input, select, textarea):hover:not(:disabled) {
  border-color: var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.24));
}

.wb-field :is(input, select, textarea):focus {
  outline: none;
  background: var(--dsw-alias-bg-layer-1, #fff);
  border-color: var(--dsw-alias-state-business-primary, #3659d6);
  box-shadow: 0 0 0 2px var(--dsw-alias-interactive-bg-hover-accent, rgba(54, 89, 214, 0.14));
}

.wb-field :is(input, select, textarea):disabled {
  opacity: 0.55;
  cursor: default;
}

/* Inline Alerts & Editor Footer */
.wb-alert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 0 22px 14px;
  padding: 10px 12px;
  border-radius: var(--dsw-radius-md, 8px);
  font-size: 12.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.wb-alert-danger {
  background: var(--dsw-alias-interactive-bg-hover-danger, rgba(196, 55, 49, 0.08));
  border: 1px solid var(--dsw-alias-state-error-secondary, rgba(196, 55, 49, 0.25));
  color: var(--dsw-alias-state-error-primary, #c43731);
}

.wb-alert-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

.wb-editor-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 14px 22px;
  border-top: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.06));
}

.wb-editor-footer-left,
.wb-editor-footer-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wb-saved-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12.5px;
  color: var(--dsw-alias-state-success-primary, #1b7f4b);
}

/* Sidebar Bot Launcher Button */
.wb-launcher {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: none;
  height: 36px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  background: transparent;
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  border-radius: var(--dsw-radius-md, 8px);
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.wb-launcher:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}

/* Conversation Session Bot Switcher (Ghost Trigger + External Detach) */
.wb-session-switcher {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  max-width: 248px;
  padding: 2px;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  -webkit-app-region: no-drag;
  transition: background-color 140ms ease;
}

.wb-session-switcher:hover,
.wb-session-switcher.is-open {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.055));
}

.wb-session-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  max-width: 210px;
  height: 24px;
  padding: 0 6px 0 4px;
  border: 0;
  border-radius: calc(var(--dsw-radius-md, 8px) - 2px);
  background: transparent;
  color: var(--dsw-alias-label-primary, #1f2328);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: color 140ms ease, opacity 140ms ease;
}

.wb-session-trigger.is-empty {
  padding: 0 6px;
  color: var(--dsw-alias-label-secondary, #59636e);
}

.wb-session-trigger.is-empty:hover,
.wb-session-switcher.is-open .wb-session-trigger.is-empty {
  color: var(--dsw-alias-label-primary, #1f2328);
}

.wb-session-trigger:disabled,
.wb-session-detach:disabled {
  opacity: 0.45;
  cursor: default;
}

.wb-role-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wb-session-chevron {
  flex: none;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, #6b7280));
  transition: transform 140ms ease;
}

.wb-session-switcher.is-open .wb-session-chevron {
  transform: rotate(180deg);
}

.wb-session-detach {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary, #6b7280));
  opacity: 0.72;
  cursor: pointer;
  transition: opacity 120ms ease, background-color 140ms ease, color 140ms ease;
}

.wb-session-switcher:hover .wb-session-detach,
.wb-session-switcher.is-open .wb-session-detach,
.wb-session-detach:focus-visible {
  opacity: 1;
}

.wb-session-detach:not(:disabled):hover {
  background: var(--dsw-alias-interactive-bg-hover-danger, rgba(196, 55, 49, 0.12));
  color: var(--dsw-alias-state-error-primary, #c43731);
}

/* Shell Overlay Bot Switcher Menu */
.wb-switcher-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100040;
  background: transparent;
  -webkit-app-region: no-drag;
}

.wb-switcher-menu {
  position: fixed;
  z-index: 100050;
  width: 264px;
  max-width: calc(100vw - 16px);
  max-height: min(360px, calc(100dvh - 32px));
  display: flex;
  flex-direction: column;
  border-radius: var(--dsw-radius-lg, 12px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #fff));
  box-shadow: var(--dsw-elevation-panel, 0 12px 32px rgba(0, 0, 0, 0.16));
  overflow: hidden;
  -webkit-app-region: no-drag;
}

.wb-switcher-error {
  margin: 6px 6px 0;
  padding: 6px 8px;
  border-radius: var(--dsw-radius-sm, 6px);
  background: var(--dsw-alias-interactive-bg-hover-danger, rgba(196, 55, 49, 0.1));
  color: var(--dsw-alias-state-error-primary, #c43731);
  font-size: 12px;
  line-height: 1.4;
}

.wb-switcher-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wb-switcher-group-label {
  padding: 5px 8px 3px;
  font-size: 11px;
  font-weight: 600;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}

.wb-switcher-divider {
  height: 1px;
  margin: 4px 6px;
  background: var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.07));
}

.wb-switcher-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border: 0;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  text-align: start;
  cursor: pointer;
  transition: background-color 110ms ease, opacity 110ms ease;
}

.wb-switcher-item:not(:disabled):hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.055));
}

.wb-switcher-item.is-selected {
  background: var(--dsw-alias-interactive-bg-active, rgba(54, 89, 214, 0.1));
}

.wb-switcher-item:disabled {
  opacity: 0.55;
  cursor: default;
}

.wb-switcher-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-switcher-ws {
  flex: none;
  max-width: 92px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-base, rgba(0, 0, 0, 0.045));
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  font-weight: 400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-switcher-check {
  flex: none;
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-state-business-primary, #3659d6);
}

.wb-switcher-empty {
  padding: 16px 10px;
  text-align: center;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary);
}

.wb-switcher-footer {
  padding: 5px;
  border-top: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.07));
  background: var(--dsw-alias-bg-base, transparent);
}

.wb-switcher-manage {
  width: 100%;
  height: 28px;
  padding: 0 8px;
  display: flex;
  align-items: center;
  gap: 7px;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 110ms ease, color 110ms ease;
}

.wb-switcher-manage:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.055));
  color: var(--dsw-alias-label-primary);
}

/* Native Dialog Overlays (Bot Launcher & Session Role) */
.wb-dialog {
  width: min(calc(100vw - 32px), 480px);
  max-height: calc(100dvh - 40px);
  padding: 0;
  border-radius: var(--dsw-radius-xl, 14px);
  border: 1px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1, #fff));
  box-shadow: var(--dsw-elevation-panel, 0 16px 40px rgba(0, 0, 0, 0.16));
  overflow: hidden;
}

.wb-dialog::backdrop {
  background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.36));
}

.wb-dialog-shell {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 42px);
}

.wb-dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.07));
}

.wb-dialog-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 14.5px;
  color: var(--dsw-alias-label-primary);
}

.wb-dialog-title strong {
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-dialog-body {
  padding: 14px 16px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-dialog-body .wb-alert {
  margin: 0;
}

.wb-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.07));
  background: var(--dsw-alias-bg-base, transparent);
}

.wb-dialog-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 20px 12px;
  text-align: center;
}

.wb-dialog-empty p,
.wb-muted-inline {
  margin: 0;
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}

.wb-launcher-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: min(32vh, 250px);
  overflow: auto;
}

.wb-sidebar-row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 4px 2px 2px;
  border-radius: var(--dsw-radius-md, 8px);
  transition: background-color 140ms ease;
}

.wb-sidebar-row:hover,
.wb-sidebar-row:focus-within {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}

.wb-bot-name {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 6px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13.5px;
  font-weight: 500;
  text-align: start;
  cursor: pointer;
}

.wb-bot-name > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-bot-plus {
  flex: none;
}

.wb-history-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.07));
}

.wb-history-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  text-align: start;
  cursor: pointer;
}

.wb-history-row:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.05));
}

.wb-history-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-history-row small {
  flex: none;
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}

.wb-load-more {
  align-self: center;
  margin-top: 4px;
}

@media (max-width: 760px) {
  .wb-container {
    padding-inline: 18px;
  }
  .wb-workspace-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .wb-list-body {
    max-height: 180px;
  }
  .wb-permission-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 520px) {
  .wb-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}
`;

// src/client.jsx
var panelListSlot = "sidebar.panellist";
var sessionRowLeadingSlot = "sidebar.session.row.leading";
var sessionRowTrailingSlot = "sidebar.session.row.trailing";
var sessionRowHoverSlot = "sidebar.session.row.hover";
var roleSlots = ["conversation.session.header.actions", "conversation.hero.options"];
var PIN_STORAGE_KEY = "dsh-workspace-bot:sidebar-pins:v1";
var ROW_BADGE_POS_STORAGE_KEY = "dsh-workspace-bot:row-badge-pos:v1";
var ROW_BADGE_POSITIONS = ["trailing", "leading", "off"];
function readRowBadgePos() {
  try {
    const raw = window.localStorage.getItem(ROW_BADGE_POS_STORAGE_KEY);
    return ROW_BADGE_POSITIONS.includes(raw) ? raw : "trailing";
  } catch {
    return "trailing";
  }
}
function writeRowBadgePos(position) {
  try {
    window.localStorage.setItem(ROW_BADGE_POS_STORAGE_KEY, position);
  } catch {
  }
}
function readPinPref() {
  try {
    const raw = window.localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return { enabled: false, unpinned: [] };
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed?.enabled),
      unpinned: Array.isArray(parsed?.unpinned) ? [...new Set(parsed.unpinned.filter((item) => typeof item === "string" && item && item !== "plugins"))] : []
    };
  } catch {
    return { enabled: false, unpinned: [] };
  }
}
function writePinPref(pref) {
  try {
    window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pref));
  } catch {
  }
}
function resolvePanelLabel(options) {
  const raw = options?.label;
  if (typeof raw === "function") {
    try {
      const value = raw();
      if (typeof value === "string" && value.trim()) return value.trim();
    } catch {
    }
  } else if (typeof raw === "string" && raw.trim()) {
    return raw.trim();
  }
  return typeof options?.id === "string" ? options.id : "";
}
var PRESET_LABEL_KEYS = {
  "read-only": "preset.readOnly",
  "workspace-write": "preset.workspaceWrite",
  "danger-full-access": "preset.fullAccess"
};
function formatPermissionLabel(value, fallbackName, tp) {
  const key = PRESET_LABEL_KEYS[value];
  if (key && tp) {
    const localized = tp(key);
    if (localized && localized !== key) return localized;
  }
  const raw = fallbackName || value;
  if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(raw)) {
    return raw.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  }
  return raw;
}
var AVATAR_COLORS = {
  cobalt: "#3659d6",
  emerald: "#108a58",
  amber: "#d97706",
  coral: "#dc4c3e",
  violet: "#7c3aed",
  teal: "#0d9488",
  rose: "#db2777",
  slate: "#475569"
};
function hashIndex(seed) {
  const text = String(seed ?? "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i) | 0;
  }
  return Math.abs(hash) % avatarColorIds.length;
}
function resolveColorId(color, seed) {
  if (color && AVATAR_COLORS[color]) return color;
  return avatarColorIds[hashIndex(seed)];
}
function nextAvatarColor(existingBots) {
  const used = new Set((existingBots ?? []).map((bot) => bot.avatarColor).filter(Boolean));
  const unused = avatarColorIds.find((id) => !used.has(id));
  return unused ?? avatarColorIds[(existingBots?.length ?? 0) % avatarColorIds.length];
}
function encodeAvatarFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        const side = Math.min(img.naturalWidth || size, img.naturalHeight || size);
        const sx = Math.max(0, ((img.naturalWidth || side) - side) / 2);
        const sy = Math.max(0, ((img.naturalHeight || side) - side) / 2);
        context.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        let dataUrl = canvas.toDataURL("image/webp", 0.86);
        if (!dataUrl.startsWith("data:image/webp") || dataUrl.length > 6e4) {
          dataUrl = canvas.toDataURL("image/png");
        }
        if (dataUrl.length > 6e4) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.78);
        }
        if (dataUrl.length > 65536) {
          reject(new Error("Image is too large"));
          return;
        }
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image"));
    };
    img.src = url;
  });
}
function BotIcon({ size = 16, strokeWidth = 1.6 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 2.2v1.8", stroke: "currentColor", strokeWidth, strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "8", cy: "1.8", r: "0.9", fill: "currentColor" }), /* @__PURE__ */ import_react.default.createElement("rect", { x: "2.6", y: "4.2", width: "10.8", height: "8.6", rx: "2.6", stroke: "currentColor", strokeWidth }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "6", cy: "8.4", r: "0.95", fill: "currentColor" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "8.4", r: "0.95", fill: "currentColor" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.2 10.9h3.6", stroke: "currentColor", strokeWidth, strokeLinecap: "round" }));
}
function PlusIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 3.2v9.6M3.2 8h9.6", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round" }));
}
function CloseIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }));
}
function ArrowIcon({ direction = "left", size = 14 }) {
  const paths = {
    left: "M9.8 3.6L5.4 8l4.4 4.4",
    up: "M3.6 9.8L8 5.4l4.4 4.4",
    down: "M3.6 6.2L8 10.6l4.4-4.4"
  };
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: paths[direction], stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function OpenChatIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.2 3.2H4a1.6 1.6 0 0 0-1.6 1.6V12A1.6 1.6 0 0 0 4 13.6h7.2a1.6 1.6 0 0 0 1.6-1.6V9.8", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M9.2 2.4h4.4v4.4M13.4 2.6L7.6 8.4", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function CheckIcon({ size = 13 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M3.4 8.4l3 3.1 6.2-6.6", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function ChevronDownIcon({ size = 12 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { className: "wb-session-chevron", width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M4.2 6.2L8 10l3.8-3.8", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function SettingsIcon({ size = 13 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "8", cy: "8", r: "2.2", stroke: "currentColor", strokeWidth: "1.5" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 2.2v1.4M8 12.4v1.4M2.2 8h1.4M12.4 8h1.4M3.9 3.9l1 1M11.1 11.1l1 1M12.1 3.9l-1 1M4.9 11.1l-1 1", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }));
}
function BotPanelIcon({ size = 16 }) {
  return /* @__PURE__ */ import_react.default.createElement(BotIcon, { size: typeof size === "number" ? size : 16 });
}
function BotAvatar({ avatarColor, avatarImage, seed, size = "md", pixelSize }) {
  const colorId = resolveColorId(avatarColor, seed);
  const tone = AVATAR_COLORS[colorId];
  const dims = size === "panel" ? typeof pixelSize === "number" ? pixelSize : 16 : size === "xs" ? 16 : size === "sm" ? 20 : size === "lg" ? 40 : 28;
  const iconSize = size === "panel" ? Math.max(11, dims - 4) : size === "xs" ? 12 : size === "sm" ? 13 : size === "lg" ? 22 : 16;
  const style = {
    "--wb-tone": tone,
    ...size === "panel" ? { width: dims + "px", height: dims + "px" } : {}
  };
  return /* @__PURE__ */ import_react.default.createElement("span", { className: `wb-avatar wb-avatar-${size}`, style, "aria-hidden": "true" }, avatarImage ? /* @__PURE__ */ import_react.default.createElement("img", { className: "wb-avatar-img", src: avatarImage, alt: "" }) : /* @__PURE__ */ import_react.default.createElement(BotIcon, { size: iconSize, strokeWidth: dims <= 18 ? 1.75 : 1.6 }));
}
function Field({ label, children, wide = false, help, extra }) {
  return /* @__PURE__ */ import_react.default.createElement("label", { className: wide ? "wb-field wb-field-wide" : "wb-field" }, /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-field-head" }, /* @__PURE__ */ import_react.default.createElement("span", null, label), extra && /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-field-extra" }, extra)), children, help && /* @__PURE__ */ import_react.default.createElement("small", { className: "wb-field-help" }, help));
}
function modelKey(provider, model) {
  return JSON.stringify([provider, model]);
}
function modelLabel(catalog, provider, model) {
  const group = catalog?.groups.find((item) => item.id === provider);
  const found = group?.models.find((item) => item.id === model);
  return found?.name || model;
}
function emptyDraft(catalog, existingBots) {
  const preferred = catalog.defaultModel;
  const group = catalog.groups.find((item) => item.id === preferred.provider);
  const model = group?.models.find((item) => item.id === preferred.model);
  const defaultRoute = model ? preferred : { provider: "", model: "" };
  return {
    id: crypto.randomUUID(),
    name: "",
    workspaceId: catalog.workspaces[0]?.id ?? "",
    ...defaultRoute,
    permission: catalog.defaultPermission || catalog.permissions[0]?.value || "",
    role: "",
    showSessionRowBadge: false,
    avatarColor: nextAvatarColor(existingBots)
  };
}
function sanitizeBot(draft, name) {
  const bot = {
    id: draft.id,
    name,
    workspaceId: draft.workspaceId,
    provider: draft.provider,
    model: draft.model,
    permission: draft.permission,
    role: draft.role ?? "",
    showSessionRowBadge: Boolean(draft.showSessionRowBadge),
    avatarColor: resolveColorId(draft.avatarColor, draft.id)
  };
  if (draft.reasoningEffort) bot.reasoningEffort = draft.reasoningEffort;
  if (draft.avatarImage) bot.avatarImage = draft.avatarImage;
  return bot;
}
function Settings({ actions, pinControl, rowBadgeControl, t, tp }) {
  const pinPref = (0, import_react.useSyncExternalStore)(pinControl.subscribe, pinControl.getSnapshot);
  const rowBadgePos = (0, import_react.useSyncExternalStore)(rowBadgeControl.subscribe, rowBadgeControl.getSnapshot);
  const [config, setConfig] = (0, import_react.useState)(null);
  const [catalog, setCatalog] = (0, import_react.useState)(null);
  const [draft, setDraft] = (0, import_react.useState)(null);
  const [creating, setCreating] = (0, import_react.useState)(false);
  const [deleting, setDeleting] = (0, import_react.useState)(false);
  const [working, setWorking] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)("");
  const [feedback, setFeedback] = (0, import_react.useState)("");
  const titleRef = (0, import_react.useRef)(null);
  const nameRef = (0, import_react.useRef)(null);
  const fileInputRef = (0, import_react.useRef)(null);
  const avatarUploadRef = (0, import_react.useRef)(0);
  const refresh = (0, import_react.useCallback)(() => {
    let active = true;
    setError("");
    setWorking(true);
    Promise.all([actions.load(), actions.catalog()]).then(([next, choices]) => {
      if (!active) return;
      setConfig(next);
      setCatalog(choices);
      setDraft(next.bots[0] ?? null);
      setCreating(false);
      setDeleting(false);
    }).catch((err) => {
      if (active) setError(t("loadFailed") + err.message);
    }).finally(() => {
      if (active) setWorking(false);
    });
    return () => {
      active = false;
    };
  }, [actions, t]);
  (0, import_react.useEffect)(() => {
    titleRef.current?.focus();
  }, []);
  (0, import_react.useEffect)(refresh, [refresh]);
  (0, import_react.useEffect)(() => {
    if (creating && !working) nameRef.current?.focus();
  }, [creating, working]);
  async function persist(bots, activeId, keepDraft = false) {
    setWorking(true);
    setError("");
    setFeedback("");
    try {
      const next = await actions.save(config.version, bots);
      setConfig(next);
      if (!keepDraft) setDraft(next.bots.find((bot) => bot.id === activeId) ?? next.bots[0] ?? null);
      setCreating(false);
      setDeleting(false);
      setFeedback(t("saved"));
    } catch (err) {
      setError(t("saveFailed") + err.message);
    } finally {
      setWorking(false);
    }
  }
  function edit(bot, create = false) {
    avatarUploadRef.current += 1;
    setDraft(bot);
    setCreating(create);
    setDeleting(false);
    setFeedback("");
    setError("");
  }
  function cancelCreate() {
    avatarUploadRef.current += 1;
    setCreating(false);
    setDeleting(false);
    setError("");
    setFeedback("");
    setDraft(config?.bots[0] ?? null);
  }
  function update(patch) {
    setDraft((previous) => ({ ...previous, ...patch }));
    setFeedback("");
  }
  async function pickAvatarFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    const targetId = draft?.id;
    if (!file || !targetId) return;
    const uploadId = ++avatarUploadRef.current;
    setError("");
    try {
      const dataUrl = await encodeAvatarFile(file);
      if (avatarUploadRef.current !== uploadId) return;
      setDraft((previous) => previous?.id === targetId ? { ...previous, avatarImage: dataUrl } : previous);
      setFeedback("");
    } catch {
      if (avatarUploadRef.current === uploadId) setError(t("avatarFailed"));
    }
  }
  async function launchBot(botId2, fresh = false) {
    setWorking(true);
    setError("");
    try {
      await actions.open(botId2, fresh);
    } catch (err) {
      setError(t("actionFailed") + err.message);
    } finally {
      setWorking(false);
    }
  }
  async function togglePin() {
    if (!draft || working) return;
    const nextPin = !draft.showSessionRowBadge;
    if (creating || !config) {
      update({ showSessionRowBadge: nextPin });
      return;
    }
    setDraft((previous) => ({ ...previous, showSessionRowBadge: nextPin }));
    const nextBots = config.bots.map((bot) => bot.id === draft.id ? { ...bot, showSessionRowBadge: nextPin } : bot);
    await persist(nextBots, draft.id, true);
  }
  const position = config?.bots.findIndex((bot) => bot.id === draft?.id) ?? -1;
  const activeProvider = catalog?.groups.find((group) => group.id === draft?.provider);
  const activeModel = activeProvider?.models.find((model) => model.id === draft?.model);
  const efforts = activeModel?.reasoning?.efforts ?? [];
  const activePermission = catalog?.permissions.find((item) => item.value === draft?.permission);
  const availablePermission = Boolean(activePermission);
  const availableWorkspace = catalog?.workspaces.some((workspace) => workspace.id === draft?.workspaceId);
  function chooseModel(event) {
    const [provider, model] = event.target.value ? JSON.parse(event.target.value) : ["", ""];
    const next = catalog.groups.find((group) => group.id === provider)?.models.find((item) => item.id === model);
    update({ provider, model, reasoningEffort: next?.reasoning?.defaultEffort });
  }
  function submit(event) {
    event.preventDefault();
    if (working) return;
    const name = draft.name.trim();
    if (!name || !draft.workspaceId || !draft.provider || !draft.model) {
      setError(t("requiredFields"));
      return;
    }
    const bot = sanitizeBot(draft, name);
    const next = creating ? [...config.bots, bot] : config.bots.map((item) => item.id === bot.id ? bot : item);
    void persist(next, bot.id);
  }
  function move(offset) {
    const next = [...config.bots];
    const [bot] = next.splice(position, 1);
    next.splice(position + offset, 0, bot);
    void persist(next, bot.id, true);
  }
  const isEmpty = Boolean(config && config.bots.length === 0 && !creating);
  return /* @__PURE__ */ import_react.default.createElement("main", { className: "wb-page" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-scroll" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-container" }, /* @__PURE__ */ import_react.default.createElement("header", { className: "wb-page-header" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-page-heading" }, /* @__PURE__ */ import_react.default.createElement("h1", { tabIndex: -1, ref: titleRef }, t("title")), /* @__PURE__ */ import_react.default.createElement("p", { className: "wb-subtitle" }, t("subtitle"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-page-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { className: "wb-btn wb-btn-ghost", type: "button", onClick: actions.back }, /* @__PURE__ */ import_react.default.createElement(ArrowIcon, { direction: "left" }), /* @__PURE__ */ import_react.default.createElement("span", null, t("back"))), /* @__PURE__ */ import_react.default.createElement("button", { className: "wb-btn wb-btn-primary", type: "button", disabled: !catalog || working, onClick: () => edit(emptyDraft(catalog, config?.bots), true) }, /* @__PURE__ */ import_react.default.createElement(PlusIcon, null), /* @__PURE__ */ import_react.default.createElement("span", null, t("newBot"))))), !config && /* @__PURE__ */ import_react.default.createElement("section", { className: "wb-state-card", role: error ? "alert" : "status" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-empty-icon" }, /* @__PURE__ */ import_react.default.createElement(BotIcon, { size: 24 })), /* @__PURE__ */ import_react.default.createElement("p", { className: "wb-state-text" }, error || t("loading")), error && /* @__PURE__ */ import_react.default.createElement("button", { className: "wb-btn", type: "button", onClick: () => refresh() }, t("retry"))), config && /* @__PURE__ */ import_react.default.createElement("section", { className: "wb-pref-card" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-row" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-text" }, /* @__PURE__ */ import_react.default.createElement("strong", null, t("persistPinsTitle")), /* @__PURE__ */ import_react.default.createElement("p", null, t("persistPinsDesc"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-actions" }, pinPref.enabled && pinPref.unpinned.length > 0 && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-pref-count" }, t("persistPinsCount"), pinPref.unpinned.length), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm wb-btn-ghost", onClick: pinControl.clear }, t("persistPinsClear"))), /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": pinPref.enabled,
      "aria-label": t("persistPinsTitle"),
      className: pinPref.enabled ? "wb-switch is-on" : "wb-switch",
      onClick: pinControl.toggle
    },
    /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-switch-thumb", "aria-hidden": "true" })
  ))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-row" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-text" }, /* @__PURE__ */ import_react.default.createElement("strong", null, t("rowBadgePosTitle")), /* @__PURE__ */ import_react.default.createElement("p", null, t("rowBadgePosDesc"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-actions" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-segmented", role: "radiogroup", "aria-label": t("rowBadgePosTitle") }, [
    ["trailing", t("rowBadgePosTrailing")],
    ["leading", t("rowBadgePosLeading")],
    ["off", t("rowBadgePosOff")]
  ].map(([value, label]) => {
    const selected = rowBadgePos === value;
    return /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        key: value,
        type: "button",
        role: "radio",
        "aria-checked": selected,
        className: selected ? "wb-segmented-item is-selected" : "wb-segmented-item",
        onClick: () => rowBadgeControl.set(value)
      },
      label
    );
  }))))), isEmpty && /* @__PURE__ */ import_react.default.createElement("section", { className: "wb-empty-card" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-empty-icon" }, /* @__PURE__ */ import_react.default.createElement(BotIcon, { size: 26 })), /* @__PURE__ */ import_react.default.createElement("h2", null, t("empty")), /* @__PURE__ */ import_react.default.createElement("p", null, t("emptyDesc")), /* @__PURE__ */ import_react.default.createElement("button", { className: "wb-btn wb-btn-primary wb-btn-lg", type: "button", disabled: !catalog || working, onClick: () => edit(emptyDraft(catalog, config?.bots), true) }, /* @__PURE__ */ import_react.default.createElement(PlusIcon, null), /* @__PURE__ */ import_react.default.createElement("span", null, t("createFirstBot")))), config && !isEmpty && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-workspace-grid" }, /* @__PURE__ */ import_react.default.createElement("aside", { className: "wb-list-card", "aria-label": t("bots") }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-list-head" }, /* @__PURE__ */ import_react.default.createElement("span", null, t("botList")), /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-count" }, config.bots.length)), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-list-body" }, config.bots.map((bot) => {
    const workspace = catalog.workspaces.find((item) => item.id === bot.workspaceId);
    const selected = !creating && draft?.id === bot.id;
    return /* @__PURE__ */ import_react.default.createElement("div", { className: selected ? "wb-list-item is-selected" : "wb-list-item", key: bot.id }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-list-select", "aria-pressed": selected, disabled: working, onClick: () => edit(bot) }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: bot.avatarColor, avatarImage: bot.avatarImage, seed: bot.id }), /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-list-meta" }, /* @__PURE__ */ import_react.default.createElement("strong", null, bot.name), /* @__PURE__ */ import_react.default.createElement("small", null, workspace?.title ?? t("unavailable"), " \xB7 ", modelLabel(catalog, bot.provider, bot.model)))), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-icon-btn wb-list-launch", title: t("openBot"), "aria-label": bot.name + " \xB7 " + t("openBot"), disabled: working, onClick: () => void launchBot(bot.id) }, /* @__PURE__ */ import_react.default.createElement(OpenChatIcon, null)));
  }), creating && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-list-item is-selected is-draft" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-list-select" }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: draft?.avatarColor, avatarImage: draft?.avatarImage, seed: draft?.id }), /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-list-meta" }, /* @__PURE__ */ import_react.default.createElement("strong", null, draft?.name.trim() || t("newBot")), /* @__PURE__ */ import_react.default.createElement("small", null, t("createBot"))))))), /* @__PURE__ */ import_react.default.createElement("section", { className: "wb-editor-card" }, !draft && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-editor-placeholder" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-empty-icon" }, /* @__PURE__ */ import_react.default.createElement(BotIcon, { size: 22 })), /* @__PURE__ */ import_react.default.createElement("p", null, t("selectBot"))), draft && /* @__PURE__ */ import_react.default.createElement("form", { className: "wb-editor-form", onSubmit: submit }, /* @__PURE__ */ import_react.default.createElement("header", { className: "wb-editor-header" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-editor-title" }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: draft.avatarColor, avatarImage: draft.avatarImage, seed: draft.id, size: "lg" }), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-editor-title-text" }, /* @__PURE__ */ import_react.default.createElement("h2", null, draft.name.trim() || t("newBot")), /* @__PURE__ */ import_react.default.createElement("p", null, t("newSessionsOnly")))), !creating && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-editor-tools" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-icon-btn", title: t("up"), "aria-label": t("up"), disabled: working || position <= 0, onClick: () => move(-1) }, /* @__PURE__ */ import_react.default.createElement(ArrowIcon, { direction: "up" })), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-icon-btn", title: t("down"), "aria-label": t("down"), disabled: working || position >= config.bots.length - 1, onClick: () => move(1) }, /* @__PURE__ */ import_react.default.createElement(ArrowIcon, { direction: "down" })), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm", disabled: working, onClick: () => void launchBot(draft.id, true) }, /* @__PURE__ */ import_react.default.createElement(PlusIcon, null), /* @__PURE__ */ import_react.default.createElement("span", null, t("newSession"))))), /* @__PURE__ */ import_react.default.createElement("fieldset", { disabled: working, className: "wb-form-sections" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-section" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-section-title" }, t("avatar")), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-avatar-picker" }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: draft.avatarColor, avatarImage: draft.avatarImage, seed: draft.id, size: "lg" }), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-avatar-controls" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-color-swatches", role: "radiogroup", "aria-label": t("avatarColor") }, avatarColorIds.map((colorId) => {
    const selected = !draft.avatarImage && resolveColorId(draft.avatarColor, draft.id) === colorId;
    return /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        key: colorId,
        type: "button",
        role: "radio",
        "aria-checked": selected,
        "aria-label": colorId,
        className: selected ? "wb-swatch is-selected" : "wb-swatch",
        style: { "--wb-tone": AVATAR_COLORS[colorId] },
        onClick: () => update({ avatarColor: colorId, avatarImage: void 0 })
      },
      selected && /* @__PURE__ */ import_react.default.createElement(CheckIcon, { size: 11 })
    );
  })), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-avatar-upload-row" }, /* @__PURE__ */ import_react.default.createElement("input", { ref: fileInputRef, className: "wb-hidden-input", type: "file", accept: "image/*", onChange: (event) => void pickAvatarFile(event) }), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm", onClick: () => fileInputRef.current?.click() }, t("uploadAvatar")), draft.avatarImage && /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm wb-btn-ghost", onClick: () => update({ avatarImage: void 0 }) }, t("clearAvatar")), /* @__PURE__ */ import_react.default.createElement("small", { className: "wb-avatar-hint" }, t("avatarHint")))))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-section" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-section-title" }, t("sectionBasic")), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-fields" }, /* @__PURE__ */ import_react.default.createElement(Field, { label: t("name") }, /* @__PURE__ */ import_react.default.createElement("input", { ref: nameRef, value: draft.name, required: true, maxLength: 32, placeholder: t("namePlaceholder"), onChange: (event) => update({ name: event.target.value }) })), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("workspace") }, /* @__PURE__ */ import_react.default.createElement("select", { required: true, value: draft.workspaceId, onChange: (event) => update({ workspaceId: event.target.value }) }, /* @__PURE__ */ import_react.default.createElement("option", { value: "" }, t("pickWorkspace")), !availableWorkspace && draft.workspaceId && /* @__PURE__ */ import_react.default.createElement("option", { value: draft.workspaceId }, t("unavailable")), catalog.workspaces.map((workspace) => /* @__PURE__ */ import_react.default.createElement("option", { key: workspace.id, value: workspace.id }, workspace.title)))), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("model") }, /* @__PURE__ */ import_react.default.createElement("select", { required: true, value: draft.model ? modelKey(draft.provider, draft.model) : "", onChange: chooseModel }, /* @__PURE__ */ import_react.default.createElement("option", { value: "" }, t("pickModel")), !activeModel && draft.model && /* @__PURE__ */ import_react.default.createElement("option", { value: modelKey(draft.provider, draft.model) }, draft.model, " (", t("unavailable"), ")"), catalog.groups.map((group) => /* @__PURE__ */ import_react.default.createElement("optgroup", { key: group.id, label: group.name }, group.models.map((model) => /* @__PURE__ */ import_react.default.createElement("option", { key: model.id, value: modelKey(group.id, model.id) }, model.name)))))), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("effort") }, /* @__PURE__ */ import_react.default.createElement("select", { value: draft.reasoningEffort ?? "", disabled: efforts.length === 0, onChange: (event) => update({ reasoningEffort: event.target.value || void 0 }) }, /* @__PURE__ */ import_react.default.createElement("option", { value: "" }, t("defaultEffort")), draft.reasoningEffort && !efforts.some((effort) => effort.id === draft.reasoningEffort) && /* @__PURE__ */ import_react.default.createElement("option", { value: draft.reasoningEffort }, draft.reasoningEffort, " (", t("unavailable"), ")"), efforts.map((effort) => /* @__PURE__ */ import_react.default.createElement("option", { key: effort.id, value: effort.id }, effort.name)))), /* @__PURE__ */ import_react.default.createElement(Field, { label: t("permission"), wide: true, help: activePermission?.description }, /* @__PURE__ */ import_react.default.createElement("select", { required: true, value: draft.permission, onChange: (event) => update({ permission: event.target.value }) }, /* @__PURE__ */ import_react.default.createElement("option", { value: "" }, t("pickPermission")), !availablePermission && draft.permission && /* @__PURE__ */ import_react.default.createElement("option", { value: draft.permission }, formatPermissionLabel(draft.permission, draft.permission, tp), " (", t("unavailable"), ")"), catalog.permissions.map((option) => /* @__PURE__ */ import_react.default.createElement("option", { key: option.value, value: option.value }, formatPermissionLabel(option.value, option.name, tp))))))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-section" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-inline-switch" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-pref-text" }, /* @__PURE__ */ import_react.default.createElement("strong", null, t("sessionRowBadgeTitle")), /* @__PURE__ */ import_react.default.createElement("p", null, t("sessionRowBadgeDesc"))), /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": Boolean(draft.showSessionRowBadge),
      "aria-label": t("sessionRowBadgeTitle"),
      className: draft.showSessionRowBadge ? "wb-switch is-on" : "wb-switch",
      disabled: working,
      onClick: () => void togglePin()
    },
    /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-switch-thumb", "aria-hidden": "true" })
  ))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-section" }, /* @__PURE__ */ import_react.default.createElement(Field, { label: t("sectionRole"), wide: true, extra: `${draft.role.length} / 16000` }, /* @__PURE__ */ import_react.default.createElement("textarea", { rows: 5, maxLength: 16e3, value: draft.role, placeholder: t("rolePlaceholder"), onChange: (event) => update({ role: event.target.value }) })))), deleting && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-alert wb-alert-danger" }, /* @__PURE__ */ import_react.default.createElement("span", null, t("deleteHint")), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-alert-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm", disabled: working, onClick: () => setDeleting(false) }, t("cancel")), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm wb-btn-danger-solid", disabled: working, onClick: () => void persist(config.bots.filter((bot) => bot.id !== draft.id)) }, t("confirmDelete")))), error && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-alert wb-alert-danger", role: "alert" }, /* @__PURE__ */ import_react.default.createElement("span", null, error), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-sm", onClick: () => refresh() }, t("retry"))), /* @__PURE__ */ import_react.default.createElement("footer", { className: "wb-editor-footer" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-editor-footer-left" }, !creating && /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-danger", disabled: working || deleting, onClick: () => setDeleting(true) }, t("delete"))), /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-editor-footer-right" }, feedback && /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-saved-badge", role: "status" }, /* @__PURE__ */ import_react.default.createElement(CheckIcon, null), feedback), creating && /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn", disabled: working, onClick: cancelCreate }, t("cancel")), /* @__PURE__ */ import_react.default.createElement("button", { type: "submit", className: "wb-btn wb-btn-primary", disabled: working || deleting }, t(creating ? "createBot" : "save"))))))))));
}
function HeaderAction({ actions, botsStore, sessionRevision, botSwitcher, t, useSession }) {
  const sessionId = useSession((state) => state.sessionId);
  if (!sessionId) return null;
  return /* @__PURE__ */ import_react.default.createElement(
    SessionBotControl,
    {
      key: sessionId,
      sessionId,
      actions,
      botsStore,
      sessionRevision,
      botSwitcher,
      t
    }
  );
}
function SessionBotControl({ sessionId, actions, botsStore, sessionRevision, botSwitcher, t }) {
  const configVersion = (0, import_react.useSyncExternalStore)(
    botsStore.subscribe,
    () => botsStore.getSnapshot().version ?? ""
  );
  const revision = (0, import_react.useSyncExternalStore)(
    sessionRevision.subscribe,
    sessionRevision.getSnapshot
  );
  const isOpen = (0, import_react.useSyncExternalStore)(
    botSwitcher.subscribe,
    () => botSwitcher.getSnapshot()?.sessionId === sessionId
  );
  const [sessionInfo, setSessionInfo] = (0, import_react.useState)(null);
  const [detaching, setDetaching] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    let active = true;
    actions.sessionState(sessionId).then((info) => {
      if (!active) return;
      setSessionInfo(info);
      botSwitcher.sync(sessionId, info);
    }).catch((error) => {
      console.warn("Workspace Bot session state could not be loaded", error);
    });
    return () => {
      active = false;
    };
  }, [actions, sessionId, configVersion, revision, botSwitcher]);
  (0, import_react.useEffect)(() => () => {
    botSwitcher.closeFor(sessionId);
  }, [botSwitcher, sessionId]);
  if (!sessionInfo) return null;
  const { bot, workspaceId, workspaces } = sessionInfo;
  function toggleMenu(event) {
    if (detaching) return;
    const rect = event.currentTarget.getBoundingClientRect();
    botSwitcher.toggle({ sessionId, bot, workspaceId, workspaces, rect });
  }
  async function handleDetach(event) {
    event.stopPropagation();
    if (detaching || !bot) return;
    setDetaching(true);
    botSwitcher.close();
    try {
      await actions.detach(sessionId);
      setSessionInfo((prev) => prev ? { ...prev, bot: null } : prev);
    } catch (error) {
      console.warn("Workspace Bot could not be detached", error);
    } finally {
      setDetaching(false);
    }
  }
  const wrapClass = [
    "wb-session-switcher",
    isOpen ? "is-open" : "",
    !bot ? "is-empty" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ import_react.default.createElement("div", { className: wrapClass }, /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      className: bot ? "wb-session-trigger" : "wb-session-trigger is-empty",
      type: "button",
      title: bot ? t("switchBot") : t("chooseBot"),
      "aria-haspopup": "menu",
      "aria-expanded": isOpen,
      disabled: detaching,
      onClick: toggleMenu
    },
    bot ? /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: bot.avatarColor, avatarImage: bot.avatarImage, seed: bot.id, size: "xs" }) : /* @__PURE__ */ import_react.default.createElement(BotIcon, { size: 13 }),
    /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-role-name" }, bot ? bot.name : t("chooseBot")),
    /* @__PURE__ */ import_react.default.createElement(ChevronDownIcon, { size: 12 })
  ), bot && /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      className: "wb-session-detach",
      title: t("detachBot"),
      "aria-label": t("detachBot"),
      disabled: detaching,
      onClick: (event) => void handleDetach(event)
    },
    /* @__PURE__ */ import_react.default.createElement(CloseIcon, { size: 12 })
  ));
}
function BotSwitcherPopover({ botSwitcher, botsStore, actions, t }) {
  const menu = (0, import_react.useSyncExternalStore)(botSwitcher.subscribe, botSwitcher.getSnapshot);
  const bots = (0, import_react.useSyncExternalStore)(botsStore.subscribe, () => botsStore.getSnapshot().bots);
  const [switchingId, setSwitchingId] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)("");
  const menuRef = (0, import_react.useRef)(null);
  const [coords, setCoords] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    setError("");
    setSwitchingId(null);
  }, [menu?.sessionId, menu === null]);
  (0, import_react.useLayoutEffect)(() => {
    if (!menu) {
      setCoords(null);
      return;
    }
    const margin = 8;
    const width = menuRef.current?.offsetWidth || 264;
    const height = menuRef.current?.offsetHeight || 220;
    const { rect } = menu;
    let left = rect.right - width;
    if (left < margin) left = Math.max(margin, rect.left);
    if (left + width > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - width - margin);
    }
    let top = rect.bottom + 6;
    if (top + height > window.innerHeight - margin && rect.top > height + margin) {
      top = Math.max(margin, rect.top - height - 6);
    }
    setCoords({ left: Math.round(left), top: Math.round(top) });
  }, [menu, bots.length, error]);
  (0, import_react.useEffect)(() => {
    if (!menu) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        botSwitcher.close();
      }
    };
    const onResize = () => botSwitcher.close();
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", onResize);
    };
  }, [menu, botSwitcher]);
  if (!menu) return null;
  const { sessionId, bot: currentBot, workspaceId, workspaces } = menu;
  const workspaceNames = new Map((workspaces ?? []).map((item) => [item.id, item.title]));
  const localBots = workspaceId ? bots.filter((item) => item.workspaceId === workspaceId) : [];
  const otherBots = workspaceId ? bots.filter((item) => item.workspaceId !== workspaceId) : bots;
  async function pickBot(targetBot) {
    if (switchingId !== null) return;
    if (currentBot?.id === targetBot.id) {
      botSwitcher.close();
      return;
    }
    setSwitchingId(targetBot.id);
    setError("");
    try {
      await actions.assign(sessionId, targetBot.id);
      botSwitcher.close();
    } catch (err) {
      setError(t("actionFailed") + err.message);
    } finally {
      setSwitchingId(null);
    }
  }
  function openSettings() {
    botSwitcher.close();
    actions.settings();
  }
  function renderItem(item, showWorkspace) {
    const selected = currentBot?.id === item.id;
    const wsTitle = workspaceNames.get(item.workspaceId) ?? t("unavailable");
    return /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        key: item.id,
        type: "button",
        role: "menuitemradio",
        "aria-checked": selected,
        className: selected ? "wb-switcher-item is-selected" : "wb-switcher-item",
        disabled: switchingId !== null,
        onClick: () => void pickBot(item)
      },
      /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: item.avatarColor, avatarImage: item.avatarImage, seed: item.id, size: "xs" }),
      /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-switcher-name" }, item.name),
      showWorkspace && /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-switcher-ws" }, wsTitle),
      selected && /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-switcher-check" }, /* @__PURE__ */ import_react.default.createElement(CheckIcon, { size: 13 }))
    );
  }
  const style = coords ? { left: `${coords.left}px`, top: `${coords.top}px` } : { left: `${Math.max(8, Math.round(menu.rect.left))}px`, top: `${Math.round(menu.rect.bottom + 6)}px`, visibility: "hidden" };
  return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(
    "div",
    {
      className: "wb-switcher-backdrop",
      role: "presentation",
      onMouseDown: () => botSwitcher.close()
    }
  ), /* @__PURE__ */ import_react.default.createElement(
    "div",
    {
      ref: menuRef,
      className: "wb-switcher-menu",
      style,
      role: "menu",
      "aria-label": t("switchBot")
    },
    error && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-error", role: "alert" }, error),
    /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-list" }, bots.length === 0 && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-empty" }, t("noBotsConfigured")), localBots.length > 0 && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-group-label" }, t("currentWorkspaceGroup")), localBots.map((item) => renderItem(item, false))), localBots.length > 0 && otherBots.length > 0 && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-divider" }), otherBots.length > 0 && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, workspaceId && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-group-label" }, t("otherWorkspacesGroup")), otherBots.map((item) => renderItem(item, true)))),
    /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-switcher-footer" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-switcher-manage", onClick: openSettings }, /* @__PURE__ */ import_react.default.createElement(SettingsIcon, { size: 13 }), /* @__PURE__ */ import_react.default.createElement("span", null, t("settings"))))
  ));
}
function SessionRowBadge({ sessionId, useSessionBadges }) {
  const badge = useSessionBadges((items) => items[sessionId] ?? null);
  if (!badge) return null;
  return /* @__PURE__ */ import_react.default.createElement("span", { className: "wb-row-badge", title: badge.name, "aria-label": badge.name }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: badge.avatarColor, avatarImage: badge.avatarImage, seed: badge.name, size: "xs" }));
}
function SessionRowHover({ sessionId, useSessionBadges, t }) {
  const badge = useSessionBadges((items) => items[sessionId] ?? null);
  if (!badge) return null;
  const excerpt = badge.role.trim();
  return /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-row-hover" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-row-hover-head" }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: badge.avatarColor, avatarImage: badge.avatarImage, seed: badge.name, size: "xs" }), /* @__PURE__ */ import_react.default.createElement("strong", null, badge.name), /* @__PURE__ */ import_react.default.createElement("span", null, t("sessionRowHoverLabel"))), excerpt && /* @__PURE__ */ import_react.default.createElement("p", { className: "wb-row-hover-role" }, excerpt));
}
function BotQuickLaunch({ botId: botId2, botsStore, actions, t }) {
  const bot = (0, import_react.useSyncExternalStore)(
    botsStore.subscribe,
    () => botsStore.getSnapshot().bots.find((item) => item.id === botId2) ?? null
  );
  const [error, setError] = (0, import_react.useState)("");
  const launchedRef = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    if (launchedRef.current === botId2) return;
    launchedRef.current = botId2;
    let active = true;
    actions.open(botId2, true).then(() => {
      if (active) actions.back();
    }).catch((err) => {
      if (active) {
        launchedRef.current = null;
        setError(err.message);
      }
    });
    return () => {
      active = false;
    };
  }, [actions, botId2]);
  return /* @__PURE__ */ import_react.default.createElement("main", { className: "wb-page" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-scroll" }, /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-container" }, /* @__PURE__ */ import_react.default.createElement("section", { className: "wb-state-card", role: error ? "alert" : "status" }, /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: bot?.avatarColor, avatarImage: bot?.avatarImage, seed: botId2, size: "lg" }), /* @__PURE__ */ import_react.default.createElement("h2", { className: "wb-launch-name" }, bot?.name || t("title")), /* @__PURE__ */ import_react.default.createElement("p", { className: "wb-state-text" }, error ? t("actionFailed") + error : t("openingBot")), error && /* @__PURE__ */ import_react.default.createElement("div", { className: "wb-alert-actions" }, /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn", onClick: actions.back }, t("back")), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", className: "wb-btn wb-btn-primary", onClick: actions.settings }, t("settings")))))));
}
function Styles() {
  return /* @__PURE__ */ import_react.default.createElement("style", null, client_default);
}
function createSidebarPinPersistence(ctx, ts) {
  let pref = readPinPref();
  const listeners = /* @__PURE__ */ new Set();
  let applyingSynthetic = false;
  let rafId = 0;
  function emit(next) {
    pref = next;
    writePinPref(pref);
    for (const listener of listeners) listener();
  }
  function panelIndex() {
    const labelToId = /* @__PURE__ */ new Map();
    const allIds = [];
    const entries = typeof ctx.slots.entriesOfSlot === "function" ? ctx.slots.entriesOfSlot(panelListSlot) : [];
    for (const entry of entries) {
      const id = entry?.options?.id;
      if (typeof id !== "string" || !id) continue;
      allIds.push(id);
      const label = resolvePanelLabel(entry.options);
      if (label) labelToId.set(label, id);
    }
    return { labelToId, allIds };
  }
  function findPanelNav() {
    if (typeof document === "undefined") return null;
    const navLabel = ts("panels.label");
    if (navLabel && navLabel !== "panels.label") {
      for (const nav of document.querySelectorAll("nav[aria-label]")) {
        if (nav.getAttribute("aria-label") === navLabel) return nav;
      }
    }
    return document.querySelector("[data-sidebar-scrollport] > nav");
  }
  function readVisiblePanelLabels(nav) {
    const labels = /* @__PURE__ */ new Set();
    if (!nav) return labels;
    for (const child of nav.children) {
      if (child.tagName !== "DIV") continue;
      const first = child.querySelector("button");
      if (!first || first.hasAttribute("aria-haspopup")) continue;
      const label = first.getAttribute("aria-label") || first.textContent?.trim();
      if (label) labels.add(label);
    }
    return labels;
  }
  function applySavedUnpins() {
    if (!pref.enabled || pref.unpinned.length === 0) return;
    const nav = findPanelNav();
    if (!nav) return;
    const { labelToId } = panelIndex();
    const targetSet = new Set(pref.unpinned);
    const toClick = [];
    for (const child of nav.children) {
      if (child.tagName !== "DIV") continue;
      const buttons = child.querySelectorAll("button");
      if (buttons.length < 2) continue;
      const mainBtn = buttons[0];
      const unpinBtn = buttons[1];
      if (mainBtn.hasAttribute("aria-haspopup") || unpinBtn.hasAttribute("aria-haspopup")) continue;
      const label = mainBtn.getAttribute("aria-label") || mainBtn.textContent?.trim();
      if (!label) continue;
      const id = labelToId.get(label);
      if (id && targetSet.has(id) || targetSet.has(label)) {
        toClick.push(unpinBtn);
      }
    }
    if (toClick.length === 0) return;
    const prevFocus = document.activeElement;
    applyingSynthetic = true;
    try {
      for (const btn of toClick) btn.click();
    } finally {
      applyingSynthetic = false;
    }
    if (prevFocus && prevFocus !== document.body && prevFocus instanceof HTMLElement && document.contains(prevFocus)) {
      prevFocus.focus({ preventScroll: true });
    }
  }
  function scheduleApply() {
    if (typeof window === "undefined" || !pref.enabled || pref.unpinned.length === 0) return;
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      applySavedUnpins();
    });
  }
  function recordUnpinned(idOrLabel) {
    if (!idOrLabel || idOrLabel === "plugins") return;
    if (pref.unpinned.includes(idOrLabel)) return;
    emit({ ...pref, unpinned: [...pref.unpinned, idOrLabel] });
  }
  function recordPinned(id, label) {
    const next = pref.unpinned.filter((item) => item !== id && item !== label);
    if (next.length === pref.unpinned.length) return;
    emit({ ...pref, unpinned: next });
  }
  function snapshotCurrentlyUnpinned() {
    const nav = findPanelNav();
    if (!nav) return [];
    const visibleLabels = readVisiblePanelLabels(nav);
    if (visibleLabels.size === 0) return [];
    const { labelToId } = panelIndex();
    const visibleIds = /* @__PURE__ */ new Set();
    for (const label of visibleLabels) {
      const id = labelToId.get(label);
      if (id) visibleIds.add(id);
    }
    const hidden = [];
    for (const [, id] of labelToId) {
      if (id !== "plugins" && !visibleIds.has(id)) hidden.push(id);
    }
    return hidden;
  }
  if (typeof document !== "undefined") {
    const onClick = (event) => {
      if (applyingSynthetic || !pref.enabled) return;
      const target = event.target instanceof Element ? event.target.closest("button") : null;
      if (!target) return;
      const nav = findPanelNav();
      if (nav && nav.contains(target)) {
        const row = target.closest("div");
        if (row && row.parentElement === nav) {
          const buttons = row.querySelectorAll("button");
          if (buttons.length >= 2 && target === buttons[1] && !buttons[0].hasAttribute("aria-haspopup")) {
            const label = buttons[0].getAttribute("aria-label") || buttons[0].textContent?.trim();
            if (label) {
              const { labelToId } = panelIndex();
              recordUnpinned(labelToId.get(label) ?? label);
            }
          }
        }
        return;
      }
      if (target.getAttribute("role") === "menuitem") {
        const row = target.parentElement?.parentElement;
        const first = row?.firstElementChild;
        if (first && first.tagName === "BUTTON" && first !== target && first.getAttribute("role") === "menuitem") {
          const label = first.textContent?.trim();
          if (label) {
            const { labelToId } = panelIndex();
            recordPinned(labelToId.get(label) ?? label, label);
          }
        }
      }
    };
    document.addEventListener("click", onClick, true);
    let observedRoot = null;
    const observer = typeof MutationObserver === "function" ? new MutationObserver(() => {
      if (!pref.enabled || pref.unpinned.length === 0) return;
      const nav = findPanelNav();
      const sidebarRoot = nav?.parentElement;
      if (sidebarRoot && observedRoot !== sidebarRoot) {
        observer.disconnect();
        observer.observe(sidebarRoot, { childList: true, subtree: true });
        observedRoot = sidebarRoot;
      }
      scheduleApply();
    }) : null;
    if (observer) {
      const initialRoot = findPanelNav()?.parentElement ?? document.body;
      observedRoot = initialRoot;
      observer.observe(initialRoot, { childList: true, subtree: true });
    }
    const unsubSlots = typeof ctx.slots.subscribe === "function" ? ctx.slots.subscribe(panelListSlot, scheduleApply) : () => {
    };
    ctx.effect(() => () => {
      document.removeEventListener("click", onClick, true);
      observer?.disconnect();
      unsubSlots();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });
    scheduleApply();
  }
  return {
    getSnapshot: () => pref,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    toggle() {
      const nextEnabled = !pref.enabled;
      const merged = nextEnabled ? [.../* @__PURE__ */ new Set([...pref.unpinned, ...snapshotCurrentlyUnpinned()])] : pref.unpinned;
      emit({ enabled: nextEnabled, unpinned: merged });
      if (nextEnabled) scheduleApply();
    },
    clear() {
      emit({ ...pref, unpinned: [] });
    }
  };
}
var inject = ["slots", "locale", "layout", "uiWorkspace", "remote"];
async function apply(ctx) {
  ctx.effect(() => ctx.locale.register("workspaceBot", { zh: zh_default, en: en_default }));
  const t = ctx.locale.bind("workspaceBot");
  const tp = ctx.locale.bind("settings.permission");
  const ts = ctx.locale.bind("sidebar");
  await ctx.remote.$mount(workspaceBotRemote);
  ctx.inject(["remote.workspaceBot"], (scope) => register(scope, t, tp, ts));
}
function register(ctx, t, tp, ts) {
  const pinControl = createSidebarPinPersistence(ctx, ts);
  let state = { bots: [] };
  let request = 0;
  const botListeners = /* @__PURE__ */ new Set();
  const botsStore = {
    getSnapshot: () => state,
    subscribe(listener) {
      botListeners.add(listener);
      return () => botListeners.delete(listener);
    }
  };
  let badgeState = {};
  let badgeRequest = 0;
  let botSessionIds = /* @__PURE__ */ new Set();
  let botSessionIdsLoaded = false;
  let sessionIdsRequest = 0;
  let sessionIdsInflight = null;
  let sessionRev = 0;
  const sessionRevListeners = /* @__PURE__ */ new Set();
  const sessionRevision = {
    getSnapshot: () => sessionRev,
    subscribe(listener) {
      sessionRevListeners.add(listener);
      return () => sessionRevListeners.delete(listener);
    },
    bump() {
      sessionRev += 1;
      for (const listener of sessionRevListeners) listener();
    }
  };
  let switcherState = null;
  const switcherListeners = /* @__PURE__ */ new Set();
  function emitSwitcher(next) {
    switcherState = next;
    for (const listener of switcherListeners) listener();
  }
  const botSwitcher = {
    getSnapshot: () => switcherState,
    subscribe(listener) {
      switcherListeners.add(listener);
      return () => switcherListeners.delete(listener);
    },
    open(next) {
      emitSwitcher(next);
    },
    close() {
      if (switcherState === null) return;
      emitSwitcher(null);
    },
    closeFor(sessionId) {
      if (switcherState?.sessionId !== sessionId) return;
      emitSwitcher(null);
    },
    toggle(next) {
      if (switcherState && switcherState.sessionId === next.sessionId) {
        emitSwitcher(null);
        return;
      }
      emitSwitcher(next);
    },
    sync(sessionId, info) {
      if (!switcherState || switcherState.sessionId !== sessionId) return;
      const next = {
        ...switcherState,
        bot: info.bot,
        workspaceId: info.workspaceId,
        workspaces: info.workspaces
      };
      if (JSON.stringify(switcherState) !== JSON.stringify(next)) {
        emitSwitcher(next);
      }
    }
  };
  const pinnedEntries = /* @__PURE__ */ new Map();
  const badgeListeners = /* @__PURE__ */ new Set();
  const sessionBadges = {
    getSnapshot: () => badgeState,
    subscribe(listener) {
      badgeListeners.add(listener);
      return () => badgeListeners.delete(listener);
    }
  };
  function disposeEntry(entry) {
    for (const dispose of entry.disposers.reverse()) {
      try {
        dispose();
      } catch {
      }
    }
  }
  function clearPinnedPanels() {
    for (const entry of pinnedEntries.values()) disposeEntry(entry);
    pinnedEntries.clear();
  }
  let rowBadgePos = readRowBadgePos();
  let rowBadgeDisposer = null;
  const rowBadgePosListeners = /* @__PURE__ */ new Set();
  function syncRowBadgeSlot(position) {
    if (rowBadgeDisposer) {
      try {
        rowBadgeDisposer();
      } catch {
      }
      rowBadgeDisposer = null;
    }
    const targetSlot = position === "trailing" ? sessionRowTrailingSlot : position === "leading" ? sessionRowLeadingSlot : null;
    if (!targetSlot) return;
    rowBadgeDisposer = ctx.slots.inject(targetSlot, () => ctx.slots.register({
      name: targetSlot,
      id: panelId,
      order: 20,
      inject: () => ({ hooks: { sessionBadges } })
    }, SessionRowBadge));
  }
  const rowBadgeControl = {
    getSnapshot: () => rowBadgePos,
    subscribe(listener) {
      rowBadgePosListeners.add(listener);
      return () => rowBadgePosListeners.delete(listener);
    },
    set(next) {
      if (!ROW_BADGE_POSITIONS.includes(next) || next === rowBadgePos) return;
      rowBadgePos = next;
      writeRowBadgePos(next);
      syncRowBadgeSlot(next);
      for (const listener of rowBadgePosListeners) listener();
    }
  };
  ctx.effect(() => () => {
    clearPinnedPanels();
    botSwitcher.close();
    if (rowBadgeDisposer) {
      try {
        rowBadgeDisposer();
      } catch {
      }
      rowBadgeDisposer = null;
    }
  });
  const uiWorkspace = ctx.get?.("uiWorkspace") ?? ctx.uiWorkspace;
  if (uiWorkspace && typeof uiWorkspace.createInWorkspace === "function") {
    const originalCreateInWorkspace = uiWorkspace.createInWorkspace;
    const hadOwnCreateInWorkspace = Object.prototype.hasOwnProperty.call(uiWorkspace, "createInWorkspace");
    const guardedCreateInWorkspace = async function guardedCreateInWorkspace2(workspace, options) {
      if (!botSessionIdsLoaded) {
        await (sessionIdsInflight ?? refreshBotSessionIds());
      }
      if (workspace && Array.isArray(workspace.sessionIds) && botSessionIds.size > 0) {
        const filtered = workspace.sessionIds.filter((id) => !botSessionIds.has(id));
        if (filtered.length !== workspace.sessionIds.length) {
          return originalCreateInWorkspace.call(this, { ...workspace, sessionIds: filtered }, options);
        }
      }
      return originalCreateInWorkspace.call(this, workspace, options);
    };
    uiWorkspace.createInWorkspace = guardedCreateInWorkspace;
    ctx.effect(() => () => {
      if (uiWorkspace.createInWorkspace !== guardedCreateInWorkspace) return;
      if (hadOwnCreateInWorkspace) {
        uiWorkspace.createInWorkspace = originalCreateInWorkspace;
      } else {
        delete uiWorkspace.createInWorkspace;
      }
    });
  }
  async function call(method, ...args) {
    const result = await ctx.remote.workspaceBot[method](...args);
    if (!result.ok) throw result.error;
    return result.value;
  }
  function publishBadges(next) {
    badgeState = next;
    for (const listener of badgeListeners) listener();
  }
  function hasAnyRowBadge(config) {
    return config.bots.some((bot) => Boolean(bot.showSessionRowBadge));
  }
  async function refreshBadges() {
    const token2 = ++badgeRequest;
    try {
      const items = await call("sessionBadges");
      if (token2 === badgeRequest) publishBadges(items);
    } catch {
    }
  }
  function refreshBotSessionIds() {
    const token2 = ++sessionIdsRequest;
    const pending = call("sessionIds").then((ids) => {
      if (token2 === sessionIdsRequest) {
        botSessionIds = new Set(ids);
        botSessionIdsLoaded = true;
      }
    }).catch(() => {
    }).finally(() => {
      if (sessionIdsInflight === pending) sessionIdsInflight = null;
    });
    sessionIdsInflight = pending;
    return pending;
  }
  function syncPinnedPanels(bots) {
    const pinned = bots.filter((bot) => Boolean(bot.showSessionRowBadge));
    const desired = new Map(pinned.map((bot, index) => [bot.id, { bot, order: 26 + index * 0.01 }]));
    for (const [botId2, entry] of [...pinnedEntries.entries()]) {
      const target = desired.get(botId2);
      if (!target || entry.name !== target.bot.name || entry.order !== target.order) {
        disposeEntry(entry);
        pinnedEntries.delete(botId2);
      }
    }
    for (const [botId2, { bot, order }] of desired) {
      if (pinnedEntries.has(botId2)) continue;
      const entryId = `${panelId}:${botId2}`;
      const PinnedIcon = ({ size = 16 }) => {
        const current = (0, import_react.useSyncExternalStore)(
          botsStore.subscribe,
          () => botsStore.getSnapshot().bots.find((item) => item.id === botId2) ?? bot
        );
        return /* @__PURE__ */ import_react.default.createElement(BotAvatar, { avatarColor: current.avatarColor, avatarImage: current.avatarImage, seed: botId2, size: "panel", pixelSize: size });
      };
      const disposers = [
        ctx.slots.inject(panelListSlot, () => ctx.slots.register({
          name: panelListSlot,
          id: entryId,
          order,
          label: () => botsStore.getSnapshot().bots.find((item) => item.id === botId2)?.name ?? bot.name,
          locale: "workspaceBot"
        }, PinnedIcon)),
        ctx.slots.inject("main", () => ctx.slots.register({
          name: "main",
          key: entryId,
          inject: () => ({ botId: botId2, botsStore, actions, t })
        }, BotQuickLaunch))
      ];
      pinnedEntries.set(botId2, { disposers, name: bot.name, order });
    }
  }
  function publish(next) {
    state = next;
    for (const listener of botListeners) listener();
    syncPinnedPanels(next.bots);
    void refreshBotSessionIds();
    if (hasAnyRowBadge(next)) {
      void refreshBadges();
    } else {
      badgeRequest += 1;
      if (Object.keys(badgeState).length > 0) publishBadges({});
    }
  }
  const actions = {
    async load() {
      const token2 = ++request;
      const config = await call("list");
      if (token2 === request) publish(config);
      return config;
    },
    catalog: () => call("catalog"),
    async save(version, nextBots) {
      const config = await call("save", { version, bots: nextBots });
      request += 1;
      publish(config);
      return config;
    },
    async open(id, fresh) {
      const { sessionId } = await call("open", { id, fresh });
      botSessionIds.add(sessionId);
      if (hasAnyRowBadge(state)) void refreshBadges();
      ctx.uiWorkspace.openSession(sessionId);
    },
    history: (offset) => call("history", { offset }),
    async reopen(id) {
      const { sessionId } = await call("reopen", id);
      botSessionIds.add(sessionId);
      if (hasAnyRowBadge(state)) void refreshBadges();
      ctx.uiWorkspace.openSession(sessionId);
    },
    settings: () => ctx.layout.selectPanel(panelId),
    back: () => ctx.layout.selectPanel(null),
    async sessionState(sessionId) {
      const value = await call("sessionState", sessionId);
      if (value.bot) botSessionIds.add(sessionId);
      else botSessionIds.delete(sessionId);
      return value;
    },
    async assign(sessionId, botId2) {
      const value = await call("assign", { sessionId, botId: botId2 });
      botSessionIds.add(sessionId);
      sessionRevision.bump();
      if (hasAnyRowBadge(state)) void refreshBadges();
      return value;
    },
    async detach(sessionId) {
      const result = await call("detach", sessionId);
      botSessionIds.delete(sessionId);
      sessionRevision.bump();
      if (hasAnyRowBadge(state)) void refreshBadges();
      return result;
    }
  };
  const loadSidebar = () => {
    void refreshBotSessionIds();
    void actions.load().catch(() => {
    });
  };
  ctx.on("connection/reset", loadSidebar);
  loadSidebar();
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({ name: "shell.overlay", id: panelId }, Styles));
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({
    name: "shell.overlay",
    id: `${panelId}:bot-switcher`,
    inject: () => ({ botSwitcher, botsStore, actions, t })
  }, BotSwitcherPopover));
  ctx.slots.inject(panelListSlot, () => ctx.slots.register({
    name: panelListSlot,
    id: panelId,
    order: 25,
    label: () => t("title"),
    locale: "workspaceBot"
  }, BotPanelIcon));
  syncRowBadgeSlot(rowBadgePos);
  ctx.slots.inject(sessionRowHoverSlot, () => ctx.slots.register({
    name: sessionRowHoverSlot,
    id: panelId,
    order: 20,
    inject: () => ({ t, hooks: { sessionBadges } })
  }, SessionRowHover));
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: panelId,
    inject: () => ({ actions, pinControl, rowBadgeControl, t, tp })
  }, Settings));
  for (const name of roleSlots) {
    ctx.slots.inject(name, () => ctx.slots.register({
      name,
      id: panelId,
      order: 5,
      inject: () => ({ actions, botsStore, sessionRevision, botSwitcher, t })
    }, HeaderAction));
  }
}
return module.exports; } });
