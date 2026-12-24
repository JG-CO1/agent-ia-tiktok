/** « Marché » — les plans. Règles : personnages entiers, l'ardoise dans le cadre à chaque prix ; la caméra bouge toujours ; gros plans rares, 1,4 s au plus : le chien, Mamie, Yanis, Bruno, papa. */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { PI, borne, fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { acteurs } from "./acteurs";
import { pasDe } from "./def";
import { ARD, ARD10, BRU, CHIEN, E, GUER, INES, M6, M7, MAM, PAPA, PEND, PROF, S_ARD, X9, Y1, Y10, Y12, Y1B, Y2, Y4, Y7, YAN, Z9, Z_BEB, Z_MAR, Z_PIG } from "./histoire";
import { m3 } from "./objets";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.3, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 0.6, rayonAO: 0.42 } };
}
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
type C = { data: unknown; T: number; p: number };
export function teteA(c: { data: unknown; T: number }, id: string, dy = 0, T = c.T): V3 { const a = acteurs(N(c), T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4 + dy, 0]) : [0, 2, 0]; }
const choc = (T: number, t0: number, a: number): V3 => secousse(T, a * fen(T, t0 - 0.01, t0, t0 + 0.09, t0 + 0.3));
type B6 = [number, number, number, number, number, number];
/** un personnage entier,  : demi-largeur `w`, hauteur `h` */
const corps = (p: V3, w = 0.86, h = 2.62, av = 0.7): B6 => [p[0] - w, p[0] + w, p[1], p[1] + h, p[2] - 0.35, p[2] + av];
/** Caméra posée en `pos` qui vise et ouvre juste ce qu'il faut pour que ces boîtes tiennent ENTIÈRES ; `cy` = hauteur de leur milieu dans l'image. */
function tient(pos: V3, B: B6[], cy = 0.45, air = 0.05, fmin = 30): Cam {
  const Q = B.flatMap((b) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [b[k & 1], b[2 + ((k >> 1) & 1)], b[4 + ((k >> 2) & 1)]] as V3)), m = [0, 1, 2].map((i) => Q.reduce((s, q) => s + q[i] / Q.length, 0)) as V3;
  const D = m.map((x, i) => x - pos[i]) as V3, l = Math.hypot(...D); let lac = Math.atan2(D[0], -D[2]), tan = Math.asin(D[1] / l), th = 0.5; const A = 9 / 16;
  for (let it = 0; it < 14; it++) {
    const F: V3 = [Math.sin(lac) * Math.cos(tan), Math.sin(tan), -Math.cos(lac) * Math.cos(tan)], R: V3 = [Math.cos(lac), 0, Math.sin(lac)], U: V3 = [-Math.sin(lac) * Math.sin(tan), Math.cos(tan), Math.cos(lac) * Math.sin(tan)]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const q of Q) { const d = [0, 1, 2].map((i) => q[i] - pos[i]), z = Math.max(0.15, d[0] * F[0] + d[1] * F[1] + d[2] * F[2]), x = (d[0] * R[0] + d[2] * R[2]) / z, y = (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    th = Math.max((x1 - x0) / 2 / A / (1 - 2 * air), (y1 - y0) / 2 / 0.74, Math.tan((fmin * PI) / 360)); lac += (x0 + x1) / 2; tan += (y0 + y1) / 2 - (1 - 2 * cy) * th;
  }
  return { pos, look: [pos[0] + Math.sin(lac) * Math.cos(tan) * l, pos[1] + Math.sin(tan) * l, pos[2] - Math.cos(lac) * Math.cos(tan) * l], fov: (Math.atan(th) * 360) / PI };
}
/** travelling de `a` à `b`, tout le monde entier ; `B2` = où ils sont à la fin du plan */
const ent = (a: V3, b: V3, k: number, B: B6[], sujet: V3, cy = 0.45, o: O = {}, B2: B6[] = B): EtatA => vue(melCam(tient(recul(a, B), B, cy), tient(recul(b, B2), B2, cy), k), sujet, o);
/** la caméra recule d'un tiers dans l'axe : focale plus longue, visages et barres sans déformation */
const recul = (p: V3, B: B6[], g = 1.32): V3 => { const m = [0, 1, 2].map((i) => B.reduce((s, b) => s + (b[2 * i] + b[2 * i + 1]) / 2 / B.length, 0)); return [0, 1, 2].map((i) => m[i] + (p[i] - m[i]) * g) as V3; };
const avec = (cam: Cam, d: V3): Cam => ({ ...cam, pos: [cam.pos[0] + d[0], cam.pos[1] + d[1], cam.pos[2] + d[2]] });
const pos = (c: C, id: string, T: number): V3 => acteurs(N(c), T).find((x) => x.id === id)?.p ?? [0, 0, 0];
const deuxTetes = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, 1.95, (a[2] + b[2]) / 2 + 0.2];

