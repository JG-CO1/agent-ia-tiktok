/**
 * Lieu « borne » : ce qu'il y avait dans les souvenirs (chapitre 2, « j'suis monté à 9 »). PUR. Trois petits décors grandeur nature s'ouvrent dans une lumière bleutée autour de la Borne,
 * puis se referment en bille : le premier vélo, la cuisine de la grand-mère, maman qui chante au bord du lit (on ne l'entend pas : ses notes s'éteignent). Et le torse aux cent billes.
 * Dessinées dans `effets` : ce sont des images de mémoire, la physique ne les contrôle pas.
 */
import { lit, vapeur } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { personnage } from "../../../atelier/persos";
import { PI, borne, debout, k01, pt, tr, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, mixP, plante } from "../../../physique/mouvement";
import { FACE, bille, lueur, perso, type Cam3, type SqP } from "../../commun";
import { texAnneau, texNote } from "./toile";

/** Recopie `src` dans `L`, déplacé et agrandi par `S`. */
function poser(L: ListeO, src: ListeO, S: M4): void { for (const k of ["b", "c", "s"] as const) for (const x of src[k]) L[k].push({ ...x, m: x.m.clone().premultiply(S) }); for (const x of src.p) L.p.push({ ...x, m: x.m.clone().premultiply(S) }); }
/** Une vision ouverte de `k` (0..1) en `p`, tournée de `ry` : halo, cercle de lumière au sol, et le décor. Fermée, il ne reste qu'une bille qui monte. */
export function vision(L: ListeO, p: V3, ry: number, k: number, T: number, cam: Cam3, f: (V: ListeO) => void): void {
  if (k <= 0.015) return; const V = liste(); f(V); const h = 1.35 * (1 - k); poser(L, V, tr(null, [p[0], p[1] + h, p[2]], [0, ry, 0], k));
  pq(L, [p[0], 0.03, p[2]], [6.0 * k, 6.0 * k], texAnneau(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, opac: Math.round(9 * k) / 10, brut: 0.8 });
  lueur(L, [p[0], 1.5, p[2]], cam.pos, 2.5 * (0.4 + 0.6 * k), 0.34 + 0.4 * (1 - k)); // un halo qui se resserre quand le souvenir se referme
  for (let i = 0; i < 16; i++) { const a = i * 2.4 + T * 0.7, r = 1.9 + 0.7 * Math.sin(i * 1.7), u = (T * 0.32 + i / 16) % 1, e = 0.05 * Math.sin(PI * u) * k; if (e > 0.004) sp(L, [p[0] + r * Math.cos(a), 0.1 + 2.7 * u, p[2] + r * Math.sin(a)], [e, e, e], "#DCEBFF", "lum", undefined, null, 1.2); }
}
/** Bicyclette d'enfant : roues dans le plan (y, z), avant vers +z. `ph` = rotation des roues. */
function velo(V: ListeO, M: M4, ph: number): void {
  const B = "#3FA0C8", N = "#3A4048";
  for (const z of [-0.62, 0.62]) { cy(V, [0, 0.42, z], [0.84, 0.09, 0.84], N, "mat", [0, 0, PI / 2], M, undefined, false); cy(V, [0, 0.42, z], [0.66, 0.1, 0.66], "#EAF2F8", "metal", [0, 0, PI / 2], M, undefined, false); for (let i = 0; i < 3; i++) bx(V, [0, 0.42, z], [0.11, 0.66, 0.035], "#9FB2C4", "metal", [ph + (i * PI) / 3, 0, 0], M, undefined, false); }
  const T = (a: V3, b: V3, c = B, e = 0.08) => tube(V, pt(M, a), pt(M, b), e, c, "lisse");
  T([0, 0.42, -0.62], [0, 0.42, -0.05]); T([0, 0.42, -0.62], [0, 0.88, -0.28]); T([0, 0.42, -0.05], [0, 0.96, -0.3]); T([0, 0.42, -0.05], [0, 0.98, 0.42]); T([0, 0.88, -0.28], [0, 0.94, 0.44]); T([0, 0.42, 0.62], [0, 1.16, 0.4]); T([-0.34, 1.18, 0.34], [0.34, 1.18, 0.34], N, 0.07);
  bx(V, [0, 0.99, -0.32], [0.26, 0.09, 0.38], "#5A4A42", "cuir", undefined, M, undefined, false); for (const s of [-1, 1]) { bx(V, [s * 0.4, 1.18, 0.34], [0.14, 0.09, 0.09], "#F2F4F6", "mat", undefined, M, undefined, false); for (let i = 0; i < 4; i++) bx(V, [s * 0.46, 1.08 - 0.05 * i, 0.3 - 0.03 * i], [0.03, 0.14, 0.03], ["#F2F4F6", "#8FD0F0", "#F2F4F6", "#8FD0F0"][i], "papier", [0.4, 0, s * 0.3], M, undefined, false); }
}
/** Le premier vélo : six ans, il roule tout seul pour la première fois, les pieds sur les pédales, le vélo qui tangue. */
export const visionVelo = (T: number) => (V: ListeO): void => {
  const w = 0.09 * Math.sin(T * 4.6), M = tr(null, [0, 0, 0], [0, -PI / 2 + 0.5 + 0.2 * Math.sin(T * 1.7), 0]), R = tr(M, [0, 0, 0], [0, 0, w]), ph = T * 7, p = pt(R, [0, 0.5, -0.3]), ry = -PI / 2 + 0.5 + 0.2 * Math.sin(T * 1.7);
  velo(V, R, ph); const s = Math.sin(ph * 0.55), pose: Pose = { ...debout(T), torse: 0.32, y: 0.02, tete: [0.25, -0.25, 0], bg: [-1.12, -0.12, -0.25], bd: [-1.12, -0.12, -0.25], jg: [-0.85 - 0.35 * s, 0.05, 1.0 + 0.4 * s], jd: [-0.85 + 0.35 * s, 0.05, 1.0 - 0.4 * s] };
  personnage(V, perso("nino6", [p[0], p[1], p[2]], ry, pose, FACE.rit, { rx: 0, ouv: 1 }), T);
  for (let i = 0; i < 7; i++) { const u = (T * 1.6 + i / 7) % 1, a = pt(M, [0, 0.35 + 0.28 * i, -0.9 - 1.3 * u]); bx(V, a, [0.03, 0.03, 0.5 * (1 - u)], "#E4F0FF", "lum", [0, ry, 0], null, 0.9, false); } // le vent derrière lui
  for (const [x, z, h] of [[-2.0, -1.4, 0.5], [1.7, -1.6, 0.42], [2.1, 0.4, 0.3]]) for (let i = 0; i < 6; i++) bx(V, [x + 0.12 * Math.sin(i * 2), h * 0.5, z + 0.12 * Math.cos(i * 2)], [0.05, h, 0.05], i % 2 ? "#7EA86E" : "#8FBA7C", "herbe", [0.2 * Math.sin(i), i, 0.2 * Math.cos(i)], null, undefined, false);
};
/** La cuisine de la grand-mère : la marmite qui fume, la tarte qui refroidit, un petit nez levé, les yeux fermés. */
export const visionCuisine = (T: number, cam: V3) => (V: ListeO): void => {
  const B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "bois", r?: V3) => bx(V, p, s, c, k, r, null, undefined, false);
  B([-0.75, 0.62, -0.45], [1.9, 1.24, 1.1], "#E9E6DA", "lisse"); B([-0.75, 1.27, -0.45], [2.0, 0.08, 1.16], "#5C7086", "metal"); B([-0.75, 0.58, 0.12], [1.3, 0.72, 0.04], "#3A4654", "lisse"); B([-0.75, 0.98, 0.16], [1.3, 0.05, 0.06], "#B8C2CC", "metal"); for (let i = 0; i < 4; i++) cy(V, [-1.35 + i * 0.4, 1.12, 0.12], [0.13, 0.06, 0.13], "#5C7086", "metal", [PI / 2, 0, 0], null, undefined, false);
  cy(V, [-1.05, 1.62, -0.45], [0.8, 0.6, 0.8], "#5E92B4", "lisse", undefined, null, undefined, false); cy(V, [-1.05, 1.94, -0.45], [0.86, 0.05, 0.86], "#E8EEF2", "metal", undefined, null, undefined, false); for (const s of [-1, 1]) B([-1.05 + s * 0.46, 1.74, -0.45], [0.16, 0.07, 0.24], "#4A7A9A", "lisse"); B([-0.72, 2.16, -0.4], [0.07, 0.66, 0.07], "#A8825C", "bois", [0, 0, -0.5]);
  cy(V, [-0.2, 1.37, -0.35], [0.66, 0.12, 0.66], "#C89A62", "papier", undefined, null, undefined, false); for (let i = 0; i < 6; i++) B([-0.2, 1.45, -0.62 + i * 0.11], [0.52, 0.035, 0.05], "#E0B882", "papier", [0, 0.5, 0]);
  // mur de carreaux, torchon, tresse d'ail, étagère aux bocaux
  B([-0.2, 1.9, -1.1], [3.3, 3.8, 0.1], "#DDE8EA", "carrelage"); B([-0.2, 2.86, -0.92], [2.6, 0.08, 0.34], "#A8825C"); for (let i = 0; i < 6; i++) { cy(V, [-1.3 + i * 0.42, 3.06, -0.9], [0.26, 0.34, 0.26], ["#8FB878", "#B4A4DA", "#E2D6B4", "#7FB4CC", "#C6A888", "#9CC49A"][i], "lisse", undefined, null, undefined, false); cy(V, [-1.3 + i * 0.42, 3.25, -0.9], [0.27, 0.05, 0.27], "#F0EEE4", "tissu", undefined, null, undefined, false); }
  B([0.42, 0.9, 0.16], [0.34, 0.6, 0.04], "#F4F6F4", "tissu"); for (let i = 0; i < 3; i++) B([0.42, 0.78 + i * 0.16, 0.185], [0.34, 0.04, 0.01], "#7FB0DC", "tissu"); for (let i = 0; i < 6; i++) sp(V, [1.22 + 0.07 * (i % 2), 2.6 - i * 0.17, -0.98], [0.19, 0.17, 0.17], "#F2ECDC", "mat");
  // tabouret, et lui
  B([0.75, 0.52, 0.5], [0.72, 0.09, 0.6], "#A8825C"); for (const x of [-0.27, 0.27]) for (const z of [-0.2, 0.2]) B([0.75 + x, 0.25, 0.5 + z], [0.08, 0.5, 0.08], "#8E6C4A");
  const p: V3 = [0.75, 0.565, 0.5], s = 0.06 * Math.sin(T * 2.6), pose = plante(p, -0.95, 0.54, { ...debout(T), y: -0.01, torse: -0.08 + s, tete: [0.1, -0.34 + s, 0.1], bg: [-0.5, -0.1, -1.2], bd: [-0.5, -0.1, -1.2] }, 0.2);
  personnage(V, perso("nino6", p, -0.95, pose, { ...FACE.sourit, yeux: "ferme" }), T);
  const c0: V3 = [0, cam[1], 6]; for (const [x, y, z, r] of [[-1.05, 2.0, -0.4, 0.55], [-0.2, 1.5, -0.3, 0.4]] as const) vapeur(V, [x, y, z], T, c0, { n: 6, h: 1.5, r, force: 0.5, vite: 0.3 });
  for (let i = 0; i < 12; i++) { const u = (T * 0.4 + i / 12) % 1; sp(V, [-0.8 + 1.6 * u, 2.2 + 0.24 * Math.sin(u * 7 + T) - 0.25 * u, 0.0 + 0.45 * u], [0.05, 0.05, 0.05].map((e) => e * (0.4 + Math.sin(PI * u))) as V3, "#F4F8FF", "lum", undefined, null, 0.9); } // l'odeur, un fil qui va jusqu'à son nez
};
/** Maman chante au bord du lit. `son` 1 → 0 : ses notes s'éteignent, sa bouche bouge encore. */
export const visionMaman = (T: number, son: number) => (V: ListeO): void => {
  const L0 = tr(null, [0.25, 0, -0.2], [0, PI / 2, 0]); lit(V, L0, [1.7, 3.2], "#8E7458", "#EEF2F8", "#7EA6D8", 0.75); // la tête du lit est à gauche
  const m = perso("nino6", [0.55, 0.98, -0.3], PI / 2, { ...debout(T), tete: [0.35, 0.05, 0], bg: [0.1, 0.05, -0.2], bd: [0.1, 0.05, -0.2] }, { ...FACE.sourit, yeux: "ferme" }, { rx: -PI / 2 }); personnage(V, m, T);
  bx(V, [0.75, 0.96, -0.2], [1.9, 0.42, 1.5], "#7EA6D8", "tissu", undefined, null, undefined, false); bx(V, [-0.22, 1.02, -0.2], [0.24, 0.38, 1.54], "#F4F8FC", "tissu", undefined, null, undefined, false); for (let i = 0; i < 6; i++) sp(V, [0.1 + 0.27 * i, 1.175, -0.55 + 0.7 * ((i * 0.37) % 1)], [0.12, 0.03, 0.12], "#F4F8FC", "tissu");
  const p: V3 = [1.05, 0, 1.05], b = 0.05 * Math.sin(T * 1.6), as = assisSur(T, 0.84, 0.98), pose = mixP(as, { ...as, torse: 0.1 + b, roulis: 0.05 * Math.sin(T * 1.6), tete: [-0.34, 0.14, 0.08 + b], bg: [-0.6, 0.1, -0.9], bd: [-0.95, 0.2, -0.9] }, 1), o = (Math.floor(T * 5) % 3) as 0 | 1 | 2;
  personnage(V, perso("mere", p, -0.3, pose, { ...FACE.doux, yeux: "ferme" }, { n: 0, ouv: o }), T);
  for (let i = 0; i < 7; i++) { const u = (T * 0.32 + i / 7) % 1, a = son * Math.min(1, 4 * u) * (1 - u) * 1.5; if (a < 0.08) continue; const q: V3 = [0.7 - 1.7 * u + 0.16 * Math.sin(T * 2 + i), 2.55 + 1.0 * u + 0.12 * Math.sin(T * 3 + i * 2), 1.25]; pq(V, q, [0.42, 0.42], texNote(i % 2 === 0), { alpha: true, brut: 1.0, opac: Math.round(10 * borne(a)) / 10, r: [0, 0, 0.2 * Math.sin(T * 2 + i)] }); }
  // la veilleuse en forme de lune
  bx(V, [-1.75, 0.5, 0.7], [0.6, 1.0, 0.6], "#B8A48C", "bois", undefined, null, undefined, false); sp(V, [-1.75, 1.28, 0.7], [0.46, 0.46, 0.46], "#EAF2FF", "lum", undefined, null, 1.0); sp(V, [-1.64, 1.36, 0.86], [0.3, 0.3, 0.3], "#B9CBE8", "lum", undefined, null, 0.7);
};

