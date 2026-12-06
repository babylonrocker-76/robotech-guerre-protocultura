// Regole condivise tra server e browser: geometria esagonale, mappa, movimento, combattimento.
import { UNITS, FACTIONS, TERRAIN, RULES } from './data.js';

// ── Geometria: esagoni "pointy-top", coordinate offset odd-r (col, row) ──
export const key = (c, r) => `${c},${r}`;
export const parseKey = (k) => k.split(',').map(Number);

export function toCube(c, r) {
  const x = c - (r - (r & 1)) / 2;
  const z = r;
  return [x, -x - z, z];
}
export function distance(a, b) {
  const [ax, ay, az] = toCube(a.c, a.r);
  const [bx, by, bz] = toCube(b.c, b.r);
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by), Math.abs(az - bz));
}
const DIRS = [
  [[+1, 0], [0, -1], [-1, -1], [-1, 0], [-1, +1], [0, +1]], // riga pari
  [[+1, 0], [+1, -1], [0, -1], [-1, 0], [0, +1], [+1, +1]], // riga dispari
];
export function neighbors(c, r, cols = RULES.cols, rows = RULES.rows) {
  return DIRS[r & 1].map(([dc, dr]) => ({ c: c + dc, r: r + dr }))
    .filter((h) => h.c >= 0 && h.r >= 0 && h.c < cols && h.r < rows);
}

// ── Generatore pseudo-casuale con seme ──
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Mappa ──
export const BASE_SPOTS = [{ c: 1, r: 1 }, { c: 15, r: 11 }, { c: 15, r: 1 }, { c: 1, r: 11 }];
export const MATRIX = { c: 8, r: 6 };
export const WELLS = [{ c: 8, r: 2 }, { c: 8, r: 10 }, { c: 4, r: 4 }, { c: 12, r: 4 }, { c: 4, r: 8 }, { c: 12, r: 8 }];

export function generateMap(seed) {
  const { cols, rows } = RULES;
  const rnd = mulberry32(seed);
  const tiles = new Array(cols * rows).fill('pianura');
  const pick = () => {
    const x = rnd();
    if (x < 0.52) return 'pianura';
    if (x < 0.67) return 'rovine';
    if (x < 0.82) return 'foresta';
    if (x < 0.92) return 'montagna';
    return 'acqua';
  };
  const halfC = Math.floor(cols / 2), halfR = Math.floor(rows / 2);
  for (let r = 0; r <= halfR; r++) {
    for (let c = 0; c <= halfC; c++) {
      const t = pick();
      for (const [mc, mr] of [[c, r], [cols - 1 - c, r], [c, rows - 1 - r], [cols - 1 - c, rows - 1 - r]]) {
        tiles[mr * cols + mc] = t;
      }
    }
  }
  const set = (h, t) => { tiles[h.r * cols + h.c] = t; };
  // Zone libere attorno a basi e obiettivi
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const h = { c, r };
    if (BASE_SPOTS.some((b) => distance(b, h) <= RULES.deployRange)) set(h, 'pianura');
    if (distance(MATRIX, h) <= 1 && tiles[r * cols + c] === 'acqua') set(h, 'pianura');
  }
  for (const w of WELLS) set(w, 'pozzo');
  set(MATRIX, 'matrice');
  return { cols, rows, seed, tiles };
}
export const tileAt = (map, c, r) => map.tiles[r * map.cols + c];

// ── Unità ──
export function unitDef(u) { return UNITS[u.type]; }
export function modeStats(u) { return UNITS[u.type].modes[u.mode]; }
export function aceOf(state, u) {
  if (!u.ace) return null;
  const p = state.players.find((x) => x.id === u.owner);
  return FACTIONS[p.faction].aces.find((a) => a.id === u.ace) || null;
}
export const playerOf = (state, id) => state.players.find((p) => p.id === id);

