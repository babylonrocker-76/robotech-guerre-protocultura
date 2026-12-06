// Client browser di Robotech: Guerre della Protocultura
import { FACTIONS, UNITS, TERRAIN, TRAITS, MODE_LABELS, RULES } from '/shared/data.js';
import {
  key, parseKey, reachable, deployHexes, modeStats, unitMov, attackInfo, canAttackWith, targetsFor,
  incomeFor, tileAt, aceOf, distance,
} from '/shared/rules.js';
import { unitCardHTML, characterCardHTML, fallbackArt } from '/cards.js';
import { unitImage } from '/shared/cards.js';

const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ───────── Connessione ─────────
let ws = null;
let me = null; // playerId
let state = null;
let lastSeq = 0;
let lastLogLen = 0;
let chatSeen = 0;
const ui = { sel: null, weapon: null, buy: null, power: false, tab: 'log' };

function connect() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${proto}://${location.host}/ws`);
  ws.onopen = () => {
    const saved = JSON.parse(localStorage.getItem('rt-session') || 'null');
    if (saved) ws.send(JSON.stringify({ t: 'rejoin', code: saved.code, token: saved.token }));
  };
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.t === 'welcome') {
      me = msg.playerId;
      localStorage.setItem('rt-session', JSON.stringify({ code: msg.code, token: msg.token }));
      history.replaceState(null, '', `?room=${msg.code}`);
    } else if (msg.t === 'rejoinFailed') {
      localStorage.removeItem('rt-session');
    } else if (msg.t === 'state') {
      onState(msg.state);
    } else if (msg.t === 'error') {
      toast(msg.msg);
    }
  };
  ws.onclose = () => setTimeout(connect, 1500);
}
const send = (m) => ws && ws.readyState === 1 && ws.send(JSON.stringify(m));
const act = (action) => send({ t: 'action', action });

function toast(text) {
  const t = $('#toast');
  t.textContent = text; t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 3000);
}

