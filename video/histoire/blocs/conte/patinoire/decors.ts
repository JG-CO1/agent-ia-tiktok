/**
 * « Dans cette patinoire… » (patinoire) — construction du décor en listes de boîtes, cylindres et plaques (instanciées).
 * - `decorSalle(toit, clair)` (une fois par variante) : balustrades arrondies blanches et rouges, gradins de bois, murs, baies vitrées à l'est et
 *   au nord, charpente (sauf quand la caméra est au-dessus : `toit` faux), tableau d'affichage éteint, cabine « LOCATION DE PATINS »,
 *   pancarte ; dehors : la neige, les sapins, quelques fenêtres lointaines ;
 * - `decorMaison()` : le couloir gris-bleu, la chambre de Lou, la chaise de cuisine jaune (sans lames) contre le mur ;
 * - `objetsVivants(d, T)` : guirlandes (allumées rangée par rangée), chaises, surfaceuse, portes — se reflètent dans la glace ;
 * - `effets(d, T, cam)` : étoiles de glace, gerbes, neige qui tombe dehors, rayon de lune, projecteur, haleine, éclat de la trace qui se grave.
 * Aucun logo, aucune marque.
 */
import {
  E, ambiance, chaises, etoiles, gerbes, cut, porteLou, porteSud, projecteur, rangee, rayonLune, surfaceuse, teteDe, traces, type Act, type Amb, type DonneesP,
} from "./histoire";
import { CABINE, COULOIR, GLACE, H_BORD, LOU7, MX, PANCARTE, PORTE_LOU, PORTE_SUD, PORTILLON, RANGEES, SALLE, TABLEAU, Y_LAMPES, en, type V3 } from "./monde";
import { bx, cy, face, liste, pq, rayon, type Fam, type Liste } from "./objets";
import { assombrir, barre, chaiseJaune } from "./persos";
import { PI, alea, k01, squelette, pt, tr } from "./poses";
import { RATIO_PANCARTE, texBrume, texDessin, texEtoile, texFissure, texHaloBlanc, texHaloOr, texLocation, texLou, texPancarte, texRayon } from "./toile";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Direction VERS la lumière principale selon l'ambiance. */
export const DIR: Record<Amb, V3> = {
  soir: nrm([0.28, 1, 0.22]),
  matin: nrm([0.9, 0.46, 0.12]),
  souvenir: nrm([0.75, 0.62, 0.4]),
  maison: nrm([0.25, 1, 0.5]),
  suite: nrm([0.9, 0.46, -0.3]),
  noir: nrm([0.9, 0.47, -0.22]),
  secret: nrm([0.9, 0.5, 0.25]),
  aube: nrm([0.9, 0.44, 0.22]),
};
function boite(L: Liste, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, k: Fam = "mat", lum?: number): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, k, undefined, null, lum);
}
const ROUGE = "#D42A32";
const BLANC = "#EEF2F6";
const BOIS = "#9A6238";
const BOIS_C = "#C08650";
const BOIS_F = "#5E3A22";
const MUR = "#7C4E34";
const NEIGE = "#EAF2FA";

