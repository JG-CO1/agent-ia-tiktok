/** « Garantie » — les objets dessinés : nœud cadeau, étiquettes, scanner, ticket sans fin, tampon, gant rongé, caddie, boîte à ado, fer, plantes-crêpes, voitures rangées. PUR (listes). */
import * as THREE from "three";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import type { squelette } from "../physique/mouvement";
import { FOND } from "./histoire";
import { texBandeau, texBuee, texCoupon, texOeil, texParfait, texPoignet, texReflet, texSemelle, texTampon, texTicket } from "./toile";

export type SqP = ReturnType<typeof squelette>;
export const ROUGE = "#F01E36", OR = "#FFC82E";
const N = false as const;

/** Nœud cadeau géant : deux boucles, un cœur, deux pans. `M` = repère (dessus de la tête). */
export function noeud(L: ListeO, M: M4, e = 1, c = ROUGE, bal = 0): void {
  const Q = tr(M, [0, 0, 0], [0, 0, bal], e), d = nuance(c, 0.72);
  for (const s of [-1, 1]) {
    bx(L, [s * 0.32, 0.17, 0], [0.5, 0.36, 0.2], c, "lisse", [0, s * 0.2, s * 0.32], Q, undefined, N);
    bx(L, [s * 0.36, 0.18, 0.02], [0.28, 0.17, 0.215], d, "lisse", [0, s * 0.2, s * 0.32], Q, undefined, N);
    bx(L, [s * 0.24, -0.06, 0.26], [0.17, 0.42, 0.05], c, "lisse", [-0.35, 0, s * 0.5], Q, undefined, N);
  }
  bx(L, [0, 0.11, 0.02], [0.24, 0.26, 0.28], nuance(c, 0.86), "lisse", undefined, Q, undefined, N);
}
/** Étiquette de prix au bout d'une ficelle, sous le point `a` (monde) ; texture au choix. */
export function etiquette(L: ListeO, a: V3, ry: number, s: [number, number], tex: THREE.Texture, bal = 0, ficelle = 0.2): void {
  const M = tr(null, a, [0, ry, bal]);
  tube(L, a, pt(M, [0, -ficelle, 0.03]), 0.022, "#FFFFFF");
  bx(L, [0, -ficelle - s[1] / 2, 0.03], [s[0], s[1], 0.03], "#FFFFFF", "papier", undefined, M, undefined, N);
  pq(L, [0, -ficelle - s[1] / 2, 0.05], [s[0] - 0.02, s[1] - 0.02], tex, { M, rug: 0.7 });
}
export const poignet = (L: ListeO, sq: SqP, ry: number, T: number): void => { const a = pt(sq.coudeD, [0, -0.34, 0.2]); cy(L, [0, -0.33, 0], [0.47, 0.05, 0.47], "#FFFFFF", "lisse", undefined, sq.coudeD, undefined, N); etiquette(L, a, ry, [0.42, 0.27], texPoignet(), 0.12 * Math.sin(T * 3.1), 0.09); };
/** Pistolet à codes-barres dans le repère de la main : le canon part vers +y local (prolonge l'avant-bras vers le bas = −y). */
export function scanner(L: ListeO, M: M4, on: number): V3 {
  bx(L, [0, 0, 0.02], [0.15, 0.4, 0.17], "#2A2C36", "lisse", [0.35, 0, 0], M, undefined, N);
  bx(L, [0, 0.2, 0.14], [0.26, 0.26, 0.4], "#FFD23A", "lisse", undefined, M, undefined, N);
  bx(L, [0, 0.2, 0.36], [0.28, 0.2, 0.06], "#2A2C36", "lisse", undefined, M, undefined, N);
  bx(L, [0, 0.2, 0.4], [0.22, 0.1, 0.02], "#FF2030", "lum", undefined, M, 0.8 + 2.2 * on, N);
  return pt(M, [0, 0.2, 0.42]);
}
/** Trait rouge du scanner : éventail du canon vers une ligne de largeur `l` posée sur le repère `M` (normale +z). */
export function rayon(L: ListeO, de: V3, M: M4, l: number, k: number): void {
  if (k < 0.03) return;
  bx(L, [0, 0, 0], [l, 0.05, 0.012], "#FF1A2A", "lum", undefined, M, 3.2 * k, N); bx(L, [0, 0, -0.004], [l * 1.04, 0.13, 0.008], "#FF6A5A", "lum", undefined, M, 1.1 * k, N);
  for (let i = 0; i < 7; i++) tube(L, de, pt(M, [(i / 6 - 0.5) * l, 0, 0]), 0.012, "#FF3040", "lum", 1.2 * k);
}
/** Bande de papier (ticket) qui suit des points ; texte tourné vers la normale. */
export function bande(L: ListeO, P: V3[], w: number, uv = 0): void {
  const X = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], u = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]), l = u.length(); if (l < 1e-3) continue; u.normalize();
    const z = new THREE.Vector3().crossVectors(X, u).normalize(), x = new THREE.Vector3().crossVectors(u, z).normalize();
    const M = new THREE.Matrix4().makeBasis(x, u, z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    bx(L, [0, 0, -0.006], [w, l + 0.01, 0.008], "#FFFFFF", "papier", undefined, M, undefined, N);
    pq(L, [0, 0, 0.004], [w, l], texTicket(i + uv), { M, rug: 0.9 }); pq(L, [0, 0, -0.016], [w, l], texTicket(i + uv), { M: tr(M, [0, 0, -0.016], [0, PI, 0]), rug: 0.9 });
  }
}
/** Tampon encreur : manche tenu, semelle vers −y local. */
/** Tampon à long manche : la main reste à côté du visage, la semelle encrée est à `l` de la main. */
export function tampon(L: ListeO, M0: M4, l = 0.62): void {
  const M = tr(M0, [0, 0.34 - l, 0]); cy(L, [0, (l - 0.34) / 2, 0], [0.1, l - 0.2, 0.1], "#8A5A34", "bois", undefined, M, undefined, N); sp(L, [0, l - 0.24, 0], [0.2, 0.2, 0.2], "#B8301E", "lisse", undefined, M);
  sp(L, [0, 0.12, 0], [0.24, 0.24, 0.24], "#B8301E", "lisse", undefined, M); cy(L, [0, -0.06, 0], [0.13, 0.3, 0.13], "#B8301E", "lisse", undefined, M, undefined, N); bx(L, [0, -0.24, 0], [0.6, 0.14, 0.3], "#3A2A24", "bois", undefined, M, undefined, N); bx(L, [0, -0.32, 0], [0.58, 0.04, 0.27], "#D0142A", "mat", undefined, M, undefined, N);
}
/** Tampon « hors garantie » : une étiquette collée en plein front, PAR-DESSUS la frange (sinon les mèches cachent « HORS »). */
export const marque = (L: ListeO, sq: SqP): void => pq(L, [0.02, 0.775, 0.492], [0.68, 0.276], texTampon(), { M: sq.tete, r: [0, 0, -0.1], alpha: true, rug: 0.9 });
/** Gros gant de cuir (repère du coude). `ronge` 0..1 : les bouts sont arrachés, les doigts dépassent. */
export function gant(L: ListeO, C: M4, s: 1 | -1, ronge = 0, peau = "#A8703E"): void {
  const c = "#C8842E", d = nuance(c, 0.76);
  bx(L, [0, -0.2, 0], [0.5, 0.34, 0.5], c, "cuir", undefined, C, undefined, N); bx(L, [0, -0.05, 0], [0.56, 0.1, 0.56], d, "cuir", undefined, C, undefined, N);
  if (ronge < 0.5) { bx(L, [0, -0.5, 0.02], [0.46, 0.36, 0.42], c, "cuir", undefined, C, undefined, N); bx(L, [-s * 0.2, -0.42, 0.24], [0.17, 0.2, 0.22], d, "cuir", [0.3, 0, 0], C, undefined, N); for (let i = 0; i < 3; i++) bx(L, [-0.12 + i * 0.12, -0.62, 0.2], [0.03, 0.14, 0.05], d, "cuir", undefined, C, undefined, N); return; }
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI, h = 0.1 + 0.16 * alea(i * 3); bx(L, [0.2 * Math.cos(a), -0.36 - h / 2, 0.2 * Math.sin(a)], [0.13, h, 0.13], i % 2 ? c : d, "cuir", [0.4 * Math.sin(a), 0, -0.4 * Math.cos(a)], C, undefined, N); }
  bx(L, [0, -0.43, 0], [0.34, 0.2, 0.32], peau, "peau", undefined, C, undefined, N); for (let i = 0; i < 4; i++) bx(L, [-0.13 + i * 0.087, -0.58, 0.02], [0.07, 0.2, 0.08], peau, "peau", [0.1 * Math.sin(i * 2), 0, 0.1 * (i - 1.5)], C, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [-0.1 + 0.1 * i, -0.33 - 0.03 * i, 0.255], [0.1, 0.03, 0.02], "#F4F0E8", "mat", [0, 0, 0.6 * (i - 1)], C, undefined, N);
}
/** Lambeau de gant entre les dents. */
export function lambeau(L: ListeO, sq: SqP, T: number): void { const Q = tr(sq.tete, [0.08, 0.11, 0.47], [0.15, 0, 0.2 + 0.25 * Math.sin(T * 17)]); bx(L, [0, -0.1, 0], [0.3, 0.26, 0.08], "#C8842E", "cuir", undefined, Q, undefined, N); for (let i = 0; i < 4; i++) bx(L, [-0.12 + i * 0.08, -0.26 - 0.03 * (i % 2), 0], [0.07, 0.14, 0.07], "#96601E", "cuir", [0, 0, 0.2 * (i - 1.5)], Q, undefined, N); }
/** Téléphone dans la main. */
export function telephone(L: ListeO, M: M4): void { bx(L, [0, 0, 0], [0.34, 0.62, 0.06], "#16181E", "lisse", undefined, M, undefined, N); bx(L, [0, 0, -0.034], [0.3, 0.56, 0.01], "#9AD8FF", "lum", undefined, M, 1.5, N); sp(L, [0.09, 0.22, 0.034], [0.08, 0.08, 0.02], "#4A5060", "lisse", undefined, M); }
/** Semelle retournée vers la caméra : autocollant sous la basket. */
export const semelle = (L: ListeO, P: M4): void => { pq(L, [0, -0.142, 0.06], [0.45, 0.68], texSemelle(), { M: tr(P, [0, 0, 0]), r: [PI / 2, 0, 0], rug: 0.8 }); };
export function loupe(L: ListeO, M: M4, regard: [number, number], ferme: boolean): void {
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, b = ((i + 1) / 20) * 2 * PI; tube(L, pt(M, [0.4 * Math.cos(a), 0.4 * Math.sin(a), 0]), pt(M, [0.4 * Math.cos(b), 0.4 * Math.sin(b), 0]), 0.075, "#E8B030", "metal"); }
  tube(L, pt(M, [0, -0.4, 0]), pt(M, [0, -0.86, 0]), 0.1, "#7A3A20", "bois"); pq(L, [0, 0, 0.0], [0.77, 0.77], texOeil(regard[0], regard[1], ferme), { M, alpha: true, brut: 1.0 });
}
/** Le sourire fixe : posé sur le visage. */
export const sourire = (L: ListeO, sq: SqP, ouv: number, rx = 0, ry = 0, brut?: number): void => { pq(L, [0, 0.4, 0.4085], [0.79, 0.79], texParfait(ouv, rx, ry), { M: sq.tete, rug: 0.5, brut }); };
/** Bon de réduction tenu (repère centré, face +z). */
/** Bouche grande ouverte d'un vrai hurlement (par-dessus la bouche dessinée). `k` 0..1 = ouverture. */
export function hurle(L: ListeO, sq: SqP, k: number): void { if (k < 0.05) return; const h = 0.3 * k; sp(L, [0, 0.16, 0.4], [0.46 + 0.06 * k, h, 0.07], "#5A0E1E", "mat", undefined, sq.tete); bx(L, [0, 0.16 + 0.33 * h, 0.428], [0.32, 0.07 * k + 0.01, 0.03], "#FFFFFF", "lisse", undefined, sq.tete, undefined, N); sp(L, [0, 0.16 - 0.27 * h, 0.425], [0.28, 0.32 * h, 0.05], "#F0607A", "lisse", undefined, sq.tete); }
export const coupon = (L: ListeO, M: M4, e = 1): void => { bx(L, [0, 0, -0.012], [1.0 * e, 0.56 * e, 0.012], "#FFF6D8", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0], [1.0 * e, 0.56 * e], texCoupon(), { M, rug: 0.9 }); };

