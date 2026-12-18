/**
 * « Dans cette piscine, le couloir 6 » (piscine) — construction du décor en listes de boîtes et de plaques.
 * `decorFixe()` (calculé une fois) : la HALLE (plage carrelée, margelle, parois du bassin, plots numérotés, échelles, gradins, plongeoir, chaise
 * de surveillance, verrière, murs, plafond à poutres, fronton, cadre du tableau, horloge, capteur, panneau de la règle, portes), le HALL
 * d'entrée (vitrine, trophée, vieille photo, banc, tourniquet, accueil), les VESTIAIRES (casiers de couleur, bancs), la RUE (façade, trottoir,
 * chaussée, réverbères, tilleuls, maisons d'en face).
 * `decorVivant()` (chaque image) : le fond des couloirs (les lettres « INÈS » lumineuses la nuit ; le chantier), les lignes d'eau, les
 * rangées de lampes, les projecteurs du couloir 6, le tableau, les aiguilles, le chronomètre, le voyant du capteur, la verrière, la porte,
 * les caustiques, les gerbes d'eau, les bulles, les rayons sous l'eau, les faisceaux des torches, le peignoir posé, le chantier (carreaux,
 * seaux, piles de carreaux).
 */
import * as THREE from "three";
import { BANC_HALL, BASSIN, CAPTEUR, EAU_Y, FOND_Y, FRONTON, GRADINS, HALL, HALLE, HORLOGE, HORLOGE_R, H_PORTE, LARG_COULOIR, LARG_PORTE, PANNEAU, PLONGEOIR, PORTE_HALL, PORTE_VEST, RANGEES, REVERBERES, RUE, TABLEAU, TABLEAU_TAILLE, TOURNIQUET, VEST, VITRINE, X6, Z_PLOTS, CARREAU, carreaux, xCouloir, type V3 } from "./monde";
import { E, acteurs, capteur, carreauxPoses, chrono, cut, gerbes, jourK, lieu, lumiereVest, passe, porteHall, porteRue, rangees, tableau, type DonneesP } from "./histoire";
import { bx, cy, face, liste, pq, rayon, type Liste } from "./objets";
import { PI, alea, k01, mel, pt, squelette, tr } from "./poses";
import { RATIO_CHRONO, RATIO_FRONTON, RATIO_PANNEAU, RATIO_PORTE, RATIO_TABLEAU, texBulle, texCadran, texCaustique, texChrono, texCouloir, texEcume, texFronton, texHaloBlanc, texHaloCyan, texHaloOr, texHaloRouge, texHaloVert, texPanneau, texPhoto, texPlot, texPorte, texRayon, texTableau, texVitre } from "./toile";

const BLANC = "#EEF2F2";
const BLEUP = "#D6E8EE";
const FAIENCE = "#9AD4E0";
const MUR = "#E8ECEA";
const BETON = "#B8BCC0";
const METAL = "#C8CCD2";
const BOIS = "#8A5A3A";
const NUIT_MUR = "#2A3A4A";

function mur(L: Liste, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: string, k: "mat" | "lisse" | "sans" = "mat"): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], c, k);
}

// ================================================================== Le décor fixe
let MEMO: Liste | null = null;
export function decorFixe(): Liste {
  if (MEMO) return MEMO;
  const L = liste();
  halle(L);
  hall(L);
  vestiaires(L);
  rue(L);
  MEMO = L;
  return L;
}

