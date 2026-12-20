/**
 * « Règle n°16 » (maisons) — le décor : une petite ville ORIGINALE en plein HIVER, en listes de boîtes, cylindres, sphères et plaques.
 * La grand-rue givrée bordée de maisons HAUTES et ÉTROITES (bleu canard, rouge brique, jaune moutarde, vert menthe, rose…) à pignons
 * pointus enneigés et cheminées qui fument ; la place (panneau « RÈGLE N°16 », fontaine gelée, mairie, panneau d'affichage « RÈGLE N°17 »),
 * guirlandes, réverbères, arbres nus ; le cimetière et son portail ; la LIGNE BLANCHE, le panneau « FIN DE LA VILLE », la lande grise, la
 * mare, la CABANE de l'oncle ; l'intérieur de la cabane (à part, x = 300).
 * Ce qui s'anime : les maisons qui MARCHENT (pattes qui sortent des fondations, pas lourds, poussière de neige, empreintes), les fenêtres
 * allumées la nuit, la fumée, le portail, le mètre ruban, les planches clouées, les portes, le feu, la neige qui tombe.
 */
import * as THREE from "three";
import { AFFICHE17, AFF_L, ARBRES, CABANE0, CABANE1, CIM, FAC_N, FAC_S, FIN_VILLE, FOYER, FONTAINE, H_JAMBE, H_PANNEAU, H_REV, H_TABLE, INT, JOSEPH, LIGNE_X, MAISONS, MARE, NARR0, PANNEAU16, PANNEAU_FIN, PORTAIL, REVERBERES, RY_PANNEAU_FIN, SPEC_JOSEPH, SPEC_NARR, TABLE, TOMBE, al, type Maison, type V3 } from "./monde";
import { E, SPEC_CAB, SPEC_VOIS, etatVois, etatBoul, etatCab, etatMaire, etatNarr, etatPortail, lieu, metre, periode, poussiere, souvenir, traces, xPorte, type DonneesM, type EtatMaison } from "./histoire";
import { SPEC_BOUL, SPEC_MAIRE } from "./monde";
import { bx, cy, liste, neige, pq, sp, tube, type ListeO } from "./objets";
import { PI, alea, lisse, tr, type M4 } from "./poses";
import { velo } from "./persos";
import { RATIO_A17, RATIO_ENSEIGNE, RATIO_FIN, RATIO_P16, RATIO_PHOTO, texAffiche17, texBardage, texCarte, texCrepi, texEnseigne, texFinVille, texGivre, texNeige, texPanneau16, texPhoto, texTrace, texTuiles, texVitrine } from "./toile";

const PIERRE = "#8E8680";
const PIERRE_F = "#6A625C";
const FER = "#22252C";
const BOIS = "#6A4A30";
const BLANC = "#F4F2EC";
const NEIGE = "#F2F6FC";
const VERRE = "#2E3E58";
const CHAUD = "#FFC878";

// ================================================================== Maisons hautes et étroites (repère : centre de la base, façade +z)
/** Hauteur du pignon au-dessus des murs. */
export const pignonH = (s: Maison) => (s.id === "mairie" ? 0.36 : s.id === "cabane" ? 0.5 : 0.85) * s.w;
type Fen = { M: M4; x: number; y: number; l: number; h: number };
type OptM = { fen?: Fen[]; neige: boolean; narr?: boolean; planches?: number; porte?: number; lumFen?: number | null };

