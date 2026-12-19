/**
 * « Règle n°14 de la ville : un arbre par habitant » (arbres) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par
 * les plans, le dessin et les sons. Tout est calé sur les MOTS de la voix (repères [scène, mot] de `npx tsx scripts/mots.ts regle-arbre`) :
 * `t(d, s, k)` = début réel du mot k de la scène s (minutage + 0,13 s, cf. `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan
 * qui démarre sur ce mot. Aucun temps absolu : seules les durées internes d'une action (un trait de bombe, une chute, une montée) sont en s.
 *
 * LA RÈGLE VISIBLE : devant chaque maison, un arbre par habitant, avec sa plaque. Les INSPECTRICES DES ARBRES (longs manteaux vert bouteille,
 * chapeaux ronds, écharpes grises, porte-documents, bombe de peinture rouge, mètre-ruban, tampon) tracent une CROIX ROUGE sur les arbres
 * morts ; le lendemain, une valise attend devant la porte. Devant la maison n°12 : le CHÊNE immense de papa (qui se dégarnit, branche après
 * branche) et le PETIT ÉRABLE du narrateur, tenu par des tuteurs, seul arbre rouge de la ville ; ses branches sont des GREFFES du chêne
 * (rubans visibles à partir de la scène 7).
 *
 * Personnages (apparence identique d'un plan à l'autre) : le NARRATEUR (12 ans) : duffle-coat bleu marine, écharpe orange, cheveux châtains
 * en bataille, moufles marron ; PAPA (~45 ans) : grand, barbe brune, chemise de bûcheron à carreaux rouges et noirs, gilet sans manches,
 * bonnet gris ; il MAIGRIT de façon continue à partir de la scène 5 (`maigre`) ; les deux INSPECTRICES ; voisins, une famille qui plante
 * l'arbre de son nouveau-né (scène 1), la famille du n°43.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { A42, A43, A7, CHAMBRE, FENETRES, CHENE, CLOT, CUISINE, DOUZE, ECH_HAUT, ECH_PIED, ERABLE, FZ, GREFFES, M43, M7, PLANTE, TABLE, loc, solDe, solY, type V3 } from "./monde";
import { G, H, PI, accroupi, alea, bras, court, debout, genou, grimpe, k01, lisse, marche, mel, melA, mixM, mixP, pt, squelette, surEchelle, tete, toux, vers, type Mb, type Pose } from "./poses";

export type DonneesA = DonneesConte & {
  mots: Minutage["mots"];
  dec: number;
  mw: Array<Array<[number, number]>>;
};
export const N = (c: { data: unknown }) => c.data as DonneesA;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesA {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesA["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesA, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesA, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesA, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}
export const lin = (pts: Array<[number, number]>, x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / Math.max(1e-4, pts[i][0] - pts[i - 1][0]);
  return pts[pts.length - 1][1];
};

// ------------------------------------------------------------------ Instants clés (tous issus des mots)
export function ev(d: DonneesA) {
  return {
    // 1 la règle
    naissanceP: cut(d, 0, 6),
    plante: t(d, 0, 10),
    meurtP: cut(d, 0, 16),
    meurt: t(d, 0, 19),
    quitter: t(d, 0, 22),
    // 2 les inspectrices
    s2: cut(d, 1, 0),
    passentP: cut(d, 1, 6),
    bombe: t(d, 1, 9),
    a42P: cut(d, 1, 13),
    a42: t(d, 1, 13),
    conforme: t(d, 1, 16),
    a43P: cut(d, 1, 17),
    croix43: t(d, 1, 20),
    croix43F: f(d, 1, 21),
    uneP: cut(d, 1, 23),
    valiseP: cut(d, 1, 29),
    valise: t(d, 1, 30),
    // 3 deux arbres
    s3: cut(d, 2, 0),
    papaP: cut(d, 2, 8),
    chene: t(d, 2, 12),
    mienP: cut(d, 2, 14),
    erable: t(d, 2, 19),
    jamaisP: cut(d, 2, 20),
    debout: t(d, 2, 24),
    // 4 en plein hiver
    s4: cut(d, 3, 0),
    feuilles0: t(d, 3, 3),
    feuilles1: t(d, 3, 7) + 0.4,
    pleinP: cut(d, 3, 7),
    cheneP: cut(d, 3, 13),
    chute1: t(d, 3, 16) - 0.05,
    chute2: t(d, 3, 19) + 0.05,
    // 5 l'échelle
    s5: cut(d, 4, 0),
    toux: t(d, 4, 1) - 0.05,
    maigrP: cut(d, 4, 2),
    maigrit: t(d, 4, 3),
    nuitP: cut(d, 4, 4),
    echelleP: cut(d, 4, 8),
    echelle: t(d, 4, 9),
    couchP: cut(d, 4, 13),
    couche: t(d, 4, 13),
    coucheF: f(d, 4, 19),
    // 6 la croix
    s6: cut(d, 5, 0),
    douze: t(d, 5, 0),
    mortP: cut(d, 5, 3),
    mortF: f(d, 5, 8),
    croixP: cut(d, 5, 9),
    trace: t(d, 5, 11),
    croix12: t(d, 5, 13),
    croix12F: f(d, 5, 14),
    surP: cut(d, 5, 15),
    // 7 la greffe
    s7: cut(d, 6, 0),
    suivi: t(d, 6, 4),
    sciaitP: cut(d, 6, 5),
    scie: t(d, 6, 6),
    scieF: t(d, 6, 11) + 0.2,
    greffeP: cut(d, 6, 12),
    greffe: t(d, 6, 14),
    neP: cut(d, 6, 18),
    ne: t(d, 6, 18),
    papaF: f(d, 6, 37),
    racinesP: cut(d, 6, 23),
    douzeAnsP: cut(d, 6, 29),
    donneP: cut(d, 6, 33),
    feuillesP: cut(d, 6, 38),
    feuilles7: t(d, 6, 38),
    feuilles7F: t(d, 6, 43) + 0.4,
    siennesP: cut(d, 6, 44),
    // 8 ce soir
    s8: cut(d, 7, 0),
    monte: t(d, 7, 5),
    brancheP: cut(d, 7, 8),
    branche8: t(d, 7, 9),
    noue8: t(d, 7, 13),
    nuit8P: cut(d, 7, 16),
    bourgeon: t(d, 7, 17),
    r15P: cut(d, 7, 18),
    appelP: cut(d, 7, 25),
    questionP: cut(d, 7, 28),
    finP: cut(d, 7, 37),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesA, Ev>();
export const E = (d: DonneesA): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Périodes
/** Le flash-back doré (scène 7, deux plans). */
export const souvenir = (d: DonneesA, T: number) => T >= E(d).racinesP && T < E(d).donneP;
/** Quel souvenir : 1 = il plante l'érable sans racines ; 2 = il greffe, l'enfant de cinq ans regarde. */
export const souvenirN = (d: DonneesA, T: number) => (T < E(d).douzeAnsP ? 1 : 2);
/** La cuisine (scène 5, « Papa maigrissait »). */
export const cuisine = (d: DonneesA, T: number) => T >= E(d).maigrP && T < E(d).nuitP;
/** 0 jour d'hiver, 1 nuit (scène 5 à partir de « chaque nuit », scènes 7 et 8). */
export function nuit(d: DonneesA, T: number): number {
  const e = E(d);
  if (T >= e.nuitP - 0.02 && T < e.s6) return 1;
  if (T >= e.s7 - 0.02) return 1;
  return 0;
}
/** Papa maigrit : 0 (avant l'hiver) → 0,8 (scène 7) ; continu, jamais en arrière ; jeune dans le souvenir. */
export function maigre(d: DonneesA, T: number): number {
  const e = E(d);
  if (souvenir(d, T)) return 0;
  return lin([[e.s5 - 0.1, 0], [e.toux, 0.18], [e.maigrit, 0.42], [e.s6, 0.55], [e.s7, 0.72], [e.s8, 0.8]], T);
}