function halle(L: Liste): void {
  const H = HALLE;
  const B = BASSIN;
  // ---------------------------------------------------------------- plage : carreaux 2 × 2 (hors bassin)
  for (let x = H.x0; x < H.x1 - 0.01; x += 2)
    for (let z = H.z0; z < H.z1 - 0.01; z += 2) {
      const cx = x + 1;
      const cz = z + 1;
      if (cx > B.x0 - 0.6 && cx < B.x1 + 0.6 && cz > B.z0 - 0.6 && cz < B.z1 + 0.6) continue;
      bx(L, [cx, -0.06, cz], [2, 0.12, 2], ((x - H.x0 + z - H.z0) / 2) % 2 === 0 ? BLANC : BLEUP, "lisse");
    }
  // la bande autour du bassin (carreaux fins) et la margelle
  for (const [x0, x1, z0, z1] of [
    [B.x0 - 1.0, B.x1 + 1.0, B.z0 - 1.0, B.z0 - 0.5],
    [B.x0 - 1.0, B.x1 + 1.0, B.z1 + 0.5, B.z1 + 1.0],
    [B.x0 - 1.0, B.x0 - 0.5, B.z0 - 0.5, B.z1 + 0.5],
    [B.x1 + 0.5, B.x1 + 1.0, B.z0 - 0.5, B.z1 + 0.5],
  ])
    mur(L, x0, x1, z0, z1, -0.12, 0, "#3A7A9A", "lisse");
  for (const [x0, x1, z0, z1] of [
    [B.x0 - 0.5, B.x1 + 0.5, B.z0 - 0.5, B.z0],
    [B.x0 - 0.5, B.x1 + 0.5, B.z1, B.z1 + 0.5],
    [B.x0 - 0.5, B.x0, B.z0, B.z1],
    [B.x1, B.x1 + 0.5, B.z0, B.z1],
  ])
    mur(L, x0, x1, z0, z1, FOND_Y - 0.4, 0.06, "#F4F6F6", "lisse");
  // parois intérieures du bassin (faïence bleue), bande sombre à la ligne d'eau
  for (const s of [-1, 1]) {
    mur(L, s < 0 ? B.x0 - 0.02 : B.x1, s < 0 ? B.x0 : B.x1 + 0.02, B.z0, B.z1, FOND_Y, -0.02, FAIENCE, "lisse");
    mur(L, B.x0, B.x1, s < 0 ? B.z0 - 0.02 : B.z1, s < 0 ? B.z0 : B.z1 + 0.02, FOND_Y, -0.02, FAIENCE, "lisse");
  }
  for (const s of [-1, 1]) {
    mur(L, s < 0 ? B.x0 : B.x1 - 0.05, s < 0 ? B.x0 + 0.05 : B.x1, B.z0, B.z1, EAU_Y - 0.5, EAU_Y - 0.2, "#1E5A7A", "lisse");
    mur(L, B.x0, B.x1, s < 0 ? B.z0 : B.z1 - 0.05, s < 0 ? B.z0 + 0.05 : B.z1, EAU_Y - 0.5, EAU_Y - 0.2, "#1E5A7A", "lisse");
  }
  // dessous du fond (sous les plaques des couloirs)
  mur(L, B.x0, B.x1, B.z0, B.z1, FOND_Y - 0.5, FOND_Y - 0.3, "#5A8A9A", "mat");
  // ---------------------------------------------------------------- plots de départ (nord), numéros sur la face avant (vers le bassin) et sur les côtés
  for (let k = 1; k <= 8; k++) {
    const x = xCouloir(k);
    const M = tr(null, [x, 0, Z_PLOTS - 0.25]);
    bx(L, [0, 0.3, 0], [0.62, 0.6, 0.62], "#F4F6F8", "lisse", undefined, M);
    bx(L, [0, 0.66, 0.08], [0.7, 0.1, 0.82], k === 6 ? "#2A6AC8" : "#2A4A7A", "lisse", [0.14, 0, 0], M);
    bx(L, [0, 0.715, 0.08], [0.6, 0.02, 0.7], "#E8ECEE", "mat", [0.14, 0, 0], M);
    pq(L, [0, 0.32, 0.312], [0.46, 0.46], texPlot(k), { M, rug: 0.5 });
    for (const s of [-1, 1]) pq(L, [s * 0.312, 0.32, 0], [0.4, 0.4], texPlot(k), { M, r: [0, (s * PI) / 2, 0], rug: 0.5 });
    // poignées de départ dos
    for (const s of [-1, 1]) cy(L, [s * 0.22, 0.5, 0.36], [0.05, 0.3, 0.05], METAL, "metal", undefined, M);
  }
  // numéros peints sur la margelle sud
  for (let k = 1; k <= 8; k++) pq(L, [xCouloir(k), 0.075, B.z1 + 0.25], [0.4, 0.4], texPlot(k), { r: [-PI / 2, 0, 0], rug: 0.5 });
  // ---------------------------------------------------------------- échelles (paroi sud et parois latérales)
  for (const [x, z, ry] of [
    [xCouloir(2) + 1.1, B.z1, 0],
    [xCouloir(8) - 0.2, B.z1, 0],
    [B.x0, -6, PI / 2],
    [B.x1, 6, -PI / 2],
  ] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, ry, 0]);
    for (const s of [-1, 1]) {
      cy(L, [s * 0.32, -0.9, -0.22], [0.07, 2.0, 0.07], METAL, "metal", undefined, M);
      cy(L, [s * 0.32, 0.42, 0.05], [0.07, 0.8, 0.07], METAL, "metal", undefined, M);
      bx(L, [s * 0.32, 0.82, -0.08], [0.07, 0.07, 0.36], METAL, "metal", undefined, M);
    }
    for (const y of [-0.6, -1.15, -1.7]) bx(L, [0, y, -0.2], [0.6, 0.05, 0.16], METAL, "metal", undefined, M);
  }
  // ---------------------------------------------------------------- murs
  mur(L, H.x0 - 0.5, H.x1 + 0.5, H.z0 - 0.5, H.z0, 0, H.h, MUR);
  mur(L, H.x0 - 0.5, H.x0, H.z0, H.z1, 0, H.h, MUR);
  // mur sud, avec les deux portes
  const zs = H.z1;
  const pv = PORTE_VEST[0];
  const ph = PORTE_HALL[0];
  const lp = LARG_PORTE / 2;
  mur(L, H.x0 - 0.5, pv - lp, zs, zs + 0.5, 0, H.h, MUR);
  mur(L, pv + lp, ph - lp, zs, zs + 0.5, 0, H.h, MUR);
  mur(L, ph + lp, H.x1 + 0.5, zs, zs + 0.5, 0, H.h, MUR);
  for (const x of [pv, ph]) {
    mur(L, x - lp, x + lp, zs, zs + 0.5, H_PORTE, H.h, MUR);
    for (const s of [-1, 1]) bx(L, [x + s * (lp + 0.08), H_PORTE / 2, zs - 0.06], [0.16, H_PORTE, 0.16], "#2A4A7A", "lisse");
    bx(L, [x, H_PORTE + 0.08, zs - 0.06], [LARG_PORTE + 0.32, 0.16, 0.16], "#2A4A7A", "lisse");
  }
  pq(L, [pv, H_PORTE + 0.75, zs - 0.12], [2.4, 2.4 / RATIO_PORTE], texPorte("VESTIAIRES"), { r: [0, PI, 0], lum: 0.7 });
  pq(L, [ph, H_PORTE + 0.75, zs - 0.12], [2.0, 2.0 / RATIO_PORTE], texPorte("SORTIE"), { r: [0, PI, 0], lum: 0.7 });
  // mur est : la verrière (allège, montants ; les vitres sont dans le décor vivant)
  mur(L, H.x1, H.x1 + 0.5, H.z0, H.z1, 0, 1.2, MUR);
  mur(L, H.x1, H.x1 + 0.5, H.z0, H.z1, 11.4, H.h, MUR);
  for (let z = H.z0; z <= H.z1 + 0.01; z += 4) bx(L, [H.x1 + 0.2, 6.3, z], [0.3, 10.2, 0.3], "#2A3440", "metal");
  for (const y of [1.25, 6.3, 11.35]) bx(L, [H.x1 + 0.2, y, 0], [0.3, 0.2, H.z1 - H.z0], "#2A3440", "metal");
  // ---------------------------------------------------------------- plafond : dalle, poutres
  mur(L, H.x0 - 0.5, H.x1 + 0.5, H.z0 - 0.5, H.z1 + 0.5, H.h, H.h + 0.4, "#C8CCD0", "sans");
  for (let x = H.x0 + 2; x < H.x1; x += 4) bx(L, [x, H.h - 0.35, 0], [0.35, 0.7, H.z1 - H.z0], "#3A4450", "metal");
  for (const z of RANGEES) bx(L, [-2, H.h - 0.75, z], [H.x1 - H.x0 - 2, 0.12, 0.2], "#3A4450", "metal");
  // ---------------------------------------------------------------- mur nord : fronton, cadre du tableau, horloge, cadre du chronomètre
  pq(L, [FRONTON[0], FRONTON[1], FRONTON[2] + 0.06], [10.5, 10.5 / RATIO_FRONTON], texFronton(), { lum: 0.55 });
  bx(L, [TABLEAU[0], TABLEAU[1], TABLEAU[2] - 0.05], [TABLEAU_TAILLE[0] + 0.5, TABLEAU_TAILLE[1] + 0.5, 0.3], "#1A1E24", "lisse");
  bx(L, [TABLEAU[0], TABLEAU[1] - TABLEAU_TAILLE[1] / 2 - 0.6, TABLEAU[2] - 0.05], [0.3, 1.0, 0.25], "#1A1E24", "metal");
  cy(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] - 0.05], [HORLOGE_R * 2 + 0.36, 0.3, HORLOGE_R * 2 + 0.36], "#0E3A66", "lisse", [PI / 2, 0, 0]);
  pq(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.115], [HORLOGE_R * 2, HORLOGE_R * 2], texCadran(), { rug: 0.4, alpha: true });
  bx(L, [HORLOGE[0], HORLOGE[1] - HORLOGE_R - 1.0, HORLOGE[2] - 0.05], [3.3, 1.2, 0.3], "#1A1E24", "lisse");
  // ---------------------------------------------------------------- le capteur de mouvement (poteau gris sur la margelle nord, lentille noire)
  {
    const M = tr(null, [CAPTEUR[0], 0, CAPTEUR[2]]);
    cy(L, [0, 0.25, 0], [0.08, 0.5, 0.08], METAL, "metal", undefined, M);
    bx(L, [0, 0.58, 0], [0.34, 0.22, 0.2], "#D8DCE0", "lisse", undefined, M);
    cy(L, [-0.06, 0.58, 0.11], [0.12, 0.04, 0.12], "#101418", "lisse", [PI / 2, 0, 0], M);
  }
  // ---------------------------------------------------------------- le panneau de la règle (sur pied, face au sud)
  {
    const M = tr(null, PANNEAU);
    for (const s of [-1, 1]) cy(L, [s * 0.62, 1.1, -0.05], [0.08, 2.2, 0.08], METAL, "metal", undefined, M);
    bx(L, [0, 1.85, -0.05], [1.5, 1.4, 0.06], "#C8141E", "lisse", undefined, M);
    pq(L, [0, 1.85, -0.01], [1.42, 1.42 / RATIO_PANNEAU], texPanneau(), { M, rug: 0.6 });
    cy(L, [0, 0.03, -0.05], [1.0, 0.06, 0.5], METAL, "metal", undefined, M);
  }
  // ---------------------------------------------------------------- gradins (ouest)
  {
    const G = GRADINS;
    const pas = (G.x1 - G.x0) / G.marches;
    for (let i = 0; i < G.marches; i++) {
      const x1 = G.x1 - i * pas;
      const h = (i + 1) * 0.6;
      mur(L, x1 - pas, x1, G.z0, G.z1, 0, h, i % 2 ? "#D8DCE0" : "#C8CCD0", "lisse");
      for (let z = G.z0 + 0.6; z < G.z1 - 0.3; z += 0.9) bx(L, [x1 - pas * 0.55, h + 0.12, z], [0.55, 0.24, 0.6], ["#2A6AC8", "#2A8AC8", "#1E4A8A"][(i + Math.round(z)) % 3], "lisse");
    }
  }
  // ---------------------------------------------------------------- plongeoir (tremplin d'un mètre, coin nord-ouest)
  {
    const [x, , z] = PLONGEOIR;
    for (const s of [-1, 1]) cy(L, [x - 0.4, 0.55, z + s * 0.35], [0.12, 1.1, 0.12], METAL, "metal");
    bx(L, [x + 1.4, 1.12, z], [4.0, 0.12, 0.62], "#F2F4F6", "lisse");
    bx(L, [x + 3.35, 1.13, z], [0.1, 0.14, 0.64], "#2A6AC8", "lisse");
    bx(L, [x, 0.5, z], [0.6, 1.0, 0.8], "#2A6AC8", "lisse");
  }
  // ---------------------------------------------------------------- chaise haute de surveillance (est)
  {
    const M = tr(null, [13.2, 0, 1.0], [0, -PI / 2, 0]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cy(L, [sx * 0.5, 1.2, sz * 0.4], [0.1, 2.4, 0.1], "#F2F4F6", "lisse", undefined, M);
    bx(L, [0, 2.42, -0.05], [1.2, 0.12, 0.9], "#F2F4F6", "lisse", undefined, M);
    bx(L, [0, 3.0, -0.48], [1.2, 1.1, 0.1], "#C81E24", "lisse", undefined, M);
    bx(L, [0, 2.0, 0.55], [1.2, 0.1, 0.4], "#F2F4F6", "lisse", undefined, M);
    for (const y of [0.5, 1.0, 1.5]) bx(L, [0, y, 0.42], [1.0, 0.06, 0.08], "#F2F4F6", "lisse", undefined, M);
  }
  // bouées et bancs sur la plage est
  for (const z of [-8, 9]) {
    cy(L, [16.9, 1.6, z], [0.9, 0.22, 0.9], "#E8501E", "lisse", [0, 0, PI / 2]);
    bx(L, [17.4, 1.6, z], [0.2, 0.4, 0.2], METAL, "metal");
  }
  for (const z of [-4, 4]) {
    bx(L, [15.8, 0.45, z], [0.7, 0.1, 3.2], BOIS, "lisse");
    for (const dz of [-1.3, 1.3]) bx(L, [15.8, 0.22, z + dz], [0.6, 0.44, 0.1], METAL, "metal");
  }
}

