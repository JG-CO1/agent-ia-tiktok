/**
 * Lieu « rings » : qui est là et ce qu'ils font, plan par plan (même table que les plans : `coupe.ts`). Fonctions pures de T.
 * Repères : tapis à S = 1,15 ; cordes à ± 4,02 ; +z = côté de la caméra dans les plans larges.
 */
import { assisSur } from "../../../physique/mouvement";
import { brasVers, jambeVers, plante, regarde, respire, saisir, squelette, suit, trajet, bond } from "../../../physique/mouvement";
import type { Donnees } from "../../../atelier/temps";
import { F, acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { G, PI, borne, debout, fen, k01, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { ALI, ECH, LUI, RING, appuis, boxeur, point, duel, ecartCombat, type Coup } from "../../commun";
import { H, K, deb, tau, type Seg } from "./coupe";
import { SCENE } from "./decor";
import { gantsLisses, serviette } from "./salle";

export const S = RING.h;
export type Jeu = { acts: ActeurM[]; coups: Coup[]; /** temps vécu (ralenti) */ u: number; seg: Seg };
const par = (id: string) => (a: ActeurM) => a.id === id;
export const qui = (j: Jeu, id: string): ActeurM => j.acts.find(par(id)) ?? j.acts[0];
/** Point du repère d'un corps (pieds, lacet) vers le monde. */
export const loc = (p: V3, ry: number, v: V3, e = 1): V3 => [p[0] + (Math.cos(ry) * v[0] + Math.sin(ry) * v[2]) * e, p[1] + v[1] * e, p[2] + (-Math.sin(ry) * v[0] + Math.cos(ry) * v[2]) * e];
const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ Tenues propres aux quatre combats
const E1 = ECH.jeune, E2 = ECH.adulte;
const T_CASSIUS = { ...ALI.peignoir, c2: "#C8262E", c3: "#8E1E22", carrure: 1 } as Style;
const T_LISTON = { ...LUI.liston, tenue: "peignoir", haut: "#2C2A30", c2: "#8E1E22" } as Style;
const T_ALI = { ...ALI.peignoir, c2: "#1A1A1E" } as Style;
const T_FRAZIER = { ...LUI.frazier, tenue: "peignoir", haut: "#1E5A40", c2: "#D8B048" } as Style;
const PODIUM = { ...ALI.rome, acc: [] } as Style, PODIUM_OR = { ...ALI.rome, acc: ["medaille"] } as Style;
const POLO = { ...LUI.polonais, acc: [] } as Style;
const TROIS = { peau: "#E8B890", poil: "#5A3A20", iris: "#4A6A5A", coupe: "court", tenue: "maillot", haut: "#2E7A6A", bas: "#F4F2EC", c2: "#F2C040", pied: "#26262C", court: true } as Style;
const OFFICIEL = { peau: "#E8BC98", poil: "#A8A49C", coupe: "couronne", tenue: "costume", haut: "#D8CFB8", bas: "#D8CFB8", pied: "#4A3222", c2: "#FFFFFF", c3: "#2E5AA8", acc: ["cravate"] } as Style;
const COIN_R = { ...LUI.coin, peau: "#A8744E", haut: "#F4F2EC", c2: "#2E5AA8" } as Style;
const COIN_N = { peau: "#C8926A", poil: "#8A8680", coupe: "degrade", tenue: "pull", haut: "#3A4A5E", bas: "#22242C", pied: "#F0ECE4", c2: "#C8B070" } as Style;
const JUGE = [
  { peau: "#E2B08A", poil: "#5A4A3A", coupe: "degrade", tenue: "costume", haut: "#4A4E5E", bas: "#2E3038", pied: "#15151A", c2: "#FFFFFF", c3: "#8E2A2A", acc: ["cravate"] },
  { peau: "#B07A52", poil: "#1E1816", coupe: "court", tenue: "costume", haut: "#5A4636", bas: "#2E2620", pied: "#15151A", c2: "#FFFFFF", c3: "#C8A03A", acc: ["cravate", "lunettes"] },
  { peau: "#ECC4A0", poil: "#C8C4BC", coupe: "couronne", tenue: "costume", haut: "#2E3A56", bas: "#23283A", pied: "#15151A", c2: "#FFFFFF", c3: "#2E5A7A", acc: ["cravate"] },
] as Style[];
const FAN = [
  { peau: "#E6B48C", poil: "#3A2A1E", coupe: "degrade", tenue: "costume", haut: "#6A5A48", bas: "#4A3E34", pied: "#1E1814", c2: "#4A3A2A", c3: "#8A6A42", acc: ["chapeau"] },
  { peau: "#8E5E3E", poil: "#1A1412", coupe: "court", tenue: "costume", haut: "#3E4A66", bas: "#2A3040", pied: "#1E1814", c2: "#8E1E22", c3: "#3E4656", acc: ["chapeau"] },
  { peau: "#EFC6A2", poil: "#B8703A", coupe: "chignon", tenue: "manteau", haut: "#8E3A44", bas: "#2A2228", pied: "#1E1418", c2: "#E8C878", c3: "#E8C878", acc: ["boucles"] },
] as Style[];

// ------------------------------------------------------------------ Aides de jeu
type Opt = { ry?: number; ech?: number; regard?: V3; bg?: Mb; bd?: Mb; torse?: number; roulis?: number; figurant?: boolean; tete?: [number, number, number]; plus?: ActeurM["plus"]; touche?: string[]; fort?: number; g?: number; ouv?: number };
/** Quelqu'un debout, pieds plantés, qui respire et regarde quelque chose. */
function pose(T: number, id: string, style: Style, face: Face, p: V3, o: Opt = {}): ActeurM {
  const ech = o.ech ?? 1, ry = o.ry ?? 0, g = o.g ?? id.length * 1.3;
  let q: Pose = { ...debout(T, g), y: -0.012, torse: o.torse ?? 0.02, roulis: (o.roulis ?? 0) + 0.012 * Math.sin(T * 1.1 + g) };
  if (o.bg) q.bg = o.bg;
  if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.7 + g), 0.02, 0]);
  q = plante(p, ry, ech, respire(q, T, g, o.fort ?? 0.1));
  return acteur(id, p, ry, ech, q, style, face, { figurant: o.figurant, plus: o.plus, ouv: o.ouv ?? 0, etat: { touche: o.touche } });
}
const arbitre = (T: number, p: V3, regard: V3, o: Opt = {}) => pose(T, "arbitre", LUI.arbitre, F("normal", "plat", "ferme"), p, { ry: vers(p, regard), regard, ...o });
/** Abaisse un boxeur (esquive, élan) en gardant ses pieds au sol. */
function plie(a: ActeurM, dy: number, torse = 0, roulis = 0): ActeurM {
  if (Math.abs(dy) + Math.abs(torse) + Math.abs(roulis) < 0.004) return a;
  const q = appuis(a.p, a.ry, a.ech, { ...a.pose, y: (a.pose.y ?? 0) - dy, torse: (a.pose.torse ?? 0) + torse, roulis: (a.pose.roulis ?? 0) + roulis });
  const { id, p, ry, ech, style, face, ...r } = a;
  return acteur(id, p, ry, ech, q, style, face, r);
}
/** Tourne la tête (lacet, > 0 vers la main gauche) et penche le menton, sans toucher au corps : le visage reste lisible de la caméra. */
function tourne(a: ActeurM, lacet: number, tangage = 0): ActeurM {
  const t0 = a.pose.tete ?? [0, 0, 0], tete: [number, number, number] = [borne(t0[0] + lacet, -1.25, 1.25), borne(t0[1] + tangage, -0.8, 0.7), t0[2] ?? 0];
  return { ...a, pose: { ...a.pose, tete }, sq: { ...a.sq, tete: tr(a.sq.torse, [0, 1.0, 0], [tete[1], tete[0], tete[2]], 1, "YXZ") } };
}
/** Tourne la tête vers le cap `dir` (rad, monde), même quand les épaules pivotent dans un coup ; un coup reçu reprend la main 0,4 s. */
function cap(a: ActeurM, dir: number, T: number, C: Coup[], tangage = 0): ActeurM {
  const recu = Math.max(0, ...C.map((c) => (c.vers === a.id && !c.rate && c.genre !== "corps" ? fen(T, c.t - 0.02, c.t + 0.04, c.t + 0.16, c.t + 0.4) : 0))), e = dir - a.ry, v = Math.atan2(Math.sin(e), Math.cos(e)), y0 = a.pose.tete?.[0] ?? 0;
  return tourne(a, (borne(v, -1.1, 1.1) - y0) * (1 - 0.75 * recu), tangage);
}
/** Visage d'un boxeur : grimace pendant 0,4 s quand un coup l'atteint. */
const mine = (T: number, coups: Coup[], id: string, base: Face, touche: Face = F("ferme", "inquiet", "force", [0, 0], ["sueur"])): Face => (coups.some((c) => c.vers === id && !c.rate && T > c.t - 0.01 && T < c.t + 0.4) ? touche : base);
/** Le pas de danse de Cassius : les pieds se croisent en l'air, à toute vitesse. */
function danse(T: number, id: string, style: Style, face: Face, p: V3, ry: number, ech: number, haut: Partial<Pose>, w = 9): ActeurM {
  const s = Math.sin(T * w), c = Math.cos(T * w), q: Pose = { ...debout(T, 1), y: -0.1 + 0.05 * Math.abs(c), torse: 0.12, roulis: 0.03 * s, ...haut };
  const sq = squelette(p, ry, q, ech), pied = (x: number, z: number, h: number) => loc(p, ry, [x, h, z], ech);
  q.jg = jambeVers(sq, "g", pied(0.25, 0.33 * s, 0.26 * Math.max(0, c))); q.jd = jambeVers(sq, "d", pied(-0.25, -0.33 * s, 0.26 * Math.max(0, -c)));
  q.pg = 0.35 * Math.max(0, c); q.pd = 0.35 * Math.max(0, -c);
  return acteur(id, p, ry, ech, q, style, face, { etat: { glisse: true, recule: true, enLair: true } });
}
/** L'arbitre lève le bras du vainqueur (côté droit du boxeur). `k` 0..1 : le bras monte. */
function brasLeve(T: number, k: number, v: { id: string; style: Style; face: Face; p: V3; ry: number; ech: number; ouv?: number; plus?: ActeurM["plus"]; gauche?: Mb }): ActeurM[] {
  const { p, ry, ech } = v, pa = loc(p, ry, [-1.95, 0, 0.08], ech);
  let b: Pose = respire({ ...debout(T, 2), y: -0.02, torse: 0.02, tete: [0.1, -0.1 * k, 0], bg: v.gauche ?? [-0.35, 0.16, -0.7], bd: [-0.35, 0.12, -0.6] }, T, 0, 0.4);
  const cible = loc(p, ry, [-0.82, mel(1.35, 2.72, k), mel(0.42, 0.1, k)], ech);
  b = plante(p, ry, ech, saisir(p, ry, ech, b, { d: cible }));
  const B = acteur(v.id, p, ry, ech, b, v.style, v.face, { ouv: v.ouv ?? 0, plus: v.plus, etat: { touche: ["arbitre"] } });
  const ho = 0.36 + 0.12 * (1 - k), gd = point(B, "gantD"), cd = pt(B.sq.coudeD, [0, 0, 0]), dx = loc([0, 0, 0], ry, [-1, 0, 0.15]), poignet: V3 = [mel(gd[0], cd[0], 0.42) + ho * dx[0], mel(gd[1], cd[1], 0.42), mel(gd[2], cd[2], 0.42) + ho * dx[2]];
  let q: Pose = { ...debout(T, 4), y: -0.012, tete: [0.25, -0.12 * k, 0] };
  q.bg = brasVers(squelette(pa, ry, q, 1), "g", poignet).m;
  q = plante(pa, ry, 1, q);
  return [B, acteur("arbitre", pa, ry, 1, q, LUI.arbitre, F("normal", "haut", "doux"), { etat: { touche: [v.id] } })];
}
const SUEUR = ["sueur"] as Face["traits"];
/** Boxeur assis dans son coin, gants posés sur les genoux. */
function assisCoin(T: number, id: string, style: Style, face: Face, p: V3, ry: number, ech: number, tete: [number, number, number], fort = 0.5): ActeurM {
  const h = 0.5, q = respire({ ...assisSur(T, h, ech), torse: 0.3, bg: [-0.5, -0.3, -0.36], bd: [-0.46, -0.3, -0.4] }, T, 0, fort);
  q.tete = tete;
  return acteur(id, p, ry, ech, q, style, face, { posture: "assis" });
}
/** Les deux bras brandissent la ceinture au-dessus de la tête. */
function brandit(T: number, id: string, style: Style, face: Face, p: V3, ry: number, ech: number, ouv: number, k = 1): ActeurM {
  const b = 0.05 * Math.sin(T * 5), q0: Pose = { ...debout(T, 1), y: -0.04, torse: -0.06, roulis: 0.04 * Math.sin(T * 2.6), tete: [0.12 * Math.sin(T * 2), -0.24, 0] };
  const q = plante(p, ry, ech, saisir(p, ry, ech, q0, { g: loc(p, ry, [0.66, 2.7 + b, 0.16], ech), d: loc(p, ry, [-0.66, 2.7 - b, 0.16], ech) }, k), 0.32);
  return acteur(id, p, ry, ech, q, style, face, { ouv });
}

