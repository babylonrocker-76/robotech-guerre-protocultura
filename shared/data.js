// Dati di gioco: fazioni, unità, personaggi.
// Statistiche derivate (in modo semplificato) dal Robotech Reference Guide:
// https://www.robotech-reference-guide.org/Mecha/mecha.html
// Progetto amatoriale per fan, senza scopo di lucro.

const SRC = 'https://www.robotech-reference-guide.org/';

// Arma: dadi (d6), gittata min-max in esagoni, perforante (ogni 6 = 2 danni),
// munizioni (chiave di un contatore condiviso dell'unità, es. "missili").
const W = (id, name, dice, min, max, extra = {}) => ({ id, name, dice, min, max, ...extra });

export const TRAITS = {
  aa: 'Antiaereo: +1 dado contro unità in volo',
  artiglieria: 'Artiglieria: non può attaccare nel turno in cui si è mossa',
  spotter: 'Ricognitore: gli alleati che attaccano un bersaglio entro 3 esagoni da questa unità tirano +1 dado',
  comando: 'Comando: gli alleati entro 2 esagoni tirano +1 dado in attacco',
  salto: 'Jet di salto: ignora il costo del terreno',
  hover: 'Hover: attraversa l\'acqua come terreno aperto',
  rigenera: 'Rigenerazione: recupera 1 PS a inizio turno se si trova su un Pozzo di Protocultura',
};

export const MODE_LABELS = {
  std: 'Standard', caccia: 'Caccia', guardian: 'Guardian', battloid: 'Battloid',
  carro: 'Carro', elicottero: 'Elicottero', moto: 'Moto', armatura: 'Armatura',
};

const single = (mov, def, weapons, fly = false) => ({ std: { mov, def, fly, weapons } });