// ------------------------------------------------------------------ Personnages
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut" | "clin";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "triste" | "o" | "pince" | "doux" | "grimace" | "dents";
export type Trait = "joues" | "larme" | "larmes" | "rides" | "moustache" | "cils" | "taches" | "rougeur" | "cernes" | "sueur";
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[] };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = []): Face => ({ yeux, sourcils, bouche, regard, traits });
export type Role = "fils" | "papa" | "insp" | "voisin" | "voisine" | "enfant" | "bebe" | "buste" | "pere";
/** Objets tenus. `metre` = bout du ruban (monde) ; `branche` = rameau dans la main gauche (gris du chêne, ou rouge de l'érable). */
export type Tient = { bombe?: boolean; pschit?: boolean; dossier?: boolean; tampon?: boolean; metre?: V3; lanterne?: boolean; scie?: boolean; secateur?: boolean; valise?: boolean; petiteValise?: boolean; branche?: "chene" | "rouge"; arbuste?: number; bebe?: boolean; pelle?: boolean };
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; rx?: number; ech?: number; pose: Pose; face: Face; ouv: number; tient?: Tient; maigre?: number; /** seulement la tête et les épaules (accoudé à une fenêtre) */ buste?: boolean };
export type Point = { p: V3; k: number };
export type Scene = { acts: Act[]; brume: Point[]; eclats: Point[]; lueurs: Point[] };

type Sq = ReturnType<typeof squelette>;
const sqDe = (a: { p: V3; ry: number; pose: Pose; ech?: number; rx?: number }): Sq => squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
export const mainD = (a: Act): V3 => pt(sqDe(a).coudeD, [0, -0.5, 0.04]);
export const mainG = (a: Act): V3 => pt(sqDe(a).coudeG, [0, -0.5, 0.04]);

// ------------------------------------------------------------------ Trajets
type Chemin = { p: V3; ry: number; vit: number; phase: number };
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
const allure = (c: Chemin, T: number, g = 0): Pose => (c.vit < 0.05 ? debout(T, g) : c.vit > 2.8 ? court(c.phase, 1.5) : marche(c.phase, Math.min(1.0, 0.55 + 0.35 * c.vit)));
/** Point au sol devant la maison n°12 (x le long de la façade, z vers la rue). */
export const L12 = (x: number, z: number): V3 => solDe(DOUZE, x, z);
/** Monde → local de la maison n°12 (x, z). */
const W12 = (p: V3): [number, number] => [p[0] - DOUZE.cx, p[2] - DOUZE.cz];
const vu = vers;

// ------------------------------------------------------------------ Les inspectrices
const fInsp = (dure = 0): Face => (dure > 0.5 ? F("plisse", "colere", "pince", [0, 0.1], ["rides"]) : F("normal", "plat", "ferme", [0, 0.1]));
/** Pose du bras qui trace la croix : avancement `u` (0..1) des deux traits. */
function bombeBras(u: number): Mb {
  const i = Math.min(1, Math.floor(u * 2));
  const fr = Math.min(1, u * 2 - i);
  const dx = i === 0 ? mel(0.22, -0.22, fr) : mel(-0.22, 0.22, fr);
  const dy = mel(0.22, -0.22, fr);
  return H.bombe(dx, dy);
}
/** Inspectrice qui trace une croix sur le tronc en `arbre` (pieds en `p`), avancement `u` ; ailleurs, elle tient la bombe baissée. */
function inspCroix(id: string, p: V3, arbre: V3, u: number, actif: boolean, T: number, o: { face?: Face; ouv?: number } = {}): Act {
  const ry = vu(p, arbre) + 0.18;
  const pose = tete(bras(debout(T, 3), actif ? bombeBras(u) : [-0.4, 0.1, -0.6], H.dossier()), -0.15, -0.05);
  return { id, role: "insp", v: id === "insp" ? 0 : 1, p, ry, pose, face: o.face ?? fInsp(1), ouv: o.ouv ?? 0, tient: { bombe: true, pschit: actif && u > 0.02 && u < 0.99, dossier: true } };
}
/** Brume de peinture devant la buse (pendant le tracé). */
function brume(sc: Scene, a: Act, T: number): void {
  const m = mainD(a);
  for (let i = 0; i < 6; i++) {
    const u = ((T * 3 + alea(i * 3.1)) % 1);
    sc.brume.push({ p: [m[0] + Math.sin(a.ry) * (0.25 + 0.4 * u) + (alea(i) - 0.5) * 0.2 * u, m[1] + 0.05 + (alea(i * 2) - 0.5) * 0.25 * u, m[2] + Math.cos(a.ry) * (0.25 + 0.4 * u)], k: 0.6 * (1 - u) });
  }
}

