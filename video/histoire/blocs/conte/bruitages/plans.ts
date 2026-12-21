/**
 * « La ville des bruitages humains » (humour) — découpage. Chaque plan démarre sur un MOT de la voix (indices de
 * `npx tsx scripts/mots.ts humour-bruitages`) : aucun temps fixe. Règles : on DÉZOOME ; comédie rapide (un plan toutes les 1 à 4 s, jamais
 * plus de 4 s) ; surtout des plans LARGES (personnages en pied) et MOYENS ; gros plans (≤ 1 sur 6) réservés aux gags : la brosse à dents
 * manuelle, la caresse à la porte neuve, le chat en orbite, la banane intacte dans le mixeur, le HURLEMENT de Zoé, « Essorage ».
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y ≈ 1344 ; pieds au plus à 65 % de la hauteur.
 * Caméras toujours DANS la place (entre les façades). Coups de zoom comiques sur les gags ; éclair orange au hurlement, flash blanc bref à
 * chaque claquement de porte du concert.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel3, secousse, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { R, acteur, teteDe, type DonneesE, type Ev } from "./histoire";
import { EST, FONTAINE, LAMPES, NORD, OUEST, SUD } from "./monde";

export type EtatE = EtatConte;

const BASE: ReglageCine = { chaud: 0.06, sat: 1.24, contraste: 1.1, bloom: 0.16, seuil: 1.8, vignette: 0.14, ao: 1.0 };
const E = (c: CtxGen) => R(c).e;
const D = (c: CtxGen): DonneesE => R(c);
const T0 = (c: CtxGen) => c.T - c.t;

/** Caméra toujours dans la place. */
function borne(p: V3): V3 {
  let x = Math.max(OUEST + 1, Math.min(EST - 1, p[0]));
  let z = Math.max(NORD + 1.6, Math.min(SUD - 1, p[2]));
  const y = Math.max(0.5, p[1]);
  // jamais dans un lampadaire, ni dans la fontaine (sous 2,2 m)
  for (const [lx, lz] of LAMPES) {
    const d = Math.hypot(x - lx, z - lz);
    if (d < 1.4) {
      const k = 1.4 / Math.max(1e-3, d);
      x = lx + (x - lx) * k;
      z = lz + (z - lz) * k;
    }
  }
  const df = Math.hypot(x - FONTAINE.c[0], z - FONTAINE.c[1]);
  if (y < 2.2 && df < FONTAINE.r + 0.6) {
    const k = (FONTAINE.r + 0.6) / Math.max(1e-3, df);
    x = FONTAINE.c[0] + (x - FONTAINE.c[0]) * k;
    z = FONTAINE.c[1] + (z - FONTAINE.c[1]) * k;
  }
  return [x, y, z];
}
/** Recule la caméra (facteur `k`) le long de l'axe de visée, puis la borne ; si la borne la rapproche, le champ s'élargit d'autant. */
function recule(pos: V3, cible: V3, fov: number, k: number): { p: V3; fov: number } {
  const voulu: V3 = [cible[0] + (pos[0] - cible[0]) * k, cible[1] + (pos[1] - cible[1]) * k, cible[2] + (pos[2] - cible[2]) * k];
  const p = borne(voulu);
  const dv = Math.hypot(voulu[0] - cible[0], voulu[1] - cible[1], voulu[2] - cible[2]);
  const dp = Math.max(0.5, Math.hypot(p[0] - cible[0], p[1] - cible[1], p[2] - cible[2]));
  const f = dp < dv - 0.05 ? (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * (dv / dp)) : fov;
  return { p, fov: Math.min(72, f) };
}
/** Instants des gags (coup de zoom). */
function gags(e: Ev): number[] {
  return [e.claque3, e.krrrk, e.mixe5, e.chat5, e.toast6, e.cri7, e.choeur8, e.essore9, e.course, e.iiih];
}
/** Éclair orange au hurlement ; flash blanc bref à chaque claquement de porte. */
function eclair(c: CtxGen): FxConte | undefined {
  const e = E(c);
  if (c.T >= e.cri7 && c.T < e.finCri7 + 0.3) {
    const u = c.T - e.cri7;
    const k = c.T < e.finCri7 ? 0.06 + 0.03 * Math.sin(u * 30) : 0.06 * (1 - (c.T - e.finCri7) / 0.3);
    return { flash: ["#FF7A2A", Math.max(0, k)] };
  }
  let k = 0;
  for (const t of e.clacs) {
    const u = c.T - t;
    if (u >= 0 && u < 0.3) k = Math.max(k, 0.1 * Math.exp(-u / 0.06));
  }
  return k > 0.01 ? { flash: ["#FFFFFF", k] } : undefined;
}
/** Coup de zoom comique : resserre le champ (fraction `a`) à l'instant t0, puis relâche doucement. */
function zp(T: number, t0: number, a = 0.12): number {
  const u = T - t0;
  if (u < 0) return 1;
  return 1 - a * Math.min(1, u / 0.06) * (u < 0.5 ? 1 : Math.exp(-(u - 0.5) / 0.6));
}
function zc(c: CtxGen, a = 0.12): number {
  let z = 1;
  for (const t of gags(E(c))) z = Math.min(z, zp(c.T, t, a));
  return z;
}
let ctxCourant: CtxGen | null = null;
function S(cam: Cam, cine: ReglageCine): EtatE {
  const fx = ctxCourant ? eclair(ctxCourant) : undefined;
  return { cam, ciel: "#7EC8F5", cine: { ...BASE, ...cine }, ...(fx ? { fx } : {}) };
}
/** Tremblement de caméra pendant le hurlement (et léger au chœur). */
function tremble(p: V3): V3 {
  if (!ctxCourant) return p;
  const e = E(ctxCourant);
  const T = ctxCourant.T;
  let a = 0;
  if (T >= e.cri7 && T < e.finCri7 + 0.2) a = 0.07;
  else if (T >= e.choeur8 && T < e.meme8) a = 0.04;
  if (!a) return p;
  const s = secousse(T, a);
  return [p[0] + s[0], p[1] + s[1], p[2] + s[2]];
}
/** Plan large ou moyen : caméra en `pos` (bornée), visée `cible` (placée à `sy` de la hauteur de l'image). */
function large(pos: V3, cible: V3, fov: number, o: { sy?: number; sx?: number; flou?: number; k?: number } = {}): EtatE {
  const r = recule(pos, cible, fov, o.k ?? 1.5);
  const z = ctxCourant ? zc(ctxCourant) : 1;
  return S(viser(tremble(r.p), cible, r.fov * z, o.sx ?? 0.5, (o.sy ?? 0.46) + 0.04), { ouverture: 0.00025, flou: o.flou ?? 0.003 });
}
function trav(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, o: { sy?: number; flou?: number; k?: number } = {}): EtatE {
  const k = lisse(c.p);
  return large(mel3(a, b, k), mel3(ca, cb, k), fov, o);
}
/** Position (pieds) d'un acteur à l'instant T. */
function pieds(c: CtxGen, id: string, T = c.T): V3 {
  const a = acteur(D(c), T, id);
  return a ? [a.p[0], Math.max(0, a.p[1]), a.p[2]] : [0, 0, 0];
}
/** Plan à deux (ou plus), en pied : caméra au sud du milieu des personnages (décalage `dx`, recul, hauteur `h`). */
function groupe(c: CtxGen, ids: string[], o: { dx?: number; recul?: number; h?: number; fov?: number; sy?: number; cy?: number; T?: number; glisse?: number; cx?: number } = {}): EtatE {
  const ps = ids.map((id) => pieds(c, id, o.T ?? c.T));
  const m: V3 = [ps.reduce((s, p) => s + p[0], 0) / ps.length, 0, ps.reduce((s, p) => s + p[2], 0) / ps.length];
  const k = lisse(c.p);
  const g = (o.glisse ?? 0.4) * (k - 0.5);
  const pos: V3 = [m[0] + ((o.dx ?? 0) + g) * 1.6, o.h ?? 2.4, m[2] + ((o.recul ?? 10) - Math.abs(g) * 0.5) * 1.6];
  return large(pos, [m[0] + (o.cx ?? 0) + g * 0.3, o.cy ?? 1.4, m[2]], o.fov ?? 46, { sy: Math.min(o.sy ?? 0.47, 0.47), k: 1 });
}
/** Plan moyen sur UN personnage : caméra à `cam` de ses pieds, visée à `vise` de ses pieds (pieds pris à l'instant `T`). */
function seul(c: CtxGen, id: string, cam: V3, vise: V3, fov = 44, o: { sy?: number; T?: number; flou?: number; glisse?: number } = {}): EtatE {
  o = { ...o, sy: Math.min(o.sy ?? 0.45, 0.45) };
  const p = pieds(c, id, o.T ?? c.T);
  const g = (o.glisse ?? 0.3) * (lisse(c.p) - 0.5);
  const k = 1.75; // recul général (cadrage dézoomé : personnage en pied)
  return large([p[0] + cam[0] * k + g, p[1] + cam[1], p[2] + cam[2] * k - Math.abs(g) * 0.3], [p[0] + vise[0] + g * 0.3, p[1] + vise[1], p[2] + vise[2]], fov, { sy: o.sy ?? 0.5, flou: o.flou, k: 1 });
}
/** Gros plan (gag) : net, flou léger. */
function insert(pos: V3, cible: V3, fov: number, sy = 0.44, flou = 0.002, k = 1.25): EtatE {
  const z = ctxCourant ? zc(ctxCourant, 0.08) : 1;
  const r = recule(pos, cible, fov, k);
  return S(viser(tremble(r.p), cible, r.fov * z, 0.5, sy), { ouverture: 0.0004, flou });
}
/** Enveloppe : mémorise le contexte (pour l'éclair, le tremblement et les coups de zoom). */
const F = (f: (c: CtxGen) => EtatE) => (c: CtxGen) => {
  ctxCourant = c;
  const r = f(c);
  ctxCourant = null;
  return r;
};
const tete = (c: CtxGen, id: string, T = c.T): V3 => {
  const a = acteur(D(c), T, id);
  return a ? teteDe(a) : [0, 2.3, 0];
};