function hall(L: Liste): void {
  const H = HALL;
  // sol en granito beige, murs crème, plafond
  for (let x = H.x0; x < H.x1 - 0.01; x += 2) for (let z = H.z0; z < H.z1 - 0.01; z += 2) bx(L, [x + 1, -0.06, z + 1], [2, 0.12, 2], ((x + z) / 2) % 2 === 0 ? "#D8CCB4" : "#CABEA6", "lisse");
  mur(L, H.x0 - 0.5, H.x0, H.z0, H.z1, 0, H.h, "#E8DCC4");
  mur(L, H.x1, H.x1 + 0.5, H.z0, H.z1, 0, H.h, "#E8DCC4");
  mur(L, H.x0 - 0.5, H.x1 + 0.5, H.z1, H.z1 + 0.3, 0, 0.6, "#5A4A3A");
  mur(L, H.x0 - 0.5, H.x1 + 0.5, H.z1, H.z1 + 0.3, 3.8, H.h, "#E8DCC4");
  mur(L, H.x0 - 0.5, H.x1 + 0.5, H.z0, H.z1, H.h, H.h + 0.3, "#F2EEE6", "sans");
  // plinthe et bandeau bleu (couleur de la piscine)
  for (const x of [H.x0 + 0.03, H.x1 - 0.03]) bx(L, [x, 1.1, (H.z0 + H.z1) / 2], [0.06, 0.25, H.z1 - H.z0], "#2A6AC8", "lisse");
  // mur nord du hall (côté halle) : déjà le mur sud de la halle (z = 20 → 20,5) ; on habille la face hall
  mur(L, H.x0, H.x1, HALLE.z1 + 0.5, H.z0, 0, H.h, "#E8DCC4");
  // vitrine : meuble de bois, verre, trophée doré, la vieille photo
  {
    const M = tr(null, VITRINE, [0, PI / 2, 0]);
    bx(L, [0, 0.5, 0.05], [2.6, 1.0, 0.9], BOIS, "lisse", undefined, M);
    bx(L, [0, 2.2, -0.1], [2.6, 2.4, 0.1], "#3A2A1E", "lisse", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 1.27, 1.6, 0.05], [0.06, 1.2, 0.9], "#3A2A1E", "lisse", undefined, M);
    bx(L, [0, 2.22, 0.05], [2.6, 0.06, 0.9], "#3A2A1E", "lisse", undefined, M);
    // le trophée (coupe dorée)
    cy(L, [-0.6, 1.08, 0.05], [0.42, 0.16, 0.42], "#2A2A30", "lisse", undefined, M);
    cy(L, [-0.6, 1.3, 0.05], [0.1, 0.3, 0.1], "#E8B830", "metal", undefined, M);
    cy(L, [-0.6, 1.65, 0.05], [0.5, 0.42, 0.5], "#E8B830", "metal", undefined, M);
    for (const s of [-1, 1]) bx(L, [-0.6 + s * 0.3, 1.68, 0.05], [0.08, 0.26, 0.06], "#E8B830", "metal", undefined, M);
    // la photo encadrée (posée debout, légèrement inclinée)
    bx(L, [0.55, 1.55, -0.02], [0.98, 1.2, 0.06], "#C9A24A", "metal", [-0.12, 0, 0], M);
    pq(L, [0.55, 1.55, 0.045], [0.84, 1.05], texPhoto(), { M, r: [-0.12, 0, 0], rug: 0.7 });
    // médailles
    for (const [x, c] of [[0.0, "#E8B830"], [1.05, "#C8CCD2"]] as Array<[number, string]>) cy(L, [x, 1.12, 0.2], [0.2, 0.04, 0.2], c, "metal", [PI / 2 - 0.3, 0, 0], M);
  }
  // le banc (face à la vitrine, vers −x)
  {
    const M = tr(null, BANC_HALL, [0, -PI / 2, 0]);
    bx(L, [0, 0.46, 0.05], [3.4, 0.1, 0.6], BOIS, "lisse", undefined, M);
    for (const x of [-1.4, 1.4]) bx(L, [x, 0.22, 0.05], [0.12, 0.44, 0.5], "#2A2A30", "metal", undefined, M);
  }
  // le tourniquet (chromé) et l'accueil
  {
    const [x, , z] = TOURNIQUET;
    for (const s of [-1, 1]) bx(L, [x + s * 0.7, 0.5, z], [0.3, 1.0, 1.2], METAL, "metal");
    for (let i = 0; i < 3; i++) bx(L, [x, 0.9, z], [1.1, 0.06, 0.06], METAL, "metal", [0, (i * PI) / 3, 0]);
    bx(L, [12.6, 0.55, 23.4], [1.2, 1.1, 3.6], "#2A6AC8", "lisse");
    bx(L, [12.6, 1.14, 23.4], [1.4, 0.08, 3.8], "#F2F2EE", "lisse");
    pq(L, [H.x1 - 0.06, 3.6, 23.4], [3.4, 3.4 / RATIO_FRONTON], texFronton(), { r: [0, -PI / 2, 0], lum: 0.5 });
  }
  // plafonniers (allumés : c'est le soir)
  for (const x of [1, 7]) for (const z of [24, 30]) bx(L, [x, H.h - 0.05, z], [1.2, 0.06, 1.2], "#FFF4DC", "lum", undefined, null, 1.6);
  // plantes en pot
  for (const [x, z] of [[-3, 31.8], [13, 31.8]]) {
    cy(L, [x, 0.4, z], [0.7, 0.8, 0.7], "#6A4A3A", "lisse");
    for (let i = 0; i < 5; i++) bx(L, [x + (alea(i) - 0.5) * 0.5, 1.1 + alea(i * 3) * 0.6, z + (alea(i * 5) - 0.5) * 0.5], [0.5, 0.5, 0.5], "#3E6A34", "mat", [alea(i), alea(i * 7), 0]);
  }
}

