/**
 * « Règle n°19 » (rires) — briques de dessin (celles de « maisons ») et L'OBJET CENTRAL : le LIVRE de papi (couverture jaune usée, « 100 BLAGUES »,
 * une moustache dessinée), fermé ou ouvert ; le SOUFFLE DE LUMIÈRE qui sort de la bouche de ceux qui rient (halo, rayons, grelots de lumière).
 */
import { bx, face, pq, sp, type ListeO } from "../maisons/objets";
import type { Act, Livre } from "./histoire";
import { boucheDe } from "./histoire";
import { al, type V3 } from "./monde";
import { PI, tr } from "./poses";
import { texHaloChaud, texLivre, texLivreDos, texPage } from "./toile";

export { Ciel, Dessin, EnvCiel, bx, cy, face, liste, pq, repereEcran, sp, tache, tube, type Fam, type ListeO, type SpecCiel } from "../maisons/objets";

export const L_LIV = 0.56;
export const H_LIV = 0.74;
/** Le livre : repère centré sur la tranche, couverture vers +z (vers celui qui regarde le lecteur) ; ouvert, le titre est à droite pour nous. */
export function livre(L: ListeO, q: Livre): void {
  const M = tr(q.M, [0, 0, 0], undefined, q.s);
  if (q.ouvert < 0.5) {
    bx(L, [0, 0, 0], [L_LIV, H_LIV, 0.1], "#F4B80C", "mat", undefined, M);
    bx(L, [0.02, 0, 0], [L_LIV, H_LIV - 0.05, 0.075], "#FFF3D0", "mat", undefined, M);
    pq(L, [0, 0, 0.056], [L_LIV, H_LIV], texLivre(), { M, rug: 0.8 });
    pq(L, [0, 0, -0.056], [L_LIV, H_LIV], texLivreDos(), { M, r: [0, PI, 0], rug: 0.8 });
    return;
  }
  bx(L, [0, 0, 0.02], [0.08, H_LIV, 0.06], "#E0A008", "mat", undefined, M);
  for (const s of [1, -1]) {
    // +x : première de couverture ; -x : quatrième
    const A = tr(M, [0, 0, 0], [0, s * 0.3, 0]);
    bx(L, [s * (L_LIV / 2 + 0.02), 0, 0], [L_LIV, H_LIV, 0.04], "#F4B80C", "mat", undefined, A);
    bx(L, [s * (L_LIV / 2 + 0.01), 0, -0.045], [L_LIV - 0.05, H_LIV - 0.06, 0.05], "#FFF3D0", "mat", undefined, A);
    pq(L, [s * (L_LIV / 2 + 0.02), 0, 0.027], [L_LIV, H_LIV], s > 0 ? texLivre() : texLivreDos(), { M: A, rug: 0.8 });
    pq(L, [s * (L_LIV / 2 + 0.01), 0, -0.074], [L_LIV - 0.05, H_LIV - 0.06], texPage(s), { M: A, r: [0, PI, 0], rug: 0.9 });
  }
}

/** Le souffle de lumière d'un rire : halo devant la bouche, grains d'or qui s'envolent (positions = fonction de l'image). */
export function souffle(L: ListeO, a: Act, T: number, cam: V3): void {
  if (a.lux < 0.06) return;
  const k = Math.min(1.7, a.lux);
  const b = boucheDe(a, 0.62);
  const ar = boucheDe(a, -0.75);
  const dc = Math.hypot(cam[0] - b[0], cam[1] - b[1], cam[2] - b[2]);
  // de près, le halo est DERRIÈRE la tête (une aura) : il ne voile jamais le visage ; de loin, il est devant la bouche
  const e = Math.max(0.55, a.ech);
  if (dc < 13) face(L, [ar[0], ar[1] + 0.15 * e, ar[2]], (a.pale ? 3.6 : 4.6) * (0.65 + 0.35 * Math.min(1.2, k)) * e, (a.pale ? 0.75 : 0.6) * Math.min(1.1, k), cam, texHaloChaud());
  else face(L, b, (a.pale ? 1.4 : 2.2) * e, 0.6 * Math.min(1, k), cam, texHaloChaud());
  const n = Math.round((a.pale ? 6 : 16) * Math.min(1.4, k));
  const dir = boucheDe(a, 1.62);
  const D: V3 = [dir[0] - b[0], dir[1] - b[1], dir[2] - b[2]];
  for (let i = 0; i < n; i++) {
    const g = i * 7.7 + a.v * 3.1;
    const u = (((T * (0.55 + 0.4 * al(g)) + al(g * 1.7)) % 1) + 1) % 1;
    if (dc < 6 && u < 0.35) continue; // de près, aucun grain collé au visage
    const l = u * (a.pale ? 1.0 : 2.3) * Math.max(0.7, a.ech);
    const ec = (al(g * 2.3) - 0.5) * 1.7 * u;
    const p: V3 = [b[0] + D[0] * l + D[2] * ec, b[1] + D[1] * l * 0.4 + l * 0.35 + (al(g * 3.3) - 0.35) * u * 0.9, b[2] + D[2] * l - D[0] * ec];
    if (Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]) < 1.6) continue;
    const s = (0.035 + 0.05 * al(g * 5.1)) * (1 - 0.6 * u);
    sp(L, p, [s, s, s], a.pale ? "#FF9A3C" : "#FFC63E", "lum", [u * 3, i, 0], null, (a.pale ? 1.4 : 2.4) * (1 - u * 0.8));
  }
}
