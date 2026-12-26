/**
 * LE DERNIER PRÉNOM — les lettres de néon. PUR. Elles servent à deux choses : les prénoms qui flottent au-dessus des têtes (une lettre = une vie) et les enseignes de la rue.
 *  mot(L, M, "MAËL", { c, ep, lum, etat })   des lettres de hauteur 1 dans le repère M, centrées ; `etat(i)` règle chaque lettre (éteinte, décrochée, penchée, absente)
 *  prenom(L, a, "MAËL", T, cam, { c, etat })  le prénom de quelqu'un, tourné vers la caméra
 */
import * as THREE from "three";
import { bx, pq, sp, type ListeO } from "../atelier/dessin";
import type { ActeurM } from "../atelier/persos";
import { PI, alea, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { lueur, versCam, type Cam3 } from "../niveau99/objets";
import { texLueur } from "../niveau99/toile";

type T2 = ReadonlyArray<readonly [number, number]>;
type Glyphe = { l: number; t: ReadonlyArray<T2> };
const O: T2 = [[0.16, 0], [0, 0.18], [0, 0.82], [0.16, 1], [0.44, 1], [0.6, 0.82], [0.6, 0.18], [0.44, 0], [0.16, 0]];
const P: T2 = [[0, 0], [0, 1], [0.42, 1], [0.58, 0.87], [0.58, 0.61], [0.42, 0.48], [0, 0.48]], E: T2 = [[0.54, 1], [0, 1], [0, 0], [0.54, 0]], EM: T2 = [[0, 0.52], [0.44, 0.52]];
export const GLYPHES: Record<string, Glyphe> = {
  A: { l: 0.62, t: [[[0, 0], [0.31, 1], [0.62, 0]], [[0.12, 0.36], [0.5, 0.36]]] }, B: { l: 0.6, t: [[[0, 0], [0, 1], [0.4, 1], [0.54, 0.88], [0.54, 0.66], [0.4, 0.54], [0, 0.54]], [[0.4, 0.54], [0.6, 0.4], [0.6, 0.15], [0.44, 0], [0, 0]]] },
  C: { l: 0.58, t: [[[0.58, 0.84], [0.43, 1], [0.16, 1], [0, 0.82], [0, 0.18], [0.16, 0], [0.43, 0], [0.58, 0.16]]] }, D: { l: 0.6, t: [[[0, 0], [0, 1], [0.38, 1], [0.6, 0.78], [0.6, 0.22], [0.38, 0], [0, 0]]] },
  E: { l: 0.54, t: [E, EM] }, "Ë": { l: 0.54, t: [E, EM] }, F: { l: 0.54, t: [[[0.54, 1], [0, 1], [0, 0]], EM] }, G: { l: 0.6, t: [[[0.58, 0.84], [0.43, 1], [0.16, 1], [0, 0.82], [0, 0.18], [0.16, 0], [0.44, 0], [0.6, 0.18], [0.6, 0.45], [0.34, 0.45]]] },
  H: { l: 0.6, t: [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.52], [0.6, 0.52]]] }, I: { l: 0.08, t: [[[0.04, 0], [0.04, 1]]] }, J: { l: 0.5, t: [[[0.5, 1], [0.5, 0.18], [0.36, 0], [0.14, 0], [0, 0.18]]] }, K: { l: 0.58, t: [[[0, 0], [0, 1]], [[0.56, 1], [0, 0.44]], [[0.2, 0.62], [0.58, 0]]] },
  L: { l: 0.5, t: [[[0, 1], [0, 0], [0.5, 0]]] }, M: { l: 0.72, t: [[[0, 0], [0, 1], [0.36, 0.42], [0.72, 1], [0.72, 0]]] }, N: { l: 0.6, t: [[[0, 0], [0, 1], [0.6, 0], [0.6, 1]]] }, O: { l: 0.6, t: [O] }, "Ô": { l: 0.6, t: [O, [[0.16, 1.12], [0.3, 1.26], [0.44, 1.12]]] },
  P: { l: 0.58, t: [P] }, Q: { l: 0.6, t: [O, [[0.38, 0.22], [0.64, -0.06]]] }, R: { l: 0.6, t: [P, [[0.3, 0.48], [0.6, 0]]] }, S: { l: 0.58, t: [[[0.57, 0.85], [0.43, 1], [0.14, 1], [0, 0.86], [0, 0.66], [0.14, 0.54], [0.44, 0.47], [0.58, 0.34], [0.58, 0.15], [0.44, 0], [0.14, 0], [0, 0.15]]] },
  T: { l: 0.62, t: [[[0, 1], [0.62, 1]], [[0.31, 1], [0.31, 0]]] }, U: { l: 0.6, t: [[[0, 1], [0, 0.18], [0.16, 0], [0.44, 0], [0.6, 0.18], [0.6, 1]]] }, V: { l: 0.62, t: [[[0, 1], [0.31, 0], [0.62, 1]]] }, X: { l: 0.6, t: [[[0, 0], [0.6, 1]], [[0, 1], [0.6, 0]]] }, Y: { l: 0.6, t: [[[0, 1], [0.3, 0.5], [0.6, 1]], [[0.3, 0.5], [0.3, 0]]] }, Z: { l: 0.58, t: [[[0, 1], [0.58, 1], [0, 0], [0.58, 0]]] },
  "0": { l: 0.6, t: [O] }, "1": { l: 0.34, t: [[[0, 0.78], [0.24, 1], [0.24, 0]]] }, "2": { l: 0.6, t: [[[0, 0.82], [0.16, 1], [0.44, 1], [0.6, 0.82], [0.6, 0.6], [0, 0], [0.6, 0]]] }, "3": { l: 0.6, t: [[[0, 0.85], [0.15, 1], [0.44, 1], [0.58, 0.86], [0.58, 0.66], [0.43, 0.54], [0.22, 0.54]], [[0.43, 0.54], [0.6, 0.38], [0.6, 0.16], [0.44, 0], [0.15, 0], [0, 0.15]]] },
  "4": { l: 0.62, t: [[[0.46, 0], [0.46, 1], [0, 0.3], [0.62, 0.3]]] }, "5": { l: 0.6, t: [[[0.55, 1], [0.06, 1], [0, 0.55], [0.4, 0.6], [0.6, 0.42], [0.6, 0.18], [0.44, 0], [0.14, 0], [0, 0.14]]] }, "6": { l: 0.6, t: [[[0.52, 0.95], [0.34, 1], [0.12, 0.86], [0, 0.5], [0, 0.18], [0.16, 0], [0.44, 0], [0.6, 0.18], [0.6, 0.4], [0.44, 0.57], [0.16, 0.57], [0, 0.4]]] },
  "7": { l: 0.6, t: [[[0, 1], [0.6, 1], [0.2, 0]]] }, "8": { l: 0.6, t: [[[0.16, 0.54], [0.03, 0.66], [0.03, 0.86], [0.16, 1], [0.44, 1], [0.57, 0.86], [0.57, 0.66], [0.44, 0.54], [0.16, 0.54], [0, 0.4], [0, 0.16], [0.16, 0], [0.44, 0], [0.6, 0.16], [0.6, 0.4], [0.44, 0.54]]] }, "9": { l: 0.6, t: [[[0.08, 0.05], [0.26, 0], [0.48, 0.14], [0.6, 0.5], [0.6, 0.82], [0.44, 1], [0.16, 1], [0, 0.82], [0, 0.6], [0.16, 0.43], [0.44, 0.43], [0.6, 0.6]]] },
  " ": { l: 0.34, t: [] }, "?": { l: 0.56, t: [[[0, 0.82], [0.16, 1], [0.42, 1], [0.56, 0.84], [0.56, 0.64], [0.28, 0.44], [0.28, 0.26]], [[0.28, 0.03], [0.28, 0]]] },
};
const POINTS: Record<string, V3[]> = { "Ë": [[0.14, 1.24, 0], [0.4, 1.24, 0]] };
/** L'état d'une lettre : `k` lumière 0..1 (0 = éteinte), `vu` false = elle n'est plus là, `d` = décalage (hauteurs de lettre), `r` = rotation, `pivot` = « haut » (elle pend par un coin) ou « milieu ». */
export type EtatL = { k?: number; vu?: boolean; d?: V3; r?: V3; pivot?: "haut" | "milieu"; c?: string };
export type OptMot = { c: string; /** épaisseur du tube (hauteur de lettre = 1) */ ep?: number; lum?: number; etat?: (i: number, l: string) => EtatL | undefined; /** espace entre les lettres */ pas?: number; /** fond noir derrière le tube : lisible sur n'importe quel décor */ fond?: boolean; /** lettres les unes sous les autres */ debout?: boolean; halo?: number };
const X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion();
/** Un trait dans le repère `M`, en boîte longue : bouts carrés, prolongés d'une demi-épaisseur pour fermer les coins. */
function trait(L: ListeO, M: M4, a: V3, b: V3, ep: number, c: string, k: "lum" | "sans", lum?: number): void {
  X.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = X.length(); if (l < 1e-5) return; Q.setFromUnitVectors(Y, X.normalize());
  L.b.push({ m: M.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q, new THREE.Vector3(ep, l + ep * 0.72, ep))), c, k, lum, nom: false });
}
/** Une lettre : `M` = son coin bas gauche, hauteur 1. */
export function lettre(L: ListeO, M: M4, ch: string, o: { c: string; ep: number; lum: number; fond?: boolean }): void {
  const g = GLYPHES[ch]; if (!g) throw new Error(`Lettre sans tracé : « ${ch} »`);
  const vif = o.lum > 0.06; for (const t of g.t) for (let i = 0; i + 1 < t.length; i++) { const a: V3 = [t[i][0], t[i][1], 0], b: V3 = [t[i + 1][0], t[i + 1][1], 0]; trait(L, M, a, b, o.ep, vif ? o.c : "#3A4260", vif ? "lum" : "sans", vif ? o.lum : undefined); if (o.fond) trait(L, M, [a[0], a[1], -o.ep * 0.9], [b[0], b[1], -o.ep * 0.9], o.ep * 1.9, "#070B1E", "sans"); }
  for (const p of POINTS[ch] ?? []) { const e = o.ep * 1.45; bx(L, p, [e, e, e], vif ? o.c : "#3A4260", vif ? "lum" : "sans", undefined, M, vif ? o.lum : undefined, false); if (o.fond) bx(L, [p[0], p[1], -o.ep * 0.9], [e * 1.6, e * 1.6, e], "#070B1E", "sans", undefined, M, undefined, false); }
}
export const largeur = (txt: string, pas = 0.24): number => [...txt].reduce((s, c) => s + (GLYPHES[c]?.l ?? 0.3) + pas, -pas);
/** Un mot centré sur `M` (hauteur de lettre 1). Rend le centre de chaque lettre dans le repère de `M`. */
export function mot(L: ListeO, M: M4, txt: string, o: OptMot): V3[] {
  const pas = o.pas ?? 0.24, l = [...txt], lum = o.lum ?? 1.5, ep = o.ep ?? 0.115, r: V3[] = []; let x = -largeur(txt, pas) / 2, y = o.debout ? ((l.length - 1) * 1.28) / 2 : 0;
  l.forEach((ch, i) => {
    const w = GLYPHES[ch]?.l ?? 0.3, q = o.etat?.(i, ch) ?? {}, x0 = o.debout ? -w / 2 : x; r.push([x0 + w / 2, y, 0]); x += w + pas; const y0 = y; if (o.debout) y -= 1.28;
    if (q.vu === false) return; const d = q.d ?? [0, 0, 0], k = q.k ?? 1, c = q.c ?? o.c; let G = tr(M, [x0 + d[0], y0 - 0.5 + d[1], d[2]]);
    if (q.r) { const v: V3 = q.pivot === "haut" ? [0, 1, 0] : [w / 2, 0.5, 0]; G = tr(tr(G, v, q.r), [-v[0], -v[1], -v[2]]); }
    lettre(L, G, ch, { c, ep, lum: lum * k, fond: o.fond });
    if ((o.halo ?? 0) > 0 && k > 0.06) pq(L, [w / 2, 0.5, -0.24], [w + 1.5, 2.3], texLueur(c), { M: G, additif: true, alpha: true, brut: Math.round(20 * o.halo! * k) / 20 });
  });
  return r;
}

