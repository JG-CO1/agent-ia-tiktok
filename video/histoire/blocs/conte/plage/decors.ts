/**
 * « Dans ma ville, il est interdit de tourner le dos à la mer » (plage) — décors, en listes de boîtes et de plaques (cf. objets.tsx).
 * Fixes (construits une fois) : la VILLE (maisons pastel dont toutes les fenêtres regardent la mer, toits, boutiques et stores), la PROMENADE (dalles,
 * garde-corps, réverbères, bancs tournés vers la mer, kiosque à glaces, panneau de la règle), l'ESCALIER vers la plage, les CABANES rayées (fenêtres
 * côté vagues uniquement, dos aveugles), les ROCHERS noirs, la DUNE avec ses herbes et la vieille CABANE (fenêtre et porte ouvertes, côté mer).
 * Mobiles (chaque image) : le bateau de pêche dans la tempête, la crête d'écume et les gouttes des vagues suspendues, la pluie, les lampes.
 * Aucun logo, aucune marque, aucun texte hors « GLACES » et le panneau de la règle.
 */
import { CAB, CABANE, CABANES, ESCALIER, GEANTES, KIOSQUE, PANNEAU, RUE, Y_PROM, Z_CAB_AV, Z_FACADE, Z_FOND, Z_MUR, Z_PROM1, creteGeante, sol, ySable, yDune, type EtatMer } from "./monde";
import { bx, cy, liste, pq, type Liste } from "./objets";
import { PI, alea, tr, type V3 } from "./poses";
import { RATIO_GLACES, RATIO_PANNEAU, texGlaces, texPanneau } from "./toile";

const PASTELS = ["#F4EEE2", "#F2DDA4", "#BFD8E8", "#F2C6BA", "#E6E2D2", "#CFE3D0", "#F0D2A0", "#D8CCE6", "#FAF6EC", "#E8B8A0"];
const TOITS = ["#5A6270", "#B4583A", "#6A5A52", "#4E5A6A", "#A8644A"];
const STORES = [
  ["#2E6AA8", "#F4F2EC"],
  ["#C8343A", "#F4F2EC"],
  ["#2E8A6A", "#F4F2EC"],
  ["#E8A23A", "#F4F2EC"],
];

