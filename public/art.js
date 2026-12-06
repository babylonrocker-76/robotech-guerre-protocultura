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
  return `<g transform="translate(${x1} ${y1}) rotate(${a})"><rect x="${-w / 2}" y="${-w / 2}" width="${len + w}" height="${w}" rx="${w / 2.6}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/><rect x="${-w / 2 + 2}" y="${-w / 2 + 1.5}" width="${len + w - 4}" height="${w * .22}" rx="1" fill="#ffffff66"/><rect x="${-w / 2 + 1}" y="${w * .18}" width="${len + w - 2}" height="${w * .3}" rx="1" fill="#00000040"/></g>`;
}
const joint = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#07070d" stroke-width="1.8"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .35}" fill="#ffffff44"/>`;
const poly = (pts, fill, extra = '') => `<polygon points="${pts}" fill="${fill}" stroke="#07070d" stroke-width="1.9" stroke-linejoin="round" ${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="#07070d" stroke-width="1.9" stroke-linejoin="round" ${extra}/>`;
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
  let s = id.length * 97 + id.charCodeAt(0);
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  let stars = '';
  for (let i = 0; i < 30; i++) stars += `<circle cx="${(rnd() * 240).toFixed(1)}" cy="${(rnd() * 70).toFixed(1)}" r="${(rnd() * .9 + .2).toFixed(2)}" fill="#fff" opacity="${(rnd() * .7 + .2).toFixed(2)}"/>`;
  // raggi radiali dietro al soggetto (effetto "impatto" anni '80)
  let rays = '';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, a2 = a + 0.06;
    rays += `<path d="M120 66 L${(120 + Math.cos(a) * 260).toFixed(1)} ${(66 + Math.sin(a) * 260).toFixed(1)} L${(120 + Math.cos(a2) * 260).toFixed(1)} ${(66 + Math.sin(a2) * 260).toFixed(1)} Z"/>`;
  }
  const bands = [0, .18, .34, .48, .6].map((o, i) => `<stop offset="${o}" stop-color="${mix('#0a0f2a', mix(color, '#ff7a3c', .35), i / 4)}"/><stop offset="${[.18, .34, .48, .6, 1][i]}" stop-color="${mix('#0a0f2a', mix(color, '#ff7a3c', .35), i / 4)}"/>`).join('');
  let ground = '';
  if (scene !== 'air') {
    ground = `<path d="M0 98 L22 92 L40 95 L58 84 L74 93 L96 89 L118 95 L150 86 L170 94 L196 82 L214 92 L240 88 L240 130 L0 130 Z" fill="${darken(color, .78)}" stroke="#07070d" stroke-width="1.2"/>
      <path d="M0 110 L60 104 L130 109 L190 102 L240 107 L240 130 L0 130 Z" fill="#07070d"/>
      <g stroke="${lighten(color, .3)}" stroke-opacity=".35" stroke-width=".8">${[114, 119, 125].map((y) => `<line x1="0" y1="${y}" x2="240" y2="${y}"/>`).join('')}</g>`;
  } else {
    ground = `<path d="M-10 108 Q40 96 90 104 Q140 112 190 100 Q220 94 250 100 L250 130 L-10 130 Z" fill="${mix(color, '#ffffff', .25)}" opacity=".35"/>
      <path d="M-10 118 Q50 108 110 116 Q170 124 250 112 L250 130 L-10 130 Z" fill="${mix(color, '#ffffff', .5)}" opacity=".35"/>
      <g stroke="#ffffff" stroke-opacity=".5" stroke-width="1.1" stroke-linecap="round">${Array.from({ length: 12 }, () => { const y = (rnd() * 110 + 8).toFixed(1); const x = (rnd() * 200 - 10).toFixed(1); return `<line x1="${x}" y1="${y}" x2="${(+x + 24 + rnd() * 50).toFixed(1)}" y2="${y}"/>`; }).join('')}</g>`;
  }
  return `<defs>
      <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">${bands}</linearGradient>
      <radialGradient id="halo-${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d5" stop-opacity=".9"/><stop offset=".35" stop-color="${lighten(color, .3)}" stop-opacity=".6"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
      <linearGradient id="body-${id}" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${lighten(color, .55)}"/><stop offset=".22" stop-color="${lighten(color, .55)}"/><stop offset=".22" stop-color="${lighten(color, .12)}"/><stop offset=".62" stop-color="${lighten(color, .12)}"/><stop offset=".62" stop-color="${darken(color, .32)}"/><stop offset="1" stop-color="${darken(color, .32)}"/></linearGradient>
      <linearGradient id="dark-${id}" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${darken(color, .2)}"/><stop offset=".5" stop-color="${darken(color, .2)}"/><stop offset=".5" stop-color="${darken(color, .55)}"/><stop offset="1" stop-color="${darken(color, .55)}"/></linearGradient>
      <linearGradient id="metal-${id}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#f1f5f9"/><stop offset=".3" stop-color="#f1f5f9"/><stop offset=".3" stop-color="#a3adbd"/><stop offset=".7" stop-color="#a3adbd"/><stop offset=".7" stop-color="#4b5563"/><stop offset="1" stop-color="#4b5563"/></linearGradient>
      <linearGradient id="white-${id}" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".35" stop-color="#dfe5ef"/><stop offset=".7" stop-color="#dfe5ef"/><stop offset=".7" stop-color="#8e9ab3"/><stop offset="1" stop-color="#8e9ab3"/></linearGradient>
      <filter id="sh-${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="0" flood-color="#000" flood-opacity=".55"/></filter>
    </defs>
    <rect width="240" height="130" fill="url(#sky-${id})"/>${stars}
    <circle cx="${scene === 'air' ? 178 : 120}" cy="${scene === 'air' ? 40 : 70}" r="${scene === 'air' ? 26 : 46}" fill="${mix(color, '#ffd9a0', .6)}" opacity=".55"/>
    <g fill="#ffffff" opacity=".07">${rays}</g>
    <circle cx="120" cy="66" r="60" fill="url(#halo-${id})" opacity=".55"/>
    ${ground}`;
}

