/**
 * « Règle n°13 » (bougies) — le décor : une petite ville ORIGINALE de montagne en hiver (listes de boîtes, cylindres, sphères et plaques,
 * cf. objets.tsx). Rue pavée en pente, enneigée ; maisons de pierre grise et de bois, portes rouges, jaunes, vertes ; toits lourds de
 * neige, stalactites de glace, cheminées ; marches de seuil et PHOTOPHORES (une bougie par habitant) ; escalier de pierre vers la rangée
 * du haut ; la place : fontaine gelée, tour à horloge, panneau « RÈGLE N°13 », affiche « RÈGLE N°14 / DEMAIN », réverbères à lanterne ;
 * montagnes et sapins enneigés autour. La maison n°12 (porte bleu clair, plaque « 12 », lanterne, fenêtre du gâteau). À part : la
 * chambre de maternité dorée et le gros plan des deux petites mains.
 * Ce qui s'anime (fonction de l'image) : flammes (et leur halo, leur lumière sur la neige), fumées, fenêtres, neige qui tombe, porte
 * de la maison n°12, gâteau et guirlande « 12 ANS », anneau de givre, aiguilles des horloges, doigts du gros plan.
 */
import { AFFICHE14, BERCEAU, BOUGIES, ESCALIER, FAMILLE, FENETRES, FONTAINE, FZ, HORLOGE, H_REV, H_TOUR, LANTERNE, LIT, MAINS, MAISONS, REGISTRE_GP, MARCHE, MAT, MURS, PANNEAU13, PLACE, PENTE, REVERBERES, RUE, RY_PANNEAU13, TOUR, loc, solY, type Maison } from "./monde";
import { B3, E, flamme, givre, nuit, scene, souvenir, type DonneesB } from "./histoire";
import { bx, cy, face, flammeEn, liste, neige, pq, sp, tache, tube, type ListeO } from "./objets";
import { PI, alea, k01, mel, pt, tr, type M4, type V3 } from "./poses";
import { RATIO_GUIRLANDE, RATIO_R13, RATIO_R14, texBois, texCadran, texFenetreNuit, texGivre, texGivreSol, texGuirlande, texNeige, texNumero, texPierre, texRegle13, texRegle14, texRegistre, RATIO_REGISTRE } from "./toile";

const BOIS = "#4A3424";
const BOIS_C = "#7A5236";
const PIERRE = "#9A968E";
const NEIGE = "#EEF3FA";
const GLACE = "#CFE6F6";
const FER = "#24262C";

