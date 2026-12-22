/**
 * « Dans cette patinoire, si tu patines seule, une deuxième trace apparaît à côté de la tienne » (patinoire, lot 33 A) — découpage. Chaque
 * plan démarre sur un MOT de la voix ([scène, mot]) : aucun temps fixe. Unités du monde = unités du rendu (Jade ≈ 2,6 u, Lou ≈ 2,1 u).
 * Règle de cadrage : on DÉZOOME. Plans LARGES (la salle, les plongées sur les traces) et MOYENS (personnages en pied, un peu d'air) ; gros
 * plans (moins d'un sur six) : les deux lignes dans la glace, les yeux de Jade, les lames vissées aux pieds de la chaise.
 * Zones de l'écran (1080 × 1920) : visages entre y ≈ 450 et 1150 ; sous-titres à y = 1344 ; pieds à 65 % de la hauteur au plus.
 */
import type { ReglageCine } from "../../cinema";
import type { CtxGen } from "../../types";
import { P, lisse, mel, mel3, viser, type Cam, type V3 } from "../cam";
import type { EtatConte, FxConte } from "../lib";
import { CHUTE8, C_, E, PORTE_X, S_ETOILE, S_MATIN, S_STOP1, acteur, ambiance, cut, projecteur, rayonLune, t, teteDe, type Amb } from "./histoire";
import { JADE8, LOU7, MAIN, MX, OFF, PANCARTE, SALLE, en } from "./monde";

