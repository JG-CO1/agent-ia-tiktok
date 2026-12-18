/**
 * « Règle n°13 de la ville : une bougie par habitant devant sa porte » (bougies) — l'histoire, image par image. Fichier PUR (aucun DOM,
 * aucun tsx) : lu par les plans, le dessin et les sons. Tout est calé sur les MOTS de la voix (repères [scène, mot] de
 * `npx tsx scripts/mots.ts regle-bougie`) : `t(d, s, k)` = début réel du mot k de la scène s (minutage + 0,13 s, cf. `decalage_mots`),
 * `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot. Aucun temps absolu : seules les durées internes d'une action
 * (une allumette, un souffle, une course) sont en secondes.
 *
 * LA RÈGLE VISIBLE : devant chaque porte, une bougie par habitant (photophores sur la marche) ; toute la rue scintille. Les VEILLEURS
 * (longs manteaux gris anthracite, chapeaux ronds, éteignoir de laiton à clochette, registre) comptent les flammes et soufflent celles
 * qui sont en trop. Devant la maison n°12, TROIS bougies pour deux habitants : la TROISIÈME FLAMME se penche toujours vers le narrateur,
 * où qu'il soit (une boussole) ; quand il est dans la maison, elle se penche vers la fenêtre.
 *
 * Personnages (apparence identique d'un plan à l'autre) : le NARRATEUR (12 ans) : bonnet jaune moutarde, manteau vert sapin, écharpe rayée
 * rouge et blanc, moufles grises, bottes ; à 5 ans, la même tenue, plus petit. SA MÈRE (~40 ans) : manteau de laine rouge brique, longue
 * tresse châtain, mitaines ; dans le souvenir, chemise de nuit crème. Les VEILLEURS (trois). Les voisins (fenêtres, seuil d'en face),
 * une famille de trois qui allume ses bougies (scène 1), deux bébés (le souvenir).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { ALLUME, MAISONS, B1, B2, B3, BERCEAU, BOUGIES, DEVANT, FAMILLE, FENETRE, FENETRES, FZ, LIT, MARCHE, MAT, PORTE, TROP1, TROP2, VOISINES, loc, solY, type Bougie, type Maison, type V3 } from "./monde";
import { G, H, PI, accroupi, alea, bras, court, debout, frisson, genou, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, tete, tremble, vers, type Mb, type Pose } from "./poses";

export type DonneesB = DonneesConte & {
  mots: Minutage["mots"];
  /** retard de la piste audio sur le minutage (s) */
  dec: number;
  /** [début réel, fin réelle] de chaque mot, par scène */
  mw: Array<Array<[number, number]>>;
};
export const N = (c: { data: unknown }) => c.data as DonneesB;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesB {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesB["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesB, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesB, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesB, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Bouche (0 fermée, 1, 2) entre deux instants. */
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesB) {
  return {
    // 1 la règle
    snuffA: t(d, 0, 4) - 0.25,
    chaqueP: cut(d, 0, 6),
    allA: t(d, 0, 9) - 0.25,
    allB: t(d, 0, 11) + 0.05,
    allC: t(d, 0, 13) + 0.15,
    uneP: cut(d, 0, 17),
    trop: t(d, 0, 20),
    veilleurs1: t(d, 0, 23),
    snuffB: t(d, 0, 26) - 0.02,
    // 2 les veilleurs
    s2: cut(d, 1, 0),
    brille: t(d, 1, 7),
    veilleursP: cut(d, 1, 8),
    eteignoirs: t(d, 1, 14),
    comptentP: cut(d, 1, 15),
    flammes2: t(d, 1, 18),
    jamaisP: cut(d, 1, 22),
    jamais: t(d, 1, 27),
    // 3 trois bougies
    s3: cut(d, 2, 0),
    deux: t(d, 2, 4),
    pourtantP: cut(d, 2, 10),
    l1: t(d, 2, 11),
    l2: t(d, 2, 14),
    l3: t(d, 2, 16) + 0.1,
    troisiemeP: cut(d, 2, 17),
    pencheP: cut(d, 2, 22),
    moi3: t(d, 2, 25),
    // 4 les voisins, les veilleurs frappent
    s4: cut(d, 3, 0),
    chuchot: t(d, 3, 2),
    frappeP: cut(d, 3, 6),
    frappe: t(d, 3, 9),
    soir2: t(d, 3, 10) - 0.08,
    soir3: t(d, 3, 13) - 0.12,
    rallumeP: cut(d, 3, 14),
    rallume4: t(d, 3, 19) + 0.15,
    mainsP: cut(d, 3, 21),
    // 5 douze ans
    s5: cut(d, 4, 0),
    honteP: cut(d, 4, 6),
    honte: t(d, 4, 8),
    souffleP: cut(d, 4, 9),
    souffle: t(d, 4, 10),
    eteinte: t(d, 4, 14) - 0.25,
    froidP: cut(d, 4, 15),
    froid: t(d, 4, 19),
    mainP: cut(d, 4, 21),
    lachait: t(d, 4, 24),
    // 6 à genoux
    s6: cut(d, 5, 0),
    courant: t(d, 5, 5),
    rallumeP6: cut(d, 5, 6),
    rallume6: t(d, 5, 10) + 0.05,
    genouxP: cut(d, 5, 11),
    ditP: cut(d, 5, 16),
    dit: t(d, 5, 18),
    ditF: f(d, 5, 21),
    // 7 une minute (souvenir doré)
    s7: cut(d, 6, 0),
    soeurP: cut(d, 6, 6),
    minute: t(d, 6, 12),
    pendantP: cut(d, 6, 13),
    doigtP: cut(d, 6, 17),
    tenu: t(d, 6, 19),
    doigt: t(d, 6, 21),
    // 8 la flamme (les années)
    s8: cut(d, 7, 0),
    cinqP: cut(d, 7, 5),
    presentP: cut(d, 7, 9),
    flamme8P: cut(d, 7, 15),
    penche8: t(d, 7, 19),
    parceP: cut(d, 7, 22),
    lache: t(d, 7, 27),
    // 9 ce soir, c'est moi
    s9: cut(d, 8, 0),
    m1: t(d, 8, 3) - 0.1,
    m2: t(d, 8, 5) + 0.05,
    quiP: cut(d, 8, 4),
    m3: t(d, 8, 8) + 0.1,
    appelP: cut(d, 8, 9),
    r14P: cut(d, 8, 16),
    questionP: cut(d, 8, 19),
    soufflerP: cut(d, 8, 26),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesB, Ev>();
export const E = (d: DonneesB): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};
export const lin = (pts: Array<[number, number]>, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / Math.max(1e-4, pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};

// ------------------------------------------------------------------ Lumière, neige, périodes
/** 0 crépuscule bleu (scènes 1-2) → 1 nuit bleu profond (scène 3 et suivantes). */
export function nuit(d: DonneesB, T: number): number {
  const e = E(d);
  return lin([[0, 0], [e.s2, 0.15], [e.s3 - 0.3, 0.55], [e.s3, 1]], T);
}
/** Le souvenir (maternité, gros plan des mains) : scène 7. */
export const souvenir = (d: DonneesB, T: number) => T >= E(d).s7 && T < E(d).s8;
/** Densité de la neige qui tombe. */
export function densiteNeige(d: DonneesB, T: number): number {
  const e = E(d);
  if (T < e.s3) return 0.55;
  if (T < e.s4) return 0.75;
  if (T < e.frappeP) return 0.7;
  if (T < e.rallumeP) return T < e.soir2 ? 0.8 : T < e.soir3 ? 1.3 : 1.0;
  if (T < e.s5) return 0.9;
  if (T < e.s6) return 0.6;
  if (T < e.s7) return 1.0;
  if (T < e.s9) return 0.8;
  return 0.75;
}
/** Fondus des « trois soirs de suite » (scène 4) et du montage des années (scène 8) : voile noir bref (0 → 1). */
export function fondu(d: DonneesB, T: number): number {
  const e = E(d);
  let n = 0;
  for (const c of [e.soir2, e.soir3]) n = Math.max(n, 1 - Math.min(1, Math.abs(T - c) / 0.14));
  return n;
}

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "fils" | "mere" | "jeune" | "veilleur" | "voisin" | "voisine" | "pere" | "enfant" | "bebe" | "buste";
/** Objets tenus : la perche de l'éteignoir (pointe en monde, ou sur l'épaule), le registre, la lanterne levée, la longue allumette, un bébé. */
export type Tient = { perche?: V3 | "epaule"; registre?: boolean; lanterne?: boolean; allumette?: number; bebe?: boolean };
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; rx?: number; ech?: number; pose: Pose; face: Face; ouv: number; tient?: Tient; opac?: number };
/** Fumée d'une flamme éteinte (âge en s). */
export type Fumee = { p: V3; age: number };
export type Scene = { acts: Act[]; fumees: Fumee[]; lueurs: Array<{ p: V3; k: number }> };

type Sq = ReturnType<typeof squelette>;
const sqDe = (a: { p: V3; ry: number; pose: Pose; ech?: number; rx?: number }): Sq => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
export const mainD = (a: Act): V3 => pt(sqDe(a).coudeD, [0, -0.5, 0.04]);
export const mainG = (a: Act): V3 => pt(sqDe(a).coudeG, [0, -0.5, 0.04]);
export const poitrine = (a: Act): V3 => pt(sqDe(a).torse, [0, 0.55, 0.2]);
/** Le registre tenu par un veilleur : centre de la page, normale de la page (vers le ciel) et direction « haut du texte » (même repère que persos.tsx). */
export function registreDe(a: Act): { p: V3; n: V3; h: V3 } {
  const sq = sqDe(a);
  const p = pt(sq.coudeG, [0.1, -0.56, 0.24]);
  const q = pt(sq.coudeG, [0.1, -0.56 + 0.62, 0.24 - 0.78]);
  const h = pt(sq.coudeG, [0.1, -0.56 - 0.78, 0.24 - 0.62]);
  return { p, n: [p[0] - q[0], p[1] - q[1], p[2] - q[2]], h: [h[0] - p[0], h[1] - p[1], h[2] - p[2]] };
}

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
/** Trajet par points [x, z, instant] (pieds sur le sol de la rue) ; vitesse et phase de marche. */
function trajet(pts: Array<[number, number, number]>, T: number, pas = 2.2): Chemin {
  const sol = (x: number, z: number): V3 => [x, solY(x), z];
  if (T <= pts[0][2]) return { p: sol(pts[0][0], pts[0][1]), ry: Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), vit: 0, phase: 0 };
  let dist = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0, t0] = pts[i - 1];
    const [x1, z1, t1] = pts[i];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (T <= t1) {
      const k = lisse((T - t0) / Math.max(1e-3, t1 - t0)) * 0.3 + ((T - t0) / Math.max(1e-3, t1 - t0)) * 0.7;
      return { p: sol(mel(x0, x1, k), mel(z0, z1, k)), ry: l > 0.01 ? Math.atan2(x1 - x0, z1 - z0) : i > 1 ? Math.atan2(x0 - pts[i - 2][0], z0 - pts[i - 2][1]) : 0, vit: l > 0.01 ? l / Math.max(1e-3, t1 - t0) : 0, phase: (dist + l * k) * pas };
    }
    dist += l;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  return { p: sol(b[0], b[1]), ry: Math.atan2(b[0] - a[0], b[1] - a[1]), vit: 0, phase: dist * pas };
}
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 2.6 ? court(c.phase, 1.5) : marche(c.phase, Math.min(1.0, 0.55 + 0.35 * c.vit)));
/** Point au sol devant la maison n°12, en coordonnées locales (x le long de la façade, z vers la rue). */
export const L12 = (x: number, z: number): V3 => {
  const p = loc(FAMILLE, [x, 0, z]);
  return [p[0], solY(p[0]), p[2]];
};
/** Sur la marche de la maison n°12. */
const M12 = (x: number, z: number): V3 => loc(FAMILLE, [x, MARCHE.h, z]);
const PX = FAMILLE.px ?? 0;
const vu = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Les veilleurs
const VC = { v1: 1, v2: 2, v3: 3 };
const fVeilleur = (k = 0): Face => (k > 0.5 ? F("normal", "colere", "pince", [0, 0.2], ["rides"]) : F("normal", "plat", "ferme", [0, 0.25], ["rides"]));
/** Un veilleur qui baisse la perche sur une flamme (de `t0` - 0,5 à `t0` + 0,4) ; ailleurs, perche sur l'épaule. */
function veilleur(id: string, p: V3, ry: number, T: number, o: { pose?: Pose; cible?: V3; t0?: number; registre?: boolean; lanterne?: boolean; face?: Face; ech?: number } = {}): Act {
  let pose = o.pose ?? debout(T, VC[id as keyof typeof VC] ?? 0);
  let perche: V3 | "epaule" = "epaule";
  if (o.cible && o.t0 !== undefined) {
    const k = k01(T, o.t0 - 0.7, o.t0 - 0.1) * (1 - k01(T, o.t0 + 0.35, o.t0 + 0.9));
    if (k > 0.02) {
      pose = bras(pose, mixM([-0.35, 0.18, -2.0], H.perche(0.15), k), mixM(pose.bg, H.perche(0.25), k));
      pose = { ...pose, torse: (pose.torse ?? 0) + 0.12 * k };
      const descente = k01(T, o.t0 - 0.35, o.t0 - 0.02) * (1 - k01(T, o.t0 + 0.3, o.t0 + 0.7));
      perche = [o.cible[0], o.cible[1] + 0.12 + 0.6 * (1 - descente), o.cible[2]];
    }
  }
  if (o.registre) pose = bras(pose, H.ecrit(T), H.registre());
  if (o.lanterne) pose = bras(pose, undefined, [-2.1, 0.25, -0.6]);
  return { id, role: "veilleur", v: VC[id as keyof typeof VC] ?? 0, p, ry, ech: o.ech ?? 1.08, pose: tete(pose, 0.15 * Math.sin(T * 0.7 + p[0]), 0.08), face: o.face ?? fVeilleur(), ouv: 0, tient: { perche, registre: o.registre, lanterne: o.lanterne } };
}
/** Bougie la plus proche d'un point (pour pointer la perche en comptant). */
function bougiesDe(m: Maison): Bougie[] {
  return BOUGIES.filter((b) => b.m === m.id);
}

