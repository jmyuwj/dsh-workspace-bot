import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { avatarColorIds, panelId, workspaceBotRemote } from './protocol.js';
import en from '../locale/en.json';
import zh from '../locale/zh.json';
import css from './client.css';

const panelListSlot = 'sidebar.panellist';
const sessionRowLeadingSlot = 'sidebar.session.row.leading';
const sessionRowTrailingSlot = 'sidebar.session.row.trailing';
const sessionRowHoverSlot = 'sidebar.session.row.hover';
const roleSlots = ['conversation.session.header.actions', 'conversation.hero.options'];
const PIN_STORAGE_KEY = 'dsh-workspace-bot:sidebar-pins:v1';
const ROW_BADGE_POS_STORAGE_KEY = 'dsh-workspace-bot:row-badge-pos:v1';
const ROW_BADGE_POSITIONS = ['trailing', 'leading', 'off'];

function readRowBadgePos() {
  try {
    const raw = window.localStorage.getItem(ROW_BADGE_POS_STORAGE_KEY);
    return ROW_BADGE_POSITIONS.includes(raw) ? raw : 'trailing';
  } catch {
    return 'trailing';
  }
}

function writeRowBadgePos(position) {
  try {
    window.localStorage.setItem(ROW_BADGE_POS_STORAGE_KEY, position);
  } catch {
    /* Ignore storage quota or sandbox restrictions. */
  }
}

function readPinPref() {
  try {
    const raw = window.localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return { enabled: false, unpinned: [] };
    const parsed = JSON.parse(raw);
    return {
      enabled: Boolean(parsed?.enabled),
      unpinned: Array.isArray(parsed?.unpinned)
        ? [...new Set(parsed.unpinned.filter(item => typeof item === 'string' && item && item !== 'plugins'))]
        : [],
    };
  } catch {
    return { enabled: false, unpinned: [] };
  }
}

function writePinPref(pref) {
  try {
    window.localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pref));
  } catch {
    /* Ignore storage quota or sandbox restrictions. */
  }
}

function resolvePanelLabel(options) {
  const raw = options?.label;
  if (typeof raw === 'function') {
    try {
      const value = raw();
      if (typeof value === 'string' && value.trim()) return value.trim();
    } catch {
      /* Fallback to id below. */
    }
  } else if (typeof raw === 'string' && raw.trim()) {
    return raw.trim();
  }
  return typeof options?.id === 'string' ? options.id : '';
}

const PRESET_LABEL_KEYS = {
  'read-only': 'preset.readOnly',
  'workspace-write': 'preset.workspaceWrite',
  'danger-full-access': 'preset.fullAccess',
};

function formatPermissionLabel(value, fallbackName, tp) {
  const key = PRESET_LABEL_KEYS[value];
  if (key && tp) {
    const localized = tp(key);
    if (localized && localized !== key) return localized;
  }
  const raw = fallbackName || value;
  if (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(raw)) {
    return raw.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }
  return raw;
}

const AVATAR_COLORS = {
  cobalt: '#3659d6',
  emerald: '#108a58',
  amber: '#d97706',
  coral: '#dc4c3e',
  violet: '#7c3aed',
  teal: '#0d9488',
  rose: '#db2777',
  slate: '#475569',
};

function hashIndex(seed) {
  const text = String(seed ?? '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % avatarColorIds.length;
}

function resolveColorId(color, seed) {
  if (color && AVATAR_COLORS[color]) return color;
  return avatarColorIds[hashIndex(seed)];
}

function nextAvatarColor(existingBots) {
  const used = new Set((existingBots ?? []).map(bot => bot.avatarColor).filter(Boolean));
  const unused = avatarColorIds.find(id => !used.has(id));
  return unused ?? avatarColorIds[(existingBots?.length ?? 0) % avatarColorIds.length];
}

function encodeAvatarFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        const side = Math.min(img.naturalWidth || size, img.naturalHeight || size);
        const sx = Math.max(0, ((img.naturalWidth || side) - side) / 2);
        const sy = Math.max(0, ((img.naturalHeight || side) - side) / 2);
        context.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        let dataUrl = canvas.toDataURL('image/webp', 0.86);
        if (!dataUrl.startsWith('data:image/webp') || dataUrl.length > 60000) {
          dataUrl = canvas.toDataURL('image/png');
        }
        if (dataUrl.length > 60000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        }
        if (dataUrl.length > 65536) {
          reject(new Error('Image is too large'));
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
      reject(new Error('Invalid image'));
    };
    img.src = url;
  });
}

function BotIcon({ size = 16, strokeWidth = 1.6 }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 2.2v1.8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="8" cy="1.8" r="0.9" fill="currentColor" />
    <rect x="2.6" y="4.2" width="10.8" height="8.6" rx="2.6" stroke="currentColor" strokeWidth={strokeWidth} />
    <circle cx="6" cy="8.4" r="0.95" fill="currentColor" />
    <circle cx="10" cy="8.4" r="0.95" fill="currentColor" />
    <path d="M6.2 10.9h3.6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>;
}

function PlusIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>;
}

function CloseIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>;
}

