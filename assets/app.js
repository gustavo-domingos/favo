'use strict';

/* Favo — the web app.
   Plain JavaScript, no build step: the Hive server embeds this file and serves it.
   Sections: vocabulary, helpers, state, API, routing, rendering, panel, dialogs,
   drag and drop, events, boot. */

/* ------------------------------------------------------------- vocabulary */

const STATUSES = [
  { id: 'todo', label: 'A fazer', empty: 'Nada por fazer' },
  { id: 'doing', label: 'Em andamento', empty: 'Ninguém começou nada' },
  { id: 'review', label: 'Em revisão', empty: 'Nada esperando revisão' },
  { id: 'done', label: 'Concluído', empty: 'Arraste para cá o que terminar' },
];

const KINDS = [
  { id: 'task', label: 'Tarefa', glyph: 'check' },
  { id: 'story', label: 'História', glyph: 'bookmark' },
  { id: 'bug', label: 'Bug', glyph: 'dot' },
  { id: 'epic', label: 'Épico', glyph: 'bolt' },
];

const PRIORITIES = [
  { id: 'highest', label: 'Urgente', glyph: 'prioHighest' },
  { id: 'high', label: 'Alta', glyph: 'prioHigh' },
  { id: 'medium', label: 'Média', glyph: 'prioMedium' },
  { id: 'low', label: 'Baixa', glyph: 'prioLow' },
  { id: 'lowest', label: 'Mínima', glyph: 'prioLowest' },
];

const SWATCHES = ['#E8A317', '#F76B15', '#E5484D', '#D6409F', '#8E4EC6', '#3E63DD', '#0090FF', '#12A594', '#2C9A66', '#6B7280'];

const index = (list) => Object.fromEntries(list.map((item, rank) => [item.id, { ...item, rank }]));
const STATUS = index(STATUSES);
const KIND = index(KINDS);
const PRIORITY = index(PRIORITIES);

const DAY = 86400000;

/* ------------------------------------------------------------------ icons */

const PATHS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16M15 4v16"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  chart: '<path d="M4 20h16M7 16.5v-5M12 16.5V6M17 16.5v-8"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.4-3.4 3-5.5 6.5-5.5s6.1 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  bookmark: '<path d="M7 4h10v16l-5-4-5 4z"/>',
  dot: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/>',
  bolt: '<path d="M13 3 6 13.5h5.5L10.5 21 18 10.5h-5.5z"/>',
  prioHighest: '<path d="m6 12.5 6-6 6 6M6 18.5l6-6 6 6"/>',
  prioHigh: '<path d="m6 15 6-6 6 6"/>',
  prioMedium: '<path d="M6 9.5h12M6 14.5h12"/>',
  prioLow: '<path d="m6 9 6 6 6-6"/>',
  prioLowest: '<path d="m6 5.5 6 6 6-6M6 11.5l6 6 6-6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  message: '<path d="M20.5 11.5a8 8 0 0 1-11.8 7L4 19.5l1-4.4a8 8 0 1 1 15.5-3.6z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  sort: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
  edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c.6-4 3.8-6.5 8-6.5s7.4 2.5 8 6.5"/>',
  history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5M3.5 4v4.5H8M12 8v4.5l3 1.5"/>',
};

const LOGO = `<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><path fill="#E8A317" d="M9.5 3.5h7l3.5 6-3.5 6h-7L6 9.5z"/><path fill="#F2C14E" d="M20 9.5h7l3.5 6-3.5 6h-7l-3.5-6z"/><path fill="#B87A00" d="M9.5 16.5h7l3.5 6-3.5 6h-7L6 22.5z"/></svg>`;