/** Contour de la glace (rectangle arrondi), points tous les ≈ 1 u, à la distance `e` vers l'extérieur. */
function contour(e = 0): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const { x, z, r } = GLACE;
  const coin = (cx: number, cz: number, a0: number) => {
    for (let i = 0; i <= 12; i++) {
      const a = a0 + (i / 12) * (PI / 2);
      out.push([cx + (r + e) * Math.cos(a), cz + (r + e) * Math.sin(a)]);
    }
  };
  coin(x - r, z - r, 0);
  coin(-(x - r), z - r, PI / 2);
  coin(-(x - r), -(z - r), PI);
  coin(x - r, -(z - r), 1.5 * PI);
  out.push(out[0]);
  return out;
}
function balustrade(L: Liste): void {
  const c = contour(0.16);
  for (let i = 0; i < c.length - 1; i++) {
    const [ax, az] = c[i];
    const [bxx, bz] = c[i + 1];
    const long = Math.hypot(bxx - ax, bz - az);
    // les longs côtés droits sont découpés en panneaux ; au sud, le portillon reste ouvert
    const n = Math.max(1, Math.round(long / 2));
    for (let k = 0; k < n; k++) {
      let x0 = ax + ((bxx - ax) * k) / n;
      let x1 = ax + ((bxx - ax) * (k + 1)) / n;
      const z0 = az + ((bz - az) * k) / n;
      const z1 = az + ((bz - az) * (k + 1)) / n;
      if (Math.abs(z0 - GLACE.z - 0.16) < 0.05 && Math.abs(z1 - z0) < 0.05) {
        const lo = Math.min(x0, x1);
        const hi = Math.max(x0, x1);
        if (hi > PORTILLON.x0 && lo < PORTILLON.x1) {
          if (lo < PORTILLON.x0) {
            x0 = lo;
            x1 = PORTILLON.x0;
          } else continue;
        }
      }
      if (z0 > 24 && (x0 + x1) / 2 > PORTILLON.x0 && (x0 + x1) / 2 < PORTILLON.x1 + 0.15) continue;
      const l = Math.hypot(x1 - x0, z1 - z0);
      if (l < 0.02) continue;
      const m: V3 = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
      const r = Math.atan2(-(z1 - z0), x1 - x0);
      bx(L, [m[0], H_BORD / 2, m[2]], [l + 0.05, H_BORD, 0.16], BLANC, "lisse", [0, r, 0]);
      bx(L, [m[0], 0.12, m[2]], [l + 0.06, 0.2, 0.2], ROUGE, "lisse", [0, r, 0]);
      bx(L, [m[0], H_BORD + 0.03, m[2]], [l + 0.08, 0.12, 0.28], ROUGE, "lisse", [0, r, 0]);
      bx(L, [x0, H_BORD / 2, z0], [0.1, H_BORD - 0.04, 0.24], "#C8D2DC", "metal", [0, r, 0]);
    }
  }
  // montants du portillon et porte ouverte vers l'extérieur
  for (const [x, z] of [[PORTILLON.x0, 0.16], [PORTILLON.x1 + 0.2, -0.2]]) bx(L, [x, 0.72, GLACE.z + z], [0.2, 1.44, 0.3], ROUGE, "lisse");
  bx(L, [PORTILLON.x0 - 0.05, 0.6, GLACE.z + 1.1], [0.12, 1.0, 1.7], BLANC, "lisse");
}
function gradins(L: Liste): void {
  for (let i = 0; i < 5; i++) {
    const x1 = -17.6 - i * 1.25;
    boite(L, x1 - 1.25, x1, 0, 0.55 * (i + 1) - 0.12, -21, 21, i % 2 ? "#6E4428" : "#7A4C2E", "mat");
    for (let k = 0; k < 7; k++) boite(L, x1 - 1.2, x1 + 0.08, 0.55 * (i + 1) - 0.12, 0.55 * (i + 1), -21 + k * 6 + 0.35, -21 + (k + 1) * 6 - 0.35, k % 2 ? BOIS_C : "#B47A46", "lisse");
  }
}
/** Une baie vitrée : allège, montants, traverses (repère : le long de l'axe `axe`, à la cote `cote`). */
function baie(L: Liste, axe: "x" | "z", cote: number, a0: number, a1: number): void {
  const n = Math.round((a1 - a0) / 6);
  const pose = (u0: number, u1: number, y0: number, y1: number, ep: number, c: string, k: Fam = "mat") =>
    axe === "z" ? boite(L, cote - ep / 2, cote + ep / 2, y0, y1, u0, u1, c, k) : boite(L, u0, u1, y0, y1, cote - ep / 2, cote + ep / 2, c, k);
  pose(a0, a1, 0, 0.9, 0.5, MUR);
  pose(a0, a1, 0.9, 1.06, 0.8, BOIS_C, "lisse");
  pose(a0, a1, 12.9, SALLE.h, 0.5, MUR);
  for (let i = 0; i <= n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    pose(u - 0.28, u + 0.28, 0, 12.9, 0.7, BOIS_F);
    if (i < n) {
      const m = u + (a1 - a0) / n / 2;
      pose(m - 0.09, m + 0.09, 1.06, 12.9, 0.22, BOIS_F);
    }
  }
  for (const y of [5.0, 9.0]) pose(a0, a1, y - 0.1, y + 0.1, 0.22, BOIS_F);
  // un liseré de neige sur l'appui, dehors
  const s = cote > 0 ? 0.5 : -0.5;
  if (axe === "z") boite(L, cote + s - 0.25, cote + s + 0.25, 1.06, 1.3, a0, a1, NEIGE);
  else boite(L, a0, a1, 1.06, 1.3, cote + s - 0.25, cote + s + 0.25, NEIGE);
}
function murs(L: Liste): void {
  const { x0, x1, z0, z1, h } = SALLE;
  // ouest (derrière les gradins) : bardage
  boite(L, x0 - 0.4, x0, 0, h, z0, z1, MUR);
  for (let z = z0 + 1.5; z < z1; z += 3) boite(L, x0, x0 + 0.12, 0, h, z - 0.12, z + 0.12, BOIS_F);
  boite(L, x0, x0 + 0.16, 6.4, 6.9, z0, z1, ROUGE, "lisse");
  // sud, avec la porte d'entrée
  const pa = PORTE_SUD.x - PORTE_SUD.l / 2;
  const pb = PORTE_SUD.x + PORTE_SUD.l / 2;
  boite(L, x0, pa, 0, h, z1, z1 + 0.4, MUR);
  boite(L, pb, x1, 0, h, z1, z1 + 0.4, MUR);
  boite(L, pa, pb, PORTE_SUD.h, h, z1, z1 + 0.4, MUR);
  for (let x = x0 + 1.5; x < x1; x += 3) if (x < pa - 0.3 || x > pb + 0.3) boite(L, x - 0.12, x + 0.12, 0, h, z1 - 0.12, z1, BOIS_F);
  boite(L, x0, x1, 6.4, 6.9, z1 - 0.16, z1, ROUGE, "lisse");
  boite(L, pa - 0.25, pa, 0, PORTE_SUD.h + 0.25, z1 - 0.2, z1 + 0.5, BOIS_C, "lisse");
  boite(L, pb, pb + 0.25, 0, PORTE_SUD.h + 0.25, z1 - 0.2, z1 + 0.5, BOIS_C, "lisse");
  boite(L, pa - 0.25, pb + 0.25, PORTE_SUD.h, PORTE_SUD.h + 0.25, z1 - 0.2, z1 + 0.5, BOIS_C, "lisse");
  baie(L, "z", x1, z0, z1);
  baie(L, "x", z0, x0, x1);
}
function charpente(L: Liste, k: Fam): void {
  const { x0, x1, z0, z1, h } = SALLE;
  boite(L, x0 - 0.6, x1 + 0.6, h, h + 0.4, z0 - 0.6, z1 + 0.6, "#4A3022", k);
  for (let z = -28; z <= 36; z += 9) {
    boite(L, x0, x1, 11.7, 12.1, z - 0.18, z + 0.18, BOIS, k);
    for (let x = x0 + 4; x < x1 - 1; x += 6) {
      barre(L, [x - 2.8, 12.0, z], [x, 13.9, z], 0.22, BOIS_C, k);
      barre(L, [x + 2.8, 12.0, z], [x, 13.9, z], 0.22, BOIS_C, k);
    }
  }
  for (const x of [-12, 0, 12]) boite(L, x - 0.15, x + 0.15, 12.1, 12.45, z0, z1, BOIS_F, k);
}
function tableau(L: Liste): void {
  const [x, y, z] = TABLEAU;
  boite(L, x - 4.6, x + 4.6, y - 1.7, y + 1.7, z - 0.25, z + 0.1, "#0C0F15", "mat");
  for (const s of [-1, 1]) boite(L, x + s * 4.6 - 0.12, x + s * 4.6 + 0.12, y - 1.8, y + 1.8, z - 0.3, z + 0.18, "#8A929C", "metal");
  boite(L, x - 4.7, x + 4.7, y + 1.68, y + 1.88, z - 0.3, z + 0.18, "#8A929C", "metal");
  // chiffres éteints : deux « 0 » à sept segments, à peine visibles
  for (const s of [-1, 1]) {
    const cx = x + s * 2.4;
    for (const [dx, dy, w, hh] of [[0, 1.05, 0.9, 0.16], [0, -1.05, 0.9, 0.16], [0.5, 0.53, 0.16, 0.9], [0.5, -0.53, 0.16, 0.9], [-0.5, 0.53, 0.16, 0.9], [-0.5, -0.53, 0.16, 0.9]] as Array<[number, number, number, number]>)
      bx(L, [cx + dx, y + dy, z + 0.13], [w, hh, 0.05], "#4A2A30", "mat");
  }
  for (const dy of [0.4, -0.4]) bx(L, [x, y + dy, z + 0.13], [0.2, 0.2, 0.05], "#4A2A30", "mat");
}
function cabine(L: Liste, clair: boolean): void {
  const [x, , z] = CABINE;
  // comptoir ouvert vers la glace (−z), étagères de patins, enseigne
  boite(L, x - 4, x + 4, 0, 1.15, z - 1.6, z - 1.3, "#A8323A", "lisse");
  boite(L, x - 4.1, x + 4.1, 1.15, 1.3, z - 1.75, z - 1.1, BOIS_C, "lisse");
  for (const s of [-1, 1]) boite(L, x + s * 4 - 0.15, x + s * 4 + 0.15, 0, 4.3, z - 1.6, z + 2.6, BOIS, "mat");
  boite(L, x - 4.3, x + 4.3, 4.3, 4.6, z - 2.0, z + 2.8, "#8A2A30", "mat");
  boite(L, x - 3.9, x + 3.9, 0, 4.3, z + 2.4, z + 2.6, "#E0B880", "mat");
  for (let r = 0; r < 3; r++) {
    boite(L, x - 3.7, x + 3.7, 1.35 + r * 0.95, 1.43 + r * 0.95, z + 1.7, z + 2.4, BOIS_F, "mat");
    for (let i = 0; i < 9; i++) {
      const px = x - 3.3 + i * 0.82;
      bx(L, [px, 1.68 + r * 0.95, z + 2.05], [0.3, 0.42, 0.24], i % 3 === 1 ? "#2A2A34" : "#F2F2EE", "lisse");
      bx(L, [px, 1.52 + r * 0.95, z + 1.92], [0.3, 0.14, 0.46], i % 3 === 1 ? "#2A2A34" : "#F2F2EE", "lisse");
    }
  }
  pq(L, [x, 5.35, z - 1.75], [6.6, 1.32], texLocation(), { r: [0, PI, 0], rug: 0.6 });
  boite(L, x - 3.4, x + 3.4, 4.6, 6.1, z - 1.7, z - 1.5, "#5A1A20", "mat");
  if (clair) bx(L, [x, 4.15, z + 0.6], [5.4, 0.1, 0.24], "#FFE0A8", "lum", undefined, null, 1.5);
}
function pancarte(L: Liste): void {
  const [x, , z] = PANCARTE;
  for (const s of [-1, 1]) bx(L, [x + s * 0.8, 1.35, z], [0.14, 2.7, 0.14], BOIS_F, "mat");
  boite(L, x - 1.25, x + 1.25, 0.95, 3.0, z - 0.07, z + 0.07, "#A8182A", "mat");
  pq(L, [x, 1.975, z + 0.1], [2.36, 2.36 / RATIO_PANCARTE], texPancarte(), { rug: 0.7 });
  pq(L, [x, 1.975, z - 0.1], [2.36, 2.36 / RATIO_PANCARTE], texPancarte(), { rug: 0.7, r: [0, PI, 0] });
  for (const s of [-1, 1]) boite(L, x + s * 0.8 - 0.32, x + s * 0.8 + 0.32, 0, 0.12, z - 0.4, z + 0.4, "#3A2A22", "mat");
}
function dehors(L: Liste): void {
  const sapin = (x: number, z: number, h: number, i: number) => {
    cy(L, [x, h * 0.08, z], [h * 0.09, h * 0.18, h * 0.09], "#4A3020", "mat");
    for (let k = 0; k < 4; k++) {
      const w = h * (0.52 - k * 0.115);
      const y = h * (0.24 + k * 0.2);
      bx(L, [x, y, z], [w, h * 0.17, w], k % 2 ? "#1E4A38" : "#235242", "mat", [0, i + k * 0.6, 0]);
      bx(L, [x, y + h * 0.1, z], [w * 0.84, h * 0.05, w * 0.84], NEIGE, "mat", [0, i + k * 0.6, 0]);
    }
  };
  for (let i = 0; i < 22; i++) sapin(28 + 16 * alea(i * 3), -38 + 78 * (i / 22) + 2 * alea(i * 5), 6 + 6 * alea(i * 7), i);
  for (let i = 0; i < 16; i++) sapin(-26 + 52 * (i / 16) + 2 * alea(i * 11), -42 - 13 * alea(i * 13), 6 + 6 * alea(i * 17), i);
  for (let i = 0; i < 5; i++) sapin(-10 + 7 * i, 52 + 6 * alea(i * 19), 6 + 4 * alea(i * 23), i);
  // quelques chalets lointains, fenêtres chaudes
  for (const [x, z] of [[46, -12], [48, 16], [-8, -60], [16, -58]]) {
    bx(L, [x, 2, z], [6, 4, 6], "#5A3A28", "mat");
    bx(L, [x, 4.6, z], [7, 1.4, 7], NEIGE, "mat");
    for (const s of [-1, 1]) {
      bx(L, [x - 3.05, 2, z + s * 1.4], [0.06, 1.1, 1.0], "#FFC870", "lum", undefined, null, 1.4);
      bx(L, [x + s * 1.4, 2, z + 3.05], [1.0, 1.1, 0.06], "#FFC870", "lum", undefined, null, 1.4);
    }
  }
}
const memoSalle = new Map<string, Liste>();
/** La patinoire (décor fixe). `toit` : avec la charpente ; `clair` : la cabine est éclairée ; `dense` : le toit projette son ombre. */
export function decorSalle(toit: boolean, clair: boolean, dense: boolean): Liste {
  const cle = `${toit}|${clair}|${dense}`;
  let L = memoSalle.get(cle);
  if (L) return L;
  L = liste();
  balustrade(L);
  gradins(L);
  murs(L);
  if (toit) charpente(L, dense ? "mat" : "sans");
  tableau(L);
  cabine(L, clair);
  pancarte(L);
  dehors(L);
  // bancs, tapis de caoutchouc devant le portillon
  boite(L, 5.4, 9.8, 0.0, 0.06, 26.7, 33, "#2E3640", "mat");
  for (const x of [15, 18]) {
    boite(L, x - 1.2, x + 1.2, 0.62, 0.74, 34, 34.7, BOIS_C, "lisse");
    for (const s of [-1, 1]) boite(L, x + s - 0.08, x + s + 0.08, 0, 0.62, 34.1, 34.6, BOIS_F, "mat");
  }
  memoSalle.set(cle, L);
  return L;
}

