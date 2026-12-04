import { createHash, randomUUID } from 'node:crypto';
import { Service } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
import { z } from 'zod';
import { defineDomain, domainTable } from '@deepseek-ai/dsh-storage-domain';
import { RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { avatarColorIds, botSchema, botsSchema, workspaceBotRemote } from './src/protocol.js';

const botConfig = Schema.object({
  id: Schema.string().required(),
  name: Schema.string().required(),
  workspaceId: Schema.string().required(),
  provider: Schema.string().required(),
  model: Schema.string().required(),
  reasoningEffort: Schema.string(),
  permission: Schema.string().required(),
  role: Schema.string().default(''),
  showSessionRowBadge: Schema.boolean().default(false),
  avatarColor: Schema.union(avatarColorIds.map(id => Schema.const(id))),
  avatarImage: Schema.string(),
});

const sessionDomain = defineDomain({
  name: 'workspace_bot',
  version: 1,
  layout: 'per-record',
  tables: {
    sessions: domainTable(z.strictObject({
      bot: botSchema,
      phase: z.enum(['pending', 'initialized', 'ready']),
      lastOpenedAt: z.number(),
    })),
  },
});

function revision(state) {
  return createHash('sha256').update(JSON.stringify(state)).digest('hex');
}

function selection({ provider, model, reasoningEffort }) {
  return { provider, model, ...(reasoningEffort ? { reasoningEffort } : {}) };
}

function badRequest(message) {
  return new RemoteError('gateway/bad-request', message, {});
}

export default class WorkspaceBot extends TypertRemoteService {
  static inject = [
    'agents', 'configEditor', 'llm', 'permissionPresets', 'sessionController',
    'sessionPersistence', 'sessions', 'storageDomain', 'typert', 'workspaceRegistry',
  ];

  static Config = Schema.object({ bots: Schema.array(botConfig).default([]).volatile() });

  constructor(ctx, config) {
    super(ctx, 'workspaceBot');
    this.config = config;
    this.entry = ctx.fiber.entry;
    this.pending = new Map();
    this.promptSections = new Map();
    this.recency = { last: 0 };
  }

  async [Service.init]() {
    const domain = await this.ctx.storageDomain.open(sessionDomain);
    const sessions = domain.table('sessions');
    this.sessions = sessions;
    for (const [, record] of sessions.entries()) {
      this.recency.last = Math.max(this.recency.last, record.lastOpenedAt);
    }
    this.ctx.effect(() => async () => {
      await Promise.allSettled(this.pending.values());
      await domain.close();
    });
    this.ctx.effect(() => async () => {
      const sections = [...this.promptSections.values()];
      this.promptSections.clear();
      await Promise.allSettled(sections.map(entry => entry.dispose()));
    });
    this.ctx.on('agent/disposed', ({ agent }) => {
      const entry = this.promptSections.get(agent);
      this.promptSections.delete(agent);
      if (entry) void entry.dispose();
    });
    this.ctx.on('agent/created', async ({ agent }) => {
      const record = sessions.get(agent.id);
      if (record === undefined) return;
      if (record.phase === 'pending') {
        agent.model.select(selection(record.bot));
        this.ctx.permissionPresets.set(agent.session, record.bot.permission);
        await sessions.put(agent.id, { ...record, phase: 'initialized' });
      }
      this.installRole(agent, record);
    });
    for (const agent of this.ctx.agents.list()) {
      const record = sessions.get(agent.id);
      if (record !== undefined) this.installRole(agent, record);
    }
    this.ctx.typert.register({
      package: workspaceBotRemote.package,
      face: 'host',
      schemas: [],
      invocations: workspaceBotRemote.descriptors,
      model: { services: [], events: [], objects: [] },
    });
  }

  resolveBotSnapshot(record, configured) {
    const current = configured !== undefined
      ? configured.get(record.bot.id)
      : this.configuration().bots.find(bot => bot.id === record.bot.id);
    return {
      name: current?.name ?? record.bot.name,
      role: current !== undefined ? current.role : record.bot.role,
      ...this.avatarFields(current, record.bot),
    };
  }

  installRole(agent, record) {
    const nextRole = this.resolveBotSnapshot(record).role;
    const normalized = nextRole.trim() ? nextRole : '';
    const existing = this.promptSections.get(agent);
    if (existing?.text === normalized) return;
    if (existing) {
      this.promptSections.delete(agent);
      void existing.dispose();
    }
    if (!normalized) return;
    const prompt = agent.ctx.systemPrompt;
    const dispose = prompt.section({
      name: 'workspace-bot-role',
      order: prompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX') + 1,
      text: normalized,
      interpolate: false,
    });
    this.promptSections.set(agent, { text: normalized, dispose });
  }

  syncActiveRoles() {
    for (const agent of this.ctx.agents.list()) {
      const record = this.sessions.get(agent.id);
      if (record !== undefined) this.installRole(agent, record);
    }
  }

  requireOwner() {
    const principal = this.ctx.invocation?.peer.principal;
    if (principal !== undefined && principal.kind !== 'owner') {
      throw new RemoteError('remote-access/denied', 'Workspace Bots require an owner connection.', {
        action: this.ctx.invocation.request.namespace + '/' + this.ctx.invocation.request.method,
        reason: 'no-allow',
      });
    }
  }

  configuration() {
    const bots = botsSchema.parse(this.config.bots.get());
    return { version: revision(bots), bots };
  }

  list() {
    this.requireOwner();
    return this.configuration();
  }

  async catalog() {
    this.requireOwner();
    const modelCatalog = await this.ctx.sessionController.modelCatalog();
    const permissionCatalog = this.ctx.permissionPresets.catalog();
    return {
      workspaces: this.ctx.workspaceRegistry.list().map(({ id, title }) => ({ id, title })),
      groups: modelCatalog.groups.map(({ id, name, models }) => ({
        id, name, models: models.map(({ id, name, reasoning }) => ({
          id, name,
          ...(reasoning ? { reasoning: {
            efforts: reasoning.efforts.map(({ id, name }) => ({ id, name })),
            ...(reasoning.defaultEffort ? { defaultEffort: reasoning.defaultEffort } : {}),
          } } : {}),
        })),
      })),
      defaultModel: selection(modelCatalog.default),
      permissions: permissionCatalog.defaultOptions.map(({ value, name, description }) => ({
        value,
        name,
        ...(description ? { description } : {}),
      })),
      defaultPermission: permissionCatalog.defaultPreset,
    };
  }

  async save({ version, bots }) {
    this.requireOwner();
    if (this.entry === undefined) throw badRequest('This profile does not support editing Workspace Bot settings.');
    const current = this.configuration();
    if (current.version !== version) throw badRequest('Bot settings changed in another window. Reload before saving.');
    const existing = new Map(current.bots.map(bot => [bot.id, bot]));
    const changed = bots.filter(bot => JSON.stringify(existing.get(bot.id)) !== JSON.stringify(bot));
    for (const bot of changed) {
      const previous = existing.get(bot.id);
      if (!previous || previous.workspaceId !== bot.workspaceId) this.workspace(bot.workspaceId);
      if (!previous || previous.permission !== bot.permission) this.ctx.permissionPresets.resolve(bot.permission);
      if (!previous || JSON.stringify(selection(previous)) !== JSON.stringify(selection(bot))) {
        await this.ctx.llm.resolveCallConfig(selection(bot));
      }
    }
    await this.ctx.configEditor.edit(this.entry, config => {
      if (this.configuration().version !== version) throw badRequest('Bot settings changed in another window. Reload before saving.');
      return { ...config, bots };
    });
    this.syncActiveRoles();
    return this.list();
  }

  workspace(workspaceId) {
    const workspace = this.ctx.workspaceRegistry.get(workspaceId);
    if (workspace === undefined) throw badRequest('The Bot workspace is unavailable. Update its settings.');
    return workspace;
  }

  open(request) {
    this.requireOwner();
    const result = (this.pending.get(request.id) ?? Promise.resolve()).then(() => this.openBot(request));
    const settled = result.then(() => undefined, () => undefined);
    this.pending.set(request.id, settled);
    void settled.then(() => {
      if (this.pending.get(request.id) === settled) this.pending.delete(request.id);
    });
    return result;
  }

  openedAt() {
    this.recency.last = Math.max(Date.now(), this.recency.last + 1);
    return this.recency.last;
  }

  async openBot({ id, fresh }) {
    const bot = this.configuration().bots.find(candidate => candidate.id === id);
    if (!bot) throw badRequest('The Bot has been removed or is unavailable.');
    const workspace = this.workspace(bot.workspaceId);
    if (!fresh) {
      const previous = await this.findReusable(bot, workspace);
      if (previous !== undefined) return { sessionId: previous };
    }

    await this.ctx.llm.resolveCallConfig(selection(bot));
    this.ctx.permissionPresets.resolve(bot.permission);
    const sessionId = randomUUID();
    const record = { bot, phase: 'pending', lastOpenedAt: this.openedAt() };
    await this.sessions.put(sessionId, record);
    try {
      const created = await this.ctx.sessionController.create({ sessionId, workspaceId: workspace.id });
      if (created.sessionId !== sessionId || this.sessions.get(sessionId)?.phase !== 'initialized') {
        throw new Error('The host did not initialize the planned Bot session.');
      }
      await this.sessions.put(sessionId, { ...record, phase: 'ready', lastOpenedAt: this.openedAt() });
      return { sessionId };
    } catch (error) {
      // Keep the snapshot if the Session may have reached durable storage.
      try {
        if (!this.ctx.agents.get(sessionId) && !await this.ctx.sessionPersistence.stat(sessionId)) {
          await this.sessions.delete(sessionId);
        }
      } catch (recoveryError) {
        this.ctx.logger.warn('workspace-bot: could not verify the failed session', recoveryError);
      }
      throw error;
    }
  }

  async findReusable(bot, workspace) {
    const archived = new Set(this.ctx.workspaceRegistry.archivedSessionIds);
    const memberIds = new Set(workspace.sessionIds);
    const candidates = [...this.sessions.entries()]
      .filter(([sessionId, record]) => record.bot.id === bot.id
        && record.bot.workspaceId === workspace.id && !archived.has(sessionId)
        && memberIds.has(sessionId)
        && record.phase !== 'pending')
      .sort(([, left], [, right]) => right.lastOpenedAt - left.lastOpenedAt);
    for (const [sessionId] of candidates) {
      const otherWorkspace = this.ctx.workspaceRegistry.list().some(
        item => item.id !== workspace.id && item.sessionIds.includes(sessionId),
      );
      if (otherWorkspace) continue;
      if (!await this.sessionExists(sessionId)) continue;
      await this.sessions.update(sessionId, current => ({ ...current, phase: 'ready', lastOpenedAt: this.openedAt() }));
      return sessionId;
    }
    return undefined;
  }

  async history({ offset }) {
    this.requireOwner();
    const archived = new Set(this.ctx.workspaceRegistry.archivedSessionIds);
    const ordered = [...this.sessions.entries()]
      .filter(([id, record]) => record.phase !== 'pending' && !archived.has(id))
      .sort(([, left], [, right]) => right.lastOpenedAt - left.lastOpenedAt);
    const pageSize = 30;
    const nextOffset = offset + pageSize;
    const page = await Promise.all(ordered.slice(offset, nextOffset).map(async ([id, record]) => (
      await this.sessionExists(id) ? { id, name: record.bot.name, lastOpenedAt: record.lastOpenedAt } : null
    )));
    return {
      sessions: page.filter(item => item !== null),
      nextOffset: nextOffset < ordered.length ? nextOffset : null,
    };
  }

  async sessionExists(sessionId) {
    return this.ctx.agents.get(sessionId) !== undefined
      || (await this.ctx.sessionPersistence.stat(sessionId)) !== undefined;
  }

  async reopen(sessionId) {
    this.requireOwner();
    await this.requireSession(sessionId);
    await this.sessions.update(sessionId, current => ({ ...current, lastOpenedAt: this.openedAt() }));
    return { sessionId };
  }

  async requireSession(sessionId) {
    const record = this.sessions.get(sessionId);
    if (!record || record.phase === 'pending'
      || this.ctx.workspaceRegistry.archivedSessionIds.includes(sessionId)
      || !await this.sessionExists(sessionId)) {
      throw badRequest('The Bot session is unavailable or archived.');
    }
  }

  async resolveBotAgent(sessionId) {
    await this.requireSession(sessionId);
    const result = await this.ctx.sessionController.resolveAgent(sessionId);
    if ('error' in result) throw result.error;
    return result.agent;
  }

  async sessionModel(sessionId) {
    this.requireOwner();
    const agent = await this.resolveBotAgent(sessionId);
    const model = agent.model.current();
    return model === undefined ? null : selection(model);
  }

  async changeModel(request) {
    this.requireOwner();
    const agent = await this.resolveBotAgent(request.sessionId);
    const next = selection(request);
    await this.ctx.llm.resolveCallConfig(next);
    agent.model.select(next);
    await this.ctx.sessions.flush(agent.session);
    return next;
  }

  avatarFields(current, fallback) {
    const source = current ?? fallback;
    return {
      ...(source?.avatarColor ? { avatarColor: source.avatarColor } : {}),
      ...(source?.avatarImage ? { avatarImage: source.avatarImage } : {}),
    };
  }

  async view(sessionId) {
    this.requireOwner();
    const record = this.sessions.get(sessionId);
    if (record === undefined) return null;
    await this.sessions.update(sessionId, current => ({ ...current, lastOpenedAt: this.openedAt() }));
    return this.resolveBotSnapshot(record);
  }

  workspaceList() {
    return this.ctx.workspaceRegistry.list().map(({ id, title }) => ({ id, title }));
  }

  sessionWorkspaceId(sessionId) {
    const workspace = this.ctx.workspaceRegistry.list().find(item => item.sessionIds.includes(sessionId));
    return workspace?.id ?? null;
  }

  resolveSessionBot(record, configured) {
    return {
      id: record.bot.id,
      ...this.resolveBotSnapshot(record, configured),
    };
  }

  async sessionState(sessionId) {
    this.requireOwner();
    const record = this.sessions.get(sessionId);
    const workspaceId = this.sessionWorkspaceId(sessionId);
    const workspaces = this.workspaceList();
    if (record === undefined || record.phase === 'pending') {
      return { bot: null, workspaceId, workspaces };
    }
    await this.sessions.update(sessionId, current => ({ ...current, lastOpenedAt: this.openedAt() }));
    return {
      bot: this.resolveSessionBot(record),
      workspaceId,
      workspaces,
    };
  }

  async assign({ sessionId, botId }) {
    this.requireOwner();
    const bot = this.configuration().bots.find(candidate => candidate.id === botId);
    if (!bot) throw badRequest('The Bot has been removed or is unavailable.');
    if (this.ctx.workspaceRegistry.archivedSessionIds.includes(sessionId) || !await this.sessionExists(sessionId)) {
      throw badRequest('The session is unavailable or archived.');
    }
    const nextModel = selection(bot);
    await this.ctx.llm.resolveCallConfig(nextModel);
    this.ctx.permissionPresets.resolve(bot.permission);
    const resolved = await this.ctx.sessionController.resolveAgent(sessionId);
    if ('error' in resolved) throw resolved.error;
    const { agent } = resolved;
    agent.model.select(nextModel);
    this.ctx.permissionPresets.set(agent.session, bot.permission);
    await this.ctx.sessions.flush(agent.session);
    const record = { bot, phase: 'ready', lastOpenedAt: this.openedAt() };
    await this.sessions.put(sessionId, record);
    this.installRole(agent, record);
    return {
      bot: this.resolveSessionBot(record),
      workspaceId: this.sessionWorkspaceId(sessionId),
      workspaces: this.workspaceList(),
    };
  }

  async detach(sessionId) {
    this.requireOwner();
    const agent = this.ctx.agents.get(sessionId);
    if (agent !== undefined) {
      const entry = this.promptSections.get(agent);
      this.promptSections.delete(agent);
      if (entry) void entry.dispose();
    }
    const existed = this.sessions.get(sessionId) !== undefined;
    if (existed) await this.sessions.delete(sessionId);
    return { detached: existed };
  }

  sessionBadges() {
    this.requireOwner();
    const configured = new Map(this.configuration().bots.map(bot => [bot.id, bot]));
    const archived = new Set(this.ctx.workspaceRegistry.archivedSessionIds);
    const badges = {};
    for (const [sessionId, record] of this.sessions.entries()) {
      if (record.phase === 'pending' || archived.has(sessionId)) continue;
      const current = configured.get(record.bot.id);
      const visible = current ? Boolean(current.showSessionRowBadge) : Boolean(record.bot.showSessionRowBadge);
      if (!visible) continue;
      badges[sessionId] = this.resolveBotSnapshot(record, configured);
    }
    return badges;
  }

  sessionIds() {
    this.requireOwner();
    const ids = [];
    for (const [sessionId, record] of this.sessions.entries()) {
      if (record.phase !== 'pending') ids.push(sessionId);
    }
    return ids;
  }
}
