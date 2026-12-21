/**
 * « La voix du télésiège n°9 » (telesiege) — construction du décor en listes de boîtes, cylindres et plaques (instanciées).
 * - `decorFixe(nuit)` (une fois par version jour / nuit) : la ligne du 9 (câbles, poulies, CINQ PYLÔNES numérotés avec leurs balanciers),
 *   la GARE DU BAS (auvent, grand panneau « 9 », cabine de l'opérateur, tapis d'embarquement, barrières), la GARE DU HAUT, la CABANE DE
 *   CONTRÔLE (murs, fenêtre sur la ligne, porte, toit enneigé ; dedans : le PUPITRE, ses boutons, le MICRO sur pied, le tabouret, le
 *   radiateur, le thermos, la PHOTO de Léo enfant, l'ampoule), le VILLAGE (chalets, fenêtres éclairées la nuit, guirlandes, clocher),
 *   la PISTE (mâts d'éclairage, canons à neige, filets orange), les rochers ;
 * - `foretFiltree(cam, look)` : les sapins enneigés, sans ceux qui gêneraient la caméra ;
 * - `decorVivant(d, T, cam, look)` (chaque image) : les 27 SIÈGES (cadre, suspente, HAUT-PARLEUR gris, barre de sécurité qui s'abaisse,
 *   repose-pieds, numéros, autocollants « INTERDIT DE RÉPONDRE »), les ONDES lumineuses des haut-parleurs qui parlent, le voyant
 *   « EN LIGNE », la porte de la cabane, le panneau « DERNIÈRE MONTÉE », l'avis « DISPARU », l'avalanche (S3), la neige qui tombe, les
 *   bancs de brume, la lueur des fenêtres vue de dehors.
 * Aucun logo, aucune marque.
 */
import * as THREE from "three";
import { E, ambiance, autocollants, avalanche, avisDisparu, brume, cut, microAllume, neige, panneauDM, passe, sieges, voixSieges, type Amb, type DonneesT, type Siege } from "./histoire";
import {
  AVIS, CAB, CABINE_BAS, CAB_DX, CAB_DZ, CAB_H, CANNE_HAUT, CANNE_PIED, DX_I, FEN_CAB, MICRO, MUR, PAL_B, PANNEAU_DM, PHOTO, PISTE, PORTE_CAB, PUPITRE, PYLONES, SUSP, TABOURET, XL, YB, YH, ZB, ZH,
  solY, yCableZ, type V3,
} from "./monde";
import { bx, cy, face, liste, pq, type Fam, type Liste } from "./objets";
import { PI, alea, tr, type M4 } from "./poses";
import {
  RATIO_AVIS, RATIO_DM, RATIO_INTERDIT, texBrume, texDerniere, texDisparu, texEnLigne, texFenetre, texGrille, texHaloBlanc, texHaloOr, texHaloRouge, texInterdit, texNeuf, texNum, texOnde, texPhoto,
} from "./toile";

const nrm = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** Direction VERS le soleil (ou la lune) selon l'ambiance. */
export const SOLEIL: Record<Amb, V3> = {
  couchant: nrm([-0.82, 0.2, 0.3]),
  souvenir: nrm([0.3, 0.85, 0.4]),
  rose: nrm([-0.78, 0.16, -0.35]),
  brume: nrm([0.2, 0.9, 0.35]),
  cabane: nrm([-0.4, 0.62, 0.55]),
  nuit: nrm([-0.45, 0.6, 0.6]),
};
export const nuitee = (a: Amb) => a === "cabane" || a === "nuit";

function boite(L: Liste, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, k: Fam = "mat", lum?: number, M: M4 | null = null): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, k, undefined, M, lum);
}
/** Barre (boîte allongée) de `a` à `b`, section `ep`. */
export function barre(L: Liste, a: V3, b: V3, ep: number, c: string, k: Fam = "mat", lum?: number): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const long = d.length();
  if (long < 1e-4) return;
  const y = d.clone().normalize();
  const ref = Math.abs(y.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const x = new THREE.Vector3().crossVectors(ref, y).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(ep), y.multiplyScalar(long), z.multiplyScalar(ep)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  L.b.push({ m, c, k, lum });
}
const sol = (x: number, z: number) => solY(x, z);

// ================================================================== Couleurs
const ACIER = "#5A6068";
const ACIER_F = "#3A3E44";
const JAUNE = "#F2C21A";
const BLEU9 = "#1C4FA8";
const BOIS = "#7A4E2E";
const BOIS_F = "#5A3620";
const NEIGE = "#F2F6FA";
const ROUGE_SIEGE = "#C8262A";

// ================================================================== La ligne : câbles, poulies, pylônes
/** Points du brin (x fixe) : bas, fin du palier du bas, début du palier du haut, haut. */
const brinPts = (x: number): V3[] => [
  [x, YB, ZB],
  [x, YB, ZB - PAL_B],
  [x, YH, ZB - PAL_B - DX_I],
  [x, YH, ZH],
];
function cables(L: Liste): void {
  for (const x of [XL, -XL]) {
    const p = brinPts(x);
    for (let i = 0; i < 3; i++) barre(L, p[i], p[i + 1], 0.07, "#2A2C30", "metal");
  }
  // les demi-tours autour des poulies
  for (const [zc, yc, s] of [[ZB, YB, 1], [ZH, YH, -1]] as Array<[number, number, number]>) {
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * PI;
      const a1 = ((i + 1) / n) * PI;
      barre(L, [XL * Math.cos(a0), yc, zc + s * XL * Math.sin(a0)], [XL * Math.cos(a1), yc, zc + s * XL * Math.sin(a1)], 0.07, "#2A2C30", "metal");
    }
  }
}
/** Une grande poulie horizontale (rayon XL) et son bâti. */
function poulie(L: Liste, c: V3, s: 1 | -1): void {
  cy(L, [c[0], c[1] + 0.18, c[2]], [2 * XL + 0.3, 0.3, 2 * XL + 0.3], ACIER_F, "metal");
  cy(L, [c[0], c[1] + 0.4, c[2]], [1.2, 0.3, 1.2], JAUNE, "lisse");
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI;
    bx(L, [c[0], c[1] + 0.2, c[2]], [2 * XL, 0.12, 0.14], ACIER, "metal", [0, a, 0]);
  }
  // le carter jaune au-dessus
  bx(L, [c[0], c[1] + 0.95, c[2] + s * 0.6], [2 * XL + 1.2, 0.7, 3.4], JAUNE, "lisse");
  bx(L, [c[0], c[1] + 1.35, c[2] + s * 0.6], [2 * XL + 1.0, 0.12, 3.2], NEIGE, "mat");
}
/** Un pylône à la position t (0..1) de la ligne, numéro n. */
function pylone(L: Liste, t: number, n: number): void {
  const z = ZB - 130 * t;
  const yc = yCableZ(z);
  const g = Math.min(sol(0, z), sol(-0.5, z), sol(0.5, z)) - 0.3;
  const h = yc + 1.1 - g;
  // le fût (tronc de cône facetté : boîtes empilées qui s'affinent)
  const nb = Math.max(2, Math.ceil(h / 4));
  for (let i = 0; i < nb; i++) {
    const y0 = g + (i * h) / nb;
    const w = 1.1 - (0.45 * i) / nb;
    bx(L, [0, y0 + h / nb / 2, z], [w, h / nb + 0.02, w], i % 2 ? "#6A7078" : "#626870", "metal");
  }
  // socle de béton
  bx(L, [0, g + 0.4, z], [2.0, 1.4, 2.0], "#9A9A96", "mat");
  // l'échelle (face sud)
  for (let y = g + 1.2; y < yc - 0.4; y += 0.5) bx(L, [0, y, z + 0.5], [0.5, 0.05, 0.05], "#2E3236", "metal");
  // la traverse et les balanciers (au-dessus du câble)
  bx(L, [0, yc + 1.05, z], [2 * XL + 1.6, 0.4, 0.5], "#6A7078", "metal");
  for (const x of [XL, -XL]) {
    bx(L, [x, yc + 0.72, z], [0.25, 0.5, 0.25], ACIER_F, "metal");
    bx(L, [x, yc + 0.34, z], [0.36, 0.28, 2.6], JAUNE, "lisse");
    for (const dz of [-1.0, -0.35, 0.35, 1.0]) cy(L, [x, yc + 0.18, z + dz], [0.36, 0.3, 0.36], "#2A2C30", "metal", [0, 0, PI / 2]);
  }
  // numéro (des deux côtés)
  pq(L, [0, yc - 1.6, z + 0.6], [0.9, 0.9], texNum(n), { rug: 0.6 });
  pq(L, [0, yc - 1.6, z - 0.6], [0.9, 0.9], texNum(n), { rug: 0.6, r: [0, PI, 0] });
  // feu rouge au sommet
  bx(L, [0, yc + 1.4, z], [0.18, 0.18, 0.18], "#FF3020", "lum", undefined, null, 1.2);
}