// ================================================================== La maison
let MAISON: Liste | null = null;
export function decorMaison(): Liste {
  if (MAISON) return MAISON;
  const L = liste();
  const { x: lx, z0, z1, h } = COULOIR;
  const X = (x: number) => MX + x;
  const mur = "#8C9CB4";
  const bas = "#66778F";
  for (let i = 0; i < 9; i++) boite(L, X(-lx + (i * 2 * lx) / 9), X(-lx + ((i + 1) * 2 * lx) / 9), -0.3, i % 2 ? 0 : -0.004, z0 - 8, z1, i % 2 ? "#7A6250" : "#70594A", "lisse");
  for (const s of [-1, 1]) {
    boite(L, X(s * lx), X(s * (lx + 0.3)), 0, h, z0, z1, mur);
    boite(L, X(s * lx), X(s * (lx - 0.06)), 0, 1.35, z0, z1, bas);
    boite(L, X(s * lx), X(s * (lx - 0.12)), 1.35, 1.47, z0, z1, "#DCE2EA", "lisse");
    boite(L, X(s * lx), X(s * (lx - 0.12)), 0, 0.24, z0, z1, "#DCE2EA", "lisse");
  }
  boite(L, X(-lx - 0.3), X(lx + 0.3), h, h + 0.3, z0, z1, "#A8B4C4", "sans");
  boite(L, X(-lx - 0.3), X(lx + 0.3), 0, h, z1, z1 + 0.3, mur);
  // mur du fond et encadrement de la porte
  const p = PORTE_LOU.l / 2;
  boite(L, X(-lx), X(-p), 0, h, z0 - 0.3, z0, mur);
  boite(L, X(p), X(lx), 0, h, z0 - 0.3, z0, mur);
  boite(L, X(-p), X(p), PORTE_LOU.h, h, z0 - 0.3, z0, mur);
  for (const s of [-1, 1]) boite(L, X(s * p), X(s * (p + 0.2)), 0, PORTE_LOU.h + 0.2, z0 - 0.34, z0 + 0.08, "#DCE2EA", "lisse");
  boite(L, X(-p - 0.2), X(p + 0.2), PORTE_LOU.h, PORTE_LOU.h + 0.2, z0 - 0.34, z0 + 0.08, "#DCE2EA", "lisse");
  // la chambre de Lou : murs turquoise pâle, lit, étoiles, lampe
  boite(L, X(-3.6), X(3.6), 0, h, z0 - 8.3, z0 - 8, "#8AD0D4");
  for (const s of [-1, 1]) boite(L, X(s * 3.6), X(s * 3.9), 0, h, z0 - 8, z0 - 0.3, "#8AD0D4");
  boite(L, X(-3.9), X(3.9), h, h + 0.3, z0 - 8.3, z0 - 0.3, "#E8E0D0", "sans");
  boite(L, X(-3.4), X(-1.5), 0.2, 0.75, z0 - 7.8, z0 - 4, "#7E3CC8");
  boite(L, X(-3.45), X(-1.45), 0.75, 0.95, z0 - 7.6, z0 - 4.6, "#FFD83A");
  boite(L, X(-3.2), X(-1.7), 0.95, 1.15, z0 - 7.8, z0 - 7.1, "#FFFFFF");
  for (const [x, y, c, s] of [[0.2, 3.0, "#FFD83A", 0.8], [1.3, 2.3, "#FFFFFF", 0.55], [-0.9, 2.2, "#FFFFFF", 0.5], [2.2, 3.3, "#FFD83A", 0.6], [-1.8, 3.2, "#FFD83A", 0.6]] as Array<[number, number, string, number]>) pq(L, [X(x), y, z0 - 7.9], [s, s], texEtoile(c), { alpha: true });
  boite(L, X(1.7), X(3.0), 0, 0.95, z0 - 7.8, z0 - 7.0, BOIS_C, "lisse");
  bx(L, [X(2.35), 1.35, z0 - 7.4], [0.5, 0.5, 0.5], "#FFD9A0", "lum", undefined, null, 1.5);
  // le couloir : le dessin des deux patineuses, un petit guéridon, la CHAISE DE CUISINE JAUNE
  pq(L, [X(-lx + 0.18), 2.5, -4.2], [1.5, 1.15], texDessin(), { r: [0, PI / 2, 0], rug: 0.8 });
  boite(L, X(-lx), X(-lx + 0.12), 1.85, 3.15, -5.05, -3.35, BOIS_C, "lisse");
  chaiseJaune(L, [X(lx - 0.65), 0, -4.4], -PI / 2, 0, false);
  boite(L, X(-lx + 0.1), X(-lx + 0.7), 0.95, 1.05, -1.6, -0.2, BOIS_C, "lisse");
  for (const z of [-1.5, -0.3]) boite(L, X(-lx + 0.45), X(-lx + 0.55), 0, 0.95, z - 0.05, z + 0.05, BOIS_C, "lisse");
  // tapis
  boite(L, X(-1.1), X(1.1), 0, 0.03, -5.8, 3.5, "#4A4E7A");
  boite(L, X(-0.95), X(0.95), 0.03, 0.036, -5.6, 3.3, "#5A5E92");
  MAISON = L;
  return L;
}

