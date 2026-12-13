/**
 * « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (aeroport) — construction du décor en listes de boîtes et de plaques.
 * `decorFixe()` (calculé une fois) : le hall de départ, les portiques, le couloir vitré et son tapis roulant, le terminal 2 (sièges, piliers, boutiques fermées,
 * porte 7, cabine des annonces et son escalier), les baies vitrées, et DEHORS le tarmac, les pistes balisées (feux bleus et blancs), les mâts d'éclairage, la ville au loin.
 * `decorVivant()` (chaque image) : rangées de lumières du terminal 2 (s'éteignent / se rallument), écrans (vols, annonce, palettes « 13/12/2002 »), haut-parleurs
 * qui vibrent, lampe de la cabine, avions (garés, qui roulent, qui décollent), valise laissée à la porte 7, poussière de lumière quand l'enfant disparaît.
 */
import type * as THREE from "three";
import { AUTRES_PORTES, CABINE, COMPTOIRS, COUL, ECRANS_COUL, ECRANS_T1, ECRANS_T2, ESC, HP, LAMPE, LARGE_SIEGE, PALIER, PILIERS_T2, HP_PILIER, PORTE7, PORTIQUES, RANGEES_Z, RANGS_T1, RANGS_T2, REGLE, SEC, SIEGE_MERE, T1, T2, TABLEAU, TAPIS, TRONCONS, Y_TARMAC, Z_COMPTOIR, Z_PISTE, Z_TAXI, type V3 } from "./monde";
import { E, avions, cut, ecran, lampeCabine, mainDansMain, periode, rang, vibreHP, ECART_MAIN, VALISE_P7, type Avion, type DonneesA } from "./histoire";
import { bx, cy, liste, pq, type Fam, type Liste } from "./objets";
import { PI, alea, tr, type M4 } from "./poses";
import { RATIO_TABLEAU, texVerre, texCarrelage, texComptoir, texEcran, texEnseigne, texHalo, texOnde, texPorte7, texRegle, texTableau } from "./toile";

const MUR = "#3A4150";
const MUR2 = "#2E3440";
const PLAFOND = "#242A34";
const METAL = "#9AA3AE";
const BLANC = "#DADDE2";
const LUM_NEON = "#F2F6FF";
const BLEU_V = "#3A7CFF";

