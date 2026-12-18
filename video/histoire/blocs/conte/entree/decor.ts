/**
 * « Tout le monde a une musique d'entrée… sauf moi ! » (humour) — le décor (listes de boîtes et de plaques), un par LIEU (mémorisé),
 * et les accessoires animés (enceintes et banderoles, portes, grilles, feuilles, tas de papier, cartouche, croissants, confettis, fumée,
 * console). Voir monde.ts pour le plan. Rien d'emprunté : aucun logo, aucune marque ; textes inventés.
 */
import {
  ARBRES,
  ARCHE,
  BOUL,
  BOUTON,
  COMPTOIR,
  CONSOLE,
  EPI,
  FONTAINE,
  GRILLE_Z,
  KIOSQUE,
  LAMPADAIRES,
  LARG_ESC,
  MAIRIE,
  MAISONS_N,
  MAISONS_S,
  NORD,
  OUEST,
  PIECE,
  PIED_MAIRIE,
  PORTE,
  PORTE_CONS,
  PORTE_EPI,
  PORTE_HALL,
  PORTE_RES,
  RANGS_X,
  RANGS_Z,
  SUD,
  TABLES,
  TABLE_H,
  TABLE_T,
  TAPIS,
  TONTON,
  XC,
  XE,
  XH,
  XR,
  type Lieu,
} from "./monde";
import { ENCEINTES, bascule, bouton, cartoucheVol, confettis, croissantsVol, etatEnceinte, feuilles, fumees, panneau, porte, sceneA, tas, type DonneesE, type Ev } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { cartoucheB, croissant } from "./persos";
import { PI, alea, k01, tr, type M4, type V3 } from "./poses";
import {
  RATIO_ARCHE,
  RATIO_BOUTON,
  RATIO_ECRAN,
  RATIO_ENS,
  RATIO_PLAQUE,
  texArche,
  texBanEteinte,
  texBanniere,
  texBouton,
  texCadran,
  texDamier,
  texDrapeau,
  texEcran,
  texEnseigne,
  texFeuille,
  texFumee,
  texGrille,
  texMarbre,
  texNappe,
  texNuit,
  texNumero,
  texParquet,
  texPaves,
  texPlaqueConsole,
  texPortrait,
  texRayon,
  texRayures,
  texRue,
  texTapisRouge,
  texVerre,
  texVitrine,
} from "./toile";

type Tx = ReturnType<typeof texParquet>;
const BLANC = "#F7F2E8";
const BOIS = "#8A5A32";
const BOIS_F = "#5E3A1E";
const OR = "#E8B030";
const TOIT = "#B5523A";
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);

// ================================================================== Murs
type Ouv = { a: number; b: number; y0: number; y1: number };
function rects(a0: number, a1: number, h: number, ouv: Ouv[]): Array<[number, number, number, number]> {
  const o = [...ouv].sort((p, r) => p.a - r.a);
  const r: Array<[number, number, number, number]> = [];
  let u = a0;
  for (const w of o) {
    if (w.a > u) r.push([u, w.a, 0, h]);
    if (w.y0 > 0.01) r.push([w.a, w.b, 0, w.y0]);
    if (w.y1 < h - 0.01) r.push([w.a, w.b, w.y1, h]);
    u = w.b;
  }
  if (u < a1) r.push([u, a1, 0, h]);
  return r;
}
/** Mur le long de x (`axe` "x", centre en z = `fixe`) ou de z (`axe` "z", centre en x = `fixe`), percé d'ouvertures ; faces texturées. */
function mur(L: Liste, axe: "x" | "z", fixe: number, ep: number, a0: number, a1: number, h: number, ouv: Ouv[], couleur: string, faces: { plus?: (l: number, hh: number) => Tx; moins?: (l: number, hh: number) => Tx } = {}): void {
  for (const [u0, u1, y0, y1] of rects(a0, a1, h, ouv)) {
    const uc = (u0 + u1) / 2;
    const yc = (y0 + y1) / 2;
    const du = u1 - u0;
    const dy = y1 - y0;
    if (du < 0.01 || dy < 0.01) continue;
    if (axe === "x") bx(L, [uc, yc, fixe], [du, dy, ep], couleur, "mat");
    else bx(L, [fixe, yc, uc], [ep, dy, du], couleur, "mat");
    for (const s of [1, -1] as const) {
      const f = s > 0 ? faces.plus : faces.moins;
      if (!f) continue;
      const t = f(du, dy);
      if (axe === "x") pq(L, [uc, yc, fixe + s * (ep / 2 + 0.02)], [du, dy], t, { r: [0, s > 0 ? 0 : PI, 0], rug: 0.85 });
      else pq(L, [fixe + s * (ep / 2 + 0.02), yc, uc], [du, dy], t, { r: [0, s > 0 ? PI / 2 : -PI / 2, 0], rug: 0.85 });
    }
  }
}
/** Fenêtre à cadre (repère : centre, face vers +z local). */
function fenetre(L: Liste, M: M4, l: number, h: number, cadre = BLANC, verre = "#6FA8CF"): void {
  bx(L, [0, 0, 0.1], [l + 0.3, h + 0.3, 0.2], cadre, "lisse", undefined, M);
  bx(L, [0, 0, 0.17], [l, h, 0.1], verre, "lisse", undefined, M);
  bx(L, [0, 0, 0.23], [0.08, h, 0.04], cadre, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.12, 0.3], [l + 0.5, 0.1, 0.4], cadre, "lisse", undefined, M);
}
/** Volets ouverts de part et d'autre d'une fenêtre. */
function volets(L: Liste, M: M4, l: number, h: number, c: string): void {
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.55), 0, 0.12], [0.7, h + 0.2, 0.1], c, "mat", undefined, M);
}
/** Arbre rond (tronc + feuillage en cubes). */
function arbre(L: Liste, p: V3, h = 1, g = 0): void {
  const M = tr(null, p, [0, g, 0], h);
  bx(L, [0, 1.6, 0], [0.55, 3.2, 0.55], "#6A4426", "mat", undefined, M);
  bx(L, [0, 4.4, 0], [3.4, 2.6, 3.4], "#3E9A3A", "mat", [0, 0.3, 0], M);
  bx(L, [0.3, 5.5, -0.2], [2.6, 2.0, 2.6], "#4FB044", "mat", [0, 0.9, 0], M);
  bx(L, [-0.2, 6.3, 0.2], [1.6, 1.4, 1.6], "#5CC24E", "mat", [0, 0.5, 0], M);
}
function lampadaire(L: Liste, p: V3): void {
  bx(L, [p[0], 0.25, p[2]], [0.5, 0.5, 0.5], "#2A2E36", "metal");
  bx(L, [p[0], 2.6, p[2]], [0.18, 4.8, 0.18], "#2A2E36", "metal");
  bx(L, [p[0], 5.15, p[2]], [0.6, 0.7, 0.6], "#FFE8B0", "lum", undefined, null, 1.15);
  bx(L, [p[0], 5.6, p[2]], [0.8, 0.18, 0.8], "#2A2E36", "metal");
}
/** Toit à deux pans (le long de x), sur un bâtiment [x0, x1] × [z0, z1] de hauteur h. */
function toit(L: Liste, x0: number, x1: number, z0: number, z1: number, h: number, c = TOIT): void {
  const p = z1 - z0;
  const pente = 0.5;
  const lp = (p / 2 + 0.5) / Math.cos(pente);
  for (const s of [1, -1]) bx(L, [(x0 + x1) / 2, h + Math.sin(pente) * lp * 0.5, (z0 + z1) / 2 + (s * Math.cos(pente) * lp) / 2 - s * 0.05], [x1 - x0 + 0.6, 0.3, lp], c, "mat", [s * pente, 0, 0]);
  // pignons
  for (const x of [x0 + 0.05, x1 - 0.05]) for (let i = 0; i < 4; i++) bx(L, [x, h + 0.35 + i * 0.6, (z0 + z1) / 2], [0.1, 0.6, p * (1 - i / 4.2)], "#E8DCC8", "mat");
}