// ================================================================== Les gares
function gareBas(L: Liste, nuit: boolean): void {
  poulie(L, [0, YB, ZB], 1);
  // le pilier central sous la poulie
  bx(L, [0, YB / 2 - 0.05, ZB], [0.9, YB + 0.1, 0.9], "#8A8A86", "mat");
  // l'auvent (charpente métallique + toit enneigé), posé sur quatre poteaux bleus
  const x0 = -4.9;
  const x1 = 4.9;
  const z0 = ZB - 8.5;
  const z1 = ZB + 4.4;
  // l'auvent repose sur le pilier central (colonne au-dessus du carter)
  bx(L, [0, 5.75, ZB], [0.7, 1.9, 0.7], BLEU9, "lisse");
  bx(L, [0, 6.45, ZB - 2.0], [0.5, 0.3, 4.4], BLEU9, "lisse");
  boite(L, x0, x1, 6.6, 6.95, z0, z1, "#2E3A52", "mat");
  boite(L, x0 - 0.1, x1 + 0.1, 6.95, 7.3, z0 - 0.1, z1 + 0.1, NEIGE, "mat");
  for (const x of [x0 + 0.2, x1 - 0.2]) boite(L, x - 0.15, x + 0.15, 6.2, 6.6, z0, z1, BLEU9, "lisse");
  // le grand panneau « 9 » sur le fronton (face au village) et côté ligne
  boite(L, -1.7, 1.7, 7.3, 10.5, z1 - 0.5, z1 - 0.2, "#1A2A48", "mat");
  pq(L, [0, 8.9, z1 - 0.12], [3.1, 3.1], texNeuf(), { lum: nuit ? 0.45 : 0.12, rug: 0.5 });
  pq(L, [0, 8.9, z1 - 0.58], [3.1, 3.1], texNeuf(), { lum: nuit ? 0.45 : 0.12, rug: 0.5, r: [0, PI, 0] });
  // le tapis d'embarquement et la ligne jaune d'arrêt
  boite(L, 0.4, 4.4, -0.1, 0.08, ZB - 4.2, ZB - 0.6, "#2A2C30", "mat");
  boite(L, 0.4, 4.4, 0.08, 0.12, ZB - 2.45, ZB - 1.95, JAUNE, "lisse");
  boite(L, -4.4, -0.4, -0.1, 0.08, ZB - 4.2, ZB - 0.6, "#2A2C30", "mat");
  // barrières (poteaux et lisses) qui canalisent la file d'attente, au sud-est
  for (let i = 0; i < 6; i++) {
    const z = ZB + 1.0 + i * 1.6;
    for (const x of [6.8, 8.6]) bx(L, [x, 0.55, z], [0.1, 1.1, 0.1], ACIER, "metal");
  }
  for (const x of [6.8, 8.6]) for (const y of [0.55, 1.0]) boite(L, x - 0.04, x + 0.04, y - 0.03, y + 0.03, ZB + 1.0, ZB + 9.0, "#F07A1C", "lisse");
  // la cabine de l'opérateur (bois, grande vitre côté ligne, toit enneigé)
  const [cx, , cz] = CABINE_BAS;
  boite(L, cx - 1.3, cx + 1.3, 0, 0.9, cz - 1.3, cz + 1.3, BOIS, "mat");
  for (const [a, b] of [[cx - 1.3, cx - 1.1], [cx + 1.1, cx + 1.3]]) boite(L, a, b, 0.9, 2.5, cz - 1.3, cz + 1.3, BOIS, "mat");
  boite(L, cx - 1.1, cx + 1.1, 0.9, 2.5, cz + 1.1, cz + 1.3, BOIS, "mat");
  boite(L, cx - 1.1, cx + 1.1, 2.3, 2.5, cz - 1.3, cz - 1.1, BOIS, "mat");
  boite(L, cx - 1.1, cx + 1.1, 0.9, 2.3, cz - 1.24, cz - 1.18, "#9AB8D0", "lisse");
  boite(L, cx - 1.5, cx + 1.5, 2.5, 2.75, cz - 1.5, cz + 1.5, "#3A2A22", "mat");
  boite(L, cx - 1.55, cx + 1.55, 2.75, 2.95, cz - 1.55, cz + 1.55, NEIGE, "mat");
  if (nuit) bx(L, [cx, 1.7, cz - 1.27], [1.8, 1.0, 0.02], "#FFD08A", "lum", undefined, null, 0.8);
  // le panneau d'affichage de la gare (au sud-ouest) : planche, petit toit, plan des pistes
  const [ax, ay, az] = AVIS;
  for (const x of [ax - 1.5, ax + 1.5]) bx(L, [x, 1.25, az - 0.12], [0.14, 2.5, 0.14], BOIS_F, "mat");
  boite(L, ax - 1.45, ax + 1.45, 1.0, 2.9, az - 0.2, az - 0.06, BOIS, "mat");
  boite(L, ax - 1.7, ax + 1.7, 2.95, 3.1, az - 0.55, az + 0.25, "#3A2A22", "mat");
  boite(L, ax - 1.75, ax + 1.75, 3.1, 3.22, az - 0.58, az + 0.28, NEIGE, "mat");
  // plan des pistes (dessin simple : la montagne et des traits de couleur)
  boite(L, ax + 0.2, ax + 1.3, 1.3, 2.6, az - 0.06, az - 0.02, "#EAF0F4", "mat");
  for (const [c, x0, x2] of [["#2A7A3A", 0.35, 0.7], ["#2A5AC8", 0.6, 0.95], ["#D82A2A", 0.85, 1.15]] as Array<[string, number, number]>)
    barre(L, [ax + x0, 2.45, az - 0.01], [ax + x2, 1.45, az - 0.01], 0.05, c, "mat");
  // lampadaires de la gare
  for (const [x, z] of [[-6.5, ZB + 6], [8.5, ZB - 5], [-6.5, ZB - 6]] as Array<[number, number]>) {
    cy(L, [x, 2.4, z], [0.16, 4.8, 0.16], ACIER_F, "metal");
    bx(L, [x, 4.9, z], [0.5, 0.3, 0.5], "#FFE6B0", nuit ? "lum" : "lisse", undefined, null, nuit ? 1.6 : undefined);
  }
}
function gareHaut(L: Liste): void {
  poulie(L, [0, YH, ZH], -1);
  bx(L, [0, (YH + 52) / 2 - 0.4, ZH], [0.9, YH - 52 + 0.8, 0.9], "#8A8A86", "mat");
  const x0 = -4.9;
  const x1 = 4.9;
  const z0 = ZH - 4.4;
  const z1 = ZH + 6.5;
  bx(L, [0, YH + 1.6, ZH], [0.7, 52 + 6.3 - YH - 1.0, 0.7], BLEU9, "lisse");
  bx(L, [0, 52 + 6.15, ZH + 2.0], [0.5, 0.3, 4.4], BLEU9, "lisse");
  boite(L, x0, x1, 52 + 6.3, 52 + 6.65, z0, z1, "#2E3A52", "mat");
  boite(L, x0 - 0.1, x1 + 0.1, 52 + 6.65, 52 + 7.0, z0 - 0.1, z1 + 0.1, NEIGE, "mat");
  // aire d'arrivée (tapis) et le petit panneau « 9 »
  boite(L, 0.4, 4.4, 51.6, 52.1, ZH + 0.5, ZH + 5.0, "#2A2C30", "mat");
  boite(L, -4.4, -0.4, 51.6, 52.1, ZH + 0.5, ZH + 5.0, "#2A2C30", "mat");
  boite(L, -1.2, 1.2, 52 + 6.9, 52 + 9.3, z1 - 0.4, z1 - 0.1, "#1A2A48", "mat");
  pq(L, [0, 52 + 8.1, z1 - 0.04], [2.2, 2.2], texNeuf(), { lum: 0.15, rug: 0.5 });
}