function vestiaires(L: Liste): void {
  const V = VEST;
  for (let x = V.x0; x < V.x1 - 0.01; x += 1) for (let z = V.z0; z < V.z1 - 0.01; z += 1) bx(L, [x + 0.5, -0.06, z + 0.5], [1, 0.12, 1], (x + z) % 2 === 0 ? "#B8C8D0" : "#A8B8C2", "lisse");
  mur(L, V.x0 - 0.5, V.x0, V.z0, V.z1, 0, V.h, "#DCE4E8");
  mur(L, V.x1, V.x1 + 0.5, V.z0, V.z1, 0, V.h, "#DCE4E8");
  mur(L, V.x0 - 0.5, V.x1 + 0.5, V.z1, V.z1 + 0.5, 0, V.h, "#DCE4E8");
  mur(L, V.x0, V.x1, HALLE.z1 + 0.5, V.z0, 0, V.h, "#DCE4E8");
  mur(L, V.x0 - 0.5, V.x1 + 0.5, V.z0, V.z1, V.h, V.h + 0.3, "#E8ECEE", "sans");
  // ouverture vers la halle (porte des vestiaires) : on évide le mur d'entre-deux devant la porte
  // casiers de couleur : rangée nord (dos au mur de la halle, face +z) et rangée sud (face −z)
  const cols = ["#F2C230", "#2A8AC8", "#E8731E", "#2E9A5A", "#C84A8A", "#3A6AC8"];
  const rangee = (z: number, ry: number, x0: number, x1: number) => {
    let i = 0;
    for (let x = x0; x < x1 - 0.3; x += 0.78, i++) {
      if (Math.abs(x - PORTE_VEST[0]) < 1.7 && ry === 0) continue;
      const M = tr(null, [x + 0.39, 0, z], [0, ry, 0]);
      bx(L, [0, 1.15, 0], [0.74, 2.3, 0.6], "#5A6270", "lisse", undefined, M);
      bx(L, [0, 1.2, 0.31], [0.66, 2.0, 0.04], cols[i % cols.length], "lisse", undefined, M);
      for (const y of [1.9, 1.98, 2.06]) bx(L, [0, y, 0.335], [0.4, 0.03, 0.02], "#2A2A30", "mat", undefined, M);
      bx(L, [0.24, 1.2, 0.34], [0.05, 0.18, 0.04], METAL, "metal", undefined, M);
    }
  };
  rangee(V.z0 + 0.35, 0, V.x0 + 0.3, V.x1 - 0.3);
  rangee(V.z1 - 0.35, PI, V.x0 + 0.3, V.x1 - 0.3);
  // bancs (deux rangées)
  for (const z of [25.2, 29.0]) {
    bx(L, [-13.5, 0.46, z], [12.0, 0.1, 0.7], BOIS, "lisse");
    for (const x of [-18.5, -13.5, -8.5]) bx(L, [x, 0.22, z], [0.12, 0.44, 0.6], "#2A2A30", "metal");
  }
  // patères au mur ouest
  for (let z = 22.5; z < 32; z += 1.2) bx(L, [V.x0 + 0.08, 1.9, z], [0.16, 0.06, 0.06], METAL, "metal");
}

