/**
 * « Le contrôle technique des excuses » (humour) — ce qui se passe à chaque instant : événements calés sur les MOTS du minutage (scène du récit 0-based),
 * les 8 tampons (chacun tombe sur la FIN de la réplique de l'agent qui nomme l'infraction), la pile de formulaires, l'imprimante, le classeur, le certificat / la facture,
 * la file de voitures, le feu « témoin ». Repère : x vers la droite de l'écran, z vers la caméra principale, y vers le haut ; lacet 0 = regarde vers +z (la caméra).
 * La voiture jaune du héros est à l'origine (nez vers +z), le guichet de l'agent sur le trottoir de droite (x > 2,9).
 * Ce fichier ne touche JAMAIS le DOM (il est aussi chargé par node pour la bande son) et n'importe pas la mise en scène.
 */
import type { V3 } from "../../geo";
import type { Minutage } from "../../decoupage";
import type { DonneesConte } from "../lib";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
export const lisse = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const entre = (t: number, a: number, b: number) => (b <= a ? (t >= b ? 1 : 0) : Math.min(1, Math.max(0, (t - a) / (b - a))));
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Repères du monde
/** Hauteur du trottoir, du plateau du bureau. */
export const TROT = 0.2;
export const BUREAU = { x0: 3.1, x1: 8.6, z0: 2.2, z1: 4.0, y: 1.56 };
/** Siège du conducteur (bassin du héros). */
export const SIEGE = { x: 1.05, z: -0.5, hanche: 1.05 };
export const AGENT_P: V3 = [4.75, TROT, 1.95];
/** Le formulaire en cours (centre, dessus de la pile de formulaires vierges) ; texte lisible depuis +z (haut du texte vers -z). */
export const FORM = { x: 4.95, y: BUREAU.y + 0.1, z: 3.02, w: 1.1, h: 1.45 };
/** Centre de l'empreinte du tampon sur le formulaire. */
export const EMPREINTE: V3 = [FORM.x, FORM.y + 0.012, FORM.z + 0.03];
/** Encreur (repos du tampon), pile des formulaires tamponnés, imprimante, ordinateur. */
export const ENCRE: V3 = [6.05, BUREAU.y + 0.16, 2.95];
export const PILE = { x: 3.65, y: BUREAU.y + 0.05, z: 3.05 };
export const IMPR = { x: 7.0, y: BUREAU.y, z: 2.85 };
export const ORDI = { x: 8.0, y: BUREAU.y, z: 2.95, ry: -0.42 };
export const FEU = { x: -3.75, z: -1.2 };
export const BARRIERE = { x: -3.6, z: 5.0, y: 1.75, L: 6.4 };
/** Feuille tenue par le héros à la fenêtre (certificat / facture), face vers +z. */
export const FEUILLE = { p: [2.52, 2.62, 0.3] as V3, w: 1.05, h: 1.45 };
/** Classeur « ASSURANCE EXCUSES » tenu par l'agent (page fixe ; la couverture s'ouvre vers +x). */
export const CLASSEUR = { p: [5.78, 3.12, 2.5] as V3, w: 0.95, h: 1.2 };

