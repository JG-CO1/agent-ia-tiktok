/**
 * « Dans ma ville, deux commentateurs sportifs commentent toute ma vie… » (humour, lot 33 C ; voix : norbert, jacky, brigitte,
 * clemence) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : chargé aussi par node pour les sons.
 * TOUT est calé sur les mots de la voix : `t(d, scène, k)` = début du mot k de la scène ; seules les durées internes des gestes sont en
 * secondes.
 * Signature visuelle : la table « EN DIRECT » surgit PARTOUT (pied du lit, triporteur, frigo, toit de l'abribus, haut de la porte des
 * toilettes, buisson, poubelle), avec bandeaux de score, « RALENTI » et flèches de tactique à la craie.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { ABRI, BUISSON, BUS, CHAMBRE, CHUTE, CLEM_ARROSE, CLEM_MURET, COUSSIN, CUISINE, ESC, ESC_Y, FRIGO, GUERIDON, LIT, MAISONS_N, MAISONS_S, NORB_CLEM, NORD, POUBELLE, RY9, SUD, TABLE, TABLE9, TOILETTES, TRIBUNES, VOIE_BUS, dans, fenetres } from "./monde";
import { G, HANCHE, PI, alea, assis, borne, debout, k01, lisse, marche, mel, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "./poses";

export type Rep = { qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number };
export type DonneesE = DonneesConte & { rep: Rep[]; mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>>; e: Ev };
export const R = (c: { data: unknown }) => c.data as DonneesE;
type Mw = { mw: DonneesE["mw"] };
export const t = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
const tf = (d: Mw, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const AVANCE = 0.06;
/** Champ (degrés) réservé à la caméra de la MINIATURE : quand la caméra a exactement ce champ, le monde pose la scène de la miniature. */
export const FOV_MINI = 33.75;

export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesE {
  const mw: DonneesE["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut, w.fin]);
  const rep = ((m as unknown as { repliques?: Rep[] }).repliques ?? []) as Rep[];
  const fin = Math.max(base.fin, m.duree + ((r as unknown as { queue?: number }).queue ?? 0));
  return { ...base, fin, rep, mots: m.mots, dec: 0.03, mw, e: evenements({ mw }, fin) };
}

// ------------------------------------------------------------------ Maths
const proche = (a: number, ref: number) => {
  let x = a;
  while (x - ref > PI) x -= 2 * PI;
  while (x - ref < -PI) x += 2 * PI;
  return x;
};
export const melA = (a: number, b: number, k: number) => mel(a, proche(b, a), k);
export const mel3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const bosse = (T: number, a: number, b: number) => (T < a || T > b ? 0 : Math.sin((PI * (T - a)) / (b - a)));
/** Interpolation linéaire par points clés [instant, valeur]. */
const kp = (T: number, l: Array<[number, number]>): number => {
  if (T <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (T < l[i][0]) return mel(l[i - 1][1], l[i][1], (T - l[i - 1][0]) / Math.max(1e-3, l[i][0] - l[i - 1][0]));
  return l[l.length - 1][1];
};
/** Point local (repère p, lacet ry) → monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];

// ------------------------------------------------------------------ Événements
export type Ev = ReturnType<typeof evenements>;
export function evenements(d: Mw, fin: number) {
  const T = (s: number, k: number) => t(d, s, k);
  const C = (s: number, k: number) => T(s, k) - AVANCE;
  const e = {
    // S1 — le réveil
    oeil: T(0, 4), premier: T(0, 6), brigitte1: T(0, 11), quel1: T(0, 13), quel1b: T(0, 17),
    // S2 — sauf moi
    dans: T(1, 0), deux2: T(1, 3), commentent: T(1, 6), tout: T(1, 10), sauf: T(1, 16), finMoi: tf(d, 1, 17),
    // S3 — la tartine
    norbert3: T(2, 0), il3: T(2, 4), tend: T(2, 5), main3: T(2, 7), oh3: T(2, 8), tartine: T(2, 12), cote: T(2, 14), beurre: T(2, 15), cote2: T(2, 17), beurre2: T(2, 18), terrible: T(2, 20), cest3: T(2, 21), on3: T(2, 25), ralenti3: T(2, 29),
    // S4 — le bus
    il4: T(3, 0), court: T(3, 1), dix4: T(3, 8), cinq4: T(3, 11), et4: T(3, 14), demarre: T(3, 17), quatorze: T(3, 19), bus4: T(3, 25), vous4: T(3, 26), attendre: T(3, 30), on4: T(3, 32), neutres: T(3, 34),
    // S5 — le vestiaire
    ah5: T(4, 0), pas5: T(4, 2), ambiance: T(4, 6), vestiaire: T(4, 10),
    // S6 — Clémence
    et6: T(5, 0), enfin: T(5, 3), clem6: T(5, 7), il6: T(5, 8), transpire: T(5, 9), des6: T(5, 11), deux6: T(5, 12), bonjour: T(5, 16), je6: T(5, 17), tu6: T(5, 18), bus6: T(5, 19), oh6: T(5, 20), boulette: T(5, 22),
    // S7 — le craquage
    stop: T(6, 0), laissez: T(6, 2), rater: T(6, 3), tranquille: T(6, 6), finTranq: tf(d, 6, 6), alors: T(6, 8), pose7: T(6, 11), micros: T(6, 13), et7: T(6, 14), partis: T(6, 17), etla: T(6, 18), jai: T(6, 20), lance: T(6, 21), papier: T(6, 23), poubelle: T(6, 26), de7: T(6, 27), dedans7: T(6, 30), et7b: T(6, 31), crie: T(6, 34),
    // S8 — le but
    et8: T(7, 0), dedans8: T(7, 4), de8: T(7, 6), quel8: T(7, 10), clem8: T(7, 13), toi8: T(7, 15), elle: T(7, 18), prend: T(7, 20), main8: T(7, 22), brigitte8: T(7, 23), on8: T(7, 25), je8: T(7, 33), pleure: T(7, 34),
    // S9 — à deux
    depuis: T(8, 0), commente9: T(8, 2), deux9: T(8, 4), et9: T(8, 5), descend: T(8, 7), oh9: T(8, 9), marche9: T(8, 11), on9: T(8, 13), ralenti9: T(8, 17), etToi: T(8, 18), quel9: T(8, 20), ralenti9b: T(8, 27),
  };
  const cuts = { scene: Array.from({ length: 9 }, (_, s) => C(s, 0) - 0.005) };
  const vol0 = e.papier - 0.05;
  const vol1 = e.dedans7 + 0.12;
  return {
    ...e,
    cuts,
    fin,
    /** S3 : le toast saute ; la tartine échappe ; elle rebondit sur ses doigts ; elle tombe au ralenti ; SPLOTCH côté beurre */
    toast3: e.il3 - 0.55,
    prend3: e.main3 + 0.05,
    lache3: e.oh3 - 0.02,
    tombe3: e.tartine - 0.1,
    splat3: e.beurre + 0.02,
    rejoue3: C(2, 25),
    /** S4 : les portes se ferment, le bus part */
    ferme4: e.et4 - 0.05,
    part4: e.demarre - 0.12,
    /** S6 : la fontaine de sueur (un bras, puis deux) */
    sueur1: e.transpire - 0.25,
    sueur2: e.deux6 - 0.05,
    /** S7 : gel (tout s'arrête sauf Norbert), micros posés, départ, vol du papier */
    degel: C(6, 8),
    depart: C(6, 14),
    vide: C(6, 18),
    vol0,
    vol1,
    couvercle7: vol1 + 0.3,
    /** S8 : ils jaillissent ; confettis */
    jaillit: e.elle - 0.05,
    saute8: e.clem8 - 0.05,
    /** S9 : la marche ratée, l'atterrissage dans le coussin, le ralenti */
    rate9: e.marche9 - 0.08,
    pouf9: e.marche9 + 0.78,
    rejoue9: C(8, 13),
    finRejoue9: C(8, 18),
  };
}
/** Scène courante (selon les coupes de plans). */
export function sceneA(e: Ev, T: number): number {
  let s = 0;
  for (let i = 0; i < e.cuts.scene.length; i++) if (T >= e.cuts.scene[i]) s = i;
  return s;
}
/** Temps « rejoué » : pendant un RALENTI, la chute repasse au ralenti (l'action et ses acteurs seulement). */
export function rejoue(e: Ev, T: number): number {
  if (T >= e.rejoue3 && T < e.cuts.scene[3]) return mel(e.tombe3 - 0.05, e.splat3 + 0.3, (T - e.rejoue3) / (e.cuts.scene[3] - e.rejoue3));
  if (T >= e.rejoue9 && T < e.finRejoue9) return mel(e.rate9 - 0.28, e.pouf9 + 0.12, (T - e.rejoue9) / (e.finRejoue9 - e.rejoue9));
  return T;
}
export const enRalenti = (e: Ev, T: number) => rejoue(e, T) !== T;
/** Temps « gelé » : au STOP, tout le monde se fige sauf Norbert. */
export const gele = (e: Ev, T: number) => (T >= e.stop && T < e.degel ? e.stop : T);

// ------------------------------------------------------------------ Voix
/** Bouche : 0 fermée, 1 ouverte, 2 grande, 3 énorme. Ne s'anime QUE sur les répliques du personnage. */
export function parle(d: DonneesE, qui: string, T: number): 0 | 1 | 2 | 3 {
  const u = T - d.dec;
  for (const r of d.rep) {
    if (r.qui !== qui || u < r.debut - 0.02 || u > r.fin + 0.06) continue;
    for (let i = r.mot0; i <= r.mot1; i++) {
      const w = d.mots[i];
      if (!w || u < w.debut - 0.02 || u > w.fin + 0.04) continue;
      if (/^[!?.…:]+$/.test(w.texte)) return 0;
      const ph = Math.floor((u - w.debut) * 9.5 + i * 1.7);
      if (/^[A-ZÉÈÊÀÏŒ]{2,}/.test(w.texte)) return ph % 3 === 0 ? 2 : 3;
      return ph % 3 === 0 ? 1 : 2;
    }
    return 0;
  }
  return 0;
}

// ------------------------------------------------------------------ Visages et acteurs
export type Yeux = "normal" | "grand" | "rond" | "plisse" | "mifermes" | "ferme" | "joie" | "furie" | "points" | "spirale" | "exorbite" | "coeur" | "fou" | "unoeil";
export type Sourcils = "aucun" | "plat" | "colere" | "inquiet" | "haut" | "un_haut" | "fronces" | "doux";
export type Bouche = "droite" | "sourire" | "grand_sourire" | "grimace" | "o" | "dents" | "pince" | "smirk" | "beant" | "tremble" | "triste" | "extase" | "hurle" | "moue";
type OptF = { sueur?: boolean; veine?: boolean; rose?: boolean; larmes?: boolean; ouvre?: number };
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number] } & OptF;
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], o: OptF = {}): Face => ({ yeux, sourcils, bouche, regard, ...o });