function rue(L: Liste): void {
  const R = RUE;
  // façade de la piscine (z = 34), entrée vitrée au droit du tourniquet
  const xe = 9.0;
  mur(L, -24, xe - 1.6, R.zFacade - 0.3, R.zFacade + 0.2, 0, 7.5, "#D8CCB8");
  mur(L, xe + 1.6, 30, R.zFacade - 0.3, R.zFacade + 0.2, 0, 7.5, "#D8CCB8");
  mur(L, xe - 1.6, xe + 1.6, R.zFacade - 0.3, R.zFacade + 0.2, 3.8, 7.5, "#D8CCB8");
  bx(L, [3, 7.7, R.zFacade], [54, 0.4, 0.8], "#B8AC98", "lisse");
  pq(L, [xe, 5.4, R.zFacade + 0.24], [7.0, 7.0 / RATIO_FRONTON], texFronton(), { lum: 0.8 });
  for (const s of [-1, 1]) bx(L, [xe + s * 1.68, 1.9, R.zFacade + 0.1], [0.16, 3.8, 0.3], "#2A3440", "metal");
  // fenêtres du hall (éclairées)
  for (const x of [-2, 2.5, 13.5]) {
    bx(L, [x, 2.2, R.zFacade + 0.21], [2.6, 2.0, 0.04], "#FFE6B0", "lum", undefined, null, 1.1);
    bx(L, [x, 2.2, R.zFacade + 0.24], [0.1, 2.0, 0.04], "#2A3440", "metal");
  }
  for (const x of [-12, -18]) bx(L, [x, 2.2, R.zFacade + 0.21], [2.6, 2.0, 0.04], "#3A4A5A", "lisse");
  // trottoir, bordure, chaussée (bande blanche), trottoir d'en face
  mur(L, -30, 36, R.zFacade + 0.2, R.zBord, -0.12, 0.08, "#9A9C9E", "lisse");
  mur(L, -30, 36, R.zBord - 0.2, R.zBord, -0.12, 0.14, "#C8C8C4", "lisse");
  mur(L, -30, 36, R.zBord, R.zFace - 4, -0.2, -0.05, "#2A2C30", "lisse");
  for (let x = -28; x < 36; x += 4) bx(L, [x, -0.04, (R.zBord + R.zFace - 4) / 2], [2.0, 0.02, 0.18], "#E8E8E2", "mat");
  mur(L, -30, 36, R.zFace - 4, R.zFace, -0.12, 0.08, "#9A9C9E", "lisse");
  // maisons d'en face (fenêtres éclairées)
  const coul = ["#C8A27A", "#8AA0B8", "#B87A6A", "#A8B88A", "#D8C08A"];
  for (let i = 0; i < 7; i++) {
    const x = -27 + i * 9;
    const h = 6 + 2.5 * alea(i * 3);
    mur(L, x - 4.2, x + 4.2, R.zFace, R.zFace + 6, 0, h, coul[i % coul.length]);
    bx(L, [x, h + 0.9, R.zFace + 3], [8.8, 1.8, 6.4], "#5A3A30", "mat", [0, 0, 0]);
    for (const dx of [-2.2, 2.2]) for (const y of [1.8, 4.4]) {
      if (y > h - 1) continue;
      const on = alea(i * 11 + dx + y) > 0.35;
      bx(L, [x + dx, y, R.zFace - 0.02], [1.3, 1.3, 0.04], on ? "#FFD890" : "#2A3038", on ? "lum" : "lisse", undefined, null, on ? 1.2 : undefined);
    }
    bx(L, [x, 1.1, R.zFace - 0.02], [1.0, 2.2, 0.04], "#3A2A20", "lisse");
  }
  // réverbères (le globe est lumineux), tilleuls
  for (const p of REVERBERES) {
    cy(L, [p[0], 2.3, p[2]], [0.16, 4.6, 0.16], "#2A2A30", "metal");
    bx(L, [p[0], 4.7, p[2] - 0.3], [0.1, 0.1, 0.7], "#2A2A30", "metal");
    bx(L, [p[0], 4.55, p[2] - 0.6], [0.5, 0.3, 0.5], "#FFE6B0", "lum", undefined, null, 2.0);
  }
  for (const x of [-9, 5, 19]) {
    cy(L, [x, 1.6, 37.8], [0.4, 3.2, 0.4], "#5A4430", "mat");
    for (let i = 0; i < 9; i++) {
      const a = alea(x * 31 + i) * PI * 2;
      const r = 0.3 + alea(x * 17 + i) * 1.1;
      bx(L, [x + Math.cos(a) * r, 3.6 + alea(x * 7 + i) * 1.8, 37.8 + Math.sin(a) * r], [1.6, 1.2, 1.6], ["#2E4A2A", "#3A5A32", "#26402A"][i % 3], "mat", [alea(i) * 0.4, a, 0]);
    }
  }
}