// ------------------------------------------------------------------ Scène 1 : la rue au crépuscule, les bougies en trop
function regle(d: DonneesB, sc: Scene, T: number): void {
  const e = E(d);
  // le veilleur 1 souffle la bougie en trop de la maison TROP1 (accroche)
  const b1 = BOUGIES.find((b) => b.id === "trop1")!;
  const pv1 = loc(TROP1, [TROP1.px ?? 0, 0, MARCHE.p + 1.35]);
  pv1[1] = solY(pv1[0]);
  sc.acts.push(veilleur("v1", pv1, PI + 0.15, T, { cible: b1.p, t0: e.snuffA, lanterne: false, face: fVeilleur(T > e.snuffA - 0.6 && T < e.snuffA + 0.6 ? 1 : 0) }));
  // le veilleur 3, plus haut dans la rue, lanterne levée ; le veilleur 2 traverse vers la maison TROP2
  const c3 = trajet([[-64, 3.2, 0], [-60, 3.0, e.uneP]], T, 2.0);
  sc.acts.push(veilleur("v3", c3.p, c3.ry, T, { pose: allure(c3, T, 3), lanterne: true }));
  const b2 = BOUGIES.find((b) => b.id === "trop2")!;
  const pv2 = loc(TROP2, [TROP2.px ?? 0, 0, MARCHE.p + 1.35]);
  const c2 = trajet([[-52, -1.0, 0], [-47.5, 1.8, e.uneP], [pv2[0] - 0.2, pv2[2], e.veilleurs1 - 0.05], [pv2[0] - 0.2, pv2[2] + 0.001, e.veilleurs1 + 9]], T, 2.0);
  sc.acts.push(veilleur("v2", c2.p, c2.vit > 0.05 ? c2.ry : melA(c2.ry, vu(c2.p, b2.p), k01(T, e.veilleurs1 - 0.2, e.veilleurs1 + 0.3)), T, { pose: allure(c2, T, 2), cible: b2.p, t0: e.snuffB, face: fVeilleur(T > e.snuffB - 0.8 ? 1 : 0) }));
  // la famille de trois qui allume ses bougies (près de la place) : le père à genoux, la mère et l'enfant
  const pa = loc(ALLUME, [-0.15, 0, MARCHE.p + 0.95]);
  pa[1] = solY(pa[0]);
  const bs = bougiesDe(ALLUME);
  const kk = T < e.allA ? 0 : T < e.allB ? 0 : T < e.allC ? 1 : 2;
  const cible = bs[Math.min(bs.length - 1, kk)]?.p ?? pa;
  const pPere: Pose = tete(bras(genou(T, 1), H.allume(0.05 * Math.sin(T * 3)), [-0.3, 0.1, -0.4]), 0, 0.35);
  sc.acts.push({ id: "pere", role: "pere", v: 4, p: [cible[0] + 0.1, pa[1], pa[2]], ry: PI, pose: pPere, face: F("normal", "doux", "sourire", [0, 0.5]), ouv: 0, tient: { allumette: 1 } });
  const pm = loc(ALLUME, [-2.1, 0, MARCHE.p + 1.6]);
  sc.acts.push({ id: "voisine", role: "voisine", v: 5, p: [pm[0], solY(pm[0]), pm[2]], ry: PI - 0.55, pose: tete(bras(debout(T, 2), [-0.4, 0.25, -0.6], undefined), 0, 0.25), face: F("normal", "doux", "sourire", [0, 0.4], ["joues"]), ouv: 0 });
  const pe = loc(ALLUME, [-1.25, 0, MARCHE.p + 1.3]);
  const saute = Math.max(0, Math.sin(T * 7)) * 0.08 * k01(T, e.allC, e.allC + 0.3);
  sc.acts.push({ id: "enfant", role: "enfant", v: 6, p: [pe[0], solY(pe[0]) + saute, pe[2]], ry: PI - 0.4, ech: 0.6, pose: tete(bras(debout(T, 4), T > e.allC ? G.leve(0.3) : [-0.3, 0.1, -0.5], T > e.allC ? G.leve(0.2) : undefined), 0, 0.3), face: T > e.allC ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "haut", "o", [0, 0.5], ["joues"]), ouv: 0 });
  // passants qui descendent la rue
  const cp = trajet([[-14, 1.6, 0], [-30, 2.4, 12]], T, 2.2);
  sc.acts.push({ id: "p1", role: "voisin", v: 7, p: cp.p, ry: cp.ry, pose: allure(cp, T, 1), face: F("normal", "doux", "ferme", [0.2, 0]), ouv: 0 });
  const cq = trajet([[-13.2, 2.4, 0], [-29.2, 3.2, 12]], T, 2.2);
  sc.acts.push({ id: "p2", role: "voisine", v: 8, p: cq.p, ry: cq.ry, pose: bras(allure(cq, T, 2), undefined, [-0.4, -0.3, -0.6]), face: F("normal", "doux", "sourire", [-0.3, 0]), ouv: 0 });
}