// ================================================================== Briques
/** Sol : dalle épaisse (dessus à −0,3) + carrelage brillant posé à y = 0. */
function sol(L: Liste, x0: number, x1: number, z0: number, z1: number, tex: THREE.Texture): void {
  bx(L, [(x0 + x1) / 2, -0.55, (z0 + z1) / 2], [x1 - x0, 0.5, z1 - z0], "#8A8E96", "mat");
  pq(L, [(x0 + x1) / 2, 0, (z0 + z1) / 2], [x1 - x0, z1 - z0], tex, { r: [-PI / 2, 0, 0], rug: 0.32 });
}
/** Mur plein entre deux points au sol (x ou z constant), de y0 à y1. */
function murX(L: Liste, x: number, z0: number, z1: number, y0: number, y1: number, c = MUR, ep = 0.6): void {
  bx(L, [x, (y0 + y1) / 2, (z0 + z1) / 2], [ep, y1 - y0, z1 - z0], c, "mat");
}
function murZ(L: Liste, z: number, x0: number, x1: number, y0: number, y1: number, c = MUR, ep = 0.6): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, z], [x1 - x0, y1 - y0, ep], c, "mat");
}
/** Baie vitrée (le long de x, en z) : montants, traverses, allège ; `pas` entre montants. */
function baieZ(L: Liste, z: number, x0: number, x1: number, h: number, pas = 4, sauf?: [number, number]): void {
  for (let x = x0; x <= x1 + 1e-6; x += pas) {
    if (sauf && x > sauf[0] && x < sauf[1]) continue;
    bx(L, [x, h / 2, z], [0.32, h, 0.5], MUR2, "lisse");
  }
  bx(L, [(x0 + x1) / 2, 0.3, z], [x1 - x0, 0.6, 0.7], MUR2, "lisse");
  for (const y of [h * 0.36, h * 0.68]) bx(L, [(x0 + x1) / 2, y, z], [x1 - x0, 0.2, 0.42], MUR2, "lisse");
  bx(L, [(x0 + x1) / 2, h - 0.3, z], [x1 - x0, 0.6, 0.7], MUR2, "lisse");
}
function baieX(L: Liste, x: number, z0: number, z1: number, h: number, pas = 3): void {
  for (let z = z0; z <= z1 + 1e-6; z += pas) bx(L, [x, h / 2, z], [0.5, h, 0.3], MUR2, "lisse");
  bx(L, [x, 0.3, (z0 + z1) / 2], [0.7, 0.6, z1 - z0], MUR2, "lisse");
  bx(L, [x, h - 0.3, (z0 + z1) / 2], [0.7, 0.6, z1 - z0], MUR2, "lisse");
}
/** Un siège (repère : face vers +z). */
function siege(L: Liste, M: M4): void {
  bx(L, [0, 0.35, 0.02], [0.98, 0.12, 0.92], "#3C4A5E", "lisse", undefined, M);
  bx(L, [0, 0.88, -0.46], [0.98, 0.98, 0.12], "#34404F", "lisse", [-0.1, 0, 0], M);
}
/** Rangée de sièges de a à b (le long de x si `axe` = "x"), face au lacet `face`. */
function rangee(L: Liste, x0: number, x1: number, z: number, face: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / LARGE_SIEGE));
  const pas = (x1 - x0) / n;
  for (let i = 0; i < n; i++) siege(L, tr(null, [x0 + (i + 0.5) * pas, 0, z], [0, face, 0]));
  bx(L, [(x0 + x1) / 2, 0.22, z + 0.12 * Math.cos(face)], [x1 - x0, 0.12, 0.16], METAL, "metal");
  for (let x = x0 + 0.3; x <= x1 - 0.2; x += 3 * pas) bx(L, [x, 0.12, z], [0.12, 0.24, 0.7], METAL, "metal");
}
/** Rangée de sièges le long de z (bancs du hall), face +x. */
function rangeeZ(L: Liste, x: number, z0: number, z1: number, face: number): void {
  const n = Math.max(1, Math.round((z1 - z0) / LARGE_SIEGE));
  const pas = (z1 - z0) / n;
  for (let i = 0; i < n; i++) siege(L, tr(null, [x, 0, z0 + (i + 0.5) * pas], [0, face, 0]));
  bx(L, [x, 0.22, (z0 + z1) / 2], [0.16, 0.12, z1 - z0], METAL, "metal");
}
/** Plante en pot (boîtes de feuillage). */
function plante(L: Liste, p: V3, s = 1): void {
  cy(L, [p[0], 0.55 * s, p[2]], [1.1 * s, 1.1 * s, 1.1 * s], "#C9C3B6", "lisse");
  const v = ["#2E6A3A", "#3A7A44", "#24582E"];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const r = 0.35 * s * (i % 3);
    bx(L, [p[0] + Math.cos(a) * r, (1.5 + 0.35 * (i % 4)) * s, p[2] + Math.sin(a) * r], [0.7 * s, 0.6 * s, 0.7 * s], v[i % 3], "mat", [0.3 * i, a, 0.2]);
  }
}
/** Caisson lumineux (enseigne) : boîtier + plaque texte 0,06 devant, tourné de `ry` (face +z local). */
function enseigne(L: Liste, p: V3, l: number, h: number, ry: number, tex: THREE.Texture, lum = 1.3): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0, -0.18], [l + 0.16, h + 0.16, 0.3], "#14181E", "lisse", undefined, M);
  pq(L, [0, 0, 0.03], [l, h], tex, { M, lum });
}
/** Haut-parleur suspendu (tige + pavillon). */
function hautParleur(L: Liste, p: V3, plafond: number): void {
  bx(L, [p[0], (p[1] + plafond) / 2 + 0.3, p[2]], [0.1, plafond - p[1] - 0.6, 0.1], METAL, "metal");
  cy(L, [p[0], p[1] + 0.25, p[2]], [0.5, 0.3, 0.5], "#2A2C30", "lisse");
  cy(L, [p[0], p[1], p[2]], [1.15, 0.38, 1.15], "#E4E6EA", "lisse");
  cy(L, [p[0], p[1] - 0.2, p[2]], [0.95, 0.04, 0.95], "#3A3E46", "mat");
}
/** Écran suspendu : boîtier, tige ; la plaque (dynamique) est dans decorVivant. */
function ecranSuspendu(L: Liste, p: V3, ry: number, plafond: number, l = 2.6, h = 1.46): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0, -0.2], [l + 0.2, h + 0.2, 0.3], "#121418", "lisse", undefined, M);
  bx(L, [p[0], (p[1] + h / 2 + plafond) / 2, p[2]], [0.12, plafond - p[1] - h / 2, 0.12], METAL, "metal");
}
/** Chariots à bagages emboîtés. */
function chariots(L: Liste, p: V3, n: number, ry = 0): void {
  for (let i = 0; i < n; i++) {
    const M = tr(null, [p[0] + Math.sin(ry) * i * 0.55, 0, p[2] + Math.cos(ry) * i * 0.55], [0, ry, 0]);
    bx(L, [0, 0.35, 0], [0.9, 0.06, 1.3], METAL, "metal", undefined, M);
    bx(L, [0, 1.2, -0.62], [0.9, 0.06, 0.06], "#C8302A", "lisse", undefined, M);
    for (const x of [-0.42, 0.42]) bx(L, [x, 0.75, -0.62], [0.05, 0.9, 0.05], METAL, "metal", undefined, M);
  }
}
/** Rideau métallique baissé (boutique fermée) avec enseigne. */
function boutique(L: Liste, x0: number, x1: number, z: number, nom: string): void {
  const l = x1 - x0;
  const xc = (x0 + x1) / 2;
  bx(L, [xc, 2.2, z + 0.3], [l, 4.4, 0.4], "#5A606A", "metal");
  for (let y = 0.3; y < 4.2; y += 0.35) bx(L, [xc, y, z + 0.06], [l - 0.2, 0.06, 0.12], "#7A808A", "metal");
  bx(L, [xc, 5.0, z + 0.2], [l, 1.2, 0.6], "#1A1E26", "lisse");
  pq(L, [xc, 5.0, z - 0.14], [l * 0.7, 0.8], texEnseigne(nom, "#1A1E26", "#FFD9A0", 768, 160), { lum: 1.2, r: [0, PI, 0] });
}
/** Distributeur de boissons (façade éclairée). */
function distributeur(L: Liste, p: V3, ry: number, c: string): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 1.7, 0], [1.4, 3.4, 1.2], c, "lisse", undefined, M);
  bx(L, [-0.15, 2.0, 0.61], [0.9, 2.2, 0.04], "#FFE8C8", "lum", undefined, M, 0.9);
  bx(L, [0.5, 1.6, 0.62], [0.22, 0.9, 0.04], "#1A1A1E", "lisse", undefined, M);
}