// ------------------------------------------------------------------ Ali au tapis (New York) : le dos sur la toile, les bras en croix, le visage vers la caméra
const COUCHE: Pose = { y: 0, torse: 0.15, tete: [-1.42, 0, 0], bg: [0.12, 1.25, -0.02], bd: [0.12, 0.85, -0.02], jg: [-0.03, 0.2, 0.08], jd: [-0.55, 0.12, 1.95], pg: -1.35, pd: 0 };
const mixQ = (a: Pose, b: Pose, k: number): Pose => {
  const n = (x: number | undefined, y: number | undefined) => mel(x ?? 0, y ?? 0, k), t0 = a.tete ?? [0, 0, 0], t1 = b.tete ?? [0, 0, 0];
  return { y: n(a.y, b.y), torse: n(a.torse, b.torse), roulis: n(a.roulis, b.roulis), tete: [n(t0[0], t1[0]), n(t0[1], t1[1]), n(t0[2], t1[2])], bg: mixM(a.bg, b.bg, k), bd: mixM(a.bd, b.bd, k), jg: mixM(a.jg, b.jg, k), jd: mixM(a.jd, b.jd, k), pg: n(a.pg, b.pg), pd: n(a.pd, b.pd) };
};
/** Pose le corps sur la toile : descend (ou monte) jusqu'à ce que son point le plus bas la touche — talons, tibias, bassin ou dos. */
function auSol(a: ActeurM, sol = S, part = 1): ActeurM {
  const q = a.sq as ReturnType<typeof squelette>;
  let bas = 1e9;
  for (const [M, c, h] of [[q.torse, [0, 0.5, 0], [0.46, 0.5, 0.25]], [q.bassin, [0, -0.05, 0], [0.45, 0.12, 0.25]], [q.genouG, [0, -0.2, 0], [0.19, 0.2, 0.19]], [q.genouD, [0, -0.2, 0], [0.19, 0.2, 0.19]], [q.piedG, [0, -0.075, 0.06], [0.22, 0.065, 0.33]], [q.piedD, [0, -0.075, 0.06], [0.22, 0.065, 0.33]]] as Array<[typeof q.torse, V3, V3]>)
    for (let i = 0; i < 8; i++) bas = Math.min(bas, pt(M, [c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])])[1]);
  const { id, p, ry, ech, style, face, sq, pose, ...reste } = a, rx = (a as ActeurM & { inc?: number }).inc ?? 0;
  void sq;
  return acteur(id, [p[0], p[1] + (sol - bas) * part, p[2]], ry, ech, pose, style, face, { ...reste, rx });
}
type Corps = { p: V3; pose: Pose; rx: number; posture?: "couche" | "genoux"; aTerre: boolean };
/** Il bascule en arrière en 0,72 s : les bras s'ouvrent, la tête se tourne, le dos claque et ne rebondit presque pas. */
function auTapis(u: number, t0: number, p: V3, dep: Pose): Corps {
  const x = borne((u - t0) / 0.72), k = x * x * (1.6 - 0.6 * x), v = u - t0 - 0.72, reb = v > 0 ? 0.05 * Math.exp(-v / 0.1) * Math.abs(Math.sin(v * 20)) : 0;
  const vol: Pose = { ...COUCHE, torse: 0.02, tete: [-0.95, -0.12, 0], bg: [-0.5, 1.25, -0.4], bd: [-0.35, 1.05, -0.3], jg: [-0.35, 0.14, 0.55], jd: [-0.6, 0.14, 1.0] };
  const pose = mixQ(mixQ(dep, vol, k01(x, 0.02, 0.5)), COUCHE, k01(x, 0.6, 1)), rx = -(PI / 2) * Math.min(1, k);
  pose.pg = mel(rx * 0.75, COUCHE.pg!, k01(x, 0.6, 1)); pose.pd = mel(rx * 0.5, COUCHE.pd!, k01(x, 0.6, 1));
  return { p: [p[0], p[1] + reb, p[2]], pose, rx, posture: x > 0.6 ? "couche" : undefined, aTerre: x >= 1 };
}
/** Du dos au genou, du genou aux pieds : 1,3 s, sans attendre le compte. */
function debout2(T: number, t0: number, p: V3, fin: Pose): Corps {
  const a = k01(T, t0, t0 + 0.5), b = k01(T, t0 + 0.52, t0 + 1.25);
  const genou: Pose = { y: -0.47, torse: 0.35, tete: [-0.7, -0.22, 0], bg: [-0.9, 0.25, -0.5], bd: [-0.3, 0.4, -0.35], jg: [-1.38, 0.05, 1.38], jd: [0.05, 0.05, 1.6], pg: 0, pd: 0.5 };
  return { p, pose: T < t0 + 0.52 ? mixQ(COUCHE, genou, a) : mixQ(genou, fin, b), rx: -(PI / 2) * (1 - a), posture: a < 0.5 ? "couche" : b < 0.4 ? "genoux" : undefined, aTerre: false };
}