// ================================================================== Maisons
function toit(L: ListeO, M: M4, m: Maison, g: number): void {
  const { w, p, h } = m;
  const R = 0.42 * p;
  const th = Math.atan2(R, p / 2);
  const lg = Math.hypot(R, p / 2) + 0.5;
  const n: V3 = [0, Math.cos(th), Math.sin(th)];
  for (const s of [1, -1]) {
    const zc = s > 0 ? -p / 4 : -0.75 * p;
    const off = s > 0 ? 1 : -1;
    // pan de bois sombre, puis la neige épaisse posée dessus (un peu plus large, déborde à l'avant)
    bx(L, [0, h + R / 2 - n[1] * 0.1, zc - off * n[2] * 0.1], [w + 0.4, 0.2, lg], m.toit, "mat", [s * th, 0, 0], M);
    bx(L, [0, h + R / 2 + n[1] * 0.2, zc + off * n[2] * 0.2], [w + 0.5, 0.42, lg + 0.1], NEIGE, "mat", [s * th, 0, 0], M);
  }
  const Pg = tr(M, [0, h, -p / 2], undefined, [1, (R / (p / 2)) * 0.97, 0.97]);
  bx(L, [0, 0, 0], [w - 0.04, p / Math.SQRT2, p / Math.SQRT2], m.mur >= 4 ? BOIS_C : MURS[m.mur], "mat", [PI / 4, 0, 0], Pg);
  bx(L, [0, h + R + 0.3, -p / 2], [w + 0.5, 0.3, 0.5], NEIGE, "mat", undefined, M);
  if (alea(g * 4.1) > 0.3) {
    const cx = (alea(g) > 0.5 ? 1 : -1) * w * 0.28;
    bx(L, [cx, h + R * 0.85, -p * 0.62], [0.7, 2.0, 0.7], "#5A5654", "mat", undefined, M);
    bx(L, [cx, h + R * 0.85 + 1.08, -p * 0.62], [0.86, 0.2, 0.86], NEIGE, "mat", undefined, M);
  }
  // stalactites de glace le long de l'avant-toit
  if (m.detail) {
    const nb = Math.floor(w / 0.55);
    const yE = h + 0.05;
    const zE = 0.32;
    for (let i = 0; i < nb; i++) {
      const l = 0.15 + alea(g * 7 + i * 1.3) * 0.55;
      cy(L, [-w / 2 + 0.3 + i * 0.55, yE - l / 2, zE], [0.07, l, 0.07], GLACE, "lisse", undefined, M);
    }
  }
}
function maison(L: ListeO, V: ListeO, m: Maison, g: number): void {
  const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
  const { w, p, h } = m;
  const bois = m.mur >= 4;
  const coul = bois ? BOIS_C : MURS[m.mur];
  bx(L, [0, (h - 1.6) / 2, -p / 2], [w, h + 1.6, p], coul, "mat", undefined, M);
  // façade : pierre (rez-de-chaussée) et pierre ou bois (étages)
  const hb = bois ? 2.9 : h;
  pq(L, [0, hb / 2, 0.02], [w, hb], texPierre(bois ? "#8E8A84" : MURS[m.mur], [Math.max(1, Math.round(w / 2.6)), Math.max(1, Math.round(hb / 2.8))]), { M, rug: 0.95 });
  if (bois) {
    pq(L, [0, (h + hb) / 2, 0.02], [w, h - hb], texBois(MURS[m.mur], [Math.max(1, Math.round(w / 2.2)), 1]), { M, rug: 0.9 });
    bx(L, [0, hb, 0.1], [w + 0.08, 0.2, 0.2], BOIS, "mat", undefined, M);
  }
  bx(L, [0, -0.4, 0.08], [w + 0.04, 1.0, 0.14], PIERRE, "mat", undefined, M);
  // poutres d'angle
  for (const s of [-1, 1]) bx(L, [s * (w / 2 - 0.1), h / 2, 0.08], [0.2, h, 0.14], bois ? BOIS : "#7E7A74", "mat", undefined, M);
  toit(L, M, m, g);
  // congère au pied de la façade
  bx(L, [0, 0.12, 0.35], [w, 0.3, 0.5], NEIGE, "mat", undefined, M);
  // porte, marche, bougies (photophores)
  if (m.px !== null) {
    const px = m.px;
    if (m.special !== "famille") bx(L, [px, 1.15, 0.08], [1.06, 2.3, 0.1], m.porte, "lisse", undefined, M);
    bx(L, [px, 1.15, 0.05], [1.36, 2.6, 0.08], "#6A665E", "mat", undefined, M);
    sp(L, [px + 0.33, 1.15, 0.16], [0.09, 0.09, 0.09], "#D8B04A", "metal", undefined, M);
    // petit auvent enneigé au-dessus de la porte (pas sur la maison n°12 : la mère, debout sur la marche, y passait la tête)
    if (m.special !== "famille") {
      bx(L, [px, 2.65, 0.4], [1.8, 0.12, 0.8], BOIS, "mat", [0.25, 0, 0], M);
      bx(L, [px, 2.78, 0.42], [1.86, 0.14, 0.84], NEIGE, "mat", [0.25, 0, 0], M);
    }
    // la marche de seuil (enfoncée dans la pente) et sa couche de neige
    bx(L, [px, (MARCHE.h - 0.8) / 2, MARCHE.p / 2], [MARCHE.l, MARCHE.h + 0.8, MARCHE.p], PIERRE, "mat", undefined, M);
    bx(L, [px, MARCHE.h + 0.02, MARCHE.p / 2 - 0.05], [MARCHE.l - 0.12, 0.04, MARCHE.p - 0.14], NEIGE, "mat", undefined, M);
  }
  // fenêtres : encadrement, volets de bois, appui enneigé (le carreau est dessiné par `anime`)
  for (const f of FENETRES) {
    if (f.m !== m.id) continue;
    const [x, y] = f.lp;
    const l = f.l;
    const hh = f.h;
    bx(L, [x, y, 0.07], [l + 0.22, hh + 0.22, 0.08], bois ? BOIS : "#E8E2D6", "mat", undefined, M);
    bx(L, [x, y - hh / 2 - 0.12, 0.2], [l + 0.4, 0.1, 0.34], "#7E7A74", "mat", undefined, M);
    bx(L, [x, y - hh / 2 - 0.04, 0.22], [l + 0.34, 0.08, 0.3], NEIGE, "mat", undefined, M);
    if (m.detail && !f.gateau) for (const s of [-1, 1]) bx(L, [x + s * (l / 2 + 0.33), y, 0.1], [0.42, hh + 0.1, 0.06], m.porte === "#9ED6F2" ? "#3E6E9A" : ["#5A3A26", "#2E5A3E", "#8A3A2E", "#3E4E6E"][(m.id + (f.i % 2)) % 4], "mat", undefined, M);
  }
  void V;
}
/** La maison n°12 : plaque « 12 », lanterne en fer (le verre est animé), jardinières. La porte (qui s'ouvre) est dessinée par `anime`. */
function famille(L: ListeO): void {
  const m = FAMILLE;
  const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
  const px = m.px ?? 0;
  pq(L, [px + 0.95, 2.05, 0.1], [0.42, 0.33], texNumero("12"), { M, rug: 0.5 });
  const lp = LANTERNE;
  bx(L, [lp[0], lp[1] + 0.55, lp[2] - 0.22], [0.06, 0.06, 0.5], FER, "metal");
  bx(L, [lp[0], lp[1] + 0.42, lp[2]], [0.4, 0.06, 0.4], FER, "metal");
  bx(L, [lp[0], lp[1] - 0.3, lp[2]], [0.4, 0.06, 0.4], FER, "metal");
  // jardinière sous la fenêtre du gâteau (sapinettes enneigées)
  bx(L, [-1.45, 0.62, 0.3], [1.9, 0.3, 0.36], BOIS, "mat", undefined, M);
  for (let k = 0; k < 4; k++) sp(L, [-2.1 + k * 0.42, 0.88, 0.3], [0.3, 0.36, 0.3], k % 2 ? "#2E5A3A" : "#3A6A44", "mat", undefined, M);
}

