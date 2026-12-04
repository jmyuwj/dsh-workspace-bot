import { z } from 'zod';

export const packageName = 'dsh-workspace-bot';
export const panelId = 'workspace-bot';
export const avatarColorIds = ['cobalt', 'emerald', 'amber', 'coral', 'violet', 'teal', 'rose', 'slate'];

const identifier = z.string().min(1).max(256);
const token = z.string().regex(/^[0-9a-f]{64}$/);
const botId = z.string().uuid();
const avatarColorSchema = z.enum(avatarColorIds);
const avatarImageSchema = z.string().max(65536).regex(
  /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/,
);
const modelFields = {
  provider: identifier,
  model: identifier,
  reasoningEffort: identifier.optional(),
};

export const botSchema = z.strictObject({
  id: botId,
  name: z.string().trim().min(1).max(32),
  workspaceId: identifier,
  ...modelFields,
  permission: identifier,
  role: z.string().max(16000),
  showSessionRowBadge: z.boolean().optional(),
  avatarColor: avatarColorSchema.optional(),
  avatarImage: avatarImageSchema.optional(),
});
export const botsSchema = z.array(botSchema).refine(
  bots => new Set(bots.map(bot => bot.id)).size === bots.length,
  'Bot IDs must be unique',
);

const configSchema = z.strictObject({ version: token, bots: botsSchema });
const sessionSelectionSchema = z.strictObject(modelFields);
const historyRequest = z.strictObject({ offset: z.number().int().min(0) });
const historySchema = z.strictObject({
  sessions: z.array(z.strictObject({ id: identifier, name: z.string(), lastOpenedAt: z.number() })),
  nextOffset: z.number().int().positive().nullable(),
});
const changeModelRequest = z.strictObject({ sessionId: identifier, ...modelFields });
const roleSchema = z.strictObject({
  name: z.string(),
  role: z.string(),
  avatarColor: avatarColorSchema.optional(),
  avatarImage: avatarImageSchema.optional(),
});
const sessionBotSchema = z.strictObject({
  id: botId,
  name: z.string(),
  role: z.string(),
  avatarColor: avatarColorSchema.optional(),
  avatarImage: avatarImageSchema.optional(),
});
const sessionBadgesSchema = z.record(identifier, roleSchema);
const workspaceSchema = z.strictObject({ id: identifier, title: z.string() });
const sessionStateSchema = z.strictObject({
  bot: sessionBotSchema.nullable(),
  workspaceId: identifier.nullable(),
  workspaces: z.array(workspaceSchema),
});
const assignRequest = z.strictObject({ sessionId: identifier, botId });
const modelSchema = z.strictObject({
  id: identifier,
  name: z.string(),
  reasoning: z.strictObject({
    efforts: z.array(z.strictObject({ id: identifier, name: z.string() })),
    defaultEffort: identifier.optional(),
  }).optional(),
});
const permissionOptionSchema = z.strictObject({
  value: identifier,
  name: z.string(),
  description: z.string().optional(),
});
const catalogSchema = z.strictObject({
  workspaces: z.array(workspaceSchema),
  groups: z.array(z.strictObject({ id: identifier, name: z.string(), models: z.array(modelSchema) })),
  defaultModel: z.strictObject(modelFields),
  permissions: z.array(permissionOptionSchema),
  defaultPermission: identifier,
});
const saveRequest = z.strictObject({ version: token, bots: botsSchema });
const openRequest = z.strictObject({ id: botId, fresh: z.boolean() });

function descriptor(method, result, argument) {
  const id = packageName + '#workspaceBot/' + method;
  const codec = (schema, suffix) => ({
    mode: 'strict',
    typeSymbol: id + ':' + suffix,
    create: () => schema,
  });
  const parameters = argument === undefined ? [] : [{
    name: 'request',
    wire: 'request',
    source: 'json',
    codec: codec(argument, 'request'),
    strictCodec: codec(argument, 'request'),
  }];
  return {
    id,
    service: 'workspaceBot',
    namespace: 'workspaceBot',
    method,
    invocation: { kind: 'direct' },
    parameters,
    result: codec(result, 'result'),
  };
}

export const workspaceBotRemote = {
  package: packageName,
  descriptors: [
    descriptor('list', configSchema),
    descriptor('catalog', catalogSchema),
    descriptor('save', configSchema, saveRequest),
    descriptor('open', z.strictObject({ sessionId: identifier }), openRequest),
    descriptor('view', roleSchema.nullable(), identifier),
    descriptor('history', historySchema, historyRequest),
    descriptor('reopen', z.strictObject({ sessionId: identifier }), identifier),
    descriptor('sessionModel', sessionSelectionSchema.nullable(), identifier),
    descriptor('changeModel', sessionSelectionSchema, changeModelRequest),
    descriptor('sessionBadges', sessionBadgesSchema),
    descriptor('sessionIds', z.array(identifier)),
    descriptor('detach', z.strictObject({ detached: z.boolean() }), identifier),
    descriptor('sessionState', sessionStateSchema, identifier),
    descriptor('assign', sessionStateSchema, assignRequest),
  ],
};