// ================================================================== Le décor vivant
const r1 = (x: number) => Math.round(x * 10) / 10;
export function decorVivant(d: DonneesP, T: number, cam: V3, sousEau: boolean): Liste {
  const L = liste();
  const l = lieu(d, T);
  const e = E(d);
  const halleV = l === "nuit" || l === "soir" || l === "chantier";
  // le soir, une fois les rangées éteintes, la halle est déjà « de nuit » (seul le couloir 6 brille)
  const nuitH = l === "nuit" || (l === "soir" && jourK(d, T) <= 0.5);
  const chantier = l === "chantier";
  if (halleV) {
    // ---------------------------------------------------------------- le fond des couloirs
    for (let k = 1; k <= 8; k++) {
      const x = xCouloir(k);
      const tex = texCouloir(k === 6 ? 6 : 0, { chantier });
      const o = k === 6 && nuitH ? { lum: 1.0 } : { rug: 0.35 };
      pq(L, [x, FOND_Y, (BASSIN.z0 + BASSIN.z1) / 2], [LARG_COULOIR, BASSIN.z1 - BASSIN.z0], tex, { r: [-PI / 2, 0, 0], ...o });
    }
    if (chantier) chantierObjets(L, d, T);
    else {
      // ---------------------------------------------------------------- lignes d'eau (flotteurs rouges et blancs)
      for (let j = 1; j <= 7; j++) {
        const x = BASSIN.x0 + j * LARG_COULOIR;
        for (let z = BASSIN.z0 + 0.3; z < BASSIN.z1 - 0.2; z += 0.55) {
          const bout = z < BASSIN.z0 + 5 || z > BASSIN.z1 - 5;
          const i = Math.round((z - BASSIN.z0) / 0.55);
          const c = bout ? "#D8202A" : i % 2 ? "#F2F2EE" : "#D8202A";
          const y = EAU_Y + 0.02 + 0.03 * Math.sin(T * 2.1 + z * 0.9 + j);
          cy(L, [x, y, z], [0.22, 0.42, 0.22], c, "lisse", [PI / 2, 0, 0]);
        }
      }
      // ---------------------------------------------------------------- projecteurs sous l'eau (parois nord et sud) : couloir 6 toujours, les autres le soir
      for (let k = 1; k <= 8; k++) {
        const on = k === 6 || (l === "soir" && !nuitH);
        for (const s of [-1, 1]) {
          const z = s < 0 ? BASSIN.z0 + 0.06 : BASSIN.z1 - 0.06;
          // pendant les retrouvailles (S8, au bout nord), le projecteur nord du couloir 6 passe en veilleuse :
          // il serait pile entre Papi Jo et Inès et écraserait la scène
          const veille = k === 6 && s < 0 && T > E(d).tete8 - 1.5 && T < cut(d, 8, 0);
          // vu d'au-dessus de l'eau, le projecteur reste doux (il saturait l'image près de la caméra)
          bx(L, [xCouloir(k), -1.4, z], [0.6, 0.4, 0.06], on ? "#CFFFFF" : "#3A5A6A", on ? "lum" : "lisse", undefined, null, on ? (veille ? 0.3 : !sousEau ? 0.7 : k === 6 ? 1.3 : 1.2) : undefined);
          if (on && k === 6 && !veille && sousEau) face(L, [xCouloir(k), -1.4, z - s * 0.3], sousEau ? 1.8 : 0.8, cam, texHaloCyan(), sousEau ? 0.3 : 0.1);
        }
      }
    }
    // ---------------------------------------------------------------- rangées de lampes du plafond
    const R = rangees(d, T);
    RANGEES.forEach((z, i) => {
      const on = l === "soir" && R[i] > 0;
      for (let x = -18; x <= 14; x += 6.4) {
        bx(L, [x, HALLE.h - 0.95, z], [2.6, 0.18, 0.7], on ? "#FFFBF0" : chantier ? "#8A8478" : "#2A3038", on ? "lum" : "lisse", undefined, null, on ? 2.4 : undefined);
        if (on) face(L, [x, HALLE.h - 1.2, z], 3.6, cam, texHaloBlanc(), 0.25);
      }
    });
    // ---------------------------------------------------------------- la verrière
    const q = chantier ? "or" : l === "soir" ? "soir" : "nuit";
    for (let z = HALLE.z0 + 2; z < HALLE.z1; z += 4) for (const y of [3.75, 8.85]) pq(L, [HALLE.x1 + 0.12, y, z], [3.7, 4.9], texVitre(q), { r: [0, -PI / 2, 0], brut: q === "nuit" ? 0.9 : 1.0 });
    // ---------------------------------------------------------------- tableau, aiguilles, chronomètre, voyant du capteur
    const tb = tableau(d, T);
    pq(L, [TABLEAU[0], TABLEAU[1], TABLEAU[2] + 0.13], TABLEAU_TAILLE, texTableau(tb), { lum: tb.mode === "eteint" ? 0.6 : 1.25 });
    if (tb.mode !== "eteint") face(L, [TABLEAU[0], TABLEAU[1], TABLEAU[2] + 0.8], 9.5, cam, tb.mode === "couloir" ? texHaloCyan() : texHaloOr(), nuitH ? 0.12 : 0.06);
    void RATIO_TABLEAU;
    {
      // heure : 20 h pile au « vingt heures » ; la nuit, l'heure avance
      let h: number;
      if (l === "soir") h = T < e.vingt2 ? 19 + 59.6 / 60 + (T - cut(d, 1, 0)) / 3600 : 20 + (T - e.vingt2) / 60;
      else if (chantier) h = 15.5;
      else h = 21.2 + T / 200;
      const sec = (T * 6) % 60;
      const M = tr(null, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.18]);
      const aig = (ang: number, long: number, larg: number, c: string, dz: number) => bx(L, [Math.sin(ang) * long * 0.4, Math.cos(ang) * long * 0.4, dz], [larg, long, 0.04], c, "lisse", [0, 0, -ang], M);
      aig(((h % 12) / 12) * PI * 2, 1.0, 0.14, "#1A1A1E", 0);
      aig((((h * 60) % 60) / 60) * PI * 2, 1.4, 0.09, "#1A1A1E", 0.04);
      if (!chantier) aig((sec / 60) * PI * 2, 1.55, 0.05, "#D8141E", 0.08);
      cy(L, [0, 0, 0.12], [0.16, 0.06, 0.16], "#1A1A1E", "lisse", [PI / 2, 0, 0], M);
      const ch = chrono(d, T);
      pq(L, [HORLOGE[0], HORLOGE[1] - HORLOGE_R - 1.0, HORLOGE[2] + 0.13], [3.0, 3.0 / RATIO_CHRONO], texChrono(chantier ? -1 : ch), { lum: ch >= 0 ? 1.4 : 0.5 });
    }
    if (!chantier) {
      const v = capteur(d, T);
      const p: V3 = [CAPTEUR[0] + 0.08, 0.6, CAPTEUR[2] + 0.11];
      bx(L, [p[0], p[1], p[2]], [0.07, 0.07, 0.03], v > 0.5 ? "#3AFF6A" : "#FF2A1E", "lum", undefined, null, v > 0.5 ? 2.2 : 1.4);
      face(L, [p[0], p[1], p[2] + 0.06], v > 0.5 ? 0.32 : 0.22, cam, v > 0.5 ? texHaloVert() : texHaloRouge(), v > 0.5 ? 0.5 : 0.3);
    }
    // ---------------------------------------------------------------- la porte du hall (battant qui s'ouvre vers la halle)
    {
      const o = porteHall(d, T);
      const M = tr(null, [PORTE_HALL[0] - LARG_PORTE / 2, 0, HALLE.z1 + 0.1], [0, (-o * PI) / 2 * 0.9, 0]);
      bx(L, [LARG_PORTE / 2, H_PORTE / 2, 0], [LARG_PORTE - 0.05, H_PORTE - 0.05, 0.1], "#2A4A7A", "lisse", undefined, M);
      bx(L, [LARG_PORTE / 2, H_PORTE * 0.62, 0.02], [LARG_PORTE * 0.6, H_PORTE * 0.4, 0.12], o > 0.05 ? "#FFE6B0" : "#9AB8C8", o > 0.05 ? "lum" : "lisse", undefined, M, o > 0.05 ? 1.2 : undefined);
      bx(L, [LARG_PORTE - 0.3, H_PORTE * 0.45, -0.1], [0.08, 0.5, 0.08], METAL, "metal", undefined, M);
      // la porte des vestiaires (toujours fermée, hublot)
      bx(L, [PORTE_VEST[0], H_PORTE / 2, HALLE.z1 + 0.1], [LARG_PORTE - 0.05, H_PORTE - 0.05, 0.1], "#2A4A7A", "lisse");
      cy(L, [PORTE_VEST[0], H_PORTE * 0.62, HALLE.z1 + 0.02], [0.7, 0.06, 0.7], "#9AB8C8", "lisse", [PI / 2, 0, 0]);
      // quand la porte du hall est ouverte : la lumière du hall entre
      if (o > 0.2 && nuitH) face(L, [PORTE_HALL[0], 2.0, HALLE.z1 - 0.6], 6, cam, texHaloOr(), 0.35 * o);
    }
    // ---------------------------------------------------------------- caustiques (plafond et fond du couloir 6, la nuit ; tout le bassin le soir)
    if (!chantier) {
      const fort = nuitH ? 1 : 0.45;
      const c1 = texCaustique(1);
      const c2 = texCaustique(2);
      c1.repeat.set(2, 5);
      c2.repeat.set(2.3, 5.6);
      c1.offset.set((T * 0.031) % 1, (T * 0.047) % 1);
      c2.offset.set((-T * 0.027) % 1 + 1, (T * 0.021) % 1);
      const lg = nuitH ? 9.5 : BASSIN.x1 - BASSIN.x0;
      const xc = nuitH ? X6 : 0;
      pq(L, [xc, HALLE.h - 1.15, 0], [lg, 30], c1, { r: [PI / 2, 0, 0], brut: r1(0.2 * fort), additif: true });
      pq(L, [xc, HALLE.h - 1.2, 0], [lg, 30], c2, { r: [PI / 2, 0, 0], brut: r1(0.14 * fort), additif: true });
      const c3 = texCaustique(3);
      c3.repeat.set(1.4, 9);
      c3.offset.set((T * 0.06) % 1, (-T * 0.05) % 1 + 1);
      pq(L, [xc, FOND_Y + 0.04, 0], [nuitH ? LARG_COULOIR * 2.2 : lg, BASSIN.z1 - BASSIN.z0], c3, { r: [-PI / 2, 0, 0], brut: r1(nuitH ? 0.3 : 0.2), additif: true });
      // reflets turquoise sur les murs proches du couloir 6 (la nuit)
      if (nuitH) {
        face(L, [X6, HALLE.h - 1.4, 0], 22, [X6, -40, 0], texHaloCyan(), 0.16);
        face(L, [X6, 1.4, BASSIN.z0 - 4.5], 10, cam, texHaloCyan(), 0.12);
      }
    }
    // ---------------------------------------------------------------- les gerbes d'eau (plongeons, sorties de l'eau)
    if (!chantier)
      for (const [gx, gz, g0, force] of gerbes(d)) {
        const u = T - g0;
        if (u < 0 || u > 2.2) continue;
        for (let i = 0; i < Math.round(44 * force); i++) {
          const a = alea(i * 7 + g0) * PI * 2;
          const v = (1.2 + 2.4 * alea(i * 3 + g0)) * force;
          const vy = (1.8 + 2.6 * alea(i * 11 + g0)) * Math.sqrt(force);
          const y = EAU_Y + vy * u - 4.9 * u * u;
          if (y < EAU_Y - 0.05) continue;
          const r = v * u * 0.6;
          face(L, [gx + Math.cos(a) * r, y, gz + Math.sin(a) * r], 0.1 + 0.14 * alea(i), cam, texBulle(), 0.75);
        }
        // écume à plat qui s'étale
        if (u < 2.0) pq(L, [gx, EAU_Y + 0.04, gz], [1.2 + 2.6 * u * force, 1.2 + 2.6 * u * force], texEcume(), { r: [-PI / 2, 0, 0], brut: r1(0.9 * (1 - u / 2.0)), opac: r1(0.9 * (1 - u / 2.0)) });
        // sous l'eau : nuage de bulles qui suit l'entrée
        if (sousEau && u < 1.8 && force > 0.5)
          for (let i = 0; i < 30; i++) {
            const y = EAU_Y - 0.2 - 1.4 * alea(i * 5) + 0.8 * u;
            if (y > EAU_Y - 0.05) continue;
            face(L, [gx + (alea(i * 3) - 0.5) * 1.6, y, gz + (alea(i * 9) - 0.2) * 2.2 + u * 1.0], 0.08 + 0.12 * alea(i), cam, texBulle(), 0.8);
          }
      }
  }
  // ---------------------------------------------------------------- les vestiaires : les néons (éteints sur « éteint »)
  if (l === "vest") {
    const on = lumiereVest(d, T) > 0.5;
    for (const x of [-18, -13.5, -9]) for (const z of [24, 30]) bx(L, [x, VEST.h - 0.08, z], [2.4, 0.1, 0.3], on ? "#F4FAFF" : "#3A4048", on ? "lum" : "lisse", undefined, null, on ? 2.2 : undefined);
    // la porte vers la halle : la lueur turquoise du couloir 6
    face(L, [PORTE_VEST[0], 2.0, HALLE.z1 + 0.9], 5.0, cam, texHaloCyan(), on ? 0.15 : 0.5);
    bx(L, [PORTE_VEST[0], H_PORTE / 2, HALLE.z1 + 0.42], [LARG_PORTE - 0.1, H_PORTE - 0.1, 0.04], on ? "#2A4A7A" : "#3AB8C8", on ? "lisse" : "lum", undefined, null, on ? undefined : 0.8);
  }
  // ---------------------------------------------------------------- la rue : halos des réverbères, porte de la façade
  if (l === "rue") {
    for (const p of REVERBERES) face(L, [p[0], 4.5, p[2] - 0.6], 3.5, cam, texHaloOr(), 0.45);
    const o = porteRue(d, T);
    const M = tr(null, [7.4, 0, RUE.zFacade + 0.05], [0, (o * PI) / 2 * 0.85, 0]);
    bx(L, [0.8, 1.9, 0], [1.55, 3.7, 0.08], "#FFE6B0", "lum", undefined, M, 0.9);
    bx(L, [0.8, 1.9, 0.05], [1.6, 3.75, 0.04], "#2A3440", "metal", undefined, M);
    bx(L, [10.6 - 0.8, 1.9, RUE.zFacade + 0.05], [1.55, 3.7, 0.08], "#FFE6B0", "lum", undefined, null, 0.9);
  }
  // ---------------------------------------------------------------- le peignoir et le sac de Papi Jo, posés au bord (S8–S9)
  if (nuitH && T > e.envolP && !passe(d, T)) {
    bx(L, [X6 + 1.6, 0.1, BASSIN.z1 + 1.1], [0.9, 0.2, 0.6], "#1C2A4A", "mat", [0, 0.3, 0]);
    bx(L, [X6 + 2.4, 0.25, BASSIN.z1 + 1.3], [0.9, 0.5, 0.36], "#2E5A3E", "mat", [0, -0.2, 0]);
  }
  // ---------------------------------------------------------------- personnages : bulles (sous l'eau), faisceaux de torche
  for (const a of acteurs(d, T)) {
    if (a.sousEau && sousEau) {
      const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0);
      const t0 = pt(sq.tete, [0, 0.4, 0.35]);
      const h = EAU_Y - t0[1];
      for (let j = 0; j < 9; j++) {
        const u = (T * 0.55 + j / 9 + alea(j + a.id.length)) % 1;
        const y = t0[1] + u * h;
        face(L, [t0[0] + 0.12 * Math.sin(u * 9 + j), y, t0[2] + 0.12 * Math.cos(u * 7 + j)], 0.05 + 0.08 * alea(j * 3), cam, texBulle(), 0.75);
      }
    }
    if (a.tient?.includes("torche") && a.allumee) {
      const sq = squelette(a.p, a.ry, a.pose, a.ech ?? 1, 0);
      const o = pt(sq.coudeG, [0, -0.62, 0.05]);
      const fwd: V3 = [Math.sin(a.ry), -0.55, Math.cos(a.ry)];
      const n = Math.hypot(fwd[0], fwd[1], fwd[2]);
      const dir: V3 = [fwd[0] / n, fwd[1] / n, fwd[2] / n];
      rayon(L, o, dir, 4.6, 2.2, cam, texRayon("blanc"), 0.22);
      face(L, o, 0.8, cam, texHaloBlanc(), 0.7);
      const sol: V3 = [o[0] + dir[0] * (o[1] / -dir[1]), 0.04, o[2] + dir[2] * (o[1] / -dir[1])];
      pq(L, sol, [2.4, 2.4], texHaloBlanc(), { r: [-PI / 2, 0, 0], brut: 0.3, additif: true });
    }
  }
  // ---------------------------------------------------------------- sous l'eau : rayons qui descendent de la surface, particules
  if (sousEau) {
    for (let i = 0; i < 7; i++) {
      const x = X6 + (alea(i * 3) - 0.5) * 6 + 0.4 * Math.sin(T * 0.4 + i);
      const z = cam[2] + (alea(i * 5) - 0.6) * 14;
      rayon(L, [x, EAU_Y, z], [0.12, -1, 0.05], 2.6, 1.0 + alea(i) * 0.8, cam, texRayon("eau"), 0.18 + 0.1 * Math.sin(T * 0.9 + i * 2));
    }
    for (let i = 0; i < 40; i++) {
      const p: V3 = [cam[0] + (alea(i * 3) - 0.5) * 8, FOND_Y + 0.3 + alea(i * 5) * 2.0 + 0.1 * Math.sin(T * 0.7 + i), cam[2] + (alea(i * 7) - 0.5) * 10 - 2];
      if (p[1] > EAU_Y - 0.05) continue;
      face(L, p, 0.03 + 0.03 * alea(i), cam, texBulle(), 0.5);
    }
  }
  void k01;
  void mel;
  void THREE;
  return L;
}