// ================================================================== LA PLACE
function auvent(L: Liste, x0: number, x1: number, y: number, z: number, c: string): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.6));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) bx(L, [x0 + (i + 0.5) * w, y, z + 0.65], [w + 0.01, 0.1, 1.5], i % 2 ? BLANC : c, "mat", [0.38, 0, 0]);
  bx(L, [(x0 + x1) / 2, y - 0.38, z + 1.33], [x1 - x0, 0.3, 0.06], c, "mat");
}
/** Une boutique de la rangée nord (façade à z = NORD) : porte, deux vitrines, auvents, enseigne, toit. */
function boutique(L: Liste, b: { x0: number; x1: number; h: number; c: string; porte: number }, nom: string, ens: [string, string, string], auv: string, vit: string): void {
  const { x0, x1, h, c, porte } = b;
  const d = PORTE.l / 2;
  const ouv: Ouv[] = [{ a: porte - d, b: porte + d, y0: 0, y1: PORTE.h }];
  const vg: [number, number] = [x0 + 1.1, porte - d - 1.0];
  const vd: [number, number] = [porte + d + 1.0, x1 - 1.1];
  for (const v of [vg, vd]) if (v[1] - v[0] > 1.4) ouv.push({ a: v[0], b: v[1], y0: 1.0, y1: 3.5 });
  mur(L, "x", NORD - 0.3, 0.6, x0, x1, h, ouv, c);
  // corps du bâtiment, intérieur visible par la porte
  bx(L, [(x0 + x1) / 2, h / 2, NORD - 6.2], [x1 - x0, h, 8.6], c, "mat");
  bx(L, [porte, 2.1, NORD - 1.75], [PORTE.l + 2.4, 4.2, 0.3], "#4A3424", "mat");
  bx(L, [porte, 4.3, NORD - 1.0], [PORTE.l + 2.4, 0.2, 1.6], "#3A2A20", "mat");
  for (const s of [1, -1]) bx(L, [porte + s * (d + 1.25), 2.1, NORD - 1.0], [0.1, 4.2, 1.6], "#5A4030", "mat");
  bx(L, [porte, 1.0, NORD - 1.3], [2.0, 2.0, 0.5], "#C89A5A", "lisse");
  // vitrines (verre opaque à reflets, sur le plan médian du mur)
  for (const v of [vg, vd]) {
    if (v[1] - v[0] <= 1.4) continue;
    pq(L, [(v[0] + v[1]) / 2, 2.25, NORD - 0.3], [v[1] - v[0], 2.5], texVitrine(vit), { rug: 0.25 });
    bx(L, [(v[0] + v[1]) / 2, 0.95, NORD + 0.15], [v[1] - v[0] + 0.3, 0.12, 0.3], BLANC, "lisse");
    auvent(L, v[0] - 0.2, v[1] + 0.2, 3.95, NORD, auv);
  }
  // encadrement de la porte
  bx(L, [porte, PORTE.h + 0.12, NORD + 0.06], [PORTE.l + 0.5, 0.24, 0.14], BLANC, "lisse");
  for (const s of [1, -1]) bx(L, [porte + s * (d + 0.13), PORTE.h / 2, NORD + 0.06], [0.24, PORTE.h, 0.14], BLANC, "lisse");
  // soubassement, corniche
  bx(L, [(x0 + x1) / 2, 0.35, NORD + 0.05], [x1 - x0, 0.7, 0.12], "#9A8A78", "mat");
  bx(L, [(x0 + x1) / 2, h - 0.2, NORD + 0.15], [x1 - x0 + 0.3, 0.4, 0.3], BLANC, "lisse");
  // enseigne
  const eh = Math.min(1.1, h - 7.0);
  const ew = eh * RATIO_ENS;
  bx(L, [porte, h - 0.55 - eh / 2 - 0.1, NORD + 0.15], [ew + 0.24, eh + 0.24, 0.3], ens[2], "lisse");
  pq(L, [porte, h - 0.55 - eh / 2 - 0.1, NORD + 0.33], [ew, eh], texEnseigne(nom, ens[0], ens[1], ens[2]), { rug: 0.5 });
  toit(L, x0, x1, NORD - 10.5, NORD + 0.2, h);
}
/** Maison (rangée sud, rue nord…) : façade tournée de `ry` (0 = vers +z), coin bas gauche vu de face en `p`. */
function maison(L: Liste, p: V3, ry: number, l: number, h: number, c: string, porteX = -1, prof = 8): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [l / 2, h / 2, -prof / 2], [l, h, prof], c, "mat", undefined, M);
  bx(L, [l / 2, h + 0.2, -prof / 2], [l + 0.4, 0.4, prof + 0.4], TOIT, "mat", undefined, M);
  bx(L, [l / 2, h + 1.0, -prof / 2], [l - 0.6, 1.2, prof - 1.2], TOIT, "mat", undefined, M);
  const n = Math.max(1, Math.floor(l / 3.4));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((h - 1.5) / 3.2));
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pas;
      if (e === 0 && (porteX < 0 ? i === Math.floor(n / 2) : Math.abs(x - porteX) < pas / 2)) {
        bx(L, [x, 1.6, 0.06], [1.8, 3.2, 0.12], "#7A4A2A", "lisse", undefined, M);
        bx(L, [x + 0.55, 1.6, 0.16], [0.14, 0.14, 0.1], OR, "metal", undefined, M);
        continue;
      }
      const W = tr(M, [x, 2.2 + e * 3.2, 0]);
      fenetre(L, W, 1.3, 1.6);
      volets(L, W, 1.3, 1.6, alea(i + e * 7 + l) > 0.5 ? "#2E7A5A" : "#3A5AA8");
    }
}
function fontaine(L: Liste): void {
  const [x, , z] = FONTAINE;
  for (const r of [0, PI / 4]) bx(L, [x, 0.45, z], [5.4, 0.9, 5.4], "#D8CFC0", "lisse", [0, r, 0]);
  for (const r of [0, PI / 4]) bx(L, [x, 0.5, z], [4.7, 0.9, 4.7], "#5AB8E0", "lisse", [0, r, 0]);
  bx(L, [x, 1.6, z], [0.7, 2.4, 0.7], "#D8CFC0", "lisse");
  for (const r of [0, PI / 4]) bx(L, [x, 2.8, z], [2.0, 0.3, 2.0], "#D8CFC0", "lisse", [0, r, 0]);
  bx(L, [x, 3.3, z], [0.4, 0.9, 0.4], "#D8CFC0", "lisse");
  bx(L, [x, 3.9, z], [0.5, 0.5, 0.5], OR, "metal", [0, PI / 4, PI / 4]);
}
function kiosque(L: Liste): void {
  const [x, , z] = KIOSQUE;
  for (const r of [0, PI / 4]) bx(L, [x, 0.3, z], [6.6, 0.6, 6.6], "#E8DCC8", "lisse", [0, r, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI + PI / 8;
    bx(L, [x + Math.sin(a) * 3.0, 2.5, z + Math.cos(a) * 3.0], [0.25, 3.8, 0.25], "#2E6A4A", "metal");
    bx(L, [x + Math.sin(a) * 3.0, 1.1, z + Math.cos(a) * 3.0], [0.1, 0.9, 2.2], "#2E6A4A", "metal", [0, a + PI / 2, 0]);
  }
  for (let k = 0; k < 4; k++) for (const r of [0, PI / 4]) bx(L, [x, 4.6 + k * 0.5, z], [7.4 - k * 1.8, 0.5, 7.4 - k * 1.8], k % 2 ? "#F2F2EE" : "#D2302A", "mat", [0, r, 0]);
  bx(L, [x, 6.9, z], [0.3, 0.9, 0.3], OR, "metal");
}
function arche(L: Liste): void {
  const { OUV, HO, PIL, HL, EP } = ARCHE;
  const zc = NORD - 0.9;
  for (const s of [1, -1]) {
    bx(L, [s * (OUV + PIL) / 2, HL / 2, zc], [PIL - OUV, HL, EP], "#E8C27A", "mat");
    bx(L, [s * (OUV + PIL) / 2, 0.6, zc], [PIL - OUV + 0.4, 1.2, EP + 0.4], "#C8A060", "mat");
    // pilastres décoratifs
    bx(L, [s * (OUV + 0.4), HO / 2, NORD + 0.38], [0.5, HO, 0.16], "#F4D898", "lisse");
    bx(L, [s * (PIL - 0.4), HL / 2, NORD + 0.38], [0.5, HL, 0.16], "#F4D898", "lisse");
  }
  bx(L, [0, (HO + HL) / 2, zc], [2 * OUV + 0.02, HL - HO, EP], "#E8C27A", "mat");
  bx(L, [0, HL + 0.2, zc], [2 * PIL + 0.6, 0.4, EP + 0.6], "#C8A060", "mat");
  bx(L, [0, HO + 0.15, NORD + 0.38], [2 * OUV, 0.3, 0.16], "#F4D898", "lisse");
  // l'enseigne BOURG-FANFARE, debout sur le linteau
  const eh = 1.7;
  const ew = eh * RATIO_ARCHE;
  for (const s of [1, -1]) bx(L, [s * ew * 0.35, HL + 0.6, NORD - 0.5], [0.2, 0.8, 0.2], "#8A2A12", "metal");
  bx(L, [0, HL + 0.95 + eh / 2, NORD - 0.5], [ew + 0.3, eh + 0.3, 0.3], "#8A2A12", "lisse");
  pq(L, [0, HL + 0.95 + eh / 2, NORD - 0.32], [ew, eh], texArche(), { lum: 1.05 });
  // la rue derrière l'arche (vers le nord) : maisons de part et d'autre, colline au bout
  const cols = ["#F2A2B8", "#9FCBEB", "#B5E08C", "#F7C873", "#C9B3F0"];
  for (let i = 0; i < 5; i++) {
    const z0 = NORD - 2.3 - i * 10;
    maison(L, [7.2, 0, z0 - 9.6], -PI / 2, 9.6, 8 + (i % 3) * 1.5, cols[i], -1, 8);
    maison(L, [-7.2, 0, z0], PI / 2, 9.6, 8.5 + ((i + 1) % 3) * 1.4, cols[(i + 2) % 5], -1, 8);
  }
  // la rue se ferme sur une maison (façade vers la place) ; collines basses et lointaines derrière
  maison(L, [-8.6, 0, NORD - 52.6], 0, 17.2, 10, "#F2D7A0", -1, 6);
  bx(L, [0, 8, NORD - 75], [120, 16, 4], "#5E9E50", "mat");
  bx(L, [0, 11, NORD - 95], [180, 22, 4], "#8FB8A8", "mat");
}
function grilles(L: Liste, k: number): void {
  const a = k * (PI / 2 - 0.04);
  const larg = ARCHE.OUV - 0.15;
  for (const s of [1, -1]) {
    const M = tr(null, [-s * (ARCHE.OUV - 0.15), 0, GRILLE_Z], [0, -s * a, 0]);
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const x = s * (0.1 + (i / n) * (larg - 0.2));
      const hh = 6.4 + 0.5 * Math.sin((i / n) * PI);
      bx(L, [x, hh / 2, 0], [0.09, hh, 0.09], OR, "metal", undefined, M);
      bx(L, [x, hh + 0.12, 0], [0.2, 0.2, 0.06], OR, "metal", [0, 0, PI / 4], M);
    }
    for (const y of [0.35, 3.3, 6.2]) bx(L, [(s * larg) / 2, y, 0], [larg, 0.14, 0.12], OR, "metal", undefined, M);
    bx(L, [s * (larg / 2), 4.8, 0], [1.0, 1.0, 0.1], OR, "metal", [0, 0, PI / 4], M);
  }
}
function mairie(L: Liste): void {
  const { z0, z1, h, porte, marches, pas, hm } = MAIRIE;
  const PL = 3.4;
  const PH = 4.8;
  const y0 = marches * hm;
  const zc = (z0 + z1) / 2;
  const fen: Ouv[] = [{ a: porte - PL / 2, b: porte + PL / 2, y0, y1: y0 + PH }];
  mur(L, "z", OUEST - 0.3, 0.6, z0, z1, h, fen, "#F2E6CC");
  bx(L, [OUEST - 8.25, h / 2, zc], [12.1, h, z1 - z0], "#F2E6CC", "mat");
  bx(L, [OUEST - 1.4, h - 0.1, zc], [1.6, 0.2, z1 - z0], "#F2E6CC", "mat");
  for (const z of [z0 + 0.15, z1 - 0.15]) bx(L, [OUEST - 1.4, h / 2, z], [1.6, h, 0.3], "#F2E6CC", "mat");
  // intérieur sombre derrière la porte
  bx(L, [OUEST - 2.0, y0 + PH / 2, porte], [0.3, PH + 0.4, PL + 2], "#5A3A2A", "mat");
  bx(L, [OUEST - 1.1, y0 - 0.1, porte], [1.6, 0.2, PL + 2], "#B8A890", "mat");
  // portes (deux battants ouverts vers l'intérieur, contre les tableaux)
  for (const s of [1, -1]) bx(L, [OUEST - 1.0, y0 + PH / 2, porte + s * (PL / 2 + 0.05)], [1.6, PH, 0.12], "#6A3A22", "lisse");
  bx(L, [OUEST + 0.1, y0 + PH + 0.2, porte], [0.3, 0.4, PL + 0.6], "#FFFFFF", "lisse");
  // colonnes (pilastres), fenêtres hautes, corniche, fronton
  for (const dz of [-11, -6, 6, 11]) {
    bx(L, [OUEST + 0.25, h / 2, porte + dz], [0.6, h - 1.2, 1.0], "#FBF4E2", "lisse");
    bx(L, [OUEST + 0.35, 0.5, porte + dz], [0.8, 1.0, 1.3], "#D8CFC0", "lisse");
  }
  for (const dz of [-8.5, 8.5]) for (const y of [3.3, 8.2]) fenetre(L, tr(null, [OUEST, y, porte + dz], [0, PI / 2, 0]), 2.0, 2.6, "#FFFFFF", "#5A8ABF");
  for (const dz of [-3.6, 3.6]) fenetre(L, tr(null, [OUEST, 10.4, porte + dz], [0, PI / 2, 0]), 1.6, 1.6, "#FFFFFF", "#5A8ABF");
  bx(L, [OUEST + 0.3, h - 0.3, zc], [0.8, 0.6, z1 - z0 + 0.6], "#FFFFFF", "lisse");
  for (let i = 0; i < 4; i++) bx(L, [OUEST - 0.3, h + 0.4 + i * 0.7, porte], [1.0, 0.7, 14 - i * 3.6], "#F2E6CC", "mat");
  bx(L, [OUEST - 7.6, h + 0.25, zc], [14, 0.5, z1 - z0 + 0.4], "#4A5A6A", "mat");
  // horloge dans le fronton
  bx(L, [OUEST + 0.1, h + 1.4, porte], [0.3, 2.0, 2.0], OR, "metal", [PI / 4, 0, 0]);
  pq(L, [OUEST + 0.3, h + 1.4, porte], [1.7, 1.7], texCadran(), { r: [0, PI / 2, 0], rug: 0.4 });
  // enseigne MAIRIE (au-dessus de la banderole)
  const eh = 1.15;
  const ew = eh * RATIO_ENS;
  bx(L, [OUEST + 0.15, 9.35, porte], [0.3, eh + 0.24, ew + 0.24], "#2A3A6A", "lisse");
  pq(L, [OUEST + 0.33, 9.35, porte], [ew, eh], texEnseigne("MAIRIE", "#2A3A6A", "#FFFFFF", OR), { r: [0, PI / 2, 0], rug: 0.5 });
  // drapeau sur le toit
  bx(L, [OUEST - 2, h + 3.4, porte], [0.15, 6, 0.15], "#D8D8DC", "metal");
  pq(L, [OUEST - 2, h + 5.6, porte + 1.4], [2.6, 1.7], texDrapeau(), { r: [0, PI / 2, 0], rug: 0.8 });
  pq(L, [OUEST - 2.02, h + 5.6, porte + 1.4], [2.6, 1.7], texDrapeau(), { r: [0, -PI / 2, 0], rug: 0.8 });
  // escalier (même fonction de hauteur que les personnages)
  for (let k = 0; k < marches; k++) {
    const xa = PIED_MAIRIE - (k + 1) * pas;
    const xb = PIED_MAIRIE - k * pas;
    const y = (k + 1) * hm;
    bx(L, [(xa + xb) / 2 - (k === marches - 1 ? 0.3 : 0), y / 2, porte], [xb - xa + (k === marches - 1 ? 0.6 : 0), y, LARG_ESC], k % 2 ? "#E2D8C6" : "#D6CCB8", "lisse");
  }
  for (const s of [1, -1]) bx(L, [(OUEST + PIED_MAIRIE) / 2, y0 / 2 + 0.4, porte + s * (LARG_ESC / 2 + 0.3)], [PIED_MAIRIE - OUEST, y0 + 0.8, 0.6], "#CFC4B0", "lisse");
}
function place(L: Liste): void {
  bx(L, [0, -0.3, -10], [170, 0.6, 130], "#9A8E80", "mat");
  pq(L, [0, 0.005, 7], [130, 64], texPaves(130 / 3, 64 / 3), { r: [-PI / 2, 0, 0], rug: 0.9 });
  pq(L, [0, 0.005, -42.6], [16, 34.8], texPaves(16 / 3, 34.8 / 3), { r: [-PI / 2, 0, 0], rug: 0.9 });
  boutique(L, BOUL, "BOULANGERIE", ["#FFF4DC", "#8A4A1A", "#C8862A"], "#C8862A", "#E8B060");
  boutique(L, EPI, "ÉPICERIE BOUM", ["#E6FFF6", "#1E7A5A", "#2E9A72"], "#2E9A72", "#E8505B");
  boutique(L, TONTON, "CHEZ TONTON", ["#FFF0E6", "#B03A22", "#D2302A"], "#D2302A", "#F2C230");
  for (const m of MAISONS_N) maison(L, [m.x0, 0, NORD], 0, m.x1 - m.x0, m.h, m.c, -1, 10);
  // petites maisons entre les boutiques et l'arche
  maison(L, [-15, 0, NORD], 0, 3.9, 7.2, "#B9E0F2", 99, 2.0);
  maison(L, [11.1, 0, NORD], 0, 3.9, 7.0, "#F7C8A0", 99, 2.0);
  arche(L);
  mairie(L);
  for (const m of MAISONS_S) maison(L, [m.x1, 0, SUD], PI, m.x1 - m.x0, m.h, m.c, -1, 8);
  // fermeture ouest et est de la place
  maison(L, [OUEST - 1, 0, SUD], PI / 2, SUD - MAIRIE.z1 - 0.5, 9, "#F4A86A", -1, 8);
  maison(L, [OUEST - 1, 0, MAIRIE.z0 - 0.5], PI / 2, MAIRIE.z0 - 0.5 - NORD, 9, "#B5E08C", -1, 8);
  maison(L, [60, 0, NORD], -PI / 2, SUD - NORD, 9, "#C9B3F0", -1, 8);
  fontaine(L);
  kiosque(L);
  ARBRES.forEach((a, i) => arbre(L, a, 0.9 + 0.2 * alea(i), i));
  LAMPADAIRES.forEach((p) => lampadaire(L, p));
  // bancs
  for (const [x, z, r] of [[6, 10, 0], [22, 6, PI / 2], [-14, 14, 0]] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, r, 0]);
    bx(L, [0, 0.75, 0], [3, 0.14, 0.9], BOIS, "lisse", undefined, M);
    bx(L, [0, 1.3, -0.4], [3, 0.8, 0.1], BOIS, "lisse", undefined, M);
    for (const s of [1, -1]) bx(L, [s * 1.3, 0.38, 0], [0.12, 0.76, 0.8], "#2A2E36", "metal", undefined, M);
  }
  // guirlandes de fanions au-dessus de la place
  for (const [a, b] of [[[-30, 8.2, NORD + 0.3], [-6, 7.6, 20]], [[30, 8.2, NORD + 0.3], [6, 7.6, 20]]] as Array<[V3, V3]>) {
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const p: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 1.0 * Math.sin(PI * u), a[2] + (b[2] - a[2]) * u];
      bx(L, p, [0.45, 0.5, 0.03], ["#E8505B", "#F2C230", "#4FB3E8", "#7BC67A"][i % 4], "mat", [0, Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, PI / 4]);
    }
  }
}

