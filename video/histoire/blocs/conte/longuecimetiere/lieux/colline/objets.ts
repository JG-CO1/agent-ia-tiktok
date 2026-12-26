/** Lieu « colline » : les objets des trois refus, du banc et de l'attente. PUR. Repère M = l'objet posé ou tenu ; +y en haut, +z devant. */
import { nuance } from "../../../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import type { ActeurM } from "../../../atelier/persos";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { BLANCHES, FER, FOSSES, centreCloche, couronne, fleur, halo } from "../../commun";
import { RATIO_PARTITION, RATIO_RECETTE, texJour, texPartition, texRecette } from "./toile";

type Sq = Parameters<NonNullable<ActeurM["plus"]>>[1];
const B = (L: ListeO, p: V3, s: V3, c: string, M: M4, k: Fam = "lisse", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false);
const C = (L: ListeO, p: V3, s: V3, c: string, M: M4, k: Fam = "lisse", r?: V3) => cy(L, p, s, c, k, r, M, undefined, false);

// ------------------------------------------------------------------ La gerbe : la terre recrache les fleurs
const F = FOSSES.maman, N_FLEURS = 96;
/** Endroits où quelqu'un se tient : aucune fleur n'y tombe. */
const PRIS: Array<[number, number, number]> = [[16.5, -1.2, 1.0], [11.7, -1.1, 1.0], [14.1, -6.75, 0.9], [15.4, -6.55, 0.5], [17.9, -3.9, 1.5], [16.9, -7, 0.8]];
type Vol = { x0: number; z0: number; vx: number; vy: number; vz: number; t0: number; tc: number; X: number; Z: number; e: number; c: string; g: number };
const G_FLEUR = 6.4;
const VOLS: Vol[] = Array.from({ length: N_FLEURS }, (_, i) => {
  const vers = i < 46, a = alea(i * 3) * 2 * PI, r = 0.4 + 2.5 * Math.sqrt(alea(i * 7)); // la moitié file vers nous (sud), les autres tout autour
  const vy = (vers ? 3.4 : 5) + 3.8 * alea(i * 5), tc = (vy + Math.sqrt(vy * vy + 2 * G_FLEUR * 0.35)) / G_FLEUR, X = vers ? F.x + 5.2 * (alea(i * 11) - 0.5) : F.x + Math.cos(a) * r * 1.25, Z = vers ? F.z + 1.6 + 5.2 * alea(i * 13) : F.z + Math.sin(a) * r * 1.4;
  const x0 = F.x + 1.4 * (alea(i * 17) - 0.5), z0 = F.z + 3 * (alea(i * 19) - 0.5); return { x0, z0, vx: (X - x0) / tc, vy, vz: (Z - z0) / tc, t0: -0.22 + (i % 8) * 0.06, tc, X, Z, e: 0.62 + 0.4 * alea(i * 23), c: i % 9 === 4 ? "#F7DC4A" : BLANCHES[i % 2], g: alea(i * 29) * 6 };
}).filter((v) => !PRIS.some(([x, z, r]) => Math.hypot(v.X - x, v.Z - z) < r));
/** Les fleurs blanches (et la couronne) projetées par la terre à T = 0, qui retombent puis restent au sol. */
export function gerbe(L: ListeO, T: number): void {
  for (const v of VOLS) { const u = T - v.t0; if (u < 0) continue; const vol = u < v.tc, w = Math.min(u, v.tc), y = vol ? 0.35 + v.vy * w - (G_FLEUR / 2) * w * w : 0.06; fleur(L, tr(null, [v.x0 + v.vx * w, Math.max(0.06, y), v.z0 + v.vz * w], vol ? [u * 2.6 + v.g, v.g, u * 3.1] : [1.35, v.g, 0.15], undefined, "YXZ"), v.c, v.e); }
  const u = T + 0.12, tc = 1.72, k = borne(u / tc); couronne(L, tr(null, [mel(F.x - 0.2, F.x - 0.7, k), 0.5 + 6.1 * k * tc - 3.5 * (k * tc) ** 2 < 0.05 ? 0.05 : 0.5 + 6.1 * k * tc - 3.5 * (k * tc) ** 2, mel(F.z + 0.4, F.z + 4.5, k)], k < 1 ? [u * 3.3, u, 0.4] : [0, 1, 0]), 0.5);
}

