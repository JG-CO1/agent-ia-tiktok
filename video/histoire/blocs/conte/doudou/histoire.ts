/**
 * « Allo doudou » — personnages et événements calés sur les MOTS du minutage (scène 1 = indice 0).
 * LA VILLE : tout le monde danse « Allo doudou » chaque jour à 17 h 17 sur la place ronde (face à la tour de l'horloge, au nord). Théo (10 ans, veste bleue) refuse, assis sur son banc au sud.
 * Madame Lopez (cheveux gris), le maire (écharpe tricolore, chapeau noir), treize habitants variés (enfants, vieux, boulanger, fillette à chapeau de fête…) dansent la MÊME chorégraphie (danse.ts).
 * Lieux fermés éloignés : la chambre de Théo, le hall et le bureau de la mairie, la cuisine du souvenir (maman en robe jaune + bébé Théo).
 * La danse est programmée en partitions calées sur des mots : P1 (scène 1), P2 (scène 2), P3 (scène 7, tournés vers le banc), P4 (scène 9, Théo danse avec eux), K (cuisine, scène 8).
 * Un seul acteur (« theo ») traverse les lieux ; `theoB` est le Théo du banc dans les plans de la scène 7 (le vrai Théo est alors au bureau).
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, type Mode, duree } from "../../ville/foule";
import { alea } from "../../maths";
import { etatDanse, partition, type Fin, type Mv, type Partition } from "./danse";
import { BANC, ch, bu, ha, cu } from "./monde";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;
export const LOIN: V3 = [0, 0, -420];
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot - avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;

// ------------------------------------------------------------------ Tenues
export const E_ENF = 0.78;
export const E_BEBE = 0.46;
export const T_THEO: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#3F78D6", bas: "#3C4A66", chaussures: "#F4F4F4", cheveux: "#6B4A2E" };
export const T_LOPEZ: Tenue = { genre: "dame", peau: "#E8BE9C", haut: "#9B5A8E", bas: "#51485D", chaussures: "#383838", cheveux: "#C9C9CE", bas2: "#B3A398" };
export const T_MAIRE: Tenue = { genre: "figurant", peau: "#E2B48C", haut: "#27406E", bas: "#2B2F3C", chaussures: "#1E1E22", cheveux: "#9A9AA2", feutre: "#1E1E26" };
export const T_MAMAN: Tenue = { genre: "figurant", peau: "#EBC09C", haut: "#F2C84B", bas: "#F2C84B", chaussures: "#8A5A38", cheveux: "#6B4A2E", robe: "#F2C84B", longs: "#6B4A2E" };
export const T_BEBE: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#F5A04A", bas: "#F5A04A", chaussures: "#FFFFFF", cheveux: "#6B4A2E" };
const PEAUX = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE", "#A87A52"];
const HAUTS = ["#FF5A7A", "#FFD84A", "#4AC7E8", "#7ADB6A", "#FF9A3A", "#B58AF0", "#F0705A", "#34C8A0", "#E8E8F0", "#FF7AB8", "#6AA8FF", "#C8E04A", "#E0502C"];
const BAS = ["#3C4A66", "#4A3A2E", "#5E4A3A", "#3A3A46", "#6A5A48", "#2E6A5A", "#7A3A4A"];
const CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5", "#8A8A92"];
type Cfg = { id: string; a: [number, number]; e: number; tenue: Tenue; amp: number; cote: 1 | -1; lag: number };
const vil = (i: number, o: Partial<Tenue> = {}): Tenue => {
  const f = i % 3 === 1;
  const haut = HAUTS[(i * 5) % HAUTS.length];
  return { genre: "figurant", peau: PEAUX[(i * 2) % PEAUX.length], haut, bas: BAS[(i + 2) % BAS.length], chaussures: "#2E241E", cheveux: CHEV[(i * 5) % CHEV.length], robe: f ? haut : undefined, bas2: f ? PEAUX[(i * 2) % PEAUX.length] : undefined, longs: f && i % 2 ? CHEV[(i * 5) % CHEV.length] : undefined, ...o };
};
/** Les quinze danseurs : positions (x, z) de départ, tournés vers le nord (la tour de l'horloge). */
export const DANSEURS: Cfg[] = [
  { id: "d1", a: [-7.5, -8], e: 0.98, tenue: vil(0), amp: 1.0, cote: 1, lag: 0.0 },
  { id: "d2", a: [-2.5, -8], e: 1.02, tenue: vil(1, { chapeau: "#FF5A7A", cheveux: "#5A3A22" }), amp: 1.1, cote: -1, lag: 0.03 },
  { id: "d3", a: [2.5, -8], e: 0.76, tenue: vil(2, { chapeau: "#4AC7E8" }), amp: 1.1, cote: 1, lag: 0.01 },
  { id: "d4", a: [7.5, -8], e: 1.0, tenue: vil(3), amp: 0.95, cote: -1, lag: 0.05 },
  { id: "d5", a: [-10, -4.5], e: 1.04, tenue: vil(4, { tablier: "#FFFFFF" }), amp: 0.9, cote: 1, lag: 0.02 },
  { id: "d6", a: [-5, -4.5], e: 0.96, tenue: vil(5), amp: 1.05, cote: -1, lag: 0.0 },
  { id: "d7", a: [0, -4.5], e: 1.0, tenue: vil(6, { casquette: "#E0502C" }), amp: 1.0, cote: 1, lag: 0.04 },
  { id: "d8", a: [5, -4.5], e: 0.94, tenue: vil(7, { lunettes: "#2A2A30" }), amp: 0.85, cote: -1, lag: 0.06 },
  { id: "d9", a: [10, -4.5], e: 0.72, tenue: vil(8), amp: 1.15, cote: 1, lag: 0.02 },
  { id: "d10", a: [-7.5, -1], e: 1.0, tenue: vil(9), amp: 1.0, cote: -1, lag: 0.03 },
  { id: "d11", a: [-2.5, -1], e: 0.97, tenue: vil(10), amp: 1.05, cote: 1, lag: 0.01 },
  { id: "maire", a: [2.5, -1], e: 1.04, tenue: T_MAIRE, amp: 0.9, cote: -1, lag: 0.0 },
  { id: "d12", a: [7.5, -1], e: 0.8, tenue: vil(11, { chapeau: "#7ADB6A" }), amp: 1.1, cote: 1, lag: 0.05 },
  { id: "lopez", a: [-3.5, 3], e: 0.98, tenue: T_LOPEZ, amp: 0.85, cote: -1, lag: 0.02 },
  { id: "d13", a: [3.5, 2.5], e: 1.0, tenue: vil(12), amp: 1.0, cote: 1, lag: 0.04 },
];
/** Position de départ des danseurs de la scène 9 (resserrés autour du banc) : transformation de la position de départ. */
const homeB = (a: [number, number]): [number, number] => [a[0] * 0.78 - 0.5, a[1] * 0.78 + 4.5];
export const regl = (id: string) => {
  const c = DANSEURS.find((d) => d.id === id);
  return c ? { amp: c.amp, cote: c.cote, lag: c.lag } : null;
};