// ================================================================== La ville
/** Une maison : façade côté mer en z0 (fenêtres), profondeur jusqu'à z1. */
function maison(L: Liste, x0: number, x1: number, z0: number, z1: number, etages: number, i: number, sansFenetres = false): void {
  const l = x1 - x0;
  const cx = (x0 + x1) / 2;
  const H = etages * 3 + 0.6;
  const y0 = Y_PROM;
  const mur = PASTELS[i % PASTELS.length];
  bx(L, [cx, y0 + H / 2, (z0 + z1) / 2], [l, H, z1 - z0], mur);
  // corniche
  bx(L, [cx, y0 + H + 0.08, z0 + 0.05], [l + 0.2, 0.16, 0.4], "#F8F6F0");
  // toit à deux pans (faîte parallèle à la façade)
  const toit = TOITS[(i * 3) % TOITS.length];
  const p = (z1 - z0) / 2;
  const pente = 0.55;
  const lr = p / Math.cos(pente) + 0.3;
  bx(L, [cx, y0 + H + Math.tan(pente) * p * 0.5, z0 + p * 0.5 - 0.05], [l + 0.3, 0.22, lr], toit, "mat", [-pente, 0, 0]);
  bx(L, [cx, y0 + H + Math.tan(pente) * p * 0.5, z1 - p * 0.5 + 0.05], [l + 0.3, 0.22, lr], toit, "mat", [pente, 0, 0]);
  // cheminée
  if (i % 3 === 0) bx(L, [x0 + l * 0.75, y0 + H + 1.6, z0 + p * 0.8], [0.6, 1.6, 0.6], "#B86A4A");
  if (sansFenetres) return;
  // rez-de-chaussée : boutique ou porte, store rayé
  const st = STORES[i % STORES.length];
  if (i % 2 === 0) {
    bx(L, [cx, y0 + 1.2, z0 - 0.04], [l * 0.7, 2.0, 0.1], "#2A3440", "lisse");
    const n = Math.max(4, Math.round(l * 1.6));
    for (let k = 0; k < n; k++) bx(L, [x0 + l * 0.12 + ((k + 0.5) * l * 0.76) / n, y0 + 2.55, z0 - 0.55], [(l * 0.76) / n, 0.08, 1.1], st[k % 2], "mat", [0.45, 0, 0]);
  } else {
    bx(L, [cx - l * 0.2, y0 + 1.1, z0 - 0.04], [1.0, 2.2, 0.1], "#5A3A2A", "lisse");
    bx(L, [cx + l * 0.18, y0 + 1.5, z0 - 0.04], [1.1, 1.2, 0.08], "#26303C", "lisse");
    bx(L, [cx + l * 0.18, y0 + 1.5, z0 - 0.07], [1.25, 1.35, 0.04], "#F8F6F0");
  }
  // fenêtres des étages (toutes côté mer)
  const nf = Math.max(1, Math.floor(l / 2.1));
  for (let e = 1; e < etages; e++)
    for (let k = 0; k < nf; k++) {
      const fx = x0 + ((k + 0.5) * l) / nf;
      const fy = y0 + e * 3 + 1.4;
      bx(L, [fx, fy, z0 - 0.03], [1.0, 1.4, 0.08], "#F8F6F0");
      bx(L, [fx, fy, z0 - 0.06], [0.82, 1.22, 0.06], "#2A3A4E", "lisse");
      bx(L, [fx, fy, z0 - 0.1], [0.06, 1.22, 0.04], "#F8F6F0");
      // volets
      const vol = alea(i * 31 + e * 7 + k) < 0.5 ? "#3E6E9A" : "#5E8A5A";
      bx(L, [fx - 0.72, fy, z0 - 0.06], [0.4, 1.4, 0.06], vol);
      bx(L, [fx + 0.72, fy, z0 - 0.06], [0.4, 1.4, 0.06], vol);
      // balconnet
      if ((e + k + i) % 3 === 0) bx(L, [fx, fy - 0.78, z0 - 0.3], [1.3, 0.1, 0.55], "#E8E4DA");
    }
}
/** Fenêtres allumées (le soir) : même grille que `maison`, sélection pseudo-aléatoire. */
function fenetresSoir(L: Liste, x0: number, x1: number, z0: number, etages: number, i: number): void {
  const l = x1 - x0;
  const nf = Math.max(1, Math.floor(l / 2.1));
  for (let e = 1; e < etages; e++)
    for (let k = 0; k < nf; k++) {
      if (alea(i * 13 + e * 5 + k * 3) > 0.42) continue;
      bx(L, [x0 + ((k + 0.5) * l) / nf, Y_PROM + e * 3 + 1.4, z0 - 0.075], [0.8, 1.2, 0.04], "#FFC878", "lum", undefined, null, 1.5);
    }
}
type Maison = { x0: number; x1: number; z0: number; z1: number; et: number; i: number; aveugle?: boolean };
function plan(): Maison[] {
  const M: Maison[] = [];
  let i = 0;
  // front de mer : de −72 à 84, la rue en [−3,2 ; 3,2]
  for (const [a, b] of [[-72, RUE.x0], [RUE.x1, 84]] as Array<[number, number]>) {
    let x = a;
    while (x < b - 2) {
      const l = Math.min(b - x, 5 + alea(i * 7 + 1) * 3.5);
      M.push({ x0: x, x1: x + l, z0: Z_FACADE + (alea(i * 3) - 0.5) * 0.3, z1: Z_FOND, et: 2 + Math.floor(alea(i * 5 + 2) * 2.4), i });
      x += l;
      i++;
    }
  }
  // deuxième rang (plus haut, derrière) — on ne voit que ses toits
  for (let x = -70; x < 82; x += 7.5) {
    if (x > RUE.x0 - 7 && x < RUE.x1) continue;
    M.push({ x0: x, x1: x + 7, z0: Z_FOND + 0.6, z1: Z_FOND + 7.5, et: 3 + Math.floor(alea(i * 9) * 2), i, aveugle: true });
    i++;
  }
  return M;
}
const MAISONS = plan();

/** Dalles de la promenade : plaques de 12 × 7,5 (texture : calepinage clair). */
function dalles(L: Liste): void {
  for (let x = -72; x < 84; x += 12) {
    bx(L, [x + 6, Y_PROM - 0.04, (Z_MUR + Z_FACADE) / 2], [12, 0.08, Z_FACADE - Z_MUR], "#CDBFA6", "mat");
    for (let k = 1; k < 12; k++) bx(L, [x + k, Y_PROM + 0.002, (Z_MUR + Z_FACADE) / 2], [0.03, 0.006, Z_FACADE - Z_MUR], "#AFA28A", "sans");
  }
  for (let z = Z_MUR + 1.5; z < Z_FACADE; z += 1.5) bx(L, [6, Y_PROM + 0.003, z], [156, 0.006, 0.03], "#AFA28A", "sans");
}