// ------------------------------------------------------------------ Textes des tampons (exacts, dans l'ordre)
export const TAMPONS: string[][] = [
  ["EXCUSE PÉRIMÉE", "DEPUIS HIER"],
  ["MAUVAISE FOI", "SANS CLIGNOTANT"],
  ["MENSONGE", "EN ZONE 30"],
  ["RETARD AGGRAVÉ", "PAR MAUVAISE FOI"],
  ["TENTATIVE DE", "JUSTIFICATION", "SANS PERMIS"],
  ["DÉFAUT", "D'ASSURANCE"],
  ["CRI NON", "HOMOLOGUÉ"],
  ["FUITE À PIED", "SANS JUSTIFICATION"],
];

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot, m: Minutage): Record<string, number> {
  const finMot = (s: number, k: number) => m.mots.filter((w) => w.scene === s)[k]?.fin ?? mot(s, k) + 0.4;
  const e: Record<string, number> = {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0), s6: mot(6, 0), s7: mot(7, 0), s8: mot(8, 0),
    // scène 1
    coupez: mot(0, 5), sortez: mot(0, 8), motif: mot(0, 11), pardon: mot(0, 16), mes: mot(0, 18), euh: mot(0, 21), excuse: mot(0, 26),
    // scène 2
    non1: mot(1, 2), mon1: mot(1, 4), mauvaise: mot(1, 10), ca: mot(1, 14), depuis: mot(1, 18), article: mot(1, 21),
    // scène 3
    verite: mot(2, 1), chien: mot(2, 4), vous2: mot(2, 10), nonChien: mot(2, 15), et2: mot(2, 16), oui: mot(2, 20), mensonge: mot(2, 21),
    // scène 4
    feu1: mot(3, 4), pendant: mot(3, 7), il3: mot(3, 11), tres: mot(3, 14), retard3: mot(3, 16), etJe: mot(3, 21), feu2: mot(3, 25), temoin: mot(3, 27),
    // scène 5
    enFait: mot(4, 6), histoire: mot(4, 11), tentative: mot(4, 12), vos: mot(4, 17), assurees: mot(4, 21), mais4: mot(4, 23), defaut: mot(4, 29),
    // scène 6
    vousAvez: mot(5, 7), excuses5: mot(5, 13), cri: mot(5, 17),
    // scène 7
    resultat: mot(6, 2), conducteur: mot(6, 4), innocent: mot(6, 5), ah: mot(6, 6), felic: mot(6, 9), voici: mot(6, 10), tamponne: mot(6, 14), ha: mot(6, 18), encadrer: mot(6, 24),
    // scène 8
    euros: mot(7, 4), pour: mot(7, 6), vous7: mot(7, 15), mais7: mot(7, 18),
    // scène 9
    ne: mot(8, 4), fuite: mot(8, 9),
    // les 8 tampons : fin de la réplique (ou de la phrase) qui nomme l'infraction
    t1: finMot(0, 29) + 0.1,
    t2: finMot(1, 13) + 0.1,
    t3: finMot(2, 24) + 0.1,
    t4: finMot(3, 20) - 0.05,
    t5: finMot(4, 16) + 0.1,
    t6: finMot(4, 30) - 0.08,
    t7: finMot(5, 19) - 0.05,
    t8: finMot(8, 13) + 0.1,
    finCri1: finMot(5, 5) + 0.1,
    finCri: finMot(5, 15) + 0.1,
    finValable: finMot(7, 24),
    finPied: finMot(8, 3),
  };
  // ---- instants calculés
  e.arret = 0.5; // la voiture s'immobilise devant la barrière
  e.moteur = e.sortez - 0.1; // le moteur se coupe
  e.compteur = e.motif - 0.15; // le compteur « INFRACTIONS : 0 » apparaît
  e.bulle = e.chien - 0.1; // la bulle de pensée (le chien qui mange le téléphone)
  e.bullePop = e.nonChien + 0.16; // … éclate sur « Non. »
  e.telephone = e.oui - 0.2; // le héros montre son téléphone
  e.penche = e.feu2 + 0.2; // le feu se penche et regarde le héros
  e.klaxon1 = e.histoire + 0.3;
  e.classeur = e.t5 + 0.6; // l'agent lève le classeur
  e.ouvre = e.assurees + 0.02; // … et l'ouvre : vide
  e.souffle = e.vousAvez - 0.02; // le cri fait s'envoler la pile et les oiseaux
  e.vert = e.innocent + 0.05; // l'écran passe au vert
  e.certSort = e.voici + 0.05; // l'imprimante sort le certificat
  e.tCert = e.tamponne + 0.12; // tampon doux sur le certificat
  e.donne = e.tCert + 0.55; // l'agent tend le certificat
  e.pris = e.ha - 0.12; // le héros l'a en main
  e.retourne = e.s7 - 0.62; // il retourne la feuille
  e.verso = e.retourne + 0.3; // le verso est visible
  e.machoire = e.euros + 0.12; // sa mâchoire tombe
  e.klaxon2 = e.vous7 - 0.33;
  e.regard = e.finValable + 0.02; // il regarde la caméra
  e.dehors = e.ne - 0.07; // il est dehors, il part à pied
  e.sort = Math.min(e.finPied + 0.02, e.dehors - 0.3); // la portière s'ouvre (avant la coupe : il est dehors au plan suivant)
  e.dossier = e.dehors + 0.9; // l'agent a posé SON dossier sur le bureau
  return new Proxy(e, {
    get(t, k) {
      if (typeof k === "string" && !(k in t)) throw new Error(`événement inconnu : ev.${k}`);
      return (t as Record<string | symbol, number>)[k as string];
    },
  });
}

