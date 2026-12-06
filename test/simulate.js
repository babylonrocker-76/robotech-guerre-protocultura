// Simula partite complete con giocatori casuali per verificare il motore di gioco.
import { createRoom, addPlayer, applyAction, GameError } from '../server/game.js';
import { FACTIONS, FACTION_IDS, UNITS } from '../shared/data.js';
import { reachable, deployHexes, modeStats, canAttackWith, targetsFor, mulberry32, parseKey } from '../shared/rules.js';

function playGame(seed, nPlayers = 4) {
  const rng = mulberry32(seed);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const s = createRoom('TEST');
  const facs = [...FACTION_IDS].sort(() => rng() - 0.5).slice(0, nPlayers);
  facs.forEach((f, i) => {
    addPlayer(s, `p${i}`, `Giocatore ${i + 1}`);
    applyAction(s, `p${i}`, { type: 'chooseFaction', faction: f });
    const aces = FACTIONS[f].aces.map((a) => a.id).sort(() => rng() - 0.5).slice(0, 2);
    applyAction(s, `p${i}`, { type: 'chooseAces', aces });
    applyAction(s, `p${i}`, { type: 'chooseCommander', commander: pick(FACTIONS[f].commanders).id });
    applyAction(s, `p${i}`, { type: 'ready', ready: true });
  });
  applyAction(s, 'p0', { type: 'start', seed });
  let guard = 0, actions = 0;
  while (s.phase === 'playing' && guard++ < 5000) {
    const me = s.order[s.turnIdx];
    const p = s.players.find((x) => x.id === me);
    const act = (a) => { try { applyAction(s, me, a, rng); actions++; } catch (e) { if (!(e instanceof GameError)) throw e; } };
    // compra
    for (let i = 0; i < 3; i++) {
      const affordable = FACTIONS[p.faction].units.filter((u) => UNITS[u].cost <= p.pc);
      if (!affordable.length) break;
      const t = pick(affordable);
      const hexes = deployHexes(s, me, t);
      if (!hexes.length) break;
      const h = pick(hexes);
      act({ type: 'buy', unitType: t, c: h.c, r: h.r });
    }
    if (!p.powerUsed && rng() < 0.15) {
      const mine = s.units.filter((u) => u.owner === me);
      const enemy = s.units.find((u) => u.owner !== me);
      act({ type: 'power', unitId: mine[0]?.id, target: enemy ? { kind: 'unit', unitId: enemy.id } : undefined });
    }
    for (const u of s.units.filter((x) => x.owner === me)) {
      if (!s.units.includes(u) || s.phase !== 'playing') continue;
      const modes = Object.keys(UNITS[u.type].modes);
      if (modes.length > 1 && rng() < 0.3) act({ type: 'transform', unitId: u.id, mode: pick(modes) });
      const tryAttack = () => {
        for (const w of modeStats(u).weapons) {
          if (canAttackWith(s, u, w)) continue;
          const ts = targetsFor(s, u, w);
          if (ts.length) { const t = pick(ts); act({ type: 'attack', unitId: u.id, weaponId: w.id, target: t }); return; }
        }
      };
      tryAttack();
      const reach = [...reachable(s, u).keys()];
      if (reach.length && !u.fresh) {
        // preferisci avvicinarti al centro
        reach.sort((a, b) => { const [ac, ar] = parseKey(a), [bc, br] = parseKey(b); return (Math.abs(ac - 8) + Math.abs(ar - 6)) - (Math.abs(bc - 8) + Math.abs(br - 6)); });
        const [c, r] = parseKey(rng() < 0.7 ? reach[0] : pick(reach));
        act({ type: 'move', unitId: u.id, c, r });
      }
      if (s.units.includes(u)) tryAttack();
    }
    if (s.phase === 'playing') act({ type: 'endTurn' });
  }
  const w = s.players.find((p) => p.id === s.winner);
  return { round: s.round, winner: w && `${w.name} (${w.faction})`, vp: s.players.map((p) => `${p.faction}:${p.vp}${p.alive ? '' : '†'}`).join(' '), actions, phase: s.phase };
}

let ok = 0;
const wins = {};
for (let seed = 1; seed <= 60; seed++) {
  const r = playGame(seed, seed % 3 === 0 ? 2 : 4);
  if (r.phase !== 'over') { console.error('Partita non terminata', seed, r); process.exit(1); }
  const f = r.winner.match(/\((.*)\)/)[1]; wins[f] = (wins[f] || 0) + 1;
  if (seed <= 5) console.log(`seed ${seed}: round ${r.round}, vince ${r.winner} | ${r.vp} | ${r.actions} azioni`);
  ok++;
}
console.log(`${ok} partite simulate senza errori. Vittorie per fazione:`, wins);