// ================================================================== Place, tour, fontaine, panneaux, réverbères
function panneau(L: ListeO, p: V3, ry: number, w: number, ratio: number, y = 2.7): void {
  const M = tr(null, p, [0, ry, 0]);
  const h = w / ratio;
  cy(L, [0, (y + h / 2) / 2, -0.12], [0.16, y + h / 2, 0.16], FER, "metal", undefined, M);
  bx(L, [0, y, -0.05], [w + 0.16, h + 0.16, 0.08], "#B8923A", "metal", undefined, M);
  bx(L, [0, y + h / 2 + 0.14, -0.02], [w + 0.3, 0.14, 0.3], NEIGE, "mat", undefined, M);
  pq(L, [0, y, 0.0], [w, h], texRegle13(), { M, lum: 0.62 });
  // petite lampe au-dessus (motive la lumière sur la plaque)
  bx(L, [0, y + h / 2 + 0.42, 0.25], [0.5, 0.1, 0.22], FER, "metal", undefined, M);
}
function tour(L: ListeO): void {
  const [x, , z] = TOUR;
  const c = 5.2;
  bx(L, [x, H_TOUR / 2 - 0.5, z], [c, H_TOUR + 1, c], "#8E8A84", "mat");
  pq(L, [x - c / 2 - 0.02, H_TOUR / 2, z], [c, H_TOUR], texPierre("#8E8A84", [2, 6]), { r: [0, -PI / 2, 0], rug: 0.95 });
  bx(L, [x, H_TOUR + 0.2, z], [c + 0.6, 0.4, c + 0.6], "#6E6A64", "mat");
  // flèche (toit pointu en gradins), neige
  for (let k = 0; k < 6; k++) {
    const s = c + 0.4 - k * 0.95;
    bx(L, [x, H_TOUR + 0.6 + k * 0.9, z], [s, 0.9, s], k % 2 ? "#3C3A40" : "#4A4650", "mat");
    bx(L, [x, H_TOUR + 1.08 + k * 0.9, z], [s - 0.1, 0.08, s - 0.1], NEIGE, "mat");
  }
  cy(L, [x, H_TOUR + 6.4, z], [0.12, 1.4, 0.12], "#B8923A", "metal");
  // ouvertures du clocher
  for (const dz of [-1.2, 1.2]) bx(L, [x - c / 2 - 0.03, H_TOUR - 1.6, z + dz], [0.06, 1.8, 0.9], "#1A1A22", "mat");
  // cadran (face ouest, vers la rue) : éclairé de l'intérieur
  pq(L, [x - c / 2 - 0.06, H_TOUR - 4.4, z], [3.2, 3.2], texCadran(true), { r: [0, -PI / 2, 0], lum: 0.7, alpha: true });
  // porte de la tour
  bx(L, [x - c / 2 - 0.05, 1.4, z], [0.1, 2.8, 1.6], "#4A2E20", "lisse");
}
function fontaine(L: ListeO): void {
  const [x, , z] = FONTAINE;
  cy(L, [x, 0.35, z], [4.6, 0.7, 4.6], PIERRE, "mat");
  cy(L, [x, 0.66, z], [4.0, 0.06, 4.0], GLACE, "lisse");
  cy(L, [x, 0.78, z], [4.7, 0.16, 4.7], NEIGE, "mat");
  cy(L, [x, 1.4, z], [0.6, 1.8, 0.6], PIERRE, "mat");
  cy(L, [x, 2.35, z], [1.6, 0.2, 1.6], PIERRE, "mat");
  cy(L, [x, 2.5, z], [1.7, 0.14, 1.7], NEIGE, "mat");
  // jets gelés : stalactites tout autour de la vasque haute
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    const l = 0.6 + alea(i * 3.1) * 0.9;
    cy(L, [x + Math.cos(a) * 0.78, 2.25 - l / 2, z + Math.sin(a) * 0.78], [0.1, l, 0.1], GLACE, "lisse");
  }
  sp(L, [x, 2.75, z], [0.4, 0.5, 0.4], GLACE, "lisse");
}
function reverbere(L: ListeO, x: number, z: number): void {
  const y = solY(x);
  cy(L, [x, y + 0.25, z], [0.4, 0.5, 0.4], FER, "metal");
  cy(L, [x, y + H_REV / 2, z], [0.12, H_REV, 0.12], FER, "metal");
  bx(L, [x, y + H_REV + 0.05, z], [0.5, 0.08, 0.5], FER, "metal");
  bx(L, [x, y + H_REV + 0.62, z], [0.56, 0.12, 0.56], FER, "metal");
  bx(L, [x, y + H_REV + 0.74, z], [0.6, 0.1, 0.6], NEIGE, "mat");
}
export const LANTERNES: V3[] = REVERBERES.map(([x, z]) => [x, solY(x) + H_REV + 0.34, z]);