// ------------------------------------------------------------------ Lieux de Théo
export const SIEGE: V3 = [BANC[0], 0, BANC[2] - 0.15];
export const THEO_BANC9: V3 = [-6.3, 0, 8.4];
export const CH_TIROIR: V3 = ch(2.05, 0, -2.0);
export const HALL_ENTREE: V3 = ha(0, 0, 4.4);
export const HALL_HORLOGE: V3 = ha(0, 0, -0.6);
export const BUREAU_THEO: V3 = bu(0.1, 0, 3.35);
export const MAMAN_CUISINE: V3 = cu(-1.0, 0, 1.6);
export const BEBE_CUISINE: V3 = cu(1.0, 0, 1.7);
/** Où Madame Lopez se plante pour parler à Théo (à l'est du banc, face à lui). */
export const LOPEZ_BANC: V3 = [BANC[0] + 2.9, 0, BANC[2] - 0.1];

// ------------------------------------------------------------------ Événements (instants des mots)
export function evenements(mot: Mot): Record<string, number> {
  return {
    s1: mot(0, 0), s2: mot(1, 0), s3: mot(2, 0), s4: mot(3, 0), s5: mot(4, 0), s6: mot(5, 0), s7: mot(6, 0), s8: mot(7, 0), s9: mot(8, 0),
    // scène 1 : la règle
    heures: mot(0, 6), tout: mot(0, 9), danser: mot(0, 12), allo: mot(0, 14), celui: mot(0, 16), refuse: mot(0, 18), oublie: mot(0, 20), moi: mot(0, 23), refuseMoi: mot(0, 25), ans: mot(0, 27),
    // scène 2 : la danse
    cloches: mot(1, 2), sonnent: mot(1, 3), voisins: mot(1, 5), hanche: mot(1, 7), glissent: mot(1, 8), cote: mot(1, 11), balancent: mot(1, 12), bras: mot(1, 14), puis: mot(1, 15), levent: mot(1, 16), oreille: mot(1, 20),
    telephoner: mot(1, 23), tous: mot(1, 24), regardent: mot(1, 26),
    // scène 3 : le refus
    reste: mot(2, 1), banc: mot(2, 4), bras3: mot(2, 6), croises: mot(2, 7), lopezM: mot(2, 8), lopez: mot(2, 9), soupire: mot(2, 10), theoM: mot(2, 13), tu: mot(2, 14), oublieQ: mot(2, 16), quelquun: mot(2, 17),
    mais: mot(2, 19), maman3: mot(2, 20), morte: mot(2, 22), rien: mot(2, 31), oublie3: mot(2, 32),
    // scène 4 : le tiroir
    soir: mot(3, 1), dans: mot(3, 2), tiroir: mot(3, 4), trouve: mot(3, 6), un: mot(3, 7), telephone: mot(3, 8), jouet: mot(3, 9), orange: mot(3, 10), dessus: mot(3, 11), motDe: mot(3, 13), maman4: mot(3, 15),
    pour: mot(3, 18), doudou4: mot(3, 20), appelle: mot(3, 21), quand: mot(3, 22), veux: mot(3, 24),
    // scène 5 : la mairie
    lendemain: mot(4, 1), glisse5: mot(4, 4), mairie: mot(4, 7), horloge: mot(4, 8), arretee: mot(4, 10), enterrement: mot(4, 12), dansBureau: mot(4, 13), bureau: mot(4, 15), maire5: mot(4, 17), lettre: mot(4, 19), maman5: mot(4, 21),
    // scène 6 : la lettre (écriture mot à mot)
    ecrit: mot(5, 1), je6: mot(5, 4), plus6: mot(5, 7), fils: mot(5, 10), chaque6: mot(5, 11), dixsept6: mot(5, 14), alors: mot(5, 17), pourMoi: mot(5, 19), dansez: mot(5, 21), souvienne: mot(5, 26), celui6: mot(5, 27), refusera: mot(5, 29), garcon: mot(5, 33),
    // scène 7 : la vérité
    toute: mot(6, 0), dansait: mot(6, 3), pourMoi7: mot(6, 4), moi7: mot(6, 5), chaque7: mot(6, 6), main7: mot(6, 7), oreille7: mot(6, 9), appel: mot(6, 12), pour7: mot(6, 13), seul: mot(6, 19), heure: mot(6, 22), la7: mot(6, 23), personne: mot(6, 24), oubliee: mot(6, 25), cetait: mot(6, 26), moi27: mot(6, 27),
    // scène 8 : le souvenir
    derriere: mot(7, 0), lettre8: mot(7, 2), dessin: mot(7, 4), maman8: mot(7, 6), moi8: mot(7, 8), bebe: mot(7, 9), dansons: mot(7, 11), cuisine: mot(7, 14), tel8: mot(7, 16), oreille8: mot(7, 19), notre: mot(7, 20), souvenir: mot(7, 22), cest: mot(7, 23), danse8: mot(7, 25),
    // scène 9 : l'appel
    dix: mot(8, 0), heures9: mot(8, 1), dix2: mot(8, 2), je9: mot(8, 3), leve: mot(8, 5), glisse9: mot(8, 7), balance: mot(8, 9), bras9: mot(8, 11), leveMain: mot(8, 13), oreille9: mot(8, 17), toute9: mot(8, 18), ville9: mot(8, 20),
    pleure: mot(8, 21), souriant: mot(8, 23), et: mot(8, 24), toi: mot(8, 25), voix: mot(8, 27), saurais: mot(8, 31), fois: mot(8, 32),
  };
}

