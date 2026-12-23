/** « Le nuage à louer » — définition du monde : lieu, gens, billes, effets, lumière. Le nuage et l'eau ont ici une version en boules (croquis) ; `VIF` les
 *  retire pour le vrai rendu, où NuageVif.tsx et Averse.tsx les dessinent pour de bon. */
import { alea, k01, tr, type V3 } from "../fleurs/poses";
import { poussiere } from "../atelier/decors";
import { cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { acteurs, laisseA, nuageA, sujets } from "./acteurs";
import { averse } from "./deluge";
import { BILLES, E, H, LINA5, SOLEIL, type Donnees } from "./histoire";
import { decor, lumiere } from "./lieux";
import { nuageEnBoules } from "./nuage";
import { texArc } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const DECOR = { l: null as ListeO | null };
const fixe = (): ListeO => DECOR.l ?? (DECOR.l = decor());
/** billes, poussière d'or, arc-en-ciel, éternuement */
function vie(d: Donnees, T: number, cam: Cam): ListeO {
  const L = liste(), e = E(d), p = H.seg(d, T), w = p[1] === "7";
  const C = ["#E3182B", "#2E9AE0", "#FFC93A", "#4FB862", "#B06AE8", "#FFFFFF"]; for (let i = 0; i < 6; i++) { const r = i < 2 ? 0.5 * k01((T * 0.55 + i * 0.5) % 1, 0, 0.9) * (T < e.tourne + 0.35 ? 1 : 0) : 0; sp(L, [BILLES[0] + 0.3 * (alea(i * 3) - 0.5) + r * 0.5 * (i ? 1 : -1), 0.09, BILLES[2] + 0.34 * (alea(i * 7) - 0.5) + r * 0.3], [0.1, 0.1, 0.1], C[i], "lisse"); }
  if (p !== "s6p1") poussiere(L, T, { c: [0.2, 2.3, -1.5], s: [6, 3.4, 7] }, 34, "#FFE6B4", 1.0);
  if (w) pq(L, [0, 0, 0], [5.4, 2.7], texArc(), { M: tr(null, [LINA5[0] + 0.2, 2.35, -6.2]), alpha: true, brut: 0.95, opac: Math.round(14 * k01(T, e.c("s7p1") + 0.1, e.c("s7p1") + 0.9)) / 20 });
  if (w && T > e.atchoum && T < e.atchoum + 0.7) for (let i = 0; i < 16; i++) { const u = T - e.atchoum, a = (alea(i) - 0.5) * 1.5, v = 1.6 + 1.6 * alea(i * 3), r = 0.022 + 0.02 * alea(i * 5); sp(L, [LINA5[0] + 0.01 + Math.sin(a) * v * u, 1.24 + (0.35 + 0.9 * (alea(i * 7) - 0.3)) * u - 3 * u * u, 1.78 + 0.7 * v * u * 0.6], [r, r, r], "#DDF0FF", "verre"); }
  void cam; return L;
}
export const VIF: DefMonde<Donnees> = { acteurs, sujets, lieu: () => "rue", fixe, lumiere, effets: vie };
export const DEF: DefMonde<Donnees> = { ...VIF, effets: (d, T, cam) => {
  const L = vie(d, T, cam); nuageEnBoules(L, nuageA(d, T)); const P = laisseA(d, T); for (let i = 1; i < P.length; i++) tube(L, P[i - 1], P[i], 0.045, "#EE1C30");
  const a = averse(d, T, cam); for (const b of [...a.grosses, ...a.petites]) sp(L, b.p, [2 * b.s[0], 2 * b.s[1], 2 * b.s[2]], "#8FC4F0", "lisse"); for (const c of a.couronnes) for (let i = 0; i < 9; i++) sp(L, [c.p[0] + c.r * Math.sin(i * 0.7), c.p[1] + c.h * 0.6, c.p[2] + c.r * Math.cos(i * 0.7)], [0.05, c.h, 0.05], "#CFE8FF", "lisse"); for (const c of a.flaques) cy(L, [c.p[0], c.p[1] - 0.02, c.p[2]], [2 * c.r, 0.02, 2 * c.r * c.h], "#9AB8D8", "lisse", [0, c.ry, 0], null, undefined, false);
  return L;
} };
void SOLEIL;