export type Role = "norbert" | "jacky" | "brigitte" | "clemence" | "chauffeur" | "fig";
export type Tient = "rien" | "micro" | "arrosoir" | "fiches" | "stylo" | "papier" | "tartine";
/** Apparence d'un figurant. coiffure : 0 courts, 1 longs, 2 chignon, 3 casquette, 4 chauve, 5 bonnet. */
export type Look = { haut: string; bas: string; chauss: string; peau: string; cheveux: string; coiffure: number; acc: string; cils: boolean; jupe?: boolean; lunettes?: boolean; moustache?: boolean };
export const LOOKS: Look[] = [
  { haut: "#4AA8E8", bas: "#2E3A59", chauss: "#3A2A20", peau: "#F1C9A5", cheveux: "#3A2416", coiffure: 1, acc: "#F2D27A", cils: true, jupe: true },
  { haut: "#7BD67A", bas: "#3B3B46", chauss: "#5A3A22", peau: "#8E5A3A", cheveux: "#121010", coiffure: 0, acc: "#F2C230", cils: false, moustache: true },
  { haut: "#C07AE8", bas: "#2A2A34", chauss: "#E8E8E8", peau: "#F4D2B4", cheveux: "#D8B060", coiffure: 2, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#FFE05A", bas: "#5A6E8A", chauss: "#2A2A2A", peau: "#D9A27A", cheveux: "#2A1A10", coiffure: 4, acc: "#2D6FD0", cils: false, lunettes: true },
  { haut: "#2FB59A", bas: "#E4D6B0", chauss: "#7A3A2A", peau: "#F0C8A8", cheveux: "#9A9AA2", coiffure: 2, acc: "#E85A8A", cils: true, jupe: true, lunettes: true },
  { haut: "#F27AA8", bas: "#3A4A6A", chauss: "#F2F2F2", peau: "#B97A52", cheveux: "#241612", coiffure: 0, acc: "#FFFFFF", cils: false },
  { haut: "#5A7AE8", bas: "#C8B28A", chauss: "#3A2A1A", peau: "#EDC2A0", cheveux: "#8A5A2A", coiffure: 1, acc: "#FFFFFF", cils: true, jupe: true },
  { haut: "#FFFFFF", bas: "#4A5A7A", chauss: "#F4F4F4", peau: "#C98B5E", cheveux: "#1C1410", coiffure: 5, acc: "#FF8A1E", cils: false },
];
export type Act = {
  id: string;
  role: Role;
  look?: Look;
  p: V3;
  ry: number;
  rx?: number;
  rz?: number;
  ech?: number;
  pose: Pose;
  face: Face;
  ouv: number;
  droite?: Tient;
  gauche?: Tient;
  /** Norbert : tenue ; veste assortie (S9) pour Norbert et Clémence */
  tenue?: "pyjama" | "polo" | "veste";
  /** à la fenêtre : on ne dessine que le buste */
  buste?: boolean;
  /** écharpe orange de supporter */
  echarpe?: boolean;
  casque?: boolean;
  /** visage en haute définition (très gros plan) */
  hd?: boolean;
  /** tartine collée à la joue (miniature) */
  joue?: boolean;
  /** étoiles qui tournent autour de la tête (0..1) */
  etoiles?: number;
};

// ------------------------------------------------------------------ Squelette
export type Sq = { racine: M4; bassin: M4; torse: M4; tete: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4; jambeG: M4; genouG: M4; jambeD: M4; genouD: M4 };
export function squeletteA(a: Act): Sq {
  const pose = a.pose;
  const racine = tr(null, a.p, [a.rx ?? 0, a.ry, a.rz ?? 0], a.ech ?? 1, "YXZ");
  const bassin = tr(racine, [0, HANCHE + (pose.y ?? 0), 0]);
  const torse = tr(bassin, [0, 0, 0], [pose.torse ?? 0, 0, pose.roulis ?? 0]);
  const tt = pose.tete ?? [0, 0, 0];
  const tete = tr(torse, [0, 1.0, 0], [tt[1], tt[0], tt[2] ?? 0], 1, "YXZ");
  const bras = (c: 1 | -1, m: Mb) => {
    const b = tr(torse, [c * 0.68, 0.9, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [b, tr(b, [0, -0.4, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const jambe = (c: 1 | -1, m: Mb) => {
    const j = tr(bassin, [c * 0.23, 0, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [j, tr(j, [0, -0.475, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const [brasG, coudeG] = bras(1, pose.bg);
  const [brasD, coudeD] = bras(-1, pose.bd);
  const [jambeG, genouG] = jambe(1, pose.jg);
  const [jambeD, genouD] = jambe(-1, pose.jd);
  return { racine, bassin, torse, tete, brasG, coudeG, brasD, coudeD, jambeG, genouG, jambeD, genouD };
}
export const teteDe = (a: Act): V3 => pt(squeletteA(a).tete, [0, 0.4, 0]);
/** Point du repère de la tête (visage vers +z) → monde. */
export const surTete = (a: Act, v: V3): V3 => pt(squeletteA(a).tete, v);
export function mainDe(a: Act, cote: "g" | "d"): V3 {
  const sq = squeletteA(a);
  return pt(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.52, 0.08]);
}

// ------------------------------------------------------------------ Poses utilitaires
const croise = (): { bg: Mb; bd: Mb } => ({ bg: G.croise(), bd: G.croise() });
const auCiel = (T: number, a = 0.2, f = 14): { bg: Mb; bd: Mb } => ({ bg: [-2.8 + Math.sin(T * f) * a, 0.35, -0.25], bd: [-2.8 - Math.sin(T * f) * a, 0.35, -0.25] });
const tete2 = (): { bg: Mb; bd: Mb } => ({ bg: G.tete(), bd: G.tete() });
/** Clignement : yeux fermés 0,12 s de temps en temps. */
const cligne = (T: number, g: number, f: Face): Face => (["normal", "rond", "mifermes", "grand"].includes(f.yeux) && (T + g * 1.37) % (2.6 + (g % 3) * 0.5) < 0.11 ? { ...f, yeux: "ferme" } : f);

// ------------------------------------------------------------------ LA TABLE DES COMMENTATEURS : où surgit-elle ?
export type Poste = { p: V3; ry: number; ech: number; quoi: "table" | "trip" | "buisson" | "porte" | "poubelle" | "portee"; micros: boolean };
/** z de Norbert (S2) : il marche vers nous, le triporteur le suit. */
export const zNorb2 = (e: Ev, T: number) => mel(-4.2, 0.4, borne((T - e.cuts.scene[1]) / (e.sauf - 0.15 - e.cuts.scene[1])));
export function poste(e: Ev, T: number): Poste | null {
  const s = sceneA(e, T);
  switch (s) {
    case 0:
      return { p: dans(CHAMBRE, 0, 0, 1.5), ry: PI, ech: 1, quoi: "table", micros: true };
    case 1:
      return { p: [0.2, 0.62, zNorb2(e, T) - 3.9], ry: 0, ech: 1, quoi: "trip", micros: true };
    case 2:
      return { p: dans(CUISINE, FRIGO.x, FRIGO.h, FRIGO.z + 0.42), ry: -0.12, ech: 0.88, quoi: "table", micros: true };
    case 3:
      return { p: [ABRI.c[0], ABRI.h, ABRI.c[2] + 0.55], ry: T < e.vous4 - 0.1 ? -0.75 : 0, ech: 1, quoi: "table", micros: true };
    case 4:
      return { p: dans(TOILETTES, 0, 1.05, -1.15), ry: 0, ech: 1, quoi: "porte", micros: false };
    case 5:
      return { p: [BUISSON[0], 0, BUISSON[2] + 0.35], ry: 0, ech: 1, quoi: "buisson", micros: true };
    case 6:
      if (T < e.degel) return { p: [BUISSON[0], 0, BUISSON[2] + 0.35], ry: 0, ech: 1, quoi: "buisson", micros: true };
      if (T < e.depart) return { p: [0.6, 0, -6.6], ry: -0.1, ech: 1, quoi: "table", micros: T < e.pose7 };
      if (T < e.vide) return { p: [2.6 + 1.7 * (T - e.depart), 0.3, -2.6], ry: 0, ech: 1, quoi: "portee", micros: false };
      return null;
    case 7:
      return T >= e.jaillit ? { p: [POUBELLE[0], 0, POUBELLE[2]], ry: 0, ech: 1, quoi: "poubelle", micros: false } : null;
    default:
      return { p: TABLE9, ry: RY9, ech: 1, quoi: "table", micros: true };
  }
}
/** Place (monde) de Jacky (−1) ou de Brigitte (+1) derrière la table. */
function place(q: Poste, c: 1 | -1, dx = 0.82, dz = -0.85): V3 {
  return loc(q.p, q.ry, [c * dx * q.ech, 0, dz * q.ech]);
}

// ------------------------------------------------------------------ NORBERT
export function norbert(d: DonneesE, T0: number): Act {
  const e = d.e;
  const s = sceneA(e, T0);
  const T = s === 2 ? rejoue(e, T0) : T0;
  const ouv = parle(d, "norbert", T0);
  const base = { id: "norbert", role: "norbert" as Role, ouv };
  let p: V3 = [0, 0, 0];
  let ry = 0;
  let pose: Pose = debout(T, 0.4);
  let face = F("mifermes", "plat", ouv ? "dents" : "moue");
  let droite: Tient = "rien";
  let rz = 0;
  if (s === 0) {
    // ---- S1 : assis dans son lit, endormi ; UN œil s'ouvre ; puis il découvre la table
    p = dans(CHAMBRE, LIT.x, 0, -4.1);
    const k = k01(T, e.premier + 0.5, e.premier + 1.1);
    const lit: Pose = { y: LIT.h + 0.23 - HANCHE, torse: mel(-0.32, -0.1, k), tete: [0, mel(0.22, 0.05, k), 0], jg: [-1.52, 0.04, 0.02], jd: [-1.52, 0.04, 0.02], bg: [-0.5, 0.05, -0.9], bd: [-0.5, 0.05, -0.9] };
    pose = lit;
    const o = k01(T, e.oeil - 0.42, e.oeil + 0.12);
    face = F("unoeil", "plat", "moue", [0, 0], { ouvre: o });
    if (T >= e.premier + 0.45) face = F("mifermes", "un_haut", "moue", [0, 0]);
    if (T >= e.quel1 - 0.1) {
      face = cligne(T, 1, F("mifermes", "plat", "moue", [-0.3 + 0.6 * k01(T, e.quel1b - 0.2, e.quel1b), 0]));
      pose = { ...lit, tete: [0.22 - 0.44 * k01(T, e.quel1b - 0.2, e.quel1b), 0.05, 0.06] };
    }
    if (T >= e.quel1b + 0.1) {
      // il remonte la couette, au bout de sa vie
      const q = k01(T, e.quel1b + 0.1, e.quel1b + 0.5);
      pose = { ...pose, bg: [mel(-0.5, -1.35, q), -0.15, mel(-0.9, -1.0, q)], bd: [mel(-0.5, -1.35, q), -0.15, mel(-0.9, -1.0, q)] };
    }
    return { ...base, p, ry, pose, face, tenue: "pyjama", hd: T < e.premier };
  }
  if (s === 1) {
    // ---- S2 : il marche vers nous, en pyjama, le triporteur derrière lui
    const z = zNorb2(e, T);
    p = [0, 0, z];
    const v = T < e.sauf - 0.15;
    pose = v ? marche(z * 3.4, 0.8) : debout(T, 0.4);
    face = cligne(T, 2, F("mifermes", "plat", ouv ? "dents" : "moue"));
    if (T >= e.deux2 - 0.1 && T < e.commentent) pose = { ...pose, bd: [-0.4, 0.5, -2.2], tete: [-0.35, 0, 0] }; // pouce par-dessus l'épaule
    if (T >= e.tout - 0.1) pose = { ...pose, bg: G.quoi(), bd: G.quoi(), tete: [0.4 * Math.sin((T - e.tout) * 3), 0, 0] };
    if (T >= e.sauf - 0.05) {
      const k = k01(T, e.sauf - 0.05, e.sauf + 0.2);
      pose = { ...debout(T, 0.4), ...croise(), tete: [0, 0.1 * k, 0.16 * k] };
      face = F("mifermes", "un_haut", ouv ? "dents" : "moue");
    }
    return { ...base, p, ry, pose, face, tenue: "pyjama" };
  }
  if (s === 2) {
    // ---- S3 : la tartine
    const x0 = 3.6;
    const arr = GUERIDON.x + 1.45;
    const kx = k01(T, e.cuts.scene[2] - 0.1, e.il3 - 0.15);
    const lx = mel(x0, arr, kx);
    p = dans(CUISINE, lx, 0, -2.3);
    ry = kx < 1 ? melA(-PI / 2, -0.75, k01(T, e.il3 - 0.5, e.il3)) : -0.75;
    pose = kx < 0.98 ? marche(lx * 3.4, 0.7) : debout(T, 0.4);
    face = F("mifermes", "plat", "moue", [-0.5, 0]);
    if (T >= e.il3) {
      // il tend la main, avec amour, vers la tartine beurrée
      const k = k01(T, e.il3, e.main3);
      pose = { ...debout(T, 0.4), torse: 0.12 * k, bd: [-1.15 * k, 0.1, -0.5 * k], tete: [-0.25, 0.1, 0] };
      face = F("rond", "doux", "sourire", [-0.6, 0.3]);
      if (T >= e.prend3) droite = "tartine";
    }
    if (T >= e.lache3) {
      // elle lui échappe : il jongle avec les mains
      droite = "rien";
      const w = Math.sin((T - e.lache3) * 17);
      ry = melA(-0.75, -0.25, k01(T, e.lache3, e.lache3 + 0.2));
      pose = { ...debout(T, 0.4), torse: 0.1, bg: [-1.7 + 0.7 * w, 0.0, -0.6], bd: [-1.7 - 0.7 * w, 0.0, -0.6], jg: [-0.25, 0.15, 0.3], jd: [0.2, 0.15, 0.2] };
      face = F("exorbite", "haut", "o", [0, -0.4]);
    }
    if (T >= e.tombe3) {
      // il plonge les mains, trop tard : grimace d'horreur, au ralenti
      const k = k01(T, e.tombe3, e.splat3 - 0.1);
      pose = { ...debout(T, 0.4), y: -0.28 * k, torse: 0.45 * k + 0.1, bg: [-1.5, 0.05, -0.2], bd: [-1.35, 0.05, -0.2], jg: [-0.75 * k, 0.12, 1.1 * k], jd: [0.25 * k, 0.12, 0.5 * k], tete: [0, 0.1, 0] };
      face = F("exorbite", "inquiet", "beant", [0, 0.7]);
    }
    if (T >= e.splat3) face = F("exorbite", "inquiet", "tremble", [0, 0.8]);
    if (T >= e.cote2 - 0.2 && s === 2) {
      pose = { ...debout(T, 0.4), torse: 0.25, tete: [0, 0.35, 0], bg: [-0.1, 0.05, -0.1], bd: [-0.1, 0.05, -0.1] };
      face = F("mifermes", "inquiet", "triste", [0, 0.8]);
    }
    if (T >= e.cest3 - 0.12) {
      // il se tourne vers le frigo, outré
      ry = melA(-0.25, 1.1, k01(T, e.cest3 - 0.12, e.cest3 + 0.12));
      pose = { ...debout(T, 0.4), bg: [-1.9 + 0.12 * Math.sin(T * 16), 0.25, -0.3], bd: [-0.3, 0.6, -0.9], tete: [0, -0.32, 0] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.3, -0.5], { veine: true });
    }
    return { ...base, p, ry, pose, face, droite, tenue: "pyjama" };
  }
  if (s === 3) {
    // ---- S4 : la course derrière le bus
    const x = kp(T, [[e.cuts.scene[3] - 0.1, 3], [e.dix4, 14.0], [e.cinq4 + 0.3, 19.2], [e.demarre - 0.15, 24.0], [e.demarre + 0.5, 25.4]]);
    p = [x, 0, 0.95];
    ry = PI / 2;
    if (T < e.demarre + 0.45) {
      pose = { ...marche(x * 2.0, 1.75), tete: [0, -0.15, 0.06 * Math.sin(T * 20)] };
      if (T >= e.cinq4) pose = { ...pose, bg: [-1.6, 0, -0.1] };
      face = F("grand", "inquiet", "dents", [0, 0], { sueur: true });
      if (T >= e.demarre - 0.1) face = F("exorbite", "haut", "beant", [0, 0], { sueur: true });
    } else {
      // trop tard : bras ballants devant le vide
      const k = k01(T, e.demarre + 0.45, e.demarre + 0.75);
      p = [mel(25.4, 23.4, k01(T, e.quatorze - 0.05, e.quatorze + 0.02)), 0, 0.95];
      ry = melA(PI / 2, 0.25, k);
      pose = { ...debout(T, 0.4), torse: 0.22, y: 0.04 * Math.sin(T * 9), bg: [-0.15, 0.1, -0.1], bd: [-0.15, 0.1, -0.1], tete: [0, 0.3, 0] };
      face = F("mifermes", "inquiet", "tremble", [0, 0.4], { sueur: true });
    }
    if (T >= e.vous4 - 0.1) {
      // il lève la tête vers le toit de l'abribus
      ry = melA(0.25, -2.55, k01(T, e.vous4 - 0.1, e.vous4 + 0.1));
      ry = -1.15;
      pose = { ...debout(T, 0.4), bd: [-2.1 + 0.15 * Math.sin(T * 14), 0.1, -0.2], bg: G.quoi(0.1 * Math.sin(T * 9)), tete: [-0.25, -0.42, 0] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [-0.4, -0.7], { veine: true, sueur: true });
      p = [24.9, 0, 1.4];
    }
    if (T >= e.on4 - 0.1) {
      pose = { ...debout(T, 0.4), bg: G.quoi(), bd: G.quoi(), tete: [-0.25, -0.35, 0] };
      face = F("mifermes", "plat", "moue", [-0.4, -0.5]);
    }
    return { ...base, p, ry, rz, pose, face, tenue: "polo" };
  }
  if (s === 4) {
    // ---- S5 : devant la porte des toilettes, il se dandine
    p = dans(TOILETTES, -1.55, 0, 0.7);
    const w = Math.sin(T * 9);
    pose = { ...debout(T, 0.4), roulis: 0.07 * w, jg: [-0.16, -0.14, 0.35], jd: [-0.16, -0.14, 0.35], y: -0.05, bg: [-0.25, 0.1, -0.6], bd: [-0.25, 0.1, -0.6] };
    ry = 2.4;
    face = F("rond", "haut", ouv ? "dents" : "o", [0.3, -0.5]);
    if (T >= e.ah5 + 0.05) {
      ry = melA(2.4, 0.35, k01(T, e.ah5 + 0.05, e.ah5 + 0.3));
      face = F("mifermes", "plat", ouv ? "dents" : "moue");
    }
    if (T >= e.pas5 - 0.1) {
      ry = 0.75;
      pose = { ...pose, bg: [-2.0 + 0.12 * Math.sin(T * 17), 0.75, -0.3], bd: G.hanche(), tete: [0.25, -0.2, 0] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0.4, -0.5], { veine: true });
    }
    if (T >= e.ambiance - 0.1) {
      ry = 0.05;
      pose = { ...pose, bg: G.croise(), bd: G.croise(), tete: [0, 0.08, 0.08] };
      face = cligne(T, 3, F("mifermes", "plat", "moue", [0, 0], { rose: true }));
    }
    return { ...base, p, ry, pose, face, tenue: "polo" };
  }
  if (s === 5) {
    // ---- S6 : il s'approche de Clémence, transi
    const x = mel(-0.4, NORB_CLEM[0], k01(T, e.cuts.scene[5] - 0.3, e.enfin + 0.5));
    p = [x, 0, NORB_CLEM[2]];
    const arrive = T >= e.enfin + 0.45;
    ry = arrive ? melA(-PI / 2, -0.55, k01(T, e.enfin + 0.45, e.enfin + 0.8)) : -PI / 2;
    pose = arrive ? { ...debout(T, 0.4), roulis: 0.05 * Math.sin(T * 3), bg: [-0.5, -0.35, -1.0], bd: [-0.5, -0.35, -1.0], tete: [-0.35, 0, 0.12] } : marche(x * 3.2, 0.9);
    face = F("coeur", "doux", ouv ? "dents" : "sourire", [0, 0], { rose: true });
    if (T >= e.sueur1) {
      // la sueur jaillit : il garde les bras écartés
      const k2 = k01(T, e.sueur2 - 0.1, e.sueur2 + 0.1);
      pose = { ...debout(T, 0.4), bd: [-0.1, 0.95, -0.7], bg: [-0.1, mel(0.1, 0.95, k2), -0.7], tete: [-0.3, 0, 0] };
      face = F("exorbite", "inquiet", "grimace", [k2 ? 0.7 : -0.7, 0.3], { sueur: true, rose: true });
    }
    if (T >= e.bonjour - 0.15) {
      ry = -0.75;
      pose = { ...debout(T, 0.4), bd: [-2.2, 0.35, -0.5 + 0.35 * Math.sin(T * 12)], bg: [-0.1, 0.55, -0.4], tete: [-0.3, 0, 0.1] };
      face = F("grand", "inquiet", ouv ? "dents" : "grand_sourire", [-0.5, 0], { sueur: true, rose: true });
    }
    if (T >= e.je6 - 0.05) {
      pose = { ...debout(T, 0.4), bg: [-0.8, -0.3, -1.3 + 0.2 * Math.sin(T * 15)], bd: [-0.8, -0.3, -1.3 - 0.2 * Math.sin(T * 15)], tete: [-0.2, 0.05, 0.1 * Math.sin(T * 5)] };
      face = F("points", "inquiet", ouv ? "o" : "tremble", [-0.5, 0], { sueur: true, rose: true });
    }
    if (T >= e.bus6 - 0.05) {
      ry = -0.35;
      face = F("fou", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { sueur: true, rose: true });
      pose = { ...debout(T, 0.4), bg: G.quoi(), bd: G.quoi() };
    }
    if (T >= e.oh6 - 0.02) {
      pose = { ...debout(T, 0.4), ...tete2(), torse: 0.12, tete: [0, 0.18, 0] };
      face = F("exorbite", "inquiet", "tremble", [0, 0], { sueur: true, rose: true });
    }
    return { ...base, p, ry, pose, face, tenue: "polo" };
  }
  if (s === 6) {
    p = [NORB_CLEM[0], 0, NORB_CLEM[2]];
    face = F("furie", "colere", ouv ? "hurle" : "dents", [0, 0], { veine: true });
    pose = { ...debout(T, 0.4), bg: [-1.57, 1.15, -0.05], bd: [-1.57, 1.15, -0.05], jg: [0, 0.2], jd: [0, 0.2], tete: [0, -0.15, 0.03 * Math.sin(T * 40)] };
    if (T >= e.laissez - 0.05) {
      const w = Math.sin(T * 13);
      pose = { ...debout(T, 0.4), bg: [-1.6 + 0.5 * w, 0.55, -0.5], bd: [-1.6 - 0.5 * w, 0.55, -0.5], torse: 0.1, tete: [0.15 * Math.sin(T * 7), 0, 0] };
      face = F("furie", "colere", ouv ? "beant" : "dents", [0, 0], { veine: true });
    }
    if (T >= e.degel) {
      // il les regarde poser leurs micros
      ry = 1.35;
      pose = { ...debout(T, 0.4), ...croise(), torse: 0.03 };
      face = cligne(T, 4, F("mifermes", "fronces", ouv ? "dents" : "moue", [0.4, 0]));
    }
    if (T >= e.depart) face = cligne(T, 4, F("normal", "inquiet", ouv ? "dents" : "droite", [0.4, 0]));
    if (T >= e.vide) {
      // seul : il sort un papier de sa poche, le froisse
      ry = 0.35;
      droite = "papier";
      const w = Math.sin(T * 18) * 0.12;
      pose = { ...debout(T, 0.4), bg: [-0.95 + w, -0.45, -1.35], bd: [-0.95 - w, -0.45, -1.35], tete: [0.45 * Math.sin((T - e.vide) * 4), 0.12, 0] };
      face = cligne(T, 4, F("normal", "inquiet", "droite", [0.3, 0]));
    }
    if (T >= e.jai - 0.1) {
      // élan, puis lancer de panier
      ry = 1.3;
      const arme = k01(T, e.jai - 0.1, e.vol0 - 0.12);
      const jet = k01(T, e.vol0 - 0.12, e.vol0 + 0.06);
      pose = { ...debout(T, 0.4), y: -0.18 * arme * (1 - jet) + 0.05 * jet, bd: [mel(mel(-0.9, -2.5, arme), -2.0, jet), 0, mel(mel(-0.4, -1.5, arme), -0.05, jet)], bg: [mel(-0.3, -1.6, arme), -0.05, -0.8], jg: [-0.35 * arme * (1 - jet), 0.1, 0.7 * arme * (1 - jet)], jd: [-0.35 * arme * (1 - jet), 0.1, 0.7 * arme * (1 - jet)], torse: 0.08 };
      face = F("plisse", "fronces", "pince", [0.3, -0.2]);
      droite = T < e.vol0 ? "papier" : "rien";
      if (T >= e.vol0 + 0.5) face = F("grand", "haut", "o", [0.3, -0.4]);
    }
    if (T >= e.vol1) {
      // DEDANS ! il lève les bras… et personne
      ry = melA(1.3, 0.15, k01(T, e.vol1 + 0.15, e.vol1 + 0.5));
      const lv = 1 - k01(T, e.crie - 0.15, e.crie + 0.5);
      pose = { ...debout(T, 0.4), y: 0.1 * bosse(T, e.vol1 + 0.05, e.vol1 + 0.4), bg: [mel(-0.1, -2.85, lv), 0.35 * lv, -0.15], bd: [mel(-0.1, -2.85, lv), 0.35 * lv, -0.15], tete: [T > e.et7b ? 0.5 * Math.sin((T - e.et7b) * 3.2) : 0, 0, 0] };
      face = F("joie", "haut", ouv ? "dents" : "grand_sourire");
      if (T >= e.et7b + 0.2) face = F("grand", "inquiet", ouv ? "dents" : "droite", [Math.sin((T - e.et7b) * 3.2) > 0 ? 0.6 : -0.6, 0]);
      if (T >= e.crie + 0.3) {
        face = cligne(T, 4, F("mifermes", "inquiet", "triste", [0, 0.3]));
        pose = { ...pose, tete: [0, 0.22, 0], torse: 0.1 };
      }
    }
    return { ...base, p, ry, pose, face, droite, tenue: "polo" };
  }
  if (s === 7) {
    // ---- S8 : il se retourne ; Clémence !
    p = [NORB_CLEM[0], 0, NORB_CLEM[2]];
    const so = Math.max(0, sursaut(T, e.et8 + 0.05, 20, 0.2));
    ry = melA(0.15, -0.75, k01(T, e.et8 + 0.1, e.et8 + 0.45));
    pose = { ...debout(T, 0.4), y: 0.25 * so, bg: [-0.6, 0.5, -0.6], bd: [-0.6, 0.5, -0.6], tete: [-0.35, -0.2, 0] };
    face = F("exorbite", "haut", "o", [-0.6, -0.4]);
    if (T >= e.clem8 - 0.1) {
      ry = -0.35;
      pose = { ...debout(T, 0.4), bg: [-0.9, 0.0, -1.5], bd: G.quoi(), tete: [-0.4, 0, 0.05] };
      face = F("grand", "haut", ouv ? "dents" : "o", [-0.6, 0]);
    }
    if (T >= e.elle - 0.1) {
      const k = k01(T, e.elle - 0.1, e.prend + 0.05);
      ry = melA(-0.35, 0.12, k);
      pose = { ...debout(T, 0.4), bd: [-0.12, 0.17, -0.12], bg: [-0.2, 0.15, -0.3], roulis: 0.04 * Math.sin(T * 4), tete: [-0.4 * (1 - k01(T, e.main8, e.main8 + 0.3)) - 0.15, 0, 0.12] };
      face = F("coeur", "doux", "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.on8 - 0.06) {
      pose = { ...debout(T, 0.4), y: 0.12 * Math.abs(Math.sin(T * 9)), bd: [-0.12, 0.17, -0.12], bg: [-2.85, 0.3, -0.2 + 0.15 * Math.sin(T * 13)] };
      face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
    }
    return { ...base, p, ry, pose, face, tenue: "polo" };
  }
  // ---- S9 : à la table des commentateurs, veste assortie
  const q = poste(e, T)!;
  p = place(q, -1);
  ry = q.ry;
  pose = { ...debout(T, 0.4), bd: [-0.95, -0.15, -1.55], bg: [-1.1, 0.25, -0.5 + 0.2 * Math.sin(T * 5)] };
  face = cligne(T, 5, F("normal", "haut", ouv ? "dents" : "grand_sourire"));
  if (T >= e.et9 - 0.1) {
    // il regarde l'escalier (derrière lui, à sa droite)
    ry = -1.0;
    pose = { ...pose, bg: [-1.5, 0.1, -0.1], tete: [-0.45, -0.1, 0] };
    face = F("rond", "haut", ouv ? "dents" : "sourire", [-0.6, 0]);
  }
  if (T >= e.oh9 - 0.05) {
    pose = { ...debout(T, 0.4), bg: [-2.6 + 0.2 * Math.sin(T * 20), 0.3, -0.3], bd: [-0.95, -0.15, -1.55], tete: [-0.45, 0, 0] };
    face = F("exorbite", "haut", ouv ? "beant" : "o", [-0.6, 0]);
  }
  if (T >= e.etToi - 0.06) {
    ry = q.ry + 0.3;
    pose = { ...debout(T, 0.4), bd: [-0.95, -0.15, -1.55], bg: [-1.35 + 0.08 * Math.sin(T * 6), 0.05, -0.2], tete: [0, 0, 0.05] };
    face = cligne(T, 5, F("normal", "haut", ouv ? "dents" : "grand_sourire"));
  }
  if (T > e.ralenti9b + 0.55) {
    pose = { ...debout(T, 0.4), ...auCiel(T, 0.15, 11), y: 0.08 * Math.abs(Math.sin(T * 9)) };
    face = F("joie", "haut", "grand_sourire");
  }
  return { ...base, p, ry, pose, face, tenue: "veste", casque: true, droite: "micro" };
}

// ------------------------------------------------------------------ JACKY et BRIGITTE
/** Marche d'escalier (S9) : `s` = marches descendues (0 = palier). */
const surEsc = (s: number): V3 => [ESC.x, Math.max(0, ESC_Y - ESC.dh * Math.ceil(Math.max(0, s - 0.001))), ESC.z0 + ESC.dz * (s - 0.5)];
/** Chute de Jacky (0 avant, 0..1 pendant, > 1 dans le coussin). */
export const chute9 = (e: Ev, T: number) => (T < e.rate9 ? 0 : (T - e.rate9) / (e.pouf9 - e.rate9));
export function jacky(d: DonneesE, T0: number): Act | null {
  const e = d.e;
  const T = gele(e, T0);
  const s = sceneA(e, T0);
  const ouv = T0 === T ? parle(d, "jacky", T0) : 0;
  const base = { id: "jacky", role: "jacky" as Role, ouv, casque: true };
  if (s === 8) {
    // ---- S9 : il descend le grand escalier en saluant… et RATE LA MARCHE
    const Tr = rejoue(e, T0);
    const u = chute9(e, Tr);
    if (u <= 0) {
      const st = kp(Tr, [[e.et9 - 0.25, 0], [e.oh9 - 0.1, 3.2], [e.rate9, 4.6]]);
      const q = surEsc(st);
      const f = st % 1;
      return { ...base, ouv: 0, p: [q[0], q[1] + 0.12 * Math.sin(PI * f), q[2]], ry: 0, pose: { ...marche(st * PI, 0.75), bg: [-2.6, 0.35, -0.2 + 0.35 * Math.sin(Tr * 9)], bd: [-0.2, 0.2, -0.6], tete: [0.25 * Math.sin(Tr * 3), -0.05, 0] }, face: F("joie", "haut", "grand_sourire"), casque: false };
    }
    if (u < 1) {
      // roulade de dessin animé : une vrille complète, bras et jambes en étoile
      const a = surEsc(4.6);
      const c: V3 = [ESC.x, mel(a[1] + 1.3, 1.45, u) + 1.7 * Math.sin(PI * u), mel(a[2], COUSSIN[2], u)];
      const rz = -2 * PI * lisse(u);
      const w = Math.sin(Tr * 30) * 0.3;
      return { ...base, ouv: 3, p: [c[0] + 1.3 * Math.sin(rz), c[1] - 1.3 * Math.cos(rz), c[2]], ry: -0.15, rz, pose: { bg: [-2.6 + w, 0.7, -0.2], bd: [-2.6 - w, 0.7, -0.2], jg: [-0.7 - w, 0.3, 0.5], jd: [0.4 + w, 0.3, 0.6], tete: [0, -0.2, 0] }, face: F("exorbite", "haut", "beant"), casque: false };
    }
    const v = Tr - e.pouf9;
    const r = 0.5 * Math.max(0, sursaut(Tr, e.pouf9, 11, 0.25));
    return { ...base, ouv: 0, p: [COUSSIN[0], 0.0 + r, COUSSIN[2]], ry: 0.1, pose: { ...assis(T0, 0.62), torse: -0.12, roulis: 0.1 * Math.sin(T0 * 3), bg: v > 1.2 ? [-2.7, 0.3, -0.2] : [-0.4, 0.6, -0.4], bd: [-0.4, 0.6, -0.4], tete: [0.15 * Math.sin(T0 * 4), 0, 0.12 * Math.sin(T0 * 3)] }, face: v > 1.6 && T0 >= e.etToi ? F("joie", "haut", "grand_sourire") : F("spirale", "haut", "grand_sourire"), etoiles: 1, casque: false };
  }
  const q = poste(e, T0);
  if (!q) return null;
  let p = place(q, -1);
  let ry = q.ry;
  let pose: Pose = { ...debout(T, 1.1), bd: [-1.0, -0.2, -1.6], bg: [-0.9, 0.3, -0.7 + 0.2 * Math.sin(T * 6)] };
  let face = cligne(T, 6, F("grand", "haut", ouv ? "beant" : "grand_sourire", [0, 0], { sueur: true }));
  let droite: Tient = "micro";
  let ech = q.ech;
  const dessus = TABLE.h * q.ech;
  /** il hurle, debout SUR la table */
  const surTable = (t0: number, k1 = 0.18) => {
    const k = k01(T, t0, t0 + k1);
    const a = place(q, -1);
    const b = place(q, -1, 0.75, 0);
    p = [mel(a[0], b[0], k), mel(a[1], b[1] + dessus, k) + 0.5 * bosse(T, t0, t0 + k1), mel(a[2], b[2], k)];
    pose = { ...debout(T, 1.1), bd: [-1.25, -0.25, -1.55], bg: [-2.75 + 0.25 * Math.sin(T * 21), 0.35, -0.2], y: 0.05 * Math.abs(Math.sin(T * 14)), torse: 0.05 };
    face = F("fou", "haut", ouv ? "hurle" : "beant", [0, 0], { sueur: true });
  };
  switch (s) {
    case 0:
      pose = { ...pose, bg: [-2.5 + 0.3 * Math.sin(T * 16), 0.3, -0.3] };
      if (T < e.quel1) face = F("exorbite", "haut", ouv ? "hurle" : "grand_sourire", [0, 0], { sueur: true });
      else face = F("joie", "haut", "grand_sourire", [0, 0], { sueur: true });
      break;
    case 1:
      pose = { ...pose, y: 0.05 * Math.abs(Math.sin(T * 9)), bg: [-2.6 + 0.4 * Math.sin(T * 8), 0.3, -0.2] };
      face = F(T % 1.1 < 0.6 ? "grand" : "joie", "haut", "beant", [0, 0], { sueur: true });
      break;
    case 2:
      ry = q.ry - 0.35;
      if (T < e.oh3 - 0.05) {
        // murmure de golf
        pose = { ...debout(T, 1.1), torse: 0.25, bd: [-1.15, -0.25, -1.6], bg: [-1.2, 0.0, -0.9], tete: [0, 0.2, 0] };
        face = F("plisse", "fronces", ouv ? "dents" : "pince", [-0.4, 0.6], { sueur: true });
      } else if (T < e.cote - 0.05) {
        surTable(e.oh3 - 0.1);
        ry = q.ry - 0.35;
      } else {
        // effondré : il pleure sur la table
        pose = { ...debout(T, 1.1), torse: 0.2, bg: G.tete(0.1 * Math.sin(T * 8)), bd: [-1.0, -0.2, -1.6], tete: [0, 0.15, 0] };
        face = F("ferme", "inquiet", "triste", [0, 0], { larmes: true });
        if (T >= e.rejoue3) face = F("exorbite", "haut", "o", [-0.4, 0.5], { sueur: true });
      }
      break;
    case 3:
      ry = T < e.et4 ? -0.75 : T < e.quatorze - 0.1 ? 0.7 : -0.6;
      if (T >= e.et4 - 0.3 && T < e.quatorze - 0.1) surTable(e.et4 - 0.25);
      else face = F("rond", "inquiet", "moue", [0, 0], { sueur: true });
      if (T >= e.vous4 - 0.1) ry = 0.35;
      if (T >= e.on4 - 0.1) {
        // neutralité absolue : mains en l'air, sourire pincé
        pose = { ...debout(T, 1.1), bd: [-1.0, -0.2, -1.6], bg: [-1.5, 0.75, -1.35], tete: [0.15, 0.1, 0.08] };
        face = F("mifermes", "haut", ouv ? "dents" : "smirk", [0.4, 0.4], { sueur: true });
      }
      break;
    case 4: {
      // la tête sort au-dessus de la porte, micro contre la bouche, il CHUCHOTE
      const k = k01(T, e.ah5 - 0.28, e.ah5 - 0.08);
      p = [p[0], p[1] - 1.5 * (1 - k), p[2]];
      pose = { ...debout(T, 1.1), torse: 0.12, bd: [-1.75, -0.25, -1.65], bg: [-1.9, 0.1, -0.9], tete: [0.3, 0.05, 0.06] };
      face = F("mifermes", "haut", ouv ? "o" : "pince", [0.6, 0.2], { sueur: true });
      if (T < e.pas5) face = F("grand", "haut", "grand_sourire", [-0.3, 0.4], { sueur: true });
      break;
    }
    case 5: {
      const k = k01(T, e.il6 - 0.35, e.il6 - 0.1);
      p = [p[0], p[1] - 3.0 * (1 - k), p[2]];
      ry = 0.12;
      face = F("grand", "haut", ouv ? "beant" : "o", [0.4, 0.2], { sueur: true });
      if (T >= e.des6 - 0.1) pose = { ...pose, bg: [-2.7 + 0.3 * Math.sin(T * 18), 0.4, -0.2] };
      if (T >= e.bonjour - 0.1) {
        pose = { ...debout(T, 1.1), torse: 0.2, bd: [-1.0, -0.2, -1.6], bg: [-0.9, -0.3, -1.7], tete: [0.1, 0, 0] };
        face = F("exorbite", "inquiet", "pince", [0.3, 0.2], { sueur: true });
      }
      if (T >= e.oh6 - 0.05) {
        pose = { ...debout(T, 1.1), bg: G.tete(0.1 * Math.sin(T * 20)), bd: [-1.25, -0.25, -1.55], y: 0.12 };
        face = F("fou", "haut", ouv ? "hurle" : "beant", [0, 0], { sueur: true });
      }
      break;
    }
    case 6: {
      if (T0 < e.degel) {
        pose = { ...debout(T, 1.1), bg: G.tete(), bd: [-1.25, -0.25, -1.55], y: 0.12 };
        face = F("exorbite", "haut", "o", [0.3, 0], { sueur: true });
        break;
      }
      if (T < e.depart) {
        // il pose son micro, la tête basse
        const k = k01(T, e.pose7 - 0.35, e.pose7);
        pose = { ...debout(T, 1.1), torse: 0.3, bd: [mel(-1.0, -0.95, k), 0, mel(-1.6, -0.2, k)], bg: [-0.1, 0.05, -0.1], tete: [0, 0.35, 0] };
        face = F("mifermes", "inquiet", "tremble", [0, 0.5], { larmes: T > e.pose7 });
        droite = T < e.pose7 ? "micro" : "rien";
        break;
      }
      // il s'en va, dos voûté, en portant la table avec Brigitte
      p = [q.p[0] + 2.35, 0, q.p[2]];
      ry = PI / 2;
      pose = { ...marche(q.p[0] * 3.0, 0.6), torse: 0.32, tete: [0, 0.4, 0], bg: [0.45, 0.0, -0.1], bd: [0.45, 0.0, -0.1] };
      face = F("mifermes", "inquiet", "triste", [0, 0.5], { larmes: true });
      droite = "rien";
      break;
    }
    case 7: {
      // jailli de la POUBELLE, couvert d'épluchures
      const u = T - e.jaillit;
      const y = u < 0.22 ? mel(-1.9, 0.75, lisse(u / 0.22)) : 0.42 + 0.33 * Math.exp(-(u - 0.22) / 0.12) + 0.05 * Math.abs(Math.sin(T * 9));
      p = [q.p[0] - 0.62, y, q.p[2]];
      ech = 0.95;
      ry = T < e.on8 - 0.06 ? -0.75 : -0.2;
      pose = { ...debout(T, 1.1), bd: [-1.25, -0.25, -1.55], bg: [-2.75 + 0.25 * Math.sin(T * 19), 0.2, -0.2] };
      face = F("fou", "haut", ouv ? "hurle" : "beant", [-0.3, 0], { sueur: true });
      if (T >= e.on8 - 0.06) face = F("joie", "haut", "beant", [0, 0], { sueur: true });
      break;
    }
    default:
      break;
  }
  return { ...base, p, ry, pose, face, droite, ech };
}
export function brigitte(d: DonneesE, T0: number): Act | null {
  const e = d.e;
  const T = gele(e, T0);
  const s = sceneA(e, T0);
  const ouv = T0 === T ? parle(d, "brigitte", T0) : 0;
  const base = { id: "brigitte", role: "brigitte" as Role, ouv, casque: true };
  let droite: Tient = "stylo";
  let gauche: Tient = "fiches";
  if (s === 8) {
    // au pied de l'escalier, elle note la chute, fiches en main
    const Tr = T0;
    const choc = Tr >= e.rate9;
    return { ...base, p: [ESC.x - 3.05, 0, -4.6], ry: Tr >= e.etToi ? 0.25 : 0.75, pose: choc && Tr < e.on9 ? { ...debout(T, 2.0), ...tete2() } : Tr >= e.etToi ? { ...debout(T, 2.0), ...auCiel(T, 0.25, 12), y: 0.08 * Math.abs(Math.sin(T * 8)) } : { ...debout(T, 2.0), bg: [-0.95, -0.2, -1.35], bd: [-0.95, -0.35, -1.2 + 0.15 * Math.sin(T * 14)] }, face: Tr >= e.etToi ? F("joie", "haut", "grand_sourire") : choc ? F("exorbite", "haut", "o", [0.4, 0]) : cligne(T, 7, F("normal", "plat", "pince", [0.5, 0])), droite: choc ? "rien" : droite, gauche: choc ? "rien" : gauche };
  }
  const q = poste(e, T0);
  if (!q) return null;
  let p = place(q, 1);
  let ry = q.ry;
  let ech = q.ech;
  let pose: Pose = { ...debout(T, 2.0), bg: [-0.95, -0.15, -1.35], bd: [-0.95, -0.3, -1.2 + 0.12 * Math.sin(T * 13)], tete: [0, 0.12, 0] };
  let face = cligne(T, 7, F("normal", "plat", ouv ? "dents" : "pince", [0, 0.3]));
  /** elle analyse : l'index levé, regard au loin */
  const analyse = (x = 0) => {
    pose = { ...debout(T, 2.0), bg: [-0.95, -0.15, -1.35], bd: [-2.0 + 0.12 * Math.sin(T * 7), 0.25, -0.7], tete: [x, -0.05, 0.04 * Math.sin(T * 5)] };
    face = cligne(T, 7, F("normal", "fronces", ouv ? "dents" : "pince", [0, 0]));
  };
  switch (s) {
    case 0:
      if (T >= e.quel1 - 0.1) {
        analyse();
        face = F("rond", "haut", ouv ? "dents" : "extase", [0, 0]);
      }
      break;
    case 1:
      pose = { ...pose, y: 0.04 * Math.abs(Math.sin(T * 9 + 1)) };
      break;
    case 2:
      ry = q.ry - 0.35;
      if (T >= e.oh3 && T < e.cote - 0.05) {
        pose = { ...debout(T, 2.0), ...tete2() };
        face = F("exorbite", "haut", "o", [-0.4, 0.5]);
        droite = "rien";
        gauche = "rien";
      } else if (T >= e.cote - 0.05) analyse(-0.1);
      if (T >= e.cote2 - 0.1 && T < e.cest3) face = F("mifermes", "inquiet", ouv ? "dents" : "triste", [0, 0.3]);
      break;
    case 3:
      ry = T < e.et4 ? -0.75 : T < e.quatorze - 0.1 ? 0.7 : -0.6;
      if (T >= e.quatorze - 0.1) analyse();
      if (T >= e.vous4 - 0.1) {
        ry = 0.35;
        pose = { ...debout(T, 2.0), bg: [-0.95, -0.15, -1.35], bd: [-0.95, -0.3, -1.2 + 0.12 * Math.sin(T * 13)], tete: [0, 0.2, 0] };
        face = F("mifermes", "haut", "pince", [0, 0.5]);
      }
      break;
    case 4: {
      const k = k01(T, e.ah5 - 0.2, e.ah5);
      p = [p[0], p[1] - 1.5 * (1 - k), p[2]];
      pose = { ...debout(T, 2.0), torse: 0.12, bg: [-1.9, 0.1, -0.95], bd: [-1.75, 0.1, -0.95], tete: [-0.25, 0.08, -0.05] };
      face = cligne(T, 7, F("rond", "fronces", "pince", [-0.6, 0.3]));
      droite = "rien";
      gauche = "rien";
      break;
    }
    case 5: {
      const k = k01(T, e.il6 - 0.28, e.il6 - 0.03);
      p = [p[0], p[1] - 3.0 * (1 - k), p[2]];
      ry = 0.12;
      if (T < e.bonjour) analyse(0.15);
      else {
        pose = { ...debout(T, 2.0), bg: [-0.95, -0.15, -1.35], bd: G.bouche(), tete: [0.1, 0.1, 0] };
        face = F("exorbite", "inquiet", "tremble", [0.2, 0.2]);
      }
      if (T >= e.oh6 - 0.05) {
        pose = { ...debout(T, 2.0), ...tete2(), torse: 0.1 };
        face = F("plisse", "inquiet", "grimace");
        droite = "rien";
        gauche = "rien";
      }
      break;
    }
    case 6:
      if (T0 < e.degel) {
        pose = { ...debout(T, 2.0), ...tete2(), torse: 0.1 };
        face = F("exorbite", "haut", "o", [0.3, 0]);
        droite = "rien";
        gauche = "rien";
      } else if (T < e.depart) {
        const k = k01(T, e.pose7 - 0.15, e.pose7 + 0.2);
        droite = T < e.pose7 + 0.2 ? "micro" : "rien";
        gauche = "rien";
        pose = { ...debout(T, 2.0), torse: 0.28, bd: [mel(-1.0, -0.95, k), 0, mel(-1.6, -0.2, k)], bg: [-0.1, 0.05, -0.1], tete: [0, 0.35, 0] };
        face = F("mifermes", "inquiet", "triste", [0, 0.5], { larmes: T > e.pose7 + 0.2 });
      } else {
        p = [q.p[0] - 2.35, 0, q.p[2]];
        ry = PI / 2;
        pose = { ...marche(q.p[0] * 3.0 + 1.2, 0.6), torse: 0.34, tete: [0, 0.4, 0], bg: [-0.75, 0.0, -0.05], bd: [-0.75, 0.0, -0.05] };
        face = F("mifermes", "inquiet", "triste", [0, 0.5], { larmes: true });
        droite = "rien";
        gauche = "rien";
      }
      break;
    case 7: {
      const u = T - e.jaillit - 0.09;
      const y = u < 0 ? -1.9 : u < 0.22 ? mel(-1.9, 0.7, lisse(u / 0.22)) : 0.36 + 0.33 * Math.exp(-(u - 0.22) / 0.12) + 0.05 * Math.abs(Math.sin(T * 9 + 1));
      p = [q.p[0] + 0.66, y, q.p[2] + 0.05];
      ech = 0.95;
      ry = T < e.on8 - 0.06 ? -0.75 : -0.1;
      pose = { ...debout(T, 2.0), ...auCiel(T, 0.2, 17) };
      face = F("exorbite", "haut", "beant", [-0.4, 0]);
      droite = "micro";
      gauche = "rien";
      if (T >= e.on8 - 0.06) {
        pose = { ...debout(T, 2.0), bd: [-1.2, -0.2, -1.6], bg: G.quoi(0.2 * Math.sin(T * 8)) };
        face = F("grand", "haut", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true });
      }
      if (T >= e.je8 - 0.08) {
        pose = { ...debout(T, 2.0), bd: [-1.2, -0.2, -1.6], bg: [-0.95, -0.35, -1.75], tete: [0, -0.12, 0.12 * Math.sin(T * 6)] };
        face = F("ferme", "inquiet", ouv ? "beant" : "tremble", [0, 0], { rose: true, larmes: true });
      }
      break;
    }
    default:
      break;
  }
  return { ...base, p, ry, pose, face, droite, gauche, ech };
}

// ------------------------------------------------------------------ CLÉMENCE
export function clemence(d: DonneesE, T0: number): Act | null {
  const e = d.e;
  const s = sceneA(e, T0);
  if (s < 5) return null;
  const T = gele(e, T0);
  const ouv = T0 === T ? parle(d, "clemence", T0) : 0;
  const base = { id: "clemence", role: "clemence" as Role, ouv };
  if (s === 5 || (s === 6 && T0 < e.vide)) {
    let ry = -2.55;
    let pose: Pose = { ...debout(T, 3.0), torse: 0.12, bg: [-1.15 + 0.06 * Math.sin(T * 3), 0.1, -0.35], bd: [-0.9, -0.5, -0.8], tete: [0.35, 0.15, 0] };
    let face = cligne(T, 8, F("normal", "doux", "sourire", [0.3, 0.3], { rose: true }));
    if (T >= e.clem6 - 0.35) {
      ry = melA(-2.55, 0.65, k01(T, e.clem6 - 0.35, e.clem6 + 0.05));
      pose = { ...debout(T, 3.0), bg: [-0.35, 0.1, -0.5], bd: G.hanche(), tete: [0.25, 0, 0.08 * Math.sin(T * 2)] };
      if (T >= e.il6) face = F("rond", "haut", "sourire", [0.6, 0]);
    }
    if (T >= e.bonjour + 0.2) pose = { ...pose, bd: [-2.3, 0.35, -0.5 + 0.25 * Math.sin(T * 9)] };
    if (T >= e.je6) {
      pose = { ...pose, bd: G.hanche(), tete: [0.25, 0, 0.18] };
      face = F("rond", "un_haut", "smirk", [0.6, 0]);
    }
    if (T >= e.bus6 + 0.15) face = F("points", "un_haut", "pince", [0.6, 0]);
    if (T0 >= e.degel) ry = 1.3;
    return { ...base, p: CLEM_ARROSE, ry, pose, face, gauche: "arrosoir" };
  }
  if (s === 6) return null;
  if (s === 7) {
    // ---- S8 : debout sur le MURET, micro sorti de l'arrosoir, elle HURLE
    const h: V3 = [NORB_CLEM[0] - 1.52, 0, NORB_CLEM[2]];
    let p: V3 = CLEM_MURET;
    let ry = 0.35;
    let pose: Pose = { ...debout(T, 3.0), bd: [-1.25, -0.25, -1.55], bg: [-2.8 + 0.2 * Math.sin(T * 18), 0.3, -0.15], torse: -0.08, y: 0.08 * Math.abs(Math.sin(T * 12)), jg: [0, 0.15], jd: [0, 0.15] };
    let face = F("fou", "haut", ouv ? "hurle" : "beant", [0, 0], { rose: true });
    let gauche: Tient = "arrosoir";
    if (T >= e.quel8 - 0.1) face = F("joie", "haut", ouv ? "hurle" : "grand_sourire", [0, 0], { rose: true });
    if (T >= e.saute8) {
      const k = k01(T, e.saute8, e.toi8 + 0.1);
      p = [mel(CLEM_MURET[0], h[0], k), mel(CLEM_MURET[1], 0, k01(T, e.saute8 + 0.25, e.toi8)) + 0.7 * bosse(T, e.saute8, e.toi8), mel(CLEM_MURET[2], h[2], k)];
      ry = 0.5;
      pose = k < 1 ? { ...marche(T * 8, 1.0), bg: [-1.2, 0.9, -0.2], bd: [-1.25, -0.25, -1.55] } : { ...debout(T, 3.0), bd: [-0.95, -0.2, -1.5], bg: [-0.1, 0.12, -0.15], tete: [0.35, 0, 0.1] };
      face = F("normal", "haut", "grand_sourire", [0.6, 0], { rose: true });
      if (T > e.saute8 + 0.35) gauche = "rien";
    }
    if (T >= e.elle - 0.1) {
      ry = melA(0.5, -0.12, k01(T, e.elle - 0.1, e.main8));
      pose = { ...debout(T, 3.0), bg: [-0.12, 0.17, -0.12], bd: [-0.95, -0.2, -1.5], roulis: -0.04 * Math.sin(T * 4), tete: [0.3 * (1 - k01(T, e.main8, e.main8 + 0.3)) + 0.12, 0, -0.1] };
      face = F("joie", "doux", "grand_sourire", [0, 0], { rose: true });
    }
    if (T >= e.on8 - 0.06) pose = { ...debout(T, 3.0), y: 0.12 * Math.abs(Math.sin(T * 9 + 0.4)), bg: [-0.12, 0.17, -0.12], bd: [-2.8, 0.25, -0.2 + 0.15 * Math.sin(T * 12)] };
    return { ...base, p, ry, pose, face, gauche, droite: "micro" };
  }
  // ---- S9 : à la table, à côté de Norbert
  const q = poste(e, T)!;
  let ry = q.ry;
  let pose: Pose = { ...debout(T, 3.0), bd: [-0.95, -0.15, -1.55], bg: [-0.9, 0.35, -0.8 + 0.15 * Math.sin(T * 5 + 1)] };
  let face = cligne(T, 8, F("normal", "doux", ouv ? "dents" : "grand_sourire", [0, 0], { rose: true }));
  if (T >= e.et9 - 0.1) {
    ry = -1.0;
    face = F("rond", "haut", "sourire", [-0.6, 0], { rose: true });
  }
  if (T >= e.rate9) {
    face = F("exorbite", "haut", "o", [-0.6, 0]);
    pose = { ...debout(T, 3.0), ...tete2() };
  }
  if (T >= e.on9 - 0.06) {
    ry = q.ry;
    face = F("mifermes", "haut", ouv ? "dents" : "smirk", [0, 0], { rose: true });
    pose = { ...debout(T, 3.0), bd: [-0.95, -0.15, -1.55], bg: [-2.1, 0.3, -0.5 + 0.4 * Math.sin(T * 6)] };
  }
  if (T >= e.etToi - 0.06) {
    ry = q.ry - 0.05;
    face = cligne(T, 8, F("normal", "haut", "grand_sourire", [0, 0], { rose: true }));
    pose = { ...debout(T, 3.0), bd: [-0.95, -0.15, -1.55], bg: [-1.35, 0.1, -0.25], tete: [0, 0, -0.08] };
  }
  if (T > e.ralenti9b + 0.55) {
    pose = { ...debout(T, 3.0), ...auCiel(T + 0.2, 0.15, 11), y: 0.08 * Math.abs(Math.sin(T * 9 + 1)) };
    face = F("joie", "haut", "grand_sourire", [0, 0], { rose: true });
  }
  return { ...base, p: place(q, 1), ry, pose, face, tenue: "veste", casque: true, droite: "micro" };
}

// ------------------------------------------------------------------ Le PUBLIC (fenêtres, trottoir, tribunes, bus)
type Humeur = "calme" | "ola" | "consterne" | "joie" | "fige" | "absent";
export function humeur(e: Ev, T: number): Humeur {
  const s = sceneA(e, T);
  if (s === 1) return "ola";
  if (s === 3) return T < e.demarre ? "joie" : "consterne";
  if (s === 5) return T >= e.oh6 - 0.05 ? "consterne" : "calme";
  if (s === 6) return T < e.degel ? "fige" : T < e.depart ? "consterne" : "absent";
  if (s === 7) return T < e.jaillit ? "absent" : "joie";
  if (s === 8) return T < e.rate9 ? "calme" : T < e.etToi - 0.3 ? "consterne" : "ola";
  return "calme";
}
function supporter(e: Ev, T0: number, g: number, x: number): { pose: Pose; face: Face; ouv: number } {
  const T = gele(e, T0);
  switch (humeur(e, T0)) {
    case "ola": {
      // la ola court d'ouest en est
      const v = Math.max(0, Math.sin(T * 5.2 - x * 0.5)) ** 0.6;
      return { pose: { ...debout(T, g), y: 0.12 * v, bg: [mel(-0.4, -2.95, v), 0.18, -0.2], bd: [mel(-0.4, -2.95, v), 0.18, -0.2] }, face: F("joie", "haut", "grand_sourire"), ouv: v > 0.6 ? 2 : 0 };
    }
    case "joie":
      return { pose: { ...debout(T, g), y: 0.14 * Math.abs(Math.sin(T * 9 + g)), ...auCiel(T + g, 0.3, 15) }, face: F("joie", "haut", "beant"), ouv: 3 };
    case "consterne":
      return { pose: { ...debout(T, g), ...tete2(), torse: 0.08, tete: [0.12 * Math.sin(T * 2 + g), 0.1, 0] }, face: F(g % 2 < 1 ? "exorbite" : "plisse", "inquiet", g % 2 < 1 ? "o" : "grimace"), ouv: 0 };
    case "fige":
      return { pose: { ...debout(T, g), ...tete2(), torse: 0.08 }, face: F("exorbite", "haut", "o"), ouv: 0 };
    default:
      return { pose: { ...debout(T, g), bg: [-0.6 + 0.2 * Math.sin(T * 1.6 + g), 0.15, -0.7], bd: [-0.6, 0.15, -0.7], tete: [0.35 * Math.sin(T * 0.9 + g * 2), 0, 0] }, face: cligne(T, g, F("normal", "haut", "sourire")), ouv: 0 };
  }
}
/** Fenêtres occupées par un supporter (nord : une sur deux ; sud : quelques-unes). */
export const LOGES: Array<{ x: number; y: number; sud: boolean; g: number }> = [
  ...MAISONS_N.flatMap((m) => fenetres(m)).filter((f, i) => f.e <= 1 && i % 2 === 0).map((f, i) => ({ x: f.x, y: f.y, sud: false, g: i + 1 })),
  ...MAISONS_S.flatMap((m) => fenetres(m)).filter((f, i) => f.e <= 1 && i % 2 === 0).map((f, i) => ({ x: f.x, y: f.y, sud: true, g: i + 40 })),
];
export function publicA(d: DonneesE, T: number): Act[] {
  const e = d.e;
  const s = sceneA(e, T);
  if (s === 0 || s === 2 || s === 4) return [];
  const out: Act[] = [];
  const h = humeur(e, T);
  const un = (id: string, i: number, p: V3, ry: number, o: Partial<Act> = {}) => {
    const S = supporter(e, T, i, p[0]);
    out.push({ id, role: "fig", look: LOOKS[i % LOOKS.length], p, ry, pose: S.pose, face: S.face, ouv: S.ouv, echarpe: true, ...o });
  };
  if (h !== "absent") for (const l of LOGES) un(`loge${l.g}`, l.g, [l.x, l.y - 1.42, l.sud ? SUD - 0.34 : NORD + 0.34], l.sud ? PI : 0, { buste: true, ech: 0.74 });
  if (h !== "absent") {
    // les supporters du trottoir
    const P: Record<number, Array<[number, number, number]>> = {
      1: [[-5.3, -6.9, 0.2], [-7.3, -6.5, 0.25], [4.6, -8.2, -0.35], [6.3, -8.9, -0.4]],
      3: [[15.6, -4.2, 0.6], [28.6, -4.6, -0.5], [30.2, -5.0, -0.6]],
      5: [[-0.4, -8.4, -0.35], [1.3, -8.8, -0.4], [-11.6, -5.8, 0.6]],
      6: [[-0.4, -8.4, -0.35], [1.3, -8.8, -0.4], [-11.6, -5.8, 0.6]],
      7: [[-1.6, -7.8, 0.1], [0.2, -8.3, 0.0], [2.0, -7.9, -0.1], [9.2, -7.6, -0.3], [-9.6, -6.0, 0.4], [3.4, -8.8, -0.1]],
    };
    (P[s] ?? []).forEach(([x, z, ry], i) => un(`rue${i}`, i + 2, [x, 0, z], ry));
    if (s === 8)
      TRIBUNES.forEach((tb, k) => {
        for (let r = 0; r < 3; r++)
          for (let c = 0; c < 3; c++) {
            const i = k * 9 + r * 3 + c;
            un(`trib${i}`, i, [tb.x - 1.35 + c * 1.35, 0.45 + r * 0.62, -7.6 - r * 1.15], (ESC.x - tb.x) * 0.06, {});
          }
      });
  }
  if (s === 3) {
    // dans le bus : chauffeur impassible, trois passagers hilares
    const xb = busX(e, T);
    out.push({ id: "chauffeur", role: "chauffeur", p: [xb + BUS.l / 2 - 1.25, 0.25, VOIE_BUS - 0.35], ry: PI / 2, ech: 0.9, pose: { ...debout(T, 9), bg: [-1.2, 0.1, -0.3], bd: [-1.2, 0.1, -0.3] }, face: cligne(T, 9, F("mifermes", "plat", "droite")), ouv: 0, buste: true });
    for (let i = 0; i < 3; i++) out.push({ id: `pass${i}`, role: "fig", look: LOOKS[(i * 2 + 1) % 8], p: [xb - 2.8 + i * 1.9, 0.25, VOIE_BUS - 0.55], ry: PI - 0.3, ech: 0.9, pose: { ...debout(T, i), bg: [-2.6 + 0.3 * Math.sin(T * 9 + i), 0.2, -0.3], bd: [-0.4, 0.2, -0.5] }, face: F("joie", "haut", "grand_sourire"), ouv: 0, buste: true });
  }
  return out;
}

const memoA = new Map<string, Act[]>();
export function acteurs(d: DonneesE, T: number): Act[] {
  const cle = T.toFixed(4);
  let l = memoA.get(cle);
  if (!l) {
    l = [norbert(d, T), jacky(d, T), brigitte(d, T), clemence(d, T), ...publicA(d, T)].filter((a): a is Act => !!a);
    if (memoA.size > 300) memoA.clear();
    memoA.set(cle, l);
  }
  return l;
}
export const acteur = (d: DonneesE, T: number, id: string): Act | null => acteurs(d, T).find((a) => a.id === id) ?? null;

// ------------------------------------------------------------------ Objets animés (pur)
/** La TARTINE : dans le grille-pain, en main, jonglée, en chute lente, collée au sol côté beurre. `null` = tenue ou absente. */
export function tartine(d: DonneesE, T0: number): { p: V3; r: V3; colle: number } | null {
  const e = d.e;
  if (sceneA(e, T0) !== 2) return null;
  const T = rejoue(e, T0);
  const G0 = dans(CUISINE, GUERIDON.x + 0.35, GUERIDON.h + 0.1, GUERIDON.z + 0.15);
  if (T < e.toast3) return null;
  if (T < e.prend3) {
    // elle saute du grille-pain et se pose, beurrée, sur l'assiette
    const u = borne((T - e.toast3) / 0.5);
    return { p: [G0[0] - 0.55 * (1 - u), G0[1] + 1.3 * Math.sin(PI * u), G0[2]], r: [2 * PI * u, 0, 0], colle: 0 };
  }
  if (T < e.lache3) return null;
  const sol = dans(CUISINE, CHUTE[0], 0.05, CHUTE[1]);
  const m = dans(CUISINE, CHUTE[0], 2.05, CHUTE[1]);
  if (T < e.tombe3) {
    // deux petits rebonds sur les doigts
    const u = (T - e.lache3) / (e.tombe3 - e.lache3);
    const y = Math.abs(Math.sin(u * PI * 2)) * 0.75;
    return { p: [m[0] + 0.25 * Math.sin(u * 9), m[1] + y, m[2]], r: [u * 9, 0.3, u * 5], colle: 0 };
  }
  if (T < e.splat3) {
    const u = (T - e.tombe3) / (e.splat3 - e.tombe3);
    const y = mel(m[1] + 0.55 * Math.sin(PI * Math.min(1, u * 2.2)) * (u < 0.455 ? 1 : 0), sol[1], u < 0.3 ? 0 : ((u - 0.3) / 0.7) ** 1.6);
    // finit beurre contre le sol (rotation totale = nombre impair de demi-tours)
    return { p: [mel(m[0], sol[0], u), y, m[2]], r: [3 * PI * u, 0.25, 0.5 * Math.sin(PI * u)], colle: 0 };
  }
  return { p: sol, r: [3 * PI, 0.25, 0], colle: Math.min(1, (T - e.splat3) / 0.12) };
}
/** Le bus : x de son milieu ; portes (1 ouvertes). */
export function busX(e: Ev, T: number): number {
  const u = Math.max(0, T - e.part4);
  return 21.2 + 3.2 * u * u + 0.4 * u;
}
export const portesBus = (e: Ev, T: number) => 1 - k01(T, e.ferme4, e.ferme4 + 0.3);
/** Le PAPIER froissé en vol (S7), puis dans la poubelle. */
export function papier(d: DonneesE, T: number): V3 | null {
  const e = d.e;
  if (T < e.vol0 || T > e.vol1 + 0.35) return null;
  const a: V3 = [NORB_CLEM[0] + 0.75, 2.75, NORB_CLEM[2] + 0.1];
  const b: V3 = [POUBELLE[0], 1.35, POUBELLE[2]];
  if (T < e.vol1) {
    const u = (T - e.vol0) / (e.vol1 - e.vol0);
    return [mel(a[0], b[0], u), mel(a[1], b[1], u) + 4 * 3.6 * u * (1 - u), mel(a[2], b[2], u)];
  }
  return [b[0], Math.max(0.35, b[1] - 4.0 * (T - e.vol1)), b[2]];
}
/** Couvercle de la poubelle (0 fermé, 1 grand ouvert) : ouvert pour le lancer, il se referme tout seul… puis EXPLOSE. */
export function couvercle(e: Ev, T: number): number {
  const s = sceneA(e, T);
  if (s < 6) return 0.0;
  if (s === 6) return T < e.vide ? 0 : 1 - k01(T, e.couvercle7 - 0.12, e.couvercle7) + 0.06 * Math.max(0, sursaut(T, e.couvercle7, 30, 0.1));
  if (s === 7) return T < e.jaillit ? 0.05 * Math.max(0, Math.sin(T * 26)) * k01(T, e.toi8, e.elle) : 1.0 + 0.15 * sursaut(T, e.jaillit + 0.1, 20, 0.2);
  return 0;
}
/** Gouttes en arc (sueur S6, larmes de Brigitte S8, arrosoir) : positions à l'instant T. */
export function gouttes(d: DonneesE, T0: number): Array<{ p: V3; k: number; c: string }> {
  const e = d.e;
  const T = gele(e, T0);
  const s = sceneA(e, T0);
  const out: Array<{ p: V3; k: number; c: string }> = [];
  const jet = (o: V3, dx: number, dz: number, vy: number, n: number, g: number, c = "#58C6FF", taille = 0.17) => {
    for (let i = 0; i < n; i++) {
      const u = ((T * 1.5 + i / n + g) % 1) * 1.05;
      const a = alea(i * 3 + g * 17) - 0.5;
      const y = o[1] + vy * u - 4.6 * u * u;
      if (y < 0.05) continue;
      out.push({ p: [o[0] + dx * u + 0.35 * a * u, y, o[2] + dz * u + 0.3 * a * u], k: taille * (1 - 0.35 * u), c });
    }
  };
  if ((s === 5 && T >= e.sueur1) || (s === 6 && T0 < e.degel)) {
    const n = acteur(d, T, "norbert");
    if (n) {
      const sq = squeletteA(n);
      const fort = s === 5 && T > e.je6 ? 0.8 : 1;
      jet(pt(sq.torse, [-0.62, 0.72, 0.1]), -1.5 * Math.cos(n.ry) * fort, 1.5 * Math.sin(n.ry) * 0 + 0.4, 3.0 * fort, 16, 0.1);
      if (T >= e.sueur2) jet(pt(sq.torse, [0.62, 0.72, 0.1]), 1.5 * Math.cos(n.ry) * fort, 0.4, 3.0 * fort, 16, 0.4);
    }
  }
  if (s === 5 && T < e.clem6 + 0.1) {
    const c = acteur(d, T, "clemence");
    if (c) {
      const m = mainDe(c, "g");
      jet([m[0] - 0.55, m[1] - 0.1, m[2] - 0.65], -0.5, -0.7, 0.5, 14, 0.7, "#BFEBFF", 0.08);
    }
  }
  if (s === 7 && T >= e.je8 - 0.05) {
    const b = acteur(d, T, "brigitte");
    if (b) for (const c of [1, -1]) jet(surTete(b, [c * 0.18, 0.45, 0.45]), c * 1.1, 0.8, 2.2, 14, c > 0 ? 0.2 : 0.6, "#8AD8FF", 0.11);
  }
  return out;
}
/** Confettis de la rue (S8, dès que la poubelle explose ; S9, plan final). */
export function confettis(e: Ev, T: number): Array<{ p: V3; r: V3; c: string }> {
  const s = sceneA(e, T);
  const COUL = ["#FF3B30", "#FFD60A", "#34C759", "#0A84FF", "#FF9F0A", "#BF5AF2", "#FF6FB5"];
  const out: Array<{ p: V3; r: V3; c: string }> = [];
  const pluie = (t0: number, cx: number, cz: number, l: number, pz: number, n: number) => {
    const u = T - t0;
    if (u < 0) return;
    for (let i = 0; i < n; i++) {
      const a = alea(i + 5);
      const b = alea(i + 211);
      const v = 1.7 + 1.3 * alea(i + 71);
      const h = 9.5;
      const y0 = u < 0.45 ? 2 + (h - 2) * Math.sin((PI / 2) * (u / 0.45)) * (0.45 + 0.55 * alea(i + 9)) : 2 + (h - 2) * (0.45 + 0.55 * alea(i + 9)) - v * (u - 0.45);
      const y = u < 0.45 ? y0 : ((y0 % h) + h) % h;
      const k = u < 0.45 ? u / 0.45 : 1;
      out.push({ p: [cx + (a - 0.5) * l * k + 0.3 * Math.sin(T * 3 + i), Math.max(0.06, y), cz + (b - 0.5) * pz * k], r: [T * 5 + i, T * 3 + i * 2, i], c: COUL[i % COUL.length] });
    }
  };
  if (s === 7) pluie(e.jaillit, 1, -4.6, 22, 9, 170);
  if (s === 8) pluie(e.etToi - 0.25, ESC.x + 0.6, -5, 18, 9, 170);
  return out;
}
/** Le CHIEN et sa corne de brume : place, orientation, corne qui souffle. */
export function chien(e: Ev, T: number): { p: V3; ry: number; souffle: number } | null {
  const s = sceneA(e, T);
  const cors = cornes(e);
  const souffle = cors.some((c) => T >= c && T < c + 0.75) ? 1 : 0;
  if (s === 1) return { p: [-3.3, 0, -6.4], ry: 0.15, souffle };
  if (s === 3) return { p: [17.6, 0, -4.9], ry: 0.1, souffle };
  if (s === 5 || (s === 6 && T < e.depart)) return { p: [-1.7, 0, -7.0], ry: -0.3, souffle };
  if (s === 7 && T >= e.jaillit) return { p: [1.9, 0, -4.2], ry: 0.15, souffle };
  if (s === 8) return { p: [ESC.x + 6.7, 0, -2.4], ry: -0.4, souffle };
  return null;
}
/** Instants des coups de corne de brume (image et son). */
export const cornes = (e: Ev): number[] => [e.tout + 0.5, e.jaillit + 0.35, e.ralenti9b + 0.6];

// ------------------------------------------------------------------ HABILLAGE DE RETRANSMISSION (collé à la caméra)
export type Incrust = { quoi: "score" | "ralenti" | "direct" | "hors"; a?: string; sa?: number; b?: string; sb?: number; t0: number; t1: number };
export function incrustations(e: Ev): Incrust[] {
  const S = e.cuts.scene;
  const n = (b: string, sb: number, t0: number, t1: number, a = "NORBERT", sa = 0): Incrust => ({ quoi: "score", a, sa, b, sb, t0, t1 });
  return [
    { quoi: "direct", t0: 0, t1: e.degel },
    { quoi: "hors", t0: e.pose7 + 0.3, t1: e.et8 - 0.1 },
    { quoi: "direct", t0: e.et8 - 0.05, t1: e.fin + 1 },
    n("TARTINE", 0, e.norbert3 + 0.2, e.splat3 + 0.05),
    n("TARTINE", 1, e.splat3 + 0.05, e.rejoue3),
    { quoi: "ralenti", t0: e.rejoue3, t1: S[3] },
    n("BUS", 13, S[3] + 0.3, e.demarre + 0.1),
    n("BUS", 14, e.demarre + 0.1, S[4]),
    n("POUBELLE", 0, e.et8, S[8], "NORBERT", 1),
    n("MARCHE", 0, e.et9, e.marche9 + 0.1, "JACKY"),
    n("MARCHE", 1, e.marche9 + 0.1, e.rejoue9, "JACKY"),
    { quoi: "ralenti", t0: e.rejoue9, t1: e.finRejoue9 },
  ];
}

// ------------------------------------------------------------------ LA MINIATURE (pose forcée : caméra au champ FOV_MINI)
export const MINI = { norbert: dans(CUISINE, -0.4, 0, 1.2), jacky: dans(CUISINE, 0.73, 0.71, -2.85) };
export function acteursMini(T: number): Act[] {
  return [
    { id: "norbert", role: "norbert", p: MINI.norbert, ry: 0.1, pose: { ...debout(T, 0.4), tete: [0, -0.04, 0.05], bg: [-0.1, 0.1, -0.1], bd: [-0.1, 0.1, -0.1] }, face: F("exorbite", "inquiet", "tremble", [0, 0], { sueur: true }), ouv: 0, tenue: "pyjama", joue: true, hd: true },
    { id: "jacky", role: "jacky", p: MINI.jacky, ry: -0.15, pose: { ...debout(T, 1.1), bd: [-0.5, -0.7, -1.4], bg: [-0.5, 0.7, -1.4] }, face: F("fou", "haut", "hurle", [0, 0], { sueur: true }), ouv: 3, casque: true },
  ];
}