// ------------------------------------------------------------------ L'attente : sandwich, seau ; la recherche : loupe
/** Sandwich : `m` bouchées déjà prises (0 à 3), tenu selon x. */
export function sandwich(L: ListeO, M: M4, m = 0): void { const l = 0.62 - 0.12 * m; for (const [y, c, h] of [[0.07, "#D89A4E", 0.09], [0.015, "#8CB84A", 0.04], [-0.02, "#E8746A", 0.045], [-0.08, "#E4AC62", 0.08]] as Array<[number, string, number]>) B(L, [(0.62 - l) / 2, y, 0], [l, h, y > 0.05 ? 0.24 : 0.27], c, M, "papier"); }
/** Seau de tôle retourné : on s'assied dessus (dessus à 0,5). */
export function seau(L: ListeO, M: M4): void { cy(L, [0, 0.25, 0], [0.66, 0.5, 0.66], "#8E9CA4", "tole", undefined, M, undefined, "seau"); C(L, [0, 0.04, 0], [0.76, 0.07, 0.76], "#7A8890", M, "tole"); C(L, [0, 0.505, 0], [0.62, 0.02, 0.62], "#A2B0B8", M, "tole"); }
/** Grande loupe (manche vers −y). */
export function loupe(L: ListeO, M: M4): void { C(L, [0, -0.16, 0], [0.08, 0.34, 0.08], "#7A4A2A", M, "bois"); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; B(L, [0.24 * Math.cos(a), 0.24 + 0.24 * Math.sin(a), 0], [0.05, 0.14, 0.06], "#C8A050", M, "metal", [0, 0, a]); } cy(L, [0, 0.24, 0], [0.42, 0.02, 0.42], "#D8ECF4", "verre", [PI / 2, 0, 0], M, undefined, false); }
/** Petit oiseau posé (`vol` 0) ou qui s'envole ; longueur 0,4. */
export function oiseau(L: ListeO, p: V3, ry: number, T: number, vol = 0): void {
  const M = tr(null, p, [vol * 0.3, ry, 0], 1.15), b = vol > 0.02 ? Math.sin(T * 34) : 0, t = 0.35 * Math.max(0, Math.sin(T * 2.3)) ** 6; sp(L, [0, 0.16, 0], [0.24, 0.24, 0.34], "#5A86B8", "laine", undefined, M); sp(L, [0, 0.13, 0.05], [0.21, 0.2, 0.26], "#F0B070", "laine", undefined, M);
  const H = tr(M, [0, 0.3, 0.12], [t, 0.5 * Math.sin(T * 1.7), 0]); sp(L, [0, 0, 0], [0.19, 0.18, 0.19], "#5A86B8", "laine", undefined, H); B(L, [0, -0.01, 0.12], [0.05, 0.04, 0.09], "#E8A030", H); for (const s of [-1, 1]) { sp(L, [s * 0.07, 0.03, 0.07], [0.035, 0.04, 0.03], "#14141A", "lisse", undefined, H); B(L, [s * (0.13 + 0.12 * vol), 0.18 + 0.06 * vol, -0.03], [vol > 0.02 ? 0.3 : 0.05, 0.03 + (vol > 0.02 ? 0 : 0.13), 0.24], "#466E9C", M, "laine", [0, 0, s * b * 0.8]); if (vol < 0.02) C(L, [s * 0.05, 0.02, 0.02], [0.025, 0.09, 0.025], "#C88030", M); } B(L, [0, 0.17, -0.22], [0.1, 0.03, 0.2], "#466E9C", M, "laine", [0.3, 0, 0]);
}