// ------------------------------------------------------------------ Caddie : avant vers +z local, panier de z = −0,85 à 1,0
export function caddie(L: ListeO, M: M4, roue = 0): void {
  const g = "#AEB8C6", r = "#F01E36", f = FOND;
  const S = (a: V3, b: V3, e: number, c: string) => tube(L, pt(M, a), pt(M, b), e, c, c === r ? "lisse" : "metal");
  bx(L, [0, f - 0.03, 0.06], [1.24, 0.05, 1.86], g, "metal", undefined, M, undefined, "caddie");
  for (let i = 0; i <= 8; i++) { const z = -0.87 + i * 0.235, h = 1.32; for (const s of [-1, 1]) S([s * 0.62, f, z], [s * 0.7, h, z], 0.028, g); }
  for (let i = 0; i <= 6; i++) { const x = -0.6 + i * 0.2; S([x, f, 1.0], [x * 1.12, 1.32, 1.04], 0.028, g); }
  for (const y of [f + 0.02, 0.88, 1.1, 1.32]) { const k = (y - f) / 0.66, w = mel(0.62, 0.7, k), e = y > 1.3 ? 0.07 : 0.03; for (const s of [-1, 1]) S([s * w, y, -0.87], [s * w, y, 1.0 + 0.04 * k], e, g); S([-w, y, 1.0 + 0.04 * k], [w, y, 1.0 + 0.04 * k], e, g); }
  for (const s of [-1, 1]) { S([s * 0.62, f, -0.87], [s * 0.66, 1.72, -1.12], 0.06, g); S([s * 0.55, f - 0.04, -0.8], [s * 0.55, 0.26, -0.75], 0.06, g); S([s * 0.55, 0.26, -0.8], [s * 0.5, 0.26, 0.9], 0.06, g); S([s * 0.5, 0.26, 0.9], [s * 0.5, f, 0.75], 0.06, g); }
  S([-0.72, 1.72, -1.12], [0.72, 1.72, -1.12], 0.13, r); bx(L, [0, 1.16, 1.09], [0.7, 0.26, 0.03], r, "lisse", undefined, M, undefined, N);
  for (const [x, z] of [[-0.55, -0.72], [0.55, -0.72], [-0.5, 0.86], [0.5, 0.86]]) { cy(L, [x, 0.13, z], [0.26, 0.1, 0.26], "#2A2C34", "mat", [roue, 0, PI / 2], M, undefined, N); cy(L, [x, 0.13, z], [0.12, 0.115, 0.12], "#D8DCE4", "metal", [roue, 0, PI / 2], M, undefined, N); }
}

