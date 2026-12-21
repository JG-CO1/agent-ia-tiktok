/**
 * « Règle n°17 » (parapluie) — le décor : la rue des Gouttières sous la pluie et la cour de l'école, en listes de boîtes, cylindres, sphères
 * et plaques. Pavés luisants (texture lisse), flaques sombres et brillantes, caniveaux, trottoirs, façades étroites colorées à corniches
 * blanches, auvents rayés, gouttières (descentes) dont certaines DÉBORDENT, lampadaires, boulangerie, fleuriste (seaux de fleurs), maison du
 * numéro 8, arrêt de bus, panneau « RÈGLE N°17 », panneau d'affichage « RÈGLE N°18 », école (préau, murets).
 * Ce qui s'anime (fonction de l'image, graines fixes) : la PLUIE (traits fins éclairés, pente du vent), les ronds dans les flaques, les
 * éclaboussures, l'eau des gouttières et des caniveaux, les lanternes et fenêtres allumées, l'éclair, les parapluies (tenus ou envolés),
 * et, à la fin, le parapluie jaune minuscule dans le ciel.
 */
import * as THREE from "three";
import { AFFICHE18, ARRET, COUR, ECOLE, FACADES, FAC_N, FAC_S, H_LAMP, H_P17, H_TROT, LAMPADAIRES, L_A18, L_P17, PANNEAU17, PREAU, RUE, STOP, al, type Facade, type V3 } from "./monde";
import { E, ambiance, eclair, meteo, periode, scene, type DonneesP } from "./histoire";
import { bx, cy, face, liste, pq, sp, tube, type ListeO } from "../maisons/objets";
import { PI, alea, tr, type M4 } from "../maisons/poses";
import { parapluie } from "./persos";
import { RATIO_A18, RATIO_ENSEIGNE, RATIO_P17, texAffiche18, texCour, texEnseigne, texHalo, texHaloChaud, texHuit, texPanneau17, texPaves, texVitrine } from "./toile";

const BLANC = "#F2EEE4";
const VERRE = "#1E2834";
const FER = "#24272E";
const CHAUD = "#FFC878";
const TROT = "#6A6E76";
const BORD = "#8A8E96";

type Fen = { M: M4; x: number; y: number; l: number; h: number };
const FEN: Fen[] = [];
/** Points de débordement des gouttières (haut de la descente) : [x, y, z]. */
const DEBORDS: V3[] = [];
/** Flaques : [x, z, rayon x, rayon z]. */
export const FLAQUES: Array<[number, number, number, number]> = (() => {
  const out: Array<[number, number, number, number]> = [];
  for (let k = 0; k < 34; k++) {
    const x = RUE.x0 + 4 + al(k * 3.1) * (RUE.x1 - RUE.x0 - 6);
    const z = -3.6 + al(k * 5.3) * 7.2;
    out.push([x, z, 0.7 + al(k * 7.7) * 1.3, 0.45 + al(k * 2.9) * 0.8]);
  }
  // quelques flaques choisies (devant l'arrêt de Lila, dans la cour)
  out.push([STOP[0] + 1.6, STOP[2] + 1.4, 1.5, 0.8], [STOP[0] - 3.0, STOP[2] - 1.2, 1.2, 0.7], [-4.0, 2.6, 1.4, 0.7], [38, -2, 1.6, 1.0], [44, 3, 1.3, 0.8], [36, 5, 1.0, 0.6]);
  return out;
})();