// ------------------------------------------------------------------ Scène 1 : la règle (l'arbre mort n°7, la naissance, le départ)
function regle(d: DonneesA, sc: Scene, T: number): void {
  const e = E(d);
  // l'inspectrice trace la croix sur l'arbre mort n°7 (déjà commencée à l'image 0)
  const u7 = croix7(d, T);
  const p7 = solDe(M7, (A7.p[0] - M7.cx) * -1 + 1.0, (M7.cz - A7.p[2]) + 1.2);
  const ins = inspCroix("insp", [p7[0], p7[1], p7[2]], A7.p, u7, T < 1.6, T, { face: fInsp(1) });
  sc.acts.push(ins);
  if (ins.tient?.pschit) brume(sc, ins, T);
  const p2 = solDe(M7, (A7.p[0] - M7.cx) * -1 + 3.0, 4.6);
  sc.acts.push({ id: "insp2", role: "insp", v: 1, p: p2, ry: vu(p2, A7.p) - 0.3, pose: tete(bras(debout(T, 4), H.tampon(0), H.dossier()), 0.2, 0.05), face: fInsp(0), ouv: 0, tient: { dossier: true } });
  // la famille du n°7 sort avec ses valises et descend l'avenue (scène 1, fin)
  if (T > e.naissanceP) {
    const g = solDe(M7, M7.px ?? 0, FZ - CLOT + 0.6);
    const c = trajet([[g[0], g[2] + 1.6, e.meurtP - 0.2], [g[0] - 0.5, 4.3, e.meurtP + 0.9], [g[0] - 11, 4.3, e.meurtP + 6.5]], T, 2.1);
    sc.acts.push({ id: "part1", role: "voisin", v: 3, p: c.p, ry: c.ry, pose: tete(bras(allure(c, T, 1), H.valise(), undefined), 0, 0.35), face: F("bas", "triste", "triste", [0, 0.6]), ouv: 0, tient: { valise: true } });
    const c2 = trajet([[g[0] + 0.7, g[2] + 2.0, e.meurtP], [g[0] + 0.2, 3.9, e.meurtP + 1.1], [g[0] - 10.4, 3.7, e.meurtP + 6.7]], T, 2.6);
    sc.acts.push({ id: "part2", role: "enfant", v: 4, p: c2.p, ry: c2.ry, ech: 0.62, pose: tete(bras(allure(c2, T, 2), H.valise(), undefined), 0.5, 0.15), face: F("grand", "triste", "pince", [0.5, 0.2]), ouv: 0, tient: { petiteValise: true } });
  }
  // la naissance : devant une maison, un père plante le petit arbre, la mère tient le bébé
  const xs = TROU_X - 0.62 * Math.sign(TROU_X);
  const pp = solDe(PLANTE, xs, TROU_Z);
  const kP = k01(T, e.plante - 0.6, e.plante + 0.3);
  sc.acts.push({ id: "pere", role: "pere", v: 5, p: pp, ry: PI / 2 + 0.25, pose: tete(bras(genou(T, 1), H.tientBas(-0.1 * kP), H.tientBas(-0.1 * kP)), 0, 0.35), face: F("normal", "doux", "sourire", [0, 0.6], ["joues"]), ouv: 0, tient: { arbuste: 1 - 0.25 * kP } });
  const pm = solDe(PLANTE, xs - 0.7 * Math.sign(TROU_X), TROU_Z + 1.3);
  sc.acts.push({ id: "mere", role: "voisine", v: 6, p: pm, ry: vu(pm, pp) + 0.4, pose: tete(bras(debout(T, 2), H.berce(T), H.berce(T, 1)), 0.2, 0.3), face: F("normal", "doux", "sourire", [0, 0.5], ["joues"]), ouv: 0, tient: { bebe: true } });
  // passants
  const cp = trajet([[-30, 4.2, 0], [-20, 4.2, 7.6]], T, 2.2);
  sc.acts.push({ id: "pa1", role: "voisine", v: 7, p: cp.p, ry: cp.ry, pose: allure(cp, T, 1), face: F("normal", "doux", "ferme", [0.3, 0]), ouv: 0 });
}
/** Le trou où l'on plante l'arbre du nouveau-né (repère local de la maison PLANTE). */
export const TROU_X = PLANTE.px! > 0 ? 3.0 : -3.0;
export const TROU_Z = 3.4;
/** Avancement de la croix de l'arbre n°7 (déjà à moitié à l'image 0). */
export const croix7 = (d: DonneesA, T: number) => Math.min(1, 0.42 + T / 1.5);

// ------------------------------------------------------------------ Scène 2 : les inspectrices remontent l'avenue
const ZS = 4.3; // trottoir sud
function rondes(d: DonneesA, sc: Scene, T: number): void {
  const e = E(d);
  const x42 = A42.p[0];
  const x43 = A43.p[0];
  // trajets : elles remontent le trottoir sud, entrent au n°42 (mesure, tampon), puis au n°43 (croix), ressortent ; le lendemain, la valise
  const pI42: V3 = [x42 - 1.0, 0, A42.p[2] - 1.3];
  const pI43: V3 = [x43 - 1.1, 0, A43.p[2] - 1.25];
  const c1 = trajet([[x42 - 11, ZS - 0.4, e.s2 - 0.6], [x42 - 1.2, ZS - 0.4, e.a42P - 0.35], [pI42[0], pI42[2], e.a42P + 0.25], [pI42[0], pI42[2] + 0.001, e.a43P - 1.2], [pI43[0], pI43[2], e.a43P - 0.1], [pI43[0], pI43[2] + 0.001, e.uneP + 0.5], [x43 + 6, ZS - 0.4, e.valiseP - 0.1]], T, 2.1);
  const c2 = trajet([[x42 - 12.4, ZS + 0.5, e.s2 - 0.6], [x42 - 2.2, ZS + 0.5, e.a42P - 0.3], [x42 + 0.9, A42.p[2] - 1.6, e.a42P + 0.3], [x42 + 0.9, A42.p[2] - 1.599, e.a43P - 1.0], [x43 - 2.6, ZS + 0.8, e.a43P], [x43 - 2.6, ZS + 0.801, e.uneP + 0.6], [x43 + 4.4, ZS + 0.3, e.valiseP - 0.4]], T, 2.1);
  // inspectrice principale
  let a: Act;
  if (T >= e.a43P - 0.1 && T < e.uneP + 0.5) {
    const u = k01(T, e.croix43 - 0.25, e.croix43F + 0.15);
    a = inspCroix("insp", c1.p, A43.p, u, T > e.croix43 - 0.3 && T < e.croix43F + 0.25, T, { ouv: bavarde(T, e.a42, f(d, 1, 22), 0) });
    if (a.tient?.pschit) brume(sc, a, T);
  } else if (T >= e.a42P - 0.2 && T < e.a43P - 1.2) {
    // le mètre-ruban : du poing jusqu'au tronc
    const pose = tete(bras(debout(T, 3), H.metre(), H.dossier()), -0.1, 0.15);
    a = { id: "insp", role: "insp", v: 0, p: c1.p, ry: vu(c1.p, A42.p) + 0.15, pose, face: fInsp(0), ouv: bavarde(T, e.a42, f(d, 1, 16), 0), tient: { dossier: true } };
    const k = k01(T, e.a42 - 0.3, e.a42 + 0.35) * (1 - k01(T, e.conforme + 0.4, e.conforme + 0.8));
    const m = mainD(a);
    const bout: V3 = [mel(m[0], A42.p[0] - 0.1, k), mel(m[1], A42.p[1] + 1.15, k), mel(m[2], A42.p[2] - 0.22, k)];
    if (k > 0.03) a.tient = { ...a.tient, metre: bout };
  } else {
    const shake = T > e.bombe - 0.6 && T < e.bombe + 0.9;
    a = { id: "insp", role: "insp", v: 0, p: c1.p, ry: c1.vit > 0.05 ? c1.ry : vu(c1.p, [x43 + 10, 0, 0]), pose: tete(bras(allure(c1, T, 3), shake ? H.secoue(T) : [-0.4, 0.1, -0.6], H.dossier()), shake ? -0.3 : 0.15 * Math.sin(T * 0.8), 0.05), face: fInsp(0), ouv: 0, tient: { bombe: true, dossier: true } };
  }
  sc.acts.push(a);
  // seconde inspectrice : tampon « CONFORME » sur la plaque du n°42
  const tamp = T > e.conforme - 0.45 && T < e.conforme + 0.4;
  const kt = tamp ? Math.max(0, 1 - Math.abs(T - e.conforme) / 0.18) : 0;
  const plaque = A42.plaque;
  const p2 = c2.p;
  const ry2 = c2.vit > 0.05 ? c2.ry : T < e.a43P ? vu(p2, plaque) : vu(p2, A43.p);
  sc.acts.push({ id: "insp2", role: "insp", v: 1, p: p2, ry: ry2, pose: tete(bras(c2.vit > 0.05 ? allure(c2, T, 4) : debout(T, 4), tamp ? [-1.25 + 0.2 * kt, 0.05, -0.35 - 0.2 * kt] : H.tampon(0), H.dossier()), 0, tamp ? 0.4 : 0.05), face: fInsp(0), ouv: 0, tient: { dossier: true, tampon: true } });
  // la famille du n°43 : sur le seuil, elle voit la croix ; le lendemain, la valise
  if (T >= e.a43P - 0.3) {
    const seuil = solDe(M43, M43.px ?? 0, 1.2);
    const kM = k01(T, e.croix43, e.croix43 + 0.5);
    sc.acts.push({ id: "f43", role: "voisine", v: 8, p: seuil, ry: M43.ry + 0.25, pose: tete(bras(debout(T, 2), mixM([-0.2, 0.1, -0.3], H.bouche(), kM), undefined), 0.2, 0.05), face: kM > 0.4 ? F("grand", "triste", "o", [0.2, 0.1], ["larme"]) : F("normal", "inquiet", "ferme", [0.2, 0.1]), ouv: 0 });
    const s2: V3 = solDe(M43, (M43.px ?? 0) + 0.9, 1.5);
    sc.acts.push({ id: "e43", role: "enfant", v: 9, p: s2, ry: M43.ry - 0.2, ech: 0.6, pose: tete(bras(debout(T, 5), [-0.3, 0.1, -0.5], undefined), -0.2, -0.1), face: F("grand", "haut", "o", [0, -0.2]), ouv: 0 });
  }
  // voisins aux fenêtres d'en face (bustes, accoudés à leur fenêtre ouverte) : plans « une croix rouge, et le lendemain »
  if (T >= e.uneP - 0.3) {
    FEN_FACE.forEach((w, i) => {
      sc.acts.push({ id: `bu${i}`, role: "buste", v: 20 + i, p: [w.p[0], w.p[1] - 1.4, w.p[2] + 0.32], ry: 0, ech: 0.62, pose: tete(debout(T, i), 0.4 * Math.sin(T * 0.6 + i * 2), 0.05), face: F("plisse", "inquiet", "pince", [0, 0.1]), ouv: 0 });
    });
  }
}
const FEN_FACE = FENETRES.filter((w) => w.p[2] < 0 && w.etage === 1 && Math.abs(w.p[0] - A43.p[0]) < 9 && !w.chambre).slice(0, 3);
/** La valise du n°43 : posée sur le seuil par la seconde inspectrice (0 avant, 1 posée), hauteur de chute. */
export function valise43(d: DonneesA, T: number): { k: number; y: number } {
  const e = E(d);
  if (T < e.valiseP - 0.05 || T >= e.s3) return { k: 0, y: 0 };
  const u = T - (e.valise - 0.22);
  return { k: 1, y: u < 0 ? 0.55 : Math.max(0, 0.55 - 9 * u * u) };
}