// ------------------------------------------------------------------ Scène 2 : les veilleurs remontent la rue, maison par maison
/** Abscisse des veilleurs : ils avancent d'une maison (5,2 u) en 0,9 s, puis s'arrêtent 0,7 s pour compter. */
function avancee(d: DonneesB, T: number, x0: number): { x: number; marche: number; ph: number; arret: number } {
  const e = E(d);
  const u = Math.max(0, T - e.s2 + 0.4) / 1.6;
  const n = Math.floor(u);
  const fr = u - n;
  const km = Math.min(1, fr * 1.8);
  const x = x0 + 5.2 * (n + lisse(km));
  return { x, marche: km < 1 ? 1 : 0, ph: (n + km) * 5.2 * 2.0, arret: km >= 1 ? (fr - 1 / 1.8) / (1 - 1 / 1.8) : 0 };
}
export function rondes(d: DonneesB, sc: Scene, T: number): void {
  const a = avancee(d, T, -62);
  const p1: V3 = [a.x, solY(a.x), -3.3];
  const pose1 = a.marche ? marche(a.ph, 0.75) : debout(T, 1);
  // pendant l'arrêt : la perche pointe chaque bougie de la maison la plus proche, l'une après l'autre (il compte)
  const m = MAISONS_NORD.reduce((b, q) => (Math.abs(q.cx - a.x) < Math.abs(b.cx - a.x) ? q : b), MAISONS_NORD[0]);
  const bs = bougiesDe(m);
  let perche: V3 | "epaule" = "epaule";
  let pose = pose1;
  if (!a.marche && bs.length) {
    const i = Math.min(bs.length - 1, Math.floor(a.arret * bs.length));
    const b = bs[i].p;
    const hop = Math.abs(Math.sin(PI * ((a.arret * bs.length) % 1)));
    perche = [b[0], b[1] + 0.55 + 0.25 * hop, b[2]];
    pose = bras(debout(T, 1), H.perche(0.1), H.perche(0.2));
  }
  const v1 = veilleur("v1", p1, a.marche ? PI / 2 : melA(PI / 2, vu(p1, [m.cx, 0, -FZ]), 0.8), T, { pose });
  v1.tient = { perche };
  sc.acts.push(v1);
  const p2: V3 = [a.x - 1.5, solY(a.x - 1.5), -2.1];
  sc.acts.push(veilleur("v2", p2, a.marche ? PI / 2 : PI / 2 - 0.5, T, { pose: a.marche ? marche(a.ph + 1.3, 0.75) : debout(T, 2), registre: true }));
  const b3 = avancee(d, T - 0.5, -60.5);
  const p3: V3 = [b3.x, solY(b3.x), 3.3];
  sc.acts.push(veilleur("v3", p3, b3.marche ? PI / 2 : PI / 2 + 0.8, T, { pose: b3.marche ? marche(b3.ph + 0.6, 0.75) : debout(T, 3), lanterne: true }));
}
const MAISONS_NORD = MAISONS.filter((m) => m.ry === 0 && m.cz === -FZ && m.px !== null);