// ================================================================== Ce qui bouge (et se reflète)
export function objetsVivants(d: DonneesP, T: number, toit: boolean): Liste {
  const L = liste();
  const amb = ambiance(d, T);
  if (amb === "maison") {
    // la porte de la chambre (gonds à gauche, elle s'ouvre vers la chambre), plaque « LOU », fente de lumière
    const k = porteLou(d, T);
    const M = tr(null, [MX - PORTE_LOU.l / 2, 0, COULOIR.z0 - 0.12], [0, 1.5 * (1 - k), 0]);
    const l = PORTE_LOU.l - 0.04;
    bx(L, [l / 2, PORTE_LOU.h / 2 + 0.06, 0], [l, PORTE_LOU.h - 0.14, 0.12], "#F0E8DA", "lisse", undefined, M);
    for (const y of [0.95, 2.45]) bx(L, [l / 2, y, 0.07], [l - 0.5, 1.1, 0.03], "#E0D6C4", "lisse", undefined, M);
    bx(L, [l - 0.2, 1.5, 0.13], [0.12, 0.12, 0.14], "#D8B04A", "metal", undefined, M);
    pq(L, [l / 2, 2.55, 0.14], [1.0, 0.5], texLou(), { M, rug: 0.6 });
    if (k > 0.6) bx(L, [MX, 0.045, COULOIR.z0 - 0.02], [PORTE_LOU.l - 0.1, 0.07, 0.04], "#FFD890", "lum", undefined, null, 1.8 * k);
    return L;
  }
  // guirlandes : une ampoule tous les 2 u, festons ; cachées quand on est au-dessus du toit
  if (toit)
    RANGEES.forEach((z, i) => {
      const f = rangee(d, T, i);
      let prec: V3 | null = null;
      for (let k = 0; k <= 16; k++) {
        const x = -16 + k * 2;
        const y = Y_LAMPES + 0.55 * Math.abs(Math.cos((k / 4) * PI));
        const p: V3 = [x, y, z];
        if (prec) barre(L, prec, p, 0.045, "#22201E");
        prec = p;
        bx(L, [x, y - 0.12, z], [0.14, 0.14, 0.14], "#2A2622", "mat");
        if (f > 0.05) bx(L, [x, y - 0.32, z], [0.27, 0.3, 0.27], "#FFC476", "lum", [0, 0.78, 0], null, 0.5 + 1.9 * f);
        else bx(L, [x, y - 0.32, z], [0.27, 0.3, 0.27], "#6A6258", "lisse", [0, 0.78, 0]);
      }
    });
  for (const c of chaises(d, T)) {
    const K = liste();
    chaiseJaune(K, c.p, c.ry, c.rz, c.lames);
    assombrir(K, c.sombre ?? 0);
    L.b.push(...K.b);
    L.c.push(...K.c);
    L.p.push(...K.p);
  }
  // la surfaceuse orange
  const s = surfaceuse(d, T);
  const M = tr(null, s.p, [0, s.ry, 0]);
  bx(L, [0, 0.85, 0.5], [2.1, 1.05, 3.3], "#F0761C", "lisse", undefined, M);
  bx(L, [0, 1.55, 1.2], [1.9, 0.5, 1.8], "#FF8C2E", "lisse", undefined, M);
  bx(L, [0, 0.95, 0.5], [2.14, 0.2, 3.34], "#FFF2DC", "lisse", undefined, M);
  bx(L, [0, 1.0, -1.35], [1.9, 0.5, 1.0], "#C85A10", "lisse", undefined, M);
  bx(L, [0, 1.38, -1.2], [1.0, 0.24, 0.9], "#2A2A30", "mat", undefined, M);
  bx(L, [0, 1.95, -1.72], [1.0, 1.0, 0.16], "#2A2A30", "mat", undefined, M);
  bx(L, [0, 0.3, -2.1], [2.5, 0.44, 0.7], "#3A424C", "metal", undefined, M);
  bx(L, [0, 1.95, -0.05], [0.1, 0.7, 0.1], "#2A2A30", "metal", [0.5, 0, 0], M);
  cy(L, [0, 2.25, -0.25], [0.66, 0.07, 0.66], "#1E1E22", "mat", [0.6, 0, 0], M);
  for (const sx of [-1, 1]) {
    for (const z of [-0.6, 1.4]) {
      cy(L, [sx * 1.08, 0.46, z], [0.92, 0.34, 0.92], "#1E1E24", "mat", [0, 0, PI / 2], M);
      cy(L, [sx * 1.2, 0.46, z], [0.46, 0.14, 0.46], "#E8ECF0", "metal", [0, 0, PI / 2], M);
    }
    bx(L, [sx * 0.7, 1.15, 2.18], [0.34, 0.26, 0.08], "#FFF0C0", "lum", undefined, M, amb === "aube" ? 1.2 : 0.5);
  }
  // la porte d'entrée (deux battants vitrés) : le gauche s'ouvre vers l'intérieur
  const o = porteSud(d, T);
  const l = PORTE_SUD.l / 2 - 0.04;
  for (const c of [-1, 1]) {
    const P = tr(null, [PORTE_SUD.x + (c * PORTE_SUD.l) / 2, 0, SALLE.z1 + 0.15], [0, c * 1.45 * o, 0]);
    bx(L, [(-c * l) / 2, 0.7, 0], [l, 1.3, 0.1], ROUGE, "lisse", undefined, P);
    bx(L, [(-c * l) / 2, PORTE_SUD.h - 0.15, 0], [l, 0.25, 0.1], ROUGE, "lisse", undefined, P);
    for (const x of [0.08, l - 0.08]) bx(L, [-c * x, PORTE_SUD.h / 2, 0], [0.16, PORTE_SUD.h - 0.1, 0.1], ROUGE, "lisse", undefined, P);
    bx(L, [-c * (l - 0.24), 1.6, -0.1], [0.06, 0.6, 0.08], "#D8B04A", "metal", undefined, P);
  }
  return L;
}

