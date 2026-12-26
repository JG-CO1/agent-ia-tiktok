/** Lieu « maison » : les objets de maman, tous en double, et ceux qui volent pendant les fouilles. PUR. Repère M = l'objet posé ou tenu ; +y en haut, +z devant. */
import type * as THREE from "three";
import { nuance } from "../../../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import type { ActeurM } from "../../../atelier/persos";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { CREME, MOUFLE, halo } from "../../commun";
import { texEtiquette, texFiche, texLettre, texListe, texLivre } from "./toile";

export type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
export const B = (L: ListeO, p: V3, s: V3, c: string, M: M4 | null, k: Fam = "lisse", r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);
export const C = (L: ListeO, p: V3, s: V3, c: string, M: M4 | null, k: Fam = "lisse", r?: V3, lum?: number) => cy(L, p, s, c, k, r, M, lum, false);

// ------------------------------------------------------------------ La cuisine
export function tasse2(L: ListeO, M: M4, c = "#F7DC4A", plein = "#6A4028"): void { C(L, [0, 0.15, 0], [0.28, 0.3, 0.28], c, M); C(L, [0, 0.302, 0], [0.23, 0.012, 0.23], plein, M); for (const [y, h] of [[0.21, 0.04], [0.09, 0.04]]) B(L, [0.17, y, 0], [0.1, h, 0.05], c, M); B(L, [0.215, 0.15, 0], [0.04, 0.16, 0.05], c, M); C(L, [0, 0.1, 0], [0.285, 0.03, 0.285], "#FFFFFF", M); }
export function bol(L: ListeO, M: M4, c = "#FBFAF6", soupe?: string): void { C(L, [0, 0.04, 0], [0.26, 0.08, 0.26], c, M); C(L, [0, 0.13, 0], [0.5, 0.12, 0.5], c, M); C(L, [0, 0.2, 0], [0.58, 0.05, 0.58], c, M); if (soupe) C(L, [0, 0.222, 0], [0.5, 0.01, 0.5], soupe, M); }
export function assiette(L: ListeO, M: M4): void { C(L, [0, 0.025, 0], [0.95, 0.05, 0.95], "#FBFAF6", M); C(L, [0, 0.052, 0], [0.7, 0.012, 0.7], "#F0ECE2", M); }
/** Pot de confiture étiqueté. */
export function pot(L: ListeO, M: M4, i = 0, tex?: THREE.Texture): void { const c = ["#B8202E", "#C8323A", "#A01A2A"][i % 3]; C(L, [0, 0.2, 0], [0.34, 0.4, 0.34], c, M); C(L, [0, 0.43, 0], [0.36, 0.08, 0.36], i % 2 ? "#F7DC4A" : "#F2ECE0", M, "tissu"); C(L, [0, 0.47, 0], [0.3, 0.02, 0.3], i % 2 ? "#E8C13A" : "#D8504A", M, "tissu"); if (tex) pq(L, [0, 0.2, 0.176], [0.32, 0.215], tex, { M, rug: 0.8 }); else B(L, [0, 0.2, 0.165], [0.24, 0.17, 0.02], "#FBF3DC", M, "papier"); }
/** Couteau (lame vers +z). */
export const couteau = (L: ListeO, M: M4): void => { B(L, [0, 0, -0.12], [0.07, 0.07, 0.3], "#5A3A24", M, "bois"); B(L, [0, 0, 0.3], [0.025, 0.12, 0.56], "#DCE2E8", M, "metal"); };
/** Grande cuillère en bois (cuilleron vers +y), tenue comme un micro. */
export const louche = (L: ListeO, M: M4): void => { C(L, [0, 0.1, 0], [0.06, 0.8, 0.06], "#C89458", M, "bois"); sp(L, [0, 0.54, 0], [0.22, 0.3, 0.1], "#D8A468", "bois", undefined, M); };
/** Cloche de verre posée sur la part. */
export function dome(L: ListeO, M: M4): void { cy(L, [0, 0.3, 0], [1.0, 0.6, 1.0], "#D8ECF2", "verre", undefined, M, undefined, false); sp(L, [0, 0.6, 0], [1.0, 0.5, 1.0], "#D8ECF2", "verre", undefined, M); sp(L, [0, 0.9, 0], [0.16, 0.16, 0.16], "#E8C13A", "lisse", undefined, M); C(L, [0, 0.02, 0], [1.06, 0.04, 1.06], "#E8F2F4", M); }
/** Tour de crêpes de `n` étages, qui penche (`bal`). */
export function crepes(L: ListeO, M: M4, n: number, bal: number): V3 { let p: V3 = [0, 0.06, 0]; assiette(L, M); for (let i = 0; i < n; i++) { const u = i / n; p = [bal * u * u * 0.9 + 0.03 * Math.sin(i * 2.3), 0.08 + i * 0.062, 0.02 * Math.cos(i * 1.7)]; C(L, p, [0.74 + 0.05 * (i % 3), 0.06, 0.74 + 0.05 * ((i + 1) % 3)], ["#E8B45A", "#DCA048", "#F0C474"][i % 3], M, "papier", [0, i, -bal * u * 0.5]); } return pt(M, [p[0], p[1] + 0.05, p[2]]); }
/** Le petit tas de terre rapporté du cimetière ; `n` mottes autour de M. */
export function mottes(L: ListeO, M: M4, n = 5, g = 0, e = 1): void { for (let i = 0; i < n; i++) { const a = i * 2.4 + g, r = 0.17 * e * Math.sqrt((i + 0.3) / n) * 1.6; B(L, [r * Math.cos(a), 0.02 * e, r * Math.sin(a) * 1.5], [(0.1 + 0.09 * alea(i + g * 3)) * e, (0.04 + 0.05 * alea(i * 3 + g)) * e, (0.1 + 0.08 * alea(i * 5 + g)) * e], i % 2 ? "#5A3E28" : "#4A3220", M, "platre", [0, a, 0.1]); } }
/** Une empreinte de chaussure en terre (pointe vers +z). */
export function empreinte(L: ListeO, M: M4, g = 0): void { B(L, [0, 0.012, 0.12], [0.24, 0.018, 0.34], "#6A4A30", M, "platre"); B(L, [0, 0.012, -0.2], [0.2, 0.018, 0.18], "#6A4A30", M, "platre"); mottes(L, tr(M, [0, 0.01, 0]), 4, g, 0.8); }
/** Terre collée sous une chaussure (repère de la cheville). */
export function terreSous(L: ListeO, pied: M4, g = 0): void { for (let i = 0; i < 7; i++) B(L, [0.2 * (alea(i * 3 + g) - 0.5) * 1.9, -0.1 + 0.03 * alea(i + g), 0.06 + 0.56 * (alea(i * 7 + g) - 0.5)], [0.13, 0.08, 0.14], i % 2 ? "#5A3E28" : "#6E4E32", pied, "platre", [0, i, 0.2]); for (const s of [-1, 1]) B(L, [s * 0.2, -0.06, 0.12], [0.05, 0.09, 0.34], "#5A3E28", pied, "platre"); B(L, [0, -0.06, 0.36], [0.36, 0.09, 0.06], "#5A3E28", pied, "platre"); }
/** Bougeoir et sa flamme. */
export function bougie(L: ListeO, M: M4, T: number, cam: V3, on = 1): void { C(L, [0, 0.03, 0], [0.42, 0.06, 0.42], "#C09A48", M, "metal"); C(L, [0, 0.26, 0], [0.13, 0.46, 0.13], "#FBF6E6", M); if (on <= 0.02) return; const f = on * (1 + 0.12 * Math.sin(T * 11) + 0.07 * Math.sin(T * 17.3)); sp(L, [0.012 * Math.sin(T * 7), 0.6, 0], [0.1, 0.24 * f, 0.1], "#FFD88A", "lum", undefined, M, 2.6); halo(L, pt(M, [0, 0.62, 0]), cam, 1.0 * f, 0.42 * on, true); }
/** La cocotte rouge et la bouilloire du fourneau. */
export function marmite(L: ListeO, M: M4, c = "#D8504A", e = 1): void { const Q = tr(M, [0, 0, 0], undefined, e); C(L, [0, 0.22, 0], [0.72, 0.42, 0.72], c, Q); C(L, [0, 0.45, 0], [0.76, 0.05, 0.76], nuance(c, 1.12), Q); sp(L, [0, 0.52, 0], [0.16, 0.12, 0.16], "#2A2626", "lisse", undefined, Q); for (const s of [-1, 1]) B(L, [s * 0.4, 0.34, 0], [0.12, 0.07, 0.24], c, Q); }