// ------------------------------------------------------------------ La maison n°12
/** Où est le narrateur ? (cible de la troisième flamme). `null` : il est dans la maison. */
export function cibleFlamme(d: DonneesB, T: number): V3 {
  const sc = scene(d, T);
  const b = sc.acts.find((a) => a.id === "bebe8") ?? sc.acts.find((a) => a.id === "fils");
  if (b) return poitrine(b);
  return [FENETRE[0], FENETRE[1], FENETRE[2]];
}
/** Famille : mère et fils, devant la maison n°12 (scènes 3 à 9, sauf le souvenir). */
function famille(d: DonneesB, sc: Scene, T: number): void {
  const e = E(d);
  // ---------------- Scène 3 : ils sortent ; elle allume trois bougies ; il traverse, la flamme le suit
  if (T < e.s4) {
    const kneel = k01(T, e.pourtantP - 0.5, e.pourtantP + 0.1) * (1 - k01(T, e.troisiemeP - 0.2, e.troisiemeP + 0.4));
    const cible = T < e.l1 + 0.1 ? B1 : T < e.l2 + 0.1 ? B2 : B3;
    const pm = T < e.pourtantP - 0.5 ? trajet([[PORTE[0] - 0.3, -FZ + 1.3, e.s3 - 0.5], [PORTE[0] + 0.1, -FZ + 2.0, e.s3 + 0.8], [PORTE[0] + 0.2, -FZ + 2.05, e.pourtantP]], T).p : T < e.troisiemeP ? L12(PX + 0.05, 1.8) : trajet([[PORTE[0] + 0.05, -FZ + 1.8, e.troisiemeP], [PORTE[0] - 1.6, -FZ + 1.05, e.troisiemeP + 0.9]], T).p;
    let pose: Pose = kneel > 0.5 ? genou(T, 5) : debout(T, 5);
    if (kneel > 0.5) pose = tete(bras(pose, mixM(H.allumeHaut(), H.allume(0.08), Math.abs(Math.sin((T - e.pourtantP) * 2.6))), [-0.2, 0.1, -0.5]), 0, 0.35);
    else pose = tete(bras(pose, [-0.3, 0.12, -0.6], [-0.3, 0.12, -0.6]), 0.2 * Math.sin(T * 0.5), 0.05);
    const ryM = kneel > 0.5 ? PI + 0.05 * (cible[0] - PORTE[0]) : T < e.troisiemeP ? 0.3 : T < e.troisiemeP + 0.9 ? -2.0 : melA(-2.0, 0.9, k01(T, e.troisiemeP + 0.9, e.troisiemeP + 1.4));
    sc.acts.push({ id: "mere", role: "mere", v: 0, p: kneel > 0.5 ? [cible[0] + 0.05, pm[1], pm[2]] : pm, ry: ryM, pose, face: kneel > 0.5 ? F("normal", "doux", "doux", [0, 0.6]) : F("normal", "doux", "sourire", [0.3, 0.1], ["joues"]), ouv: 0, tient: kneel > 0.5 ? { allumette: 1 } : undefined });
    // le fils : à côté d'elle ; puis il traverse devant la maison (la flamme le suit)
    const cf = trajet([[PORTE[0] - 1.0, -FZ + 1.4, e.s3 - 0.4], [PORTE[0] - 1.5, -FZ + 2.4, e.s3 + 1.0], [PORTE[0] - 1.6, -FZ + 2.4, e.troisiemeP - 0.3], [PORTE[0] - 2.6, -FZ + 2.15, e.troisiemeP + 0.4], [PORTE[0] + 0.95, -FZ + 2.1, e.moi3 + 0.2], [PORTE[0] + 1.25, -FZ + 2.1, e.moi3 + 1.0]], T, 2.4);
    const regarde = T > e.troisiemeP + 0.2 ? 1 : 0;
    sc.acts.push({ id: "fils", role: "fils", v: 0, p: cf.p, ry: cf.vit > 0.05 ? cf.ry : vu(cf.p, B2), ech: 0.8, pose: tete(allure(cf, T, 1), regarde ? 0.75 : 0, 0.2), face: regarde ? F("grand", "haut", "o", [0.5, 0.4]) : F("normal", "doux", "sourire", [0, 0.4]), ouv: 0 });
    return;
  }
  // ---------------- Scène 4 : les voisins ; les veilleurs frappent (trois soirs) ; la mère rallume, mains tremblantes
  if (T < e.s5) {
    if (T >= e.frappeP && T < e.rallumeP) {
      const s = T < e.soir2 ? 0 : T < e.soir3 ? 1 : 2;
      const porte: V3 = loc(FAMILLE, [PX + 0.1, 1.45, 0.08]);
      const knock = (t0: number) => Math.max(0, ...[0, 0.32, 0.64].map((dt) => 1 - Math.min(1, Math.abs(T - t0 - dt) / 0.12)));
      const t0 = s === 0 ? e.frappe - 0.1 : s === 1 ? e.soir2 + 0.12 : e.soir3 + 0.1;
      const kn = knock(t0);
      const pv = L12(PX - 0.6 + s * 0.5, 2.55 + 0.25 * s);
      const tip: V3 = [porte[0], porte[1], porte[2] + 0.15 * (1 - kn) + 0.1];
      const v = veilleur(s === 1 ? "v3" : "v1", pv, PI + 0.12, T, { pose: bras(debout(T, 1), H.perche(-0.1), H.perche(0.05)), face: fVeilleur(1) });
      v.tient = { perche: tip, lanterne: s === 1 };
      sc.acts.push(v);
      if (s >= 1) sc.acts.push(veilleur("v2", L12(PX - 2.4, 3.3), PI - 0.35, T, { registre: true, face: fVeilleur(1) }));
      if (s === 2) sc.acts.push(veilleur("v3", L12(PX + 2.0, 3.1), PI + 0.5, T, { lanterne: true, face: fVeilleur(1) }));
      return;
    }
    if (T >= e.rallumeP) {
      // la mère, à genoux, rallume la troisième bougie, mains tremblantes ; le fils dans l'embrasure de la porte
      const tr = tremble(T, 1, 0);
      const pose = tete(bras(genou(T, 5), [-0.95 + tr, 0.02 + tr * 0.5, -0.35 + tr], [-0.85 - tr, -0.1, -0.6]), 0, 0.4);
      // à genoux de côté (à l'est des bougies), tournée vers elles et un peu vers la rue : on voit son visage
      sc.acts.push({ id: "mere", role: "mere", v: 0, p: L12(PX + 1.3, 1.3), ry: -1.2, pose, face: F("normal", "inquiet", "pince", [0, 0.6], ["larme"]), ouv: 0, tient: { allumette: 1 } });
      sc.acts.push({ id: "fils", role: "fils", v: 0, p: M12(PX - 0.05, 0.12), ry: 0.1, ech: 0.8, pose: tete(bras(debout(T, 1), [-0.2, 0.3, -0.4], undefined), 0, 0.35), face: F("normal", "inquiet", "ferme", [0.1, 0.6]), ouv: 0 });
      return;
    }
    return;
  }
  // ---------------- Scène 5 : douze ans ; il sort, a honte, souffle la troisième flamme ; le froid
  if (T < e.s6) {
    if (T < e.honteP - 0.3) return; // il est dans la maison (le gâteau à la fenêtre)
    const cf = trajet([[PORTE[0], -FZ + 0.1, e.honteP - 0.3], [PORTE[0] - 0.3, -FZ + 1.4, e.honteP + 0.4], [PORTE[0] - 0.4, -FZ + 2.1, e.honteP + 0.8], [PORTE[0] - 0.4, -FZ + 2.1, e.souffleP - 0.1], [B3[0] + 0.05, -FZ + 1.55, e.souffleP + 0.35]], T, 2.4);
    const kC = k01(T, e.souffleP + 0.1, e.souffleP + 0.45) * (1 - k01(T, e.eteinte + 0.5, e.froidP + 0.1));
    const souf = k01(T, e.souffle + 0.2, e.eteinte - 0.05) * (1 - k01(T, e.eteinte + 0.05, e.eteinte + 0.3));
    let pose: Pose;
    let face: Face;
    let ry = cf.vit > 0.05 ? cf.ry : T < e.souffleP ? 0.15 : PI;
    if (T < e.souffleP) {
      pose = tete(allure(cf, T, 1), 0, T > e.honte - 0.3 ? 0.45 : 0.1);
      face = T > e.honte - 0.3 ? F("bas", "triste", "pince", [0, 0.6], ["rougeur"]) : F("normal", "inquiet", "ferme", [0.4, 0.1]);
    } else if (T < e.froidP) {
      pose = mixP(allure(cf, T, 1), accroupi(T, 1, 0.45 + 0.15 * souf), kC);
      face = souf > 0.2 ? F("ferme", "inquiet", "o", [0, 0.5], ["joues"]) : F("bas", "triste", "pince", [0, 0.7]);
      ry = PI;
    } else {
      const kf = k01(T, e.froidP, e.froidP + 0.5);
      pose = mixP(accroupi(T, 1, 0.3), frisson(T, 1), kf);
      if (T > e.mainP - 0.3) pose = tete(bras(frisson(T, 0.7), H.paume(0.04 * Math.sin(T * 30)), undefined), 0, 0.45);
      face = T > e.mainP - 0.3 ? F("grand", "triste", "o", [0, 0.7], ["larme"]) : F("grand", "inquiet", "dents", [0, 0.2]);
      ry = mel(PI - 0.25, 0.35, k01(T, e.froidP + 0.2, e.mainP - 0.2));
    }
    sc.acts.push({ id: "fils", role: "fils", v: 0, p: T >= e.froidP ? L12(B3[0] - PORTE[0] + PX + 0.05, 1.6) : cf.p, ry, ech: 0.8, pose, face, ouv: 0 });
    // il lâche une main invisible : quelques étincelles dorées s'échappent de sa paume (gros plan)
    if (T > e.mainP - 0.2 && T < e.s6) {
      const a = sc.acts[sc.acts.length - 1];
      const m = mainD(a);
      for (let i = 0; i < 4; i++) {
        const u = ((T - e.mainP) * 0.45 + alea(i * 3.3)) % 1;
        sc.lueurs.push({ p: [m[0] + (0.2 + 0.9 * u) * Math.sin(i * 2.1), m[1] + 0.1 + 0.9 * u, m[2] + 0.25 + 0.3 * u], k: 0.9 * (1 - u) * k01(T, e.mainP - 0.2, e.mainP + 0.3) });
      }
    }
    return;
  }
  // ---------------- Scène 6 : elle sort en courant, rallume à genoux dans la neige, lui dit tout
  if (T < e.s7) {
    const cm = trajet([[PORTE[0], -FZ + 0.05, e.s6 - 0.1], [PORTE[0] + 0.2, -FZ + 1.2, e.s6 + 0.45], [B3[0] + 0.88, -FZ + 1.3, e.courant + 0.25]], T, 2.0);
    const kG = k01(T, e.courant + 0.2, e.rallumeP6 + 0.3);
    const allume = T > e.rallumeP6 && T < e.rallume6 + 0.4;
    const tr = tremble(T, 0.6);
    let pm: Pose = mixP(cm.vit > 0.05 ? court(cm.phase, 1.4) : debout(T, 5), genou(T, 5), kG);
    if (allume) pm = tete(bras(pm, [-0.95 + tr, 0.04, -0.35 + tr], [-0.8, -0.1, -0.6]), 0, 0.4);
    let ryM = kG > 0.5 ? -1.2 : cm.ry;
    const fils = L12(B3[0] - PORTE[0] + PX + 1.45, 2.3);
    if (T >= e.ditP - 0.2) {
      const kt = k01(T, e.ditP - 0.2, e.ditP + 0.4);
      ryM = melA(-1.2, vu(cm.p, fils), kt);
      pm = tete(bras(genou(T, 5), mixM(pm.bd, H.tend(0.05), kt), mixM(pm.bg, H.tend(-0.05), kt)), 0, -0.25 * kt);
    }
    const ouv = bavarde(T, e.dit, e.ditF, 0.4);
    sc.acts.push({ id: "mere", role: "mere", v: 0, p: cm.p, ry: ryM, pose: pm, face: T >= e.ditP ? F("normal", "triste", "doux", [0, -0.5], ["larmes"]) : kG > 0.5 ? F("normal", "inquiet", "pince", [0, 0.6]) : F("grand", "inquiet", "o", [0, 0.2]), ouv, tient: allume ? { allumette: 1 } : undefined });
    const kD = k01(T, e.ditP - 0.2, e.ditP + 0.4);
    const pf: Pose = T < e.rallume6 ? frisson(T, 0.8) : tete(bras(debout(T, 1), mixM([0, 0.06, -0.05], H.tend(0.1), kD), undefined), 0, mel(0.35, 0.5, kD));
    sc.acts.push({ id: "fils", role: "fils", v: 0, p: fils, ry: melA(PI - 0.3, vu(fils, cm.p), kD), ech: 0.8, pose: pf, face: T < e.rallume6 ? F("grand", "inquiet", "dents", [0, 0.4]) : T < e.ditP ? F("grand", "haut", "o", [0, 0.6]) : F("normal", "triste", "ferme", [0, 0.6]), ouv: 0 });
    return;
  }
  // ---------------- Scène 8 : les années (bébé dans ses bras ; 5 ans ; aujourd'hui), à genoux devant les trois bougies
  if (T < e.s9) {
    if (T < e.cinqP) {
      const pose = tete(bras(genou(T, 5), [-0.95, 0.04, -0.35], H.berce(T)), 0, 0.3);
      const m: Act = { id: "mere", role: "mere", v: 0, p: L12(PX + 1.3, 1.3), ry: -1.2, pose, face: F("normal", "doux", "sourire", [0.2, 0.5]), ouv: 0, tient: { allumette: 1, bebe: true } };
      sc.acts.push(m);
      sc.acts.push({ id: "bebe8", role: "bebe", v: 0, p: mainG(m), ry: 0, ech: 0.1, pose: debout(T), face: F("ferme", "doux", "sourire"), ouv: 0 });
      return;
    }
    if (T < e.presentP) {
      sc.acts.push({ id: "mere", role: "mere", v: 0, p: L12(PX + 1.3, 1.3), ry: -1.2, pose: tete(bras(genou(T, 5), [-0.95, 0.04, -0.35], [-0.5, -0.1, -0.5]), 0, 0.35), face: F("normal", "doux", "sourire", [0, 0.5]), ouv: 0, tient: { allumette: 1 } });
      const pf = L12(PX + 2.05, 2.05);
      sc.acts.push({ id: "fils", role: "fils", v: 0, p: pf, ry: -0.75, ech: 0.52, pose: tete(bras(debout(T, 1), [-0.35, 0.2, -0.5], [-0.35, 0.2, -0.5]), 0, 0.35), face: F("grand", "haut", "o", [0, 0.6], ["joues"]), ouv: 0 });
      return;
    }
    // aujourd'hui : tous les deux à genoux ; il tend la main vers la flamme ; puis elle le serre contre elle
    const kH = k01(T, e.parceP - 0.1, e.parceP + 0.6);
    const pM = L12(PX - mel(1.3, 0.42, kH), mel(1.75, 2.0, kH));
    const pF = L12(PX + mel(1.3, 0.42, kH), mel(1.8, 2.05, kH));
    let pmP: Pose = tete(bras(genou(T, 5), [-0.3, 0.12, -0.4], [-0.3, 0.12, -0.4]), 0.3, 0.3);
    pmP = mixP(pmP, tete(bras(genou(T, 5), H.tend(0.15), H.tend(-0.1)), 0.6, 0.15), kH);
    sc.acts.push({ id: "mere", role: "mere", v: 0, p: pM, ry: melA(1.15, 1.3, kH), pose: pmP, face: F("normal", "doux", "sourire", [0.4, 0.3], ["larme", "joues"]), ouv: 0 });
    const tendM = k01(T, e.penche8 - 0.3, e.penche8 + 0.4) * (1 - kH);
    let pfP: Pose = tete(bras(genou(T, 1), mixM([-0.3, 0.1, -0.4], H.paume(0.1), tendM), [-0.3, 0.1, -0.4]), 0, 0.35);
    pfP = mixP(pfP, tete(bras(genou(T, 1), H.tend(0.2), H.tend(0.1)), -0.5, 0.15), kH);
    sc.acts.push({ id: "fils", role: "fils", v: 0, p: pF, ry: melA(-1.15, -1.3, kH), ech: 0.8, pose: pfP, face: kH > 0.5 ? F("ferme", "doux", "sourire", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [-0.3, 0.6]), ouv: 0 });
    return;
  }
  // ---------------- Scène 9 : il allume lui-même les trois bougies ; la mère sur la marche ; puis la question
  const cibleB = T < e.m1 + 0.1 ? B1 : T < e.m2 + 0.1 ? B2 : B3;
  const kDebout = k01(T, e.appelP - 0.3, e.appelP + 0.4);
  // à genoux de côté (à l'est de la bougie qu'il allume), tourné vers elle et un peu vers la rue : on voit son visage
  const pF = L12(cibleB[0] - PORTE[0] + PX + 0.85, 1.3);
  const pfK = tete(bras(genou(T, 1), mixM(H.allumeHaut(), H.allume(0.06), Math.abs(Math.sin((T - e.s9) * 2.4))), [-0.25, 0.1, -0.5]), 0, 0.35);
  const finale = L12(PX + 1.9, 2.0);
  const pfFin = tete(debout(T, 1), 0.2 * Math.sin(T * 0.6), 0.05);
  sc.acts.push({ id: "fils", role: "fils", v: 0, p: kDebout > 0.5 ? finale : [pF[0] - 0.02, pF[1], pF[2]], ry: kDebout > 0.5 ? -0.4 : -1.25, ech: 0.8, pose: kDebout > 0.5 ? pfFin : pfK, face: kDebout > 0.5 ? F("normal", "doux", "sourire", [0.3, 0.1], ["joues"]) : F("normal", "doux", "sourire", [0, 0.6]), ouv: 0, tient: kDebout > 0.5 ? undefined : { allumette: 1 } });
  sc.acts.push({ id: "mere", role: "mere", v: 0, p: M12(PX - 0.15, 0.3), ry: 0.25, pose: tete(bras(debout(T, 5), H.poitrine(), H.poitrine()), 0, 0.3), face: F("normal", "doux", "sourire", [0, 0.5], ["joues", "larme"]), ouv: 0 });
  // les veilleurs remontent la rue, au loin (la question)
  if (T > e.questionP - 0.5) {
    const k = T - e.questionP + 0.5;
    for (const [id, dz, dx] of [["v1", -1.4, 0], ["v2", 0.2, -1.3], ["v3", 1.8, -0.4]] as Array<[string, number, number]>) {
      const x = PORTE[0] - 21 + dx + 0.85 * k;
      sc.acts.push(veilleur(id, [x, solY(x), dz], PI / 2, T, { pose: marche(k * 2.2 * 0.85 + dx, 0.7), registre: id === "v2", lanterne: id === "v3" }));
    }
  }
}
/** Les voisines d'en face qui chuchotent sur leur seuil (scène 4) ; les voisins aux fenêtres (scènes 4-5, plans bustes). */
function voisins(d: DonneesB, sc: Scene, T: number): void {
  const e = E(d);
  if (T < e.s4 - 0.2 || T > e.souffleP + 0.2) return;
  if (T < e.frappeP) {
    const a: V3 = VOISINES;
    sc.acts.push({ id: "vA", role: "voisine", v: 11, p: a, ry: PI + 0.9, pose: tete(bras(debout(T, 1), H.bouche(), [-0.3, 0.2, -0.6]), 0.3, 0.05), face: F("plisse", "inquiet", "pince", [0.5, 0], ["rides"]), ouv: bavarde(T, e.chuchot - 0.2, e.frappeP - 0.2, 1) });
    const b: V3 = [a[0] + 0.75, solY(a[0] + 0.75), a[2] - 0.35];
    sc.acts.push({ id: "vB", role: "voisin", v: 12, p: b, ry: -PI / 2 - 0.4, pose: tete(bras(debout(T, 3), [-0.3, 0.2, -0.8], [-0.3, 0.2, -0.8]), -0.5, 0.15), face: F("grand", "haut", "o", [-0.5, 0.2]), ouv: 0 });
  }
  // bustes derrière les rideaux : fenêtres des maisons d'en face (côté sud), proches de la maison n°12
  const fen = FENETRES_FACE;
  fen.forEach((w, i) => {
    const tete0: V3 = [w.p[0], w.p[1] + 0.12, w.p[2]];
    const lean = 0.15 * Math.sin(T * 0.8 + i);
    sc.acts.push({ id: `bu${i}`, role: "buste", v: 20 + i, p: [tete0[0] + lean, tete0[1] - 2.0 * 0.62, tete0[2] - 0.12], ry: PI, ech: 0.62, pose: tete(debout(T, i), 0.25 * Math.sin(T * 0.6 + i * 2), 0.1), face: F("plisse", "inquiet", i % 2 ? "pince" : "ferme", [0, 0.2]), ouv: i % 2 ? bavarde(T, e.chuchot, e.frappeP, i) : 0 });
  });
}

