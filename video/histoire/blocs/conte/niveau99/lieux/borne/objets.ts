/** Lieu « borne » : objets et effets. PUR. Le chien, le banc qui craque, le petit ciré « MINUS », l'onde dans les pavés, la fissure et sa lumière, le verre de la bille. Aucun rouge, aucun or. */
import { eclats, nuance, poussiere, repere } from "../../../atelier/decors";
import { bx, cy, pq, repereEcran, sp, tube, type ListeO } from "../../../atelier/dessin";
import { texHalo } from "../../../atelier/toile";
import { ASSISE } from "../../../atelier/decors";
import { PI, alea, borne, k01, lisse, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { paume, type Cam3, type SqP } from "../../commun";
import { BANC, CADRAN, H_COURS, H_MUR, N_COURS, Z_MUR, xFissure } from "./decor";
import { TROU, texCadran, texLame, texMinus, texVerre } from "./toile";

const c10 = (x: number) => Math.round(borne(x) * 10) / 10;

// ------------------------------------------------------------------ Le cadran
/** Ce qu'affiche le cadran : `f` = force 0..1, par paliers. */
export function cadran(L: ListeO, txt: string, f: number): void { pq(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.012], [0.93, 0.93], texCadran(txt, f), { alpha: true, brut: 1.05 }); }

// ------------------------------------------------------------------ Le chien et sa laisse
/** Chien assis (origine au sol, museau vers +z) : crème et brun, collier bleu. `tete` = [lacet, tangage], `queue` = agitation. Renvoie le repère de la tête. */
export function chien(L: ListeO, M: M4, T: number, tete: [number, number] = [0, 0], queue = 1, assis = 1, ph = 0): M4 {
  if (assis < 0.5) { // il trotte : corps à plat, quatre pattes
    const P = "#EFE3CC", B = "#9A6E48", N = "#2A2024", X = (p: V3, s: V3, c = P, r?: V3, R: M4 = M) => bx(L, p, s, c, "laine", r, R, undefined, false), y = 0.03 * Math.abs(Math.sin(ph));
    X([0, 0.5 + y, -0.05], [0.42, 0.4, 0.86]); X([0.02, 0.6 + y, -0.15], [0.44, 0.24, 0.44], B); for (const s of [-1, 1]) for (const z of [-0.34, 0.26]) { const R = tr(M, [s * 0.14, 0.38, z], [0.6 * Math.sin(ph + (s * z > 0 ? 0 : PI)), 0, 0]); X([0, -0.18, 0], [0.13, 0.38, 0.14], P, undefined, R); }
    X([0, 0.74 + y, -0.5], [0.11, 0.4, 0.11], B, [-0.5, 0, 0.3 * Math.sin(T * 12)]); bx(L, [0, 0.74 + y, 0.36], [0.36, 0.09, 0.34], "#3A78C8", "cuir", [0.5, 0, 0], M, undefined, false);
    const H = tr(M, [0, 0.82 + y, 0.42], [tete[1] * 0.4, tete[0] * 0.4, 0], 1, "YXZ"); X([0, 0.2, 0.02], [0.46, 0.42, 0.42], P, undefined, H); X([0.12, 0.28, 0.02], [0.24, 0.28, 0.44], B, undefined, H); X([0, 0.12, 0.3], [0.26, 0.2, 0.26], "#FBF6EA", undefined, H); bx(L, [0, 0.19, 0.44], [0.11, 0.08, 0.05], N, "lisse", undefined, H, undefined, false);
    for (const s of [-1, 1]) { bx(L, [s * 0.12, 0.27, 0.235], [0.07, 0.1, 0.02], N, "lisse", undefined, H, undefined, false); X([s * 0.26, 0.24, -0.02], [0.08, 0.32, 0.2], s > 0 ? B : nuance(P, 0.9), [0, 0, s * 0.2], H); }
    return H;
  }
  const P = "#EFE3CC", B = "#9A6E48", N = "#2A2024", X = (p: V3, s: V3, c = P, r?: V3, R: M4 = M) => bx(L, p, s, c, "laine", r, R, undefined, false);
  X([0, 0.26, -0.2], [0.5, 0.42, 0.5]); X([0, 0.52, 0.0], [0.42, 0.66, 0.4], P, [-0.28, 0, 0]); X([0.03, 0.62, -0.1], [0.44, 0.4, 0.32], B, [-0.28, 0, 0]);
  for (const s of [-1, 1]) { X([s * 0.13, 0.24, 0.2], [0.14, 0.48, 0.15]); X([s * 0.13, 0.04, 0.27], [0.16, 0.08, 0.22]); X([s * 0.26, 0.1, 0.0], [0.16, 0.18, 0.44]); }
  X([0, 0.16, -0.5], [0.11, 0.11, 0.44], B, [0.5, 0.6 * Math.sin(T * 11) * queue, 0]);
  bx(L, [0, 0.8, 0.08], [0.38, 0.09, 0.36], "#3A78C8", "cuir", [0.1, 0, 0], M, undefined, false);
  const H = tr(M, [0, 0.88, 0.1], [tete[1], tete[0], 0.05 * Math.sin(T * 1.3)], 1, "YXZ");
  X([0, 0.2, 0.02], [0.46, 0.42, 0.42], P, undefined, H); X([0.12, 0.28, 0.02], [0.24, 0.28, 0.44], B, undefined, H); X([0, 0.12, 0.3], [0.26, 0.2, 0.26], "#FBF6EA", undefined, H); bx(L, [0, 0.19, 0.44], [0.11, 0.08, 0.05], N, "lisse", undefined, H, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.12, 0.27, 0.235], [0.07, 0.1, 0.02], N, "lisse", undefined, H, undefined, false); X([s * 0.26, 0.24, -0.02], [0.08, 0.32, 0.2], s > 0 ? B : nuance(P, 0.9), [0, 0, s * 0.2], H); }
  return H;
}
export const collier = (M: M4): V3 => pt(M, [0, 0.8, 0.22]);
export function laisse(L: ListeO, a: V3, b: V3): void { const n = 6; let p = a; for (let i = 1; i <= n; i++) { const u = i / n, q: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.1 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; tube(L, p, q, 0.035, "#3A78C8", "cuir"); p = q; } }