// ------------------------------------------------------------------ L'arbre de papa et l'érable : états
/** Chêne : quelles maîtresses branches sont là, chute en cours, croix, feuilles (souvenir), bourgeon, rameau rouge greffé. */
export type EtatChene = { la: boolean[]; chute: Array<{ br: number; u: number }>; scie: boolean; croix: number; feuilles: boolean; rouge: number; bourgeon: number; moignons: boolean };
export function etatChene(d: DonneesA, T: number): EtatChene {
  const e = E(d);
  const fb = souvenir(d, T);
  const la = [true, true, true, true, true, true, true];
  const chute: EtatChene["chute"] = [];
  if (!fb) {
    if (T >= e.chute1) la[0] = false;
    if (T >= e.chute2) la[1] = false;
    if (T >= e.s5) la[5] = false;
    if (T >= e.s6) la[2] = false;
    for (const [br, t0] of [[0, e.chute1], [1, e.chute2]] as Array<[number, number]>) if (T >= t0 && T < e.s5) chute.push({ br, u: T - t0 });
  }
  return {
    la,
    chute,
    scie: !fb && T >= e.scieF,
    croix: fb ? 0 : T < e.trace - 0.1 ? 0 : k01(T, e.trace - 0.1, e.croix12F + 0.25),
    feuilles: fb,
    rouge: fb ? 0 : k01(T, e.branche8 + 0.3, e.noue8 + 0.4),
    bourgeon: fb ? 0 : k01(T, e.bourgeon - 0.1, e.bourgeon + 0.35),
    moignons: !fb && T >= e.chute1,
  };
}
/** Érable : taille (1 aujourd'hui), greffes présentes, rubans visibles, feuilles (0..1), illumination (onde dorée). */
export type EtatErable = { taille: number; greffes: number; rubans: boolean; feuilles: number; lumiere: number; nouvelle: number };
export function etatErable(d: DonneesA, T: number): EtatErable {
  const e = E(d);
  if (souvenir(d, T)) return souvenirN(d, T) === 1 ? { taille: 0.36, greffes: 0, rubans: false, feuilles: 0, lumiere: 0, nouvelle: 0 } : { taille: 0.62, greffes: 2, rubans: true, feuilles: 0, lumiere: 0, nouvelle: 0 };
  return {
    taille: 1,
    greffes: T >= e.greffe - 0.5 ? 7 : 6,
    rubans: T >= e.s7,
    feuilles: k01(T, e.feuilles0, e.feuilles1),
    lumiere: T < e.feuilles7 - 0.1 ? 0 : (T - e.feuilles7 + 0.1) / Math.max(0.5, e.feuilles7F - e.feuilles7),
    nouvelle: k01(T, e.greffe - 0.5, e.greffe + 0.6),
  };
}