function ArrowIcon({ direction = 'left', size = 14 }) {
  const paths = {
    left: 'M9.8 3.6L5.4 8l4.4 4.4',
    up: 'M3.6 9.8L8 5.4l4.4 4.4',
    down: 'M3.6 6.2L8 10.6l4.4-4.4',
  };
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d={paths[direction]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function OpenChatIcon({ size = 14 }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M6.2 3.2H4a1.6 1.6 0 0 0-1.6 1.6V12A1.6 1.6 0 0 0 4 13.6h7.2a1.6 1.6 0 0 0 1.6-1.6V9.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M9.2 2.4h4.4v4.4M13.4 2.6L7.6 8.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function CheckIcon({ size = 13 }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.4 8.4l3 3.1 6.2-6.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function ChevronDownIcon({ size = 12 }) {
  return <svg className="wb-session-chevron" width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M4.2 6.2L8 10l3.8-3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function SettingsIcon({ size = 13 }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 2.2v1.4M8 12.4v1.4M2.2 8h1.4M12.4 8h1.4M3.9 3.9l1 1M11.1 11.1l1 1M12.1 3.9l-1 1M4.9 11.1l-1 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>;
}

function BotPanelIcon({ size = 16 }) {
  return <BotIcon size={typeof size === 'number' ? size : 16} />;
}

function BotAvatar({ avatarColor, avatarImage, seed, size = 'md', pixelSize }) {
  const colorId = resolveColorId(avatarColor, seed);
  const tone = AVATAR_COLORS[colorId];
  const dims = size === 'panel'
    ? (typeof pixelSize === 'number' ? pixelSize : 16)
    : size === 'xs' ? 16 : size === 'sm' ? 20 : size === 'lg' ? 40 : 28;
  const iconSize = size === 'panel'
    ? Math.max(11, dims - 4)
    : size === 'xs' ? 12 : size === 'sm' ? 13 : size === 'lg' ? 22 : 16;
  const style = {
    '--wb-tone': tone,
    ...(size === 'panel' ? { width: dims + 'px', height: dims + 'px' } : {}),
  };
  return <span className={`wb-avatar wb-avatar-${size}`} style={style} aria-hidden="true">
    {avatarImage
      ? <img className="wb-avatar-img" src={avatarImage} alt="" />
      : <BotIcon size={iconSize} strokeWidth={dims <= 18 ? 1.75 : 1.6} />}
  </span>;
}

function Field({ label, children, wide = false, help, extra }) {
  return <label className={wide ? 'wb-field wb-field-wide' : 'wb-field'}>
    <span className="wb-field-head">
      <span>{label}</span>
      {extra && <span className="wb-field-extra">{extra}</span>}
    </span>
    {children}
    {help && <small className="wb-field-help">{help}</small>}
  </label>;
}

function modelKey(provider, model) {
  return JSON.stringify([provider, model]);
}

function modelLabel(catalog, provider, model) {
  const group = catalog?.groups.find(item => item.id === provider);
  const found = group?.models.find(item => item.id === model);
  return found?.name || model;
}

function emptyDraft(catalog, existingBots) {
  const preferred = catalog.defaultModel;
  const group = catalog.groups.find(item => item.id === preferred.provider);
  const model = group?.models.find(item => item.id === preferred.model);
  const defaultRoute = model ? preferred : { provider: '', model: '' };
  return {
    id: crypto.randomUUID(),
    name: '',
    workspaceId: catalog.workspaces[0]?.id ?? '',
    ...defaultRoute,
    permission: catalog.defaultPermission || catalog.permissions[0]?.value || '',
    role: '',
    showSessionRowBadge: false,
    avatarColor: nextAvatarColor(existingBots),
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
    role: draft.role ?? '',
    showSessionRowBadge: Boolean(draft.showSessionRowBadge),
    avatarColor: resolveColorId(draft.avatarColor, draft.id),
  };
  if (draft.reasoningEffort) bot.reasoningEffort = draft.reasoningEffort;
  if (draft.avatarImage) bot.avatarImage = draft.avatarImage;
  return bot;
}

function Settings({ actions, pinControl, rowBadgeControl, t, tp }) {
  const pinPref = useSyncExternalStore(pinControl.subscribe, pinControl.getSnapshot);
  const rowBadgePos = useSyncExternalStore(rowBadgeControl.subscribe, rowBadgeControl.getSnapshot);
  const [config, setConfig] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [draft, setDraft] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const titleRef = useRef(null);
  const nameRef = useRef(null);
  const fileInputRef = useRef(null);
  const avatarUploadRef = useRef(0);

  const refresh = useCallback(() => {
    let active = true;
    setError('');
    setWorking(true);
    Promise.all([actions.load(), actions.catalog()]).then(([next, choices]) => {
      if (!active) return;
      setConfig(next);
      setCatalog(choices);
      setDraft(next.bots[0] ?? null);
      setCreating(false);
      setDeleting(false);
    }).catch(err => {
      if (active) setError(t('loadFailed') + err.message);
    }).finally(() => {
      if (active) setWorking(false);
    });
    return () => { active = false; };
  }, [actions, t]);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);
  useEffect(refresh, [refresh]);
  useEffect(() => {
    if (creating && !working) nameRef.current?.focus();
  }, [creating, working]);

  async function persist(bots, activeId, keepDraft = false) {
    setWorking(true);
    setError('');
    setFeedback('');
    try {
      const next = await actions.save(config.version, bots);
      setConfig(next);
      if (!keepDraft) setDraft(next.bots.find(bot => bot.id === activeId) ?? next.bots[0] ?? null);
      setCreating(false);
      setDeleting(false);
      setFeedback(t('saved'));
    } catch (err) {
      setError(t('saveFailed') + err.message);
    } finally {
      setWorking(false);
    }
  }

  function edit(bot, create = false) {
    avatarUploadRef.current += 1;
    setDraft(bot);
    setCreating(create);
    setDeleting(false);
    setFeedback('');
    setError('');
  }

  function cancelCreate() {
    avatarUploadRef.current += 1;
    setCreating(false);
    setDeleting(false);
    setError('');
    setFeedback('');
    setDraft(config?.bots[0] ?? null);
  }

  function update(patch) {
    setDraft(previous => ({ ...previous, ...patch }));
    setFeedback('');
  }

  async function pickAvatarFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    const targetId = draft?.id;
    if (!file || !targetId) return;
    const uploadId = ++avatarUploadRef.current;
    setError('');
    try {
      const dataUrl = await encodeAvatarFile(file);
      if (avatarUploadRef.current !== uploadId) return;
      setDraft(previous => (previous?.id === targetId ? { ...previous, avatarImage: dataUrl } : previous));
      setFeedback('');
    } catch {
      if (avatarUploadRef.current === uploadId) setError(t('avatarFailed'));
    }
  }

  async function launchBot(botId, fresh = false) {
    setWorking(true);
    setError('');
    try {
      await actions.open(botId, fresh);
    } catch (err) {
      setError(t('actionFailed') + err.message);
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
    setDraft(previous => ({ ...previous, showSessionRowBadge: nextPin }));
    const nextBots = config.bots.map(bot => bot.id === draft.id ? { ...bot, showSessionRowBadge: nextPin } : bot);
    await persist(nextBots, draft.id, true);
  }

  const position = config?.bots.findIndex(bot => bot.id === draft?.id) ?? -1;
  const activeProvider = catalog?.groups.find(group => group.id === draft?.provider);
  const activeModel = activeProvider?.models.find(model => model.id === draft?.model);
  const efforts = activeModel?.reasoning?.efforts ?? [];
  const activePermission = catalog?.permissions.find(item => item.value === draft?.permission);
  const availablePermission = Boolean(activePermission);
  const availableWorkspace = catalog?.workspaces.some(workspace => workspace.id === draft?.workspaceId);

  function chooseModel(event) {
    const [provider, model] = event.target.value ? JSON.parse(event.target.value) : ['', ''];
    const next = catalog.groups.find(group => group.id === provider)?.models.find(item => item.id === model);
    update({ provider, model, reasoningEffort: next?.reasoning?.defaultEffort });
  }

  function submit(event) {
    event.preventDefault();
    if (working) return;
    const name = draft.name.trim();
    if (!name || !draft.workspaceId || !draft.provider || !draft.model) {
      setError(t('requiredFields'));
      return;
    }
    const bot = sanitizeBot(draft, name);
    const next = creating ? [...config.bots, bot] : config.bots.map(item => item.id === bot.id ? bot : item);
    void persist(next, bot.id);
  }

  function move(offset) {
    const next = [...config.bots];
    const [bot] = next.splice(position, 1);
    next.splice(position + offset, 0, bot);
    void persist(next, bot.id, true);
  }

  const isEmpty = Boolean(config && config.bots.length === 0 && !creating);

  return <main className="wb-page">
    <div className="wb-scroll">
      <div className="wb-container">
        <header className="wb-page-header">
          <div className="wb-page-heading">
            <h1 tabIndex={-1} ref={titleRef}>{t('title')}</h1>
            <p className="wb-subtitle">{t('subtitle')}</p>
          </div>
          <div className="wb-page-actions">
            <button className="wb-btn wb-btn-ghost" type="button" onClick={actions.back}>
              <ArrowIcon direction="left" />
              <span>{t('back')}</span>
            </button>
            <button className="wb-btn wb-btn-primary" type="button" disabled={!catalog || working} onClick={() => edit(emptyDraft(catalog, config?.bots), true)}>
              <PlusIcon />
              <span>{t('newBot')}</span>
            </button>
          </div>
        </header>

        {!config && <section className="wb-state-card" role={error ? 'alert' : 'status'}>
          <div className="wb-empty-icon"><BotIcon size={24} /></div>
          <p className="wb-state-text">{error || t('loading')}</p>
          {error && <button className="wb-btn" type="button" onClick={() => refresh()}>{t('retry')}</button>}
        </section>}

        {config && <section className="wb-pref-card">
          <div className="wb-pref-row">
            <div className="wb-pref-text">
              <strong>{t('persistPinsTitle')}</strong>
              <p>{t('persistPinsDesc')}</p>
            </div>
            <div className="wb-pref-actions">
              {pinPref.enabled && pinPref.unpinned.length > 0 && <>
                <span className="wb-pref-count">{t('persistPinsCount')}{pinPref.unpinned.length}</span>
                <button type="button" className="wb-btn wb-btn-sm wb-btn-ghost" onClick={pinControl.clear}>{t('persistPinsClear')}</button>
              </>}
              <button
                type="button"
                role="switch"
                aria-checked={pinPref.enabled}
                aria-label={t('persistPinsTitle')}
                className={pinPref.enabled ? 'wb-switch is-on' : 'wb-switch'}
                onClick={pinControl.toggle}
              >
                <span className="wb-switch-thumb" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="wb-pref-row">
            <div className="wb-pref-text">
              <strong>{t('rowBadgePosTitle')}</strong>
              <p>{t('rowBadgePosDesc')}</p>
            </div>
            <div className="wb-pref-actions">
              <div className="wb-segmented" role="radiogroup" aria-label={t('rowBadgePosTitle')}>
                {[
                  ['trailing', t('rowBadgePosTrailing')],
                  ['leading', t('rowBadgePosLeading')],
                  ['off', t('rowBadgePosOff')],
                ].map(([value, label]) => {
                  const selected = rowBadgePos === value;
                  return <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={selected ? 'wb-segmented-item is-selected' : 'wb-segmented-item'}
                    onClick={() => rowBadgeControl.set(value)}
                  >
                    {label}
                  </button>;
                })}
              </div>
            </div>
          </div>
        </section>}

        {isEmpty && <section className="wb-empty-card">
          <div className="wb-empty-icon"><BotIcon size={26} /></div>
          <h2>{t('empty')}</h2>
          <p>{t('emptyDesc')}</p>
          <button className="wb-btn wb-btn-primary wb-btn-lg" type="button" disabled={!catalog || working} onClick={() => edit(emptyDraft(catalog, config?.bots), true)}>
            <PlusIcon />
            <span>{t('createFirstBot')}</span>
          </button>
        </section>}

        {config && !isEmpty && <div className="wb-workspace-grid">
          <aside className="wb-list-card" aria-label={t('bots')}>
            <div className="wb-list-head">
              <span>{t('botList')}</span>
              <span className="wb-count">{config.bots.length}</span>
            </div>
            <div className="wb-list-body">
              {config.bots.map(bot => {
                const workspace = catalog.workspaces.find(item => item.id === bot.workspaceId);
                const selected = !creating && draft?.id === bot.id;
                return <div className={selected ? 'wb-list-item is-selected' : 'wb-list-item'} key={bot.id}>
                  <button type="button" className="wb-list-select" aria-pressed={selected} disabled={working} onClick={() => edit(bot)}>
                    <BotAvatar avatarColor={bot.avatarColor} avatarImage={bot.avatarImage} seed={bot.id} />
                    <span className="wb-list-meta">
                      <strong>{bot.name}</strong>
                      <small>{workspace?.title ?? t('unavailable')} · {modelLabel(catalog, bot.provider, bot.model)}</small>
                    </span>
                  </button>
                  <button type="button" className="wb-icon-btn wb-list-launch" title={t('openBot')} aria-label={bot.name + ' · ' + t('openBot')} disabled={working} onClick={() => void launchBot(bot.id)}>
                    <OpenChatIcon />
                  </button>
                </div>;
              })}
              {creating && <div className="wb-list-item is-selected is-draft">
                <div className="wb-list-select">
                  <BotAvatar avatarColor={draft?.avatarColor} avatarImage={draft?.avatarImage} seed={draft?.id} />
                  <span className="wb-list-meta">
                    <strong>{draft?.name.trim() || t('newBot')}</strong>
                    <small>{t('createBot')}</small>
                  </span>
                </div>
              </div>}
            </div>
          </aside>

          <section className="wb-editor-card">
            {!draft && <div className="wb-editor-placeholder">
              <div className="wb-empty-icon"><BotIcon size={22} /></div>
              <p>{t('selectBot')}</p>
            </div>}

            {draft && <form className="wb-editor-form" onSubmit={submit}>
              <header className="wb-editor-header">
                <div className="wb-editor-title">
                  <BotAvatar avatarColor={draft.avatarColor} avatarImage={draft.avatarImage} seed={draft.id} size="lg" />
                  <div className="wb-editor-title-text">
                    <h2>{draft.name.trim() || t('newBot')}</h2>
                    <p>{t('newSessionsOnly')}</p>
                  </div>
                </div>
                {!creating && <div className="wb-editor-tools">
                  <button type="button" className="wb-icon-btn" title={t('up')} aria-label={t('up')} disabled={working || position <= 0} onClick={() => move(-1)}>
                    <ArrowIcon direction="up" />
                  </button>
                  <button type="button" className="wb-icon-btn" title={t('down')} aria-label={t('down')} disabled={working || position >= config.bots.length - 1} onClick={() => move(1)}>
                    <ArrowIcon direction="down" />
                  </button>
                  <button type="button" className="wb-btn wb-btn-sm" disabled={working} onClick={() => void launchBot(draft.id, true)}>
                    <PlusIcon />
                    <span>{t('newSession')}</span>
                  </button>
                </div>}
              </header>

              <fieldset disabled={working} className="wb-form-sections">
                <div className="wb-section">
                  <div className="wb-section-title">{t('avatar')}</div>
                  <div className="wb-avatar-picker">
                    <BotAvatar avatarColor={draft.avatarColor} avatarImage={draft.avatarImage} seed={draft.id} size="lg" />
                    <div className="wb-avatar-controls">
                      <div className="wb-color-swatches" role="radiogroup" aria-label={t('avatarColor')}>
                        {avatarColorIds.map(colorId => {
                          const selected = !draft.avatarImage && resolveColorId(draft.avatarColor, draft.id) === colorId;
                          return <button
                            key={colorId}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            aria-label={colorId}
                            className={selected ? 'wb-swatch is-selected' : 'wb-swatch'}
                            style={{ '--wb-tone': AVATAR_COLORS[colorId] }}
                            onClick={() => update({ avatarColor: colorId, avatarImage: undefined })}
                          >
                            {selected && <CheckIcon size={11} />}
                          </button>;
                        })}
                      </div>
                      <div className="wb-avatar-upload-row">
                        <input ref={fileInputRef} className="wb-hidden-input" type="file" accept="image/*" onChange={event => void pickAvatarFile(event)} />
                        <button type="button" className="wb-btn wb-btn-sm" onClick={() => fileInputRef.current?.click()}>{t('uploadAvatar')}</button>
                        {draft.avatarImage && <button type="button" className="wb-btn wb-btn-sm wb-btn-ghost" onClick={() => update({ avatarImage: undefined })}>{t('clearAvatar')}</button>}
                        <small className="wb-avatar-hint">{t('avatarHint')}</small>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="wb-section">
                  <div className="wb-section-title">{t('sectionBasic')}</div>
                  <div className="wb-fields">
                    <Field label={t('name')}>
                      <input ref={nameRef} value={draft.name} required maxLength={32} placeholder={t('namePlaceholder')} onChange={event => update({ name: event.target.value })} />
                    </Field>
                    <Field label={t('workspace')}>
                      <select required value={draft.workspaceId} onChange={event => update({ workspaceId: event.target.value })}>
                        <option value="">{t('pickWorkspace')}</option>
                        {!availableWorkspace && draft.workspaceId && <option value={draft.workspaceId}>{t('unavailable')}</option>}
                        {catalog.workspaces.map(workspace => <option key={workspace.id} value={workspace.id}>{workspace.title}</option>)}
                      </select>
                    </Field>
                    <Field label={t('model')}>
                      <select required value={draft.model ? modelKey(draft.provider, draft.model) : ''} onChange={chooseModel}>
                        <option value="">{t('pickModel')}</option>
                        {!activeModel && draft.model && <option value={modelKey(draft.provider, draft.model)}>{draft.model} ({t('unavailable')})</option>}
                        {catalog.groups.map(group => <optgroup key={group.id} label={group.name}>
                          {group.models.map(model => <option key={model.id} value={modelKey(group.id, model.id)}>{model.name}</option>)}
                        </optgroup>)}
                      </select>
                    </Field>
                    <Field label={t('effort')}>
                      <select value={draft.reasoningEffort ?? ''} disabled={efforts.length === 0} onChange={event => update({ reasoningEffort: event.target.value || undefined })}>
                        <option value="">{t('defaultEffort')}</option>
                        {draft.reasoningEffort && !efforts.some(effort => effort.id === draft.reasoningEffort) &&
                          <option value={draft.reasoningEffort}>{draft.reasoningEffort} ({t('unavailable')})</option>}
                        {efforts.map(effort => <option key={effort.id} value={effort.id}>{effort.name}</option>)}
                      </select>
                    </Field>
                    <Field label={t('permission')} wide help={activePermission?.description}>
                      <select required value={draft.permission} onChange={event => update({ permission: event.target.value })}>
                        <option value="">{t('pickPermission')}</option>
                        {!availablePermission && draft.permission && <option value={draft.permission}>
                          {formatPermissionLabel(draft.permission, draft.permission, tp)} ({t('unavailable')})
                        </option>}
                        {catalog.permissions.map(option => <option key={option.value} value={option.value}>
                          {formatPermissionLabel(option.value, option.name, tp)}
                        </option>)}
                      </select>
                    </Field>
                  </div>
                </div>

                <div className="wb-section">
                  <div className="wb-inline-switch">
                    <div className="wb-pref-text">
                      <strong>{t('sessionRowBadgeTitle')}</strong>
                      <p>{t('sessionRowBadgeDesc')}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(draft.showSessionRowBadge)}
                      aria-label={t('sessionRowBadgeTitle')}
                      className={draft.showSessionRowBadge ? 'wb-switch is-on' : 'wb-switch'}
                      disabled={working}
                      onClick={() => void togglePin()}
                    >
                      <span className="wb-switch-thumb" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="wb-section">
                  <Field label={t('sectionRole')} wide extra={`${draft.role.length} / 16000`}>
                    <textarea rows={5} maxLength={16000} value={draft.role} placeholder={t('rolePlaceholder')} onChange={event => update({ role: event.target.value })} />
                  </Field>
                </div>
              </fieldset>

              {deleting && <div className="wb-alert wb-alert-danger">
                <span>{t('deleteHint')}</span>
                <div className="wb-alert-actions">
                  <button type="button" className="wb-btn wb-btn-sm" disabled={working} onClick={() => setDeleting(false)}>{t('cancel')}</button>
                  <button type="button" className="wb-btn wb-btn-sm wb-btn-danger-solid" disabled={working} onClick={() => void persist(config.bots.filter(bot => bot.id !== draft.id))}>{t('confirmDelete')}</button>
                </div>
              </div>}

              {error && <div className="wb-alert wb-alert-danger" role="alert">
                <span>{error}</span>
                <button type="button" className="wb-btn wb-btn-sm" onClick={() => refresh()}>{t('retry')}</button>
              </div>}

              <footer className="wb-editor-footer">
                <div className="wb-editor-footer-left">
                  {!creating && <button type="button" className="wb-btn wb-btn-danger" disabled={working || deleting} onClick={() => setDeleting(true)}>{t('delete')}</button>}
                </div>
                <div className="wb-editor-footer-right">
                  {feedback && <span className="wb-saved-badge" role="status"><CheckIcon />{feedback}</span>}
                  {creating && <button type="button" className="wb-btn" disabled={working} onClick={cancelCreate}>{t('cancel')}</button>}
                  <button type="submit" className="wb-btn wb-btn-primary" disabled={working || deleting}>{t(creating ? 'createBot' : 'save')}</button>
                </div>
              </footer>
            </form>}
          </section>
        </div>}
      </div>
    </div>
  </main>;
}

function HeaderAction({ actions, botsStore, sessionRevision, botSwitcher, t, useSession }) {
  const sessionId = useSession(state => state.sessionId);
  if (!sessionId) return null;
  return <SessionBotControl
    key={sessionId}
    sessionId={sessionId}
    actions={actions}
    botsStore={botsStore}
    sessionRevision={sessionRevision}
    botSwitcher={botSwitcher}
    t={t}
  />;
}

function SessionBotControl({ sessionId, actions, botsStore, sessionRevision, botSwitcher, t }) {
  const configVersion = useSyncExternalStore(
    botsStore.subscribe,
    () => botsStore.getSnapshot().version ?? '',
  );
  const revision = useSyncExternalStore(
    sessionRevision.subscribe,
    sessionRevision.getSnapshot,
  );
  const isOpen = useSyncExternalStore(
    botSwitcher.subscribe,
    () => botSwitcher.getSnapshot()?.sessionId === sessionId,
  );
  const [sessionInfo, setSessionInfo] = useState(null);
  const [detaching, setDetaching] = useState(false);

  useEffect(() => {
    let active = true;
    actions.sessionState(sessionId).then(info => {
      if (!active) return;
      setSessionInfo(info);
      botSwitcher.sync(sessionId, info);
    }).catch(error => {
      console.warn('Workspace Bot session state could not be loaded', error);
    });
    return () => { active = false; };
  }, [actions, sessionId, configVersion, revision, botSwitcher]);

  useEffect(() => () => {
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
      setSessionInfo(prev => (prev ? { ...prev, bot: null } : prev));
    } catch (error) {
      console.warn('Workspace Bot could not be detached', error);
    } finally {
      setDetaching(false);
    }
  }

  const wrapClass = [
    'wb-session-switcher',
    isOpen ? 'is-open' : '',
    !bot ? 'is-empty' : '',
  ].filter(Boolean).join(' ');

  return <div className={wrapClass}>
    <button
      className={bot ? 'wb-session-trigger' : 'wb-session-trigger is-empty'}
      type="button"
      title={bot ? t('switchBot') : t('chooseBot')}
      aria-haspopup="menu"
      aria-expanded={isOpen}
      disabled={detaching}
      onClick={toggleMenu}
    >
      {bot
        ? <BotAvatar avatarColor={bot.avatarColor} avatarImage={bot.avatarImage} seed={bot.id} size="xs" />
        : <BotIcon size={13} />}
      <span className="wb-role-name">{bot ? bot.name : t('chooseBot')}</span>
      <ChevronDownIcon size={12} />
    </button>
    {bot && <button
      type="button"
      className="wb-session-detach"
      title={t('detachBot')}
      aria-label={t('detachBot')}
      disabled={detaching}
      onClick={event => void handleDetach(event)}
    >
      <CloseIcon size={12} />
    </button>}
  </div>;
}

function BotSwitcherPopover({ botSwitcher, botsStore, actions, t }) {
  const menu = useSyncExternalStore(botSwitcher.subscribe, botSwitcher.getSnapshot);
  const bots = useSyncExternalStore(botsStore.subscribe, () => botsStore.getSnapshot().bots);
  const [switchingId, setSwitchingId] = useState(null);
  const [error, setError] = useState('');
  const menuRef = useRef(null);
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    setError('');
    setSwitchingId(null);
  }, [menu?.sessionId, menu === null]);

  useLayoutEffect(() => {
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

  useEffect(() => {
    if (!menu) return;
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        botSwitcher.close();
      }
    };
    const onResize = () => botSwitcher.close();
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onResize);
    };
  }, [menu, botSwitcher]);

  if (!menu) return null;

  const { sessionId, bot: currentBot, workspaceId, workspaces } = menu;
  const workspaceNames = new Map((workspaces ?? []).map(item => [item.id, item.title]));
  const localBots = workspaceId ? bots.filter(item => item.workspaceId === workspaceId) : [];
  const otherBots = workspaceId ? bots.filter(item => item.workspaceId !== workspaceId) : bots;

  async function pickBot(targetBot) {
    if (switchingId !== null) return;
    if (currentBot?.id === targetBot.id) {
      botSwitcher.close();
      return;
    }
    setSwitchingId(targetBot.id);
    setError('');
    try {
      await actions.assign(sessionId, targetBot.id);
      botSwitcher.close();
    } catch (err) {
      setError(t('actionFailed') + err.message);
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
    const wsTitle = workspaceNames.get(item.workspaceId) ?? t('unavailable');
    return <button
      key={item.id}
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      className={selected ? 'wb-switcher-item is-selected' : 'wb-switcher-item'}
      disabled={switchingId !== null}
      onClick={() => void pickBot(item)}
    >
      <BotAvatar avatarColor={item.avatarColor} avatarImage={item.avatarImage} seed={item.id} size="xs" />
      <span className="wb-switcher-name">{item.name}</span>
      {showWorkspace && <span className="wb-switcher-ws">{wsTitle}</span>}
      {selected && <span className="wb-switcher-check"><CheckIcon size={13} /></span>}
    </button>;
  }

  const style = coords
    ? { left: `${coords.left}px`, top: `${coords.top}px` }
    : { left: `${Math.max(8, Math.round(menu.rect.left))}px`, top: `${Math.round(menu.rect.bottom + 6)}px`, visibility: 'hidden' };

  return <>
    <div
      className="wb-switcher-backdrop"
      role="presentation"
      onMouseDown={() => botSwitcher.close()}
    />
    <div
      ref={menuRef}
      className="wb-switcher-menu"
      style={style}
      role="menu"
      aria-label={t('switchBot')}
    >
      {error && <div className="wb-switcher-error" role="alert">{error}</div>}
      <div className="wb-switcher-list">
        {bots.length === 0 && <div className="wb-switcher-empty">{t('noBotsConfigured')}</div>}
        {localBots.length > 0 && <>
          <div className="wb-switcher-group-label">{t('currentWorkspaceGroup')}</div>
          {localBots.map(item => renderItem(item, false))}
        </>}
        {localBots.length > 0 && otherBots.length > 0 && <div className="wb-switcher-divider" />}
        {otherBots.length > 0 && <>
          {workspaceId && <div className="wb-switcher-group-label">{t('otherWorkspacesGroup')}</div>}
          {otherBots.map(item => renderItem(item, true))}
        </>}
      </div>
      <div className="wb-switcher-footer">
        <button type="button" className="wb-switcher-manage" onClick={openSettings}>
          <SettingsIcon size={13} />
          <span>{t('settings')}</span>
        </button>
      </div>
    </div>
  </>;
}