/** Escalier de la plage à la promenade. */
function escalier(L: Liste): void {
  const pasZ = (ESCALIER.z1 - ESCALIER.z0) / ESCALIER.n;
  const xc = (ESCALIER.x0 + ESCALIER.x1) / 2;
  const w = ESCALIER.x1 - ESCALIER.x0;
  for (let i = 1; i <= ESCALIER.n; i++) {
    const z = ESCALIER.z0 + (i - 0.5) * pasZ;
    const y = sol(xc, z);
    bx(L, [xc, (y + ySable(z) - 0.4) / 2, z], [w, y - ySable(z) + 0.4, pasZ + 0.01], "#C8BBA2");
  }
  // rampes
  for (const s of [ESCALIER.x0 - 0.15, ESCALIER.x1 + 0.15]) {
    bx(L, [s, (ySable(ESCALIER.z0) + Y_PROM) / 2 + 0.2, (ESCALIER.z0 + ESCALIER.z1) / 2], [0.3, Y_PROM - ySable(ESCALIER.z0) + 0.8, ESCALIER.z1 - ESCALIER.z0], "#BEB098");
    const n = 6;
    for (let k = 0; k <= n; k++) {
      const z = ESCALIER.z0 + ((ESCALIER.z1 - ESCALIER.z0) * k) / n;
      cy(L, [s, sol(xc, z) + 0.55, z], [0.07, 1.1, 0.07], "#F4F2EC", "lisse");
    }
    const y0 = sol(xc, ESCALIER.z0) + 1.1;
    const y1 = Y_PROM + 1.1;
    const lz = ESCALIER.z1 - ESCALIER.z0;
    bx(L, [s, (y0 + y1) / 2, (ESCALIER.z0 + ESCALIER.z1) / 2], [0.1, 0.1, Math.hypot(lz, y1 - y0)], "#F4F2EC", "lisse", [-Math.atan2(y1 - y0, lz), 0, 0]);
  }
}

/** Le mur de la digue, le garde-corps, les réverbères, les bancs. */
function digue(L: Liste): void {
  // mur (face côté plage) — il descend sous le sable
  bx(L, [6, Y_PROM / 2 - 0.4, Z_MUR + 0.5], [156, Y_PROM + 0.8, 1.0], "#B8AC96");
  bx(L, [6, Y_PROM + 0.05, Z_MUR + 0.25], [156, 0.18, 0.7], "#D8CCB4");
  // terre-plein sous les dalles (évite de voir sous la promenade)
  bx(L, [6, Y_PROM / 2 - 0.5, (Z_MUR + Z_FACADE) / 2 + 0.5], [156, Y_PROM + 0.9, Z_FACADE - Z_MUR - 1], "#9A8E78", "sans");
  // garde-corps (ouvert au droit de l'escalier)
  const zr = Z_MUR + 0.3;
  for (const [a, b] of [[-72, ESCALIER.x0], [ESCALIER.x1, 84]] as Array<[number, number]>) {
    for (let x = a; x <= b; x += 1.6) cy(L, [x, Y_PROM + 0.55, zr], [0.08, 1.1, 0.08], "#F4F2EC", "lisse");
    bx(L, [(a + b) / 2, Y_PROM + 1.12, zr], [b - a, 0.1, 0.12], "#F4F2EC", "lisse");
    bx(L, [(a + b) / 2, Y_PROM + 0.6, zr], [b - a, 0.05, 0.05], "#F4F2EC", "lisse");
  }
  // réverbères (têtes dessinées à part : elles s'allument)
  for (let x = -66; x < 84; x += 12) {
    cy(L, [x, Y_PROM + 2.1, zr + 0.25], [0.16, 4.2, 0.16], "#2E3A44", "metal");
    cy(L, [x, Y_PROM + 0.15, zr + 0.25], [0.36, 0.3, 0.36], "#2E3A44", "metal");
    bx(L, [x, Y_PROM + 4.18, zr + 0.45], [0.08, 0.08, 0.5], "#2E3A44", "metal");
  }
  // bancs tournés vers la mer
  for (let x = -60; x < 80; x += 12) {
    if (Math.abs(x - KIOSQUE[0]) < 4 || Math.abs(x - PANNEAU[0]) < 2 || Math.abs(x) < 3) continue;
    const z = Z_MUR + 1.5;
    bx(L, [x, Y_PROM + 0.45, z], [2.2, 0.08, 0.55], "#8A5A36", "lisse");
    bx(L, [x, Y_PROM + 0.85, z + 0.3], [2.2, 0.45, 0.06], "#8A5A36", "lisse", [0.15, 0, 0]);
    for (const s of [-0.95, 0.95]) bx(L, [x + s, Y_PROM + 0.22, z], [0.08, 0.44, 0.5], "#2E3A44", "metal");
  }
}
export const TETES_REVERBERES: V3[] = (() => {
  const v: V3[] = [];
  for (let x = -66; x < 84; x += 12) v.push([x, Y_PROM + 4.05, Z_MUR + 0.75]);
  return v;
})();