// ------------------------------------------------------------------ Le salon, la chambre
/** Le tricot rouge sur ses deux aiguilles ; `u` = mouvement des mains ; M au milieu des mains. */
export function tricot(L: ListeO, M: M4, u: number): void { B(L, [0, -0.2, 0.02], [0.34, 0.4, 0.07], MOUFLE, M, "laine"); B(L, [0, -0.42, 0.02], [0.38, 0.1, 0.09], CREME, M, "laine"); for (let i = 0; i < 4; i++) B(L, [0, -0.06 - 0.09 * i, 0.058], [0.33, 0.022, 0.01], "#A02420", M, "laine"); for (const s of [-1, 1]) { const Q = tr(M, [s * 0.08, 0.02, 0.05], [0, 0, s * (0.95 + 0.12 * u * s)]); C(L, [0, 0.06, 0], [0.035, 0.74, 0.035], "#C8D0D8", Q, "metal"); sp(L, [0, 0.44, 0], [0.07, 0.07, 0.07], "#F7DC4A", "lisse", undefined, Q); } }
export function pelote(L: ListeO, p: V3, r: number, T: number, c = MOUFLE): void { sp(L, p, [r * 2, r * 2, r * 2], c, "laine", [T * 0.5, 0.3, 0]); for (let i = 0; i < 4; i++) C(L, p, [r * 2.03, 0.03, r * 2.03], nuance(c, 0.82), null, "laine", [T * 0.5 + i * 0.8, 0.3, i * 0.9]); }
/** Paquet de papier brun ficelé (long de `l` selon x). */
export function paquet(L: ListeO, M: M4, l = 0.52): void { B(L, [0, 0, 0], [l, 0.24, 0.34], "#C8A472", M, "papier"); B(L, [0, 0, 0], [0.04, 0.25, 0.35], MOUFLE, M, "tissu"); B(L, [0, 0, 0], [l + 0.01, 0.25, 0.04], MOUFLE, M, "tissu"); for (const s of [-1, 1]) B(L, [s * 0.07, 0.15, 0], [0.13, 0.05, 0.07], MOUFLE, M, "tissu", [0, 0, s * 0.5]); }
/** Le vase bleu recollé : ses fissures blanches. */
export function vase(L: ListeO, M: M4): void { for (const [y, d, h] of [[0.05, 0.3, 0.1], [0.2, 0.46, 0.22], [0.4, 0.52, 0.2], [0.56, 0.4, 0.14], [0.68, 0.24, 0.14], [0.78, 0.34, 0.06]]) C(L, [0, y, 0], [d, h, d], y > 0.7 ? "#3A72C8" : "#2E62B8", M); for (const [a, y, l, r] of [[0.2, 0.3, 0.36, 0.5], [-0.5, 0.36, 0.3, -0.6], [0.7, 0.44, 0.26, -0.4], [-0.1, 0.52, 0.2, 1.2], [2.6, 0.34, 0.4, 0.4], [-2.2, 0.4, 0.34, -0.5], [1.7, 0.3, 0.3, 0.8]]) { const Q = tr(M, [0, 0, 0], [0, a, 0]); B(L, [0, y, 0.245], [0.028, l, 0.03], "#F6F2E6", Q, "platre", [0, 0, r]); } }
/** La boîte à musique : couvercle ouvert, deux petits bonshommes qui tournent dos à dos. */
export function boiteMusique(L: ListeO, M: M4, tourne: number, ouvre = 1): void {
  B(L, [0, 0.15, 0], [0.72, 0.3, 0.5], "#8A4A2E", M, "bois"); B(L, [0, 0.31, 0], [0.62, 0.02, 0.4], "#F7DC4A", M, "tissu"); for (const x of [-0.24, 0.24]) sp(L, [x, 0.15, 0.255], [0.09, 0.09, 0.03], "#E8C46A", "metal", undefined, M);
  const K = tr(M, [0, 0.31, -0.25], [-1.75 * ouvre, 0, 0]); B(L, [0, 0.03, 0.25], [0.72, 0.06, 0.5], "#9A5636", K, "bois"); B(L, [0, -0.005, 0.25], [0.6, 0.012, 0.4], "#DCE8EE", K, "metal"); if (ouvre < 0.4) return;
  C(L, [0, 0.335, 0.03], [0.34, 0.03, 0.34], "#E8C46A", M, "metal", [0, tourne, 0]); for (const s of [-1, 1]) { const Q = tr(M, [0, 0.35, 0.03], [0, tourne + (s > 0 ? 0 : PI), 0]); C(L, [0, 0.1, 0.085], [0.11, 0.2, 0.11], "#4E7FA8", Q, "tissu"); sp(L, [0, 0.25, 0.085], [0.13, 0.13, 0.13], "#E9BE98", "peau", undefined, Q); sp(L, [0, 0.29, 0.078], [0.14, 0.1, 0.13], "#6A4428", "mat", undefined, Q); B(L, [0, 0.19, 0.085], [0.13, 0.04, 0.13], "#C8302E", Q, "laine"); }
}
/** Le mobile du plafond : trois étoiles et une lune, une note chacune. `lum[i]` 0..1. Pend du plafond (`haut`). */
export const ETOILES: V3[] = [[-1.05, -0.62, 0.25], [-0.36, -0.3, 0.5], [0.36, -0.02, 0.5], [1.05, 0.3, 0.25]];
export function mobileEtoiles(L: ListeO, p: V3, haut: number, T: number, lum: number[], cam: V3): void {
  tube(L, [p[0], haut, p[2]], [p[0], p[1] + 1.2, p[2]], 0.03, "#D8C8A0"); const Q = tr(null, [p[0], p[1] + 1.2, p[2]], [0, 0.16 * Math.sin(T * 0.5), 0.03 * Math.sin(T * 0.9)]); C(L, [0, 0, 0], [0.05, 2.5, 0.05], "#C8A050", Q, "bois", [0, 0, PI / 2]); C(L, [0, 0, 0.25], [0.045, 1.1, 0.045], "#C8A050", Q, "bois", [0, 0, PI / 2]);
  ETOILES.forEach((e, i) => { const k = lum[i] ?? 0, a = pt(Q, [e[0], 0, e[2]]), b = pt(Q, [e[0] + 0.05 * Math.sin(T * 0.8 + i), e[1] - 0.8, e[2]]); tube(L, a, b, 0.018, "#E8E0C8"); const S = tr(null, b, [0, 0.3 * Math.sin(T * 0.7 + i * 1.7), 0], 1 + 0.2 * k), c = k > 0.03 ? "#FFD86A" : "#D8B45A", fam: Fam = k > 0.03 ? "lum" : "metal"; if (i === 3) { for (let j = 0; j < 9; j++) { const w = mel(-1.25, 1.25, j / 8), g = 0.16 * Math.cos(w * 0.95) + 0.04; B(L, [-0.2 * Math.cos(w), 0.23 * Math.sin(w), 0], [g, 0.1, 0.09], c, S, fam, [0, 0, -w], 0.6 + 2 * k); } } else for (let j = 0; j < 5; j++) { const w = j / 5 * 2 * PI; B(L, [0.12 * Math.sin(w), 0.12 * Math.cos(w), 0], [0.13, 0.25, 0.08], c, S, fam, [0, 0, -w], 0.6 + 2 * k); } if (k > 0.03) halo(L, b, cam, 0.75, 0.6 * k, true); });
}
/** Lampe de chevet : interrupteur au pied. */
export function veilleuse(L: ListeO, M: M4, on: number): void { C(L, [0, 0.04, 0], [0.34, 0.08, 0.34], "#8A5A3A", M, "bois"); C(L, [0, 0.28, 0], [0.09, 0.44, 0.09], "#8A5A3A", M, "bois"); for (const [y, d] of [[0.56, 0.62], [0.68, 0.54], [0.8, 0.46]]) C(L, [0, y, 0], [d, 0.13, d], on > 0.03 ? "#FFE0A0" : "#C8B890", M, on > 0.03 ? "lum" : "tissu", undefined, 0.3 + 0.9 * on); }

