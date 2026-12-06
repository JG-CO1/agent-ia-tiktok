/**
 * Lieu « place » — repères communs (module SANS React ni three : utilisé par le décor, les personnages, les plans et les sons).
 *
 * Repère : origine au centre de la grande place ronde, +y = haut, NORD = -z (la ville s'éloigne vers le sud, +z, par la grande avenue).
 * Azimut en degrés : 0 = nord, 90 = est, 180 = sud, 270 = ouest. Un adulte (échelle 1) mesure ≈ 3 unités.
 *   - la place pavée (rayon 50) ; les DIX PANNEAUX sur un arc nord (rayon 42, de -34° à +34°, face au centre) ;
 *   - un anneau de façades cubiques (rayon de façade 57) avec ruelles, l'avenue sud (180°), la tour de l'horloge (48°), la boutique du commerçant (84°),
 *     « notre maison » (288°, façade ouest-nord-ouest, fenêtre éclairée et rideau) ; second anneau (77) puis quartiers en damier jusqu'à l'horizon.
 * Trois ambiances, même géométrie : « nuit » (scène 1 : nuit bleue), « heure » (scène 3 : 21 h, brume chaude des lampadaires), « aube » (fin : lever de soleil doux).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Point à l'azimut `az` (degrés) et au rayon `r` du centre. */
export const polaire = (az: number, r: number): V3 => [r * Math.sin((az * PI) / 180), 0, -r * Math.cos((az * PI) / 180)];
/** Lacet d'un objet posé en `p` dont le +z local regarde le centre. */
export const capCentre = (p: V3) => Math.atan2(-p[0], -p[2]);
/** Repère local d'un bâtiment : (lx, y, lz) → monde ; lz = 0 sur la façade, négatif vers l'intérieur du bâtiment. */
export const loc = (p: V3, ry: number) => (lx: number, y: number, lz: number): V3 => [p[0] + lx * Math.cos(ry) + lz * Math.sin(ry), y, p[2] - lx * Math.sin(ry) + lz * Math.cos(ry)];

export type Amb = "nuit" | "heure" | "aube";
/** Ambiance d'un instant (secours quand le plan n'en précise pas). */
export const ambDe = (T: number): Amb => (T < 60 ? "nuit" : T < 300 ? "heure" : "aube");

// ------------------------------------------------------------------ Géométrie
export const R_PLACE = 50;
export const R_SIGNES = 42;
export const R_FAC = 57; // façades du premier anneau
export const D_FAC = 12;
export const R_FAC2 = 77; // façades du second anneau
export const NB_SLOT = 30; // 12° par bâtiment du premier anneau
export const SLOT_AZ = (k: number) => k * 12;
export const K_AVENUE = 15; // 180°
export const K_TOUR = 4; // 48°
export const K_BOUT = 7; // 84°
export const K_MAISON = 24; // 288°
export const K_RUELLES = [12, 20]; // 144° et 240°

/** Les dix panneaux : position au sol, lacet (face au centre), dimensions. */
export const REGLES = [
  "NE JAMAIS FERMER UNE PORTE À CLÉ",
  "NE JAMAIS RÉPONDRE À SON NOM APRÈS 21 H",
  "NE JAMAIS JETER UN VERRE CASSÉ",
  "NE JAMAIS S'ASSEOIR DEVANT UNE PLACE VIDE",
  "NE JAMAIS PRENDRE LE DERNIER TRAIN",
  "NE JAMAIS CHANTER UNE CHANSON INACHEVÉE",
  "NE JAMAIS PEINDRE UN MUR EN BLANC",
  "NE JAMAIS DONNER SON OMBRE",
  "NE JAMAIS LAISSER UNE LUMIÈRE DANS UNE MAISON VIDE",
  "NE JAMAIS OUBLIER SON ANNIVERSAIRE",
];
export const SIGNE = { w: 4.7, h: 6.6, y0: 2.1 };
export const SIGNES = REGLES.map((texte, k) => {
  const az = -34.2 + 7.6 * k;
  const p = polaire(az, R_SIGNES);
  return { k, az, p, ry: capCentre(p), texte };
});

