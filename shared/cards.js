// Dati per le carte: immagini, schede tecniche e descrizioni.
// Le immagini NON sono copiate nel progetto: vengono caricate dal Robotech Reference Guide
// al momento della visualizzazione, con link alla scheda originale.
// Le schede tecniche (altezza, peso, velocità, equipaggio) vengono dalle stesse pagine;
// i campi che il sito lascia vuoti non sono mostrati.

export const IMG_BASE = 'https://www.robotech-reference-guide.org/images/';
export const SOURCE_NAME = 'Robotech Reference Guide';

// img: immagine principale; modes: immagine per modalità (Veritech)
export const UNIT_CARDS = {
  vf1: {
    img: 'vf-1af.jpg', modes: { caccia: 'vf-1af.jpg', guardian: 'guardsde.jpg', battloid: 'vert-run.jpg' },
    role: 'Caccia trasformabile ognitempo', specs: { Velocità: 'Mach 2,71 (caccia), 160 km/h (Battloid)', Equipaggio: '1 (2 sul VF-1D)' },
    lore: 'Il primo Veritech della storia, costruito con la tecnologia della SDF-1. Lo Squadrone Skull lo rese leggendario durante la Prima Guerra Robotech.',
  },
  tomahawk: {
    img: 'tomah.jpg', role: 'Destroid da battaglia principale',
    specs: { Altezza: '12,7 m', Peso: '28 t', Velocità: '48 km/h', Equipaggio: '2' },
    lore: 'Due cannoni a elettroni, lanciamissili Rapier e Stinger e due gun cluster: il Tomahawk è una fortezza ambulante della RDF.',
  },
  defender: {
    img: 'defend.gif', role: 'Destroid antiaereo',
    specs: { Altezza: '10,7 m', Peso: '21,7 t', Velocità: '54 km/h', Equipaggio: '2' },
    lore: 'Due autocannoni binati da 78 mm con 12 km di gittata: difende basi e retrovie dagli attacchi aerei Zentraedi.',
  },
  phalanx: {
    img: 'phalanx.gif', role: 'Destroid lanciamissili pesante',
    specs: { Altezza: '12,7 m', Peso: '22,2 t (47,2 t carico)', Velocità: '72 km/h', Equipaggio: '1-2' },
    lore: 'Due contenitori da 22 missili Derringer con 70 km di gittata. Spara da 20-100 km dietro la linea del fronte.',
  },
  spartan: {
    img: 'spart.gif', role: 'Destroid da battaglia veloce',
    specs: { Altezza: '11,3 m', Peso: '29,4 t', Velocità: '61 km/h', Equipaggio: '1' },
    lore: 'Più agile del Tomahawk, famoso per il corpo a corpo: i suoi pugni corazzati sfondano un Regult.',
  },
  monster: {
    img: 'Mac-2.gif', role: 'Destroid di artiglieria pesante',
    specs: { Altezza: '22,5 m', Peso: '243,3 t', Velocità: '41 km/h', Equipaggio: '3' },
    lore: 'Quattro cannoni da 406 mm con oltre 20 km di gittata. Il più grande Destroid mai costruito, soprannominato "Heavy Howard".',
  },
  regult: {
    img: 'pod.gif', role: 'Battle pod tattico',
    specs: { Altezza: '17,4 m', Peso: '37 t', Velocità: '282 km/h', Equipaggio: '1' },
    lore: 'Prodotto in miliardi di esemplari nelle fabbriche automatiche tiroliane: è la spina dorsale delle armate Zentraedi.',
  },
  gluuhaug: {
    img: 'zen_lap.jpg', role: 'Battle pod di artiglieria leggera',
    specs: { Altezza: '18,7 m', Peso: '39,6 t', Velocità: '144 km/h (carico)', Equipaggio: '1' },
    lore: 'Sostituisce i laser con due lanciatori da 24 missili. Uno ogni dieci pod in ogni squadrone.',
  },
  serauhaug: {
    img: 'zen_hap.jpg', role: 'Battle pod di artiglieria pesante',
    specs: { Altezza: '20,3 m', Peso: '41 t', Velocità: '128 km/h (carico)', Equipaggio: '1' },
    lore: 'Porta due enormi missili Moloch per colpire bersagli corazzati e fortificazioni.',
  },
  del: {
    img: 'ba-pod.jpg', role: 'Battle pod da ricognizione',
    specs: { Altezza: '18,2 m', Peso: '39,8 t', Velocità: '225 km/h', Equipaggio: '1' },
    lore: 'Disarmato: al posto delle armi ha un pacchetto di sensori che guida il fuoco degli altri pod.',
  },
  glaug: {
    img: 'offcrpod.jpg', role: 'Battle pod da comando',
    specs: { Altezza: '18,1 m', Peso: '41,2 t', Velocità: '281 km/h', Equipaggio: '1' },
    lore: 'Assegnato agli ufficiali Zentraedi: cannone a particelle dorsale da 27 MJ e missili Maggot. Guida le ondate di Regult.',
  },
  qrau: {
    img: 'ba-que.jpg', role: 'Power armor tattica',
    specs: { Equipaggio: '1' },
    lore: 'La power armor delle unità d\'élite femminili Zentraedi: fino a 126 micromissili e un controllo d\'assetto senza rivali.',
  },
  vht: {
    img: null, role: 'Hover tank trasformabile',
    specs: { Equipaggio: '1' },
    lore: 'Il carro armato Veritech della 15ª ATAC: carro, Guardian o Battloid a seconda della battaglia.',
  },
  logan: {
    img: 'logan_top.jpg', role: 'Caccia aerospaziale trasformabile',
    specs: { Velocità: 'Mach 1,5 (caccia), 64 km/h (Battloid)', Equipaggio: '1' },
    lore: 'Veritech a due forme della Croce del Sud, con cannone ionico nel muso e ali che fanno da scudo in Battloid.',
  },
  agacs: {
    img: 'AuroranModes_ta784p46.jpg', role: 'Veritech elicottero',
    specs: { Equipaggio: '1' },
    lore: 'L\'Auroran combina velocità da caccia e capacità di volo stazionario: supporto ravvicinato per le truppe a terra.',
  },
  salamander: {
    img: 'tc_o_battloids.jpg', role: 'Robot da battaglia principale',
    specs: { Altezza: '6,1 m', Peso: '14 t', Velocità: '128 km/h', Equipaggio: '1' },
    lore: 'Il Battloid standard del Tactical Corps, con jet di salto e granate Tarantula per pattuglia e combattimento.',
  },
  golem: {
    img: 'gmprobot1.jpg', role: 'Robot da polizia militare a intelligenza artificiale',
    specs: { Altezza: '4,9 m', Peso: '7,3 t', Velocità: '72 km/h', Equipaggio: 'nessuno (IA)' },
    lore: 'Robot della Polizia Militare Globale (GMP) guidato da un\'IA, spesso accompagnato da operatori sul campo.',
  },
  triton: {
    img: null, role: 'Power armor tattica (Marsh Division)',
    specs: { Equipaggio: '1' },
    lore: 'Armatura potenziata della divisione paludi del Tactical Corps. Scheda ancora in sviluppo sul sito.',
  },
  bio_blu: {
    img: 'bioroids1.jpg', role: 'Bioroide da combattimento standard',
    specs: { Altezza: '7 m', Peso: '11,1 t', Velocità: '95 km/h', Equipaggio: '1 (clone)' },
    lore: 'Prodotto in serie dai Maestri, pilotato da guerrieri clone e trasportato in battaglia su skysled antigravità.',
  },
  bio_verde: {
    img: 'green_bioroids.jpg', role: 'Bioroide di guardia',
    specs: { Altezza: '7 m', Peso: '12 t', Velocità: '95 km/h', Equipaggio: '1 (clone)' },
    lore: 'Corazzato meglio del modello blu, scorta gli ufficiali clone sul campo di battaglia.',
  },
  bio_rosso: {
    img: 'red_bioroid.jpg', role: 'Bioroide da comando',
    specs: { Altezza: '7 m', Peso: '12 t', Velocità: '95 km/h', Equipaggio: '1 (clone)' },
    lore: 'Il miglior Bioroide da combattimento: guida le formazioni ed è temuto da ogni pilota della Croce del Sud.',
  },
  bio_scout: {
    img: 'bioroid_1gen.jpg', role: 'Bioroide esploratore',
    specs: { Altezza: '7 m', Peso: '11,1 t', Velocità: '95 km/h', Equipaggio: '1 (clone)' },
    lore: 'Sensori con oltre 45 km di portata: osserva il campo e protegge il comandante della battaglia.',
  },
  bio_invid: {
    img: 'bioroid_2gen.jpg', role: 'Bioroide d\'assalto (Invid Fighter)',
    specs: { Altezza: '7 m', Peso: '12,5 t', Velocità: '95 km/h', Equipaggio: '1 (clone)' },
    lore: 'Il "Lotus" dei triumvirati clone: un legame psionico coordina i tre piloti come una sola mente.',
  },
  drone: {
    img: 'tirsearchlight.jpg', role: 'Drone di sorveglianza',
    specs: { Equipaggio: 'nessuno' },
    lore: 'Drone tiroliano senza pilota che illumina e sorveglia il territorio per i Maestri.',
  },
  alpha: {
    img: 'vaf-6jic.gif', modes: { caccia: 'vaf-6jic.gif', guardian: 'vaf-6jic.gif', battloid: 'alpha_details.jpg' },
    role: 'Veritech da combattimento', specs: { Velocità: 'Mach 2,5 (caccia), 140 km/h (Battloid)', Equipaggio: '1' },
    lore: 'Il caccia simbolo della REF: 60 missili Hammerhead e la possibilità di agganciarsi al Beta per formare il Legioss.',
  },
  beta: {
    img: 'beta_fighter.jpg', modes: { caccia: 'beta_fighter.jpg', battloid: 'betabatt.gif' },
    role: 'Veritech d\'attacco pesante', specs: { Altezza: '13,7 m (Battloid)', Peso: '29,5 t', Velocità: 'Mach 1,8 (caccia), 128 km/h (Battloid)', Equipaggio: '1' },
    lore: 'Bombardiere trasformabile con un arsenale enorme: unito all\'Alpha diventa il Legioss.',
  },
  cougar: {
    img: 'cougar2.jpg', role: 'Destroid d\'attacco principale',
    specs: { Equipaggio: '1-2' },
    lore: 'Cannoni ionici tripli negli avambracci e decine di missili Hammerhead tra spalle e gambe.',
  },
  tiger: {
    img: 'tiger2.jpg', role: 'Destroid armi pesanti',
    specs: { Equipaggio: '2' },
    lore: 'Due grossi cannoni nel torace: l\'artiglieria pesante dell\'esercito e dei marine della REF dal 2029.',
  },
  cyclone: {
    img: null, role: 'Moto trasformabile / armatura da combattimento',
    specs: { Equipaggio: '1' },
    lore: 'La moto Veritech che si indossa come armatura: l\'arma della resistenza di Scott Bernard contro gli Invid.',
  },
  synchro: {
    img: null, role: 'Cannone sincro semovente',
    specs: {},
    lore: 'Artiglieria a energia della REF capace di colpire bersagli pesanti a grande distanza.',
  },
  iigaa: {
    img: null, role: 'Mecha da ricognizione e assalto',
    specs: { Altezza: '2,5 m', Peso: '4,5 t', Velocità: '892 km/h (volo)', Equipaggio: '1' },
    lore: 'Il piccolo e veloce esploratore dell\'Alveare. Il suo occhio sensore è il punto debole.',
  },
  gurab: {
    img: null, role: 'Truppa d\'assalto',
    specs: { Altezza: '4,4 m', Peso: '10 t', Velocità: '482 km/h (volo)', Equipaggio: '1' },
    lore: 'Il "granchio" Invid: artigli corazzati per il corpo a corpo contro i mecha umani.',
  },
  shock: {
    img: null, role: 'Truppa d\'assalto armata',
    specs: { Altezza: '4,8 m', Peso: '11,5 t', Velocità: '482 km/h (volo)', Equipaggio: '1' },
    lore: 'La versione con due cannoni al plasma sul dorso che sparano "dischi di annientamento".',
  },
  malar: {
    img: null, role: 'Power armor Invid',
    specs: { Equipaggio: '1' },
    lore: 'Armatura potenziata leggera usata dai soldati Invid in forma umanoide.',
  },
  gamo: {
    img: null, role: 'Mecha da comando con chele',
    specs: { Equipaggio: '1' },
    lore: 'Comanda le squadre di Gurab sul campo e strappa i mecha nemici con le sue chele.',
  },
  gosu: {
    img: null, role: 'Battloid da comando reale',
    specs: { Altezza: '9,5 m', Peso: '24,2 t', Velocità: '1.162 km/h (volo)', Equipaggio: '1' },
    lore: 'Il mecha della famiglia reale Invid, pilotato da Corg e Sera: cannone al plasma e decine di missili.',
  },
};