// ------------------------------------------------------------------ Le boulanger (orange)
/** Toque et pain de pierre sur la stèle ; corbeille de baguettes au pied. M = repère de la tombe (échelle 1). */
export function toquePierre(L: ListeO, M: M4, y: number): void { C(L, [0, y + 0.12, 0], [0.62, 0.26, 0.5], "#D8D0C0", M, "beton"); for (const [x, z] of [[-0.18, 0], [0.18, 0.02], [0, 0.1], [0, -0.1]]) sp(L, [x, y + 0.36, z], [0.44, 0.36, 0.42], "#E2DACA", "beton", undefined, M); }
export function corbeille(L: ListeO, M: M4): void { C(L, [0, 0.2, 0], [0.62, 0.4, 0.62], "#B07A3E", M, "bois"); C(L, [0, 0.4, 0], [0.7, 0.07, 0.7], "#C48E50", M, "bois"); for (let i = 0; i < 6; i++) { const a = i * 1.05; C(L, [0.15 * Math.cos(a), 0.66, 0.15 * Math.sin(a)], [0.15, 0.86, 0.15], i % 2 ? "#DE9A48" : "#E8AC5A", M, "papier", [0.2 * Math.sin(a), 0, -0.2 * Math.cos(a)]); } }
/** La brioche ; `m` = bouchées (0 ou 1). */
export function brioche(L: ListeO, M: M4, m = 0): void { sp(L, [0, 0.14, 0], [0.56, 0.36, 0.52], "#D8892E", "papier", undefined, M); sp(L, [0, 0.36, 0], [0.3, 0.26, 0.28], "#C8761E", "papier", undefined, M); sp(L, [-0.07, 0.45, 0.07], [0.1, 0.05, 0.07], "#F2C078", "lisse", undefined, M); C(L, [0, 0.02, 0], [0.42, 0.1, 0.42], "#E8B468", M, "papier"); if (m) { sp(L, [0, 0.2, 0.22], [0.26, 0.24, 0.14], "#FFF0C0", "papier", undefined, M); for (const x of [-0.1, 0.02, 0.12]) sp(L, [x, 0.26, 0.255], [0.13, 0.13, 0.1], "#FBE4A0", "papier", undefined, M); } }
/** Un sabot de bois (pointe vers +z), semelle à y = 0. `plein` : garni de fleurs séchées. */
export function sabot(L: ListeO, M: M4, c = "#C8924E", plein = false): void { B(L, [0, 0.1, -0.06], [0.36, 0.2, 0.74], c, M, "bois"); sp(L, [0, 0.17, 0.24], [0.38, 0.34, 0.5], c, "bois", undefined, M); sp(L, [0, 0.24, 0.47], [0.16, 0.18, 0.2], nuance(c, 0.9), "bois", undefined, M); B(L, [0, 0.24, -0.38], [0.34, 0.26, 0.1], c, M, "bois"); for (const s of [-1, 1]) B(L, [s * 0.16, 0.24, -0.16], [0.06, 0.22, 0.42], c, M, "bois"); B(L, [0, 0.21, -0.15], [0.26, 0.03, 0.4], "#4A3020", M, "bois"); C(L, [0, 0.32, 0.26], [0.13, 0.03, 0.13], "#C2452F", M, "lisse", [0.3, 0, 0]); if (plein) for (let i = 0; i < 4; i++) fleur(L, tr(M, [0.07 * (i - 1.5), 0.24, -0.16 + 0.05 * (i % 2)], [0.1 * (i - 1.5), i, 0.12 * (1.5 - i)]), ["#E8A03A", "#D8662E", "#F2C84A"][i % 3], 0.9); }
/** La recette (feuille, face +z), `l` = largeur. */
export function recette(L: ListeO, M: M4, l = 0.5): void { B(L, [0, 0, -0.012], [l, l / RATIO_RECETTE, 0.015], "#F2E2BC", M, "papier"); pq(L, [0, 0, 0], [l, l / RATIO_RECETTE], texRecette(), { M, rug: 0.8 }); }
/** Coiffe et tablier de boulangère. */
export function coiffe(L: ListeO, sq: Sq): void { bx(L, [0, 0.9, -0.04], [0.86, 0.22, 0.8], "#FBF8F0", "tissu", undefined, sq.tete, undefined, false); sp(L, [0, 1.04, -0.06], [0.8, 0.36, 0.76], "#FBF8F0", "tissu", undefined, sq.tete); }
export function tablier(L: ListeO, sq: Sq, c = "#FBF6EA", c2 = nuance(c, 0.92)): void { bx(L, [0, 0.44, 0.285], [0.66, 0.74, 0.04], c, "tissu", undefined, sq.torse, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.25, 0.88, 0], [0.09, 0.24, 0.57], c, "tissu", undefined, sq.torse, undefined, false); bx(L, [0, 0.12, 0], [0.99, 0.1, 0.58], c2, "tissu", undefined, sq.torse, undefined, false); bx(L, [0, -0.28, 0.375], [0.74, 0.46, 0.04], c, "tissu", undefined, sq.bassin, undefined, false); }
/** Bonnet de nuit à pompon. */
export function bonnetNuit(L: ListeO, sq: Sq, c: string, T: number): void { bx(L, [0, 0.9, 0], [0.92, 0.18, 0.9], "#FBF6EA", "laine", undefined, sq.tete, undefined, false); let M = tr(sq.tete, [0, 0.98, 0]); for (let i = 0; i < 4; i++) { const s = 0.72 - 0.16 * i; bx(L, [0, 0.12, 0], [s, 0.26, s], i % 2 ? "#FBF6EA" : c, "laine", undefined, M, undefined, false); M = tr(M, [0, 0.22, 0], [0.1 * Math.sin(T * 9), 0, 0.34 + 0.1 * Math.sin(T * 11 + i)]); } sp(L, [0, 0.08, 0], [0.24, 0.24, 0.24], "#FBF6EA", "laine", undefined, M); }

