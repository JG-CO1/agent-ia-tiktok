/**
 * Lieu « borne » : la place ronde, la Borne au milieu (0, 0, 0), le vieux mur au fond (−z), l'école en face (+z). PUR. On regarde surtout vers −z ; la tour monte au-dessus du mur.
 * La Borne : colonne de pierre claire, une main creusée dans la face avant, une rainure qui monte jusqu'au cadran de verre. Aucun rouge, aucun or, aucune brique.
 */
import { arbre, banc, lampadaire, maison, nuance, repere, sol as dalle, touffes } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { texPanneau } from "../../../atelier/toile";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { texEcole, texGrave, texMot } from "./toile";

// ------------------------------------------------------------------ Géographie
export const R_PLACE = 13, Z_MUR = -12.5, H_COURS = 0.84, N_COURS = 16, Z_ECOLE = 19;
/** Marche ronde de la Borne : rayon, hauteur. On pose la main debout sur cette marche. */
export const MARCHE = { r: 1.8, h: 0.14 } as const;
/** Milieu de la main creusée, milieu du cadran. */
export const EMPREINTE: V3 = [0, 1.55, 0.53], CADRAN: V3 = [0, 2.86, 0.5];
/** Hauteur du sol de la place. */
export const sol = (x: number, z: number): number => (Math.hypot(x, z) < MARCHE.r ? MARCHE.h : 0);
export const plat = (): number => 0;
export const au = (x: number, z: number): V3 => [x, sol(x, z), z];
/** Le banc près de la Borne, le tableau des oublis. */
export const BANC = { p: [3.42, 0, 1.5] as V3, ry: PI + 0.12, l: 2.5 }, TABLEAU: V3 = [-5.6, 0, -2.4];

