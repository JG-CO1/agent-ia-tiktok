/**
 * Lieu « rochers » : les décors FIXES, un par variante, gardés en mémoire. La mer est vers −z, la ville vers +z. PUR.
 * Le rocher de maman est à la même place que dans le Short (assise en x ≈ −44, dessus à 2,3) ; autour, un vrai plateau plat (dessus à 1,75) où elle peut se lever et tourner,
 * trois marches vers le sable, et la grande pierre dressée où l'on marque la taille du garçon, chaque année.
 */
import { fenetre, mur } from "../../../atelier/decors";
import { bx, cy, fondre, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, type V3 } from "../../../fleurs/poses";
import { CAB, CABANE, CREME, ROUGE_ECHARPE, Y_PROM, Z_CAB_AV, dune, oeil, plage, ySable, yDune } from "../../commun";
import { decorFete, fixe as promenade } from "../promenade/decor";
import type { Ou } from "./coupe";
import { texMatin } from "./toile";

/** Dessus du plateau, dessus de l'assise (une grande dalle : elle s'y assied devant, le garçon monte dessus derrière elle). */
export const Y_PL = 1.75, Y_AS = 2.3;
/** Maman assise (pieds), maman debout au chapitre 6, le garçon derrière elle. */
export const M_ASSISE: V3 = [-44, Y_PL, -3.25], M_DEBOUT: V3 = [-44, Y_PL, -4.72], G_SOIR: V3 = [-44.3, Y_PL, -0.62], G_DOS: V3 = [-43.12, Y_AS, -2.12], G_BONNET: V3 = [-43.62, Y_AS, -2.36];
/** La place vide (tasse jaune), la tasse bleue, le panier et le thermos. */
export const PLACE_LUI: V3 = [-42.78, Y_AS, -3.2], PLACE_ELLE: V3 = [-43.32, Y_AS, -3.34], PANIER: V3 = [-45.0, Y_AS, -2.75];
/** Face de la pierre aux marques (tournée vers +x) : abscisse, et colonne des marques. */
export const X_MARQUE = -45.58, Z_MARQUE = -1.42;
/** Marches entre le sable et le plateau : [x, z, dessus]. */
const MARCHES: V3[] = [[-43.4, 4.2, 0.62], [-43.6, 3.0, 1.0], [-43.3, 1.8, 1.38]];
/** Sol sur le chemin des rochers. */
export function solRocher(x: number, z: number): number {
  if (z < 1.18 && z > -5.8 && Math.abs(x + 44) < 1.95) return Y_PL;
  for (const [mx, mz, y] of MARCHES) if (Math.abs(z - mz) <= 0.62 && Math.abs(x - mx) < 1.2) return y;
  return ySable(z);
}
const NOIR = ["#383B47", "#434652", "#31343F", "#4B4D58"];
/** Une pierre : dessus à `h`, large de `l`, profonde de `p`. */
const pierre = (L: ListeO, x: number, z: number, h: number, l: number, p: number, i: number, ry = 0, pen = 0, nom: string | false = "rocher"): void => { const H = h + 1.5; bx(L, [x, h - H / 2, z], [l, H, p], NOIR[i % 4], i % 3 ? "beton" : "lisse", [pen, ry, pen * 0.7], null, undefined, nom); };
/** Petites pierres autour (loin des pieds et du chemin de la caméra) : [x, z, dessus, largeur, profondeur, angle]. */
const AUTOUR: Array<[number, number, number, number, number, number]> = [
  [-41.2, -4.8, 1.12, 1.5, 1.7, 0.35], [-40.7, -2.7, 0.86, 1.4, 1.5, -0.4], [-41.2, -0.6, 1.24, 1.5, 1.9, 0.2], [-40.9, 1.6, 0.8, 1.5, 1.4, 0.6], [-47.5, -5.3, 1.16, 1.7, 1.6, 0.5], [-48.3, -3.0, 1.9, 1.6, 2.0, 0.2], [-48.4, 0.2, 2.5, 1.9, 2.1, -0.3], [-47.2, 2.3, 1.7, 1.8, 1.7, 0.5], [-45.7, 3.2, 1.2, 1.3, 1.5, 0.2],
  [-46.3, -7.0, 0.5, 1.5, 1.4, 0.7], [-43.6, -7.2, 0.52, 1.8, 1.3, 0.15], [-41.6, -7.0, 0.3, 1.3, 1.2, 0.9], [-50.2, -4.6, 1.3, 1.7, 1.8, 0.4], [-51.0, -1.4, 2.6, 2.0, 2.2, 0.1], [-39.3, 0.4, 0.4, 1.1, 1.2, 0.5], [-49.8, -8.2, 0.6, 1.6, 1.5, 0.3], [-50.6, 2.4, 2.1, 1.9, 2.0, 0.6], [-38.9, -4.3, 0.28, 1.2, 1.1, 0.2], [-45.0, -9.4, 0.2, 1.2, 1.0, 0.4],
];
/** Le rocher de maman. `blanc` = sous la neige. */
function rocher(L: ListeO, blanc: boolean): void {
  pierre(L, -44, -4.66, Y_PL, 3.9, 2.3, 1); pierre(L, -44, -2.95, Y_PL, 3.7, 1.4, 2); pierre(L, -44, -0.6, Y_PL, 3.9, 3.6, 4);
  pierre(L, -44.45, -2.41, Y_AS, 1.8, 2.02, 5); pierre(L, -42.95, -2.55, Y_AS, 1.2, 2.3, 5); // la dalle, un peu creusée là où pendent ses jambes
  pierre(L, -46.08, -1.2, 4.35, 1.0, 2.3, 1); pierre(L, -46.5, -3.5, 2.5, 1.2, 1.9, 6, 0.12);
  MARCHES.forEach(([x, z, y], i) => pierre(L, x, z, y, 2.4, 1.32, i + 1));
  AUTOUR.forEach(([x, z, h, l, p, ry], i) => { pierre(L, x, z, h, l, p, i, ry, 0.07 * (alea(i * 3) - 0.5)); pierre(L, x + 0.5 * (alea(i) - 0.5), z + 0.6, h * 0.55, l * 0.7, p * 0.6, i + 2, ry + 0.6, 0.1, false); });
  // arêtes cassées, veines claires, algues, moules, une étoile de mer, un vieil anneau de fer et sa corde
  for (let i = 0; i < 26; i++) { const a = alea(i * 7), x = -45.8 + 3.6 * alea(i * 3 + 1), z = i % 2 ? -5.82 : 1.22; bx(L, [x, Y_PL - 0.1 - 0.5 * a, z], [0.3 + 0.5 * a, 0.14 + 0.2 * a, 0.12], NOIR[(i + 1) % 4], "beton", [0.3 * a, 0.2, 0.5 * (a - 0.5)], null, undefined, false); }
  for (let i = 0; i < 9; i++) bx(L, [-45.4 + 0.36 * i, Y_PL + 0.004, -5.3 + 0.7 * alea(i * 5)], [0.5 * alea(i) + 0.2, 0.01, 0.03], "#5A5C66", "sans", [0, alea(i * 9) * 2, 0], null, undefined, false);
  const algue = (x: number, y: number, z: number, i: number, s: number) => { for (let k = 0; k < 4; k++) bx(L, [x + 0.11 * k, y - 0.16 - 0.08 * k * alea(i + k), z], [0.08, 0.34 + 0.24 * alea(i * 3 + k), 0.05], k % 2 ? "#3E6E4A" : "#4E8A52", "herbe", [0.1 * s, 0, 0.12 * (k - 1.5)], null, undefined, false); };
  for (let i = 0; i < 9; i++) algue(-45.6 + 0.4 * i, 0.9 + 0.3 * alea(i * 4), -5.85, i, -1); for (let i = 0; i < 5; i++) algue(-42.02, 0.8 + 0.3 * alea(i), -5.2 + 0.9 * i, i + 20, 1);
  for (let i = 0; i < 22; i++) sp(L, [-45.7 + 3.5 * alea(i * 11), 0.35 + 0.45 * alea(i * 13), -5.84], [0.12, 0.2, 0.1], i % 3 ? "#2A3658" : "#3A4870", "lisse", [0, 0, alea(i)]);
  if (!blanc) { for (let k = 0; k < 5; k++) { const a = (k * 2 * PI) / 5; bx(L, [-42.45 + 0.13 * Math.sin(a), Y_PL + 0.035, -5.45 + 0.13 * Math.cos(a)], [0.1, 0.06, 0.24], "#E8703A", "tissu", [0, a, 0], null, undefined, false); } sp(L, [-42.45, Y_PL + 0.05, -5.45], [0.16, 0.09, 0.16], "#F08A4A", "tissu"); }
  cy(L, [-45.55, Y_PL + 0.06, 0.4], [0.34, 0.06, 0.34], "#7A4A32", "metal", undefined, null, undefined, false); for (let i = 0; i < 7; i++) tube(L, [-45.4 + 0.12 * i, Y_PL + 0.05, 0.4 + 0.1 * Math.sin(i)], [-45.28 + 0.12 * i, Y_PL + 0.05, 0.4 + 0.1 * Math.sin(i + 1)], 0.06, "#B8A078", "laine");
  if (blanc) { // un manteau de neige sur chaque dessus plat, plus épais au milieu
    const N = "#F2F6FC", dep = (x: number, y: number, z: number, l: number, p: number, i: number) => { bx(L, [x, y + 0.02, z], [l, 0.08, p], N, "neige", undefined, null, undefined, false); for (let k = 0; k < 4; k++) sp(L, [x + (alea(i * 5 + k) - 0.5) * l * 0.85, y + 0.03, z + (alea(i * 7 + k) - 0.5) * p * 0.85], [0.7, 0.16, 0.6], N, "neige"); };
    AUTOUR.forEach(([x, z, h, l, p], i) => dep(x, h, z, l * 0.9, p * 0.9, i)); dep(-46.08, 4.35, -1.2, 1.0, 2.3, 50); dep(-46.5, 2.5, -3.5, 1.1, 1.8, 51); for (const x of [-45.6, -42.3]) dep(x, Y_PL, -4.6, 0.55, 2.0, 60 - x); dep(-45.7, Y_PL, 0.1, 0.4, 2.0, 55); dep(-42.35, Y_PL, -0.4, 0.5, 3.0, 56);
  }
}
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };
/** Une liste, moins ce que `garde` refuse (centre de chaque pièce). */
function filtre(L: ListeO, src: ListeO, garde: (p: V3, s: V3) => boolean): void {
  const ok = (m: { elements: ArrayLike<number> }) => { const e = m.elements; return garde([e[12], e[13], e[14]], [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])]); };
  for (const k of ["b", "c", "s"] as const) for (const x of src[k]) if (ok(x.m)) L[k].push(x);
  for (const x of src.p) if (ok(x.m)) L.p.push(x);
}
/** Les rochers du Short autour de celui de maman (remplacés par les miens). */
const ancien = (p: V3): boolean => p[0] < -38 && p[2] < 10 && p[1] < 14 && (p[0] > -52.6 || p[2] < (p[0] < -86 ? -9 : -3.5));
/** Trois maisons un peu moins hautes que dans la ville de base (un étage de moins) : depuis la dune on voit le rocher de maman, depuis le rocher on voit le pied de la cabane. */
const BAISSE: Array<{ x: [number, number]; z: [number, number]; haut: number; dy: number }> = [{ x: [-18.9, -12.65], z: [29.6, 38.52], haut: 9, dy: 1.25 }, { x: [-12.6, -4.6], z: [29.6, 38.6], haut: 12, dy: 3 }, { x: [-17.9, -10.1], z: [38.55, 46], haut: 12, dy: 3.6 }];
function baisser(L: ListeO): void {
  for (const q of BAISSE) {
    const vus = L.b; L.b = [];
    for (const b of vus) {
      const e = b.m.elements, dedans = e[12] > q.x[0] && e[12] < q.x[1] && e[14] > q.z[0] && e[14] < q.z[1], h = Math.hypot(e[4], e[5], e[6]);
      if (!dedans || e[13] < q.haut - q.dy) { if (dedans && h > 6) { const m = b.m.clone(); for (const i of [4, 5, 6]) m.elements[i] *= (h - q.dy) / h; m.elements[13] -= q.dy / 2; L.b.push({ ...b, m }); } else L.b.push(b); continue; }
      if (e[13] < q.haut) continue; const m = b.m.clone(); m.elements[13] -= q.dy; L.b.push({ ...b, m });
    }
  }
}
/** Touffes d'herbe plantées juste devant l'objectif, dans le plan d'ouverture sur la dune. */
const herbeDevant = (p: V3): boolean => p[0] > 1.6 && p[0] < 7.4 && p[2] > 60.9 && p[2] < 66;