// ================================================================== Le décor fixe
function ville(): { L: ListeO; V: ListeO } {
  const L = liste();
  const V = liste();
  // sols : neige au-delà de la ville ; rue en pente (boîte inclinée + neige pavée) ; place plate ; terrasses des rangées hautes et basses
  bx(L, [0, -6, -170], [800, 10, 300], "#DCE4F0", "mat");
  bx(L, [0, -6, 170], [800, 10, 300], "#DCE4F0", "mat");
  bx(L, [200, -6, 0], [300, 10, 60], "#DCE4F0", "mat");
  const th = Math.atan(PENTE);
  const lg = 160;
  const xc = -lg / 2;
  const Mr = tr(null, [xc + Math.sin(th) * 0.5, PENTE * xc - Math.cos(th) * 0.5, 0], [0, 0, th]);
  bx(L, [0, 0, 0], [lg / Math.cos(th), 1, 32], "#CBD4E2", "mat", undefined, Mr);
  pq(L, [(RUE.x0 - 40 - xc) / Math.cos(th) / 2 + (RUE.x1 - xc) / Math.cos(th) / 2 - 0.0, 0.505, 0], [(RUE.x1 - RUE.x0 + 40) / Math.cos(th), 2 * FZ + 0.4], texNeige([Math.round((RUE.x1 - RUE.x0 + 40) / 6), 2]), { M: tr(Mr, [0, 0, 0], [-PI / 2, 0, 0]), rug: 0.75 });
  bx(L, [17, -0.5, 0], [34.2, 1, 2 * PLACE.z + 16], "#CBD4E2", "mat");
  pq(L, [15.2, 0.005, 0], [30.4, 2 * PLACE.z], texNeige([6, 6]), { r: [-PI / 2, 0, 0], rug: 0.75 });
  const Mn = tr(null, [xc + Math.sin(th) * 0.5, PENTE * xc + 3.4 - Math.cos(th) * 0.5, -40], [0, 0, th]);
  bx(L, [0, 0, 0], [lg / Math.cos(th), 1, 50], "#DCE4F0", "mat", undefined, Mn);
  // escalier de pierre vers la rangée du haut (bougies sur une marche sur deux)
  const yE = solY(ESCALIER.x);
  for (let k = 0; k < ESCALIER.n; k++) {
    const y = yE + (k + 1) * 0.283;
    bx(L, [ESCALIER.x, y - 0.6, -FZ - 0.5 - k * 1.0], [ESCALIER.l, 1.2, 1.0], PIERRE, "mat");
    bx(L, [ESCALIER.x, y + 0.02, -FZ - 0.45 - k * 1.0], [ESCALIER.l - 0.2, 0.04, 0.86], NEIGE, "mat");
  }
  for (const s of [-1, 1]) tube(L, [ESCALIER.x + s * 1.1, yE + 1.0, -FZ - 0.3], [ESCALIER.x + s * 1.1, yE + 1.0 + 3.4, -FZ - 12.5], 0.07, FER, "metal");
  // maisons
  MAISONS.forEach((m, g) => maison(L, V, m, g));
  famille(L);
  // photophores : verre (liste translucide), socle de fer, bougie de cire
  for (const b of BOUGIES) {
    const [x, y, z] = b.p;
    const y0 = y + 0.04;
    cy(L, [x, y0 + 0.02, z], [0.3, 0.04, 0.3], FER, "metal");
    cy(L, [x, y0 + 0.13, z], [0.13, 0.2, 0.13], "#F4EAD2", "lisse");
    cy(V, [x, y0 + 0.2, z], [0.28, 0.36, 0.28], "#BFD8F0", "pale");
    cy(L, [x, y0 + 0.38, z], [0.3, 0.03, 0.3], FER, "metal");
  }
  // place
  tour(L);
  fontaine(L);
  panneau(L, PANNEAU13, RY_PANNEAU13, 3.4, RATIO_R13);
  // l'affiche « RÈGLE N°14 / DEMAIN » collée au mur, sa petite lampe à potence
  const [ax, ay, az] = AFFICHE14;
  const wA = 1.4;
  const hA = wA / RATIO_R14;
  // l'affiche, dans un cadre de bois fixé au mur ouest de la tour (face à la rue), sous une petite lampe à potence
  const xm = ax + 0.32;
  bx(L, [xm - 0.15, ay, az], [0.3, hA + 0.24, wA + 0.24], BOIS, "mat");
  pq(L, [ax - 0.005, ay, az], [wA, hA], texRegle14(), { r: [0, -PI / 2, 0], lum: 0.55 });
  bx(L, [xm - 0.2, ay + hA / 2 + 0.17, az], [0.42, 0.1, wA + 0.36], NEIGE, "mat");
  bx(L, [xm - 0.3, ay + hA / 2 + 0.55, az], [0.6, 0.06, 0.06], FER, "metal");
  bx(L, [xm - 0.62, ay + hA / 2 + 0.46, az], [0.26, 0.12, 0.44], FER, "metal");
  for (const [x, z] of REVERBERES) reverbere(L, x, z);
  // bancs enneigés de la place
  for (const [x, z, r] of [[7.5, 9.5, 0], [20, 9.5, 0], [21, -8.5, PI]] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, r, 0]);
    bx(L, [0, 0.5, 0], [2.4, 0.12, 0.6], BOIS_C, "mat", undefined, M);
    bx(L, [0, 0.6, 0], [2.4, 0.14, 0.6], NEIGE, "mat", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 1.0, 0.25, 0], [0.12, 0.5, 0.5], FER, "metal", undefined, M);
  }
  // sapins enneigés et montagnes autour
  for (let i = 0; i < 46; i++) {
    const a = alea(i * 3.7) * PI * 2;
    const r = 34 + alea(i * 5.1) * 50;
    let x = -40 + Math.cos(a) * (r + 30);
    let z = Math.sin(a) * r;
    if (Math.abs(z) < 26) z = Math.sign(z || 1) * (26 + alea(i) * 20);
    if (x > 40) x = 40 + alea(i * 2) * 30;
    const y = (z < 0 ? solY(x) + 3.4 : solY(x) - 1.2) + 0;
    const s = 1.1 + alea(i * 9.3) * 1.0;
    for (let k = 0; k < 3; k++) {
      bx(L, [x, y + (1.2 + k * 1.3) * s, z], [(2.6 - k * 0.75) * s, 1.3 * s, (2.6 - k * 0.75) * s], "#1E3A2E", "mat", [0, (i + k) * 0.7, 0]);
      bx(L, [x, y + (1.75 + k * 1.3) * s, z], [(2.2 - k * 0.7) * s, 0.3 * s, (2.2 - k * 0.7) * s], NEIGE, "mat", [0, (i + k) * 0.7 + 0.4, 0]);
    }
    bx(L, [x, y + 0.4 * s, z], [0.4 * s, 0.8 * s, 0.4 * s], "#3A2A20", "mat");
  }
  for (const [x, z, sx, sy, sz] of [
    [-60, -300, 300, 230, 140],
    [120, -280, 260, 190, 150],
    [320, -40, 150, 210, 260],
    [300, 180, 160, 170, 240],
    [-330, 60, 150, 200, 260],
    [-300, -160, 160, 180, 220],
    [-40, 310, 320, 200, 150],
  ] as Array<[number, number, number, number, number]>) {
    sp(L, [x, -20, z], [sx, sy, sz], "#B8C4DC", "lum", undefined, null, 0.34);
    sp(L, [x * 0.98, -20 + sy * 0.12, z * 0.98], [sx * 0.62, sy * 0.86, sz * 0.62], "#D8E2F2", "lum", undefined, null, 0.38);
  }
  return { L, V };
}