/** Le chantier (S7, souvenir doré) : les carreaux des lettres déjà posés, piles de carreaux, seaux, la brouette. */
function chantierObjets(L: Liste, d: DonneesP, T: number): void {
  const n = carreauxPoses(d, T);
  const cs = carreaux();
  for (let i = 0; i < n && i < cs.length; i++) {
    const c = cs[i];
    bx(L, [c.x, FOND_Y + 0.03, c.z], [CARREAU.x - 0.05, 0.06, CARREAU.z - 0.05], "#101216", "lisse");
  }
  // piles de carreaux noirs, seaux de colle, au fond près des ouvriers
  const zc = cs[Math.max(0, n - 1)]?.z ?? 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) bx(L, [X6 - 2.4 + i * 0.5, FOND_Y + 0.05 + j * 0.07, zc + 2.6], [0.42, 0.06, 0.58], "#101216", "lisse");
  for (const dx of [2.3, -2.2]) {
    cy(L, [X6 + dx, FOND_Y + 0.3, zc - 1.2], [0.5, 0.6, 0.5], "#E8E4DA", "lisse");
    cy(L, [X6 + dx, FOND_Y + 0.58, zc - 1.2], [0.42, 0.04, 0.42], "#A8A49A", "mat");
  }
  // sacs de ciment et brouette sur la plage sud
  for (let i = 0; i < 3; i++) bx(L, [X6 + 3.5 + i * 0.1, 0.2 + i * 0.3, BASSIN.z1 + 2.4], [1.0, 0.3, 0.6], "#C8BCA0", "mat", [0, 0.2 * i, 0]);
  bx(L, [X6 - 3.4, 0.6, BASSIN.z1 + 2.2], [1.4, 0.5, 0.9], "#3A6A8A", "lisse", [0.15, 0.3, 0]);
  cy(L, [X6 - 2.6, 0.3, BASSIN.z1 + 2.6], [0.6, 0.12, 0.6], "#1A1A1E", "mat", [0, 0, PI / 2]);
  // échelle de chantier posée contre la paroi sud
  for (const s of [-1, 1]) bx(L, [X6 + s * 0.3, -1.2, BASSIN.z1 - 0.6], [0.08, 2.8, 0.08], "#B8925A", "mat", [-0.25, 0, 0]);
  void T;
}