// ------------------------------------------------------------------ Les gags de tampon
export type Gag = {
  /** numéro de l'infraction (1..8) ; 0 = tampon doux sur le certificat */
  k: number;
  /** instants des coups (le dernier est le « vrai ») */
  coups: number[];
  /** dernier coup */
  t: number;
  geant?: boolean;
  doux?: boolean;
  rebond?: boolean;
  /** fenêtre du gros plan sur le formulaire */
  d0: number;
  d1: number;
};
const memoG = new WeakMap<object, Gag[]>();
export function gags(ev: Record<string, number>): Gag[] {
  let g = memoG.get(ev);
  if (!g) {
    const G = (k: number, coups: number[], d0: number, d1: number, o: Partial<Gag> = {}): Gag => ({ k, coups, t: coups[coups.length - 1], d0, d1, ...o });
    g = [
      G(1, [ev.t1], ev.t1 - 0.32, ev.non1 - 0.06),
      G(2, [ev.t2], ev.t2 - 0.32, ev.ca + 0.45),
      G(3, [ev.t3 - 0.27, ev.t3], ev.t3 - 0.58, ev.s3 + 0.4),
      G(4, [ev.t4 - 0.44, ev.t4 - 0.15, ev.t4], ev.t4 - 0.76, ev.feu2 + 0.22, { rebond: true }),
      G(5, [ev.t5], ev.t5 - 0.3, ev.t5 + 0.9, { geant: true }),
      G(6, [ev.t6 - 0.75, ev.t6 - 0.6, ev.t6 - 0.45, ev.t6 - 0.3, ev.t6 - 0.15, ev.t6], ev.t6 - 0.2, ev.s5 - 0.065),
      G(7, [ev.t7], ev.t7 - 0.32, ev.s6 - 0.065),
      G(8, [ev.t8], ev.t8 - 0.36, 999),
      G(0, [ev.tCert], -1, -1, { doux: true }),
    ];
    memoG.set(ev, g);
  }
  return g;
}
/** Le gros plan sur le formulaire en cours à l'instant T (null hors des fenêtres). */
export function insert(ev: Record<string, number>, T: number): Gag | null {
  for (const g of gags(ev)) if (g.k > 0 && T >= g.d0 && T < g.d1) return g;
  return null;
}
/** Vue en plongée sur le bureau (formulaire ou certificat) : la tête de l'agent sort du champ. */
export const plongee = (ev: Record<string, number>, T: number) => !!insert(ev, T) || (T >= ev.tamponne - 0.12 && T < ev.donne);
/** Nombre d'infractions au compteur. */
export const infractions = (ev: Record<string, number>, T: number) => gags(ev).filter((g) => g.k > 0 && T >= g.t).length;
/** Instant du dernier tampon tombé avant T (pour l'éclat du compteur), -99 s'il n'y en a pas. */
export function dernierTampon(ev: Record<string, number>, T: number): number {
  let t = -99;
  for (const g of gags(ev)) if (g.k > 0 && T >= g.t) t = Math.max(t, g.t);
  return t;
}
/** Dernier coup de tampon (n'importe lequel, coups intermédiaires compris) avant T : { t, fort }. */
export function dernierCoup(ev: Record<string, number>, T: number): { t: number; g: Gag } | null {
  let r: { t: number; g: Gag } | null = null;
  for (const g of gags(ev)) for (const c of g.coups) if (T >= c && (!r || c > r.t)) r = { t: c, g };
  return r;
}