/** La chambre de maternité (loin au sud) : parquet, murs pêche, fenêtre de nuit enneigée, lit, berceau, horloge, lampe, fauteuil. */
function maternite(L: ListeO): void {
  const [x, , z] = MAT;
  bx(L, [x, -0.1, z], [10, 0.2, 10], "#9A6A44", "mat");
  for (let i = 0; i < 10; i++) bx(L, [x - 4.5 + i, 0.005, z], [0.04, 0.01, 10], "#7A4E30", "mat");
  bx(L, [x, 2.6, z - 4.4], [10, 5.2, 0.2], "#F0D8BC", "mat");
  bx(L, [x - 4.9, 2.6, z], [0.2, 5.2, 10], "#EACCAE", "mat");
  bx(L, [x, 0.12, z - 4.27], [10, 0.24, 0.06], "#FFF4E2", "mat");
  // fenêtre de nuit (neige, étoiles), rideaux
  bx(L, [x - 2.6, 2.7, z - 4.28], [2.0, 2.2, 0.06], "#FFF4E2", "mat");
  pq(L, [x - 2.6, 2.7, z - 4.22], [1.7, 1.9], texFenetreNuit(), { lum: 0.9 });
  for (const s of [-1, 1]) bx(L, [x - 2.6 + s * 1.3, 2.7, z - 4.15], [0.5, 2.7, 0.08], "#E8A88A", "mat");
  // le lit (cadre de bois, matelas, couverture crème, oreillers)
  const [lx, , lz] = LIT;
  bx(L, [lx, 0.35, lz], [2.2, 0.5, 3.2], "#B8865A", "mat");
  bx(L, [lx, 0.68, lz], [2.0, 0.22, 3.0], "#FFFFFF", "mat");
  bx(L, [lx, 0.82, lz + 0.4], [2.06, 0.12, 2.2], "#F2E4C8", "mat");
  bx(L, [lx, 0.92, lz - 1.15], [1.6, 0.26, 0.6], "#FFFAF0", "mat");
  bx(L, [lx, 1.25, lz - 1.55], [2.2, 1.3, 0.14], "#B8865A", "mat");
  // le berceau de bois (barreaux), deux petits oreillers
  const [bx0, , bz0] = BERCEAU;
  bx(L, [bx0, 0.66, bz0], [1.2, 0.12, 0.9], "#D8AA7A", "mat");
  bx(L, [bx0, 0.76, bz0], [1.06, 0.1, 0.76], "#FFF8EE", "mat");
  for (const s of [-1, 1]) {
    bx(L, [bx0 + s * 0.6, 0.62, bz0], [0.08, 1.24, 0.96], "#D8AA7A", "mat");
    for (let k = 0; k < 6; k++) cy(L, [bx0 - 0.48 + k * 0.19, 0.98, bz0 + s * 0.44], [0.04, 0.56, 0.04], "#D8AA7A", "mat");
    bx(L, [bx0, 1.27, bz0 + s * 0.44], [1.2, 0.06, 0.06], "#D8AA7A", "mat");
  }
  // horloge murale (cadran, aiguilles animées)
  cy(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] - 0.05], [1.3, 0.1, 1.3], "#C89A5A", "lisse", [PI / 2, 0, 0]);
  pq(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.02], [1.15, 1.15], texCadran(false), { alpha: true, rug: 0.5 });
  // lampe de chevet, table, fauteuil, fleurs
  bx(L, [lx - 1.6, 0.4, lz - 0.9], [0.7, 0.8, 0.6], "#B8865A", "mat");
  cy(L, [lx - 1.6, 1.0, lz - 0.9], [0.12, 0.4, 0.12], "#C8A060", "metal");
  cy(L, [lx - 1.6, 1.35, lz - 0.9], [0.55, 0.34, 0.55], "#F6D8A0", "mat");
  const Fa = tr(null, [x + 3.2, 0, z - 2.4], [0, -0.6, 0]);
  bx(L, [0, 0.45, 0], [1.2, 0.5, 1.1], "#C8786A", "mat", undefined, Fa);
  bx(L, [0, 1.1, -0.45], [1.2, 1.0, 0.25], "#C8786A", "mat", undefined, Fa);
  cy(L, [bx0 + 1.4, 0.4, bz0 - 1.0], [0.5, 0.8, 0.5], "#E8E2D6", "lisse");
  for (let k = 0; k < 5; k++) sp(L, [bx0 + 1.4 + Math.sin(k * 1.3) * 0.15, 0.95, bz0 - 1.0 + Math.cos(k * 1.3) * 0.15], [0.2, 0.2, 0.2], ["#FFB0C0", "#FFE070", "#FFFFFF", "#FF9AB8", "#FFD070"][k], "mat");
}
/** Gros plan des deux petites mains (échelle × 8) : la couverture jaune et la rose, côte à côte. */
function mains(L: ListeO): void {
  const [x, , z] = MAINS;
  bx(L, [x - 1.6, -0.3, z], [3.4, 0.6, 5], "#F6DC72", "mat");
  bx(L, [x + 1.6, -0.3, z], [3.4, 0.6, 5], "#F6B8C8", "mat");
  for (let i = 0; i < 6; i++) bx(L, [x - 3.2 + i * 1.28, 0.02, z - 1.2 + (i % 2) * 0.8], [1.1, 0.06, 0.3], i < 3 ? "#EAC85A" : "#E8A0B4", "mat", [0, 0.3 * i, 0]);
  bx(L, [x, -0.6, z], [20, 0.4, 20], "#FFF8EE", "mat");
}

let cache: { L: ListeO; V: ListeO } | null = null;
/** Décor fixe (construit une fois) : `L` opaque, `V` le verre des photophores (translucide). */
export function decor(): { L: ListeO; V: ListeO } {
  if (!cache) {
    cache = ville();
    maternite(cache.L);
    mains(cache.L);
  }
  return cache;
}