// ------------------------------------------------------------------ La Borne
const PIERRE = "#D9D7D0", OMBRE = "#B4B3AE", CREUX = "#6C7484";
/** Colonne et socle (les lumières sont dans `feuBorne`). */
export function borne(L: ListeO): void {
  cy(L, [0, 0.07, 0], [2 * MARCHE.r, 0.14, 2 * MARCHE.r], "#C6C4BE", "pierre", undefined, null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, 0.066, 0], [2.5, 0.13, 2.5], "#C6C4BE", "pierre", [0, (i * PI) / 6, 0], null, undefined, "marche");
  cy(L, [0, 0.24, 0], [1.72, 0.24, 1.72], OMBRE, "beton", undefined, null, undefined, "socle de la Borne");
  bx(L, [0, 1.36, 0], [1.02, 2.1, 0.9], PIERRE, "beton", undefined, null, undefined, "la Borne");
  bx(L, [0, 0.46, 0], [1.2, 0.2, 1.08], nuance(PIERRE, 1.04), "beton", undefined, null, undefined, false);
  bx(L, [0, 2.34, 0], [1.2, 0.16, 1.08], nuance(PIERRE, 1.04), "beton", undefined, null, undefined, false);
  for (const x of [-1, 1]) for (const z of [-1, 1]) cy(L, [x * 0.5, 1.4, z * 0.44], [0.17, 1.78, 0.17], nuance(PIERRE, 0.95), "beton", undefined, null, undefined, false);
  // tête ronde et cadran de verre
  cy(L, [0, CADRAN[1], 0], [1.3, 0.86, 1.3], PIERRE, "beton", [PI / 2, 0, 0], null, undefined, "tête de la Borne");
  cy(L, [0, CADRAN[1], 0.44], [1.16, 0.08, 1.16], "#8E98A6", "metal", [PI / 2, 0, 0], null, undefined, false);
  cy(L, [0, CADRAN[1], 0.462], [0.98, 0.07, 0.98], "#1A2C56", "lisse", [PI / 2, 0, 0], null, undefined, false);
  sp(L, [0, 3.56, 0], [0.24, 0.24, 0.24], nuance(PIERRE, 1.05), "beton");
  // la plaque et sa main creusée (main d'adulte : trop grande pour Nino)
  bx(L, [0, 1.56, 0.462], [0.78, 1.0, 0.07], nuance(PIERRE, 1.07), "beton", undefined, null, undefined, false);
  for (const q of mainCreusee()) bx(L, q.p, q.s, CREUX, "sans", [0, 0, q.r], null, undefined, false);
  bx(L, [0, 2.17, 0.5], [0.05, 0.26, 0.012], CREUX, "sans", undefined, null, undefined, false);
  pq(L, [0, 0.8, 0.462], [0.84, 0.3], texGrave(["UN VRAI SOUVENIR"], 1024, 366, "#565A66"), { alpha: true, rug: 0.9 });
  // petite plante au pied, côté ombre
  touffes(L, -1.3, -1.2, 1.2, 0.8, 5, 0, "#7E9A6A", 0, 4);
}
/** Paume et cinq doigts, creusés dans la plaque (main droite vue de dos). */
function mainCreusee(): Array<{ p: V3; s: V3; r: number }> {
  const z = 0.5, y = EMPREINTE[1] - 0.1;
  return [{ p: [0.02, y - 0.02, z], s: [0.36, 0.34, 0.016], r: 0 }, ...[-0.13, -0.03, 0.07, 0.17].map((x, i) => ({ p: [x, y + 0.29 + [0, 0.035, 0.02, -0.03][i], z] as V3, s: [0.076, [0.3, 0.36, 0.33, 0.25][i], 0.016] as V3, r: [0.08, 0.02, -0.03, -0.1][i] })), { p: [-0.24, y + 0.0, z], s: [0.085, 0.27, 0.016], r: 0.62 }];
}
/** Les lumières de la Borne : `main` = la main creusée s'allume, `monte` = la lumière monte dans la rainure, `cadran` = éclat du cadran, le tout de 0 à 1. */
export function feuBorne(L: ListeO, o: { main: number; monte: number; cadran: number }): void {
  if (o.main > 0.02) for (const q of mainCreusee()) bx(L, [q.p[0], q.p[1], q.p[2] + 0.004], [q.s[0] * 0.86, q.s[1] * 0.9, 0.016], "#9CD0FF", "lum", [0, 0, q.r], null, 0.35 + 1.5 * o.main, false);
  if (o.monte > 0.02) { const h = 0.26 * o.monte; bx(L, [0, 2.04 + h / 2, 0.506], [0.05, h, 0.016], "#BFE2FF", "lum", undefined, null, 1.9, false); for (const s of [-1, 1]) if (o.monte > 0.6) bx(L, [s * 0.3 * (o.monte - 0.6) * 2.5, 2.34, 0.55], [0.6 * (o.monte - 0.6) * 2.5, 0.035, 0.016], "#BFE2FF", "lum", undefined, null, 1.6, false); }
  if (o.cadran > 0.02) cy(L, [0, CADRAN[1], 0.49], [0.95, 0.02, 0.95], "#2F6ED0", "lum", [PI / 2, 0, 0], null, 0.12 + 0.62 * o.cadran, false);
}

// ------------------------------------------------------------------ Le vieux mur et sa fissure
/** Tracé de la fissure (presque un éclair) : [hauteur, abscisse], du sol au ciel. */
const ECLAIR: Array<[number, number]> = [[0, 0.5], [2.1, -0.35], [3.0, 0.75], [5.0, -0.25], [6.1, 1.05], [8.6, 0.1], [9.8, 1.35], [13.6, 0.75]];
export const xFissure = (y: number): number => { let i = 1; while (i < ECLAIR.length - 1 && y > ECLAIR[i][0]) i++; const [a, b] = [ECLAIR[i - 1], ECLAIR[i]], k = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; };
export const H_MUR = N_COURS * H_COURS;
const X_G = -10.5, X_D = 7.4;
/** Profil du haut : une ruine qui descend vers la droite et laisse voir la tour. */
const haut = (x: number): number => (x < -8 ? 8.2 : x < -5 ? 10.6 : x < 3.2 ? 13.6 : x < 4.8 ? 10.4 : x < 6 ? 7.4 : 5.0) - 0.9 * alea(Math.floor(x * 0.7) + 40);
type Pierre = { x0: number; x1: number; j: number; d: boolean; c: string };
const PIERRES: Pierre[] = (() => {
  const P: Pierre[] = [], C = ["#A9A59C", "#B4AFA4", "#9E9C98", "#ACA699", "#A3A29E", "#B8B3A6"];
  for (let j = 0; j < N_COURS; j++) {
    const y = (j + 0.5) * H_COURS, xc = xFissure(y); let x = X_G - 1.2 * alea(j * 7), i = 0;
    while (x < X_D) {
      const l = 1.25 + 1.15 * alea(j * 31 + i * 7); let x1 = Math.min(X_D + 0.6 * alea(j), x + l);
      if (x < xc && x1 > xc - 0.4) x1 = xc; // la fissure passe entre deux pierres
      if (haut((x + x1) / 2) > y) P.push({ x0: x, x1, j, d: x >= xc - 1e-6, c: C[Math.floor(alea(j * 13 + i * 5) * 6)] });
      x = x1; i++;
    }
  }
  return P;
})();
/** Pierres du pan qui glisse (en haut, à droite de la fissure). */
const PAN = (p: Pierre) => p.d && p.j >= 8;
const PIVOT: V3 = [4.9, 8 * H_COURS, Z_MUR];
/**
 * Le mur. `f` = la fissure monte (0 au sol, 1 au ciel) ; `o` = elle s'ouvre (0..1) ; `g` = le pan du haut glisse (0..1). À 0 partout : un mur intact, d'un seul tenant.
 */