// ------------------------------------------------------------------ Le tampon (position de la semelle, tenue en main)
export type EtatTampon = { p: V3; ech: number; /** 0..1 : la main de l'agent le tient */ tenu: number; mains: 1 | 2; gag: Gag | null; visible: boolean; /** 0..1 : l'agent se penche */ penche: number };
const HAUT = 0.85;
export const TAMPON_H = 0.66;
function tamponNormal(g: Gag, T: number): EtatTampon {
  const a = g.coups[0];
  const z = g.t;
  const cible: V3 = g.doux ? [FORM.x + 0.27, FORM.y + 0.03, FORM.z + 0.4] : EMPREINTE;
  const haut = g.doux ? 0.55 : HAUT;
  const lent = g.doux ? 1.5 : 1;
  const t0 = a - 0.55 * lent;
  let p: V3;
  let tenu = 1;
  if (T < t0) {
    tenu = k01(T, t0 - 0.3, t0);
    p = ENCRE;
  } else if (T < a) {
    const u = (T - t0) / (a - t0);
    const kh = lisse(Math.min(1, u / 0.7));
    const h = u < 0.72 ? mel(ENCRE[1], cible[1] + haut, lisse(u / 0.72)) : cible[1] + haut * (1 - Math.pow((u - 0.72) / 0.28, g.doux ? 1.4 : 2));
    p = [mel(ENCRE[0], cible[0], kh), h, mel(ENCRE[2], cible[2], kh)];
  } else if (T < z) {
    // entre deux coups : le tampon remonte et retombe (rebond)
    let i = 0;
    while (i + 1 < g.coups.length && T >= g.coups[i + 1]) i++;
    const gap = g.coups[i + 1] - g.coups[i];
    const u = (T - g.coups[i]) / gap;
    const H = Math.min(0.95, gap * 3.1);
    p = [cible[0], cible[1] + H * 4 * u * (1 - u), cible[2]];
  } else if (T < z + 0.08 * lent) {
    p = cible;
  } else {
    // il repart tout de suite vers l'encreur, en cloche : l'empreinte est dégagée en 0,3 s
    const k = k01(T, z + 0.08 * lent, z + (g.doux ? 0.38 : 0.4 * lent));
    p = [mel(cible[0], ENCRE[0], k), mel(cible[1], ENCRE[1], k) + 0.5 * Math.sin(k * PI), mel(cible[2], ENCRE[2], k)];
    tenu = 1 - k01(T, z + 0.45 * lent, z + 0.75 * lent);
  }
  return { p, ech: 1, tenu, mains: 1, gag: g, visible: true, penche: tenu };
}
/** Le tampon géant : sorti de sous le bureau à deux mains, levé au-dessus de la tête, abattu. */
export const GEANT = 1.6;
function tamponGeant(g: Gag, T: number): EtatTampon {
  const t = g.t;
  const bas: V3 = [AGENT_P[0] - 1.0, 0.3, AGENT_P[2] - 0.05];
  const hautP: V3 = [AGENT_P[0] + 0.12, 3.75, AGENT_P[2] + 0.35];
  const cible = EMPREINTE;
  let p: V3;
  if (T < t - 0.5) p = mel3(bas, hautP, k01(T, t - 1.3, t - 0.55));
  else if (T < t - 0.2) p = [hautP[0], hautP[1] + 0.12 * Math.sin((T - t + 0.5) * 20), hautP[2]];
  else if (T < t) {
    const u = (T - (t - 0.2)) / 0.2;
    p = [mel(hautP[0], cible[0], u), mel(hautP[1], cible[1], u * u), mel(hautP[2], cible[2], Math.sqrt(u))];
  } else if (T < t + 0.12) p = cible;
  else if (T < t + 0.42) {
    // tiré vers l'agent : l'empreinte géante est dégagée en 0,3 s
    const k = lisse((T - t - 0.12) / 0.3);
    p = [mel(cible[0], bas[0], k), cible[1] + 0.55 * Math.sin(k * PI * 0.5), mel(cible[2], bas[2], k)];
  } else {
    const k = k01(T, t + 0.42, t + 0.78);
    p = [bas[0], mel(cible[1] + 0.55, bas[1], k), bas[2]];
  }
  const tenu = fen(T, t - 1.3, t - 1.1, t + 0.7, t + 0.85);
  return { p, ech: GEANT, tenu, mains: 2, gag: g, visible: T > t - 1.3 && T < t + 0.8, penche: fen(T, t - 0.25, t - 0.05, t + 0.3, t + 0.6) };
}
export function tampon(ev: Record<string, number>, T: number): EtatTampon {
  for (const g of gags(ev)) {
    if (g.geant) {
      if (T >= g.t - 1.3 && T < g.t + 0.85) return tamponGeant(g, T);
      continue;
    }
    const lent = g.doux ? 1.5 : 1;
    if (T >= g.coups[0] - 0.55 * lent - 0.3 && T < g.t + 0.75 * lent) return tamponNormal(g, T);
  }
  return { p: ENCRE, ech: 1, tenu: 0, mains: 1, gag: null, visible: true, penche: 0 };
}
/** Le petit tampon reste sur l'encreur pendant le tampon géant. */
export const tamponAuRepos = (ev: Record<string, number>, T: number) => tampon(ev, T).gag?.geant === true;