// ------------------------------------------------------------------ Trajets
const memoT = new WeakMap<Donnees, Record<string, ReturnType<typeof trajet>>>();
function chemins(d: Donnees) {
  let m = memoT.get(d);
  if (!m) {
    const k = K(d);
    m = {
      liston: trajet([[-3.0, -3.0], [-1.35, -1.35]], deb(d, "MIA-03") - 0.35, 1.5, { ryFin: PI / 4 }),
      coinA: trajet([[3.3, 3.0], [1.9, 1.75]], k.fini + 0.25, 3.0, { ryFin: vers([1.9, 0, 1.75], [0.3, 0, 0.7]) }),
      coinB: trajet([[3.45, -2.1], [2.15, -1.0]], k.fini + 0.35, 3.0, { ryFin: vers([2.15, 0, -1.0], [0.3, 0, 0.7]) }),
      scene: trajet([[0, -12.2], [0, -7.6]], deb(d, "ATL-02") + 0.35, 2.3, { ry0: 0, ryFin: 0 }),
      arbitreNY: trajet([[1.7, -2.6], [0.2, -2.45]], tau(d, k.gauche + 0.16) + 0.22, 1.6, { ry0: -0.35, ryFin: -0.3 }),
      marches: trajet([[3.1, 5.3], [3.1, 4.57]], deb(d, "ATL-03") - 0.02, 0.8, { ry0: PI, ryFin: PI }),
    };
    memoT.set(d, m);
  }
  return m;
}
/** Hauteur du sol sur les marches du ring (côté +z, x = 3,1). */
export const solMarches = (_x: number, z: number) => (z > 5.72 ? 0 : z > 5.36 ? 0.2875 : z > 5.0 ? 0.575 : z > 4.62 ? 0.8625 : S);

// ------------------------------------------------------------------ Les coups, combat par combat
const c = (t: number, de: string, vers_: string, cote: "g" | "d", genre: Coup["genre"], force = 0.7, rate = false): Coup => ({ t, de, vers: vers_, cote, genre, force, rate });
const ali = "ali";
function coups(d: Donnees, s: Seg): Coup[] {
  const k = K(d), a = deb(d, s);
  switch (s) {
    case "ROM-01": return [c(a + 0.5, ali, "x", "g", "direct"), c(a + 0.8, ali, "x", "g", "direct"), c(a + 1.12, ali, "x", "d", "direct", 1), c(a + 1.6, ali, "x", "g", "crochet", 1)];
    case "ROM-07": return [c(a + 0.42, "polonais", ali, "d", "corps", 1), c(a + 0.86, "polonais", ali, "g", "direct", 0.9), c(k.mal, "polonais", ali, "d", "crochet", 1.1), c(k.mal + 0.42, "polonais", ali, "g", "corps", 1), c(k.mal + 0.8, "polonais", ali, "d", "direct", 0.8, true)];
    case "ROM-08": return [c(k.trois + 0.12, ali, "polonais", "g", "direct", 0.6), c(k.trois + 0.52, ali, "polonais", "g", "direct", 0.7), c(k.seul + 0.02, ali, "polonais", "d", "direct", 1.1), c(k.boxeur + 0.1, ali, "polonais", "g", "crochet", 1)];
    case "MIA-09": return [c(k.danse + 0.12, ali, "liston", "g", "direct", 0.5), c(k.danse + 0.9, ali, "liston", "g", "direct", 0.5)];
    case "MIA-10": return [c(k.pique + 0.12, ali, "liston", "g", "direct", 0.8), c(k.pique + 0.4, ali, "liston", "g", "direct", 0.7), c(k.repart + 0.34, "liston", "vide", "d", "crochet", 1.3)];
    case "MIA-11": return k.rounds.flatMap((r, i) => [c(r + 0.3, ali, "liston", "g", "direct", 0.6), c(r + 0.52, i === 1 ? "liston" : ali, i === 1 ? ali : "liston", "d", "direct", 0.8, i === 1)]);
    case "NYC-03": return [c(a + 0.35, ali, "frazier", "g", "direct", 0.7), c(a + 0.62, ali, "frazier", "d", "direct", 0.9), c(a + 1.08, "frazier", ali, "d", "corps", 1), c(a + 1.42, "frazier", ali, "g", "crochet", 0.7), c(a + 1.86, ali, "frazier", "g", "crochet", 0.9)];
    case "NYC-04": return [c(a + 0.3, "frazier", ali, "d", "corps", 0.8), c(a + 0.72, ali, "frazier", "g", "direct", 0.6), c(a + 1.12, "frazier", ali, "g", "direct", 0.7, true)];
    case "NYC-05": case "NYC-06": return [c(k.crochet - 0.72, ali, "frazier", "g", "direct", 0.35, true), c(tau(d, k.gauche + 0.16), "frazier", ali, "g", "crochet", 1.45)];
    default: return [];
  }
}
const memoC = new WeakMap<Donnees, Partial<Record<Seg, Coup[]>>>();
export function coupsDe(d: Donnees, s: Seg): Coup[] {
  let m = memoC.get(d);
  if (!m) memoC.set(d, (m = {}));
  return (m[s] ??= coups(d, s));
}

