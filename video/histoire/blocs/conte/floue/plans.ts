/** « Règle floue » — les 35 plans. Règle : quand elle est floue, le reste est d'une netteté parfaite (profondeur de champ coupée) ; les gens entiers dans le cadre ; la caméra bouge toujours, sans jamais sauter. */
import type { PlanGen } from "../../types";
import type { ReglageCine } from "../../cinema";
import { P, melCam, secousse, viser, type Cam } from "../cam";
import { N } from "../atelier/temps";
import type { EtatA } from "../atelier/Scene";
import { PI, borne, fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { MAINS8, M11B, TEL6, TEL9, acteurs, tFen, tVoisin } from "./acteurs";
import { BAIES } from "./lieux";
import { flous } from "./flous";
import { ASC, ASSIS, CADRE2, E, EVIER, GRAND, M1, M8, M9, M9B, M11, M12, M13, MP, PANO, PANO2, S1, S2, S3, S4, S5, S8, S9, S11, S12, S13 } from "./histoire";

type C = { data: unknown; T: number; p: number };
type O = { flou?: number; texte?: number; fx?: EtatA["fx"]; focus?: number; vig?: number; chaud?: number; /** dehors : la caméra peut reculer autant qu'il faut */ ext?: boolean };
/** `flou` : profondeur de champ (0 = tout net, obligatoire quand la mère est floue : c'est ELLE qui est floue, pas l'image). */
function vue(c: C, cam: Cam, sujet: V3, o: O = {}): EtatA {
  const f = o.flou ?? 0, d = o.focus ?? Math.hypot(cam.pos[0] - sujet[0], cam.pos[1] - sujet[1], cam.pos[2] - sujet[2]);
  const cine: ReglageCine = { focus: d, ouverture: f ? mel(0.0002, 0.0016, f) : 0, flou: f ? mel(0.003, 0.0105, f) : 0, chaud: o.chaud ?? 0.05, sat: 1.24, contraste: 1.1, bloom: 0.14, seuil: 1.9, vignette: o.vig ?? 0.13, ao: 0.6, rayonAO: 0.42, flous: flous(N(c), c.T) };
  return { cam, texte: o.texte, fx: o.fx, cine };
}
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function teteA(c: { data: unknown; T: number }, id: string, dy = 0, T = c.T): V3 { const a = acteurs(N(c), T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4 + dy, 0]) : [0, 2, 0]; }
const choc = (T: number, t0: number, a: number): V3 => secousse(T, a * fen(T, t0 - 0.01, t0, t0 + 0.09, t0 + 0.3));
type B6 = [number, number, number, number, number, number];
/** un personnage entier : demi-largeur `w`, hauteur `h` */
const corps = (p: V3, w = 0.8, h = 2.5, av = 0.6): B6 => [p[0] - w, p[0] + w, p[1], p[1] + h, p[2] - 0.35, p[2] + av];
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
/** la caméra recule dans son axe jusqu'à une focale douce (56° au plus : visages sans déformation), sans jamais sortir de la pièce ; constant pendant tout le plan */
const recul = (p: V3, B: B6[], cy = 0.46, ext = false): V3 => {
  const m = [0, 1, 2].map((i) => B.reduce((s, b) => s + (b[2 * i] + b[2 * i + 1]) / 2 / B.length, 0)) as V3; let r = p;
  for (let g = 1; g < 2.6; g += 0.06) { const q = [0, 1, 2].map((i) => m[i] + (p[i] - m[i]) * g) as V3; if (!ext && (q[2] > 7.05 || Math.abs(q[0]) > 2.7 || q[1] > 4.0)) break; r = q; if (tient(q, B, cy).fov < 56) break; }
  return r;
};
/** travelling de `a` à `b`, tout le monde entier ; `B2` = où ils sont à la fin du plan */
const ent = (c: C, a: V3, b: V3, k: number, B: B6[], sujet: V3, cy = 0.45, o: O = {}, B2: B6[] = B): EtatA => vue(c, melCam(tient(recul(a, B, cy, o.ext), B, cy), tient(recul(b, B2, cy, o.ext), B2, cy), k), sujet, o);
const avec = (cam: Cam, d: V3): Cam => ({ ...cam, pos: [cam.pos[0] + d[0], cam.pos[1] + d[1], cam.pos[2] + d[2]] });
const av = (e: EtatA, d: V3): EtatA => ({ ...e, cam: avec(e.cam as Cam, d) });
const pos = (c: C, id: string, T: number): V3 => acteurs(N(c), T).find((x) => x.id === id)?.p ?? [0, 0, 0];
const deux = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, 1.95, (a[2] + b[2]) / 2 + 0.2];
const v = (c: C, p: V3, s: V3, fov: number, sx = 0.5, sy = 0.42, o: O = {}): EtatA => vue(c, viser(p, s, fov, sx, sy), s, o);