/** Kiosque à glaces : le marchand, face à la mer, derrière son bac ; le client attend DERRIÈRE lui. */
function kiosque(L: Liste): void {
  const [x, y, z] = KIOSQUE;
  for (const [dx, dz] of [[-1.6, -1.5], [1.6, -1.5], [-1.6, 1.2], [1.6, 1.2]]) cy(L, [x + dx, y + 1.85, z + dz], [0.12, 3.7, 0.12], "#F4F2EC", "lisse");
  // toit rayé rose et blanc
  for (let k = 0; k < 8; k++) bx(L, [x - 1.75 + (k + 0.5) * (3.5 / 8), y + 3.8, z - 0.15], [3.5 / 8, 0.16, 3.2], k % 2 ? "#F4F2EC" : "#F07AA0", "mat", [0.06, 0, 0]);
  bx(L, [x, y + 4.0, z - 0.15], [3.6, 0.06, 3.3], "#E8E4DA");
  // bac à glaces (côté mer), vitre
  bx(L, [x, y + 0.5, z - 1.25], [3.0, 1.0, 0.9], "#F4F2EC", "lisse");
  bx(L, [x, y + 1.02, z - 1.25], [2.8, 0.05, 0.8], "#BFD8E8", "lisse");
  const parfums = ["#F6B8C8", "#F4E2B0", "#C8E8A8", "#8A5A3A", "#F0F0E8", "#E87A5A"];
  parfums.forEach((c, k) => bx(L, [x - 1.1 + k * 0.44, y + 0.98, z - 1.25], [0.36, 0.06, 0.5], c));
  // enseigne côté mer et côté ville
  pq(L, [x, y + 3.42, z - 1.62], [2.8, 2.8 / RATIO_GLACES], texGlaces(), { r: [0, PI, 0] });
  pq(L, [x, y + 3.42, z + 1.32], [2.8, 2.8 / RATIO_GLACES], texGlaces());
  bx(L, [x, y + 3.42, z - 1.6], [2.9, 0.8, 0.02], "#F4F2EC");
  bx(L, [x, y + 3.42, z + 1.3], [2.9, 0.8, 0.02], "#F4F2EC");
  // grand cornet décoratif sur le toit
  bx(L, [x + 1.3, y + 4.5, z - 0.2], [0.35, 0.8, 0.35], "#C8904A", "mat", [0, 0.78, PI]);
  cy(L, [x + 1.3, y + 5.0, z - 0.2], [0.6, 0.45, 0.6], "#F6B8C8");
}
/** Panneau de la règle (face côté ville : on le lit en regardant la mer). */
function panneau(L: Liste): void {
  const [x, y, z] = PANNEAU;
  cy(L, [x - 0.7, y + 1.2, z], [0.1, 2.4, 0.1], "#2E3A44", "metal");
  cy(L, [x + 0.7, y + 1.2, z], [0.1, 2.4, 0.1], "#2E3A44", "metal");
  bx(L, [x, y + 2.35, z - 0.04], [1.62, 2.02, 0.05], "#2E3A44", "metal");
  pq(L, [x, y + 2.35, z + 0.0], [1.56, 1.56 / RATIO_PANNEAU], texPanneau());
}