// ================================================================== La cabane de contrôle
/** x intérieur des murs. */
const CX0 = CAB[0] - CAB_DX + MUR / 2;
const CX1 = CAB[0] + CAB_DX - MUR / 2;
const CZ0 = CAB[2] - CAB_DZ + MUR / 2;
const CZ1 = CAB[2] + CAB_DZ - MUR / 2;
const Y0 = CAB[1];
export const AMPOULE: V3 = [CAB[0] - 0.4, Y0 + CAB_H - 0.75, CAB[2] - 0.6];
export const LAMPE_ROUGE: V3 = [MICRO[0] - 0.2, MICRO[1] + 0.42, MICRO[2] - 0.55];
const PORTE_L = 1.15;
const PORTE_H = 2.75;
function cabane(L: Liste): void {
  const [cx, , cz] = CAB;
  const Yt = Y0 + CAB_H;
  // plancher (au-dessus de la neige)
  boite(L, cx - CAB_DX - 0.1, cx + CAB_DX + 0.1, Y0 - 0.35, Y0, cz - CAB_DZ - 0.1, cz + CAB_DZ + 0.1, "#6A4A30", "mat");
  // planches du plancher
  for (let x = CX0 + 0.3; x < CX1; x += 0.6) boite(L, x - 0.012, x + 0.012, Y0 - 0.05, Y0 + 0.004, CZ0, CZ1, "#4A3020", "mat");
  const murC = "#8A2A22";
  const murI = "#C8A27A";
  // mur nord (plein)
  boite(L, cx - CAB_DX - MUR / 2, cx + CAB_DX + MUR / 2, Y0, Yt, cz - CAB_DZ - MUR / 2, cz - CAB_DZ + MUR / 2, murC, "mat");
  // mur est (plein, une petite fenêtre)
  const ex = cx + CAB_DX;
  boite(L, ex - MUR / 2, ex + MUR / 2, Y0, Y0 + 1.5, cz - CAB_DZ, cz + CAB_DZ, murC, "mat");
  boite(L, ex - MUR / 2, ex + MUR / 2, Y0 + 2.6, Yt, cz - CAB_DZ, cz + CAB_DZ, murC, "mat");
  boite(L, ex - MUR / 2, ex + MUR / 2, Y0 + 1.5, Y0 + 2.6, cz - CAB_DZ, cz - 1.6, murC, "mat");
  boite(L, ex - MUR / 2, ex + MUR / 2, Y0 + 1.5, Y0 + 2.6, cz - 0.2, cz + CAB_DZ, murC, "mat");
  // mur ouest : la grande fenêtre sur la ligne
  const wx = cx - CAB_DX;
  const f0 = FEN_CAB.z - FEN_CAB.l / 2;
  const f1 = FEN_CAB.z + FEN_CAB.l / 2;
  boite(L, wx - MUR / 2, wx + MUR / 2, Y0, FEN_CAB.y0, cz - CAB_DZ, cz + CAB_DZ, murC, "mat");
  boite(L, wx - MUR / 2, wx + MUR / 2, FEN_CAB.y1, Yt, cz - CAB_DZ, cz + CAB_DZ, murC, "mat");
  boite(L, wx - MUR / 2, wx + MUR / 2, FEN_CAB.y0, FEN_CAB.y1, cz - CAB_DZ, f0, murC, "mat");
  boite(L, wx - MUR / 2, wx + MUR / 2, FEN_CAB.y0, FEN_CAB.y1, f1, cz + CAB_DZ, murC, "mat");
  // croisillon et cadre blanc de la fenêtre
  boite(L, wx - 0.06, wx + 0.06, FEN_CAB.y0, FEN_CAB.y1, FEN_CAB.z - 0.05, FEN_CAB.z + 0.05, "#E8E4DC", "lisse");
  boite(L, wx - 0.06, wx + 0.06, (FEN_CAB.y0 + FEN_CAB.y1) / 2 - 0.04, (FEN_CAB.y0 + FEN_CAB.y1) / 2 + 0.04, f0, f1, "#E8E4DC", "lisse");
  boite(L, wx - MUR / 2 - 0.04, wx + MUR / 2 + 0.04, FEN_CAB.y0 - 0.1, FEN_CAB.y0, f0 - 0.1, f1 + 0.1, "#E8E4DC", "lisse");
  // mur sud : la porte
  const sz = cz + CAB_DZ;
  const p0 = PORTE_CAB[0] - PORTE_L / 2;
  const p1 = PORTE_CAB[0] + PORTE_L / 2;
  boite(L, cx - CAB_DX - MUR / 2, p0, Y0, Yt, sz - MUR / 2, sz + MUR / 2, murC, "mat");
  boite(L, p1, cx + CAB_DX + MUR / 2, Y0, Yt, sz - MUR / 2, sz + MUR / 2, murC, "mat");
  boite(L, p0, p1, Y0 + PORTE_H, Yt, sz - MUR / 2, sz + MUR / 2, murC, "mat");
  // une petite fenêtre au sud, à côté de la porte (éclairée la nuit : voir decorVivant)
  // lambris clair à l'intérieur (planches verticales sur les murs nord et est)
  for (let x = CX0 + 0.25; x < CX1 - 0.1; x += 0.5) boite(L, x - 0.2, x + 0.2, Y0 + 0.1, Yt - 0.1, CZ0 - 0.01, CZ0 + 0.025, x % 1 > 0.5 ? murI : "#BE9670", "mat");
  // le toit (deux pans enneigés, débord)
  for (const s of [-1, 1]) {
    const M = tr(null, [cx, Yt + 0.55, cz + s * (CAB_DZ / 2 + 0.25)], [s * 0.32, 0, 0]);
    bx(L, [0, 0, 0], [2 * CAB_DX + 1.2, 0.22, CAB_DZ + 1.3], "#3A2A22", "mat", undefined, M);
    bx(L, [0, 0.2, 0], [2 * CAB_DX + 1.25, 0.2, CAB_DZ + 1.32], NEIGE, "mat", undefined, M);
  }
  boite(L, cx - CAB_DX - 0.05, cx + CAB_DX + 0.05, Yt - 0.05, Yt + 0.15, cz - CAB_DZ - 0.05, cz + CAB_DZ + 0.05, "#3A2A22", "mat");
  // pignons (triangles approchés par des boîtes)
  for (const x of [cx - CAB_DX, cx + CAB_DX]) for (let i = 0; i < 4; i++) boite(L, x - MUR / 2, x + MUR / 2, Yt + i * 0.25, Yt + (i + 1) * 0.25, cz - CAB_DZ + i * 0.75, cz + CAB_DZ - i * 0.75, murC, "mat");
  // la cheminée du poêle
  cy(L, [cx + 2.2, Yt + 1.3, cz - 1.4], [0.3, 1.6, 0.3], "#2A2A2C", "metal");
  // ------------------------------------------------------------------ dedans
  // le PUPITRE le long du mur ouest, sous la fenêtre
  const px0 = CX0;
  const px1 = PUPITRE.x + PUPITRE.prof / 2;
  boite(L, px0, px1, Y0, Y0 + PUPITRE.h - 0.06, PUPITRE.z0, PUPITRE.z1, "#4A5058", "lisse");
  boite(L, px0, px1 + 0.08, Y0 + PUPITRE.h - 0.06, Y0 + PUPITRE.h, PUPITRE.z0 - 0.04, PUPITRE.z1 + 0.04, "#2E3238", "lisse");
  // le plan incliné des commandes
  const Mc = tr(null, [px0 + 0.28, Y0 + PUPITRE.h + 0.14, (PUPITRE.z0 + PUPITRE.z1) / 2], [0, 0, -0.5]);
  bx(L, [0, 0, 0], [0.5, 0.06, PUPITRE.z1 - PUPITRE.z0 - 0.1], "#3A4048", "lisse", undefined, Mc);
  const cols = ["#3AD86A", "#F2C21A", "#3AD86A", "#F07A1C", "#5AB0F0", "#3AD86A"];
  for (let i = 0; i < 12; i++) {
    const z = PUPITRE.z0 + 0.35 + i * 0.22;
    if (Math.abs(z - MICRO[2]) < 0.3 || Math.abs(z - LAMPE_ROUGE[2]) < 0.5) continue;
    bx(L, [0.06, 0.05, z - (PUPITRE.z0 + PUPITRE.z1) / 2], [0.09, 0.05, 0.09], cols[i % cols.length], "lum", undefined, Mc, 0.9);
    bx(L, [-0.1, 0.05, z - (PUPITRE.z0 + PUPITRE.z1) / 2], [0.07, 0.07, 0.07], "#D8D8D8", "lisse", undefined, Mc);
  }
  // le gros bouton d'arrêt rouge et le levier
  cy(L, [px1 - 0.25, Y0 + PUPITRE.h + 0.04, PUPITRE.z0 + 0.3], [0.32, 0.1, 0.32], "#F2C21A", "lisse");
  cy(L, [px1 - 0.25, Y0 + PUPITRE.h + 0.13, PUPITRE.z0 + 0.3], [0.24, 0.1, 0.24], "#E8141A", "lisse");
  bx(L, [px1 - 0.3, Y0 + PUPITRE.h + 0.04, PUPITRE.z1 - 0.55], [0.22, 0.08, 0.34], "#2A2A2C", "metal");
  // le MICRO sur pied (socle, col de cygne, grille)
  const [mx, my, mz] = MICRO;
  cy(L, [mx, my + 0.02, mz], [0.3, 0.05, 0.3], "#1A1A1C", "metal");
  barre(L, [mx, my + 0.03, mz], [mx + 0.05, my + 0.32, mz], 0.035, "#2A2A2C", "metal");
  barre(L, [mx + 0.05, my + 0.32, mz], [mx + 0.25, my + 0.45, mz], 0.035, "#2A2A2C", "metal");
  cy(L, [mx + 0.32, my + 0.47, mz], [0.13, 0.17, 0.13], "#4A4E54", "metal", [0, 0, PI / 2 - 0.3]);
  cy(L, [mx + 0.4, my + 0.5, mz], [0.12, 0.02, 0.12], "#1A1A1C", "mat", [0, 0, PI / 2 - 0.3]);
  // le voyant « EN LIGNE » (le boîtier ; l'étiquette éclairée : decorVivant)
  boite(L, LAMPE_ROUGE[0] - 0.08, LAMPE_ROUGE[0] + 0.08, LAMPE_ROUGE[1] - 0.15, LAMPE_ROUGE[1] + 0.15, LAMPE_ROUGE[2] - 0.38, LAMPE_ROUGE[2] + 0.38, "#1A1A1C", "lisse");
  bx(L, [LAMPE_ROUGE[0], Y0 + PUPITRE.h + 0.1, LAMPE_ROUGE[2]], [0.06, 0.2, 0.06], "#1A1A1C", "metal");
  // le thermos et la tasse
  cy(L, [px1 - 0.25, Y0 + PUPITRE.h + 0.2, PUPITRE.z1 - 0.2], [0.16, 0.4, 0.16], "#2A6A4A", "lisse");
  cy(L, [px1 - 0.25, Y0 + PUPITRE.h + 0.43, PUPITRE.z1 - 0.2], [0.13, 0.06, 0.13], "#C8C8C8", "metal");
  cy(L, [px1 - 0.2, Y0 + PUPITRE.h + 0.06, PUPITRE.z1 - 0.48], [0.14, 0.12, 0.14], "#E8E2D6", "lisse");
  // le tabouret
  const [tx, , tz] = TABOURET;
  cy(L, [tx, Y0 + 0.63, tz], [0.62, 0.08, 0.62], "#2A2A2C", "lisse");
  for (const [a, b] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) barre(L, [tx + a * 0.6, Y0 + 0.6, tz + b * 0.6], [tx + a * 1.3, Y0, tz + b * 1.3], 0.04, ACIER, "metal");
  // la CANNE BLANCHE appuyée contre le bout du pupitre (bout rouge en bas, poignée noire)
  barre(L, CANNE_PIED, CANNE_HAUT, 0.045, "#F6F6F2", "lisse");
  const kR = 0.18;
  barre(L, CANNE_PIED, [CANNE_PIED[0] + (CANNE_HAUT[0] - CANNE_PIED[0]) * kR, CANNE_PIED[1] + (CANNE_HAUT[1] - CANNE_PIED[1]) * kR, CANNE_PIED[2] + (CANNE_HAUT[2] - CANNE_PIED[2]) * kR], 0.05, "#D8161C", "lisse");
  barre(L, [CANNE_HAUT[0] - 0.02, CANNE_HAUT[1] - 0.14, CANNE_HAUT[2] - 0.01], CANNE_HAUT, 0.06, "#1A1A1C", "mat");
  // le radiateur (mur nord), la photo, une veste d'hiver accrochée, la carte de la station
  const rx = CAB[0] + 1.8;
  for (let i = 0; i < 9; i++) boite(L, rx - 0.7 + i * 0.16, rx - 0.62 + i * 0.16, Y0 + 0.25, Y0 + 1.05, CZ0 + 0.06, CZ0 + 0.22, "#E8E8E4", "lisse");
  boite(L, rx - 0.75, rx + 0.75, Y0 + 0.2, Y0 + 0.25, CZ0 + 0.08, CZ0 + 0.2, "#D8D8D4", "lisse");
  boite(L, PHOTO[0] - 0.36, PHOTO[0] + 0.36, PHOTO[1] - 0.44, PHOTO[1] + 0.44, PHOTO[2] - 0.03, PHOTO[2] + 0.02, "#6A4A2A", "mat");
  pq(L, [PHOTO[0], PHOTO[1], PHOTO[2] + 0.04], [0.6, 0.75], texPhoto(), { rug: 0.6 });
  // l'ampoule nue au bout de son fil (l'éclat : decorVivant)
  barre(L, [AMPOULE[0], Y0 + CAB_H, AMPOULE[2]], [AMPOULE[0], AMPOULE[1] + 0.12, AMPOULE[2]], 0.025, "#1A1A1C", "mat");
  cy(L, [AMPOULE[0], AMPOULE[1] + 0.12, AMPOULE[2]], [0.1, 0.1, 0.1], "#3A3A3A", "metal");
  // l'appentis à côté (bidons, pelle)
  for (let i = 0; i < 3; i++) cy(L, [cx + CAB_DX + 0.7, Y0 + 0.45, cz + 1.8 - i * 0.7], [0.55, 0.9, 0.55], i === 1 ? "#C82A2A" : "#2A5A8A", "lisse");
  barre(L, [cx + CAB_DX + 0.35, Y0, cz - 1.2], [cx + CAB_DX + 0.3, Y0 + 1.6, cz - 1.0], 0.06, BOIS, "mat");
  // la lampe au-dessus de la porte (allumée : decorVivant)
  bx(L, [PORTE_CAB[0], Y0 + PORTE_H + 0.35, PORTE_CAB[2] + 0.3], [0.3, 0.18, 0.3], "#2A2A2C", "metal");
}