function icon(name, extra = '') {
  return `<svg class="icon ${extra}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
}

/* ---------------------------------------------------------------- helpers */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

const fold = (text) => String(text).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

function initials(name) {
  const parts = String(name).trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

function labelsOf(text) {
  return [...new Set(String(text).split(',').map((label) => label.trim()).filter(Boolean))];
}

function member(id) {
  return state.members.find((m) => m.id === id) ?? null;
}

function memberName(id, fallback = 'Alguém') {
  return member(id)?.name ?? fallback;
}

function avatar(id, size = '') {
  const m = member(id);
  if (!m) {
    return `<span class="avatar avatar-empty ${size}" title="Sem responsável">${icon('user', 'icon-sm')}</span>`;
  }
  return `<span class="avatar ${size}" style="--c:${esc(m.color)}" title="${esc(m.name)}">${esc(initials(m.name))}</span>`;
}

function hex(project, size = '') {
  return `<span class="hex ${size}" style="--c:${esc(project.color)}" aria-hidden="true">${esc(project.key.slice(0, 2))}</span>`;
}

function typeIcon(kind) {
  const k = KIND[kind] ?? KIND.task;
  return `<span class="type-icon" style="--c:var(--k-${k.id})" title="${k.label}">${icon(k.glyph)}</span>`;
}

function prioIcon(priority) {
  const p = PRIORITY[priority] ?? PRIORITY.medium;
  return `<span class="prio" style="--c:var(--pr-${p.id})" title="Prioridade ${p.label.toLowerCase()}">${icon(p.glyph)}</span>`;
}

function statusPill(status) {
  const s = STATUS[status] ?? STATUS.todo;
  return `<span class="status-pill" style="--c:var(--st-${s.id})">${s.label}</span>`;
}

function issueKey(issue) {
  const project = state.projects.find((p) => p.id === issue.projectId);
  return `${project ? project.key : '?'}-${issue.number}`;
}

/* The honeycomb: ten cells, each a tenth of the work. */
function comb(percent, large = false) {
  const cells = Array.from({ length: 10 }, (_, cell) => {
    const fill = percent >= (cell + 1) * 10 ? 'full' : percent >= cell * 10 + 5 ? 'half' : '';
    return `<i class="${fill}"></i>`;
  });
  return `<span class="comb ${large ? 'comb-lg' : ''}" role="img" aria-label="${percent}% concluído">${cells.join('')}</span>`;
}

/* Dates. Due dates are calendar days (YYYY-MM-DD); everything else is epoch ms. */

function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function dateOf(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysUntil(key) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((dateOf(key) - today) / DAY);
}

const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const fullDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' });
const stamp = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' });
const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

function dayLabel(key) {
  const diff = daysUntil(key);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  if (diff === -1) return 'Ontem';
  return shortDate.format(dateOf(key)).replace('.', '');
}

function dueBadge(issue) {
  if (!issue.dueDate) return '';
  const diff = daysUntil(issue.dueDate);
  const open = issue.status !== 'done';
  const tone = open && diff < 0 ? 'is-late' : open && diff <= 2 ? 'is-soon' : '';
  const late = open && diff < 0 ? ', atrasada' : '';
  return `<span class="due ${tone}" title="Prazo: ${fullDate.format(dateOf(issue.dueDate))}${late}">${icon('calendar', 'icon-sm')}${dayLabel(issue.dueDate)}</span>`;
}

function ago(ms) {
  const seconds = Math.round((ms - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return 'agora';
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (abs < DAY / 1000) return relative.format(Math.round(seconds / 3600), 'hour');
  if (abs < (DAY / 1000) * 30) return relative.format(Math.round(seconds / 86400), 'day');
  return shortDate.format(new Date(ms));
}

/* A small, safe Markdown: paragraphs, lists, **bold**, *italic*, `code` and links.
   Text is escaped first, so only these tags can ever reach the page. */

function inline(text) {
  return text
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
}

function markdown(source) {
  let html = '';
  let paragraph = [];
  let inList = false;
  const flush = () => {
    if (paragraph.length) html += `<p>${inline(paragraph.join('<br>'))}</p>`;
    paragraph = [];
  };
  for (const line of esc(source).split('\n')) {
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (item) {
      flush();
      if (!inList) html += '<ul>';
      inList = true;
      html += `<li>${inline(item[1])}</li>`;
      continue;
    }
    if (inList) html += '</ul>';
    inList = false;
    if (line.trim()) paragraph.push(line);
    else flush();
  }
  flush();
  if (inList) html += '</ul>';
  return html;
}

/* Preferences that belong to this browser only. */
const prefs = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(`favo.${key}`);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`favo.${key}`, JSON.stringify(value));
    } catch {
      // Storage unavailable: the preference lasts until the tab closes.
    }
  },
};

function toast(message, isError = false) {
  const el = document.createElement('div');
  el.className = `toast ${isError ? 'is-error' : ''}`;
  el.textContent = message;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), isError ? 5200 : 2600);
}

/* ------------------------------------------------------------------ state */

const freshFilters = () => ({ q: '', people: [], kinds: [], priorities: [], mine: false });

const state = {
  projects: [],
  members: [],
  me: prefs.get('me', 0),
  projectKey: null,
  issues: [],
  view: 'board',
  filters: freshFilters(),
  sort: prefs.get('sort', { key: 'status', dir: 1 }),
  detail: null,
  detailTab: 'comments',
  editingDescription: false,
  quickAdd: null,
  loading: false,
};

function currentProject() {
  return state.projects.find((p) => p.key === state.projectKey) ?? null;
}

function replaceIssue(saved) {
  const at = state.issues.findIndex((i) => i.id === saved.id);
  if (at >= 0) state.issues[at] = saved;
  else state.issues.push(saved);
}

function filtersActive() {
  const f = state.filters;
  return Boolean(f.q || f.people.length || f.kinds.length || f.priorities.length || f.mine);
}

function visibleIssues() {
  const f = state.filters;
  const needle = fold(f.q.trim());
  return state.issues.filter((i) =>
    (!f.people.length || f.people.includes(i.assigneeId)) &&
    (!f.kinds.length || f.kinds.includes(i.kind)) &&
    (!f.priorities.length || f.priorities.includes(i.priority)) &&
    (!f.mine || i.assigneeId === state.me) &&
    (!needle || fold(`${issueKey(i)} ${i.title} ${i.labels}`).includes(needle)));
}

const byPosition = (a, b) => a.position - b.position || a.number - b.number;

/* -------------------------------------------------------------------- API */

async function api(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Member': String(state.me || 0) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Sem conexão com o servidor do Favo.');
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? `O servidor respondeu ${response.status}.`);
  return data;
}

async function loadIssues() {
  const project = currentProject();
  if (!project) return;
  try {
    const issues = await api('GET', `/projects/${project.id}/issues`);
    if (state.projectKey === project.key) state.issues = issues;
  } catch (error) {
    toast(error.message, true);
  }
}

async function loadDetail(id) {
  try {
    state.detail = await api('GET', `/issues/${id}`);
    replaceIssue(state.detail.issue);
  } catch (error) {
    state.detail = null;
    toast(error.message, true);
  }
}

function draftOf(issue) {
  const { title, description, kind, status, priority, assigneeId, points, labels, dueDate } = issue;
  return { title, description, kind, status, priority, assigneeId, points, labels, dueDate };
}

/* ---------------------------------------------------------------- routing */

const VIEW_PATHS = { board: '', list: '/lista', summary: '/resumo' };

function projectPath(key, view = 'board') {
  return `/p/${key}${VIEW_PATHS[view]}`;
}

function go(path, { replace = false } = {}) {
  if (path !== location.pathname + location.search) {
    history[replace ? 'replaceState' : 'pushState'](null, '', path);
  }
  route();
}

async function route() {
  const match = location.pathname.match(/^\/p\/([A-Z][A-Z0-9]{1,5})(?:\/(lista|resumo))?\/?$/);
  if (!match) {
    const last = state.projects.find((p) => p.key === prefs.get('project', null));
    const target = last ?? state.projects[0];
    if (target) {
      go(projectPath(target.key), { replace: true });
      return;
    }
    state.projectKey = null;
    renderShell();
    return;
  }

  const [, key, sub] = match;
  state.view = sub === 'lista' ? 'list' : sub === 'resumo' ? 'summary' : 'board';
  if (key !== state.projectKey) {
    state.projectKey = key;
    state.issues = [];
    state.filters = freshFilters();
    state.quickAdd = null;
    state.loading = true;
    prefs.set('project', key);
    renderShell();
    await loadIssues();
    state.loading = false;
  }
  renderShell();
  await syncPanel();
}

/* The open issue lives in the address (?issue=LOJA-12), so it can be shared. */
async function syncPanel() {
  const wanted = new URLSearchParams(location.search).get('issue');
  const match = wanted?.match(/^([A-Z][A-Z0-9]{1,5})-(\d+)$/);
  const issue = match && match[1] === state.projectKey ? state.issues.find((i) => i.number === Number(match[2])) : null;
  if (!issue) {
    if (wanted && state.issues.length) toast(`A issue ${wanted} não existe neste projeto.`, true);
    closePanel(false);
    return;
  }
  if (state.detail?.issue.id !== issue.id) {
    state.editingDescription = false;
    state.detailTab = 'comments';
    await loadDetail(issue.id);
  }
  renderPanel();
}

function openIssue(id) {
  const issue = state.issues.find((i) => i.id === id);
  if (issue) go(`${location.pathname}?issue=${issueKey(issue)}`);
}

function closePanel(navigate = true) {
  state.detail = null;
  $('#drawer-layer').innerHTML = '';
  if (navigate && location.search) go(location.pathname);
}

/* ---------------------------------------------------------------- the shell */

function renderShell() {
  const app = $('#app');
  app.removeAttribute('aria-busy');
  if (!$('#rail', app)) {
    app.innerHTML = '<aside class="rail" id="rail" aria-label="Navegação"></aside><main class="main" id="main"></main>';
  }
  renderRail();
  renderMain();
}

function renderRail() {
  const theme = document.documentElement.dataset.theme ?? 'system';
  const me = member(state.me);
  const projects = state.projects.map((p) => `
    <a class="rail-item" href="${projectPath(p.key)}" data-link ${p.key === state.projectKey ? 'aria-current="page"' : ''}>
      ${hex(p)}<span class="grow">${esc(p.name)}</span><span class="rail-count">${esc(p.key)}</span>
    </a>`).join('');
  const themes = [['light', 'sun', 'Claro'], ['system', 'monitor', 'Automático'], ['dark', 'moon', 'Escuro']]
    .map(([id, glyph, label]) => `<button data-action="theme" data-theme="${id}" aria-pressed="${theme === id}" title="Tema ${label.toLowerCase()}" aria-label="Tema ${label.toLowerCase()}">${icon(glyph)}</button>`)
    .join('');

  $('#rail').innerHTML = `
    <a class="brand" href="/" data-link>${LOGO}<span class="brand-name">Favo</span></a>
    <div class="rail-heading">
      <span>Projetos</span>
      <button class="btn btn-quiet btn-sm btn-icon" data-action="new-project" title="Novo projeto" aria-label="Novo projeto">${icon('plus')}</button>
    </div>
    ${projects || '<p class="hint" style="padding: 0 8px">Nenhum projeto ainda.</p>'}
    <div class="rail-spacer"></div>
    <div class="rail-foot">
      <button class="rail-item" data-action="team">${icon('users')}<span class="grow">Equipe</span><span class="rail-count">${state.members.length}</span></button>
      <button class="rail-item hide-mobile" data-action="shortcuts">${icon('keyboard')}<span class="grow">Atalhos</span><kbd>?</kbd></button>
      <div class="theme-switch" role="group" aria-label="Tema">${themes}</div>
      <button class="rail-item" data-action="whoami" title="Quem está usando este navegador">
        ${avatar(state.me)}<span class="grow">${me ? esc(me.name) : 'Quem é você?'}</span>${icon('chevron', 'icon-sm')}
      </button>
    </div>`;
}

function renderMain() {
  const project = currentProject();
  const bar = `<div class="mobile-bar"><button class="btn btn-quiet btn-icon" data-action="toggle-rail" aria-label="Abrir menu">${icon('menu')}</button>${LOGO}<span class="brand-name">Favo</span></div>`;
  if (!project) {
    $('#main').innerHTML = `${bar}<section class="view">${welcomeHtml()}</section>`;
    return;
  }
  const tabs = [['board', 'board', 'Quadro'], ['list', 'list', 'Lista'], ['summary', 'chart', 'Resumo']]
    .map(([view, glyph, label]) => `<a class="tab" href="${projectPath(project.key, view)}" data-link ${state.view === view ? 'aria-current="page"' : ''}>${icon(glyph)}${label}</a>`)
    .join('');
  $('#main').innerHTML = `
    ${bar}
    <header class="head" id="head"></header>
    <nav class="tabs" aria-label="Visões do projeto">${tabs}</nav>
    ${state.view === 'summary' ? '' : '<div class="toolbar" id="toolbar"></div>'}
    <section class="view" id="view"></section>`;
  renderHead();
  renderToolbar();
  renderView();
}

function welcomeHtml() {
  const missing = location.pathname.startsWith('/p/') && state.projects.length;
  return `
    <div class="empty">
      <div class="empty-comb" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <h2>${missing ? 'Esse projeto não existe' : 'Comece pelo primeiro projeto'}</h2>
      <p>${missing ? 'Ele pode ter sido excluído ou o link está errado. Escolha outro na barra lateral.' : 'Um projeto reúne as issues de um produto ou de uma equipe. Cada issue ganha uma chave como LOJA-1.'}</p>
      ${missing ? '' : `<button class="btn btn-primary" data-action="new-project">${icon('plus')}Criar projeto</button>`}
    </div>`;
}

function renderHead() {
  const project = currentProject();
  const head = $('#head');
  if (!project || !head) return;
  const done = state.issues.filter((i) => i.status === 'done').length;
  const total = state.issues.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  head.innerHTML = `
    <div class="head-title">
      ${hex(project, 'hex-lg')}
      <div style="min-width: 0">
        <h1>${esc(project.name)}</h1>
        <div class="head-sub">${comb(percent)}<span>${state.loading ? 'Carregando…' : total ? `${done} de ${total} concluídas` : 'Sem issues ainda'}</span></div>
      </div>
    </div>
    <div class="head-actions">
      <button class="btn btn-icon" data-action="project-menu" aria-label="Opções do projeto" title="Opções do projeto">${icon('more')}</button>
      <button class="btn btn-primary" data-action="new-issue">${icon('plus')}Criar issue<kbd class="hide-mobile">C</kbd></button>
    </div>`;
}

function renderToolbar() {
  const bar = $('#toolbar');
  if (!bar) return;
  const f = state.filters;
  const people = state.members.map((m) => `
    <button data-action="filter-person" data-id="${m.id}" aria-pressed="${f.people.includes(m.id)}" title="${esc(m.name)}" aria-label="Issues de ${esc(m.name)}">${avatar(m.id)}</button>`).join('');
  const chip = (action, label, count) => `
    <button class="chip ${count ? 'is-active' : ''}" data-action="${action}" aria-haspopup="menu">${label}${count ? `<span class="count">${count}</span>` : ''}${icon('chevron', 'icon-sm')}</button>`;
  bar.innerHTML = `
    <label class="search">
      ${icon('search')}
      <span class="sr-only">Buscar issues</span>
      <input class="input" id="search" type="search" placeholder="Buscar issues" title="Busca no título, na chave e nas etiquetas" value="${esc(f.q)}" autocomplete="off">
      <kbd class="hide-mobile">/</kbd>
    </label>
    ${people ? `<div class="people" role="group" aria-label="Filtrar por responsável">${people}</div>` : ''}
    ${chip('filter-kind', 'Tipo', f.kinds.length)}
    ${chip('filter-priority', 'Prioridade', f.priorities.length)}
    ${state.me ? `<button class="chip" data-action="filter-mine" aria-pressed="${f.mine}">Só as minhas</button>` : ''}
    ${filtersActive() ? '<button class="btn btn-quiet" data-action="clear-filters">Limpar filtros</button>' : ''}
    <span class="toolbar-end" id="count"></span>`;
}

function renderView() {
  const view = $('#view');
  if (!view || !currentProject()) return;
  if (state.loading) {
    view.innerHTML = '<div class="splash" style="height: 50vh"><span class="splash-mark"></span></div>';
    return;
  }
  const list = visibleIssues();
  const count = $('#count');
  if (count) {
    count.textContent = filtersActive() ? `${list.length} de ${state.issues.length} issues` : `${state.issues.length} issues`;
  }
  if (state.view === 'board') view.innerHTML = boardHtml(list);
  else if (state.view === 'list') view.innerHTML = listHtml(list);
  else view.innerHTML = summaryHtml();
  if (state.quickAdd) $('#quick-title')?.focus();
}

function noMatchesHtml() {
  return `
    <div class="empty">
      <div class="empty-comb" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <h2>Nada com esses filtros</h2>
      <p>Nenhuma issue combina com a busca e os filtros escolhidos.</p>
      <button class="btn" data-action="clear-filters">Limpar filtros</button>
    </div>`;
}

/* ------------------------------------------------------------------ board */

function boardHtml(list) {
  const columns = STATUSES.map((s) => {
    const items = list.filter((i) => i.status === s.id).sort(byPosition);
    const points = sum(items, (i) => i.points);
    const body = items.length
      ? items.map(cardHtml).join('')
      : `<div class="column-empty">${filtersActive() ? 'Nada com esses filtros' : s.empty}</div>`;
    return `
      <section class="column" data-status="${s.id}" style="--c:var(--st-${s.id})" aria-label="${s.label}">
        <header class="column-head">
          <span class="dot"></span><h2>${s.label}</h2><span class="count">${items.length}</span>
          ${points ? `<span class="pts" title="Soma dos pontos">${points} pts</span>` : ''}
        </header>
        <div class="column-body" data-drop="${s.id}">${body}${quickAddHtml(s.id)}</div>
      </section>`;
  });
  return `<div class="board">${columns.join('')}</div>`;
}

function cardHtml(issue) {
  const labels = labelsOf(issue.labels).slice(0, 3);
  const key = issueKey(issue);
  return `
    <article class="card ${issue.status === 'done' ? 'is-done' : ''}" draggable="true" tabindex="0" data-issue="${issue.id}" aria-label="${esc(key)}: ${esc(issue.title)}">
      <p class="card-title">${esc(issue.title)}</p>
      ${labels.length ? `<div class="card-labels">${labels.map((l) => `<span class="label">${esc(l)}</span>`).join('')}</div>` : ''}
      <div class="card-foot">
        ${typeIcon(issue.kind)}<span class="issue-key">${esc(key)}</span>${prioIcon(issue.priority)}${dueBadge(issue)}
        <span class="spacer"></span>
        ${issue.points ? `<span class="points" title="${issue.points} pontos">${issue.points}</span>` : ''}
        ${avatar(issue.assigneeId)}
      </div>
    </article>`;
}

function quickAddHtml(status) {
  if (state.quickAdd !== status) {
    return `<button class="quick-add" data-action="quick-add" data-status="${status}">${icon('plus')}Criar issue</button>`;
  }
  return `
    <form class="quick-form" data-form="quick" data-status="${status}">
      <textarea id="quick-title" name="title" rows="2" maxlength="200" placeholder="O que precisa ser feito?" aria-label="Título da nova issue"></textarea>
      <div class="row">
        <span class="hint">Enter cria, Esc fecha</span>
        <button class="btn btn-primary btn-sm" type="submit">Criar</button>
      </div>
    </form>`;
}

/* ------------------------------------------------------------------- list */

const COLUMNS = [
  { key: 'kind', label: 'Tipo', value: (i) => KIND[i.kind]?.rank ?? 0 },
  { key: 'number', label: 'Chave', value: (i) => i.number },
  { key: 'title', label: 'Título', value: (i) => fold(i.title) },
  { key: 'status', label: 'Status', value: (i) => STATUS[i.status]?.rank ?? 0 },
  { key: 'priority', label: 'Prioridade', value: (i) => PRIORITY[i.priority]?.rank ?? 0 },
  { key: 'assignee', label: 'Responsável', value: (i) => fold(memberName(i.assigneeId, '￿')) },
  { key: 'points', label: 'Pontos', value: (i) => i.points },
  { key: 'dueDate', label: 'Prazo', value: (i) => i.dueDate || '￿' },
  { key: 'updatedAt', label: 'Atualizada', value: (i) => -i.updatedAt },
];

function listHtml(list) {
  if (!list.length) return filtersActive() ? noMatchesHtml() : emptyProjectHtml();
  const column = COLUMNS.find((c) => c.key === state.sort.key) ?? COLUMNS[3];
  const sorted = [...list].sort((a, b) => {
    const x = column.value(a);
    const y = column.value(b);
    return (x < y ? -1 : x > y ? 1 : 0) * state.sort.dir || byPosition(a, b);
  });
  const head = COLUMNS.map((c) => {
    const active = c.key === column.key;
    const sortIcon = active ? (state.sort.dir > 0 ? 'up' : 'down') : 'sort';
    const aria = active ? `aria-sort="${state.sort.dir > 0 ? 'ascending' : 'descending'}"` : '';
    return `<th ${aria}><button data-action="sort" data-key="${c.key}">${c.label}${icon(sortIcon, 'icon-sm')}</button></th>`;
  }).join('');
  const rows = sorted.map((i) => `
    <tr data-issue="${i.id}" tabindex="0">
      <td>${typeIcon(i.kind)}</td>
      <td><span class="issue-key">${esc(issueKey(i))}</span></td>
      <td class="title" title="${esc(i.title)}">${esc(i.title)}</td>
      <td>${statusPill(i.status)}</td>
      <td><span class="cell">${prioIcon(i.priority)}${PRIORITY[i.priority]?.label ?? ''}</span></td>
      <td><span class="cell">${avatar(i.assigneeId)}${esc(memberName(i.assigneeId, '—'))}</span></td>
      <td>${i.points || '—'}</td>
      <td>${i.dueDate ? dueBadge(i) : '<span class="muted">—</span>'}</td>
      <td class="muted">${ago(i.updatedAt)}</td>
    </tr>`).join('');
  return `<div class="table-wrap"><table class="issues"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function emptyProjectHtml() {
  return `
    <div class="empty">
      <div class="empty-comb" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <h2>Nenhuma issue neste projeto</h2>
      <p>Crie a primeira e ela aparece aqui e no quadro.</p>
      <button class="btn btn-primary" data-action="new-issue">${icon('plus')}Criar issue</button>
    </div>`;
}

/* ---------------------------------------------------------------- summary */

function summaryHtml() {
  const issues = state.issues;
  if (!issues.length) return emptyProjectHtml();
  const open = issues.filter((i) => i.status !== 'done');
  const done = issues.length - open.length;
  const percent = Math.round((done / issues.length) * 100);
  const points = sum(issues, (i) => i.points);
  const donePoints = sum(issues.filter((i) => i.status === 'done'), (i) => i.points);
  const late = open.filter((i) => i.dueDate && daysUntil(i.dueDate) < 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const soon = open.filter((i) => i.dueDate && daysUntil(i.dueDate) >= 0 && daysUntil(i.dueDate) <= 7).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const weekAgo = Date.now() - 7 * DAY;
  const resolvedThisWeek = issues.filter((i) => i.resolvedAt >= weekAgo).length;
  const counts = Object.fromEntries(STATUSES.map((s) => [s.id, issues.filter((i) => i.status === s.id).length]));

  const stack = STATUSES.filter((s) => counts[s.id])
    .map((s) => `<span style="--c:var(--st-${s.id}); flex:${counts[s.id]}" title="${s.label}: ${counts[s.id]}"></span>`).join('');
  const legend = STATUSES.map((s) => `<span><i class="dot" style="--c:var(--st-${s.id})"></i>${s.label}<b>${counts[s.id]}</b></span>`).join('');

  const people = [...state.members.map((m) => m.id), 0]
    .map((id) => ({ id, issues: open.filter((i) => i.assigneeId === id) }))
    .filter((row) => row.issues.length)
    .sort((a, b) => b.issues.length - a.issues.length);
  const widest = Math.max(1, ...people.map((row) => row.issues.length));
  const workload = people.map((row) => {
    const parts = ['todo', 'doing', 'review']
      .map((status) => [status, row.issues.filter((i) => i.status === status).length])
      .filter(([, n]) => n)
      .map(([status, n]) => `<span style="--c:var(--st-${status}); flex:${n}" title="${STATUS[status].label}: ${n}"></span>`).join('');
    const share = (row.issues.length / widest) * 100;
    return `
      <div class="bar-row">
        <span class="who">${avatar(row.id)}${esc(memberName(row.id, 'Sem responsável'))}</span>
        <span class="stack" style="width:${share}%">${parts}</span>
        <span class="num">${row.issues.length}</span>
      </div>`;
  }).join('');

  const byPriority = PRIORITIES.map((p) => {
    const n = open.filter((i) => i.priority === p.id).length;
    const share = open.length ? (n / open.length) * 100 : 0;
    return `
      <div class="bar-row">
        <span class="who">${prioIcon(p.id)}${p.label}</span>
        <span class="stack"><span style="--c:var(--pr-${p.id}); flex:none; width:${share}%"></span></span>
        <span class="num">${n}</span>
      </div>`;
  }).join('');

  const issueLine = (i, extra) => `
    <li><button data-issue="${i.id}">${typeIcon(i.kind)}<span class="issue-key">${esc(issueKey(i))}</span><span class="t">${esc(i.title)}</span>${extra}</button></li>`;
  const recent = [...issues].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6);
  const deadlines = [...late, ...soon].slice(0, 6);

  return `
    <div class="summary">
      <section class="panel panel-hero">
        <div class="hero-figure">
          ${comb(percent, true)}
          <div class="hero-pct">${percent}<small>% concluído</small></div>
        </div>
        <div>
          <p class="hero-note">${done} de ${issues.length} issues concluídas${points ? `, ${donePoints} de ${points} pontos` : ''}.</p>
          <div class="stack" style="margin-top: 12px">${stack}</div>
          <div class="legend">${legend}</div>
        </div>
        <div class="facts">
          <div class="fact"><strong>${open.length}</strong><span>abertas</span></div>
          <div class="fact"><strong>${counts.doing}</strong><span>em andamento</span></div>
          <div class="fact"><strong>${resolvedThisWeek}</strong><span>concluídas nos últimos 7 dias</span></div>
          <div class="fact ${late.length ? 'is-alert' : ''}"><strong>${late.length}</strong><span>atrasadas</span></div>
        </div>
      </section>
      <section class="panel">
        <h2>Trabalho aberto por pessoa</h2>
        <div class="bars">${workload || '<p class="muted">Nada aberto. Bom trabalho.</p>'}</div>
      </section>
      <section class="panel">
        <h2>Abertas por prioridade</h2>
        <div class="bars">${byPriority}</div>
      </section>
      <section class="panel">
        <h2>Prazos</h2>
        ${deadlines.length ? `<ul class="mini-list">${deadlines.map((i) => issueLine(i, dueBadge(i))).join('')}</ul>` : '<p class="muted">Nenhum prazo vencido ou nos próximos 7 dias.</p>'}
      </section>
      <section class="panel">
        <h2>Mexidas por último</h2>
        <ul class="mini-list">${recent.map((i) => issueLine(i, `<span class="muted">${ago(i.updatedAt)}</span>`)).join('')}</ul>
      </section>
    </div>`;
}

/* ------------------------------------------------------------ issue panel */

function renderPanel() {
  const layer = $('#drawer-layer');
  if (!state.detail) {
    layer.innerHTML = '';
    return;
  }
  const focused = document.activeElement?.id;
  layer.innerHTML = panelHtml();
  autosize($('#title-input'));
  if (focused && $(`#${focused}`, layer)) $(`#${focused}`, layer).focus();
  else if (!layer.contains(document.activeElement)) $('.drawer', layer)?.focus();
}

function optionList(items, selected) {
  return items.map((item) => `<option value="${item.id}" ${String(item.id) === String(selected) ? 'selected' : ''}>${esc(item.label)}</option>`).join('');
}

function memberOptions(selected) {
  return optionList([{ id: 0, label: 'Sem responsável' }, ...state.members.map((m) => ({ id: m.id, label: m.name }))], selected);
}

function panelHtml() {
  const { issue, comments, activity } = state.detail;
  const project = currentProject();
  const key = issueKey(issue);
  const description = state.editingDescription
    ? `<textarea class="textarea" id="description-input" rows="8" maxlength="20000" placeholder="Contexto, critérios de aceite, links…">${esc(issue.description)}</textarea>
       <div class="editor-actions">
         <button class="btn btn-primary btn-sm" data-action="save-description">Salvar</button>
         <button class="btn btn-quiet btn-sm" data-action="cancel-description">Cancelar</button>
         <span class="hint" style="align-self:center">Ctrl + Enter salva. Aceita **negrito**, *itálico*, \`código\` e listas com -</span>
       </div>`
    : `<div class="description prose ${issue.description ? '' : 'is-empty'}" data-action="edit-description" role="button" tabindex="0" aria-label="Editar descrição">
         ${issue.description ? markdown(issue.description) : 'Adicione uma descrição: contexto, critérios de aceite, links.'}
       </div>`;
  const tabs = `
    <div class="segmented" role="tablist">
      <button role="tab" data-action="detail-tab" data-tab="comments" aria-pressed="${state.detailTab === 'comments'}">${icon('message', 'icon-sm')}Comentários ${comments.length ? comments.length : ''}</button>
      <button role="tab" data-action="detail-tab" data-tab="history" aria-pressed="${state.detailTab === 'history'}">${icon('history', 'icon-sm')}Histórico</button>
    </div>`;

  return `
    <div class="scrim" data-action="close-issue"></div>
    <aside class="drawer" role="dialog" aria-modal="true" aria-label="Issue ${esc(key)}" tabindex="-1">
      <header class="drawer-head">
        <div class="crumbs">${hex(project)}<span>${esc(project.name)}</span><span aria-hidden="true">/</span>${typeIcon(issue.kind)}<span class="issue-key">${esc(key)}</span></div>
        <button class="btn btn-quiet btn-icon" data-action="copy-link" title="Copiar link" aria-label="Copiar link">${icon('link')}</button>
        <button class="btn btn-quiet btn-icon" data-action="delete-issue" title="Excluir issue" aria-label="Excluir issue">${icon('trash')}</button>
        <button class="btn btn-quiet btn-icon" data-action="close-issue" title="Fechar (Esc)" aria-label="Fechar">${icon('close')}</button>
      </header>
      <div class="drawer-body">
        <div class="drawer-title">
          <label class="sr-only" for="title-input">Título</label>
          <textarea class="title-input" id="title-input" rows="1" maxlength="200">${esc(issue.title)}</textarea>
        </div>
        <div class="drawer-main">
          <div class="section-label"><span>Descrição</span>
            ${!state.editingDescription && issue.description ? `<button class="btn btn-quiet btn-sm" data-action="edit-description">${icon('edit', 'icon-sm')}Editar</button>` : ''}
          </div>
          ${description}
          <div class="section-label">${tabs}</div>
          ${state.detailTab === 'comments' ? commentsHtml(comments) : historyHtml(activity)}
        </div>
        <aside class="drawer-side" aria-label="Detalhes">
          <div class="props">
            <label class="prop"><span>Status</span><select class="select" id="prop-status" data-prop="status">${optionList(STATUSES, issue.status)}</select></label>
            <label class="prop"><span>Responsável</span><select class="select" id="prop-assignee" data-prop="assigneeId">${memberOptions(issue.assigneeId)}</select></label>
            <label class="prop"><span>Prioridade</span><select class="select" id="prop-priority" data-prop="priority">${optionList(PRIORITIES, issue.priority)}</select></label>
            <label class="prop"><span>Tipo</span><select class="select" id="prop-kind" data-prop="kind">${optionList(KINDS, issue.kind)}</select></label>
            <label class="prop"><span>Pontos</span><input class="input" id="prop-points" data-prop="points" type="number" min="0" max="100" inputmode="numeric" value="${issue.points}"></label>
            <label class="prop"><span>Prazo</span><input class="input" id="prop-due" data-prop="dueDate" type="date" value="${esc(issue.dueDate)}"></label>
            <label class="prop" style="grid-column: 1 / -1"><span>Etiquetas</span><input class="input" id="prop-labels" data-prop="labels" maxlength="300" placeholder="separadas por vírgula" value="${esc(labelsOf(issue.labels).join(', '))}"></label>
          </div>
          <div class="meta-list">
            <span class="prop-static">${avatar(issue.reporterId)}Relatada por ${esc(memberName(issue.reporterId))}</span>
            <span title="${stamp.format(new Date(issue.createdAt))}">Criada ${ago(issue.createdAt)}</span>
            <span title="${stamp.format(new Date(issue.updatedAt))}">Atualizada ${ago(issue.updatedAt)}</span>
            ${issue.resolvedAt ? `<span title="${stamp.format(new Date(issue.resolvedAt))}">Concluída ${ago(issue.resolvedAt)}</span>` : ''}
          </div>
        </aside>
      </div>
    </aside>`;
}

function commentsHtml(comments) {
  const list = comments.map((c) => `
    <li class="feed-item">
      ${avatar(c.authorId, 'avatar-lg')}
      <div>
        <div class="who">${esc(memberName(c.authorId))}<span class="when" title="${stamp.format(new Date(c.createdAt))}">${ago(c.createdAt)}</span></div>
        <div class="comment-body prose">${markdown(c.body)}</div>
      </div>
    </li>`).join('');
  return `
    ${list ? `<ol class="feed">${list}</ol>` : '<p class="muted" style="margin: 14px 0 0">Nenhum comentário ainda. Dúvidas e decisões ficam melhor aqui do que no chat.</p>'}
    <form class="composer" data-form="comment">
      ${avatar(state.me, 'avatar-lg')}
      <div>
        <label class="sr-only" for="comment-input">Comentário</label>
        <textarea class="textarea" id="comment-input" name="body" rows="3" maxlength="10000" placeholder="Escreva um comentário…"></textarea>
        <div class="row"><span class="hint">Ctrl + Enter envia</span><button class="btn btn-primary btn-sm" type="submit">Comentar</button></div>
      </div>
    </form>`;
}

const FIELD_NAMES = { title: 'o título', priority: 'a prioridade', kind: 'o tipo', points: 'os pontos', labels: 'as etiquetas' };

function describeChange(a) {
  const show = {
    status: (v) => STATUS[v]?.label ?? v,
    priority: (v) => PRIORITY[v]?.label ?? v,
    kind: (v) => KIND[v]?.label ?? v,
    points: (v) => v,
    labels: (v) => labelsOf(v).join(', ') || 'nenhuma',
    title: (v) => `“${v}”`,
  };
  switch (a.field) {
    case 'created': return 'criou a issue';
    case 'description': return 'editou a descrição';
    case 'assignee':
      return a.toValue === '0' ? 'removeu o responsável' : `atribuiu a <b>${esc(memberName(Number(a.toValue), 'alguém'))}</b>`;
    case 'dueDate':
      return a.toValue ? `definiu o prazo para <b>${esc(dayLabel(a.toValue))}</b>` : 'removeu o prazo';
    case 'status':
      return `moveu de <b>${esc(show.status(a.fromValue))}</b> para <b>${esc(show.status(a.toValue))}</b>`;
    case 'title':
      return `renomeou para <b>${esc(show.title(a.toValue))}</b>`;
    default: {
      const render = show[a.field] ?? ((v) => v);
      return `mudou ${FIELD_NAMES[a.field] ?? a.field} de <b>${esc(render(a.fromValue))}</b> para <b>${esc(render(a.toValue))}</b>`;
    }
  }
}

function historyHtml(activity) {
  if (!activity.length) return '<p class="muted" style="margin: 14px 0 0">Sem histórico ainda.</p>';
  const items = [...activity].reverse().map((a) => `
    <li class="feed-item">
      ${avatar(a.actorId, 'avatar-lg')}
      <div class="history-line"><b>${esc(memberName(a.actorId))}</b> ${describeChange(a)}<div class="when muted" title="${stamp.format(new Date(a.createdAt))}">${ago(a.createdAt)}</div></div>
    </li>`).join('');
  return `<ol class="feed">${items}</ol>`;
}

function autosize(textarea) {
  if (!textarea) return;
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
}

async function saveIssue(patch) {
  const issue = state.detail?.issue;
  if (!issue) return;
  const draft = { ...draftOf(issue), ...patch };
  if (JSON.stringify(draft) === JSON.stringify(draftOf(issue))) return;
  try {
    const saved = await api('PUT', `/issues/${issue.id}`, draft);
    replaceIssue(saved);
    if (state.detail?.issue.id === saved.id) await loadDetail(saved.id);
    renderHead();
    renderView();
  } catch (error) {
    toast(error.message, true);
  }
  renderPanel();
}

/* --------------------------------------------------------------- dialogs */

let confirmResolve = null;

function openDialog(html, size = '') {
  $('#dialog-layer').innerHTML = `
    <div class="scrim" data-action="close-dialog"></div>
    <div class="dialog-wrap" data-action="close-dialog">
      <div class="dialog ${size}" role="dialog" aria-modal="true">${html}</div>
    </div>`;
  const first = $('#dialog-layer [autofocus]') ?? $('#dialog-layer .dialog input, #dialog-layer .dialog button');
  first?.focus();
}

function closeDialog() {
  $('#dialog-layer').innerHTML = '';
  if (confirmResolve) {
    confirmResolve(false);
    confirmResolve = null;
  }
}

function dialogOpen() {
  return Boolean($('#dialog-layer').innerHTML);
}

function dialogHead(title) {
  return `<header class="dialog-head"><h2>${title}</h2><button class="btn btn-quiet btn-icon" data-action="close-dialog" aria-label="Fechar">${icon('close')}</button></header>`;
}

function confirmDialog({ title, body, action, danger = true }) {
  return new Promise((resolve) => {
    openDialog(`
      ${dialogHead(esc(title))}
      <div class="dialog-body"><p>${body}</p></div>
      <footer class="dialog-foot">
        <button class="btn" data-action="close-dialog">Cancelar</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-yes" autofocus>${esc(action)}</button>
      </footer>`, 'dialog-sm');
    confirmResolve = resolve;
  });
}

function swatchesHtml(name, selected) {
  return `<div class="swatches" role="radiogroup" aria-label="Cor">${SWATCHES.map((c) =>
    `<button type="button" class="swatch" style="--c:${c}" data-action="pick-swatch" data-name="${name}" data-color="${c}" aria-pressed="${c.toLowerCase() === selected.toLowerCase()}" aria-label="Cor ${c}"></button>`).join('')}
    <input type="hidden" name="${name}" value="${esc(selected)}"></div>`;
}

function issueDialog(status = 'todo') {
  const project = currentProject();
  if (!project) return;
  const kinds = KINDS.map((k) => `<button type="button" data-action="pick-kind" data-kind="${k.id}" aria-pressed="${k.id === 'task'}">${typeIcon(k.id)}${k.label}</button>`).join('');
  openDialog(`
    <form data-form="issue">
      ${dialogHead(`Nova issue em ${esc(project.name)}`)}
      <div class="dialog-body">
        <div class="segmented" role="group" aria-label="Tipo">${kinds}</div>
        <input type="hidden" name="kind" value="task">
        <label class="field"><span>Título</span><input class="input" name="title" maxlength="200" required autofocus placeholder="Ex.: Corrigir cálculo do frete para o Norte"></label>
        <label class="field"><span>Descrição</span><textarea class="textarea" name="description" rows="4" maxlength="20000" placeholder="Contexto, critérios de aceite, links…"></textarea></label>
        <div class="grid-3">
          <label class="field"><span>Status</span><select class="select" name="status">${optionList(STATUSES, status)}</select></label>
          <label class="field"><span>Prioridade</span><select class="select" name="priority">${optionList(PRIORITIES, 'medium')}</select></label>
          <label class="field"><span>Responsável</span><select class="select" name="assigneeId">${memberOptions(0)}</select></label>
        </div>
        <div class="grid-3">
          <label class="field"><span>Pontos</span><input class="input" name="points" type="number" min="0" max="100" value="0"></label>
          <label class="field"><span>Prazo</span><input class="input" name="dueDate" type="date"></label>
          <label class="field"><span>Etiquetas</span><input class="input" name="labels" maxlength="300" placeholder="frontend, pagamentos"></label>
        </div>
      </div>
      <footer class="dialog-foot">
        <label class="check"><input type="checkbox" name="another"> Criar outra em seguida</label>
        <button type="button" class="btn" data-action="close-dialog">Cancelar</button>
        <button type="submit" class="btn btn-primary">Criar issue <kbd class="hide-mobile">Ctrl ↵</kbd></button>
      </footer>
    </form>`);
}

function suggestKey(name) {
  const words = fold(name).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const key = words.length > 1 ? words.map((w) => w[0]).join('') : words[0];
  return key.replace(/^[0-9]+/, '').slice(0, 4);
}

function projectDialog(project = null) {
  const color = project?.color ?? SWATCHES[state.projects.length % SWATCHES.length];
  openDialog(`
    <form data-form="project" data-id="${project?.id ?? ''}">
      ${dialogHead(project ? 'Editar projeto' : 'Novo projeto')}
      <div class="dialog-body">
        <div class="grid-2" style="grid-template-columns: 1fr 140px">
          <label class="field"><span>Nome</span><input class="input" name="name" maxlength="80" required autofocus value="${esc(project?.name ?? '')}" placeholder="Ex.: App de Entregas"></label>
          <label class="field"><span>Chave</span><input class="input" name="key" maxlength="6" required pattern="[A-Z][A-Z0-9]{1,5}" value="${esc(project?.key ?? '')}" ${project ? 'disabled' : ''} placeholder="APP" style="text-transform: uppercase"></label>
        </div>
        <p class="hint">${project ? 'A chave não muda depois de criada, porque está em cada issue: ' + esc(project.key) + '-1, ' + esc(project.key) + '-2…' : 'A chave abre cada issue do projeto, como APP-1. De 2 a 6 letras ou números, começando por letra.'}</p>
        <label class="field"><span>Descrição</span><textarea class="textarea" name="description" rows="3" maxlength="2000" placeholder="Para que serve este projeto">${esc(project?.description ?? '')}</textarea></label>
        <div class="field"><span>Cor</span>${swatchesHtml('color', color)}</div>
      </div>
      <footer class="dialog-foot">
        <button type="button" class="btn" data-action="close-dialog">Cancelar</button>
        <button type="submit" class="btn btn-primary">${project ? 'Salvar projeto' : 'Criar projeto'}</button>
      </footer>
    </form>`);
}

function teamDialog() {
  const rows = state.members.map((m) => `
    <li>
      ${avatar(m.id, 'avatar-lg')}
      <div class="grow"><strong>${esc(m.name)}</strong> ${m.id === state.me ? '<span class="you">você</span>' : ''}<small>${esc(m.email || 'sem e-mail')}</small></div>
      ${m.id === state.me ? '' : `<button class="btn btn-quiet btn-sm" data-action="use-member" data-id="${m.id}">Usar como</button>`}
      <button class="btn btn-quiet btn-sm btn-icon" data-action="remove-member" data-id="${m.id}" title="Remover ${esc(m.name)}" aria-label="Remover ${esc(m.name)}">${icon('trash', 'icon-sm')}</button>
    </li>`).join('');
  openDialog(`
    ${dialogHead('Equipe')}
    <div class="dialog-body">
      ${rows ? `<ul class="team-list">${rows}</ul>` : '<p>Ninguém na equipe ainda. Adicione a primeira pessoa abaixo.</p>'}
      <form data-form="member" class="field" style="gap: 12px">
        <div class="grid-2">
          <label class="field"><span>Nome</span><input class="input" name="name" maxlength="60" required placeholder="Ex.: Joana Prado"></label>
          <label class="field"><span>E-mail</span><input class="input" name="email" type="email" maxlength="120" placeholder="opcional"></label>
        </div>
        <div class="field"><span>Cor</span>${swatchesHtml('color', SWATCHES[(state.members.length + 5) % SWATCHES.length])}</div>
        <div><button type="submit" class="btn btn-primary">${icon('plus')}Adicionar pessoa</button></div>
      </form>
    </div>`);
}

function whoamiDialog() {
  const rows = state.members.map((m) => `
    <li><button class="menu-item" data-action="use-member" data-id="${m.id}">${avatar(m.id, 'avatar-lg')}<span class="grow">${esc(m.name)}</span>${m.id === state.me ? '<span class="you">você</span>' : ''}</button></li>`).join('');
  openDialog(`
    ${dialogHead('Quem é você?')}
    <div class="dialog-body">
      <p>O Favo registra quem criou, mexeu e comentou em cada issue. A escolha fica salva neste navegador.</p>
      ${rows ? `<ul class="mini-list">${rows}</ul>` : ''}
      <div><button class="btn" data-action="team">${icon('users')}Adicionar alguém à equipe</button></div>
    </div>`, 'dialog-sm');
}

function shortcutsDialog() {
  const keys = [
    [['C'], 'Criar issue'],
    [['/'], 'Buscar'],
    [['1'], 'Quadro'],
    [['2'], 'Lista'],
    [['3'], 'Resumo'],
    [['Esc'], 'Fechar painel ou janela'],
    [['Ctrl', 'Enter'], 'Enviar formulário ou comentário'],
    [['?'], 'Mostrar atalhos'],
  ];
  openDialog(`
    ${dialogHead('Atalhos de teclado')}
    <div class="dialog-body">
      <dl class="shortcut-list">${keys.map(([k, what]) => `<dt>${k.map((x) => `<kbd>${x}</kbd>`).join('')}</dt><dd>${what}</dd>`).join('')}</dl>
    </div>`, 'dialog-sm');
}

/* -------------------------------------------------------------- popovers */

function openPopover(anchor, html) {
  const layer = $('#popover-layer');
  layer.innerHTML = `<div class="popover" role="menu">${html}</div>`;
  const pop = $('.popover', layer);
  const box = anchor.getBoundingClientRect();
  const left = Math.min(box.left, window.innerWidth - pop.offsetWidth - 12);
  const below = box.bottom + 6 + pop.offsetHeight < window.innerHeight;
  pop.style.left = `${Math.max(12, left)}px`;
  pop.style.top = below ? `${box.bottom + 6}px` : `${Math.max(12, box.top - pop.offsetHeight - 6)}px`;
  $('.menu-item', pop)?.focus();
}

function closePopover() {
  $('#popover-layer').innerHTML = '';
}

function filterMenu(field, items, render) {
  const chosen = state.filters[field];
  return items.map((item) => `
    <button class="menu-item" role="menuitemcheckbox" aria-checked="${chosen.includes(item.id)}" data-action="toggle-filter" data-field="${field}" data-value="${item.id}">
      ${render(item)}<span class="grow">${item.label}</span><span class="tick">${icon('check', 'icon-sm')}</span>
    </button>`).join('');
}

/* ---------------------------------------------------------- drag and drop */

let drag = null;

function dropSlot() {
  let slot = $('.drop-slot');
  if (!slot) {
    slot = document.createElement('div');
    slot.className = 'drop-slot';
  }
  return slot;
}

function placeSlot(body, y) {
  const cards = $$('.card:not(.is-dragging)', body);
  const next = cards.find((card) => {
    const box = card.getBoundingClientRect();
    return y < box.top + box.height / 2;
  });
  body.insertBefore(dropSlot(), next ?? $('.quick-add, .quick-form', body));
  $$('.column.is-over').forEach((c) => c !== body.parentElement && c.classList.remove('is-over'));
  body.parentElement.classList.add('is-over');
  $('.column-empty', body)?.setAttribute('hidden', '');
}

function endDrag() {
  $('.drop-slot')?.remove();
  $$('.column.is-over').forEach((c) => c.classList.remove('is-over'));
  $$('.card.is-dragging').forEach((c) => c.classList.remove('is-dragging'));
  $$('.column-empty[hidden]').forEach((e) => e.removeAttribute('hidden'));
  drag = null;
}

async function drop(body) {
  const issue = state.issues.find((i) => i.id === drag?.id);
  const status = body.dataset.drop;
  // The card the dragged one now sits above, among those on screen.
  const slot = $('.drop-slot', body);
  let below = slot?.nextElementSibling;
  while (below && !below.matches('.card')) below = below.nextElementSibling;
  const belowId = below ? Number(below.dataset.issue) : null;
  endDrag();
  if (!issue) return;

  // The column's full order, including cards a filter hides.
  const column = state.issues.filter((i) => i.status === status && i.id !== issue.id).sort(byPosition);
  const at = belowId === null ? column.length : column.findIndex((i) => i.id === belowId);
  column.splice(at < 0 ? column.length : at, 0, issue);
  const order = column.map((i) => i.id);
  const before = state.issues.filter((i) => i.status === status).sort(byPosition).map((i) => i.id);
  if (issue.status === status && order.join() === before.join()) return;

  const snapshot = state.issues.map((i) => ({ ...i }));
  issue.status = status;
  column.forEach((i, position) => { i.position = position; });
  renderView();
  renderHead();
  try {
    replaceIssue(await api('POST', `/issues/${issue.id}/move`, { status, order }));
    if (state.detail?.issue.id === issue.id) {
      await loadDetail(issue.id);
      renderPanel();
    }
  } catch (error) {
    state.issues = snapshot;
    renderView();
    renderHead();
    toast(error.message, true);
  }
}

document.addEventListener('dragstart', (event) => {
  const card = event.target.closest?.('.card[data-issue]');
  if (!card) return;
  drag = { id: Number(card.dataset.issue) };
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', card.dataset.issue);
  requestAnimationFrame(() => card.classList.add('is-dragging'));
});

document.addEventListener('dragover', (event) => {
  const body = drag && event.target.closest?.('.column-body');
  if (!body) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  placeSlot(body, event.clientY);
});

document.addEventListener('drop', (event) => {
  const body = drag && event.target.closest?.('.column-body');
  if (!body) return;
  event.preventDefault();
  drop(body);
});

document.addEventListener('dragend', endDrag);

/* ---------------------------------------------------------------- actions */

function setTheme(theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  try {
    if (theme === 'system') localStorage.removeItem('favo.theme');
    else localStorage.setItem('favo.theme', theme);
  } catch {
    // Storage unavailable: the theme lasts until the tab closes.
  }
  renderRail();
}

function useMember(id) {
  state.me = id;
  prefs.set('me', id);
  closeDialog();
  renderRail();
  renderToolbar();
  renderView();
  if (state.detail) renderPanel();
  toast(`Agora você está usando o Favo como ${memberName(id)}.`);
}

const actions = {
  reload: () => location.reload(),
  'toggle-rail': () => $('#app').classList.toggle('rail-open'),
  theme: (el) => setTheme(el.dataset.theme),
  'new-issue': () => issueDialog(),
  'new-project': () => projectDialog(),
  team: () => teamDialog(),
  whoami: () => whoamiDialog(),
  shortcuts: () => shortcutsDialog(),
  'close-dialog': (el, event) => {
    if (event.target === el || el.tagName === 'BUTTON') closeDialog();
  },
  'confirm-yes': () => {
    const resolve = confirmResolve;
    confirmResolve = null;
    closeDialog();
    resolve?.(true);
  },
  'pick-kind': (el) => {
    $$('[data-action="pick-kind"]', el.parentElement).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    el.closest('form').elements.kind.value = el.dataset.kind;
  },
  'pick-swatch': (el) => {
    $$('.swatch', el.parentElement).forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    el.parentElement.querySelector(`input[name="${el.dataset.name}"]`).value = el.dataset.color;
  },
  'use-member': (el) => useMember(Number(el.dataset.id)),
  'remove-member': async (el) => {
    const m = member(Number(el.dataset.id));
    if (!m) return;
    const yes = await confirmDialog({
      title: `Remover ${m.name}?`,
      body: `As issues de ${esc(m.name)} continuam no projeto, sem responsável. Comentários e histórico ficam como estão.`,
      action: 'Remover pessoa',
    });
    if (!yes) {
      teamDialog();
      return;
    }
    try {
      await api('DELETE', `/members/${m.id}`);
      state.members = state.members.filter((x) => x.id !== m.id);
      state.issues.forEach((i) => { if (i.assigneeId === m.id) i.assigneeId = 0; });
      state.filters.people = state.filters.people.filter((id) => id !== m.id);
      if (state.me === m.id) {
        state.me = 0;
        prefs.set('me', 0);
      }
      renderShell();
      teamDialog();
      toast(`${m.name} saiu da equipe.`);
    } catch (error) {
      toast(error.message, true);
    }
  },
  'project-menu': (el) => openPopover(el, `
    <button class="menu-item" role="menuitem" data-action="edit-project">${icon('edit')}<span class="grow">Editar projeto</span></button>
    <div class="menu-sep"></div>
    <button class="menu-item is-danger" role="menuitem" data-action="delete-project">${icon('trash')}<span class="grow">Excluir projeto</span></button>`),
  'edit-project': () => {
    closePopover();
    projectDialog(currentProject());
  },
  'delete-project': async () => {
    closePopover();
    const project = currentProject();
    if (!project) return;
    const yes = await confirmDialog({
      title: `Excluir ${project.name}?`,
      body: `As ${state.issues.length} issues de <b>${esc(project.key)}</b>, com comentários e histórico, serão apagadas para sempre. Não dá para desfazer.`,
      action: 'Excluir projeto',
    });
    if (!yes) return;
    try {
      await api('DELETE', `/projects/${project.id}`);
      state.projects = state.projects.filter((p) => p.id !== project.id);
      state.projectKey = null;
      state.issues = [];
      toast(`Projeto ${project.name} excluído.`);
      go('/', { replace: true });
    } catch (error) {
      toast(error.message, true);
    }
  },
  'filter-person': (el) => {
    const id = Number(el.dataset.id);
    const people = state.filters.people;
    state.filters.people = people.includes(id) ? people.filter((x) => x !== id) : [...people, id];
    renderToolbar();
    renderView();
  },
  'filter-mine': () => {
    state.filters.mine = !state.filters.mine;
    renderToolbar();
    renderView();
  },
  'filter-kind': (el) => openPopover(el, filterMenu('kinds', KINDS, (k) => typeIcon(k.id))),
  'filter-priority': (el) => openPopover(el, filterMenu('priorities', PRIORITIES, (p) => prioIcon(p.id))),
  'toggle-filter': (el) => {
    const { field, value } = el.dataset;
    const list = state.filters[field];
    state.filters[field] = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    el.setAttribute('aria-checked', String(state.filters[field].includes(value)));
    renderToolbar();
    renderView();
  },
  'clear-filters': () => {
    state.filters = freshFilters();
    renderToolbar();
    renderView();
  },
  sort: (el) => {
    const key = el.dataset.key;
    state.sort = { key, dir: state.sort.key === key ? -state.sort.dir : 1 };
    prefs.set('sort', state.sort);
    renderView();
  },
  'quick-add': (el) => {
    state.quickAdd = el.dataset.status;
    renderView();
  },
  'close-issue': (el, event) => {
    if (event.target === el || el.tagName === 'BUTTON') closePanel();
  },
  'copy-link': async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Link copiado.');
    } catch {
      toast('Não deu para copiar. O link está na barra de endereço.', true);
    }
  },
  'delete-issue': async () => {
    const issue = state.detail?.issue;
    if (!issue) return;
    const key = issueKey(issue);
    const yes = await confirmDialog({
      title: `Excluir ${key}?`,
      body: `<b>${esc(issue.title)}</b> será apagada com seus comentários e histórico. Não dá para desfazer.`,
      action: 'Excluir issue',
    });
    if (!yes) return;
    try {
      await api('DELETE', `/issues/${issue.id}`);
      state.issues = state.issues.filter((i) => i.id !== issue.id);
      closePanel();
      renderHead();
      renderView();
      toast(`${key} excluída.`);
    } catch (error) {
      toast(error.message, true);
    }
  },
  'edit-description': () => {
    state.editingDescription = true;
    renderPanel();
    const input = $('#description-input');
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
  },
  'cancel-description': () => {
    state.editingDescription = false;
    renderPanel();
  },
  'save-description': async () => {
    const value = $('#description-input')?.value ?? '';
    state.editingDescription = false;
    await saveIssue({ description: value.trimEnd() });
  },
  'detail-tab': (el) => {
    state.detailTab = el.dataset.tab;
    renderPanel();
  },
};

