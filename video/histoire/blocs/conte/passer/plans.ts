/**
 * « Passer » — les plans. LE SAUT EST UN VRAI RACCORD : la caméra s'arrête avant l'appui et ne repart qu'une demi-seconde après (`saute`), même cadre exact avant et après.
 * Personnages entiers par défaut ; gros plans rares et courts : le bouton entre deux têtes, la main qui approche, Papy, Rayan, la photo.
 */
import type { PlanGen } from "../../types";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { PI, borne, fen, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { RAY10B, TANTE10, acteurs } from "./acteurs";
import { BT, DAME6I, E, FEN, H_SC, INES11, INES5, KEV, PAPY, RAY1, RAY11, RAY12, RAY2, RAY3, RAY4, RAY5, RAY6, RAY7, TANTE, boutonDe, type Donnees } from "./histoire";
import { B12, xCam } from "./def";
import { m3 } from "./objets";

type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number };
function vue(cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0.12, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  return { cam, texte: o.texte, fx: o.fx, cine: { focus: d, ouverture: mel(0.0002, 0.0016, f), flou: mel(0.003, 0.0105, f), chaud: 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 0.6, rayonAO: 0.42 } };
}
const v = (pos: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(viser(pos, s, fov, sx, sy), s, o);
type C = { data: unknown; T: number; p: number };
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
/** la caméra recule dans l'axe : focale plus longue, visages sans déformation */
const recul = (p: V3, B: B6[], g = 1.25): V3 => { const m = [0, 1, 2].map((i) => B.reduce((s, b) => s + (b[2 * i] + b[2 * i + 1]) / 2 / B.length, 0)); return [0, 1, 2].map((i) => m[i] + (p[i] - m[i]) * g) as V3; };
const avec = (cam: Cam, d: V3): Cam => ({ ...cam, pos: [cam.pos[0] + d[0], cam.pos[1] + d[1], cam.pos[2] + d[2]] });
const pos = (c: C, id: string, T: number): V3 => acteurs(N(c), T).find((x) => x.id === id)?.p ?? [0, 0, 0];
const part = (T: number, a: number, b: number): number => lisse(borne((T - a) / Math.max(0.1, b - a)));
/** LE RACCORD : de `a` à `b` avant l'appui, immobile de l'appui à une demi-seconde après le saut, puis de `b` à `z` */
const saute = (c: C, d0: number, appui: number, fin: number, a: V3, b: V3, z: V3, B: B6[], sujet: V3, cy = 0.45, o: O = {}): EtatA => { const A = tient(recul(a, B), B, cy), M = tient(recul(b, B), B, cy), Z = tient(recul(z, B), B, cy); return vue(c.T < appui + 0.63 ? melCam(A, M, part(c.T, d0, Math.max(d0 + 0.25, appui - 0.12))) : melCam(M, Z, part(c.T, appui + 0.63, fin + 0.3)), sujet, o); };
/** gros plan d'un visage : la caméra est posée dans l'axe du regard (tourné de `a`), et avance de `d0` à `d1` */
const gros = (c: C, id: string, tr: number, a: number, d0: number, d1: number, k: number, fov: number, o: O = {}, dy = 0, sy = 0.41): EtatA => { const m = acteurs(N(c), tr).find((x) => x.id === id)!.sq.tete, f = pt(m, [0, 0.42, 0.4]), g = pt(m, [0, 0.42, 1.4]), y = Math.atan2(g[0] - f[0], g[2] - f[2]) + a, d = mel(d0, d1, k); return v([f[0] + Math.sin(y) * d, f[1] + dy, f[2] + Math.cos(y) * d], f, fov, 0.5, sy, { flou: 0.6, ...o }); };
const assis = (p: V3, w = 0.8, h = 2.35, av = 1.05): B6 => [p[0] - w, p[0] + w, 0, h, p[2] - 0.35, p[2] + av];
/** le bouton doit tenir en entier */
const bt = (p: V3, e = 1): B6 => [p[0] - 0.84 * e, p[0] + 0.84 * e, p[1] - 0.36 * e, p[1] + 0.38 * e, p[2] - 0.05, p[2] + 0.05];

// ---- ce qui doit tenir dans le cadre
const TA: B6 = [TANTE[0] - 1.12, TANTE[0] + 0.6, 0, 2.95, -0.3, 0.5], R1: B6 = [RAY1[0] - 0.6, RAY1[0] + 0.6, 0, 2.5, -0.3, 0.6], TOUS1: B6[] = [TA, R1, bt(BT.tante)], S1: V3 = [0.1, 2.0, 0.3];
const TOUS2: B6[] = [corps(RAY2, 0.75, 2.55, 0.5), [-1.4, 0.0, 0, 2.7, -0.4, 0.5], bt(BT.boul, 0.92)], TOUS4: B6[] = [assis(RAY4, 0.75, 2.2, 0.9), corps(KEV, 0.85, 2.85, 0.6), bt(BT.kevin, 0.94)], TOUS5: B6[] = [corps(RAY5, 0.75, 2.5, 0.5), corps(INES5, 0.8, 2.55, 0.5), bt(BT.ines, 0.92)];
const TOUS7: B6[] = [assis(PAPY, 0.82, 2.4), assis(RAY7, 0.78, 2.2), bt(BT.papy, 0.76), [-2.25, -1.7, 0.7, 1.7, 0.2, 0.7]], DUO7: B6[] = [assis(PAPY, 0.82, 2.4), assis(RAY7, 0.78, 2.2)], S7: V3 = [0, 1.7, -0.3], TOUS11: B6[] = [corps(RAY11, 0.85, 2.6, 0.5), corps(INES11, 0.78, 2.5, 0.5), bt(BT.sien, 0.92)], S11: V3 = [0, 1.9, 0.2];
const DUO10: B6[] = [assis(TANTE10, 1.0, 2.55, 1.05), assis(RAY10B, 0.75, 2.25, 0.95)], S10: V3 = [0, 1.8, 0.3];
/** image 0 : la caméra recule en coup de fouet : la tante bras en croix, l'énorme bouton, Rayan dessous */
export const CAM0: Cam = tient([0.9, 1.75, 4.4], [[-1.35, 1.5, 0.9, 3.1, 0.0, 0.4]], 0.46, 0.0), OUV: Cam = tient([-0.35, 1.8, 6.4], TOUS1, 0.5, 0.03);
/** miniature 1 : trois quarts, le bouton entre deux visages */

export const PLANS_PASSER: PlanGen[] = [
  // 1. LE BOUTON
  P("s1p1", "la tante en plein récit, bras en croix, bouche grande ouverte ; à côté de sa tête un énorme bouton « PASSER ▸ » rebondit et décompte ; Rayan le découvre", 0, 0, (c) => { const u = borne(c.T / 0.5), k = 1 - (1 - u) ** 2.2, z = part(c.T, 0.5, 1.5); return vue(melCam(melCam(CAM0, OUV, k), tient([-0.1, 1.85, 5.9], TOUS1, 0.5, 0.03), z), S1, { flou: 0.05, texte: 1 }); }),
  P("s1p2", "« y'a un bouton » : il rebondit ; Rayan recule sur son tabouret", 0, 3, (c) => { const e = E(N(c)); return vue(avec(ent([2.5, 1.6, 4.3], [2.0, 1.7, 4.0], lisse(c.p), TOUS1, S1, 0.5, { flou: 0.05 }).cam as Cam, choc(c.T, e.pop, 0.03)), S1, { flou: 0.05 }); }),
  P("s1p3", "le bouton en grand entre deux têtes : 2… 1…", 0, 5, (c) => { const B: B6[] = [[-1.05, 1.5, 1.6, 3.12, 0, 0.42]]; return ent([0.45, 2.3, 3.9], [0.1, 2.35, 3.3], lisse(c.p), B, [0.3, 2.4, 0.4], 0.46, { flou: 0.2 }); }),
  P("s1p4", "« nos vacances ! » : elle raconte à grands gestes, il ne regarde que le bouton", 0, 12, (c) => ent([-1.4, 1.9, 5.2], [-0.8, 1.85, 4.8], lisse(c.p), TOUS1, S1, 0.5, { flou: 0.05 })),
  P("s1p5", "« jour un, six heures du matin » : l'album s'ouvre ; Rayan bâille derrière sa main", 0, 15, (c) => ent([1.5, 2.2, 4.9], [0.9, 2.0, 4.5], lisse(c.p), TOUS1, S1, 0.5, { flou: 0.05 })),
  // 2. COMME SUR LES PUBS
  P("s2p1", "« J'te jure ! » : la main sur le cœur, face à nous", 1, 0, (c) => ent([1.9, 1.7, 3.9], [1.6, 1.75, 3.5], lisse(c.p), [[RAY1[0] - 0.85, RAY1[0] + 0.85, 0, 2.65, -0.3, 0.6], bt([RAY1[0], 2.5, 0], 0.5)], [1.1, 2.0, 0.3], 0.45, { flou: 0.18 })),
  P("s2p2", "« à côté de sa tête » : elle se penche, le bouton suit ; de l'autre côté, il suit encore", 1, 3, (c) => ent([-0.9, 1.8, 5.0], [-0.2, 1.85, 4.7], lisse(c.p), [...TOUS1, [-1.6, 1.75, 1.5, 3.0, 0, 0.4]], S1, 0.5, { flou: 0.05 })),
  P("s2p3", "« comme sur les pubs » : trois, deux, un ; la main entière s'approche", 1, 9, (c) => ent([1.3, 2.15, 3.8], [0.95, 2.25, 3.2], lisse(c.p), [[-0.95, 1.5, 1.6, 3.1, 0.2, 0.5]], [0.5, 2.4, 0.5], 0.46, { flou: 0.18 })),
  P("s2p4", "PASSER : la paume appuie, la bande de vitesse… il fait nuit", 1, 14, (c) => { const e = E(N(c)); return saute(c, e.c("s2p4"), e.appui1, e.fc("s2p4"), [0.12, 1.9, 5.3], [0.1, 1.9, 5.1], [0.1, 1.9, 5.1], TOUS1, S1, 0.5, { flou: 0.05 }); }),
  // 3. ELLE ÉTAIT DÉJÀ AU DESSERT
  P("s3p1", "même cadre, un cran plus tard : la tante a un coup de soleil et une part de tarte ; tout le monde a changé de place ; son bras à lui n'a pas bougé", 2, 0, (c) => { const e = E(N(c)); return saute(c, e.c("s3p1") - 1, e.appui1, e.fc("s3p1"), [0.1, 1.9, 5.1], [0.1, 1.9, 5.1], [-0.35, 1.95, 4.5], TOUS1, S1, 0.5, { flou: 0.05 }); }),
  P("s3p2", "« elle était déjà au dessert ! » : il a de la crème sur le nez", 2, 9, (c) => ent([2.1, 1.75, 4.0], [1.6, 1.8, 3.4], lisse(c.p), [[RAY1[0] - 0.85, RAY1[0] + 0.85, 0, 2.65, -0.3, 0.6]], [1.1, 2.0, 0.3], 0.44, { flou: 0.16 })),
  // 4. J'PASSE TOUT
  P("s4p1", "la rue bavarde : tout le monde a son bouton ; il avance vers nous, bras ouverts", 3, 0, (c) => { const e = E(N(c)), a = pos(c, "rayan", e.c("s4p1") + 0.02), b = pos(c, "rayan", e.fc("s4p1") - 0.02), W = (q: V3): B6[] => [corps(q, 1.15, 2.5, 0.6), [q[0] - 1.9, q[0] + 1.9, 2.4, 3.3, q[2] - 0.8, q[2] - 0.7]]; return ent([0.75, 1.6, a[2] + 5.2], [0.3, 1.65, b[2] + 4.6], lisse(c.p), W(a), m3([a[0], 1.8, a[2]], [b[0], 1.8, b[2]], c.p), 0.47, { flou: 0.05 }, W(b)); }),
  P("s4p2", "la queue à la boulangerie : PASSER ; il est premier, six baguettes dans les bras", 3, 5, (c) => { const e = E(N(c)); return saute(c, e.c("s4p2"), e.appui2, e.fc("s4p2"), [0.9, 1.9, 5.1], [0.35, 1.9, 4.8], [0.1, 1.85, 4.5], TOUS2, [0.2, 1.9, 0.2], 0.48, { flou: 0.05 }); }),
  P("s4p3", "ses lacets : PASSER ; noués l'un à l'autre, il part à la renverse", 3, 12, (c) => { const e = E(N(c)), B: B6[] = [corps(RAY3, 0.85, 2.45, 0.7), [-1.15, 0.4, 0, 1.3, 0.2, 0.7]], A = saute(c, e.c("s4p3"), e.appui3, e.fc("s4p3"), [-1.2, 0.95, 4.6], [-0.9, 0.95, 4.4], [-0.9, 0.95, 4.4], B, [0.4, 1.0, 0.3], 0.48, { flou: 0.05 }); return vue(avec(A.cam as Cam, choc(c.T, e.chute + 0.36, 0.05)), [0.4, 1.0, 0.3], { flou: 0.05 }); }),
  P("s4p4", "le banc : Kévin raconte son rêve ; un bouton l'attend aussi", 3, 16, (c) => ent([1.5, 1.7, 5.4], [1.15, 1.7, 5.1], lisse(c.p), TOUS4, [0, 1.7, 0], 0.48, { flou: 0.05 })),
  P("s4p5", "« c'était ma mère, mais en cheval » : il galope sur place", 3, 20, (c) => ent([-1.3, 1.5, 5.2], [-0.8, 1.6, 4.8], lisse(c.p), TOUS4, [0, 1.7, 0], 0.48, { flou: 0.05 })),
  P("s4p6", "PASSER ! : il fait nuit, Kévin est rentré, il reste son bonnet", 3, 26, (c) => { const e = E(N(c)); return saute(c, e.c("s4p6"), e.appui4, e.fc("s4p6"), [0.1, 1.7, 5.3], [0.1, 1.7, 5.2], [0.0, 1.65, 4.7], TOUS4, [0, 1.7, 0], 0.48, { flou: 0.05 }); }),
  // 5. C'EST OUI
  P("s5p1", "Inès lui explique quelque chose ; il passe ; elle applaudit, ses amis aussi, l'affiche dit TROUVÉ", 4, 0, (c) => { const e = E(N(c)); return saute(c, e.c("s5p1"), e.appui5, e.fc("s5p1"), [1.4, 1.9, 5.3], [0.25, 1.85, 5.0], [-0.05, 1.8, 4.6], TOUS5, [0, 1.9, 0.1], 0.48, { flou: 0.05 }); }),
  P("s5p2", "« du coup, c'est oui ! »", 4, 12, (c) => ent([1.9, 1.75, 4.8], [1.4, 1.75, 4.4], lisse(c.p), [corps(INES5, 0.8, 2.6, 0.5), corps(RAY5, 0.7, 2.45, 0.4)], [INES5[0], 1.9, 0.2], 0.45, { flou: 0.12 })),
  P("s5p3", "« oui à QUOI ?! »", 4, 17, (c) => { const e = E(N(c)); return vue(avec(ent([0.6, 1.75, 4.6], [1.0, 1.8, 3.7], lisse(c.p), [corps(RAY5, 0.95, 2.55, 0.5)], [RAY5[0], 1.9, 0.2], 0.45, { flou: 0.12 }).cam as Cam, choc(c.T, e.quoi, 0.03)), [RAY5[0], 1.9, 0.2], { flou: 0.12 }); }),
  // 6. LA SCÈNE
  P("s6p1", "le rideau s'ouvre d'un coup, le projecteur claque, les confettis tombent : Rayan en collants étoilés", 5, 0, (c) => { const B: B6[] = [corps(RAY6, 1.5, 3.6, 0.6), [-2.5, 2.5, H_SC, H_SC + 0.1, 0, 1.6]]; return ent([-0.6, 2.7, 9.6], [0.15, 2.7, 8.6], lisse(c.p), B, [0, H_SC + 1.6, 0.3], 0.46, { flou: 0.04, vig: 0.2 }, [corps(RAY6, 1.25, 2.9, 0.6)]); }),
  P("s6p2", "« sur une scène » : trois cents personnes le regardent", 5, 3, (c) => v([mel(-1.25, -0.7, lisse(c.p)), H_SC + mel(2.15, 2.75, lisse(c.p)), RAY6[2] - mel(3.4, 4.05, lisse(c.p))], [0.2, H_SC + 1.35, RAY6[2] + 0.6], 54, 0.5, 0.5, { flou: 0.02, vig: 0.2 })),
  P("s6p3", "« en collants » : des chaussures dorées jusqu'au visage", 5, 7, (c) => { const k = part(c.T, E(N(c)).c("s6p3") + 0.1, E(N(c)).fc("s6p3")), bas: B6[] = [[-0.62, 0.62, H_SC, H_SC + 1.35, 0.1, 0.9]], tout: B6[] = [corps(RAY6, 1.05, 2.75, 0.6)]; return vue(melCam(tient([1.1, 2.75, 6.0], bas, 0.45), tient([0.25, 2.9, 6.6], tout, 0.46), k), [0, H_SC + 1.2, 0.5], { flou: 0.1, vig: 0.2 }); }),
  P("s6p4", "un tambourin… silence ; un grelot tombe ; une dame applaudit une fois", 5, 10, (c) => { const B: B6[] = [corps(RAY6, 1.05, 3.0, 1.4), [DAME6I[0] - 0.6, DAME6I[0] + 0.6, -0.2, 1.2, DAME6I[2] - 0.6, DAME6I[2] + 0.2]]; return ent([-0.9, 2.9, 10.6], [-0.6, 2.8, 10.0], lisse(c.p), B, [0, H_SC + 1.4, 0.4], 0.47, { flou: 0.04, vig: 0.2 }); }),
  // 7. PAPY
  P("s7p1", "le soir, chez Papy : la lampe, le vieux plaid ; il se tourne vers Rayan et pose sa main sur la sienne", 6, 0, (c) => ent([0.7, 1.75, 5.3], [0.3, 1.7, 4.8], lisse(c.p), DUO7, S7, 0.5, { flou: 0.1 })),
  P("s7p2", "deux visages, ses yeux brillent", 6, 10, (c) => ent([0.35, 1.85, 4.0], [0.2, 1.85, 3.6], lisse(c.p), [[-1.35, 1.4, 0.75, 2.4, -0.6, 0.3]], S7, 0.47, { flou: 0.25 })),
  P("s7p3", "« mon doigt est parti tout seul » : la main monte, le bouton… Papy regarde la télé, le thé est froid", 6, 16, (c) => { const e = E(N(c)); return saute(c, e.c("s7p3"), e.appui6, e.fc("s7p3"), [0.3, 1.75, 5.2], [0.15, 1.75, 4.9], [0.15, 1.75, 4.6], TOUS7, S7, 0.5, { flou: 0.08 }); }),
  // 8. ÇA SE DIT QU'UNE FOIS
  P("s8p1", "« Papy ? Tu peux répéter ? »", 7, 0, (c) => ent([1.1, 1.8, 5.2], [0.7, 1.75, 4.8], lisse(c.p), TOUS7, S7, 0.5, { flou: 0.1 })),
  P("s8p2", "Papy, doucement : « ah non »", 7, 6, (c) => gros(c, "papy", E(N(c)).c("s8p2") + 0.6, 0.12, 3.0, 2.7, lisse(c.p), 40, { flou: 0.55 }, 0.02)),
  P("s8p3", "sa main sur l'épaule de Rayan", 7, 9, (c) => ent([0.85, 1.75, 5.0], [0.55, 1.72, 4.5], lisse(c.p), DUO7, S7, 0.5, { flou: 0.1 })),
  P("s8p4", "« qu'une fois »", 7, 15, (c) => gros(c, "rayan", E(N(c)).c("s8p4") + 0.5, 0.3, 3.0, 2.7, lisse(c.p), 40, { flou: 0.55 }, 0.02)),
  // 9. LE BOUTON RETOUR
  P("s9p1", "il cherche derrière le canapé", 8, 0, (c) => ent([-0.6, 1.9, 5.3], [0.1, 1.9, 4.9], lisse(c.p), [assis(PAPY, 0.82, 2.4), [-0.6, 1.6, 0.4, 2.7, -2.0, -1.8]], [0.3, 1.8, -1.0], 0.5, { flou: 0.05 })),
  P("s9p2", "sous le plaid", 8, 5, (c) => ent([-0.7, 1.7, 5.2], [-0.25, 1.7, 4.8], lisse(c.p), [assis(PAPY, 0.82, 2.4), corps([1.5, 0, 0.72], 0.8, 2.5, 0.5)], [0.7, 1.6, 0.2], 0.5, { flou: 0.05 })),
  P("s9p3", "y'en a PAS : il n'y a que PASSER ; il l'attrape", 8, 9, (c) => { const e = E(N(c)); return vue(avec(ent([0.2, 1.75, 5.4], [0.4, 1.8, 4.9], lisse(c.p), [corps([0.88, 0, 1.0], 0.95, 2.45, 0.7), [-1.3, 1.7, 0.4, 3.3, -0.5, 0.6]], [0.7, 1.9, 1.0], 0.48, { flou: 0.08 }).cam as Cam, choc(c.T, e.attrape + 0.03, 0.03)), [0.7, 1.9, 1.0], { flou: 0.08 }); }),
  // 10. IL ÉCOUTE
  P("s10p1", "il le jette par la fenêtre", 9, 0, (c) => { const e = E(N(c)); return vue(avec(ent([0.4, 1.7, 4.6], [0.1, 1.8, 5.6], lisse(c.p), [[FEN[0] - 1.5, FEN[0] + 1.5, 0.6, 3.9, -2.2, -1.4]], [FEN[0], 2.0, -2.2], 0.47, { flou: 0.08 }, [[FEN[0] - 1.6, FEN[0] + 1.7, 0.4, 4.4, -2.2, -1.0]]).cam as Cam, choc(c.T, e.jette, 0.04)), [FEN[0], 2.0, -2.2], { flou: 0.08 }); }),
  P("s10p2", "le bouton rebondit sur le toit d'un camion, « OBJETS PERDUS », et s'en va", 9, 3, (c) => { const d: Donnees = N(c), e = E(d), k = lisse(c.p), x = xCam(d, mel(e.c("s10p2") + 0.35, e.fc("s10p2") - 0.25, k)), B: B6[] = [[mel(-2.4, x - 3.4, k), mel(2.9, x + 2.6, k), 0, 5.0, 1.2, 3.6]]; return vue(avec(tient([mel(-0.4, x + 0.8, k), 2.4, 15], B, 0.5, 0.02), choc(c.T, e.rebond, 0.06)), [x, 2.6, 2.4], { flou: 0.02 }); }),
  P("s10p3", "chez la tante, un dimanche : cette fois il écoute, le menton dans les mains", 9, 6, (c) => ent([-0.9, 1.85, 5.3], [-0.4, 1.8, 4.9], lisse(c.p), DUO10, S10, 0.48, { flou: 0.05 })),
  P("s10p4", "« les quatorze jours » : les photos défilent", 9, 12, (c) => ent([1.3, 2.0, 5.0], [0.7, 1.9, 4.4], lisse(c.p), DUO10, S10, 0.48, { flou: 0.05 })),
  P("s10p5", "« au jour neuf… » : elle lui tend l'album", 9, 20, (c) => ent([0.25, 2.1, 3.9], [0.15, 2.0, 3.4], lisse(c.p), [[-1.45, 1.6, 0.85, 2.6, 0.0, 0.8]], [0.1, 1.8, 0.4], 0.46, { flou: 0.18 })),
  P("s10p6", "la photo prend vie : bonnet de bain, rideau de douche, et un lama très digne", 9, 23, (c) => { const e = E(N(c)); return vue(avec(ent([-0.5, 1.9, 5.6], [0.1, 1.95, 4.9], part(c.T, e.c("s10p6"), e.fc("s10p6")), [[-2.3, 1.75, 0, 3.75, -1.6, 0.6]], [0, 2.0, -0.4], 0.49, { flou: 0.04 }).cam as Cam, choc(c.T, e.lama + 0.3, 0.035)), [0, 2.0, -0.4], { flou: 0.04 }); }),
  // 11. À MON TOUR
  P("s11p1", "au coucher du soleil, Rayan parle de lui, la main sur le cœur ; Inès l'écoute", 10, 0, (c) => ent([1.2, 1.8, 5.6], [0.6, 1.8, 5.1], lisse(c.p), TOUS11, S11, 0.48, { flou: 0.06 })),
  P("s11p2", "à côté de SA tête, un bouton apparaît ; il ne le voit pas ; Inès, si", 10, 9, (c) => ent([-1.1, 1.8, 5.3], [-0.45, 1.85, 4.7], part(c.T, E(N(c)).c("s11p2"), E(N(c)).fc("s11p2")), TOUS11, S11, 0.48, { flou: 0.05 })),
  P("s11p3", "« Passer. » : c'est l'hiver, il parle encore", 10, 17, (c) => { const e = E(N(c)); return saute(c, e.c("s11p3"), e.appui7, e.fc("s11p3"), [0.1, 1.85, 5.1], [0.1, 1.85, 4.9], [0.1, 1.8, 4.4], TOUS11, S11, 0.48, { flou: 0.05 }); }),
  // 12. ET TOI ?
  P("s12p1", "« Et toi, frérot ? » : derrière lui, Papy raconte, Inès écoute", 11, 0, (c) => ent([-0.2, 1.75, 6.2], [0.0, 1.75, 5.7], lisse(c.p), [corps(RAY12, 0.62, 2.45, 0.6), assis(PAPY, 0.6, 2.4)], [RAY12[0], 1.9, 1.3], 0.46, { flou: 0.12 })),
  P("s12p2", "le bouton arrive tout près de nous, 3, 2, 1… il le repousse de la main, sans nous quitter des yeux", 11, 3, (c) => { const e = E(N(c)); return ent([0.1, 1.75, 6.0], [0.2, 1.75, 5.4], part(c.T, e.c("s12p2"), e.fin), [corps(RAY12, 0.62, 2.45, 0.6), assis(PAPY, 0.6, 2.4)], [RAY12[0], 1.9, 1.3], 0.46, { flou: 0.12 }); }),
];
void boutonDe; void lisse;