// ================================================================== Façades
function fenetre(L: ListeO, M: M4, x: number, y: number, l: number, h: number, volet: string): void {
  FEN.push({ M, x, y, l, h });
  bx(L, [x, y, 0.02], [l, h, 0.06], VERRE, "lisse", undefined, M);
  bx(L, [x, y, 0.08], [0.07, h, 0.05], BLANC, "mat", undefined, M);
  bx(L, [x, y + h * 0.15, 0.08], [l, 0.07, 0.05], BLANC, "mat", undefined, M);
  bx(L, [x, y - h / 2 - 0.07, 0.14], [l + 0.3, 0.1, 0.26], BLANC, "mat", undefined, M);
  bx(L, [x, y + h / 2 + 0.07, 0.1], [l + 0.2, 0.12, 0.18], BLANC, "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [x + s * (l / 2 + 0.26), y, 0.09], [0.46, h + 0.05, 0.06], volet, "mat", undefined, M);
}
function facade(L: ListeO, f: Facade, g: number): void {
  const { w, p, h } = f;
  const M = tr(null, [f.cx, 0, f.cz], [0, f.ry, 0]);
  if (f.loin) {
    bx(L, [0, h / 2, 0], [w, h, p], f.mur, "mat", undefined, M);
    bx(L, [0, h + 0.15, 0], [w + 0.3, 0.3, p + 0.3], "#3A3E48", "mat", undefined, M);
    bx(L, [w * 0.25, h + 1.0, -0.5], [0.6, 1.6, 0.6], "#5A4A44", "mat", undefined, M);
    for (const y of [h - 2.6, h - 5.4]) for (const x of [-w / 4, w / 4]) {
      FEN.push({ M, x, y, l: 0.9, h: 1.2 });
      bx(L, [x, y, p / 2 + 0.03], [0.9, 1.2, 0.04], VERRE, "lisse", undefined, M);
    }
    return;
  }
  const z = p / 2;
  const Mf = tr(M, [0, 0, z], undefined);
  // corps, soubassement, corniche, toit plat, cheminée, bandeaux d'étage
  bx(L, [0, h / 2, 0], [w, h, p], f.mur, "mat", undefined, M);
  bx(L, [0, 0.45, z + 0.06], [w + 0.04, 0.9, 0.12], "#5A5650", "mat", undefined, M);
  bx(L, [0, h + 0.18, 0.15], [w + 0.4, 0.36, p + 0.3], f.corniche, "mat", undefined, M);
  bx(L, [0, h + 0.45, 0], [w + 0.1, 0.2, p], "#3A3E48", "mat", undefined, M);
  if (g % 3 !== 2) {
    bx(L, [(g % 2 ? 1 : -1) * w * 0.28, h + 1.2, -p * 0.2], [0.7, 1.6, 0.7], "#8A5A44", "mat", undefined, M);
    bx(L, [(g % 2 ? 1 : -1) * w * 0.28, h + 2.05, -p * 0.2], [0.85, 0.14, 0.85], "#5A3E30", "mat", undefined, M);
  }
  for (const y of [3.4, 6.2]) if (y < h - 1) bx(L, [0, y - 0.1, z + 0.05], [w + 0.02, 0.14, 0.1], f.corniche, "mat", undefined, M);
  // étages : deux fenêtres par étage
  const etages = [4.8, 7.6].filter((y) => y < h - 1.0);
  for (const y of etages) for (const x of [-w / 4.2, w / 4.2]) fenetre(L, Mf, x, y, 1.05, 1.45, f.volet);
  // rez-de-chaussée
  const xP = f.boutique ? -(w / 2 - 1.1) : w / 2 - 1.3;
  bx(L, [xP, 1.15, z + 0.03], [1.1, 2.3, 0.1], f.porte, "mat", undefined, M);
  bx(L, [xP, 2.42, z + 0.07], [1.36, 0.16, 0.12], BLANC, "mat", undefined, M);
  sp(L, [xP + 0.35, 1.1, z + 0.12], [0.1, 0.1, 0.06], "#C8A040", "metal", undefined, M);
  if (f.boutique === "boulangerie" || f.boutique === "fleuriste") {
    const xv0 = xP + 0.8;
    const xv1 = w / 2 - 0.35;
    const lv = xv1 - xv0;
    pq(L, [(xv0 + xv1) / 2, 1.65, z + 0.04], [lv - 0.1, 1.5], texVitrine(f.boutique === "boulangerie" ? "pains" : "fleurs"), { M, brut: 0.85 });
    for (const x of [xv0, xv1]) bx(L, [x, 1.65, z + 0.1], [0.1, 1.8, 0.1], BLANC, "mat", undefined, M);
    bx(L, [(xv0 + xv1) / 2, 0.82, z + 0.12], [lv, 0.12, 0.18], BLANC, "mat", undefined, M);
    bx(L, [(xv0 + xv1) / 2, 2.5, z + 0.1], [lv, 0.12, 0.14], BLANC, "mat", undefined, M);
    const nom = f.boutique === "boulangerie" ? "BOULANGERIE" : "FLEURISTE";
    pq(L, [0, 3.05, z + 0.08], [w - 0.6, (w - 0.6) / RATIO_ENSEIGNE], texEnseigne(nom, f.boutique === "boulangerie" ? "#F2E2C0" : "#F4F0E6", f.boutique === "boulangerie" ? "#7A2E1E" : "#2E6A3E"), { M, brut: 0.9 });
    if (f.boutique === "fleuriste") {
      // seaux de fleurs sur le trottoir
      const cols = ["#E8404A", "#F2C230", "#E870A8", "#8A5AC8", "#F4F0E6", "#E8782E"];
      for (let i = 0; i < 6; i++) {
        const x = xv0 + 0.3 + i * (lv - 0.6) / 5;
        cy(L, [x, 0.3, z + 0.7], [0.5, 0.6, 0.5], "#8A9098", "metal", undefined, M);
        for (let k = 0; k < 5; k++) sp(L, [x + (alea(i * 5 + k) - 0.5) * 0.4, 0.75 + alea(i * 3 + k) * 0.3, z + 0.7 + (alea(i * 7 + k) - 0.5) * 0.4], [0.2, 0.2, 0.2], cols[(i + k) % cols.length], "mat", undefined, M);
      }
    }
  } else {
    fenetre(L, Mf, f.boutique === "huit" ? -0.6 : -w / 4.2, 1.8, 1.05, 1.3, f.volet);
  }
  if (f.boutique === "huit") pq(L, [xP - 0.95, 1.9, z + 0.1], [0.62, 0.62], texHuit(), { M, brut: 0.95 });
  // auvent rayé au-dessus du rez-de-chaussée
  if (f.auvent) {
    const n = 8;
    for (let i = 0; i < n; i++) bx(L, [-w / 2 + (w / n) * (i + 0.5), 2.85, z + 0.62], [w / n + 0.01, 0.07, 1.35], f.auvent[i % 2], "mat", [0.42, 0, 0], M);
    bx(L, [0, 2.57, z + 1.24], [w, 0.22, 0.05], f.auvent[0], "mat", undefined, M);
  }
  // gouttière : descente sur le bord de la façade ; une sur trois déborde (eau dessinée à part)
  const xg = (g % 2 ? 1 : -1) * (w / 2 - 0.12);
  bx(L, [0, h - 0.05, z + 0.35], [w + 0.1, 0.2, 0.3], "#5A6068", "metal", undefined, M);
  bx(L, [xg, h / 2, z + 0.25], [0.16, h, 0.16], "#5A6068", "metal", undefined, M);
  if (g % 3 === 0) {
    const P = new THREE.Vector3(xg + (g % 2 ? -0.6 : 0.6), h - 0.1, z + 0.55).applyMatrix4(M);
    DEBORDS.push([P.x, P.y, P.z]);
  }
}

// ================================================================== Mobilier
function lampadaire(L: ListeO, p: V3): void {
  cy(L, [p[0], 0.3, p[2]], [0.42, 0.6, 0.42], FER, "metal");
  tube(L, [p[0], 0.5, p[2]], [p[0], H_LAMP, p[2]], 0.15, FER, "metal");
  bx(L, [p[0], H_LAMP + 0.05, p[2]], [0.5, 0.1, 0.5], FER, "metal");
  bx(L, [p[0], H_LAMP + 0.78, p[2]], [0.66, 0.12, 0.66], FER, "metal");
  bx(L, [p[0], H_LAMP + 0.92, p[2]], [0.4, 0.18, 0.4], FER, "metal");
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(L, [p[0] + dx * 0.26, H_LAMP + 0.42, p[2] + dz * 0.26], [0.05, 0.7, 0.05], FER, "metal");
}
function panneauPieds(L: ListeO, p: V3, ry: number, lg: number, haut: number, tex: THREE.Texture, ratio: number): void {
  const M = tr(null, p, [0, ry, 0]);
  const hh = lg / ratio;
  for (const s of [-1, 1]) cy(L, [s * (lg / 2 - 0.15), (haut + hh) / 2, -0.06], [0.1, haut + hh, 0.1], FER, "metal", undefined, M);
  bx(L, [0, haut + hh / 2, -0.06], [lg + 0.12, hh + 0.12, 0.06], "#2A2E36", "metal", undefined, M);
  pq(L, [0, haut + hh / 2, 0.0], [lg, hh], tex, { M, rug: 0.45 });
}
function arretBus(L: ListeO): void {
  const M = tr(null, ARRET, [0, PI, 0]);
  for (const x of [-1.6, 1.6]) bx(L, [x, 1.3, -0.5], [0.12, 2.6, 0.12], FER, "metal", undefined, M);
  bx(L, [0, 2.65, 0], [3.6, 0.12, 1.5], "#3A4048", "metal", undefined, M);
  bx(L, [0, 0.5, -0.4], [2.8, 0.08, 0.45], "#8A6A44", "mat", undefined, M);
  for (const x of [-1.2, 1.2]) bx(L, [x, 0.25, -0.4], [0.08, 0.5, 0.4], FER, "metal", undefined, M);
  pq(L, [1.15, 2.95, 0.3], [1.2, 1.2 / RATIO_ENSEIGNE * 1.4], texEnseigne("ARRÊT", "#1F4E7A", "#F4F0E6"), { M, brut: 0.9 });
}
function ecole(L: ListeO): void {
  // la cour (sol), les murets, le bâtiment, le préau
  pq(L, [(COUR.x0 + COUR.x1) / 2, 0.03, 0], [COUR.x1 - COUR.x0, COUR.z1 - COUR.z0], texCour([8, 8]), { r: [-PI / 2, 0, 0], rug: 0.35 });
  for (const zz of [COUR.z0, COUR.z1]) bx(L, [(COUR.x0 + COUR.x1) / 2 - 1, 0.7, zz], [COUR.x1 - COUR.x0 + 2, 1.4, 0.4], "#B89A7A", "mat");
  for (const [z0, z1] of [[FAC_S, COUR.z1], [COUR.z0, FAC_N]]) bx(L, [COUR.x0 - 1.6, 0.7, (z0 + z1) / 2], [0.4, 1.4, Math.abs(z1 - z0)], "#B89A7A", "mat");
  // grille de l'entrée (deux piliers)
  for (const zz of [-4.6, 4.6]) bx(L, [COUR.x0 - 1.4, 1.2, zz], [0.6, 2.4, 0.6], "#9A7E62", "mat");
  // bâtiment : façade vers l'ouest (-x)
  const f = ECOLE;
  const M = tr(null, [f.cx, 0, f.cz], [0, f.ry, 0]);
  bx(L, [0, f.h / 2, 0], [f.w, f.h, f.p], f.mur, "mat", undefined, M);
  bx(L, [0, f.h + 0.18, 0.15], [f.w + 0.4, 0.36, f.p + 0.3], f.corniche, "mat", undefined, M);
  bx(L, [0, f.h + 1.2, -0.5], [f.w - 2, 2.0, f.p - 2], "#A8432E", "mat", undefined, M);
  const Mf = tr(M, [0, 0, f.p / 2], undefined);
  for (const y of [2.0, 4.9, 7.6]) for (let i = 0; i < 6; i++) {
    const x = -f.w / 2 + 1.7 + i * ((f.w - 3.4) / 5);
    if (y < 3 && Math.abs(x) < 2) continue;
    fenetre(L, Mf, x, y, 1.4, 1.6, f.volet);
  }
  bx(L, [0, 1.3, f.p / 2 + 0.04], [2.0, 2.6, 0.1], f.porte, "mat", undefined, M);
  bx(L, [0, 2.75, f.p / 2 + 0.08], [2.4, 0.2, 0.14], BLANC, "mat", undefined, M);
  pq(L, [0, 3.45, f.p / 2 + 0.06], [4.2, 4.2 / RATIO_ENSEIGNE], texEnseigne("ÉCOLE", "#F4F0E6", "#1F4E7A"), { M, brut: 0.9 });
  // le préau : toit sur poteaux, mur du fond
  const P = PREAU;
  bx(L, [(P.x0 + P.x1) / 2, P.h + 0.15, (P.z0 + P.z1) / 2 - 0.2], [P.x1 - P.x0 + 0.6, 0.3, P.z1 - P.z0 + 0.8], "#5A4A44", "mat");
  bx(L, [(P.x0 + P.x1) / 2, P.h - 0.1, P.z1 + 0.15], [P.x1 - P.x0 + 0.6, 0.3, 0.12], BLANC, "mat");
  for (let i = 0; i <= 6; i++) cy(L, [P.x0 + i * ((P.x1 - P.x0) / 6), P.h / 2, P.z1 - 0.1], [0.3, P.h, 0.3], "#8A2E2A", "lisse");
  bx(L, [(P.x0 + P.x1) / 2, P.h / 2, P.z0 + 0.2], [P.x1 - P.x0, P.h, 0.3], "#C8A888", "mat");
  // un banc, des portemanteaux
  bx(L, [P.x0 + 4, 0.45, P.z0 + 0.9], [4, 0.1, 0.5], "#8A6A44", "mat");
  for (let i = 0; i < 8; i++) sp(L, [P.x0 + 2 + i * 1.4, 1.7, P.z0 + 0.42], [0.12, 0.12, 0.12], "#3A3E48", "metal");
}

// ================================================================== Le décor fixe (calculé une fois)
let memo: ListeO | null = null;
export function decor(): ListeO {
  if (memo) return memo;
  const L = liste();
  FEN.length = 0;
  DEBORDS.length = 0;
  // sol (sous tout), chaussée pavée, trottoirs, bordures, caniveaux
  bx(L, [0, -0.5, 0], [400, 1.0, 400], "#25272C", "mat");
  const lg = RUE.x1 - RUE.x0;
  pq(L, [(RUE.x0 + RUE.x1) / 2, 0.03, 0], [lg, 8.4], texPaves([Math.round(lg / 2.4), 4]), { r: [-PI / 2, 0, 0], rug: 0.22 });
  for (const s of [-1, 1]) {
    bx(L, [(RUE.x0 + RUE.x1) / 2, H_TROT / 2, s * 5.8], [lg, H_TROT, 3.2], TROT, "lisse");
    bx(L, [(RUE.x0 + RUE.x1) / 2, H_TROT / 2 + 0.02, s * 4.28], [lg, H_TROT + 0.04, 0.18], BORD, "lisse");
    bx(L, [(RUE.x0 + RUE.x1) / 2, 0.045, s * 3.98], [lg, 0.03, 0.3], "#1A2230", "lisse");
  }
  // flaques (sombres et brillantes : elles reflètent le ciel et les lumières)
  for (const [x, z, rx, rz] of FLAQUES) {
    if (x > COUR.x0 - 0.5) cy(L, [x, 0.05, z], [rx * 2, 0.02, rz * 2], "#34404F", "lisse");
    else if (Math.abs(z) + rz < 4.0) cy(L, [x, 0.05, z], [rx * 2, 0.02, rz * 2], "#34404F", "lisse");
  }
  FACADES.forEach((f, i) => facade(L, f, i));
  for (const p of LAMPADAIRES) lampadaire(L, p);
  panneauPieds(L, PANNEAU17, 0, L_P17, H_P17, texPanneau17(), RATIO_P17);
  panneauPieds(L, AFFICHE18, 0, L_A18, 1.3, texAffiche18(), RATIO_A18);
  bx(L, [AFFICHE18[0], 1.3 + L_A18 / RATIO_A18 + 0.25, AFFICHE18[2] + 0.05], [L_A18 + 0.4, 0.14, 0.4], "#5A3E30", "mat");
  arretBus(L);
  ecole(L);
  memo = L;
  return L;
}

// ================================================================== Ce qui s'anime
export type Anime = { L: ListeO; F: ListeO };
/** Position du parapluie jaune minuscule dans le ciel, à la fin (vers l'est, au-dessus des toits). */
export const PARA_CIEL: V3 = [STOP[0] + 46, 24, -12];
export function anime(d: DonneesP, T: number, cam: V3, look: V3, o: { sansActeurs?: Set<string>; eclair?: number } = {}): Anime {
  const L = liste();
  const Fm = liste();
  decor();
  const e = E(d);
  const a = ambiance(d, T);
  const me = meteo(d, T);
  const per = periode(d, T);
  const ec = o.eclair ?? (per === "tempete" ? eclair(d, T) : 0);
  // ---------------- lanternes des lampadaires, fenêtres allumées
  for (const p of LAMPADAIRES) {
    bx(L, [p[0], H_LAMP + 0.42, p[2]], [0.46, 0.62, 0.46], a.lampes > 0.6 ? "#FFB45A" : "#E8D8B8", "lum", undefined, null, 0.5 + 2.2 * a.lampes);
    if (a.lampes > 0.6 && Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 60) face(L, [p[0], H_LAMP + 0.42, p[2]], 2.6, 0.5 * a.lampes, cam, texHaloChaud());
    // reflet chaud de la lanterne sur les pavés mouillés, sous le lampadaire
    if (a.lampes > 0.6) pq(L, [p[0], 0.07, p[2] * 0.62], [1.2, 3.2], texHaloChaud(), { r: [-PI / 2, 0, 0], brut: Math.round(0.6 * a.lampes * 10) / 10, additif: true });
  }
  FEN.forEach((f, i) => {
    if (alea(i * 3.7) < a.fenetres * 0.55) bx(L, [f.x, f.y, 0.06], [f.l * 0.94, f.h * 0.94, 0.03], alea(i) > 0.3 ? CHAUD : "#FFE6B0", "lum", undefined, f.M, 0.7 + 0.9 * a.fenetres);
  });
  // ---------------- l'eau : gouttières qui débordent, caniveaux qui ruissellent, ronds dans les flaques, éclaboussures
  const foc: V3 = (() => {
    const dx = look[0] - cam[0];
    const dz = look[2] - cam[2];
    const dl = Math.hypot(dx, dz) || 1;
    const k = Math.min(dl, 10) / dl;
    return [cam[0] + dx * k, 0, cam[2] + dz * k];
  })();
  if (me.pluie > 0.05) {
    DEBORDS.forEach((q, i) => {
      if (Math.hypot(q[0] - cam[0], q[2] - cam[2]) > 45) return;
      const n = 7;
      for (let k = 0; k < n; k++) {
        const u = (((T * 2.2 + k / n + alea(i)) % 1) + 1) % 1;
        const y = q[1] * (1 - u);
        bx(L, [q[0] + 0.04 * Math.sin(T * 9 + k), y, q[2] + 0.18 * u], [0.09, q[1] / n + 0.25, 0.09], "#A8C4E8", "lum", undefined, null, 0.55);
      }
      cy(Fm, [q[0], 0.25, q[2] + 0.2], [0.6, 0.1, 0.6], "#C8DCF4", "pale");
    });
    for (const s of [-1, 1]) for (let i = 0; i < 40; i++) {
      const x = RUE.x0 + ((((i * 2.3 + T * 2.4 * (s > 0 ? 1 : 0.8)) % (RUE.x1 - RUE.x0)) + (RUE.x1 - RUE.x0)) % (RUE.x1 - RUE.x0));
      if (Math.abs(x - cam[0]) > 30) continue;
      bx(L, [x, 0.07, s * 3.98], [0.5, 0.01, 0.06], "#9AB4D8", "lum", undefined, null, 0.5);
    }
    FLAQUES.forEach(([x, z, rx, rz], i) => {
      if (Math.hypot(x - foc[0], z - foc[2]) > 16) return;
      for (let k = 0; k < 3; k++) {
        const u = (((T * 1.7 + alea(i * 7 + k)) % 1) + 1) % 1;
        const px = x + (alea(i * 3 + k + Math.floor(T * 1.7 + alea(i * 7 + k))) - 0.5) * rx;
        const pz = z + (alea(i * 5 + k + Math.floor(T * 1.7 + alea(i * 7 + k))) - 0.5) * rz;
        const r = 0.08 + 0.5 * u;
        cy(Fm, [px, 0.075, pz], [r, 0.005, r], "#C8D8F0", "pale");
      }
    });
    const nE = Math.round(70 * me.pluie);
    for (let i = 0; i < nE; i++) {
      const cyc = Math.floor(T * 6 + alea(i));
      const u = (T * 6 + alea(i)) - cyc;
      const px = foc[0] + (alea(i * 3.1 + cyc * 0.7) - 0.5) * 18;
      const pz = foc[2] + (alea(i * 5.3 + cyc * 1.3) - 0.5) * 18;
      if (Math.hypot(px - cam[0], pz - cam[2]) < 1.5) continue;
      const y0 = Math.abs(pz) > 4.2 && pz > FAC_N && pz < FAC_S ? H_TROT : 0.04;
      const h = Math.sin(PI * u) * 0.12;
      sp(L, [px, y0 + h, pz], [0.05, 0.07, 0.05], "#D8E6F8", "lum", undefined, null, 0.6);
    }
  }
  // ---------------- la PLUIE (traits fins éclairés, pente du vent)
  pluie(L, cam, look, T, me.pluie, me.vent, me.tempete, me.dore);
  // ---------------- l'éclair (dans la direction où regarde la caméra, très loin)
  if (o.eclair !== undefined && ec > 0.25) {
    // miniature : un éclair placé dans l'IMAGE (en haut à droite, dans l'axe de la rue), à 12 m, à côté du parapluie
    const f: V3 = nrm3([look[0] - cam[0], look[1] - cam[1], look[2] - cam[2]]);
    const r: V3 = nrm3([-f[2], 0, f[0]]);
    const u: V3 = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const D = 12;
    const hy = D * Math.tan((47.5 / 2) * (PI / 180));
    const hx = hy * (1080 / 1920);
    const ecran = (sx: number, sy: number): V3 => [cam[0] + f[0] * D + r[0] * sx * hx + u[0] * sy * hy, cam[1] + f[1] * D + r[1] * sx * hx + u[1] * sy * hy, cam[2] + f[2] * D + r[2] * sx * hx + u[2] * sy * hy];
    const pts: Array<[number, number]> = [[0.78, 0.98], [0.7, 0.86], [0.76, 0.76], [0.66, 0.64], [0.72, 0.55], [0.62, 0.42], [0.66, 0.32]];
    for (let k = 0; k + 1 < pts.length; k++) tube(L, ecran(...pts[k]), ecran(...pts[k + 1]), 0.1, "#EEF4FF", "lum", 4.5);
    tube(L, ecran(0.76, 0.76), ecran(0.9, 0.6), 0.06, "#EEF4FF", "lum", 3.5);
    face(L, ecran(0.7, 0.66), 9, 0.35, cam, texHalo());
  } else if (ec > 0.25) {
    const dx = look[0] - cam[0];
    const dz = look[2] - cam[2];
    const dl = Math.hypot(dx, dz) || 1;
    const c: V3 = [cam[0] + (dx / dl) * 120 + (dz / dl) * 30, 70, cam[2] + (dz / dl) * 120 - (dx / dl) * 30];
    let p: V3 = c;
    const g = Math.floor(T * 0.5);
    for (let k = 0; k < 9; k++) {
      const q: V3 = [p[0] + (alea(g * 7 + k) - 0.5) * 9, p[1] - 7, p[2] + (alea(g * 3 + k) - 0.5) * 9];
      tube(L, p, q, 0.9, "#E8F0FF", "lum", 2 + 3 * ec);
      if (k === 4) tube(L, p, [p[0] + 8, p[1] - 10, p[2] + 3], 0.5, "#E8F0FF", "lum", 1.5 + 2 * ec);
      p = q;
    }
  }
  // ---------------- les personnages sont dessinés par Decor.tsx ; ici, les parapluies (tenus et envolés)
  const sc = scene(d, T);
  for (const q of sc.paras) {
    if (![...q.sommet, ...q.manche, ...q.axe].every(Number.isFinite)) continue;
    const m = /^du(\d+)p([ab])$/.exec(q.id);
    if (m && o.sansActeurs?.has(`du${m[1]}${m[2]}`)) continue;
    if (Math.hypot(q.sommet[0] - cam[0], q.sommet[1] - cam[1], q.sommet[2] - cam[2]) < 0.9 + q.R * 0.5 && q.id !== "jaune") continue;
    parapluie(L, q, T);
  }
  // le parapluie jaune minuscule dans le ciel (S9, S10)
  if (T > e.cestP - 0.05) {
    const u = T - e.cestP;
    const q: V3 = [PARA_CIEL[0] + u * 0.4, PARA_CIEL[1] + u * 0.25 + 0.4 * Math.sin(u * 1.3), PARA_CIEL[2]];
    parapluie(L, { id: "ciel", manche: [q[0] - 0.4, q[1] - 0.85, q[2]], sommet: q, axe: [0.42, 0.9, 0.0], R: 1.1, ouv: 1, c: ["#F6C21C", "#F6C21C"], inv: 0.2 }, T);
    face(L, q, 5, 0.4, cam, texHalo());
  }
  return { L, F: Fm };
}

const nrm3 = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
/** Traits de pluie autour du point visé (boîte de 2B de côté), sans ceux qui frôlent l'objectif. */
function pluie(L: ListeO, cam: V3, look: V3, T: number, k: number, vent: number, tempete: number, dore: number): void {
  if (k <= 0.01) return;
  const dx = look[0] - cam[0];
  const dy = look[1] - cam[1];
  const dz = look[2] - cam[2];
  const dl = Math.hypot(dx, dy, dz) || 1;
  const av = Math.min(dl, 7);
  const c: V3 = [cam[0] + (dx / dl) * av, cam[1] + (dy / dl) * av, cam[2] + (dz / dl) * av];
  const B = 8;
  const n = Math.round((420 + 380 * tempete) * k);
  const len = 0.5 + 0.45 * tempete;
  const v = 13 + 6 * tempete;
  const col = dore > 0.3 ? "#FFE2A8" : tempete > 0.5 ? "#B8C8E8" : "#CCD6E2";
  const lum = dore > 0.3 ? 0.9 : tempete > 0.5 ? 0.75 : 0.62;
  const sx = Math.sin(vent);
  const cyv = Math.cos(vent);
  for (let i = 0; i < n; i++) {
    const ox = alea(i * 1.3) * 2 * B;
    const oz = alea(i * 2.9) * 2 * B;
    const oy = alea(i * 5.1) * 2 * B;
    const vv = v * (0.85 + 0.3 * alea(i * 7.7));
    const chute = T * vv;
    const y = c[1] + B - ((((oy + chute * cyv) % (2 * B)) + 2 * B) % (2 * B));
    const x = c[0] - B + ((((ox - chute * sx - c[0]) % (2 * B)) + 2 * B) % (2 * B));
    const z = c[2] - B + ((((oz - c[2]) % (2 * B)) + 2 * B) % (2 * B));
    if (y < 0) continue;
    if (Math.hypot(x - cam[0], y - cam[1], z - cam[2]) < 1.4) continue;
    bx(L, [x, y, z], [0.014, len, 0.014], col, "lum", [0, 0, vent], null, lum);
  }
}