// ------------------------------------------------------------------ Le formulaire en cours
export type EtatForm = { /** 0 : vierge ; k : empreinte de l'infraction k */ empreinte: number; /** nombre de coups reçus */ n: number; dossier: boolean };
export function formulaire(ev: Record<string, number>, T: number): EtatForm {
  const dossier = T >= ev.dossier;
  for (const g of gags(ev)) {
    if (g.k < 1) continue;
    const fin = g.k === 8 ? 999 : g.d1 + 0.05;
    if (T >= g.coups[0] && T < fin) return { empreinte: g.k, n: g.coups.filter((c) => T >= c).length, dossier };
  }
  return { empreinte: 0, n: 0, dossier };
}

// ------------------------------------------------------------------ La pile des formulaires tamponnés
const H_PILE = [0, 0.1, 0.22, 0.4, 0.78, 1.25, 2.9];
export type Vol = { t0: number; dur: number; k: number; h: number };
const memoV = new WeakMap<object, Vol[]>();
/** Feuilles qui volent du formulaire à la pile : instant de départ, durée, hauteur de la pile à l'arrivée. */
export function vols(ev: Record<string, number>): Vol[] {
  let v = memoV.get(ev);
  if (!v) {
    v = [];
    for (const g of gags(ev)) {
      if (g.k < 1 || g.k > 7) continue;
      if (g.k === 6) g.coups.forEach((c, i) => v!.push({ t0: c + 0.03, dur: 0.24, k: 6, h: H_PILE[5] + ((H_PILE[6] - H_PILE[5]) * (i + 1)) / g.coups.length }));
      else if (g.k === 7) v.push({ t0: g.d1 + 0.1, dur: 0.4, k: 7, h: H_PILE[1] });
      else v.push({ t0: g.d1 + 0.1, dur: 0.4, k: g.k, h: H_PILE[g.k] });
    }
    memoV.set(ev, v);
  }
  return v;
}
/** Hauteur de la pile et numéro de la dernière infraction posée dessus. Le cri (ev.souffle) la disperse. */
export function pile(ev: Record<string, number>, T: number): { h: number; k: number } {
  let h = 0;
  let k = 0;
  for (const v of vols(ev)) {
    const arrive = v.t0 + v.dur;
    if (T < arrive) continue;
    if (arrive < ev.souffle && T >= ev.souffle) continue;
    h = v.h;
    k = v.k;
  }
  return { h, k };
}

// ------------------------------------------------------------------ L'imprimante : une copie après chaque tampon (à partir du 2e)
/** Avancement (0..1) de la copie en cours de sortie et nombre de copies déjà dans le bac. */
export function impression(ev: Record<string, number>, T: number): { u: number; k: number; bac: number } {
  let bac = 0;
  let u = -1;
  let k = 0;
  for (const g of gags(ev)) {
    if (g.k < 2 || g.k > 7) continue;
    // la copie sort juste après le gros plan sur le formulaire (pour le 2e tampon : sur « Depuis ce matin », plan sur l'agent et l'imprimante)
    const t0 = g.k === 2 ? ev.depuis - 0.05 : g.d1 + 0.05;
    if (T >= t0 + 1.3) bac++;
    else if (T >= t0) {
      u = (T - t0) / 1.3;
      k = g.k;
    }
  }
  return { u, k, bac };
}