const BASES: Record<Amb, ReglageCine> = {
  soir: { chaud: 0.1, sat: 1.18, contraste: 1.07, bloom: 0.75, seuil: 0.85, vignette: 0.38, ao: 1.0, expo: 1.15, grain: 0.03, ombres: [0.92, 0.98, 1.1] },
  matin: { chaud: 0.02, sat: 1.14, contraste: 1.07, bloom: 0.6, seuil: 0.9, vignette: 0.34, ao: 1.0, expo: 1.05, grain: 0.03 },
  souvenir: { chaud: 0.24, sat: 1.12, contraste: 1.04, bloom: 0.55, seuil: 0.92, vignette: 0.42, ao: 1.0, expo: 1.0, grain: 0.05 },
  maison: { chaud: -0.02, sat: 1.1, contraste: 1.07, bloom: 0.6, seuil: 0.88, vignette: 0.42, ao: 1.0, expo: 1.35, grain: 0.04 },
  suite: { chaud: 0.0, sat: 1.18, contraste: 1.08, bloom: 0.8, seuil: 0.84, vignette: 0.42, ao: 1.0, expo: 1.3, grain: 0.04, ombres: [0.86, 0.96, 1.14] },
  noir: { chaud: -0.08, sat: 1.06, contraste: 1.08, bloom: 0.7, seuil: 0.88, vignette: 0.42, ao: 1.0, expo: 1.5, grain: 0.04, ombres: [0.9, 0.97, 1.1] },
  secret: { chaud: 0.04, sat: 1.16, contraste: 1.07, bloom: 0.75, seuil: 0.85, vignette: 0.42, ao: 1.0, expo: 1.35, grain: 0.04, ombres: [0.88, 0.97, 1.12] },
  aube: { chaud: 0.12, sat: 1.18, contraste: 1.06, bloom: 0.75, seuil: 0.86, vignette: 0.34, ao: 1.0, expo: 1.02, grain: 0.03 },
};
const AIR: Record<Amb, [string, number, number]> = {
  soir: ["#1A2848", 40, 260],
  matin: ["#D4B8CC", 50, 320],
  souvenir: ["#F0C48C", 30, 200],
  maison: ["#1C2434", 14, 90],
  suite: ["#101C3A", 40, 260],
  noir: ["#0C1836", 36, 240],
  secret: ["#121E3C", 40, 260],
  aube: ["#F0BCA8", 50, 320],
};
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** État d'un plan : étalonnage et brouillard de l'ambiance ; voile doré pour le souvenir ; chaleur quand le projecteur s'allume. */
function S(c: CtxGen, cam: Cam, cine: ReglageCine = {}): EtatConte {
  const d = C_(c);
  const a = ambiance(d, c.T);
  const haut = (cam.pos as V3)[1] > 13;
  const b: [string, number, number] = haut ? [AIR[a][0], 90, 500] : AIR[a];
  let fx: FxConte | undefined;
  if (a === "souvenir") fx = { teinte: ["#FFC070", 0.12], vignette: 0.4 };
  const pj = projecteur(d, c.T);
  const base = pj > 0 ? { ...BASES[a], chaud: mel(-0.08, 0.1, pj), expo: mel(1.5, 1.3, pj) } : BASES[a];
  return { cam, ciel: b[0], brouillard: b, fx, cine: { focus: dist(cam.pos as V3, cam.look as V3), ouverture: haut ? 0 : 0.00022, flou: 0.003, ...base, ...cine } };
}
/** Travelling (ou plan fixe) de a à b, visée de ca à cb. */
function L(c: CtxGen, a: V3, b: V3, ca: V3, cb: V3, fov: number, sy = 0.45, cine: ReglageCine = {}, k = lisse(c.p)): EtatConte {
  const pos = mel3(a, b, k);
  const cib = mel3(ca, cb, k);
  return S(c, viser(pos, cib, fov, 0.5, sy), { focus: dist(pos, cib), ...cine });
}
/** Caméra (fixe ou glissante) qui place `sujet` en (sx, sy) de l'écran. */
function suit(c: CtxGen, a: V3, b: V3, sujet: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const pos = mel3(a, b, lisse(c.p));
  return S(c, viser(pos, sujet, fov, sx, sy), { focus: dist(pos, sujet), ...cine });
}
/** Tête d'un acteur. */
function tt(c: CtxGen, id: string, repli: V3 = [0, 1.8, 0]): V3 {
  const a = acteur(C_(c), c.T, id);
  return a ? teteDe(a) : repli;
}
/** Caméra dans le repère d'un point mobile (position, cap) : +z devant, +x à gauche. */
function avec(c: CtxGen, q: { p: V3; ry: number }, a: V3, b: V3, vise: V3, fov: number, sy = 0.5, sx = 0.5, cine: ReglageCine = {}): EtatConte {
  const w = (v: V3): V3 => [q.p[0] + v[0] * Math.cos(q.ry) + v[2] * Math.sin(q.ry), v[1], q.p[2] - v[0] * Math.sin(q.ry) + v[2] * Math.cos(q.ry)];
  const pos = w(mel3(a, b, lisse(c.p)));
  const cib = w(vise);
  return S(c, viser(pos, cib, fov, sx, sy), { focus: dist(pos, cib), ...cine });
}
const qui = (c: CtxGen, id: string): { p: V3; ry: number } => acteur(C_(c), c.T, id) ?? { p: [0, 0, 0], ry: 0 };
/** Décalage (repère monde) autour d'un point. */
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const auSol = (p: V3, y = 0): V3 => [p[0], y, p[2]];