// ── Figure ──
const F = {};

// Caccia visto dall'alto, inclinato
F.jet = (c, o = {}) => {
  const { B, D, M, W } = c;
  const twin = o.twin !== false;
  const n = o.nose || 62;
  const half = (sgn) => {
    const y = (v) => v * sgn;
    return `
    ${path(`M-50 ${y(9)} L-6 ${y(9)} L-2 ${y(17)} L-48 ${y(17)} Z`, D)}
    ${path(`M14 ${y(12)} L-14 ${y(60)} L-26 ${y(60)} L-22 ${y(16)} Z`, W)}
    ${path(`M4 ${y(28)} L-14 ${y(60)} L-26 ${y(60)} L-18 ${y(34)} Z`, B)}
    <path d="M-22 ${y(57)} L-24 ${y(60)} L-15 ${y(60)} Z" fill="#ef4444"/>
    ${twin ? path(`M-30 ${y(12)} L-50 ${y(28)} L-58 ${y(28)} L-46 ${y(12)} Z`, B) : ''}
    ${path(`M-46 ${y(14)} L-60 ${y(30)} L-66 ${y(30)} L-58 ${y(14)} Z`, W)}
    <rect x="-56" y="${sgn > 0 ? 9 : -17}" width="7" height="8" rx="2" fill="#1f2937" stroke="#07070d" stroke-width="1.2"/>
    ${flame(-56, y(13), -30, 1, '#7dd3fc')}`;
  };
  return `<g transform="translate(124 64) rotate(${o.rot ?? -16}) scale(${o.scale || 1.05})">
    ${half(-1)}${half(1)}
    ${path(`M${n} 0 Q${n - 8} -5 40 -7 L18 -10 L18 -14 L-2 -14 L-6 -9 L-52 -9 L-52 9 L-6 9 L-2 14 L18 14 L18 10 L40 7 Q${n - 8} 5 ${n} 0 Z`, W)}
    ${path('M18 -14 L-2 -14 L-6 -9 L18 -9 Z M18 14 L-2 14 L-6 9 L18 9 Z', D)}
    ${path(`M${n - 2} 0 Q${n - 10} -2 44 -3 L44 3 Q${n - 10} 2 ${n - 2} 0 Z`, B)}
    <path d="M42 -4.5 Q30 -5 20 -3.6 L20 3.6 Q30 5 42 4.5 Q48 0 42 -4.5 Z" fill="#38bdf8" stroke="#07070d" stroke-width="1.4"/>
    <path d="M40 -3 Q32 -3.2 24 -2.4 L24 -.6 Q32 -1.2 40 -1 Z" fill="#e0f2fe"/>
    ${path('M-6 -6 L-48 -6 L-48 6 L-6 6 Z', B)}
    ${panel('M10 -9 L10 9 M-20 -6 L-20 6 M-34 -6 L-34 6')}
    ${o.rotor ? `<g opacity=".7"><ellipse cx="0" cy="0" rx="70" ry="9" fill="#cbd5e1" opacity=".35"/><line x1="-70" y1="0" x2="70" y2="0" stroke="#e2e8f0" stroke-width="2"/></g>` : ''}
    ${o.pods ? `<rect x="-18" y="-44" width="18" height="6" rx="2" fill="${M}" stroke="#07070d" stroke-width="1.2"/><rect x="-18" y="38" width="18" height="6" rx="2" fill="${M}" stroke="#07070d" stroke-width="1.2"/>` : ''}
  </g>`;
};

