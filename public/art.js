// Illustrazioni originali in SVG per le carte (nessuna immagine esterna).
// Ogni mecha è disegnato con primitive vettoriali, sfumature e luci nei colori della fazione.

// ── Colori ──
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex([r, g, b]) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
export function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(A.map((v, i) => v + (B[i] - v) * t)); }
const lighten = (c, t) => mix(c, '#ffffff', t);
const darken = (c, t) => mix(c, '#000000', t);

let uid = 0;

// ── Primitive ──
// segmento "corazzato" tra due punti (braccio, gamba)
function limb(x1, y1, x2, y2, w, fill, stroke = '#0b1020') {
  const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  const len = Math.hypot(x2 - x1, y2 - y1);
  return `<g transform="translate(${x1} ${y1}) rotate(${a})"><rect x="${-w / 2}" y="${-w / 2}" width="${len + w}" height="${w}" rx="${w / 2.6}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/><line x1="${w * .2}" y1="${-w * .22}" x2="${len}" y2="${-w * .22}" stroke="#ffffff55" stroke-width="1"/></g>`;
}
const joint = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#0b1020" stroke-width="1.1"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .35}" fill="#ffffff44"/>`;
const poly = (pts, fill, extra = '') => `<polygon points="${pts}" fill="${fill}" stroke="#0b1020" stroke-width="1.2" stroke-linejoin="round" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="#0b1020" stroke-width="1.2" stroke-linejoin="round" ${extra}/>`;
const glow = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="#fff"/>`;
const panel = (d) => `<path d="${d}" fill="none" stroke="#0b102088" stroke-width=".8"/>`;
const flame = (x, y, len, dir = 1, c = '#7dd3fc') => `<path d="M${x} ${y - 4} Q${x + dir * len * .6} ${y} ${x + dir * len} ${y} Q${x + dir * len * .6} ${y} ${x} ${y + 4} Z" fill="${c}" opacity=".85"/><path d="M${x} ${y - 2} Q${x + dir * len * .4} ${y} ${x + dir * len * .7} ${y} Q${x + dir * len * .4} ${y} ${x} ${y + 2} Z" fill="#fff"/>`;
const missileRack = (x, y, cols, rows, s = 5) => {
  let out = `<rect x="${x}" y="${y}" width="${cols * s + 2}" height="${rows * s + 2}" rx="1.5" fill="#1e293b" stroke="#0b1020"/>`;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out += `<circle cx="${x + 1 + s / 2 + i * s}" cy="${y + 1 + s / 2 + j * s}" r="${s * .32}" fill="#f87171" stroke="#7f1d1d" stroke-width=".5"/>`;
  return out;
};

// ── Sfondi ──
function background(id, color, scene) {
  const sky = scene === 'air' ? [darken(color, .55), '#0a1330'] : scene === 'space' ? ['#050816', '#0b1020'] : [darken(color, .6), '#0b1020'];
  let stars = '';
  let s = id.length * 97;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 26; i++) stars += `<circle cx="${(rnd() * 240).toFixed(1)}" cy="${(rnd() * 80).toFixed(1)}" r="${(rnd() * .9 + .2).toFixed(2)}" fill="#fff" opacity="${(rnd() * .6 + .2).toFixed(2)}"/>`;
  let ground = '';
  if (scene !== 'air') {
    ground = `<path d="M0 104 L30 96 L52 100 L80 90 L110 98 L140 92 L170 99 L200 89 L240 97 L240 130 L0 130 Z" fill="${darken(color, .82)}"/>
      <path d="M0 112 L40 106 L90 110 L140 104 L190 110 L240 106 L240 130 L0 130 Z" fill="${darken(color, .9)}"/>
      <g stroke="${color}" stroke-opacity=".25" stroke-width=".7">${[116, 121, 126].map((y) => `<line x1="0" y1="${y}" x2="240" y2="${y}"/>`).join('')}${[-80, -40, 0, 40, 80].map((dx) => `<line x1="${120 + dx * .4}" y1="110" x2="${120 + dx * 2}" y2="130"/>`).join('')}</g>`;
  } else {
    ground = `<g stroke="#ffffff" stroke-opacity=".18" stroke-width="1">${Array.from({ length: 9 }, () => { const y = (rnd() * 110 + 10).toFixed(1); const x = (rnd() * 200).toFixed(1); return `<line x1="${x}" y1="${y}" x2="${(+x + 30 + rnd() * 40).toFixed(1)}" y2="${y}"/>`; }).join('')}</g>
      <ellipse cx="120" cy="150" rx="200" ry="40" fill="${color}" opacity=".12"/>`;
  }
  return `<defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[0]}"/></linearGradient>
      <radialGradient id="halo-${id}" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
      <linearGradient id="body-${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${lighten(color, .45)}"/><stop offset=".5" stop-color="${color}"/><stop offset="1" stop-color="${darken(color, .45)}"/></linearGradient>
      <linearGradient id="dark-${id}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${darken(color, .25)}"/><stop offset="1" stop-color="${darken(color, .7)}"/></linearGradient>
      <linearGradient id="metal-${id}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset=".55" stop-color="#94a3b8"/><stop offset="1" stop-color="#475569"/></linearGradient>
      <linearGradient id="white-${id}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9aa6bf"/></linearGradient>
      <filter id="sh-${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".6"/></filter>
    </defs>
    <rect width="240" height="130" fill="url(#sky-${id})"/>${stars}
    <circle cx="120" cy="70" r="70" fill="url(#halo-${id})"/>
    ${ground}`;
}

// ── Figure ──
const F = {};

// Caccia visto dall'alto, inclinato
F.jet = (c, o = {}) => {
  const { B, D, M, W } = c;
  const twin = o.twin !== false;
  const nose = o.nose || 58;
  return `<g transform="translate(120 66) rotate(${o.rot ?? -18}) scale(${o.scale || 1})">
    ${flame(-62, -7, -26)}${flame(-62, 7, -26)}
    ${path(`M${nose} 0 L30 -6 L-6 -9 L-34 -52 L-46 -52 L-30 -10 L-58 -10 L-64 -4 L-64 4 L-58 10 L-30 10 L-46 52 L-34 52 L-6 9 L30 6 Z`, W)}
    ${path(`M-6 -9 L-34 -52 L-40 -52 L-22 -10 Z M-6 9 L-34 52 L-40 52 L-22 10 Z`, B)}
    ${twin ? path('M-40 -10 L-62 -26 L-66 -26 L-56 -10 Z M-40 10 L-62 26 L-66 26 L-56 10 Z', D) : path('M-44 -2 L-66 -6 L-66 6 L-44 2 Z', D)}
    ${path(`M${nose - 6} 0 L28 -4 L-20 -5 L-20 5 L28 4 Z`, B)}
    <path d="M30 -3.6 Q40 0 30 3.6 L14 3 L14 -3 Z" fill="#38bdf8" stroke="#0b1020" stroke-width="1"/><path d="M28 -2 Q34 0 28 1 L18 1 L18 -2 Z" fill="#e0f2fe"/>
    ${panel('M-6 -9 L-6 9 M-30 -10 L-30 10 M10 -6 L10 6')}
    ${o.rotor ? `<g opacity=".7"><ellipse cx="0" cy="0" rx="70" ry="9" fill="#cbd5e1" opacity=".35"/><line x1="-70" y1="0" x2="70" y2="0" stroke="#e2e8f0" stroke-width="2"/></g>` : ''}
    ${o.pods ? `<rect x="-14" y="-38" width="16" height="6" rx="2" fill="${M}" stroke="#0b1020"/><rect x="-14" y="32" width="16" height="6" rx="2" fill="${M}" stroke="#0b1020"/>` : ''}
  </g>`;
};

// Mecha umanoide (Battloid / Bioroide / Gosu)
F.humanoid = (c, o = {}) => {
  const { B, D, M, W, E } = c;
  const head = o.head || 'visor';
  const torso = o.torsoFill || W;
  const sx = o.sx || 1;
  let headSvg;
  if (head === 'visor') headSvg = `${path('M112 22 L128 22 L131 38 L109 38 Z', B)}<rect x="113" y="28" width="14" height="4" rx="1.5" fill="${E}"/>${o.lasers ? `<rect x="110" y="18" width="2" height="9" fill="${M}"/><rect x="128" y="18" width="2" height="9" fill="${M}"/>` : ''}`;
  else if (head === 'bioroid') headSvg = `${path('M113 10 Q120 4 127 10 L130 36 L110 36 Z', B)}<path d="M114 24 L126 24 L124 30 L116 30 Z" fill="${E}"/>${path('M118 4 L122 4 L121 12 L119 12 Z', D)}`;
  else if (head === 'invid') headSvg = `${path('M106 20 Q120 4 134 20 L132 38 L108 38 Z', B)}${glow(120, 26, 5, E)}`;
  return `<g transform="translate(120 0) scale(${sx} 1) translate(-120 0)">
    ${o.wings ? `${poly('92,46 58,30 62,40 90,56', D)}${poly('148,46 182,30 178,40 150,56', D)}` : ''}
    ${o.backpack ? `<rect x="102" y="38" width="36" height="26" rx="4" fill="${M}" stroke="#0b1020"/>${flame(108, 66, 14, 1, '#7dd3fc').replace('M108', 'M108')}` : ''}
    ${limb(108, 82, 98, 104, 13, 'url(#dark-ID)')}${limb(132, 82, 142, 104, 13, 'url(#dark-ID)')}
    ${limb(98, 104, 96, 122, 12, B)}${limb(142, 104, 144, 122, 12, B)}
    ${path('M84 120 L106 120 L108 126 L82 126 Z', D)}${path('M134 120 L156 120 L158 126 L132 126 Z', D)}
    ${joint(98, 104, 6, M)}${joint(142, 104, 6, M)}
    ${path('M104 40 L136 40 L140 66 L130 84 L110 84 L100 66 Z', torso)}
    ${path('M108 66 L132 66 L128 84 L112 84 Z', B)}
    ${panel('M120 42 L120 66 M104 56 L136 56')}
    ${o.chest ? o.chest : `<rect x="114" y="46" width="12" height="7" rx="2" fill="${D}"/>`}
    ${path('M90 38 L106 36 L110 52 L92 56 Z', B)}${path('M150 38 L134 36 L130 52 L148 56 Z', B)}
    ${limb(96, 52, 88, 74, 10, 'url(#dark-ID)')}${limb(144, 52, 152, 74, 10, 'url(#dark-ID)')}
    ${limb(88, 74, 92, 90, 10, W)}${limb(152, 74, 152, 90, 10, W)}
    ${joint(88, 74, 5, M)}${joint(152, 74, 5, M)}
    ${o.gun ? `<g>${path('M146 84 L196 78 L198 86 L150 94 Z', M)}<rect x="160" y="88" width="8" height="12" rx="2" fill="${D}" stroke="#0b1020"/>${path('M196 79 L206 78 L206 84 L198 85 Z', D)}</g>` : ''}
    ${o.blaster ? `<g>${path('M144 80 L180 70 L184 78 L150 90 Z', M)}<circle cx="183" cy="74" r="5" fill="${D}" stroke="#0b1020"/></g>` : ''}
    ${o.claws ? `${path('M86 90 L78 104 L86 100 L90 108 L94 92 Z', M)}${path('M154 90 L162 104 L154 100 L150 108 L146 92 Z', M)}` : ''}
    ${headSvg}
    ${o.shoulderMissiles ? `${missileRack(86, 30, 3, 2, 5)}${missileRack(138, 30, 3, 2, 5)}` : ''}
  </g>`;
};

// Destroid: torso massiccio su due gambe corte
F.destroid = (c, o = {}) => {
  const { B, D, M, W, E } = c;
  const t = o.type || 'tomahawk';
  let top = '';
  if (t === 'tomahawk') top = `${path('M92 50 L148 50 L152 62 L88 62 Z', D)}${missileRack(94, 38, 4, 2, 5)}${missileRack(124, 38, 4, 2, 5)}
      <rect x="100" y="68" width="10" height="10" rx="5" fill="#0b1020"/><rect x="130" y="68" width="10" height="10" rx="5" fill="#0b1020"/>${glow(105, 73, 2.5, E)}${glow(135, 73, 2.5, E)}`;
  if (t === 'defender') top = `${path('M106 30 L134 30 L138 46 L102 46 Z', D)}<circle cx="120" cy="38" r="6" fill="${E}" stroke="#0b1020"/>
      ${limb(96, 50, 150, 6, 7, M)}${limb(104, 54, 158, 10, 7, M)}${limb(144, 50, 198, 6, 7, M)}${limb(136, 54, 206, 18, 7, M)}`;
  if (t === 'phalanx') top = `${path('M78 22 Q78 6 98 6 L104 6 L108 54 L80 54 Z', B)}${path('M162 22 Q162 6 142 6 L136 6 L132 54 L160 54 Z', B)}
      ${missileRack(82, 14, 4, 6, 5).replace('<rect', '<rect opacity=".95"')}${missileRack(136, 14, 4, 6, 5)}`;
  if (t === 'spartan') top = `${path('M104 32 Q120 22 136 32 L136 44 L104 44 Z', B)}<rect x="110" y="34" width="20" height="4" rx="2" fill="${E}"/>${missileRack(88, 40, 3, 3, 5)}${missileRack(136, 40, 3, 3, 5)}`;
  if (t === 'monster') top = `${limb(96, 40, 198, 18, 9, M)}${limb(100, 50, 204, 30, 9, M)}${limb(144, 40, 42, 18, 9, M)}${limb(140, 50, 36, 30, 9, M)}
      ${path('M88 36 L152 36 L156 50 L84 50 Z', D)}${missileRack(104, 24, 6, 2, 5)}`;
  if (t === 'cougar') top = `${missileRack(90, 36, 3, 3, 5)}${missileRack(134, 36, 3, 3, 5)}${path('M108 30 L132 30 L134 40 L106 40 Z', D)}<rect x="112" y="33" width="16" height="3" fill="${E}"/>`;
  if (t === 'tiger') top = `${limb(104, 64, 190, 50, 10, M)}${limb(136, 64, 202, 64, 10, M)}${path('M106 32 L134 32 L136 44 L104 44 Z', D)}<rect x="110" y="36" width="20" height="3" fill="${E}"/>`;
  if (t === 'golem') top = `${path('M106 30 L134 30 L136 48 L104 48 Z', W)}<circle cx="120" cy="40" r="5" fill="${E}" stroke="#0b1020"/>${glow(120, 40, 2, E)}`;
  const legW = t === 'monster' ? 18 : 15;
  return `<g>
    ${limb(104, 88, 98, 112, legW, 'url(#dark-ID)')}${limb(136, 88, 142, 112, legW, 'url(#dark-ID)')}
    ${path('M80 114 L110 114 L114 126 L76 126 Z', D)}${path('M130 114 L160 114 L164 126 L126 126 Z', D)}
    ${joint(98, 110, 7, M)}${joint(142, 110, 7, M)}
    ${path(t === 'monster' ? 'M78 46 L162 46 L170 70 L158 96 L82 96 L70 70 Z' : 'M86 44 L154 44 L160 66 L150 94 L90 94 L80 66 Z', W)}
    ${path(t === 'monster' ? 'M90 70 L150 70 L146 92 L94 92 Z' : 'M96 70 L144 70 L140 90 L100 90 Z', B)}
    ${panel('M120 46 L120 92 M84 66 L156 66')}
    ${t === 'tomahawk' || t === 'spartan' || t === 'cougar' || t === 'golem' ? `${limb(82, 54, 70, 82, 13, B)}${limb(158, 54, 170, 82, 13, B)}${joint(82, 54, 7, M)}${joint(158, 54, 7, M)}
      ${t === 'tomahawk' ? `<rect x="60" y="80" width="20" height="14" rx="3" fill="${M}" stroke="#0b1020"/><rect x="160" y="80" width="20" height="14" rx="3" fill="${M}" stroke="#0b1020"/>${glow(70, 87, 2, E)}${glow(170, 87, 2, E)}` : ''}
      ${t === 'spartan' ? `<circle cx="70" cy="86" r="8" fill="${D}" stroke="#0b1020"/><circle cx="170" cy="86" r="8" fill="${D}" stroke="#0b1020"/>` : ''}
      ${t === 'cougar' ? `${path('M62 82 L84 82 L84 92 L62 92 Z', M)}${path('M156 82 L178 82 L178 92 L156 92 Z', M)}${glow(62, 87, 2.5, E)}${glow(178, 87, 2.5, E)}` : ''}` : ''}
    ${top}
  </g>`;
};

// Battle pod Zentraedi
F.pod = (c, o = {}) => {
  const { B, D, M, E } = c;
  const v = o.type || 'regult';
  const big = v === 'glaug';
  const body = big ? 'M78 46 Q120 8 162 46 Q166 70 140 80 L100 80 Q74 70 78 46 Z' : 'M84 50 Q120 16 156 50 Q160 72 136 80 L104 80 Q80 72 84 50 Z';
  let extra = '';
  if (v === 'regult') extra = `${limb(100, 32, 112, 46, 5, M)}${limb(140, 32, 128, 46, 5, M)}`;
  if (v === 'gluuhaug') extra = `${missileRack(84, 22, 5, 3, 5)}${missileRack(128, 22, 5, 3, 5)}`;
  if (v === 'serauhaug') extra = `${path('M80 34 L114 26 L118 32 L84 42 Z', '#e5e7eb')}${path('M114 26 L124 28 L118 32 Z', '#ef4444')}${path('M160 34 L126 26 L122 32 L156 42 Z', '#e5e7eb')}${path('M126 26 L116 28 L122 32 Z', '#ef4444')}`;
  if (v === 'del') extra = `<ellipse cx="120" cy="22" rx="22" ry="6" fill="${M}" stroke="#0b1020"/>${limb(120, 22, 120, 36, 3, M)}<ellipse cx="120" cy="22" rx="12" ry="3" fill="${E}" opacity=".7"/>`;
  if (v === 'glaug') extra = `${limb(120, 22, 120, 10, 6, M)}${path('M108 14 L176 4 L178 12 L110 22 Z', M)}${limb(80, 58, 54, 70, 8, D)}${limb(160, 58, 186, 70, 8, D)}${path('M38 66 L58 66 L58 76 L38 76 Z', M)}${path('M182 66 L202 66 L202 76 L182 76 Z', M)}`;
  return `<g>
    ${limb(106, 78, 92, 98, 9, 'url(#dark-ID)')}${limb(134, 78, 148, 98, 9, 'url(#dark-ID)')}
    ${limb(92, 98, 104, 120, 8, B)}${limb(148, 98, 136, 120, 8, B)}
    ${joint(92, 98, 6, M)}${joint(148, 98, 6, M)}
    ${path('M90 120 L118 118 L120 126 L86 126 Z', D)}${path('M150 120 L122 118 L120 126 L154 126 Z', D)}
    ${extra}
    ${path(body, B)}
    ${path(big ? 'M84 56 Q120 66 156 56 Q156 70 138 76 L102 76 Q84 70 84 56 Z' : 'M90 58 Q120 66 150 58 Q150 70 134 76 L106 76 Q90 70 90 58 Z', D)}
    ${panel(big ? 'M90 40 Q120 24 150 40' : 'M94 44 Q120 28 146 44')}
    ${glow(120, big ? 46 : 50, big ? 8 : 7, E)}
    <circle cx="120" cy="${big ? 46 : 50}" r="${big ? 13 : 11}" fill="none" stroke="#0b1020" stroke-width="2"/>
    ${v !== 'del' ? `<rect x="104" y="${big ? 66 : 68}" width="6" height="8" fill="${M}" stroke="#0b1020"/><rect x="130" y="${big ? 66 : 68}" width="6" height="8" fill="${M}" stroke="#0b1020"/>` : ''}
  </g>`;
};

// Power armor (Quaedluun-Rau, Triton, Malar)
F.armor = (c, o = {}) => {
  const { B, D, M, E, W } = c;
  return `<g transform="translate(0 ${o.dy || 0})">
    ${o.thrusters ? `${path('M88 40 L70 22 L64 30 L84 52 Z', D)}${path('M152 40 L170 22 L176 30 L156 52 Z', D)}${flame(66, 30, 18, -1, '#f0abfc')}${flame(174, 30, 18, 1, '#f0abfc')}` : ''}
    ${limb(110, 80, 104, 102, 10, 'url(#dark-ID)')}${limb(130, 80, 136, 102, 10, 'url(#dark-ID)')}
    ${limb(104, 102, 104, 120, 9, B)}${limb(136, 102, 136, 120, 9, B)}
    ${flame(104, 126, 8, 1, '#7dd3fc').replace(/M104 122/, 'M104 122')}
    ${path('M96 120 L112 120 L114 126 L94 126 Z', D)}${path('M128 120 L144 120 L146 126 L126 126 Z', D)}
    ${path('M100 40 Q120 30 140 40 L144 66 L132 82 L108 82 L96 66 Z', o.white ? W : B)}
    ${path('M104 46 L136 46 L134 60 L106 60 Z', D)}
    ${o.chestGuns ? `<rect x="108" y="50" width="8" height="6" rx="2" fill="${M}"/><rect x="124" y="50" width="8" height="6" rx="2" fill="${M}"/>` : ''}
    ${path('M86 40 L100 38 L102 54 L88 56 Z', B)}${path('M154 40 L140 38 L138 54 L152 56 Z', B)}
    ${limb(92, 54, 86, 76, 9, 'url(#dark-ID)')}${limb(148, 54, 154, 76, 9, 'url(#dark-ID)')}
    ${o.armGuns ? `${path('M78 72 L94 72 L94 86 L78 86 Z', M)}${path('M146 72 L162 72 L162 86 L146 86 Z', M)}${glow(86, 88, 2, E)}${glow(154, 88, 2, E)}` : ''}
    ${path('M110 18 Q120 10 130 18 L130 36 L110 36 Z', B)}
    <path d="M113 24 L127 24 L125 31 L115 31 Z" fill="${E}"/>
    ${o.horn ? path('M118 10 L122 10 L120 2 Z', M) : ''}
  </g>`;
};

// Invid: granchio con occhio sensore
F.invid = (c, o = {}) => {
  const { B, D, M, E } = c;
  const big = o.size || 1;
  return `<g transform="translate(120 70) scale(${big}) translate(-120 -70)">
    ${limb(104, 84, 94, 106, 9, 'url(#dark-ID)')}${limb(136, 84, 146, 106, 9, 'url(#dark-ID)')}
    ${limb(94, 106, 100, 122, 8, B)}${limb(146, 106, 140, 122, 8, B)}
    ${path('M86 120 L108 120 L110 126 L84 126 Z', D)}${path('M154 120 L132 120 L130 126 L156 126 Z', D)}
    ${o.pods ? `${path('M92 30 L104 20 L112 34 L98 42 Z', M)}${path('M148 30 L136 20 L128 34 L142 42 Z', M)}${glow(96, 26, 2, E)}${glow(144, 26, 2, E)}` : ''}
    ${path('M82 52 Q84 20 120 18 Q156 20 158 52 Q160 80 136 88 L104 88 Q80 80 82 52 Z', B)}
    ${path('M96 70 Q120 84 144 70 L138 86 L102 86 Z', D)}
    ${panel('M90 44 Q120 30 150 44')}
    <circle cx="120" cy="50" r="13" fill="#0b1020"/>${glow(120, 50, 8, E)}
    ${limb(84, 62, 62, 80, 11, 'url(#dark-ID)')}${limb(156, 62, 178, 80, 11, 'url(#dark-ID)')}
    ${o.pincers ? `${path('M48 74 Q40 96 58 104 L62 94 Q52 90 58 80 Z', M)}${path('M66 76 Q76 98 60 108 L58 98 Q66 94 62 84 Z', M)}${path('M192 74 Q200 96 182 104 L178 94 Q188 90 182 80 Z', M)}${path('M174 76 Q164 98 180 108 L182 98 Q174 94 178 84 Z', M)}`
    : `${path('M56 76 L46 96 L56 90 L58 102 L66 84 Z', M)}${path('M184 76 L194 96 L184 90 L182 102 L174 84 Z', M)}`}
  </g>`;
};

// Veicoli: hover tank, Cyclone, Synchro cannon
F.vehicle = (c, o = {}) => {
  const { B, D, M, E, W } = c;
  if (o.type === 'cyclone') return `<g>
    <ellipse cx="120" cy="122" rx="70" ry="4" fill="#000" opacity=".5"/>
    <circle cx="84" cy="106" r="17" fill="#111827" stroke="${M}" stroke-width="4"/><circle cx="160" cy="106" r="17" fill="#111827" stroke="${M}" stroke-width="4"/>
    <circle cx="84" cy="106" r="5" fill="${M}"/><circle cx="160" cy="106" r="5" fill="${M}"/>
    ${path('M80 96 L104 74 L146 72 L170 92 L150 98 L128 90 L104 98 Z', B)}
    ${path('M104 74 L120 62 L142 64 L146 72 Z', D)}${path('M146 72 L162 60 L168 64 L156 76 Z', M)}
    ${path('M100 70 L118 70 L122 78 L98 80 Z', W)}${glow(170, 84, 3, E)}
    ${flame(66, 96, -22, 1, '#7dd3fc').replace('M66 92', 'M66 92')}
  </g>`;
  if (o.type === 'synchro') return `<g>
    <ellipse cx="120" cy="120" rx="80" ry="6" fill="${E}" opacity=".35"/>
    ${path('M58 96 L182 96 L192 112 L48 112 Z', 'url(#dark-ID)')}
    ${path('M76 76 L164 76 L172 96 L68 96 Z', B)}
    ${limb(120, 74, 214, 40, 12, M)}${path('M206 34 L224 30 L226 46 L210 48 Z', D)}${glow(226, 38, 4, E)}
    <circle cx="120" cy="74" r="14" fill="${D}" stroke="#0b1020"/>
    ${panel('M80 86 L160 86')}
  </g>`;
  // hover tank
  return `<g>
    <ellipse cx="120" cy="120" rx="80" ry="6" fill="${E}" opacity=".45"/>
    ${path('M50 94 L190 94 L198 108 L44 108 Z', 'url(#dark-ID)')}${glow(70, 110, 3, E)}${glow(120, 111, 3, E)}${glow(170, 110, 3, E)}
    ${path('M66 70 L172 70 L184 94 L56 94 Z', W)}
    ${path('M96 54 L148 54 L156 70 L90 70 Z', B)}
    ${limb(150, 60, 222, 52, 7, M)}${path('M216 47 L230 46 L230 58 L218 58 Z', D)}
    ${path('M104 58 L126 58 L124 64 L106 64 Z', '#38bdf8')}
    ${panel('M70 82 L176 82 M120 70 L120 94')}
  </g>`;
};

// Bioroide su skysled
F.bioroid = (c, o = {}) => `${F.humanoid(c, { head: 'bioroid', blaster: o.blaster !== false, torsoFill: c.B, chest: `<circle cx="120" cy="50" r="5" fill="${c.E}"/>`, ...o })}
  <g>${path('M60 124 L180 124 L192 128 L48 128 Z', c.M)}<ellipse cx="120" cy="129" rx="70" ry="3" fill="${c.E}" opacity=".6"/></g>`;

// Drone di ricerca
F.drone = (c) => `<g>
  <path d="M120 66 L70 130 L170 130 Z" fill="${c.E}" opacity=".18"/>
  ${path('M84 50 L60 44 L60 52 L84 58 Z', c.M)}${path('M156 50 L180 44 L180 52 L156 58 Z', c.M)}
  <circle cx="120" cy="54" r="30" fill="${c.B}" stroke="#0b1020" stroke-width="1.4"/>
  <circle cx="120" cy="54" r="30" fill="url(#halo-ID)" opacity=".3"/>
  ${panel('M92 46 Q120 30 148 46 M92 62 Q120 78 148 62')}
  <circle cx="120" cy="60" r="11" fill="#0b1020"/>${glow(120, 60, 7, c.E)}