function show(screen) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${screen}`));
}

function onState(s) {
  const prevPhase = state?.phase;
  const prevTurn = state ? state.order?.[state.turnIdx] : null;
  state = s;
  if (!s.players.some((p) => p.id === me)) { show('home'); return; }
  if (s.phase === 'lobby') { show('lobby'); renderLobby(); return; }
  show('game');
  // pulizia selezione se l'unità non esiste più
  if (ui.sel && !s.units.some((u) => u.id === ui.sel)) { ui.sel = null; ui.weapon = null; }
  const cur = s.order[s.turnIdx];
  if (cur !== prevTurn) {
    ui.weapon = null; ui.buy = null; ui.power = false;
    if (cur === me && s.phase === 'playing') showBanner('È il tuo turno!');
  }
  if (prevPhase === 'playing' && s.phase === 'over') ui.sel = null;
  renderGame();
  if (s.lastRoll && s.lastRoll.seq !== lastSeq) {
    lastSeq = s.lastRoll.seq;
    if (prevPhase) showDice(s.lastRoll);
  }
}

// ───────── Home ─────────
const params = new URLSearchParams(location.search);
if (params.get('room')) $('#in-code').value = params.get('room').toUpperCase();
$('#in-name').value = localStorage.getItem('rt-name') || '';
const myName = () => {
  const n = $('#in-name').value.trim() || 'Pilota';
  localStorage.setItem('rt-name', n);
  return n;
};
$('#btn-create').onclick = () => send({ t: 'create', name: myName() });
$('#btn-join').onclick = () => {
  const code = $('#in-code').value.trim().toUpperCase();
  if (code.length !== 4) return toast('Inserisci il codice di 4 lettere');
  send({ t: 'join', code, name: myName() });
};
$('#in-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#btn-join').click(); });

// ───────── Lobby ─────────
$('#btn-copy').onclick = () => { navigator.clipboard?.writeText($('#share-link').value); toast('Link copiato'); };
$('#btn-leave').onclick = () => {
  send({ t: 'leave' });
  localStorage.removeItem('rt-session');
  state = null; show('home');
};
$('#btn-ready').onclick = () => {
  const p = state.players.find((x) => x.id === me);
  act({ type: 'ready', ready: !p.ready });
};
$('#btn-start').onclick = () => act({ type: 'start' });

function renderLobby() {
  const s = state;
  const mine = s.players.find((p) => p.id === me);
  $('#lobby-code').textContent = s.code;
  $('#share-link').value = `${location.origin}/?room=${s.code}`;
  $('#lobby-count').textContent = s.players.length;
  const list = $('#lobby-list');
  list.innerHTML = '';
  for (const p of s.players) {
    const f = p.faction ? FACTIONS[p.faction] : null;
    const cmd = f?.commanders.find((c) => c.id === p.commander);
    const aces = f ? p.aces.map((a) => f.aces.find((x) => x.id === a)?.name).join(', ') : '';
    const li = el('li', { style: `border-left-color:${f?.color || '#555'}` },
      el('div', { class: 'pname' }, p.name, p.id === s.hostId ? el('span', { class: 'tag' }, 'host') : null,
        p.id === me ? el('span', { class: 'tag' }, 'tu') : null,
        el('span', { class: `tag ${p.ready ? 'ok' : ''}` }, p.ready ? 'pronto' : 'in attesa'),
        p.connected ? null : el('span', { class: 'tag off' }, 'disconnesso')),
      el('div', { class: 'pmeta' }, f ? `${f.name}` : 'Nessuna fazione scelta'),
      f ? el('div', { class: 'pmeta' }, `Comandante: ${cmd?.name || '-'} · Assi: ${aces}`) : null);
    list.append(li);
  }
  $('#btn-ready').textContent = mine.ready ? 'Non sono pronto' : 'Sono pronto';
  $('#btn-ready').disabled = !mine.faction;
  const isHost = s.hostId === me;
  $('#btn-start').hidden = !isHost;
  const allReady = s.players.length >= 2 && s.players.every((p) => p.ready);
  $('#btn-start').disabled = !allReady;
  $('#lobby-hint').textContent = s.players.length < 2 ? 'Servono almeno 2 giocatori (massimo 4).'
    : allReady ? (isHost ? 'Tutti pronti: avvia la partita!' : 'Tutti pronti: in attesa dell\'host.')
      : 'Ogni giocatore sceglie fazione, comandante e 2 assi, poi preme "Sono pronto".';

  const grid = $('#faction-grid');
  grid.innerHTML = '';
  for (const [id, f] of Object.entries(FACTIONS)) {
    const taker = s.players.find((p) => p.faction === id);
    const btn = el('button', {
      class: `faction-card ${mine.faction === id ? 'mine' : ''} ${taker && taker.id !== me ? 'taken' : ''}`,
      style: `--fc:${f.color}`, disabled: taker && taker.id !== me ? 'disabled' : false,
      onclick: () => act({ type: 'chooseFaction', faction: id }),
    },
    el('div', { class: 'fera' }, f.era),
    el('div', { class: 'fname' }, f.name),
    el('div', { class: 'fstyle' }, f.style),
    el('div', { class: 'fpass' }, `${f.passive.name}: ${f.passive.text}`),
    el('div', { class: 'fpass' }, `Potere: ${f.power.name}`),
    taker && taker.id !== me ? el('div', { class: 'fpass' }, `Scelta da ${taker.name}`) : null);
    grid.append(btn);
  }
  const detail = $('#faction-detail');
  detail.hidden = !mine.faction;
  if (!mine.faction) return;
  const f = FACTIONS[mine.faction];
  const cl = $('#commander-list'); cl.innerHTML = ''; cl.className = 'card-choices';
  for (const c of f.commanders) {
    const b = el('button', { class: `card-choice ${mine.commander === c.id ? 'on' : ''}`, title: 'Scegli come comandante', onclick: () => act({ type: 'chooseCommander', commander: c.id }) });
    b.innerHTML = characterCardHTML(mine.faction, c.id);
    cl.append(b);
  }
  const al = $('#ace-list'); al.innerHTML = ''; al.className = 'card-choices';
  for (const a of f.aces) {
    const on = mine.aces.includes(a.id);
    const b = el('button', {
      class: `card-choice ${on ? 'on' : ''}`, title: on ? 'Asso scelto' : 'Scegli come asso',
      onclick: () => {
        let next = on ? mine.aces.filter((x) => x !== a.id) : [...mine.aces, a.id];
        if (next.length > 2) next = next.slice(-2);
        if (next.length === 2) act({ type: 'chooseAces', aces: next });
        else { mine.aces = next; renderLobby(); }
      },
    });
    b.innerHTML = characterCardHTML(mine.faction, a.id);
    al.append(b);
  }
  const up = $('#unit-preview'); up.innerHTML = '';
  up.innerHTML = f.units.map((t) => unitCardHTML(t)).join('');
}

// ───────── Mappa SVG ─────────
const S = 30; // raggio esagono
const SQ3 = Math.sqrt(3);
const hexCenter = (c, r) => ({ x: S * SQ3 * (c + 0.5 * (r & 1)) + S * SQ3 / 2 + 4, y: S * 1.5 * r + S + 4 });
const hexPoints = (cx, cy, rad = S) => Array.from({ length: 6 }, (_, i) => {
  const a = Math.PI / 180 * (60 * i - 30);
  return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
}).join(' ');
const TERRAIN_COLOR = {
  pianura: '#4b5d3a', rovine: '#5b5560', foresta: '#2f5a35', montagna: '#6b5a45', acqua: '#1e4a7a',
  pozzo: '#4b5d3a', matrice: '#4b5d3a',
};
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

function terrainDecor(g, t, x, y, rnd) {
  if (t === 'rovine') {
    for (let i = 0; i < 4; i++) {
      const w = 5 + rnd() * 6, h = 6 + rnd() * 12;
      g.append(svg('rect', { x: x - 14 + i * 7, y: y + 8 - h, width: w, height: h, fill: '#3c3742', stroke: '#7c7488', 'stroke-width': .6, 'pointer-events': 'none' }));
    }
  } else if (t === 'foresta') {
    for (const [dx, dy] of [[-9, 2], [0, -8], [9, 3], [-2, 10]]) {
      g.append(svg('circle', { cx: x + dx, cy: y + dy, r: 6, fill: '#1f4526', stroke: '#3f7a48', 'stroke-width': .8, 'pointer-events': 'none' }));
    }
  } else if (t === 'montagna') {
    g.append(svg('polygon', { points: `${x - 16},${y + 10} ${x - 4},${y - 12} ${x + 4},${y} ${x + 9},${y - 7} ${x + 17},${y + 10}`, fill: '#8a7558', stroke: '#c4ad8a', 'stroke-width': 1, 'pointer-events': 'none' }));
  } else if (t === 'acqua') {
    for (const dy of [-6, 4]) {
      g.append(svg('path', { d: `M${x - 13},${y + dy} q4,-4 8,0 t8,0 t8,0`, fill: 'none', stroke: '#5fa5e0', 'stroke-width': 1.2, 'pointer-events': 'none' }));
    }
  }
}

function playerColor(id) {
  const p = state.players.find((x) => x.id === id);
  return p ? FACTIONS[p.faction].color : '#888';
}

let mapBuiltFor = null;
function buildMapBase() {
  const m = state.map;
  const W = S * SQ3 * (m.cols + 0.5) + 8;
  const H = S * 1.5 * (m.rows - 1) + 2 * S + 8;
  const root = $('#map');
  root.setAttribute('viewBox', `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
  root.innerHTML = '';
  const defs = svg('defs');
  defs.innerHTML = `
    <radialGradient id="g-well"><stop offset="0" stop-color="#fef3c7"/><stop offset=".45" stop-color="#f59e0b"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
    <radialGradient id="g-matrix"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#facc15"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
    <filter id="shadow"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-opacity=".6"/></filter>`;
  root.append(defs);
  const gTiles = svg('g', { id: 'g-tiles' });
  let seed = m.seed;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    const t = tileAt(m, c, r);
    const { x, y } = hexCenter(c, r);
    const poly = svg('polygon', { points: hexPoints(x, y), class: 'hex', fill: TERRAIN_COLOR[t] });
    poly.dataset.c = c; poly.dataset.r = r;
    gTiles.append(poly);
    terrainDecor(gTiles, t, x, y, rnd);
  }
  root.append(gTiles);
  root.append(svg('g', { id: 'g-objectives' }));
  root.append(svg('g', { id: 'g-hl' }));
  root.append(svg('g', { id: 'g-bases' }));
  root.append(svg('g', { id: 'g-units' }));
  mapBuiltFor = m.seed;
}

