/** « Le bus » (bus) — parties mobiles du véhicule : phares, girouette, essuie-glaces, buée, porte en accordéon. PUR. */
import { bx, cy, pq, type ListeO } from "../atelier/dessin";
import { N, PI, op, tr, type M4 } from "./outils";
import { JAUNE, PORTE, W, texteGir } from "./bus";
import { texBuee, texHaloChaud } from "./toile";

export function porteBus(L: ListeO, M: M4 | null, k: number): void {
  // deux vantaux de 0,9 qui se plient vers l'intérieur contre les montants
  const [z0, z1] = PORTE, l = (z1 - z0) / 2;
  for (const s of [-1, 1]) {
    const q = tr(M, [W - 0.09, 1.38, s < 0 ? z0 + 0.03 : z1 - 0.03], [0, s * k * 1.42, 0]), c = -s * (l / 2 - 0.02);
    bx(L, [0, 0, c], [0.05, 3.7, l - 0.05], "#4A5E96", "verre", undefined, q, undefined, k > 0.03 ? N : "porte");
    for (const e of [-1, 1]) { bx(L, [0, 0, c + e * (l / 2 - 0.07)], [0.09, 3.8, 0.09], JAUNE, "lisse", undefined, q, undefined, N); bx(L, [0, e * 1.86, c], [0.09, 0.1, l - 0.06], JAUNE, "lisse", undefined, q, undefined, N); }
    bx(L, [0, -0.5, c], [0.085, 0.1, l - 0.06], JAUNE, "lisse", undefined, q, undefined, N);
  }
}
export function avant(L: ListeO, M: M4 | null, o: { ph: number; gir: "chez" | "sans" | "coucou"; buee: number; trou: number; ess: number }): void {
  pq(L, [0, 3.84, -0.012], [4.7, 0.67], texteGir(o.gir), { r: [0, PI, 0], M, brut: 1.15 });
  for (const s of [-1, 1]) {
    cy(L, [s * 1.78, 0.36, -0.05], [0.66, 0.08, 0.66], "#FFE7A6", "lum", [PI / 2, 0, 0], M, 0.5 + 0.75 * o.ph, N);
    const p = tr(M, [s * 1.1, 1.2, -0.03], [0, 0, s * (0.15 + o.ess)]); bx(L, [0, 0.86, -0.02], [0.06, 1.72, 0.05], "#1A1D27", "mat", undefined, p, undefined, N);
  }
  if (o.buee > 0.02) pq(L, [0, 2.2, 0.02], [4.7, 2.16], texBuee(o.trou), { r: [0, PI, 0], M, alpha: true, opac: op(o.buee), brut: 0.55 });
}
/** Halos des phares, tournés vers la caméra (effet : jamais solide). */
export function halos(L: ListeO, M: M4 | null, f: number, r = 2.0): void { if (f > 0.03) for (const s of [-1, 1]) pq(L, [s * 1.78, 0.36, -0.16], [r, r], texHaloChaud(), { r: [0, PI, 0], M, additif: true, opac: op(f) }); }