// ------------------------------------------------------------------ Partitions de danse
export type Part = { p: Partition; ry: number };
type Liste = Array<[number, Mv, { dir?: 1 | -1; n?: number; fin?: Fin }?]>;
/** P1 : scène 1 (au nord, face à la tour). La danse « Allo doudou » démarre à « tout le monde » : hanche, deux pas de chaque côté, bras, appel. */
const liste1 = (ev: Record<string, number>): Liste => [
  [ev.tout, "hanche"], [ev.tout + 2.0, "pas", { dir: 1, n: 2 }], [ev.tout + 3.0, "pas", { dir: -1, n: 2 }], [ev.tout + 4.0, "bras"], [ev.tout + 6.0, "appel"],
];
/** P2 : scène 2, chaque mouvement sur son mot (voisins, glissent, balancent, lèvent, Tous). `fin` = pose tenue du demi-tour. */
const liste2 = (ev: Record<string, number>, fin: Fin = "pointe"): Liste => [
  [ev.voisins, "hanche"], [ev.glissent, "pas", { dir: 1, n: 2 }], [ev.balancent, "bras"], [ev.levent, "appel"], [ev.tous, "final", { fin }],
];
/** P3 : scène 7 (tournés vers le banc de Théo) : ils dansent pour lui ; les mains à l'oreille sont des appels. */
const liste3 = (ev: Record<string, number>): Liste => [
  [ev.toute, "hanche"], [ev.dansait, "pas", { dir: 1, n: 1 }], [ev.pourMoi7 + 0.3, "bras"], [ev.chaque7, "appel"], [ev.pour7, "pas", { dir: -1, n: 1 }], [ev.seul - 0.5, "hanche"], [ev.la7, "appel"],
];
/** P4 : scène 9 (Théo danse avec eux) : hanche dès les cloches, je glisse, je balance les bras, je lève la main à l'oreille, tous se retournent. */
const liste4 = (ev: Record<string, number>, fin: Fin = "ouvre"): Liste => [
  [ev.heures9, "hanche"], [ev.glisse9 - 0.1, "pas", { dir: -1, n: 1 }], [ev.balance - 0.1, "bras"], [ev.leveMain - 0.05, "appel"], [ev.toute9, "final", { fin }],
];
/** K : cuisine du souvenir : maman et bébé. */
const listeK = (ev: Record<string, number>): Liste => [
  [ev.dansons - 0.15, "hanche"], [ev.tel8 - 0.9, "bras"], [ev.tel8 - 0.1, "appel"], [ev.cest - 0.1, "final", { fin: "pointe" }],
];