// ================================================================== Le village
type Chalet = { x: number; z: number; w: number; d: number; h: number; ry: number; g: number };
function placerChalets(): Chalet[] {
  const out: Chalet[] = [];
  let g = 0;
  for (let gz = 16; gz < 120; gz += 13)
    for (let gx = -95; gx <= 95; gx += 13) {
      g++;
      const x = gx + (alea(g * 3) - 0.5) * 6;
      const z = gz + (alea(g * 5) - 0.5) * 6;
      if (Math.abs(x) < 10 && z < 30) continue;
      if (alea(g * 7) < 0.25) continue;
      out.push({ x, z, w: 5 + 3 * alea(g * 11), d: 5 + 2.5 * alea(g * 13), h: 3 + 2.5 * alea(g * 17), ry: (alea(g * 19) - 0.5) * 0.5, g });
    }
  // quelques chalets près de la gare (côté ouest)
  out.push({ x: -16, z: 8, w: 7, d: 6, h: 4.2, ry: 0.1, g: 901 }, { x: 18, z: 12, w: 6, d: 6, h: 3.8, ry: -0.15, g: 902 }, { x: -22, z: -6, w: 6, d: 5, h: 3.6, ry: 0.3, g: 903 });
  return out;
}
const CHALETS = placerChalets();
const MURS_CH = ["#8A5A36", "#9A6A40", "#7A4A2E", "#E8DCC8", "#A86A3A"];
function chalets(L: Liste, nuit: boolean): void {
  for (const c of CHALETS) {
    const y = sol(c.x, c.z) - 0.3;
    const M = tr(null, [c.x, y, c.z], [0, c.ry, 0]);
    const col = MURS_CH[c.g % MURS_CH.length];
    // soubassement de pierre, murs de bois
    bx(L, [0, 0.6, 0], [c.w, 1.2, c.d], "#8A8680", "mat", undefined, M);
    bx(L, [0, 1.2 + c.h / 2, 0], [c.w, c.h, c.d], col, "mat", undefined, M);
    // toit à deux pans enneigé (faîtage nord-sud)
    const pente = 0.55;
    const demi = c.w / 2 + 0.7;
    const lp = demi / Math.cos(pente);
    for (const s of [-1, 1]) {
      const Mt = tr(M, [(s * demi) / 2, 1.2 + c.h + (Math.tan(pente) * demi) / 2, 0], [0, 0, -s * pente]);
      bx(L, [0, 0, 0], [lp, 0.3, c.d + 1.4], "#4A2E22", "mat", undefined, Mt);
      bx(L, [0, 0.26, 0], [lp, 0.24, c.d + 1.45], NEIGE, "mat", undefined, Mt);
    }
    // pignon (triangle en boîtes)
    for (let i = 0; i < 4; i++) {
      const hh = (Math.tan(pente) * demi * 0.9) / 4;
      const ww = c.w * (1 - i / 4);
      bx(L, [0, 1.2 + c.h + hh * (i + 0.5), 0], [ww, hh, c.d - 0.1], col, "mat", undefined, M);
    }
    // balcon
    bx(L, [0, 1.2 + c.h * 0.55, c.d / 2 + 0.5], [c.w * 0.8, 0.12, 1.0], "#5A3620", "mat", undefined, M);
    bx(L, [0, 1.2 + c.h * 0.55 + 0.5, c.d / 2 + 0.98], [c.w * 0.8, 0.9, 0.08], "#5A3620", "mat", undefined, M);
    // fenêtres (chaudes la nuit)
    for (const fx of [-c.w * 0.28, c.w * 0.28]) {
      const allume = nuit && alea(c.g * 23 + fx) > 0.2;
      bx(L, [fx, 1.2 + c.h * 0.3, c.d / 2 + 0.03], [0.9, 1.0, 0.06], allume ? "#FFC870" : "#2A3446", allume ? "lum" : "lisse", undefined, M, allume ? 1.3 : undefined);
      bx(L, [fx, 1.2 + c.h * 0.3, -c.d / 2 - 0.03], [0.9, 1.0, 0.06], allume ? "#FFB860" : "#2A3446", allume ? "lum" : "lisse", undefined, M, allume ? 1.1 : undefined);
    }
    // cheminée
    bx(L, [c.w * 0.25, 1.2 + c.h + Math.tan(pente) * demi * 0.8, -c.d * 0.2], [0.6, 1.6, 0.6], "#6A625A", "mat", undefined, M);
    // guirlande lumineuse sous l'avant-toit (la nuit)
    if (nuit && c.g % 3 !== 0)
      for (let i = 0; i < 9; i++) {
        const gx = -c.w / 2 + 0.3 + (i * (c.w - 0.6)) / 8;
        bx(L, [gx, 1.2 + c.h - 0.15 - 0.12 * Math.sin((i / 8) * PI), c.d / 2 + 0.45], [0.1, 0.1, 0.1], ["#FFD060", "#FF6A4A", "#6AD0FF", "#FFE8A0"][(i + c.g) % 4], "lum", undefined, M, 2.0);
      }
  }
  // le clocher (église du village)
  const cx = -34;
  const cz = 64;
  const y = sol(cx, cz) - 0.3;
  bx(L, [cx, y + 4, cz], [8, 8, 14], "#E8E0D0", "mat");
  bx(L, [cx, y + 9, cz - 6], [3.4, 18, 3.4], "#E8E0D0", "mat");
  bx(L, [cx, y + 19.5, cz - 6], [3.8, 3, 3.8], "#4A5A6A", "metal", [0, PI / 4, 0]);
  bx(L, [cx, y + 22.5, cz - 6], [1.2, 4, 1.2], "#4A5A6A", "metal", [0, PI / 4, 0]);
  bx(L, [cx, y + 14.5, cz - 4.28], [1.2, 1.6, 0.1], nuit ? "#FFD890" : "#2A3446", nuit ? "lum" : "lisse", undefined, null, nuit ? 1.2 : undefined);
  for (const s of [-1, 1]) {
    const Mt = tr(null, [cx + s * 2.2, y + 9.4, cz], [0, 0, -s * 0.6]);
    bx(L, [0, 0, 0], [5.4, 0.3, 14.6], "#4A2E22", "mat", undefined, Mt);
    bx(L, [0, 0.26, 0], [5.4, 0.24, 14.7], NEIGE, "mat", undefined, Mt);
  }
}