// Descrizioni dei personaggi (dalla serie animata; il sito non ha schede dei personaggi)
export const CHARACTER_CARDS = {
  gloval: { title: 'Capitano della SDF-1', bio: 'Comandante veterano della SDF-1 Macross, guida la fortezza spaziale e la sua città durante la Prima Guerra Robotech.' },
  hayes: { title: 'Prima ufficiale di plancia', bio: 'Stratega brillante della SDF-1, coordina gli squadroni Veritech dal ponte di comando.' },
  fokker: { title: 'Leader dello Squadrone Skull', bio: 'Asso leggendario e mentore di Rick Hunter, pilota il VF-1S con il teschio sulla coda.' },
  hunter: { title: 'Pilota dello Squadrone Skull', bio: 'Ex pilota acrobatico diventato asso della RDF e, anni dopo, ammiraglio della REF.' },
  sterling: { title: 'Asso dello Squadrone Skull', bio: 'Il pilota più talentuoso della RDF: sconfigge e poi sposa l\'asso Zentraedi Miriya.' },
  dixon: { title: 'Pilota del Vermilion', bio: 'Compagno di squadra di Rick e Max, coraggioso e impulsivo.' },
  breetai: { title: 'Comandante della flotta', bio: 'Comandante Zentraedi della flotta che insegue la SDF-1; guerriero d\'onore che diventa alleato della Terra.' },
  azonia: { title: 'Comandante della flotta femminile', bio: 'Guida le forze Meltran e rivaleggia con Breetai nella caccia alla SDF-1.' },
  miriya: { title: 'Asso delle forze Meltran', bio: 'La migliore pilota Zentraedi, in power armor Quaedluun-Rau. Sposa Max Sterling.' },
  khyron: { title: 'Il Traditore', bio: 'Comandante Zentraedi brutale e imprevedibile, capo della flotta Botoru.' },
  grel: { title: 'Ufficiale di Khyron', bio: 'Fedele luogotenente di Khyron sul campo di battaglia.' },
  kamjin: { title: 'Guerriero Zentraedi', bio: 'Pilota aggressivo delle forze di terra Zentraedi.' },
  leonard: { title: 'Comandante supremo', bio: 'Generale intransigente dell\'Esercito della Croce del Sud durante la Seconda Guerra Robotech.' },
  emerson: { title: 'Generale della difesa', bio: 'Comandante saggio e tutore di Bowie Grant, sostiene la 15ª squadra ATAC.' },
  dana: { title: 'Comandante della 15ª ATAC', bio: 'Figlia di Max e Miriya, metà umana e metà Zentraedi; pilota di hover tank ribelle e geniale.' },
  bowie: { title: 'Pilota della 15ª ATAC', bio: 'Amico d\'infanzia di Dana e musicista, si innamora della principessa tiroliana Musica.' },
  marie: { title: 'Leader dei Black Lions', bio: 'Pilota di Logan della TASC, rivale e poi alleata di Dana.' },
  sean: { title: 'Pilota della 15ª ATAC', bio: 'Donnaiolo incallito e ottimo pilota, ex ufficiale degradato.' },
  shaizan: { title: 'Maestro di Robotech', bio: 'Uno dei tre Maestri che guidano la flotta tiroliana in cerca della Matrice di Protocultura.' },
  dag: { title: 'Maestro di Robotech', bio: 'Il più impetuoso dei tre Maestri.' },
  zor: { title: 'Pilota clone', bio: 'Clone di Zor, il creatore della Protocultura, inviato dai Maestri come pilota di Bioroide rosso.' },
  triumvirato: { title: 'Triumvirato di cloni', bio: 'Tre cloni legati psionicamente che combattono come una sola mente.' },
  clone_guardia: { title: 'Guardia clone', bio: 'Guerriero clone addestrato alla scorta degli ufficiali.' },
  clone_scout: { title: 'Esploratore clone', bio: 'Clone specializzato nella ricognizione del campo di battaglia.' },
  reinhardt: { title: 'Comandante della flotta REF', bio: 'Generale della Forza di Spedizione Robotech durante la campagna contro gli Invid.' },
  wolfe: { title: 'Comandante del Wolf Pack', bio: 'Colonnello carismatico della REF, leader dei Wolf Pack.' },
  scott: { title: 'Tenente della Mars Division', bio: 'Unico sopravvissuto del suo squadrone, guida un gruppo di resistenza verso Reflex Point.' },
  rook: { title: 'Ex capo dei Red Riders', bio: 'Motociclista ribelle e combattente esperta sul suo Cyclone.' },
  lancer: { title: 'Pilota della Mars Division', bio: 'Pilota di Alpha che vive sotto copertura come la cantante Yellow Dancer.' },
  lunk: { title: 'Veterano della REF', bio: 'Ex soldato dal cuore d\'oro, guida l\'APC del gruppo di Scott.' },
  regis: { title: 'Regina Madre Invid', bio: 'Sovrana degli Invid, cerca il Fiore della Vita sulla Terra da Reflex Point.' },
  ariel: { title: 'Simulagente', bio: 'Creatura Invid in forma umana, mandata a spiare la resistenza (Marlene).' },
  corg: { title: 'Principe Invid', bio: 'Figlio della Regina, guerriero spietato che pilota un Gosu.' },
  sera: { title: 'Principessa Invid', bio: 'Comandante delle forze Invid che finisce per dubitare della guerra dopo aver conosciuto Lancer.' },
  obs: { title: 'Comandante di campo', bio: 'Ufficiale Invid al comando delle squadre di Gurab.' },
  iigaa_ace: { title: 'Esploratore dell\'Alveare', bio: 'Pilota di Iigaa che pattuglia le colonie Invid.' },
};

export const imageUrl = (file) => (file ? IMG_BASE + file : null);
export function unitImage(type, mode) {
  const c = UNIT_CARDS[type];
  if (!c) return null;
  return imageUrl((mode && c.modes?.[mode]) || c.img);
}