// ================================================================== Avion (low-poly, blanc, sans nom ni logo)
export function avion(L: Liste, a: Avion, T: number, beacon = true): void {
  const M = tr(null, a.p, [0, a.ry, a.tangage], 1, "YXZ");
  const blanc = "#EEF1F4";
  const ventre = "#C8CED6";
  const bande = "#1E3A6E";
  const y0 = 3.4;
  // fuselage (axe x) : corps, nez, cône de queue
  cy(L, [0, y0, 0], [4.2, 30, 4.2], blanc, "lisse", [0, 0, PI / 2], M);
  cy(L, [16, y0 - 0.1, 0], [3.6, 2.2, 3.6], blanc, "lisse", [0, 0, PI / 2], M);
  cy(L, [17.7, y0 - 0.3, 0], [2.6, 1.4, 2.6], blanc, "lisse", [0, 0, PI / 2], M);
  cy(L, [18.7, y0 - 0.45, 0], [1.3, 0.8, 1.3], blanc, "lisse", [0, 0, PI / 2], M);
  cy(L, [-16.5, y0 + 0.25, 0], [3.4, 3.2, 3.4], blanc, "lisse", [0, 0, PI / 2], M);
  cy(L, [-19.0, y0 + 0.75, 0], [2.0, 2.4, 2.0], blanc, "lisse", [0, 0, PI / 2], M);
  bx(L, [0, y0 - 1.75, 0], [28, 0.7, 2.6], ventre, "lisse", undefined, M);
  bx(L, [0, y0 - 0.55, 0], [30.2, 0.32, 4.26], bande, "lisse", undefined, M);
  // hublots et poste de pilotage
  for (let i = 0; i < 30; i++) bx(L, [-12.5 + i * 0.85, y0 + 0.45, 0], [0.32, 0.36, 4.26], "#FFE0A6", "lum", undefined, M, 1.5);
  bx(L, [17.2, y0 + 0.55, 0], [0.9, 0.5, 2.4], "#1A2230", "lisse", [0, 0, -0.5], M);
  // ailes (en flèche), moteurs, mâts
  for (const s of [1, -1]) {
    bx(L, [1.2, y0 - 1.0, s * 8.6], [5.2, 0.4, 13.5], blanc, "lisse", [0, s * 0.42, 0], M);
    bx(L, [-2.3, y0 - 0.6, s * 16.0], [1.8, 1.8, 0.3], blanc, "lisse", [0, 0, 0.2], M);
    cy(L, [3.6, y0 - 2.4, s * 6.4], [2.2, 4.4, 2.2], "#D8DCE2", "lisse", [0, 0, PI / 2], M);
    cy(L, [5.85, y0 - 2.4, s * 6.4], [1.8, 0.12, 1.8], "#2A2E36", "lisse", [0, 0, PI / 2], M);
    bx(L, [2.6, y0 - 1.5, s * 6.4], [2.4, 0.8, 0.4], ventre, "lisse", undefined, M);
    // feux de navigation (rouge à gauche, vert à droite)
    bx(L, [-2.4, y0 + 0.4, s * 16.1], [0.35, 0.35, 0.35], s > 0 ? "#FF3030" : "#30FF70", "lum", undefined, M, 2.5);
  }
  // empennage : dérive (bande bleue géométrique), plans horizontaux
  bx(L, [-17.0, y0 + 4.4, 0], [5.2, 6.4, 0.4], blanc, "lisse", [0, 0, 0.55], M);
  bx(L, [-17.8, y0 + 5.0, 0], [3.0, 2.4, 0.44], bande, "lisse", [0, 0, 0.55], M);
  bx(L, [-17.6, y0 + 4.1, 0], [2.6, 0.7, 0.45], "#4A86D8", "lisse", [0, 0, 0.55], M);
  bx(L, [-18.6, y0 + 0.9, 0], [3.0, 0.3, 11], blanc, "lisse", [0, 0.25, 0], M);
  bx(L, [-20.0, y0 + 1.1, 0], [0.3, 0.3, 0.3], "#FFFFFF", "lum", undefined, M, 2);
  // gyrophare rouge (clignote)
  if (beacon && Math.sin(T * 6.3 + a.p[0]) > 0.6) {
    bx(L, [0, y0 + 2.2, 0], [0.4, 0.3, 0.4], "#FF2A2A", "lum", undefined, M, 3);
    bx(L, [0, y0 - 2.2, 0], [0.4, 0.3, 0.4], "#FF2A2A", "lum", undefined, M, 3);
  }
  // train d'atterrissage
  if (a.train > 0.05) {
    const k = a.train;
    for (const [x, z] of [[14.5, 0], [-1.2, 2.4], [-1.2, -2.4]] as Array<[number, number]>) {
      bx(L, [x, y0 - 2.3 - 0.4 * k, z], [0.25, 1.4 * k, 0.25], METAL, "metal", undefined, M);
      cy(L, [x, 0.55 + (1 - k) * 1.5, z], [1.1 * k, 0.5, 1.1 * k], "#1A1A1C", "lisse", [PI / 2, 0, 0], M);
    }
    // phare d'atterrissage (quand il roule)
    if (a.roule) bx(L, [14.6, y0 - 1.6, 0], [0.3, 0.3, 0.6], "#FFFFFF", "lum", undefined, M, 8);
  }
}