// ---- ce qui doit tenir dans le cadre
const AR: B6 = [ARD[0] - S_ARD[0] / 2 - 0.12, ARD[0] + S_ARD[0] / 2 + 0.12, ARD[1] - S_ARD[1] / 2 - 0.1, ARD[1] + S_ARD[1] / 2 + 0.14, ARD[2] - 0.05, ARD[2] + 0.05];
const CHUTE: B6 = [-2.4, 0.3, 0.1, 2.6, -2.0, -0.7], COUCHE: B6 = [-2.95, 0.35, 0.1, 1.6, -2.7, -0.5], TB: B6 = [-1.95, 1.95, 2.5, 4.62, -2.62, -2.58], DUO: B6[] = [corps(BRU, 0.92, 3.05), corps(YAN, 0.8, 2.52)], CL: B6[] = [corps(PROF, 0.86, 2.95), corps(INES, 0.8, 2.45)];
const CH: B6[] = [[-1.65, 0.4, 2.1, 3.36, -1.2, -1.1], [-1.4, 0.15, 0, 1.75, -0.4, 0.95]];
const assis = (p: V3, w = 0.8, h = 2.45, av = 1.15): B6 => [p[0] - w, p[0] + w, 0, h, p[2] - 0.4, p[2] + av], TD: V3 = [0, 1.9, 0.2], TS: V3 = [0.2, 1.8, -0.3];
const A10: B6 = [ARD10[0] - 1.05, ARD10[0] + 1.05, 2.8, 4.65, ARD10[2] - 0.02, ARD10[2] + 0.05], PD: B6 = [PEND[0] - 0.5, PEND[0] + 0.5, 2.2, 4.4, PEND[2] - 0.05, PEND[2] + 0.05];
/** gros plan d'un visage : la caméra est posée dans l'axe du regard (tourné de `a`), et avance de `d0` à `d1` */
const gros = (c: C, id: string, tr: number, a: number, d0: number, d1: number, k: number, fov: number, o: O = {}, dy = 0, sy = 0.41): EtatA => { const m = acteurs(N(c), tr).find((x) => x.id === id)!.sq.tete, f = pt(m, [0, 0.42, 0.4]), g = pt(m, [0, 0.42, 1.4]), y = Math.atan2(g[0] - f[0], g[2] - f[2]) + a, d = mel(d0, d1, k); return v([f[0] + Math.sin(y) * d, f[1] + dy, f[2] + Math.cos(y) * d], f, fov, 0.5, sy, { flou: 0.7, ...o }); };
const part = (T: number, a: number, b: number): number => lisse(borne((T - a) / Math.max(0.1, b - a)));

/** image 0 : la caméra recule en coup de fouet pendant que les pommes nous arrivent dessus */
export const CAM0: Cam = tient([-0.75, 1.85, 3.0], [CHUTE, corps(Y1, 0.76, 2.5, 0.35)], 0.47, 0.015);
const OUV: Cam = tient([-0.35, 2.3, 5.2], [COUCHE, corps(Y1, 0.86, 2.5, 0.5), AR], 0.53, 0.04);