// ------------------------------------------------------------------ Le certificat (recto) / la facture (verso)
export type EtatFeuille = { p: V3; /** rotation (x, y, z) : à plat rx = -π/2 ; debout rx = 0 */ r: V3; visible: boolean; /** tenue par : */ main: "" | "agent" | "heros" };
export function feuille(ev: Record<string, number>, T: number): EtatFeuille {
  const plat: V3 = [-PI / 2, 0, 0];
  const bac: V3 = [IMPR.x, IMPR.y + 0.44, IMPR.z + 0.62];
  const surForm: V3 = [FORM.x, FORM.y + 0.03, FORM.z];
  const tendu: V3 = [3.1, 2.55, 1.2];
  const tenue = FEUILLE.p;
  if (T < ev.certSort) return { p: bac, r: plat, visible: false, main: "" };
  if (T < ev.certSort + 0.7) {
    // sort de l'imprimante
    const u = (T - ev.certSort) / 0.7;
    return { p: [bac[0], bac[1], bac[2] - 0.9 * (1 - u)], r: plat, visible: u > 0.08, main: "" };
  }
  if (T < ev.tCert - 0.5) {
    // glisse sur le bureau jusque devant l'agent
    const k = k01(T, ev.certSort + 0.75, ev.tCert - 0.55);
    return { p: [mel(bac[0], surForm[0], k), mel(bac[1], surForm[1], k) + 0.25 * Math.sin(k * PI), mel(bac[2], surForm[2], k)], r: [-PI / 2, 0, -1.2 * k * (1 - k)], visible: true, main: "" };
  }
  if (T < ev.donne) return { p: surForm, r: plat, visible: true, main: "" };
  if (T < ev.pris) {
    const k = k01(T, ev.donne, ev.pris - 0.25);
    const k2 = k01(T, ev.pris - 0.25, ev.pris);
    const a = mel3(surForm, tendu, k);
    return { p: mel3([a[0], a[1] + 0.5 * Math.sin(k * PI), a[2]], tenue, k2), r: [(-PI / 2) * (1 - k), 0, 0], visible: true, main: k2 > 0.5 ? "heros" : "agent" };
  }
  if (T < ev.sort) {
    const joie = fen(T, ev.pris, ev.pris + 0.2, ev.retourne - 0.3, ev.retourne);
    const tour = k01(T, ev.retourne, ev.verso);
    const bas = k01(T, ev.machoire + 1.2, ev.machoire + 1.8);
    return { p: [tenue[0] - 0.12 * bas, tenue[1] + 0.2 * joie + 0.05 * joie * Math.sin(T * 9) - 0.42 * bas, tenue[2]], r: [0, PI * tour, 0.06 * Math.sin(T * 7) * joie - 0.1 * bas], visible: true, main: "heros" };
  }
  // il la lâche en sortant : elle tombe sur le capot
  const k = k01(T, ev.sort, ev.sort + 0.5);
  return { p: mel3([tenue[0] - 0.12, tenue[1] - 0.42, tenue[2]], [1.0, 1.44, 1.9], k), r: [(-PI / 2) * k, PI, 0.5 * k], visible: true, main: "" };
}

// ------------------------------------------------------------------ Le classeur « ASSURANCE EXCUSES »
/** `leve` 0..1 (sorti de sous le bureau), `ouvert` 0..1. */
export function classeur(ev: Record<string, number>, T: number): { leve: number; ouvert: number } {
  return { leve: fen(T, ev.classeur, ev.classeur + 0.3, ev.defaut - 0.4, ev.defaut - 0.1), ouvert: k01(T, ev.ouvre, ev.ouvre + 0.22) };
}