</g>`;

// Elicottero Veritech (AGACS)
F.heli = (c) => `<g transform="translate(0 -4)">
  <g opacity=".75"><ellipse cx="116" cy="30" rx="96" ry="7" fill="#cbd5e1" opacity=".3"/><line x1="20" y1="30" x2="212" y2="30" stroke="#e2e8f0" stroke-width="2"/></g>
  ${limb(116, 30, 116, 44, 4, c.M)}
  ${path('M60 58 Q70 42 116 42 L160 44 Q182 50 186 62 Q176 76 150 78 L84 78 Q62 74 60 58 Z', c.W)}
  ${path('M150 46 Q176 50 182 60 L160 60 Z', '#38bdf8')}
  ${path('M60 56 L14 50 L12 58 L60 66 Z', c.B)}${path('M14 44 L22 44 L20 62 L10 62 Z', c.D)}
  ${path('M90 78 L148 78 L144 88 L94 88 Z', c.D)}${missileRack(96, 80, 9, 1, 5)}
  ${path('M100 46 L140 46 L138 52 L102 52 Z', c.B)}
</g>`;

// ── Mappa unità → illustrazione ──
const UNIT_ART = {
  vf1: { caccia: ['jet', {}, 'air'], guardian: ['jet', { rot: -8, scale: .9, pods: true }, 'air'], battloid: ['humanoid', { gun: true, backpack: true, lasers: true }] },
  tomahawk: ['destroid', { type: 'tomahawk' }], defender: ['destroid', { type: 'defender' }], phalanx: ['destroid', { type: 'phalanx' }],
  spartan: ['destroid', { type: 'spartan' }], monster: ['destroid', { type: 'monster' }],
  regult: ['pod', { type: 'regult' }], gluuhaug: ['pod', { type: 'gluuhaug' }], serauhaug: ['pod', { type: 'serauhaug' }],
  del: ['pod', { type: 'del' }], glaug: ['pod', { type: 'glaug' }], qrau: ['armor', { thrusters: true, armGuns: true, chestGuns: true, white: true }, 'air'],
  vht: { carro: ['vehicle', {}], guardian: ['vehicle', {}], battloid: ['humanoid', { gun: true }] },
  logan: { caccia: ['jet', { twin: false, nose: 50, rot: -24 }, 'air'], battloid: ['humanoid', { gun: true, wings: true }] },
  agacs: { elicottero: ['heli', {}, 'air'], battloid: ['humanoid', { gun: true, shoulderMissiles: true }] },
  salamander: ['humanoid', { gun: true, shoulderMissiles: true, sx: 1.1 }], golem: ['destroid', { type: 'golem' }], triton: ['armor', { armGuns: true, horn: true }],
  bio_blu: ['bioroid', { tint: '#3b82f6' }], bio_verde: ['bioroid', { tint: '#16a34a' }], bio_rosso: ['bioroid', { wings: true, tint: '#dc2626' }], bio_scout: ['bioroid', { blaster: false, lasers: true, tint: '#94a3b8' }],
  bio_invid: ['bioroid', { wings: true, claws: true }], drone: ['drone', {}, 'air'],
  alpha: { caccia: ['jet', { nose: 64, rot: -14 }, 'air'], guardian: ['jet', { rot: -6, scale: .9, pods: true }, 'air'], battloid: ['humanoid', { gun: true, shoulderMissiles: true, backpack: true }] },
  beta: { caccia: ['jet', { nose: 54, scale: 1.1, pods: true, rot: -10 }, 'air'], battloid: ['humanoid', { shoulderMissiles: true, blaster: true, sx: 1.2, backpack: true }] },
  cougar: ['destroid', { type: 'cougar' }], tiger: ['destroid', { type: 'tiger' }],
  cyclone: { moto: ['vehicle', { type: 'cyclone' }], armatura: ['armor', { armGuns: true, white: true }] },
  synchro: ['vehicle', { type: 'synchro' }],
  iigaa: ['invid', { size: .8 }, 'air'], gurab: ['invid', {}], shock: ['invid', { pods: true }], malar: ['armor', { armGuns: true }],
  gamo: ['invid', { pincers: true, size: 1.05 }], gosu: ['humanoid', { head: 'invid', blaster: true, shoulderMissiles: true, wings: true }, 'air'],
};

const EYE = { rdf: '#38bdf8', zentraedi: '#facc15', southern: '#38bdf8', masters: '#f472b6', ref: '#a3e635', invid: '#f43f5e' };

export function unitArt(type, faction, color, mode) {
  const id = `${type}-${mode || 'x'}-${uid++}`;
  let def = UNIT_ART[type] || ['destroid', {}];
  if (!Array.isArray(def)) def = def[mode] || Object.values(def)[0];
  const [fig, opts, scene] = def;
  const c = {
    B: `url(#body-${id})`, D: `url(#dark-${id})`, M: `url(#metal-${id})`, W: faction === 'rdf' || faction === 'ref' ? `url(#white-${id})` : `url(#body-${id})`,
    E: EYE[faction] || '#38bdf8',
  };
  const drawing = F[fig](c, opts).replaceAll('url(#dark-ID)', `url(#dark-${id})`).replaceAll('url(#halo-ID)', `url(#halo-${id})`);
  return `<svg class="tc-svgart" viewBox="0 0 240 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    ${background(id, opts.tint || color, scene || 'ground')}
    <g filter="url(#sh-${id})">${drawing}</g>
    <rect width="240" height="130" fill="none" stroke="#fff" stroke-opacity=".08"/>
  </svg>`;
}