export function mur(L: ListeO, f = 0, o = 0, g = 0): void {
  const y1 = f * (H_MUR + 0.4), M = tr(tr(null, [PIVOT[0] + 1.15 * g, PIVOT[1] - 0.05 * g, PIVOT[2] + 0.16 * g], [0.04 * g, 0, -0.1 * g]), [-PIVOT[0], -PIVOT[1], -PIVOT[2]]);
  for (const p of PIERRES) {
    const y = (p.j + 0.5) * H_COURS, ou = o * Math.min(1, Math.max(0, (y1 - y) / 2)) * (0.08 + 0.042 * y), dx = p.d ? ou * 0.6 : -ou * 0.4, bord = Math.abs((p.d ? p.x0 : p.x1) - xFissure(y)) < 0.02;
    const e = 1.5 + 0.16 * (alea(p.j * 3 + p.x0 * 5) - 0.5), r = bord ? ou * 0.12 * (alea(p.j * 9) - 0.5) : 0;
    bx(L, [(p.x0 + p.x1) / 2 + dx, y, Z_MUR], [p.x1 - p.x0 - 0.012, H_COURS - 0.012, e], p.c, "pierre", [0, 0, r], PAN(p) && g > 0 ? M : null, undefined, "vieux mur");
    if (bord && p.d && f > 0 && y1 > y - H_COURS / 2) { // la fissure elle-même : un trait sombre brisé, qui court avant que le mur s'ouvre
      const yb = Math.min(y1, y + H_COURS / 2), ya = y - H_COURS / 2, xa = xFissure(ya), xb = xFissure(yb), l = Math.hypot(xb - xa, yb - ya); if (l < 0.02 || ou > 0.14) continue;
      const w = 0.07 + 0.12 * Math.min(1, (y1 - y) / 4); bx(L, [(xa + xb) / 2, (ya + yb) / 2, Z_MUR + 0.79], [w, l + 0.06, 0.06], "#24202A", "sans", [0, 0, -Math.atan2(xb - xa, yb - ya)], null, undefined, false);
    }
  }
  if (f < 1 || o < 0.5) return;
  for (let i = 0; i < 26; i++) { const x = 0.4 + 3.4 * alea(i * 3) - 0.6, z = Z_MUR + 1.1 + 1.6 * alea(i * 7), e = 0.22 + 0.4 * alea(i * 11); if (g > 0.98) bx(L, [x, e * 0.36, z], [e, e * 0.8, e * 0.9], ["#A9A59C", "#9E9C98", "#B8B3A6"][i % 3], "pierre", [0.3 * alea(i), i, 0.2], null, undefined, i % 4 ? false : "éboulis"); } // les pierres tombées restent là
}
/** Mousse, inscription et lierre : ce qui est accroché au mur (loin de la fissure). */
function surMur(L: ListeO): void {
  pq(L, [-4.75, 3.7, Z_MUR + 0.86], [5.0, 1.66], texGrave(["LE DERNIER,", "ON N'Y TOUCHE PAS"], 1024, 340, "#3E4250"), { alpha: true, rug: 0.95 });
  for (let i = 0; i < 46; i++) { const u = alea(i * 3), x = -9.6 + 2.4 * u + 0.5 * Math.sin(i), y = 0.3 + 6.4 * alea(i * 7) * (1 - 0.5 * u); bx(L, [x, y, Z_MUR + 0.86], [0.36, 0.3, 0.1], ["#6E9460", "#86A86E", "#5E8456"][i % 3], "herbe", [0.3, 0, i], null, undefined, false); }
}

