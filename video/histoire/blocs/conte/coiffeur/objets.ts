/** « Mon grand-père va chez le coiffeur tous les jours » (coiffeur-papi) — les objets qui jouent : fauteuil à pompe, cape, ciseaux dorés, peigne, casque orange, mouche, balai, chat. PUR. */
import { PI, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, nuance, pq, sp, tube, type ListeO } from "./outils";
import { texCerises, texEclat } from "./toile";

export const OR = "#F0B830", ROUGE = "#D8263C", ORANGE = "#FF7A1E";
/** Repère posé en `p`, +z tourné vers `q`. */
export const vers = (p: V3, q: V3, roul = 0): M4 => { const x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], l = Math.hypot(x, y, z) || 1; return tr(null, p, [-Math.asin(y / l), Math.atan2(x, z), roul], 1, "YXZ"); };
/** Ciseaux : anneaux à l'origine, pointes vers +z (0,66 u) ; `o` = ouverture 0..1. */
export function ciseaux(L: ListeO, M: M4, o: number, e = 1): void {
  const R = tr(M, [0, 0, 0.2], undefined, e), a = 0.04 + 0.42 * o;
  for (const s of [-1, 1]) {
    const B = tr(R, [0, 0.014 * s, 0], [0, s * a, 0]); bx(L, [s * 0.018, 0, 0.23], [0.1, 0.034, 0.46], OR, "metal", undefined, B, undefined, false); bx(L, [s * 0.006, 0, 0.47], [0.062, 0.032, 0.13], "#FFD968", "metal", [0, -s * 0.16, 0], B, undefined, false);
    bx(L, [-s * 0.02, 0, -0.12], [0.062, 0.036, 0.22], OR, "metal", undefined, B, undefined, false); for (let k = 0; k < 8; k++) { const q = k * PI / 4; bx(L, [-s * 0.045 + 0.085 * Math.cos(q), 0, -0.28 + 0.085 * Math.sin(q)], [0.076, 0.04, 0.042], OR, "metal", [0, PI / 2 - q, 0], B, undefined, false); }
  }
  sp(L, [0, 0.02, 0], [0.075, 0.075, 0.075], "#FFF0B0", "metal", undefined, R);
}
/** Peigne : manche à l'origine, dents vers le bas, part vers +z. */
export function peigne(L: ListeO, M: M4, e = 1): void { const R = tr(M, [0, 0, 0], undefined, e); bx(L, [0, 0, 0.3], [0.05, 0.07, 0.62], "#3A8AD8", "lisse", undefined, R, undefined, false); for (let i = 0; i < 11; i++) bx(L, [0, -0.09, 0.1 + i * 0.045], [0.03, 0.15, 0.02], "#5AA6EA", "lisse", undefined, R, undefined, false); }
/** Casque orange. Repère de la tête : sur les oreilles ; `serre` < 1 pour le poser ailleurs. */
export function casque(L: ListeO, M: M4, e = 1): void {
  const R = tr(M, [0, 0, 0], undefined, e); for (let k = 0; k <= 8; k++) { const a = -PI / 2 + (k * PI) / 8; bx(L, [0.565 * Math.sin(a), 0.56 + 0.62 * Math.cos(a), 0], [0.27, 0.1, 0.19], k % 8 ? "#F4F0E6" : ORANGE, "lisse", [0, 0, -a], R, undefined, false); }
  for (const s of [-1, 1]) { cy(L, [s * 0.6, 0.42, 0], [0.5, 0.2, 0.5], ORANGE, "lisse", [0, 0, PI / 2], R, undefined, false); cy(L, [s * 0.5, 0.42, 0], [0.42, 0.1, 0.42], "#2A2A32", "tissu", [0, 0, PI / 2], R, undefined, false); cy(L, [s * 0.708, 0.42, 0], [0.3, 0.03, 0.3], "#FFB04A", "lisse", [0, 0, PI / 2], R, undefined, false); cy(L, [s * 0.722, 0.42, 0], [0.13, 0.02, 0.13], "#FFFFFF", "lisse", [0, 0, PI / 2], R, undefined, false); }
}
/** Casque autour du cou (repère du torse). */
export const casqueCou = (L: ListeO, T: M4): void => casque(L, tr(T, [0, 1.16, 0.36], [-1.42, 0, 0]), 0.8);
/** Mouche ; `bat` = battement des ailes. */
export function mouche(L: ListeO, p: V3, T: number, vole: boolean, e = 1): void { const M = tr(null, p, [0, 0.4, 0], e); sp(L, [0, 0, 0], [0.09, 0.08, 0.13], "#1C1C26", "lisse", undefined, M); sp(L, [0, 0.015, 0.075], [0.075, 0.07, 0.07], "#C8283A", "lisse", undefined, M); for (const s of [-1, 1]) { bx(L, [s * 0.07, 0.045, -0.02], [0.12, 0.014, 0.08], "#DDE8F4", "verre", [0, s * 0.5, s * (vole ? 0.9 * Math.sin(T * 90) : 0.25)], M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [s * 0.05, -0.045, -0.04 + i * 0.045], [0.06, 0.012, 0.012], "#1C1C26", "mat", [0, 0, s * -0.7], M, undefined, false); } }
export function eclat(L: ListeO, p: V3, cam: V3, e: number, rot = 0, op = 1): void { if (e < 0.02) return; L.p.push({ m: tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), rot], [e, e, 1]), tex: texEclat(), alpha: true, additif: true, opac: Math.round(op * 20) / 20, brut: 1.2 }); }