// ------------------------------------------------------------------ Le banc
/** Banc de la place, près de la Borne ; `k` 0..1 : il craque (le dossier et l'assise cèdent du côté de la Borne). */
export function bancBorne(L: ListeO, k = 0): void {
  const M = repere(BANC.p, BANC.ry), l = BANC.l, h = ASSISE(), B = (p: V3, s: V3, c: string, r?: V3, nom: string | false = false, m: "bois" | "metal" = "bois") => bx(L, p, s, c, m, r, M, undefined, nom);
  for (const s of [-1, 1]) { B([s * l * 0.42, h / 2, 0], [0.1, h, 0.62], "#5C7086", undefined, "banc", "metal"); B([s * l * 0.42, h + 0.42, -0.3], [0.1, 0.84, 0.1], "#5C7086", [-0.1, 0, 0], false, "metal"); }
  // côté +x local = côté de la Borne (le banc nous tourne le dos)
  const casse = (y: number, z: number, ep: V3, g: number) => { if (k <= 0) { B([0, y, z], [l, ep[1], ep[2]], g % 2 ? "#9C7E62" : "#A88A6C", undefined, g ? false : "banc"); return; } const a = 0.5 * k * (0.7 + 0.5 * alea(g)); B([-l * 0.2, y - 0.06 * k, z], [l * 0.6, ep[1], ep[2]], g % 2 ? "#9C7E62" : "#A88A6C", [0, 0, -0.06 * k]); B([l * 0.3 - 0.05 * k, y - l * 0.2 * Math.sin(a), z + 0.05 * k * (g - 2)], [l * 0.4, ep[1], ep[2]], g % 2 ? "#A88A6C" : "#9C7E62", [0, 0.1 * k * (g - 1), -a]); };
  for (let i = 0; i < 3; i++) casse(h, -0.18 + i * 0.2, [0, 0.07, 0.17], i); for (let i = 0; i < 2; i++) casse(h + 0.36 + i * 0.26, -0.34 - i * 0.03, [0, 0.2, 0.06], i + 3);
}

