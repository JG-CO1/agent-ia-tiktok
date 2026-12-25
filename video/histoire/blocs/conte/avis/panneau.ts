/** Humour-avis — LA STAR : le panneau de cinq étoiles, sur son ressort, au-dessus de chaque tête. Une seule fonction pour tout le monde (gens, chien, escargot, grille-pain). PUR. */
import { PI, alea, borne, mel, pt, tr, type V3 } from "./histoire";
import type { M4 } from "../fleurs/poses";
import { POLICE, texture } from "../atelier/toile";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { CREME, OR, PRUNE } from "./styles";
import { texBandeau, texEtoile, texGrande, texHalo, texNote } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
const N = false as const;
/** Repère tourné vers la caméra (lacet, et un peu de tangage si elle est haute), penché de `pen`. */
export const versCam = (p: V3, cam: Cam, pen = 0, k = 1): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2], l = Math.hypot(dx, dz); return tr(null, p, [-borne(Math.atan2(dy, l), -0.5, 0.5) * 0.7, Math.atan2(dx, dz), pen], k, "YXZ"); };
export type OP = { /** taille */ k?: number; pen?: number; /** bandeau d'avis (1 ou 2 lignes) */ avis?: string[]; /** couleurs du bandeau : fond, encre */ ca?: [string, string]; /** déroulement du bandeau 0..1 */ ouv?: number; /** force de la lumière */ lum?: number; /** les étoiles sont parties (0..1) */ vide?: number; /** compression du ressort : décalage vertical */ ressort?: number; /** décalage du panneau par rapport au crâne */ dx?: number; dy?: number; /** halo */ halo?: number };
/** Largeur 1,5 u, hauteur 0,92 u (× k). `tete` = sommet du crâne ; le panneau est posé dessus par son ressort. */
export function panneau(L: ListeO, tete: V3, cam: Cam, n: number, T: number, g = 0, o: OP = {}): M4 {
  const k = o.k ?? 1, r = o.ressort ?? 0, bas: V3 = [tete[0] + (o.dx ?? 0) + 0.02 * k * Math.sin(T * 1.9 + g), tete[1] + (0.24 + r) * k + (o.dy ?? 0) + 0.018 * k * Math.sin(T * 2.7 + g), tete[2]], M = versCam(bas, cam, (o.pen ?? 0) + 0.022 * Math.sin(T * 2.2 + g), k);
  const B = (p: V3, s: V3, c: string, f: Fam = "lisse", l?: number, ry?: V3) => bx(L, p, s, c, f, ry, M, l, N);
  // le ressort, du crâne au panneau
  const nb = 5; for (let i = 0; i < nb; i++) { const u = (i + 0.5) / nb; cy(L, [mel(tete[0], bas[0], u), mel(tete[1] - 0.03, bas[1], u), mel(tete[2], bas[2], u)], [(0.2 + 0.03 * (i % 2)) * k, 0.032 * k, (0.2 + 0.03 * (i % 2)) * k], i % 2 ? "#D8DEE8" : "#AEB8C8", "metal", [0.16 * (i % 2 ? 1 : -1), 0, 0.12 * (i % 2 ? -1 : 1)], null, undefined, N); }
  cy(L, [0, 0.02, 0], [0.34, 0.06, 0.24], OR, "metal", undefined, M, undefined, N);
  // la planche et son cadre
  B([0, 0.49, -0.01], [1.46, 0.86, 0.13], PRUNE); for (const s of [-1, 1]) { B([s * 0.735, 0.49, 0], [0.075, 0.96, 0.2], OR, "metal"); B([0, 0.49 + s * 0.445, 0], [1.54, 0.075, 0.2], OR, "metal"); for (const y of [-1, 1]) sp(L, [s * 0.735, 0.49 + y * 0.445, 0.02], [0.15, 0.15, 0.22], "#FFD96A", "metal", undefined, M); }
  // cinq étoiles : une ampoule derrière une étoile de verre
  const vide = o.vide ?? 0, lu = o.lum ?? 1;
  for (let i = 0; i < 5; i++) {
    const x = -0.54 + i * 0.27, f = borne(n - i, 0, 1), q = Math.round(f * 10); if (vide > 0.5) { cy(L, [x, 0.67, 0.07], [0.13, 0.05, 0.13], "#1E0E2C", "mat", [PI / 2, 0, 0], M, undefined, N); continue; }
    pq(L, [x, 0.67, 0.075], [0.275, 0.275], texEtoile(q), { M, alpha: true, brut: q ? 0.98 * lu : undefined, rug: 0.4 }); if (q >= 5) { sp(L, [x, 0.665, 0.082], [0.085, 0.085, 0.05], "#FFFBE0", "lum", undefined, M, 1.5 * lu); pq(L, [x, 0.67, 0.068], [0.5, 0.5], texHalo(), { M, alpha: true, additif: true, opac: 0.3, brut: 0.7 }); }
  }
  // le compteur à rouleaux
  B([-0.13, 0.275, 0.045], [0.88, 0.48, 0.07], "#1E0E2C", "mat"); pq(L, [-0.13, 0.275, 0.0835], [0.8, 0.427], texNote(n * 10), { M, brut: 0.94 }); pq(L, [0.5, 0.21, 0.062], [0.3, 0.206], texBarre(), { M, alpha: true, brut: 0.95 });
  // le bandeau d'avis, en enseigne au-dessus
  const av = o.avis, ou = o.ouv ?? 1; if (av && ou > 0.03) { const ha = av.length > 1 ? 0.56 : 0.34, l = 1.44 * mel(0.1, 1, ou), y = 0.97 + ha / 2 + 0.05; for (const s of [-1, 1]) tube(L, pt(M, [s * 0.5 * ou, 0.94, 0]), pt(M, [s * 0.5 * ou, 1.04, 0]), 0.045 * k, OR, "metal"); B([0, y, 0], [l + 0.06, ha + 0.05, 0.07], o.ca?.[1] ?? "#C8242E", "papier"); pq(L, [0, y, 0.041], [l, ha], texBandeau(av, o.ca?.[0], o.ca?.[1]), { M, brut: 0.9 }); }
  if ((o.halo ?? 0) > 0.02) pq(L, [0, 0.5, -0.16], [3.0, 2.2], texHalo(), { M, alpha: true, additif: true, opac: Math.round(10 * (o.halo ?? 0)) / 10, brut: 0.8 });
  return M;
}
/** « /5 » */
const texBarre = () => texture("av-sur5", 192, 132, (c) => { c.clearRect(0, 0, 192, 132); c.font = `900 118px ${POLICE}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#FFE9A8"; c.fillText("/5", 96, 72); });
/** Le sommet du crâne d'un acteur (matrice de la tête). */
export const crane = (tete: M4, h = 0.92): V3 => pt(tete, [0, h, 0]);
/** Une étoile qui s'éteint : trois brins de verre et une petite fumée. */
export function claque(L: ListeO, M: M4, i: number, u: number): void { if (u < 0 || u > 0.6) return; for (let j = 0; j < 6; j++) { const a = alea(i * 7 + j) * 2 * PI, v = 0.7 + 0.8 * alea(i * 3 + j), q: V3 = [-0.54 + i * 0.27 + Math.cos(a) * v * u * 0.7, 0.67 + Math.sin(a) * v * u * 0.7 - 2.2 * u * u, 0.14 + 0.5 * u], e = 0.055 * (1 - u / 0.6); if (e > 0.004) bx(L, q, [e, e, e], j % 2 ? "#FFE08A" : "#FFFFFF", "lum", [a, u * 9, 0], M, 1.1, N); } }
/** Une vraie étoile, épaisse, qui tourne un peu. `p` centre, `e` taille. */
export function vraieEtoile(L: ListeO, p: V3, cam: Cam, e: number, rot: V3, o: { halo?: number; lum?: number } = {}): void {
  const M = tr(versCam(p, cam), [0, 0, 0], rot, e); for (let i = 0; i < 6; i++) pq(L, [0, 0, -0.1 + i * 0.036], [1, 1], texGrande(true), { M, alpha: true, brut: 0.8 }); for (const s of [1, -1]) pq(L, [0, 0, s > 0 ? 0.105 : -0.125], [1, 1], texGrande(), { M, r: [0, s > 0 ? 0 : PI, 0], alpha: true, brut: (o.lum ?? 1) * 1.0 });
  if ((o.halo ?? 0) > 0.02) pq(L, [p[0], p[1], p[2]], [e * 2.9, e * 2.9], texHalo(), { M: null, r: [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], alpha: true, additif: true, opac: Math.round(10 * (o.halo ?? 0)) / 10, brut: 0.7 });
}
void CREME;