function SessionRowBadge({ sessionId, useSessionBadges }) {
  const badge = useSessionBadges(items => items[sessionId] ?? null);
  if (!badge) return null;
  return <span className="wb-row-badge" title={badge.name} aria-label={badge.name}>
    <BotAvatar avatarColor={badge.avatarColor} avatarImage={badge.avatarImage} seed={badge.name} size="xs" />
  </span>;
}

function SessionRowHover({ sessionId, useSessionBadges, t }) {
  const badge = useSessionBadges(items => items[sessionId] ?? null);
  if (!badge) return null;
  const excerpt = badge.role.trim();
  return <div className="wb-row-hover">
    <div className="wb-row-hover-head">
      <BotAvatar avatarColor={badge.avatarColor} avatarImage={badge.avatarImage} seed={badge.name} size="xs" />
      <strong>{badge.name}</strong>
      <span>{t('sessionRowHoverLabel')}</span>
    </div>
    {excerpt && <p className="wb-row-hover-role">{excerpt}</p>}
  </div>;
}

function BotQuickLaunch({ botId, botsStore, actions, t }) {
  const bot = useSyncExternalStore(
    botsStore.subscribe,
    () => botsStore.getSnapshot().bots.find(item => item.id === botId) ?? null,
  );
  const [error, setError] = useState('');
  const launchedRef = useRef(null);
  useEffect(() => {
    if (launchedRef.current === botId) return;
    launchedRef.current = botId;
    let active = true;
    actions.open(botId, true).then(() => {
      if (active) actions.back();
    }).catch(err => {
      if (active) {
        launchedRef.current = null;
        setError(err.message);
      }
    });
    return () => { active = false; };
  }, [actions, botId]);
  return <main className="wb-page">
    <div className="wb-scroll">
      <div className="wb-container">
        <section className="wb-state-card" role={error ? 'alert' : 'status'}>
          <BotAvatar avatarColor={bot?.avatarColor} avatarImage={bot?.avatarImage} seed={botId} size="lg" />
          <h2 className="wb-launch-name">{bot?.name || t('title')}</h2>
          <p className="wb-state-text">{error ? t('actionFailed') + error : t('openingBot')}</p>
          {error && <div className="wb-alert-actions">
            <button type="button" className="wb-btn" onClick={actions.back}>{t('back')}</button>
            <button type="button" className="wb-btn wb-btn-primary" onClick={actions.settings}>{t('settings')}</button>
          </div>}
        </section>
      </div>
    </div>
  </main>;
}