function toit(L: ListeO, s: Maison, M: M4, neigeOn: boolean): void {
  const { w, p, h } = s;
  const R = pignonH(s);
  const th = Math.atan2(R, w / 2);
  const lg = Math.hypot(R, w / 2) + 0.55;
  for (const sg of [1, -1]) {
    const n: V3 = [sg * Math.sin(th), Math.cos(th), 0];
    const c: V3 = [sg * (w / 4 + 0.2 * Math.cos(th)), h + R / 2 - 0.2 * Math.sin(th), 0];
    bx(L, [c[0] + n[0] * 0.12, c[1] + n[1] * 0.12, 0], [lg, 0.24, p + 0.6], s.toit, "mat", [0, 0, -sg * th], M);
    if (!s.loin) pq(L, [c[0] + n[0] * 0.25, c[1] + n[1] * 0.25, 0], [lg, p + 0.6], texTuiles(s.toit, [Math.max(1, Math.round(lg / 2)), Math.max(1, Math.round(p / 2))]), { M, r: [-PI / 2, 0, -sg * th], rug: 0.85 });
    if (neigeOn) bx(L, [c[0] + n[0] * 0.34 - sg * 0.15, c[1] + n[1] * 0.34 + 0.1, 0], [lg * 0.82, 0.2, p + 0.7], NEIGE, "mat", [0, 0, -sg * th], M);
  }
  bx(L, [0, h + R + 0.08, 0], [0.4, 0.3, p + 0.7], neigeOn ? NEIGE : s.toit, "mat", undefined, M);
}
/** Pignon plein (prisme), façade et arrière. */
function pignonPlein(L: ListeO, s: Maison, M: M4, z: number, ep: number, couleur: string): void {
  const R = pignonH(s);
  const Pg = tr(M, [0, s.h, z], undefined, [1, R / (s.w / 2), 1]);
  bx(L, [0, 0, 0], [s.w / Math.SQRT2 - 0.03, s.w / Math.SQRT2 - 0.03, ep], couleur, "mat", [0, 0, PI / 4], Pg);
}
/** Pignon de façade de la maison du narrateur : une dalle en tranches, PERCÉE d'une grande fenêtre (la mansarde). */
export const FEN_MANS = { l: 1.8, y0: 0.6, y1: 2.75 };
function pignonPerce(L: ListeO, s: Maison, M: M4, couleur: string): void {
  const R = pignonH(s);
  const n = 28;
  const z = s.p / 2 - 0.1;
  for (let k = 0; k < n; k++) {
    const y0 = (R * k) / n;
    const y1 = (R * (k + 1)) / n;
    const lw = s.w * (1 - (y0 + y1) / 2 / R);
    const yc = s.h + (y0 + y1) / 2;
    if (y1 > FEN_MANS.y0 && y0 < FEN_MANS.y1) {
      const half = (lw - FEN_MANS.l) / 2;
      if (half > 0.02) for (const sg of [-1, 1]) bx(L, [sg * (FEN_MANS.l / 2 + half / 2), yc, z], [half, y1 - y0 + 0.01, 0.2], couleur, "mat", undefined, M);
    } else bx(L, [0, yc, z], [lw, y1 - y0 + 0.01, 0.2], couleur, "mat", undefined, M);
  }
  // cadre blanc, appui enneigé
  const yA = s.h + FEN_MANS.y0;
  const yB = s.h + FEN_MANS.y1;
  bx(L, [0, yA - 0.06, z + 0.1], [FEN_MANS.l + 0.3, 0.14, 0.4], BLANC, "mat", undefined, M);
  bx(L, [0, yB + 0.06, z + 0.06], [FEN_MANS.l + 0.2, 0.12, 0.28], BLANC, "mat", undefined, M);
  for (const sg of [-1, 1]) bx(L, [sg * (FEN_MANS.l / 2 + 0.06), (yA + yB) / 2, z + 0.06], [0.12, yB - yA, 0.28], BLANC, "mat", undefined, M);
  // l'intérieur de la mansarde (mur du fond chaud, plancher, une étagère et un poster de vélo)
  pignonPlein(L, s, M, -s.p / 2 + 0.12, 0.1, "#E8C89A");
  bx(L, [0, s.h + 0.02, 0], [s.w - 0.2, 0.04, s.p - 0.2], "#9A6A44", "mat", undefined, M);
  bx(L, [0, s.h + 1.6, -s.p / 2 + 0.3], [1.6, 0.08, 0.3], BOIS, "mat", undefined, M);
  bx(L, [-0.4, s.h + 1.75, -s.p / 2 + 0.3], [0.3, 0.26, 0.22], "#C8202E", "mat", undefined, M);
  bx(L, [0.3, s.h + 1.72, -s.p / 2 + 0.3], [0.5, 0.2, 0.2], "#2E5A9A", "mat", undefined, M);
}
/** Fenêtre (verre ou allumée) + volets + appui (repère de la façade, face +z). */
function fenetre(L: ListeO, M: M4, x: number, y: number, l: number, h: number, volet: string, neigeOn: boolean, lum: number | null): void {
  if (lum !== null) bx(L, [x, y, 0.03], [l, h, 0.06], CHAUD, "lum", undefined, M, lum);
  else bx(L, [x, y, 0.03], [l, h, 0.06], VERRE, "lisse", undefined, M);
  bx(L, [x, y, 0.08], [0.07, h, 0.04], BLANC, "mat", undefined, M);
  bx(L, [x, y + h * 0.1, 0.08], [l, 0.07, 0.04], BLANC, "mat", undefined, M);
  bx(L, [x, y - h / 2 - 0.06, 0.12], [l + 0.3, 0.1, 0.24], BLANC, "mat", undefined, M);
  if (neigeOn) bx(L, [x, y - h / 2 + 0.03, 0.14], [l + 0.2, 0.08, 0.2], NEIGE, "mat", undefined, M);
  for (const sg of [-1, 1]) bx(L, [x + sg * (l / 2 + 0.28), y, 0.08], [0.5, h + 0.05, 0.06], volet, "mat", undefined, M);
}
/** Une maison complète, dans le repère M. */
function maison(L: ListeO, s: Maison, M: M4, o: OptM): void {
  const { w, p, h } = s;
  const R = pignonH(s);
  // fondations de pierre
  bx(L, [0, 0.3, 0], [w + 0.24, 0.6, p + 0.24], PIERRE, "mat", undefined, M);
  if (s.loin) {
    bx(L, [0, h / 2 + 0.3, 0], [w, h - 0.6, p], s.mur, "mat", undefined, M);
    pignonPlein(L, s, M, 0, p, s.mur);
    toit(L, s, M, o.neige);
    for (const y of [3.4, 6.2]) for (const x of [-w / 4, w / 4]) {
      if (o.fen) o.fen.push({ M, x, y, l: 0.9, h: 1.2 });
      bx(L, [x, y, p / 2 + 0.02], [0.9, 1.2, 0.04], VERRE, "lisse", undefined, M);
    }
    return;
  }
  const alcove = s.boutique === "boulangerie" || s.boutique === "patisserie" || s.boutique === "poste";
  const xP = xPorte(s);
  if (alcove) {
    // boutique : rez-de-chaussée creusé (vitrine en retrait), étages pleins
    bx(L, [0, (h + 3.2) / 2, 0], [w, h - 3.2, p], s.mur, "mat", undefined, M);
    bx(L, [0, 1.9, -1.1], [w, 2.6, p - 2.2], s.mur, "mat", undefined, M);
    for (const sg of [-1, 1]) bx(L, [sg * (w / 2 - 0.2), 1.9, p / 2 - 1.1], [0.4, 2.6, 2.2], s.mur, "mat", undefined, M);
    bx(L, [0, 3.12, p / 2 - 1.1], [w, 0.16, 2.2], "#F4EEE0", "mat", undefined, M);
    // l'intérieur : comptoir, étagères (texture), plafonnier
    const zF = p / 2 - 2.2 + 0.03;
    pq(L, [0.4, 1.8, zF], [w - 1.4, (w - 1.4) / 2], texVitrine(s.boutique === "patisserie" ? "gateaux" : "pains"), { M, brut: 0.7 });
    bx(L, [0.6, 0.95, p / 2 - 1.5], [w - 2.2, 0.9, 0.6], s.boutique === "poste" ? "#2E4A6A" : "#F4EEE0", "mat", undefined, M);
    if (s.boutique === "patisserie") for (let i = 0; i < 4; i++) cy(L, [-0.6 + i * 0.75, 1.55, p / 2 - 1.5], [0.5, 0.3, 0.5], ["#F2A6B8", "#7A4A2E", "#F4F2EC", "#E8C84A"][i], "mat", undefined, M);
    bx(L, [0.4, 3.0, p / 2 - 1.3], [1.6, 0.06, 0.4], "#FFF2D8", "lum", undefined, M, 1.3);
    // la vitrine (verre très pâle, dessiné à part) : montants
    const xv0 = xP + 0.7;
    const xv1 = w / 2 - 0.4;
    for (const x of [xv0, xv1]) bx(L, [x, 1.75, p / 2 - 0.08], [0.1, 2.3, 0.1], s.porte === BLANC ? "#2E3A4A" : BLANC, "mat", undefined, M);
    bx(L, [(xv0 + xv1) / 2, 0.62, p / 2 - 0.08], [xv1 - xv0, 0.12, 0.14], BLANC, "mat", undefined, M);
    bx(L, [(xv0 + xv1) / 2, 2.9, p / 2 - 0.08], [xv1 - xv0, 0.12, 0.14], BLANC, "mat", undefined, M);
    // porte vitrée
    bx(L, [xP, 1.75, p / 2 - 0.12], [1.1, 2.3, 0.08], s.porte, "mat", undefined, M);
    bx(L, [xP, 2.1, p / 2 - 0.07], [0.7, 0.9, 0.04], VERRE, "lisse", undefined, M);
    // enseigne
    const nom = s.boutique === "boulangerie" ? "BOULANGERIE" : s.boutique === "patisserie" ? "PÂTISSERIE" : "POSTE";
    const fond = s.boutique === "poste" ? "#2E4A6A" : s.boutique === "patisserie" ? "#F4F2EC" : "#F2E2C0";
    const encre = s.boutique === "poste" ? "#F2C230" : s.boutique === "patisserie" ? "#C8406A" : "#7A2E1E";
    pq(L, [0, 3.62, p / 2 + 0.04], [w - 0.7, (w - 0.7) / RATIO_ENSEIGNE], texEnseigne(nom, fond, encre), { M, brut: 0.9 });
    // auvent rayé
    for (let i = 0; i < 6; i++) bx(L, [-w / 2 + (w / 6) * (i + 0.5), 3.15, p / 2 + 0.45], [w / 6, 0.08, 1.0], i % 2 ? BLANC : s.boutique === "poste" ? "#2E4A6A" : s.boutique === "patisserie" ? "#E8789A" : "#B5442E", "mat", [0.35, 0, 0], M);
  } else {
    bx(L, [0, h / 2, 0], [w, h, p], s.mur, "mat", undefined, M);
    pq(L, [0, h / 2 + 0.3, p / 2 + 0.015], [w, h - 0.6], texCrepi(s.mur, [Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3))]), { M, rug: 0.95 });
    // porte + marche + perron enneigé
    const ouv = o.porte ?? 0;
    const Mp = tr(M, [xP - 0.55, 0, p / 2 + 0.05], [0, -ouv * 1.4, 0]);
    bx(L, [0.55, 1.75, 0], [1.1, 2.3, 0.1], s.porte, "mat", undefined, Mp);
    sp(L, [0.95, 1.7, 0.08], [0.1, 0.1, 0.1], "#C8A040", "metal", undefined, Mp);
    if (ouv > 0.05) bx(L, [xP, 1.75, p / 2 - 0.02], [1.08, 2.3, 0.04], "#FFE0A8", "lum", undefined, M, 1.4);
    else bx(L, [xP, 1.75, p / 2 - 0.02], [1.08, 2.3, 0.04], "#2A2220", "mat", undefined, M);
    bx(L, [xP, 3.0, p / 2 + 0.1], [1.4, 0.16, 0.14], BLANC, "mat", undefined, M);
    bx(L, [xP, 0.66, p / 2 + 0.45], [1.6, 0.12, 0.8], PIERRE_F, "mat", undefined, M);
    // planches clouées en travers de la porte
    for (let i = 0; i < (o.planches ?? 0); i++) bx(L, [xP, 1.2 + i * 0.65, p / 2 + 0.18], [1.7, 0.26, 0.08], "#B89060", "mat", [0, 0, (i % 2 ? -1 : 1) * 0.28], M);
    // fenêtre du rez-de-chaussée
    const xF = xP > 0 ? -w / 4 - 0.2 : w / 4 + 0.2;
    fenetre(L, M, xF, 1.9, 1.0, 1.3, s.volet, o.neige, null);
    if (o.fen) o.fen.push({ M, x: xF, y: 1.9, l: 1.0, h: 1.3 });
  }
  // étages : deux fenêtres par étage (repère de façade)
  const Mf = tr(M, [0, 0, p / 2]);
  for (let y = 4.7; y < h - 0.9; y += 2.9)
    for (const x of [-w / 4, w / 4]) {
      fenetre(L, Mf, x, y, 1.0, 1.45, s.volet, o.neige, o.lumFen === undefined ? null : o.lumFen);
      if (o.fen) o.fen.push({ M: Mf, x, y, l: 1.0, h: 1.45 });
    }
  // corniche
  bx(L, [0, h - 0.05, p / 2 + 0.1], [w + 0.2, 0.18, 0.22], BLANC, "mat", undefined, M);
  // pignon et toit
  if (o.narr) pignonPerce(L, s, M, s.mur);
  else {
    pignonPlein(L, s, M, 0, p, s.mur);
    // œil-de-bœuf du grenier
    bx(L, [0, h + R * 0.32, p / 2 + 0.02], [0.8, 0.8, 0.06], VERRE, "lisse", undefined, M);
    bx(L, [0, h + R * 0.32 - 0.45, p / 2 + 0.08], [1.0, 0.1, 0.18], BLANC, "mat", undefined, M);
    if (o.fen) o.fen.push({ M, x: 0, y: h + R * 0.32, l: 0.8, h: 0.8 });
  }
  toit(L, s, M, o.neige);
  // cheminée
  if (s.chem >= 0) {
    const xc = (s.chem ? 1 : -1) * w * 0.24;
    const yb = h + R * (1 - Math.abs(xc) / (w / 2));
    bx(L, [xc, yb + 0.6, -p * 0.2], [0.75, 2.2, 0.75], "#8A5A4A", "mat", undefined, M);
    bx(L, [xc, yb + 1.75, -p * 0.2], [0.9, 0.14, 0.9], o.neige ? NEIGE : "#5A4E4A", "mat", undefined, M);
  }
}
/** Sommet de la cheminée (repère de la maison) ou null. */
const chemLocal = (s: Maison): V3 | null => (s.chem < 0 ? null : [(s.chem ? 1 : -1) * s.w * 0.24, s.h + pignonH(s) * (1 - 0.48) + 1.85, -s.p * 0.2]);