export const PLANS_MARCHE: PlanGen[] = [
  // 1. LE PRIX MARQUÉ
  P("s1p1", "Bruno, déjà à l'horizontale, tombe dans sa pyramide de pommes qui explose ; Yanis lui tend 1 € ; toute la foule se prend la tête", 0, 0, (c) => { const u = borne(c.T / 0.5), k = 1 - (1 - u) ** 2.2; return vue(avec(melCam(CAM0, OUV, k), choc(c.T, 0.3, 0.09)), TS, { flou: 0.05, texte: 1 }); }),
  P("s1p2", "Yanis, sa pièce entre deux doigts, ne comprend rien ; une pomme lui tombe sur la tête", 0, 3, (c) => { const e = E(N(c)), B: B6[] = [corps(Y1, 0.95, 2.6, 0.7), AR]; return vue(avec(ent([2.0, 1.5, 4.6], [1.75, 1.6, 4.1], lisse(c.p), B, [Y1[0], 1.9, 0.6], 0.5).cam as Cam, choc(c.T, e.toc, 0.03)), [Y1[0], 1.9, 0.6], { flou: 0.22, texte: 1 - k01(c.T, 1.25, 1.42) }); }),
  P("s1p3", "vu d'en haut : bras en croix dans les pommes, la dernière lui tombe sur le front ; Yanis tend toujours sa pièce", 0, 4, (c) => { const e = E(N(c)); return vue(avec(melCam(tient([-0.5, 4.7, 2.4], [COUCHE, corps(Y1B, 0.78, 2.45, 0.6)], 0.47, 0.03), tient([-1.15, 4.3, 1.9], [COUCHE, corps(Y1B, 0.78, 2.45, 0.6)], 0.47, 0.03), lisse(c.p)), choc(c.T, e.tac, 0.05)), [-1.4, 1.2, -1.8], { flou: 0.05 }); }),
  // 2. TOUT SE NÉGOCIE
  P("s2p1", "deux bébés : une tétine contre un doudou ; l'ardoise passe de ÉCHANGE ? à VENDU !", 1, 0, (c) => { const B: B6[] = [[-1.3, 1.3, 0, 3.85, Z_BEB - 1.05, Z_BEB + 0.6]]; return ent([1.25, 1.9, Z_BEB + 5.2], [0.15, 1.75, Z_BEB + 4.3], lisse(c.p), B, [0, 1.3, Z_BEB], 0.5, { flou: 0.08 }); }),
  P("s2p2", "un couple se marie : « oui »… mais qui fait la vaisselle ?", 1, 4, (c) => { const B: B6[] = [[-1.75, 1.75, 0, 4.35, Z_MAR - 1.8, Z_MAR + 0.6]]; return ent([-1.2, 1.9, Z_MAR + 5.0], [-0.1, 1.95, Z_MAR + 4.2], lisse(c.p), B, [0, 1.9, Z_MAR], 0.5, { flou: 0.06 }); }),
  P("s2p3", "un pigeon et un moineau négocient une miette", 1, 6, (c) => ent([0.85, 1.7, Z_PIG + 4.2], [0.05, 1.62, Z_PIG + 3.3], lisse(c.p), [[-1.35, 1.35, 0.85, 3.4, Z_PIG - 0.85, Z_PIG + 0.4]], [0, 1.6, Z_PIG], 0.44, { flou: 0.12 })),
  P("s2p4", "« Et moi… j'sais pas faire » : tout le monde marchande, un passant lui colle SOLDÉ sur la doudoune", 1, 8, (c) => { const e = E(N(c)), B: B6[] = [corps(Y2, 0.92, 2.6), [-2.3, 2.3, 4.85, 5.85, -8.3, -8.25]], B2: B6[] = [corps(Y2, 0.92, 2.75)]; return vue(avec(melCam(tient(recul([-0.9, 1.9, Y2[2] + 4.9], B), B, 0.48), tient(recul([0.1, 1.85, Y2[2] + 4.0], B2), B2, 0.46), part(c.T, e.c("s2p4"), e.fc("s2p4"))), choc(c.T, e.tarif + 0.04, 0.035)), [Y2[0], 1.9, Y2[2]], { flou: 0.14 }); }),
  // 3. LES NOTES
  P("s3p1", "« Deux sur vingt. — Dix-huit. » : le tableau change de note, Yanis tourne la tête comme au ping-pong", 2, 0, (c) => ent([1.25, 2.35, 5.3], [0.2, 2.2, 4.4], lisse(c.p), [...CL, TB], TD, 0.5, { flou: 0.05 })),
  P("s3p3", "« Huit… et j'te donne ma gomme. »", 2, 4, (c) => ent([-1.0, 2.2, 5.1], [-0.35, 2.3, 4.5], lisse(c.p), [...CL, TB], TD, 0.5, { flou: 0.05 })),
  P("s3p4", "« Vendu ! » : poignée de main, la classe applaudit", 2, 10, (c) => { const e = E(N(c)); return vue(avec(melCam(tient(recul([0.35, 1.95, 4.7], CL), CL, 0.46), tient(recul([0.05, 1.9, 4.2], CL), CL, 0.46), lisse(c.p)), choc(c.T, e.tope, 0.05)), TD, { flou: 0.12 }); }),
  P("s3p5", "Yanis arrive avec sa copie : 15/20", 2, 12, (c) => { const y = pos(c, "yanis", E(N(c)).fc("s3p5") - 0.02), B: B6[] = [corps(y, 0.84, 2.55, 0.95), ...CL]; return ent([-0.95, 2.0, y[2] + 4.7], [-0.45, 1.95, y[2] + 4.0], lisse(c.p), B, [y[0], 1.7, y[2]], 0.46, { flou: 0.15 }); }),
  P("s3p6", "il repart ; sa note tombe toute seule, 14, 12, 10… 9/20 ; il sourit, poli", 2, 15, (c) => { const e = E(N(c)), a = pos(c, "yanis", e.c("s3p6") + 0.02), b = pos(c, "yanis", e.fc("s3p6") - 0.02), k = lisse(c.p); return ent([0.95, 1.75, a[2] + 4.4], [0.7, 1.7, b[2] + 3.6], k, [corps(a, 0.84, 2.55, 0.95)], m3([a[0], 1.6, a[2]], [b[0], 1.6, b[2]], c.p), 0.46, { flou: 0.12 }, [corps(b, 0.84, 2.55, 0.95)]); }),
  // 4. LE CHIEN
  P("s4p1", "très gros plan : le basset, en cravate, imperturbable", 3, 0, (c) => { const s: V3 = [CHIEN[0] + 0.24, 1.12, CHIEN[2] + 0.75], k = lisse(c.p); return v([s[0] + mel(0.75, 0.45, k), 1.05, s[2] + mel(2.6, 2.15, k)], s, 42, 0.5, 0.46, { flou: 0.55 }); }),
  P("s4p2", "« Tu lui dis assis » : il consulte l'ardoise", 3, 4, (c) => ent([0.75, 1.7, 5.3], [0.4, 1.6, 4.9], lisse(c.p), [...CH, corps(Y4, 0.84, 2.5, 0.4)], [0, 1.4, 0.3], 0.5, { flou: 0.05 })),
  P("s4p3", "une croquette, deux, trois… il s'assoit au ralenti, comme un homme d'affaires", 3, 8, (c) => ent([-0.75, 1.15, 5.2], [-0.35, 1.25, 4.6], lisse(c.p), [...CH, [-0.7, 0.5, 0, 0.3, 1.2, 1.55], corps(Y4, 0.84, 2.5, 0.4)], [-0.2, 1.2, 0.4], 0.5, { flou: 0.05 })),
  // 5. OK
  P("s5p1", "« La pomme, un euro ! » : l'ardoise, 1 €", 4, 0, (c) => ent([0.55, 2.2, 5.4], [0.25, 2.15, 5.0], lisse(c.p), [...DUO, AR], TD, 0.5, { flou: 0.05 })),
  P("s5p2", "« OK. »", 4, 5, (c) => ent([1.95, 1.9, 4.2], [1.75, 1.85, 3.8], lisse(c.p), [corps(YAN, 0.78, 2.52)], [YAN[0], 1.9, 0.3], 0.46, { flou: 0.3 })),
  P("s5p3", "« Non mais… dix ? — OK. » : l'ardoise s'efface et se réécrit, 10 € ; Yanis sort son porte-monnaie, Bruno transpire", 4, 6, (c) => ent([-0.95, 1.75, 5.3], [0.2, 1.75, 4.5], lisse(c.p), [...DUO, AR], TD, 0.5, { flou: 0.05 })),
  P("s5p5", "« CENT ?! » : 100 € ; la foule se fige, une vieille dame s'évente", 4, 11, (c) => { const e = E(N(c)); return vue(avec(melCam(tient(recul([0.5, 1.3, 5.2], DUO), [...DUO, AR], 0.5), tient(recul([0.2, 1.35, 4.6], DUO), [...DUO, AR], 0.5), part(c.T, e.c("s5p5"), e.fc("s5p5"))), choc(c.T, e.p100 + 0.05, 0.08)), TD, { flou: 0 }); }),
  P("s5p6", "« OK ! » : sa tirelire", 4, 13, (c) => gros(c, "yanis", E(N(c)).fc("s5p6") - 0.3, 0.12, 3.3, 2.75, lisse(c.p), 46, { flou: 0.4 }, 0.02, 0.35)),
  P("s5p7", "Bruno pleure et le secoue : « Mais défends-toi, gros ! »", 4, 15, (c) => { const e = E(N(c)), a = acteurs(N(c), e.fc("s5p7") - 0.05).find((x) => x.id === "bruno")!.p, B: B6[] = [corps(a, 0.86, 3.05), corps(YAN, 0.78, 2.55)]; return vue(avec(melCam(tient(recul([1.35, 1.95, 4.6], B), B, 0.47), tient(recul([1.05, 1.9, 4.0], B), B, 0.47), lisse(c.p)), secousse(c.T, 0.022)), TD, { flou: 0.12 }); }),
  // 6. MAMIE
  P("s6p1", "le sol tremble, les pommes sautillent ; au bout de l'allée, une petite silhouette", 5, 0, (c) => { const k = lisse(c.p), q = pasDe(N(c), c.T); return vue(avec({ pos: [mel(1.0, 0.6, k), mel(1.5, 1.35, k), mel(4.3, 2.6, k)], look: [mel(-0.25, -0.1, k), 2.0, -8], fov: mel(50, 44, k) }, secousse(c.T, 0.05 * q)), [0, 1.6, -9], { flou: 0, focus: 9 }); }),
  P("s6p2", "Mamie, son petit sac à roulettes, sa pièce d'1 €", 5, 4, (c) => ent([0.95, 1.15, 4.4], [0.35, 1.2, 3.7], lisse(c.p), [[M6[0] - 0.95, M6[0] + 0.85, 0, 2.42, -0.7, 0.8]], [M6[0], 1.6, 0.3], 0.47, { flou: 0.15 })),
  P("s6p3", "EFFET : elle revient avec TOUT le marché au bout d'une ficelle : étals, manège, vache, camion", 5, 11, (c) => { const e = E(N(c)), a = pos(c, "mamie", e.c("s6p3") + 0.02), b = pos(c, "mamie", e.fc("s6p3") - 0.02), k = 1 - (1 - borne((c.T - e.c("s6p3")) / 1.25)) ** 2.4, F0 = tient([0.7, 1.0, a[2] + 5.2], [corps(a, 0.85, 2.3)], 0.5), F1 = tient([1.4, 7.0, b[2] + 9.0], [corps(b, 0.8, 2.3), [-3.5, 3.4, 0.2, 4.4, b[2] - 5.5, b[2] - 4.5], [-3.6, 3.6, 0.2, 3.6, b[2] - 20, b[2] - 19]], 0.43); return vue(avec(melCam(F0, F1, k), secousse(c.T, 0.02)), [0, 2, a[2] - 3], { flou: 0 }); }),
  // 7. LE SECRET
  P("s7p1", "« Écoute-moi, mon p'tit. » : elle lui rend sa pièce ; derrière, le marché entier l'attend", 6, 0, (c) => ent([-0.95, 1.9, 5.2], [-0.4, 1.85, 4.6], lisse(c.p), [corps(M7, 0.86, 2.25), corps(Y7, 0.8, 2.52)], [0, 1.7, 0.2], 0.47, { flou: 0.05 })),
  P("s7p2", "« Tu r'gardes. » : elle baisse ses lunettes noires ; ses deux yeux, énormes", 6, 3, (c) => { const e = E(N(c)), B: B6[] = [corps(M7, 0.86, 2.3), corps(Y7, 0.8, 2.52)]; if (c.T < e.lunettes - 0.02) return ent([1.2, 1.5, 4.9], [0.75, 1.55, 4.5], part(c.T, e.c("s7p2"), e.lunettes), B, [0, 1.7, 0.2], 0.47, { flou: 0.08 }); return gros(c, "mamie", e.fc("s7p2") - 0.1, 0.1, 3.0, 2.3, part(c.T, e.lunettes, e.fc("s7p2")), 40, { flou: 0.6 }, 0.0, 0.42); }),
  P("s7p3", "« Et t'attends. » : derrière eux, Bruno craque et offre ses clés", 6, 6, (c) => ent([0.25, 1.35, 5.3], [0.05, 1.5, 4.7], lisse(c.p), [corps(M7, 0.86, 2.3), corps(Y7, 0.8, 2.52)], [0, 1.6, -1], 0.47, { flou: 0 })),
  // 8. LE SILENCE
  P("s8p1", "« La pomme, cinq euros… » ; western : Yanis baisse ses lunettes", 7, 0, (c) => { const e = E(N(c)), x = e.duel - 0.12; if (c.T < x) return ent([0.75, 2.05, 5.5], [0.3, 2.0, 5.0], part(c.T, e.c("s8p1"), x), [...DUO, AR], TD, 0.5, { flou: 0.05 }); return gros(c, "yanis", e.fc("s8p1") - 0.1, 0.1, 3.1, 2.45, part(c.T, x, e.fc("s8p1")), 40, { flou: 0.65 }, 0.0, 0.42); }),
  P("s8p2", "« Quatre ? » : l'ardoise s'efface toute seule ; une salade sèche passe ; la goutte de sueur", 7, 5, (c) => { const e = E(N(c)); if (c.T < e.yeux) return ent([-0.95, 1.35, 5.3], [-0.5, 1.4, 5.0], part(c.T, e.c("s8p2"), e.yeux), [...DUO, AR], TD, 0.5, { flou: 0 }); return gros(c, "bruno", e.fc("s8p2") - 0.1, -0.1, 3.5, 2.95, part(c.T, e.yeux, e.fc("s8p2")), 42, { flou: 0.6 }, 0.0, 0.42); }),
  P("s8p3", "« Deux… » : 2 €", 7, 8, (c) => ent([1.1, 1.8, 5.2], [0.95, 1.8, 4.95], lisse(c.p), [...DUO, AR], TD, 0.5, { flou: 0.05 })),
  P("s8p4", "« Allez, c'est cadeau ! » : avalanche de cageots et de fruits", 7, 11, (c) => { const e = E(N(c)), B: B6[] = [corps(BRU, 1.05, 3.3), corps(YAN, 0.95, 2.6), AR]; return vue(avec(melCam(tient(recul([0.6, 1.9, 5.1], B), B, 0.5), tient(recul([0.1, 2.1, 5.5], B), B, 0.5), part(c.T, e.c("s8p4"), e.fc("s8p4"))), secousse(c.T, 0.04 * k01(c.T, e.cadeau + 0.3, e.cadeau + 0.6))), TD, { flou: 0 }); }),
  P("s8p5", "« Prends mon camion ! » : à genoux, il tend ses clés ; le camion se gare derrière", 7, 18, (c) => ent([-0.5, 1.75, 5.5], [-0.1, 1.8, 4.9], lisse(c.p), [corps([-1.2, 0, -0.1], 0.9, 2.75), corps([1.22, 0, 0.2], 0.86, 2.55), AR], [0, 1.6, -0.4], 0.48, { flou: 0 })),
  // 9. TROP FORT
  P("s9p1", "Yanis rentre dans un cageot tiré par le basset, il lance sa pomme et la rattrape ; TOTAL : 0 €", 8, 0, (c) => { const e = E(N(c)), Z = (T: number): B6[] => { const z = Z9(N(c), T); return [[X9 - 1.05, X9 + 1.1, 0, 3.7, z - 0.9, z + 0.9], [X9 - 0.45, X9 + 0.45, 0, 1.4, z + 2, z + 3.7]]; }, a = Z9(N(c), e.c("s9p1")), b = Z9(N(c), e.fc("s9p1")); return ent([2.0, 1.45, a + 7.6], [1.3, 1.35, b + 6.8], c.p, Z(e.c("s9p1")), [X9, 1.6, Z9(N(c), c.T)], 0.5, { flou: 0 }, Z(e.fc("s9p1"))); }),
  P("s9p2", "« J'rentre chez moi, tranquille. »", 8, 6, (c) => { const e = E(N(c)), Z = (T: number): B6[] => { const z = Z9(N(c), T); return [[X9 - 1.05, X9 + 1.1, 0, 3.7, z - 0.9, z + 0.9], [X9 - 0.45, X9 + 0.45, 0, 1.4, z + 2, z + 3.7]]; }, a = Z9(N(c), e.c("s9p2")), b = Z9(N(c), e.fc("s9p2")); return ent([-1.3, 2.6, a + 6.4], [-0.7, 2.1, b + 5.4], c.p, Z(e.c("s9p2")), [X9, 1.6, Z9(N(c), c.T)], 0.5, { flou: 0 }, Z(e.fc("s9p2"))); }),
  P("s9p3", "« Range ta chambre. » : papa ne lève pas les yeux ; l'ardoise s'écrit", 8, 10, (c) => ent([-1.0, 2.05, 5.5], [-0.75, 2.0, 5.1], lisse(c.p), [assis(PAPA, 0.74), corps(Y10, 0.8, 2.52), A10], [0.2, 1.7, -0.4], 0.5, { flou: 0.05 })),
  // 10. PAPA
  P("s10p1", "« J'ai rien dit. J'l'ai r'gardé. » : il baisse ses lunettes", 9, 0, (c) => { const e = E(N(c)), x = e.baisse10 + 0.02; if (c.T < x) return ent([0.1, 1.75, 5.1], [0.05, 1.7, 4.8], part(c.T, e.c("s10p1"), x), [assis(PAPA, 0.74), corps(Y10, 0.8, 2.52)], [0.2, 1.7, -0.4], 0.47, { flou: 0.08 }); return gros(c, "yanis", e.fc("s10p1") - 0.1, 0.1, 3.1, 2.45, part(c.T, x, e.fc("s10p1")), 40, { flou: 0.6 }, 0.0, 0.42); }),
  P("s10p2", "« Et lui… » : papa pose sa tasse", 9, 5, (c) => ent([0.55, 1.7, 3.9], [0.35, 1.65, 3.5], lisse(c.p), [[PAPA[0] - 0.72, GUER[0] + 0.36, 0, 2.5, PAPA[2] - 0.3, PAPA[2] + 1.1]], [PAPA[0], 1.6, PAPA[2] + 0.2], 0.46, { flou: 0.25 })),
  P("s10p3", "il lui rend EXACTEMENT le regard de Mamie ; la pendule ; la goutte de sueur change de camp", 9, 7, (c) => { const e = E(N(c)); if (c.T < e.pendule) return gros(c, "papa", e.pendule - 0.1, 0.0, 3.7, 2.9, part(c.T, e.c("s10p3"), e.pendule), 40, { flou: 0.6 }, 0.0, 0.42); return ent([-0.9, 1.7, 5.0], [-0.75, 1.65, 4.6], part(c.T, e.pendule, e.fc("s10p3")), [assis(PAPA, 0.74), corps(Y10, 0.8, 2.52), PD], [0.6, 1.9, -0.2], 0.49, { flou: 0 }); }),
  // 11. VENDU
  P("s11p1", "« OK ! La chambre ! Et la vaisselle ! Et la cave ! » : à genoux, puis l'aspirateur ; l'ardoise s'allonge", 10, 0, (c) => { const e = E(N(c)), B: B6[] = [assis(PAPA, 0.74), corps(Y10, 0.9, 2.6), A10], k = part(c.T, e.c("s11p1"), e.fc("s11p1") - 0.4); return ent([-0.35, 2.15, 5.6], [-0.9, 2.0, 4.9], k, B, [0.5, 1.7, 0], 0.5, { flou: 0.02 }); }),
  P("s11p2", "« Vendu. » : il rouvre son journal", 10, 13, (c) => ent([0.5, 1.75, 3.9], [0.15, 1.7, 3.5], lisse(c.p), [assis(PAPA, 0.95)], [PAPA[0], 1.6, PAPA[2] + 0.2], 0.46, { flou: 0.2 })),
  P("s11p3", "la caméra glisse : Mamie était là depuis le début, elle tricote ; elle tope avec papa", 10, 14, (c) => { const e = E(N(c)), A: B6[] = [assis(PAPA, 0.8)], B: B6[] = [assis(PAPA, 0.72), assis(MAM, 0.78, 2.3)], k = part(c.T, e.glisse, e.glisse + 0.62); return vue(avec(melCam(melCam(tient(recul([0.1, 1.7, 3.45], A), A, 0.46), tient(recul([-1.7, 1.75, 4.2], B), B, 0.46), k), tient(recul([-1.45, 1.7, 3.8], B), B, 0.46), part(c.T, e.glisse + 0.6, e.fc("s11p3"))), choc(c.T, e.tope11, 0.03)), [-1.5, 1.6, -0.8], { flou: 0.1 }); }),
  // 12. ET TOI ?
  P("s12p1", "Yanis, tablier et plumeau : « Et toi, frérot… »", 11, 0, (c) => ent([-0.15, 2.3, 5.4], [0.1, 2.2, 5.0], lisse(c.p), [corps(Y12, 0.9, 2.6), assis(PAPA, 0.72), A10], [Y12[0], 1.8, Y12[2]], 0.48, { flou: 0.06 })),
  P("s12p2", "il baisse ses lunettes noires, et attend ; sur le canapé, papa et Mamie aussi", 11, 3, (c) => { const e = E(N(c)); return ent([-0.7, 2.25, 5.4], [-0.5, 2.1, 4.9], part(c.T, e.c("s12p2"), e.fin - 0.2), [corps(Y12, 0.84, 2.6), assis(PAPA, 0.72), assis(MAM, 0.7, 2.2)], [Y12[0], 1.8, Y12[2]], 0.48, { flou: 0 }); }),
];
void deuxTetes; void fen; void pt; void PI; void lisse;