// ------------------------------------------------------------------ Boîte à fenêtre pour ado : plancher à y = 0 du repère
export function boite(L: ListeO, M: M4, c: string, nom: string, arg: string, vitre = true): void {
  const [w, h, p] = [1.96, 2.95, 1.3], d = nuance(c, 0.8), cl = nuance(c, 1.25);
  bx(L, [0, h / 2, -p / 2 - 0.03], [w, h, 0.06], cl, "papier", undefined, M, undefined, "boite");
  for (const s of [-1, 1]) { bx(L, [s * (w / 2 - 0.03), h / 2, 0], [0.06, h, p], c, "papier", undefined, M, undefined, "boite"); bx(L, [s * (w / 2 - 0.09), h / 2 - 0.02, p / 2 + 0.03], [0.18, h, 0.05], c, "papier", undefined, M, undefined, N); }
  bx(L, [0, h + 0.03, 0], [w, 0.06, p + 0.1], d, "papier", undefined, M, undefined, N); bx(L, [0, -0.03, 0], [w, 0.06, p + 0.1], d, "papier", undefined, M, undefined, "boite");
  bx(L, [0, h - 0.06, p / 2 + 0.03], [w, 0.14, 0.05], c, "papier", undefined, M, undefined, N); bx(L, [0, 0.29, p / 2 + 0.04], [w, 0.6, 0.06], c, "papier", undefined, M, undefined, N);
  pq(L, [0, 0.29, p / 2 + 0.075], [w - 0.06, 0.55], texBandeau(nom, arg, d), { M, rug: 0.6 });
  // rayons imprimés sur le fond, comme une boîte de jouet
  for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; bx(L, [Math.sin(a) * 0.7, 1.5 + Math.cos(a) * 0.62, -p / 2 + 0.004], [0.1, 1.2, 0.01], "#FFFFFF", "papier", [0, 0, -a], M, undefined, N); }
  if (vitre) pq(L, [0, 1.72, p / 2 + 0.03], [1.6, 2.25], texReflet(), { M, alpha: true, opac: 0.22, brut: 1 });
  bx(L, [0, h + 0.16, p / 2 - 0.1], [0.5, 0.2, 0.03], cl, "papier", undefined, M, undefined, N);
}
export const buee = (L: ListeO, p: V3, e: number, k: number): void => { if (k > 0.05) pq(L, p, [e, e], texBuee(), { alpha: true, opac: Math.round(k * 20) / 20, brut: 0.9 }); };

