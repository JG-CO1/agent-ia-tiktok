/** « Cabine » — ce qui bouge : rideaux (souples), maison qui se fend, bande qui sort de la fente, flashs, ombre, tourbillon de photos, paysage du train. PUR. */
import { viser } from "../cam";
import { PI, alea, borne, fen, k01, lisse, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { canape, devant, eclats, lampadaireSalon, nuance, plante, poussiere } from "../atelier/decors";
import { bx, cy, liste, pq, repereEcran, sp, tube, type ListeO } from "../atelier/dessin";
import { texture } from "../atelier/toile";
import type { Donnees } from "../atelier/temps";
import { bande, nSyl, piece, pieceA } from "./acteurs";
import { CX, E, ENT, H, MONNAIE, HAUT_R, BAS_R, H_BANDE, NB_VOL, ZR, ecart, flash, fremit, photoY, pluieBande, volBande, type Plan } from "./histoire";
import { feuilleObjet } from "./lieux";
import { BANDES, texBande, texBlanc, texCadre, texHaloDe, texOmbre, texPaysage, texPhoto, texTexte, type Bande } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const F = false as const;

// ------------------------------------------------------------------ Rideaux
/** Le rideau rouge du fond : une seule nappe de plis ronds qui se recouvrent. `trou` : ouverture [x0, x1]. */
function rideauRouge(L: ListeO, T: number, trou: [number, number] | null, fr: number, vent = 0): void {
  const n = 25, h = HAUT_R - BAS_R, mi = trou ? (trou[0] + trou[1]) / 2 : 0;
  for (let i = 0; i < n; i++) {
    const x0 = mel(-CX + 0.07, CX - 0.07, i / (n - 1));
    let x = x0;
    if (trou) x = x0 < mi ? mel(-CX + 0.07, Math.max(-CX + 0.09, trou[0]), (x0 + CX - 0.07) / Math.max(0.01, mi + CX - 0.07)) : mel(Math.min(CX - 0.09, trou[1]), CX - 0.07, (x0 - mi) / Math.max(0.01, CX - 0.07 - mi));
    const b = Math.exp(-(((x0 - 0.6) / 0.42) ** 2)), pli = i % 2 ? 0.035 : -0.035, on = 0.012 * Math.sin(T * 1.2 + i * 0.7);
    const z = ZR + pli + on + b * fr * (0.05 + 0.055 * Math.sin(T * 17 + i * 0.5)) + vent * 0.12 * Math.sin(T * 13 + i * 0.6);
    cy(L, [x + 0.01 * Math.sin(T * 0.9 + i), BAS_R + h / 2, z], [0.2, h, 0.2], i % 2 ? "#C9262F" : "#A81C26", "tissu", [(b * fr * 0.05 + vent * 0.06) * Math.sin(T * 15 + i * 0.4), 0, 0], null, undefined, "~rideau");
    cy(L, [x, 3.06, ZR], [0.05, 0.14, 0.05], "#B9C2CC", "metal", undefined, null, undefined, F);
  }
}
/** Le petit rideau d'entrée, moutarde ; `leve` 0..1 : remonté ; `vent` : soufflé vers le hall. */
function rideauEntree(L: ListeO, T: number, leve: number, vent = 0, coude = 0): void {
  const n = 17, y1 = ENT.haut - 0.02, y0 = mel(ENT.bas, y1 - 0.3, leve), h = y1 - y0;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), z = mel(ENT.z0 + 0.08, ENT.z1 - 0.08, u), a = -(vent * (0.75 + 0.25 * Math.sin(T * 19 + i * 0.8)) + 0.03 * Math.sin(T * 1.5 + i * 0.7) * (1 - leve) + coude * Math.exp(-(((u - 0.62) / 0.16) ** 2)));
    cy(L, [-CX - 0.02 + Math.sin(a) * h * 0.5 + (i % 2 ? 0.03 : -0.03), y1 - Math.cos(a) * h * 0.5, z], [0.17 + 0.07 * leve, h, 0.17], i % 2 ? "#EDAE34" : "#CF8E20", "tissu", [0, 0, -a], null, undefined, "~rideau");
  }
}
const GAP: Partial<Record<Plan, [number, number]>> = { rideau: [-0.74, 0.8], syllabes: [0.08, 1.1] };