/** Les cabanes rayées : fenêtre et porte côté vagues, dos aveugle. */
const RAYURES = ["#2E6AA8", "#D8343A", "#2E8A6A", "#E8A23A", "#6A4AA8", "#E86A8A"];
function cabanes(L: Liste): void {
  for (let i = 0; i < CABANES.n; i++) {
    const x = CABANES.x0 + i * CABANES.pas;
    if (x > 28 && x < 34.5) continue; // l'escalier
    const z = CABANES.z;
    const y = ySable(z);
    const w = 2.3;
    const p = 2.0;
    const h = 2.3;
    const c = RAYURES[i % RAYURES.length];
    // pilotis, plancher
    bx(L, [x, y + 0.15, z], [w + 0.2, 0.3, p + 0.2], "#8A6A4A");
    bx(L, [x, y + 0.3 + h / 2, z], [w, h, p], "#F6F4EE");
    // rayures verticales sur les 4 faces
    const n = 5;
    for (let k = 0; k < n; k++) {
      if (k % 2 === 0) continue;
      const xx = x - w / 2 + (k + 0.5) * (w / n);
      bx(L, [xx, y + 0.3 + h / 2, z - p / 2 - 0.01], [w / n, h, 0.03], c);
      bx(L, [xx, y + 0.3 + h / 2, z + p / 2 + 0.01], [w / n, h, 0.03], c);
    }
    for (const s of [-1, 1]) for (const zz of [-0.5, 0.5]) bx(L, [x + s * (w / 2 + 0.01), y + 0.3 + h / 2, z + zz * (p / 2.2)], [0.03, h, p / 5], c);
    // toit
    bx(L, [x, y + 0.3 + h + 0.28, z - p * 0.25], [w + 0.4, 0.12, p * 0.62], c, "mat", [-0.45, 0, 0]);
    bx(L, [x, y + 0.3 + h + 0.28, z + p * 0.25], [w + 0.4, 0.12, p * 0.62], c, "mat", [0.45, 0, 0]);
    // côté mer (−z) : porte et petite fenêtre
    bx(L, [x - 0.45, y + 0.3 + 0.95, z - p / 2 - 0.04], [0.8, 1.9, 0.05], "#F6F4EE", "lisse");
    bx(L, [x - 0.45, y + 0.3 + 1.05, z - p / 2 - 0.07], [0.04, 0.04, 0.04], "#C8A040", "metal");
    bx(L, [x + 0.6, y + 0.3 + 1.45, z - p / 2 - 0.04], [0.7, 0.6, 0.05], "#F6F4EE");
    bx(L, [x + 0.6, y + 0.3 + 1.45, z - p / 2 - 0.06], [0.56, 0.46, 0.04], "#2A3A4E", "lisse");
    // marche
    bx(L, [x - 0.45, y + 0.1, z - p / 2 - 0.35], [0.9, 0.2, 0.5], "#8A6A4A");
  }
}

/** Les rochers noirs (à l'ouest), dont le rocher de la mère. */
function rochers(L: Liste): void {
  const noir = ["#1E1E22", "#26262C", "#18181C", "#2C2A2E"];
  let n = 0;
  for (let x = -76; x < -40; x += 2.3) {
    for (let z = -16; z < 9; z += 2.4) {
      n++;
      const bord = (x + 40) / -36; // 0 près de la plage → 1 au pied de la falaise
      const r = alea(n * 7 + 3);
      if (r < 0.25 && bord < 0.3) continue;
      const h = (0.6 + 2.6 * r) * (0.5 + bord) + (z > 4 ? -0.6 : 0);
      if (h < 0.3) continue;
      const s = 1.8 + 1.6 * alea(n * 11);
      bx(L, [x + (alea(n) - 0.5) * 1.2, ySable(z) + h / 2 - 0.4, z + (alea(n + 9) - 0.5) * 1.2], [s, h + 0.8, s * (0.8 + 0.5 * alea(n + 3))], noir[n % 4], n % 3 ? "mat" : "lisse", [(alea(n + 5) - 0.5) * 0.3, alea(n + 6) * PI, (alea(n + 7) - 0.5) * 0.3]);
    }
  }
  // la falaise, derrière
  for (let k = 0; k < 9; k++) {
    const z = -26 + k * 5.5;
    const h = 4 + 3.5 * alea(k * 5 + 1);
    bx(L, [-88 - 6 * alea(k), h / 2 - 0.5, z], [18 + 6 * alea(k + 2), h, 6.5], k % 2 ? "#3A3530" : "#433C34", "mat", [0, (alea(k + 3) - 0.5) * 0.4, 0]);
    bx(L, [-96, h + 1.5, z], [14, 4, 6.5], "#4A4A30", "mat");
  }
  // le rocher de la mère : assise plate (dessus à 2,3), marchepied devant (1,75)
  bx(L, [-44, 2.3 - 1.2, -2.95], [1.7, 2.4, 1.5], "#202024", "lisse", [0, 0.12, 0]);
  bx(L, [-44.1, 1.75 - 1.1, -4.2], [1.9, 2.2, 1.2], "#1A1A1E", "mat", [0, -0.2, 0]);
  bx(L, [-45.8, 1.5, -2.2], [2.2, 3.6, 2.4], "#26262C", "mat", [0.1, 0.5, 0.05]);
  bx(L, [-42.2, 0.6, -1.5], [1.8, 2.0, 1.8], "#1E1E22", "mat", [0, 0.8, 0.1]);
}