/** La cabane de papa, son œil peint et ses affaires (la cabane elle-même vient du Short). */
function chezPapa(L: ListeO): void {
  // le sol de la dune sous leurs pieds : même pente que le sable modelé, 6 cm dessous (il porte les pas ; on ne le voit pas)
  for (let x = -0.4; x < 6; x += 0.8) for (let z = 56.1; z < 62; z += 0.6) { const a = Math.atan((yDune(x, z + 0.3) - yDune(x, z - 0.3)) / 0.6), e = 0.5; bx(L, [x, yDune(x, z) - 0.06 - (e / 2) * Math.cos(a), z + (e / 2) * Math.sin(a)], [0.8, e, 0.6 / Math.cos(a)], "#D9C394", "platre", [-a, 0, 0], null, undefined, "sable"); }
  const [cx, cy0, cz] = CABANE, z = Z_CAB_AV - 0.16; void cz;
  bx(L, [cx + CAB.porte.x - 0.1, cy0 + 2.55, z - 0.02], [1.75, 0.56, 0.07], "#F2C21E", "bois", [0, 0, 0.035], null, undefined, false); // la planche du bateau jaune
  for (const s of [-1, 1]) cy(L, [cx + CAB.porte.x - 0.1 + s * 0.78, cy0 + 2.55 + s * 0.03, z - 0.06], [0.06, 0.03, 0.06], "#8A6A2A", "metal", [PI / 2, 0, 0], null, undefined, false);
  // un seul œil, comme dans la phrase (« un œil peint dessus ») ; un bout du liston bleu de la coque et des éclats de peinture : on reconnaît un morceau de bateau
  oeil(L, [cx + CAB.porte.x + 0.22, cy0 + 2.57, z - 0.07], 0.6, [0, PI, 0]);
  bx(L, [cx + CAB.porte.x - 0.1, cy0 + 2.3, z - 0.035], [1.75, 0.1, 0.08], "#2F5F8A", "bois", [0, 0, 0.035], null, undefined, false);
  for (const [x, y, l, h] of [[-0.62, 2.64, 0.26, 0.05], [-0.42, 2.5, 0.15, 0.04], [-0.78, 2.45, 0.12, 0.06], [0.66, 2.68, 0.14, 0.05]]) bx(L, [cx + CAB.porte.x + x, cy0 + y, z - 0.058], [l, h, 0.012], "#B98A4E", "bois", [0, 0, 0.035], null, undefined, false);
  bx(L, [cx - 2.55, cy0 - 0.02, z - 0.4], [0.6, 0.5, 0.5], "#A8743E", "bois", [0, 0.3, 0], null, undefined, "caisse"); bx(L, [cx - 2.55, cy0 + 0.25, z - 0.4], [0.66, 0.05, 0.56], "#8A5A36", "bois", [0, 0.3, 0], null, undefined, false);
  tube(L, [cx - 2.0, cy0 - 0.2, z - 0.12], [cx - 2.15, cy0 + 2.3, z - 0.02], 0.07, "#C8925A", "bois"); bx(L, [cx - 2.16, cy0 + 2.5, z - 0.02], [0.24, 0.6, 0.05], "#F4F0E4", "bois", [0, 0, 0.06], null, undefined, false); // l'autre rame
  for (let i = 0; i < 6; i++) cy(L, [cx + 2.35 + 0.28 * alea(i), cy0 - 0.1 + 0.02 * i, z - 0.5 + 0.25 * alea(i * 3)], [0.05, 0.9, 0.05], "#B8B070", "herbe", [0.2 * (alea(i * 5) - 0.5), 0, 0.3 * (alea(i * 7) - 0.5)], null, undefined, false);
}
// ------------------------------------------------------------------ L'entrée de la maison : le portemanteau est sur le mur de la mer, à côté de la porte ouverte
export const ENTREE = { x0: -3.9, x1: 6.8, z0: -2.4, z1: 2.8, h: 3.7, /** la patère de l'écharpe */ patere: [-0.15, 2.38, -2.22] as V3, porte: { x: -2.6, l: 1.25, h: 2.75 }, fen: { x: 3.4, y: 1.35, l: 1.5, h: 1.35 } };
function entree(L: ListeO): void {
  const E = ENTREE, l = E.x1 - E.x0, c = "#E4DCC8", bas = "#6E8A9A";
  bx(L, [(E.x0 + E.x1) / 2, -0.15, (E.z0 + E.z1) / 2], [l + 0.6, 0.3, E.z1 - E.z0 + 0.6], "#A8743E", "parquet", undefined, null, undefined, "sol"); bx(L, [(E.x0 + E.x1) / 2, E.h + 0.1, (E.z0 + E.z1) / 2], [l + 0.6, 0.2, E.z1 - E.z0 + 0.6], "#F0EADC", "platre", undefined, null, undefined, false);
  mur(L, [E.x0, E.z0], [E.x1, E.z0], E.h, { c, ouv: [{ d: E.porte.x - E.porte.l / 2 - E.x0, l: E.porte.l, h: E.porte.h }, { d: E.fen.x - E.fen.l / 2 - E.x0, l: E.fen.l, h: E.fen.h, y: E.fen.y }], soubassement: { h: 1.05, c: bas, k: "bois" } });
  mur(L, [E.x0, E.z1], [E.x0, E.z0], E.h, { c, soubassement: { h: 1.05, c: bas, k: "bois" } }); mur(L, [E.x1, E.z1], [E.x0, E.z1], E.h, { c, soubassement: { h: 1.05, c: bas, k: "bois" } });
  fenetre(L, [E.fen.x, E.fen.y + E.fen.h / 2, E.z0], 0, E.fen.l, E.fen.h, { rideau: "#F2EAD8" });
  pq(L, [E.porte.x, 1.9, E.z0 - 2.4], [7.5, 5.2], texMatin(), { brut: 0.95 }); pq(L, [E.fen.x, 2.0, E.z0 - 0.9], [3.6, 2.6], texMatin(), { brut: 0.95 });
  bx(L, [E.porte.x, -0.12, E.z0 - 0.7], [2.2, 0.2, 1.2], "#C8BEA8", "pierre", undefined, null, undefined, "seuil");
  bx(L, [E.porte.x - E.porte.l / 2 - 0.02, E.porte.h / 2, E.z0 + 0.62], [0.09, E.porte.h, 1.18], "#3E6E9A", "bois", [0, 0.1, 0], null, undefined, "porte"); sp(L, [E.porte.x - E.porte.l / 2 + 0.08, 1.3, E.z0 + 1.05], [0.12, 0.12, 0.12], "#D8B24A", "metal");
  // le portemanteau : une planche de bois flotté, cinq patères ; ciré jaune, bonnet, panier, et l'écharpe (dessinée par le jeu)
  bx(L, [-0.75, 2.45, E.z0 + 0.13], [2.7, 0.24, 0.09], "#9A7A56", "bois", undefined, null, undefined, false);
  for (let i = 0; i < 5; i++) cy(L, [[-1.95, -1.12, -0.55, -0.15, 0.4][i], 2.4, E.z0 + 0.24], [0.07, 0.22, 0.07], "#5A3A22", "bois", [PI / 2 - 0.35, 0, 0], null, undefined, false);
  const X = -1.12, cire = "#F2C21E"; bx(L, [X, 1.62, E.z0 + 0.3], [0.82, 1.35, 0.2], cire, "lisse", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [X + s * 0.46, 1.62, E.z0 + 0.3], [0.2, 1.15, 0.2], "#E0B018", "lisse", [0, 0, s * 0.07], null, undefined, false); bx(L, [X, 2.3, E.z0 + 0.32], [0.46, 0.3, 0.22], "#D8A818", "lisse", undefined, null, undefined, false); for (let i = 0; i < 4; i++) sp(L, [X, 1.15 + 0.28 * i, E.z0 + 0.42], [0.08, 0.08, 0.04], "#3A2A1A", "lisse");
  bx(L, [-1.95, 2.2, E.z0 + 0.32], [0.42, 0.34, 0.3], "#2E3A6A", "laine", undefined, null, undefined, false); sp(L, [-1.95, 2.02, E.z0 + 0.32], [0.16, 0.16, 0.16], "#F4ECD8", "laine");
  // trois paires de bottes sous le portemanteau : une grande jaune, seule à être sèche
  ([[-1.3, "#F2C21E", 1.15], [-0.92, "#F2C21E", 1.15], [0.72, "#C2452F", 0.62], [1.0, "#C2452F", 0.62]] as const).forEach(([x, k, e]) => { bx(L, [x, 0.3 * e, E.z0 + 0.36], [0.28 * e, 0.6 * e, 0.3 * e], k, "lisse", undefined, null, undefined, false); bx(L, [x, 0.09 * e, E.z0 + 0.46], [0.28 * e, 0.18 * e, 0.5 * e], k, "lisse", undefined, null, undefined, false); });
  // au fond : cadres, étagère, coquillages, lampe éteinte ; tapis
  const F: Array<[number, number, number, string, string]> = [[-1.2, 2.3, 0.7, "#9CC4DC", "#F2C21E"], [0.0, 2.45, 0.55, "#D8C4A0", "#3E6E9A"], [1.0, 2.2, 0.62, "#A8D0C0", "#C2452F"]];
  F.forEach(([z, y, s, a, b]) => { bx(L, [E.x0 + 0.12, y, z], [0.06, s, s * 1.2], "#5A3A22", "bois", undefined, null, undefined, false); bx(L, [E.x0 + 0.16, y, z], [0.02, s * 0.8, s], a, "papier", undefined, null, undefined, false); bx(L, [E.x0 + 0.175, y - 0.12 * s, z], [0.012, s * 0.2, s * 0.44], b, "papier", undefined, null, undefined, false); });
  bx(L, [E.x0 + 0.36, 1.32, 1.4], [0.5, 0.07, 1.6], "#8A5A36", "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 5; i++) sp(L, [E.x0 + 0.36, 1.44, 0.8 + 0.3 * i], [0.18, 0.16, 0.22], ["#F2C6BA", "#F4ECD8", "#E8B08A", "#D8CCE6", "#F4ECD8"][i], "lisse");
  bx(L, [0.4, 0.015, -0.2], [3.4, 0.03, 1.8], "#3E6E9A", "laine", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [0.4 + s * 1.5, 0.02, -0.2], [0.14, 0.035, 1.8], "#F4ECD8", "laine", undefined, null, undefined, false);
  void ROUGE_ECHARPE; void CREME;
}

export function fixe(ou: string): ListeO {
  switch (ou as Ou) {
    case "entree": return garder("entree", entree);
    case "neige": return garder("neige", (L) => { plage(L, { c: "#EEF2F8" }); filtre(L, promenade("ville"), (p, s) => !ancien(p) && !(s[0] > 200 && s[2] > 10 && p[2] < 15)); rocher(L, true); bx(L, [0, Y_PROM + 0.02, 25.5], [150, 0.06, 8.6], "#EEF2F8", "neige", undefined, null, undefined, false); });
    case "fige": case "rive": return garder("fige", (L) => { filtre(L, decorFete("ville"), (p) => !ancien(p) && p[2] < 47.5); baisser(L); filtre(L, dune(), (p, s) => !(herbeDevant(p) && s[0] < 0.3)); chezPapa(L); rocher(L, false); });
    default: return garder("jour", (L) => { filtre(L, promenade("ville"), (p) => !ancien(p)); rocher(L, false); });
  }
}