// ------------------------------------------------------------------ La nuit : fer, plantes repassées
export function fer(L: ListeO, M: M4): void {
  bx(L, [0, -0.02, 0.05], [0.36, 0.07, 0.72], "#D8DEE8", "metal", undefined, M, undefined, N); bx(L, [0, 0.1, 0.0], [0.32, 0.18, 0.56], "#2E9AE8", "lisse", undefined, M, undefined, N); bx(L, [0, 0.08, 0.34], [0.2, 0.13, 0.2], "#2E9AE8", "lisse", [0, PI / 4, 0], M, undefined, N);
  bx(L, [0, 0.32, -0.02], [0.13, 0.12, 0.56], "#F4F6FA", "lisse", undefined, M, undefined, N); for (const z of [-0.24, 0.2]) bx(L, [0, 0.23, z], [0.12, 0.16, 0.1], "#F4F6FA", "lisse", undefined, M, undefined, N); sp(L, [0, 0.22, 0.14], [0.08, 0.06, 0.08], "#FF3A2A", "lum", undefined, M, 2);
}
/** Plante aplatie comme une crêpe, face vers +z local : pot et feuilles en deux dimensions. */
export function plate(L: ListeO, M: M4, e = 1, g = 0, pot = "#E0743A"): void {
  const Q = tr(M, [0, 0, 0], undefined, e); bx(L, [0, -0.4, 0], [0.56, 0.42, 0.035], pot, "beton", undefined, Q, undefined, N); bx(L, [0, -0.17, 0.004], [0.68, 0.12, 0.035], nuance(pot, 1.15), "beton", undefined, Q, undefined, N);
  for (let i = 0; i < 9; i++) { const a = -1.35 + i * 0.3375 + 0.08 * (alea(g + i) - 0.5), r = 0.5 + 0.18 * alea(g + i * 3); bx(L, [Math.sin(a) * r * 0.55, -0.12 + Math.cos(a) * r * 0.75, 0.002 * i], [0.05, r * 0.95, 0.02], "#2E8A3A", "mat", [0, 0, -a], Q, undefined, N); bx(L, [Math.sin(a) * r, -0.08 + Math.cos(a) * r * 1.15, 0.004 + 0.003 * i], [0.24, 0.5, 0.022], i % 2 ? "#3EB04A" : "#6AD85A", "mat", [0, 0, -a], Q, undefined, N); bx(L, [Math.sin(a) * r, -0.08 + Math.cos(a) * r * 1.15, 0.018 + 0.003 * i], [0.03, 0.44, 0.01], "#1E7A2E", "mat", [0, 0, -a], Q, undefined, N); }
}
/** Pile de plantes-crêpes, à plat. */
export function pile(L: ListeO, p: V3, n: number): void { const C = ["#E0743A", "#3A8AD0", "#E8B02E", "#D0486A", "#8A5AC0", "#3AA88A"]; for (let i = 0; i < n; i++) { const y = p[1] + 0.03 + i * 0.085; cy(L, [p[0], y, p[2]], [0.98, 0.045, 0.98], i % 2 ? "#3EB04A" : "#5AC85A", "mat", undefined, null, undefined, N); for (let k = 0; k < 9; k++) { const a = k * 0.7 + i; bx(L, [p[0] + 0.5 * Math.sin(a), y, p[2] + 0.5 * Math.cos(a)], [0.17, 0.03, 0.34], k % 2 ? "#2E9A3E" : "#6AD85A", "mat", [0, a, 0], null, undefined, N); } cy(L, [p[0], y + 0.035, p[2]], [0.5, 0.035, 0.5], C[i % 6], "beton", undefined, null, undefined, N); } }