// ================================================================== Le décor fixe
let MEMO: Liste | null = null;
export function decorFixe(): Liste {
  if (MEMO) return MEMO;
  const L = liste();
  const carT1 = texCarrelage("#C4C8CE", "#9EA3AB", 16);
  const carT2 = texCarrelage("#BEC3CA", "#979CA5", 20);
  const carC = texCarrelage("#B6BBC2", "#8E939C", 12);

  // ---------------------------------------------------------------- HALL DE DÉPART
  sol(L, T1.x0, T1.x1, T1.z0, T1.z1, carT1);
  bx(L, [-20, T1.h + 0.3, 0], [40.6, 0.6, 32.6], PLAFOND, "mat");
  for (let x = -36; x <= -4; x += 8) bx(L, [x, T1.h - 0.4, 0], [0.5, 0.8, 32], "#30363F", "mat");
  for (const z of RANGS_T1) bx(L, [-20, T1.h - 0.25, z], [38, 0.14, 0.7], LUM_NEON, "lum", undefined, null, 2.2);
  // murs : fond (porte d'entrée), gauche, droite (ouverture vers les portiques)
  murZ(L, T1.z1 + 0.3, T1.x0, -23.2, 0, T1.h);
  murZ(L, T1.z1 + 0.3, -16.8, T1.x1, 0, T1.h);
  murZ(L, T1.z1 + 0.3, -23.2, -16.8, 4.8, T1.h);
  for (const x of [-23.2, -20, -16.8]) bx(L, [x, 2.4, T1.z1 + 0.3], [0.25, 4.8, 0.7], MUR2, "lisse");
  bx(L, [-20, 4.95, T1.z1 + 0.05], [6.6, 0.3, 0.4], MUR2, "lisse");
  enseigne(L, [-20, 5.9, T1.z1 - 0.3], 5.4, 1.0, PI, texEnseigne("ENTRÉE · SORTIE", "#0C1A3A", "#FFFFFF", 768, 144));
  murX(L, T1.x0 - 0.3, T1.z0, T1.z1, 0, T1.h);
  murX(L, T1.x1 + 0.3, T1.z0, -4.5, 0, T1.h);
  murX(L, T1.x1 + 0.3, 4.5, T1.z1, 0, T1.h);
  murX(L, T1.x1 + 0.3, -4.5, 4.5, 6.5, T1.h);
  enseigne(L, [T1.x1 - 0.3, 7.6, 0], 7.4, 1.4, -PI / 2, texEnseigne("PORTIQUES · TERMINAL 2  →", "#0C1A3A", "#FFC93A", 1024, 192));
  baieZ(L, T1.z0, T1.x0, T1.x1, T1.h, 4);
  // comptoirs d'enregistrement, tapis, cloison, enseignes
  COMPTOIRS.forEach((x, i) => {
    bx(L, [x, 0.675, Z_COMPTOIR], [2.3, 1.35, 1.1], BLANC, "lisse");
    bx(L, [x, 1.39, Z_COMPTOIR], [2.5, 0.08, 1.3], "#EEF0F3", "lisse");
    bx(L, [x, 1.05, Z_COMPTOIR + 0.58], [2.3, 0.28, 0.06], "#1E4A8A", "lisse");
    bx(L, [x + 1.75, 0.25, Z_COMPTOIR - 0.1], [1.0, 0.5, 1.3], "#24262A", "lisse");
    bx(L, [x + 1.75, 0.52, Z_COMPTOIR - 0.1], [1.1, 0.06, 1.4], METAL, "metal");
    bx(L, [x + 0.95, 1.78, Z_COMPTOIR + 0.3], [0.98, 0.64, 0.08], "#16181C", "lisse");
    pq(L, [x + 0.95, 1.78, Z_COMPTOIR + 0.35], [0.9, 0.56], texComptoir(), { lum: 1.3 });
    bx(L, [x - 0.4, 1.7, Z_COMPTOIR - 0.25], [0.8, 0.5, 0.06], "#16181C", "lisse", [0, PI, -0.2]);
    enseigne(L, [x, 3.0, -8.2], 0.9, 0.7, 0, texEnseigne(`${i + 1}`, "#0C1A3A", "#FFC93A", 192, 150));
  });
  bx(L, [-22, 1.9, -8.85], [32, 3.8, 0.5], "#2E3A52", "lisse");
  enseigne(L, [-22, 4.45, -8.2], 12, 1.1, 0, texEnseigne("ENREGISTREMENT", "#0C1A3A", "#FFFFFF", 1536, 140));
  // tableau DÉPARTS (plaque dynamique) et panneau de la RÈGLE
  bx(L, [TABLEAU.p[0], TABLEAU.p[1], TABLEAU.p[2] - 0.25], [TABLEAU.l + 0.4, TABLEAU.h + 0.4, 0.35], "#0E1014", "lisse");
  for (const x of [-TABLEAU.l / 2 + 0.5, TABLEAU.l / 2 - 0.5]) bx(L, [TABLEAU.p[0] + x, (TABLEAU.p[1] + TABLEAU.h / 2 + T1.h) / 2, TABLEAU.p[2] - 0.25], [0.08, T1.h - TABLEAU.p[1] - TABLEAU.h / 2, 0.08], METAL, "metal");
  bx(L, [REGLE.p[0], REGLE.p[1], REGLE.p[2] - 0.2], [REGLE.l + 0.3, REGLE.h + 0.3, 0.3], "#0A0E18", "lisse");
  pq(L, [REGLE.p[0], REGLE.p[1], REGLE.p[2] - 0.02], [REGLE.l, REGLE.h], texRegle(), { lum: 1.15 });
  for (const x of [-REGLE.l / 2 + 0.15, REGLE.l / 2 - 0.15]) bx(L, [REGLE.p[0] + x, (REGLE.p[1] + REGLE.h / 2 + T1.h) / 2, REGLE.p[2] - 0.2], [0.025, T1.h - REGLE.p[1] - REGLE.h / 2, 0.025], METAL, "metal");
  for (const p of ECRANS_T1) ecranSuspendu(L, p, 0, T1.h);
  // poteaux à sangle (file du comptoir 4)
  for (const x of [-12.6, -7.4])
    for (let z = -4.2; z <= 2.2; z += 1.6) {
      cy(L, [x, 0.5, z], [0.12, 1.0, 0.12], METAL, "metal");
      cy(L, [x, 0.02, z], [0.42, 0.04, 0.42], "#2A2C30", "lisse");
      if (z < 2) bx(L, [x, 0.92, z + 0.8], [0.04, 0.1, 1.6], "#1E3A8A", "mat");
    }
  // bancs, kiosque, distributeur, plantes, chariots
  rangeeZ(L, -38.8, 2.2, 8.6, PI / 2);
  boutique(L, -38, -31, T1.z1 - 0.8, "KIOSQUE");
  distributeur(L, [-39.1, 0, -6.5], PI / 2, "#9A2A2A");
  distributeur(L, [-39.1, 0, -9.0], PI / 2, "#2A5A9A");
  for (const p of [[-38, 0, -13.6], [-2.5, 0, -13.6], [-2.5, 0, 13.8], [-27.5, 0, 14.4]] as V3[]) plante(L, p, 1.2);
  chariots(L, [-8.5, 0, 14.6], 5, PI / 2);
  for (const p of HP.slice(0, 4)) hautParleur(L, p, T1.h);
  // veilleuses (bleu) au pied des murs
  bx(L, [-20, 0.12, T1.z1 - 0.05], [36, 0.1, 0.1], BLEU_V, "lum", undefined, null, 2.2);

  // ---------------------------------------------------------------- PORTIQUES
  sol(L, SEC.x0, SEC.x1, -7, 7, carC);
  bx(L, [7, SEC.h + 0.3, 0], [14.2, 0.6, 14.4], PLAFOND, "mat");
  murZ(L, -7.3, SEC.x0, SEC.x1, 0, SEC.h);
  murZ(L, 7.3, SEC.x0, SEC.x1, 0, SEC.h);
  for (const x of [3.5, 10.5]) bx(L, [x, SEC.h - 0.12, 0], [0.7, 0.12, 13], LUM_NEON, "lum", undefined, null, 3);
  for (const p of PORTIQUES) {
    for (const s of [-1, 1]) bx(L, [p[0], 1.95, p[2] + s * 1.2], [0.55, 3.9, 0.45], "#D4D8DE", "lisse");
    bx(L, [p[0], 4.15, p[2]], [0.65, 0.55, 2.85], "#D4D8DE", "lisse");
    bx(L, [p[0] - 0.33, 4.15, p[2]], [0.04, 0.18, 1.2], "#7CF0A0", "lum", undefined, null, 2.5);
  }
  bx(L, [7, 0.45, 5.0], [11, 0.9, 1.2], "#2A2C30", "lisse");
  bx(L, [7.8, 1.45, 5.0], [2.6, 1.2, 1.5], "#C8CCD2", "lisse");
  for (const x of [2.2, 3.6, 10.6, 11.9]) bx(L, [x, 1.02, 5.0], [0.95, 0.22, 0.75], "#6A7078", "lisse");
  enseigne(L, [7, 5.6, -6.6], 6, 0.9, 0, texEnseigne("CONTRÔLE DE SÛRETÉ", "#0C1A3A", "#FFFFFF", 1024, 150));
  enseigne(L, [13.6, 5.7, 0], 5.2, 0.9, -PI / 2, texEnseigne("TERMINAL 2  →", "#0C1A3A", "#FFC93A", 1024, 176));

  // ---------------------------------------------------------------- COULOIR VITRÉ
  sol(L, COUL.x0, COUL.x1, COUL.z0, COUL.z1, carC);
  bx(L, [32, COUL.h + 0.3, 0], [36, 0.6, 9.6], PLAFOND, "mat");
  bx(L, [32, COUL.h - 0.1, 0], [34, 0.1, 0.6], LUM_NEON, "lum", undefined, null, 3);
  baieZ(L, COUL.z0, COUL.x0, COUL.x1, COUL.h, 3);
  baieZ(L, COUL.z1, COUL.x0, COUL.x1, COUL.h, 3);
  bx(L, [(TAPIS.x0 + TAPIS.x1) / 2, 0.1, TAPIS.z], [TAPIS.x1 - TAPIS.x0, 0.2, TAPIS.l + 0.4], "#3A3E46", "lisse");
  bx(L, [(TAPIS.x0 + TAPIS.x1) / 2, 0.21, TAPIS.z], [TAPIS.x1 - TAPIS.x0 - 0.4, 0.04, TAPIS.l - 0.2], "#16181C", "mat");
  for (const s of [-1, 1]) {
    bx(L, [(TAPIS.x0 + TAPIS.x1) / 2, 0.65, TAPIS.z + s * 1.4], [TAPIS.x1 - TAPIS.x0, 0.9, 0.18], "#B8C0CA", "lisse");
    bx(L, [(TAPIS.x0 + TAPIS.x1) / 2, 1.16, TAPIS.z + s * 1.4], [TAPIS.x1 - TAPIS.x0 + 0.3, 0.14, 0.26], "#111214", "lisse");
  }
  for (const p of ECRANS_COUL) ecranSuspendu(L, p, -PI / 2, COUL.h, 2.2, 1.24);
  for (const p of HP.slice(4, 6)) hautParleur(L, p, COUL.h);
  for (const x of [17, 48]) bx(L, [x, 0.12, COUL.z1 - 0.3], [0.1, 0.1, 0.1], BLEU_V, "lum");

  // ---------------------------------------------------------------- TERMINAL 2
  sol(L, T2.x0, T2.x1, T2.z0, T2.z1, carT2);
  bx(L, [82, T2.h + 0.3, -1], [64.6, 0.6, 34.6], PLAFOND, "mat");
  for (let x = 57; x <= 111; x += 6) bx(L, [x, T2.h - 0.35, -1], [0.4, 0.7, 34], "#30363F", "mat");
  murZ(L, T2.z1 + 0.3, T2.x0, T2.x1, 0, T2.h);
  murX(L, T2.x0 - 0.3, T2.z0, -4.5, 0, T2.h);
  murX(L, T2.x0 - 0.3, 4.5, T2.z1, 0, T2.h);
  murX(L, T2.x0 - 0.3, -4.5, 4.5, 6.5, T2.h);
  murX(L, T2.x1 + 0.3, T2.z0, T2.z1, 0, T2.h);
  baieZ(L, T2.z0, T2.x0, T2.x1, T2.h, 4, [86.5, 90.5]);
  // porte d'embarquement (vers la passerelle)
  for (const x of [86.6, 90.4]) bx(L, [x, 2.6, T2.z0], [0.4, 5.2, 0.7], "#2A3040", "lisse");
  bx(L, [88.5, 5.4, T2.z0], [4.2, 0.5, 0.7], "#2A3040", "lisse");
  bx(L, [88.5, 2.6, T2.z0 - 0.5], [3.4, 5.0, 0.2], "#1A1E26", "mat");
  // passerelle télescopique dehors
  bx(L, [88.5, 4.0, -22.2], [3.8, 3.4, 8], "#C8CCD2", "lisse");
  bx(L, [88.5, 1.2, -25.6], [0.6, 2.4, 0.6], "#6A707A", "metal");
  for (const z of RANGEES_Z) for (const [x0, x1] of TRONCONS) rangee(L, x0, x1, z, PI);
  // porte 7 : comptoir, écran sur poteaux, enseigne
  const [cx, , cz] = PORTE7.comptoir;
  bx(L, [cx, 0.675, cz - 0.6], [4, 1.35, 1.2], BLANC, "lisse");
  bx(L, [cx, 1.39, cz - 0.6], [4.2, 0.08, 1.4], "#EEF0F3", "lisse");
  bx(L, [cx, 1.05, cz + 0.02], [4, 0.28, 0.06], "#1E4A8A", "lisse");
  for (const x of [-1.9, 1.9]) bx(L, [cx + x, 3.55, PORTE7.ecran[2] - 0.32], [0.14, 4.4, 0.14], METAL, "metal");
  bx(L, [PORTE7.ecran[0], PORTE7.ecran[1], PORTE7.ecran[2] - 0.22], [4.7, 2.75, 0.3], "#0E1014", "lisse");
  enseigne(L, PORTE7.enseigne, 4.2, 1.3, 0, texEnseigne("PORTE 7", "#0C1A3A", "#FFC93A", 768, 238), 1.5);
  for (const g of AUTRES_PORTES) enseigne(L, [g.x, 9.0, PORTE7.enseigne[2]], 3.4, 1.05, 0, texEnseigne(`PORTE ${g.n}`, "#0C1A3A", "#FFFFFF", 768, 238), 1.2);
  // piliers, haut-parleur du pilier, écrans de pilier
  for (const p of PILIERS_T2) {
    bx(L, [p[0], T2.h / 2, p[2]], [1.3, T2.h, 1.3], "#B4B9C2", "lisse");
    bx(L, [p[0], 0.15, p[2]], [1.5, 0.3, 1.5], "#2A3040", "lisse");
    bx(L, [p[0], 0.14, p[2] - 0.76], [1.2, 0.08, 0.06], BLEU_V, "lum", undefined, null, 2.4);
  }
  bx(L, [76, 5.6, 9.1], [0.95, 0.95, 0.5], "#2A2C30", "lisse");
  cy(L, [76, 5.6, 8.84], [0.7, 0.04, 0.7], "#4A4E56", "mat", [PI / 2, 0, 0]);
  for (const p of ECRANS_T2) bx(L, [p[0], p[1], p[2] - 0.12], [2.5, 1.5, 0.24], "#121418", "lisse");
  for (const p of HP.slice(6)) hautParleur(L, p, T2.h);
  // boutiques fermées, distributeurs, plantes, chariots, tables du café
  boutique(L, 53, 61, T2.z1 - 0.8, "KIOSQUE");
  boutique(L, 63, 73.5, T2.z1 - 0.8, "CAFÉ");
  for (const [x, z] of [[66, 11.6], [70.5, 11.8]] as Array<[number, number]>) {
    cy(L, [x, 0.75, z], [1.3, 0.08, 1.3], "#D8D2C6", "lisse");
    cy(L, [x, 0.38, z], [0.14, 0.75, 0.14], METAL, "metal");
    for (const s of [-1, 1]) bx(L, [x + s * 0.4, 1.05, z], [0.5, 0.06, 0.5], "#6A4A32", "lisse", [0, 0, s * 0.05]);
  }
  distributeur(L, [79.2, 0, T2.z1 - 0.9], PI, "#9A2A2A");
  distributeur(L, [81.0, 0, T2.z1 - 0.9], PI, "#2A6A5A");
  for (const p of [[52.6, 0, -15.6], [52.6, 0, 13.6], [84.6, 0, 14.4], [104.5, 0, 14.4], [111.8, 0, -15.6]] as V3[]) plante(L, p, 1.2);
  chariots(L, [93.5, 0, 14.6], 5, PI / 2);
  enseigne(L, [T2.x0 + 0.5, 8.2, -9], 6, 1.0, PI / 2, texEnseigne("PORTES 5 À 8", "#0C1A3A", "#FFFFFF", 1024, 170));
  // veilleuses bleues (toujours allumées)
  bx(L, [82, 0.12, T2.z1 - 0.05], [60, 0.1, 0.1], BLEU_V, "lum", undefined, null, 2.4);
  bx(L, [82, 0.14, T2.z0 + 0.45], [60, 0.1, 0.1], BLEU_V, "lum", undefined, null, 2.4);

  // ---------------------------------------------------------------- CABINE DES ANNONCES (en hauteur, au bout de l'allée)
  const C = CABINE;
  const xc = (C.x0 + C.x1) / 2;
  const zc = (C.z0 + C.z1) / 2;
  bx(L, [xc, C.y - 0.25, zc], [C.x1 - C.x0 + 0.4, 0.5, C.z1 - C.z0 + 0.4], "#363C48", "lisse");
  for (const z of [C.z0 + 0.3, C.z1 - 0.3]) bx(L, [C.x0 + 0.5, (C.y - 0.5) / 2, z], [0.6, C.y - 0.5, 0.6], "#4A505C", "lisse");
  // façade (vers −x) : allège pleine, montants, traverse haute ; côtés vitrés ; toit ; enseigne
  bx(L, [C.x0, C.y + 0.55, zc], [0.25, 1.1, C.z1 - C.z0], "#2E3440", "lisse");
  for (const z of [C.z0, C.z0 + (C.z1 - C.z0) / 3, C.z0 + (2 * (C.z1 - C.z0)) / 3, C.z1]) bx(L, [C.x0, C.y + C.h / 2, z], [0.18, C.h, 0.18], "#2E3440", "lisse");
  bx(L, [C.x0, C.y + C.h - 0.15, zc], [0.25, 0.3, C.z1 - C.z0], "#2E3440", "lisse");
  for (const z of [C.z0, C.z1]) {
    bx(L, [(108 + C.x1) / 2, C.y + 0.55, z], [C.x1 - 108, 1.1, 0.2], "#2E3440", "lisse");
    for (const x of [108, 110.6, C.x1]) bx(L, [x, C.y + C.h / 2, z], [0.18, C.h, 0.18], "#2E3440", "lisse");
    bx(L, [xc, C.y + C.h - 0.15, z], [C.x1 - C.x0, 0.3, 0.25], "#2E3440", "lisse");
  }
  bx(L, [(C.x0 + 108) / 2, C.y + 0.55, C.z0], [108 - C.x0, 1.1, 0.2], "#2E3440", "lisse");
  bx(L, [xc + 0.1, C.y + C.h + 0.18, zc], [C.x1 - C.x0 + 0.6, 0.36, C.z1 - C.z0 + 0.6], "#262A34", "lisse");
  const MA = tr(null, [C.x0 - 0.25, C.y + C.h + 1.0, zc], [0, -PI / 2, 0]);
  bx(L, [0, 0, -0.2], [5.4, 1.2, 0.34], "#14181E", "lisse", undefined, MA);
  // intérieur : pupitre, consoles, micro, chaise, lampe (l'ampoule est dynamique)
  bx(L, [C.x0 + 0.75, C.y + 0.6, 4.2], [0.9, 1.2, 5.0], "#4A4E58", "lisse");
  bx(L, [C.x0 + 0.8, C.y + 1.24, 4.2], [1.1, 0.08, 5.2], "#6A5A48", "lisse");
  for (const z of [2.6, 6.2]) bx(L, [C.x0 + 1.0, C.y + 1.5, z], [0.5, 0.42, 0.8], "#1A1C22", "lisse", [0, 0, -0.3]);
  for (const z of [2.6, 6.2]) bx(L, [C.x0 + 0.78, C.y + 1.5, z], [0.04, 0.32, 0.66], "#4AA0FF", "lum", [0, 0, -0.3], null, 1.2);
  cy(L, [C.x0 + 1.0, C.y + 1.32, 5.2], [0.22, 0.06, 0.22], "#2A2A2E", "lisse");
  bx(L, [C.x0 + 1.0, C.y + 1.6, 5.2], [0.03, 0.55, 0.03], "#2A2A2E", "metal", [0, 0, 0.5]);
  cy(L, [C.x0 + 1.18, C.y + 1.86, 5.2], [0.14, 0.18, 0.14], "#1A1A1E", "lisse");
  const S = SIEGE_MERE;
  bx(L, [S[0] + 0.1, C.y + 0.56, S[2]], [0.85, 0.12, 0.85], "#2A2E3A", "lisse");
  bx(L, [S[0] + 0.55, C.y + 1.05, S[2]], [0.12, 0.9, 0.85], "#2A2E3A", "lisse");
  cy(L, [S[0] + 0.1, C.y + 0.28, S[2]], [0.12, 0.56, 0.12], METAL, "metal");
  cy(L, [LAMPE[0], C.y + 1.32, LAMPE[2]], [0.3, 0.06, 0.3], "#2A2A2E", "lisse");
  bx(L, [LAMPE[0] + 0.1, C.y + 1.55, LAMPE[2]], [0.04, 0.5, 0.04], "#2A2A2E", "metal", [0, 0, -0.35]);
  cy(L, [LAMPE[0], LAMPE[1] + 0.05, LAMPE[2]], [0.44, 0.26, 0.44], "#3A6A4A", "lisse");
  // palier et escalier (descend vers −x), rampe
  const P = PALIER;
  bx(L, [(P.x0 + P.x1) / 2, C.y - 0.2, (P.z0 + P.z1) / 2], [P.x1 - P.x0, 0.4, P.z1 - P.z0], "#363C48", "lisse");
  for (let i = 1; i <= ESC.n; i++) {
    const h = (C.y * i) / ESC.n;
    const pas = (ESC.xHaut - ESC.xBas) / ESC.n;
    bx(L, [ESC.xBas + (i - 0.5) * pas, h / 2, (ESC.z0 + ESC.z1) / 2], [pas, h, ESC.z1 - ESC.z0], i % 2 ? "#4A505C" : "#454B56", "lisse");
  }
  const lr = Math.hypot(ESC.xHaut - ESC.xBas, C.y);
  const ang = Math.atan2(C.y, ESC.xHaut - ESC.xBas);
  bx(L, [(ESC.xHaut + ESC.xBas) / 2, C.y / 2 + 1.15, ESC.z0 - 0.1], [lr, 0.12, 0.12], METAL, "metal", [0, 0, ang]);
  for (let i = 0; i <= 4; i++) {
    const x = ESC.xBas + ((ESC.xHaut - ESC.xBas) * i) / 4;
    const y = (C.y * i) / 4;
    bx(L, [x, y + 0.58, ESC.z0 - 0.1], [0.08, 1.15, 0.08], METAL, "metal");
  }
  bx(L, [P.x0 + 0.1, C.y + 0.58, (P.z0 + P.z1) / 2 + 0.6], [0.08, 1.15, 2.4], METAL, "metal");
  // porte « PERSONNEL » sous la cabine
  enseigne(L, [T2.x1 - 0.35, 3.6, 5], 2.4, 0.5, -PI / 2, texEnseigne("PERSONNEL", "#2A2E36", "#DADDE2", 512, 106), 0.9);
  bx(L, [T2.x1 - 0.1, 1.6, 5], [0.2, 3.2, 1.8], "#3A4050", "lisse");

  // ---------------------------------------------------------------- DEHORS : tarmac, marquages, voies, pistes, mâts, ville
  bx(L, [40, Y_TARMAC - 0.25, -380], [1400, 0.5, 728], "#141820", "lisse");
  bx(L, [32, Y_TARMAC - 0.25, 60], [140, 0.5, 80], "#141820", "lisse");
  for (const x of [-30, 30, 84, 106]) bx(L, [x, Y_TARMAC + 0.02, -44], [0.3, 0.04, 44], "#B8902A", "mat");
  bx(L, [40, Y_TARMAC + 0.01, Z_PISTE], [1300, 0.04, 18], "#1E2128", "mat");
  for (let x = -600; x <= 700; x += 24) bx(L, [x, Y_TARMAC + 0.04, Z_PISTE], [9, 0.04, 0.5], "#8A8C92", "mat");
  for (let x = -600; x <= 700; x += 8) {
    bx(L, [x, Y_TARMAC + 0.2, Z_PISTE], [0.3, 0.15, 0.3], "#FFFFFF", "lum", undefined, null, 4);
    if (Math.round(x / 8) % 2 === 0) for (const s of [-1, 1]) bx(L, [x, Y_TARMAC + 0.3, Z_PISTE + s * 9.5], [0.35, 0.35, 0.35], "#FFF2D8", "lum", undefined, null, 4);
  }
  for (let x = -500; x <= 600; x += 9) {
    for (const s of [-1, 1]) bx(L, [x, Y_TARMAC + 0.3, Z_TAXI + s * 6], [0.3, 0.32, 0.3], "#3A6AFF", "lum", undefined, null, 4);
    bx(L, [x + 4.5, Y_TARMAC + 0.15, Z_TAXI], [0.25, 0.12, 0.25], "#3AFF8A", "lum", undefined, null, 3);
  }
  for (let x = -40; x <= 120; x += 6) bx(L, [x, Y_TARMAC + 0.3, -24], [0.28, 0.3, 0.28], "#3A6AFF", "lum", undefined, null, 3.5);
  for (const x of [-60, 0, 60, 140]) {
    bx(L, [x, 12, -96], [0.6, 24, 0.6], "#3A3E46", "metal");
    bx(L, [x, 24.2, -96], [3.2, 0.8, 0.8], "#FFF4E0", "lum", undefined, null, 3);
  }
  for (let i = 0; i < 220; i++) {
    const x = -500 + alea(i + 3) * 1100;
    const z = -470 - alea(i + 71) * 120;
    const h = 0.6 + alea(i + 9) * 5;
    bx(L, [x, h, z], [0.8 + alea(i) * 2.4, 0.6 + alea(i + 5) * 1.0, 0.6], alea(i + 13) > 0.25 ? "#FFC27A" : "#D8E4FF", "lum", undefined, null, 2 + alea(i + 17) * 2);
  }
  bx(L, [40, 3, -600], [1400, 12, 4], "#0A0E18", "mat");
  // vitres : reflets discrets (additifs) sur les baies et la cabine
  const v = texVerre();
  pq(L, [-20, T1.h / 2, T1.z0 + 0.35], [40, T1.h], v, { brut: 0.22, additif: true });
  pq(L, [82, T2.h / 2, T2.z0 + 0.35], [64, T2.h], v, { brut: 0.22, additif: true });
  pq(L, [32, COUL.h / 2, COUL.z0 + 0.3], [36, COUL.h], v, { brut: 0.2, additif: true });
  pq(L, [32, COUL.h / 2, COUL.z1 - 0.3], [36, COUL.h], v, { brut: 0.2, additif: true, r: [0, PI, 0] });
  pq(L, [C.x0 - 0.12, C.y + 1.1 + (C.h - 1.4) / 2, zc], [C.z1 - C.z0, C.h - 1.4], v, { brut: 0.3, additif: true, r: [0, -PI / 2, 0] });
  MEMO = L;
  return L;
}

