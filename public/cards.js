// Rendering delle carte di unità e personaggi (HTML)
import { FACTIONS, UNITS, TRAITS, MODE_LABELS, RULES } from '/shared/data.js';
import { UNIT_CARDS, CHARACTER_CARDS, SOURCE_NAME, unitImage } from '/shared/cards.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const TRAIT_ICON = { aa: '⌖', artiglieria: '◎', spotter: '◉', comando: '★', salto: '⇡', hover: '≋', rigenera: '✚' };
const KIND_LABEL = {
  veritech: 'Veritech', destroid: 'Destroid', pod: 'Battle pod', powerarmor: 'Power armor', mecha: 'Mecha',
  bioroid: 'Bioroide', drone: 'Drone', veicolo: 'Veicolo', invid: 'Mecha Invid',
};

// Illustrazione originale di riserva (silhouette stilizzata per tipo di unità)
export function fallbackArt(kind, color, label) {
  const shapes = {
    veritech: '<path d="M100 18 L112 70 L170 96 L170 108 L112 100 L108 132 L126 146 L126 154 L100 148 L74 154 L74 146 L92 132 L88 100 L30 108 L30 96 L88 70 Z"/>',
    destroid: '<rect x="70" y="30" width="60" height="50" rx="6"/><rect x="40" y="40" width="26" height="60" rx="5"/><rect x="134" y="40" width="26" height="60" rx="5"/><rect x="74" y="82" width="20" height="62" rx="4"/><rect x="106" y="82" width="20" height="62" rx="4"/><rect x="86" y="14" width="28" height="18" rx="4"/>',
    pod: '<ellipse cx="100" cy="58" rx="46" ry="34"/><path d="M78 86 L62 150 L70 152 L90 92 Z M122 86 L138 150 L130 152 L110 92 Z"/><circle cx="100" cy="58" r="8" fill="#000" opacity=".4"/>',
    powerarmor: '<circle cx="100" cy="34" r="16"/><path d="M76 54 L124 54 L132 104 L116 104 L112 150 L100 150 L100 110 L100 150 L88 150 L84 104 L68 104 Z"/><path d="M60 60 L40 96 L50 100 L72 68 Z M140 60 L160 96 L150 100 L128 68 Z"/>',
    mecha: '<rect x="80" y="20" width="40" height="30" rx="8"/><path d="M68 54 L132 54 L128 104 L72 104 Z"/><rect x="74" y="106" width="18" height="44" rx="3"/><rect x="108" y="106" width="18" height="44" rx="3"/><rect x="46" y="56" width="18" height="46" rx="4"/><rect x="136" y="56" width="18" height="46" rx="4"/>',
    bioroid: '<path d="M88 16 L112 16 L118 40 L82 40 Z"/><path d="M70 44 L130 44 L124 100 L76 100 Z"/><path d="M76 102 L66 150 L80 150 L94 104 Z M124 102 L134 150 L120 150 L106 104 Z"/><path d="M68 46 L46 92 L56 96 L76 58 Z M132 46 L154 92 L144 96 L124 58 Z"/>',
    drone: '<circle cx="100" cy="80" r="34"/><circle cx="100" cy="80" r="14" fill="#fff" opacity=".7"/><rect x="40" y="74" width="120" height="12" rx="6"/>',
    veicolo: '<rect x="30" y="80" width="140" height="40" rx="10"/><rect x="70" y="54" width="60" height="30" rx="6"/><rect x="128" y="62" width="60" height="10" rx="4"/>',
    invid: '<ellipse cx="100" cy="70" rx="44" ry="40"/><circle cx="100" cy="62" r="12" fill="#ff4d6d"/><path d="M58 76 L24 100 L30 112 L66 92 Z M142 76 L176 100 L170 112 L134 92 Z"/><path d="M82 104 L74 150 L86 150 L94 108 Z M118 104 L126 150 L114 150 L106 108 Z"/>',
  };
  return `<svg class="tc-fallback" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="fb-${esc(label)}" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="#05070f"/></radialGradient></defs>
    <rect width="200" height="160" fill="url(#fb-${esc(label)})"/>
    <g stroke="rgba(255,255,255,.08)">${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 20}" x2="200" y2="${i * 20}"/>`).join('')}</g>
    <g fill="${color}" stroke="#fff" stroke-width="1.5" opacity=".9">${shapes[kind] || shapes.mecha}</g>
  </svg>`;
}

function artBlock(src, kind, color, label, alt) {
  const fb = fallbackArt(kind, color, label);
  if (!src) return `<div class="tc-art">${fb}<span class="tc-noimg">illustrazione originale</span></div>`;
  return `<div class="tc-art">${fb}<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"></div>`;
}