// ------------------------------------------------------------------ La maison n°12 : papa et le fils
const fPapa = (m: number): Trait[] => (m > 0.35 ? ["cernes"] : []);
function papa(p: V3, ry: number, pose: Pose, face: Face, d: DonneesA, T: number, o: Partial<Act> = {}): Act {
  const m = maigre(d, T);
  return { id: "papa", role: "papa", v: 0, p, ry, ech: 1.08, pose: { ...pose, torse: (pose.torse ?? 0) + 0.12 * m }, face: { ...face, traits: [...(face.traits ?? []), ...fPapa(m)] }, ouv: 0, maigre: m, ...o };
}
const fils = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id: "fils", role: "fils", v: 0, p, ry, ech: 0.8, pose, face, ouv: 0, ...o });
/** Personnage sur l'échelle, à la hauteur `u` (0 = pied, 1 = haut) ; un peu en retrait du plan de l'échelle. */
export function surLEchelle(u: number, ech = 1): V3 {
  const ry = vu(ECH_PIED, CHENE);
  const k = Math.min(1, Math.max(0, u));
  const b: V3 = [mel(ECH_PIED[0], ECH_HAUT[0], k), mel(ECH_PIED[1], ECH_HAUT[1] - 1.9 * ech, k), mel(ECH_PIED[2], ECH_HAUT[2], k)];
  return [b[0] - Math.sin(ry) * 0.42, b[1] + 0.1, b[2] - Math.cos(ry) * 0.42];
}
export const RY_ECH = vu(ECH_PIED, CHENE);
const lanterneSol = (x: number, z: number): V3 => L12(x, z);
/** Lanterne posée (monde) quand personne ne la tient : `null` si tenue. */
export function lanternePosee(d: DonneesA, T: number): V3 | null {
  const e = E(d);
  if (nuit(d, T) < 0.5 || souvenir(d, T)) return null;
  if (T >= e.nuitP && T < e.couchP) return [ECH_HAUT[0] + 0.5, ECH_HAUT[1] + 0.2, ECH_HAUT[2] + 0.5];
  if (T >= e.sciaitP && T < e.greffeP) return [ECH_HAUT[0] + 0.5, ECH_HAUT[1] + 0.2, ECH_HAUT[2] + 0.5];
  if (T >= e.greffeP && T < e.s8) return lanterneSol(1.6, 4.9);
  if (T >= e.s8 && T < e.questionP) return null;
  if (T >= e.questionP) return lanterneSol(0.2, 4.6);
  return null;
}
function douze(d: DonneesA, sc: Scene, T: number): void {
  const e = E(d);
  const pC = L12(-1.25, 4.75);
  const pE = L12(1.55, 4.75);
  // ---------------- Scène 3 : devant chez nous, deux arbres
  if (T < e.s4) {
    if (T < e.papaP) {
      sc.acts.push(papa(L12(-0.6, 5.1), 0.25, tete(bras(debout(T, 1), [-0.3, 0.1, -0.4], H.epaule()), 0.3, 0.05), F("normal", "doux", "sourire", [0.3, 0.1]), d, T));
      sc.acts.push(fils(L12(0.55, 5.25), -0.15, tete(debout(T, 2), -0.3, 0), F("normal", "doux", "sourire", [-0.3, 0.2], ["joues"])));
    } else if (T < e.mienP) {
      // papa contre son chêne, la main sur l'écorce, lève les yeux
      const kL = k01(T, e.chene - 0.3, e.chene + 0.4);
      sc.acts.push(papa(pC, vu(pC, CHENE) + 0.9, tete(bras(debout(T, 1), H.ecorce(), [-0.2, 0.1, -0.3]), -0.6, mel(0, -0.5, kL)), F("normal", "doux", "sourire", [0, -0.7]), d, T));
      sc.acts.push(fils(L12(0.4, 5.3), -0.6, tete(debout(T, 2), -0.4, -0.2), F("normal", "doux", "sourire", [-0.4, -0.5])));
    } else {
      // le fils près de son petit érable (tuteurs, cordes) : il touche une corde
      const kT = k01(T, e.jamaisP, e.jamaisP + 0.5);
      sc.acts.push(fils(pE, vu(pE, ERABLE) - 0.7, tete(bras(debout(T, 1), mixM([-0.3, 0.1, -0.4], H.ecorce(), kT), [-0.3, 0.1, -0.4]), 0.7 * kT, -0.25), F("normal", "inquiet", "ferme", [0.4, -0.3])));
      sc.acts.push(papa(L12(-1.1, 5.3), 0.4, tete(debout(T, 1), 0.3, 0), F("normal", "doux", "sourire", [0.4, 0.2]), d, T));
    }
    return;
  }
  // ---------------- Scène 4 : l'érable se couvre de feuilles ; le chêne perd ses branches
  if (T < e.s5) {
    if (T < e.cheneP) {
      const kV = k01(T, e.feuilles0, e.feuilles0 + 0.6);
      sc.acts.push(fils(L12(1.8, 5.2), vu(L12(1.8, 5.2), ERABLE) - 0.4, tete(bras(debout(T, 1), mixM([-0.3, 0.1, -0.4], G.leve(0.6), kV), undefined), 0.2, -0.45 * kV), kV > 0.3 ? F("grand", "haut", "o", [0, -0.6], ["joues"]) : F("normal", "doux", "ferme", [0, -0.3])));
      sc.acts.push(papa(L12(-0.9, 5.4), 0.6, tete(debout(T, 1), 0.5, -0.2), F("grand", "haut", "o", [0.5, -0.3]), d, T));
    } else {
      // papa sous son chêne ; la branche craque et tombe près de lui : il recule d'un pas
      const kR = Math.max(k01(T, e.chute1 + 0.1, e.chute1 + 0.5), k01(T, e.chute2 + 0.1, e.chute2 + 0.5) * 0.6);
      const p = L12(mel(-0.6, 0.3, kR), mel(5.0, 5.4, kR));
      const sur = T > e.chute1 && T < e.chute1 + 1.2;
      sc.acts.push(papa(p, mel(-0.6, -0.1, kR), tete(bras(debout(T, 1), sur ? G.tete(0.2) : [-0.3, 0.1, -0.4], sur ? G.tete(0.4) : undefined), -0.4, -0.5 * (1 - kR) - 0.2), sur ? F("grand", "inquiet", "o", [-0.3, -0.6]) : F("normal", "triste", "pince", [-0.4, -0.5]), d, T));
      sc.acts.push(fils(L12(2.1, 5.3), -0.9, tete(debout(T, 2), -0.3, -0.3), F("grand", "inquiet", "o", [-0.5, -0.5])));
      // éclats de givre à l'impact
      for (const t0 of [e.chute1 + 0.72, e.chute2 + 0.72]) {
        const u = T - t0;
        if (u < 0 || u > 0.9) continue;
        for (let i = 0; i < 26; i++) {
          const a = alea(i * 3.7) * PI * 2;
          const v = 1.2 + 2.2 * alea(i * 5.1);
          const c = L12(-2.6 + 3.2 * Math.cos(t0 * 7) * 0.5, 4.9);
          sc.eclats.push({ p: [c[0] + Math.cos(a) * v * u * 1.3, c[1] + 0.1 + v * 1.4 * u - 4.9 * u * u, c[2] + Math.sin(a) * v * u * 0.9], k: 1 - u / 0.9 });
        }
      }
    }
    voisins4(d, sc, T);
    return;
  }
  // ---------------- Scène 5 : la toux (portail) ; la nuit, l'échelle
  if (T < e.s6) {
    if (T < e.nuitP) {
      const tx = toux(T, e.toux, 1);
      const tx2 = toux(T, e.toux + 0.75, 0.8);
      const sec = Math.max(tx.sec, tx2.sec);
      const p = L12(0.4, 6.5);
      const pose = tete(bras(debout(T, 1), H.toux(sec), [-0.2, 0.1, -0.3]), 0.2, 0.25 + 0.2 * sec);
      sc.acts.push(papa(p, 0.35, { ...pose, torse: tx.torse + tx2.torse }, F(sec > 0.2 ? "ferme" : "plisse", "inquiet", "pince", [0, 0.3]), d, T));
      sc.acts.push(fils(L12(1.75, 6.7), vu(L12(1.75, 6.7), p) + 0.2, tete(debout(T, 2), 0.1, 0.05), F("normal", "inquiet", "ferme", [-0.4, 0])));
      return;
    }
    // le fils à la fenêtre de sa chambre (buste)
    const w = CHAMBRE.p;
    sc.acts.push({ id: "fils", role: "fils", v: 0, buste: true, p: [w[0], w[1] - 1.78, w[2] + 0.36], ry: -0.35, ech: 0.8, pose: tete(bras(debout(T, 1), [-1.3, -0.2, -1.3], [-1.3, 0.2, -1.3]), -0.5, 0.35), face: T > e.couche ? F("normal", "triste", "ferme", [-0.3, 0.5]) : F("grand", "inquiet", "ferme", [-0.5, 0.4]), ouv: 0 });
    if (T < e.couchP) {
      // papa monte à l'échelle (puis travaille en haut)
      const u = k01(T, e.nuitP - 0.6, e.echelle + 0.4);
      const pose = u < 0.98 ? grimpe((T - e.nuitP) * 6.5) : surEchelle(T, 1);
      sc.acts.push(papa(surLEchelle(u * 0.62, 1.08), RY_ECH, pose, F("plisse", "inquiet", "pince", [0, -0.6]), d, T));
    } else {
      // au pied de l'échelle, la lanterne levée, il lève les yeux vers la fenêtre : « Va te coucher, fiston. »
      const p = L12(-0.4, 4.65);
      const a = papa(p, vu(p, w) , tete(bras(debout(T, 1), H.lanterne(), [-0.25, 0.1, -0.4]), 0, -0.55), F("normal", "doux", "doux", [0, -0.6]), d, T, { tient: { lanterne: true } });
      a.ouv = bavarde(T, e.couche, e.coucheF, 0.2);
      sc.acts.push(a);
    }
    return;
  }
  // ---------------- Scène 6 : la croix sur le chêne
  if (T < e.s7) {
    // pendant la croix elle se tient sur le côté gauche du tronc (le bras tendu), pour laisser voir l'écorce
    const pI: V3 = L12(-3.4, 4.5);
    const cI = trajet([[DOUZE.cx - 7, -4.6, e.s6 - 1.5], [DOUZE.cx + 0.2, -4.6, e.s6 + 0.5], [pI[0], pI[2], e.s6 + 1.4], [pI[0], pI[2] + 0.001, e.surP + 0.3], [DOUZE.cx - 6.5, -4.6, e.surP + 1.6], [DOUZE.cx - 15, -4.4, e.surP + 4.5]], T, 2.1);
    const uC = etatChene(d, T).croix;
    const traceAct = T > e.trace - 0.15 && T < e.croix12F + 0.3;
    const ins = cI.vit > 0.05 ? { id: "insp", role: "insp" as const, v: 0, p: cI.p, ry: cI.ry, pose: tete(bras(allure(cI, T, 3), [-0.4, 0.1, -0.6], H.dossier()), 0, 0.05), face: fInsp(0), ouv: 0, tient: { bombe: true, dossier: true } } : inspCroix("insp", cI.p, CHENE, uC, traceAct, T, { ouv: bavarde(T, e.douze, e.mortF, 0), face: T < e.croixP ? F("normal", "plat", "ferme", [0.3, 0.1]) : fInsp(1) });
    if (cI.vit < 0.05 && T < e.croixP - 0.2) ins.ry = vu(cI.p, L12(-0.6, 5.0));
    sc.acts.push(ins);
    if (ins.tient?.pschit) brume(sc, ins, T);
    const cI2 = trajet([[DOUZE.cx - 8.6, -4.0, e.s6 - 1.5], [DOUZE.cx - 1.0, -4.0, e.s6 + 0.6], [DOUZE.cx - 5.0, L12(0, 6.7)[2], e.s6 + 1.5], [DOUZE.cx - 5.0, L12(0, 6.7)[2] + 0.001, e.surP + 0.5], [DOUZE.cx - 9, -4.0, e.surP + 1.8], [DOUZE.cx - 16, -4.0, e.surP + 4.5]], T, 2.1);
    sc.acts.push({ id: "insp2", role: "insp", v: 1, p: cI2.p, ry: cI2.vit > 0.05 ? cI2.ry : vu(cI2.p, CHENE), pose: tete(bras(allure(cI2, T, 4), H.tampon(0), H.dossier()), 0, 0.05), face: fInsp(0), ouv: 0, tient: { dossier: true } });
    // papa devant son chêne (amaigri), le fils à côté ; après la croix, ils restent seuls
    const kS = k01(T, e.croix12, e.croix12 + 0.6);
    const pp = L12(-0.45, 5.0);
    // les inspectrices repartent vers la gauche (derrière la famille) ; papa se détourne du chêne, vers son fils et la rue
    const kT6 = k01(T, e.surP + 0.2, e.surP + 1.0);
    sc.acts.push(papa(pp, T < e.surP ? vu(pp, cI.p) : melA(vu(pp, CHENE) + 0.4, 0.5, kT6), tete(bras(debout(T, 1), [-0.2, 0.1, -0.3], T > e.surP ? H.epaule() : [-0.2, 0.1, -0.3]), 0, 0.1 + 0.25 * kS), T < e.croixP ? F("normal", "inquiet", "pince", [-0.2, 0.1]) : F("bas", "triste", "triste", [0, 0.4]), d, T));
    const pf = L12(0.75, 5.3);
    sc.acts.push(fils(pf, vu(pf, CHENE) + 0.3, tete(debout(T, 2), 0, -0.1), T < e.croixP ? F("normal", "inquiet", "ferme", [-0.4, 0]) : F("grand", "triste", "o", [-0.4, -0.2], ["larme"])));
    return;
  }
  // ---------------- Scène 7 : la nuit, la greffe ; l'aveu
  if (T < e.s8) {
    if (T < e.sciaitP) {
      // papa traverse le jardin (lanterne, scie) ; le fils sort de la porte jaune et le suit à distance, courbé
      const cp = trajet([[DOUZE.cx + 0.4, -FZ + 1.2, e.s7 - 1.2], [ECH_PIED[0] + 0.5, ECH_PIED[2] + 0.4, e.s7 + 1.1], [ECH_PIED[0] + 0.5, ECH_PIED[2] + 0.401, e.s7 + 5]], T, 2.0);
      sc.acts.push(papa(cp.p, cp.vit > 0.05 ? cp.ry : RY_ECH, tete(bras(allure(cp, T, 1), H.lanterne(), [-0.3, 0.1, -0.5]), 0, 0.1), F("plisse", "inquiet", "pince", [0, 0.1]), d, T, { tient: { lanterne: true, scie: true } }));
      const cf = trajet([[DOUZE.cx + 0.4, -FZ + 0.3, e.s7 + 0.1], [DOUZE.cx + 1.6, -FZ + 2.0, e.suivi + 0.3], [ERABLE[0] + 1.3, ERABLE[2] - 0.9, e.sciaitP + 0.2]], T, 2.4);
      sc.acts.push(fils(cf.p, cf.vit > 0.05 ? cf.ry : vu(cf.p, CHENE), mixP(allure(cf, T, 2), accroupi(T, 1, 0.3), 0.35), F("grand", "inquiet", "ferme", [-0.5, 0.1])));
      return;
    }
    if (T < e.greffeP) {
      // en haut de l'échelle, il scie une branche de son chêne ; la branche coupée reste dans sa main gauche
      const sci = T > e.scie - 0.1 && T < e.scieF;
      const pose = tete(bras(surEchelle(T, 1), sci ? H.scie(T) : H.hautD(), T >= e.scieF ? [-1.1, 0.2, -0.9] : H.hautG()), 0.2, -0.35);
      sc.acts.push(papa(surLEchelle(0.62, 1.08), RY_ECH, pose, F("plisse", "triste", "pince", [0.2, -0.5]), d, T, { tient: { scie: true, branche: T >= e.scieF ? "chene" : undefined } }));
      sc.acts.push(fils(L12(4.1, 2.4), vu(L12(4.1, 2.4), CHENE) + 0.2, tete(mixP(debout(T, 2), accroupi(T, 1, 0.2), 0.3), 0, -0.45), F("grand", "inquiet", "o", [-0.4, -0.6])));
      return;
    }
    // à l'érable : il ligature la branche (ruban) ; puis il se tourne vers son fils ; l'aveu ; les feuilles s'illuminent
    const pP = L12(1.75, 4.55);
    const kT = k01(T, e.neP - 0.1, e.neP + 0.5);
    const noue = T < e.neP;
    const poseP = noue ? tete(bras(debout(T, 1), H.noue(T), H.noue(T, 1.3)), 0.2, 0.3) : tete(bras(debout(T, 1), T > e.donneP && T < e.feuillesP ? H.ecorce() : [-0.25, 0.1, -0.35], [-0.25, 0.1, -0.35]), 0, T > e.feuillesP ? -0.3 : 0.15);
    const kV = k01(T, e.neP + 0.2, e.neP + 1.2);
    const kF = k01(T, e.feuillesP - 0.4, e.feuillesP + 0.4);
    const pF = noue ? L12(4.1, 2.4) : L12(mel(mel(4.1, 2.9, kV), 2.85, kF), mel(mel(2.4, 5.35, kV), 4.85, kF));
    // face à son fils mais « triché » de trois quarts vers la rue (caméra), pour que les deux visages se lisent
    const ryP = noue ? vu(pP, ERABLE) : melA(vu(pP, ERABLE), vu(pP, pF) - 0.5, kT);
    const a = papa(pP, T > e.feuillesP ? vu(pP, ERABLE) - 0.6 : ryP, poseP, T < e.neP ? F("plisse", "triste", "pince", [0, 0.4]) : F("normal", "triste", "doux", [0, 0.2], ["larme"]), d, T, { tient: noue ? { branche: "chene" } : undefined });
    a.ouv = bavarde(T, e.ne, e.papaF, 0.3);
    sc.acts.push(a);
    const surpris = T < e.neP + 0.3;
    const kC = k01(T, e.feuillesP, e.feuillesP + 0.6);
    sc.acts.push(fils(pF, noue ? vu(pF, ERABLE) : melA(vu(pF, pP) + 0.7 * kV, 0.3, kC), tete(surpris ? mixP(debout(T, 2), accroupi(T, 1, 0.2), noue ? 0.3 : 0) : debout(T, 2), 0.25 * kC, T > e.feuillesP ? -0.6 : 0), T > e.siennesP - 0.2 ? F("haut", "triste", "triste", [0, -0.7], ["larmes"]) : T > e.feuillesP ? F("grand", "haut", "o", [0, -0.6], ["larme"]) : F("grand", "inquiet", "o", [0, 0.1])));
    return;
  }
  // ---------------- Scène 8 : ce soir, c'est lui qui monte à l'échelle
  const up = k01(T, e.s8 - 0.2, e.monte + 1.0);
  const desc = k01(T, e.questionP - 0.9, e.questionP - 0.1);
  if (T < e.questionP - 0.5) {
    const pose = up < 0.98 ? grimpe((T - e.s8) * 6.5) : tete(bras(surEchelle(T, 2), T > e.branche8 && T < e.nuit8P ? H.noue(T) : H.hautD(), T > e.branche8 && T < e.nuit8P ? H.noue(T, 1) : H.hautG()), 0.2, -0.3);
    sc.acts.push(fils(surLEchelle(up * 0.85 * (1 - desc), 0.8), RY_ECH, pose, T > e.bourgeon ? F("normal", "doux", "sourire", [0, -0.5], ["joues"]) : F("plisse", "inquiet", "pince", [0, -0.4]), { tient: { secateur: up > 0.4 && T < e.branche8, branche: T < e.noue8 ? "rouge" : undefined } }));
    // papa se tient à droite de l'échelle (vers l'érable) : il ne masque plus le fils qui grimpe (s8p1, s8p2)
    const pp = L12(1.2, 5.0);
    sc.acts.push(papa(pp, vu(pp, ECH_PIED) + 0.2, tete(bras(debout(T, 1), H.lanterne(), H.hautG(0.9)), 0, -0.6), T > e.bourgeon ? F("normal", "doux", "sourire", [0, -0.6], ["larme"]) : F("normal", "inquiet", "doux", [0, -0.6]), d, T, { tient: { lanterne: true } }));
  } else {
    // la question : père et fils côte à côte sous les deux arbres liés
    const pf = L12(0.1, 5.25);
    const pp = L12(-1.0, 5.1);
    sc.acts.push(fils(pf, 0.1, tete(bras(debout(T, 2), [-0.3, 0.1, -0.4], undefined), -0.2, -0.05), F("normal", "doux", "sourire", [0.2, 0.1], ["joues"])));
    sc.acts.push(papa(pp, 0.2, tete(bras(debout(T, 1), [-0.2, 0.1, -0.3], H.epaule()), 0.3, 0.05), F("normal", "doux", "sourire", [0.3, 0.1]), d, T));
  }
}
/** Scène 4 : les voisins d'en face s'arrêtent, étonnés, devant l'érable rouge en plein hiver. */
function voisins4(d: DonneesA, sc: Scene, T: number): void {
  const e = E(d);
  const x0 = ERABLE[0];
  const kA = k01(T, e.feuilles0 + 0.4, e.feuilles0 + 1.0);
  const c1 = trajet([[x0 - 6, 4.3, e.s4 - 0.5], [x0 - 0.5, 4.3, e.feuilles0 + 0.6], [x0 - 0.5, 4.301, e.s5]], T, 2.2);
  sc.acts.push({ id: "vA", role: "voisine", v: 11, p: c1.p, ry: c1.vit > 0.05 ? c1.ry : vu(c1.p, ERABLE), pose: tete(bras(allure(c1, T, 2), kA > 0.3 && c1.vit < 0.05 ? H.pointe(0.3) : [-0.3, 0.1, -0.5], kA > 0.3 && c1.vit < 0.05 ? H.bouche() : undefined), 0.1, -0.2 * kA), face: kA > 0.3 ? F("grand", "haut", "o", [0, -0.3]) : F("normal", "doux", "ferme", [0.3, 0]), ouv: 0 });
  const p2: V3 = [x0 + 1.4, solY(x0 + 1.4), 4.6];
  sc.acts.push({ id: "vB", role: "voisin", v: 12, p: p2, ry: vu(p2, ERABLE) + 0.2, pose: tete(bras(debout(T, 3), kA > 0.3 ? G.tete(0.3) : [-0.3, 0.1, -0.4], undefined), 0, -0.25 * kA), face: kA > 0.3 ? F("grand", "haut", "o", [0, -0.3]) : F("normal", "plat", "ferme", [0, 0]), ouv: 0 });
  const p3: V3 = [x0 + 3.0, solY(x0 + 3.0), 3.6];
  sc.acts.push({ id: "vC", role: "enfant", v: 13, p: p3, ry: vu(p3, ERABLE), ech: 0.6, pose: tete(bras(debout(T, 4), kA > 0.3 ? H.pointe(0.1) : [-0.3, 0.1, -0.4], undefined), 0, -0.3 * kA), face: kA > 0.3 ? F("joie", "haut", "rire", [0, -0.3], ["joues"]) : F("normal", "doux", "ferme", [0, 0]), ouv: 0 });
}