// ================================================================== Effets (jamais reflétés)
export function effets(d: DonneesP, T: number, cam: V3, toit: boolean, gens: Act[], mini = false): Liste {
  const L = liste();
  const amb = ambiance(d, T);
  const e = E(d);
  if (amb === "maison") {
    // la lueur sous la porte, sur le parquet
    const k = porteLou(d, T);
    if (k > 0.5) pq(L, [MX, 0.07, COULOIR.z0 + 0.7], [2.6, 1.8], texHaloOr(), { r: [-PI / 2, 0, 0], brut: Math.round(k * 12) / 20, additif: true });
    return L;
  }
  // étoiles de glace
  if (!mini) etoiles(d, T).forEach((p, i) => pq(L, [p[0], 0.05, p[2]], [2.7, 2.7], texFissure(), { r: [-PI / 2, 0, i * 1.3], alpha: true, brut: amb === "suite" ? 0.85 : 0.55 }));
  // gerbes de glace
  gerbes(d).forEach((g, i) => {
    if (mini) return;
    const x = T - g.t;
    if (x < 0 || x > 1.1) return;
    const n = Math.round(70 * g.f);
    for (let k = 0; k < n; k++) {
      const r = (j: number) => alea(i * 971 + k * 7 + j * 131);
      const v = (1.5 + 3.6 * r(1)) * g.f;
      const a = (r(2) - 0.5) * 1.5;
      const dx = g.dir[0] * Math.cos(a) - g.dir[2] * Math.sin(a);
      const dz = g.dir[0] * Math.sin(a) + g.dir[2] * Math.cos(a);
      const x0 = Math.max(0, x - 0.22 * r(5));
      const y = 0.05 + (1.2 + 2.4 * r(3)) * g.f * x0 - 4.2 * x0 * x0;
      if (y < 0.02) continue;
      const s = (0.035 + 0.06 * r(4)) * (1 - x / 1.3);
      bx(L, [g.p[0] + dx * v * x0, y, g.p[2] + dz * v * x0], [s, s, s], "#F4FBFF", "lum", [k, k * 2, 0], null, 1.0);
    }
  });
  // la neige dehors (visible par les baies)
  const lum = amb === "aube" || amb === "souvenir" ? 0.95 : amb === "matin" ? 0.8 : 0.6;
  for (let i = 0; i < 420; i++) {
    const est = i % 5 < 3;
    const h = 17;
    const y = h - ((T * (0.9 + 0.7 * alea(i * 3)) + alea(i * 5) * h) % h);
    const der = 0.5 * Math.sin(T * 0.8 + i);
    const p: V3 = est ? [22.3 + 12 * alea(i * 7) + der, y, -34 + 74 * alea(i * 11)] : [-24 + 50 * alea(i * 7) + der, y, -34.5 - 11 * alea(i * 11)];
    const s = 0.07 + 0.07 * alea(i * 13);
    bx(L, p, [s, s, s], "#FFFFFF", "lum", undefined, null, lum);
  }
  if (porteSud(d, T) > 0.01)
    for (let i = 0; i < 60; i++) {
      const y = 5 - ((T * (0.9 + 0.7 * alea(i * 3)) + alea(i * 5) * 5) % 5);
      const s = 0.05 + 0.05 * alea(i * 13);
      bx(L, [PORTE_SUD.x - 3 + 6 * alea(i * 7), y, SALLE.z1 + 0.9 + 5 * alea(i * 11)], [s, s, s], "#FFFFFF", "lum", undefined, null, 0.9);
    }
  // la trace qui se grave : éclat à la tête
  for (const tr0 of traces(d, T)) {
    if (!tr0.tete) continue;
    const q = en(tr0.ch, tr0.b, tr0.off).p;
    const f = 0.75 + 0.25 * Math.sin(T * 23);
    face(L, [q[0], 0.12, q[2]], 1.7, cam, texHaloBlanc(), 0.8 * f);
    for (let k = 0; k < 16; k++) {
      const u = (T * (1.5 + alea(k)) + alea(k * 3)) % 1;
      const a = alea(k * 5 + Math.floor(T * (1.5 + alea(k)) + alea(k * 3))) * 6.28;
      const s = 0.07 * (1 - u);
      bx(L, [q[0] + Math.cos(a) * u * 0.7, 0.05 + u * 0.7 - u * u * 0.4, q[2] + Math.sin(a) * u * 0.7], [s, s, s], "#D8F6FF", "lum", [k, k, 0], null, 1.6);
    }
  }
  if (amb === "noir" && toit) {
    // le rayon de lune où passera la silhouette (S6–S7) ; le projecteur doux sur Lou
    const pj = projecteur(d, T);
    const c = rayonLune(d);
    const m = 1 - pj;
    if (m > 0.05) {
      const o: V3 = [c[0] + 8.5, 13.0, c[2] - 3.4];
      const v: V3 = [c[0] - o[0], -13, c[2] - o[2]];
      const lg = Math.hypot(v[0], v[1], v[2]);
      rayon(L, o, nrm(v), lg, 4.4, cam, texRayon("blanc"), 0.75 * m);
      rayon(L, [o[0] + 0.6, o[1], o[2] + 0.5], nrm(v), lg, 2.4, cam, texRayon("blanc"), 0.5 * m);
      pq(L, [c[0], 0.07, c[2]], [6.4, 5.2], texHaloBlanc(), { r: [-PI / 2, 0, 0], brut: Math.round(0.6 * m * 20) / 20, additif: true });
    }
    if (pj > 0.05) {
      const o: V3 = [LOU7[0] + 2.2, 11.6, LOU7[2] + 5];
      const v: V3 = [LOU7[0] + 0.5 - o[0], -11.6, LOU7[2] - o[2]];
      rayon(L, o, nrm(v), Math.hypot(v[0], v[1], v[2]), 5.2, cam, texRayon("or"), 0.2 * pj);
      pq(L, [LOU7[0] + 0.6, 0.07, LOU7[2] + 0.1], [8, 7], texHaloOr(), { r: [-PI / 2, 0, 0], brut: Math.round(0.2 * pj * 20) / 20, additif: true });
    }
    // « Assis. » : une brume de lune derrière la silhouette de profil
    if (T >= cut(d, 6, 5) && T < cut(d, 6, 6)) {
      const l = gens.find((a) => a.id === "lou");
      if (l) face(L, [l.p[0], 1.5, l.p[2] - 2.6], 8.5, cam, texHaloBlanc(), 0.55);
    }
    // poussières de givre dans la lumière
    const f: V3 = pj > 0.5 ? LOU7 : c;
    for (let i = 0; i < 46; i++) {
      const y = 5.5 - ((T * 0.25 + alea(i * 5) * 5.5) % 5.5);
      const s = 0.02 + 0.025 * alea(i * 9);
      bx(L, [f[0] + (alea(i * 3) - 0.5) * 6 + 0.3 * Math.sin(T * 0.6 + i), y + 0.2, f[2] + (alea(i * 7) - 0.5) * 5], [s, s, s], pj > 0.5 ? "#FFE8C0" : "#D8E6FF", "lum", undefined, null, 1.1);
    }
  }
  // miniature : quelques reflets chauds de guirlandes, loin derrière
  if (mini) for (const [x, z, s] of [[-2.6, -4, 1.6], [-0.9, -7, 1.3], [0.7, -5, 1.5], [3.0, -6.5, 1.4]]) face(L, [x, 0.3, z], s, cam, texHaloOr(), 0.55);
  // l'haleine blanche
  for (const a of gens) {
    const f = a.souffle ?? 0;
    if (f < 0.1 || (a.sombre ?? 0) > 0.4) continue;
    const dc = Math.hypot(a.p[0] - cam[0], a.p[2] - cam[2]);
    if (dc > 12) continue;
    const sq = squelette(a.p, a.ry, a.pose, a.ech, a.rx ?? 0);
    const per = a.id === "lou" ? 0.75 : 1.15;
    for (let k = 0; k < 2; k++) {
      const u = ((T + k * 0.5 * per + (a.id === "lou" ? 0.2 : 0)) / per) % 1;
      const o = pt(sq.tete, mini ? [0.3 + 0.2 * u, 0.1 + 0.12 * u, 0.5 + 0.2 * u] : [0.5 + 0.35 * u, 0.02 + 0.3 * u, 0.6 + 0.45 * u]);
      face(L, o, (mini ? 0.3 + 0.35 * u : 0.35 + 0.65 * u) * a.ech, cam, texBrume(), 0.24 * f * Math.sin(PI * Math.min(1, u * 1.1)) ** 0.8);
    }
  }
  void e;
  void k01;
  void cut;
  void teteDe;
  return L;
}
