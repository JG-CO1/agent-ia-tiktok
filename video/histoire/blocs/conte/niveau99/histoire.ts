/**
 * NIVEAU 99 — LE TEMPS des vidéos (film et Short n°1). PUR. FICHIER ÉCRIT PAR `python3 scripts/serie/temps_niveau99.py` : ne pas le modifier à la main.
 * [passage, lieu, scène, mot] dans l'ordre du récit. Les mêmes noms désignent les mêmes gestes dans les deux vidéos.
 * REPERES : instants nommés [scène, mot] ; un geste s'écrit UNE fois, sur ces noms, et joue juste dans le film comme dans le Short (`r(d, "frappe")` dans temps.ts).
 */
import type { Temps } from "../atelier/longue";

export const TEMPS_FILM = [
  ["ouverture", "maison", 0, 0], // « Mon frère, il… »
  ["ville", "rue", 1, 0], // « Dans ma ville,… »
  ["regle", "borne", 1, 16], // « Pour monter, tu… »
  ["cent", "borne", 1, 49], // « Des vrais souvenirs,… »
  ["boulanger", "rue", 1, 88], // « Le boulanger, il… »
  ["voisine", "rue", 1, 110], // « Ma voisine, niveau… »
  ["vide", "rue", 1, 138], // « Plus t'es fort,… »
  ["zero", "rue", 1, 164], // « J'ai onze ans,… »
  ["poing", "maison", 1, 190], // « Tous les soirs,… »
  ["doree", "maison", 1, 204], // « Un soir, il… »
  ["pates", "maison", 1, 245], // « Hier soir. On… »
  ["manteau", "maison", 1, 285], // « Un long manteau… »
  ["quatre", "maison", 1, 314], // « Une seconde. Mon… »
  ["pleure", "maison", 1, 362], // « Et là, le… »
  ["lendemain", "rue", 1, 426], // « Le lendemain, toute… »
  ["premier", "borne", 1, 475], // « Alors j'suis allé… »
  ["pluie", "borne", 1, 500], // « Un jour de… »
  ["non", "borne", 1, 527], // « Non ! Pas… »
  ["mur", "borne", 1, 534], // « J'ai serré le… »
  ["photo", "maison", 1, 553], // « J'suis rentré, j'ai… »
  ["neuf", "borne", 2, 0], // « Pour battre un… »
  ["tour", "bako", 2, 53], // « La tour, elle… »
  ["coups", "bako", 2, 75], // « Il a tapé.… »
  ["compris", "bako", 2, 103], // « Il avait des… »
  ["chute", "bako", 2, 151], // « Il a tapé. Le… »
  ["peur", "bako", 2, 190], // « Il s'est assis.… »
  ["mere", "maison", 3, 0], // « Ce matin, une… »
  ["encore", "borne", 3, 15], // « J'suis niveau 41.… »
  ["quarante", "etages", 3, 35], // « Deuxième étage. Niveau… »
  ["soixante", "etages", 3, 83], // « Troisième étage. Niveau… »
  ["qui", "etages", 3, 149], // « J'avais gagné. J'allais… »
  ["grand", "etages", 3, 170], // « Sur ma photo,… »
  ["porte", "sommet", 3, 182], // « Niveau 97. Il… »
  ["reponse", "sommet", 4, 0], // « Et ma bouche,… »
  ["bille", "sommet", 4, 10], // « Il a ouvert… »
  ["frapper", "sommet", 4, 79], // « J'avais 97 niveaux… »
  ["donner", "sommet", 4, 146], // « Alors j'ai ouvert… »
  ["tous", "sommet", 4, 178], // « Derrière moi, la… »
  ["lou", "sommet", 4, 217], // « À zéro, y'avait… »
  ["lit", "sommet", 4, 250], // « Il m'a rendu… »
  ["paspret", "sommet", 4, 293], // « Mon frère, il… »
  ["depuis", "rue", 4, 324], // « Depuis, dans ma… »
  ["reponds", "rue", 4, 348], // « Et moi, tous… »
  ["centun", "borne", 4, 367], // « Sauf que cette… »
] as const satisfies Temps;