// ---- image 0 : la caméra arrive en coup de fouet de la gauche ; lui devant, elle derrière la table
const B1: B6[] = [corps(S1, 0.86, 2.5, 0.75), corps(M1, 0.92, 3.0, 0.5)];
const FACE: Cam = tient([-0.55, 2.2, 7.0], B1, 0.49);
export const CAM0: Cam = (() => { const q = tient([-2.6, 1.5, 6.4], B1, 0.49); return { ...q, look: [q.look[0] + 0.45, q.look[1] + 0.05, q.look[2]] }; })();
const MERE8: B6 = corps(M8, 0.85, 3.05), LUI8: B6 = corps(S8, 0.8, 2.5);
const LUI9: B6 = [S9[0] - 0.68, S9[0] + 0.95, 0, 3.25, S9[2] - 0.4, S9[2] + 0.5], ELLE9: B6 = [M9[0] - 0.7, M9B[0] + 0.75, 0, 3.1, M9[2] - 0.5, M9[2] + 0.6];

export const PLANS_FLOUE: PlanGen[] = [
  // 1. FLOUE
  P("s1p1", "« Ma mère est devenue floue » : cuisine parfaitement nette ; elle, toute floue, verse le café à côté du bol ; Sacha se retourne, tartine en l'air", 0, 0, (c) => { const k = 1 - (1 - borne(c.T / 0.62)) ** 2.4; return vue(c, melCam(melCam(CAM0, FACE, k), tient([-0.25, 2.15, 6.5], B1, 0.49), lisse(borne((c.T - 0.45) / 1.35))), [0, 1.9, 0], { texte: 1 - k01(c.T, 1.25, 1.42) }); }),
  P("s1p2", "« Ce matin » : il se frotte les yeux, regarde encore ; tout est net, sauf elle ; elle fait coucou", 0, 5, (c) => ent(c, [-1.3, 2.4, 4.0], [-0.5, 2.05, 3.5], lisse(c.p), [corps(S1, 0.8, 2.45, 0.7), corps(M1, 0.9, 3.0, 0.4)], [0, 1.9, 0], 0.47)),
  // 2. LA RÈGLE
  P("s2p1", "« C'est la règle n°28 » : le panneau, les visages en pointillés", 1, 0, (c) => ent(c, [-0.35, 2.0, 4.6], [0.05, 1.9, 3.9], lisse(c.p), [[PANO[0] - 1.1, PANO[0] + 1.1, 0, 3.75, PANO[2] - 0.2, PANO[2] + 0.2], corps(S2, 0.74, 2.4)], [0, 2, 0], 0.48, { ext: true, flou: 0.18 })),
  P("s2p2", "un homme tient un cadre vide autour de son visage ; il devient flou sous nos yeux", 1, 7, (c) => ent(c, [-1.0, 2.0, 4.6], [0.25, 1.95, 3.6], lisse(c.p), [corps(CADRE2, 0.92, 3.35, 0.8)], [0, 2, 0.3], 0.46, { ext: true })),
  P("s2p3", "trois habitants sur un banc : une nette, un flou… et un chapeau", 1, 14, (c) => { const e = E(N(c)), a = e.c("s2p3"), A: B6[] = [corps(ASSIS[0], 0.75, 2.3, 0.9), corps(ASSIS[1], 0.75, 2.3, 0.9)], Z: B6[] = [corps(ASSIS[1], 0.75, 2.3, 0.9), [ASSIS[2][0] - 0.7, ASSIS[2][0] + 0.75, 0, 2.8, -0.35, 0.8]]; const k = lisse(borne((c.T - a - 0.75) / 0.9)), z = lisse(borne((c.T - e.plus + 0.7) / 1.1)), G = tient([1.35, 1.75, 7.0], Z, 0.46); return vue(c, melCam(melCam(tient([-1.6, 1.85, 7.2], A, 0.46), G, k), tient([1.6, 1.65, 6.4], [[-0.75, 2.6, 0, 2.7, -0.35, 0.8]], 0.46), z), [0, 1.5, 0]); }),
  // 3. LE VOISIN
  P("s3p1", "le palier ; trois écriteaux « pas de photos » ; l'ascenseur s'ouvre… sur personne", 2, 0, (c) => ent(c, [0.75, 2.3, 5.0], [0.2, 2.1, 4.3], lisse(c.p), [corps(S3, 0.74, 2.4), [ASC[0] - 0.95, ASC[0] + 0.9, 0, 3.6, -1.35, -1.2]], [0, 1.9, 0], 0.48, { flou: 0.1 })),
  P("s3p2", "on ne voit plus qu'ses chaussons : deux chaussons à carreaux sortent tout seuls ; Sacha dit bonjour… à côté", 2, 7, (c) => ent(c, [0.35, 1.45, 5.2], [-0.45, 1.0, 4.9], lisse(c.p), [corps([0.92, 0, -0.35], 0.72, 2.4), [-1.3, 0.35, 0, 2.6, -1.6, 0.9]], [0, 1.2, 0.4], 0.41, { flou: 0.08 })),
  // 4. LA PELLICULE
  P("s4p1", "il attrape son tél. ; derrière, elle fait la vaisselle, floue", 3, 0, (c) => ent(c, [-0.9, 2.2, 4.6], [-0.2, 2.1, 3.9], lisse(c.p), [corps(S4, 0.8, 2.45, 0.7), corps(EVIER, 0.75, 3.0, 0.3)], [0, 1.9, 0], 0.47)),
  P("s4p2", "quatre mille photos défilent sous le pouce", 3, 5, (c) => { const k = lisse(c.p); return vue(c, { pos: [mel(-0.7, 0.35, k), mel(0.5, -0.1, k), 9.6], look: [0, 0, 0], fov: mel(54, 50, k) }, [0, 0, 0]); }),
  P("s4p3", "une photo par mot : anniv, plage, Noël, tout l'monde, le chien, le chien, le chien", 3, 8, (c) => { const u = c.T - E(N(c)).c("s4p3"); return vue(c, { pos: [0.55 * Math.sin(u * 0.75), 0.25 * Math.sin(u * 0.6 + 1), 9.6 - 0.16 * u], look: [0, 0, 0], fov: 50 }, [0, 0, 0]); }),
  P("s4p4", "« Sauf elle. » : le doigt s'arrête, l'écran éclaire son visage", 3, 19, (c) => ent(c, [0.85, 1.75, 4.6], [0.42, 1.7, 3.9], lisse(c.p), [[S4[0] - 0.72, S4[0] + 0.7, 0.7, 2.5, S4[2] - 0.3, S4[2] + 0.7], [EVIER[0] - 0.7, EVIER[0] + 0.7, 1.2, 3.0, EVIER[2] - 0.3, EVIER[2] + 0.3]], [S4[0], 2, S4[2]], 0.44)),
  // 5. C'EST MOI QUI LES PRENDS
  P("s5p1", "« Maman… pourquoi t'es sur aucune ? » : il lui montre le tél.", 4, 0, (c) => ent(c, [1.45, 2.1, 4.4], [0.85, 2.0, 3.9], lisse(c.p), [corps(S5, 0.78, 2.45, 0.7), corps(EVIER, 0.8, 3.0, 0.3)], [0, 1.9, 0], 0.47)),
  P("s5p2", "« Ben… c'est moi qui… » : elle, seule, floue, dos à nous, à l'évier", 4, 6, (c) => ent(c, [-0.35, 2.1, 3.2], [-0.75, 2.05, 2.5], lisse(c.p), [corps(EVIER, 0.98, 3.0, 0.3)], [EVIER[0], 1.9, EVIER[2]], 0.46)),
  P("s5p3", "« …les prends, mon cœur. » : ça lui tombe dessus", 4, 11, (c) => { const s = teteA(c, "sacha", 0, E(N(c)).compris), k = lisse(c.p); return v(c, [s[0] + mel(-0.35, -0.12, k), 1.98, s[2] + mel(3.0, 2.2, k)], [s[0], s[1] - 0.12, s[2]], 44, 0.6, 0.42); }),
  // 6. L'OMBRE
  P("s6p1", "« Et là, j'ai r'gardé mieux » : on passe par-dessus son épaule et on entre dans la photo", 5, 0, (c) => { const k = c.p, z = k * k * (1.9 - 0.9 * k), A = tient([-0.65, 2.3, 5.2], [corps([0.75, 0, 1.0], 0.85, 2.45, 0.4), corps(EVIER, 0.75, 2.95, 0.3)], 0.47), B: Cam = { pos: [TEL6[0] + 0.003, TEL6[1] + 0.145, TEL6[2] + 0.4], look: [TEL6[0], TEL6[1] + 0.12, TEL6[2]], fov: 50 }; return vue(c, avec(melCam(A, B, z), [-0.4 * Math.sin(PI * z) * z, 0, 0]), TEL6); }),
  P("s6p2", "« Sur la plage » : grandeur nature ; le petit rit, figé ; le grand entre dans la photo", 5, 5, (c) => ent(c, [0.65, 1.55, 5.0], [0.05, 1.8, 4.7], lisse(c.p), [[-1.0, 1.0, 0, 2.2, -0.4, 0.4], [GRAND[0] - 0.62, GRAND[0] + 0.7, 0, 2.4, GRAND[2] - 0.4, GRAND[2] + 0.5]], [-0.4, 1.3, 0.6], 0.5, { ext: true, flou: 0.1 })),
  P("s6p3", "« Par terre… y'avait une ombre » : bras en triangle ; son contour s'allume d'or", 5, 10, (c) => { const k = lisse(c.p); return vue(c, melCam({ pos: [-0.75, 4.4, 5.2], look: [-0.68, 0, 0.8], fov: 62 }, { pos: [0.05, 5.95, 5.3], look: [-0.26, 0, 2.05], fov: 64 }, k), [0, 0, 2.4]); }),
  P("s6p4", "« Dans la vitre, son reflet »", 5, 13, (c) => ent(c, [-0.95, 1.7, 5.2], [-0.2, 1.75, 4.7], lisse(c.p), [corps([0, 0, 0], 0.8, 2.4), [-0.4, 1.52, 2.2, 4.75, -0.6, -0.4]], [0, 2.4, 0], 0.46, { ext: true, flou: 0.08 })),
  // 7. ELLE ÉTAIT LÀ
  P("s7p1", "« Elle était là. À chaque fois. » : les photos s'ouvrent autour de lui et s'allument une à une", 6, 0, (c) => ent(c, [0.95, 1.5, 5.4], [-0.35, 1.75, 5.0], lisse(c.p), [[-1.78, 1.78, 0, 4.4, -0.4, 0.4]], [0, 2.2, 0], 0.47, { ext: true, flou: 0.05 })),
  P("s7p2", "« Juste derrière. » : à contre-jour, floue, l'appareil devant le visage", 6, 6, (c) => ent(c, [1.75, 1.75, -0.9], [0.85, 1.7, 0.1], lisse(c.p), [corps(MP, 0.95, 3.05), corps([-1.05, 0, 2.7], 0.75, 2.4)], [MP[0], 2, MP[2]], 0.47, { ext: true })),
  // 8. ELLE S'EFFACE
  P("s8p1", "« Et elle s'effaçait, frère » : tasse en main, elle se défait ; il tend la main", 7, 0, (c) => ent(c, [-0.1, 2.2, 5.3], [0.95, 2.0, 4.7], lisse(c.p), [MERE8, LUI8], deux(M8, S8), 0.47)),
  P("s8p2", "gros plan : à travers ses mains, on voit la tasse, puis la fenêtre", 7, 5, (c) => { const k = lisse(c.p); return v(c, [MAINS8[0] + mel(0.45, 0.85, k), mel(1.35, 1.1, k), MAINS8[2] + mel(2.5, 1.95, k)], [MAINS8[0] + 0.02, MAINS8[1] + 0.06, MAINS8[2]], 46, 0.45, 0.46); }),
  // 9. BOUGE PAS !
  P("s9p1", "il bondit sur la chaise, téléphone levé ; le bol vole", 8, 0, (c) => { const e = E(N(c)); return av(ent(c, [0.35, 1.9, 6.3], [0.1, 1.75, 5.9], lisse(c.p), [LUI9, ELLE9], [0, 1.9, 1.5], 0.48), choc(c.T, e.bol + 0.42, 0.05)); }),
  P("s9p2", "« Oh non, pas moi, j'suis pas coiffée ! » : la main devant le visage, elle rit, elle recule", 8, 5, (c) => ent(c, [-0.5, 1.95, 5.6], [-0.15, 2.0, 5.1], lisse(c.p), [ELLE9, LUI9], [M9[0], 2.1, M9[2]], 0.48)),
  P("s9p3", "« On s'en fout, maman ! » : en contre-plongée, il appuie", 8, 13, (c) => ent(c, [1.75, 1.25, 5.2], [1.35, 1.2, 4.7], lisse(c.p), [LUI9, ELLE9], [S9[0], 2.4, S9[2]], 0.48)),
  // 10. FLASH
  P("s10p1", "FLASH : blanc, puis tout s'arrête ; les gouttes restent en l'air, l'onde passe à travers elle et franchit la vitre", 9, 0, (c) => { const e = E(N(c)), u = c.T - e.flash, k = lisse(borne(u / 1.6)); return vue(c, melCam(tient(recul([1.35, 1.2, 4.7], [LUI9, ELLE9], 0.48), [LUI9, ELLE9], 0.48), tient(recul([-0.95, 2.1, 4.9], [LUI9, ELLE9], 0.48), [LUI9, ELLE9], 0.48), k), [0, 2, 1.5], { fx: { flash: ["#FFFDF4", u < -0.001 ? 0 : u < 0.05 ? 0.94 : 0.94 * Math.exp(-(u - 0.05) / 0.055)] } }); }),
  P("s10p2", "l'onde saute de façade en façade", 9, 1, (c) => { const k = lisse(c.p); return vue(c, melCam({ pos: [1.2, 3.4, 15.0], look: [0, 4.6, 0], fov: 52 }, { pos: [-0.6, 5.2, 18.5], look: [0, 6.4, -4], fov: 54 }, k), [0, 4, 0]); }),
  P("s10p3", "« pareil. À toutes les f'nêtres » : un éclair, puis un visage net ; en bas, le voisin, enfin entier", 9, 6, (c) => { const e = E(N(c)), d = N(c), a = e.c("s10p3"), y1 = tFen(d, 2), y2 = tFen(d, 4), y3 = tVoisin(d), Y = (y: number, h: number): B6 => [-2.2, 2.2, y - 0.2, y + h, -1, 0.3]; const A = tient([1.5, 11.6, 8.6], [Y(BAIES[0][1], 2.3)], 0.46), B = tient([0.9, 8.8, 8.6], [Y(BAIES[2][1], 2.3)], 0.46), D = tient([0.3, 6.0, 8.6], [Y(BAIES[4][1], 2.3)], 0.46), G = tient([-0.35, 2.0, 7.8], [[-1.5, 1.5, 0, 3.2, -0.4, 0.7]], 0.46), G2 = tient([0.1, 2.0, 7.0], [[-1.3, 1.3, -0.1, 3.25, -0.4, 0.7]], 0.43), gl = (t: number) => lisse(borne((c.T - t + 0.2) / 0.34)); return vue(c, melCam(melCam(melCam(melCam(A, B, gl(y1)), D, gl(y2)), G, gl(y3)), G2, lisse(borne((c.T - y3 - 0.1) / Math.max(0.3, e.fc("s10p3") - y3 - 0.1)))), [0, 5, 0]); void a; }),
  P("s10p4", "« Y'en avait des milliers » : la ville entière s'allume", 9, 14, (c) => { const k = lisse(c.p); return vue(c, melCam({ pos: [-1.5, 7.0, 17.5], look: [0, 6.6, -6], fov: 55 }, { pos: [1.4, 12.5, 27.0], look: [0, 8.2, -10], fov: 55 }, k), [0, 6, -10]); }),
  // 11. LA PLUS BELLE
  P("s11p1", "LA photo : les yeux fermés, la tartine à la main… nette", 10, 0, (c) => { const e = E(N(c)), u = c.T - e.c("s11p1"), s = teteA(c, "mere", 0, e.c("s11p1") + 0.02), z = lisse(borne((c.T - e.c("s11p1") - 1.75) / 0.8)); const A = viser([-2.45, 2.55, 1.74], [s[0], 2.05, s[2]], 58, 0.5, 0.47), B = viser([-2.1, 2.5, 1.7], [s[0], 2.12, s[2]], 56, 0.5, 0.46); return vue(c, melCam(melCam(A, B, borne(u / 3.4)), viser([-1.6, 2.5, 1.64], [s[0], 2.2, s[2]], 54, 0.5, 0.45), z), s, { chaud: 0.08 }); }),
  P("s11p2", "« Elle est nette. C'est la plus belle… » : la vraie, dans l'or du matin, relève les yeux", 10, 14, (c) => { const e = E(N(c)), k = lisse(borne((c.T - e.c("s11p2")) / (e.fc("s11p2") - e.c("s11p2")))), B: B6[] = [[M11B[0] - 0.78, M11B[0] + 0.82, 1.15, 3.1, M11B[2] - 0.35, M11B[2] + 0.5]]; const B2: B6[] = [[M11B[0] - 0.68, M11B[0] + 0.86, 1.45, 3.12, M11B[2] - 0.35, M11B[2] + 0.5]]; return vue(c, melCam(tient([1.25, 2.1, 4.3], B, 0.44, 0.04), tient([0.4, 2.3, 3.7], B2, 0.44, 0.0), k), teteA(c, "mere", 0, e.fc("s11p2") - 0.05), { flou: 0.85, chaud: 0.14 }); }),
  P("s11p3", "« Supprime ! » (mimé) : il la colle au milieu du frigo", 10, 21, (c) => { const e = E(N(c)); return av(ent(c, [1.0, 2.1, 3.6], [1.5, 1.95, 3.0], lisse(c.p), [corps(S11, 0.52, 2.45, 0.5), corps(M11, 0.7, 3.0, 0.6)], [1.9, 2, -1], 0.47, { flou: 0.1, chaud: 0.08 }), choc(c.T, e.colle, 0.025)); }),
  // 12. ET TOI ?
  P("s12p1", "« Abonne-toi » : tous les deux serrés devant l'objectif ; le chien saute dans le cadre ; clic", 11, 0, (c) => { const e = E(N(c)), t = Math.min(c.T, e.clic), k = lisse(borne((t - e.c("s12p1")) / (e.clic - e.c("s12p1")))), B: B6[] = [corps(S12, 0.7, 2.3, 0.7), corps(M12, 0.8, 2.95, 0.6)], u = c.T - e.clic; return av(ent({ ...c, T: t }, [-0.85, 2.7, 4.7], [-0.45, 2.5, 4.3], k, B, deux(S12, M12), 0.5, { flou: 0.1, fx: u >= 0 && u < 0.2 ? { flash: ["#FFFFFF", 0.5 * Math.exp(-u / 0.05)] } : undefined }), [0.02 * Math.sin(t * 5), 0.02 * Math.sin(t * 6.3), 0]); }),
  P("s12p2", "« Demain, la règle n°29 » : le panneau tourne sa page ; ils passent, bien nets", 11, 5, (c) => { const e = E(N(c)), T0 = e.c("s12p2") + 0.02, T1 = e.fc("s12p2") - 0.02, a = pos(c, "sacha", T0), b = pos(c, "sacha", T1), a2 = pos(c, "mere", T0), b2 = pos(c, "mere", T1), Q: B6 = [PANO2[0] - 1.05, PANO2[0] + 1.0, 0, 3.75, PANO2[2] - 0.2, PANO2[2] + 0.2]; return ent(c, [-0.2, 2.0, 5.6], [0.35, 1.9, 5.2], lisse(c.p), [Q, corps(a, 0.6, 2.4), corps(a2, 0.7, 2.95)], m3(a, b, c.p), 0.48, { ext: true, flou: 0.1 }, [Q, corps(b, 0.6, 2.4), corps(b2, 0.7, 2.95)]); }),
  P("s12p3", "« Et toi, chez toi, c'est qui qu'est jamais sur les photos ? » : il lève le tél. vers nous ; le frigo est couvert d'elle", 11, 8, (c) => ent(c, [0.75, 2.15, 4.5], [-0.35, 1.95, 3.9], lisse(c.p), [corps(S13, 0.78, 2.45, 0.7), corps(M13, 0.8, 3.0, 0.5)], [S13[0], 2, S13[2]], 0.46, { flou: 0.15 })),
];
void TEL9; void S3;
