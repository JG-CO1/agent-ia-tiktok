/**
 * « Règle n°12 » (ombres) — le décor : une ville ORIGINALE de canaux en briques (listes de boîtes, cylindres, sphères et plaques, cf. objets.tsx).
 * Maisons étroites en briques de six teintes, toits pointus d'ardoise (faîtage parallèle au quai), pignons à redents sur une maison sur deux,
 * volets turquoise, corniches claires ; le canal (eau vert sombre, murs de quai en briques, margelles de pierre), le pont plat à arche,
 * les quais et la place pavés, le CADRAN SOLAIRE géant (gnomon de cuivre), les réverbères à globe, les piquets à anneau où l'on attache son
 * ombre, le panneau « RÈGLE N°12 », la MERCERIE à grande vitrine éclairée, la maison de la famille (porte turquoise, lanterne), la charrette
 * de la fleuriste, des barques amarrées ; la CHAMBRE du souvenir (berceau, lampe suspendue, fenêtre de nuit), à part.
 * Ce qui s'anime (fonction de l'image) : fenêtres allumées, globes des réverbères, lanterne, guirlandes de la fête, panneau « RÈGLE N°13 ».
 */
import { BERCEAU, CADRAN, CANAL, CH, CHARRETTE, EAU_Y, FAMILLE, H_REV, LAMPE_CH, LANTERNE, MAISONS, MERCERIE, MURS, PANNEAU12, PANNEAU13, PIQUETS, PLACE, PONT, PORTE, QUAI, REVERBERES, RY_PANNEAU12, RY_PANNEAU13, R_CADRAN, VITRINE, type Maison } from "./monde";
import { E, guirlande, lampes, partFenetres, phase, type DonneesO } from "./histoire";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "./objets";
import { PI, alea, tr, type M4, type V3 } from "./poses";
import { RATIO_MERCERIE, RATIO_R12, RATIO_R13, texBrique, texCadranSolaire, texEau, texHalo, texMercerie, texPave, texRegle12, texRegle13 } from "./toile";

const FER = "#23302E";
const PIERRE = "#C9BCA6";
const CORNICHE = "#EDE2CC";

// ================================================================== Fenêtres (allumées / éteintes selon l'heure)
type Fen = { M: M4; lp: V3; l: number; h: number; i: number };
const FEN: Fen[] = [];