// ================================================================== La piste
function piste(L: Liste, nuit: boolean): void {
  for (let z = -112; z < -2; z += 13) {
    for (const x of [PISTE.x0 - 1.2, PISTE.x1 + 1.2]) {
      const y = sol(x, z);
      cy(L, [x, y + 4, z], [0.2, 8, 0.2], ACIER_F, "metal");
      bx(L, [x + (x < 20 ? 0.5 : -0.5), y + 8.1, z], [0.9, 0.35, 0.5], nuit ? "#FFF2D8" : "#C8CCD2", nuit ? "lum" : "lisse", undefined, null, nuit ? 2.2 : undefined);
    }
  }
  // canons à neige (au bord de la piste)
  for (const z of [-30, -66, -92]) {
    const x = PISTE.x0 - 2.4;
    const y = sol(x, z);
    cy(L, [x, y + 1.6, z], [0.25, 3.2, 0.25], "#E8E8E8", "lisse");
    cy(L, [x + 0.6, y + 3.4, z], [1.2, 1.4, 1.2], "#E8E8E8", "lisse", [0, 0, -1.0]);
  }
  // filets orange au bord de la piste
  for (let z = -100; z < -4; z += 5) {
    const x = PISTE.x0 - 0.5;
    const y = sol(x, z);
    const y2 = sol(x, z + 5);
    bx(L, [x, y + 0.6, z], [0.07, 1.2, 0.07], "#2A2A2C", "metal");
    barre(L, [x, y + 0.95, z], [x, y2 + 0.95, z + 5], 0.06, "#F07A1C", "lisse");
    barre(L, [x, y + 0.45, z], [x, y2 + 0.45, z + 5], 0.06, "#F07A1C", "lisse");
  }
}

