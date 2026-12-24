/**
 * « Le bus » (bus) — les décors fixes : la CHAMBRE d'Ilyan et son pavillon au bout de la rue (neige, boîte aux lettres, bonhomme de neige, voisins), la maison EN COUPE (le matin à gauche,
 * le soir à droite), la ROUTE du vrai arrêt (boutiques, flaque, abri), et l'intérieur du bus (./bus). PUR.
 */
import { memoLieu } from "../atelier/Scene";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { affiche, arbre, banc, cadre, commode, etagere, lampadaire, lit, maison, mur, pancarte, pileLivres, radiateur, repere, sol, tapis } from "../atelier/decors";
import { CH, FEN, N, PI, RT, YR, alea, nuance, tr, type V3 } from "./communs";
import { entier, sansDroite, sansNez, sansPhotos, sansToit } from "./bus";
import { texAffiche, texArret, texBoite, texHeure, texPanneau, texPhoto } from "./toile";

const MURB = "#4C68B4", BOISB = "#F1E9D8", NEIGE = "#E9F0FF";
export const LIT: V3 = [2.12, 0, -5.5], LITS: [number, number] = [2.0, 4.2], HL = 0.78;
/** Tas de neige irréguliers sur une bande. */
function bosses(L: ListeO, x: number, z: number, l: number, p: number, n: number, y: number, g = 0, h = 0.3): void {
  for (let i = 0; i < n; i++) { const a = alea(g + i * 3), b = alea(g + i * 7), c = alea(g + i * 5); bx(L, [x + (a - 0.5) * l, y + 0.06 * c, z + (b - 0.5) * p], [1.0 + 1.6 * c, h * (0.5 + c), 0.8 + 1.2 * a], i % 3 ? NEIGE : "#DCE6FA", "neige", [0.06 * (b - 0.5), a * 3, 0.06 * (c - 0.5)], null, undefined, N); }
}
/** Flocons posés sur une maison : bord du toit, rebords. */
function neigeToit(L: ListeO, M: ReturnType<typeof repere>, s: { l: number; h: number; p: number }): void {
  const pente = 0.72; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [(i - 1) * (s.l / 3), s.h + (s.p / 4) * Math.tan(pente) + 0.26, -s.p / 2 + (q * (s.p / 2 + 0.4)) / 2], [s.l / 3 + 0.12, 0.24, (s.p / 2 + 0.35) / Math.cos(pente)], NEIGE, "neige", [q * pente, 0, 0], M, undefined, N);
}
const COUL = ["#C98A6A", "#8FA6C8", "#D8B27A", "#A8787A", "#9AB49A", "#C8A0B0"];
function pavillon(L: ListeO, p: V3, ry: number, i: number, allume = 0.55): void {
  const M = repere(p, ry), s = { l: 6.4 + 1.2 * alea(i * 3), h: 4.4 + 1.6 * alea(i * 5), p: 5.4 };
  maison(L, M, { ...s, c: COUL[i % 6], toit: "#4A3A48", volets: ["#3E6A8A", "#8A4A3E", "#4E7A5A"][i % 3], porte: ["#7A3A2A", "#2E5A7A", "#3E6A4A"][(i + 1) % 3], lum: (k) => (alea(i * 7 + k * 3) < allume ? 0.42 + 0.3 * alea(i + k) : 0), etages: s.h > 5.2 ? 2 : 1 });
  neigeToit(L, M, s);
}
function bonhomme(L: ListeO, p: V3, ry: number): void {
  const M = repere(p, ry); sp(L, [0, 0.5, 0], [1.3, 1.15, 1.3], "#F2F6FF", "neige", undefined, M); sp(L, [0, 1.35, 0], [0.95, 0.9, 0.95], "#F2F6FF", "neige", undefined, M); sp(L, [0, 1.98, 0], [0.68, 0.66, 0.68], "#F2F6FF", "neige", undefined, M);
  bx(L, [0, 1.96, 0.44], [0.1, 0.1, 0.36], "#F08A3C", "mat", undefined, M, undefined, N); for (const s of [-1, 1]) { sp(L, [s * 0.14, 2.08, 0.3], [0.09, 0.09, 0.07], "#1A1A22", "lisse", undefined, M); tube(L, [p[0] + Math.cos(ry) * s * 0.4, p[1] + 1.45, p[2] - Math.sin(ry) * s * 0.4], [p[0] + Math.cos(ry) * s * 1.05, p[1] + 1.95, p[2] - Math.sin(ry) * s * 1.05], 0.07, "#5A4030", "bois"); }
  bx(L, [0, 1.66, 0], [0.74, 0.17, 0.74], "#D9503F", "laine", undefined, M, undefined, N); bx(L, [0.2, 1.4, 0.42], [0.2, 0.5, 0.08], "#D9503F", "laine", [0.1, 0, 0.1], M, undefined, N); cy(L, [0, 2.36, 0], [0.62, 0.3, 0.62], "#F2C040", "laine", undefined, M, undefined, N);
}
function chambre(): ListeO {
  const L = liste(), { x, z0, z1, h } = CH, zm = (z0 + z1) / 2, F = FEN.l / 2;
  // ---- la pièce
  sol(L, 0, zm, 2 * x + 0.1, z1 - z0 + 0.2, "#B8824E", "parquet"); bx(L, [0, h + 0.1, zm], [2 * x + 0.3, 0.2, z1 - z0 + 0.4], "#EFE8DA", "platre", undefined, null, undefined, "plafond");
  mur(L, [-x - 0.1, -0.14], [x + 0.1, -0.14], h, { c: MURB, ep: 0.24, cadre: "#F6F0E2", plinthe: BOISB, corniche: BOISB, ouv: [{ d: x + 0.1 - F, l: FEN.l, h: FEN.h, y: FEN.y }] });
  for (const s of [-1, 1]) mur(L, [s * (x + 0.1), z0], [s * (x + 0.1), -0.02], h, { c: nuance(MURB, s > 0 ? 0.96 : 1.02), ep: 0.2, plinthe: BOISB, corniche: BOISB, soubassement: { h: 1.15, c: BOISB, k: "bois" } });
  mur(L, [-x - 0.2, z0 - 0.1], [x + 0.2, z0 - 0.1], h, { c: nuance(MURB, 0.92), ep: 0.2, plinthe: BOISB, corniche: BOISB, soubassement: { h: 1.15, c: BOISB, k: "bois" } });
  tapis(L, [-0.15, 0.015, -3.0], [3.0, 2.7], "#E9B44C", "#D9603F");
  lit(L, repere(LIT, PI), LITS, "#C98B4E", "#F6F1E4", "#2FA08F", HL); // tête de lit au fond (−z… tourné : +z vers la fenêtre)
  // chevet près de la fenêtre : réveil 20:12, photo avec papa
  commode(L, repere([-2.72, 0, -1.35], PI / 2), [1.0, 1.02, 0.95], "#C98B4E", 2);
  bx(L, [-2.66, 1.25, -1.35], [0.94, 0.42, 0.26], "#20242F", "lisse", [0, PI + 0.42, 0], null, undefined, "réveil"); pq(L, [-2.60, 1.25, -1.475], [0.84, 0.34], texHeure("20:12"), { r: [0, PI - 0.0 + 0.42, 0], brut: 1.25 });
  // bureau à gauche, lampe, livres, chaise ; étagère du fond ; affiches
  bx(L, [-2.72, 1.12, -4.7], [1.1, 0.1, 2.5], "#D9A05E", "bois", undefined, null, undefined, "bureau"); for (const z of [-5.8, -3.6]) bx(L, [-2.72, 0.54, z], [1.0, 1.08, 0.1], "#C98B4E", "bois", undefined, null, undefined, "bureau");
  pileLivres(L, [-2.8, 1.17, -5.4], 4, 3); bx(L, [-2.7, 1.19, -4.5], [0.62, 0.05, 0.8], "#FFFFFF", "papier", [0, 0.2, 0], null, undefined, N); cy(L, [-2.95, 1.2, -3.75], [0.36, 0.06, 0.36], "#E0566A", "lisse", undefined, null, undefined, N); tube(L, [-2.95, 1.22, -3.75], [-2.95, 1.8, -3.9], 0.05, "#E0566A", "metal"); cy(L, [-2.8, 1.86, -3.95], [0.42, 0.26, 0.42], "#FFD88A", "lum", [0, 0, 0.5], null, 0.95, N);
  etagere(L, repere([-1.75, 0, z0 + 0.32]), [2.4, 3.2, 0.5], 5, "#C98B4E", 4); sp(L, [0.35, 0.36, z0 + 0.75], [0.72, 0.72, 0.72], "#F4F0E6", "cuir"); for (let i = 0; i < 5; i++) sp(L, [0.35 + 0.3 * Math.cos(i * 1.26), 0.36 + 0.3 * Math.sin(i * 1.26), z0 + 0.95], [0.2, 0.2, 0.12], "#2A2E3A", "cuir");
  affiche(L, [x - 0.03, 2.75, -2.55], -PI / 2, [1.25, 1.7], texAffiche(0), 0.04); affiche(L, [-x + 0.03, 2.75, -2.6], PI / 2, [1.25, 1.7], texAffiche(1), -0.04); cadre(L, [-x + 0.02, 2.55, -5.0], PI / 2, [0.8, 0.96], texPhoto(4)); cadre(L, [x - 0.02, 2.6, -5.4], -PI / 2, [0.9, 1.08], texPhoto(2)); affiche(L, [-2.72, 2.35, -0.29], PI, [0.62, 0.74], texPhoto(3), 0.06);
  radiateur(L, repere([0.2, 0, -0.42], PI), 2.6, 0.62);
  for (let i = 0; i < 9; i++) { const u = i / 8; sp(L, [-2.45 + 4.9 * u, 4.12 - 0.22 * Math.sin(PI * ((u * 2) % 1)), -0.36], [0.11, 0.11, 0.11], ["#FFD98A", "#FF9A6A", "#8AD0FF"][i % 3], "lum", undefined, null, 1.1); }
  tube(L, [-2.7, 4.05, -0.42], [2.7, 4.05, -0.42], 0.06, "#C98B4E", "bois");
  // ---- le pavillon vu de la rue
  const CR = "#EAD9B4";
  for (const s of [-1, 1]) { bx(L, [s * (F + (5.6 - F) / 2), 2.32, 0.03], [5.6 - F, 4.9, 0.12], CR, "platre", undefined, null, undefined, "façade"); bx(L, [s * 4.56, 1.95, -4.35], [2.08, 5.7, 8.5], CR, "platre", undefined, null, undefined, "maison"); }
  bx(L, [0, 0.33, 0.03], [FEN.l, 0.78, 0.12], CR, "platre", undefined, null, undefined, "façade"); bx(L, [0, 4.35, 0.03], [FEN.l, 0.9, 0.12], CR, "platre", undefined, null, undefined, "façade");
  bx(L, [0, YR + 0.42, 0.06], [11.3, 0.95, 0.2], "#A9A39A", "pierre", undefined, null, undefined, "façade"); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [(i - 1) * 4.0, 6.42, -4.3 + q * 2.5], [4.05, 0.22, 6.2], "#7A4038", "beton", [q * 0.62, 0, 0], null, undefined, "toit");
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [(i - 1) * 4.0, 6.66, -4.3 + q * 2.5], [4.12, 0.3, 6.1], NEIGE, "neige", [q * 0.62, 0, 0], null, undefined, N); bx(L, [0, 8.42, -4.3], [12.1, 0.36, 0.9], NEIGE, "neige", undefined, null, undefined, N);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bx(L, [s * 5.45, 4.9 + i * 0.55, -4.3], [0.24, 0.6, 8.6 - i * 1.5], CR, "platre", undefined, null, undefined, N);
  bx(L, [-3.4, 7.7, -5.6], [0.9, 2.6, 0.9], "#A85A42", "brique", undefined, null, undefined, N); bx(L, [-3.4, 9.05, -5.6], [1.05, 0.22, 1.05], NEIGE, "neige", undefined, null, undefined, N);
  for (const s of [-1, 1]) { bx(L, [s * (F + 0.42), 2.28, 0.14], [0.72, 3.25, 0.1], "#3E7A9A", "bois", undefined, null, undefined, N); for (let k = 0; k < 8; k++) bx(L, [s * (F + 0.42), 0.95 + k * 0.38, 0.205], [0.56, 0.07, 0.04], "#2E6282", "bois", undefined, null, undefined, N); }
  bx(L, [0, 0.62, 0.22], [FEN.l + 0.3, 0.14, 0.36], "#F2ECE0", "pierre", undefined, null, undefined, "appui"); bx(L, [0, 0.74, 0.24], [FEN.l + 0.2, 0.12, 0.3], NEIGE, "neige", undefined, null, undefined, N);
  bx(L, [4.55, 1.2, 0.12], [1.25, 2.9, 0.1], "#C8432E", "bois", undefined, null, undefined, N); bx(L, [4.55, 1.95, 0.18], [0.6, 0.7, 0.04], "#FFD080", "lum", undefined, null, 0.85, N); for (let i = 0; i < 3; i++) bx(L, [4.55, -0.36 - i * 0.24, 0.42 + i * 0.3], [1.7, 0.24, 0.6], "#B8B2A6", "pierre", undefined, null, undefined, "marche"); bx(L, [4.55, 2.85, 0.4], [1.8, 0.14, 0.8], "#7A4038", "beton", undefined, null, undefined, N); bx(L, [4.55, 2.98, 0.4], [1.86, 0.16, 0.86], NEIGE, "neige", undefined, null, undefined, N);
  bx(L, [-4.6, 2.2, 0.1], [1.1, 1.4, 0.06], "#FFD080", "lum", undefined, null, 0.6, N); for (const [a, b, c, d] of [[0, 0, 0.08, 1.4], [0, 0, 1.1, 0.08], [0, 0.74, 1.3, 0.1], [0, -0.74, 1.3, 0.1]]) bx(L, [-4.6 + a, 2.2 + b, 0.16], [c, d, 0.08], "#F2ECE0", "bois", undefined, null, undefined, N);
  // ---- le jardin et la rue sous la neige
  for (const X of [-24, -8, 8, 24]) bx(L, [X, YR - 0.2, 0], [16, 0.4, 11], NEIGE, "neige", undefined, null, undefined, "sol"); // jardins
  for (let i = 0; i < 12; i++) bx(L, [-33 + i * 6, YR - 0.17, 9], [6, 0.34, 7.2], "#5A6684", "beton", undefined, null, undefined, "sol"); // rue transversale
  for (let i = 0; i < 11; i++) { bx(L, [0, YR - 0.17, 15.5 + i * 6], [8.6, 0.34, 6], "#5A6684", "beton", undefined, null, undefined, "sol"); for (const s of [-1, 1]) bx(L, [s * 8.3, YR - 0.13, 15.5 + i * 6], [8, 0.4, 6], NEIGE, "neige", undefined, null, undefined, "sol"); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * (15.3 + i * 6), YR - 0.13, 19], [6, 0.4, 13], NEIGE, "neige", undefined, null, undefined, "sol");
  for (const s of [-1, 1]) { for (let i = 0; i < 18; i++) bx(L, [s * 1.95, YR - 0.013, 6.75 + i * 2.5], [0.62, 0.07, 2.45], "#46506C", "beton", undefined, null, undefined, N); bx(L, [s * 1.95, YR - 0.013, 3.4], [0.62, 0.09, 4.6], "#B9C6E4", "neige", undefined, null, undefined, N); }
  bosses(L, -5.8, 2.6, 4.2, 4.2, 12, YR, 3); bosses(L, 6.6, 3.0, 3.4, 4.2, 8, YR, 31); for (const s of [-1, 1]) bosses(L, s * 4.9, 34, 1.4, 40, 22, YR, 50 + s * 7, 0.42); bosses(L, 0, 5.4, 60, 0.6, 30, YR, 90, 0.34); bosses(L, 22, 12.8, 30, 0.7, 14, YR, 130, 0.4); bosses(L, -22, 12.8, 30, 0.7, 14, YR, 150, 0.4);
  // clôture ouverte par le bus, boîte aux lettres au nom d'Ilyan, bonhomme de neige, arbres
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const X = s * (3.55 + i * 0.5), pen = i === 0 ? s * 0.42 : 0; if (s > 0 && i > 1 && i < 4) continue; bx(L, [X, YR + 0.5, 4.7], [0.24, 1.05, 0.08], "#F2ECE0", "bois", [0, 0, pen], null, undefined, "clôture"); bx(L, [X, YR + 1.06, 4.7], [0.26, 0.12, 0.14], NEIGE, "neige", [0, 0, pen], null, undefined, N); }
  boiteLettres(L); bonhomme(L, [-4.7, YR, 2.7], 0.35);
  arbre(L, [-8.0, YR, 2.2], 7.5, 0, { nu: true, g: 2, tronc: "#4A3A3A" }); arbre(L, [-6.6, YR, 17], 8.5, 0, { nu: true, g: 5, tronc: "#4A3A3A" }); arbre(L, [6.8, YR, 26], 8, 0, { nu: true, g: 9, tronc: "#4A3A3A" });
  lampadaire(L, [5.4, YR, 17.9], -PI / 2, 0.35, 6.2); lampadaire(L, [-5.4, YR, 13.6], PI / 2, 0.35, 6.2); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) lampadaire(L, [s * 5.1, YR, 24 + i * 11 + (s > 0 ? 4 : 0)], -s * (PI / 2), 0.35, 6.2); lampadaire(L, [-7.4, YR, 5.2], 0, 0.35, 6.2); lampadaire(L, [16.4, YR, 5.0], 0, 0.35, 6.2);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) pavillon(L, [s * 8.8, YR, 21 + i * 9], -s * (PI / 2), i * 2 + (s > 0 ? 1 : 0), 0.6);
  pavillon(L, [13.0, YR, -0.6], 0, 13, 0.7); pavillon(L, [-14.2, YR, -0.8], 0, 8, 0.5); pavillon(L, [22.5, YR, -0.6], 0, 15, 0.5); for (const X of [18, 27, -18, -27]) pavillon(L, [X, YR, 15.6], PI, Math.abs(X) + (X > 0 ? 1 : 0), 0.6);
  bx(L, [0, 6, 78], [40, 14, 1], "#16204A", "sans", undefined, null, undefined, N);
  return L;
}
export const BOITE: V3 = [4.75, YR, 4.75];
function boiteLettres(L: ListeO): void {
  const [x, y, z] = BOITE; bx(L, [x, y + 0.6, z], [0.16, 1.2, 0.16], "#7A5A3E", "bois", undefined, null, undefined, "boîte aux lettres"); bx(L, [x, y + 1.5, z], [1.1, 0.72, 0.8], "#D8402E", "tole", undefined, null, undefined, "boîte aux lettres"); bx(L, [x, y + 1.92, z], [1.24, 0.14, 0.94], NEIGE, "neige", undefined, null, undefined, "boîte aux lettres");
  pq(L, [x, y + 1.46, z + 0.406], [0.92, 0.56], texBoite(), { rug: 0.7 }); pq(L, [x + 0.556, y + 1.46, z], [0.66, 0.41], texBoite(), { r: [0, PI / 2, 0], rug: 0.7 }); bx(L, [x - 0.62, y + 1.72, z], [0.06, 0.4, 0.12], "#F2C040", "metal", undefined, null, undefined, N);
}
/** Maison en coupe : chambre de papa, le matin à gauche (x < 0), le soir à droite (x > 0) ; ouverte vers +z. */
export const CP = { l: 4.1, h: 4.0, p: 4.0, lit: [-0.1, 0, -2.95] as V3, hl: 0.72 };
function coupe(): ListeO {
  const L = liste(), { l, h, p } = CP;
  for (const s of [-1, 1]) {
    const c = s * (l / 2 + 0.1), mat = s < 0;
    bx(L, [c, -0.15, -p / 2], [l, 0.3, p], "#A8743E", "parquet", undefined, null, undefined, "sol"); bx(L, [c, h / 2, -p - 0.1], [l, h, 0.2], mat ? "#8FB4DC" : "#C97A5A", "platre", undefined, null, undefined, "mur"); bx(L, [s * (l + 0.2), h / 2, -p / 2 - 0.05], [0.2, h, p + 0.1], mat ? "#7FA6D2" : "#B96A4E", "platre", undefined, null, undefined, "mur"); bx(L, [s * (l + 0.36), h / 2, -p / 2 - 0.05], [0.14, h + 0.6, p + 0.3], "#EAD9B4", "platre", undefined, null, undefined, N);
    bx(L, [c, h + 0.1, -p / 2], [l + 0.1, 0.2, p], "#EFE8DA", "platre", undefined, null, undefined, "plafond"); bx(L, [c, 0.12, -p + 0.03], [l, 0.24, 0.08], "#F1E9D8", "bois", undefined, null, undefined, N);
    // lit le long du mur du fond, tête vers la gauche ; à droite la couette est creusée
    const M = tr(null, [c + CP.lit[0], 0, CP.lit[2]], [0, PI / 2, 0]), hl = CP.hl;
    bx(L, [0, hl * 0.4, 0], [1.75, hl * 0.5, 3.5], "#7A4E30", "bois", undefined, M, undefined, "lit"); bx(L, [0, hl - 0.13, 0], [1.63, 0.28, 3.38], "#F2ECE0", "tissu", undefined, M, undefined, "~matelas"); bx(L, [0, hl * 1.0, -1.82], [1.86, hl * 1.7, 0.14], "#7A4E30", "bois", undefined, M, undefined, "tete de lit"); bx(L, [0, hl + 0.09, -1.32], [1.15, 0.24, 0.62], "#FFFFFF", "tissu", [0.12, 0, 0], M, undefined, "~oreiller");
    if (!mat) { for (const q of [-1, 1]) bx(L, [q * 0.62, hl + 0.14, 0.45], [0.42, 0.34, 2.3], "#3E5AA8", "tissu", [0, 0, q * 0.22], M, undefined, "~couette"); bx(L, [0, hl + 0.04, 0.4], [0.92, 0.12, 2.3], "#34508F", "tissu", undefined, M, undefined, "~couette"); bx(L, [0, hl + 0.16, 1.5], [1.66, 0.36, 0.42], "#3E5AA8", "tissu", undefined, M, undefined, "~couette"); }
    // fenêtre du fond, heure au mur, patère (la veste de papa n'est plus là le soir), chevet
    const wx = c + 0.75; bx(L, [wx, 2.75, -p + 0.02], [1.5, 1.35, 0.06], mat ? "#CFE6FF" : "#FF9A5A", "lum", undefined, null, mat ? 0.95 : 0.85, N); for (const [a, b, q, r] of [[0, 0, 0.08, 1.35], [0, 0, 1.5, 0.08], [0, 0.72, 1.7, 0.12], [0, -0.72, 1.7, 0.12], [-0.8, 0, 0.12, 1.5], [0.8, 0, 0.12, 1.5]]) bx(L, [wx + a, 2.75 + b, -p + 0.07], [q, r, 0.1], "#F4EEDF", "bois", undefined, null, undefined, N);
    bx(L, [c - 1.05, 3.05, -p + 0.08], [1.24, 0.56, 0.12], "#20242F", "lisse", undefined, null, undefined, N); pq(L, [c - 1.05, 3.05, -p + 0.147], [1.12, 0.46], texHeure(mat ? "07:15" : "18:40"), { brut: 1.2 });
    cadre(L, [c - 1.05, 2.2, -p + 0.03], 0, [0.6, 0.72], texPhoto(mat ? 2 : 5)); tapis(L, [c, 0.015, -1.05], [2.6, 1.3], mat ? "#E9D9B0" : "#D9A05E", mat ? "#5F8CC4" : "#8A3E34");
  }
  bx(L, [0, h / 2, -p / 2], [0.2, h, p], "#F1E9D8", "platre", undefined, null, undefined, "mur");
  // porte à droite de la pièce du soir, à gauche de celle du matin : baies sombres vers le couloir
  for (const s of [-1, 1]) { bx(L, [s * (l + 0.085), 1.6, -0.95], [0.05, 3.2, 1.55], "#3A2C34", "mat", undefined, null, undefined, N); for (const z of [-1.78, -0.12]) bx(L, [s * (l + 0.07), 1.62, z], [0.1, 3.3, 0.14], "#F4EEDF", "bois", undefined, null, undefined, N); bx(L, [s * (l + 0.07), 3.3, -0.95], [0.1, 0.14, 1.8], "#F4EEDF", "bois", undefined, null, undefined, N); }
  // toit enneigé, cheminée, terre et neige : une maison de poupée dans la nuit
  for (const s of [-1, 1]) { bx(L, [s * 2.35, h + 1.62, -p / 2 - 0.05], [5.5, 0.24, p + 0.8], "#7A4038", "beton", [0, 0, -s * 0.52], null, undefined, N); bx(L, [s * 2.35 + s * 0.06, h + 1.86, -p / 2 - 0.05], [5.45, 0.3, p + 0.7], NEIGE, "neige", [0, 0, -s * 0.52], null, undefined, N); }
  for (let i = 0; i < 6; i++) bx(L, [0, h + 0.4 + i * 0.4, -p - 0.05], [8.6 - i * 1.5, 0.42, 0.2], "#D8C49A", "platre", undefined, null, undefined, N); bx(L, [1.7, h + 2.7, -2.6], [0.8, 1.9, 0.8], "#A85A42", "brique", undefined, null, undefined, N); bx(L, [1.7, h + 3.7, -2.6], [0.95, 0.2, 0.95], NEIGE, "neige", undefined, null, undefined, N);
  sp(L, [0, h + 1.35, -p + 0.2], [0.9, 0.9, 0.16], "#FFD080", "lum", undefined, null, 0.7);
  bx(L, [0, -0.75, -p / 2], [2 * l + 1.0, 0.9, p + 0.2], "#8A8478", "pierre", undefined, null, undefined, N); for (const X of [-9, -3, 3, 9]) bx(L, [X, -1.5, -1], [6.1, 0.7, 12], NEIGE, "neige", undefined, null, undefined, N); bosses(L, 0, 2.6, 18, 3.4, 26, -1.15, 11, 0.4);
  arbre(L, [-6.9, -1.2, -1.5], 6.5, 0, { nu: true, g: 1, tronc: "#4A3A3A" }); arbre(L, [7.2, -1.2, -2.5], 7, 0, { nu: true, g: 4, tronc: "#4A3A3A" }); bonhomme(L, [6.0, -1.15, 0.8], -0.4);
  return L;
}
export const FL = { x: RT.flaque, z: -1.75 };
function route(): ListeO {
  const L = liste();
  for (let i = 0; i < 12; i++) { const X = -4 + i * 6; bx(L, [X, -0.35, -3.6], [6, 0.4, 5.9], "#4C5876", "beton", undefined, null, undefined, "sol"); bx(L, [X, -0.2, 1.4], [6, 0.4, 4.2], "#D3DDF2", "neige", undefined, null, undefined, "sol"); bx(L, [X, -0.06, -0.66], [5.96, 0.18, 0.24], "#A9B2C6", "pierre", undefined, null, undefined, "sol"); bx(L, [X, -0.2, -8.6], [6, 0.4, 4.2], "#D3DDF2", "neige", undefined, null, undefined, "sol"); bx(L, [X, -0.24, 9.4], [6, 0.4, 12], NEIGE, "neige", undefined, null, undefined, "sol"); if (i % 2) bx(L, [X, -0.142, -3.6], [2.2, 0.02, 0.16], "#DDE4F4", "mat", undefined, null, undefined, N); }
  bosses(L, 28, -0.95, 62, 0.35, 34, -0.14, 5, 0.26); bosses(L, 28, 3.7, 66, 0.9, 40, 0, 45, 0.44); bosses(L, 28, -6.7, 62, 0.4, 30, -0.05, 85, 0.36);
  // la flaque : eau noire qui luit, bord de glace
  for (let i = 0; i < 5; i++) { const e = [2.0, 2.6, 2.8, 2.5, 1.8][i], X = FL.x - 4.4 + i * 2.2; bx(L, [X, -0.128, FL.z + 0.1 * alea(i)], [2.3, 0.03, e * 0.74], "#2A3E72", "lisse", undefined, null, undefined, N); bx(L, [X, -0.137, FL.z], [2.5, 0.03, e * 0.74 + 0.34], "#C4D4F2", "lisse", [0, 0.06 * (alea(i) - 0.5), 0], null, undefined, N); }
  const ENS: Array<[string, string, string]> = [["BOULANGERIE", "#B8432E", "#FFE9B8"], ["COIFFEUR LOLO", "#2E7A8A", "#F4FFFF"], ["LE P'TIT BAZAR", "#8A5A2E", "#FFE9B8"], ["CAFÉ DU VIRAGE", "#3E6A3E", "#FFF2C8"], ["PIZZA MAMMA", "#A8323A", "#FFE9B8"], ["FLEURS & CIE", "#6A4A9A", "#FFEAF6"], ["LAVERIE", "#2E5AA0", "#EAF4FF"]];
  ENS.forEach(([n, c, e], i) => {
    const X = -2 + i * 9.2, M = repere([X, 0, -10.4], 0); pavillon(L, [X, 0, -10.4], 0, i + 20, 0.6);
    bx(L, [0, 1.5, 0.12], [5.0, 2.7, 0.14], nuance(c, 0.7), "bois", undefined, M, undefined, N); bx(L, [-0.75, 1.45, 0.2], [3.1, 2.1, 0.06], "#FFCE7E", "lum", undefined, M, 0.72, N); bx(L, [1.7, 1.35, 0.2], [1.2, 2.5, 0.06], "#FFC878", "lum", undefined, M, 0.5, N); for (const x of [-2.32, -0.75, 0.82, 1.08, 2.32]) bx(L, [x, 1.45, 0.25], [0.1, 2.4, 0.08], c, "bois", undefined, M, undefined, N);
    for (let k = 0; k < 5; k++) bx(L, [-2.0 + k * 0.6, 0.75 + 0.2 * alea(i * 7 + k), 0.3], [0.38, 0.4 + 0.5 * alea(i + k * 3), 0.1], COUL[(i + k) % 6], "papier", undefined, M, undefined, N);
    bx(L, [0, 3.2, 0.28], [5.1, 0.72, 0.3], c, "bois", undefined, M, undefined, N); pq(L, [0, 3.2, 0.44], [4.7, 0.62], texPanneau({ lignes: [n], fond: c, encre: e, bord: c, ratio: 0.132, neuf: true }), { M, brut: 0.95 }); for (let k = 0; k < 6; k++) bx(L, [-2.13 + k * 0.85, 2.72, 0.62], [0.86, 0.06, 0.8], k % 2 ? "#F6F0E2" : c, "tissu", [0.42, 0, 0], M, undefined, N); bx(L, [0, 3.62, 0.3], [5.2, 0.16, 0.44], NEIGE, "neige", undefined, M, undefined, N);
  });
  for (let i = 0; i < 6; i++) { lampadaire(L, [4 + i * 11, 0, -7.0], 0, 0.35, 6.4); if (i !== 3 && i > 0) lampadaire(L, [9.5 + i * 11, 0, 3.0], PI, 0.35, 6.4); }
  for (const [X, g] of [[1, 1], [15, 4], [34, 7], [52, 9]] as const) arbre(L, [X, 0, -7.4], 6.2, 0, { nu: true, g, tronc: "#4A3A3A" });
  // le vrai arrêt : abri vitré, banc, panneau
  const A = RT.abri; for (const x of [-1.6, 1.6]) bx(L, [A + x, 1.55, 2.6], [0.12, 3.1, 0.12], "#2E5AA0", "metal", undefined, null, undefined, "abri"); for (const x of [-1.6, 1.6]) bx(L, [A + x, 1.55, 1.2], [0.1, 3.1, 0.1], "#2E5AA0", "metal", undefined, null, undefined, "abri"); bx(L, [A, 1.6, 2.62], [3.1, 2.4, 0.05], "#CFE0FF", "verre", undefined, null, undefined, "abri"); bx(L, [A, 3.16, 1.85], [3.7, 0.14, 1.9], "#2E5AA0", "lisse", undefined, null, undefined, "abri"); bx(L, [A, 3.32, 1.85], [3.8, 0.24, 2.0], NEIGE, "neige", undefined, null, undefined, N); bx(L, [A, 3.04, 1.85], [2.6, 0.06, 0.3], "#FFE2A8", "lum", undefined, null, 1.0, N); banc(L, repere([A, 0, 2.05], PI), 2.4, "#C98B4E");
  pancarte(L, [38.2, 0, 0.35], 0.25, [1.05, 1.4], texArret(), 3.0); bx(L, [38.2, 3.82, 0.35], [1.3, 0.18, 0.3], NEIGE, "neige", [0, 0.25, 0], null, undefined, N);
  return L;
}
export const fixe = memoLieu((ou) => (ou === "chambre" ? chambre() : ou === "coupe" ? coupe() : ou === "route" ? route() : ou === "busD" ? sansDroite() : ou === "busA" ? sansNez() : ou === "busB" ? sansPhotos() : ou === "busT" ? sansToit() : entier()));