// ================================================================== Le décor vivant
const TEX_ONDE = () => texOnde();
/** Plaque tournée vers la caméra (halo, onde). */
function face(L: Liste, p: V3, s: number, cam: V3, tex: THREE.Texture, brut: number, coul?: string): void {
  void coul;
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  pq(L, p, [s, s], tex, { r: [rx, ry, 0], brut: Math.round(brut * 10) / 10, additif: true });
}
export function decorVivant(d: DonneesA, T: number, cam: V3): Liste {
  const L = liste();
  const e = E(d);
  const per = periode(d, T);
  // ---- rangées de lumières du terminal 2
  for (const x of RANGS_T2) {
    const k = rang(d, T, x);
    const passe = per === "passe";
    if (k > 0.3) bx(L, [x, T2.h - 0.25, -1], [0.7, 0.14, 32], passe ? "#FFE2B0" : LUM_NEON, "lum", undefined, null, Math.round(2.2 * Math.min(1.3, k) * 10) / 10);
    else bx(L, [x, T2.h - 0.25, -1], [0.7, 0.14, 32], "#2A2E36", "mat" as Fam);
  }
  // ---- écrans
  const tab = ecran(d, T, TABLEAU.p[0]);
  pq(L, [TABLEAU.p[0], TABLEAU.p[1], TABLEAU.p[2] - 0.02], [TABLEAU.l, TABLEAU.l / RATIO_TABLEAU], texTableau(tab), { lum: tab === "annonce" ? 0.95 : 0.9 });
  for (const p of ECRANS_T1) pq(L, [p[0], p[1], p[2] - 0.02], [2.6, 1.46], texEcran(ecran(d, T, p[0])), { lum: 1.2 });
  for (const p of ECRANS_COUL) {
    const M = tr(null, p, [0, -PI / 2, 0]);
    pq(L, [0, 0, -0.02], [2.2, 1.24], texEcran(ecran(d, T, p[0])), { M, lum: 1.2 });
  }
  for (const p of ECRANS_T2) {
    const s = ecran(d, T, p[0]);
    if (s === "noir") continue;
    pq(L, [p[0], p[1], p[2] + 0.03], [2.3, 1.3], texEcran(s), { lum: 1.2, r: [0, PI, 0] });
  }
  {
    const s = ecran(d, T, PORTE7.ecran[0]);
    if (s !== "noir") pq(L, [PORTE7.ecran[0], PORTE7.ecran[1], PORTE7.ecran[2] - 0.03], [4.4, 2.48], texPorte7(s), { lum: s === "ancien" ? 1.35 : 1.2 });
  }
  // ---- haut-parleurs qui vibrent : ondes lumineuses (3 anneaux qui s'agrandissent)
  const v = vibreHP(d, T);
  if (v > 0.02)
    for (const p of [...HP, [HP_PILIER[0], HP_PILIER[1], HP_PILIER[2] - 0.35] as V3]) {
      if (Math.hypot(p[0] - cam[0], p[2] - cam[2]) > 60) continue;
      for (let i = 0; i < 3; i++) {
        const u = (T * 1.6 + i / 3) % 1;
        face(L, [p[0], p[1] - 0.25, p[2]], 1.2 + 2.6 * u, cam, TEX_ONDE(), 0.9 * v * (1 - u));
      }
    }
  // ---- lampe de la cabine
  const lp = lampeCabine(d, T);
  if (lp > 0.02) {
    bx(L, [LAMPE[0], LAMPE[1] - 0.1, LAMPE[2]], [0.26, 0.14, 0.26], "#FFD08A", "lum", undefined, null, Math.round(6 * lp * 10) / 10);
    face(L, [LAMPE[0] - 0.1, LAMPE[1] - 0.15, LAMPE[2]], 2.4, cam, texHalo(), 0.5 * lp);
  } else bx(L, [LAMPE[0], LAMPE[1] - 0.1, LAMPE[2]], [0.26, 0.14, 0.26], "#5A5246", "lisse");
  // l'enseigne ANNONCES (allumée sauf quand la cabine est vide et éteinte au présent : faiblement)
  {
    const MA = tr(null, [CABINE.x0 - 0.25, CABINE.y + CABINE.h + 1.0, (CABINE.z0 + CABINE.z1) / 2], [0, -PI / 2, 0]);
    pq(L, [0, 0, 0.03], [5.0, 1.0], texEnseigneAnnonces(), { M: MA, lum: Math.round((0.55 + 0.75 * Math.max(lp, per === "present" ? 0.5 : 0)) * 10) / 10 });
  }
  // ---- avions
  for (const a of avions(d, T)) avion(L, a, T);
  // ---- la valise laissée à la porte 7 (S7–S8)
  if (T >= e.pleure && T < cut(d, 8, 0) && per !== "passe") {
    const M = tr(null, VALISE_P7, [0, 0.3, 0]);
    bx(L, [0, 0.55, 0], [0.58, 0.9, 0.36], "#8C939C", "lisse", undefined, M);
    for (const x of [-0.14, 0.14]) bx(L, [x, 1.16, -0.13], [0.04, 0.42, 0.04], "#B8BEC6", "metal", undefined, M);
    bx(L, [0, 1.38, -0.13], [0.36, 0.06, 0.07], "#1E1E22", "lisse", undefined, M);
  }
  // ---- l'enfant disparaît : poussière de lumière là où il était
  const t0 = cut(d, 8, 0);
  if (T >= t0 - 0.05 && T < e.disparu + 1.0) {
    const k = 1 - Math.max(0, (T - t0) / (e.disparu + 1.0 - t0));
    const m = mainDansMain(d, t0 - 0.05);
    const base: V3 = [m.p[0], 0, m.p[2] + ECART_MAIN];
    for (let i = 0; i < 26; i++) {
      const u = T - t0 + alea(i) * 0.6;
      const p: V3 = [base[0] + (alea(i + 3) - 0.5) * 0.9, 0.3 + alea(i + 7) * 1.6 + u * 0.7, base[2] + (alea(i + 11) - 0.5) * 0.7];
      face(L, p, 0.18 + 0.12 * alea(i + 5), cam, texHalo(), 1.6 * k * (0.5 + 0.5 * Math.sin(T * 9 + i)));
    }
  }
  return L;
}
const texEnseigneAnnonces = () => texEnseigne("ANNONCES", "#0C1A3A", "#FFC93A", 1024, 205);