export const UNITS = {
  // ───────────── RDF / UNDF (Prima Guerra Robotech) ─────────────
  vf1: {
    name: 'VF-1 Valkyrie', short: 'VF1', faction: 'rdf', cost: 4, hp: 4, kind: 'veritech',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Veritech/Valkyrie.html',
    modes: {
      caccia: { mov: 8, def: 5, fly: true, weapons: [W('stiletto', 'Missili Stiletto', 4, 2, 5, { ammo: 'missili' }), W('gu11', 'Gun pod GU-11 55mm', 2, 1, 2)] },
      guardian: { mov: 5, def: 4, fly: true, weapons: [W('gu11', 'Gun pod GU-11 55mm', 3, 1, 3), W('stiletto', 'Missili Stiletto', 4, 2, 5, { ammo: 'missili' })] },
      battloid: { mov: 3, def: 4, fly: false, weapons: [W('gu11', 'Gun pod GU-11 55mm', 3, 1, 3), W('laser', 'Laser alla testa', 2, 1, 2), W('pugno', 'Mischia', 2, 1, 1)] },
    },
  },
  tomahawk: {
    name: 'MBR-04 Tomahawk', short: 'TMH', faction: 'rdf', cost: 5, hp: 7, kind: 'destroid',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Mecha/Tomahawk.html',
    modes: single(2, 4, [W('pbc', 'Cannoni a elettroni PBC-11', 3, 1, 4, { pierce: true }), W('rapier', 'Missili Rapier III', 4, 2, 4, { ammo: 'missili' }), W('cluster', 'Gun cluster TZ-III', 2, 1, 1)]),
  },
  defender: {
    name: 'ADR-04 Defender', short: 'DEF', faction: 'rdf', cost: 4, hp: 5, kind: 'destroid',
    traits: ['aa'], src: SRC + 'Mecha/Defender.html',
    modes: single(2, 4, [W('ac78', 'Autocannoni 78mm', 3, 2, 6)]),
  },
  phalanx: {
    name: 'SDR-04 Phalanx', short: 'PHX', faction: 'rdf', cost: 4, hp: 4, kind: 'destroid',
    ammo: { missili: 2 }, traits: ['aa'], src: SRC + 'Mecha/Phalanx.html',
    modes: single(2, 3, [W('derringer', 'Missili Derringer', 5, 3, 8, { ammo: 'missili' }), W('minigun', 'Minigun 7.62mm', 1, 1, 1)]),
  },
  spartan: {
    name: 'MBR-07 Spartan', short: 'SPA', faction: 'rdf', cost: 4, hp: 6, kind: 'destroid',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Mecha/Spartan.html',
    modes: single(3, 4, [W('rapier', 'Missili Rapier III', 3, 2, 4, { ammo: 'missili' }), W('gu12', 'Gun pod GU-12 105mm', 2, 1, 3, { pierce: true }), W('pugno', 'Mischia', 3, 1, 1)]),
  },
  monster: {
    name: 'HWR-00 Monster', short: 'MON', faction: 'rdf', cost: 8, hp: 10, kind: 'destroid',
    traits: ['artiglieria'], src: SRC + 'Mecha/Monster.html',
    modes: single(1, 3, [W('c406', 'Cannoni 406mm', 4, 3, 10, { pierce: true })]),
  },

  // ───────────── Zentraedi ─────────────
  regult: {
    name: 'Regult Battle Pod', short: 'REG', faction: 'zentraedi', cost: 2, hp: 3, kind: 'pod',
    traits: [], src: SRC + 'Mecha/Battle_Pod.html',
    modes: single(5, 3, [W('pb10', 'Cannoni a particelle PB-10', 2, 1, 3), W('calcio', 'Calcio', 1, 1, 1)]),
  },
  gluuhaug: {
    name: 'Gluuhaug Regult (artiglieria leggera)', short: 'GLU', faction: 'zentraedi', cost: 3, hp: 3, kind: 'pod',
    ammo: { missili: 3 }, traits: [], src: SRC + 'Mecha/Battle_Pod.html',
    modes: single(4, 3, [W('miff', 'Missili Miff/Megrim', 3, 2, 5, { ammo: 'missili' }), W('pb10', 'Cannoni a particelle PB-10', 2, 1, 3)]),
  },
  serauhaug: {
    name: 'Serauhaug Regult (artiglieria pesante)', short: 'SER', faction: 'zentraedi', cost: 4, hp: 3, kind: 'pod',
    ammo: { missili: 1 }, traits: [], src: SRC + 'Mecha/Battle_Pod.html',
    modes: single(3, 3, [W('seraum', 'Missili Moloch (Seraum)', 5, 3, 7, { ammo: 'missili', pierce: true }), W('pb10', 'Cannoni a particelle PB-10', 2, 1, 3)]),
  },
  del: {
    name: 'Del Regult (ricognizione)', short: 'DEL', faction: 'zentraedi', cost: 2, hp: 3, kind: 'pod',
    traits: ['spotter'], src: SRC + 'Mecha/Battle_Pod.html',
    modes: single(6, 3, []),
  },
  glaug: {
    name: 'Glaug Officer\'s Pod', short: 'GLA', faction: 'zentraedi', cost: 5, hp: 5, kind: 'pod',
    ammo: { missili: 1 }, traits: ['comando'], src: SRC + 'Mecha/Officers_Pod.html',
    modes: single(5, 4, [W('pb19', 'Cannone a particelle PB-19', 3, 1, 5, { pierce: true }), W('maggot', 'Missili Maggot', 3, 1, 3, { ammo: 'missili' })]),
  },
  qrau: {
    name: 'Quaedluun-Rau', short: 'QRA', faction: 'zentraedi', cost: 5, hp: 4, kind: 'powerarmor',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Mecha/TPA.html',
    modes: single(7, 5, [W('micro', 'Micromissili', 5, 1, 3, { ammo: 'missili' }), W('beam', 'Cannoni a particelle', 2, 1, 2)], true),
  },

  // ───────────── Esercito della Croce del Sud ─────────────
  vht: {
    name: 'Veritech Hover Tank', short: 'VHT', faction: 'southern', cost: 5, hp: 5, kind: 'veritech',
    traits: ['hover'], src: SRC + 'Mecha/mecha.html',
    modes: {
      carro: { mov: 5, def: 4, fly: false, weapons: [W('cannone', 'Cannone a particelle', 3, 2, 5, { pierce: true })] },
      guardian: { mov: 3, def: 4, fly: false, weapons: [W('cannone', 'Cannone a particelle', 4, 1, 5, { pierce: true })] },
      battloid: { mov: 3, def: 4, fly: false, weapons: [W('fucile', 'Fucile laser', 3, 1, 3), W('pugno', 'Mischia', 3, 1, 1)] },
    },
  },
  logan: {
    name: 'VF-8 Logan', short: 'LOG', faction: 'southern', cost: 4, hp: 3, kind: 'veritech',
    ammo: { missili: 1 }, traits: [], src: SRC + 'Veritech/Logan.html',
    modes: {
      caccia: { mov: 8, def: 5, fly: true, weapons: [W('e18', 'Cannone ionico E-18', 3, 1, 4), W('python', 'Missile Python', 3, 2, 6, { ammo: 'missili' })] },
      battloid: { mov: 3, def: 4, fly: false, weapons: [W('e20', 'Gun pod laser E-20', 3, 1, 3), W('python', 'Missile Python', 3, 2, 6, { ammo: 'missili' })] },
    },
  },
  agacs: {
    name: 'VFH-10 AGACS', short: 'AGC', faction: 'southern', cost: 4, hp: 4, kind: 'veritech',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Veritech/AGACS.html',
    modes: {
      elicottero: { mov: 6, def: 4, fly: true, weapons: [W('missili', 'Razzi aria-terra', 4, 2, 5, { ammo: 'missili' }), W('cannone', 'Cannone', 2, 1, 3)] },
      battloid: { mov: 3, def: 4, fly: false, weapons: [W('cannone', 'Cannone', 3, 1, 3), W('pugno', 'Mischia', 2, 1, 1)] },
    },
  },
  salamander: {
    name: 'MBR-13 Salamander', short: 'SAL', faction: 'southern', cost: 3, hp: 4, kind: 'mecha',
    ammo: { granate: 2 }, traits: ['salto'], src: SRC + 'Mecha/Salamander.html',
    modes: single(4, 4, [W('tarantula', 'Granate Tarantula', 3, 1, 3, { ammo: 'granate' }), W('laser', 'Laser alla testa E-5', 2, 1, 3)]),
  },
  golem: {
    name: 'QPR-19 Golem', short: 'GOL', faction: 'southern', cost: 5, hp: 7, kind: 'mecha',
    traits: ['artiglieria'], src: SRC + 'Mecha/Golem.html',
    modes: single(2, 4, [W('cannoni', 'Cannoni pesanti', 4, 2, 7, { pierce: true })]),
  },
  triton: {
    name: 'TPA-1 Triton', short: 'TRI', faction: 'southern', cost: 2, hp: 2, kind: 'powerarmor',
    traits: ['salto'], src: SRC + 'Mecha/Triton.html',
    modes: single(3, 4, [W('fucile', 'Fucile laser', 2, 1, 2)]),
  },

  // ───────────── Maestri di Robotech (Tirol) ─────────────
  bio_blu: {
    name: 'Bioroide Blu', short: 'BBL', faction: 'masters', cost: 3, hp: 4, kind: 'bioroid',
    traits: [], src: SRC + 'Mecha/Bioroids.html',
    modes: single(5, 4, [W('disco', 'Cannone a dischi ionici', 3, 1, 4), W('pugno', 'Mischia', 2, 1, 1)], true),
  },
  bio_verde: {
    name: 'Bioroide Verde', short: 'BVE', faction: 'masters', cost: 4, hp: 5, kind: 'bioroid',
    traits: [], src: SRC + 'Mecha/Bioroids.html',
    modes: single(5, 4, [W('disco', 'Cannone a dischi ionici', 3, 1, 4), W('pugno', 'Mischia', 3, 1, 1)], true),
  },
  bio_rosso: {
    name: 'Bioroide Rosso', short: 'BRO', faction: 'masters', cost: 5, hp: 5, kind: 'bioroid',
    traits: ['comando'], src: SRC + 'Mecha/Bioroids.html',
    modes: single(5, 5, [W('blaster', 'Bioroid Blaster', 4, 1, 4), W('pugno', 'Mischia', 3, 1, 1)], true),
  },
  bio_scout: {
    name: 'Bioroide Esploratore', short: 'BES', faction: 'masters', cost: 3, hp: 4, kind: 'bioroid',
    traits: ['spotter'], src: SRC + 'Mecha/Bioroids.html',
    modes: single(6, 4, [W('disco', 'Cannone a dischi ionici', 2, 1, 4)], true),
  },
  bio_invid: {
    name: 'Bioroide Invid Fighter', short: 'BIF', faction: 'masters', cost: 6, hp: 6, kind: 'bioroid',
    traits: [], src: SRC + 'Mecha/Bioroids.html',
    modes: single(5, 5, [W('blaster', 'Bioroid Blaster', 4, 1, 4, { pierce: true }), W('pugno', 'Mischia', 3, 1, 1)], true),
  },
  drone: {
    name: 'Searchlight Drone', short: 'DRN', faction: 'masters', cost: 1, hp: 1, kind: 'drone',
    traits: ['spotter'], src: SRC + 'Mecha/SearchlightDrone.html',
    modes: single(6, 4, [], true),
  },

  // ───────────── REF (Forza di Spedizione) ─────────────
  alpha: {
    name: 'VF-6 Alpha', short: 'ALP', faction: 'ref', cost: 4, hp: 4, kind: 'veritech',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Veritech/Alpha.html',
    modes: {
      caccia: { mov: 8, def: 5, fly: true, weapons: [W('hammer', 'Missili Hammerhead', 4, 2, 5, { ammo: 'missili' }), W('gu13', 'Gun pod GU-13 35mm', 2, 1, 2)] },
      guardian: { mov: 5, def: 4, fly: true, weapons: [W('gu13', 'Gun pod GU-13 35mm', 3, 1, 3), W('hammer', 'Missili Hammerhead', 4, 2, 5, { ammo: 'missili' })] },
      battloid: { mov: 3, def: 4, fly: false, weapons: [W('gu13', 'Gun pod GU-13 35mm', 3, 1, 3), W('tarantula', 'Missili Tarantula (testa)', 2, 1, 2)] },
    },
  },
  beta: {
    name: 'VF-12 Beta', short: 'BET', faction: 'ref', cost: 5, hp: 5, kind: 'veritech',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Veritech/Beta.html',
    modes: {
      caccia: { mov: 7, def: 4, fly: true, weapons: [W('missili', 'Missili a medio raggio', 5, 2, 6, { ammo: 'missili' }), W('laser', 'Laser', 2, 1, 2)] },
      battloid: { mov: 2, def: 4, fly: false, weapons: [W('cannoni', 'Cannoni pesanti', 4, 1, 4, { pierce: true }), W('missili', 'Missili a medio raggio', 5, 2, 6, { ammo: 'missili' })] },
    },
  },
  cougar: {
    name: 'MAR-12 Cougar', short: 'COU', faction: 'ref', cost: 5, hp: 6, kind: 'destroid',
    ammo: { missili: 2 }, traits: [], src: SRC + 'Mecha/Cougar.html',
    modes: single(2, 4, [W('ionici', 'Cannoni ionici tripli', 3, 1, 4, { pierce: true }), W('hammer', 'Missili Hammerhead', 4, 2, 5, { ammo: 'missili' })]),
  },
  tiger: {
    name: 'HWR-04 Tiger', short: 'TIG', faction: 'ref', cost: 6, hp: 7, kind: 'destroid',
    traits: ['artiglieria'], src: SRC + 'Mecha/Tiger.html',
    modes: single(2, 4, [W('artiglieria', 'Cannoni pesanti', 4, 3, 8, { pierce: true })]),
  },
  cyclone: {
    name: 'VR Cyclone', short: 'CYC', faction: 'ref', cost: 2, hp: 2, kind: 'veritech',
    ammo: { missili: 1 }, traits: [], src: SRC + 'ArmorWeapon/armorweapon.html',
    modes: {
      moto: { mov: 6, def: 4, fly: false, weapons: [W('fucile', 'Fucile', 2, 1, 2)] },
      armatura: { mov: 3, def: 4, fly: false, weapons: [W('scorpion', 'Missili Scorpion', 3, 1, 3, { ammo: 'missili' }), W('fucile', 'Fucile', 2, 1, 2)] },
    },
  },
  synchro: {
    name: 'YMH-10 Synchro Cannon', short: 'SYN', faction: 'ref', cost: 7, hp: 5, kind: 'veicolo',
    ammo: { colpi: 2 }, traits: ['artiglieria', 'hover'], src: SRC + 'Vehicle/SynchroCannon.html',
    modes: single(2, 3, [W('sincro', 'Cannone sincro', 5, 2, 8, { pierce: true, ammo: 'colpi' })]),
  },

  // ───────────── Invid ─────────────
  iigaa: {
    name: 'Iigaa (Scout)', short: 'IIG', faction: 'invid', cost: 2, hp: 2, kind: 'invid',
    traits: ['rigenera'], src: SRC + 'Mecha/Iigaa.html',
    modes: single(7, 4, [W('ilg', 'Cannoni al plasma ILG', 2, 1, 3), W('chele', 'Chele', 2, 1, 1)], true),
  },
  gurab: {
    name: 'Gurab Trooper', short: 'GUR', faction: 'invid', cost: 3, hp: 4, kind: 'invid',
    traits: ['rigenera'], src: SRC + 'Mecha/Gurab.html',
    modes: single(6, 4, [W('chele', 'Chele', 3, 1, 1, { pierce: true }), W('ihg', 'Sparo di dischi al plasma', 1, 1, 2)], true),
  },
  shock: {
    name: 'Gurab Shock Trooper', short: 'SHK', faction: 'invid', cost: 4, hp: 4, kind: 'invid',
    traits: ['rigenera'], src: SRC + 'Mecha/Gurab.html',
    modes: single(6, 4, [W('ihg', 'Cannoni al plasma IHG', 3, 1, 4), W('chele', 'Chele', 3, 1, 1, { pierce: true })], true),
  },
  malar: {
    name: 'Malar Power Armor', short: 'MAL', faction: 'invid', cost: 2, hp: 2, kind: 'invid',
    traits: ['rigenera'], src: SRC + 'Mecha/Malar.html',
    modes: single(4, 4, [W('cannone', 'Cannone al plasma', 2, 1, 2)], true),
  },
  gamo: {
    name: 'Gamo Pincer Command', short: 'GAM', faction: 'invid', cost: 5, hp: 6, kind: 'invid',
    traits: ['rigenera', 'comando'], src: SRC + 'Mecha/Gamo.html',
    modes: single(6, 4, [W('cannoni', 'Cannoni al plasma', 3, 1, 4), W('chele', 'Chele', 4, 1, 1, { pierce: true })], true),
  },
  gosu: {
    name: 'Gosu Royal Command Battloid', short: 'GOS', faction: 'invid', cost: 6, hp: 6, kind: 'invid',
    ammo: { missili: 2 }, traits: ['rigenera'], src: SRC + 'Mecha/Gosu.html',
    modes: single(7, 5, [W('ihb1', 'Cannone al plasma IHB-1', 4, 1, 5, { pierce: true }), W('mixer', 'Missili Mixer', 4, 1, 4, { ammo: 'missili' })], true),
  },
};