// ------------------------------------------------------------------ Les cent souvenirs
/** Le torse devient une vitrine : 99 billes rangées, et la dorée tout en bas, qui les tient. `k` = ouverture, `r` = rangées visibles (0..9), `or` = la dorée s'allume, `tient` = sa lumière monte dans les rangées. */
export function centBilles(L: ListeO, sq: SqP, T: number, cam: Cam3, o: { k: number; r: number; or: number; tient: number }): void {
  if (o.k < 0.02) return; const M = tr(sq.torse, [0, 0.5, 0.36], undefined, [o.k, o.k, 1]), B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4], lum?: number) => bx(L, p, s, c, k, undefined, M, lum, false);
  B([0, 0, -0.03], [1.0, 1.1, 0.05], "#EAF4FF", "lum", 0.95); B([0, 0, 0], [0.93, 1.03, 0.05], "#1C3570", "sans");
  for (let j = 0; j < 9; j++) { const a = borne(o.r - j); if (a <= 0) break; const y = -0.25 + j * 0.092, on = borne(o.tient * 12 - j * 1.1) * (1 - 0.6 * borne(o.tient * 12 - j * 1.1 - 3)); B([0, y - 0.043, 0.03], [0.88 * a, 0.012, 0.03], "#6E92CC", "sans"); for (let i = 0; i < 11 * a; i++) sp(L, [-0.4 + i * 0.08, y + 0.004 * Math.sin(T * 2 + i + j), 0.055], [0.068, 0.068, 0.05], (i + j) % 4 ? "#CFE4FF" : "#F2F8FF", "lum", undefined, M, 0.62 + 0.2 * Math.sin(T * 1.8 + i * 1.3 + j * 2) + 0.9 * on); }
  if (o.or > 0.02) { const p = pt(M, [0, -0.405, 0.1]); bille(L, p, { T, cam, doree: true, taille: 0.3 * o.or, k: o.or, halo: 0.55 + 0.4 * o.tient }); if (o.tient > 0.05) for (let i = 0; i < 7; i++) { const x = -0.36 + i * 0.12, h = 0.1; bx(L, [x * 0.55, -0.335, 0.05], [0.014, h + Math.abs(x) * 0.5, 0.014], "#FFD98A", "lum", [0, 0, -Math.atan2(x * 0.9, h)], M, 0.9 * borne(o.tient), false); } }
  void k01;
}