// ------------------------------------------------------------------ Scène 7 : le souvenir (maternité dorée)
function maternite(d: DonneesB, sc: Scene, T: number): void {
  const e = E(d);
  // la jeune mère, assise au bord du lit, penchée vers le berceau
  const kP = k01(T, e.soeurP - 0.3, e.soeurP + 0.6);
  const pm: V3 = [LIT[0] + 1.05, 0, LIT[2] + 0.55];
  const pose: Pose = tete({ y: 0.62 + 0.23 - 0.95, torse: 0.08 + 0.3 * kP, tete: [0, 0, 0], jg: [-1.5, 0.08, 1.45], jd: [-1.5, 0.02, 1.45], bg: mixM([-0.55, 0.06, -0.85], [-1.2, -0.1, -0.4], kP), bd: mixM([-0.55, 0.06, -0.85], [-1.1, 0.1, -0.5], kP) }, 0.2, 0.25 + 0.2 * kP);
  sc.acts.push({ id: "jeune", role: "jeune", v: 0, p: pm, ry: vu(pm, BERCEAU) - 0.2, pose, face: T > e.minute ? F("normal", "triste", "doux", [0, 0.5], ["larme"]) : F("normal", "doux", "sourire", [0, 0.5], ["joues"]), ouv: 0 });
  // les deux bébés dans le même berceau (couvertures jaune et rose)
  for (const [id, v, dx] of [["bb1", 1, -0.22], ["bb2", 2, 0.22]] as Array<[string, number, number]>) {
    sc.acts.push({ id, role: "bebe", v, p: [BERCEAU[0] + dx, 0.86, BERCEAU[2] - 0.15], ry: 0, rx: -PI / 2 + 0.25, ech: 0.26, pose: bras(debout(T, v), [-0.8 + 0.15 * Math.sin(T * 2 + v), 0.2, -0.6], [-0.8 + 0.15 * Math.sin(T * 2.3 + v), 0.2, -0.6]), face: F("ferme", "doux", v === 2 ? "sourire" : "doux", [0, 0], ["joues"]), ouv: 0 });
  }
  // une petite lueur dorée autour du berceau
  sc.lueurs.push({ p: [BERCEAU[0] + 0.22, 1.15, BERCEAU[2] - 0.1], k: 0.3 + 0.2 * Math.sin(T * 3) });
  void MAT;
}