// ------------------------------------------------------------------ La voiture du héros, la file derrière lui
/** Décalage en z de la voiture du héros (elle arrive et freine devant la barrière). */
export const zVoiture = (ev: Record<string, number>, T: number) => (T >= ev.arret ? 0 : -7 * Math.pow(1 - T / ev.arret, 2));
/** Portière du conducteur : 0 fermée, 1 ouverte. */
export const portiere = (ev: Record<string, number>, T: number) => k01(T, ev.sort, ev.sort + 0.22);
export type Vh = { i: number; z: number; couleur: string; klaxon: number };
const FILE: Array<[number, string]> = [[9.5, "#E8433A"], [19.2, "#2F7BE8"], [27.5, "#3DBE6C"], [36.5, "#F4F4F8"], [44.0, "#8E44AD"], [56.5, "#FF8A2B"], [66.0, "#1ABC9C"]];
/** Voitures de la file (elle s'allonge au fil du sketch) : `klaxon` 0..1 pendant qu'elle klaxonne. */
export function file(ev: Record<string, number>, T: number): Vh[] {
  const out: Vh[] = [];
  FILE.forEach(([t0, couleur], i) => {
    if (T < t0) return;
    const but = -9.4 - 6.7 * i;
    const u = Math.min(1, (T - t0) / 3.2);
    const z = but - 70 * Math.pow(1 - u, 2);
    const kl = Math.max(i === 0 ? fen(T, ev.klaxon1, ev.klaxon1 + 0.05, ev.klaxon1 + 0.4, ev.klaxon1 + 0.5) : 0, i === 1 ? fen(T, ev.klaxon2, ev.klaxon2 + 0.05, ev.klaxon2 + 0.28, ev.klaxon2 + 0.36) : 0);
    out.push({ i, z, couleur, klaxon: kl });
  });
  return out;
}
export const arriveesFile = FILE.map(([t]) => t);

// ------------------------------------------------------------------ Le héros qui part à pied
/** Position, lacet et phase de marche du héros une fois dehors. */
export function marche(ev: Record<string, number>, T: number): { p: V3; ry: number; phase: number; /** 0..1 : retourné vers l'agent pour sa dernière phrase */ tourne: number } {
  const u = Math.max(0, T - ev.dehors);
  const a = 0.5; // il s'arrête au bout de 0,5 s…
  const b = Math.max(a + 0.6, ev.fuite - 0.72 - ev.dehors); // … se retourne (« Ne me parlez plus jamais. »), puis repart pour de bon
  const d = 2.45 * (u < a ? u : u < b ? a : a + (u - b));
  const tourne = fen(T, ev.dehors + a - 0.05, ev.dehors + a + 0.18, ev.dehors + b - 0.2, ev.dehors + b + 0.03);
  return { p: [2.55, 0, -1.0 - d], ry: PI + (0.45 - PI) * tourne, phase: d * 2.86, tourne };
}

// ------------------------------------------------------------------ Données du récit (voix, répliques)
export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesE = DonneesConte & { rep: Rep[]; mots: Minutage["mots"] };
export const E = (c: { data: unknown }) => c.data as DonneesE;

const fort = (texte: string) => !/[a-zà-ÿ]/.test(texte) && /[A-ZÀ-Ý]{2}/.test(texte);
/** Ouverture de la bouche de `qui` (agent, heros, ordinateur) : 0 fermée, 1 ouverte, 2 grande, 3 énorme — uniquement pendant ses mots. */
export function parle(d: DonneesE, qui: string, T: number): 0 | 1 | 2 | 3 {
  for (const r of d.rep) {
    if (r.qui !== qui || T < r.debut - 0.02 || T > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w) continue;
      if (T >= w.debut - 0.02 && T <= w.fin + 0.04) {
        const ph = Math.floor((T - w.debut) * 9.5 + i * 1.7);
        if (fort(w.texte)) return ph % 3 === 0 ? 2 : 3;
        return ph % 3 === 0 ? 1 : 2;
      }
    }
    return 0;
  }
  return 0;
}
/** `qui` est-il en train de dire une réplique (même entre deux mots) ? */
export const enParole = (d: DonneesE, qui: string, T: number): boolean => d.rep.some((r) => r.qui === qui && T >= r.debut - 0.02 && T <= r.fin + 0.06);
