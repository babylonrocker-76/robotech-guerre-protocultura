// Motore di gioco autoritativo: stato della stanza e applicazione delle azioni.
import { UNITS, FACTIONS, FACTION_IDS, RULES } from '../shared/data.js';
import {
  generateMap, BASE_SPOTS, key, distance, reachable, deployHexes, unitAt, baseAt,
  playerOf, unitDef, modeStats, attackInfo, canAttackWith, targetsFor, incomeFor, tileAt,
  neighbors, aceOf,
} from '../shared/rules.js';

export class GameError extends Error {}
const fail = (msg) => { throw new GameError(msg); };

let uid = 1;
const newUnitId = () => `u${uid++}`;

export function createRoom(code) {
  return {
    code, phase: 'lobby', hostId: null, players: [], order: [], turnIdx: 0, round: 0,
    map: null, units: [], control: {}, effects: {}, log: [], chat: [], winner: null, lastRoll: null,
    seq: 0,
  };
}

function log(state, text, kind = 'info') {
  state.log.push({ t: Date.now(), text, kind });
  if (state.log.length > 200) state.log.shift();
}

export function addPlayer(state, id, name) {
  if (state.phase !== 'lobby') fail('La partita è già iniziata');
  if (state.players.length >= 4) fail('La stanza è piena (4 giocatori)');
  const p = {
    id, name: (name || 'Pilota').slice(0, 20), faction: null, commander: null, aces: [],
    ready: false, connected: true, pc: 0, vp: 0, alive: true, powerUsed: false, base: null,
  };
  state.players.push(p);
  if (!state.hostId) state.hostId = id;
  log(state, `${p.name} è entrato nella stanza`);
  return p;
}

export function removePlayer(state, id) {
  if (state.phase !== 'lobby') return;
  state.players = state.players.filter((p) => p.id !== id);
  if (state.hostId === id) state.hostId = state.players[0]?.id || null;
}

const currentPlayerId = (state) => state.order[state.turnIdx];

// ───────── Lobby ─────────
function lobbyAction(state, p, a) {
  switch (a.type) {
    case 'setName': p.name = String(a.name || '').slice(0, 20) || p.name; break;
    case 'chooseFaction': {
      if (!FACTION_IDS.includes(a.faction)) fail('Fazione sconosciuta');
      if (state.players.some((o) => o.id !== p.id && o.faction === a.faction)) fail('Fazione già scelta da un altro giocatore');
      p.faction = a.faction;
      const f = FACTIONS[a.faction];
      p.commander = f.commanders[0].id;
      p.aces = [f.aces[0].id, f.aces[1].id];
      p.ready = false;
      break;
    }
    case 'chooseCommander': {
      if (!p.faction) fail('Scegli prima una fazione');
      if (!FACTIONS[p.faction].commanders.some((c) => c.id === a.commander)) fail('Comandante non valido');
      p.commander = a.commander; p.ready = false; break;
    }
    case 'chooseAces': {
      if (!p.faction) fail('Scegli prima una fazione');
      const ids = [...new Set(a.aces || [])];
      if (ids.length !== 2) fail('Scegli esattamente 2 assi');
      if (!ids.every((id) => FACTIONS[p.faction].aces.some((x) => x.id === id))) fail('Asso non valido');
      p.aces = ids; p.ready = false; break;
    }
    case 'ready': {
      if (!p.faction) fail('Scegli una fazione');
      p.ready = !!a.ready; break;
    }
    case 'start': {
      if (p.id !== state.hostId) fail('Solo l\'host può avviare la partita');
      if (state.players.length < 2) fail('Servono almeno 2 giocatori');
      if (!state.players.every((x) => x.ready && x.faction)) fail('Tutti i giocatori devono essere pronti');
      startGame(state, a.seed);
      break;
    }
    default: fail('Azione non disponibile nella lobby');
  }
}