/** Ville, promenade, plage : liste fixe. */
let villeL: Liste | null = null;
export function ville(): Liste {
  if (villeL) return villeL;
  const L = liste();
  for (const m of MAISONS) maison(L, m.x0, m.x1, m.z0, m.z1, m.et, m.i, m.aveugle);
  // façades de la rue (côtés)
  for (const s of [-1, 1]) {
    const x = s > 0 ? RUE.x1 + 0.1 : RUE.x0 - 0.1;
    for (let z = Z_FACADE + 1; z < Z_FOND; z += 2.6) {
      bx(L, [x - s * 0.05, Y_PROM + 4.4, z], [0.08, 1.4, 1.0], "#2A3A4E", "lisse");
      bx(L, [x - s * 0.03, Y_PROM + 4.4, z], [0.06, 1.6, 1.2], "#F8F6F0");
    }
  }
  // pavés de la rue
  bx(L, [0, Y_PROM - 0.03, (Z_FACADE + RUE.z1) / 2], [RUE.x1 - RUE.x0, 0.08, RUE.z1 - Z_FACADE + 2], "#9A9084");
  dalles(L);
  digue(L);
  escalier(L);
  kiosque(L);
  panneau(L);
  cabanes(L);
  rochers(L);
  villeL = L;
  return L;
}
let soirL: Liste | null = null;
/** Fenêtres allumées de la ville (soir, nuit). */
export function villeSoir(): Liste {
  if (soirL) return soirL;
  const L = liste();
  for (const m of MAISONS) if (!m.aveugle) fenetresSoir(L, m.x0, m.x1, m.z0, m.et, m.i);
  soirL = L;
  return L;
}