// ================================================================== INTÉRIEURS
type Piece = { L: number; F: number; H: number };
/** Pièce : sol, mur du fond percé de la porte (rue ensoleillée derrière), murs latéraux, plafond. */
function piece(L: Liste, X: number, P: Piece, sol: (l: number, p: number) => Tx, mur2: (l: number, h: number) => Tx, couleur: string, porteP: { x: number; l: number; h: number } | null, avant = 9, ouest: Ouv[] = []): void {
  const prof = avant - P.F;
  bx(L, [X, -0.3, (P.F + avant) / 2], [2 * P.L + 1.2, 0.6, prof + 1], "#6A5A4A", "mat");
  pq(L, [X, 0.005, (P.F + avant) / 2], [2 * P.L, prof], sol(2 * P.L, prof), { r: [-PI / 2, 0, 0], rug: 0.45 });
  mur(L, "x", P.F - 0.3, 0.6, X - P.L - 0.6, X + P.L + 0.6, P.H, porteP ? [{ a: porteP.x - porteP.l / 2, b: porteP.x + porteP.l / 2, y0: 0, y1: porteP.h }] : [], couleur, { plus: mur2 });
  for (const s of [1, -1]) mur(L, "z", X + s * (P.L + 0.3), 0.6, P.F - 0.6, avant, P.H, s < 0 ? ouest : [], couleur, s > 0 ? { moins: mur2 } : { plus: mur2 });
  bx(L, [X, P.H + 0.2, (P.F + avant) / 2], [2 * P.L + 1.2, 0.4, prof + 1], "#F2EEE6", "sans");
  // plinthes, corniche
  bx(L, [X, 0.15, P.F + 0.05], [2 * P.L, 0.3, 0.1], "#FFFFFF", "lisse");
  for (const s of [1, -1]) bx(L, [X + s * (P.L - 0.05), 0.15, (P.F + avant) / 2], [0.1, 0.3, prof], "#FFFFFF", "lisse");
  bx(L, [X, P.H - 0.15, P.F + 0.1], [2 * P.L, 0.3, 0.2], "#FFFFFF", "lisse");
  if (!porteP) return;
  // la rue derrière la porte, encadrement
  pq(L, [porteP.x, 3.0, P.F - 2.6], [7.5, 7.5 * 1.5], texRue(), { brut: 1.0 });
  bx(L, [porteP.x, -0.05, P.F - 1.4], [porteP.l + 1, 0.1, 2.6], "#9A8E80", "mat");
  for (const s of [1, -1]) bx(L, [porteP.x + s * (porteP.l / 2 + 0.6), 2.5, P.F - 1.5], [1.2, 5, 2.4], couleur, "mat");
  bx(L, [porteP.x, porteP.h + 0.14, P.F + 0.06], [porteP.l + 0.5, 0.28, 0.14], "#FFFFFF", "lisse");
  for (const s of [1, -1]) bx(L, [porteP.x + s * (porteP.l / 2 + 0.13), porteP.h / 2, P.F + 0.06], [0.26, porteP.h, 0.14], "#FFFFFF", "lisse");
}
function plafonnier(L: Liste, p: V3, c = "#FFF2D0"): void {
  bx(L, [p[0], p[1] + 0.6, p[2]], [0.06, 1.2, 0.06], "#2A2A30", "metal");
  bx(L, [p[0], p[1], p[2]], [0.9, 0.35, 0.9], c, "lum", undefined, null, 1.1);
}
function chaise(L: Liste, p: V3, ry: number, c = BOIS): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 1.0, 0], [1.0, 0.12, 1.0], c, "lisse", undefined, M);
  bx(L, [0, 1.75, -0.45], [1.0, 1.4, 0.1], c, "lisse", undefined, M);
  for (const [x, z] of [[0.42, 0.42], [-0.42, 0.42], [0.42, -0.42], [-0.42, -0.42]]) bx(L, [x, 0.5, z], [0.09, 1.0, 0.09], c, "lisse", undefined, M);
}
function epicerie(L: Liste): void {
  const P = PIECE.epicerie;
  piece(L, XE, P, (l, p) => texDamier(l / 2, p / 2), (l, h) => texRayures("#E8F8EE", "#BFE8D0", q(l / 2), q(h / 2)), "#CFEFDC", PORTE_EPI);
  // rayonnages le long des murs (fond à droite de la porte, côtés)
  const rayon = (M: M4, l: number) => {
    bx(L, [0, 1.8, -0.3], [l, 3.6, 0.6], BOIS_F, "mat", undefined, M);
    pq(L, [0, 1.8, 0.02], [l - 0.2, 3.4], texRayon(), { M, rug: 0.7 });
    for (let i = 0; i < 5; i++) bx(L, [0, 0.1 + i * 0.86, 0.05], [l, 0.08, 0.1], "#3A2614", "mat", undefined, M);
  };
  rayon(tr(null, [XE + 4.6, 0, P.F + 0.6]), 9.5);
  rayon(tr(null, [XE - P.L + 0.6, 0, -3.0], [0, PI / 2, 0]), 7);
  rayon(tr(null, [XE + P.L - 0.6, 0, 1.4], [0, -PI / 2, 0]), 8);
  // le comptoir et la caisse
  const { x0, x1, z, p, h } = COMPTOIR;
  bx(L, [(x0 + x1) / 2, h / 2, z - p / 2], [x1 - x0, h, p], "#2E9A72", "lisse");
  bx(L, [(x0 + x1) / 2, h + 0.06, z - p / 2], [x1 - x0 + 0.2, 0.12, p + 0.2], "#F2EEE6", "lisse");
  bx(L, [x0 + 1.3, h + 0.45, z - p / 2], [1.1, 0.7, 0.9], "#3A3A44", "lisse", [0, 0.3, 0]);
  bx(L, [x0 + 1.3, h + 0.92, z - p / 2 - 0.1], [0.8, 0.35, 0.1], "#7AE0A0", "lum", [0.3, 0.3, 0], null, 1.0);
  // cagettes de fruits devant
  for (let i = 0; i < 4; i++) {
    const M = tr(null, [XE + 4.2 + i * 1.5, 0, 3.5], [0, 0.1 * i, 0]);
    bx(L, [0, 0.45, 0], [1.4, 0.9, 1.0], "#C89A5A", "mat", undefined, M);
    for (let k = 0; k < 6; k++) bx(L, [-0.45 + (k % 3) * 0.45, 0.98, -0.22 + Math.floor(k / 3) * 0.44], [0.36, 0.36, 0.36], ["#E8303A", "#F2A020", "#7BC23A", "#F2D030"][i], "lisse", [0, k, 0.3], M);
  }
  plafonnier(L, [XE - 2, P.H - 1.6, -2]);
  plafonnier(L, [XE + 4, P.H - 1.6, -2]);
}
function resto(L: Liste): void {
  const P = PIECE.resto;
  piece(L, XR, P, (l, p) => texParquet(l / 3, p / 3), (l, h) => texRayures("#F8E8C8", "#EBD2A2", q(l / 2), q(h / 2)), "#E8C890", PORTE_RES);
  for (const t of TABLES) {
    const [x, , z] = t.p;
    bx(L, [x, TABLE_H - 0.06, z], [TABLE_T.l, 0.12, TABLE_T.p], "#FFFFFF", "mat");
    pq(L, [x, TABLE_H + 0.005, z], [TABLE_T.l + 0.1, TABLE_T.p + 0.1], texNappe(), { r: [-PI / 2, 0, 0], rug: 0.8 });
    bx(L, [x, TABLE_H / 2, z], [0.3, TABLE_H, 0.3], "#2A2A30", "metal");
    bx(L, [x, 0.05, z], [1.0, 0.1, 1.0], "#2A2A30", "metal");
    // assiettes, verres, numéro
    for (const s of [1, -1]) {
      bx(L, [x + s * 0.65, TABLE_H + 0.04, z], [0.6, 0.05, 0.6], "#FFFFFF", "lisse");
      bx(L, [x + s * 0.65, TABLE_H + 0.17, z - 0.5], [0.14, 0.26, 0.14], "#CFE8F5", "lisse");
    }
    const N = tr(null, [x, TABLE_H + 0.25, z + 0.55]);
    bx(L, [0, 0, -0.03], [0.42, 0.42, 0.04], "#B0141E", "lisse", undefined, N);
    pq(L, [0, 0, 0.0], [0.38, 0.38], texNumero(t.n), { M: N, rug: 0.5 });
    // chaises côté nord (les clients assis regardent vers +z), une chaise vide côté sud
    for (const dx of t.n === 2 ? [-0.7, 0.8] : [0]) chaise(L, [x + dx, 0, z - 1.75], 0, t.n === 4 ? "#8A2A2E" : BOIS);
    if (t.n !== 4) chaise(L, [x, 0, z + 1.75], PI);
  }
  // bar au fond à gauche, bouteilles, appliques
  bx(L, [XR - 7.4, 0.9, P.F + 1.5], [5, 1.8, 1.2], BOIS_F, "lisse");
  bx(L, [XR - 7.4, 1.85, P.F + 1.5], [5.2, 0.1, 1.4], "#E8D8B8", "lisse");
  for (let i = 0; i < 10; i++) bx(L, [XR - 9.4 + i * 0.45, 3.2, P.F + 0.3], [0.22, 0.7, 0.22], ["#2E7A3A", "#8A1A2A", "#C8A040"][i % 3], "lisse");
  bx(L, [XR - 7.4, 2.8, P.F + 0.3], [5, 0.08, 0.5], BOIS, "lisse");
  for (const x of [XR + 3, XR + 8]) bx(L, [x, 4.6, P.F + 0.2], [0.6, 0.6, 0.3], "#FFD08A", "lum", undefined, null, 1.3);
  plafonnier(L, [XR - 4, P.H - 1.4, -1]);
  plafonnier(L, [XR + 4, P.H - 1.4, -1]);
}
function hall(L: Liste): void {
  const P = PIECE.hall;
  piece(L, XH, P, (l, p) => texMarbre(l / 4, p / 4), (l, h) => texRayures("#F4ECDC", "#E6D8BC", q(l / 2), q(h / 2)), "#E8DCC4", PORTE_HALL, 10);
  // tapis rouge
  pq(L, [XH, 0.012, (P.F + TAPIS.z1) / 2], [TAPIS.l, TAPIS.z1 - P.F], texTapisRouge((TAPIS.z1 - P.F) / 3), { r: [-PI / 2, 0, 0], rug: 0.9 });
  // chaises d'apparat de part et d'autre du tapis
  for (const z of RANGS_Z) for (const dx of RANGS_X) for (const s of [1, -1]) chaise(L, [XH + s * dx, 0, z], s < 0 ? PI / 2 - 0.45 : -PI / 2 + 0.45, "#8A1A2A");
  // colonnes, portraits, drapeaux, lustres
  for (const s of [1, -1]) {
    for (const z of [-7, 1]) {
      bx(L, [XH + s * 10.2, P.H / 2, z], [1.0, P.H, 1.0], "#FBF4E2", "lisse");
      bx(L, [XH + s * 10.2, 0.4, z], [1.3, 0.8, 1.3], "#D8CFC0", "lisse");
    }
    const M = tr(null, [XH + s * 6.2, 5.2, P.F + 0.08]);
    bx(L, [0, 0, 0], [2.2, 2.8, 0.12], OR, "metal", undefined, M);
    pq(L, [0, 0, 0.08], [1.8, 2.4], texPortrait(s > 0 ? 0 : 1), { M, rug: 0.6 });
    bx(L, [XH + s * 3.1, 3.5, P.F + 0.5], [0.1, 7, 0.1], OR, "metal");
    pq(L, [XH + s * 3.1 - s * 0.75, 6.2, P.F + 0.55], [1.4, 0.95], texDrapeau(), { rug: 0.8 });
  }
  for (const z of [-5, 1]) {
    bx(L, [XH, P.H - 0.9, z], [0.08, 1.8, 0.08], OR, "metal");
    for (const r of [0, PI / 4]) bx(L, [XH, P.H - 2.0, z], [1.8, 0.3, 1.8], OR, "metal", [0, r, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI;
      bx(L, [XH + Math.sin(a) * 0.95, P.H - 1.7, z + Math.cos(a) * 0.95], [0.18, 0.34, 0.18], "#FFF0C0", "lum", undefined, null, 1.6);
    }
  }
}
function console_(L: Liste): void {
  const P = PIECE.console;
  piece(L, XC, P, (l, p) => texParquet(l / 3, p / 3), (l, h) => texRayures("#2A3450", "#232C44", q(l / 2), q(h / 2)), "#2A3450", null, 9, [{ a: PORTE_CONS.z - PORTE_CONS.l / 2, b: PORTE_CONS.z + PORTE_CONS.l / 2, y0: 0, y1: PORTE_CONS.h }]);
  for (const s of [1, -1]) bx(L, [XC - P.L + 0.06, PORTE_CONS.h / 2, PORTE_CONS.z + s * (PORTE_CONS.l / 2 + 0.13)], [0.14, PORTE_CONS.h, 0.26], "#C8CCD2", "lisse");
  bx(L, [XC - P.L + 0.06, PORTE_CONS.h + 0.14, PORTE_CONS.z], [0.14, 0.28, PORTE_CONS.l + 0.5], "#C8CCD2", "lisse");
  bx(L, [PORTE_CONS.x - 1.6, -0.05, PORTE_CONS.z], [2.6, 0.1, PORTE_CONS.l + 1], "#3A3A44", "mat");
  // la porte latérale (mur ouest), fermée sauf à l'entrée du héros : sa baie, la nuit derrière
  pq(L, [PORTE_CONS.x - 2.2, 2.5, PORTE_CONS.z], [6, 6], texNuit(), { r: [0, PI / 2, 0], brut: 0.6 });
  // grande fenêtre de nuit (mur du fond)
  const W = tr(null, [XC - 5.5, 3.8, P.F]);
  bx(L, [0, 0, 0.1], [3.4, 2.6, 0.2], "#1A1E2A", "lisse", undefined, W);
  pq(L, [0, 0, 0.22], [3.0, 2.2], texNuit(), { M: W, brut: 0.85 });
  // le pupitre de la console
  const { x, z, l, h, p } = CONSOLE;
  bx(L, [x, h / 2, z], [l, h, p], "#3A4256", "lisse");
  bx(L, [x, h + 0.08, z], [l + 0.2, 0.16, p + 0.2], "#2A3040", "lisse", [-0.08, 0, 0]);
  for (let i = 0; i < 26; i++) {
    const xx = x - l / 2 + 0.6 + i * ((l - 1.2) / 25);
    if (Math.abs(xx - BOUTON[0]) < 1.1) continue;
    bx(L, [xx, h + 0.2, z + 0.4], [0.06, 0.04, 1.0], "#14161C", "mat");
  }
  for (let i = 0; i < 40; i++) {
    const xx = x - l / 2 + 0.5 + (i % 20) * ((l - 1) / 19);
    if (Math.abs(xx - BOUTON[0]) < 1.0) continue;
    bx(L, [xx, h + 0.24, z - 0.55 + Math.floor(i / 20) * 0.25], [0.12, 0.12, 0.12], ["#FF3A3A", "#3AE06A", "#FFD23A", "#3A8AFF"][i % 4], "lum", undefined, null, 1.6);
  }
  // le rack des écrans (bord arrière du pupitre), la plaque
  bx(L, [x, 2.9, z - p / 2 + 0.15], [l, 2.0, 0.3], "#1E2230", "lisse");
  bx(L, [x, 1.95 + 0.0, z - p / 2 + 0.15], [0.3, 1.0, 0.3], "#1E2230", "lisse");
  const ph = 1.3;
  const pw = ph * RATIO_PLAQUE;
  bx(L, [x, 5.2, P.F + 0.6], [pw + 0.24, ph + 0.24, 0.3], "#C8A040", "metal");
  pq(L, [x, 5.2, P.F + 0.77], [pw, ph], texPlaqueConsole(), { lum: 1.0 });
  // câbles au sol, lampe de bureau
  for (let i = 0; i < 5; i++) bx(L, [x - 4 + i * 2, 0.04, z - p / 2 - 0.6], [0.12, 0.08, 1.5], ["#D23A2A", "#3A8AFF", "#F2C230", "#3AE06A", "#FFFFFF"][i], "lisse", [0, 0.3 * (i - 2), 0]);
  plafonnier(L, [XC + 4, P.H - 1.2, 0], "#8AA8FF");
}

const memo = new WeakMap<Ev, Map<Lieu, Liste>>();
/** Le décor fixe du lieu (mémorisé). */
export function decor(d: DonneesE, lieu: Lieu): Liste {
  let m = memo.get(d.e);
  if (!m) {
    m = new Map();
    memo.set(d.e, m);
  }
  let L = m.get(lieu);
  if (!L) {
    L = liste();
    if (lieu === "place") place(L);
    else if (lieu === "epicerie") epicerie(L);
    else if (lieu === "resto") resto(L);
    else if (lieu === "hall") hall(L);
    else console_(L);
    m.set(lieu, L);
  }
  return L;
}

// ================================================================== Accessoires animés
/** Une enceinte municipale (bois, grille dorée, voyant, fente à papier) et sa banderole. */
function enceintes(L: Liste, d: DonneesE, T: number, lieu: Lieu): void {
  for (const x of ENCEINTES) {
    if (x.lieu !== lieu) continue;
    const st = etatEnceinte(d, x.id, T);
    const k = x.ech;
    const sh = st.secousse;
    const M = tr(null, [x.p[0] + Math.sin(T * 57) * 0.035 * sh * k * Math.cos(x.ry), x.p[1] + Math.sin(T * 71) * 0.025 * sh, x.p[2] - Math.sin(T * 57) * 0.035 * sh * k * Math.sin(x.ry)], [0, x.ry, Math.sin(T * 43) * 0.035 * sh]);
    const l = 1.7 * k;
    const h = 1.05 * k;
    const p = 0.8 * k;
    bx(L, [0, 0, 0], [l, h, p], "#7A4A2A", "lisse", undefined, M);
    bx(L, [0, 0, -p / 2 - 0.1], [0.3, 0.3, 0.3], "#2A2A30", "metal", undefined, M);
    pq(L, [0, 0.06 * k, p / 2 + 0.02], [l * 0.84, h * 0.66], texGrille(), { M, rug: 0.5 });
    bx(L, [l / 2 - 0.16 * k, h / 2 - 0.13 * k, p / 2 + 0.03], [0.14 * k, 0.14 * k, 0.06], st.voyant, "lum", undefined, M, 2.2);
    bx(L, [0, -h / 2 + 0.1 * k, p / 2 + 0.02], [l * 0.6, 0.07 * k, 0.06], "#0C0C10", "mat", undefined, M);
    // la feuille qui sort de la fente quand l'enceinte « imprime »
    if (st.papier > 0) {
      const u = (T * 2.2) % 1;
      const G = tr(M, [0, -h / 2 - 0.25 * k * u, p / 2 + 0.06 + 0.1 * u], [-0.5 - 0.6 * u, 0, 0.1 * Math.sin(T * 30)]);
      pq(L, [0, -0.3 * k, 0], [0.5 * k, 0.6 * k], texFeuille(), { M: G, rug: 0.8 });
      pq(L, [0, -0.3 * k, -0.01], [0.5 * k, 0.6 * k], texFeuille(), { M: G, rug: 0.8, r: [0, PI, 0] });
    }
    // la banderole lumineuse
    const B = tr(null, x.ban.p, [0, x.ry, 0]);
    bx(L, [0, 0, -0.17], [x.ban.l + 0.22, x.ban.h + 0.22, 0.24], "#1A1A20", "lisse", undefined, B);
    if (st.ban) pq(L, [0, 0, 0], [x.ban.l, x.ban.h], texBanniere(st.ban), { M: B, lum: 0.3 + 1.3 * st.lum });
    else pq(L, [0, 0, 0], [x.ban.l, x.ban.h], texBanEteinte(), { M: B, rug: 0.5 });
  }
}
function feuille(L: Liste, p: V3, r: V3, s = 1): void {
  const G = tr(null, p, r);
  pq(L, [0, 0, 0.004], [0.6 * s, 0.84 * s], texFeuille(), { M: G, rug: 0.8 });
  pq(L, [0, 0, -0.004], [0.6 * s, 0.84 * s], texFeuille(), { M: G, rug: 0.8, r: [0, PI, 0] });
}
/** Le tas de papier de l'avalanche (S6), autour du héros. */
function tasA(L: Liste, d: DonneesE, T: number): void {
  const h = tas(d, T);
  if (h <= 0.02) return;
  const c: V3 = [0, 0, NORD + 1.4];
  const k = h / 2.25;
  for (let i = 0; i < 5; i++) {
    const r = 2.6 * (1 - i / 5.5) * (0.5 + 0.5 * k);
    const y = (i + 0.5) * (h / 5);
    for (const a of [0, PI / 4]) bx(L, [c[0], y, c[2]], [2 * r, h / 5 + 0.05, 2 * r], i % 2 ? "#F4F4F0" : "#ECECE6", "mat", [0, a + i * 0.2, 0]);
  }
  for (let i = 0; i < 36; i++) {
    const a = alea(i * 3.1) * 2 * PI;
    const u = alea(i * 1.7);
    const rr = 2.6 * (0.5 + 0.5 * k) * (0.25 + 0.75 * u);
    const y = h * (1 - u) * 0.95 + 0.05;
    feuille(L, [c[0] + Math.sin(a) * rr, y, c[2] + Math.cos(a) * rr], [-PI / 2 + (alea(i) - 0.5) * 1.2, a, (alea(i + 5) - 0.5) * 0.8]);
  }
}
/** Portes animées du lieu. */
function portes(L: Liste, d: DonneesE, T: number, lieu: Lieu): void {
  const battant = (hinge: V3, l: number, h: number, a: number, c: string, sens = 1, ry0 = 0) => {
    const M = tr(null, hinge, [0, ry0 - sens * a, 0]);
    bx(L, [(sens * l) / 2, h / 2, 0], [l, h, 0.14], c, "lisse", undefined, M);
    bx(L, [(sens * l) / 2, h * 0.68, 0.0], [l * 0.6, h * 0.34, 0.16], "#9FD0EA", "lisse", undefined, M);
    bx(L, [sens * (l - 0.3), h * 0.48, 0.12], [0.14, 0.14, 0.14], OR, "metal", undefined, M);
    bx(L, [sens * (l - 0.3), h * 0.48, -0.12], [0.14, 0.14, 0.14], OR, "metal", undefined, M);
  };
  const ouv = (k: number) => k * 1.75;
  if (lieu === "place") {
    battant([BOUL.porte - PORTE.l / 2, 0, NORD - 0.3], PORTE.l, PORTE.h, ouv(porte(d, "boul", T)), "#8A4A1A");
    battant([EPI.porte - PORTE.l / 2, 0, NORD - 0.3], PORTE.l, PORTE.h, 0, "#1E7A5A");
    battant([TONTON.porte - PORTE.l / 2, 0, NORD - 0.3], PORTE.l, PORTE.h, 0, "#B03A22");
    grilles(L, porte(d, "grilles", T));
  } else if (lieu === "epicerie") battant([PORTE_EPI.x - PORTE_EPI.l / 2, 0, PIECE.epicerie.F - 0.3], PORTE_EPI.l, PORTE_EPI.h, ouv(porte(d, "epi", T)), "#1E7A5A");
  else if (lieu === "resto") battant([PORTE_RES.x - PORTE_RES.l / 2, 0, PIECE.resto.F - 0.3], PORTE_RES.l, PORTE_RES.h, ouv(porte(d, "res", T)), "#8A2A2E");
  else if (lieu === "hall") {
    const k = ouv(porte(d, "hall", T));
    battant([PORTE_HALL.x - PORTE_HALL.l / 2, 0, PIECE.hall.F - 0.3], PORTE_HALL.l / 2, PORTE_HALL.h, k, "#6A3A22");
    battant([PORTE_HALL.x + PORTE_HALL.l / 2, 0, PIECE.hall.F - 0.3], PORTE_HALL.l / 2, PORTE_HALL.h, k, "#6A3A22", -1);
  } else if (lieu === "console") {
    // porte du mur ouest : charnière au bord sud, ouverture vers l'intérieur (+x)
    const k = porte(d, "cons", T) * 1.6;
    const P = PIECE.console;
    const M = tr(null, [XC - P.L - 0.3, 0, PORTE_CONS.z + PORTE_CONS.l / 2], [0, -PI / 2 - k, 0]);
    bx(L, [-PORTE_CONS.l / 2, PORTE_CONS.h / 2, 0], [PORTE_CONS.l, PORTE_CONS.h, 0.14], "#3A2A20", "lisse", undefined, M);
    bx(L, [-PORTE_CONS.l + 0.3, PORTE_CONS.h * 0.48, 0.12], [0.14, 0.14, 0.14], OR, "metal", undefined, M);
  }
}
/** Le pupitre animé : écrans, panneau arraché, capot de verre, gros bouton HÉROS, curseurs. */
function consoleA(L: Liste, d: DonneesE, T: number): void {
  const { x, z, h, p } = CONSOLE;
  const bas = bascule(d, T);
  const E: Array<[string, string]> = [
    ["POLICIER", "SUPER-HÉROS"],
    ["BOULANGER", "ROCKSTAR"],
    ["MAIRE", "ORCHESTRE"],
    ["VENDEUSE", "DISCO"],
    ["SERVEUR", "VALSE"],
    ["MOI", "IMPRIMANTE"],
  ];
  const sh = 1.0;
  const sw = sh * RATIO_ECRAN;
  E.forEach(([nom, mus], i) => {
    const xx = x + (i - 2.5) * 2.15;
    const moi = nom === "MOI";
    const m = bas ? (moi ? "ÉPIQUE" : "IMPRIMANTE") : mus;
    const mauvais = bas ? !moi : moi;
    const flash = bas ? 1 + 0.6 * Math.exp(-(T - d.e.clicT) / 0.25) : 1;
    pq(L, [xx, 2.95, z - p / 2 + 0.32], [sw, sh], texEcran(nom, m, mauvais), { lum: 0.95 * flash });
  });
  // panneau avant arraché (pied-de-biche)
  const k = panneau(d, T);
  const Mp = tr(null, [x - 2.2, mel(0.72, 0.06, k * k), z + p / 2 + 0.06 + 1.3 * k], [-(PI / 2) * k, 0.3 * k, 0]);
  bx(L, [0, 0, 0], [2.6, 1.1, 0.08], "#4A5268", "metal", undefined, Mp);
  for (const [dx, dy] of [[-1.1, 0.4], [1.1, 0.4], [-1.1, -0.4], [1.1, -0.4]]) bx(L, [dx, dy, 0.05], [0.08, 0.08, 0.04], "#C8CCD2", "metal", undefined, Mp);
  if (k > 0.05) for (let i = 0; i < 7; i++) bx(L, [x - 3.2 + i * 0.32, 0.5 + 0.08 * Math.sin(i), z + p / 2 - 0.02], [0.1, 0.8, 0.06], ["#D23A2A", "#3A8AFF", "#F2C230", "#3AE06A"][i % 4], "lisse", [0, 0, 0.2 * Math.sin(i * 2)]);
  // le bouton HÉROS, son socle, son capot de verre
  const b = bouton(d, T);
  const [bx0, by0, bz0] = BOUTON;
  bx(L, [bx0, by0 - 0.05, bz0], [1.4, 0.14, 1.2], "#F2C230", "lisse");
  for (let i = 0; i < 6; i++) bx(L, [bx0 - 0.6 + i * 0.24, by0 + 0.03, bz0 + 0.5], [0.12, 0.02, 0.2], "#17171C", "mat", [0, 0.6, 0]);
  const yb = by0 + 0.16 - 0.12 * b.appui;
  for (const r of [0, PI / 4]) bx(L, [bx0, yb, bz0 - 0.05], [0.62, 0.26, 0.62], "#D8141E", "lisse", [0, r, 0]);
  bx(L, [bx0, yb + 0.14, bz0 - 0.05], [0.36, 0.04, 0.36], "#FF5A5A", "lisse", [0, PI / 8, 0]);
  const lh = 0.3;
  const lw = lh * RATIO_BOUTON;
  pq(L, [bx0, by0 + 0.04, bz0 + 0.62], [lw, lh], texBouton(), { r: [-0.35, 0, 0], rug: 0.4 });
  const C = tr(null, [bx0, by0 + 0.02, bz0 - 0.55], [-b.capot * 1.9, 0, 0]);
  const vt = texVerre();
  const cw = 1.0;
  const ch = 0.55;
  const cp = 1.0;
  pq(L, [0, ch, cp / 2], [cw, cp], vt, { M: C, alpha: true, r: [-PI / 2, 0, 0] });
  pq(L, [0, ch / 2, cp], [cw, ch], vt, { M: C, alpha: true });
  pq(L, [0, ch / 2, 0], [cw, ch], vt, { M: C, alpha: true, r: [0, PI, 0] });
  for (const s of [1, -1]) pq(L, [(s * cw) / 2, ch / 2, cp / 2], [cp, ch], vt, { M: C, alpha: true, r: [0, (s * PI) / 2, 0] });
  // curseurs (sautent tous au clic)
  for (let i = 0; i < 26; i++) {
    const xx = x - CONSOLE.l / 2 + 0.6 + i * ((CONSOLE.l - 1.2) / 25);
    if (Math.abs(xx - bx0) < 1.1) continue;
    const base = 0.3 + 0.6 * alea(i * 2.3);
    const v = bas ? 0.5 + 0.45 * Math.sin(T * 9 + i) : base;
    bx(L, [xx, h + 0.3, z + 0.4 + (v - 0.5) * 0.9], [0.24, 0.16, 0.14], "#E8E8EE", "lisse");
  }
}
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const CONF = ["#FF3A5A", "#FFD23A", "#3AC8FF", "#7AE05A", "#C87AFF", "#FFFFFF"];

/** Tous les accessoires animés visibles dans le lieu (selon l'instant). */
export function accessoires(d: DonneesE, T: number, lieu: Lieu, cam: V3): Liste {
  const L = liste();
  enceintes(L, d, T, lieu);
  portes(L, d, T, lieu);
  for (const f of feuilles(d, T, lieu)) feuille(L, f.p, f.r, f.s ?? 1);
  if (lieu === "place") {
    tasA(L, d, T);
    for (const c of croissantsVol(d, T)) croissant(L, tr(null, c.p, c.r));
  }
  if (lieu === "hall") {
    const cv = cartoucheVol(d, T);
    if (cv) cartoucheB(L, tr(null, cv.p, cv.r));
    for (const c of confettis(d, T)) bx(L, c.p, [0.16, 0.1, 0.02], CONF[c.c], "lisse", [c.r, c.r * 0.7, c.r * 0.3]);
  }
  for (const f of fumees(d, T, lieu)) {
    const o = Math.round(f.o * 10) / 10;
    if (o <= 0) continue;
    pq(L, f.p, [2 * f.r, 2 * f.r], texFumee(), { alpha: true, opac: o, r: [0, Math.atan2(cam[0] - f.p[0], cam[2] - f.p[2]), 0], rug: 1 });
  }
  if (lieu === "console") consoleA(L, d, T);
  void sceneA;
  void k01;
  return L;
}