// ------------------------------------------------------------------ La maison qui se fend comme un gâteau
const demi = (k: 0 | 1) => texture(`cab-demi|${k}`, 320, 640, (c) => { c.fillStyle = "#FBF8F0"; c.fillRect(0, 0, 320, 640); c.drawImage(texPhoto(BANDES.quatre[3]).image as CanvasImageSource, k ? -320 : 0, 0, 640, 640); });
const papier = (): ReturnType<typeof texture> => texture("cab-papier", 256, 256, (c) => { c.fillStyle = "#F3E3C2"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#EACB97"; for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 26, 256); c.fillStyle = "#D88A6A"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 64 + 45, j * 64 + (i % 2 ? 16 : 48), 6, 0, 6.3); c.fill(); } });
function moitie(L: ListeO, s: -1 | 1, dx: number, T: number, chute: number): void {
  const M = tr(null, [s * dx, 0, 0], [0, 0, 0]), B = (p: V3, t: V3, c: string, k: Parameters<typeof bx>[4] = "mat", r?: V3, nom: string | false = F, lum?: number) => bx(L, [p[0] * s, p[1], p[2]], t, c, k, r ? [r[0], r[1] * s, r[2] * s] : undefined, M, lum, nom);
  B([1.85, -0.09, -0.9], [3.7, 0.18, 3.5], "#B87A46", "parquet", undefined, "sol");
  B([1.85, 1.9, -2.7], [3.7, 3.8, 0.16], "#F3E3C2", "platre", undefined, "mur"); B([3.76, 1.9, -0.95], [0.16, 3.8, 3.5], "#EFDDB8", "platre", undefined, "mur");
  for (let i = 0; i < 2; i++) pq(L, [s * (0.925 + i * 1.85), 2.05, -2.61], [1.85, 3.5], papier(), { M });
  B([1.85, 0.16, -2.59], [3.7, 0.32, 0.06], "#FBF4E4", "bois");
  // toit à deux pentes, tuiles, bandeau crème
  B([1.86, 4.66, -0.95], [4.35, 0.2, 4.1], "#C4452F", "tole", [0, 0, -0.4], "toit"); for (let i = 0; i < 8; i++) B([0.3 + i * 0.5, 5.4 - i * 0.212, -0.95], [0.09, 0.09, 4.14], "#A63522", "tole", [0, 0, -0.4]);
  // pignon : le mur du fond monte jusqu'au toit
  B([0.36, 4.5, -2.74], [0.72, 1.5, 0.1], "#EFDDB8", "platre"); B([1.9, 3.77, -2.76], [3.35, 1.7, 0.1], "#EFDDB8", "platre", [0, 0, -0.4]);
  // la tranche : génoise, crème, confiture
  for (const [q, c] of [[0, "#F6D79A"], [1, "#FFF6E6"], [2, "#E2576B"], [3, "#FFF6E6"], [4, "#F6D79A"]] as Array<[number, string]>) { B([0.03, 1.9, -2.78 + q * 0.045], [0.07, 3.8, 0.05], c, "mat"); B([0.03, -0.17 + q * 0.04, -0.9], [0.08, 0.042, 3.52], c, "mat"); }
  // remorque
  B([1.85, -0.27, -0.9], [3.5, 0.16, 3.0], "#4A5262", "tole");
  for (const x of [0.8, 2.9]) for (const z of [0.5, -2.2]) { cy(L, [s * x, -0.42, z], [0.56, 0.24, 0.56], "#1E2026", "mat", [PI / 2, 0, 0], M, undefined, F); cy(L, [s * x, -0.42, z + 0.13], [0.26, 0.03, 0.26], "#C6CCD6", "metal", [PI / 2, 0, 0], M, undefined, F); bx(L, [s * x, -0.42, z + 0.145], [0.06, 0.24, 0.02], "#8C96A2", "metal", [0, 0, -(s * dx) / 0.28], M, undefined, F); }
  B([4.2, -0.3, -0.9], [1.2, 0.12, 0.16], "#8C96A2", "metal");
  // fenêtre, tapis coupé, photo de famille déchirée
  B([2.55, 2.35, -2.6], [1.0, 1.15, 0.05], "#A9D4F0", "lum", undefined, F, 0.9); for (const x of [2.03, 2.55, 3.07]) B([x, 2.35, -2.56], [0.07, 1.25, 0.08], "#FBF4E4", "bois"); for (const y of [1.76, 2.35, 2.94]) B([2.55, y, -2.56], [1.1, 0.07, 0.08], "#FBF4E4", "bois");
  B([0.62, 0.012, -0.05], [1.24, 0.03, 1.5], "#3C8F96", "laine"); B([0.62, 0.02, 0.62], [1.24, 0.03, 0.1], "#F2E2CC", "laine"); B([0.62, 0.02, -0.72], [1.24, 0.03, 0.1], "#F2E2CC", "laine");
  const a = -s * 0.16 * chute;
  bx(L, [s * 0.41, 2.5, -2.56], [0.84, 1.34, 0.07], "#7A4A28", "bois", [0, 0, a], M, undefined, F); pq(L, [s * 0.39, 2.5, -2.518], [0.7, 1.16], demi(s < 0 ? 0 : 1), { M, r: [0, 0, a] });
  if (s < 0) { canape(L, tr(M, [-2.36, 0, -1.72]), 2.3, "#5A6FB4", 0.5, ["#E8B04A", "#D86A5A"]); lampadaireSalon(L, [-3.35 - dx, 0, -2.0], 1, "#F2D8A8"); }
  else {
    const X = 2.45; B([X, 0.42, -1.75], [1.5, 0.84, 0.62], "#8A5A34", "bois", undefined, "télé"); for (const x of [-0.36, 0.36]) B([X + x, 0.42, -1.43], [0.62, 0.6, 0.03], "#A8703E", "bois");
    B([X, 1.42, -1.75], [1.36, 1.06, 0.5], "#D8602E", "lisse", undefined, "télé"); B([X - 0.13, 1.42, -1.49], [0.98, 0.84, 0.04], "#1A2030", "lisse"); B([X - 0.13, 1.42, -1.465], [0.9, 0.76, 0.02], "#9CC8E8", "lum", undefined, F, 0.9);
    for (let i = 0; i < 26; i++) { const g = Math.floor(T * 15) * 31 + i; B([X - 0.13 + 0.82 * (alea(g) - 0.5), 1.42 + 0.68 * (alea(g * 3) - 0.5), -1.45], [0.05 + 0.16 * alea(g * 5), 0.025, 0.01], i % 2 ? "#F4FAFF" : "#2A3A52", i % 2 ? "lum" : "mat", undefined, F, 1.05); }
    for (const y of [1.65, 1.4]) cy(L, [X + 0.53, y, -1.47], [0.15, 0.05, 0.15], "#F2E2CC", "lisse", [PI / 2, 0, 0], M, undefined, F);
    for (const k of [-1, 1]) tube(L, [X + dx, 1.94, -1.75], [X + dx + k * 0.34, 2.62, -1.8], 0.035, "#8C96A2", "metal");
    plante(L, [3.35 + dx, 0, -0.4], 1.7, T, "#3C8F96");
  }
  void nuance;
}

/** Tout ce qui bouge et compte pour la physique (rideaux souples, moitiés de maison). */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d), c = e.c(pl);
  if (ou === "maquette") { const k = ecart(d, T), ch = k01(T, e.fend, e.fend + 0.4); moitie(L, -1, k.g, T, ch); moitie(L, 1, k.d, T, ch); return L; }
  if (ou === "voie" || ou === "train") return L;
  if (ou === "coupe") { // la gare autour de la cabine ouverte : sol qui continue, mur clair au loin
    bx(L, [CX + 2.1, -0.02, -0.45], [4.3, 0.06, 9], "#59626E", "carrelage", undefined, null, undefined, false);
    bx(L, [0, -0.045, 3.6], [2.9, 0.084, 4.4], "#59626E", "carrelage", undefined, null, undefined, false);
    bx(L, [-5.2, -0.06, -0.45], [7.7, 0.06, 12], "#CFC6B6", "carrelage", undefined, null, undefined, false); bx(L, [-6, 2.5, -0.45], [0.2, 5, 14], "#D9C8AC", "pierre", undefined, null, undefined, false);
  }
  if (ou === "face" || ou === "vitre" || ou === "dos") // le sol continue des deux côtés : la caméra recule pour montrer les corps entiers
    for (const [z, l] of ou === "dos" ? [[-7.32, 10]] : [[6.42, 10]]) bx(L, [0, -0.045, z], [9, 0.084, l], "#59626E", "carrelage", undefined, null, undefined, false);
  if (pl === "fente" || pl === "deux" || pl === "bande" || pl === "quatre") { // vue de plus loin : parois et plafond continuent jusqu'à l'objectif (sans ombre portée)
    for (const x of [-1, 1]) { bx(L, [x * (CX + 0.05), 1.65, 3.92], [0.1, 3.3, 5], "#D3E0E6", "sans", undefined, null, undefined, false); bx(L, [x * (CX - 0.012), 0.5, 3.92], [0.03, 1, 5], "#5E7C8A", "sans", undefined, null, undefined, false); }
    bx(L, [0, 3.35, 3.92], [2.8, 0.1, 5], "#C2CED6", "sans", undefined, null, undefined, false);
  }
  if (pl === "euros") { // le monnayeur sur pied
    const [x, y, z] = MONNAIE; bx(L, [x, y - 0.17, z], [0.4, 0.34, 0.2], "#B4BECB", "metal", undefined, null, undefined, "monnayeur"); cy(L, [x, (y - 0.34) / 2, z], [0.12, y - 0.34, 0.12], "#5A6678", "metal", undefined, null, undefined, "monnayeur"); bx(L, [x, y + 0.004, z], [0.3, 0.02, 0.07], "#12161D", "mat", undefined, null, undefined, F);
    pq(L, [x, y - 0.17, z + 0.102], [0.32, 0.24], texTexte("mon", 256, 192, "#FFD23A", [["2 €", 1, "#C0202A"]], { bord: "#C0202A" }), { rug: 0.7 });
  }
  if (pl === "quatre") { bx(L, [-0.6, 0.25, -0.82], [1.16, 0.5, 0.62], "#2F6F7E", "lisse", undefined, null, undefined, "valise"); bx(L, [0.6, 0.29, -0.82], [1.16, 0.58, 0.62], "#D89A2E", "lisse", undefined, null, undefined, "valise"); bx(L, [-0.6, 0.25, -0.5], [0.4, 0.06, 0.05], "#F2E2CC", "cuir", undefined, null, undefined, F); }
  if (ou !== "dos" || pl === "rideau") {
    let trou: [number, number] | null = GAP[pl] ?? null;
    if (pl === "pousse") { const k = 1 - (1 - k01(T, e.ouvre, e.ouvre + 0.16)) ** 2; trou = T < e.fesse ? [mel(0.3, -0.36, k), mel(0.3, 0.94, k)] : [0.62, 1.06]; }
    if (pl === "depuis") trou = [0.62, 1.06];
    if (pl === "cache") { const k = k01(T, e.cacheFlash - 0.3, e.cacheFlash - 0.08) * (1 - k01(T, e.cacheFlash + 0.5, e.cacheFlash + 0.72)); trou = [mel(1.24, 0.32, k), 1.5]; }
    rideauRouge(L, T, trou, fremit(d, T), pl === "depuis" ? 1 : pl === "fou" ? 0.8 : 0);
  }
  const leve = pl === "dehors" ? k01(T, e.leve, e.leve + 0.6) : pl === "memeGare" || pl === "question" ? 1 : pl === "fou" ? 0.35 : 0;
  rideauEntree(L, T, leve, pl === "fou" ? 0.95 * k01(T, c - 0.1, c + 0.15) : 0, pl === "avant" ? 0.16 * fen(T, c + 0.5, c + 0.7, c + 0.95, c + 1.3) + 0.14 * fen(T, c + 1.6, c + 1.75, c + 1.95, c + 2.3) : 0);
  return L;
}