// ================================================================== Rochers, sapins
function rochers(L: Liste): void {
  for (let i = 0; i < 120; i++) {
    const x = -150 + 300 * alea(i * 3 + 1);
    const z = -320 + 160 * alea(i * 5 + 2);
    if (Math.abs(x) < 16 && z > -160) continue;
    const s = 3 + 6 * alea(i * 7 + 3);
    bx(L, [x, sol(x, z) + s * 0.2, z], [s, s * 0.7, s * 0.9], i % 3 ? "#5A5E66" : "#6A6E74", "mat", [alea(i) * 0.4, alea(i * 9) * PI, alea(i * 2) * 0.3]);
  }
}
type Sapin = { x: number; z: number; y: number; h: number; g: number };
function placerSapins(): Sapin[] {
  const out: Sapin[] = [];
  let g = 0;
  const pas = 5.5;
  for (let gz = -250; gz < 130; gz += pas)
    for (let gx = -150; gx <= 150; gx += pas) {
      g++;
      const x = gx + (alea(g * 3 + 1) - 0.5) * pas * 0.9;
      const z = gz + (alea(g * 5 + 2) - 0.5) * pas * 0.9;
      const y = sol(x, z);
      if (y > 47 && z < -110) continue;
      if (y > 60) continue;
      // couloir de la ligne, gares, piste, cabane, village
      if (Math.abs(x) < 9 && z < 12 && z > -140) continue;
      if (x > PISTE.x0 - 3 && x < PISTE.x1 + 3 && z < 4 && z > -118) continue;
      if (Math.abs(x - CAB[0]) < 11 && Math.abs(z - CAB[2]) < 11) continue;
      if (z > -12 && z < 14 && Math.abs(x) < 26) continue;
      if (CHALETS.some((c) => Math.hypot(x - c.x, z - c.z) < 7)) continue;
      if (z > 10 && alea(g * 13) < 0.7) continue;
      const u = alea(g * 7 + 3);
      if (u < 0.18) continue;
      out.push({ x, z, y: y - 0.2, h: 6 + 7 * alea(g * 11 + 4), g });
    }
  return out;
}
const SAPINS = placerSapins();
const VERTS = ["#1E4A32", "#23543A", "#1A4230", "#2A5E40"];
function sapin(L: Liste, a: Sapin): void {
  const { h, g } = a;
  cy(L, [a.x, a.y + h * 0.15, a.z], [0.5, h * 0.3, 0.5], "#4A3524", "mat");
  const n = 4;
  for (let i = 0; i < n; i++) {
    const y = a.y + h * (0.22 + (0.66 * i) / n);
    const w = (1 - i / n) * h * 0.42 + 0.6;
    const r = alea(g + i) * PI;
    bx(L, [a.x, y, a.z], [w, h * 0.2, w], VERTS[(g + i) % 4], "mat", [0, r, 0]);
    bx(L, [a.x, y + h * 0.1 + 0.05, a.z], [w * 0.8, 0.14, w * 0.8], NEIGE, "mat", [0, r, 0]);
  }
  bx(L, [a.x, a.y + h * 0.95, a.z], [0.45, h * 0.14, 0.45], VERTS[g % 4], "mat", [0, 0.6, 0]);
}
type Morceau = { x: number; z: number; y: number; r: number; h: number; L: Liste };
let MORCEAUX: Morceau[] | null = null;
function morceaux(): Morceau[] {
  if (MORCEAUX) return MORCEAUX;
  MORCEAUX = SAPINS.map((a) => {
    const L = liste();
    sapin(L, a);
    return { x: a.x, z: a.z, y: a.y, r: a.h * 0.22, h: a.h, L };
  });
  return MORCEAUX;
}
/** Vrai si l'arbre (pied en x, y, z ; rayon r ; hauteur h) gêne la caméra : trop près, ou entre elle et ce qu'elle regarde. */
function gene(m: Morceau, cam: V3, look: V3): boolean {
  const dx = m.x - cam[0];
  const dz = m.z - cam[2];
  const dc = Math.hypot(dx, dz);
  if (dc < m.r + 2 && cam[1] < m.y + m.h + 2) return true;
  const vx = look[0] - cam[0];
  const vz = look[2] - cam[2];
  const Lv = Math.hypot(vx, vz);
  if (Lv < 0.5) return false;
  const u = (dx * vx + dz * vz) / Lv;
  if (u <= 0 || u > Math.min(Lv - 1.0, 40)) return false;
  // hauteur du rayon de visée au droit de l'arbre
  const yv = cam[1] + ((look[1] - cam[1]) * u) / Lv;
  if (yv > m.y + m.h + 1) return false;
  const lat = Math.abs(dx * vz - dz * vx) / Lv;
  return lat < m.r + 1.2 + 0.06 * u;
}
export function foretFiltree(cam: V3, look: V3): Liste {
  const out = liste();
  for (const m of morceaux()) {
    if (gene(m, cam, look)) continue;
    for (const b of m.L.b) out.b.push(b);
    for (const c of m.L.c) out.c.push(c);
  }
  return out;
}

// ================================================================== Montagnes lointaines (dessinées en cônes facettés par Decor)
export type Montagne = { p: V3; r: number; h: number; ry: number; neige: number };
export const MONTAGNES: Montagne[] = (() => {
  const out: Montagne[] = [];
  for (let i = 0; i < 26; i++) {
    const a = -PI * 0.95 + (i / 25) * PI * 1.25 + (alea(i * 3) - 0.5) * 0.1;
    const D = 330 + 160 * alea(i * 5);
    const x = Math.sin(a) * D * 0.9;
    const z = -80 - Math.cos(a) * D;
    if (z > 40) continue;
    out.push({ p: [x, -10, z], r: 90 + 70 * alea(i * 7), h: 130 + 130 * alea(i * 11), ry: alea(i * 13) * PI, neige: 0.42 + 0.15 * alea(i * 17) });
  }
  // derrière le village (au sud), plus basses
  for (let i = 0; i < 10; i++) {
    const x = -300 + i * 66 + (alea(i * 19) - 0.5) * 30;
    out.push({ p: [x, -10, 300 + 60 * alea(i * 23)], r: 80 + 40 * alea(i * 29), h: 90 + 60 * alea(i * 31), ry: alea(i) * PI, neige: 0.5 });
  }
  return out;
})();

// ================================================================== Le décor fixe
const memoFixe = new Map<boolean, Liste>();
export function decorFixe(nuit: boolean): Liste {
  let L = memoFixe.get(nuit);
  if (L) return L;
  L = liste();
  cables(L);
  PYLONES.forEach((t, i) => pylone(L!, t, i + 1));
  gareBas(L, nuit);
  gareHaut(L);
  cabane(L);
  chalets(L, nuit);
  piste(L, nuit);
  rochers(L);
  memoFixe.set(nuit, L);
  return L;
}