// ================================================================== La dune et la cabane
let duneL: Liste | null = null;
export function dune(): Liste {
  if (duneL) return duneL;
  const L = liste();
  // touffes d'oyats
  let n = 0;
  for (let z = 40; z < 92; z += 1.6)
    for (let x = -60; x < 60; x += 1.9) {
      n++;
      if (alea(n * 3 + 1) < 0.55) continue;
      const xx = x + (alea(n) - 0.5) * 1.6;
      const zz = z + (alea(n + 5) - 0.5) * 1.4;
      if (Math.abs(xx) < 3.2 && zz < 47) continue;
      if (Math.abs(xx - CABANE[0]) < 4 && Math.abs(zz - CABANE[2]) < 3.5) continue;
      const y = yDune(xx, zz);
      const v = alea(n + 11);
      for (let k = 0; k < 3; k++) bx(L, [xx + (k - 1) * 0.12, y + 0.3, zz], [0.05, 0.75 + 0.3 * v, 0.05], v < 0.5 ? "#9AA45A" : "#B8B070", "mat", [0, k * 0.7, (k - 1) * 0.35]);
    }
  // sentier (planches posées sur le sable, de la rue à la cabane)
  for (let z = 41; z < Z_CAB_AV - 0.4; z += 0.9) {
    const x = 0.6 * Math.sin(z * 0.15);
    const y = yDune(x, z);
    const yn = yDune(x, z + 0.9);
    bx(L, [x, y + 0.05, z], [1.1, 0.06, 0.28], "#8A7458", "mat", [-Math.atan2(yn - y, 0.9), 0, 0]);
  }
  // la cabane (vieux bois gris, tôle), fenêtre et porte côté mer
  const [cx, cyy, cz] = CABANE;
  const { l, p, h, fen, porte } = CAB;
  const bois = "#7A6A58";
  const boisF = "#5E5244";
  bx(L, [cx, cyy - 0.6, cz], [l + 0.4, 1.2, p + 0.4], "#5A4A3A"); // soubassement
  bx(L, [cx, cyy + h / 2, cz + p / 2 - 0.08], [l, h, 0.16], bois); // fond
  for (const s of [-1, 1]) bx(L, [cx + (s * l) / 2 - s * 0.08, cyy + h / 2, cz], [0.16, h, p], bois); // côtés
  // façade côté mer, percée : fenêtre [fen.x ± l/2, fen.y → fen.y + h], porte [porte.x ± l/2, 0 → h]
  const zf = Z_CAB_AV + 0.08;
  const xg = cx - l / 2;
  const xd = cx + l / 2;
  const fx0 = cx + fen.x - fen.l / 2;
  const fx1 = cx + fen.x + fen.l / 2;
  const px0 = cx + porte.x - porte.l / 2;
  const px1 = cx + porte.x + porte.l / 2;
  const mur = (a: number, b: number, y0: number, y1: number) => bx(L, [(a + b) / 2, cyy + (y0 + y1) / 2, zf], [b - a, y1 - y0, 0.16], bois);
  mur(xg, fx0, 0, h);
  mur(fx0, fx1, 0, fen.y);
  mur(fx0, fx1, fen.y + fen.h, h);
  mur(fx1, px0, 0, h);
  mur(px0, px1, porte.h, h);
  mur(px1, xd, 0, h);
  // planches (joints) et cadre de fenêtre
  for (let x = xg + 0.35; x < xd; x += 0.35) {
    if (x > fx0 - 0.02 && x < fx1 + 0.02) {
      bx(L, [x, cyy + fen.y / 2, zf - 0.09], [0.03, fen.y, 0.02], boisF, "sans");
      bx(L, [x, cyy + (fen.y + fen.h + h) / 2, zf - 0.09], [0.03, h - fen.y - fen.h, 0.02], boisF, "sans");
    } else if (x > px0 - 0.02 && x < px1 + 0.02) bx(L, [x, cyy + (porte.h + h) / 2, zf - 0.09], [0.03, h - porte.h, 0.02], boisF, "sans");
    else bx(L, [x, cyy + h / 2, zf - 0.09], [0.03, h, 0.02], boisF, "sans");
  }
  bx(L, [cx + fen.x, cyy + fen.y - 0.05, zf - 0.1], [fen.l + 0.2, 0.1, 0.25], "#E8E0D0");
  bx(L, [cx + fen.x, cyy + fen.y + fen.h + 0.05, zf - 0.08], [fen.l + 0.2, 0.1, 0.12], "#E8E0D0");
  for (const s of [-1, 1]) bx(L, [cx + fen.x + (s * (fen.l + 0.1)) / 2, cyy + fen.y + fen.h / 2, zf - 0.08], [0.1, fen.h + 0.2, 0.12], "#E8E0D0");
  // porte ouverte vers l'intérieur
  bx(L, [px0 + 0.05, cyy + porte.h / 2, zf + 0.5], [0.06, porte.h, 0.95], boisF, "mat", [0, 0.2, 0]);
  // plancher, toit de tôle
  bx(L, [cx, cyy + 0.04, cz], [l, 0.08, p], "#4A3E32");
  bx(L, [cx, cyy + h + 0.32, cz], [l + 0.7, 0.12, p + 0.8], "#5A5E62", "metal", [0.12, 0, 0]);
  // intérieur : table, chaise, filets de pêche au mur
  bx(L, [cx - 0.9, cyy + 0.75, cz + 0.6], [1.0, 0.06, 0.7], boisF);
  bx(L, [cx + 1.2, cyy + 1.6, cz + p / 2 - 0.2], [1.2, 1.0, 0.04], "#6A7A5A");
  duneL = L;
  return L;
}

// ================================================================== Le bateau (souvenir, S3)
export function bateauListe(L: Liste, b: { p: V3; ry: number; tangage: number; roulis: number }): void {
  const M = tr(null, b.p, [b.tangage, b.ry, b.roulis], 1, "YXZ");
  const coque = "#B8322E";
  bx(L, [0, -0.35, 0], [2.6, 1.0, 6.4], coque, "lisse", undefined, M);
  bx(L, [0, -0.35, 3.6], [1.8, 1.0, 1.2], coque, "lisse", [0, PI / 4, 0], M);
  bx(L, [0, 0.12, 0], [2.7, 0.12, 6.5], "#F4F2EC", "lisse", undefined, M);
  bx(L, [0, -0.88, 0], [2.4, 0.1, 6.2], "#2A2A30", "mat", undefined, M);
  // timonerie
  bx(L, [0, 0.95, -1.2], [1.8, 1.5, 1.8], "#F4F2EC", "lisse", undefined, M);
  bx(L, [0, 1.25, -0.28], [1.5, 0.55, 0.06], "#2A3A4E", "lisse", undefined, M);
  bx(L, [0, 1.75, -1.2], [2.0, 0.1, 2.0], "#2E6AA8", "lisse", undefined, M);
  // mât, feu de mât
  cy(L, [0, 2.8, -0.2], [0.1, 3.6, 0.1], "#D8D4CC", "metal", undefined, M);
  bx(L, [0, 4.55, -0.2], [0.14, 0.14, 0.14], "#FFE8B0", "lum", undefined, M, 3.2);
  bx(L, [0, 2.4, 1.2], [0.06, 0.06, 2.8], "#D8D4CC", "metal", [0.5, 0, 0], M);
  // caisses, bouée
  bx(L, [0.6, 0.38, 1.6], [0.6, 0.4, 0.6], "#3E6E9A", "mat", undefined, M);
  cy(L, [-1.2, 0.6, 1.2], [0.55, 0.12, 0.55], "#E8602A", "mat", [0, 0, PI / 2], M);
}