// ------------------------------------------------------------------ Mise en scène
/** Applaudir à hauteur de poitrine : les visages restent dégagés. */
const bravo = (k: number): Mb => [-0.92, -0.42 + 0.26 * k, -1.05];
const DUR = F("plisse", "colere", "pince", [0, 0]), CALME = F("normal", "plat", "ferme"), MALICE = F("normal", "doux", "sourire"), JOIE = F("joie", "haut", "rire", [0, 0], ["joues"]), CRI = F("ferme", "haut", "rire", [0, 0], ["joues"]);
const LISTON = F("plisse", "colere", "ferme"), POLONAIS = F("normal", "colere", "ferme", [0, 0], ["rides"]);
function joue(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T), k = K(d), a = deb(d, s), C = coupsDe(d, s);
  const u = s === "NYC-05" || s === "NYC-06" ? tau(d, T) : T;
  const J = (...acts: Array<ActeurM | ActeurM[]>): Jeu => ({ acts: acts.flat(), coups: C, u, seg: s });
  const O: V3 = [0, S, 0];
  switch (s) {
    // ================================================================= ROME 1960
    case "ROM-01": {
      const ry = 0.35 + 0.5 * Math.sin((T - a) * 1.1);
      return J(boxeur(T, { id: ali, p: [0.35 * Math.sin((T - a) * 1.6), S, 0.6], ry, ech: E1, style: ALI.rome, face: DUR, jeu: "danse" }, C), arbitre(T, [-2.2, S, -1.8], [0, S + 2, 0.6]),
        pose(T, "coin1", COIN_R, MALICE, [2.9, S, -2.6], { ry: -0.8, regard: [0, S + 2, 0.6], bg: G.croise(), bd: G.croise(), figurant: true }));
    }
    case "ROM-02": return J(boxeur(T, { id: ali, p: [-0.35, S, 0], ry: 0.12, ech: E1, style: ALI.rome, face: F("normal", "colere", "ferme"), jeu: "danse", garde: 0.05, regard: [0.5, S + 2.6, 6] }, C));
    case "ROM-03": return J(danse(T, ali, ALI.rome, DUR, [0.15 * Math.sin(T * 2.2), S, 0], 0.55, E1, { bg: [-0.9, -0.2, -1.8], bd: [-0.8, -0.25, -1.9] }));
    case "ROM-04": {
      const e = k.gagne, up = Math.max(...e.map((t0) => fen(T, t0 - 0.28, t0 + 0.02, t0 + 0.34, t0 + 0.62)), k01(T, e[2] - 0.28, e[2] + 0.02));
      return J(brasLeve(T, 0.42 + 0.58 * up, { id: ali, style: ALI.rome, face: up > 0.6 ? JOIE : MALICE, p: [0.55, S, 0.4], ry: 0.12, ech: E1, ouv: 0, gauche: [mel(-0.5, -2.5, up), 0.3, mel(-1.2, -0.4, up)] }));
    }
    case "ROM-05": {
      const x = mel(2.4, 1.34, k01(T, a, a + 1.7)), pa: V3 = [-1.0, S, 0.3], pp: V3 = [x, S, 0.1];
      return J(boxeur(T, { id: ali, p: pa, ry: 0.72, ech: E1, style: ALI.rome, face: T > a + 0.9 ? F("grand", "colere", "ferme", [0.3, 0]) : F("normal", "colere", "ferme", [0.3, 0]), jeu: "danse", garde: 0.05, regard: [x, S + 2.5, 0.9] }, C),
        boxeur(T, { id: "polonais", p: pp, ry: -0.62, ech: 1.07, style: LUI.polonais, face: F("normal", "colere", "ferme", [-0.3, 0], ["rides"]), jeu: "pesant", garde: 0.05, regard: [-1.0, S + 2.4, 1.1] }, C), arbitre(T, [0.1, S, -2.5], [0.2, S + 2, 1]));
    }
    case "ROM-06": {
      const ch = Math.exp(-Math.max(0, T - k.poings) / 0.12) * (T > k.poings ? 1 : 0), r = k01(T, k.poings - 0.35, k.poings - 0.1) * (1 - k01(T, k.poings - 0.1, k.poings)), g = mel(0.3, 0.05, k01(T, a, k.poings - 0.3));
      const p: V3 = [0, S, -1.1], q0: Pose = { ...debout(T, 1), y: -0.05, torse: 0.06, tete: [0.08, 0.04 + 0.1 * ch, 0], bg: [-0.8, 0, -1.4], bd: [-0.8, 0, -1.4] };
      const E = 1.07, q = appuis(p, 0.18, E, saisir(p, 0.18, E, respire(q0, T, 0, 0.35), { g: loc(p, 0.18, [0.27 + 0.4 * r + 0.4 * g, 1.62, 0.62], E), d: loc(p, 0.18, [-0.27 - 0.4 * r - 0.4 * g, 1.6, 0.6], E) }));
      return J(acteur("polonais", p, 0.18, E, q, LUI.polonais, F(T > k.poings - 0.2 ? "plisse" : "normal", "colere", "ferme", [0.1, 0], ["rides"]), { etat: { glisse: true } }), arbitre(T, [2.5, S, -3.0], [0, S + 2, -1.1], { figurant: true }));
    }
    case "ROM-07": return J(
      tourne(boxeur(T, { id: ali, p: [-RING.r + 0.55, S, 0], ry: PI / 2, ech: E1, style: ALI.rome, face: mine(T, C, ali, F("grand", "inquiet", "pince", [0, 0], SUEUR)), jeu: "cordes", garde: 0.05 }, C), -0.5, -0.12),
      boxeur(T, { id: "polonais", p: [-RING.r + 0.55 + ecartCombat(T, C, 2.35, 2.06), S, 0], ry: -PI / 2, ech: 1.07, style: LUI.polonais, face: DUR, jeu: "pesant", regard: [-3.0, S + 2.3, 1.1] }, C), arbitre(T, [0.4, S, -2.7], [-2.6, S + 2, 0]));
    case "ROM-08": {
      const w = 0.35 + 0.52 * (T - a), D = duel([0, S, 0], w, ecartCombat(T, C, mel(2.4, 3.0, k01(T, a, k.boxeur)), 1.98)), f = 0.35 * k01(T, k.seul, k.boxeur + 0.4);
      return J(boxeur(T, { id: ali, p: D.p1, ry: D.ry1 - 0.28, ech: E1, style: ALI.rome, face: T > k.boxeur + 0.25 ? MALICE : F("normal", "colere", "sourire"), jeu: "danse", garde: 0.02, regard: loc([0, 0, 0], w, [1.5, S + 2.35, -0.9]) }, C),
        boxeur(T, { id: "polonais", p: D.p2, ry: D.ry2, ech: 1.07, style: LUI.polonais, face: mine(T, C, "polonais", F("plisse", "inquiet", "pince", [0, 0], ["rides", "sueur"])), jeu: "pesant", garde: 0.35, fatigue: 0.3 + f }, C),
        arbitre(T, loc(O, -0.25, [0, 0, 3.15]), [0, S + 2, 0]));
    }
    case "ROM-09": {
      const m = k.medaille + 0.12, mis = T > m, p: V3 = [0, 1.55, 0], pen = k01(T, a - 0.3, a + 0.25) * (1 - k01(T, m + 0.02, m + 0.36)), vi = k01(T, k.or - 0.1, k.or + 0.22);
      const v = T > k.or ? Math.sin(T * 7) * 0.07 : 0, q0: Pose = { ...debout(T, 1), y: -0.02, torse: 0.62 * pen - 0.05 * vi, tete: [0, 0.18 * pen - 0.25 * vi, 0], bg: mixM([0.1, 0.12, -0.25], [-2.75 + v, 0.35, -0.2], vi), bd: mixM([0.1, 0.12, -0.25], [-2.75 - v, 0.35, -0.2], vi) };
      const champ = acteur(ali, p, 0, E1, plante(p, 0, E1, q0), mis ? PODIUM_OR : PODIUM, T > m - 0.15 ? JOIE : F("bas", "doux", "sourire"), { ouv: 0, etat: { touche: ["officiel"] } });
      const cou = pt(champ.sq.tete, [0, 0.02, 0]), po: V3 = [-1.0, 0.2, 1.62], ro = vers(po, [0, 0, 0.55]), haut = k01(T, a - 0.4, a + 0.15), lache = k01(T, m + 0.04, m + 0.4);
      const cible = (x: number): V3 => [mel(cou[0] + x, -0.45 + x, lache), mel(cou[1] + 0.75 * (1 - k01(T, a + 0.2, m)), 2.6, lache), mel(cou[2] + 0.42, 1.3, lache)];
      let qo: Pose = { ...debout(T, 3), y: -0.01, torse: 0.02, tete: [0, -0.35, 0] };
      qo = saisir(po, ro, 1, qo, { g: cible(-0.42), d: cible(0.42) }, haut * (1 - 0.75 * lache));
      const cl = 0.5 + 0.5 * Math.sin(T * 17);
      return J(champ, acteur("officiel", po, ro, 1, plante(po, ro, 1, qo), OFFICIEL, F("joie", "haut", "sourire"), { etat: { touche: [ali] } }),
        pose(T, "polonais", POLO, F("normal", "doux", "doux", [0.3, -0.2], ["rides"]), [-2.0, 1.15, 0], { ech: 1.07, ry: 0.25, bg: bravo(cl), bd: bravo(cl), regard: [0, 4.0, 0.5] }),
        pose(T, "trois", TROIS, F("joie", "haut", "sourire"), [2.0, 0.85, 0], { ry: -0.25, bg: bravo(1 - cl), bd: bravo(1 - cl), regard: [0, 3.8, 0.5] }));
    }
    // ================================================================= MIAMI 1964
    case "MIA-01": return J(pose(T, ali, T_CASSIUS, CALME, [2.5, S, 2.3], { ech: E1, ry: PI + PI / 4, bg: [-0.5, 0.05, -1.2 + 0.2 * Math.sin(T * 6)], bd: [-0.5, 0.05, -1.2 - 0.2 * Math.sin(T * 6)] }), pose(T, "liston", T_LISTON, LISTON, [-2.5, S, -2.3], { ech: 1.08, ry: PI / 4 }),
      arbitre(T, [0.3, S, -0.9], [2, S, 2]), pose(T, "coin1", COIN_R, CALME, [3.0, S, 0.7], { ry: -0.3, regard: [2.5, S + 2, 2.3], figurant: true }), pose(T, "coin2", COIN_N, CALME, [-3.0, S, -0.8], { ry: 2.8, regard: [-2.5, S + 2, -2.3], figurant: true }));
    case "MIA-02": {
      const g = fen(T, k.assumer - 0.12, k.assumer + 0.04, k.assumer + 0.1, k.assumer + 0.3), dur = T > k.assumer + 0.42, p: V3 = [2.3, S, 2.3];
      return J(pose(T, ali, T_CASSIUS, dur ? F("plisse", "colere", "sourire", [-0.2, 0]) : F("grand", "inquiet", "pince", [-0.35, -0.25]), p, { ech: E1, ry: PI + PI / 4, tete: [-0.22 + 0.2 * k01(T, k.assumer + 0.3, k.assumer + 0.6), -0.06 + 0.2 * g + 0.1 * k01(T, k.assumer + 0.35, k.assumer + 0.6), 0], bg: [-0.7, -0.1, -1.7], bd: [-0.7, -0.1, -1.7], fort: 0.35 }),
        pose(T, "coin1", COIN_R, F("normal", "inquiet", "ferme"), [3.5, S, 1.15], { ry: PI + 0.9, regard: [-2, S + 2, -2], figurant: true }));
    }
    case "MIA-03": {
      const j = suit(chemins(d).liston, T, 1.08, () => S, { haut: { bg: [-0.3, 0.22, -0.75], bd: [-0.3, 0.22, -0.75] }, amp: 0.5 });
      return J(acteur("liston", j.p, j.ry, 1.08, { ...j.pose, tete: [0.1, 0.1, 0] }, LUI.liston, LISTON), pose(T, "coin2", COIN_N, CALME, [-3.3, S, -0.5], { ry: 0.9, figurant: true, regard: [-1, S + 2, -1] }));
    }
    case "MIA-04": {
      const m = k.monstre, q = (T0: number) => k01(T, T0 - 0.4, T0 - 0.12) * (1 - k01(T, T0 - 0.12, T0)), ec = Math.max(q(m), q(m - 0.95)), x = 0.26 + 0.5 * ec, p: V3 = [-1.35, S, -1.35], ry = PI / 4, E = 1.08;
      const ch = [m, m - 0.95].reduce((z, t0) => z + (T > t0 ? Math.exp(-(T - t0) / 0.1) : 0), 0);
      const q0: Pose = respire({ ...debout(T, 1), y: -0.04, torse: 0.05 + 0.04 * ch, tete: [0, 0.1 + 0.06 * ch, 0] }, T, 0, 0.3);
      return J(acteur("liston", p, ry, E, appuis(p, ry, E, saisir(p, ry, E, q0, { g: loc(p, ry, [x, 1.56, 0.72], E), d: loc(p, ry, [-x, 1.56, 0.72], E) })), LUI.liston, LISTON, { etat: { glisse: true } }));
    }
    case "MIA-05": {
      const non = (g: number) => 0.34 * Math.sin(T * 5.2 + g), h = 0.46, L2: V3 = [0.8, S, 3.15], ry = 0.1 * Math.sin((T - a) * 0.8);
      const spec = (i: number, x: number, tete: [number, number, number], face: Face, bg?: Mb, bd?: Mb) => { const q = assisSur(T, h, 1, i, { bg, bd }); q.tete = tete; q.torse = 0.05 + (i === 1 ? 0.06 : 0); return acteur(`fan${i}`, [x, 0, 7.3], PI, 1, q, FAN[i], face, { posture: "assis" }); };
      const t0 = a + 0.4, dit = k01(T, t0, t0 + 0.35);
      const m = k.imbattable, qq = k01(T, m - 0.45, m - 0.15) * (1 - k01(T, m - 0.15, m)), x = 0.26 + 0.45 * qq;
      const q0: Pose = respire({ ...debout(T, 1), y: -0.04, torse: 0.06, tete: [ry, 0.14, 0] }, T, 0, 0.3);
      return J(acteur("liston", L2, ry, 1.08, appuis(L2, ry, 1.08, saisir(L2, ry, 1.08, q0, { g: loc(L2, ry, [x, 1.55, 0.7], 1.08), d: loc(L2, ry, [-x, 1.55, 0.7], 1.08) })), LUI.liston, LISTON, { etat: { glisse: true } }),
        spec(0, -2.85, [mel(0, -1.05, dit), 0.05, 0.08 * dit], F("normal", "haut", "ferme"), [-0.85, 0.04, -0.75], mixM([-0.85, 0.04, -0.75], [-1.2, 0.2, -1.5], fen(T, t0 + 0.3, t0 + 0.7, t0 + 1.7, t0 + 2.1))),
        spec(1, -0.95, [mel(0.1, 0.75, dit) + non(0) * k01(T, t0 + 0.8, t0 + 1.1), 0.12, 0], F("plisse", "inquiet", "pince"), mixM([-0.85, 0.04, -0.75], [-0.85, 0.12, -1.3], fen(T, t0 + 0.9, t0 + 1.3, t0 + 2.2, t0 + 2.6)), undefined),
        spec(2, 0.95, [mel(0, 0.55, k01(T, a + 1.2, a + 1.6)), -0.05, 0], F("grand", "haut", "o")));
    }
    case "MIA-06": {
      const p: V3 = [1.5 + 0.25 * Math.sin((T - a) * 2.6), S, 1.5 - 0.25 * Math.sin((T - a) * 2.6)];
      return J(boxeur(T, { id: "liston", p: [-1.55, S, -1.55], ry: PI / 4, ech: 1.08, style: LUI.liston, face: LISTON, jeu: "pesant", garde: 0.0 }, C), boxeur(T, { id: ali, p, ry: PI + PI / 4, ech: E1, style: ALI.miami, face: MALICE, jeu: "danse", garde: 0.12 }, C));
    }
    case "MIA-07": return J();
    case "MIA-08": return J(boxeur(T, { id: ali, p: [-0.4, S, mel(2.1, 1.5, k01(T, k.cloche1, k.cloche1 + 0.7))], ry: PI, ech: E1, style: ALI.miami, face: DUR, jeu: "danse" }, C), boxeur(T, { id: "liston", p: [-0.4, S, mel(-2.1, -1.0, k01(T, k.cloche1, k.cloche1 + 0.7))], ry: 0, ech: 1.08, style: LUI.liston, face: LISTON, jeu: "pesant" }, C), arbitre(T, [-2.6, S, 0.3], [0, S + 2, 0]));
    case "MIA-09": {
      const w = 0.2 + 0.95 * (T - a), e = ecartCombat(T, C, 2.55, 1.95), pl: V3 = [0, S, 0], p = loc(pl, w, [0, 0, e]);
      return J(cap(boxeur(T, { id: ali, p, ry: w + PI, ech: E1, style: ALI.miami, face: MALICE, jeu: "danse", garde: 0.0 }, C), w + PI - 0.55, T, C), boxeur(T, { id: "liston", p: pl, ry: w - 0.22, ech: 1.08, style: LUI.liston, face: LISTON, jeu: "pesant" }, C), arbitre(T, loc(pl, -0.75, [0, 0, 3.1]), [0, S + 2, 0]));
    }
    case "MIA-10": {
      const fuite = k01(T, k.repart - 0.02, k.repart + 0.4), e = mel(ecartCombat(T, C.slice(0, 2), 2.5, 2.1), 3.3, fuite), xl = 1.0;
      return J(cap(boxeur(T, { id: ali, p: [xl - e, S, 0], ry: PI / 2, ech: E1, style: ALI.miami, face: fuite > 0.3 ? F("joie", "haut", "sourire") : F("normal", "colere", "sourire"), jeu: "danse", garde: 0.0 }, C), PI / 2 - 0.55, T, C),
        plie(boxeur(T, { id: "liston", p: [xl, S, 0], ry: -PI / 2, ech: 1.08, style: LUI.liston, face: mine(T, C, "liston", LISTON), jeu: "pesant" }, C), 0, 0.12 * fen(T, k.repart + 0.2, k.repart + 0.36, k.repart + 0.5, k.repart + 0.9)));
    }
    case "MIA-11": {
      const w = 0.7 + 1.15 * (T - a), e = 3.3 - 1.32 * Math.max(...k.rounds.map((r) => fen(T, r + 0.02, r + 0.24, r + 0.5, r + 0.74))), D = duel([0, S, 0], w, e);
      return J(boxeur(T, { id: ali, p: D.p1, ry: D.ry1, ech: E1, style: ALI.miami, face: MALICE, jeu: "danse" }, C), boxeur(T, { id: "liston", p: D.p2, ry: D.ry2, ech: 1.08, style: LUI.liston, face: LISTON, jeu: "pesant", fatigue: 0.4 }, C));
    }
    case "MIA-12": return J(assisCoin(T, "liston", LUI.liston, F(Math.sin((T - a) * 3.1 + 0.6) > -0.5 ? "bas" : "plisse", "triste", "o", [0.2, 0.1], [...(SUEUR ?? []), "cernes"]), [-2.95, S, -2.95], PI / 4, 1.08, [-0.12, 0.05 + 0.05 * Math.sin(T * 4), 0.04], 1.3),
      pose(T, "coin3", LUI.coin, F("normal", "inquiet", "ferme"), [-3.4, S, -1.38], { ry: 2.6, tete: [0, 0.3, 0], bg: [-0.2, 0.1, -0.4], bd: [-0.3, 0.08, -0.45] }));
    case "MIA-13": case "MIA-14": case "MIA-15": {
      const p: V3 = [-2.95, S, -2.95], b = k01(T, k.releve - 0.1, k.releve + 0.35), tete: [number, number, number] = [mel(0.05, -0.1, b), mel(s === "MIA-15" ? 0.02 : 0.16, 0.46, b), 0];
      const L = assisCoin(T, "liston", LUI.liston, b > 0.5 ? F("bas", "triste", "ferme", [0, 0.4], SUEUR) : F("normal", "inquiet", "ferme", [0, 0], SUEUR), p, PI / 4, 1.08, tete, 0.55);
      const non = 0.3 * Math.sin(T * 4.6) * k01(T, k.releve - 0.2, k.releve + 0.1);
      return s === "MIA-14" ? J(tourne(L, 0.75, -0.06), pose(T, "coin3", LUI.coin, F("normal", "triste", "ferme"), [-3.4, S, -1.38], { ry: 2.85, tete: [0, 0.32, 0], bg: [-0.2, 0.1, -0.4], bd: [-0.3, 0.08, -0.45] })) : J(L, pose(T, "coin2", COIN_N, F("normal", "inquiet", "pince"), [-1.42, S, -3.4], { ry: -1.3, tete: [non, 0.3, 0], bg: [-0.25, 0.08, -0.35], bd: [-0.5, 0.05, -0.9] }), pose(T, "coin3", LUI.coin, F("normal", "triste", "ferme"), [-3.4, S, -1.38], { ry: 2.85, tete: [0, 0.32, 0], bg: [-0.2, 0.1, -0.4], bd: [-0.3, 0.08, -0.45] }));
    }
    case "MIA-16": {
      const j1 = bond(T, k.fini + 0.16, 0.85), j2 = bond(T, k.fini + 1.02, 0.6), pas = k01(T, k.fini, k.fini + 1.7), p0: V3 = [mel(1.3, 0.2, pas), S, mel(1.3, 0.6, pas)], air = j1.enLair || j2.enLair, y = j1.y + j2.y, pl = j1.plie + j2.plie, v = 0.1 * Math.sin(T * 9);
      const p: V3 = [p0[0], S + y, p0[2]], ry = -PI / 2 - 0.45, up = k01(T, k.fini, k.fini + 0.24);
      const q0: Pose = { ...debout(T, 1), y: -0.03 - pl, torse: 0.05 + 0.4 * pl - 0.1 * up, tete: [0.15 * Math.sin(T * 5), -0.25 * up, 0], bg: mixM([-0.9, -0.2, -1.8], [-2.75 + v, 0.35, -0.25], up), bd: mixM([-0.9, -0.2, -1.8], [-2.75 - v, 0.35, -0.25], up) };
      const q = air ? { ...q0, jg: [-0.5, 0.18, 0.9] as Mb, jd: [-0.2, 0.18, 0.7] as Mb, pg: 0.4, pd: 0.4 } : plante(p, ry, E1, q0, 0.3);
      const A = suit(chemins(d).coinA, T, 1, () => S, { haut: { bg: [-2.6, 0.3, -0.3], bd: [-2.5, 0.3, -0.3] } }), B = suit(chemins(d).coinB, T, 1, () => S, { haut: { bg: [-2.4, 0.35, -0.4], bd: [-2.7, 0.3, -0.3] } });
      return J(acteur(ali, p, ry, E1, q, ALI.miami, T > k.fini + 0.1 ? CRI : F("grand", "haut", "o"), { ouv: 0, etat: { enLair: air, glisse: true } }), acteur("coin1", A.p, A.ry, 1, A.pose, COIN_R, JOIE), acteur("coin4", B.p, B.ry, 1, B.pose, { ...LUI.coin, haut: "#F4F2EC" }, JOIE));
    }
    case "MIA-17": return J(brandit(T, ali, ALI.miami, JOIE, [0.2, S, 0.6], -PI / 2 - 0.3, E1, 0));
    case "MIA-18": {
      const e = ECH.enfant, p: V3 = [0.0, 0, 8.45], guidon: V3 = [1.12, 1.4, 8.42];
      let q: Pose = { ...debout(T, 2), y: -0.01, tete: regarde(p, PI - 0.1, e, [0.1, S + 2.6, 0.6]) };
      q = plante(p, PI - 0.1, e, saisir(p, PI - 0.1, e, respire(q, T), { d: guidon }));
      return J(brandit(T, ali, ALI.miami, JOIE, [0.1, S, 0.5], 0, E1, 0), acteur("enfant", p, PI - 0.1, e, q, ALI.enfant, F("grand", "haut", "sourire")),
        pose(T, "coin1", COIN_R, JOIE, [2.0, S, -0.2], { ry: -0.6, bg: bravo(0.5 + 0.5 * Math.sin(T * 15)), bd: bravo(0.5 + 0.5 * Math.sin(T * 15)), regard: [0, S + 2.5, 0.5] }), arbitre(T, [-2.0, S, -0.5], [0, S + 2, 0.5]));
    }
    // ================================================================= ATLANTA 1970
    case "ATL-01": return J(arbitre(T, [1.6, S, -1.2], [0, S + 2, -8]), pose(T, "autre", LUI.autre, CALME, [-2.4, S, -2.2], { ech: 1.02, ry: PI - 0.4, regard: [0, S + 2, -8], bg: [-0.5, 0.05, -1.2], bd: [-0.5, 0.05, -1.2] }), pose(T, "coin1", COIN_N, CALME, [-3.1, S, -0.7], { ry: PI, regard: [0, S + 2, -8], figurant: true }));
    case "ATL-02": {
      const j = suit(chemins(d).scene, T, E2, () => SCENE.y, { haut: { bg: [-0.55, 0.05, -1.25], bd: [-0.55, 0.05, -1.25] }, amp: 0.3 });
      return J(acteur(ali, j.p, j.ry, E2, { ...j.pose, tete: [0, 0.18 - 0.2 * k01(T, k.rouvre + 0.1, k.rouvre + 0.5), 0] }, T_ALI, T > k.rouvre + 0.25 ? F("normal", "doux", "sourire") : F("bas", "plat", "ferme")));
    }
    case "ATL-03": {
      const j = suit(chemins(d).marches, T, E2, solMarches, { haut: { bg: [-0.6, 0.02, -1.2], bd: [-0.5, 0.05, -1.1] }, amp: 0.4 });
      return J(acteur(ali, j.p, j.ry, E2, { ...j.pose, tete: [0.12 * k01(T, a + 0.5, a + 1.0), -0.3 + 0.16 * k01(T, a + 0.4, a + 1.3), 0] }, T_ALI, MALICE));
    }
    case "ATL-04": {
      const up = k01(T, k.gagneA - 0.28, k.gagneA + 0.06);
      return J(brasLeve(T, 0.3 + 0.7 * up, { id: ali, style: ALI.adulte, face: up > 0.6 ? JOIE : F("normal", "doux", "sourire", [0, 0], SUEUR), p: [0.3, S, 0.4], ry: -0.1, ech: E2, gauche: [mel(-0.5, -2.7, up), 0.3, -0.3] }),
        pose(T, "autre", LUI.autre, F("normal", "doux", "ferme", [0, 0], SUEUR), [2.85, S, 0.1], { ry: -0.6, ech: 1.02, regard: [0.3, S + 2.6, 0.4], bg: bravo(0.5 + 0.5 * Math.sin(T * 12)), bd: bravo(0.5 + 0.5 * Math.sin(T * 12)) }));
    }
    // ================================================================= NEW YORK 1971
    case "NYC-01": return J(pose(T, ali, { ...T_ALI, haut: "#B8242C", c2: "#F8F6F0" }, CALME, [-2.3, S, 1.7], { ech: E2, ry: 1.9, bg: [-0.6, 0, -1.4], bd: [-0.6, 0, -1.4] }), pose(T, "frazier", T_FRAZIER, CALME, [2.3, S, -1.7], { ry: -1.2, ech: 1, bg: [-0.6, 0, -1.4], bd: [-0.6, 0, -1.4] }), arbitre(T, [0, S, -0.6], [0, S + 1, 6]),
      pose(T, "coin1", COIN_R, CALME, [-3.2, S, 0.2], { ry: 1.2, figurant: true }), pose(T, "coin2", COIN_N, CALME, [3.2, S, -0.2], { ry: -1.8, figurant: true }));
    case "NYC-02": {
      const e = mel(3.1, 2.3, k01(T, a, k.frazier - 0.1)), hoche = 0.07 * Math.sin((T - k.frazier) * 9) * fen(T, k.frazier, k.frazier + 0.1, k.frazier + 0.5, k.frazier + 0.8), h: V3 = [0, S + 2.45, 1.15];
      const fr = boxeur(T, { id: "frazier", p: [e / 2, S, 0], ry: -0.72, ech: 1, style: LUI.frazier, face: F("plisse", "colere", "ferme", [-0.4, 0]), jeu: "pesant", garde: 0.05, regard: h }, C), al = boxeur(T, { id: ali, p: [-e / 2, S, 0], ry: 0.72, ech: E2, style: ALI.rouge, face: F("grand", "colere", "ferme", [0.4, 0]), jeu: "pesant", garde: 0.05, regard: h }, C);
      return J(al, plie(fr, 0, 0.03 + hoche), arbitre(T, [0, S, -1.9], [0, S + 2.4, 2], { ry: 0 }));
    }
    case "NYC-03": case "NYC-04": {
      const s3 = s === "NYC-03", w = s3 ? -0.9 + 0.3 * (T - a) : 1.95 + 0.12 * (T - a), D = duel(s3 ? [0, S, 0] : [0.9, S, 1.5], w, ecartCombat(T, C, 2.55, s3 ? 2.16 : 2.34)), fat = s3 ? 0.1 : 0.6;
      return J(cap(boxeur(T, { id: ali, p: D.p1, ry: D.ry1, ech: E2, style: ALI.rouge, face: mine(T, C, ali, F("plisse", "colere", "pince", [0, 0], SUEUR)), jeu: s3 ? "danse" : "pesant", fatigue: fat, garde: 0.0 }, C), D.ry1 + (s3 ? -0.55 : 0.5), T, C), boxeur(T, { id: "frazier", p: D.p2, ry: D.ry2, ech: 1, style: LUI.frazier, face: mine(T, C, "frazier", F("plisse", "colere", "pince", [0, 0], SUEUR)), jeu: "pesant", fatigue: fat }, C),
        arbitre(T, s3 ? loc(O, -2.6, [0, 0, 3.1]) : [3.3, S, -1.6], [0, S + 2, 0]));
    }
    case "NYC-05": case "NYC-06": {
      const H0 = C[1].t, X = 0.7, e = mel(2.6, 2.24, k01(u, H0 - 0.34, H0 - 0.06)), chu = u > H0 + 0.035;
      const recul = k01(u, H0 + 0.36, H0 + 1.1), dip = fen(u, H0 - 0.42, H0 - 0.2, H0 - 0.14, H0 + 0.02);
      let fr = boxeur(u, { id: "frazier", p: [X + e + 0.55 * recul, S, 0], ry: -PI / 2, ech: 1, style: LUI.frazier, face: F(u < H0 + 0.3 ? "plisse" : "normal", "colere", "force", [0, 0], SUEUR), jeu: "pesant", fatigue: 0.45 }, C);
      fr = plie(fr, 0.2 * dip, 0.18 * dip, -0.16 * dip);
      const debx = (t: number) => boxeur(t, { id: ali, p: [X, S, 0], ry: PI / 2, ech: E2, style: ALI.rouge, face: t > H0 - 0.02 ? F("ferme", "inquiet", "o", [0, 0], SUEUR) : F("plisse", "inquiet", "pince", [0, 0], SUEUR), jeu: "pesant", fatigue: 0.75, garde: 0.0 }, C);
      let A = tourne(debx(u), -0.5 * (1 - k01(u, H0 - 0.03, H0 + 0.03)));
      if (chu) {
        const t0 = H0 + 0.035, D = debx(t0), q = auTapis(u, t0, D.p, D.pose);
        const c0 = auSol({ ...acteur(ali, q.p, D.ry, E2, q.pose, ALI.rouge, F("ferme", q.aTerre ? "triste" : "inquiet", "o", [0, 0], SUEUR), { ouv: 1, rx: q.rx, posture: q.posture, etat: { enLair: true, glisse: true, touche: ["frazier"] } }), inc: q.rx } as ActeurM, S + q.p[1] - D.p[1]);
        A = c0;
      }
      const ja = suit(chemins(d).arbitreNY, u, 1, () => S, { regard: [mel(1.6, -0.4, k01(u, H0 + 0.1, H0 + 0.8)), S + mel(2, 0.5, k01(u, H0 + 0.1, H0 + 0.8)), 0] });
      return J(A, fr, acteur("arbitre", ja.p, ja.ry, 1, ja.pose, LUI.arbitre, F("grand", "haut", "o")));
    }
    case "NYC-07": {
      const t0 = k.seReleve + 0.06, X = 0.7, p: V3 = [X, S, 0], D = boxeur(T, { id: ali, p, ry: PI / 2, ech: E2, style: ALI.rouge, face: DUR, jeu: "pesant", fatigue: 0.5, garde: 0.05, regard: [2.6, S + 2.3, 2.0] }, []), r = debout2(T, t0, D.p, D.pose), fini = T > t0 + 1.3;
      const A = fini ? D : (r.posture === undefined ? (x: ActeurM) => x : (x: ActeurM) => auSol(x, S, 1 - k01(T, t0 + 0.56, t0 + 0.84)))({ ...acteur(ali, r.p, D.ry, E2, r.posture === undefined ? appuis(r.p, D.ry, E2, r.pose) : r.pose, ALI.rouge, T < t0 + 0.25 ? F("normal", "inquiet", "pince", [0, 0], SUEUR) : F("plisse", "colere", "pince", [0, 0], SUEUR), { rx: r.rx, posture: r.posture, etat: { enLair: r.posture !== undefined, glisse: true } }), inc: r.rx } as ActeurM);
      const cpt = Math.max(0, Math.sin((T - a) * 6.2));
      return J(A, arbitre(T, [0.5, S, -2.6], [-0.4, S + 1.2, 0], { bd: [-1.9 - 0.7 * cpt, 0.1, -0.2], bg: [-0.5, 0.2, -0.3], torse: 0.16 }), boxeur(T, { id: "frazier", p: [3.15, S, -2.1], ry: -PI / 2 + 0.45, ech: 1, style: LUI.frazier, face: F("grand", "haut", "ferme", [0, 0], SUEUR), jeu: "pesant", fatigue: 0.6 }, []));
    }
    case "NYC-08": {
      const juge = (i: number, x: number, t0: number) => {
        const q = assisSur(T, 0.46, 1, i), n = k01(T, t0, t0 + 0.26);
        q.bg = mixM([-1.05, -0.1, -0.62], [-1.0, -0.1, -0.7], n); q.bd = mixM([-1.02 + 0.03 * Math.sin(T * 14 + i), -0.12, -0.7], i === 1 ? [-1.75, -0.1, -0.15] : [-1.2, 0.05, -0.9], n); q.tete = [mel(0.1 * (i - 1), -0.12 * (i - 1), n), mel(0.36, -0.04, n), 0];
        return acteur(`juge${i}`, [x, 0, 6.75], PI, 1, q, JUGE[i], F(n > 0.5 ? "normal" : "bas", "plat", "ferme"), { posture: "assis" });
      };
      return J(juge(0, -1.8, a + 0.45), juge(1, 0, a + 0.3), juge(2, 1.8, a + 0.6));
    }
    case "NYC-09": {
      const up = k01(T, k.victoire - 0.05, k.aFrazier + 0.1);
      return J(brasLeve(T, 0.12 + 0.88 * up, { id: "frazier", style: LUI.frazier, face: up > 0.7 ? F("ferme", "haut", "sourire", [0, 0], SUEUR) : F("normal", "inquiet", "pince", [0, 0], SUEUR), p: [1.6, S, 1.1], ry: -0.1, ech: 1 }),
        pose(T, ali, ALI.rouge, F("normal", "doux", "ferme", [0, 0], SUEUR), [-2.45, S, 0.9], { ech: E2, ry: 0.3, bg: [-0.35, 0.1, -0.55], bd: [-0.35, 0.1, -0.55], tete: [mel(0, 0.4, up), mel(0.0, 0.1, up), 0], fort: 0.5 }));
    }
    case "NYC-10": return J(pose(T, ali, ALI.rouge, CALME, [-1.35, S, 2.9], { ech: E2, ry: PI, regard: [0, 11, 2.2], tete: [-0.12, -0.5, 0], bg: [-0.2, 0.12, -0.4], bd: [-0.2, 0.12, -0.4], fort: 0.5, plus: (L, sq) => serviette(L, sq.torse, 1.05) }), pose(T, "coin1", COIN_R, CALME, [-3.25, S, 2.3], { ry: PI - 0.4, regard: [0, 9, 2], bg: [-0.2, 0.08, -0.3], figurant: true }));
    case "NYC-11": {
      const lv = k01(T, k.digne + 0.1, k.digne + 0.65), oui = 0.14 * fen(T, k.digne + 0.95, k.digne + 1.1, k.digne + 1.15, k.digne + 1.45);
      return J(pose(T, ali, ALI.rouge, F("normal", lv > 0.5 ? "doux" : "triste", lv > 0.8 ? "doux" : "ferme", [0.1, mel(0.4, 0, lv)], SUEUR), [-1.2, S, 1.2], { ech: E2, ry: 0.5, tete: [mel(-0.1, 0.12, lv), mel(0.42, -0.02, lv) + oui, 0], bg: [-0.3, 0.12, -0.5], bd: [-0.3, 0.12, -0.5], fort: 0.45, plus: (L, sq) => serviette(L, sq.torse, 1.05) }),
        pose(T, "coin1", COIN_R, F("normal", "doux", "ferme"), [-2.55, S, 0.1], { ry: 0.7, regard: [-1.2, S + 2.4, 1.2], figurant: true }));
    }
  }
  return J();
}
/** Remplace les gants du moteur par des gants lisses (dessinés ici) ; la physique des mains ne change pas. */
const sansGants = new WeakMap<Style, Style>();
function ganter(a: ActeurM): ActeurM {
  if (!a.style.acc?.includes("gants")) return a;
  let st = sansGants.get(a.style);
  if (!st) sansGants.set(a.style, (st = { ...a.style, acc: a.style.acc.filter((x) => x !== "gants") }));
  const c = a.style.c3 ?? "#B8262E", plus = a.plus;
  return { ...a, style: st, plus: (L, sq, T) => { gantsLisses(L, sq, c); plus?.(L, sq, T); } };
}
let der: { d: Donnees; T: number; j: Jeu } | null = null;
/** La scène à l'instant T (gardée en mémoire pour l'image courante). */
export function jeu(d: Donnees, T: number): Jeu {
  if (der && der.d === d && der.T === T) return der.j;
  const j0 = joue(d, T), j: Jeu = { ...j0, acts: j0.acts.map(ganter) };
  der = { d, T, j };
  return j;
}
export { borne };