// ------------------------------------------------------------------ Voiture (avant +z local, roues au sol) ; debout = sur le coffre
export function voiture(L: ListeO, M: M4, c: string, nom: string | false = "voiture"): void {
  bx(L, [0, 0.62, 0], [1.5, 0.56, 3.3], c, "lisse", undefined, M, undefined, nom); bx(L, [0, 1.1, -0.2], [1.32, 0.52, 1.75], c, "lisse", undefined, M, undefined, N);
  bx(L, [0, 1.12, 0.69], [1.2, 0.42, 0.06], "#22344A", "lisse", [-0.12, 0, 0], M, undefined, N); bx(L, [0, 1.12, -1.09], [1.2, 0.42, 0.06], "#22344A", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.665, 1.12, -0.2], [0.03, 0.36, 1.5], "#22344A", "lisse", undefined, M, undefined, N);
  for (const s of [-1, 1]) { sp(L, [s * 0.52, 0.68, 1.66], [0.3, 0.24, 0.1], "#FFF6D0", "lum", undefined, M, 1.1); bx(L, [s * 0.52, 0.7, -1.66], [0.28, 0.16, 0.05], "#D0142A", "lisse", undefined, M, undefined, N); for (const z of [-1.05, 1.05]) { cy(L, [s * 0.72, 0.34, z], [0.68, 0.24, 0.68], "#1E2026", "mat", [0, 0, PI / 2], M, undefined, N); cy(L, [s * 0.76, 0.34, z], [0.36, 0.2, 0.36], "#D8DCE4", "metal", [0, 0, PI / 2], M, undefined, N); } }
  bx(L, [0, 0.42, 1.68], [1.4, 0.16, 0.08], "#E4E8EE", "metal", undefined, M, undefined, N); bx(L, [0, 0.42, -1.68], [1.4, 0.16, 0.08], "#E4E8EE", "metal", undefined, M, undefined, N); bx(L, [0, 0.62, 1.7], [0.44, 0.13, 0.03], "#FFFFFF", "mat", undefined, M, undefined, N);
}
/** Paquet cadeau rapporté, tenu à deux mains (repère : centre). */
export function paquet(L: ListeO, M: M4, s: V3, c: string, r: string): void { bx(L, [0, 0, 0], s, c, "papier", undefined, M, undefined, N); bx(L, [0, 0, 0], [0.12, s[1] + 0.02, s[2] + 0.02], r, "lisse", undefined, M, undefined, N); bx(L, [0, 0, 0], [s[0] + 0.02, 0.12, s[2] + 0.02], r, "lisse", undefined, M, undefined, N); noeud(L, tr(M, [0, s[1] / 2, 0]), 0.5, r); }