// ================================================================== Les sièges
/** Le siège (dans son repère : pince sur le câble à l'origine, +z devant les passagers). */
function siegeDessin(L: Liste, s: Siege, colle: boolean, sansAutocollant13: boolean): void {
  const M = s.M;
  const Y = -SUSP;
  // la pince sur le câble et la suspente
  bx(L, [0, 0.0, 0], [0.34, 0.3, 0.7], "#2A2C30", "metal", undefined, M);
  bx(L, [0, -0.28, -0.12], [0.14, 0.4, 0.14], ACIER_F, "metal", undefined, M);
  bx(L, [0, -0.95, -0.5], [0.14, 1.6, 0.14], ACIER, "metal", [0.16, 0, 0], M);
  // le capot du haut-parleur (gris) et sa grille
  bx(L, [0, Y + 1.78, -0.38], [0.44, 0.5, 0.2], "#7A8088", "lisse", undefined, M);
  bx(L, [0, Y + 2.06, -0.32], [0.5, 0.06, 0.3], "#5A6068", "metal", undefined, M);
  pq(L, [0, Y + 1.76, -0.275], [0.36, 0.4], texGrille(), { M, rug: 0.5 });
  // le cadre (montants arrière et accoudoirs)
  bx(L, [0, Y + 0.95, -0.52], [2.7, 0.1, 0.1], ACIER, "metal", undefined, M);
  for (const x of [-1.32, 1.32]) {
    bx(L, [x, Y + 0.25, -0.46], [0.1, 1.5, 0.1], ACIER, "metal", undefined, M);
    bx(L, [x, Y - 0.32, 0.1], [0.1, 0.1, 0.9], ACIER, "metal", undefined, M);
  }
  // l'assise et le dossier rembourrés (rouges)
  bx(L, [0, Y - 0.08, 0.1], [2.62, 0.14, 0.82], ROUGE_SIEGE, "lisse", undefined, M);
  bx(L, [0, Y - 0.17, 0.1], [2.66, 0.06, 0.86], ACIER_F, "metal", undefined, M);
  bx(L, [0, Y + 0.44, -0.37], [2.62, 0.96, 0.12], ROUGE_SIEGE, "lisse", [-0.1, 0, 0], M);
  bx(L, [0, Y + 0.44, -0.445], [2.66, 1.0, 0.04], ACIER_F, "metal", [-0.1, 0, 0], M);
  // le numéro (dos du dossier) ; le « 9 » en grand
  const n9 = s.i === 9;
  pq(L, [0, Y + 0.48, -0.5], n9 ? [0.62, 0.62] : [0.42, 0.42], n9 ? texNeuf(true) : texNum(s.i), { M, r: [-0.1, PI, 0], rug: 0.5 });
  // l'autocollant « INTERDIT DE RÉPONDRE » sur le dossier, à chaque place (au-dessus des épaules)
  if (colle)
    for (const x of [-0.62, 0.62]) {
      if (sansAutocollant13 && x < 0) continue;
      pq(L, [x, Y + 0.68, -0.29], [0.6, 0.6 / RATIO_INTERDIT], texInterdit(), { M, r: [-0.1, 0, 0], rug: 0.6 });
    }
  // la barre de sécurité (pivote autour de l'axe x en (0, Y + 1.75, −0.42))
  const phi = 0.35 + (2.1 - 0.35) * s.barre;
  const Mb = tr(M, [0, Y + 1.75, -0.42], [phi, 0, 0]);
  const R = 1.58;
  for (const x of [-1.32, 1.32]) bx(L, [x, R / 2, 0], [0.08, R, 0.08], ACIER, "metal", undefined, Mb);
  bx(L, [0, R, 0], [2.72, 0.09, 0.09], ACIER, "metal", undefined, Mb);
  // repère « barre baissée » : −y vers le bas, +z vers l'avant (quand la barre est baissée)
  const Mf = tr(Mb, [0, R, 0], [-2.1, 0, 0]);
  // repose-pieds (solidaire de la barre)
  for (const x of [-0.9, 0.9]) bx(L, [x, -0.78, 0], [0.07, 1.55, 0.07], ACIER, "metal", undefined, Mf);
  bx(L, [0, -1.55, 0.14], [2.0, 0.08, 0.34], ACIER_F, "metal", undefined, Mf);
  // la plaque centrale : le numéro devant (dehors), l'autocollant derrière (face aux passagers)
  bx(L, [0, -0.24, 0], [0.62, 0.42, 0.05], BLEU9, "lisse", undefined, Mf);
  pq(L, [0, -0.24, 0.04], [0.38, 0.38], n9 ? texNeuf(true) : texNum(s.i), { M: Mf, rug: 0.5 });
  if (colle) pq(L, [0, -0.24, -0.04], [0.56, 0.28], texInterdit(), { M: Mf, r: [0, PI, 0], rug: 0.6 });
}