export function unitMov(state, u) {
  let m = modeStats(u).mov;
  const p = playerOf(state, u.owner);
  const cmd = FACTIONS[p.faction].commanders.find((x) => x.id === p.commander);
  if (cmd && cmd.effect === 'mov') m += 1;
  const ace = aceOf(state, u);
  if (ace && ace.bonus === 'mov') m += 1;
  return m;
}
export const isFlying = (u) => !!modeStats(u).fly;

export function unitAt(state, c, r) {
  return state.units.find((u) => u.c === c && u.r === r) || null;
}
export function baseAt(state, c, r) {
  return state.players.find((p) => p.alive && p.base && p.base.c === c && p.base.r === r) || null;
}

// Costo per entrare in un esagono (null = vietato)
export function enterCost(state, u, c, r) {
  const t = tileAt(state.map, c, r);
  const def = unitDef(u);
  if (isFlying(u)) return 1;
  if (t === 'acqua') return def.traits.includes('hover') ? 1 : null;
  if (def.traits.includes('salto')) return 1;
  return TERRAIN[t].cost;
}

// Esagoni raggiungibili: mappa key -> costo
export function reachable(state, u) {
  const max = unitMov(state, u);
  const best = new Map([[key(u.c, u.r), 0]]);
  const frontier = [{ c: u.c, r: u.r, cost: 0 }];
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    for (const n of neighbors(cur.c, cur.r, state.map.cols, state.map.rows)) {
      const ec = enterCost(state, u, n.c, n.r);
      if (ec == null) continue;
      const other = unitAt(state, n.c, n.r);
      if (other && other.owner !== u.owner) continue;
      const b = baseAt(state, n.c, n.r);
      if (b && b.id !== u.owner) continue;
      const nc = cur.cost + ec;
      if (nc > max) continue;
      const k = key(n.c, n.r);
      if (best.has(k) && best.get(k) <= nc) continue;
      best.set(k, nc);
      frontier.push({ c: n.c, r: n.r, cost: nc });
    }
  }
  // non si può terminare su un esagono occupato o sulla propria base
  for (const k of [...best.keys()]) {
    const [c, r] = parseKey(k);
    if (c === u.c && r === u.r) { best.delete(k); continue; }
    if (unitAt(state, c, r) || baseAt(state, c, r)) best.delete(k);
  }
  return best;
}

// Esagoni dove schierare rinforzi
export function deployHexes(state, playerId, type) {
  const p = playerOf(state, playerId);
  const def = UNITS[type];
  const firstMode = Object.values(def.modes)[0];
  const out = [];
  for (let r = 0; r < state.map.rows; r++) for (let c = 0; c < state.map.cols; c++) {
    if (distance(p.base, { c, r }) > RULES.deployRange) continue;
    if (unitAt(state, c, r) || baseAt(state, c, r)) continue;
    if (tileAt(state.map, c, r) === 'acqua' && !firstMode.fly && !def.traits.includes('hover')) continue;
    out.push({ c, r });
  }
  return out;
}

export function ammoLeft(u, w) {
  if (!w.ammo) return Infinity;
  return u.ammo?.[w.ammo] ?? 0;
}

function defenseOf(state, target) {
  const out = { need: 0, parts: [] };
  if (target.kind === 'base') {
    out.need = RULES.baseDef;
    out.parts.push(`base ${RULES.baseDef}+`);
    return out;
  }
  const u = target.unit;
  const ms = modeStats(u);
  const p = playerOf(state, u.owner);
  const fac = FACTIONS[p.faction];
  let need = ms.def;
  out.parts.push(`DIF ${ms.def}+`);
  const t = tileAt(state.map, u.c, u.r);
  if (!ms.fly) {
    const cover = TERRAIN[t].cover;
    if (cover) { need += cover; out.parts.push(`copertura +${cover}`); }
    if (fac.passive.id === 'tactical' && (t === 'rovine' || t === 'foresta')) { need += 1; out.parts.push('Tactical Corps +1'); }
  }
  const ace = aceOf(state, u);
  if (ace && ace.bonus === 'dif') { need += 1; out.parts.push(`${ace.name} +1`); }
  const cmd = fac.commanders.find((x) => x.id === p.commander);
  if (cmd && cmd.effect === 'dif' && distance(p.base, u) <= 3) { need += 1; out.parts.push('comandante +1'); }
  if (state.effects?.psionica === u.owner) { need += 1; out.parts.push('rete psionica +1'); }
  out.need = need;
  return out;
}