// ------------------------------------------------------------------ La cocotte (rouge)
export const ROUGE = "#D8281E";
/** La cocotte ÉNORME (diamètre 1,5, poignées selon x, dessus à 0,94) sans couvercle. */
export function cocotte(L: ListeO, M: M4, nom: string | false = false): void {
  cy(L, [0, 0.46, 0], [1.5, 0.84, 1.5], ROUGE, "lisse", undefined, M, undefined, nom); C(L, [0, 0.06, 0], [1.3, 0.12, 1.3], nuance(ROUGE, 0.72), M); C(L, [0, 0.9, 0], [1.6, 0.09, 1.6], nuance(ROUGE, 0.86), M); C(L, [0, 0.93, 0], [1.36, 0.05, 1.36], "#F6EEDC", M); C(L, [0, 0.945, 0], [1.26, 0.03, 1.26], "#C88A3E", M);
  for (const s of [-1, 1]) { for (const z of [-0.22, 0.22]) B(L, [s * 0.84, 0.7, z], [0.24, 0.13, 0.12], nuance(ROUGE, 0.86), M); B(L, [s * 0.95, 0.7, 0], [0.13, 0.14, 0.56], nuance(ROUGE, 0.86), M); }
}
/** Son couvercle (dessous à y = 0). */
export function couvercle(L: ListeO, M: M4): void { C(L, [0, 0.05, 0], [1.6, 0.1, 1.6], ROUGE, M); C(L, [0, 0.14, 0], [1.3, 0.1, 1.3], nuance(ROUGE, 1.08), M); C(L, [0, 0.21, 0], [0.86, 0.07, 0.86], nuance(ROUGE, 1.14), M); C(L, [0, 0.29, 0], [0.16, 0.12, 0.16], "#2A2624", M, "metal"); C(L, [0, 0.38, 0], [0.32, 0.1, 0.32], "#D8B45A", M, "metal"); }
/** Louche. */
export function louche(L: ListeO, M: M4): void { B(L, [0, 0.3, 0], [0.05, 0.9, 0.05], "#C8D0D6", M, "metal"); sp(L, [0, -0.18, 0.04], [0.24, 0.16, 0.24], "#C8D0D6", "metal", undefined, M); }