/** Quatre doigts repliés au bout de la main (repère du coude) : avec le pouce, une main se lit toujours comme une main, jamais comme un doigt seul. `ouverte` : doigts tendus. */
export function doigts(L: ListeO, C: M4, peau: string, ouverte = false): void {
  for (let i = 0; i < 4; i++) bx(L, [-0.123 + i * 0.082, ouverte ? -0.58 + (i === 0 || i === 3 ? 0.025 : 0) : -0.525, ouverte ? 0.0 : 0.03], ouverte ? [0.07, 0.17, 0.12] : [0.07, 0.09, 0.27], peau, "peau", undefined, C, undefined, N);
}
/** Main qui montre : poing fermé, index à l'horizontale au bord du poing, tendu vers +z de `M`, trois doigts repliés dessous, pouce couché. */
export function indexPointe(L: ListeO, M: M4, peau: string): void {
  bx(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", undefined, M, undefined, N);
  bx(L, [0, 0.125, 0.31], [0.11, 0.105, 0.34], peau, "peau", undefined, M, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", undefined, M, undefined, N);
  bx(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", [0.35, 0, 0], M, undefined, N);
}

/** Panier de magasin en plastique (origine : la poignée). `plein` : les articles dépassent. */
export function panier(L: ListeO, M: M4, plein = true): void {
  for (const s of [-1, 1]) { bx(L, [s * 0.3, -0.42, 0], [0.04, 0.3, 0.42], "#F01E36", "lisse", [0, 0, s * 0.12], M, undefined, N); bx(L, [0, -0.42, s * 0.21], [0.6, 0.3, 0.04], "#F01E36", "lisse", undefined, M, undefined, N); tube(L, pt(M, [s * 0.3, -0.28, 0]), pt(M, [s * 0.12, 0, 0]), 0.035, "#2A2C36", "metal"); }
  bx(L, [0, -0.56, 0], [0.56, 0.04, 0.4], "#C8142A", "lisse", undefined, M, undefined, N); bx(L, [0, 0, 0], [0.28, 0.06, 0.06], "#2A2C36", "lisse", undefined, M, undefined, N);
  if (plein) { bx(L, [-0.12, -0.34, 0.02], [0.2, 0.36, 0.2], "#2E8AE8", "papier", undefined, M, undefined, N); bx(L, [0.12, -0.38, -0.04], [0.18, 0.28, 0.2], "#FFD21E", "papier", undefined, M, undefined, N); }
}