/** Les couleurs des prénoms : bleu pour tout le monde ; Maël a les siennes, orange (la toute dernière image de la série en dépend). */
export const BLEU_PRENOM = "#58B4FF", ORANGE_PRENOM = "#FF7A1E";
export type OptPrenom = { c?: string; etat?: OptMot["etat"]; k?: number; taille?: number; dx?: number; dy?: number; pen?: number; halo?: number; fixe?: boolean };
/** Le prénom au-dessus d'une tête (ou d'un point) : rend le repère du mot (pour y accrocher une étincelle, une main…). */
export function prenom(L: ListeO, a: ActeurM | V3, txt: string, T: number, cam: Cam3, o: OptPrenom = {}): M4 {
  const A = Array.isArray(a) ? null : a, e = A?.ech ?? 1, b: V3 = A ? pt(A.sq.tete, [0, 0.4, 0]) : (a as V3), dist = Math.hypot(cam.pos[0] - b[0], cam.pos[1] - b[1], cam.pos[2] - b[2]);
  let t = o.taille ?? 0.26 + 0.16 * e; if (!o.fixe) t = borne(0.085 * dist * Math.tan((cam.fov * PI) / 360), t, 1.5 * t);
  const p: V3 = [b[0] + (o.dx ?? 0), b[1] + (A ? 0.86 * e : 0) + 0.7 * t + (o.dy ?? 0) + 0.03 * Math.sin(T * 1.7 + b[0]), b[2]], v = versCam(p, cam.pos, 0.9), k = borne(o.k ?? 1), M = tr(null, p, [v[0], v[1], o.pen ?? 0], t, "YXZ");
  if (k > 0.02) mot(L, M, txt, { c: o.c ?? BLEU_PRENOM, lum: 1.5 * k, ep: 0.13, fond: true, halo: (o.halo ?? 0.5) * k, etat: o.etat });
  return M;
}
/** Enseigne à plat sur un mur : tube, halo et rail. */
export function enseigne(L: ListeO, M: M4, txt: string, c: string, o: { lum?: number; debout?: boolean; cadre?: string | false; halo?: number } = {}): void {
  const w = o.debout ? 1.5 : largeur(txt) + 0.8, h = o.debout ? txt.length * 1.28 + 0.6 : 1.9;
  bx(L, [0, 0, -0.32], [w, h, 0.22], "#0B1026", "sans", undefined, M, undefined, "enseigne"); if (o.cadre !== false) { const q = o.cadre ?? c; for (const s of [-1, 1]) { bx(L, [(s * w) / 2, 0, -0.18], [0.07, h + 0.07, 0.07], q, "lum", undefined, M, 0.9, false); bx(L, [0, (s * h) / 2, -0.18], [w, 0.07, 0.07], q, "lum", undefined, M, 0.9, false); } }
  mot(L, M, txt, { c, lum: o.lum ?? 1.6, ep: 0.13, debout: o.debout }); pq(L, [0, 0, 0.25], [w * 2.1, h * 1.9], texLueur(c), { M, additif: true, alpha: true, brut: o.halo ?? 0.5 });
}
/** Étincelles d'un tube qui grésille. */
export function etincelles(L: ListeO, p: V3, T: number, t0: number, c = "#FFD9A0", n = 14, force = 1): void { const u = T - t0; if (u < 0 || u > 0.5) return; for (let i = 0; i < n; i++) { const a = alea(i * 3 + t0) * 2 * PI, v = force * (1.2 + 2.6 * alea(i * 5)), e = 0.05 * (1 - u / 0.5); sp(L, [p[0] + Math.cos(a) * v * u, p[1] + (0.4 + alea(i * 7)) * v * u - 5 * u * u, p[2] + Math.sin(a) * v * u], [e, e, e], c, "lum", undefined, null, 1.8); } }
export { lueur, versCam, mel, type Cam3 };