/* ------------------------------------------------------------------ forms */

const forms = {
  async quick(form) {
    const title = form.elements.title.value.trim();
    const project = currentProject();
    if (!title || !project) return;
    form.elements.title.value = '';
    try {
      const created = await api('POST', `/projects/${project.id}/issues`, { title, status: form.dataset.status });
      replaceIssue(created);
      renderHead();
      renderView();
    } catch (error) {
      form.elements.title.value = title;
      toast(error.message, true);
    }
  },

  async issue(form) {
    const project = currentProject();
    if (!project) return;
    const data = new FormData(form);
    const draft = {
      title: String(data.get('title')).trim(),
      description: String(data.get('description')).trim(),
      kind: data.get('kind'),
      status: data.get('status'),
      priority: data.get('priority'),
      assigneeId: Number(data.get('assigneeId')),
      points: Math.max(0, Math.min(100, Number(data.get('points')) || 0)),
      labels: labelsOf(data.get('labels')).join(','),
      dueDate: String(data.get('dueDate') || ''),
    };
    if (!draft.title) return;
    const button = $('button[type="submit"]', form);
    button.disabled = true;
    try {
      const created = await api('POST', `/projects/${project.id}/issues`, draft);
      replaceIssue(created);
      renderHead();
      renderView();
      toast(`${issueKey(created)} criada.`);
      if (data.get('another')) {
        form.elements.title.value = '';
        form.elements.description.value = '';
        form.elements.title.focus();
      } else {
        closeDialog();
      }
    } catch (error) {
      toast(error.message, true);
    } finally {
      button.disabled = false;
    }
  },

  async project(form) {
    const data = new FormData(form);
    const editing = state.projects.find((p) => String(p.id) === form.dataset.id);
    const draft = {
      key: editing ? editing.key : String(data.get('key')).trim().toUpperCase(),
      name: String(data.get('name')).trim(),
      description: String(data.get('description')).trim(),
      color: String(data.get('color')),
    };
    try {
      const saved = editing
        ? await api('PUT', `/projects/${editing.id}`, draft)
        : await api('POST', '/projects', draft);
      state.projects = [...state.projects.filter((p) => p.id !== saved.id), saved].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      closeDialog();
      toast(editing ? 'Projeto salvo.' : `Projeto ${saved.name} criado.`);
      if (editing) renderShell();
      else go(projectPath(saved.key));
    } catch (error) {
      toast(error.message, true);
    }
  },

  async member(form) {
    const data = new FormData(form);
    const draft = { name: String(data.get('name')).trim(), email: String(data.get('email')).trim(), color: String(data.get('color')) };
    try {
      const created = await api('POST', '/members', draft);
      state.members = [...state.members, created].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
      if (!state.me) {
        state.me = created.id;
        prefs.set('me', created.id);
      }
      renderShell();
      teamDialog();
      toast(`${created.name} entrou na equipe.`);
    } catch (error) {
      toast(error.message, true);
    }
  },

  async comment(form) {
    const body = form.elements.body.value.trim();
    const issue = state.detail?.issue;
    if (!body || !issue) return;
    const button = $('button[type="submit"]', form);
    button.disabled = true;
    try {
      const created = await api('POST', `/issues/${issue.id}/comments`, { body });
      state.detail.comments.push(created);
      renderPanel();
      $('#comment-input')?.focus();
    } catch (error) {
      button.disabled = false;
      toast(error.message, true);
    }
  },
};