// ------------------------------------------------------------------ Assemblage
const FENETRES_FACE = (() => {
  const l = FENETRES.filter((w) => {
    return w.p[2] > 0 && Math.abs(w.p[0] - FAMILLE.cx) < 9 && w.etage <= 1 && !w.gateau;
  });
  return l.filter((_, i) => i % 2 === 0).slice(0, 5);
})();
const memo = new Map<string, Scene>();
/** Tout ce qui est visible à l'instant T : personnages, fumées, lueurs. */
export function scene(d: DonneesB, T: number): Scene {
  const cle = T.toFixed(4);
  const m = memo.get(cle);
  if (m) return m;
  const e = E(d);
  const sc: Scene = { acts: [], fumees: [], lueurs: [] };
  if (souvenir(d, T)) maternite(d, sc, T);
  else if (T < e.s2) regle(d, sc, T);
  else if (T < e.s3) rondes(d, sc, T);
  else {
    famille(d, sc, T);
    voisins(d, sc, T);
  }
  if (memo.size > 64) memo.delete(memo.keys().next().value as string);
  memo.set(cle, sc);
  return sc;
}
export const acteur = (d: DonneesB, T: number, id: string): Act | undefined => scene(d, T).acts.find((a) => a.id === id);

// ------------------------------------------------------------------ Les flammes
export type EtatFlamme = { h: number; ang: number; dir: V3; dore: boolean; fumee: number };
const DROIT: EtatFlamme = { h: 1, ang: 0, dir: [1, 0, 0], dore: false, fumee: -1 };
/** Hauteur d'une flamme qu'on allume à `t0` (0 avant, petite montée, 1 ensuite). */
const allumage = (T: number, t0: number) => (T < t0 ? 0 : Math.min(1, 0.35 + (T - t0) * 3.2));
/** Anneau de givre (scène 5) : rayon à l'instant T (m) ; < 0 avant. */
export function givre(d: DonneesB, T: number): number {
  const e = E(d);
  if (T < e.eteinte + 0.05 || T > e.s6) return -1;
  return 4.5 * (T - e.eteinte - 0.05);
}
/** État des trois bougies de la maison n°12 : hauteur de flamme et fumée. */
function etat12(d: DonneesB, T: number, k: 1 | 2 | 3): { h: number; fumee: number } {
  const e = E(d);
  const l = (a: number) => ({ h: allumage(T, a), fumee: -1 });
  if (T < e.s3) return { h: 1, fumee: -1 };
  if (T < e.s4) return l(k === 1 ? e.l1 : k === 2 ? e.l2 : e.l3);
  if (T < e.s5) {
    if (k < 3 || T < e.frappeP) return { h: 1, fumee: -1 };
    if (T < e.rallumeP) return { h: 0, fumee: (T - e.frappeP + 0.6) % 2.4 };
    return { h: allumage(T, e.rallume4), fumee: T < e.rallume4 ? (T - e.rallumeP + 0.8) % 2.4 : -1 };
  }
  if (T < e.s6) {
    if (k < 3) return { h: 1, fumee: -1 };
    return T < e.eteinte ? { h: 1, fumee: -1 } : { h: 0, fumee: T - e.eteinte };
  }
  if (T < e.s7) {
    if (k < 3) return { h: 1, fumee: -1 };
    return T < e.rallume6 ? { h: 0, fumee: T - e.eteinte } : { h: allumage(T, e.rallume6), fumee: -1 };
  }
  if (T < e.s9) return { h: 1, fumee: -1 };
  return l(k === 1 ? e.m1 : k === 2 ? e.m2 : e.m3);
}
/** État de chaque bougie (flamme, penchée, fumée) à l'instant T. */
export function flamme(d: DonneesB, T: number, b: Bougie): EtatFlamme {
  const e = E(d);
  if (b.id === "trop1") return T < e.snuffA ? DROIT : { ...DROIT, h: 0, fumee: T - e.snuffA };
  if (b.id === "trop2") return T < e.snuffB ? DROIT : { ...DROIT, h: 0, fumee: T - e.snuffB };
  if (b.m === ALLUME.id && T < e.s2) {
    const t0 = b.k === 0 ? e.allA : b.k === 1 ? e.allB : e.allC;
    return { ...DROIT, h: allumage(T, t0) };
  }
  let h = 1;
  // la rafale de givre fait frissonner les flammes qu'elle traverse
  const r = givre(d, T);
  if (r > 0) {
    const dd = Math.hypot(b.p[0] - B3[0], b.p[2] - B3[2]);
    h *= 1 - 0.65 * Math.max(0, 1 - Math.abs(dd - r) / 2.2);
  }
  if (b.id === "f1" || b.id === "f2" || b.id === "f3") {
    const s = etat12(d, T, b.id === "f1" ? 1 : b.id === "f2" ? 2 : 3);
    if (b.id !== "f3") return { h: s.h * h, ang: 0, dir: [1, 0, 0], dore: false, fumee: s.fumee };
    // LA TROISIÈME FLAMME : penchée vers lui, où qu'il soit
    const c = cibleFlamme(d, T);
    const dir: V3 = [c[0] - b.p[0], 0, c[2] - b.p[2]];
    const proche = Math.hypot(dir[0], dir[2]);
    const ang = Math.min(1.0, 0.62 + 0.25 / Math.max(0.6, proche));
    return { h: s.h * h * 1.15, ang, dir: proche > 0.05 ? dir : [0, 0, 1], dore: true, fumee: s.fumee };
  }
  return { ...DROIT, h };
}
/** Toutes les bougies allumées dont la flamme est visible (pour l'éclairage) : positions. */
export const POS_BOUGIES = BOUGIES.map((b) => b.p);
export { B1, B2, B3, BOUGIES, DEVANT, FAMILLE, PORTE };