function placeUnit(state, owner, type, c, r, extra = {}) {
  const def = UNITS[type];
  const mode = extra.mode && def.modes[extra.mode] ? extra.mode : Object.keys(def.modes)[0];
  const ace = extra.ace || null;
  const hp = def.hp + (ace ? RULES.aceHP : 0) + (extra.aceHpBonus || 0);
  const u = {
    id: newUnitId(), type, owner, c, r, hp, maxHp: hp, mode,
    ammo: { ...(def.ammo || {}) }, moved: false, attacked: false, transformed: false,
    fresh: !!extra.fresh, ace, stunned: false, rerollUsed: false,
  };
  state.units.push(u);
  return u;
}

export function startGame(state, seed) {
  seed = seed ?? Math.floor(Math.random() * 1e9);
  state.map = generateMap(seed);
  state.phase = 'playing';
  state.round = 1;
  state.units = [];
  state.control = {};
  state.effects = {};
  // ordine casuale
  const ids = state.players.map((p) => p.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  state.order = ids;
  state.turnIdx = 0;
  state.players.forEach((p, i) => {
    const spot = BASE_SPOTS[i];
    const hp = FACTIONS[p.faction].passive.id === 'macross' ? 15 : RULES.baseHP;
    p.base = { c: spot.c, r: spot.r, hp, maxHp: hp };
    p.pc = RULES.startPC;
    p.vp = 0; p.alive = true; p.powerUsed = false;
  });
  for (const p of state.players) {
    const f = FACTIONS[p.faction];
    for (const aceId of p.aces) {
      const ace = f.aces.find((a) => a.id === aceId);
      const spot = deployHexes(state, p.id, ace.unit).sort((a, b) => distance(a, p.base) - distance(b, p.base))[0];
      placeUnit(state, p.id, ace.unit, spot.c, spot.r, { ace: ace.id, mode: ace.mode, aceHpBonus: ace.bonus === 'hp' ? 1 : 0 });
    }
  }
  log(state, `La partita inizia! Mappa #${seed}. Ordine: ${state.order.map((id) => playerOf(state, id).name).join(', ')}`, 'big');
  beginTurn(state);
}

// ───────── Turni ─────────
function beginTurn(state) {
  const p = playerOf(state, currentPlayerId(state));
  const inc = incomeFor(state, p.id);
  p.pc += inc;
  for (const u of state.units.filter((x) => x.owner === p.id)) {
    u.moved = false; u.attacked = false; u.transformed = false; u.fresh = false; u.rerollUsed = false;
    const t = tileAt(state.map, u.c, u.r);
    if (unitDef(u).traits.includes('rigenera') && (t === 'pozzo' || t === 'matrice') && u.hp < u.maxHp) {
      u.hp += 1;
    }
  }
  if (state.effects.psionica === p.id) delete state.effects.psionica;
  log(state, `Round ${state.round} — turno di ${p.name} (+${inc} PC)`, 'turn');
}

function endTurn(state) {
  const p = playerOf(state, currentPlayerId(state));
  for (const u of state.units.filter((x) => x.owner === p.id)) u.stunned = false;
  if (state.effects.atac === p.id) delete state.effects.atac;
  // prossimo giocatore vivo
  let next = state.turnIdx;
  for (let i = 0; i < state.order.length; i++) {
    next = (next + 1) % state.order.length;
    if (next === 0) {
      if (endRound(state)) return;
    }
    if (playerOf(state, state.order[next]).alive) break;
  }
  state.turnIdx = next;
  beginTurn(state);
}

function endRound(state) {
  // Punti vittoria per i pozzi controllati
  const gained = {};
  for (const [k, owner] of Object.entries(state.control)) {
    const pl = playerOf(state, owner);
    if (!pl || !pl.alive) continue;
    const [c, r] = k.split(',').map(Number);
    const v = tileAt(state.map, c, r) === 'matrice' ? RULES.matrixVP : RULES.wellVP;
    pl.vp += v;
    gained[owner] = (gained[owner] || 0) + v;
  }
  const summary = Object.entries(gained).map(([id, v]) => `${playerOf(state, id).name} +${v}`).join(', ');
  log(state, `Fine round ${state.round}. PV dai Pozzi: ${summary || 'nessuno'}`, 'big');
  if (checkVictory(state)) return true;
  if (state.round >= RULES.maxRounds) {
    finishByScore(state);
    return true;
  }
  state.round += 1;
  return false;
}

function finishByScore(state) {
  const alive = state.players.filter((p) => p.alive);
  alive.sort((a, b) => b.vp - a.vp
    || state.units.filter((u) => u.owner === b.id).length - state.units.filter((u) => u.owner === a.id).length);
  state.winner = alive[0].id;
  state.phase = 'over';
  log(state, `Fine della guerra dopo ${state.round} round: vince ${alive[0].name} con ${alive[0].vp} PV!`, 'big');
}

function checkVictory(state) {
  if (state.phase === 'over') return true;
  const alive = state.players.filter((p) => p.alive);
  const top = state.players.filter((p) => p.alive && p.vp >= RULES.victoryVP).sort((a, b) => b.vp - a.vp)[0];
  if (top) {
    state.winner = top.id; state.phase = 'over';
    log(state, `${top.name} raggiunge ${top.vp} PV e vince la guerra della Protocultura!`, 'big');
    return true;
  }
  if (alive.length === 1) {
    state.winner = alive[0].id; state.phase = 'over';
    log(state, `${alive[0].name} è l'ultimo comandante rimasto e vince!`, 'big');
    return true;
  }
  return false;
}

function updateControl(state, u) {
  const t = tileAt(state.map, u.c, u.r);
  if (t !== 'pozzo' && t !== 'matrice') return;
  const k = key(u.c, u.r);
  if (state.control[k] !== u.owner) {
    state.control[k] = u.owner;
    log(state, `${playerOf(state, u.owner).name} conquista ${t === 'matrice' ? 'la Matrice di Protocultura' : 'un Pozzo di Protocultura'}`);
  }
}

function rollDice(n, rng) { return Array.from({ length: n }, () => 1 + Math.floor(rng() * 6)); }

function destroyUnit(state, u, killerId) {
  state.units = state.units.filter((x) => x.id !== u.id);
  const killer = playerOf(state, killerId);
  const v = u.ace ? RULES.aceKillVP : RULES.killVP;
  killer.vp += v;
  const ace = aceOf(state, u);
  log(state, `${UNITS[u.type].name}${ace ? ` di ${ace.name}` : ''} (${playerOf(state, u.owner).name}) è distrutto! ${killer.name} +${v} PV`, 'kill');
}

function eliminatePlayer(state, p, killerId) {
  p.alive = false;
  p.base.hp = 0;
  state.units = state.units.filter((u) => u.owner !== p.id);
  for (const k of Object.keys(state.control)) if (state.control[k] === p.id) delete state.control[k];
  const killer = playerOf(state, killerId);
  killer.vp += RULES.baseKillVP;
  log(state, `La base di ${p.name} è distrutta! ${p.name} è fuori dalla guerra. ${killer.name} +${RULES.baseKillVP} PV`, 'kill');
}

// Esegue un tiro d'attacco e applica i danni
function resolveAttack(state, attackerOwner, label, info, target, rng, reroll) {
  let dice = rollDice(info.dice, rng);
  let rerolled = null;
  if (reroll) {
    const misses = dice.filter((d) => d < info.need).length;
    if (misses > 0) {
      rerolled = rollDice(misses, rng);
      dice = dice.filter((d) => d >= info.need).concat(rerolled);
    }
  }
  let dmg = 0;
  for (const d of dice) if (d >= info.need) dmg += info.pierce && d === 6 ? 2 : 1;
  const tname = target.kind === 'unit' ? UNITS[target.unit.type].name : `base di ${target.player.name}`;
  state.lastRoll = { seq: ++state.seq, label, dice, need: info.need, dmg, target: tname, rerolled: !!rerolled };
  log(state, `${label} → ${tname}: [${dice.join(' ')}] su ${info.need}+ = ${dmg} danni`, 'combat');
  if (target.kind === 'unit') {
    target.unit.hp -= dmg;
    if (target.unit.hp <= 0) destroyUnit(state, target.unit, attackerOwner);
  } else {
    target.player.base.hp -= dmg;
    if (target.player.base.hp <= 0) eliminatePlayer(state, target.player, attackerOwner);
  }
}

function resolveTarget(state, t) {
  if (!t) fail('Bersaglio mancante');
  if (t.kind === 'unit') {
    const unit = state.units.find((x) => x.id === t.unitId);
    if (!unit) fail('Bersaglio non trovato');
    return { kind: 'unit', unit };
  }
  if (t.kind === 'base') {
    const player = playerOf(state, t.playerId);
    if (!player || !player.alive) fail('Base non valida');
    return { kind: 'base', player };
  }
  fail('Bersaglio non valido');
}

// ───────── Azioni di gioco ─────────
function gameAction(state, p, a, rng) {
  if (state.phase !== 'playing') fail('La partita non è in corso');
  if (currentPlayerId(state) !== p.id) fail('Non è il tuo turno');
  const myUnit = (id) => {
    const u = state.units.find((x) => x.id === id);
    if (!u || u.owner !== p.id) fail('Unità non tua');
    return u;
  };
  const fac = FACTIONS[p.faction];
  switch (a.type) {
    case 'buy': {
      if (!fac.units.includes(a.unitType)) fail('Unità non disponibile per la tua fazione');
      const def = UNITS[a.unitType];
      if (p.pc < def.cost) fail('Protocultura insufficiente');
      const ok = deployHexes(state, p.id, a.unitType).some((h) => h.c === a.c && h.r === a.r);
      if (!ok) fail('Esagono di schieramento non valido');
      p.pc -= def.cost;
      placeUnit(state, p.id, a.unitType, a.c, a.r, { fresh: true });
      log(state, `${p.name} schiera ${def.name} (-${def.cost} PC)`);
      break;
    }
    case 'transform': {
      const u = myUnit(a.unitId);
      const def = unitDef(u);
      if (!def.modes[a.mode]) fail('Modalità non valida');
      if (u.moved) fail('Puoi trasformarti solo prima di muovere');
      if (u.transformed) fail('Già trasformato in questo turno');
      if (a.mode === u.mode) fail('Già in questa modalità');
      const toWater = tileAt(state.map, u.c, u.r) === 'acqua';
      if (toWater && !def.modes[a.mode].fly && !def.traits.includes('hover')) fail('Non puoi atterrare sull\'acqua');
      u.mode = a.mode; u.transformed = true;
      log(state, `${def.name} si trasforma in modalità ${a.mode}`);
      break;
    }
    case 'move': {
      const u = myUnit(a.unitId);
      if (u.moved) fail('Questa unità si è già mossa');
      if (u.fresh) fail('Unità appena schierata: agirà dal prossimo turno');
      const reach = reachable(state, u);
      if (!reach.has(key(a.c, a.r))) fail('Destinazione non raggiungibile');
      u.c = a.c; u.r = a.r; u.moved = true;
      updateControl(state, u);
      break;
    }
    case 'attack': {
      const u = myUnit(a.unitId);
      const w = modeStats(u).weapons.find((x) => x.id === a.weaponId);
      if (!w) fail('Arma non disponibile in questa modalità');
      const why = canAttackWith(state, u, w);
      if (why) fail(`Non puoi attaccare: ${why}`);
      const legal = targetsFor(state, u, w);
      const t = a.target || {};
      if (!legal.some((x) => x.kind === t.kind && (x.unitId === t.unitId && x.kind === 'unit' || x.playerId === t.playerId && x.kind === 'base'))) fail('Bersaglio fuori portata');
      const target = resolveTarget(state, t);
      const info = attackInfo(state, u, w, target);
      const ace = aceOf(state, u);
      const reroll = ace && ace.bonus === 'reroll' && !u.rerollUsed;
      if (reroll) u.rerollUsed = true;
      if (w.ammo) u.ammo[w.ammo] -= 1;
      u.attacked = true;
      resolveAttack(state, p.id, `${UNITS[u.type].name}${ace ? ` (${ace.name})` : ''} · ${w.name}`, info, target, rng, reroll);
      checkVictory(state);
      break;
    }
    case 'power': {
      if (p.powerUsed) fail('Potere di fazione già usato');
      usePower(state, p, a, rng);
      p.powerUsed = true;
      checkVictory(state);
      break;
    }
    case 'endTurn': endTurn(state); break;
    default: fail('Azione sconosciuta');
  }
}

function usePower(state, p, a, rng) {
  const fac = FACTIONS[p.faction];
  const pw = fac.power;
  switch (pw.id) {
    case 'minmay': {
      const src = state.units.find((u) => u.id === a.unitId && u.owner === p.id);
      if (!src) fail('Scegli una tua unità come fonte della canzone');
      let n = 0;
      for (const u of state.units) if (u.owner !== p.id && distance(u, src) <= 3) { u.stunned = true; n++; }
      log(state, `${p.name}: la Canzone di Minmay risuona! ${n} unità nemiche restano incantate`, 'big');
      break;
    }
    case 'ondata': {
      const spots = deployHexes(state, p.id, 'regult').slice(0, 3);
      if (!spots.length) fail('Nessuno spazio libero accanto alla base');
      for (const s of spots) placeUnit(state, p.id, 'regult', s.c, s.r, { fresh: true });
      log(state, `${p.name}: ondata di battle pod! ${spots.length} Regult schierati`, 'big');
      break;
    }
    case 'atac':
      state.effects.atac = p.id;
      log(state, `${p.name}: Assalto ATAC! +1 dado a tutte le unità per questo turno`, 'big');
      break;
    case 'psionica':
      state.effects.psionica = p.id;
      log(state, `${p.name}: rete psionica attiva, +1 difesa fino al prossimo turno`, 'big');
      break;
    case 'orbitale': {
      const target = resolveTarget(state, a.target);
      if ((target.kind === 'unit' && target.unit.owner === p.id) || (target.kind === 'base' && target.player.id === p.id)) fail('Bersaglio alleato');
      const info = { dice: 6, need: target.kind === 'unit' ? Math.min(6, Math.max(2, modeStats(target.unit).def)) : RULES.baseDef, pierce: true };
      resolveAttack(state, p.id, 'Bombardamento dalla SDF-3', info, target, rng, false);
      break;
    }
    case 'sciame': {
      for (const u of state.units) if (u.owner === p.id) u.hp = Math.min(u.maxHp, u.hp + 2);
      log(state, `${p.name}: lo Sciame della Regina rigenera tutte le unità Invid`, 'big');
      break;
    }
    default: fail('Potere sconosciuto');
  }
}

export function applyAction(state, playerId, action, rng = Math.random) {
  const p = playerOf(state, playerId);
  if (!p) fail('Giocatore sconosciuto');
  if (state.phase === 'lobby') return lobbyAction(state, p, action);
  if (action.type === 'surrender') {
    if (!p.alive || state.phase !== 'playing') fail('Non puoi arrenderti ora');
    const wasCurrent = currentPlayerId(state) === p.id;
    p.alive = false;
    state.units = state.units.filter((u) => u.owner !== p.id);
    for (const k of Object.keys(state.control)) if (state.control[k] === p.id) delete state.control[k];
    log(state, `${p.name} si ritira dalla guerra`, 'big');
    if (!checkVictory(state) && wasCurrent) endTurn(state);
    return;
  }
  return gameAction(state, p, action, rng);
}

export function addChat(state, playerId, text) {
  const p = playerOf(state, playerId);
  if (!p) return;
  const t = String(text || '').trim().slice(0, 300);
  if (!t) return;
  state.chat.push({ t: Date.now(), from: p.name, faction: p.faction, text: t });
  if (state.chat.length > 100) state.chat.shift();
}

export { neighbors, unitAt, baseAt };