/** Fauteuil de barbier rouge : pompe chromée, repose-pieds (dessus à `pied`), assise (dessus à `siege`). Face vers +z. */
export function fauteuil(L: ListeO, M: M4, pied: number, siege: number): void {
  cy(L, [0, 0.03, -0.02], [0.96, 0.06, 0.96], "#C8D0D8", "metal", undefined, M, undefined, "socle"); cy(L, [0, 0.2, -0.05], [0.3, 0.3, 0.3], "#DDE4EA", "metal", undefined, M, undefined, "pompe"); bx(L, [0, pied - 0.03, 0.68], [0.96, 0.06, 0.62], "#C8D0D8", "metal", undefined, M, undefined, "repose-pieds"); for (const x of [-0.3, 0.3]) bx(L, [x, pied + 0.05, 0.38], [0.06, 0.2, 0.06], "#C8D0D8", "metal", [0.5, 0, 0], M, undefined, false); for (let i = 0; i < 5; i++) bx(L, [-0.32 + i * 0.16, pied + 0.003, 0.68], [0.05, 0.012, 0.5], "#5A626A", "mat", undefined, M, undefined, false);
  bx(L, [0, siege - 0.11, 0.02], [1.2, 0.22, 1.0], ROUGE, "cuir", undefined, M, undefined, "fauteuil"); bx(L, [0, siege - 0.12, 0.525], [1.22, 0.05, 0.03], "#F0E8D8", "metal", undefined, M, undefined, false);
  bx(L, [0, siege + 0.62, -0.44], [1.16, 1.26, 0.18], ROUGE, "cuir", [-0.03, 0, 0], M, undefined, "dossier"); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sp(L, [-0.34 + i * 0.34, siege + 0.28 + j * 0.36, -0.345], [0.06, 0.06, 0.03], nuance(ROUGE, 0.7), "cuir", undefined, M); bx(L, [0, siege + 1.27, -0.46], [1.2, 0.05, 0.2], "#DDE4EA", "metal", undefined, M, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.74, siege + 0.33, -0.02], [0.2, 0.12, 0.86], nuance(ROUGE, 0.9), "cuir", undefined, M, undefined, "~accoudoir"); bx(L, [s * 0.74, siege + 0.24, -0.02], [0.22, 0.05, 0.9], "#DDE4EA", "metal", undefined, M, undefined, false); bx(L, [s * 0.74, siege + 0.06, -0.2], [0.1, 0.34, 0.12], "#DDE4EA", "metal", undefined, M, undefined, false); }
  tube(L, [M.elements[12] + 0.35, 0.28, M.elements[14] + 0.1], [M.elements[12] + 0.98, 0.42, M.elements[14] + 0.3], 0.06, "#DDE4EA", "metal"); sp(L, [0.98, 0.42, 0.3], [0.13, 0.13, 0.13], "#2A2A32", "lisse", undefined, M);
}
/** Grande cape blanche nouée au cou d'un client ASSIS (repères du torse et du bassin). */
export function cape(L: ListeO, torse: M4, bassin: M4, vent = 0, serviette = false): void {
  const c = serviette ? "#EFE6D4" : "#E9E7E2", c2 = serviette ? "#D8263C" : "#C6D8E4", B = (p: V3, s: V3, k = c, M = torse, r?: V3) => bx(L, p, s, k, serviette ? "laine" : "tissu", r, M, undefined, false);
  B([0, 1.01, 0.01], [0.66, 0.13, 0.62], c2);
  if (serviette) { B([0, 0.86, 0.02], [1.24, 0.24, 0.7]); B([0, 0.6, 0.3], [0.86, 0.5, 0.08], c, torse, [0.02 + vent, 0, 0]); for (const y of [0.42, 0.5]) B([0, y, 0.345], [0.87, 0.045, 0.02], c2, torse, [0.02 + vent, 0, 0]); B([0, 0.6, -0.3], [0.86, 0.5, 0.08]); return; }
  B([0, 0.86, 0.02], [1.36, 0.24, 0.72]); B([0, 0.62, 0.05], [1.84, 0.36, 0.84]); B([0, 0.28, 0.1], [1.94, 0.46, 0.98]); for (const x of [-0.62, -0.31, 0, 0.31, 0.62]) B([x, 0.42, 0.565 + 0.02 * Math.abs(x)], [0.05, 0.62, 0.04], "#D6DADA", torse, [0.13, 0, x * 0.16]);
  B([0, 0.17, 0.62], [1.46, 0.2, 1.1], c, bassin, [vent * 0.6, 0, 0]); B([0, -0.16, 1.17], [1.5, 0.62, 0.1], c, bassin, [-0.06 - vent, 0, 0]); for (const s of [-1, 1]) B([s * 0.76, -0.06, 0.55], [0.1, 0.5, 1.1], c, bassin, [0, 0, s * 0.12]); B([0, -0.44, 1.18], [1.52, 0.06, 0.12], c2, bassin, [-0.06 - vent, 0, 0]);
}
/** Balai : tête au sol en `p`, manche jusqu'à la main `h`. */
export function balai(L: ListeO, p: V3, h: V3, incl = 0): void { const d: V3 = [h[0] - p[0], h[1] - p[1], h[2] - p[2]], l = Math.hypot(...d); tube(L, [p[0], p[1] + 0.2, p[2]], [p[0] + d[0] * (1 + 0.45 / l), p[1] + d[1] * (1 + 0.45 / l), p[2] + d[2] * (1 + 0.45 / l)], 0.07, "#E8C27A", "bois"); const M = tr(null, p, [0, 0.2, incl]); bx(L, [0, 0.2, 0], [0.62, 0.12, 0.18], "#3A8AD8", "bois", undefined, M, undefined, false); for (let i = 0; i < 7; i++) bx(L, [-0.27 + i * 0.09, 0.08, 0], [0.08, 0.16, 0.15], i % 2 ? "#F2D68A" : "#E2BE62", "laine", [0, 0, (i - 3) * 0.05 - incl], M, undefined, false); }
/** Chat roux endormi en boule. */
export function chat(L: ListeO, p: V3, T: number, ry = 0): void { const M = tr(null, p, [0, ry, 0]), r = 0.02 * Math.sin(T * 1.8), c = "#E89A4A", c2 = "#C8702A"; sp(L, [0, 0.2 + r / 2, 0], [0.82, 0.42 + r, 0.56], c, "laine", undefined, M); for (let i = 0; i < 3; i++) sp(L, [-0.02 + i * 0.16, 0.35 + r - 0.03 * i, 0], [0.07, 0.14, 0.42], c2, "laine", undefined, M); sp(L, [-0.34, 0.2, 0.16], [0.36, 0.32, 0.32], c, "laine", undefined, M); for (const s of [-1, 1]) { bx(L, [-0.36 + s * 0.09, 0.37, 0.14], [0.09, 0.12, 0.05], c2, "laine", [0, 0, s * -0.3 + PI / 4], M, undefined, false); bx(L, [-0.36 + s * 0.08, 0.21, 0.315], [0.08, 0.016, 0.02], "#4A2A18", "mat", undefined, M, undefined, false); } sp(L, [-0.36, 0.155, 0.32], [0.05, 0.035, 0.03], "#E8788A", "mat", undefined, M); for (let i = 0; i < 6; i++) sp(L, [0.4 - i * 0.12, 0.07, 0.24 + 0.05 * Math.sin(i)], [0.16, 0.13, 0.14], i > 4 ? "#FFF0DA" : i % 2 ? c2 : c, "laine", undefined, M); }
/** Table de cuisine et sa toile cirée à cerises. */
export function nappe(L: ListeO, p: V3, l: number, pr: number, h: number): void { bx(L, [p[0], h - 0.06, p[2]], [l, 0.12, pr], "#A8703E", "bois", undefined, null, undefined, "table"); bx(L, [p[0], h + 0.006, p[2]], [l + 0.06, 0.02, pr + 0.06], "#FFF4DE", "lisse", undefined, null, undefined, false); pq(L, [p[0], h + 0.024, p[2]], [l + 0.04, pr + 0.04], texCerises(), { r: [-PI / 2, 0, 0], rug: 0.45 }); pq(L, [p[0], h - 0.16, p[2] + pr / 2 + 0.045], [l + 0.06, 0.36], texCerises(), { rug: 0.5 }); bx(L, [p[0], h - 0.16, p[2] + pr / 2 + 0.025], [l + 0.06, 0.37, 0.03], "#FFF4DE", "tissu", undefined, null, undefined, false); for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [p[0] + x * (l / 2 - 0.12), (h - 0.12) / 2, p[2] + z * (pr / 2 - 0.12)], [0.14, h - 0.12, 0.14], "#8A5A34", "bois", undefined, null, undefined, "pied de table"); }