function weaponRows(d) {
  const byId = new Map();
  const modes = Object.keys(d.modes);
  for (const m of modes) {
    for (const w of d.modes[m].weapons) {
      if (!byId.has(w.id)) byId.set(w.id, { w, uses: [] });
      byId.get(w.id).uses.push({ m, w });
    }
  }
  const range = (w) => (w.min === w.max ? `${w.min}` : `${w.min}-${w.max}`);
  return [...byId.values()].map(({ w, uses }) => {
    const sig = (x) => `${x.w.dice}d · ${range(x.w)}`;
    const same = uses.every((u) => sig(u) === sig(uses[0]));
    let val;
    if (same) val = sig(uses[0]);
    else {
      const groups = {};
      for (const u of uses) (groups[sig(u)] ||= []).push(MODE_LABELS[u.m][0]);
      val = Object.entries(groups).map(([s, ms]) => `<i>${ms.join('/')}</i> ${s}`).join(' ');
    }
    const modeTag = modes.length > 1 && uses.length < modes.length ? `<span class="tc-mtag">${uses.map((u) => MODE_LABELS[u.m][0]).join('/')}</span>` : '';
    const tags = `${w.pierce ? '<span class="tc-tag p">P</span>' : ''}${w.ammo ? `<span class="tc-tag a">×${d.ammo[w.ammo]}</span>` : ''}`;
    return `<div class="tc-w"><span class="tc-wn">${esc(w.name)} ${modeTag}</span><span class="tc-wv">${val} ${tags}</span></div>`;
  }).join('') || '<div class="tc-w"><span class="tc-wn">Nessuna arma: unità di supporto</span></div>';
}

function statRows(d, hpBonus = 0, ace = null) {
  const modes = Object.entries(d.modes);
  const mov = (m) => m.mov + (ace?.bonus === 'mov' ? 1 : 0);
  const def = (m) => m.def + (ace?.bonus === 'dif' ? 1 : 0);
  const hp = d.hp + hpBonus;
  if (modes.length === 1) {
    const [, m] = modes[0];
    return `<div class="tc-stats"><div><b>${hp}</b><span>PS</span></div><div><b>${mov(m)}</b><span>MOV${m.fly ? ' ✈' : ''}</span></div><div><b>${def(m)}+</b><span>DIF</span></div></div>`;
  }
  return `<div class="tc-stats multi"><div class="tc-hp"><b>${hp}</b><span>PS</span></div><div class="tc-modes">${modes.map(([k, m]) =>
    `<div><span class="tc-ml">${MODE_LABELS[k]}</span><span>MOV <b>${mov(m)}</b>${m.fly ? ' ✈' : ''}</span><span>DIF <b>${def(m)}+</b></span></div>`).join('')}</div></div>`;
}

export function unitCardHTML(type, opts = {}) {
  const d = UNITS[type];
  const c = UNIT_CARDS[type] || {};
  const f = FACTIONS[d.faction];
  const idx = f.units.indexOf(type) + 1;
  const src = unitImage(type, opts.mode);
  const specs = Object.entries(c.specs || {}).map(([k, v]) => `<span><em>${esc(k)}</em> ${esc(v)}</span>`).join('');
  const traits = d.traits.map((t) => `<span class="tc-trait" title="${esc(TRAITS[t])}">${TRAIT_ICON[t] || '•'} ${esc(TRAITS[t].split(':')[0])}</span>`).join('');
  return `<article class="tcard" style="--fc:${f.color}" data-faction="${d.faction}" data-kind="unit">
    <header class="tc-head"><span class="tc-name">${esc(d.name)}</span><span class="tc-cost" title="Costo in Protocultura">${d.cost}</span></header>
    <div class="tc-type">${esc(KIND_LABEL[d.kind] || d.kind)} · ${esc(c.role || '')}</div>
    ${artBlock(src, d.kind, f.color, type, d.name)}
    ${statRows(d)}
    <div class="tc-weapons">${weaponRows(d)}</div>
    ${traits ? `<div class="tc-traits">${traits}</div>` : ''}
    ${specs ? `<div class="tc-specs">${specs}</div>` : ''}
    <p class="tc-lore">${esc(c.lore || '')}</p>
    <footer class="tc-foot"><span>${esc(f.short)} ${String(idx).padStart(2, '0')}/06</span><a href="${esc(d.src)}" target="_blank" rel="noopener">Dati e immagine: ${SOURCE_NAME}</a></footer>
  </article>`;
}