// Calcola dadi e valore da battere di un attacco (senza tirare).
// target: { kind:'unit', unit } | { kind:'base', player }
export function attackInfo(state, attacker, weapon, target) {
  const tpos = target.kind === 'unit' ? target.unit : target.player.base;
  const dist = distance(attacker, tpos);
  const p = playerOf(state, attacker.owner);
  const fac = FACTIONS[p.faction];
  const def = unitDef(attacker);
  let dice = weapon.dice;
  const parts = [`${weapon.name} ${weapon.dice}d`];
  const ace = aceOf(state, attacker);
  if (ace) { dice += RULES.aceDice; parts.push(`asso +1`); }
  const allies = state.units.filter((x) => x.owner === attacker.owner && x.id !== attacker.id);
  if (allies.some((a) => unitDef(a).traits.includes('comando') && distance(a, attacker) <= 2)) { dice += 1; parts.push('comando +1'); }
  if (allies.some((a) => unitDef(a).traits.includes('spotter') && distance(a, tpos) <= 3)) { dice += 1; parts.push('ricognitore +1'); }
  if (target.kind === 'unit' && def.traits.includes('aa') && isFlying(target.unit)) { dice += 1; parts.push('antiaereo +1'); }
  if (fac.passive.id === 'musica' && weapon.max === 1 && def.kind === 'bioroid') { dice += 1; parts.push('musica cosmica +1'); }
  if (state.effects?.atac === attacker.owner) { dice += 1; parts.push('ATAC +1'); }
  if (target.kind === 'unit') {
    const tp = playerOf(state, target.unit.owner);
    if (FACTIONS[tp.faction].passive.id === 'shadow' && dist >= 4) { dice -= 1; parts.push('shadow -1'); }
  }
  dice = Math.max(1, dice);
  const d = defenseOf(state, target);
  const need = Math.min(6, Math.max(2, d.need));
  return { dice, need, dist, parts, defParts: d.parts, pierce: !!weapon.pierce };
}

// Può questa unità usare quest'arma adesso? Restituisce un motivo se no.
export function canAttackWith(state, u, w) {
  if (u.attacked) return 'ha già attaccato';
  if (u.fresh) return 'appena schierata';
  if (u.stunned) return 'stordita dalla Canzone di Minmay';
  if (unitDef(u).traits.includes('artiglieria') && u.moved) return 'artiglieria: si è mossa';
  if (ammoLeft(u, w) <= 0) return 'munizioni esaurite';
  return null;
}

export function targetsFor(state, u, w) {
  const out = [];
  for (const t of state.units) {
    if (t.owner === u.owner) continue;
    const d = distance(u, t);
    if (d >= w.min && d <= w.max) out.push({ kind: 'unit', unitId: t.id, c: t.c, r: t.r });
  }
  for (const p of state.players) {
    if (!p.alive || p.id === u.owner) continue;
    const d = distance(u, p.base);
    if (d >= w.min && d <= w.max) out.push({ kind: 'base', playerId: p.id, c: p.base.c, r: p.base.r });
  }
  return out;
}

export function incomeFor(state, playerId) {
  const p = playerOf(state, playerId);
  const fac = FACTIONS[p.faction];
  let inc = RULES.baseIncome;
  for (const [k, owner] of Object.entries(state.control)) {
    if (owner !== playerId) continue;
    const [c, r] = parseKey(k);
    inc += tileAt(state.map, c, r) === 'matrice' ? RULES.matrixIncome : RULES.wellIncome;
  }
  const cmd = fac.commanders.find((x) => x.id === p.commander);
  if (cmd && cmd.effect === 'pc') inc += 1;
  if (fac.passive.id === 'massa') inc += 1;
  return inc;
}