// ── Ritratti ──
const HAIR = ['short', 'long', 'spiky', 'helmet', 'cap', 'bob'];
// Aspetto dei personaggi noti (stile, colore capelli, dettagli)
const LOOK = {
  gloval: { hair: 'cap', extra: ['mustache', 'pipe'], skin: '#e8b796' }, hayes: { hair: 'long', col: '#b45309' },
  fokker: { hair: 'short', col: '#facc15' }, hunter: { hair: 'spiky', col: '#1f2937' }, sterling: { hair: 'spiky', col: '#2563eb', extra: ['glasses'] },
  dixon: { hair: 'short', col: '#a16207' }, breetai: { hair: 'bald', extra: ['plate'], skin: '#d9a47f' }, azonia: { hair: 'bob', col: '#3b82f6' },
  miriya: { hair: 'long', col: '#22c55e' }, khyron: { hair: 'long', col: '#1e3a8a' }, grel: { hair: 'short', col: '#1f2937' }, kamjin: { hair: 'spiky', col: '#7c2d12' },
  leonard: { hair: 'bald', extra: ['mustache'] }, emerson: { hair: 'short', col: '#9ca3af' }, dana: { hair: 'bob', col: '#facc15' },
  bowie: { hair: 'short', col: '#1f2937', skin: '#a26e4b' }, marie: { hair: 'short', col: '#1f2937' }, sean: { hair: 'short', col: '#eab308' },
  shaizan: { hair: 'long', col: '#e5e7eb', extra: ['hood'] }, dag: { hair: 'long', col: '#e5e7eb', extra: ['hood'] }, zor: { hair: 'long', col: '#7e22ce' },
  triumvirato: { hair: 'helmet' }, clone_guardia: { hair: 'helmet' }, clone_scout: { hair: 'helmet' },
  reinhardt: { hair: 'cap', extra: ['mustache'] }, wolfe: { hair: 'short', col: '#1f2937' }, scott: { hair: 'short', col: '#1f2937' },
  rook: { hair: 'long', col: '#dc2626' }, lancer: { hair: 'long', col: '#7c3aed' }, lunk: { hair: 'bald' },
  regis: { hair: 'long', col: '#f9a8d4', skin: '#f5e1f0', extra: ['glow'] }, ariel: { hair: 'long', col: '#be185d' },
  corg: { hair: 'spiky', col: '#0ea5e9', skin: '#e0f2fe', extra: ['glow'] }, sera: { hair: 'long', col: '#a7f3d0', skin: '#ecfdf5', extra: ['glow'] },
  obs: { hair: 'helmet' }, iigaa_ace: { hair: 'helmet' },
};
export function portraitArt(name, faction, color, isCommander, seed = 0, charId = null) {
  const id = `pt-${uid++}`;
  let h = seed;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const look = LOOK[charId] || {};
  const hair = look.hair || HAIR[h % HAIR.length];
  const hairCol = look.col || ['#1f2937', '#7c2d12', '#facc15', '#a16207', '#e5e7eb', '#6d28d9', '#065f46'][(h >>> 3) % 7];
  const skin = look.skin || ['#f1c7a5', '#d9a47f', '#a26e4b', '#e8b796'][(h >>> 6) % 4];
  const ex = look.extra || [];
  const uniform = faction === 'invid' ? '#14532d' : faction === 'masters' ? '#4c1d95' : faction === 'zentraedi' ? '#7f1d1d' : faction === 'southern' ? '#78350f' : faction === 'ref' ? '#064e3b' : '#1e3a8a';
  let hairSvg = '';
  if (hair === 'short') hairSvg = `<path d="M92 46 Q96 22 120 20 Q144 22 148 46 Q140 34 120 34 Q100 34 92 46 Z" fill="${hairCol}"/>`;
  if (hair === 'long') hairSvg = `<path d="M90 50 Q92 18 120 18 Q148 18 150 50 L154 92 L140 88 L142 50 Q132 32 120 32 Q108 32 98 50 L100 88 L86 92 Z" fill="${hairCol}"/>`;
  if (hair === 'spiky') hairSvg = `<path d="M90 46 L86 28 L100 32 L102 16 L114 26 L122 12 L130 26 L142 16 L142 32 L156 28 L150 46 Q140 34 120 34 Q100 34 90 46 Z" fill="${hairCol}"/>`;
  if (hair === 'helmet') hairSvg = `<path d="M88 56 Q86 16 120 14 Q154 16 152 56 L146 56 Q144 30 120 28 Q96 30 94 56 Z" fill="url(#hb-${id})" stroke="#0b1020"/><rect x="94" y="40" width="52" height="8" rx="3" fill="#38bdf8" opacity=".55"/>`;
  if (hair === 'cap') hairSvg = `<path d="M92 40 Q94 18 120 18 Q146 18 148 40 Z" fill="${uniform}" stroke="#0b1020"/><path d="M88 40 L152 40 L156 46 L84 46 Z" fill="#111827"/><circle cx="120" cy="30" r="4" fill="#fbbf24"/>`;
  if (hair === 'bob') hairSvg = `<path d="M90 60 Q88 18 120 18 Q152 18 150 60 L142 62 Q144 34 120 32 Q96 34 98 62 Z" fill="${hairCol}"/>`;
  if (hair === 'bald') hairSvg = `<path d="M98 34 Q120 22 142 34" stroke="#ffffff55" stroke-width="2" fill="none"/>`;
  let extras = '';
  if (ex.includes('mustache')) extras += `<path d="M110 62 Q120 58 130 62 Q126 66 120 63 Q114 66 110 62 Z" fill="${look.col || '#6b7280'}"/>`;
  if (ex.includes('glasses')) extras += `<g fill="none" stroke="#111827" stroke-width="1.6"><circle cx="111" cy="52" r="5"/><circle cx="129" cy="52" r="5"/><line x1="116" y1="52" x2="124" y2="52"/></g>`;
  if (ex.includes('plate')) extras += `<path d="M126 30 Q146 32 144 54 L132 56 Q130 40 124 36 Z" fill="url(#hb-${id})" stroke="#0b1020"/><circle cx="132" cy="44" r="2" fill="#475569"/>`;
  if (ex.includes('pipe')) extras += `<path d="M126 66 L140 70 L142 64 L146 64 L146 72 L138 74 L126 68 Z" fill="#78350f"/>`;
  if (ex.includes('hood')) extras += `<path d="M86 96 Q84 30 120 16 Q156 30 154 96 L146 96 Q148 40 120 28 Q92 40 94 96 Z" fill="${darken(color, .3)}" stroke="#0b1020"/>`;
  const aura = ex.includes('glow') ? `<ellipse cx="120" cy="56" rx="40" ry="44" fill="${lighten(color, .4)}" opacity=".35"/>` : '';
  const insignia = isCommander
    ? `<g fill="#fbbf24">${[0, 1, 2].map((i) => `<polygon points="${104 + i * 12},104 ${110 + i * 12},98 ${116 + i * 12},104 ${110 + i * 12},101"/>`).join('')}</g>`
    : `<text x="120" y="108" text-anchor="middle" font-size="14" fill="#fde047">★</text>`;
  return `<svg class="tc-svgart" viewBox="0 0 240 130" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg-${id}" cx=".5" cy=".45" r=".65"><stop offset="0" stop-color="${lighten(color, .1)}" stop-opacity=".85"/><stop offset=".6" stop-color="${darken(color, .55)}"/><stop offset="1" stop-color="#05070f"/></radialGradient>
      <linearGradient id="sk-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lighten(skin, .15)}"/><stop offset="1" stop-color="${darken(skin, .3)}"/></linearGradient>
      <linearGradient id="un-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lighten(uniform, .25)}"/><stop offset="1" stop-color="${darken(uniform, .4)}"/></linearGradient>
      <linearGradient id="hb-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="${color}"/></linearGradient>
    </defs>
    <rect width="240" height="130" fill="url(#bg-${id})"/>
    <g stroke="${color}" stroke-opacity=".35" fill="none">
      <circle cx="120" cy="62" r="56"/><circle cx="120" cy="62" r="64" stroke-dasharray="3 5"/>
      <path d="M20 20 L50 20 L60 30 M220 20 L190 20 L180 30 M20 110 L50 110 M220 110 L190 110"/>
    </g>
    <path d="M70 130 Q74 92 104 86 L136 86 Q166 92 170 130 Z" fill="url(#un-${id})" stroke="#0b1020"/>
    <path d="M104 86 L120 104 L136 86 L130 84 L120 94 L110 84 Z" fill="${lighten(uniform, .4)}"/>
    <path d="M78 104 L96 96 L98 104 L80 112 Z M162 104 L144 96 L142 104 L160 112 Z" fill="${color}"/>
    ${insignia}
    ${aura}
    <rect x="110" y="68" width="20" height="20" rx="4" fill="url(#sk-${id})"/>
    <ellipse cx="120" cy="52" rx="24" ry="28" fill="url(#sk-${id})" stroke="#0b1020" stroke-width=".8"/>
    <ellipse cx="111" cy="52" rx="3" ry="2" fill="#111827"/><ellipse cx="129" cy="52" rx="3" ry="2" fill="#111827"/>
    <path d="M114 66 Q120 69 126 66" stroke="${darken(skin, .5)}" stroke-width="1.2" fill="none"/>
    <path d="M104 44 Q111 41 116 44 M124 44 Q129 41 136 44" stroke="${darken(hairCol, .2)}" stroke-width="1.6" fill="none"/>
    <path d="M120 54 L117 61 L121 61" stroke="${darken(skin, .35)}" stroke-width="1" fill="none"/>
    ${hairSvg}${extras}
    <path d="M96 40 Q100 30 112 28" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>
  </svg>`;
}