// ------------------------------------------------------------------ Ciel et lumière (pur : utilisé par le décor et par les plans)
const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const borne = (x: number) => Math.max(0, Math.min(1, x));
const melC = (a: string, b: string, k: number) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * borne(k)).toString(16).padStart(2, "0")).join("");
const m = (a: number, b: number, k: number) => a + (b - a) * borne(k);
const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Direction de la lune (vers elle) : au sud-est, assez haute (ombres vers le nord-ouest, la rue reste lisible). */
export const LUNE: V3 = nrm([0.45, 0.72, 0.55]);
export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; luneC: string; luneI: number; envI: number; etoiles: number; disque: number; halo: number; brume: [string, number, number] };
/** Ambiance : crépuscule bleu (k = 0) → nuit (k = 1) ; souvenir doré. */
export function ambiance(d: DonneesB, T: number, fb = false): Amb {
  if (fb) return { zen: "#20183E", mil: "#5A3E5E", hor: "#B07A5A", hemiC: "#FFD8A8", hemiS: "#7A5038", hemiI: 0.62, luneC: "#FFC890", luneI: 0.35, envI: 0.2, etoiles: 0.3, disque: 0, halo: 0.2, brume: ["#3A2A30", 60, 300] };
  const k = nuit(d, T);
  return {
    zen: melC("#1E2C6A", "#060C26", k),
    mil: melC("#4E62A8", "#16204E", k),
    hor: melC("#D69AA2", "#40508E", k),
    hemiC: melC("#8EA2DC", "#5E70B8", k),
    hemiS: melC("#3A3448", "#22202E", k),
    hemiI: m(0.95, 0.78, k),
    luneC: melC("#C8D2F4", "#B4C4F2", k),
    luneI: m(0.7, 0.85, k),
    envI: m(0.3, 0.22, k),
    etoiles: m(0.3, 1, k),
    disque: m(0.6, 1.4, k),
    halo: m(0.3, 0.45, k),
    brume: [melC("#6E78A8", "#28305C", k), m(70, 60, k), m(380, 320, k)],
  };
}