export const PLANS_BRUITAGES = [
  // ================================================================ S1 — LA BROSSE À DENTS
  P("s0p1", "« Vrrrrrrr ! » Gérard se brosse les dents au balcon en faisant le moteur ; Zoé en bas, sur la place", 0, 0, F(() =>
    large([-26.0, 2.6, -1.0], [-18.0, 4.5, -12.6], 46, { sy: 0.5, k: 1.3 }),
  )),
  P("s0p2", "« Gérard. » Zoé, bras croisés, le regard levé vers le balcon", 0, 2, F((c) => seul(c, "zoe", [-3.4, 1.9, 4.8], [0, 1.25, 0], 44, { sy: 0.5 }))),
  P("s0p3", "« C'est une brosse à dents manuelle. » Gérard, la brosse en l'air, bulle « VRRR » (gros plan)", 0, 5, F(() =>
    insert([-16.4, 5.3, -7.6], [-18.2, 5.4, -12.9], 40, 0.52, 0.002, 1.35),
  )),

  // ================================================================ S2 — LA RÈGLE
  P("s1p1", "« Dans ma ville… » CLIC-SUR-CLAC : la place pastel, la fontaine ; Zoé au milieu, les passants autour", 1, 0, F((c) =>
    trav(c, [0, 6.5, 14], [0, 4.0, 13.2], [0, 3.0, -6], [0, 2.0, -2.5], 52, { sy: 0.48, k: 1 }),
  )),
  P("s1p2", "« …chaque objet exige son bruit humain. » Les passants : clés « CLING », parapluie « FLOP », sac « ZIIIP »", 1, 5, F(() =>
    large([-8.5, 2.2, 3.0], [-2.0, 1.4, -0.4], 44, { sy: 0.47, k: 1.4 }),
  )),
  P("s1p3", "« Tout le monde le fait. Sauf moi. » Zoé, boudeuse, entre les passants bruyants", 1, 9, F((c) => seul(c, "zoe", [0.8, 2.0, 6.4], [0, 1.25, 0], 46, { sy: 0.5 }))),

  // ================================================================ S3 — LA PORTE NEUVE
  P("s2p1", "« Bonjour Zoé ! » Madame Gondole (bigoudis, pantoufles) devant sa maison framboise", 2, 0, F(() => large([-1.6, 2.6, -1.2], [-6.8, 1.5, -12.4], 46, { sy: 0.5, k: 1.4 }))),
  P("s2p2", "« Griiiiiic… Clac ! » Elle ouvre sa PORTE NEUVE en grinçant elle-même, puis la claque", 2, 3, F(() => large([-5.4, 2.0, -6.2], [-8.4, 1.5, -12.8], 46, { sy: 0.5 }))),
  P("s2p3", "« Madame Gondole, votre porte est neuve. » Zoé, sourcil levé", 2, 6, F((c) => seul(c, "zoe", [-2.0, 1.9, 5.0], [0, 1.25, 0], 44, { sy: 0.5 }))),
  P("s2p4", "« …elle ne grince pas. » La porte bleu ciel, flambant neuve ; Gondole et Zoé", 2, 9, F((c) => groupe(c, ["zoe", "gondole"], { recul: 8.6, dx: 1.2, h: 2.3, fov: 46, cy: 1.4 }))),
  P("s2p5", "« Justement, ma chérie. » Gondole, main sur le cœur", 2, 16, F((c) => seul(c, "gondole", [1.8, 1.9, 4.6], [0, 1.3, 0], 44, { sy: 0.5 }))),
  P("s2p6", "« Elle compte sur moi. » Elle CARESSE sa porte (gros plan)", 2, 19, F(() => insert([-6.4, 2.0, -9.4], [-8.4, 1.6, -13.0], 42, 0.46, 0.002, 1.6))),
  P("s2p7", "« Une porte sans bruit, c'est une porte triste. » Les deux, en pied, devant la porte", 2, 23, F((c) => groupe(c, ["zoe", "gondole"], { recul: 10.5, dx: -1.6, h: 2.5, fov: 46, cy: 1.4 }))),

  // ================================================================ S4 — LE VÉLO DE COURSE
  P("s3p1", "« Vroooooom ! » Gérard (débardeur, cuissard violet) sur son vélo rouge… au pas ; Zoé sur le trottoir", 3, 0, F((c) =>
    large([-13.0, 2.0, 12.5], [-16.8, 1.3, 6.5], 46, { sy: 0.5, k: 1.4 }),
  )),
  P("s3p2", "« Troisième ! Krrrk ! » Gérard passe une vitesse avec la bouche", 3, 4, F((c) => seul(c, "gerard", [3.4, 1.7, 3.8], [0.2, 1.3, 0], 44, { sy: 0.5 }))),
  P("s3p3", "« Vroooooooom ! » Une poussette le double sur la piste en damier", 3, 8, F(() => large([-9.4, 1.8, 8.6], [-18.0, 1.1, 6.6], 46, { sy: 0.5, k: 1.2 }))),
  P("s3p4", "« Gérard, tu roules à deux à l'heure. » Zoé marche à côté du vélo, sans effort", 3, 10, F((c) => groupe(c, ["zoe", "gerard"], { recul: 8.4, dx: 1.4, h: 2.2, fov: 46, cy: 1.3 }))),
  P("s3p5", "« C'est un vélo ! » Gérard, outré", 3, 17, F((c) => seul(c, "gerard", [2.4, 1.8, 5.0], [0, 1.4, 0], 44, { sy: 0.5 }))),
  P("s3p6", "« Un vélo de COURSE ! » Contre-plongée héroïque… à deux à l'heure", 3, 21, F((c) => {
    const p = pieds(c, "gerard", T0(c) + 0.6);
    return large([p[0] + 3.4, 0.7, p[2] + 6.6], [p[0] + 0.4, 1.7, p[2]], 48, { sy: 0.5 });
  })),
  P("s3p7", "« Virage ! Iiiiiiih ! » Il contourne un cône en hurlant le crissement de pneus", 3, 26, F((c) => {
    const p = pieds(c, "gerard", E(c).virage);
    return large([p[0] + 3.6, 2.4, p[2] + 7.0], [p[0] + 0.6, 1.0, p[2] - 0.4], 46, { sy: 0.5 });
  })),

  // ================================================================ S5 — LE MIXEUR
  P("s4p1", "« Un petit smoothie, Zoé ? » La cuisine ouverte de Madame Pulpe (tablier vert, chignon blanc), le mixeur géant", 4, 0, F(() =>
    large([10.5, 3.2, 1.5], [7.2, 1.4, -11.6], 46, { sy: 0.47, k: 1.15 }),
  )),
  P("s4p2", "« Brrrrraaaaaanng ! » Pulpe imite le mixeur, les vitres vibrent, la fleur perd ses pétales", 4, 5, F(() => large([8.4, 2.3, -5.6], [8.0, 1.7, -12.6], 44, { sy: 0.5, k: 1.35 }))),
  P("s4p3", "« Les vitres ! » Toutes les fenêtres de la façade tremblent", 4, 8, F(() => large([3.2, 2.4, -2.8], [9.0, 5.0, -14.0], 50, { sy: 0.5, k: 1.3 }))),
  P("s4p4", "« Le chat ! » Le chat orange, hérissé, en orbite au-dessus de l'auvent (gros plan)", 4, 11, F(() => insert([9.0, 6.2, -6.6], [10.3, 8.1, -11.6], 40, 0.44, 0.002, 1.2))),
  P("s4p5", "« Madame Pulpe, c'est UNE banane ! » Zoé et Pulpe de part et d'autre du comptoir", 4, 13, F((c) => large([13.0, 2.6, 4.0], [6.6, 1.4, -11.3], 42, { sy: 0.47, k: 1 }))),
  P("s4p6", "« Une banane très résistante. » La banane tourne, INTACTE, dans le mixeur (gros plan)", 4, 19, F(() => insert([6.8, 2.5, -9.2], [7.7, 1.85, -11.95], 40, 0.46, 0.002, 1.2))),
  P("s4p7", "« Je la mixe depuis mardi. » Pulpe, fière, la main sur le mixeur", 4, 23, F((c) => seul(c, "pulpe", [-1.6, 2.0, 6.2], [0, 1.5, 0], 44, { sy: 0.5 }))),

  // ================================================================ S6 — TOUTE LA VILLE
  P("s5p1", "« Et ça continue. » Zoé traverse la place ; Gérard pédale au fond, toujours au pas", 5, 0, F((c) => seul(c, "zoe", [1.6, 2.0, 7.0], [0, 1.2, 0], 46, { sy: 0.5 }))),
  P("s5p2", "« Le grille-pain du boulanger fait ding. » Le boulanger, toque blanche : « DING ! », le toast saute", 5, 3, F(() => large([-21.8, 2.0, -4.6], [-25.4, 1.5, -11.6], 44, { sy: 0.5, k: 1.4 }))),
  P("s5p3", "« Le lampadaire fait bzzz. » Un monsieur sous le lampadaire qui grésille : « BZZZ »", 5, 9, F(() => large([12.6, 2.4, 3.2], [15.8, 2.9, -5.8], 48, { sy: 0.5, k: 1.35 }))),
  P("s5p4", "« Même le bébé imite son hochet. » Le bébé dans sa poussette : « TCHIKA-TCHIKA »", 5, 13, F(() => large([9.0, 1.9, 6.5], [4.4, 1.1, 1.9], 44, { sy: 0.5, k: 1.3 }))),

  // ================================================================ S7 — LE HURLEMENT
  P("s6p1", "« Stop ! Arrêtez les bruits ! » Zoé, poings serrés, devant toute la ville réunie", 6, 0, F(() => large([0, 2.8, 12.6], [0, 1.5, 0.6], 50, { sy: 0.47, k: 1 }))),
  P("s6p2", "« Une porte, ça ne fait rien ! » Zoé se tourne vers Madame Gondole", 6, 6, F((c) => groupe(c, ["zoe", "gondole"], { recul: 8.0, dx: -1.2, h: 2.2, fov: 46, cy: 1.4 }))),
  P("s6p3", "« Un vélo, ça ne fait rien ! » …vers Gérard (contrechamp)", 6, 13, F(() => large([5.6, 2.6, -4.6], [0.3, 1.5, 1.2], 44, { sy: 0.5, k: 1.4 }))),
  P("s6p4", "« Une banane, ça se tait ! » …vers Madame Pulpe", 6, 20, F((c) => groupe(c, ["zoe", "pulpe"], { recul: 8.0, dx: 1.4, h: 2.2, fov: 46, cy: 1.4 }))),
  P("s6p5", "« Griiic. » Gondole, timide, répond quand même", 6, 26, F((c) => seul(c, "gondole", [2.4, 1.9, 4.6], [0, 1.3, 0], 44, { sy: 0.5 }))),
  P("s6p6", "« Vroom. » Gérard aussi", 6, 27, F((c) => seul(c, "gerard", [2.0, 1.9, 4.8], [0, 1.4, 0], 44, { sy: 0.5 }))),
  P("s6p7", "« Brrr. » Et Pulpe", 6, 28, F((c) => seul(c, "pulpe", [-2.4, 1.9, 4.6], [0, 1.3, 0], 44, { sy: 0.5 }))),
  P("s6p8", "« Vous le faites exprès ? » Zoé, de face, la veine qui bat (contrechamp depuis la foule)", 6, 29, F(() => large([-3.2, 3.0, -5.6], [0, 1.6, 2.4], 46, { sy: 0.5, k: 1.35 }))),
  P("s6p9", "« Non. Avec passion. » Gérard, digne, par-dessus l'épaule de Zoé", 6, 34, F(() => large([3.6, 2.6, 10.4], [0.2, 1.5, -0.4], 46, { sy: 0.5, k: 1.3 }))),
  P("s6p10", "« Aaaaaaaaaah ! » Zoé HURLE : coup de zoom sur sa bouche, chignon dressé, lunettes de travers (gros plan)", 6, 37, F((c) => {
    const h = tete(c, "zoe", E(c).cri7 + 0.2);
    const k = Math.min(1, Math.max(0, (c.T - E(c).cri7) / 0.35));
    const kk = k * k * (3 - 2 * k);
    return insert([h[0], h[1] + 0.1 - 0.2 * kk, h[2] + 11.5 - 4.5 * kk], [h[0], h[1] - 0.2, h[2]], 40, 0.52, 0.002, 1);
  })),
  P("s6p11", "« ! » Souffle : la foule plaquée, les pigeons s'envolent, les vitres tremblent… puis SILENCE", 6, 38, F(() => large([0, 3.0, 13.6], [0, 2.2, 0], 52, { sy: 0.47, k: 1 }))),

  // ================================================================ S8 — LE PLUS BEAU BRUIT
  P("s7p1", "« C'était quoi, cet objet ? » Gérard, sonné, la moustache ébouriffée", 7, 0, F((c) => seul(c, "gerard", [1.8, 2.0, 5.2], [0, 1.4, 0], 44, { sy: 0.5 }))),
  P("s7p2", "« Le plus beau bruit de ma vie… » Madame Gondole, aux anges (yeux en cœur)", 7, 5, F((c) => seul(c, "gondole", [2.2, 1.9, 4.8], [0, 1.3, 0], 44, { sy: 0.5 }))),
  P("s7p3", "« Encore ! Encore ! » Madame Pulpe sautille, le chignon qui tremble", 7, 12, F((c) => seul(c, "pulpe", [-2.2, 2.0, 5.2], [0, 1.4, 0], 46, { sy: 0.5 }))),
  P("s7p4", "« Et là, toute la ville… » Zoé, de face, gênée et fière", 7, 16, F((c) => seul(c, "zoe", [0.6, 2.0, 6.4], [0, 1.25, 0], 44, { sy: 0.5 }))),
  P("s7p5", "« …a hurlé avec moi. » Le CHŒUR : toute la ville hurle, bouches grandes ouvertes", 7, 22, F(() => large([0, 3.0, 13.4], [0, 2.0, 0.4], 52, { sy: 0.47, k: 1 }))),
  P("s7p6", "« Même les portes. » Les portes de la place s'ouvrent et claquent toutes seules : CLAC ! CLAC !", 7, 25, F(() => large([1.0, 2.2, -8.6], [-10.0, 1.8, -13.6], 44, { sy: 0.5, k: 1 }))),

  // ================================================================ S9 — LE CONCERT
  P("s8p1", "« Bon. » Zoé grimpe sur le socle de la fontaine, le fouet à la main", 8, 0, F(() => large([-3.6, 3.0, 8.6], [0, 2.3, -4.2], 46, { sy: 0.5, k: 1.3 }))),
  P("s8p2", "« Les portes, à mon signal. » Contrechamp : la foule, et les portes du sud qui claquent au geste du fouet", 8, 3, F(() => large([0, 6.5, -12.4], [0, 1.6, 6.0], 50, { sy: 0.5, k: 1 }))),
  P("s8p3", "« Les vélos, avec moi. » Les cyclistes tournent autour de la fontaine, Gérard en tête", 8, 6, F(() => large([-6.5, 4.6, -11.4], [0.5, 1.3, -3.0], 46, { sy: 0.5, k: 1 }))),
  P("s8p4", "« Et… maintenant ! » LE CONCERT : Zoé cheffe d'orchestre au fouet, les portes claquent en rythme", 8, 10, F((c) =>
    trav(c, [-4.5, 3.8, 13.8], [-3.6, 3.2, 12.6], [0, 2.8, -4.2], [0, 2.6, -4.2], 50, { sy: 0.47, k: 1 }),
  )),
  P("s8p5", "« Zoé ! Tu nous fais la machine à laver ? » Madame Pulpe, aux anges", 8, 13, F((c) => large([8.6, 5.6, -8.4], [4.6, 1.5, 2.0], 42, { sy: 0.47, k: 1 }))),
  P("s8p6", "« … Essorage. » Zoé, impassible… puis TOUT se met à tourner (gros plan)", 8, 23, F(() => insert([0.4, 3.9, 2.6], [0, 3.1, -4.2], 40, 0.5, 0.002, 1))),
  P("s8p7", "« Et toi… » La place entière tourne comme un tambour", 8, 25, F(() => large([2.0, 6.5, 9.5], [0, 2.6, -4.2], 46, { sy: 0.5, k: 1 }))),
  P("s8p8", "« …c'est quoi l'objet que tu imiterais le mieux ? » Grand plan final en orbite rapide : la ville-machine à laver", 8, 29, F((c) => {
    const a = 0.45 - 0.9 * lisse(c.p);
    const r = 14.0 - 2.0 * c.p;
    return large([Math.sin(a) * r, 4.6 + 1.4 * c.p, -4.2 + Math.cos(a) * r], [0, 2.2, -4.2], 52, { sy: 0.47, k: 1 });
  })),
];