// ================================================================== Ce qui s'anime
const CHAUDES = ["#FFC46A", "#FFD08A", "#FFB85C", "#FFCB78", "#FFDDA0"];
/** Base de la flamme d'une bougie (haut de la mèche). */
export const baseFlamme = (p: V3): V3 => [p[0], p[1] + 0.04 + 0.24, p[2]];
export type Anime = { L: ListeO; H: ListeO; fumee: ListeO; givre: ListeO };
export function anime(d: DonneesB, T: number, cam: V3, look: V3): Anime {
  const L = liste();
  const Hh = liste();
  const Fu = liste();
  const Gv = liste();
  const e = E(d);
  decor();
  const fb = souvenir(d, T);
  const nk = nuit(d, T);
  // ---------------- fenêtres (allumées le soir) ; rideaux de la fenêtre du gâteau
  const part = 0.5 + 0.25 * nk;
  for (const f of FENETRES) {
    const m = MAISONS[f.m];
    const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
    if (f.gateau) continue;
    const on = alea(f.i * 1.913 + 7) < part;
    if (on) bx(L, f.lp, [f.l, f.h, 0.06], CHAUDES[f.i % CHAUDES.length], "lum", undefined, M, Math.round((1.0 + 0.5 * alea(f.i * 1.7)) * 10) / 10);
    else bx(L, f.lp, [f.l, f.h, 0.06], "#2A3248", "lisse", undefined, M);
    if (on) bx(L, [f.lp[0], f.lp[1], f.lp[2] + 0.04], [0.05, f.h, 0.04], "#3A2A20", "mat", undefined, M);
  }
  // ---------------- la maison n°12 : porte (qui s'ouvre), fenêtre du gâteau, lanterne
  {
    const m = FAMILLE;
    const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
    const px = m.px ?? 0;
    const ouv = Math.max(k01(T, e.honteP - 0.5, e.honteP - 0.15) * (1 - k01(T, e.souffleP, e.souffleP + 0.4)), k01(T, e.s6 - 0.35, e.s6 - 0.05) * (1 - k01(T, e.genouxP + 0.5, e.genouxP + 1.0)), T >= e.s9 && T < e.fin + 1 ? 0.85 : 0, T >= e.rallumeP && T < e.s5 ? 0.85 : 0);
    // embrasure chaude derrière la porte
    bx(L, [px, 1.15, 0.03], [1.04, 2.28, 0.04], ouv > 0.02 ? "#E8A060" : "#2A2A30", ouv > 0.02 ? "lum" : "mat", undefined, M, 0.6);
    // la porte s'ouvre vers l'intérieur : ouverte vers la rue, son battant passait devant les personnages (barre claire)
    const Mh = tr(M, [px - 0.53, 1.15, 0.1], [0, 1.7 * ouv, 0]);
    bx(L, [0.53, 0, 0], [1.06, 2.3, 0.1], "#9ED6F2", "lisse", undefined, Mh);
    for (const y of [-0.6, 0.5]) bx(L, [0.53, y, 0.06], [0.8, 0.7, 0.03], "#7EBAD8", "lisse", undefined, Mh);
    sp(L, [0.9, 0, 0.1], [0.09, 0.09, 0.09], "#D8B04A", "metal", undefined, Mh);
    // la fenêtre du gâteau : chaude ; le soir des douze ans, le gâteau à 12 bougies et la guirlande « 12 ANS »
    const fg = FENETRES.find((w) => w.gateau)!;
    const [gx, gy] = fg.lp;
    bx(L, [gx, gy, 0.05], [fg.l, fg.h, 0.06], "#FFCC88", "lum", undefined, M, 0.95);
    const anniv = T >= e.s5 - 0.1 && T < e.s6;
    if (anniv) {
      pq(L, [gx, gy + 0.42, 0.12], [1.2, 1.2 / RATIO_GUIRLANDE], texGuirlande(), { M, alpha: true, brut: 0.9 });
      // le gâteau sur l'appui (blanc et rose), douze petites bougies
      cy(L, [gx, gy - 0.53, 0.25], [0.8, 0.26, 0.5], "#FFF4EA", "lisse", undefined, M);
      cy(L, [gx, gy - 0.36, 0.25], [0.6, 0.16, 0.38], "#F6A8C0", "lisse", undefined, M);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        const p: V3 = [gx + Math.cos(a) * 0.24, gy - 0.22, 0.25 + Math.sin(a) * 0.14];
        cy(L, [p[0], p[1], p[2]], [0.03, 0.12, 0.03], ["#7FD0F0", "#FFD24A", "#FF9AB8"][i % 3], "lisse", undefined, M);
        const w = tr(M, [p[0], p[1] + 0.1, p[2]]);
        sp(L, [0, 0, 0], [0.035, 0.07, 0.035], "#FFB040", "lum", undefined, w, 2.6);
      }
      face(Hh, [FENETRE_MONDE()[0], FENETRE_MONDE()[1] - 0.3, FENETRE_MONDE()[2] + 0.4], 1.0, 0.25, cam);
    }
    for (const s of [-1, 1]) bx(L, [gx + s * (fg.l / 2 - 0.06), gy, 0.12], [0.16, fg.h, 0.04], "#C8506A", "mat", undefined, M);
    // lanterne
    bx(L, [LANTERNE[0], LANTERNE[1] + 0.06, LANTERNE[2]], [0.32, 0.6, 0.32], "#FFD08A", "lum", undefined, null, 1.1);
    face(Hh, LANTERNE, 0.9, 0.25 * (0.6 + 0.4 * nk), cam);
  }
  // ---------------- réverbères (verres chauds) ; lampe du panneau et de l'affiche
  for (const p of LANTERNES) {
    bx(L, p, [0.42, 0.5, 0.42], "#FFD8A0", "lum", undefined, null, 1.5);
    if (Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 80) face(Hh, p, 1.2, 0.25, cam);
  }
  {
    const M = tr(null, PANNEAU13, [0, RY_PANNEAU13, 0]);
    const h = 3.4 / RATIO_R13;
    bx(L, [0, 2.7 + h / 2 + 0.36, 0.26], [0.4, 0.04, 0.16], "#FFE8B0", "lum", undefined, M, 2.0);
    bx(L, [AFFICHE14[0] - 0.3, AFFICHE14[1] + 1.4 / RATIO_R14 / 2 + 0.39, AFFICHE14[2]], [0.2, 0.03, 0.36], "#FFE8B0", "lum", undefined, null, 2.0);
  }
  // ---------------- les flammes de toutes les bougies, leur halo, leur lumière sur la neige
  const parMaison = new Map<number, number>();
  for (const b of BOUGIES) {
    const s = flamme(d, T, b);
    const base = baseFlamme(b.p);
    const dist = Math.hypot(b.p[0] - cam[0], b.p[2] - cam[2]);
    if (s.h > 0.01) {
      flammeEn(L, Hh, base, 0.17 * s.h, s.ang, s.dir, T, alea(b.p[0] * 3.1 + b.p[2]) * 9, dist < 46 ? cam : null, s.dore ? 1.3 : 1, s.dore);
      parMaison.set(b.m, (parMaison.get(b.m) ?? 0) + s.h);
      if (s.dore && s.h > 0.2) {
        // la troisième flamme : un petit filet doré qui s'étire vers lui
        for (let i = 1; i <= 3; i++) {
          const u = i / 4;
          const dl = Math.hypot(s.dir[0], s.dir[2]) || 1;
          const q: V3 = [base[0] + (s.dir[0] / dl) * (0.18 + 0.22 * u), base[1] + 0.16 + 0.05 * Math.sin(T * 6 + i), base[2] + (s.dir[2] / dl) * (0.18 + 0.22 * u)];
          face(Hh, q, 0.22 * (1 - u * 0.5), 0.5 * (1 - u) * s.h, cam);
        }
      }
    }
    if (s.fumee >= 0 && s.fumee < 2.6) fumee(Fu, base, s.fumee, b.p[0]);
  }
  // halo groupé des maisons lointaines + lumière chaude au sol devant chaque marche
  for (const m of MAISONS) {
    const n = parMaison.get(m.id) ?? 0;
    if (n <= 0.05 || m.px === null) continue;
    const p = loc(m, [m.px, 0, MARCHE.p + 0.7]);
    const sol: V3 = [p[0], solY(p[0]) + 0.03, p[2]];
    tache(Hh, sol, [2.2 + 0.3 * n, 1.6 + 0.2 * n], Math.min(0.3, 0.08 * n + 0.08), m.ry);
    const c = loc(m, [m.px, MARCHE.h + 0.45, MARCHE.p - 0.24]);
    if (Math.hypot(c[0] - cam[0], c[2] - cam[2]) >= 46) face(Hh, c, 1.2 + 0.35 * n, 0.55, cam);
  }
  for (let k = 0; k < 6; k++) {
    const b = BOUGIES.find((q) => q.id === `esc${k}`);
    if (b) tache(Hh, [b.p[0], b.p[1] + 0.03, b.p[2]], [1.2, 1.2], 0.15);
  }
  // ---------------- la rafale de givre (scène 5) : anneau bleu qui court sur la neige, traînée de givre
  const r = givre(d, T);
  if (r > 0 && r < 30) {
    const c: V3 = [B3[0], solY(B3[0]) + 0.06, B3[2] + 0.6];
    tache(Gv, c, [2 * r, 2 * r], Math.max(0, 1 - r / 30) * 1.0, 0, texGivre());
    const kr = Math.min(1, r / 6);
    tache(Gv, [c[0], c[1] - 0.01, c[2]], [1.6 * r * kr + 1, 1.6 * r * kr + 1], 0.5 * Math.max(0, 1 - (T - e.eteinte) / 5), 0, texGivreSol());
  }
  // ---------------- neige qui tombe
  // ---------------- le souvenir : aiguilles de l'horloge (une minute qui passe), lampe, doigts du gros plan
  if (fb) {
    const sec = (T - e.s7) * 6;
    const aig = (a: number, l: number, ep: number, c: string) => {
      const p: V3 = [HORLOGE[0] + Math.sin(a) * l * 0.5, HORLOGE[1] + Math.cos(a) * l * 0.5, HORLOGE[2] + 0.06];
      bx(L, p, [ep, l, 0.03], c, "mat", [0, 0, -a]);
    };
    aig(2 * PI * (10 / 12), 0.32, 0.06, "#2A2A34");
    aig(2 * PI * (0.02 + sec / 3600), 0.46, 0.04, "#2A2A34");
    aig((2 * PI * sec) / 60, 0.5, 0.02, "#C8322E");
    const lp: V3 = [LIT[0] - 1.6, 1.35, LIT[2] - 0.9];
    sp(L, lp, [0.4, 0.26, 0.4], "#FFE2A0", "lum", undefined, null, 1.8);
    face(Hh, lp, 2.6, 0.5, cam);
    doigts(L, Hh, d, T, cam);
  }
  if (!fb && T >= e.s2 && T < e.s3 + 0.5) registreGros(L, Hh, d, T, cam);
  return { L, H: Hh, fumee: Fu, givre: Gv };
}
/**
 * Gros plan « … et ils ne se trompent jamais » : le registre des flammes ouvert, tenu par une main gantée ; le crayon rouge descend
 * ligne par ligne (N°9, N°10, N°11 cochés) et s'arrête sur « N°12 — 2 flammes ? ». En contrebas, la neige et trois bougies floues.
 */