// Mecha umanoide (Battloid / Bioroide / Gosu): proporzioni da robot anime, gambe-motore e piedi grandi
F.humanoid = (c, o = {}) => {
  const { B, D, M, W, E } = c;
  const head = o.head || 'visor';
  const torso = o.torsoFill || W;
  const sx = o.sx || 1;
  let headSvg;
  if (head === 'visor') headSvg = `${path('M113 16 L127 16 L130 22 L130 34 L110 34 L110 22 Z', W)}${path('M110 26 L130 26 L130 34 L110 34 Z', B)}<rect x="113" y="22" width="14" height="4" rx="1.5" fill="${E}" stroke="#07070d" stroke-width="1"/>${o.lasers ? `<rect x="107" y="14" width="3" height="12" fill="${M}" stroke="#07070d" stroke-width=".8"/><rect x="130" y="14" width="3" height="12" fill="${M}" stroke="#07070d" stroke-width=".8"/>` : ''}`;
  else if (head === 'bioroid') headSvg = `${path('M113 8 Q120 2 127 8 L131 34 L109 34 Z', B)}<path d="M113 22 L127 22 L125 28 L115 28 Z" fill="${E}" stroke="#07070d"/>${path('M118 0 L122 0 L121 10 L119 10 Z', D)}`;
  else if (head === 'invid') headSvg = `${path('M106 18 Q120 2 134 18 L132 36 L108 36 Z', B)}${glow(120, 24, 5, E)}`;
  const leg = (x, dir) => `
    ${limb(x, 78, x + dir * 4, 96, 14, 'url(#dark-ID)')}
    ${path(`M${x - 11} 92 L${x + 11} 92 L${x + 13 + dir * 2} 104 L${x + 12 + dir * 3} 118 L${x - 10 + dir * 3} 118 L${x - 12} 104 Z`, W)}
    ${path(`M${x - 12} 104 L${x + 13 + dir * 2} 104 L${x + 12 + dir * 3} 110 L${x - 11} 110 Z`, B)}
    ${path(`M${x - 16 + dir * 3} 116 L${x + 16 + dir * 3} 116 L${x + 20 + dir * 3} 126 L${x - 20 + dir * 3} 126 Z`, M)}
    ${joint(x + dir * 2, 92, 5, M)}`;
  return `<g transform="translate(120 0) scale(${sx} 1) translate(-120 0)">
    ${o.wings ? `${poly('94,44 54,26 58,36 92,54', D)}${poly('146,44 186,26 182,36 148,54', D)}` : ''}
    ${o.backpack ? `${path('M98 30 L142 30 L146 58 L94 58 Z', M)}${path('M100 26 L92 6 L98 6 L106 26 Z M140 26 L148 6 L142 6 L134 26 Z', W)}` : ''}
    ${leg(107, -1)}${leg(133, 1)}
    ${path('M110 70 L130 70 L134 82 L106 82 Z', D)}
    ${path('M102 36 L138 36 L142 58 L132 72 L108 72 L98 58 Z', torso)}
    ${path('M108 58 L132 58 L130 72 L110 72 Z', B)}
    <path d="M112 40 L128 40 L126 52 L114 52 Z" fill="#38bdf8" stroke="#07070d" stroke-width="1.3"/><path d="M114 42 L122 42 L121 46 L114 46 Z" fill="#e0f2fe"/>
    ${o.chest ? o.chest : ''}
    ${path('M84 34 L104 32 L108 50 L88 54 Z', B)}${path('M156 34 L136 32 L132 50 L152 54 Z', B)}
    ${panel('M86 44 L106 42 M154 44 L134 42')}
    ${limb(94, 50, 88, 70, 10, 'url(#dark-ID)')}${limb(146, 50, 152, 70, 10, 'url(#dark-ID)')}
    ${path('M82 68 L96 68 L98 86 L84 86 Z', W)}${path('M144 68 L158 68 L156 86 L142 86 Z', W)}
    ${path('M84 86 L96 86 L94 94 L86 94 Z', M)}${path('M144 86 L156 86 L154 94 L146 94 Z', M)}
    ${joint(88, 68, 5, M)}${joint(152, 68, 5, M)}
    ${o.gun ? `<g>${path('M144 84 L198 76 L200 84 L148 94 Z', M)}<rect x="160" y="86" width="8" height="13" rx="2" fill="#374151" stroke="#07070d" stroke-width="1.2"/>${path('M198 77 L210 75 L210 82 L200 83 Z', '#374151')}<rect x="176" y="78" width="10" height="3" fill="#ffffff88"/></g>` : ''}
    ${o.blaster ? `<g>${path('M142 80 L180 68 L184 76 L148 90 Z', M)}<circle cx="183" cy="72" r="5" fill="${D}" stroke="#07070d" stroke-width="1.3"/></g>` : ''}
    ${o.claws ? `${path('M84 92 L76 106 L84 102 L88 110 L92 94 Z', M)}${path('M156 92 L164 106 L156 102 L152 110 L148 94 Z', M)}` : ''}
    ${headSvg}
    ${o.shoulderMissiles ? `${missileRack(84, 26, 3, 2, 5)}${missileRack(140, 26, 3, 2, 5)}` : ''}
  </g>`;
};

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
    ${[[100, -1], [140, 1]].map(([x, dir]) => `
      ${limb(x, 90, x + dir * 2, 100, legW, 'url(#dark-ID)')}
      ${path(`M${x - legW * .75} 98 L${x + legW * .75} 98 L${x + legW * .85 + dir * 2} 116 L${x - legW * .85 + dir * 2} 116 Z`, W)}
      ${path(`M${x - legW * .8} 106 L${x + legW * .8} 106 L${x + legW * .85 + dir * 2} 112 L${x - legW * .85 + dir * 2} 112 Z`, B)}
      ${path(`M${x - legW * 1.3 + dir * 2} 114 L${x + legW * 1.3 + dir * 2} 114 L${x + legW * 1.5 + dir * 2} 126 L${x - legW * 1.5 + dir * 2} 126 Z`, M)}
      ${joint(x + dir, 98, 6, M)}`).join('')}
    ${path(t === 'monster' ? 'M90 88 L150 88 L146 100 L94 100 Z' : 'M96 86 L144 86 L140 98 L100 98 Z', D)}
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