/* ----------------------------------------------------------------- events */

document.addEventListener('click', (event) => {
  if (!event.target.closest('.popover') && !event.target.closest('[aria-haspopup], [data-action="project-menu"]')) {
    closePopover();
  }
  const link = event.target.closest('a[data-link]');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) {
    event.preventDefault();
    $('#app').classList.remove('rail-open');
    go(link.getAttribute('href'));
    return;
  }
  const el = event.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) {
    actions[el.dataset.action](el, event);
    return;
  }
  const row = event.target.closest('[data-issue]');
  if (row) openIssue(Number(row.dataset.issue));
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  forms[form.dataset.form]?.(form);
});

document.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'search') {
    state.filters.q = el.value;
    renderView();
    const clear = $('[data-action="clear-filters"]');
    if (Boolean(clear) !== filtersActive()) {
      renderToolbar();
      const search = $('#search');
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
    }
  } else if (el.id === 'title-input') {
    autosize(el);
  } else if (el.name === 'name' && el.closest('form[data-form="project"]') && !el.form.dataset.id) {
    const key = el.form.elements.key;
    if (!key.dataset.touched) key.value = suggestKey(el.value);
  } else if (el.name === 'key') {
    el.dataset.touched = 'yes';
    el.value = el.value.toUpperCase();
  }
});