// ------------------------------------------------------------------ L'école
export type OptEcole = { lum?: number; pluie?: boolean };
/** Façade de l'école, face vers +z local, z = 0 au ras du mur ; l'auvent avance de 2,9 u ; la porte est au milieu. */
export function ecole(L: ListeO, M: M4, o: OptEcole = {}): void {
  const B = (p: V3, s: V3, c: string, k: Fam = "platre", r?: V3, lum?: number, nom: string | false = false) => bx(L, p, s, c, k, r, M, lum, nom);
  const C = o.pluie ? "#C9CBBE" : "#DCD8C6", f = o.lum ?? 0.7;
  B([0, 3.2, -2.5], [15, 6.4, 5], C, "platre", undefined, undefined, "école"); B([0, 0.45, 0.02], [15.1, 0.9, 0.1], "#8E98A2", "pierre"); B([0, 6.5, -2.4], [15.6, 0.3, 5.6], "#EDEBE2", "platre");
  for (let i = 0; i < 6; i++) B([0, 6.75 + i * 0.36, -2.4 - i * 0.02], [15.4 - i * 1.9, 0.38, 5.3 - i * 0.75], i % 2 ? "#5C7086" : "#546880", "beton");
  // horloge et enseigne
  cy(L, [0, 7.5, 0.72], [1.5, 0.16, 1.5], "#F6F4EC", "lisse", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 7.5, 0.66], [1.74, 0.14, 1.74], "#4A5E78", "metal", [PI / 2, 0, 0], M, undefined, false); B([0, 7.72, 0.83], [0.07, 0.5, 0.02], "#26304A", "sans"); B([0.2, 7.42, 0.83], [0.44, 0.07, 0.02], "#26304A", "sans", [0, 0, -0.35]);
  pq(L, [0, 5.35, 0.08], [4.6, 1.15], texEcole(), { M, rug: 0.35 });
  // porte à deux battants, fenêtres et guirlandes de papier
  B([0, 1.75, 0.05], [2.5, 3.5, 0.14], "#EDEBE2", "bois"); for (const s of [-1, 1]) { B([s * 0.56, 1.66, 0.11], [1.06, 3.2, 0.1], "#3F7A8C", "bois", undefined, undefined, false); B([s * 0.56, 2.35, 0.17], [0.7, 1.2, 0.03], f > 0.05 ? "#F6DDB0" : "#9FB4C4", f > 0.05 ? "lum" : "lisse", undefined, 0.35 + 0.6 * f); sp(L, [s * 0.14, 1.5, 0.22], [0.12, 0.12, 0.12], "#C8CED6", "metal", undefined, M); }
  for (const x of [-6, -3.6, 3.6, 6]) {
    B([x, 2.65, 0.03], [1.7, 1.9, 0.1], "#EDEBE2", "bois"); B([x, 2.65, 0.08], [1.46, 1.66, 0.04], f > 0.05 ? "#F6DDB0" : "#9FB4C4", f > 0.05 ? "lum" : "lisse", undefined, 0.3 + 0.55 * f); for (const [a, b] of [[0.07, 1.7], [1.5, 0.07]]) B([x, 2.65, 0.115], [a, b, 0.03], "#EDEBE2", "bois"); B([x, 1.64, 0.16], [1.9, 0.12, 0.34], "#D2CFC2", "pierre");
    for (let i = 0; i < 4; i++) B([x - 0.5 + i * 0.33, 3.2 - 0.05 * (i % 2), 0.13], [0.2, 0.24, 0.012], ["#4AA0C8", "#7AB86A", "#F2F0E6", "#8A7AC8"][i], "papier", [0, 0, 0.78]);
  }
  // l'auvent
  const y = 3.85, a = 2.9; B([0, y + 0.1, a / 2], [6.6, 0.16, a + 0.1], "#5C7086", "tole", [0.06, 0, 0], undefined, "auvent"); B([0, y - 0.04, a], [6.7, 0.24, 0.12], "#EDEBE2", "bois"); for (const x of [-3.1, 3.1]) { cy(L, [x, y / 2, a - 0.12], [0.18, y, 0.18], "#EDEBE2", "bois", undefined, M, undefined, "poteau de l'auvent"); }
  for (const x of [-3.1, -1.05, 1.05, 3.1]) B([x, y - 0.16, a / 2], [0.12, 0.16, a], "#D9D6CA", "bois");
  // vie : patères et un sac oublié, dessin scotché, marelle
  B([-2.35, 1.72, 0.12], [1.4, 0.12, 0.06], "#A87C52", "bois"); for (let i = 0; i < 4; i++) B([-2.85 + i * 0.33, 1.62, 0.2], [0.05, 0.14, 0.14], "#C8CED6", "metal"); B([-2.52, 1.2, 0.26], [0.42, 0.62, 0.24], "#3E8E86", "tissu"); B([-2.52, 1.02, 0.4], [0.3, 0.24, 0.08], "#357C75", "tissu");
  pq(L, [2.32, 2.0, 0.12], [1.15, 0.86], texMot(["CE SOIR,", "QUI VIENT", "TE CHERCHER ?"], "#FBF8EA", "#2E5A8C"), { M, r: [0, 0, -0.04], rug: 0.9 });
}