function initials(name) {
  return name.replace(/\(.*?\)/g, '').replace(/^(Capitano|Comandante|Generale|Colonnello|Maestro|Principe|Principessa)\s+/i, '')
    .split(/[\s,]+/).filter((w) => w && /^[A-ZÀ-Ú]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
}

export function characterCardHTML(factionId, charId) {
  const f = FACTIONS[factionId];
  const cmd = f.commanders.find((x) => x.id === charId);
  const ace = f.aces.find((x) => x.id === charId);
  const ch = cmd || ace;
  const info = CHARACTER_CARDS[charId] || {};
  const unitType = ace ? ace.unit : null;
  const bg = unitType ? unitImage(unitType, ace.mode) : null;
  const ini = initials(ch.name);
  const portrait = `<div class="tc-art tc-portrait">
      ${bg ? `<img class="tc-bg" src="${esc(bg)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      <svg viewBox="0 0 200 160" class="tc-medal" xmlns="http://www.w3.org/2000/svg">
        <polygon points="100,14 150,40 150,100 100,146 50,100 50,40" fill="rgba(5,8,18,.82)" stroke="${f.color}" stroke-width="4"/>
        <polygon points="100,26 140,47 140,95 100,133 60,95 60,47" fill="none" stroke="#fde68a" stroke-width="1.5" opacity=".7"/>
        <text x="100" y="92" text-anchor="middle" font-size="44" font-weight="900" fill="#fde68a" font-family="Segoe UI, sans-serif">${esc(ini)}</text>
        ${cmd ? '<g fill="#fde68a"><polygon points="84,112 92,104 100,112 108,104 116,112 116,118 108,110 100,118 92,110 84,118"/></g>'
    : '<text x="100" y="124" text-anchor="middle" font-size="18" fill="#fde047">★</text>'}
      </svg></div>`;
  let effect;
  if (cmd) {
    effect = `<div class="tc-effect"><b>Comandante</b><span>${esc(cmd.text)}</span><small>Effetto passivo per tutta la partita</small></div>`;
  } else {
    const u = UNITS[unitType];
    effect = `<div class="tc-effect"><b>Asso</b><span>+${RULES.aceDice} dado in attacco, +${RULES.aceHP} PS · ${esc(ace.text)}</span>
      <small>Abbatterlo vale ${RULES.aceKillVP} PV</small></div>
      <div class="tc-mount"><em>Mezzo</em> ${esc(u.name)} <span>(${esc(MODE_LABELS[ace.mode])})</span> · gratis a inizio partita</div>
      ${statRows(u, RULES.aceHP + (ace.bonus === 'hp' ? 1 : 0), ace)}`;
  }
  return `<article class="tcard char ${cmd ? 'cmd' : 'ace'}" style="--fc:${f.color}" data-faction="${factionId}" data-kind="char">
    <header class="tc-head"><span class="tc-name">${esc(ch.name)}</span><span class="tc-cost ${cmd ? 'cmd' : 'ace'}">${cmd ? '♛' : '★'}</span></header>
    <div class="tc-type">${esc(f.name)} · ${esc(info.title || (cmd ? 'Comandante' : 'Asso'))}</div>
    ${portrait}
    ${effect}
    <p class="tc-lore">${esc(info.bio || '')}</p>
    <footer class="tc-foot"><span>${esc(f.short)} · ${cmd ? 'Comandante' : 'Asso'}</span><span>${esc(f.era)}</span></footer>
  </article>`;
}

export function allCards(factionId) {
  const f = FACTIONS[factionId];
  return {
    units: f.units.map((t) => unitCardHTML(t)),
    characters: [...f.commanders, ...f.aces].map((c) => characterCardHTML(factionId, c.id)),
  };
}