document.addEventListener('change', (event) => {
  const el = event.target;
  const prop = el.dataset.prop;
  if (!prop || !state.detail) return;
  let value = el.value;
  if (prop === 'assigneeId') value = Number(value);
  if (prop === 'points') value = Math.max(0, Math.min(100, Number(value) || 0));
  if (prop === 'labels') value = labelsOf(value).join(',');
  saveIssue({ [prop]: value });
});

document.addEventListener('focusout', (event) => {
  const el = event.target;
  if (el.id === 'title-input' && state.detail) {
    const title = el.value.replace(/\s+/g, ' ').trim();
    if (!title) {
      el.value = state.detail.issue.title;
      toast('O título não pode ficar vazio.', true);
      return;
    }
    saveIssue({ title });
  }
});

function isTyping(el) {
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
}

document.addEventListener('keydown', (event) => {
  const el = event.target;

  if (event.key === 'Escape') {
    if ($('#popover-layer').innerHTML) closePopover();
    else if (dialogOpen()) closeDialog();
    else if (state.editingDescription) actions['cancel-description']();
    else if (state.quickAdd) {
      state.quickAdd = null;
      renderView();
    } else if (state.detail) closePanel();
    else if (el.id === 'search' && el.value) {
      state.filters.q = '';
      renderToolbar();
      renderView();
    }
    return;
  }

  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    if (el.id === 'description-input') {
      event.preventDefault();
      actions['save-description']();
      return;
    }
    const form = el.closest?.('form');
    if (form) {
      event.preventDefault();
      form.requestSubmit();
    }
    return;
  }

  if (event.key === 'Enter' && !event.shiftKey) {
    if (el.id === 'title-input') {
      event.preventDefault();
      el.blur();
      return;
    }
    if (el.closest?.('.quick-form') && el.tagName === 'TEXTAREA') {
      event.preventDefault();
      el.form.requestSubmit();
      return;
    }
    if (el.matches?.('.card, tr[data-issue]')) {
      openIssue(Number(el.dataset.issue));
      return;
    }
    if (el.matches?.('.description[data-action]')) {
      actions['edit-description']();
      return;
    }
  }

  if (isTyping(el) || event.ctrlKey || event.metaKey || event.altKey || dialogOpen()) return;
  const project = currentProject();
  switch (event.key) {
    case 'c':
    case 'C':
      if (project) {
        event.preventDefault();
        issueDialog();
      }
      break;
    case '/':
      if ($('#search')) {
        event.preventDefault();
        if (state.detail) closePanel();
        $('#search').focus();
      }
      break;
    case '1':
    case '2':
    case '3':
      if (project) go(projectPath(project.key, ['board', 'list', 'summary'][Number(event.key) - 1]));
      break;
    case '?':
      shortcutsDialog();
      break;
    default:
      break;
  }
});

window.addEventListener('popstate', route);

/* Keep the board current when teammates change it: refresh on return to the
   tab and every half minute, unless the person is in the middle of something. */
async function refresh() {
  if (document.hidden || drag || dialogOpen() || state.quickAdd || !currentProject()) return;
  if (document.activeElement && isTyping(document.activeElement)) return;
  await loadIssues();
  renderHead();
  renderView();
}

document.addEventListener('visibilitychange', refresh);
setInterval(refresh, 30000);

/* ------------------------------------------------------------------- boot */

async function boot() {
  try {
    const data = await api('GET', '/bootstrap');
    state.projects = data.projects;
    state.members = data.members;
  } catch (error) {
    $('#app').innerHTML = `
      <div class="empty" style="grid-column: 1 / -1">
        <h2>O Favo não respondeu</h2>
        <p>${esc(error.message)} Confira se o servidor está rodando e recarregue a página.</p>
        <button class="btn btn-primary" data-action="reload">Tentar de novo</button>
      </div>`;
    return;
  }
  if (!member(state.me)) state.me = 0;
  await route();
  if (!state.me && state.members.length) whoamiDialog();
}

boot();