/** La mairie : façade claire à colonnes, perron, enseigne MAIRIE, horloge. */
function mairie(L: ListeO, s: Maison, neigeOn: boolean, fen: Fen[]): void {
  const M = tr(null, [s.cx, 0, s.cz], [0, s.ry, 0]);
  const { w, p, h } = s;
  bx(L, [0, 0.3, 0], [w + 0.3, 0.6, p + 0.3], PIERRE, "mat", undefined, M);
  bx(L, [0, h / 2, 0], [w, h, p], s.mur, "mat", undefined, M);
  for (let k = 0; k < 3; k++) bx(L, [0, 0.15 + k * 0.3, p / 2 + 1.3 - k * 0.35], [5.2, 0.3, 0.7], PIERRE, "mat", undefined, M);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) cy(L, [x, 3.0, p / 2 + 0.5], [0.6, 5.4, 0.6], BLANC, "mat", undefined, M);
  bx(L, [0, 5.9, p / 2 + 0.5], [w, 0.5, 1.2], BLANC, "mat", undefined, M);
  pq(L, [0, 6.9, p / 2 + 0.03], [6.4, 6.4 / RATIO_ENSEIGNE], texEnseigne("MAIRIE", "#F4EEDC", "#1E3A6A"), { M, brut: 0.9 });
  bx(L, [0, 1.5, p / 2 + 0.02], [1.8, 2.8, 0.08], s.porte, "mat", undefined, M);
  for (const x of [-3, 3]) fenetre(L, tr(M, [0, 0, p / 2]), x, 2.2, 1.2, 2.0, s.volet, neigeOn, null);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) {
    fenetre(L, tr(M, [0, 0, p / 2]), x, 8.4, 1.1, 1.8, s.volet, neigeOn, null);
    fen.push({ M: tr(M, [0, 0, p / 2]), x, y: 8.4, l: 1.1, h: 1.8 });
  }
  pignonPlein(L, s, M, 0, p, s.mur);
  toit(L, s, M, neigeOn);
  // horloge dans le pignon
  const Mh = tr(M, [0, h + 1.5, p / 2 + 0.1], [PI / 2, 0, 0]);
  cy(L, [0, 0, 0], [1.6, 0.12, 1.6], BLANC, "mat", undefined, Mh);
  bx(L, [0, 0.08, -0.3], [0.08, 0.02, 0.6], FER, "mat", undefined, Mh);
  bx(L, [0.2, 0.08, 0], [0.4, 0.02, 0.08], FER, "mat", undefined, Mh);
}

// ================================================================== Petits objets de la ville
function arbreNu(L: ListeO, p: V3, h: number, g: number, neigeOn: boolean): void {
  const tronc = "#4A3E36";
  tube(L, p, [p[0], p[1] + h * 0.5, p[2]], 0.3 * (h / 7), tronc, "mat");
  for (let k = 0; k < 5; k++) {
    const a = g + k * 1.26;
    const b0: V3 = [p[0], p[1] + h * (0.38 + 0.05 * k), p[2]];
    const b1: V3 = [p[0] + Math.cos(a) * h * 0.26, p[1] + h * (0.72 + 0.1 * alea(g + k)), p[2] + Math.sin(a) * h * 0.26];
    tube(L, b0, b1, 0.13 * (h / 7), tronc, "mat");
    for (let q = 0; q < 2; q++) {
      const a2 = a + (q ? 0.6 : -0.6);
      const b2: V3 = [b1[0] + Math.cos(a2) * h * 0.12, b1[1] + h * 0.14, b1[2] + Math.sin(a2) * h * 0.12];
      tube(L, b1, b2, 0.06 * (h / 7), tronc, "mat");
      if (neigeOn) sp(L, [b2[0], b2[1] + 0.05, b2[2]], [0.28, 0.12, 0.28], NEIGE, "mat");
    }
    if (neigeOn) sp(L, [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2 + 0.12, (b0[2] + b1[2]) / 2], [0.4, 0.14, 0.4], NEIGE, "mat");
  }
}
function reverbere(L: ListeO, p: V3): void {
  cy(L, [p[0], 0.25, p[2]], [0.4, 0.5, 0.4], FER, "metal");
  tube(L, [p[0], 0.4, p[2]], [p[0], H_REV, p[2]], 0.14, FER, "metal");
  bx(L, [p[0], H_REV + 0.05, p[2]], [0.55, 0.1, 0.55], FER, "metal");
  bx(L, [p[0], H_REV + 0.72, p[2]], [0.62, 0.12, 0.62], FER, "metal");
  sp(L, [p[0], H_REV + 0.86, p[2]], [0.28, 0.2, 0.28], NEIGE, "mat");
}
function panneauPieds(L: ListeO, p: V3, ry: number, lg: number, haut: number, tex: THREE.Texture, ratio: number): void {
  const M = tr(null, p, [0, ry, 0]);
  const hh = lg / ratio;
  for (const sg of [-1, 1]) bx(L, [sg * (lg / 2 - 0.2), (haut + hh / 2) / 2, -0.06], [0.14, haut + hh / 2, 0.14], FER, "metal", undefined, M);
  bx(L, [0, haut, -0.05], [lg + 0.12, hh + 0.12, 0.06], FER, "metal", undefined, M);
  pq(L, [0, haut, 0], [lg, hh], tex, { M, brut: 0.92 });
  bx(L, [0, haut + hh / 2 + 0.1, -0.05], [lg + 0.1, 0.12, 0.3], NEIGE, "mat", undefined, M);
}