// ------------------------------------------------------------------ Le petit ciré
/** Le ciré jaune citron, tenu par le col dans la main droite d'Elio, l'étiquette vers nous. `k` = le mot « MINUS » s'efface (0..1). */
export function cire(L: ListeO, sq: SqP, T: number, k: number, court = 0, versNous = 0): void {
  const m = pt(paume(sq, "d"), [0, -0.02, 0]), s = 0.92, M = tr(null, [m[0], m[1], m[2] + 0.05], [0.05 * Math.sin(T * 2.3) + 0.35 * court, versNous, 0.05 * Math.sin(T * 1.9) + 0.4 * court * Math.sin(T * 8)], s, "YXZ"), J = "#FFE617", D = "#EBCF0A";
  const X = (p: V3, t: V3, c = J, r?: V3) => bx(L, p, t, c, "lisse", r, M, undefined, false);
  X([0, -0.5, 0], [0.74, 0.74, 0.22]); X([0, -0.84, 0], [0.82, 0.12, 0.25], D); X([0, -0.1, -0.03], [0.4, 0.18, 0.26], D); X([0, 0.0, -0.05], [0.3, 0.1, 0.2]);
  for (const q of [-1, 1]) { X([q * 0.47, -0.4, 0], [0.22, 0.56, 0.2], J, [0, 0, q * 0.22 + 0.06 * Math.sin(T * 2.6 + q)]); X([q * 0.53, -0.66, 0], [0.24, 0.08, 0.22], D, [0, 0, q * 0.22]); }
  for (let i = 0; i < 2; i++) cy(L, [0.3, -0.24 - i * 0.46, 0.115], [0.06, 0.02, 0.06], "#F4F8FF", "lisse", [PI / 2, 0, 0], M, undefined, false);
  bx(L, [-0.03, -0.46, 0.115], [0.6, 0.27, 0.02], "#FBFBF6", "tissu", undefined, M, undefined, false); pq(L, [-0.03, -0.46, 0.13], [0.6, 0.25], texMinus(k), { M, brut: 0.96 });
  for (let i = 0; i < 5; i++) { const v = (T * 1.5 + i / 5) % 1; sp(L, pt(M, [-0.34 + i * 0.17, -0.92 - 0.9 * v * v, 0.05]), [0.035, 0.06, 0.035], "#CFE6FA", "lisse"); }
}