function drawObjectives() {
  const g = $('#g-objectives'); g.innerHTML = '';
  const m = state.map;
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
    const t = tileAt(m, c, r);
    if (t !== 'pozzo' && t !== 'matrice') continue;
    const { x, y } = hexCenter(c, r);
    const owner = state.control[key(c, r)];
    if (owner) g.append(svg('polygon', { points: hexPoints(x, y, S - 3), fill: 'none', stroke: playerColor(owner), 'stroke-width': 4, 'pointer-events': 'none' }));
    g.append(svg('circle', { cx: x, cy: y, r: t === 'matrice' ? 22 : 16, fill: `url(#g-${t === 'matrice' ? 'matrix' : 'well'})`, 'pointer-events': 'none' }));
    const d = t === 'matrice' ? 10 : 7;
    g.append(svg('polygon', { points: `${x},${y - d} ${x + d * .7},${y} ${x},${y + d} ${x - d * .7},${y}`, fill: '#fff7d6', stroke: '#b45309', 'stroke-width': 1, 'pointer-events': 'none' }));
  }
}

function drawBases() {
  const g = $('#g-bases'); g.innerHTML = '';
  for (const p of state.players) {
    if (!p.base) continue;
    const { x, y } = hexCenter(p.base.c, p.base.r);
    const col = FACTIONS[p.faction].color;
    const grp = svg('g', { opacity: p.alive ? 1 : .3, 'pointer-events': 'none', filter: 'url(#shadow)' });
    grp.append(svg('polygon', { points: hexPoints(x, y, S - 4), fill: '#111827', stroke: col, 'stroke-width': 3 }));
    grp.append(svg('polygon', { points: hexPoints(x, y, S - 12), fill: col, opacity: .85 }));
    const tx = svg('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, fill: '#fff', 'font-weight': 900 });
    tx.textContent = FACTIONS[p.faction].short;
    grp.append(tx);
    const hp = svg('text', { x, y: y + S - 8, 'text-anchor': 'middle', 'font-size': 9, fill: '#fde68a', 'font-weight': 700 });
    hp.textContent = `${Math.max(0, p.base.hp)}/${p.base.maxHp}`;
    grp.append(hp);
    g.append(grp);
  }
}

function drawUnits() {
  const g = $('#g-units'); g.innerHTML = '';
  for (const u of state.units) {
    const { x, y } = hexCenter(u.c, u.r);
    const d = UNITS[u.type];
    const ms = modeStats(u);
    const col = playerColor(u.owner);
    const done = u.owner === state.order[state.turnIdx] && ((u.moved && u.attacked) || u.fresh);
    const grp = svg('g', { class: `unit ${done ? 'done' : ''}`, filter: 'url(#shadow)' });
    if (ms.fly) grp.append(svg('ellipse', { cx: x, cy: y + 15, rx: 13, ry: 4, fill: 'rgba(0,0,0,.45)' }));
    const yy = ms.fly ? y - 3 : y;
    // forma: veritech = rombo, power armor/fanteria = cerchio piccolo, altri = cerchio
    if (d.kind === 'veritech') {
      grp.append(svg('polygon', { points: `${x},${yy - 17} ${x + 17},${yy} ${x},${yy + 17} ${x - 17},${yy}`, fill: col, stroke: '#fff', 'stroke-width': 1.5 }));
    } else if (['destroid', 'veicolo'].includes(d.kind)) {
      grp.append(svg('rect', { x: x - 15, y: yy - 13, width: 30, height: 26, rx: 4, fill: col, stroke: '#fff', 'stroke-width': 1.5 }));
    } else {
      grp.append(svg('circle', { cx: x, cy: yy, r: d.kind === 'powerarmor' || d.kind === 'drone' ? 12 : 15, fill: col, stroke: '#fff', 'stroke-width': 1.5 }));
    }
    const t = svg('text', { x, y: yy + 4, 'text-anchor': 'middle', 'font-size': 10, fill: '#0b1020' });
    t.textContent = d.short;
    grp.append(t);
    if (u.mode !== 'std') {
      const mt = svg('text', { x: x + 15, y: yy - 10, 'text-anchor': 'middle', 'font-size': 9, fill: '#fff' });
      mt.textContent = MODE_LABELS[u.mode][0];
      grp.append(mt);
    }
    if (u.ace) {
      const st = svg('text', { x: x - 15, y: yy - 9, 'text-anchor': 'middle', 'font-size': 12, fill: '#fde047' });
      st.textContent = '★';
      grp.append(st);
    }
    if (u.stunned) {
      const st = svg('text', { x: x + 15, y: yy + 14, 'text-anchor': 'middle', 'font-size': 12, fill: '#f9a8d4' });
      st.textContent = '♪';
      grp.append(st);
    }
    // barra PS
    const bw = 28, frac = Math.max(0, u.hp / u.maxHp);
    grp.append(svg('rect', { x: x - bw / 2, y: y + 19, width: bw, height: 4, fill: '#3b0d0d' }));
    grp.append(svg('rect', { x: x - bw / 2, y: y + 19, width: bw * frac, height: 4, fill: frac > .5 ? '#4ade80' : frac > .25 ? '#facc15' : '#ef4444' }));
    g.append(grp);
  }
}

// Calcola gli esagoni evidenziati in base alla selezione
function highlights() {
  const out = { move: new Set(), target: new Map(), deploy: new Set(), power: new Map() };
  if (state.phase !== 'playing') return out;
  const myTurn = state.order[state.turnIdx] === me;
  if (!myTurn) return out;
  const mine = state.players.find((p) => p.id === me);
  if (ui.buy) {
    for (const h of deployHexes(state, me, ui.buy)) out.deploy.add(key(h.c, h.r));
    return out;
  }
  if (ui.power) {
    const pw = FACTIONS[mine.faction].power.id;
    if (pw === 'minmay') for (const u of state.units.filter((x) => x.owner === me)) out.power.set(key(u.c, u.r), { unitId: u.id });
    if (pw === 'orbitale') {
      for (const u of state.units.filter((x) => x.owner !== me)) out.power.set(key(u.c, u.r), { target: { kind: 'unit', unitId: u.id } });
      for (const p of state.players.filter((x) => x.alive && x.id !== me)) out.power.set(key(p.base.c, p.base.r), { target: { kind: 'base', playerId: p.id } });
    }
    return out;
  }
  const u = state.units.find((x) => x.id === ui.sel);
  if (!u || u.owner !== me) return out;
  if (ui.weapon) {
    const w = modeStats(u).weapons.find((x) => x.id === ui.weapon);
    if (w && !canAttackWith(state, u, w)) for (const t of targetsFor(state, u, w)) out.target.set(key(t.c, t.r), t);
  } else if (!u.moved && !u.fresh) {
    for (const k of reachable(state, u).keys()) out.move.add(k);
  }
  return out;
}

function drawHighlights(h) {
  const g = $('#g-hl'); g.innerHTML = '';
  const put = (k, cls) => { const [c, r] = parseKey(k); const { x, y } = hexCenter(c, r); g.append(svg('polygon', { points: hexPoints(x, y, S - 2), class: cls })); };
  h.move.forEach((k) => put(k, 'hl-move'));
  h.deploy.forEach((k) => put(k, 'hl-deploy'));
  for (const k of h.target.keys()) put(k, 'hl-target');
  for (const k of h.power.keys()) put(k, 'hl-power');
  const u = state.units.find((x) => x.id === ui.sel);
  if (u) put(key(u.c, u.r), 'hl-sel');
}

let currentHL = null;
function renderMap() {
  if (mapBuiltFor !== state.map.seed) buildMapBase();
  drawObjectives();
  drawBases();
  drawUnits();
  currentHL = highlights();
  drawHighlights(currentHL);
}

$('#map').addEventListener('click', (e) => {
  const poly = e.target.closest('polygon.hex');
  if (!poly || !state || state.phase === 'lobby') return;
  const c = +poly.dataset.c, r = +poly.dataset.r, k = key(c, r);
  const h = currentHL || highlights();
  if (ui.buy && h.deploy.has(k)) { act({ type: 'buy', unitType: ui.buy, c, r }); ui.buy = null; return; }
  if (ui.power && h.power.has(k)) { act({ type: 'power', ...h.power.get(k) }); ui.power = false; return; }
  if (ui.weapon && h.target.has(k)) {
    const t = h.target.get(k);
    act({ type: 'attack', unitId: ui.sel, weaponId: ui.weapon, target: t.kind === 'unit' ? { kind: 'unit', unitId: t.unitId } : { kind: 'base', playerId: t.playerId } });
    ui.weapon = null;
    return;
  }
  if (h.move.has(k)) { act({ type: 'move', unitId: ui.sel, c, r }); return; }
  const u = state.units.find((x) => x.c === c && x.r === r);
  ui.buy = null; ui.power = false; ui.weapon = null;
  ui.sel = u ? u.id : null;
  renderGame();
});

$('#map').addEventListener('mousemove', (e) => {
  const tip = $('#tooltip');
  const poly = e.target.closest('polygon.hex');
  if (!poly || !state) { tip.hidden = true; return; }
  const c = +poly.dataset.c, r = +poly.dataset.r;
  const t = tileAt(state.map, c, r);
  const tr = TERRAIN[t];
  let html = `<b>${tr.name}</b>`;
  html += tr.cost ? ` · costo ${tr.cost}${tr.cover ? ` · copertura +${tr.cover}` : ''}` : ' · invalicabile a terra';
  const owner = state.control[key(c, r)];
  if (owner) html += `<br>Controllato da ${esc(state.players.find((p) => p.id === owner)?.name || '?')}`;
  if (t === 'pozzo') html += `<br>+${RULES.wellIncome} PC/turno, +${RULES.wellVP} PV/round`;
  if (t === 'matrice') html += `<br>+${RULES.matrixIncome} PC/turno, +${RULES.matrixVP} PV/round`;
  const b = state.players.find((p) => p.base && p.base.c === c && p.base.r === r);
  if (b) html += `<br><b>Base di ${esc(b.name)}</b> · PS ${Math.max(0, b.base.hp)}/${b.base.maxHp} · DIF ${RULES.baseDef}+`;
  const u = state.units.find((x) => x.c === c && x.r === r);
  if (u) {
    const ace = aceOf(state, u);
    const ms = modeStats(u);
    html += `<br><b style="color:${playerColor(u.owner)}">${esc(UNITS[u.type].name)}</b>${ace ? ` ★ ${esc(ace.name)}` : ''}<br>PS ${u.hp}/${u.maxHp} · MOV ${unitMov(state, u)} · DIF ${ms.def}+ · ${MODE_LABELS[u.mode]}`;
    const sel = state.units.find((x) => x.id === ui.sel);
    if (ui.weapon && sel && currentHL?.target.has(key(c, r))) {
      const w = modeStats(sel).weapons.find((x) => x.id === ui.weapon);
      const info = attackInfo(state, sel, w, { kind: 'unit', unit: u });
      html += `<br><span style="color:#fca5a5">Attacco: ${info.dice} dadi su ${info.need}+ (${esc(info.defParts.join(', '))})</span>`;
    }
  }
  tip.innerHTML = html;
  tip.hidden = false;
  const rect = $('#map-wrap').getBoundingClientRect();
  tip.style.left = `${Math.min(e.clientX - rect.left + 14, rect.width - 270)}px`;
  tip.style.top = `${Math.min(e.clientY - rect.top + 14, rect.height - 120)}px`;
});
$('#map').addEventListener('mouseleave', () => { $('#tooltip').hidden = true; });

// ───────── Pannelli ─────────
function renderTopbar() {
  const s = state;
  const cur = s.order[s.turnIdx];
  $('#round-info').textContent = s.phase === 'over' ? 'Partita terminata' : `Round ${s.round}/${RULES.maxRounds} · obiettivo ${RULES.victoryVP} PV`;
  const bar = $('#players-bar'); bar.innerHTML = '';
  for (const id of s.order) {
    const p = s.players.find((x) => x.id === id);
    const f = FACTIONS[p.faction];
    bar.append(el('div', { class: `pchip ${id === cur && s.phase === 'playing' ? 'current' : ''} ${p.alive ? '' : 'dead'}`, style: `--pc:${f.color}` },
      el('span', { class: `dot ${p.connected ? '' : 'off'}`, title: p.connected ? 'connesso' : 'disconnesso' }),
      el('b', {}, p.name + (id === me ? ' (tu)' : '')),
      el('span', { class: 'muted' }, f.short),
      el('span', { class: 'vp' }, `${p.vp} PV`),
      el('span', {}, `${p.pc} PC`),
      el('span', { class: 'muted' }, `base ${Math.max(0, p.base.hp)}`)));
  }
}

function renderTurnBox() {
  const s = state;
  const box = $('#turn-box'); box.innerHTML = '';
  const mine = s.players.find((p) => p.id === me);
  const cur = s.players.find((p) => p.id === s.order[s.turnIdx]);
  if (s.phase === 'over') {
    const w = s.players.find((p) => p.id === s.winner);
    box.append(el('div', { class: 'who' }, `Vince ${w?.name} (${FACTIONS[w?.faction]?.name})!`));
    box.append(el('button', { class: 'primary', onclick: () => { localStorage.removeItem('rt-session'); location.href = '/'; } }, 'Nuova partita'));
    return;
  }
  const myTurn = cur.id === me;
  box.append(el('div', { class: 'who', style: `color:${FACTIONS[cur.faction].color}` }, myTurn ? 'Il tuo turno' : `Turno di ${cur.name}`));
  if (mine.alive) {
    box.append(el('div', { class: 'stats', html: `<span>PC <b>${mine.pc}</b> (+${incomeFor(s, me)}/turno)</span><span>PV <b>${mine.vp}</b></span><span>Base <b>${Math.max(0, mine.base.hp)}/${mine.base.maxHp}</b></span>` }));
  } else {
    box.append(el('div', { class: 'hint' }, 'Sei stato eliminato: puoi continuare a guardare la partita.'));
  }
  if (myTurn) {
    box.append(el('div', { class: 'hint' }, 'Seleziona un\'unità: esagoni blu = movimento; scegli un\'arma per vedere i bersagli in rosso. Puoi anche schierare rinforzi accanto alla base.'));
    box.append(el('div', { class: 'btnrow' },
      el('button', { class: 'accent', onclick: () => { ui.sel = null; ui.weapon = null; ui.buy = null; ui.power = false; act({ type: 'endTurn' }); } }, 'Fine turno'),
      el('button', { class: 'ghost small', onclick: () => { if (confirmSurrender()) act({ type: 'surrender' }); } }, 'Ritirati')));
  }
}
let surrenderArmed = 0;
function confirmSurrender() {
  if (Date.now() - surrenderArmed < 3000) return true;
  surrenderArmed = Date.now();
  toast('Premi di nuovo "Ritirati" entro 3 secondi per confermare');
  return false;
}

function renderUnitBox() {
  const box = $('#unit-box'); box.innerHTML = '';
  const u = state.units.find((x) => x.id === ui.sel);
  if (!u) {
    box.append(el('div', { class: 'box-title' }, 'Unità'));
    box.append(el('div', { class: 'hint' }, 'Clicca un\'unità sulla mappa per vederne la scheda.'));
    return;
  }
  const d = UNITS[u.type];
  const ms = modeStats(u);
  const ace = aceOf(state, u);
  const owner = state.players.find((p) => p.id === u.owner);
  const myTurn = state.phase === 'playing' && state.order[state.turnIdx] === me && u.owner === me;
  box.append(el('div', { class: 'box-title' }, el('span', { style: `color:${FACTIONS[owner.faction].color}` }, owner.name), el('a', { href: d.src, target: '_blank', rel: 'noopener' }, 'scheda')));
  box.append(el('div', { class: 'uname' }, d.name));
  if (ace) box.append(el('div', { class: 'ace' }, `★ ${ace.name}: +1 dado, ${ace.text}`));
  const art = el('div', { class: 'mini-art', title: 'Apri la carta', style: 'cursor:pointer', onclick: () => openCards(u) });
  art.innerHTML = fallbackArt(d.kind, FACTIONS[owner.faction].color, `m-${u.id}`);
  const src = unitImage(u.type, u.mode);
  if (src) art.append(el('img', { src, alt: d.name, referrerpolicy: 'no-referrer', onerror: function () { this.remove(); } }));
  box.append(art);
  box.append(el('div', { class: 'hpbar' }, el('div', { style: `width:${100 * u.hp / u.maxHp}%` })));
  box.append(el('div', { class: 'row', html: `<span>PS <b>${u.hp}/${u.maxHp}</b></span><span>MOV <b>${unitMov(state, u)}</b></span><span>DIF <b>${ms.def}+</b></span><span>${ms.fly ? 'in volo' : 'a terra'}</span>${Object.entries(u.ammo || {}).map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')}` }));
  if (d.traits.length) box.append(el('div', { class: 'row' }, d.traits.map((t) => el('span', { class: 'status', title: TRAITS[t] }, TRAITS[t].split(':')[0]))));
  const flags = [];
  if (u.fresh) flags.push('appena schierata');
  if (u.moved) flags.push('mossa');
  if (u.attacked) flags.push('ha attaccato');
  if (u.stunned) flags.push('incantata (non può attaccare)');
  if (flags.length && u.owner === state.order[state.turnIdx]) box.append(el('div', { class: 'row' }, flags.map((f) => el('span', { class: 'status' }, f))));
  const modes = Object.keys(d.modes);
  if (modes.length > 1) {
    box.append(el('div', { class: 'btnrow' }, modes.map((m) => el('button', {
      class: `small ${u.mode === m ? 'on' : ''}`,
      disabled: !myTurn || u.mode === m || u.moved || u.transformed ? 'disabled' : false,
      onclick: () => act({ type: 'transform', unitId: u.id, mode: m }),
    }, MODE_LABELS[m]))));
  }
  for (const w of ms.weapons) {
    const why = myTurn ? canAttackWith(state, u, w) : 'non è il tuo turno';
    const nTargets = myTurn && !why ? targetsFor(state, u, w).length : 0;
    box.append(el('button', {
      class: `weapon ${ui.weapon === w.id ? 'on' : ''}`,
      disabled: !myTurn || why ? 'disabled' : false,
      title: why || `${nTargets} bersagli a portata`,
      onclick: () => { ui.weapon = ui.weapon === w.id ? null : w.id; renderGame(); },
    },
    el('span', {}, w.name, el('br'), el('small', {}, `${w.dice}d · gittata ${w.min === w.max ? w.min : `${w.min}-${w.max}`}${w.pierce ? ' · perforante' : ''}${w.ammo ? ` · salve ${u.ammo[w.ammo]}` : ''}`)),
    el('small', {}, why && myTurn ? why : myTurn ? `${nTargets} bersagli` : '')));
  }
  if (!ms.weapons.length) box.append(el('div', { class: 'hint' }, 'Nessuna arma: unità di supporto.'));
}

function renderShop() {
  const shop = $('#shop'); shop.innerHTML = '';
  const mine = state.players.find((p) => p.id === me);
  $('#pc-label').textContent = `${mine.pc} PC`;
  const myTurn = state.phase === 'playing' && state.order[state.turnIdx] === me && mine.alive;
  for (const t of FACTIONS[mine.faction].units) {
    const d = UNITS[t];
    shop.append(el('button', {
      class: ui.buy === t ? 'on' : '',
      disabled: !myTurn || mine.pc < d.cost ? 'disabled' : false,
      title: `${d.name}: PS ${d.hp}`,
      onclick: () => { ui.buy = ui.buy === t ? null : t; ui.power = false; ui.weapon = null; renderGame(); },
    }, el('span', {}, d.name.replace(/\s*\(.*\)/, '')), el('span', { class: 'cost' }, d.cost)));
  }
}

function renderPower() {
  const box = $('#power-box'); box.innerHTML = '';
  const mine = state.players.find((p) => p.id === me);
  const pw = FACTIONS[mine.faction].power;
  const myTurn = state.phase === 'playing' && state.order[state.turnIdx] === me && mine.alive;
  box.append(el('div', { class: 'small' }, el('b', {}, pw.name), ' — ', pw.text));
  const needsTarget = pw.id === 'minmay' || pw.id === 'orbitale';
  box.append(el('div', { class: 'btnrow' }, el('button', {
    class: `small ${ui.power ? 'on' : ''}`,
    disabled: !myTurn || mine.powerUsed ? 'disabled' : false,
    onclick: () => {
      if (needsTarget) { ui.power = !ui.power; ui.buy = null; ui.weapon = null; renderGame(); toast(pw.id === 'minmay' ? 'Scegli una tua unità come fonte della canzone' : 'Scegli un bersaglio nemico'); }
      else act({ type: 'power' });
    },
  }, mine.powerUsed ? 'Già usato' : 'Attiva')));
}

function renderLog() {
  const log = $('#log');
  if (state.log.length !== lastLogLen) {
    log.innerHTML = '';
    for (const l of state.log.slice(-120)) log.append(el('div', { class: l.kind }, l.text));
    log.scrollTop = log.scrollHeight;
    lastLogLen = state.log.length;
  }
  const chat = $('#chat');
  chat.innerHTML = '';
  for (const c of state.chat) {
    chat.append(el('div', {}, el('b', { style: `color:${FACTIONS[c.faction]?.color || '#ccc'}` }, `${c.from}: `), c.text));
  }
  chat.scrollTop = chat.scrollHeight;
  const unread = state.chat.length - chatSeen;
  if (ui.tab === 'chat') chatSeen = state.chat.length;
  $('#chat-badge').hidden = ui.tab === 'chat' || unread <= 0;
  $('#chat-badge').textContent = unread;
}
document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
  ui.tab = b.dataset.tab;
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === b));
  $('#log').hidden = ui.tab !== 'log';
  $('#chat').hidden = ui.tab !== 'chat';
  $('#chat-form').hidden = ui.tab !== 'chat';
  renderLog();
}));
$('#chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#chat-input').value.trim();
  if (v) send({ t: 'chat', text: v });
  $('#chat-input').value = '';
});