// ================================================================== Le décor fixe
const FEN_FIXES: Fen[] = [];
const CHEMINEES: V3[] = [];
function ville(): ListeO {
  const L = liste();
  for (const s of MAISONS) {
    if (s.id === "mairie") {
      mairie(L, s, false, FEN_FIXES);
      continue;
    }
    const M = tr(null, [s.cx, 0, s.cz], [0, s.ry, 0]);
    maison(L, s, M, { fen: FEN_FIXES, neige: false });
    const c = chemLocal(s);
    if (c) CHEMINEES.push(new THREE.Vector3(...c).applyMatrix4(M).toArray() as V3);
  }
  // la maison de monsieur Joseph, plantée au bout de la rue, devant le cimetière
  {
    const M = tr(null, JOSEPH, [0, SPEC_JOSEPH.ry, 0]);
    maison(L, SPEC_JOSEPH, M, { fen: FEN_FIXES, neige: false });
  }
  // la place : panneau 16, fontaine gelée, panneau d'affichage (affiche 17), bancs
  panneauPieds(L, PANNEAU16, 0, 2.6, 4.2, texPanneau16(), RATIO_P16);
  {
    const f = FONTAINE;
    cy(L, [f[0], 0.4, f[2]], [5.0, 0.8, 5.0], PIERRE, "mat");
    cy(L, [f[0], 0.78, f[2]], [4.5, 0.06, 4.5], "#BFD8EC", "lisse");
    cy(L, [f[0], 1.5, f[2]], [0.6, 2.2, 0.6], PIERRE, "mat");
    cy(L, [f[0], 2.6, f[2]], [1.6, 0.25, 1.6], PIERRE, "mat");
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      cy(L, [f[0] + Math.cos(a) * 0.75, 2.25, f[2] + Math.sin(a) * 0.75], [0.08, 0.5, 0.08], "#DDEEFF", "lisse");
    }
  }
  {
    // panneau d'affichage en bois, avec un petit toit
    const M = tr(null, [AFFICHE17[0], 0, AFFICHE17[2]], [0, 0, 0]);
    const hh = AFF_L / RATIO_A17;
    for (const sg of [-1, 1]) bx(L, [sg * (AFF_L / 2 + 0.25), 2.0, -0.1], [0.22, 4.0, 0.22], BOIS, "mat", undefined, M);
    bx(L, [0, AFFICHE17[1], -0.12], [AFF_L + 0.5, hh + 0.4, 0.12], "#8A6A4A", "mat", undefined, M);
    bx(L, [0, 4.15, -0.1], [AFF_L + 1.0, 0.16, 0.8], "#4A3A30", "mat", [0.15, 0, 0], M);
  }
  for (const [x, z, ry] of [[-25, -14.5, 0], [-27, -19.5, PI / 2]] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, ry, 0]);
    bx(L, [0, 0.5, 0], [2.0, 0.1, 0.5], BOIS, "mat", undefined, M);
    bx(L, [0, 0.85, -0.22], [2.0, 0.5, 0.08], BOIS, "mat", undefined, M);
    for (const sg of [-1, 1]) bx(L, [sg * 0.85, 0.25, 0], [0.1, 0.5, 0.4], FER, "metal", undefined, M);
  }
  for (const p of REVERBERES) reverbere(L, p);
  // guirlandes en travers de la rue (le fil)
  for (const x of GUIRLANDES) for (let i = 0; i < 16; i++) {
    const a = gPt(x, i / 16);
    const b = gPt(x, (i + 1) / 16);
    tube(L, a, b, 0.03, "#1A1A1E", "mat");
  }
  // le cimetière : muret, portail (piliers), tombes, arbre mort
  {
    const hM = 1.1;
    const mur = (a: V3, b: V3) => {
      const c: V3 = [(a[0] + b[0]) / 2, hM / 2, (a[2] + b[2]) / 2];
      const lg = Math.hypot(b[0] - a[0], b[2] - a[2]);
      bx(L, c, [lg + 0.4, hM, 0.5], PIERRE_F, "mat", [0, Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, 0]);
    };
    mur([CIM.x0, 0, CIM.z0], [CIM.x1, 0, CIM.z0]);
    mur([CIM.x0, 0, CIM.z1], [CIM.x1, 0, CIM.z1]);
    mur([CIM.x0, 0, CIM.z0], [CIM.x0, 0, CIM.z1]);
    mur([CIM.x1, 0, CIM.z0], [CIM.x1, 0, PORTAIL[2] - 1.4]);
    mur([CIM.x1, 0, PORTAIL[2] + 1.4], [CIM.x1, 0, CIM.z1]);
    for (const sg of [-1, 1]) {
      bx(L, [PORTAIL[0], 1.1, PORTAIL[2] + sg * 1.45], [0.7, 2.2, 0.7], PIERRE, "mat");
      sp(L, [PORTAIL[0], 2.35, PORTAIL[2] + sg * 1.45], [0.5, 0.4, 0.5], PIERRE, "mat");
    }
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const x = CIM.x0 + 3 + i * 3.0;
        const z = CIM.z0 + 2.6 + j * 3.6;
        if (Math.abs(z - PORTAIL[2]) < 1.5) continue;
        if (Math.abs(x - TOMBE[0]) < 1.2 && Math.abs(z - TOMBE[2]) < 1.2) continue;
        const g = i * 7 + j;
        const M = tr(null, [x, 0, z], [0, PI / 2 + (alea(g) - 0.5) * 0.2, (alea(g * 3) - 0.5) * 0.1]);
        if (alea(g * 5) > 0.7) {
          bx(L, [0, 0.9, 0], [0.18, 1.8, 0.18], "#7A7470", "mat", undefined, M);
          bx(L, [0, 1.3, 0], [0.9, 0.18, 0.18], "#7A7470", "mat", undefined, M);
        } else {
          bx(L, [0, 0.6, 0], [1.0, 1.2, 0.25], "#9A948E", "mat", undefined, M);
          cy(L, [0, 1.2, 0], [1.0, 0.25, 1.0], "#9A948E", "mat", [PI / 2, 0, 0], M);
        }
        bx(L, [0, 0.08, 0.9], [1.1, 0.16, 1.8], "#8A847E", "mat", undefined, M);
      }
    // la tombe de madame Joseph : plus soignée, un petit vase
    const M = tr(null, TOMBE, [0, PI / 2, 0]);
    bx(L, [0, 0.7, 0], [1.3, 1.4, 0.3], "#B8B2A8", "mat", undefined, M);
    cy(L, [0, 1.4, 0], [1.3, 0.3, 1.3], "#B8B2A8", "mat", [PI / 2, 0, 0], M);
    bx(L, [0, 0.12, 0.95], [1.4, 0.24, 1.9], "#A8A298", "mat", undefined, M);
    cy(L, [0.45, 0.42, 0.35], [0.24, 0.4, 0.24], "#4A5A6A", "lisse", undefined, M);
    arbreNu(L, [CIM.x0 + 4, 0, CIM.z1 - 3], 7.5, 4.2, false);
  }
  // la ligne blanche, le panneau, la lande, la mare, la cabane (bûches, vieux vélo)
  bx(L, [LIGNE_X, 0.035, 0], [0.55, 0.05, 90], "#FAFBFF", "lum", undefined, null, 1.05);
  panneauPieds(L, PANNEAU_FIN, RY_PANNEAU_FIN, 2.2, H_PANNEAU, texFinVille(), RATIO_FIN);
  for (let k = 0; k < 30; k++) {
    const x = LIGNE_X + 4 + alea(k * 3.1) * 60;
    const z = (alea(k * 7.7) - 0.5) * 70;
    if (Math.abs(z - 2) < 6 && x > 80 && x < 100) continue;
    if (Math.abs(z) < 3) continue;
    if (Math.hypot(x - MARE.cx, z - MARE.cz) < MARE.r + 1.5) continue;
    if (k % 3 === 0) sp(L, [x, 0.2, z], [1.2 + alea(k), 0.8, 1.0 + alea(k * 2)], "#7A7670", "mat", [0, alea(k) * 3, 0]);
    else for (let q = 0; q < 5; q++) tube(L, [x, 0, z], [x + (alea(k + q) - 0.5) * 1.2, 0.7 + alea(q * 3 + k) * 0.6, z + (alea(k * 2 + q) - 0.5) * 1.2], 0.05, "#6A5E4A", "mat");
  }
  {
    // bûches et vieux vélo rouge, au sud de la cabane
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) cy(L, [95.4 + j * 0.5 + i * 0.25, 0.25 + i * 0.42, 6.6], [0.45, 1.6, 0.45], "#7A5A3A", "mat", [PI / 2, 0, 0]);
    velo(L, tr(null, [93.4, 0, 6.9], [0, PI / 2, -0.12]), 1.0, "#B8302A");
  }
  for (const [x, z, h, g] of [[66, -12, 6.5, 1.1], [72, 14, 5.5, 2.3], [104, -8, 7.0, 3.7], [88, -14, 6.0, 5.1], [110, 12, 6.5, 6.6]] as Array<[number, number, number, number]>) arbreNu(L, [x, 0, z], h, g, false);
  for (const p of ARBRES) arbreNu(L, p, 7.2, p[0] * 0.37, false);
  // l'intérieur de la cabane (x = 300)
  interieurFixe(L);
  return L;
}
/** Ce qui ne se dessine qu'en hiver (pas dans les souvenirs d'été) : neige des toits, rues givrées, congères. */
function hiver(): ListeO {
  const L = liste();
  for (const s of MAISONS) {
    if (s.loin) continue;
    const M = tr(null, [s.cx, 0, s.cz], [0, s.ry, 0]);
    const R = pignonH(s);
    const th = Math.atan2(R, s.w / 2);
    const lg = Math.hypot(R, s.w / 2) + 0.55;
    for (const sg of [1, -1]) {
      const n: V3 = [sg * Math.sin(th), Math.cos(th), 0];
      const c: V3 = [sg * (s.w / 4 + 0.2 * Math.cos(th)), s.h + R / 2 - 0.2 * Math.sin(th), 0];
      bx(L, [c[0] + n[0] * 0.34 - sg * 0.15, c[1] + n[1] * 0.34 + 0.1, 0], [lg * 0.82, 0.2, s.p + 0.7], NEIGE, "mat", [0, 0, -sg * th], M);
    }
  }
  for (const s of MAISONS.filter((m) => m.loin)) {
    const M = tr(null, [s.cx, 0, s.cz], [0, s.ry, 0]);
    const R = pignonH(s);
    const th = Math.atan2(R, s.w / 2);
    const lg = Math.hypot(R, s.w / 2) + 0.55;
    for (const sg of [1, -1]) bx(L, [sg * (s.w / 4) + sg * 0.25, s.h + R / 2 + 0.3, 0], [lg * 0.85, 0.2, s.p + 0.7], NEIGE, "mat", [0, 0, -sg * th], M);
  }
  // la rue givrée, les trottoirs enneigés, la place
  pq(L, [(CIM.x1 + FIN_VILLE + 2) / 2, 0.02, 0], [FIN_VILLE + 2 - CIM.x1, 10], texGivre([18, 1]), { r: [-PI / 2, 0, 0], rug: 0.55 });
  for (const z of [6.2, -6.2]) {
    bx(L, [(CIM.x1 + FIN_VILLE) / 2, 0.08, z], [FIN_VILLE - CIM.x1, 0.16, 2.4], NEIGE, "mat");
    pq(L, [(CIM.x1 + FIN_VILLE) / 2, 0.17, z], [FIN_VILLE - CIM.x1, 2.4], texNeige([30, 1]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  }
  pq(L, [-21, 0.025, -17.5], [23, 20], texNeige([8, 7]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  // le chemin de terre gelée vers la cabane
  bx(L, [(FIN_VILLE + 92) / 2, 0.015, 1.0], [92 - FIN_VILLE, 0.03, 4.0], "#9A948A", "mat");
  // congères le long des façades
  for (let k = 0; k < 40; k++) {
    const x = CIM.x1 + 1 + k * ((FIN_VILLE - CIM.x1 - 2) / 40);
    for (const z of [FAC_N + 0.3, FAC_S - 0.3]) sp(L, [x, 0.12, z], [1.6 + alea(k) * 1.2, 0.45, 0.7], NEIGE, "mat");
  }
  // neige sur le muret du cimetière et les tombes
  for (const [a, b] of [[[CIM.x0, CIM.z0], [CIM.x1, CIM.z0]], [[CIM.x0, CIM.z1], [CIM.x1, CIM.z1]], [[CIM.x0, CIM.z0], [CIM.x0, CIM.z1]]] as Array<[[number, number], [number, number]]>) {
    const lg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    bx(L, [(a[0] + b[0]) / 2, 1.16, (a[1] + b[1]) / 2], [lg, 0.12, 0.6], NEIGE, "mat", [0, Math.atan2(b[0] - a[0], b[1] - a[1]) + PI / 2, 0]);
  }
  for (const p of ARBRES) sp(L, [p[0], 0.05, p[2]], [2.2, 0.2, 2.2], NEIGE, "mat");
  return L;
}
/** Le souvenir (il y a quatre ans, à la belle saison) : rue pavée sèche, trottoirs, place en herbe. */
function ete(): ListeO {
  const L = liste();
  bx(L, [(CIM.x1 + FIN_VILLE + 2) / 2, 0.015, 0], [FIN_VILLE + 2 - CIM.x1, 0.03, 10], "#8A8278", "mat");
  for (const z of [6.2, -6.2]) bx(L, [(CIM.x1 + FIN_VILLE) / 2, 0.08, z], [FIN_VILLE - CIM.x1, 0.16, 2.4], "#B8B0A4", "mat");
  bx(L, [(FIN_VILLE + 92) / 2, 0.015, 1.0], [92 - FIN_VILLE, 0.03, 4.0], "#A89070", "mat");
  // fleurs dans les jardinières (fenêtres du rez-de-chaussée)
  for (let k = 0; k < 60; k++) {
    const x = CIM.x1 + 2 + al(k) * (FIN_VILLE - CIM.x1 - 4);
    const z = (k % 2 ? FAC_N + 0.35 : FAC_S - 0.35) + (al(k * 3) - 0.5) * 0.2;
    sp(L, [x, 0.35, z], [0.5, 0.4, 0.4], k % 3 ? "#5A9A3A" : "#E8607A", "mat");
  }
  return L;
}

// ------------------------------------------------------------------ L'intérieur de la cabane
function interieurFixe(L: ListeO): void {
  const { cx, cz, w, p, h } = INT;
  const bard = texBardage("#9A6A44", [3, 2]);
  bx(L, [cx, -0.05, cz], [w, 0.1, p], "#6A4A30", "mat");
  pq(L, [cx, 0.005, cz], [w, p], texBardage("#7A5236", [3, 3]), { r: [-PI / 2, 0, 0], rug: 0.8 });
  bx(L, [cx, h + 0.05, cz], [w, 0.1, p], "#5A3E28", "mat");
  for (const x of [-2.2, 0, 2.2]) bx(L, [cx + x, h - 0.12, cz], [0.22, 0.22, p], "#4A3020", "mat");
  // murs (fond, gauche, droite)
  bx(L, [cx, h / 2, cz - p / 2 - 0.05], [w, h, 0.1], "#9A6A44", "mat");
  pq(L, [cx, h / 2, cz - p / 2 + 0.005], [w, h], bard, { rug: 0.85 });
  for (const sg of [-1, 1]) {
    bx(L, [cx + sg * (w / 2 + 0.05), h / 2, cz], [0.1, h, p], "#9A6A44", "mat");
    pq(L, [cx + sg * (w / 2 - 0.005), h / 2, cz], [p, h], bard, { r: [0, -sg * PI / 2, 0], rug: 0.85 });
  }
  // la fenêtre de gauche (la nuit bleue) et son cadre
  bx(L, [cx - w / 2 + 0.02, 1.9, cz + 0.4], [0.04, 1.2, 1.3], "#1A2A5A", "lum", undefined, null, 0.9);
  for (const dz of [-0.68, 0, 0.68]) bx(L, [cx - w / 2 + 0.06, 1.9, cz + 0.4 + dz], [0.06, 1.3, 0.08], BLANC, "mat");
  for (const dy of [-0.63, 0, 0.63]) bx(L, [cx - w / 2 + 0.06, 1.9 + dy, cz + 0.4], [0.06, 0.08, 1.4], BLANC, "mat");
  // la table, les chaises
  const t = TABLE;
  bx(L, [t[0], H_TABLE, t[2]], [2.0, 0.1, 1.2], "#8A5A34", "mat");
  for (const [dx, dz] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) bx(L, [t[0] + dx, H_TABLE / 2, t[2] + dz], [0.1, H_TABLE, 0.1], "#6A4024", "mat");
  for (const [dx, dz, r] of [[-1.4, 0.2, PI / 2], [1.4, -0.3, -PI / 2]] as Array<[number, number, number]>) {
    const M = tr(null, [t[0] + dx, 0, t[2] + dz], [0, r, 0]);
    bx(L, [0, 0.6, 0], [0.6, 0.08, 0.6], "#7A4A2A", "mat", undefined, M);
    bx(L, [0, 1.05, -0.28], [0.6, 0.9, 0.06], "#7A4A2A", "mat", undefined, M);
    for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) bx(L, [a, 0.3, b], [0.06, 0.6, 0.06], "#5A3A20", "mat", undefined, M);
  }
  // nappe, la lampe, une tasse
  bx(L, [t[0], H_TABLE + 0.055, t[2]], [1.5, 0.01, 0.9], "#E8D8B8", "mat");
  cy(L, [t[0] - 0.7, H_TABLE + 0.08, t[2] - 0.35], [0.24, 0.06, 0.24], "#3A3A40", "metal");
  tube(L, [t[0] - 0.7, H_TABLE + 0.08, t[2] - 0.35], [t[0] - 0.7, H_TABLE + 0.6, t[2] - 0.35], 0.04, "#3A3A40", "metal");
  cy(L, [t[0] - 0.7, H_TABLE + 0.66, t[2] - 0.35], [0.5, 0.26, 0.5], "#2E6A4E", "lisse");
  cy(L, [t[0] + 0.7, H_TABLE + 0.12, t[2] - 0.3], [0.16, 0.16, 0.16], "#F4F2EC", "lisse");
  // les QUATRE cartes d'anniversaire en éventail (jamais envoyées)
  // (deux rangées de deux, légèrement de travers : lisibles d'un seul plan vertical, vues du côté sud de la table)
  for (let i = 0; i < 4; i++) {
    const a = [0.07, -0.05, -0.06, 0.08][i];
    pq(L, [t[0] + (i % 2 ? 0.27 : -0.27), H_TABLE + 0.065 + i * 0.004, t[2] + (i < 2 ? -0.21 : 0.21)], [0.5, 0.5 / (640 / 480)], texCarte(i), { r: [-PI / 2, 0, a], brut: 0.9 });
  }
  // les photos du petit sur son vélo (au mur du fond)
  for (const [x, y, s] of [[-1.0, 1.95, 0.9], [0.1, 2.15, 0.6], [-2.2, 2.05, 0.55]] as Array<[number, number, number]>) {
    bx(L, [cx + x, y, cz - p / 2 + 0.03], [s + 0.12, s / RATIO_PHOTO + 0.12, 0.04], "#3A2A1E", "mat");
    pq(L, [cx + x, y, cz - p / 2 + 0.06], [s, s / RATIO_PHOTO], texPhoto(), { brut: 0.9 });
  }
  // la cheminée de pierre (le feu s'anime)
  const f = FOYER;
  bx(L, [f[0], 0.9, f[2] + 0.35], [1.9, 1.8, 0.7], PIERRE, "mat");
  bx(L, [f[0], 0.6, f[2] + 0.72], [1.0, 0.9, 0.06], "#1A1210", "mat");
  bx(L, [f[0], 1.85, f[2] + 0.55], [2.2, 0.14, 0.4], "#6A4A30", "mat");
  bx(L, [f[0], 2.6, f[2] + 0.25], [1.2, 1.4, 0.5], PIERRE, "mat");
  for (let i = 0; i < 2; i++) cy(L, [f[0] - 0.15 + i * 0.3, 0.32, f[2] + 0.55], [0.18, 0.8, 0.18], "#4A2E1A", "mat", [0, 0.4 - i * 0.8, PI / 2]);
  // une étagère : bocaux, un casque de vélo rouge (celui du petit, gardé)
  bx(L, [cx + 2.6, 1.6, cz - p / 2 + 0.25], [1.4, 0.06, 0.4], "#6A4A30", "mat");
  sp(L, [cx + 2.3, 1.82, cz - p / 2 + 0.25], [0.42, 0.3, 0.46], "#C8202E", "lisse");
  for (let i = 0; i < 3; i++) cy(L, [cx + 2.7 + i * 0.2, 1.75, cz - p / 2 + 0.25], [0.14, 0.24, 0.14], ["#E8B830", "#9A5A3A", "#5A8A3A"][i], "lisse");
}

// ------------------------------------------------------------------ Guirlandes
const GUIRLANDES = [-24, -5, 9, 30];
const gPt = (x: number, u: number): V3 => [x + 0.15 * Math.sin(u * 3), 6.6 - 0.9 * Math.sin(PI * u), FAC_N + 0.2 + u * (FAC_S - FAC_N - 0.4)];
const AMPOULES = ["#FFE6A8", "#FF6A5A", "#7AE08A", "#FFD040", "#8AB8FF"];

/** Empreintes devant les façades des maisons fixes de la grand-rue : [x, z, lacet]. */
const PAS_VILLE: Array<[number, number, number]> = (() => {
  const out: Array<[number, number, number]> = [];
  for (const s of MAISONS) {
    if (s.loin || s.boutique === "mairie" || (s.id[0] !== "n" && s.id[0] !== "s" && s.id !== "patisserie" && s.id !== "poste")) continue;
    const M = tr(null, [s.cx, 0, s.cz], [0, s.ry, 0]);
    for (const sg of [-1, 1]) {
      const v = new THREE.Vector3(sg * (s.w / 2 - 0.9), 0, s.p / 2 + 0.9 + (sg > 0 ? 0.5 : 0)).applyMatrix4(M);
      out.push([v.x, v.z, s.ry]);
    }
  }
  return out;
})();
let cache: { fixe: ListeO; hiver: ListeO; ete: ListeO } | null = null;
/** Décor fixe (construit une fois). */
export function decor(): { fixe: ListeO; hiver: ListeO; ete: ListeO } {
  if (!cache) cache = { fixe: ville(), hiver: hiver(), ete: ete() };
  return cache;
}

// ================================================================== Le sol (grille de hauteurs) : neige en ville, lande grise au-delà, collines
const ondule = (x: number, z: number) => Math.sin(x * 0.11 + z * 0.07) * 0.5 + Math.sin(x * 0.05 - z * 0.13) * 0.6;
export function solY(x: number, z: number): number {
  const az = Math.abs(z);
  let y = 0;
  if (az > 28) y += (az - 28) * 0.22 + Math.max(0, az - 60) * 0.35;
  if (x < -95) y += (-95 - x) * 0.3;
  if (x > 125) y += (x - 125) * 0.3;
  if (az > 28 || x < -95 || x > 125) y += ondule(x, z) * 1.6;
  if (x > LIGNE_X + 2 && az < 28 && Math.hypot(x - MARE.cx, z - MARE.cz) > MARE.r + 2) y += Math.max(0, ondule(x, z) * 0.25);
  return y - 0.02;
}
export function solHiver(x: number, z: number, out: { y: number; c: THREE.Color }): void {
  out.y = solY(x, z);
  const n = alea(Math.round(x * 0.7) * 13 + Math.round(z * 0.7) * 7);
  if (x > LIGNE_X + 0.5 && Math.abs(z) < 34 && x < 128) {
    // la lande grise : herbe morte, plaques de neige
    const plaque = n > 0.72;
    if (plaque) out.c.setRGB(0.86, 0.88, 0.92);
    else out.c.setRGB(0.48 + 0.06 * n, 0.46 + 0.05 * n, 0.42 + 0.04 * n);
  } else out.c.setRGB(0.88 + 0.05 * n, 0.91 + 0.04 * n, 0.96);
}
export function solEte(x: number, z: number, out: { y: number; c: THREE.Color }): void {
  out.y = solY(x, z);
  const n = alea(Math.round(x * 0.7) * 13 + Math.round(z * 0.7) * 7);
  if (x > LIGNE_X + 0.5 && Math.abs(z) < 34 && x < 128) out.c.setRGB(0.55 + 0.1 * n, 0.62 + 0.08 * n, 0.3);
  else out.c.setRGB(0.42 + 0.08 * n, 0.6 + 0.08 * n, 0.3);
}

// ================================================================== Pattes de maison
const JAMBE = "#5E5650";
const SOLE = "#7E7670";
function pattes(L: ListeO, em: EtatMaison, s: Maison, T: number): void {
  if (em.lift < 0.02) return;
  const ls = 0.25 + 1.75 * lisse(em.lift);
  const fw: V3 = [Math.sin(em.ry), 0, Math.cos(em.ry)];
  for (let j = 0; j < 4; j++) {
    const hip = em.hanchesM[j];
    const ft = em.pieds[j];
    const mid: V3 = [(hip[0] + ft[0]) / 2, (hip[1] + ft[1]) / 2, (hip[2] + ft[2]) / 2];
    const dist = Math.hypot(hip[0] - ft[0], hip[1] - ft[1], hip[2] - ft[2]);
    let ox = hip[0] - em.p[0];
    let oz = hip[2] - em.p[2];
    const ol = Math.hypot(ox, oz) || 1;
    ox /= ol;
    oz /= ol;
    const bend = Math.sqrt(Math.max(0, ls * ls - (dist / 2) ** 2));
    const knee: V3 = [mid[0] + ox * bend, mid[1] + 0.15 * bend, mid[2] + oz * bend];
    const ep = 0.42 + 0.3 * Math.min(1, em.lift * 2);
    sp(L, hip, [ep * 1.5, ep * 1.2, ep * 1.5], PIERRE_F, "mat");
    tube(L, hip, knee, ep, JAMBE, "mat");
    sp(L, knee, [ep * 1.35, ep * 1.35, ep * 1.35], PIERRE_F, "mat");
    tube(L, knee, [ft[0], ft[1] + 0.3, ft[2]], ep * 0.85, JAMBE, "mat");
    // la sole ronde et trois gros orteils (vers l'avant de la maison)
    const Mf = tr(null, [ft[0], ft[1] + 0.2, ft[2]], [0, em.ry, 0]);
    cy(L, [0, 0, 0], [1.25 * Math.min(1, 0.4 + em.lift), 0.4, 1.25 * Math.min(1, 0.4 + em.lift)], SOLE, "mat", undefined, Mf);
    if (em.lift > 0.3) for (const dx of [-0.38, 0, 0.38]) sp(L, [dx, -0.05, 0.62], [0.36, 0.3, 0.42], SOLE, "mat", undefined, Mf);
    void fw;
    void T;
  }
}
/** Dessine une maison mobile (corps + pattes) ; renvoie son repère. */
function maisonMobile(L: ListeO, Lv: ListeO, s: Maison, em: EtatMaison, T: number, o: Omit<OptM, "fen">): M4 {
  const sh = em.vibre * 0.04 * Math.sin(T * 70);
  const base = H_JAMBE * em.lift + em.bob;
  const M = tr(null, [em.p[0] + sh, base, em.p[2]], [0, em.ry, em.roulis + sh * 0.2], undefined, "YXZ");
  maison(L, s, M, o);
  pattes(L, em, s, T);
  void Lv;
  return M;
}

// ------------------------------------------------------------------ La cabane de l'oncle (planches, perron, fenêtre jaune)
function cabane(L: ListeO, em: EtatMaison, porte: number, allumee: boolean, neigeOn: boolean, T: number): M4 {
  const s = SPEC_CAB;
  const base = H_JAMBE * em.lift + em.bob;
  const sh = em.vibre * 0.04 * Math.sin(T * 70);
  const M = tr(null, [em.p[0] + sh, base, em.p[2]], [0, em.ry, em.roulis], undefined, "YXZ");
  const { w, p, h } = s;
  bx(L, [0, 0.25, 0], [w + 0.2, 0.5, p + 0.2], PIERRE, "mat", undefined, M);
  bx(L, [0, h / 2 + 0.25, 0], [w, h - 0.5, p], s.mur, "mat", undefined, M);
  pq(L, [0, h / 2 + 0.25, p / 2 + 0.015], [w, h - 0.5], texBardage(s.mur, [2, 1]), { M, rug: 0.9 });
  pignonPlein(L, s, M, 0, p, s.mur);
  toit(L, s, M, neigeOn);
  // perron (planches, deux marches, deux poteaux, petit auvent)
  bx(L, [0, 0.5, p / 2 + 0.85], [w - 0.6, 0.12, 1.7], "#7A5A3A", "mat", undefined, M);
  for (const k of [0, 1]) bx(L, [w / 2 - 1.5, 0.12 + k * 0.2, p / 2 + 1.9 + (1 - k) * 0.3], [1.3, 0.12, 0.35], "#7A5A3A", "mat", undefined, M);
  for (const sg of [-1, 1]) bx(L, [sg * (w / 2 - 0.5), 1.6, p / 2 + 1.55], [0.16, 2.2, 0.16], "#5A3E28", "mat", undefined, M);
  bx(L, [0, 2.75, p / 2 + 0.9], [w - 0.4, 0.14, 2.0], s.toit, "mat", [-0.18, 0, 0], M);
  // la porte (pivote) et la fenêtre JAUNE
  const xP = w / 2 - 1.5;
  const Mp = tr(M, [xP - 0.5, 0.56, p / 2 + 0.05], [0, -porte * 1.5, 0]);
  bx(L, [0.5, 1.05, 0], [1.0, 2.1, 0.1], s.porte, "mat", undefined, Mp);
  sp(L, [0.85, 1.0, 0.08], [0.09, 0.09, 0.09], "#C8A040", "metal", undefined, Mp);
  bx(L, [xP, 1.61, p / 2 - 0.02], [0.98, 2.1, 0.04], porte > 0.05 || allumee ? "#FFC870" : "#2A2220", porte > 0.05 || allumee ? "lum" : "mat", undefined, M, porte > 0.05 ? 1.6 : 0.6);
  const xF = -1.3;
  bx(L, [xF, 1.85, p / 2 + 0.03], [1.3, 1.1, 0.06], allumee ? "#FFD060" : VERRE, allumee ? "lum" : "lisse", undefined, M, 1.9);
  bx(L, [xF, 1.85, p / 2 + 0.08], [0.07, 1.1, 0.04], "#E8DCC0", "mat", undefined, M);
  bx(L, [xF, 1.85, p / 2 + 0.08], [1.3, 0.07, 0.04], "#E8DCC0", "mat", undefined, M);
  bx(L, [xF, 1.25, p / 2 + 0.12], [1.5, 0.1, 0.2], "#E8DCC0", "mat", undefined, M);
  // cheminée de pierre sur le côté
  bx(L, [-w / 2 - 0.35, (h + 2.4) / 2, -0.5], [0.8, h + 2.4, 0.9], PIERRE, "mat", undefined, M);
  pattes(L, em, s, T);
  return M;
}

// ================================================================== Ce qui s'anime
export type Anime = { L: ListeO; V: ListeO; F: ListeO };
const TMPV = new THREE.Vector3();
export function anime(d: DonneesM, T: number, cam: V3, look: V3, mini = false): Anime {
  const L = liste();
  /** verres très pâles (vitrines, fenêtre de la mansarde) */
  const V = liste();
  /** fumée et poussière (semi-transparentes) */
  const Fm = liste();
  const e = E(d);
  decor();
  const per = periode(d, T);
  const sv = souvenir(d, T);
  const nuit = per === "nuit";
  const soir = per === "crepuscule";
  const neigeOn = !sv;
  const dedans = lieu(d, T) === "dedans";
  if (dedans) {
    // le feu qui crépite ; l'ampoule de la lampe
    const f = FOYER;
    for (let i = 0; i < 7; i++) {
      const fl = 0.5 + 0.5 * Math.sin(T * (9 + i * 1.7) + i * 2.1);
      const x = f[0] - 0.36 + i * 0.12;
      const hh = 0.25 + 0.35 * fl * (1 - Math.abs(i - 3) / 4);
      bx(L, [x, 0.42 + hh / 2, f[2] + 0.55], [0.12, hh, 0.12], i % 2 ? "#FF9A2A" : "#FFD04A", "lum", [0, 0, 0.1 * Math.sin(T * 5 + i)], null, 2.2);
    }
    // (vue d'au-dessus de la table : ampoule presque éteinte, sinon son halo brûle les cartes)
    const auDessus = cam[1] > H_TABLE + 1.4 && Math.hypot(cam[0] - TABLE[0], cam[2] - TABLE[2]) < 1.3;
    bx(L, [TABLE[0] - 0.7, H_TABLE + 0.56, TABLE[2] - 0.35], [0.2, 0.06, 0.2], "#FFE2A8", "lum", undefined, null, auDessus ? 0.5 : 2.6);
    return { L, V, F: Fm };
  }
  // ---------------- fenêtres allumées (soir et nuit), réverbères, guirlandes
  if (nuit || soir) {
    FEN_FIXES.forEach((f, i) => {
      if (alea(i * 3.7) < (nuit ? 0.45 : 0.3)) bx(L, [f.x, f.y, 0.07], [f.l * 0.96, f.h * 0.96, 0.03], alea(i) > 0.3 ? CHAUD : "#FFE6B0", "lum", undefined, f.M, nuit ? 1.6 : 1.2);
    });
  }
  for (const p of REVERBERES) bx(L, [p[0], H_REV + 0.38, p[2]], [0.44, 0.56, 0.44], nuit || soir ? "#FFB45A" : "#D8DCE0", nuit || soir ? "lum" : "lisse", undefined, null, 2.0);
  if (!sv) {
    GUIRLANDES.forEach((x, g) => {
      for (let i = 1; i < 16; i++) {
        const q = gPt(x, i / 16);
        const c = AMPOULES[(i + g) % AMPOULES.length];
        sp(L, [q[0], q[1] - 0.12, q[2]], [0.18, 0.24, 0.18], c, nuit || soir ? "lum" : "lisse", undefined, null, nuit ? 1.8 : 1.0);
      }
    });
  }
  // ---------------- les maisons qui marchent
  const lumM = nuit ? 1.6 : null;
  {
    const em = etatNarr(d, T);
    maisonMobile(L, V, SPEC_NARR, em, T, { neige: neigeOn, narr: true, planches: em.planches, porte: em.porte, lumFen: lumM });
    // la mansarde : vitre très pâle, ampoule chaude (la nuit), et le trou laissé dans la neige
    const base = H_JAMBE * em.lift + em.bob;
    const M = tr(null, [em.p[0], base, em.p[2]], [0, em.ry, em.roulis], undefined, "YXZ");
    bx(V, [0, SPEC_NARR.h + (FEN_MANS.y0 + FEN_MANS.y1) / 2, SPEC_NARR.p / 2 - 0.06], [FEN_MANS.l, FEN_MANS.y1 - FEN_MANS.y0, 0.03], "#DDEBFF", "pale", undefined, M);
    if ((nuit || soir) && !mini) bx(L, [0.6, SPEC_NARR.h + 3.4, -0.4], [0.22, 0.3, 0.22], "#FFE2A8", "lum", undefined, M, 2.8); // (miniature : hors champ, sinon elle éblouit le bonnet)
    if (T > e.leve - 0.2 || em.p[2] !== NARR0[2] || em.p[0] !== NARR0[0]) {
      if (!sv && !(em.p[0] === NARR0[0] && em.p[2] === NARR0[2])) bx(L, [NARR0[0], 0.012, NARR0[2]], [SPEC_NARR.w + 0.3, 0.02, SPEC_NARR.p + 0.3], "#5A4A3E", "mat");
    }
  }
  {
    const em = etatBoul(d, T);
    const M = maisonMobile(L, V, SPEC_BOUL, em, T, { neige: neigeOn, lumFen: lumM });
    vitre(V, SPEC_BOUL, M);
    if (!sv && T > 0.3) bx(L, [-4.0, 0.012, FAC_S + 3.0], [SPEC_BOUL.w + 0.3, 0.02, SPEC_BOUL.p + 0.3], "#5A4A3E", "mat");
  }
  {
    const em = etatMaire(d, T);
    maisonMobile(L, V, SPEC_MAIRE, em, T, { neige: neigeOn, lumFen: lumM });
    maisonMobile(L, V, SPEC_VOIS, etatVois(d, T), T, { neige: neigeOn, lumFen: lumM });
  }
  {
    const em = etatCab(d, T);
    const allumee = nuit || soir || per === "souvenir" ? true : T >= e.eclairee && T < e.partiP;
    cabane(L, em, em.porte, allumee, neigeOn, T);
    if (T > e.pasCab && !sv) bx(L, [CABANE0[0], 0.012, CABANE0[2]], [SPEC_CAB.p + 0.3, 0.02, SPEC_CAB.w + 0.3], "#4A4038", "mat");
    void CABANE1;
  }
  // vitrines (verre pâle) des boutiques fixes
  for (const s of MAISONS) if (s.boutique === "patisserie" || s.boutique === "poste") vitre(V, s, tr(null, [s.cx, 0, s.cz], [0, s.ry, 0]));
  // ---------------- empreintes géantes dans le givre ; poussière de neige
  // chaque maison de la ville a fait son pas de la nuit : deux empreintes fraîches devant chaque façade (pas devant celle du narrateur)
  if (!sv && T >= e.s2 - 0.3) for (const t of PAS_VILLE) pq(L, [0, 0, 0], [1.6, 1.6], texTrace(), { M: tr(null, [t[0], 0.03, t[1]], [0, t[2] + PI, 0]), r: [-PI / 2, 0, 0], alpha: true, rug: 0.6 });
  for (const t of traces(d, T)) pq(L, [0, 0, 0], [1.7, 1.7], texTrace(), { M: tr(null, [t.x, 0.035, t.z], [0, t.ry + PI, 0]), r: [-PI / 2, 0, 0], alpha: true, rug: 0.6 });
  for (const g of poussiere(d, T)) sp(Fm, g.p, [g.s * 2, g.s * 1.6, g.s * 2], sv ? "#C8B89A" : "#E8EEF6", "pale");
  // ---------------- fumée des cheminées (celles qui sont près de la caméra)
  if (!sv) {
    CHEMINEES.forEach((c, i) => {
      if (Math.hypot(c[0] - cam[0], c[2] - cam[2]) > 90) return;
      for (let k = 0; k < 5; k++) {
        const u = (T * 0.22 + k / 5 + alea(i)) % 1;
        const s = 0.5 + 1.4 * u;
        sp(Fm, [c[0] + u * 1.8 + 0.3 * Math.sin(T + k), c[1] + u * 4.2, c[2] - u * 0.6], [s, s * 0.8, s], nuit ? "#8A92A8" : "#D8DCE4", "pale");
      }
    });
  }
  // ---------------- le portail du cimetière (deux battants qui s'ouvrent vers l'intérieur)
  {
    const k = etatPortail(d, T);
    for (const sg of [-1, 1]) {
      const M = tr(null, [PORTAIL[0], 0, PORTAIL[2] + sg * 1.1], [0, sg * k * 1.4 + (sg > 0 ? 0 : PI), 0]);
      for (let i = 0; i < 6; i++) bx(L, [0, 0.95, 0.1 + i * 0.18], [0.05, 1.7, 0.05], FER, "metal", undefined, M);
      bx(L, [0, 1.75, 0.55], [0.06, 0.08, 1.1], FER, "metal", undefined, M);
      bx(L, [0, 0.3, 0.55], [0.06, 0.08, 1.1], FER, "metal", undefined, M);
    }
    // l'oiseau solitaire sur le pilier (s'envole quand le portail grince)
    const vole = Math.max(0, T - (e.portail + 0.2));
    if (T >= e.s3 - 0.1 && T < e.s4) {
      const pB: V3 = [PORTAIL[0] - vole * 2.5, 2.7 + vole * 2.2, PORTAIL[2] + 1.45 - vole * 1.2];
      const bat = vole > 0 ? Math.sin(T * 30) * 0.6 : 0;
      sp(L, pB, [0.3, 0.24, 0.42], "#1E1E26", "mat");
      sp(L, [pB[0], pB[1] + 0.14, pB[2] + 0.2], [0.18, 0.18, 0.18], "#1E1E26", "mat");
      for (const sg of [-1, 1]) bx(L, [pB[0] + sg * 0.25, pB[1] + 0.05, pB[2]], [0.4, 0.04, 0.22], "#2A2A32", "mat", [0, 0, sg * (0.3 + bat)]);
    } else if (T < e.s3 - 0.1 || T >= e.s4) {
      const pB: V3 = [PORTAIL[0], 2.7, PORTAIL[2] + 1.45];
      sp(L, pB, [0.3, 0.24, 0.42], "#1E1E26", "mat");
      sp(L, [pB[0], pB[1] + 0.14, pB[2] + 0.2], [0.18, 0.18, 0.18], "#1E1E26", "mat");
    }
    // la fleur posée sur la tombe
    if (T >= e.fleur + 0.25 && T < e.s4 + 30) {
      const M = tr(null, TOMBE, [0, PI / 2, 0]);
      bx(L, [-0.1, 0.27, 0.7], [0.04, 0.04, 0.6], "#3A7A3A", "mat", [0, 0.3, 0], M);
      sp(L, [-0.2, 0.3, 0.98], [0.24, 0.2, 0.24], "#D8202E", "mat", undefined, M);
    }
  }
  // ---------------- l'affiche « RÈGLE N°17 / DEMAIN », collée sur le panneau d'affichage au dernier matin
  if (T >= e.lendemainP && !sv) {
    const M = tr(null, [AFFICHE17[0], 0, AFFICHE17[2]], [0, 0, 0]);
    pq(L, [0, AFFICHE17[1], -0.04], [AFF_L, AFF_L / RATIO_A17], texAffiche17(), { M, brut: 0.95 });
  }
  // ---------------- le mètre ruban (jaune), de l'inspectrice à la ligne
  {
    const m = metre(d, T);
    if (m.la && m.x1 > m.x0 + 0.05) {
      bx(L, [(m.x0 + m.x1) / 2, 0.05, m.z], [m.x1 - m.x0, 0.02, 0.12], "#F2C230", "lisse");
      bx(L, [m.x1, 0.08, m.z], [0.12, 0.1, 0.16], "#2A2A30", "metal");
    }
  }
  // ---------------- la mare : glace l'hiver, eau l'été
  cy(L, [MARE.cx, 0.02, MARE.cz], [MARE.r * 2, 0.04, MARE.r * 2], sv ? "#3A7AB8" : "#B8D4EA", "lisse");
  if (sv) for (let i = 0; i < 6; i++) {
    const u = (T * 0.6 + i / 6) % 1;
    cy(L, [MARE.cx + 0.6 + 0.0, 0.05, MARE.cz - 0.4], [0.4 + u * 3, 0.01, 0.4 + u * 3], "#8ABCE8", "lisse");
  }
  // ---------------- neige qui tombe (la nuit, dehors)
  if (nuit && !sv && !dedans) neige(L, cam, look, T, 0.8, 260);
  void TMPV;
  return { L, V, F: Fm };
}
function vitre(V: ListeO, s: Maison, M: M4): void {
  const xv0 = xPorte(s) + 0.7;
  const xv1 = s.w / 2 - 0.4;
  bx(V, [(xv0 + xv1) / 2, 1.75, s.p / 2 - 0.08], [xv1 - xv0, 2.2, 0.03], "#E6F0FF", "pale", undefined, M);
}
void SPEC_BOUL;
void SPEC_MAIRE;