// ------------------------------------------------------------------ La fente de l'image 0
export const CAM0 = viser([-0.1, 1.8, 4.6], [0, 1.45, 0.3], 50, 0.64, 0.45) as Cam;
export const FENTE: V3 = devant(CAM0, -0.63, 0.7, 2.0);
const RYF = Math.atan2(CAM0.pos[0] - FENTE[0], CAM0.pos[2] - FENTE[2]);
type Fente = { p: V3; ry: number };
export const FENTE0: Fente = { p: FENTE, ry: RYF };
/** « On était quatre » : même cadre que l'image 0, plus large (ils sont quatre derrière la bande). */
export const CAM4 = viser([-0.4, 2.55, 6.3], [0, 1.6, 0], 50, 0.615, 0.46) as Cam;
const F4: V3 = devant(CAM4, -0.67, 0.72, 2.3);
export const FENTE4: Fente = { p: F4, ry: Math.atan2(CAM4.pos[0] - F4[0], CAM4.pos[2] - F4[2]) };
/** Repère de la bande qui sort de la fente (`k` 0..1 sortie). */
export const bandeFente = (k: number, f: Fente = FENTE0): M4 => tr(null, [f.p[0], f.p[1] + (1 - k) * H_BANDE, f.p[2]], [0, f.ry, 0]);
/** Point du monde au centre de la photo i (bande sortie). */
export const photoFente = (i: number, x = 0, f: Fente = FENTE0): V3 => [f.p[0] + Math.cos(f.ry) * x, f.p[1] + photoY(i), f.p[2] - Math.sin(f.ry) * x];
function fente(L: ListeO, k: Bande, sortie: number, dos = false, f: Fente = FENTE0): void {
  const M = bandeFente(sortie, f), Q = tr(null, f.p, [0, f.ry, 0]);
  bande(L, dos ? tr(M, [0, 0, 0], [0, PI, 0]) : M, k);
  bx(L, [0, 0.72, 0], [0.52, 1.36, 0.2], "#3A4A5C", "tole", undefined, Q, undefined, F); bx(L, [0, 0.045, 0.02], [0.46, 0.09, 0.24], "#C6CED8", "metal", undefined, Q, undefined, F);
  for (const x of [-0.21, 0.21]) sp(L, [x, 0.14, 0.11], [0.05, 0.05, 0.02], "#C6CED8", "metal", undefined, Q);
  sp(L, [0, 0.15, 0.11], [0.07, 0.07, 0.03], "#7CF08A", "lum", undefined, Q, 1.3);
}
/** Une bande qui vole (papier + photos). */
const VK: Bande[] = ["s0", "s1", "s2", "s3", "s4", "s5"];
function vole(L: ListeO, i: number, M: M4, e: number): void {
  const Q = tr(M, [0, 0, 0], undefined, e);
  bx(L, [0, 0, 0], [0.3, 1.14, 0.016], "#F4EFE4", "papier", undefined, Q, undefined, F);
  // photos en petits blocs sur les faces sans dessin : jamais une feuille vide
  for (const f of i % 5 < 1 ? [] : i % 5 < 3 ? [-1] : [-1, 1]) for (let j = 0; j < 4; j++) {
    const y = 0.41 - j * 0.274; bx(L, [0, y, f * 0.008], [0.25, 0.25, 0.014], "#C22A34", "mat", undefined, Q, undefined, F);
    for (const s of [-1, 1]) { bx(L, [s * 0.056, y - 0.02, f * 0.013], [0.09, 0.1, 0.016], "#F1C9A0", "mat", undefined, Q, undefined, F); bx(L, [s * 0.056, y + 0.052, f * 0.014], [0.1, 0.05, 0.018], s < 0 ? "#2FAE50" : "#FFC61A", "mat", undefined, Q, undefined, F); bx(L, [s * 0.056, y - 0.098, f * 0.013], [0.11, 0.05, 0.016], s < 0 ? "#2E6FD6" : "#F07F1E", "mat", undefined, Q, undefined, F); }
  }
  if (i % 5 < 3) pq(L, [0, 0, 0.01], [0.3, 1.14], texBande(VK[i % 6]), { M: Q, rug: 0.5 });
  if (i % 5 < 1) pq(L, [0, 0, -0.01], [0.3, 1.14], texBande(VK[(i + 3) % 6]), { M: Q, r: [0, PI, 0], rug: 0.5 });
}
const loin = (p: V3, c: V3, m: number) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) > m;

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d), c = e.c(pl), fl = flash(d, T);
  const interieur = ou === "face" || ou === "vitre" || ou === "coupe" || ou === "dos";
  if (interieur && !["deux", "coucou", "rideau", "pousse", "syllabes", "cache", "sous"].includes(pl)) poussiere(L, T, { c: [0, 2.0, -0.62], s: [2.3, 2.2, 0.5] }, 16, "#FFF4E0", 0.9);
  if (pl === "fente") fente(L, "deux", mel(0.5, 1, 1 - (1 - borne((T - 0.02) / 0.85)) ** 2.2));
  if (pl === "deux") fente(L, "deux", 1);
  if (pl === "bande" && T < e.attrape) fente(L, "retourne", mel(0.04, 1, lisse(borne((T - e.sortB) / 1.15))), true);
  if (pl === "quatre" && T > e.sort4 - 0.3) fente(L, "quatre", mel(0, 1, 1 - (1 - borne((T - e.sort4 + 0.25) / 1.1)) ** 2), false, FENTE4);
  if (pl === "euros") { const M = pieceA(d, T); if (M) piece(L, M); }
  if (pl === "syllabes") { L.p.push({ m: repereEcran(cam, 0.35, 0.5, 0.5, 1.0, 9 / 16), tex: texCadre(), brut: 1, alpha: true, dessus: true }); const n = nSyl(d, T), s = e.syl[n], w = Math.exp(-(T - s) * 16); if (w > 0.06) L.p.push({ m: repereEcran(cam, 0.3, 0.5, 0.5, 1.1, 9 / 16), tex: texBlanc(), brut: 1, alpha: true, opac: Math.round(w * 8) / 10, dessus: true }); }
  // la feuille qu'Enzo a scotchée de son côté du secret : on ne la découvre que sur la coupe
  if (pl === "cache") { const k = k01(T, e.cacheFlash - 0.3, e.cacheFlash - 0.08) * (1 - k01(T, e.cacheFlash + 0.5, e.cacheFlash + 0.72)), M = tr(null, [mel(0.2, -0.06, k), 2.72, ZR + 0.27], [0.03, 0, -0.05 + 0.03 * k]); bx(L, [0, 0, 0], [0.78, 0.44, 0.01], "#F6F4EC", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.008], [0.78, 0.44], texTexte("rien", 768, 433, "#FDFCF6", [["PERSONNE", 1, "#14141C"], ["ICI !", 0.85, "#14141C"]], { main: true }), { M, rug: 0.95 }); for (const s of [-1, 1]) bx(L, [s * 0.33, 0.21, 0.012], [0.16, 0.07, 0.006], "#F2D98A", "papier", [0, 0, s * -0.5], M, undefined, false); }
  // l'ombre d'un deuxième bonnet sur le rideau, le temps du flash
  if (pl === "flash1" || pl === "flashs") for (const [i, x] of (pl === "flash1" ? [e.flash1] : e.quatre).entries()) { const k = fen(T, x, x + 0.03, x + 0.26, x + 0.46); if (k > 0.05) pq(L, [[0.72, -0.62, 0.66, 0.4][i], 1.72 + 0.03 * i, ZR + 0.17], [[1.05, -1.05, 1.15, 1.35][i], [1.6, 1.6, 1.75, 2.05][i]], texOmbre(i !== 1), { alpha: true, brut: 1, opac: Math.round(k * 9) / 10 }); }
  // flash : halo de l'objectif et voile blanc
  if (fl > 0.05) {
    const v = pl === "avant" || pl === "fou" ? 0.0 : pl === "depuis" || pl === "cache" ? 0.3 : 0.72;
    if (v > 0) L.p.push({ m: repereEcran(cam, 0.3, 0.5, 0.5, 1.1, 9 / 16), tex: texBlanc(), brut: 1, alpha: true, opac: Math.round(fl * v * 10) / 10, dessus: true });
    if (ou === "gare" || ou === "gareApres") { const n: V3 = [cam.pos[0] - (-CX - 0.3), 0, cam.pos[2]], ry = Math.atan2(n[0], n[2]); pq(L, [-CX - 0.35, pl === "avant" ? 0.75 : 1.9, 0], [pl === "fou" ? 7 : 3.4, pl === "fou" ? 7 : 2.4], texHaloDe("255,246,226"), { r: [0, ry, 0], brut: 0.9, additif: true, opac: Math.round(fl * 8) / 10 }); }
  }
  // l'emballement
  if (pl === "depuis") for (let i = 0; i < 70; i++) {
    const u = T - e.boum - 0.012 * i; if (u <= 0) continue;
    const a = (alea(i * 3) - 0.5) * 2.2, q: V3 = [0.84 + (Math.sin(a) * 1.7 - 0.9) * u * 1.6, 1.5 + (0.6 + 1.6 * alea(i * 5)) * u * 1.9 - 1.2 * u * u, 1.25 - (0.6 + 1.5 * alea(i * 7)) * u * 1.5];
    const g = cam.pos[2] / Math.max(0.2, cam.pos[2] - q[2]), X = cam.pos[0] + (q[0] - cam.pos[0]) * g, Y = cam.pos[1] + (q[1] - cam.pos[1]) * g;
    if (Math.abs(X) < 1.25 && Y > 1.35 && Y < 2.5) continue; // jamais devant les visages
    if (Math.abs(q[0]) < CX && q[1] < 3.2 && q[1] > 0.1 && loin(q, cam.pos, 0.75) && !(Math.abs(q[0]) < 0.95 && q[2] < 0.75 && q[1] < 2.6)) vole(L, i, tr(null, q, [u * 5 * (alea(i) - 0.3), i + u * 4, u * 4 * (alea(i * 9) - 0.5)]), 0.62);
  }
  if (pl === "fou") for (let i = 0; i < NB_VOL; i++) { const v = volBande(i, T - e.boum + 0.7); if (v.vu && loin(v.p, cam.pos, 1.3)) vole(L, i, tr(null, v.p, v.r), 1.05); }
  /** Distance au regard de la caméra (rien ne passe devant le sujet). */
  /** une bande proche de l'objectif, sur le trajet vers les corps de la famille (rien ne passe devant un visage) */
  const devantFamille = (p: V3): boolean => { const x = -6.1 - cam.pos[0], k = (p[0] - cam.pos[0]) / x; if (k <= 0.02 || k > 1) return false; const z = cam.pos[2] + (p[2] - cam.pos[2]) / k, y = cam.pos[1] + (p[1] - cam.pos[1]) / k, m = 0.62 + 0.4 / k * 0.6; return y < 2.9 + 0.35 / k && y > -0.3 && Math.abs(Math.abs(z) - (pl === "memeGare" ? 0.9 : 1.75)) < m; };
  const axe = (p: V3): number => { const u: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...u), w: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], k = (w[0] * u[0] + w[1] * u[1] + w[2] * u[2]) / l; return Math.hypot(w[0] - (u[0] / l) * k, w[1] - (u[1] / l) * k, w[2] - (u[2] / l) * k) / Math.max(1, k * 0.28); };
  const pluie = (n: number, ce: V3, s: V3, ech = 0.8, m = 1.4, v?: number, evite?: (p: V3) => boolean) => { for (let i = 0; i < n; i++) { const q = pluieBande(i, T, ce, s, v); if (loin(q.p, cam.pos, m) && !evite?.(q.p)) vole(L, i, tr(null, q.p, q.r), ech); } };
  if (pl === "tabouret") pluie(16, [0, 2.1, -0.2], [2.3, 2.6, 1.4], 0.5, 1.3, 0.8, (p) => Math.abs(p[0]) < 1.0 && p[1] < 2.55 && p[2] < 0.75);
  if (pl === "dehors" || pl === "memeGare") pluie(pl === "dehors" ? 46 : 60, [-6.4, 3.4, 0], [5.5, 7, 5.6], 0.85, 2.0, 0.85, (p) => axe(p) < 0.75 || (Math.abs(Math.abs(p[2]) - (pl === "memeGare" ? 0.9 : 1.75)) < 0.9 && p[1] < 3.4 && p[0] > (pl === "memeGare" ? -9.5 : -6.9)) || devantFamille(p));
  if (pl === "question") pluie(16, [-3.2, 3.2, 0], [2.6, 6.4, 5.4], 0.7, 1.2, 0.55, (p) => Math.abs(p[2]) < 1.15);
  if (pl === "quatre" && T < e.flash4) pluie(5, [0, 2.6, 0.9], [2.2, 1.8, 0.4], 0.45, 1.0, 0.6, (p) => p[1] < 2.7);
  // maquette : miettes de gâteau au moment où la maison se fend ; train jouet sur la voie
  if (ou === "maquette" && T > e.fend) { eclats(L, T, e.fend, [0, 2.4, -1.0], { n: 34, v: 3.2, dir: [0, 0.6, 0.8], c: ["#F6D79A", "#FFF6E6", "#E2576B"], e: 0.13, sol: 0.05, g: 9 }); }
  if (ou === "voie") {
    const k = k01(T, e.panneau, e.panneau + 0.16), b = 1 + 0.12 * Math.sin((T - e.panneau) * 22) * Math.exp(-Math.max(0, T - e.panneau) * 6), y = mel(6.5, 0, k);
    for (const x of [-0.42, 1.2]) cy(L, [x, 1.6 * b + y, -8.14], [0.16, 3.2, 0.16], "#8C96A2", "metal", undefined, null, undefined, F);
    const M = tr(null, [0.39, 3.12 * b + y, -8], [0, 0, 0.02 * (b - 1) * 8], 0.67);
    bx(L, [0, 0, 0], [3.0, 1.06, 0.14], "#1F5AA8", "tole", undefined, M, undefined, F); pq(L, [0, 0, 0.075], [2.92, 0.98], texTexte("800", 1024, 344, "#1F5AA8", [["800 KM", 1, "#FFFFFF"]], { bord: "#FFFFFF" }), { M, rug: 0.5 });
  }
  if (ou === "train") {
    const v = 4.6, w = 9, o = (T * v) % w;
    for (let i = -1; i < 3; i++) pq(L, [-9 + i * w - o + w, 2.05, -3.2], [w + 0.01, 4.5], texPaysage(), { brut: 0.92 });
    for (let i = 0; i < 2; i++) { const x = 6 - ((T * 15 + i * 9) % 18); bx(L, [x, 2, -2.3], [0.16, 4, 0.16], "#6A5A4A", "bois", undefined, null, undefined, F); }
    ([["RE", 0.98, -0.62, 0.2], ["TOUR", 1.14, -0.42, -0.25], ["NE", 1.2, -0.12, 0.1]] as Array<[string, number, number, number]>).forEach(([s, x, z, a], i) => feuilleObjet(L, tr(null, [x, 1.02 + 0.008 * i, z], [-PI / 2, 0, PI / 2 + a]), s, 0.5));
    feuilleObjet(L, tr(null, [0.84, 1.05, 0.12], [-PI / 2, 0, PI / 2 + 0.06]), "TOI", 0.62);
  }
  return L;
}