function renderGame() {
  if (!state || state.phase === 'lobby') return;
  renderTopbar();
  renderTurnBox();
  renderUnitBox();
  renderShop();
  renderPower();
  renderLog();
  renderMap();
  if (state.phase === 'over') {
    const w = state.players.find((p) => p.id === state.winner);
    const b = $('#banner');
    b.className = 'banner big';
    b.innerHTML = `${esc(w.name)} vince la Guerra della Protocultura!<div style="font-size:16px;margin-top:8px">${esc(FACTIONS[w.faction].name)} · ${w.vp} PV</div>`;
    b.hidden = false;
    b.onclick = () => { b.hidden = true; };
  }
}

function showBanner(text) {
  const b = $('#banner');
  b.className = 'banner';
  b.textContent = text; b.hidden = false;
  clearTimeout(showBanner._t);
  showBanner._t = setTimeout(() => { b.hidden = true; }, 1600);
}

function showDice(roll) {
  const t = $('#dice-toast');
  t.innerHTML = `<div>${esc(roll.label)} → <b>${esc(roll.target)}</b></div>
    <div class="dice">${roll.dice.map((d) => `<span class="die ${d >= roll.need ? 'hit' : ''} ${d === 6 ? 'six' : ''}">${d}</span>`).join('')}</div>
    <div>${roll.need}+ per colpire · <b>${roll.dmg} danni</b>${roll.rerolled ? ' · dadi falliti ritirati dall\'asso' : ''}</div>`;
  t.hidden = false;
  clearTimeout(showDice._t);
  showDice._t = setTimeout(() => { t.hidden = true; }, 3500);
}

function openCards(u) {
  const owner = state.players.find((p) => p.id === u.owner);
  const body = $('#card-modal-body');
  body.innerHTML = unitCardHTML(u.type, { mode: u.mode }) + (u.ace ? characterCardHTML(owner.faction, u.ace) : '');
  $('#card-modal').hidden = false;
}
$('#card-modal').addEventListener('click', () => { $('#card-modal').hidden = true; });

$('#btn-help').onclick = () => { $('#help').hidden = false; };
$('#help-close').onclick = () => { $('#help').hidden = true; };
$('#help').addEventListener('click', (e) => { if (e.target.id === 'help') $('#help').hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { ui.sel = null; ui.weapon = null; ui.buy = null; ui.power = false; $('#help').hidden = true; $('#card-modal').hidden = true; if (state) renderGame(); }
});

void distance;
connect();