/** Partitions de tous les danseurs : [P1, P2, P3, P4] avec leur lacet de base. */
export function partitionsDe(id: string, ev: Record<string, number>): Part[] {
  const lopez = id === "lopez";
  const P1 = partition(ev.tout - 0.05, ev.s2 + 0.05, liste1(ev));
  const t2 = lopez ? ev.s3 + 0.1 : ev.lopezM;
  const P2 = partition(ev.voisins - 0.1, t2, liste2(ev));
  const P3 = partition(ev.toute - 0.05, ev.personne, liste3(ev));
  const P4 = partition(ev.heures9 - 0.05, ev.s9 + 99, liste4(ev, id === "theo" ? "pointe" : "ouvre"));
  return [{ p: P1, ry: PI }, { p: P2, ry: PI }, { p: P3, ry: 0 }, { p: P4, ry: PI }];
}
/** Théo danse seulement dans la scène 9 : il rejoint la danse à « je glisse ». */
export function partitionTheo(ev: Record<string, number>): Part {
  const l = liste4(ev, "pointe").filter((c) => c[0] >= ev.glisse9 - 0.2);
  return { p: partition(ev.glisse9 - 0.2, ev.s9 + 99, l), ry: PI };
}
export function partitionsCuisine(ev: Record<string, number>): Part {
  return { p: partition(ev.dansons - 0.2, ev.s9 + 99, listeK(ev)), ry: PI };
}