// ------------------------------------------------------------------ Le vieux Lucien (bleu)
/** Béret bleu et canne, posés sur la pierre. M = repère de la tombe ; y = dessus. */
export function beret(L: ListeO, M: M4): void { C(L, [0, 0.07, 0], [0.8, 0.12, 0.8], "#2E4E86", M, "laine"); C(L, [0.04, 0.15, 0], [0.62, 0.08, 0.62], "#355A98", M, "laine"); C(L, [0, 0.22, 0], [0.05, 0.1, 0.05], "#2E4E86", M, "laine"); }
export function canne(L: ListeO, M: M4): void { C(L, [0, 0.82, 0], [0.08, 1.64, 0.08], "#6A4428", M, "bois"); B(L, [0, 1.66, 0.1], [0.09, 0.09, 0.32], "#6A4428", M, "bois"); }

// ------------------------------------------------------------------ La dame du banc : tout ce qu'elle essaie
/** Le calendrier dans ses mains : `n` = jour affiché, `ep` = épaisseur (il gonfle au fil des saisons). Face +z. */
export function calendrier(L: ListeO, M: M4, n: number, ep: number): void { B(L, [0, 0, -ep / 2 - 0.02], [0.6, 0.66, 0.05], "#7A3A2A", M, "cuir"); for (let i = 0; i < 6; i++) B(L, [0.008 * Math.sin(i * 2.3), 0.006 * Math.cos(i * 3), ep * ((i + 0.5) / 6 - 0.5)], [0.56, 0.62, ep / 6 - 0.004], i % 2 ? "#F6F0E0" : "#EAE2CE", M, "papier"); pq(L, [0, 0, ep / 2 + 0.006], [0.56, 0.6125], texJour(n), { M, rug: 0.8 }); }
/** Pupitre et sa partition (face +z), hauteur 1,9. */
export function pupitre(L: ListeO, M: M4): void { C(L, [0, 0.7, 0], [0.07, 1.4, 0.07], FER, M, "metal"); for (let i = 0; i < 3; i++) B(L, [0.2 * Math.sin(i * 2.1), 0.06, 0.2 * Math.cos(i * 2.1)], [0.07, 0.07, 0.5], FER, M, "metal", [0.2, i * 2.1, 0]); const Q = tr(M, [0, 1.55, 0.02], [-0.3, 0, 0]); B(L, [0, 0, -0.03], [1.1, 0.76, 0.04], "#5A3E28", Q, "bois"); B(L, [0, -0.38, 0.06], [1.1, 0.05, 0.16], "#5A3E28", Q, "bois"); pq(L, [0, 0, 0.005], [1.0, 1.0 / RATIO_PARTITION], texPartition(), { M: Q, rug: 0.8 }); }
/** Bocal et poisson rouge qui tourne (diamètre 0,8, fond à y = 0). */
export function bocal(L: ListeO, M: M4, T: number): void { sp(L, [0, 0.36, 0], [0.76, 0.66, 0.76], "#8CC8E4", "verre", undefined, M); sp(L, [0, 0.33, 0], [0.7, 0.54, 0.7], "#A8DCF0", "verre", undefined, M); C(L, [0, 0.67, 0], [0.52, 0.06, 0.52], "#D8F0F8", M, "verre"); C(L, [0, 0.07, 0], [0.42, 0.07, 0.42], "#E8D8A8", M, "platre"); const a = T * 2.6, P = tr(M, [0.17 * Math.cos(a), 0.38 + 0.05 * Math.sin(T * 3), 0.24 * Math.sin(a) + 0.12], [0, -a, 0]); sp(L, [0, 0, 0], [0.17, 0.2, 0.3], "#FF6A1E", "lum", undefined, P, 0.75); B(L, [0.06 * Math.sin(T * 16), 0.01, -0.2], [0.03, 0.2, 0.16], "#FF8A3A", P, "lum", [0, 0.6 * Math.sin(T * 16), 0]); for (const s of [-1, 1]) sp(L, [s * 0.07, 0.04, 0.09], [0.04, 0.05, 0.04], "#1A1418", "lisse", undefined, P); }
/** Halo coloré d'une cloche entendue de très loin (au sommet de la colline). */
export function loin(L: ListeO, id: string, cam: V3, k: number): void { halo(L, centreCloche(id), cam, 3, k, true); }
void tube; void lisse; void pt;