// ------------------------------------------------------------------ La cuisine (« Papa maigrissait »)
function cuisineSc(d: DonneesA, sc: Scene, T: number): void {
  const e = E(d);
  // papa assis, la chemise trop grande, il repousse son assiette ; le fils, en face, le regarde
  const pP: V3 = [TABLE[0] - 1.25, 0, TABLE[2] + 0.05];
  const tx = toux(T, e.maigrit + 0.35, 0.7);
  const pose: Pose = { y: 0.55 + 0.23 - 0.95, torse: 0.12 + tx.torse, tete: [0, 0.3, 0], jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.75, 0.06, -0.9], bd: tx.sec > 0.1 ? H.toux(tx.sec) : [-0.95, -0.05, -0.75] };
  sc.acts.push(papa(pP, PI / 2, pose, F("bas", "triste", "pince", [0.2, 0.6]), d, T));
  const pF: V3 = [TABLE[0] + 1.2, 0, TABLE[2] - 0.05];
  sc.acts.push(fils(pF, -PI / 2, { y: 0.55 + 0.23 - 0.95, torse: 0.05, tete: [0, 0.1, 0], jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.8, 0.06, -0.9], bd: [-0.8, -0.06, -0.9] }, F("normal", "inquiet", "ferme", [0, 0.1])));
  void CUISINE;
}