function Styles() {
  return <style>{css}</style>;
}

function createSidebarPinPersistence(ctx, ts) {
  let pref = readPinPref();
  const listeners = new Set();
  let applyingSynthetic = false;
  let rafId = 0;

  function emit(next) {
    pref = next;
    writePinPref(pref);
    for (const listener of listeners) listener();
  }

  function panelIndex() {
    const labelToId = new Map();
    const allIds = [];
    const entries = typeof ctx.slots.entriesOfSlot === 'function'
      ? ctx.slots.entriesOfSlot(panelListSlot)
      : [];
    for (const entry of entries) {
      const id = entry?.options?.id;
      if (typeof id !== 'string' || !id) continue;
      allIds.push(id);
      const label = resolvePanelLabel(entry.options);
      if (label) labelToId.set(label, id);
    }
    return { labelToId, allIds };
  }

  function findPanelNav() {
    if (typeof document === 'undefined') return null;
    const navLabel = ts('panels.label');
    if (navLabel && navLabel !== 'panels.label') {
      for (const nav of document.querySelectorAll('nav[aria-label]')) {
        if (nav.getAttribute('aria-label') === navLabel) return nav;
      }
    }
    return document.querySelector('[data-sidebar-scrollport] > nav');
  }

  function readVisiblePanelLabels(nav) {
    const labels = new Set();
    if (!nav) return labels;
    for (const child of nav.children) {
      if (child.tagName !== 'DIV') continue;
      const first = child.querySelector('button');
      if (!first || first.hasAttribute('aria-haspopup')) continue;
      const label = first.getAttribute('aria-label') || first.textContent?.trim();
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
      if (child.tagName !== 'DIV') continue;
      const buttons = child.querySelectorAll('button');
      if (buttons.length < 2) continue;
      const mainBtn = buttons[0];
      const unpinBtn = buttons[1];
      if (mainBtn.hasAttribute('aria-haspopup') || unpinBtn.hasAttribute('aria-haspopup')) continue;
      const label = mainBtn.getAttribute('aria-label') || mainBtn.textContent?.trim();
      if (!label) continue;
      const id = labelToId.get(label);
      if ((id && targetSet.has(id)) || targetSet.has(label)) {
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
    if (typeof window === 'undefined' || !pref.enabled || pref.unpinned.length === 0) return;
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      applySavedUnpins();
    });
  }

  function recordUnpinned(idOrLabel) {
    if (!idOrLabel || idOrLabel === 'plugins') return;
    if (pref.unpinned.includes(idOrLabel)) return;
    emit({ ...pref, unpinned: [...pref.unpinned, idOrLabel] });
  }

  function recordPinned(id, label) {
    const next = pref.unpinned.filter(item => item !== id && item !== label);
    if (next.length === pref.unpinned.length) return;
    emit({ ...pref, unpinned: next });
  }

  function snapshotCurrentlyUnpinned() {
    const nav = findPanelNav();
    if (!nav) return [];
    const visibleLabels = readVisiblePanelLabels(nav);
    if (visibleLabels.size === 0) return [];
    const { labelToId } = panelIndex();
    const visibleIds = new Set();
    for (const label of visibleLabels) {
      const id = labelToId.get(label);
      if (id) visibleIds.add(id);
    }
    const hidden = [];
    for (const [, id] of labelToId) {
      if (id !== 'plugins' && !visibleIds.has(id)) hidden.push(id);
    }
    return hidden;
  }

  if (typeof document !== 'undefined') {
    const onClick = event => {
      if (applyingSynthetic || !pref.enabled) return;
      const target = event.target instanceof Element ? event.target.closest('button') : null;
      if (!target) return;

      const nav = findPanelNav();
      if (nav && nav.contains(target)) {
        const row = target.closest('div');
        if (row && row.parentElement === nav) {
          const buttons = row.querySelectorAll('button');
          if (buttons.length >= 2 && target === buttons[1] && !buttons[0].hasAttribute('aria-haspopup')) {
            const label = buttons[0].getAttribute('aria-label') || buttons[0].textContent?.trim();
            if (label) {
              const { labelToId } = panelIndex();
              recordUnpinned(labelToId.get(label) ?? label);
            }
          }
        }
        return;
      }

      if (target.getAttribute('role') === 'menuitem') {
        const row = target.parentElement?.parentElement;
        const first = row?.firstElementChild;
        if (first && first.tagName === 'BUTTON' && first !== target && first.getAttribute('role') === 'menuitem') {
          const label = first.textContent?.trim();
          if (label) {
            const { labelToId } = panelIndex();
            recordPinned(labelToId.get(label) ?? label, label);
          }
        }
      }
    };

    document.addEventListener('click', onClick, true);
    let observedRoot = null;
    const observer = typeof MutationObserver === 'function'
      ? new MutationObserver(() => {
        if (!pref.enabled || pref.unpinned.length === 0) return;
        const nav = findPanelNav();
        const sidebarRoot = nav?.parentElement;
        if (sidebarRoot && observedRoot !== sidebarRoot) {
          observer.disconnect();
          observer.observe(sidebarRoot, { childList: true, subtree: true });
          observedRoot = sidebarRoot;
        }
        scheduleApply();
      })
      : null;
    if (observer) {
      const initialRoot = findPanelNav()?.parentElement ?? document.body;
      observedRoot = initialRoot;
      observer.observe(initialRoot, { childList: true, subtree: true });
    }
    const unsubSlots = typeof ctx.slots.subscribe === 'function'
      ? ctx.slots.subscribe(panelListSlot, scheduleApply)
      : () => {};

    ctx.effect(() => () => {
      document.removeEventListener('click', onClick, true);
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
      const merged = nextEnabled
        ? [...new Set([...pref.unpinned, ...snapshotCurrentlyUnpinned()])]
        : pref.unpinned;
      emit({ enabled: nextEnabled, unpinned: merged });
      if (nextEnabled) scheduleApply();
    },
    clear() {
      emit({ ...pref, unpinned: [] });
    },
  };
}

export const inject = ['slots', 'locale', 'layout', 'uiWorkspace', 'remote'];

export async function apply(ctx) {
  ctx.effect(() => ctx.locale.register('workspaceBot', { zh, en }));
  const t = ctx.locale.bind('workspaceBot');
  const tp = ctx.locale.bind('settings.permission');
  const ts = ctx.locale.bind('sidebar');
  await ctx.remote.$mount(workspaceBotRemote);
  ctx.inject(['remote.workspaceBot'], scope => register(scope, t, tp, ts));
}

function register(ctx, t, tp, ts) {
  const pinControl = createSidebarPinPersistence(ctx, ts);
  let state = { bots: [] };
  let request = 0;
  const botListeners = new Set();
  const botsStore = {
    getSnapshot: () => state,
    subscribe(listener) {
      botListeners.add(listener);
      return () => botListeners.delete(listener);
    },
  };
  let badgeState = {};
  let badgeRequest = 0;
  let botSessionIds = new Set();
  let botSessionIdsLoaded = false;
  let sessionIdsRequest = 0;
  let sessionIdsInflight = null;
  let sessionRev = 0;
  const sessionRevListeners = new Set();
  const sessionRevision = {
    getSnapshot: () => sessionRev,
    subscribe(listener) {
      sessionRevListeners.add(listener);
      return () => sessionRevListeners.delete(listener);
    },
    bump() {
      sessionRev += 1;
      for (const listener of sessionRevListeners) listener();
    },
  };
  let switcherState = null;
  const switcherListeners = new Set();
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
        workspaces: info.workspaces,
      };
      if (JSON.stringify(switcherState) !== JSON.stringify(next)) {
        emitSwitcher(next);
      }
    },
  };
  const pinnedEntries = new Map();
  const badgeListeners = new Set();
  const sessionBadges = {
    getSnapshot: () => badgeState,
    subscribe(listener) {
      badgeListeners.add(listener);
      return () => badgeListeners.delete(listener);
    },
  };
  function disposeEntry(entry) {
    for (const dispose of entry.disposers.reverse()) {
      try {
        dispose();
      } catch {
        /* Ignore already-disposed slot handles during reload. */
      }
    }
  }
  function clearPinnedPanels() {
    for (const entry of pinnedEntries.values()) disposeEntry(entry);
    pinnedEntries.clear();
  }
  let rowBadgePos = readRowBadgePos();
  let rowBadgeDisposer = null;
  const rowBadgePosListeners = new Set();
  function syncRowBadgeSlot(position) {
    if (rowBadgeDisposer) {
      try {
        rowBadgeDisposer();
      } catch {
        /* Ignore already-disposed slot handles during reload. */
      }
      rowBadgeDisposer = null;
    }
    const targetSlot = position === 'trailing'
      ? sessionRowTrailingSlot
      : position === 'leading'
        ? sessionRowLeadingSlot
        : null;
    if (!targetSlot) return;
    rowBadgeDisposer = ctx.slots.inject(targetSlot, () => ctx.slots.register({
      name: targetSlot,
      id: panelId,
      order: 20,
      inject: () => ({ hooks: { sessionBadges } }),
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
    },
  };
  ctx.effect(() => () => {
    clearPinnedPanels();
    botSwitcher.close();
    if (rowBadgeDisposer) {
      try {
        rowBadgeDisposer();
      } catch {
        /* Ignore already-disposed slot handles during reload. */
      }
      rowBadgeDisposer = null;
    }
  });

  const uiWorkspace = ctx.get?.('uiWorkspace') ?? ctx.uiWorkspace;
  if (uiWorkspace && typeof uiWorkspace.createInWorkspace === 'function') {
    const originalCreateInWorkspace = uiWorkspace.createInWorkspace;
    const hadOwnCreateInWorkspace = Object.prototype.hasOwnProperty.call(uiWorkspace, 'createInWorkspace');
    const guardedCreateInWorkspace = async function guardedCreateInWorkspace(workspace, options) {
      if (!botSessionIdsLoaded) {
        await (sessionIdsInflight ?? refreshBotSessionIds());
      }
      if (workspace && Array.isArray(workspace.sessionIds) && botSessionIds.size > 0) {
        const filtered = workspace.sessionIds.filter(id => !botSessionIds.has(id));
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
    return config.bots.some(bot => Boolean(bot.showSessionRowBadge));
  }
  async function refreshBadges() {
    const token = ++badgeRequest;
    try {
      const items = await call('sessionBadges');
      if (token === badgeRequest) publishBadges(items);
    } catch {
      /* Session row badges stay silent when the connection is unavailable. */
    }
  }
  function refreshBotSessionIds() {
    const token = ++sessionIdsRequest;
    const pending = call('sessionIds').then(ids => {
      if (token === sessionIdsRequest) {
        botSessionIds = new Set(ids);
        botSessionIdsLoaded = true;
      }
    }).catch(() => {
      /* Keep known Bot session IDs when the connection is unavailable. */
    }).finally(() => {
      if (sessionIdsInflight === pending) sessionIdsInflight = null;
    });
    sessionIdsInflight = pending;
    return pending;
  }
  function syncPinnedPanels(bots) {
    const pinned = bots.filter(bot => Boolean(bot.showSessionRowBadge));
    const desired = new Map(pinned.map((bot, index) => [bot.id, { bot, order: 26 + index * 0.01 }]));
    for (const [botId, entry] of [...pinnedEntries.entries()]) {
      const target = desired.get(botId);
      if (!target || entry.name !== target.bot.name || entry.order !== target.order) {
        disposeEntry(entry);
        pinnedEntries.delete(botId);
      }
    }
    for (const [botId, { bot, order }] of desired) {
      if (pinnedEntries.has(botId)) continue;
      const entryId = `${panelId}:${botId}`;
      const PinnedIcon = ({ size = 16 }) => {
        const current = useSyncExternalStore(
          botsStore.subscribe,
          () => botsStore.getSnapshot().bots.find(item => item.id === botId) ?? bot,
        );
        return <BotAvatar avatarColor={current.avatarColor} avatarImage={current.avatarImage} seed={botId} size="panel" pixelSize={size} />;
      };
      const disposers = [
        ctx.slots.inject(panelListSlot, () => ctx.slots.register({
          name: panelListSlot,
          id: entryId,
          order,
          label: () => botsStore.getSnapshot().bots.find(item => item.id === botId)?.name ?? bot.name,
          locale: 'workspaceBot',
        }, PinnedIcon)),
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: entryId,
          inject: () => ({ botId, botsStore, actions, t }),
        }, BotQuickLaunch)),
      ];
      pinnedEntries.set(botId, { disposers, name: bot.name, order });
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
      const token = ++request;
      const config = await call('list');
      if (token === request) publish(config);
      return config;
    },
    catalog: () => call('catalog'),
    async save(version, nextBots) {
      const config = await call('save', { version, bots: nextBots });
      request += 1;
      publish(config);
      return config;
    },
    async open(id, fresh) {
      const { sessionId } = await call('open', { id, fresh });
      botSessionIds.add(sessionId);
      if (hasAnyRowBadge(state)) void refreshBadges();
      ctx.uiWorkspace.openSession(sessionId);
    },
    history: offset => call('history', { offset }),
    async reopen(id) {
      const { sessionId } = await call('reopen', id);
      botSessionIds.add(sessionId);
      if (hasAnyRowBadge(state)) void refreshBadges();
      ctx.uiWorkspace.openSession(sessionId);
    },
    settings: () => ctx.layout.selectPanel(panelId),
    back: () => ctx.layout.selectPanel(null),
    async sessionState(sessionId) {
      const value = await call('sessionState', sessionId);
      if (value.bot) botSessionIds.add(sessionId);
      else botSessionIds.delete(sessionId);
      return value;
    },
    async assign(sessionId, botId) {
      const value = await call('assign', { sessionId, botId });
      botSessionIds.add(sessionId);
      sessionRevision.bump();
      if (hasAnyRowBadge(state)) void refreshBadges();
      return value;
    },
    async detach(sessionId) {
      const result = await call('detach', sessionId);
      botSessionIds.delete(sessionId);
      sessionRevision.bump();
      if (hasAnyRowBadge(state)) void refreshBadges();
      return result;
    },
  };
  const loadSidebar = () => {
    void refreshBotSessionIds();
    void actions.load().catch(() => { /* Settings shows the actionable load failure. */ });
  };
  ctx.on('connection/reset', loadSidebar);
  loadSidebar();

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: panelId }, Styles));
  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: `${panelId}:bot-switcher`,
    inject: () => ({ botSwitcher, botsStore, actions, t }),
  }, BotSwitcherPopover));
  ctx.slots.inject(panelListSlot, () => ctx.slots.register({
    name: panelListSlot,
    id: panelId,
    order: 25,
    label: () => t('title'),
    locale: 'workspaceBot',
  }, BotPanelIcon));
  syncRowBadgeSlot(rowBadgePos);
  ctx.slots.inject(sessionRowHoverSlot, () => ctx.slots.register({
    name: sessionRowHoverSlot,
    id: panelId,
    order: 20,
    inject: () => ({ t, hooks: { sessionBadges } }),
  }, SessionRowHover));
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: panelId, inject: () => ({ actions, pinControl, rowBadgeControl, t, tp }),
  }, Settings));
  for (const name of roleSlots) {
    ctx.slots.inject(name, () => ctx.slots.register({
      name, id: panelId, order: 5, inject: () => ({ actions, botsStore, sessionRevision, botSwitcher, t }),
    }, HeaderAction));
  }
}