// Comandante: effetto passivo per tutta la partita.
//   pc   -> +1 Protocultura per round
//   mov  -> +1 movimento a tutte le unità
//   dif  -> +1 difesa alle unità entro 3 esagoni dalla propria base
//   dado -> +1 dado alle unità entro 2 esagoni dalla propria base... (non usato)
// Asso: pilota leggendario assegnato a un'unità gratuita a inizio partita.
//   tutti: +1 dado in attacco, +1 PS. Bonus extra:
//   dif -> +1 difesa, mov -> +1 movimento, reroll -> ritira i dadi falliti (1 volta per turno), pv -> vale doppio
export const FACTIONS = {
  rdf: {
    name: 'Forze di Difesa Robotech (RDF)', era: 'Prima Guerra Robotech (Macross)', color: '#3b82f6', short: 'RDF',
    style: 'Versatile: Veritech trasformabili e Destroid robusti, con un\'artiglieria a lungo raggio devastante.',
    passive: { id: 'macross', name: 'SDF-1 Macross', text: 'La base ha 15 PS invece di 10.' },
    power: { id: 'minmay', name: 'Canzone di Minmay', text: 'Una volta per partita: le unità nemiche entro 3 esagoni da una tua unità non possono attaccare nel loro prossimo turno.' },
    units: ['vf1', 'tomahawk', 'defender', 'phalanx', 'spartan', 'monster'],
    commanders: [
      { id: 'gloval', name: 'Capitano Henry Gloval', effect: 'pc', text: '+1 Protocultura per round' },
      { id: 'hayes', name: 'Comandante Lisa Hayes', effect: 'mov', text: '+1 movimento a tutte le unità' },
    ],
    aces: [
      { id: 'fokker', name: 'Roy Fokker', unit: 'vf1', mode: 'battloid', bonus: 'reroll', text: 'Squadrone Skull: ritira i dadi falliti una volta per turno' },
      { id: 'hunter', name: 'Rick Hunter', unit: 'vf1', mode: 'caccia', bonus: 'dif', text: '+1 difesa' },
      { id: 'sterling', name: 'Max Sterling', unit: 'vf1', mode: 'guardian', bonus: 'mov', text: '+1 movimento' },
      { id: 'dixon', name: 'Ben Dixon', unit: 'spartan', mode: 'std', bonus: 'hp', text: '+1 PS extra' },
    ],
  },
  zentraedi: {
    name: 'Flotta Zentraedi', era: 'Prima Guerra Robotech (Macross)', color: '#ef4444', short: 'ZEN',
    style: 'Numerosi e veloci: sciami di battle pod economici, guidati da ufficiali e power armor d\'élite.',
    passive: { id: 'massa', name: 'Produzione di massa', text: '+1 Protocultura per round.' },
    power: { id: 'ondata', name: 'Ondata di battle pod', text: 'Una volta per partita: schiera gratis 3 Regult accanto alla tua base.' },
    units: ['regult', 'gluuhaug', 'serauhaug', 'del', 'glaug', 'qrau'],
    commanders: [
      { id: 'breetai', name: 'Comandante Breetai', effect: 'pc', text: '+1 Protocultura per round' },
      { id: 'azonia', name: 'Comandante Azonia', effect: 'mov', text: '+1 movimento a tutte le unità' },
    ],
    aces: [
      { id: 'miriya', name: 'Miriya Parino', unit: 'qrau', mode: 'std', bonus: 'dif', text: '+1 difesa' },
      { id: 'khyron', name: 'Khyron il Traditore', unit: 'glaug', mode: 'std', bonus: 'reroll', text: 'ritira i dadi falliti una volta per turno' },
      { id: 'grel', name: 'Grel', unit: 'glaug', mode: 'std', bonus: 'hp', text: '+1 PS extra' },
      { id: 'kamjin', name: 'Kamjin', unit: 'regult', mode: 'std', bonus: 'mov', text: '+1 movimento' },
    ],
  },
  southern: {
    name: 'Esercito della Croce del Sud', era: 'Seconda Guerra Robotech (Southern Cross)', color: '#f59e0b', short: 'ASC',
    style: 'Difensivo: fanteria corazzata, hover tank e artiglieria che sfruttano al meglio il terreno.',
    passive: { id: 'tactical', name: 'Tactical Corps', text: 'Le tue unità su rovine o foresta hanno +1 difesa aggiuntiva.' },
    power: { id: 'atac', name: 'Assalto ATAC', text: 'Una volta per partita: per questo turno tutte le tue unità tirano +1 dado in attacco.' },
    units: ['vht', 'logan', 'agacs', 'salamander', 'golem', 'triton'],
    commanders: [
      { id: 'leonard', name: 'Generale Anatole Leonard', effect: 'pc', text: '+1 Protocultura per round' },
      { id: 'emerson', name: 'Generale Rolf Emerson', effect: 'dif', text: '+1 difesa alle unità entro 3 esagoni dalla base' },
    ],
    aces: [
      { id: 'dana', name: 'Dana Sterling', unit: 'vht', mode: 'battloid', bonus: 'reroll', text: '15ª ATAC: ritira i dadi falliti una volta per turno' },
      { id: 'bowie', name: 'Bowie Grant', unit: 'vht', mode: 'carro', bonus: 'hp', text: '+1 PS extra' },
      { id: 'marie', name: 'Marie Crystal', unit: 'logan', mode: 'caccia', bonus: 'dif', text: 'Black Lions: +1 difesa' },
      { id: 'sean', name: 'Sean Phillips', unit: 'vht', mode: 'carro', bonus: 'mov', text: '+1 movimento' },
    ],
  },
  masters: {
    name: 'Maestri di Robotech', era: 'Seconda Guerra Robotech (Southern Cross)', color: '#a855f7', short: 'MAE',
    style: 'Élite: Bioroidi su skysled antigravità, tutti volanti, pochi ma molto resistenti.',
    passive: { id: 'musica', name: 'Musica Cosmica', text: 'I tuoi Bioroidi tirano +1 dado negli attacchi in mischia.' },
    power: { id: 'psionica', name: 'Rete psionica', text: 'Una volta per partita: fino al tuo prossimo turno tutte le tue unità hanno +1 difesa.' },
    units: ['bio_blu', 'bio_verde', 'bio_rosso', 'bio_scout', 'bio_invid', 'drone'],
    commanders: [
      { id: 'shaizan', name: 'Maestro Shaizan', effect: 'pc', text: '+1 Protocultura per round' },
      { id: 'dag', name: 'Maestro Dag', effect: 'dif', text: '+1 difesa alle unità entro 3 esagoni dalla base' },
    ],
    aces: [
      { id: 'zor', name: 'Zor Prime', unit: 'bio_rosso', mode: 'std', bonus: 'reroll', text: 'ritira i dadi falliti una volta per turno' },
      { id: 'triumvirato', name: 'Triumvirato clone', unit: 'bio_invid', mode: 'std', bonus: 'hp', text: '+1 PS extra' },
      { id: 'clone_guardia', name: 'Guardia clone', unit: 'bio_verde', mode: 'std', bonus: 'dif', text: '+1 difesa' },
      { id: 'clone_scout', name: 'Esploratore clone', unit: 'bio_scout', mode: 'std', bonus: 'mov', text: '+1 movimento' },
    ],
  },
  ref: {
    name: 'Forza di Spedizione Robotech (REF)', era: 'Terza Guerra Robotech (New Generation)', color: '#10b981', short: 'REF',
    style: 'Tecnologica: Veritech Alpha e Beta, Cyclone rapidi e artiglieria sincro dalla flotta.',
    passive: { id: 'shadow', name: 'Tecnologia Shadow', text: 'Gli attacchi contro le tue unità da 4 o più esagoni tirano 1 dado in meno.' },
    power: { id: 'orbitale', name: 'Bombardamento dalla SDF-3', text: 'Una volta per partita: attacco da 6 dadi perforanti contro qualunque bersaglio sulla mappa.' },
    units: ['alpha', 'beta', 'cougar', 'tiger', 'cyclone', 'synchro'],
    commanders: [
      { id: 'reinhardt', name: 'Generale Reinhardt', effect: 'pc', text: '+1 Protocultura per round' },
      { id: 'wolfe', name: 'Colonnello Jonathan Wolfe', effect: 'mov', text: '+1 movimento a tutte le unità' },
    ],
    aces: [
      { id: 'scott', name: 'Scott Bernard', unit: 'alpha', mode: 'battloid', bonus: 'reroll', text: 'Mars Division: ritira i dadi falliti una volta per turno' },
      { id: 'rook', name: 'Rook Bartley', unit: 'cyclone', mode: 'moto', bonus: 'mov', text: '+1 movimento' },
      { id: 'lancer', name: 'Lancer', unit: 'alpha', mode: 'caccia', bonus: 'dif', text: '+1 difesa' },
      { id: 'lunk', name: 'Lunk', unit: 'cougar', mode: 'std', bonus: 'hp', text: '+1 PS extra' },
    ],
  },
  invid: {
    name: 'Regime Invid', era: 'Terza Guerra Robotech (New Generation)', color: '#84cc16', short: 'INV',
    style: 'Sciame: tutti volanti, si rigenerano sui Pozzi di Protocultura e prosperano controllandoli.',
    passive: { id: 'alveare', name: 'Alveare', text: 'Le tue unità si rigenerano (+1 PS) a inizio turno se sono su un Pozzo.' },
    power: { id: 'sciame', name: 'Sciame della Regina', text: 'Una volta per partita: tutte le tue unità recuperano 2 PS.' },
    units: ['iigaa', 'gurab', 'shock', 'malar', 'gamo', 'gosu'],
    commanders: [
      { id: 'regis', name: 'Regis, la Regina Madre', effect: 'pc', text: '+1 Protocultura per round' },
      { id: 'ariel', name: 'Ariel (Simulagente)', effect: 'mov', text: '+1 movimento a tutte le unità' },
    ],
    aces: [
      { id: 'corg', name: 'Principe Corg', unit: 'gosu', mode: 'std', bonus: 'reroll', text: 'ritira i dadi falliti una volta per turno' },
      { id: 'sera', name: 'Principessa Sera', unit: 'gosu', mode: 'std', bonus: 'dif', text: '+1 difesa' },
      { id: 'obs', name: 'Comandante Invid', unit: 'gamo', mode: 'std', bonus: 'hp', text: '+1 PS extra' },
      { id: 'iigaa_ace', name: 'Esploratore dell\'Alveare', unit: 'iigaa', mode: 'std', bonus: 'mov', text: '+1 movimento' },
    ],
  },
};

export const FACTION_IDS = Object.keys(FACTIONS);

export const TERRAIN = {
  pianura: { name: 'Pianura', cost: 1, cover: 0 },
  rovine: { name: 'Rovine urbane', cost: 2, cover: 1 },
  foresta: { name: 'Foresta', cost: 2, cover: 1 },
  montagna: { name: 'Montagna', cost: 3, cover: 2 },
  acqua: { name: 'Acqua', cost: null, cover: 0 },
  pozzo: { name: 'Pozzo di Protocultura', cost: 1, cover: 0 },
  matrice: { name: 'Matrice di Protocultura', cost: 1, cover: 0 },
  base: { name: 'Base', cost: 1, cover: 1 },
};

export const RULES = {
  cols: 17, rows: 13,
  startPC: 16, baseIncome: 3, wellIncome: 1, matrixIncome: 2,
  wellVP: 1, matrixVP: 2, killVP: 1, aceKillVP: 2, baseKillVP: 5,
  victoryVP: 15, maxRounds: 10,
  baseHP: 10, baseDef: 3, deployRange: 2,
  aceDice: 1, aceHP: 1,
};