export const TEMPS_EP1 = [
  ["ouverture", "maison", 0, 0], // « Mon frère était… »
  ["regle", "borne", 1, 0], // « Dans ma ville,… »
  ["boulanger", "rue", 2, 0], // « Le boulanger, il… »
  ["vide", "rue", 3, 0], // « Moi, j'suis niveau… »
  ["poing", "maison", 4, 0], // « Mon frère, il… »
  ["pates", "maison", 5, 0], // « Hier soir.… »
  ["manteau", "maison", 6, 0], // « Un manteau gris.… »
  ["quatre", "maison", 7, 0], // « Une seconde :… »
  ["pleure", "maison", 8, 0], // « Et là, il… »
  ["premier", "borne", 9, 0], // « Alors j'suis allé… »
  ["pluie", "borne", 9, 11], // « Un jour de… »
  ["non", "borne", 9, 23], // « Plus un.… »
  ["mur", "borne", 10, 0], // « J'ai serré le… »
  ["photo", "maison", 11, 0], // « J'suis rentré. J'ai… »
  ["toi", "maison", 12, 0], // « Toi, t'étais là.… »
] as const satisfies Temps;

export const REPERES_FILM = {
  sonne: [0, 13],
  n99: [0, 26],
  eclair: [0, 27],
  zero0: [0, 35],
  main: [1, 26],
  sort: [1, 37],
  plus1: [1, 47],
  cent100: [1, 54],
  dore: [1, 58],
  tedonne: [1, 74],
  descends: [1, 79],
  four: [1, 96],
  pain: [1, 108],
  voiture: [1, 114],
  bonjour: [1, 123],
  prenom: [1, 132],
  videmot: [1, 141],
  sauvegarde: [1, 155],
  oublier: [1, 162],
  ecole: [1, 175],
  minus: [1, 183],
  tend: [1, 193],
  pret: [1, 198],
  ne: [1, 202],
  montre: [1, 206],
  rendfort: [1, 222],
  aperdu: [1, 240],
  toc1: [1, 251],
  toc2: [1, 252],
  toc3: [1, 253],
  eteint: [1, 254],
  avoirpeur: [1, 275],
  souslatable: [1, 277],
  gris: [1, 287],
  echarpe: [1, 293],
  petite: [1, 299],
  vu99: [1, 303],
  tienne: [1, 303],
  auraspas: [1, 311],
  un: [1, 314],
  frappe: [1, 317],
  deux: [1, 319],
  bouge: [1, 323],
  trois: [1, 325],
  prend: [1, 329],
  quatre4: [1, 333],
  referme: [1, 334],
  clignote: [1, 348],
  mort: [1, 354],
  debout: [1, 356],
  baisse: [1, 366],
  vu: [1, 368],
  tendmain: [1, 371],
  ferme: [1, 378],
  rouvert: [1, 383],
  larme: [1, 389],
  cestquoi: [1, 391],
  joue: [1, 395],
  part: [1, 406],
  toucher: [1, 424],
  quivient: [1, 440],
  pieds: [1, 445],
  g20: [1, 458],
  g40: [1, 459],
  g60: [1, 460],
  pose: [1, 481],
  sortie: [1, 485],
  arrive: [1, 507],
  poingpluie: [1, 512],
  premierefois: [1, 524],
  plusun: [1, 532],
  serre: [1, 534],
  craque: [1, 541],
  n1: [1, 541],
  faitpeur: [1, 550],
  prisphoto: [1, 555],
  poingvide: [1, 562],
  pret1: [1, 565],
  pret2: [1, 567],
  comment: [1, 569],
  appelle: [1, 519],
  jours: [2, 12],
  neuf9: [2, 18],
  velo: [2, 19],
  mamie: [2, 24],
  maman: [2, 29],
  endort: [2, 35],
  chaque: [2, 36],
  besoin: [2, 46],
  commence: [2, 47],
  n41: [3, 17],
  compteplus: [3, 18],
  pose41: [3, 23],
  plus41a: [3, 29],
  plus41b: [3, 31],
  plus41c: [3, 33],
  allumee: [4, 374],
  personne: [4, 377],
  affiche: [4, 380],
  existepas: [4, 387],
  abonne: [1, 153],
  geants: [1, 9],
  tonniveau: [1, 13],
  saitplus: [1, 101],
  aimait: [1, 107],
  matins: [1, 120],
  nom: [1, 137],
  retiens: [1, 144],
  parceque: [1, 157],
  rien0: [1, 169],
  arrivepas: [1, 172],
  frere: [1, 180],
  paspareil: [1, 186],
  demande: [1, 437],
  gardiens: [1, 455],
  oubliepetit: [1, 461],
  marrant: [1, 464],
  ici: [1, 468],
  unparun: [4, 333],
  voisinefin: [4, 336],
  appelle4: [4, 342],
  prenom4: [4, 136],
  tends4: [4, 353],
  ettoi: [4, 359],
  repondre: [4, 366],
  btouche: [2, 56],
  bpanneau: [2, 59],
  bbako: [2, 61],
  bvingt: [2, 63],
  bjamais: [2, 64],
  bneuf: [2, 68],
  benvoient: [2, 70],
  bfinenvoient: [2, 74],
  bcoup1: [2, 77],
  bvole: [2, 79],
  bmur: [2, 82],
  breleve: [2, 83],
  bcoup2: [2, 88],
  bdansmatete: [2, 89],
  bentendu: [2, 94],
  bregarde: [2, 98],
  bperdu: [2, 102],
  bbosses: [2, 106],
  bcognait: [2, 108],
  bcogne: [2, 110],
  btout: [2, 112],
  bfichait: [2, 116],
  bjaicompris: [2, 117],
  bcompris2: [2, 119],
  bdonne: [2, 122],
  bpremiere: [2, 124],
  bchute1: [2, 125],
  bsavait: [2, 126],
  btomber: [2, 133],
  balors: [2, 134],
  bcouru: [2, 136],
  bbord: [2, 138],
  bfissure: [2, 139],
  bfissure2: [2, 144],
  bvasy: [2, 145],
  btapeplus: [2, 147],
  bfort: [2, 149],
  btape: [2, 151],
  btape2: [2, 153],
  bsol: [2, 154],
  bouvert: [2, 157],
  bdansses: [2, 160],
  byeux: [2, 163],
  bjaivu: [2, 164],
  bcomprenait: [2, 168],
  bjaurais: [2, 169],
  blaisser: [2, 172],
  bluiai: [2, 173],
  battrape: [2, 175],
  bmain: [2, 177],
  bpourquoi: [2, 178],
  bfaisca: [2, 182],
  bjsaispas: [2, 183],
  bquelquun: [2, 187],
  bappris: [2, 189],
  bassis: [2, 192],
  bsesmains: [2, 197],
  btremblaient: [2, 198],
  btremblent: [2, 199],
  bpremierefois: [2, 200],
  bpeur: [2, 210],
  btusais: [2, 211],
  bcommetoi: [2, 219],
  btoi: [2, 220],
  btoutpetit: [2, 221],
  bpetit: [2, 222],
  bvenger: [2, 225],
  bfinvenger: [2, 226],
  bqui: [2, 227],
  bfinqui: [2, 228],
  bsonpetit: [2, 229],
  bfrere: [2, 231],
} as const satisfies Record<string, readonly [number, number]>;
export const REPERES_EP1 = {
  sonne: [0, 5],
  n99: [0, 13],
  eclair: [0, 14],
  main: [1, 6],
  sort: [1, 9],
  plus1: [1, 12],
  four: [2, 4],
  pain: [2, 16],
  oublier: [3, 4],
  tend: [4, 8],
  pret: [4, 13],
  ne: [4, 17],
  toc1: [5, 2],
  toc2: [5, 3],
  toc3: [5, 4],
  souslatable: [5, 5],
  gris: [6, 1],
  echarpe: [6, 3],
  petite: [6, 6],
  vu99: [6, 10],
  un: [7, 0],
  frappe: [7, 4],
  deux: [7, 6],
  bouge: [7, 10],
  trois: [7, 12],
  prend: [7, 16],
  quatre4: [7, 20],
  referme: [7, 22],
  clignote: [7, 24],
  mort: [7, 24],
  debout: [7, 25],
  baisse: [8, 0],
  vu: [8, 4],
  tendmain: [8, 5],
  larme: [8, 16],
  joue: [8, 18],
  part: [8, 23],
  pose: [9, 6],
  sortie: [9, 9],
  arrive: [9, 15],
  poingpluie: [9, 21],
  plusun: [9, 23],
  serre: [10, 0],
  craque: [10, 6],
  n1: [10, 8],
  prisphoto: [11, 2],
  poingvide: [11, 6],
  pret1: [11, 10],
  pret2: [11, 12],
  comment: [11, 14],
  la: [12, 0],
  ecris: [12, 3],
  lefilm: [12, 4],
  abonne: [12, 11],
  saitplus: [2, 9],
  aimait: [2, 15],
  arrivepas: [3, 4],
} as const satisfies Record<string, readonly [number, number]>;
export type Passage = (typeof TEMPS_FILM)[number][0] | (typeof TEMPS_EP1)[number][0];
export type Repere = keyof typeof REPERES_FILM | keyof typeof REPERES_EP1;