// ================================================================== Ce qui vit
const frac = (x: number) => x - Math.floor(x);
export function decorVivant(d: DonneesT, T: number, cam: V3, look: V3): Liste {
  const L = liste();
  const e = E(d);
  const amb = ambiance(d, T);
  const nuit = nuitee(amb);
  const colle = autocollants(d, T);
  // ---------------------------------------------------------------- les sièges
  const ss = sieges(d, T);
  const sans13 = T >= cut(d, 1, 4) && T < e.panneau2 && T < cut(d, 2, 0);
  for (const s of ss) {
    if (Math.hypot(s.p[0] - cam[0], s.p[1] - cam[1], s.p[2] - cam[2]) > 260) continue;
    siegeDessin(L, s, colle, sans13 && s.i === 13);
  }
  // ---------------------------------------------------------------- les ondes des haut-parleurs
  for (const v of voixSieges(d, T)) {
    const s = ss[v.i - 1];
    const hp: V3 = [...s.p] as V3;
    const c = tr(s.M, [0, -SUSP + 1.76, -0.1]);
    const p = new THREE.Vector3().setFromMatrixPosition(c);
    hp[0] = p.x;
    hp[1] = p.y;
    hp[2] = p.z;
    const dc = Math.hypot(hp[0] - cam[0], hp[1] - cam[1], hp[2] - cam[2]);
    if (dc > 80) continue;
    for (let j = 0; j < 3; j++) {
      const ph = frac(T * 1.5 + j / 3 + v.i * 0.13);
      face(L, hp, 0.35 + 1.5 * ph, cam, texOnde(), v.k * (1 - ph) * 0.85);
    }
    face(L, hp, 0.7, cam, texHaloOr(), v.k * 0.3);
  }
  // ---------------------------------------------------------------- le voyant EN LIGNE, l'ampoule, les lueurs de la cabane
  const allume = microAllume(d, T);
  const prL = LAMPE_ROUGE[0] + 0.085;
  pq(L, [prL + 0.005, LAMPE_ROUGE[1], LAMPE_ROUGE[2]], [0.72, 0.24], texEnLigne(allume), { r: [0, PI / 2, 0], lum: allume ? 1.6 : 0, rug: 0.4 });
  if (allume) face(L, [prL + 0.2, LAMPE_ROUGE[1], LAMPE_ROUGE[2]], 1.1, cam, texHaloRouge(), 0.75);
  const dedans = cam[0] > CX0 - 0.2 && cam[0] < CX1 + 0.2 && cam[2] > CZ0 - 0.2 && cam[2] < CZ1 + 0.2 && cam[1] > Y0 && cam[1] < Y0 + CAB_H;
  const cabaneVue = Math.hypot(cam[0] - CAB[0], cam[2] - CAB[2]) < 90 && cam[1] > 30;
  if (cabaneVue && (nuit || amb === "brume")) {
    bx(L, [AMPOULE[0], AMPOULE[1], AMPOULE[2]], [0.13, 0.17, 0.13], "#FFE2A0", "lum", undefined, null, 1.6);
    if (!dedans) face(L, AMPOULE, 1.4, cam, texHaloOr(), 0.3);
    // de dehors : la fenêtre ouest et la lampe de la porte rayonnent
    if (!dedans) {
      pq(L, [CAB[0] - CAB_DX - MUR / 2 - 0.04, (FEN_CAB.y0 + FEN_CAB.y1) / 2, FEN_CAB.z], [FEN_CAB.l, FEN_CAB.y1 - FEN_CAB.y0], texFenetre(), { r: [0, -PI / 2, 0], lum: 1.4, rug: 0.5 });
      face(L, [CAB[0] - CAB_DX - 1.2, (FEN_CAB.y0 + FEN_CAB.y1) / 2, FEN_CAB.z], 5.5, cam, texHaloOr(), 0.3);
      // la petite fenêtre est
      pq(L, [CAB[0] + CAB_DX + MUR / 2 + 0.04, Y0 + 2.05, CAB[2] - 0.9], [1.4, 1.1], texFenetre(), { r: [0, PI / 2, 0], lum: 1.3, rug: 0.5 });
    }
    bx(L, [PORTE_CAB[0], Y0 + PORTE_H + 0.22, PORTE_CAB[2] + 0.3], [0.22, 0.08, 0.22], "#FFE2B0", "lum", undefined, null, 3);
    face(L, [PORTE_CAB[0], Y0 + PORTE_H + 0.1, PORTE_CAB[2] + 0.4], 1.6, cam, texHaloOr(), 0.45);
  }
  // la porte : fermée, sauf quand Léo entre (elle s'ouvre vers l'extérieur et reste entrouverte)
  const ouv = T >= cut(d, 6, 7) && T < cut(d, 8, 0) ? Math.min(1, Math.max(0, (T - (e.entre7 - 0.5)) / 0.5)) * 1.25 : 0;
  {
    const hx = PORTE_CAB[0] + PORTE_L / 2;
    const Md = tr(null, [hx, Y0, PORTE_CAB[2] + MUR / 2 + 0.04], [0, -ouv, 0]);
    bx(L, [-PORTE_L / 2, PORTE_H / 2, 0], [PORTE_L - 0.04, PORTE_H - 0.04, 0.08], "#5A2A1E", "mat", undefined, Md);
    bx(L, [-PORTE_L + 0.18, PORTE_H * 0.48, 0.08], [0.08, 0.08, 0.1], "#C8A040", "metal", undefined, Md);
    bx(L, [-PORTE_L / 2, PORTE_H * 0.72, 0.05], [0.5, 0.45, 0.04], nuit ? "#FFC870" : "#2A3446", nuit ? "lum" : "lisse", undefined, Md, nuit ? 1.2 : undefined);
  }
  // ---------------------------------------------------------------- le panneau « DERNIÈRE MONTÉE », l'avis « DISPARU »
  if (panneauDM(d, T)) {
    const M = tr(null, [PANNEAU_DM[0], 0, PANNEAU_DM[2]], [0, -0.15, 0]);
    const lw = 1.9;
    const lh = lw / RATIO_DM;
    for (const s of [-1, 1]) bx(L, [s * 0.75, 0.85, 0.1], [0.08, 1.75, 0.08], "#3A3A3C", "metal", [-0.16, 0, 0], M);
    bx(L, [0, 0.85, -0.22], [0.08, 1.75, 0.08], "#3A3A3C", "metal", [0.25, 0, 0], M);
    bx(L, [0, 1.35, 0.1], [lw + 0.1, lh + 0.1, 0.05], "#F2F2F2", "lisse", [-0.16, 0, 0], M);
    pq(L, [0, 1.35, 0.14], [lw, lh], texDerniere(), { M, r: [-0.16, 0, 0], rug: 0.5 });
  }
  if (avisDisparu(d, T)) pq(L, [AVIS[0] - 0.6, AVIS[1], AVIS[2] - 0.02], [0.95, 0.95 / RATIO_AVIS], texDisparu(), { rug: 0.7 });
  // ---------------------------------------------------------------- l'avalanche (S3, souvenir)
  if (passe(d, T)) {
    const av = avalanche(d, T);
    if (av.front > 0 && av.front < 1.3) {
      for (let i = 0; i < 70; i++) {
        const u = alea(i * 3 + 1);
        const v = alea(i * 5 + 2);
        const z = -190 + (CAB[2] + 8 + 190) * Math.min(1, av.front * (0.75 + 0.35 * u));
        const x = CAB[0] - 26 + 46 * v;
        const y = sol(x, z) + 1.5 + 5 * alea(i * 7) * (1 - av.front * 0.3);
        const s = 3 + 5 * alea(i * 11);
        bx(L, [x, y, z], [s, s * 0.8, s], i % 3 ? "#F4F6F8" : "#DCE4EC", "mat", [alea(i) * PI, alea(i * 9) * PI, 0]);
        if (i % 4 === 0) face(L, [x, y + 2, z + 2], s * 2.6, cam, texHaloBlanc(), 0.45);
      }
    }
    // la neige recouvre la cabane et la gare du haut
    if (av.couvre > 0) {
      const k = av.couvre;
      bx(L, [CAB[0], Y0 - 1 + 3.2 * k, CAB[2] - 1], [2 * CAB_DX + 8, 2 + 6.4 * k, 2 * CAB_DZ + 10], "#F2F5F8", "mat", [0.05, 0.2, 0]);
      bx(L, [-1, 52 - 1 + 3 * k, ZH - 3], [14, 2 + 6 * k, 14], "#EEF2F6", "mat", [0.06, -0.15, 0]);
      bx(L, [4, 52 - 1 + 2.4 * k, ZH - 8], [26, 2 + 4.6 * k, 12], "#EAF0F4", "mat", [0.04, 0.1, 0]);
    }
  }
  // ---------------------------------------------------------------- la neige qui tombe, la brume
  const nk = neige(d, T);
  if (nk > 0) {
    const n = Math.round(260 * nk);
    const R = 12;
    for (let i = 0; i < n; i++) {
      const ox = alea(i * 3 + 7);
      const oy = alea(i * 5 + 11);
      const oz = alea(i * 7 + 13);
      const vy = 0.8 + 0.7 * alea(i * 11);
      const x = cam[0] - R + 2 * R * frac(ox + 0.02 * Math.sin(T * 0.7 + i));
      const y = cam[1] - 6 + 12 * frac(oy - (T * vy) / 12);
      const z = cam[2] - R + 2 * R * frac(oz + 0.015 * T);
      if (dedans) continue;
      bx(L, [x, y, z], [0.05, 0.05, 0.05], "#FFFFFF", "sans", [i, i * 2, 0]);
    }
  }
  const bk = amb === "brume" ? brume(d, T) : 0;
  if (bk > 0.05 && !dedans) {
    const fw = nrm([look[0] - cam[0], 0, look[2] - cam[2]]);
    const lat: V3 = [-fw[2], 0, fw[0]];
    for (let i = 0; i < 12; i++) {
      const dd = 22 + 40 * alea(i * 3 + 5);
      const l = (alea(i * 5 + 7) - 0.5) * dd * 1.4;
      const dy = (alea(i * 7 + 9) - 0.5) * 7 - 1;
      const drift = frac(alea(i * 13) + T * 0.012) * 6 - 3;
      const p: V3 = [cam[0] + fw[0] * dd + lat[0] * (l + drift), cam[1] + dy, cam[2] + fw[2] * dd + lat[2] * (l + drift)];
      face(L, p, 12 + 12 * alea(i * 11), cam, texBrume(), bk * 0.14, false);
    }
  }
  return L;
}
void texHaloRouge;
void Y0;