function registreGros(L: ListeO, Hh: ListeO, d: DonneesB, T: number, cam: V3): void {
  const e = E(d);
  const [x, , z] = REGISTRE_GP;
  // la neige du seuil, loin sous le livre (floue), et trois photophores
  bx(L, [x, -0.05, z], [14, 0.1, 14], NEIGE, "mat");
  for (let i = 0; i < 3; i++) {
    const b: V3 = [x - 0.5 + i * 0.5, 0, z - 0.4];
    cy(L, [b[0], 0.14, b[2]], [0.2, 0.28, 0.2], "#F2E8D6", "mat");
    flammeEn(L, Hh, [b[0], 0.3, b[2]], 0.17, 0, [1, 0, 0], T, i + 4, cam, 1.2, false);
  }
  // le livre, incliné vers nous
  const M = tr(null, [x, 1.2, z], [0.35, 0, 0]);
  const lp = 0.8;
  const hp = lp / RATIO_REGISTRE;
  bx(L, [0, 0, 0], [lp + 0.06, 0.06, hp + 0.06], "#4A2A1A", "mat", undefined, M);
  pq(L, [0, 0.035, 0], [lp, hp], texRegistre(), { M, r: [-PI / 2, 0, 0], rug: 0.8 });
  // la main gauche gantée qui tient le livre par la tranche (bas gauche), la manche bleu nuit et le revers bordeaux
  bx(L, [-lp / 2 - 0.02, -0.02, 0.12], [0.16, 0.12, 0.24], "#1E1A1C", "mat", undefined, M);
  cy(L, [-lp / 2 - 0.3, -0.12, 0.32], [0.26, 0.5, 0.26], "#1E2440", "mat", [0, 0.9, PI / 2], M);
  cy(L, [-lp / 2 - 0.12, -0.08, 0.2], [0.28, 0.08, 0.28], "#6A1E2A", "mat", [0, 0.9, PI / 2], M);
  // le crayon : la pointe descend de ligne en ligne dans la colonne des coches, tapote, puis s'arrête sur la ligne N°12
  const k = k01(T, e.jamaisP + 0.05, e.s3 - 0.25);
  const lignes = [-0.126, -0.037, 0.052, 0.141].map((v) => (v * hp) / 0.505);
  const f = Math.min(3, k * 3.4);
  const i0 = Math.floor(f);
  const u = f - i0;
  const zr = i0 >= 3 ? lignes[3] : mel(lignes[i0], lignes[i0 + 1], Math.min(1, Math.max(0, (u - 0.55) / 0.45)));
  const tap = i0 >= 3 ? 0.012 * (1 - Math.cos(Math.min(1, u * 2) * PI)) : 0.03 * Math.abs(Math.sin(u * PI * 2));
  const tip = pt(M, [0.26 * (lp / 0.76), 0.04 + tap, zr]);
  const dir = pt(M, [0.26 * (lp / 0.76) + 0.16, 0.04 + tap + 0.26, zr + 0.12]);
  tube(L, tip, dir, 0.035, "#C8322E", "lisse");
  tube(L, tip, [tip[0] + (dir[0] - tip[0]) * 0.08, tip[1] + (dir[1] - tip[1]) * 0.08, tip[2] + (dir[2] - tip[2]) * 0.08], 0.022, "#2A2A30", "mat");
  // la main droite gantée autour du crayon, et sa manche
  const g: V3 = [tip[0] + (dir[0] - tip[0]) * 0.75, tip[1] + (dir[1] - tip[1]) * 0.75, tip[2] + (dir[2] - tip[2]) * 0.75];
  sp(L, g, [0.15, 0.13, 0.15], "#1E1A1C", "mat");
  tube(L, [g[0] + 0.06, g[1] + 0.05, g[2] + 0.04], [g[0] + 0.55, g[1] + 0.3, g[2] + 0.35], 0.24, "#1E2440", "mat");
  // une petite lueur de lanterne sur la page (motive la lumière chaude)
  face(Hh, pt(M, [-0.55, 0.5, -0.5]), 0.9, 0.25, cam);
}
const FENETRE_MONDE = () => loc(FAMILLE, [-1.45, 1.75, 0.3]);
/** Fumée d'une flamme éteinte : petites volutes grises qui montent et s'ouvrent (âge `a`). */
function fumee(L: ListeO, p: V3, a: number, g: number): void {
  for (let i = 0; i < 6; i++) {
    const u = a - i * 0.12;
    if (u <= 0) continue;
    const y = p[1] + 0.05 + u * 0.55;
    const s = 0.05 + u * 0.16;
    const dx = 0.12 * Math.sin(u * 3.2 + i + g) * u;
    sp(L, [p[0] + dx, y, p[2] + 0.06 * Math.cos(u * 2.6 + i)], [s, s * 1.3, s], "#B8BEC8", "pale");
  }
  // la toute première bouffée (le « pfff ») : un nuage un peu plus gros
  if (a < 0.8) sp(L, [p[0], p[1] + 0.25 + a * 0.4, p[2]], [0.3 + a * 0.5, 0.25 + a * 0.4, 0.3 + a * 0.5], "#C8CED8", "pale");
}
/** Gros plan : la petite main rose qui se referme sur le doigt du petit frère (manche jaune). Échelle × 8 environ. */
function doigts(L: ListeO, Hh: ListeO, d: DonneesB, T: number, cam: V3): void {
  const e = E(d);
  const [x, , z] = MAINS;
  const peau = "#F6CCB0";
  const yI = 0.62;
  // la main du frère (venue de la gauche) : manche jaune, poing, index tendu vers la droite
  cy(L, [x - 2.0, yI - 0.05, z], [0.9, 1.6, 0.9], "#F6DC72", "mat", [0, 0, PI / 2]);
  bx(L, [x - 0.95, yI - 0.05, z], [0.7, 0.5, 0.72], peau, "mat");
  for (let i = 0; i < 3; i++) sp(L, [x - 0.62, yI - 0.12, z - 0.2 + i * 0.2], [0.26, 0.26, 0.22], peau, "mat");
  // index : deux phalanges (pli marqué), pas un long boudin
  cy(L, [x - 0.33, yI, z], [0.25, 0.5, 0.25], peau, "mat", [0, 0, PI / 2]);
  sp(L, [x - 0.07, yI, z], [0.27, 0.27, 0.27], peau, "mat");
  cy(L, [x + 0.19, yI, z], [0.24, 0.48, 0.24], peau, "mat", [0, 0, PI / 2]);
  sp(L, [x + 0.43, yI, z], [0.24, 0.24, 0.24], peau, "mat");
  bx(L, [x + 0.46, yI + 0.06, z], [0.06, 0.07, 0.15], "#FBE4D6", "lisse");
  // la main de la sœur (venue de la droite) : manche rose, paume sous le doigt, quatre doigts qui se referment par-dessus
  const k = k01(T, e.doigtP + 0.1, e.tenu + 0.2);
  const peauB = "#F2B4A6";
  cy(L, [x + 1.9, yI - 0.1, z - 0.25], [0.8, 1.4, 0.8], "#F6B8C8", "mat", [0, 0, PI / 2]);
  bx(L, [x + 0.95, yI - 0.12, z - 0.25], [0.6, 0.4, 0.55], peauB, "mat");
  bx(L, [x + 0.35, yI - 0.13, z - 0.26], [0.62, 0.22, 0.34], peauB, "mat");
  sp(L, [x + 0.8, yI - 0.02, z + 0.08], [0.22, 0.2, 0.26], peauB, "mat");
  // trois phalanges par doigt : derrière le doigt du frère, par-dessus, puis le bout qui redescend devant (vers la caméra)
  for (let i = 0; i < 4; i++) {
    const xi = x + 0.07 + i * 0.12;
    let P: V3 = [xi, yI - 0.04, z - 0.2];
    let f = mel(-0.9, 0.25, k) - 0.05 * i * (1 - k);
    const ls = [0.22, 0.2 - 0.01 * i, 0.12];
    const pl = [0, mel(0.25, 1.35, k), mel(0.2, 1.0, k)];
    for (let j = 0; j < 3; j++) {
      f += pl[j];
      const dd: V3 = [0, Math.cos(f), Math.sin(f)];
      const l = ls[j];
      bx(L, [P[0], P[1] + dd[1] * l * 0.5, P[2] + dd[2] * l * 0.5], [0.1 - 0.005 * j, l + 0.04, 0.1 - 0.005 * j], peauB, "mat", [f, 0, 0]);
      P = [P[0], P[1] + dd[1] * l, P[2] + dd[2] * l];
    }
  }
  // une lueur dorée douce quand elle tient le doigt
  if (k > 0.5) face(Hh, [x + 0.3, yI + 0.4, z + 0.3], 1.4 * k, 0.3 * k, cam);
}
export { DROIT_VIDE };
const DROIT_VIDE = 0;
void mel;
void face;
void FZ;
void sp;
void cy;
void PLACE;
void texGivre;
void tache;