/** Toit à deux pans d'ardoise, faîtage parallèle à la façade (repère local de la maison : façade en z = 0, corps vers -z). */
function toit(L: ListeO, M: M4, m: Maison, g: number): void {
  const { w, p, h } = m;
  const R = 0.45 * p;
  const th = Math.atan2(R, p / 2);
  const lg = Math.hypot(R, p / 2) + 0.35;
  const n: V3 = [0, Math.cos(th), Math.sin(th)];
  // pan avant (vers le quai) et pan arrière ; le dessus des pans est exactement le plan du toit
  bx(L, [0, h + R / 2 - n[1] * 0.1, -p / 4 - n[2] * 0.1], [w + 0.3, 0.2, lg], m.toit, "lisse", [th, 0, 0], M);
  bx(L, [0, h + R / 2 - n[1] * 0.1, -0.75 * p + n[2] * 0.1], [w + 0.3, 0.2, lg], m.toit, "lisse", [-th, 0, 0], M);
  // pignons pleins (losange écrasé : sa moitié haute remplit le triangle sous les pans)
  const Pg = tr(M, [0, h, -p / 2], undefined, [1, (R / (p / 2)) * 0.97, 0.97]);
  bx(L, [0, 0, 0], [w - 0.04, p / Math.SQRT2, p / Math.SQRT2], MURS[m.mur], "mat", [PI / 4, 0, 0], Pg);
  // faîtière et cheminée
  bx(L, [0, h + R + 0.02, -p / 2], [w + 0.34, 0.16, 0.3], "#2A3038", "lisse", undefined, M);
  if (alea(g * 4.1) > 0.35) {
    const cx = (alea(g) > 0.5 ? 1 : -1) * w * 0.3;
    bx(L, [cx, h + R * 0.9, -p * 0.62], [0.7, 2.0, 0.7], "#8E3A28", "mat", undefined, M);
    bx(L, [cx, h + R * 0.9 + 1.05, -p * 0.62], [0.86, 0.14, 0.86], PIERRE, "mat", undefined, M);
  }
}
/** Une maison (repère : centre bas de la façade, +z local = devant). */
function maison(L: ListeO, m: Maison, g: number): void {
  const M = tr(null, [m.cx, 0, m.cz], [0, m.ry, 0]);
  const { w, p, h } = m;
  bx(L, [0, (h - 0.5) / 2, -p / 2], [w, h + 0.5, p], MURS[m.mur], "mat", undefined, M);
  // façade en briques (plaque 0,02 devant le corps)
  pq(L, [0, h / 2, 0.02], [w, h], texBrique(m.mur, [Math.max(1, Math.round(w / 2.4)), Math.max(1, Math.round(h / 3))]), { M, rug: 0.92 });
  // soubassement de pierre, corniche
  bx(L, [0, 0.35, 0.06], [w + 0.02, 0.7, 0.1], PIERRE, "mat", undefined, M);
  bx(L, [0, h - 0.12, 0.12], [w + 0.12, 0.24, 0.24], CORNICHE, "lisse", undefined, M);
  toit(L, M, m, g);
  // pignon à redents en façade (une maison sur deux ; jamais devant la course de l'ombre sur les toits du quai nord)
  const surCourse = m.ry === 0 && m.cx > -24 && m.cx < -4;
  if (m.detail && !surCourse && g % 2 === 0) {
    const R = 0.45 * p;
    for (let k = 0; k < 3; k++) {
      const ww = w * (0.86 - k * 0.27);
      bx(L, [0, h + 0.4 + k * 0.8, -0.12], [ww, 0.8 + 0.02 * k, 0.3], MURS[m.mur], "mat", undefined, M);
      bx(L, [0, h + 0.82 + k * 0.8, -0.12], [ww + 0.1, 0.08, 0.36], CORNICHE, "lisse", undefined, M);
    }
    bx(L, [0, h + Math.min(R, 2.4) + 0.5, -0.12], [0.5, 0.5, 0.3], CORNICHE, "lisse", undefined, M);
  }
  const cols = Math.max(1, Math.floor((w - 0.3) / 1.7));
  const pas = w / cols;
  const porteCol = Math.floor(alea(g * 2.3) * cols);
  for (let f = 0; ; f++) {
    const y = 1.6 + f * 2.5;
    if (y + 1.0 > h - 0.5) break;
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + pas * (c + 0.5);
      if (f === 0 && m.special) continue;
      if (f === 0 && c === porteCol && m.detail) {
        bx(L, [x, 1.15, 0.07], [1.0, 2.3, 0.1], m.volet, "lisse", undefined, M);
        bx(L, [x, 2.4, 0.1], [1.2, 0.14, 0.16], CORNICHE, "lisse", undefined, M);
        sp(L, [x + 0.32, 1.15, 0.14], [0.08, 0.08, 0.08], "#D8B04A", "metal", undefined, M);
        continue;
      }
      FEN.push({ M, lp: [x, y, 0.05], l: 0.82, h: 1.3, i: FEN.length });
      bx(L, [x, y + 0.72, 0.1], [1.04, 0.14, 0.16], CORNICHE, "mat", undefined, M);
      bx(L, [x, y - 0.71, 0.12], [1.04, 0.1, 0.22], CORNICHE, "mat", undefined, M);
      if (m.detail) {
        bx(L, [x, y, 0.1], [0.05, 1.3, 0.05], "#F4F0E8", "mat", undefined, M);
        for (const s of [-1, 1]) bx(L, [x + s * 0.64, y, 0.09], [0.42, 1.34, 0.06], m.volet, "mat", undefined, M);
      }
    }
  }
}
/** La mercerie : grande vitrine éclairée (fond chaud uni, pour que l'ombre s'y découpe), enseigne, bobines et rubans en bas de vitrine. */
function mercerie(L: ListeO): void {
  const { x, z, y0, y1, l } = VITRINE;
  const zf = -QUAI;
  // encadrement de bois turquoise sombre
  bx(L, [x, (y0 + y1) / 2, zf + 0.06], [l + 0.5, y1 - y0 + 0.5, 0.1], "#1C4A4C", "lisse");
  // fond de vitrine (sa couleur est donnée par `anime` : chaude et lumineuse)
  bx(L, [x, y0 - 0.2, z + 0.02], [l + 0.5, 0.4, 0.5], "#1C4A4C", "lisse");
  bx(L, [x, y1 + 0.18, z + 0.02], [l + 0.5, 0.36, 0.4], "#1C4A4C", "lisse");
  for (const s of [-1, 1]) bx(L, [x + s * (l / 2 + 0.17), (y0 + y1) / 2, z + 0.02], [0.3, y1 - y0 + 0.6, 0.4], "#1C4A4C", "lisse");
  // bobines et rouleaux de tissu, en bas de vitrine
  const cols = ["#E8504A", "#F2C230", "#4F8FC8", "#7FC88A", "#E88AB8", "#F4F0E6"];
  for (let i = 0; i < 9; i++) cy(L, [x - l / 2 + 0.3 + i * 0.35, y0 + 0.18, z - 0.06], [0.24, 0.3, 0.24], cols[i % cols.length], "mat");
  // enseigne
  pq(L, [x, y1 + 0.95, zf + 0.14], [4.4, 4.4 / RATIO_MERCERIE], texMercerie(), { rug: 0.6 });
  // auvent rayé
  for (let i = 0; i < 8; i++) bx(L, [x - 2.1 + i * 0.6 + 0.3, y1 + 1.75, zf + 0.75], [0.6, 0.06, 1.4], i % 2 ? "#F4F0E6" : "#2FA8A0", "mat", [0.35, 0, 0]);
}
/** La maison de la famille : porte turquoise, marche de pierre, lanterne en fer. */
function famille(L: ListeO): void {
  const [px, , pz] = PORTE;
  bx(L, [px, 1.2, pz + 0.07], [1.15, 2.4, 0.12], "#2FB8B0", "lisse");
  bx(L, [px, 2.5, pz + 0.12], [1.4, 0.16, 0.2], CORNICHE, "lisse");
  bx(L, [px, 0.08, pz + 0.5], [1.6, 0.16, 0.8], PIERRE, "mat");
  sp(L, [px + 0.38, 1.2, pz + 0.16], [0.09, 0.09, 0.09], "#D8B04A", "metal");
  // potence et lanterne (le verre est dessiné par `anime`)
  const [lx, ly, lz] = LANTERNE;
  bx(L, [lx, ly + 0.55, pz + 0.28], [0.06, 0.06, 0.56], FER, "metal");
  bx(L, [lx, ly + 0.45, lz], [0.42, 0.06, 0.42], FER, "metal");
  bx(L, [lx, ly - 0.3, lz], [0.42, 0.06, 0.42], FER, "metal");
  // bacs de fleurs de part et d'autre de la porte
  for (const s of [-1, 1]) {
    bx(L, [px + s * 1.2, 0.3, pz + 0.35], [0.7, 0.6, 0.5], "#6A4A30", "mat");
    for (let k = 0; k < 3; k++) sp(L, [px + s * 1.2 - 0.2 + k * 0.2, 0.7, pz + 0.35], [0.24, 0.24, 0.24], ["#FF5A7A", "#FFD24A", "#FFFFFF"][k], "mat");
  }
}
/** Réverbère à globe (le globe est dessiné par `anime`). */
function reverbere(L: ListeO, x: number, z: number): void {
  cy(L, [x, 0.25, z], [0.5, 0.5, 0.5], FER, "metal");
  cy(L, [x, H_REV / 2, z], [0.14, H_REV - 0.2, 0.14], FER, "metal");
  cy(L, [x, H_REV - 0.33, z], [0.34, 0.12, 0.34], FER, "metal");
  cy(L, [x, H_REV + 0.36, z], [0.22, 0.14, 0.22], FER, "metal");
}
export const GLOBES: V3[] = REVERBERES.map(([x, z]) => [x, H_REV, z]);
/** Panneau émaillé sur un poteau : plaque + texture 0,03 devant. */
function panneau(L: ListeO, p: V3, ry: number, w: number, ratio: number, tex: ReturnType<typeof texRegle12>, y = 2.7, lum?: number): void {
  const M = tr(null, p, [0, ry, 0]);
  const h = w / ratio;
  cy(L, [0, (y + h / 2) / 2, -0.12], [0.16, y + h / 2, 0.16], FER, "metal", undefined, M);
  bx(L, [0, y, -0.05], [w + 0.16, h + 0.16, 0.08], "#B8743E", "metal", undefined, M);
  pq(L, [0, y, 0.0], [w, h], tex, { M, rug: 0.4, ...(lum !== undefined ? { lum } : {}) });
}
/** Le cadran solaire géant : socle de pierre, cadran, gnomon de cuivre (son ombre portée est réelle). */
function cadran(L: ListeO): void {
  const [x, , z] = CADRAN;
  cy(L, [x, 0.12, z], [2 * R_CADRAN + 0.6, 0.24, 2 * R_CADRAN + 0.6], PIERRE, "mat");
  cy(L, [x, 0.27, z], [2 * R_CADRAN, 0.06, 2 * R_CADRAN], "#E6D6B6", "mat");
  pq(L, [x, 0.305, z], [2 * R_CADRAN, 2 * R_CADRAN], texCadranSolaire(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.7 });
  // gnomon : lame triangulaire inclinée vers le nord
  const G = tr(null, [x, 0.3, z + 0.6], [0, 0, 0]);
  bx(L, [0, 1.0, -1.0], [0.12, 0.3, 3.0], "#B8743E", "metal", [-0.62, 0, 0], G);
  bx(L, [0, 0.5, -1.6], [0.12, 1.0, 0.16], "#B8743E", "metal", undefined, G);
}
/** Charrette de la fleuriste : plateau, roues, seaux de fleurs. */
function charrette(L: ListeO): void {
  const M = tr(null, CHARRETTE, [0, 0.3, 0]);
  bx(L, [0, 0.95, 0], [2.4, 0.14, 1.3], "#8A5A34", "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [0, 1.2, s * 0.62], [2.4, 0.4, 0.06], "#8A5A34", "mat", undefined, M);
  for (const s of [-1, 1]) cy(L, [0.5, 0.55, s * 0.75], [1.1, 0.08, 1.1], "#5A3A22", "mat", [PI / 2, 0, 0], M);
  bx(L, [-1.6, 0.95, 0], [1.2, 0.08, 0.08], "#5A3A22", "mat", undefined, M);
  const FL = ["#FF5A7A", "#FFD24A", "#E8402E", "#FFFFFF", "#B86DC8", "#FF9A3C"];
  for (let i = 0; i < 6; i++) {
    const px = -0.8 + (i % 3) * 0.8;
    const pz = i < 3 ? -0.3 : 0.3;
    cy(L, [px, 1.25, pz], [0.5, 0.5, 0.5], "#9AA4AC", "metal", undefined, M);
    for (let k = 0; k < 5; k++) sp(L, [px + Math.sin(k * 1.3) * 0.18, 1.6 + 0.06 * (k % 2), pz + Math.cos(k * 1.3) * 0.18], [0.24, 0.24, 0.24], FL[(i + k) % FL.length], "mat", undefined, M);
  }
}
/** Barque amarrée (coque, bancs). */
function barque(L: ListeO, x: number, z: number, ry: number, c: string): void {
  const M = tr(null, [x, EAU_Y, z], [0, ry, 0]);
  bx(L, [0, 0.1, 0], [1.4, 0.5, 4.0], c, "lisse", undefined, M);
  bx(L, [0, 0.3, 0], [1.2, 0.2, 3.8], "#5A3A22", "mat", undefined, M);
  bx(L, [0, 0.42, 2.05], [0.7, 0.4, 0.4], c, "lisse", [0.3, 0, 0], M);
  for (const zz of [-0.9, 0.7]) bx(L, [0, 0.45, zz], [1.3, 0.08, 0.36], "#B8743E", "mat", undefined, M);
}

// ================================================================== La ville (décor fixe)
function ville(): ListeO {
  const L = liste();
  const XA = CANAL.x0;
  const XB = CANAL.x1;
  // sols : au-delà des maisons (terre, à peine sous les quais), quais et place (dessus à -0,02 ; pavés en plaque à 0)
  bx(L, [0, -0.55, -QUAI - 170], [800, 1.0, 340], "#4A3E36", "mat");
  bx(L, [0, -0.55, QUAI + 170], [800, 1.0, 340], "#4A3E36", "mat");
  bx(L, [PLACE.x1 + 170, -0.55, 0], [340, 1.0, 2 * QUAI], "#4A3E36", "mat");
  bx(L, [XA - 170, -0.55, 0], [340, 1.0, 2 * QUAI], "#4A3E36", "mat");
  for (const s of [-1, 1]) {
    const zq = s * (CANAL.z + QUAI) / 2;
    bx(L, [(XA + XB) / 2, -1.27, zq], [XB - XA, 2.5, QUAI - CANAL.z], "#7E3A2A", "mat");
    pq(L, [(XA + XB) / 2, 0, zq], [XB - XA, QUAI - CANAL.z], texPave([Math.round((XB - XA) / 3), 3]), { r: [-PI / 2, 0, 0], rug: 0.85 });
    // margelle de pierre au bord du canal (dépasse un peu sur l'eau)
    bx(L, [(XA + XB) / 2, 0.06, s * (CANAL.z + 0.22)], [XB - XA, 0.16, 0.56], PIERRE, "mat");
    // mur de quai en briques (côté eau)
    pq(L, [(XA + XB) / 2, (EAU_Y + 0) / 2 - 0.1, s * (CANAL.z - 0.02)], [XB - XA, -EAU_Y + 0.2], texBrique(2, [Math.round((XB - XA) / 2.4), 1]), { r: [0, s > 0 ? PI : 0, 0], rug: 0.9 });
  }
  // place
  bx(L, [(PLACE.x1 + XB) / 2, -0.52, 0], [PLACE.x1 - XB + 0.2, 1.0, 2 * QUAI], "#7E3A2A", "mat");
  pq(L, [(PLACE.x1 + XB) / 2, 0, 0], [PLACE.x1 - XB, 2 * QUAI], texPave([10, 8]), { r: [-PI / 2, 0, 0], rug: 0.85 });
  // margelle du bout du canal (côté place)
  bx(L, [XB + 0.22, 0.06, 0], [0.56, 0.16, 2 * CANAL.z], PIERRE, "mat");
  // l'eau : fond sombre, surface en plaque
  bx(L, [(XA + XB) / 2, EAU_Y - 0.55, 0], [XB - XA, 1.0, 2 * CANAL.z + 0.2], "#163236", "mat");
  pq(L, [(XA + XB) / 2, EAU_Y, 0], [XB - XA, 2 * CANAL.z], texEau([Math.round((XB - XA) / 4), 2]), { r: [-PI / 2, 0, 0], rug: 0.18, metal: 0.15 });
  // le pont plat à arche
  const px = PONT.x;
  bx(L, [px, 0.12, 0], [PONT.l, 0.5, 2 * CANAL.z + 1.2], "#9A4A30", "mat");
  pq(L, [px, 0.385, 0], [PONT.l - 0.1, 2 * CANAL.z + 1.1], texPave([1, 3]), { r: [-PI / 2, 0, 0], rug: 0.85 });
  for (const s of [-1, 1]) {
    bx(L, [px + s * (PONT.l / 2 - 0.15), 0.85, 0], [0.3, 1.0, 2 * CANAL.z + 1.2], "#8E3A28", "mat");
    bx(L, [px + s * (PONT.l / 2 - 0.15), 1.4, 0], [0.4, 0.12, 2 * CANAL.z + 1.3], PIERRE, "mat");
    // culées (piles) au pied des quais
    bx(L, [px, (EAU_Y - 0.1) / 2, s * (CANAL.z - 0.55)], [PONT.l, -EAU_Y + 0.2, 1.1], "#8E3A28", "mat");
  }
  // arche : voûte sombre sous le tablier (demi-cylindre d'axe x, à peine plus étroit que le pont)
  cy(L, [px, -0.3, 0], [2 * CANAL.z - 1.6, PONT.l - 0.04, 1.4], "#2E1A16", "mat", [0, 0, PI / 2]);
  for (const s of [-1, 1]) cy(L, [px + s * (PONT.l / 2 - 0.01), -0.32, 0], [2 * CANAL.z - 1.2, 0.04, 1.6], PIERRE, "mat", [0, 0, PI / 2]);
  // maisons
  MAISONS.forEach((m, g) => maison(L, m, g));
  mercerie(L);
  famille(L);
  for (const [x, z] of REVERBERES) reverbere(L, x, z);
  for (const [x, z] of PIQUETS) {
    cy(L, [x, 0.45, z], [0.16, 0.9, 0.16], FER, "metal");
    cy(L, [x, 0.82, z + (z < 0 ? 0.12 : -0.12)], [0.22, 0.04, 0.22], "#B8743E", "metal", [PI / 2, 0, 0]);
  }
  cadran(L);
  charrette(L);
  panneau(L, PANNEAU12, RY_PANNEAU12, 3.6, RATIO_R12, texRegle12());
  barque(L, -72, 3.0, 0.08, "#2F7A8A");
  barque(L, -101, 3.1, -0.06, "#C8562A");
  barque(L, -9.5, 3.2, 0.05, "#3B6AA8");
  // bacs d'arbustes sur la place
  for (const [x, z] of [[4.5, -10.4], [27.0, -10.4], [4.5, 10.4], [27.0, 10.4]] as Array<[number, number]>) {
    bx(L, [x, 0.45, z], [1.2, 0.9, 1.2], "#6A4A30", "mat");
    sp(L, [x, 1.6, z], [1.7, 1.6, 1.7], "#4E8A4A", "mat");
  }
  return L;
}

/** La chambre du souvenir (loin au sud) : plancher, deux murs, fenêtre de nuit, berceau, lampe suspendue, tapis, fauteuil. */
function chambre(): ListeO {
  const L = liste();
  const [x, , z] = CH;
  bx(L, [x, -0.1, z], [9, 0.2, 9], "#8A5A3A", "mat");
  for (let i = 0; i < 9; i++) bx(L, [x - 4 + i, 0.005, z], [0.04, 0.01, 9], "#6A4228", "mat");
  // murs : fond (nord) et gauche (ouest) ; papier peint crème
  bx(L, [x, 2.5, z - 4.4], [9, 5, 0.2], "#E8D6B4", "mat");
  bx(L, [x - 4.4, 2.5, z], [0.2, 5, 9], "#E2CCA8", "mat");
  bx(L, [x, 0.12, z - 4.27], [9, 0.24, 0.06], "#F4EAD6", "mat");
  // fenêtre (nuit bleue, étoiles : dessinée par `anime`) et rideaux
  bx(L, [x + 1.8, 2.6, z - 4.28], [1.9, 2.1, 0.06], "#F4EAD6", "mat");
  for (const s of [-1, 1]) bx(L, [x + 1.8 + s * 1.25, 2.6, z - 4.2], [0.5, 2.6, 0.08], "#C8705A", "mat");
  // berceau en bois (barreaux)
  const [bx0, , bz0] = BERCEAU;
  bx(L, [bx0, 0.6, bz0], [1.3, 0.12, 0.8], "#C89A6A", "mat");
  bx(L, [bx0, 0.7, bz0], [1.16, 0.1, 0.66], "#FFF8EE", "mat");
  for (const s of [-1, 1]) {
    bx(L, [bx0 + s * 0.65, 0.65, bz0], [0.08, 1.3, 0.86], "#C89A6A", "mat");
    for (let k = 0; k < 6; k++) cy(L, [bx0 - 0.5 + k * 0.2, 0.95, bz0 + s * 0.4], [0.04, 0.6, 0.04], "#C89A6A", "mat");
    bx(L, [bx0, 1.25, bz0 + s * 0.4], [1.3, 0.06, 0.06], "#C89A6A", "mat");
  }
  // tapis rond, fauteuil
  cy(L, [x + 0.6, 0.015, z + 0.4], [3.4, 0.02, 3.4], "#B85A4A", "mat");
  const F = tr(null, [x - 3.0, 0, z - 2.6], [0, 0.6, 0]);
  bx(L, [0, 0.45, 0], [1.2, 0.5, 1.1], "#5A7A9A", "mat", undefined, F);
  bx(L, [0, 1.1, -0.45], [1.2, 1.0, 0.25], "#5A7A9A", "mat", undefined, F);
  // lampe suspendue : fil et abat-jour (l'ampoule est dessinée par `anime`)
  const [lx, ly, lz] = LAMPE_CH;
  cy(L, [lx, ly + 0.9, lz], [0.03, 1.5, 0.03], "#2A2A2E", "mat");
  cy(L, [lx, ly + 0.18, lz], [0.9, 0.36, 0.9], "#F2C88A", "mat");
  return L;
}

let cache: ListeO | null = null;
/** Décor fixe (construit une fois). */
export function decor(): ListeO {
  if (!cache) {
    cache = ville();
    const c = chambre();
    for (const x of c.b) cache.b.push(x);
    for (const x of c.c) cache.c.push(x);
    for (const x of c.s) cache.s.push(x);
    for (const x of c.p) cache.p.push(x);
  }
  return cache;
}

// ================================================================== Guirlandes de la fête (scène 4)
type Fil = { a: V3; b: V3; fleche: number };
const FILS: Fil[] = [
  { a: [PLACE.x0 + 1, 6.8, -QUAI + 0.3], b: [PLACE.x1 - 0.3, 6.6, 0], fleche: 1.2 },
  { a: [PLACE.x0 + 1, 6.8, QUAI - 0.3], b: [PLACE.x1 - 0.3, 6.6, 0], fleche: 1.2 },
  { a: [PLACE.x0 + 6, 7.0, -QUAI + 0.3], b: [PLACE.x0 + 6, 7.0, QUAI - 0.3], fleche: 1.5 },
  { a: [CADRAN[0], 7.4, -QUAI + 0.3], b: [CADRAN[0], 7.4, QUAI - 0.3], fleche: 1.6 },
];
const fil = (f: Fil, u: number): V3 => [f.a[0] + (f.b[0] - f.a[0]) * u, f.a[1] + (f.b[1] - f.a[1]) * u - f.fleche * Math.sin(PI * u), f.a[2] + (f.b[2] - f.a[2]) * u];
export const AMPOULES: V3[] = [];
const FANIONS: Array<{ p: V3; ry: number; c: string }> = [];
const SEGS: Array<[V3, V3]> = [];
for (const [j, f] of FILS.entries()) {
  const l = Math.hypot(f.b[0] - f.a[0], f.b[2] - f.a[2]);
  const nb = Math.round(l / 0.8);
  let prev = fil(f, 0);
  for (let k = 1; k <= nb; k++) {
    const q = fil(f, k / nb);
    SEGS.push([prev, q]);
    if (k < nb) {
      if (k % 2) FANIONS.push({ p: [q[0], q[1] - 0.3, q[2]], ry: Math.atan2(f.b[0] - f.a[0], f.b[2] - f.a[2]) + PI / 2, c: ["#E8504A", "#F2C230", "#2FA8A0", "#F4F0E6", "#E88AB8"][(k + j) % 5] });
      else AMPOULES.push([q[0], q[1] - 0.12, q[2]]);
    }
    prev = q;
  }
}

// ================================================================== Ce qui s'anime
const CHAUDES = ["#FFC46A", "#FFD08A", "#FFB85C", "#FFCB78", "#FFDDA0"];
export function anime(d: DonneesO, T: number, fb: boolean, cam: V3): ListeO {
  const L = liste();
  const e = E(d);
  decor();
  const ph = phase(d, T);
  // fenêtres
  const part = fb ? 0.6 : partFenetres(d, T);
  for (const f of FEN) {
    const on = alea(f.i * 1.913 + 7) < part;
    if (on) bx(L, f.lp, [f.l, f.h, 0.06], CHAUDES[f.i % CHAUDES.length], "lum", undefined, f.M, Math.round((1.1 + 0.6 * alea(f.i * 1.7)) * 10) / 10);
    else bx(L, f.lp, [f.l, f.h, 0.06], ph < 1 ? "#6E8EAA" : "#28304A", "lisse", undefined, f.M);
  }
  // vitrine de la mercerie : toujours éclairée (fond chaud uni), plus forte la nuit
  const { x, z, y0, y1, l } = VITRINE;
  bx(L, [x, (y0 + y1) / 2, z - 0.06], [l, y1 - y0, 0.04], "#FFE6B8", "lum", undefined, null, Math.round((ph < 1.6 ? 1.05 : 1.25) * 10) / 10);
  // réverbères : globes (allumés du coucher à la nuit) et halos
  const lk = lampes(d, T);
  GLOBES.forEach((p) => {
    if (lk > 0.05) {
      sp(L, p, [0.62, 0.62, 0.62], "#FFE2A6", "lum", undefined, null, Math.round(2.4 * lk * 10) / 10);
      if (Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 70) halo(L, p, 2.2, 0.32 * lk, cam);
    } else sp(L, p, [0.62, 0.62, 0.62], "#F4F0E6", "lisse");
  });
  // lanterne de la famille
  const [lx, ly, lz] = LANTERNE;
  bx(L, [lx, ly + 0.07, lz], [0.36, 0.7, 0.36], lk > 0.05 ? "#FFD08A" : "#E8E2D6", lk > 0.05 ? "lum" : "lisse", undefined, null, 2.2);
  if (lk > 0.05) halo(L, [lx, ly, lz], 1.6, 0.35 * lk, cam);
  // guirlandes (scène 4 : la fête)
  if (guirlande(d, T) > 0) {
    for (const [a, b] of SEGS) tube(L, a, b, 0.03, "#2A2A2E", "mat");
    for (const f of FANIONS) bx(L, f.p, [0.42, 0.42, 0.03], f.c, "mat", [0, f.ry, PI / 4]);
    AMPOULES.forEach((p, i) => {
      sp(L, p, [0.2, 0.24, 0.2], CHAUDES[i % CHAUDES.length], "lum", undefined, null, 2.2);
      if (i % 3 === 0) halo(L, p, 0.9, 0.22, cam);
    });
  }
  // panneau « RÈGLE N°13 / DEMAIN » (la nuit de la fin, sur le quai)
  if (!fb && T >= e.s9 - 0.3) {
    panneau(L, PANNEAU13, RY_PANNEAU13, 3.4, RATIO_R13, texRegle13(), 2.9, 0.95);
    const M = tr(null, PANNEAU13, [0, RY_PANNEAU13, 0]);
    bx(L, [0, 2.9 + 3.4 / RATIO_R13 / 2 + 0.28, 0.28], [0.8, 0.1, 0.3], "#FFE8B0", "lum", undefined, M, 2.0);
  }
  // la chambre : l'ampoule et la nuit derrière la fenêtre
  if (fb) {
    const [qx, qy, qz] = LAMPE_CH;
    sp(L, [qx, qy, qz], [0.3, 0.3, 0.3], "#FFE2A0", "lum", undefined, null, 2.6);
    halo(L, [qx, qy, qz], 2.4, 0.5, cam);
    bx(L, [CH[0] + 1.8, 2.6, CH[2] - 4.26], [1.6, 1.8, 0.04], "#1A2450", "lum", undefined, null, 1.0);
    for (let i = 0; i < 7; i++) sp(L, [CH[0] + 1.1 + alea(i) * 1.4, 1.9 + alea(i * 3.1) * 1.4, CH[2] - 4.22], [0.05, 0.05, 0.02], "#FFF4D0", "lum", undefined, null, 2);
  }
  // à la naissance / au retour de l'ombre : aucun autre élément
  void FAMILLE;
  void MERCERIE;
  return L;
}
/** Halo additif tourné vers la caméra ; grossit un peu avec la distance pour rester lisible. */
export function halo(L: ListeO, p: V3, s0: number, f: number, cam: V3): void {
  const dist = Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
  const s = s0 * (0.6 + 0.012 * dist);
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  const q = Math.round(f * 10) / 10;
  if (q > 0) pq(L, p, [s, s], texHalo(), { r: [rx, ry, 0], brut: q, additif: true });
}