// ------------------------------------------------------------------ Le tableau des oublis, le panneau de la Borne
function tableau(L: ListeO): void {
  const M = repere(TABLEAU, 0.5), B = (p: V3, s: V3, c: string, k: Fam = "bois", nom: string | false = false) => bx(L, p, s, c, k, undefined, M, undefined, nom);
  for (const x of [-1.35, 1.35]) B([x, 1.5, 0], [0.16, 3.0, 0.16], "#6E7E92", "metal", "tableau"); B([0, 1.95, 0], [2.7, 1.9, 0.1], "#9A7C5C", "papier", "tableau"); B([0, 2.98, 0.02], [3.0, 0.16, 0.34], "#5C7086", "tole");
  pq(L, [0, 2.72, 0.075], [2.5, 0.36], texPanneau({ lignes: ["SOUVENIRS PERDUS"], fond: "#24508C", encre: "#FFFFFF", bord: "#24508C", ratio: 0.144, neuf: true }), { M, rug: 0.5 });
  const P: Array<[number, number, number, string[], string]> = [[-0.66, 1.98, 0.03, ["J'AI OUBLIÉ", "LE NOM DE", "MON CHIEN"], "#FBF8EA"], [0.66, 2.02, -0.04, ["QUI SE SOUVIENT", "DE MA CHANSON ?"], "#DCEBF6"], [0.62, 1.3, 0.05, ["TROUVÉ :", "UN DIMANCHE"], "#E6F2DC"], [-0.68, 1.22, -0.03, ["C'ÉTAIT OÙ,", "CHEZ MOI ?"], "#F2E6F0"]];
  for (const [x, y, r, t, c] of P) pq(L, [x, y, 0.08], [1.14, x < 0 && y > 1.6 ? 0.86 : 0.62], texMot(t, c), { M, r: [0, 0, r], rug: 0.9 });
}
function panneau(L: ListeO): void {
  const M = repere([5.9, 0, -3.1], -0.42); for (const x of [-0.95, 0.95]) cy(L, [x, 1.25, 0], [0.12, 2.5, 0.12], "#6E7E92", "metal", undefined, M, undefined, "poteau du panneau");
  bx(L, [0, 2.45, 0], [2.5, 1.5, 0.1], "#EDEBE2", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.45, 0.06], [2.36, 1.36], texPanneau({ titre: "LA BORNE", lignes: ["UN SEUL SOUVENIR", "À LA FOIS"], fond: "#F4F6F8", encre: "#24508C", bord: "#24508C", ratio: 0.576, neuf: true }), { M, rug: 0.4 });
}