// ------------------------------------------------------------------ Le souvenir doré (scène 7)
function souvenirSc(d: DonneesA, sc: Scene, T: number): void {
  const n = souvenirN(d, T);
  if (n === 1) {
    // il y a douze ans : il plante le minuscule érable sans racines et le tient droit de ses deux mains
    const p = L12(2.0, 4.15);
    const tr = 0.02 * Math.sin(T * 9);
    sc.acts.push({ id: "papa", role: "papa", v: 0, p, ry: vu(p, ERABLE), ech: 1.08, pose: tete(bras(genou(T, 1), H.tientBas(0.08 + tr), H.tientBas(0.04 - tr)), 0, 0.45), face: F("normal", "inquiet", "doux", [0, 0.6]), ouv: 0, maigre: 0 });
    return;
  }
  // quelques années plus tard : il greffe une branche du chêne sur l'érable ; l'enfant de cinq ans regarde
  const p = L12(1.6, 4.5);
  sc.acts.push({ id: "papa", role: "papa", v: 0, p, ry: vu(p, ERABLE) - 0.2, ech: 1.08, pose: tete(bras(debout(T, 1), H.noue(T), H.noue(T, 1.3)), 0.2, 0.35), face: F("normal", "doux", "sourire", [0, 0.5]), ouv: 0, maigre: 0, tient: { branche: "chene" } });
  const pf = L12(3.4, 5.0);
  sc.acts.push({ id: "fils", role: "fils", v: 0, p: pf, ry: vu(pf, ERABLE) + 0.3, ech: 0.5, pose: tete(bras(debout(T, 2), [-0.3, 0.1, -0.5], [-0.3, 0.1, -0.5]), 0, -0.2), face: F("grand", "haut", "o", [-0.3, -0.2], ["joues"]), ouv: 0 });
}