/** Tour de l'horloge (façade vers le centre, cadran à `y` sur la face avant). */
const pTour = polaire(SLOT_AZ(K_TOUR), R_FAC);
export const TOUR = { p: pTour, ry: capCentre(pTour), w: 13, d: 13, h: 29, cadranY: 33.5, cadranR: 4.6, L: loc(pTour, capCentre(pTour)) };
/** Boutique du commerçant (auvent rayé, étal, rideau de fer). */
const pBout = polaire(SLOT_AZ(K_BOUT), R_FAC);
export const BOUT = { p: pBout, ry: capCentre(pBout), w: 14.5, d: 11, h: 8.5, L: loc(pBout, capCentre(pBout)) };
/** « Notre maison » : façade vers le centre, fenêtre éclairée (à gauche vue de la place) avec rideau, porte à droite. */
const pMaison = polaire(SLOT_AZ(K_MAISON), R_FAC);
export const MAISON = { p: pMaison, ry: capCentre(pMaison), w: 15, d: 13, h: 7.6, L: loc(pMaison, capCentre(pMaison)), fenX: -3.4, fenY0: 1.7, fenY1: 5.5, fenHW: 2.0, porteX: 4.1, porteHW: 1.4, porteH: 4.4, sol: 0.3 };

/** Lampadaires : pied, type. Les têtes sont à 7,6 u. */
export type Lampe = { p: V3; type: "arc" | "interieur" | "avenue" | "anneau" | "ruelle" };
export const H_LAMPE = 7.6;
export const LAMPES: Lampe[] = (() => {
  const l: Lampe[] = [];
  for (let k = 0; k < 16; k++) l.push({ p: polaire(k * 22.5 + 11.25, 47.5), type: "arc" });
  for (let k = 0; k < 6; k++) l.push({ p: polaire(100 + k * 32, 30), type: "interieur" });
  for (let k = 0; k < 14; k++) {
    const z = 62 + k * 17;
    l.push({ p: [-8.2, 0, z], type: "avenue" });
    l.push({ p: [8.2, 0, z + 8], type: "avenue" });
  }
  for (let k = 0; k < 18; k++) l.push({ p: polaire(k * 20 + 7, 72.5), type: "anneau" });
  for (const k of K_RUELLES) for (let j = 0; j < 3; j++) l.push({ p: polaire(SLOT_AZ(k) + (j % 2 ? 1.6 : -1.6), 64 + j * 11), type: "ruelle" });
  return l;
})();

/** Table du carnet rouge (plan de coupe de la scène 1) : loin de tout, hors de portée du décor de la place. */
export const CARNET_P: V3 = [600, 0, 600];

// ------------------------------------------------------------------ Narrateur et figurants (positions repères)
/** Scène 1 : le narrateur traverse la place puis s'arrête devant les panneaux. */
export const NAR_ARRIVEE: V3 = [0, 0, 12];
export const NAR_PANNEAUX: V3 = [0, 0, -5];
/** Scène 3 : conversation avec le commerçant devant la boutique. */
export const NAR_CONV: V3 = [43, 0, -8.5];
export const MAR_CONV: V3 = [48.6, 0, -8.5];
/** Scène 3 : la ruelle de la voix (144°) ; le narrateur la nuit, le dos tourné ; la silhouette dans la ruelle. */
export const NAR_NUIT: V3 = polaire(144, 31);
export const SIL_PROCHE: V3 = polaire(144, 44.5);
export const SIL_LOIN: V3 = polaire(144, 62);
export const RY_NUIT_DOS = Math.atan2(-NAR_NUIT[0], -NAR_NUIT[2]); // dos à la ruelle, face au centre
export const RY_NUIT_FACE = RY_NUIT_DOS + PI; // face à la ruelle
/** Scène 12 (aube) : le narrateur devant « notre maison », la mère derrière le rideau. */
export const NAR_AUBE: V3 = MAISON.L(-1.5, 0, 17);
export const NAR_AUBE_DEBUT: V3 = MAISON.L(8, 0, 25);
export const MERE_P: V3 = MAISON.L(MAISON.fenX, MAISON.sol, -1.9);