// ------------------------------------------------------------------ Le tablier de maman, sur les épaules de son fils (chapitre 6)
export function tablierMaman(L: ListeO, sq: Sq): void {
  B(L, [0, 0.4, 0.3], [0.7, 0.74, 0.05], CREME, sq.torse, "tissu"); for (const s of [-1, 1]) B(L, [s * 0.26, 0.86, 0], [0.1, 0.26, 0.64], CREME, sq.torse, "tissu"); B(L, [0, 0.1, 0], [1.03, 0.11, 0.66], nuance(CREME, 0.92), sq.torse, "tissu"); B(L, [0, -0.24, 0.36], [0.76, 0.5, 0.05], CREME, sq.bassin, "tissu"); B(L, [0, 0.28, 0.335], [0.36, 0.22, 0.03], nuance(CREME, 0.94), sq.torse, "tissu");
  for (let i = 0; i < 2; i++) sp(L, [0.36, 0.8 - 0.17 * i, 0.335], [0.12, 0.12, 0.06], "#D8504A", "lisse", undefined, sq.torse);
}

// ------------------------------------------------------------------ Les fouilles : ce qui vole, ce qu'on lit
/** Le livre rendu avec onze ans de retard (couverture vers +y). */
export function livre(L: ListeO, M: M4): void { B(L, [0, 0.1, 0], [0.56, 0.2, 0.78], "#A8382E", M, "papier"); B(L, [0.02, 0.1, 0], [0.56, 0.15, 0.74], "#F2E8D0", M, "papier"); pq(L, [0, 0.203, 0], [0.54, 0.75], texLivre(), { M, r: [-PI / 2, 0, 0], rug: 0.8 }); }
/** La fiche de prêt déroulée vers le bas sur `h` (0..1,5) ; M = le haut du papier, face +z. */
export function fiche(L: ListeO, M: M4, h: number): void { if (h < 0.05) return; B(L, [0, -h / 2, -0.012], [0.78, h, 0.015], "#F4ECD2", M, "papier"); const T = texFiche(); pq(L, [0, -h / 2, 0], [0.76, h], T, { M, rug: 0.8 }); C(L, [0, -h, 0], [0.1, 0.8, 0.1], "#EFE4C4", M, "papier", [0, 0, PI / 2]); }
/** Une lettre (`g` choisit l'écriture), une liste, une étiquette : face +z. */
export const lettre = (L: ListeO, M: M4, g = 0, e = 1): void => { B(L, [0, 0, -0.01], [0.48 * e, 0.64 * e, 0.012], "#F6EFDA", M, "papier"); pq(L, [0, 0, 0], [0.48 * e, 0.64 * e], texLettre(g), { M, rug: 0.8 }); };
export const listeCourses = (L: ListeO, M: M4, g = 0, e = 1): void => { B(L, [0, 0, -0.01], [0.42 * e, 0.7 * e, 0.012], "#FFF9E0", M, "papier"); pq(L, [0, 0, 0], [0.42 * e, 0.7 * e], texListe(g), { M, rug: 0.8 }); };
export const texFraises = (): THREE.Texture => texEtiquette("CONFITURE", "DE FRAISES");
/** Ce qui sort des tiroirs. `k` = sorte (0 à 9) ; posé à plat, l'épaisseur selon y. */
export const HAUTEUR = [0.16, 0.02, 0.02, 0.05, 0.12, 0.26, 0.02, 0.05, 0.1, 0.02];
export function bidule(L: ListeO, M: M4, k: number, g: number): void {
  const c = ["#B84A3A", "#3A6A9A", "#D8A03A", "#4A8A5A", "#7A4A8A"][g % 5];
  switch (k) {
    case 0: B(L, [0, 0, 0], [0.44, 0.15, 0.6], c, M, "papier"); B(L, [0.015, 0, 0], [0.44, 0.11, 0.57], "#F2E8D0", M, "papier"); break;
    case 1: B(L, [0, 0, 0], [0.44, 0.014, 0.6], "#FBF6E6", M, "papier"); for (let i = 0; i < 5; i++) B(L, [0, 0.009, -0.2 + 0.1 * i], [0.32, 0.004, 0.025], "#4A5A86", M, "papier"); break;
    case 2: B(L, [0, 0, 0], [0.5, 0.02, 0.34], "#E8D8B8", M, "papier"); B(L, [0, 0.012, -0.06], [0.34, 0.006, 0.16], "#D8C49A", M, "papier", [0, 0.785, 0]); sp(L, [0, 0.014, 0.02], [0.09, 0.02, 0.09], MOUFLE, "lisse", undefined, M); break;
    case 3: C(L, [0, 0, 0], [0.06, 0.62, 0.06], "#C89458", M, "bois", [PI / 2, 0, 0]); sp(L, [0, 0, 0.36], [0.18, 0.06, 0.24], "#D8A468", "bois", undefined, M); break;
    case 4: B(L, [0, 0, 0], [0.6, 0.1, 0.44], g % 2 ? "#F7DC4A" : "#F6F0E2", M, "tissu"); B(L, [0, 0.006, 0], [0.61, 0.1, 0.08], "#D8504A", M, "tissu"); break;
    case 5: sp(L, [0, 0, 0], [0.3, 0.3, 0.3], g % 2 ? MOUFLE : "#C9CACE", "laine", undefined, M); C(L, [0, 0, 0], [0.305, 0.03, 0.305], g % 2 ? "#A02420" : "#A8AAB0", M, "laine", [0.8, 0, 0.4]); break;
    case 6: B(L, [0, 0, 0], [0.34, 0.012, 0.22], "#FBF3DC", M, "papier"); B(L, [0, 0.008, 0], [0.28, 0.004, 0.05], "#8A2A2A", M, "papier"); B(L, [0, 0.008, 0.06], [0.2, 0.004, 0.03], "#8A2A2A", M, "papier"); break;
    case 7: B(L, [0, 0, 0], [0.32, 0.05, 0.44], "#4A3A34", M, "bois"); B(L, [0, 0.028, 0], [0.24, 0.006, 0.36], "#CFE4EE", M, "papier"); sp(L, [0, 0.03, -0.02], [0.12, 0.02, 0.12], "#EFC6A2", "peau", undefined, M); B(L, [0, 0.032, 0.11], [0.18, 0.006, 0.12], "#F7DC4A", M, "papier"); break;
    case 8: B(L, [0, 0, 0], [0.34, 0.09, 0.42], MOUFLE, M, "laine"); B(L, [0, 0, -0.22], [0.36, 0.1, 0.13], CREME, M, "laine"); B(L, [0.2, 0, 0], [0.12, 0.08, 0.22], MOUFLE, M, "laine"); break;
    default: B(L, [0, 0, 0], [0.36, 0.014, 0.66], "#FFF9E0", M, "papier"); for (let i = 0; i < 6; i++) B(L, [-0.04, 0.009, -0.24 + 0.095 * i], [0.22, 0.004, 0.03], "#C2452F", M, "papier");
  }
}