// ------------------------------------------------------------------ Assemblage
const memo = new Map<string, Scene>();
/** Tout ce qui est visible à l'instant T. */
export function scene(d: DonneesA, T: number): Scene {
  const cle = T.toFixed(4);
  const m = memo.get(cle);
  if (m) return m;
  const e = E(d);
  const sc: Scene = { acts: [], brume: [], eclats: [], lueurs: [] };
  if (souvenir(d, T)) souvenirSc(d, sc, T);
  else if (cuisine(d, T)) cuisineSc(d, sc, T);
  else if (T < e.s2) regle(d, sc, T);
  else if (T < e.s3) rondes(d, sc, T);
  else douze(d, sc, T);
  if (memo.size > 64) memo.delete(memo.keys().next().value as string);
  memo.set(cle, sc);
  return sc;
}
export const acteur = (d: DonneesA, T: number, id: string): Act | undefined => scene(d, T).acts.find((a) => a.id === id);

// ------------------------------------------------------------------ Ciel et lumière (pur : utilisé par le décor et par les plans)
const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const borne = (x: number) => Math.max(0, Math.min(1, x));
export const melC = (a: string, b: string, k: number) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * borne(k)).toString(16).padStart(2, "0")).join("");
const nrm = (v: V3): V3 => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Soleil d'hiver bas, au sud-ouest (ombres longues vers le nord-est) ; la lune, au sud-est. */
export const SOLEIL: V3 = nrm([-0.55, 0.42, 0.72]);
export const LUNE: V3 = nrm([0.45, 0.7, 0.55]);
export type Amb = { zen: string; mil: string; hor: string; hemiC: string; hemiS: string; hemiI: number; solC: string; solI: number; dir: V3; envI: number; etoiles: number; disque: number; halo: number; brume: [string, number, number]; nuit: number };
/** Ambiance : jour d'hiver froid et lumineux, nuit bleue, souvenir doré. */
export function ambiance(d: DonneesA, T: number, fb = false): Amb {
  if (fb) return { zen: "#4A6A9A", mil: "#E8B888", hor: "#FFD9A0", hemiC: "#FFE2B0", hemiS: "#8A6A40", hemiI: 0.85, solC: "#FFC88A", solI: 2.4, dir: nrm([0.6, 0.3, 0.75]), envI: 0.3, etoiles: 0, disque: 1.2, halo: 0.8, brume: ["#E8C08A", 50, 260], nuit: 0 };
  const k = nuit(d, T);
  if (k < 0.5) return { zen: "#2E6AC8", mil: "#78A8E0", hor: "#D8E6F2", hemiC: "#CFE0FF", hemiS: "#8A8270", hemiI: 0.9, solC: "#FFF0DA", solI: 2.7, dir: SOLEIL, envI: 0.32, etoiles: 0, disque: 1.0, halo: 0.5, brume: ["#C8D8EA", 70, 420], nuit: 0 };
  return { zen: "#040A22", mil: "#0E1A48", hor: "#2A3A74", hemiC: "#5A6EB8", hemiS: "#1E1E2E", hemiI: 0.62, solC: "#B4C4F2", solI: 0.75, dir: LUNE, envI: 0.18, etoiles: 1, disque: 1.4, halo: 0.45, brume: ["#1A2450", 50, 300], nuit: 1 };
}
void FZ;
void A7;
void loc;
void CLOT;
void W12;