// ================================================================== Effets mobiles
/** Crête d'écume des vagues suspendues et gouttes figées en l'air (qui retombent en S8). `chute` = s depuis « retombent » (≤ 0 avant). */
export function ecumeSuspendue(L: Liste, s: EtatMer, chute: number, cx: number): void {
  if (s.geant < 0.02) return;
  const g0 = GEANTES;
  g0.forEach((g, j) => {
    const pas = j === 0 ? 0.7 : 1.4;
    for (let x = cx - 70; x < cx + 70; x += pas) {
      const c = creteGeante(g, x, s);
      if (c[1] < 0.4) continue;
      const n = Math.round(x * 10) + j * 977;
      const k = s.geant;
      // lèvre qui s'enroule vers la plage (+z)
      bx(L, [x, c[1] - 0.05, c[2] + 0.15], [pas * 1.05, 0.32 * k, 0.55], "#F2F6F4", "mat");
      bx(L, [x, c[1] - 0.32 * k, c[2] + 0.58], [pas * 1.02, 0.36 * k, 0.4], "#DCEDEC", "mat", [0.5, 0, 0]);
      bx(L, [x, c[1] - 0.75 * k, c[2] + 0.75], [pas, 0.5 * k, 0.22], "#9ACFCF", "lisse", [0.25, 0, 0]);
      // gouttes suspendues au-dessus de la crête
      if (j < 2) {
        for (let q = 0; q < (j === 0 ? 3 : 1); q++) {
          const a = alea(n * 3 + q);
          const b = alea(n * 7 + q + 1);
          const h0 = c[1] + 0.15 + 1.4 * a * a * k;
          const t = Math.max(0, chute - 0.25 * b);
          const y = h0 - 4.9 * t * t;
          if (y < c[1] - 1.2 * k - 0.4) continue;
          const sc = 0.06 + 0.09 * b;
          bx(L, [x + (b - 0.5) * pas, y, c[2] + 0.2 + 1.1 * a + 0.8 * t], [sc, sc, sc], "#EEF8FA", "lisse");
        }
      }
    }
  });
}
/** Pluie : traits clairs autour de la caméra, qui tombent (inclinés par le vent). */
export function pluie(L: Liste, cam: V3, T: number, k: number): void {
  if (k < 0.02) return;
  const n = Math.round(520 * k);
  for (let i = 0; i < n; i++) {
    const r = 3 + 26 * alea(i * 3 + 1);
    const a = alea(i * 5 + 2) * 2 * PI;
    const v = 18 + 6 * alea(i + 7);
    const y = cam[1] + 12 - (((T * v + alea(i * 11) * 30) % 30) + 30) % 30;
    bx(L, [cam[0] + Math.cos(a) * r, y, cam[2] + Math.sin(a) * r], [0.018, 0.7, 0.018], "#C4D4E4", "lum", [0.18, 0, 0.1], null, 0.55);
  }
}
/** Écume de bord : la frange blanche qui court sur le sable (rendue par la mer elle-même) — ici, les reflets de soleil sur l'eau (paillettes). */
export function paillettes(L: Liste, cam: V3, sol_: V3, T: number, force: number, hauteur: (x: number, z: number) => number): void {
  if (force < 0.05) return;
  // le long de la ligne caméra → soleil, sur l'eau
  const dx = sol_[0];
  const dz = sol_[2];
  const n = Math.hypot(dx, dz);
  for (let i = 0; i < 140; i++) {
    const u = 15 + 260 * Math.pow(alea(i * 3 + 1), 1.6);
    const lat = (alea(i * 7 + 2) - 0.5) * (2 + u * 0.12);
    const x = cam[0] + (dx / n) * u - (dz / n) * lat;
    const z = cam[2] + (dz / n) * u + (dx / n) * lat;
    if (z > -2) continue;
    const sc = 0.12 + u * 0.012;
    const cl = 0.5 + 0.5 * Math.sin(T * (5 + 7 * alea(i)) + i * 2.1);
    if (cl < 0.35) continue;
    bx(L, [x, hauteur(x, z) + 0.06, z], [sc * 2.2, 0.02, sc * 0.5], "#FFE6B8", "lum", undefined, null, force * 2.2 * cl);
  }
}
export { sol };
