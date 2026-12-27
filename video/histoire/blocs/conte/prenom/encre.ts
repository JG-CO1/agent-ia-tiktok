/**
 * LE DERNIER PRÉNOM — le trait et l'eau. PUR.
 *  contour(L, de, cam)  contour noir net autour de tout ce que contient `de` : une coque retournée, un peu plus grande, d'épaisseur constante à l'écran
 *  miroir(L, de)        la copie renversée sous le sol mouillé (famille « mouille » : on la voit à travers) ; à appeler avec les personnages et les néons
 */
import * as THREE from "three";
import type { ListeO } from "../atelier/dessin";
import { borne, type V3 } from "../fleurs/poses";

type Cam3 = { pos: V3; look: V3; fov: number };
const V = new THREE.Vector3();
export function contour(L: ListeO, de: ListeO, cam: Cam3, o: { k?: number; c?: string; mini?: number } = {}): void {
  const f = 2 * Math.tan((cam.fov * Math.PI) / 360) * 0.0031 * (o.k ?? 1), c = o.c ?? "#05070F";
  for (const g of ["b", "c", "s"] as const) for (const x of de[g]) {
    if (x.k === "lum" || x.k === "verre" || x.k === "encre") continue;
    const e = x.m.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]); if (Math.max(sx, sy, sz) < (o.mini ?? 0.2)) continue;
    const d = Math.hypot(e[12] - cam.pos[0], e[13] - cam.pos[1], e[14] - cam.pos[2]), w = 2 * borne(f * d, 0.004, 0.07);
    L[g].push({ m: x.m.clone().scale(V.set((sx + w) / Math.max(sx, 1e-3), (sy + w) / Math.max(sy, 1e-3), (sz + w) / Math.max(sz, 1e-3))), c, k: "encre", nom: false });
  }
}
const S = new THREE.Matrix4().makeScale(1, -1, 1);
/** Boîtes, cylindres et sphères sont les mêmes à l'envers : on retourne aussi leur repère, l'orientation des faces reste juste. */
export function miroir(L: ListeO, de: ListeO, o: { lum?: number; seulLum?: boolean; haut?: number; sol?: number } = {}): void {
  const y2 = 2 * (o.sol ?? 0);
  for (const g of ["b", "c", "s"] as const) for (const x of de[g]) {
    if (x.k === "encre" || x.k === "mouille" || x.k === "verre" || (o.seulLum && x.k !== "lum")) continue; const y = x.m.elements[13]; if (y > (o.haut ?? 60) || y < y2 / 2 - 0.05) continue;
    const m = S.clone().multiply(x.m).multiply(S); m.elements[13] += y2; L[g].push({ ...x, m, k: x.k === "lum" ? "lum" : "sans", lum: x.k === "lum" ? (x.lum ?? 1.6) * (o.lum ?? 0.9) : undefined, nom: false });
  }
  if (!o.seulLum) for (const q of de.p) { const m = S.clone().multiply(q.m).multiply(S); m.elements[13] += y2; L.p.push({ ...q, m }); }
}