// ------------------------------------------------------------------ Habitants
const W = (t: number, p: V3, mode: Mode = "debout", o: Partial<Etape> = {}): Etape => ({ t, p, mode, ...o });
function suite(t0: number, pts: V3[], v = 3.0, mode: Mode = "marche", fin: Mode = "debout", o: Partial<Etape> = {}): { e: Etape[]; t: number } {
  const e: Etape[] = [];
  let t = t0;
  pts.forEach((p, i) => {
    if (i > 0) t += duree(pts[i - 1], p, v);
    e.push(W(t, p, i === pts.length - 1 ? fin : mode, i === pts.length - 1 ? o : {}));
  });
  return { e, t };
}
export const pos = (x: number, z: number): V3 => [x, 0, z];

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const H: Habitant[] = [];
  const ajoute = (h: Habitant) => {
    h.etapes.forEach((e, i) => { if (i > 0 && e.t <= h.etapes[i - 1].t) e.t = h.etapes[i - 1].t + 0.02; });
    H.push(h);
  };

  // ---- Les danseurs : entrent sur la place (scène 1), disparaissent la nuit et le jour de la mairie, reviennent pour la scène 7, se resserrent pour la scène 9
  DANSEURS.forEach((d, i) => {
    const home = pos(d.a[0], d.a[1]);
    const ang = Math.atan2(d.a[0], d.a[1] + 6) + (alea(i * 3) - 0.5) * 0.5;
    const start = pos(d.a[0] + Math.sin(ang) * (4 + alea(i) * 2.5), d.a[1] - Math.cos(ang) * (3 + alea(i + 9) * 2.5));
    const hb = homeB(d.a);
    const e: Etape[] = [W(0, start, "marche", { ry: PI })];
    e.push(...suite(0.05, [start, home], 4.0, "marche", "debout", { ry: PI }).e);
    let tient = home;
    if (d.id === "lopez") {
      // scène 3 : elle quitte la danse et va se planter à côté du banc de Théo (le décalage de la danse, resté sur elle, est compensé)
      const p2 = partitionsDe("lopez", ev)[1];
      const st = etatDanse(p2.p.t1 - 1e-3, p2.p, { amp: d.amp, cote: d.cote, lag: d.lag });
      const carry: V3 = [st.dx * Math.cos(p2.ry), 0, -st.dx * Math.sin(p2.ry)];
      tient = pos(LOPEZ_BANC[0] - carry[0], LOPEZ_BANC[2] - carry[2]);
      e.push(W(ev.s3 + 0.1, home, "debout", { ry: PI }), ...suite(ev.s3 + 0.15, [home, pos(home[0] - 1.0, 6.2), tient], 3.4, "marche", "debout", { ry: -PI / 2 }).e);
    }
    e.push(W(ev.s4 - 0.3, tient, "debout", { ry: PI }), W(ev.s4 - 0.28, LOIN, "debout"));
    // scène 7 : retour sur la place (pendant le bureau de la scène 6)
    e.push(W(ev.s7 - 1.0, LOIN, "debout"), W(ev.s7 - 0.98, home, "debout", { ry: 0 }));
    // scène 8 (cuisine) : ils se resserrent autour du banc (invisibles)
    const t8 = ev.s8 + 0.3;
    e.push(W(t8, home, "debout", { ry: 0 }), ...suite(t8 + 0.02, [home, pos(hb[0], hb[1])], 3.2, "marche", "debout", { ry: PI }).e);
    ajoute({ id: d.id, tenue: d.tenue, etapes: e, graine: 20 + i, echelle: d.e });
  });

  // ---- Théo : banc (scènes 1-3), chambre (4), mairie (5), bureau (5-8), banc (9)
  {
    const e: Etape[] = [W(0, SIEGE, "debout", { ry: 0, emotion: "sourire" })];
    // scène 4 : la chambre (il va au bureau, ouvre le tiroir)
    const c4 = coupe(ev.s4);
    e.push(W(c4 - 0.004, SIEGE, "debout", { ry: 0 }), W(c4 - 0.002, ch(-0.6, 0, 1.4), "marche", { ry: PI / 2 }));
    e.push(...suite(c4 + 0.05, [ch(-0.6, 0, 1.4), CH_TIROIR], 2.6, "marche", "debout", { ry: PI / 2 }).e);
    // scène 5 : devant la mairie (monte les marches), puis dans le hall, puis dans le bureau
    const c5 = coupe(ev.s5);
    e.push(W(c5 - 0.004, CH_TIROIR, "debout", { ry: PI / 2 }), W(c5 - 0.002, pos(1.3, -13.0), "marche", { ry: PI }));
    e.push(...suite(c5 + 0.05, [pos(1.3, -13.0), pos(0.6, -19.2), pos(0, -21.6)], 3.2, "marche", "debout", { ry: PI }).e);
    const cH = coupe(ev.horloge);
    e.push(W(cH - 0.004, pos(0, -21.6), "debout", { ry: PI }), W(cH - 0.002, HALL_ENTREE, "marche", { ry: PI }));
    e.push(...suite(cH + 0.05, [HALL_ENTREE, HALL_HORLOGE], 2.6, "marche", "debout", { ry: PI }).e);
    const cB = coupe(ev.dansBureau);
    e.push(W(cB - 0.004, HALL_HORLOGE, "debout", { ry: PI }), W(cB - 0.002, bu(-2.2, 0, 3.4), "marche", { ry: PI / 2 }));
    e.push(...suite(cB + 0.05, [bu(-2.2, 0, 3.4), BUREAU_THEO], 2.8, "marche", "debout", { ry: PI }).e);
    // scène 9 : retour sur le banc (assis, 17 h 17), puis debout à côté du banc
    const c9 = coupe(ev.s9);
    e.push(W(c9 - 0.004, BUREAU_THEO, "debout", { ry: PI }), W(c9 - 0.002, SIEGE, "debout", { ry: 0 }));
    e.push(W(ev.leve + 0.0, SIEGE, "debout", { ry: 0 }), ...suite(ev.leve + 0.1, [SIEGE, THEO_BANC9], 3.0, "marche", "debout", { ry: PI }).e);
    ajoute({ id: "theo", tenue: T_THEO, etapes: e, graine: 3, echelle: E_ENF });
  }
  // ---- Théo sur le banc dans les plans de la scène 7 (le vrai Théo est au bureau)
  ajoute({
    id: "theoB", tenue: T_THEO, graine: 3, echelle: E_ENF,
    etapes: [W(0, LOIN, "debout"), W(ev.s7 - 1.0, LOIN, "debout"), W(ev.s7 - 0.98, SIEGE, "debout", { ry: 0 }), W(ev.s8 - 0.1, SIEGE, "debout", { ry: 0 }), W(ev.s8 - 0.08, LOIN, "debout")],
  });
  // ---- Maman (cuisine du souvenir) et bébé Théo
  ajoute({ id: "mamanC", tenue: T_MAMAN, graine: 31, etapes: [W(0, LOIN, "debout"), W(ev.s8 - 0.5, LOIN, "debout"), W(ev.s8 - 0.48, MAMAN_CUISINE, "debout", { ry: PI }), W(ev.s9, MAMAN_CUISINE, "debout", { ry: PI })] });
  ajoute({ id: "bebe", tenue: T_BEBE, graine: 32, echelle: E_BEBE, etapes: [W(0, LOIN, "debout"), W(ev.s8 - 0.5, LOIN, "debout"), W(ev.s8 - 0.48, BEBE_CUISINE, "debout", { ry: PI }), W(ev.s9, BEBE_CUISINE, "debout", { ry: PI })] });
  // ---- Maman, silhouette dorée translucide à côté de Théo, à la toute fin
  {
    const p: V3 = [THEO_BANC9[0] + 1.9, 0, THEO_BANC9[2] + 0.1];
    ajoute({ id: "mamanO", tenue: { ...T_MAMAN, peau: "#FFE2A8", haut: "#FFD36A", bas: "#FFD36A", robe: "#FFD36A", chaussures: "#FFD36A", cheveux: "#E8B84A", longs: "#E8B84A" }, graine: 33, fantome: true, etapes: [W(0, LOIN, "debout"), W(ev.voix - 0.6, LOIN, "debout"), W(ev.voix - 0.58, p, "debout", { ry: 0 })] });
  }
  return H;
}

/** Mots de la lettre (scène 6 : indices 4 → 33) et du mot du tiroir (scène 4 : indices 18 → 24), avec leur instant d'apparition. */
export function motsLettre(mot: Mot): Array<{ texte: string; t: number }> {
  const T = ["Je", "ne", "pourrai", "plus", "appeler", "mon", "fils", "chaque", "jour", "à", "dix-sept", "heures", "dix-sept.", "Alors", "appelez-le", "pour", "moi.", "Dansez,", "jusqu'à", "ce", "qu'il", "se", "souvienne.", "Celui", "qui", "refusera", "aura", "oublié", "mon", "garçon."];
  return T.map((texte, i) => ({ texte, t: mot(5, 4 + i) }));
}
export function motsNote(mot: Mot): Array<{ texte: string; t: number }> {
  const T = ["Pour", "mon", "doudou.", "Appelle-moi", "quand", "tu", "veux."];
  return T.map((texte, i) => ({ texte, t: mot(3, 18 + i) }));
}