// ------------------------------------------------------------------ Événements (instants globaux, calés sur les mots)
export type MotFn = (scene: number, k: number) => number;
export function evenements(mot: MotFn): Record<string, number> {
  const ev: Record<string, number> = {};
  // panneaux : un par un à partir de « Les règles » (scène 0, mot 19) jusqu'à « désobéir »
  const t0 = mot(0, 19) + 0.12;
  for (let k = 0; k < 10; k++) ev[`place.s${k}`] = t0 + k * 0.53;
  ev["place.lampesMeurent"] = mot(0, 55); // « quelque chose de terrible »
  ev["place.lampesRevivent"] = mot(0, 60); // le carnet
  ev["place.tourne"] = mot(0, 69);
  ev["place.carnet"] = mot(0, 93);
  // horloge : 21 h pile sur « précises », puis neuf coups, puis elle continue de sonner à la fin
  ev["place.neuf"] = mot(2, 24);
  for (let k = 0; k < 9; k++) ev[`place.coup${k}`] = ev["place.neuf"] + 0.1 + k * 1.45;
  ev["place.volets"] = mot(2, 25);
  ev["place.appel0"] = mot(2, 46);
  ev["place.appel1"] = mot(2, 54);
  ev["place.nomChuchote"] = mot(2, 79);
  ev["place.retourne"] = mot(2, 89);
  ev["place.vide"] = mot(2, 93);
  ev["place.voixMere"] = mot(2, 97);
  ev["place.part"] = mot(2, 137);
  for (let k = 0; k < 6; k++) ev[`place.fin${k}`] = mot(2, 137) + 0.2 + k * 1.2;
  // aube
  ev["place.aube"] = mot(11, 131);
  ev["place.mere0"] = mot(11, 169) - 0.15; // « avez perdue »
  ev["place.mere1"] = mot(11, 177) + 0.7; // « souvenir »
  ev["place.noir0"] = mot(11, 186) + 0.9;
  return ev;
}

// ------------------------------------------------------------------ Horloge
/** Heure du cadran (heures sur 12, minutes) : 20 h 57 qui avance vers 21 h pile (au mot « précises »), puis figée à 21 h ; 6 h 05 à l'aube. */
export function heureCadran(T: number, ev: Record<string, number>): { h: number; m: number } {
  if (T > 300) return { h: 6 + 5 / 60, m: 5 };
  const tN = ev["place.neuf"] ?? 84.4;
  if (T >= tN) return { h: 9, m: 0 };
  const k = Math.max(0, Math.min(1, (T - 76.5) / (tN - 76.5)));
  return { h: 8 + (57 + 3 * k * k) / 60, m: 57 + 3 * k * k };
}

// ------------------------------------------------------------------ Narrateur : lacet imposé (le moteur de marche ne tourne pas sur place)
export function ryNarrateur(T: number, ev: Record<string, number>): number | undefined {
  const lisse = (x: number) => {
    const k = Math.min(1, Math.max(0, x));
    return k * k * (3 - 2 * k);
  };
  if (T < 40) {
    // marche vers les panneaux (nord), puis se tourne vers le spectateur (sud) à « les secrets de cette ville »
    if (T < ev["place.tourne"]) return PI;
    const k = lisse((T - ev["place.tourne"]) / 1.6);
    return PI + (PI * 2 + 0.12 - PI) * k;
  }
  if (T < 130) {
    // conversation, puis la nuit : il tourne le dos à la ruelle, se retourne à « je me suis retourné »
    if (T < 103.5) return T < ev["place.neuf"] - 1.2 ? undefined : PI / 2; // en marche : le moteur oriente selon le déplacement
    if (T < ev["place.retourne"]) return RY_NUIT_DOS;
    const k = lisse((T - ev["place.retourne"]) / 0.7);
    return RY_NUIT_DOS + PI * k;
  }
  return undefined;
}