// ------------------------------------------------------------------ La ville autour
const LAMPES: Array<[number, number, number]> = [[-9.2, -6.6, 0.9], [9.4, -5.4, -1.0], [-10.8, 5.6, PI / 2 + 0.4], [10.8, 5.8, -PI / 2 - 0.4]];
export const FEUX: V3[] = LAMPES.map(([x, z, r]) => [x + Math.sin(r) * 1.05, 5.25, z + Math.cos(r) * 1.05]);
const MAISONS: Array<[number, number, number, number, number, string, string, string]> = [ // x, z, ry, largeur, hauteur, mur, toit, volets
  [-17.5, -4.5, PI / 2, 8, 7.2, "#C9CFC6", "#5E7288", "#6E9A96"], [-17.8, 4.4, PI / 2, 8.4, 6.4, "#D6CFC0", "#6A7A86", "#5E86A8"], [-15.8, 13.2, PI * 0.78, 7.4, 7.6, "#B9C6D2", "#54687E", "#8AA68A"],
  [17.6, -6.8, -PI / 2, 8, 6.6, "#D4CCBE", "#5E7288", "#6E9A96"], [18.0, 2.4, -PI / 2, 8.6, 7.8, "#BCC9D0", "#65788A", "#C9CFD6"], [15.9, 12.6, -PI * 0.78, 7.6, 6.6, "#CBD0C2", "#546880", "#5E86A8"],
  [-15.5, -17.5, 0.5, 9, 9.4, "#C2C8CE", "#5E7288", "#7E94A8"], [-7.0, -21.5, 0, 9.5, 8.6, "#CEC8BA", "#65788A", "#6E9A96"],
];
export type Moment = "jour" | "soir" | "nuit";
/** Façades : fenêtres allumées selon l'heure. */
function ville(L: ListeO, m: Moment): void {
  const on = m === "nuit" ? 0.62 : m === "soir" ? 0.4 : 0;
  MAISONS.forEach(([x, z, ry, l, h, c, toit, v], i) => maison(L, repere([x, 0, z], ry), { l, h, p: 6, c, toit, volets: v, porte: ["#3E6A78", "#54687E", "#4E7A66"][i % 3], cheminee: false, lum: (k) => (on && alea(i * 17 + k * 5) < on ? 0.55 : 0) }));
}
/** Sol : pavés ronds, anneaux de pierre claire, rayons. */
function pavage(L: ListeO): void {
  dalle(L, 0, 0, 90, 90, "#A7A8A6", "pave", -0.02, 0.4); cy(L, [0, -0.1, 0], [2 * R_PLACE, 0.2, 2 * R_PLACE], "#B7B4AC", "pave", undefined, null, undefined, "sol");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + PI / 12; for (let q = 0; q < 3; q++) bx(L, [Math.sin(a) * (3.4 + 3.2 * q), 0.006, Math.cos(a) * (3.4 + 3.2 * q)], [0.3, 0.02, 3.1], "#D2D0CA", "pierre", [0, a, 0], null, undefined, false); }
  for (const [r, n] of [[5.0, 30], [11.6, 62]]) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; bx(L, [Math.sin(a) * r, 0.008, Math.cos(a) * r], [(2 * PI * r) / n - 0.05, 0.022, 0.42], i % 5 ? "#C9C7C0" : "#9FB2C6", "pierre", [0, a, 0], null, undefined, false); }
}
/** Le décor de la place. `moment` : heure ; `m` : « intact », « fendu » (après le premier souvenir de Nino) ou « rien » (le mur bouge : il est dans `mobile`). */
export function place(moment: Moment, m: "intact" | "fendu" | "rien"): ListeO {
  const L = liste(); pavage(L); borne(L); surMur(L); if (m === "intact") mur(L); else if (m === "fendu") mur(L, 1, 1, 1);
  ville(L, moment); ecole(L, repere([0, 0, Z_ECOLE], PI), { lum: moment === "jour" ? 0 : 0.6 }); tableau(L); panneau(L);
  LAMPES.forEach(([x, z, r]) => lampadaire(L, [x, 0, z], r, moment === "jour" ? 0 : moment === "soir" ? 0.7 : 1, 5.45));
  arbre(L, [-11.6, 0, 0.6], 8.2, 0, { c: "#7FA06E", tronc: "#75685C", g: 2 }); arbre(L, [11.8, 0, -1.2], 7.4, 0, { c: "#86A878", tronc: "#75685C", g: 5 }); touffes(L, -11.6, 0.6, 2.4, 2.4, 14, 0, "#7E9A6A"); touffes(L, 11.8, -1.2, 2.4, 2.4, 14, 0, "#7E9A6A", 0, 9);
  banc(L, repere([-10.6, 0, 2.6], PI / 2 + 0.25), 2.6, "#8C9AA6"); // un fil de fanions pâles entre deux réverbères, un vélo contre le tableau
  const a: V3 = [-9.2, 5.2, -6.6], b: V3 = [9.4, 5.2, -5.4]; let p0 = a; for (let i = 1; i <= 12; i++) { const u = i / 12, p: V3 = [a[0] + (b[0] - a[0]) * u, 5.2 + 1.9 * u * (1 - u) * -1, a[2] + (b[2] - a[2]) * u]; tube(L, p0, p, 0.05, "#5A6472", "sans"); p0 = p; }
  return L;
}
/** Le décor du souvenir : l'école sous la pluie, face à nous (façade à z = −3, donc auvent jusqu'à z ≈ 0). */
export const Z_FAC = -3;
export function sousLaPluie(): ListeO {
  const L = liste(); dalle(L, 0, 6, 70, 50, "#7F8D9A", "pave", 0, 0.4); ecole(L, repere([0, 0, Z_FAC], 0), { lum: 1, pluie: true });
  for (const [x, z, l, p] of [[4.2, 3.2, 3.4, 1.5], [-3.6, 5.0, 2.6, 1.2], [1.0, 7.4, 4.2, 1.7], [7.6, 6.2, 2.6, 1.4], [-7.4, 2.8, 2.8, 1.3]]) { cy(L, [x, 0.006, z], [l, 0.02, p], "#93A9BE", "lisse", undefined, null, undefined, false); cy(L, [x - 0.2, 0.012, z + 0.05], [l * 0.72, 0.02, p * 0.66], "#AFC4D6", "lisse", undefined, null, undefined, false); }
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) cy(L, [s * (8.4 + i * 0.62), 1.0, 1.2], [0.08, 2.0, 0.08], "#5C7086", "metal", undefined, null, undefined, i % 3 ? false : "grille"); bx(L, [s * 11.0, 1.85, 1.2], [5.6, 0.09, 0.09], "#5C7086", "metal", undefined, null, undefined, false); bx(L, [s * 11.0, 0.3, 1.2], [5.6, 0.5, 0.3], "#A6AAA8", "pierre", undefined, null, undefined, "muret"); }
  arbre(L, [-10.4, 0, -1.2], 8.0, 0, { c: "#6E8E74", tronc: "#66605C", g: 1 }); arbre(L, [10.6, 0, -2.0], 8.8, 0, { c: "#66866E", tronc: "#66605C", g: 4 });
  for (const [x, c, h] of [[-17, "#8E9CA8", 8], [17, "#98A2A6", 9], [-26, "#869AAA", 10], [26, "#8A98A6", 8.6]] as const) maison(L, repere([x, 0, -7], x < 0 ? 0.3 : -0.3), { l: 8, h, p: 6, c, toit: "#566A80", volets: "#6E8698", porte: "#4A6072", cheminee: false, lum: (k) => (alea(k + x) < 0.35 ? 0.4 : 0) });
  // marelle à la craie, à demi effacée par l'eau
  for (let i = 0; i < 5; i++) { const w = i % 2 ? 2 : 1; for (let q = 0; q < w; q++) for (const [dx, dz, a, b] of [[0, -0.42, 0.84, 0.04], [0, 0.42, 0.84, 0.04], [-0.42, 0, 0.04, 0.84], [0.42, 0, 0.04, 0.84]]) bx(L, [-5.6 + (w === 2 ? (q ? 0.44 : -0.44) : 0) + dx, 0.012, 3.0 + i * 0.86 + dz], [a, 0.02, b], "#C6D2DC", "sans", undefined, null, undefined, false); }
  return L;
}