export const PLANS_PATINOIRE = [
  // ================================================================ S1 — ACCROCHE : une deuxième trace se grave à côté de la sienne
  P("s1p1", "ACCROCHE : plongée oblique ; Jade patine seule et, juste derrière elle, une deuxième trace se grave toute seule", 0, 0, (c) => {
    const j = qui(c, "jade");
    const k = lisse(c.p);
    const f: V3 = [Math.sin(j.ry), 0, Math.cos(j.ry)];
    const vise: V3 = [j.p[0] - f[0] * 2.0, 0.4, j.p[2] - f[2] * 2.0];
    const pos: V3 = [vise[0] - 3.5, mel(9.2, 10.4, k), Math.min(25.2, vise[2] + mel(8.6, 9.8, k))];
    return S(c, viser(pos, vise, 46, 0.5, mel(0.55, 0.46, k)), { focus: dist(pos, vise), ouverture: 0 });
  }),
  P("s1p2", "La deuxième trace vient jusqu'à nous dans la glace ; Jade s'arrête et se retourne : personne", 0, 7, (c) => avec(c, en(MAIN, S_STOP1), [2.3, 3.6, -9.6], [2.0, 3.3, -8.9], [0.75, 0.95, 0], 46, 0.45)),
  P("s1p3", "« Interdit de suivre la deuxième trace » : la pancarte, le gardien qui fait non", 0, 16, (c) => L(c, [11.7, 2.6, 37.9], [11.7, 2.5, 37.3], [11.85, 1.65, 28.2], [11.85, 1.65, 28.2], 48, 0.46)),
  // ================================================================ S2 — Jade ; après la fermeture ; au matin, l'autre trace
  P("s2p1", "« Moi, c'est Jade. » Une arabesque, écharpe au vent, sous les guirlandes", 1, 0, (c) => {
    const j = qui(c, "jade");
    return suit(c, plus(auSol(j.p), [-1.2, 2.2, 9.2]), plus(auSol(j.p), [-0.6, 2.1, 8.6]), plus(auSol(j.p), [0, 1.3, 0]), 46, 0.48);
  }),
  P("s2p2", "Après la fermeture : la grande salle vide, les gradins, une seule petite silhouette rouge qui tourne", 1, 6, (c) => {
    const j = qui(c, "jade");
    return suit(c, [-15.5, 7.4, 13], [-15.0, 7.2, 11.5], [mel(j.p[0], 0, 0.35), 1.2, j.p[2]], 50, 0.5);
  }),
  P("s2p3", "Au matin, vue d'en haut : sa trace… et une autre, juste à côté, tout le long", 1, 9, (c) => L(c, [0.6, 52, 22], [0.8, 45, 21], [0.6, 0, 2.5], [0.8, 0, 5], 44, 0.48)),
  P("s2p4", "GROS PLAN : deux lignes très fines, serrées l'une contre l'autre ; les doigts de Jade s'approchent", 1, 23, (c) => {
    const q = en(MAIN, S_MATIN).p;
    return L(c, [q[0] - 0.6, 3.1, q[2] + 3.9], [q[0] - 0.8, 2.8, q[2] + 3.3], [q[0] - 1.15, 0.55, q[2] - 1.2], [q[0] - 1.15, 0.5, q[2] - 1.1], 46, 0.46);
  }),
  P("s2p5", "Jade accroupie dans la glace rose du matin : « Aucun patin ne fait ça »", 1, 28, (c) => {
    const j = qui(c, "jade");
    return suit(c, plus(auSol(j.p), [-4.6, 1.7, 6.0]), plus(auSol(j.p), [-4.0, 1.6, 5.7]), plus(auSol(j.p), [0.1, 0.9, 0]), 44, 0.48);
  }),
  // ================================================================ S3 — Le souvenir : main dans la main ; la chute
  P("s3p1", "LE SOUVENIR, doré : Jade et la petite Lou patinent vers nous, main dans la main", 2, 0, (c) => {
    const j = qui(c, "jade");
    const l = qui(c, "lou");
    const m: V3 = [(j.p[0] + l.p[0]) / 2, 0, (j.p[2] + l.p[2]) / 2];
    return suit(c, plus(m, [1.0, 2.0, 10.2]), plus(m, [0.6, 1.9, 9.4]), plus(m, [0, 1.35, 0]), 46, 0.48);
  }),
  P("s3p2", "« Toujours main dans la main » : elles rient, de trois quarts", 2, 7, (c) => {
    const j = qui(c, "jade");
    const l = qui(c, "lou");
    const m: V3 = [(j.p[0] + l.p[0]) / 2, 0, (j.p[2] + l.p[2]) / 2];
    return suit(c, plus(m, [-3.8, 1.9, 7.8]), plus(m, [-1.9, 1.8, 8.2]), plus(m, [0, 1.3, 0]), 46, 0.45);
  }),
  P("s3p3", "Les mains se lâchent : elles glissent, assises, dans une gerbe de glace", 2, 13, (c) => {
    const j = qui(c, "jade");
    const l = qui(c, "lou");
    const m: V3 = [(j.p[0] + l.p[0]) / 2, 0, (j.p[2] + l.p[2]) / 2];
    return suit(c, plus(m, [1.8, 2.9, 10.6]), plus(m, [1.6, 2.7, 10.0]), plus(m, [0, 0.95, 0]), 46, 0.48);
  }),
  P("s3p4", "« Moi, je me suis relevée. » Jade debout tend la main ; Lou reste assise sur la glace", 2, 18, (c) => {
    const j = qui(c, "jade");
    const l = qui(c, "lou");
    const m: V3 = [(j.p[0] + l.p[0]) / 2, 0, (j.p[2] + l.p[2]) / 2];
    return suit(c, plus(m, [-1.0, 2.5, 10.4]), plus(m, [-0.8, 2.4, 9.8]), plus(m, [-0.1, 1.1, 0]), 45, 0.48);
  }),
  // ================================================================ S4 — La maison : le fauteuil violet ; la porte se ferme
  P("s4p1", "Le couloir de la maison : Lou dans son fauteuil violet, anorak turquoise, bonnet aux deux pompons", 3, 0, (c) => L(c, [MX + 0.2, 1.9, 3.0], [MX + 0.2, 1.8, 2.3], [MX + 0.1, 1.05, -5.0], [MX + 0.1, 1.05, -5.0], 46, 0.5)),
  P("s4p2", "Jade tend une paire de patins ; Lou détourne la tête et ferme la porte de sa chambre", 3, 5, (c) => L(c, [MX + 1.6, 2.3, 4.2], [MX + 1.5, 2.2, 3.6], [MX - 0.5, 1.3, -5.0], [MX - 0.5, 1.3, -5.2], 48, 0.46)),
  P("s4p3", "« Je croyais qu'elle m'en voulait » : Jade assise contre la porte fermée, un filet de lumière sous elle", 3, 16, (c) => L(c, [MX + 0.7, 1.8, 1.6], [MX + 0.6, 1.7, 0.9], [MX + 0.05, 1.05, -6.3], [MX + 0.05, 1.05, -6.3], 46, 0.5)),
  // ================================================================ S5 — Elle désobéit : elle suit les deux lignes
  P("s5p1", "Hier soir : Jade passe devant la pancarte et entre sur la glace", 4, 0, (c) => L(c, [6.2, 2.6, 16.0], [6.4, 2.5, 16.6], [8.6, 1.4, 28.0], [8.4, 1.3, 26.6], 48, 0.46)),
  P("s5p2", "Elle suit les deux lignes, de dos, dans les virages", 4, 5, (c) => {
    const j = qui(c, "jade");
    return avec(c, j, [-1.4, 4.4, -8.6], [-1.0, 4.0, -7.8], [0, 0.9, 1.2], 48, 0.47);
  }),
  P("s5p3", "Vue d'en haut : les deux lignes tournent exactement comme sa trace, virage après virage", 4, 10, (c) => {
    const j = qui(c, "jade");
    const v: V3 = [mel(-1.5, j.p[0], 0.62), 0, mel(16, j.p[2], 0.5)];
    return suit(c, [v[0] + 0.5, 22, v[2] + 11.5], [v[0] + 0.5, 24, v[2] + 12.5], v, 46, 0.46);
  }),
  P("s5p4", "Une étoile de glace éclatée : ici, les deux lignes sont tombées. Jade s'arrête", 4, 15, (c) => {
    const q = en(MAIN, S_ETOILE + 0.3, OFF);
    return avec(c, q, [1.8, 4.2, 6.6], [1.6, 3.7, 6.0], [0.1, 0.75, -1.4], 48, 0.47);
  }),
  P("s5p5", "« Et elles repartaient » : elle reprend la poursuite, face à nous", 4, 19, (c) => {
    const j = qui(c, "jade");
    return avec(c, j, [2.6, 2.1, 8.4], [2.0, 2.0, 7.9], [0, 1.3, 0], 46, 0.46);
  }),
  // ================================================================ S6 — La lumière s'éteint ; le bruit des lames
  P("s6p1", "Au bout de la piste : les guirlandes s'éteignent rangée par rangée, du fond jusqu'à elle", 5, 0, (c) => {
    const j = qui(c, "jade");
    return suit(c, plus(auSol(j.p), [0.8, 2.9, 11.0]), plus(auSol(j.p), [0.7, 2.8, 10.4]), plus(auSol(j.p), [0, 1.95, -1]), 50, 0.43);
  }),
  P("s6p2", "Dans le clair de lune, Jade figée tourne la tête : un bruit de lames, quelque part", 5, 9, (c) => {
    const j = qui(c, "jade");
    return suit(c, plus(auSol(j.p), [2.4, 2.1, -8.2]), plus(auSol(j.p), [1.8, 2.0, -7.6]), plus(auSol(j.p), [0, 1.3, 0]), 46, 0.47);
  }),
  P("s6p3", "GROS PLAN : ses yeux grands ouverts cherchent dans le noir. Tout près.", 5, 14, (c) => {
    const h = tt(c, "jade");
    return suit(c, plus(h, [0.5, 0.1, -4.0]), plus(h, [0.4, 0.05, -3.3]), h, 40, 0.42);
  }),
  // ================================================================ S7 — LE TWIST : la chaise jaune à lames
  P("s7p1", "Quelqu'un tourne dans le noir : une petite silhouette assise traverse le rayon de lune", 6, 0, (c) => {
    const r = rayonLune(C_(c));
    return L(c, [1.7, 2.5, -2.4], [1.5, 2.3, -3.2], [r[0] - 0.5, 1.5, r[2]], [r[0] - 1.2, 1.5, r[2] - 0.6], 48, 0.46);
  }),
  P("s7p2", "La silhouette de profil devant les baies bleues : elle est… assise", 6, 5, (c) => {
    const l = qui(c, "lou");
    return suit(c, [l.p[0] + 0.5, 1.7, l.p[2] + 7.8], [l.p[0], 1.6, l.p[2] + 7.2], [l.p[0], 1.15, l.p[2]], 46, 0.48);
  }),
  P("s7p3", "Sur une chaise de cuisine jaune, qui file sur la glace, de trois quarts dos", 6, 6, (c) => {
    const l = qui(c, "lou");
    return avec(c, l, [3.6, 1.7, -5.4], [3.2, 1.6, -5.0], [0, 0.95, 0], 44, 0.48);
  }),
  P("s7p4", "GROS PLAN : quatre lames de patin vissées aux pieds de la chaise", 6, 11, (c) => {
    const l = qui(c, "lou");
    return avec(c, l, [2.7, 0.9, 1.6], [2.4, 0.75, 1.3], [0, 0.3, 0], 42, 0.5);
  }),
  P("s7p5", "Elle freine dans une gerbe de glace ; la lumière s'allume : LOU (STING)", 6, 18, (c) => L(c, [-2.1, 2.2, -1.5], [-2.0, 2.1, -2.0], [-0.85, 1.1, -8], [-0.85, 1.1, -8], 45, 0.45)),
  P("s7p6", "« Tu tournais trop vite. J'ai dû apprendre à tourner toute seule. »", 6, 19, (c) => {
    const h = tt(c, "lou");
    return suit(c, [-1.9, 2.0, -2.3], [-1.75, 1.9, -3.2], [mel(h[0], LOU7[0], 0.6), 1.25, LOU7[2]], 42, 0.44);
  }),
  // ================================================================ S8 — Le secret de Lou
  P("s8p1", "Jade a rejoint sa petite sœur : « C'était Lou. »", 7, 0, (c) => L(c, [0.5, 2.1, 0.2], [0.4, 2.1, -0.4], [0.05, 1.3, -7.9], [0.05, 1.3, -7.9], 46, 0.44)),
  P("s8p2", "Les nuits d'avant : le gardien ouvre la porte à Lou dans son fauteuil ; la chaise jaune l'attend", 7, 4, (c) => L(c, [1.0, 2.6, 26.8], [0.9, 2.5, 27.5], [-0.1, 1.3, SALLE.z1 - 2], [-0.1, 1.3, SALLE.z1 - 2.4], 50, 0.46)),
  P("s8p3", "Le gardien plante la pancarte, un doigt sur les lèvres : le secret", 7, 8, (c) => L(c, [11.7, 2.6, 37.8], [11.7, 2.5, 37.2], [11.75, 1.65, PANCARTE[2]], [11.75, 1.65, PANCARTE[2]], 48, 0.46)),
  P("s8p4", "Lou tombée sur la glace à côté de la chaise renversée : elle rit et remonte", 7, 11, (c) => L(c, [CHUTE8[0] + 1.0, 2.6, CHUTE8[2] + 8.8], [CHUTE8[0] + 0.6, 2.4, CHUTE8[2] + 8.0], [CHUTE8[0] - 0.95, 0.8, CHUTE8[2]], [CHUTE8[0] - 0.9, 0.8, CHUTE8[2]], 44, 0.47)),
  P("s8p5", "« Elle ne m'en voulait pas » : les deux sœurs, les yeux qui brillent", 7, 14, (c) => L(c, [0.5, 2.2, -0.5], [0.4, 2.2, -1.0], [0.18, 1.35, -7.9], [0.18, 1.35, -7.9], 45, 0.44)),
  P("s8p6", "« Elle apprenait à me rattraper » : d'en haut, Lou suit la trace de Jade et grave les deux lignes", 7, 19, (c) => {
    const l = qui(c, "lou");
    const pos: V3 = [l.p[0] - 2.5, 10.2, l.p[2] + 8.6];
    return S(c, viser(pos, [l.p[0], 0.5, l.p[2] - 0.6], 46, 0.5, 0.46), { focus: dist(pos, l.p), ouverture: 0 });
  }),
  // ================================================================ S9 — La main ; les deux traces côte à côte
  P("s9p1", "La main de Jade retrouve la moufle rouge de Lou", 8, 0, (c) => L(c, [0.2, 1.9, -0.2], [0.2, 1.8, -0.9], [0.18, 1.3, -7.9], [0.18, 1.3, -7.9], 46, 0.45)),
  P("s9p2", "Au matin : elles patinent ensemble dans la lumière rose et dorée", 8, 7, (c) => {
    const j = qui(c, "jade");
    const l = qui(c, "lou");
    const m: V3 = [(j.p[0] + l.p[0]) / 2, 0, (j.p[2] + l.p[2]) / 2];
    return suit(c, plus(m, [2.8, 2.1, 9.4]), plus(m, [2.2, 2.0, 8.8]), plus(m, [0, 1.3, 0]), 46, 0.47);
  }),
  P("s9p3", "Vue d'en haut : deux traces, côte à côte, sur toute la glace", 8, 13, (c) => L(c, [0, 47, 21], [0, 52, 22], [-0.6, 0, 2], [-0.6, 0, 1], 44, 0.47)),
  P("s9p4", "Le gardien a arrêté sa surfaceuse et regarde les deux sœurs : oserais-tu suivre la deuxième trace ?", 8, 21, (c) => L(c, [-0.9, 2.9, 26.6], [-0.4, 3.9, 28.4], [-2.7, 1.3, 16.5], [-0.35, 1.25, 17.4], 48, 0.45)),
];
void JADE8;
void t;
void cut;
void E;