// ------------------------------------------------------------------ L'onde, la fissure, la poussière, la lumière
/** L'onde court dans les pavés : des pierres se soulèvent en anneau autour de `c`, puis retombent. `dur` = temps pour atteindre le mur. */
export function ondePaves(L: ListeO, c: V3, T: number, t0: number, dur: number): void {
  const u = (T - t0) / dur; if (u <= 0 || u > 1.5) return; const R = 15.4;
  for (let i = 0; i < 150; i++) {
    const a = PI + (alea(i * 3) - 0.5) * (i % 3 ? 1.1 : 5.6), r = 0.7 + (i % 3 ? R : 6) * alea(i * 7), v = u - r / R; if (v < 0 || v > 0.34) continue;
    const h = Math.sin((PI * v) / 0.34) * (0.5 + 0.35 * alea(i)) * (1 - 0.3 * (r / R)), e = 0.34 + 0.22 * alea(i * 5), x = c[0] + Math.sin(a) * r - 0.06 * r, z = c[2] + Math.cos(a) * r; if (z < Z_MUR + 1 || Math.hypot(x, z) < 1.9) continue;
    bx(L, [x, h - 0.08, z], [e, 0.22, e], ["#B7B4AC", "#A7A8A6", "#C9C7C0"][i % 3], "pierre", [0.6 * h * Math.cos(i), i, 0.6 * h * Math.sin(i)], null, undefined, false);
  }
}
/** Bouffées de poussière claires, tournées vers la caméra. */
function bouffee(L: ListeO, p: V3, cam: V3, r: number, o: number, c = 0.86): void { if (o < 0.04) return; pq(L, p, [2 * r, 2 * r], texHalo(), { r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], alpha: true, opac: c10(o), brut: c }); }
export function poussieres(L: ListeO, c: V3, T: number, q: { onde: number; craque: number }, cam: V3): void {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, u = T - q.onde - 0.02 * (i % 3); if (u < 0 || u > 1.1) continue; const r = 0.4 + 2.9 * (1 - Math.exp(-u * 3.4)); bouffee(L, [c[0] + Math.sin(a) * r, 0.16 + 0.35 * u, c[2] + Math.cos(a) * r], cam, 0.3 + 0.8 * u, 0.42 * (1 - u / 1.1)); }
  const v = T - q.craque; if (v < 0.04) return;
  for (let i = 0; i < 22; i++) { const h = (H_MUR * i) / 22, u = v - 0.04 - (0.3 * i) / 22; if (u < 0) continue; const s = i % 2 ? 1 : -1; bouffee(L, [xFissure(h) + s * (0.3 + 1.5 * (1 - Math.exp(-u * 1.6))), h * (1 - 0.06 * u) + 0.3, Z_MUR + 1.2 + 0.9 * (1 - Math.exp(-u * 2))], cam, 0.7 + 1.1 * (1 - Math.exp(-u * 1.8)), 0.5 * k01(u, 0, 0.12) * Math.exp(-u / 1.5)); }
  for (let i = 0; i < 9; i++) { const u = v - 0.7 - 0.05 * i; if (u < 0) continue; bouffee(L, [0.4 + 3.6 * alea(i * 3), 0.4 + 0.5 * u, Z_MUR + 1.6 + 1.7 * (1 - Math.exp(-u * 2)) * alea(i * 5)], cam, 0.9 + 1.4 * (1 - Math.exp(-u * 1.6)), 0.55 * k01(u, 0, 0.15) * Math.exp(-u / 1.7)); }
}
/** Des éclats de pierre jaillissent de la fissure, à mesure qu'elle monte ; puis les blocs du pan qui glisse tombent au pied du mur. */
export function morceaux(L: ListeO, T: number, craque: number): void {
  for (let i = 0; i < 6; i++) eclats(L, T, craque + 0.02 + 0.05 * i, [xFissure(1 + i * 2.2), 1 + i * 2.2, Z_MUR + 0.9], { n: 12, v: 4.2, dir: [i % 2 ? 0.4 : -0.4, 0.4, 0.9], c: ["#A9A59C", "#9E9C98", "#C4BFB2"], k: "pierre", e: 0.26, sol: 0.02, g: 40 + i * 31 });
}
/** La lumière du soir qui passe par la fissure : ouverture brillante, lames vers nous, poussière qui danse dedans. `o` 0..1 = ouverture, `f` = hauteur atteinte. */
export function lumiereFissure(L: ListeO, T: number, f: number, o: number, cam: V3): void {
  if (o < 0.02) return; const y1 = f * H_MUR;
  for (let j = 0; j < N_COURS; j++) { const y = (j + 0.5) * H_COURS; if (y > y1) break; const w = o * (0.08 + 0.042 * y); if (w < 0.03) continue; const xa = xFissure(y - H_COURS / 2), xb = xFissure(y + H_COURS / 2); bx(L, [(xa + xb) / 2 + w * 0.1, y, Z_MUR - 0.72], [w + Math.abs(xb - xa) + 0.1, H_COURS + 0.02, 0.06], "#FFE4D2", "lum", undefined, null, 1.35 * o, false); }
  for (const [y, l, dx, dz, a] of [[10.6, 1.9, 1.6, 9.5, 0.5], [7.4, 1.5, 0.4, 8.6, 0.6], [4.6, 1.2, -0.9, 7.0, 0.55], [2.2, 0.9, -0.2, 4.6, 0.5]] as const) { // lames : de la fissure au sol, vers la caméra
    if (y > y1) continue; const A: V3 = [xFissure(y), y, Z_MUR + 0.85], B: V3 = [A[0] + dx, 0.1, A[2] + dz], m: V3 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], d = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const ay = Math.atan2(cam[0] - m[0], cam[2] - m[2]); L.p.push({ m: tr(null, m, [-Math.atan2(dz, y), 0, Math.atan2(dx, y) + 0 * ay], [l * (0.8 + 0.5 * o), d, 1], "YXZ"), tex: texLame(), alpha: true, additif: true, opac: c10(a * o * (0.92 + 0.08 * Math.sin(T * 1.7 + y))), brut: 0.9 });
  }
  poussiere(L, T, { c: [0.8, 4.6, Z_MUR + 5], s: [6, 9, 9] }, Math.round(70 * o), "#FFE6D6", 1.2);
}
/** Le banc, le pavé, la pierre : petits éclats de bois quand il craque. */
export const echardes = (L: ListeO, T: number, t0: number): void => eclats(L, T, t0, [BANC.p[0] - 0.8, 0.9, BANC.p[2] + 0.2], { n: 16, v: 3.0, dir: [-0.2, 0.8, 0.5], c: ["#A88A6C", "#9C7E62", "#C4A888"], k: "bois", e: 0.17, sol: 0.02, g: 7 });

// ------------------------------------------------------------------ Le verre de la bille
/** On est DANS la bille : son bord, et la place floue autour. `d` = diamètre du rond clair (en largeurs d'image 9:16, 1 = toute la largeur du Short), `x`, `y` = son centre à l'écran (0..1). */
export function verre(L: ListeO, cam: Cam3, d: number, x: number, y: number, fond: [string, string, string]): void {
  L.p.push({ m: repereEcran(cam, 1.2, x, y, d / (2 * TROU), 1), tex: texVerre(fond), alpha: true, brut: 0.95, dessus: true });
}
void lisse;
