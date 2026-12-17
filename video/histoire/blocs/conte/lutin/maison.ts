/**
 * « Le lutin a pété un câble » (humour, Noël) — le décor (listes de boîtes et de plaques) et les accessoires animés.
 * LA MAISON DE NOËL à colombages sous la neige (voir monde.ts pour le plan) : chambre/dressing (armoire de vêtements EMBALLÉS), cuisine
 * (couverts SUSPENDUS au plafond, tiroirs vides, céréales TRIÉES, FRIGO NOUÉ d'un ruban géant), salon (sapin décoré, cheminée et
 * chaussettes, CHAISE-CADEAU, grand-mère et chat EMBALLÉS, PARCOURS DE GUIRLANDES homologué, porte des toilettes), entrée (porte sur le
 * jardin), jardin enneigé (sapins, bonhomme de neige, TRAÎNEAU rouge… puis EMBALLÉ avec un nœud de travers). Neige qui tombe dehors.
 * Rien d'emprunté : aucun logo, aucune marque ; textes inventés.
 */
import { ARMOIRE, ARMOIRE_T, BONHOMME, CHAISE, CHAT, CHEMINEE, CLOISONS, COMPTOIR, COUVERTS, CUISINE, DRESSING, ENTREE, ETAGERE, FAUTEUIL, FAUTEUIL_RY, FEN_CHAMBRE, FEN_CUISINE, FEN_SALON, FRIGO, FRIGO_T, LIT, MAISON, PANNEAU, PARCOURS, PASSAGE, PORTE, SALON, SAPIN, SAPINS_JARDIN, TABLE, TABLE_H, TABLE_T, TIROIRS, TRAINEAU, TRAINEAU_T, WC, Y_NEIGE } from "./monde";
import { armoire, chaise, chat, cuillere, emballe, frigoTire, mamie, pops, porte, sceneA, tasse, tiroirs, type DonneesL, type Ev } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { C, cloche } from "./persos";
import { PI, alea, k01, mel, tr, type M4, type V3 } from "./poses";
import { RATIO, texArrivee, texCarrelage, texCereales, texChat, texCielHiver, texColombage, texEtiquette, texEtiquetteChaise, texHumeur, texPanneau, texPapier, texPapierPeint, texParquet, texTapis, texVisage, texWC } from "./toile";

const { FOND, AVANT, EP, H } = MAISON;
const BOIS = "#8A5A32";
const BOIS_F = "#5E3A1E";
const BLANC_C = "#F7F1E4";
const AMP = ["#FF3A3A", "#FFD23A", "#3AFF6A", "#3A8AFF", "#FF5AD2"];

// ================================================================== Murs
type Ouv = { a: number; b: number; y0: number; y1: number };
/** Rectangles pleins d'un mur [a0, a1] × [0, h] percé d'ouvertures. */
function rects(a0: number, a1: number, h: number, ouv: Ouv[]): Array<[number, number, number, number]> {
  const o = [...ouv].sort((p, q) => p.a - q.a);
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
/**
 * Mur le long de x (`axe` "x", centre en z = `fixe`) ou le long de z (`axe` "z", centre en x = `fixe`), d'épaisseur `ep`.
 * `faces` : textures des deux faces (côté + et côté −), répétées selon la taille (une tuile = `pas` u).
 */
function mur(L: Liste, axe: "x" | "z", fixe: number, ep: number, a0: number, a1: number, h: number, ouv: Ouv[], couleur: string, faces: { plus?: (l: number, hh: number) => THREE_T; moins?: (l: number, hh: number) => THREE_T }): void {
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
type THREE_T = ReturnType<typeof texParquet>;
const q = (x: number) => Math.max(0.25, Math.round(x * 2) / 2);
const ppCuisine = (l: number, h: number) => texPapierPeint("#F6E7C8", "#E9CFA0", q(l / 2.4), q(h / 2.4));
const ppChambre = (l: number, h: number) => texPapierPeint("#DCE8F2", "#C3D6E8", q(l / 2.4), q(h / 2.4));
const ppSalon = (l: number, h: number) => texPapierPeint("#F2DCC8", "#7A2A2E", q(l / 2.4), q(h / 2.4));
const ppEntree = (l: number, h: number) => texPapierPeint("#E2EAD6", "#B9CBA4", q(l / 2.4), q(h / 2.4));
const colomb = (l: number, h: number) => texColombage(q(l / 4), q(h / 4));
const ppDe = (x: number) => (x < DRESSING[1] ? ppChambre : x < CUISINE[1] ? ppCuisine : x < SALON[1] ? ppSalon : ppEntree);

/** Cadre de fenêtre (repère : centre de l'ouverture, dans le plan médian du mur, +z vers l'intérieur). */
function fenetre(L: Liste, M: M4, l: number, h: number): void {
  const e = EP + 0.16;
  bx(L, [0, h / 2 + 0.07, 0], [l + 0.28, 0.14, e], BLANC_C, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.07, 0], [l + 0.28, 0.14, e], BLANC_C, "lisse", undefined, M);
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.07), 0, 0], [0.14, h + 0.28, e], BLANC_C, "lisse", undefined, M);
  bx(L, [0, 0, 0], [0.09, h, 0.12], BLANC_C, "lisse", undefined, M);
  bx(L, [0, h * 0.1, 0], [l, 0.09, 0.12], BLANC_C, "lisse", undefined, M);
  // rebord intérieur et rebord extérieur enneigé
  bx(L, [0, -h / 2 - 0.12, EP / 2 + 0.2], [l + 0.5, 0.1, 0.4], BLANC_C, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.12, -EP / 2 - 0.2], [l + 0.5, 0.1, 0.4], "#CFC6B6", "mat", undefined, M);
  bx(L, [0, -h / 2 - 0.02, -EP / 2 - 0.2], [l + 0.4, 0.12, 0.36], "#FBFDFF", "mat", undefined, M);
  // guirlande lumineuse autour de la fenêtre (côté intérieur)
  const n = Math.round((l + h) * 3);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const per = 2 * (l + h);
    let d = u * per;
    let p: V3;
    if (d < l) p = [-l / 2 + d, h / 2 + 0.2, EP / 2 + 0.12];
    else if ((d -= l) < h) p = [l / 2 + 0.2, h / 2 - d, EP / 2 + 0.12];
    else if ((d -= h) < l) p = [l / 2 - d, -h / 2 - 0.22, EP / 2 + 0.3];
    else p = [-l / 2 - 0.2, -h / 2 + (d - l), EP / 2 + 0.12];
    if (p[1] < -h / 2 - 0.1) continue;
    bx(L, p, [0.1, 0.1, 0.1], AMP[i % 5], "lum", undefined, M, 2.0);
  }
}

// ================================================================== Briques de mobilier
function sapinInt(L: Liste, M: M4, h = 1): void {
  bx(L, [0, 0.35, 0], [1.1, 0.7, 1.1], "#8A2A1E", "lisse", undefined, M);
  bx(L, [0, 0.9, 0], [0.3, 0.6, 0.3], BOIS_F, "mat", undefined, M);
  const tiers: Array<[number, number]> = [
    [1.5, 2.9],
    [2.4, 2.3],
    [3.2, 1.7],
    [3.9, 1.15],
    [4.5, 0.65],
  ];
  tiers.forEach(([y, s], i) => {
    bx(L, [0, y * h, 0], [s * h, 0.85 * h, s * h], i % 2 ? "#1E6E34" : "#247A3C", "mat", [0, i * 0.4, 0], M);
    // boules
    const n = 6 - i;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 2 * PI + i;
      const r = (s * h) / 2 + 0.05;
      const c = ["#D7262E", "#F2B630", "#3A8AFF", "#FFFFFF", "#D7262E"][(i + j) % 5];
      bx(L, [Math.sin(a) * r, (y - 0.3) * h, Math.cos(a) * r], [0.22, 0.22, 0.22], c, j % 2 ? "metal" : "lum", undefined, M, 1.6);
    }
    // guirlande d'ampoules en spirale
    for (let j = 0; j < 10; j++) {
      const a = (j / 10) * 2 * PI + i * 0.7;
      const r = (s * h) / 2 + 0.06;
      bx(L, [Math.sin(a) * r, (y + 0.18 - j * 0.035) * h, Math.cos(a) * r], [0.09, 0.09, 0.09], AMP[(i + j) % 5], "lum", undefined, M, 2.6);
    }
  });
  // l'étoile dorée
  bx(L, [0, 5.1 * h, 0], [0.5, 0.5, 0.14], "#FFD23A", "lum", [0, 0, PI / 4], M, 2.6);
  bx(L, [0, 5.1 * h, 0], [0.5, 0.5, 0.14], "#FFD23A", "lum", undefined, M, 2.6);
}
function cadeau(L: Liste, p: V3, s: V3, papier: number, M: M4 | null = null, r: V3 = [0, 0, 0], noeud = true): void {
  const G = tr(M, p, r);
  const c = ["#D7262E", "#2E8B4A", "#F2C230", "#2B5FB8", "#FFFFFF", "#8A2BB0"][papier % 6];
  bx(L, [0, 0, 0], s, c, "mat", undefined, G);
  pq(L, [0, 0, s[2] / 2 + 0.012], [s[0], s[1]], texPapier(papier), { M: G, rug: 0.6 });
  pq(L, [0, s[1] / 2 + 0.012, 0], [s[0], s[2]], texPapier(papier), { M: G, rug: 0.6, r: [-PI / 2, 0, 0] });
  const rub = papier % 6 === 2 ? "#C8202A" : "#F2B630";
  bx(L, [0, 0, 0], [s[0] + 0.03, s[1] + 0.03, Math.min(0.12, s[2] * 0.2)], rub, "lisse", undefined, G);
  bx(L, [0, 0, 0], [Math.min(0.12, s[0] * 0.2), s[1] + 0.03, s[2] + 0.03], rub, "lisse", undefined, G);
  if (noeud) noeudCadeau(L, tr(G, [0, s[1] / 2, 0]), Math.min(s[0], s[2]) * 0.55, rub);
}
/** Nœud de ruban (repère : posé sur le dessus). `travers` : angle de travers. */
function noeudCadeau(L: Liste, M: M4, t: number, c: string, travers = 0): void {
  const N = tr(M, [0, t * 0.18, 0], [0, 0, travers]);
  bx(L, [0, 0, 0], [t * 0.3, t * 0.3, t * 0.3], c, "lisse", undefined, N);
  for (const s of [1, -1]) {
    bx(L, [s * t * 0.36, t * 0.12, 0], [t * 0.62, t * 0.42, t * 0.22], c, "lisse", [0, 0, s * 0.45], N);
    bx(L, [s * t * 0.2, -t * 0.25, t * 0.05], [t * 0.16, t * 0.5, t * 0.06], c, "lisse", [0, 0, s * 0.5], N);
  }
}
function chaiseBois(L: Liste, M: M4, c = BOIS): void {
  bx(L, [0, 0.95, 0], [1.0, 0.1, 1.0], c, "lisse", undefined, M);
  bx(L, [0, 1.75, -0.45], [1.0, 1.5, 0.1], c, "lisse", undefined, M);
  for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) bx(L, [x, 0.47, z], [0.1, 0.94, 0.1], c, "lisse", undefined, M);
}
function sapinNeige(L: Liste, M: M4, h = 1): void {
  bx(L, [0, 0.6 * h, 0], [0.5, 1.2 * h, 0.5], BOIS_F, "mat", undefined, M);
  const tiers: Array<[number, number]> = [
    [1.6, 3.6],
    [2.8, 2.9],
    [3.9, 2.2],
    [4.9, 1.5],
    [5.7, 0.8],
  ];
  tiers.forEach(([y, s], i) => {
    bx(L, [0, y * h, 0], [s * h, 1.0 * h, s * h], i % 2 ? "#1E5E34" : "#24683A", "mat", [0, i * 0.5, 0], M);
    bx(L, [0, (y + 0.52) * h, 0], [s * h * 0.86, 0.12 * h, s * h * 0.86], "#FBFDFF", "mat", [0, i * 0.5, 0], M);
  });
}

// ================================================================== La maison et le jardin (fixe)
function maison(L: Liste): void {
  const X0 = MAISON.x0;
  const X1 = MAISON.x1;
  // ---- le jardin enneigé, le ciel, les collines
  bx(L, [0, Y_NEIGE - 0.5, -40], [320, 1.0, 260], "#F4F8FC", "mat");
  for (const [x, z, l, h] of [[-60, -110, 120, 16], [40, -120, 140, 22], [120, -100, 90, 14], [-140, -90, 90, 18]] as Array<[number, number, number, number]>) bx(L, [x, h / 2 - 6, z], [l, h, 40], "#E8F0F8", "mat", [0, 0, 0.08 * Math.sign(x)]);
  for (const [r, ry] of [[150, 0], [150, PI], [150, PI / 2], [150, -PI / 2]] as Array<[number, number]>) pq(L, [Math.sin(ry) * -r, 30, Math.cos(ry) * -r - 20], [420, 130], texCielHiver(), { brut: 1.0, r: [0, ry, 0] });
  // ---- socle en pierre et planchers
  bx(L, [(X0 + X1) / 2, (Y_NEIGE - 0.4) / 2 - 0.02, (FOND - EP + AVANT + EP) / 2], [X1 - X0 + 2 * EP + 0.3, -Y_NEIGE + 0.4 - 0.04, AVANT - FOND + 2 * EP + 0.3], "#8A8478", "mat");
  for (const [x0, x1, tex] of [
    [DRESSING[0], DRESSING[1], (l: number, p: number) => texParquet(q(l / 4), q(p / 4))],
    [CUISINE[0], CUISINE[1], (l: number, p: number) => texCarrelage(q(l / 1.6), q(p / 1.6))],
    [SALON[0], SALON[1], (l: number, p: number) => texParquet(q(l / 4), q(p / 4))],
    [ENTREE[0], ENTREE[1], (l: number, p: number) => texParquet(q(l / 4), q(p / 4))],
  ] as Array<[number, number, (l: number, p: number) => THREE_T]>) {
    pq(L, [(x0 + x1) / 2, 0.01, (FOND + AVANT) / 2], [x1 - x0, AVANT - FOND], tex(x1 - x0, AVANT - FOND), { r: [-PI / 2, 0, 0], rug: 0.55 });
  }
  // ---- murs du fond (façade sur le jardin) : fenêtres, porte d'entrée ; colombages dehors, papier peint dedans
  const zF = FOND - EP / 2;
  const fen = (x: number, l: number, y0: number, y1: number): Ouv => ({ a: x - l / 2, b: x + l / 2, y0, y1 });
  const ouvFond: Ouv[] = [
    fen(FEN_CHAMBRE.x, FEN_CHAMBRE.l, FEN_CHAMBRE.y0, FEN_CHAMBRE.y1),
    fen(FEN_CUISINE.x, FEN_CUISINE.l, FEN_CUISINE.y0, FEN_CUISINE.y1),
    fen(FEN_SALON.x, FEN_SALON.l, FEN_SALON.y0, FEN_SALON.y1),
    fen(PORTE.x, PORTE.l, 0, PORTE.h),
    fen(26.4, 1.6, 2.2, 4.4),
  ];
  for (const [a0, a1] of [DRESSING, CUISINE, SALON, ENTREE]) {
    const o = ouvFond.filter((w) => w.a >= a0 && w.b <= a1);
    mur(L, "x", zF, EP, a0, a1, H, o, BLANC_C, { plus: ppDe((a0 + a1) / 2), moins: colomb });
  }
  for (const w of ouvFond) {
    if (w.y0 <= 0) continue;
    fenetre(L, tr(null, [(w.a + w.b) / 2, (w.y0 + w.y1) / 2, zF]), w.b - w.a, w.y1 - w.y0);
  }
  // encadrement de la porte d'entrée, couronne côté jardin, marche enneigée
  {
    const M = tr(null, [PORTE.x, 0, zF]);
    for (const s of [1, -1]) bx(L, [s * (PORTE.l / 2 + 0.1), PORTE.h / 2, 0], [0.2, PORTE.h + 0.1, EP + 0.2], BOIS_F, "lisse", undefined, M);
    bx(L, [0, PORTE.h + 0.1, 0], [PORTE.l + 0.4, 0.2, EP + 0.2], BOIS_F, "lisse", undefined, M);
    bx(L, [0, -0.1, -EP / 2 - 0.7], [PORTE.l + 1.0, 0.5, 1.4], "#B8B0A4", "mat", undefined, M);
    bx(L, [0, 0.17, -EP / 2 - 0.8], [PORTE.l + 0.9, 0.06, 1.1], "#FBFDFF", "mat", undefined, M);
    // lanterne
    bx(L, [PORTE.l / 2 + 0.7, 3.0, -EP / 2 - 0.2], [0.3, 0.45, 0.3], "#2A2A30", "metal", undefined, M);
    bx(L, [PORTE.l / 2 + 0.7, 3.0, -EP / 2 - 0.2], [0.2, 0.32, 0.32], "#FFD88A", "lum", undefined, M, 2.2);
  }
  // ---- murs de devant, pignons ouest/est
  mur(L, "x", AVANT + EP / 2, EP, X0, X1, H, [fen(-23, 2.6, 2.2, 4.6), fen(-8, 2.6, 2.2, 4.6), fen(9, 3.0, 2.2, 4.6), fen(23, 2.0, 2.2, 4.4)], BLANC_C, {
    moins: (l, h) => texPapierPeint("#F2DCC8", "#7A2A2E", q(l / 2.4), q(h / 2.4)),
    plus: colomb,
  });
  for (const x of [-23, -8, 9, 23]) fenetre(L, tr(null, [x, 3.4, AVANT + EP / 2], [0, PI, 0]), x === 9 ? 3.0 : x === 23 ? 2.0 : 2.6, x === 23 ? 2.2 : 2.4);
  mur(L, "z", X0 - EP / 2, EP, FOND - EP, AVANT + EP, H, [], BLANC_C, { plus: ppChambre, moins: colomb });
  mur(L, "z", X1 + EP / 2, EP, FOND - EP, AVANT + EP, H, [], BLANC_C, { moins: ppEntree, plus: colomb });
  // ---- cloisons entre les pièces (grand passage)
  const P0 = PASSAGE[0];
  const P1 = PASSAGE[1];
  for (const x of CLOISONS) {
    const g = ppDe(x - 1);
    const d = ppDe(x + 1);
    mur(L, "z", x, 0.3, FOND, AVANT, H, [{ a: P0, b: P1, y0: 0, y1: 4.4 }], "#F2EAD8", { moins: g, plus: d });
    bx(L, [x, 4.5, (P0 + P1) / 2], [0.42, 0.2, P1 - P0 + 0.4], BOIS_F, "lisse");
    for (const z of [P0, P1]) bx(L, [x, 2.2, z], [0.42, 4.4, 0.2], BOIS_F, "lisse");
    // guirlande de sapin au-dessus du passage
    for (let i = 0; i < 12; i++) {
      const z = mel(P0 + 0.2, P1 - 0.2, i / 11);
      const y = 4.25 - 0.35 * Math.sin((PI * i) / 11);
      for (const s of [1, -1]) {
        bx(L, [x + s * 0.24, y, z], [0.14, 0.28, 0.42], "#247A3C", "mat", [0.3 * i, 0, 0]);
        if (i % 2 === 0) bx(L, [x + s * 0.32, y - 0.1, z], [0.12, 0.12, 0.12], AMP[(i / 2) % 5], "lum", undefined, null, 2.2);
      }
    }
  }
  // ---- plinthes
  for (const [a0, a1] of [DRESSING, CUISINE, SALON, ENTREE]) bx(L, [(a0 + a1) / 2, 0.15, FOND + 0.06], [a1 - a0, 0.3, 0.12], BOIS_F, "lisse");
  // ---- plafond (laisse passer la lumière principale), poutres, toit enneigé
  bx(L, [(X0 + X1) / 2, H + 0.15, (FOND + AVANT) / 2], [X1 - X0 + 2 * EP, 0.3, AVANT - FOND + 2 * EP], "#F6EEDC", "sans");
  for (let x = X0 + 1.5; x < X1; x += 3.2) bx(L, [x, H - 0.16, (FOND + AVANT) / 2], [0.36, 0.32, AVANT - FOND], BOIS_F, "sans");
  const zr = (FOND - EP + AVANT + EP) / 2;
  const demi = (AVANT - FOND) / 2 + EP + 0.8;
  const pente = Math.atan(4.6 / demi);
  const lt = demi / Math.cos(pente);
  for (const s of [1, -1]) {
    const zc = zr + (s * demi) / 2;
    const yc = H + 0.3 + 2.3;
    bx(L, [(X0 + X1) / 2, yc, zc], [X1 - X0 + 2.2, 0.4, lt], "#7A3A2A", "mat", [s * pente, 0, 0]);
    bx(L, [(X0 + X1) / 2, yc + 0.32 * Math.cos(pente), zc + 0.32 * Math.sin(pente) * -s * -1], [X1 - X0 + 2.0, 0.3, lt - 0.1], "#FBFDFF", "mat", [s * pente, 0, 0]);
  }
  // pignons en gradins (colombage)
  for (const x of [X0 - EP / 2, X1 + EP / 2])
    for (let i = 0; i < 8; i++) {
      const hh = 4.6 / 8;
      const w = 2 * demi * (1 - (i + 0.5) / 8) - 0.6;
      bx(L, [x, H + 0.3 + hh * (i + 0.5), zr], [EP, hh, Math.max(0.4, w)], "#F4E6C8", "mat");
    }
  // cheminée (au-dessus de l'âtre du salon)
  bx(L, [CHEMINEE[0], H + 4.4, FOND + 2.4], [1.4, 4.0, 1.4], "#9A4A3A", "mat");
  bx(L, [CHEMINEE[0], H + 6.5, FOND + 2.4], [1.6, 0.3, 1.6], "#FBFDFF", "mat");

  // ================================================================ CHAMBRE / DRESSING
  // le lit (couette rayée), la table de nuit, la lampe, le tapis, l'armoire (corps fixe ; les battants sont animés)
  {
    const M = tr(null, LIT, [0, PI / 2, 0]);
    bx(L, [0, 0.45, 0], [5.0, 0.9, 2.8], BOIS, "lisse", undefined, M);
    bx(L, [0, 1.05, 0], [4.8, 0.4, 2.7], "#FFFFFF", "mat", undefined, M);
    bx(L, [0.5, 1.3, 0], [3.6, 0.2, 2.75], "#3B6FD0", "mat", undefined, M);
    for (let i = 0; i < 5; i++) bx(L, [-1.0 + i * 0.7, 1.41, 0], [0.24, 0.04, 2.76], "#F4F6FA", "mat", undefined, M);
    bx(L, [-2.0, 1.4, 0], [0.8, 0.35, 2.2], "#FFFFFF", "mat", undefined, M);
    bx(L, [-2.55, 1.4, 0], [0.12, 2.0, 2.8], BOIS_F, "lisse", undefined, M);
    bx(L, [LIT[0] + 1.6, 0.6, FOND + 1.0], [1.2, 1.2, 1.0], BOIS, "lisse");
    bx(L, [LIT[0] + 1.6, 1.45, FOND + 1.0], [0.4, 0.5, 0.4], "#FFD88A", "lum", undefined, null, 1.8);
    pq(L, [-23, 0.02, -4.5], [6, 4.5], texTapis(), { r: [-PI / 2, 0, 0], rug: 0.9 });
    const A = tr(null, ARMOIRE);
    const { l, h, p } = ARMOIRE_T;
    bx(L, [0, h / 2, -p / 2 + 0.05], [l, h, 0.1], BOIS_F, "lisse", undefined, A);
    for (const s of [1, -1]) bx(L, [s * (l / 2 - 0.06), h / 2, 0], [0.12, h, p], BOIS, "lisse", undefined, A);
    bx(L, [0, h - 0.06, 0], [l, 0.12, p], BOIS, "lisse", undefined, A);
    bx(L, [0, 0.12, 0], [l, 0.24, p], BOIS, "lisse", undefined, A);
    bx(L, [0, h + 0.2, 0.05], [l + 0.3, 0.3, p + 0.2], BOIS_F, "lisse", undefined, A);
    // dedans : étagères de vêtements EMBALLÉS (étiquettes), cintres de « cadeaux-chemises »
    bx(L, [0, 1.6, 0], [l - 0.24, 0.08, p - 0.1], BOIS, "lisse", undefined, A);
    bx(L, [0, 3.65, 0.1], [l - 0.24, 0.05, 0.05], "#C8CCD2", "metal", undefined, A);
    const mots = ["PULL", "JEAN", "CHEMISE", "ÉCHARPE", "SLIP", "BONNET"];
    for (let i = 0; i < 5; i++) {
      const x = -l / 2 + 0.6 + i * 0.8;
      cadeau(L, [x, 2.75, 0.15], [0.62, 1.5, 0.3], i + 1, A, [0, 0, 0.05 * (i % 2 ? 1 : -1)], false);
      bx(L, [x, 3.58, 0.15], [0.06, 0.16, 0.06], "#C8CCD2", "metal", undefined, A);
      pq(L, [x + 0.12, 2.3, 0.32], [0.38, 0.24], texEtiquette(mots[i]), { M: A, rug: 0.7, r: [0, 0, 0.15] });
    }
    for (let i = 0; i < 4; i++) cadeau(L, [-l / 2 + 0.7 + i * 1.0, 0.62, 0.1], [0.84, 0.72, 0.9], i + 2, A, [0, 0.1 * (i % 2 ? 1 : -1), 0], true);
    // miroir et portemanteau de chambre
    bx(L, [-29.75, 2.6, -2.0], [0.1, 3.0, 1.6], BOIS_F, "lisse");
    bx(L, [-29.68, 2.6, -2.0], [0.06, 2.7, 1.3], "#C8DCEA", "metal");
  }

  // ================================================================ CUISINE
  {
    // le comptoir (portes de placard, plan de travail), l'évier, la fenêtre au-dessus
    const { x0, x1, z, prof, h } = COMPTOIR;
    bx(L, [(x0 + x1) / 2, h / 2, z], [x1 - x0, h - 0.1, prof], "#7AA6C8", "lisse");
    bx(L, [(x0 + x1) / 2, h - 0.03, z + 0.05], [x1 - x0 + 0.1, 0.12, prof + 0.12], "#EDE6D6", "lisse");
    for (let x = x0 + 0.8; x < x1 - 0.4; x += 1.6) {
      if (TIROIRS.some((t) => Math.abs(t - x) < 0.8)) continue;
      bx(L, [x, 0.55, z + prof / 2 + 0.02], [1.4, 0.9, 0.04], "#8EB8D8", "lisse");
      bx(L, [x + 0.5, 0.75, z + prof / 2 + 0.06], [0.06, 0.3, 0.06], "#D8DCE2", "metal");
    }
    for (const t of TIROIRS) bx(L, [t, 0.55, z + prof / 2 + 0.02], [1.4, 0.9, 0.04], "#8EB8D8", "lisse");
    bx(L, [FEN_CUISINE.x, h + 0.02, z], [1.8, 0.06, 0.9], "#B8BEC6", "metal");
    bx(L, [FEN_CUISINE.x, h + 0.45, z - 0.5], [0.1, 0.8, 0.1], "#D8DCE2", "metal");
    bx(L, [FEN_CUISINE.x, h + 0.82, z - 0.3], [0.1, 0.1, 0.5], "#D8DCE2", "metal");
    // l'étagère des boîtes de céréales
    bx(L, [ETAGERE[0], ETAGERE[1] - 0.06, ETAGERE[2] + 0.35], [3.2, 0.12, 0.7], BOIS, "lisse");
    for (let i = 0; i < 5; i++) {
      const G = tr(null, [ETAGERE[0] - 1.25 + i * 0.62, ETAGERE[1] + 0.5, ETAGERE[2] + 0.4]);
      bx(L, [0, 0, 0], [0.5, 0.9, 0.36], "#F2F2F2", "mat", undefined, G);
      pq(L, [0, 0, 0.19], [0.5, 0.7 * (0.9 / 0.7)], texCereales(i), { M: G, rug: 0.6 });
    }
    // la table, ses tabourets, les CÉRÉALES TRIÉES en rangées (couleur, taille) et leurs petits drapeaux d'humeur
    const Tm = tr(null, TABLE);
    bx(L, [0, TABLE_H - 0.06, 0], [TABLE_T.l, 0.12, TABLE_T.p], "#C8914E", "lisse", undefined, Tm);
    for (const [x, zz] of [[-1.5, -0.75], [1.5, -0.75], [-1.5, 0.75], [1.5, 0.75]]) bx(L, [x, (TABLE_H - 0.12) / 2, zz], [0.14, TABLE_H - 0.12, 0.14], BOIS_F, "lisse", undefined, Tm);
    const coul = ["#F5C542", "#E8566A", "#7FCBFF", "#9BD37A", "#C88AE8", "#FF9A3A"];
    for (let r = 0; r < 6; r++)
      for (let k = 0; k < 7; k++) {
        const s = 0.07 + 0.016 * k;
        const x = -1.3 + k * 0.42;
        const zz = 0.6 - r * 0.24;
        if (Math.abs(x + 0.2) < 0.45 && zz < 0.2 && zz > -0.5) continue;
        for (let j = 0; j < 3; j++) bx(L, [x + (j - 1) * s * 1.15, TABLE_H + s / 2 + 0.01, zz], [s, s, s], coul[r], "mat", [0, 0.3 * j, 0], Tm);
      }
    for (let r = 0; r < 3; r++) {
      const x = 1.3;
      const zz = 0.6 - r * 0.48;
      bx(L, [x, TABLE_H + 0.25, zz], [0.02, 0.5, 0.02], "#5E3A1E", "mat", undefined, Tm);
      pq(L, [x, TABLE_H + 0.42, zz + 0.02], [0.22, 0.22], texHumeur(r), { M: Tm, rug: 0.6 });
    }
    // un tabouret
    bx(L, [TABLE[0] + 2.6, 0.55, TABLE[2] + 0.3], [0.7, 0.1, 0.7], "#C83A3A", "lisse");
    bx(L, [TABLE[0] + 2.6, 0.27, TABLE[2] + 0.3], [0.12, 0.54, 0.12], "#2E3440", "metal");
    // suspensions au-dessus de la table
    for (const dx of [-0.9, 0.9]) {
      bx(L, [TABLE[0] + dx, H - 1.0, TABLE[2]], [0.03, 2.0, 0.03], "#2A2A30", "mat");
      bx(L, [TABLE[0] + dx, H - 2.15, TABLE[2]], [0.6, 0.3, 0.6], "#D7262E", "lisse");
      bx(L, [TABLE[0] + dx, H - 2.33, TABLE[2]], [0.4, 0.08, 0.4], "#FFE7B0", "lum", undefined, null, 2.0);
    }
  }

  // ================================================================ SALON
  {
    sapinInt(L, tr(null, SAPIN), 1.05);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI + 0.4;
      const s = 0.5 + 0.25 * (i % 3);
      cadeau(L, [SAPIN[0] + Math.sin(a) * 1.7, s / 2, SAPIN[2] + Math.cos(a) * 1.4], [s * 1.2, s, s], i, null, [0, a, 0]);
    }
    // la cheminée en briques, l'âtre, les bûches, le manteau, les CHAUSSETTES, la guirlande
    const M = tr(null, [CHEMINEE[0], 0, FOND]);
    bx(L, [0, 1.7, 0.7], [4.2, 3.4, 1.4], "#B0563E", "mat", undefined, M);
    bx(L, [0, 1.1, 1.3], [2.2, 1.9, 0.4], "#2A1A14", "mat", undefined, M);
    bx(L, [0, 3.5, 0.85], [4.8, 0.24, 1.8], BOIS_F, "lisse", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 0.35, 0.35, 1.2], [1.2, 0.3, 0.3], "#6A4426", "mat", [0, s * 0.3, 0], M);
    for (let i = 0; i < 4; i++) {
      const x = -1.65 + i * 1.1;
      const S = tr(M, [x, 2.9, 1.85]);
      bx(L, [0, 0, 0], [0.42, 0.9, 0.26], i % 2 ? "#2E8B4A" : C.rouge, "mat", undefined, S);
      bx(L, [0.14, -0.42, 0], [0.62, 0.3, 0.26], i % 2 ? "#2E8B4A" : C.rouge, "mat", undefined, S);
      bx(L, [0, 0.42, 0], [0.48, 0.2, 0.3], "#FFFFFF", "mat", undefined, S);
    }
    for (let i = 0; i < 14; i++) {
      const x = -2.3 + i * 0.36;
      bx(L, [x, 3.72, 1.6], [0.3, 0.22, 0.3], "#247A3C", "mat", [0.5 * i, 0, 0], M);
      if (i % 2 === 0) bx(L, [x, 3.75, 1.78], [0.1, 0.1, 0.1], AMP[(i / 2) % 5], "lum", undefined, M, 2.2);
    }
    // couronne au mur et tableau
    bx(L, [CHEMINEE[0], 4.9, FOND + 0.15], [1.2, 1.2, 0.2], "#247A3C", "mat");
    bx(L, [CHEMINEE[0], 4.9, FOND + 0.18], [0.6, 0.6, 0.2], "#F2DCC8", "mat");
    bx(L, [CHEMINEE[0], 4.4, FOND + 0.3], [0.3, 0.3, 0.1], C.rouge, "lisse");
    // tapis du salon
    pq(L, [6.5, 0.02, -4.6], [7, 5], texTapis(), { r: [-PI / 2, 0, 0], rug: 0.9 });
    // le fauteuil de la grand-mère (la grand-mère elle-même est animée)
    const F = tr(null, FAUTEUIL, [0, FAUTEUIL_RY, 0]);
    bx(L, [0, 0.55, 0], [2.0, 1.1, 1.8], "#7A2A3A", "mat", undefined, F);
    bx(L, [0, 1.75, -0.75], [2.0, 2.2, 0.4], "#7A2A3A", "mat", undefined, F);
    for (const s of [1, -1]) bx(L, [s * 0.9, 1.4, 0], [0.32, 0.8, 1.8], "#6A2232", "mat", undefined, F);
    // coussin du chat
    bx(L, [CHAT[0], 0.18, CHAT[2]], [1.4, 0.36, 1.2], "#C8A030", "mat");
    // le PARCOURS DE GUIRLANDES : fils lumineux tendus en tous sens entre le mur et la cloison, panneau, banderole d'arrivée
    const { x0, x1, z0, z1 } = PARCOURS;
    const fils: Array<[V3, V3]> = [];
    for (let i = 0; i < 9; i++) {
      const za = mel(z0 + 0.4, z1 - 0.6, alea(i * 3.1));
      const zb = mel(z0 + 0.4, z1 - 0.6, alea(i * 5.7 + 2));
      const ya = mel(0.5, 4.6, alea(i * 2.3 + 1));
      const yb = mel(0.5, 4.6, alea(i * 7.1 + 3));
      fils.push([[x0, ya, za], [x1 + 0.4, yb, zb]]);
    }
    for (let i = 0; i < 6; i++) {
      const xa = mel(x0 + 0.5, x1 - 0.3, alea(i * 4.1 + 9));
      fils.push([[xa, mel(0.6, 4.0, alea(i + 20)), z1], [mel(x0 + 0.5, x1, alea(i * 1.7 + 30)), mel(1.0, 4.8, alea(i + 40)), z0]]);
    }
    // poteaux du parcours (piquets dorés)
    for (const [x, z] of [[x0, z1], [x0, z0 + 0.5], [x0, (z0 + z1) / 2]] as Array<[number, number]>) {
      bx(L, [x, 2.4, z], [0.16, 4.8, 0.16], "#A8802A", "lisse");
      bx(L, [x, 0.1, z], [0.6, 0.2, 0.6], "#2A2A30", "metal");
    }
    fils.forEach(([a, b], i) => guirlande(L, a, b, i));
    // panneau « PARCOURS HOMOLOGUÉ » sur pied
    const Pn = tr(null, PANNEAU, [0, 0.35, 0]);
    bx(L, [0, 1.1, -0.06], [0.12, 2.2, 0.12], "#2A2A30", "metal", undefined, Pn);
    const Wp = 2.1;
    bx(L, [0, 2.7, -0.1], [Wp + 0.12, Wp / RATIO.panneau + 0.12, 0.06], "#1F6E3A", "lisse", undefined, Pn);
    pq(L, [0, 2.7, -0.06], [Wp, Wp / RATIO.panneau], texPanneau(), { M: Pn, rug: 0.5 });
    // la porte des TOILETTES (au fond, à droite) et la banderole ARRIVÉE
    bx(L, [WC.x, WC.h / 2, FOND + 0.1], [WC.l, WC.h, 0.12], "#F2EAD8", "lisse");
    for (const s of [1, -1]) bx(L, [WC.x + s * (WC.l / 2 + 0.08), WC.h / 2, FOND + 0.12], [0.16, WC.h + 0.1, 0.18], BOIS_F, "lisse");
    bx(L, [WC.x + WC.l / 2 - 0.3, 1.7, FOND + 0.22], [0.1, 0.1, 0.12], "#D8DCE2", "metal");
    pq(L, [WC.x, 2.8, FOND + 0.18], [0.7, 0.7 / RATIO.wc], texWC(), { rug: 0.5 });
    const Wa = 2.9;
    pq(L, [WC.x - 0.2, WC.h + 0.75, FOND + 0.35], [Wa, Wa / RATIO.arrivee], texArrivee(), { rug: 0.6 });
    for (const s of [1, -1]) bx(L, [WC.x - 0.2 + s * (Wa / 2 + 0.05), WC.h + 0.75, FOND + 0.3], [0.06, 0.5, 0.06], "#2A2A30", "mat");
    // guirlandes au plafond du salon
    for (let i = 0; i < 4; i++) guirlande(L, [SALON[0] + 0.5, H - 0.4, FOND + 2 + i * 3.5], [SALON[1] - 6.5, H - 0.4, FOND + 1 + i * 3.5], 20 + i, 1.0);
  }

  // ================================================================ ENTRÉE
  {
    // portemanteau, console, paillasson, porte-parapluies
    bx(L, [26.2, 2.2, FOND + 0.4], [0.16, 4.4, 0.16], BOIS_F, "lisse");
    for (const [y, c] of [[3.6, "#3A5A8A"], [3.2, "#C8303A"]] as Array<[number, string]>) bx(L, [26.2, y - 0.7, FOND + 0.75], [0.9, 1.5, 0.4], c, "mat");
    bx(L, [26.2, 4.25, FOND + 0.4], [0.9, 0.1, 0.4], BOIS_F, "lisse");
    bx(L, [19.6, 0.75, FOND + 0.55], [1.6, 0.1, 0.8], BOIS, "lisse");
    for (const s of [1, -1]) bx(L, [19.6 + s * 0.7, 0.37, FOND + 0.55], [0.1, 0.74, 0.7], BOIS, "lisse");
    sapinInt(L, tr(null, [19.6, 0.8, FOND + 0.55]), 0.22);
    bx(L, [PORTE.x, 0.02, FOND + 1.0], [2.2, 0.04, 1.2], "#7A4A2A", "mat");
  }

  // ================================================================ JARDIN
  {
    for (const [i, p] of SAPINS_JARDIN.entries()) sapinNeige(L, tr(null, p, [0, i * 0.7, 0]), 0.9 + 0.25 * alea(i + 3));
    // le bonhomme de neige (écharpe rouge, chapeau, nez-carotte)
    const B = tr(null, BONHOMME, [0, 0.5, 0]);
    bx(L, [0, 0.7, 0], [1.6, 1.4, 1.6], "#FBFDFF", "mat", [0, 0.4, 0], B);
    bx(L, [0, 1.95, 0], [1.15, 1.1, 1.15], "#FBFDFF", "mat", [0, 0.2, 0], B);
    bx(L, [0, 2.85, 0], [0.85, 0.8, 0.85], "#FBFDFF", "mat", undefined, B);
    bx(L, [0, 2.46, 0], [1.2, 0.18, 1.2], C.rouge, "mat", undefined, B);
    bx(L, [0.3, 2.1, 0.6], [0.24, 0.6, 0.12], C.rouge, "mat", [0, 0, 0.2], B);
    bx(L, [0, 3.33, 0], [1.0, 0.08, 1.0], "#17171C", "mat", undefined, B);
    bx(L, [0, 3.62, 0], [0.62, 0.55, 0.62], "#17171C", "mat", undefined, B);
    bx(L, [0, 2.85, 0.6], [0.12, 0.12, 0.5], "#F28A1E", "mat", undefined, B);
    for (const s of [1, -1]) bx(L, [s * 0.18, 3.0, 0.43], [0.1, 0.1, 0.04], "#17171C", "mat", undefined, B);
    for (const s of [1, -1]) bx(L, [s * 0.95, 2.1, 0], [1.1, 0.07, 0.07], BOIS_F, "mat", [0, 0, s * 0.5], B);
    // clôture en bois enneigée
    for (let x = -32; x <= 40; x += 2.4) {
      bx(L, [x, Y_NEIGE + 0.7, -52], [0.2, 1.4, 0.2], BOIS, "mat");
      bx(L, [x, Y_NEIGE + 1.45, -52], [0.26, 0.1, 0.26], "#FBFDFF", "mat");
    }
    for (const y of [0.55, 1.1]) bx(L, [4, Y_NEIGE + y, -52], [72.4, 0.14, 0.08], BOIS, "mat");
    // allée de pas japonais jusqu'à la porte, réverbère
    for (let i = 0; i < 6; i++) bx(L, [PORTE.x + 0.4 * Math.sin(i), Y_NEIGE + 0.04, FOND - EP - 2.2 - i * 1.6], [1.0, 0.1, 0.8], "#B8B0A4", "mat", [0, 0.3 * i, 0]);
    bx(L, [17.5, Y_NEIGE + 2.0, -15.5], [0.18, 4.0, 0.18], "#2A2A30", "metal");
    bx(L, [17.5, Y_NEIGE + 4.2, -15.5], [0.5, 0.6, 0.5], "#2A2A30", "metal");
    bx(L, [17.5, Y_NEIGE + 4.2, -15.5], [0.36, 0.42, 0.56], "#FFD88A", "lum", undefined, null, 2.2);
    // congères le long de la façade
    for (let x = MAISON.x0; x < MAISON.x1; x += 3.1) bx(L, [x, Y_NEIGE + 0.15, FOND - EP - 0.5], [3.4, 0.7, 1.2], "#FBFDFF", "mat", [0.2 * alea(x), 0, 0]);
  }
}
/** Un fil de guirlande lumineuse de a à b (ampoules colorées), légèrement en chaînette. */
function guirlande(L: Liste, a: V3, b: V3, graine: number, lum = 2.4): void {
  const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 3.2));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) - 0.25 * Math.sin(PI * u), mel(a[2], b[2], u)];
    bx(L, p, [0.11, 0.11, 0.11], AMP[(i + graine) % 5], "lum", undefined, null, lum);
    if (i < n) {
      const v = (i + 0.5) / n;
      bx(L, [mel(a[0], b[0], v), mel(a[1], b[1], v) - 0.25 * Math.sin(PI * v), mel(a[2], b[2], v)], [0.03, 0.03, 0.03], "#1E5A2A", "mat");
    }
  }
}

const memo = new WeakMap<Ev, Liste>();
export function decor(d: DonneesL): Liste {
  let L = memo.get(d.e);
  if (!L) {
    L = liste();
    maison(L);
    memo.set(d.e, L);
  }
  return L;
}

// ================================================================== Accessoires animés
/** Les COUVERTS suspendus au plafond (cuillères, fourchettes, louches), qui se balancent et tintent. */
function couverts(L: Liste, d: DonneesL, T: number): void {
  const e = d.e;
  const { x0, x1, z0, z1, y0, y1 } = COUVERTS;
  // ils s'agitent quand le héros explose (S5) et à « SURPRISE » (S1)
  const agite = Math.max(k01(T, e.cest - 0.1, e.cest + 0.2) * (1 - k01(T, e.fin4 + 0.5, e.fin4 + 1.5)), 1 - k01(T, e.surp1, e.surp1 + 1.5) * (T > e.surp1 ? 1 : 0));
  for (let i = 0; i < 84; i++) {
    const x = mel(x0, x1, ((i % 12) + 0.5 * alea(i)) / 12);
    const z = mel(z0, z1, (Math.floor(i / 12) + 0.6 * alea(i + 100)) / 7);
    if (Math.abs(x - TABLE[0]) < 1.4 && Math.abs(z - TABLE[2]) < 0.6) continue;
    if (Math.abs(x - FRIGO[0]) < 1.8 && z < FRIGO[2] + 1.6) continue;
    const yb = mel(y0, y1, alea(i * 3.3));
    const amp = 0.06 + 0.25 * agite;
    const ax = amp * Math.sin(T * (2.2 + alea(i) * 1.5) + i);
    const az = amp * Math.cos(T * (1.9 + alea(i + 7)) + i * 1.3);
    const M = tr(null, [x, H, z], [ax, i * 0.7, az]);
    const lfil = H - yb;
    bx(L, [0, -lfil / 2, 0], [0.02, lfil, 0.02], "#E8E8E8", "mat", undefined, M);
    const B = tr(M, [0, -lfil, 0]);
    const type = i % 3;
    const metal = "#D8DCE2";
    if (type === 0) {
      // cuillère
      bx(L, [0, -0.35, 0], [0.06, 0.7, 0.03], metal, "metal", undefined, B);
      bx(L, [0, -0.8, 0], [0.2, 0.28, 0.06], metal, "metal", undefined, B);
    } else if (type === 1) {
      // fourchette
      bx(L, [0, -0.35, 0], [0.06, 0.7, 0.03], metal, "metal", undefined, B);
      bx(L, [0, -0.72, 0], [0.18, 0.08, 0.03], metal, "metal", undefined, B);
      for (const s of [-1, 0, 1]) bx(L, [s * 0.065, -0.86, 0], [0.03, 0.22, 0.03], metal, "metal", undefined, B);
    } else {
      // louche / spatule colorée
      bx(L, [0, -0.45, 0], [0.07, 0.9, 0.04], i % 2 ? "#D7262E" : "#2E8B4A", "lisse", undefined, B);
      bx(L, [0, -1.0, 0], [0.3, 0.26, 0.2], metal, "metal", undefined, B);
    }
  }
}
/** Les tiroirs du comptoir, VIDES, qui s'ouvrent tout seuls. */
function tiroirsA(L: Liste, d: DonneesL, T: number): void {
  const k = tiroirs(d.e, T);
  const { z, prof } = COMPTOIR;
  for (const [i, x] of TIROIRS.entries()) {
    const o = k01(k, i * 0.15, i * 0.15 + 0.7) * 0.95;
    const zf = z + prof / 2 + 0.08 + o;
    bx(L, [x, 1.05, zf], [1.4, 0.5, 0.06], "#8EB8D8", "lisse");
    bx(L, [x, 1.1, zf + 0.06], [0.5, 0.08, 0.08], "#D8DCE2", "metal");
    if (o > 0.05) {
      // le caisson du tiroir, vide (fond clair)
      bx(L, [x, 0.84, zf - o / 2 - 0.02], [1.3, 0.06, o], "#F4F0E6", "mat");
      for (const s of [1, -1]) bx(L, [x + s * 0.63, 0.98, zf - o / 2 - 0.02], [0.04, 0.3, o], "#F4F0E6", "mat");
    }
  }
}
/** Le FRIGO noué d'un énorme ruban rouge (nœud géant) ; il tremble quand le héros tire dessus. */
function frigoA(L: Liste, d: DonneesL, T: number): void {
  const k = frigoTire(d.e, T);
  const M = tr(null, FRIGO, [0, 0, 0.012 * Math.sin(T * 47) * k]);
  const { l, h, p } = FRIGO_T;
  bx(L, [0, h / 2, 0], [l, h, p], "#EEF2F4", "lisse", undefined, M);
  bx(L, [0, h * 0.62, p / 2 + 0.01], [l - 0.08, 0.04, 0.02], "#B8C0C8", "metal", undefined, M);
  bx(L, [-l / 2 + 0.25, h * 0.45, p / 2 + 0.06], [0.1, 0.9, 0.1], "#B8C0C8", "metal", undefined, M);
  // le ruban (une croix tout autour), le nœud géant devant, en haut
  bx(L, [0, h * 0.55, 0], [l + 0.1, 0.34, p + 0.1], "#D21F2A", "lisse", undefined, M);
  bx(L, [0.15, h / 2, 0], [0.34, h + 0.1, p + 0.1], "#D21F2A", "lisse", undefined, M);
  noeudCadeau(L, tr(M, [0.15, h + 0.05, 0.1], [0, 0.25 * Math.sin(T * 40) * k * 0.1, 0]), 1.6 + 0.08 * k, "#D21F2A");
  // aimants sur la porte
  for (const [x, y, c] of [[0.5, 2.9, "#FFD23A"], [0.2, 2.4, "#3A8AFF"], [0.6, 1.4, "#3AC86A"]] as Array<[number, number, string]>) bx(L, [x, y, p / 2 + 0.03], [0.16, 0.16, 0.04], c, "lisse", undefined, M);
}
/** Les battants de l'armoire (gonds aux deux bords). */
function armoireA(L: Liste, d: DonneesL, T: number): void {
  const k = armoire(d.e, T);
  const { l, h, p } = ARMOIRE_T;
  for (const s of [1, -1]) {
    const G = tr(null, [ARMOIRE[0] + s * (l / 2 - 0.06), 0, ARMOIRE[2] + p / 2], [0, s * 1.9 * k, 0]);
    bx(L, [-s * (l / 4 - 0.03), h / 2, 0.05], [l / 2 - 0.06, h - 0.3, 0.1], BOIS, "lisse", undefined, G);
    bx(L, [-s * (l / 4 - 0.03), h / 2, 0.11], [l / 2 - 0.5, h - 0.9, 0.04], "#A06A3E", "lisse", undefined, G);
    bx(L, [-s * (l / 2 - 0.3), h / 2, 0.16], [0.08, 0.4, 0.08], C.or, "metal", undefined, G);
  }
}
/** La CHAISE emballée en cadeau (gros nœud, étiquette « 1 AN — NE PAS OUVRIR AVANT MINUIT »). */
function chaiseA(L: Liste, d: DonneesL, T: number): void {
  const c = chaise(d.e, T);
  const M = tr(null, c.p, [0, 0, c.rz]);
  // assise et dossier emballés (papier rouge à étoiles), ruban doré en croix
  const seat: V3 = [1.3, 1.05, 1.3];
  bx(L, [0, seat[1] / 2, 0], seat, "#D7262E", "mat", undefined, M);
  pq(L, [0, seat[1] / 2, seat[2] / 2 + 0.012], [seat[0], seat[1]], texPapier(0), { M, rug: 0.6 });
  bx(L, [0, seat[1] / 2, 0], [seat[0] + 0.03, 0.14, seat[2] + 0.03], "#F2B630", "lisse", undefined, M);
  bx(L, [0, seat[1] / 2, 0], [0.14, seat[1] + 0.03, seat[2] + 0.03], "#F2B630", "lisse", undefined, M);
  const back: V3 = [1.3, 1.6, 0.3];
  bx(L, [0, seat[1] + back[1] / 2, -0.5], back, "#D7262E", "mat", undefined, M);
  pq(L, [0, seat[1] + back[1] / 2, -0.5 + 0.162], [back[0], back[1]], texPapier(0), { M, rug: 0.6 });
  bx(L, [0, seat[1] + back[1] / 2, -0.5], [0.14, back[1] + 0.03, back[2] + 0.03], "#F2B630", "lisse", undefined, M);
  noeudCadeau(L, tr(M, [0, seat[1] + back[1], -0.5]), 1.5, "#F2B630");
  // l'étiquette, pendue au ruban, sur la face avant de l'assise (lisible)
  const We = 1.05;
  const Et = tr(M, [0.0, seat[1] + 0.95, -0.5 + back[2] / 2 + 0.05], [0, 0, 0.05]);
  bx(L, [0, 0, -0.015], [We + 0.04, We / RATIO.etiquette + 0.04, 0.02], "#B8862A", "mat", undefined, Et);
  pq(L, [0, 0, 0.0], [We, We / RATIO.etiquette], texEtiquetteChaise(), { M: Et, rug: 0.6 });
}
/** La grand-mère EMBALLÉE jusqu'au cou dans son fauteuil (une main qui dépasse pour faire coucou). */
function mamieA(L: Liste, d: DonneesL, T: number): void {
  const m = mamie(d, T);
  const F = tr(null, m.p, [0, m.ry, 0]);
  // le « paquet » (corps assis emballé), ruban vert, double nœud
  bx(L, [0, 1.65, 0.05], [1.5, 1.6, 1.1], "#2E8B4A", "mat", undefined, F);
  pq(L, [0, 1.65, 0.612], [1.5, 1.6], texPapier(1), { M: F, rug: 0.6 });
  bx(L, [0, 1.2, 0.8], [1.4, 0.5, 0.8], "#2E8B4A", "mat", undefined, F);
  pq(L, [0, 1.2, 1.212], [1.4, 0.5], texPapier(1), { M: F, rug: 0.6 });
  bx(L, [0, 1.65, 0.05], [1.53, 0.16, 1.13], C.rouge, "lisse", undefined, F);
  bx(L, [0, 1.65, 0.05], [0.16, 1.63, 1.13], C.rouge, "lisse", undefined, F);
  noeudCadeau(L, tr(F, [0, 1.75, 0.62], [PI / 2, 0, 0]), 0.9, C.rouge);
  noeudCadeau(L, tr(F, [0, 2.15, 0.62], [PI / 2, 0, 0]), 0.7, "#F2B630");
  // la tête (chignon blanc, lunettes), qui sourit
  const Ht = tr(F, [0, 2.45, 0.1], [m.tete[1], m.tete[0], 0]);
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], "#F2D0B5", "mat", undefined, Ht);
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ qui: "mamie", peau: "#F2D0B5", face: m.face, ouv: 0 }), { M: Ht });
  bx(L, [0, 0.83, -0.03], [0.86, 0.12, 0.86], "#F2F2F4", "mat", undefined, Ht);
  bx(L, [0, 0.58, -0.42], [0.84, 0.48, 0.06], "#F2F2F4", "mat", undefined, Ht);
  bx(L, [0, 0.95, -0.3], [0.4, 0.34, 0.38], "#F2F2F4", "mat", [0.3, 0, 0], Ht);
  // la main qui dépasse du paquet et fait coucou
  const w = m.coucou;
  const Bm = tr(F, [0.62, 2.25, 0.4], [0, 0, -0.3 - 0.5 * w * (0.6 + 0.4 * Math.sin(T * 14))]);
  bx(L, [0, 0.25 * (0.4 + w), 0], [0.2, 0.5 * (0.4 + w), 0.2], "#B79AE0", "mat", undefined, Bm);
  bx(L, [0, 0.5 * (0.4 + w) + 0.12, 0], [0.24, 0.24, 0.14], "#F2D0B5", "mat", undefined, Bm);
}
/** Le chat orange EMBALLÉ (double nœud), seule la tête dépasse ; il ronronne. */
function chatA(L: Liste, d: DonneesL, T: number): void {
  const c = chat(d, T);
  const M = tr(null, [CHAT[0], 0.36, CHAT[2]], [0, -0.25, 0]);
  bx(L, [0, 0.45, 0], [0.95, 0.9, 0.85], "#8A2BB0", "mat", undefined, M);
  pq(L, [0, 0.45, 0.437], [0.95, 0.9], texPapier(5), { M, rug: 0.6 });
  bx(L, [0, 0.45, 0], [0.98, 0.12, 0.88], "#F2B630", "lisse", undefined, M);
  noeudCadeau(L, tr(M, [-0.22, 0.9, 0.05]), 0.55, "#F2B630");
  noeudCadeau(L, tr(M, [0.25, 0.9, 0.05]), 0.5, C.rouge);
  const Ht = tr(M, [0, 1.12, 0.1], [0, 0, c.tete]);
  const s = 1 + 0.015 * c.ronron;
  bx(L, [0, 0, 0], [0.62 * s, 0.56 * s, 0.5], "#F09A3A", "mat", undefined, Ht);
  pq(L, [0, 0, 0.252], [0.62 * s, 0.56 * s], texChat(), { M: Ht, rug: 0.8 });
  for (const sx of [1, -1]) {
    bx(L, [sx * 0.2, 0.34, 0], [0.18, 0.2, 0.12], "#F09A3A", "mat", [0, 0, sx * 0.3], Ht);
    bx(L, [sx * 0.2, 0.33, 0.05], [0.08, 0.1, 0.04], "#F7B2C0", "mat", [0, 0, sx * 0.3], Ht);
  }
}
/** Le feu de la cheminée (flammes émissives qui dansent). */
function feu(L: Liste, T: number): void {
  for (let i = 0; i < 7; i++) {
    const x = CHEMINEE[0] - 0.6 + i * 0.2;
    const h = 0.45 + 0.3 * Math.abs(Math.sin(T * (5 + i) + i * 1.7));
    bx(L, [x, 0.5 + h / 2, FOND + 1.25], [0.16, h, 0.16], i % 2 ? "#FFB02E" : "#FF6A1A", "lum", [0, 0, 0.2 * Math.sin(T * 7 + i)], null, 2.4);
  }
}
/** La porte d'entrée (gonds côté ouest), rouge, couronne côté jardin. */
function porteA(L: Liste, d: DonneesL, T: number): void {
  const k = porte(d.e, T);
  const G = tr(null, [PORTE.x - PORTE.l / 2, 0, FOND - EP / 2], [0, -1.65 * k, 0]);
  bx(L, [PORTE.l / 2, PORTE.h / 2, 0], [PORTE.l - 0.04, PORTE.h - 0.04, 0.16], "#A8202A", "lisse", undefined, G);
  for (const s of [1, -1]) {
    bx(L, [PORTE.l / 2, PORTE.h * 0.7, s * 0.1], [PORTE.l - 0.6, 1.2, 0.04], "#8A1A22", "lisse", undefined, G);
    bx(L, [PORTE.l / 2, PORTE.h * 0.3, s * 0.1], [PORTE.l - 0.6, 1.2, 0.04], "#8A1A22", "lisse", undefined, G);
  }
  bx(L, [PORTE.l - 0.3, 1.75, 0.16], [0.12, 0.12, 0.14], C.or, "metal", undefined, G);
  bx(L, [PORTE.l - 0.3, 1.75, -0.16], [0.12, 0.12, 0.14], C.or, "metal", undefined, G);
  // couronne de Noël côté jardin
  bx(L, [PORTE.l / 2, PORTE.h * 0.72, -0.16], [0.9, 0.9, 0.14], "#247A3C", "mat", undefined, G);
  bx(L, [PORTE.l / 2, PORTE.h * 0.72, -0.2], [0.42, 0.42, 0.14], "#A8202A", "lisse", undefined, G);
  bx(L, [PORTE.l / 2, PORTE.h * 0.58, -0.24], [0.26, 0.22, 0.08], C.rouge, "lisse", undefined, G);
}
/** Le TRAÎNEAU du Père Noël : rouge et doré (S7) ; en S8, EMBALLÉ en cadeau géant au nœud de TRAVERS. */
function traineauA(L: Liste, d: DonneesL, T: number): void {
  const M = tr(null, TRAINEAU);
  const { l, h, p } = TRAINEAU_T;
  // patins dorés recourbés
  for (const s of [1, -1]) {
    bx(L, [0, 0.12, s * (p / 2 - 0.2)], [l, 0.14, 0.16], C.or, "metal", undefined, M);
    bx(L, [l / 2 + 0.25, 0.45, s * (p / 2 - 0.2)], [0.16, 0.8, 0.16], C.or, "metal", [0, 0, -0.5], M);
    bx(L, [l / 2 + 0.35, 0.9, s * (p / 2 - 0.2)], [0.5, 0.16, 0.16], C.or, "metal", undefined, M);
    for (const x of [-l / 3, 0, l / 3]) bx(L, [x, 0.35, s * (p / 2 - 0.2)], [0.12, 0.4, 0.12], C.or, "metal", undefined, M);
  }
  if (!emballe(d.e, T)) {
    // caisse rouge à volutes dorées, banquette, sac de cadeaux
    bx(L, [0, 0.55 + (h - 0.55) / 2, 0], [l, h - 0.55, p], "#C8141E", "lisse", undefined, M);
    bx(L, [-l / 2 + 0.2, h + 0.4, 0], [0.4, 0.8, p], "#C8141E", "lisse", undefined, M);
    bx(L, [0, h - 0.1, 0], [l + 0.1, 0.12, p + 0.1], C.or, "metal", undefined, M);
    bx(L, [0.6, h + 0.4, 0], [1.6, 1.0, 1.6], "#8A5A2A", "mat", undefined, M);
    for (let i = 0; i < 3; i++) cadeau(L, [1.4 + i * 0.4, h + 0.3, -0.5 + i * 0.4], [0.5, 0.5, 0.5], i + 2, M);
    return;
  }
  // EMBALLÉ : un énorme paquet (papier rouge à étoiles dorées), ruban doré en croix, le NŒUD DE TRAVERS
  const box: V3 = [l + 0.5, h + 0.5, p + 0.4];
  const B = tr(M, [0, 0.55 + box[1] / 2, 0]);
  bx(L, [0, 0, 0], box, "#D7262E", "mat", undefined, B);
  for (const s of [1, -1]) pq(L, [0, 0, s * (box[2] / 2 + 0.012)], [box[0], box[1]], texPapier(0), { M: B, rug: 0.6, r: [0, s > 0 ? 0 : PI, 0] });
  pq(L, [0, box[1] / 2 + 0.012, 0], [box[0], box[2]], texPapier(0), { M: B, rug: 0.6, r: [-PI / 2, 0, 0] });
  bx(L, [0, 0, 0], [box[0] + 0.04, box[1] + 0.04, 0.4], "#F2B630", "lisse", undefined, B);
  bx(L, [0.6, 0, 0], [0.4, box[1] + 0.04, box[2] + 0.04], "#F2B630", "lisse", undefined, B);
  noeudCadeau(L, tr(B, [0.6, box[1] / 2, 0], [0, 0.35, 0]), 2.6, "#F2B630", 0.42);
}
/** La neige qui tombe (dehors), en flocons blancs ; positions fonction du temps. */
function neige(L: Liste, T: number, centre: V3): void {
  const n = 260;
  for (let i = 0; i < n; i++) {
    const bx0 = centre[0] - 18 + 36 * alea(i * 1.37);
    const bz0 = Math.min(FOND - EP - 0.6, centre[2] - 16 + 32 * alea(i * 2.71 + 5));
    const v = 0.9 + 0.6 * alea(i * 3.1);
    const Hh = 14;
    const y = Hh - ((T * v + alea(i * 7.3) * Hh) % Hh) + Y_NEIGE;
    const x = bx0 + 0.4 * Math.sin(T * 0.9 + i);
    bx(L, [x, y, bz0 + 0.3 * Math.cos(T * 0.7 + i * 1.3)], [0.1, 0.1, 0.1], "#FFFFFF", "lum", [T + i, i, 0], null, 1.25);
  }
}
/** Les apparitions : bouffée blanche et étincelles DORÉES qui jaillissent puis retombent. */
function etincelles(L: Liste, d: DonneesL, T: number): void {
  for (const [j, pp] of pops(d.e).entries()) {
    const u = T - pp.t;
    if (u < 0 || u > 1.3) continue;
    const n = pp.qui === "tiroirs" ? 16 : 30;
    for (let i = 0; i < n; i++) {
      const a = alea(i * 3.7 + j * 11) * 2 * PI;
      const b = alea(i * 5.3 + j * 7) * 0.9 + 0.2;
      const sp = (pp.qui === "tiroirs" ? 1.2 : 2.4) * (0.6 + 0.6 * alea(i + j * 3));
      const r = sp * (1 - Math.exp(-u / 0.18));
      const p: V3 = [pp.p[0] + Math.cos(a) * Math.cos(b) * r, pp.p[1] + Math.sin(b) * r * 1.2 - 1.6 * u * u, pp.p[2] + Math.sin(a) * Math.cos(b) * r];
      const s = 0.16 * (1 - u / 1.3) * (0.7 + 0.6 * alea(i * 9 + j));
      if (s < 0.01) continue;
      bx(L, p, [s, s, s], i % 3 ? "#FFD23A" : "#FFF4C0", "lum", [0, 0, PI / 4 + u * 4], null, 2.8);
    }
    // bouffée (petits cubes blancs qui s'étendent et fondent)
    if (pp.qui !== "tiroirs" && u < 0.5) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 2 * PI;
        const r = 0.3 + 1.4 * (u / 0.5);
        const s = 0.5 * (1 - u / 0.5);
        bx(L, [pp.p[0] + Math.cos(a) * r, pp.p[1] - 0.3 + 0.2 * Math.sin(a * 2), pp.p[2] + Math.sin(a) * r * 0.6], [s, s, s], "#FFFFFF", "lum", [a, a, 0], null, 1.3);
      }
    }
  }
}
/** La tasse qui tombe et la cuillère du BONK (S1). */
function chutes(L: Liste, d: DonneesL, T: number): void {
  const t = tasse(d, T);
  if (t) {
    const G = tr(null, t.p, [t.r, 0, t.r * 0.6]);
    bx(L, [0, 0, 0], [0.3, 0.36, 0.3], "#F4F0E6", "lisse", undefined, G);
    bx(L, [0, 0.05, 0], [0.31, 0.1, 0.31], C.rouge, "lisse", undefined, G);
    bx(L, [0.2, 0, 0], [0.08, 0.2, 0.06], "#F4F0E6", "lisse", undefined, G);
  }
  const c = cuillere(d, T);
  if (c) {
    const G = tr(null, c.p, [c.r, 0.4, c.r * 0.5]);
    bx(L, [0, 0.35, 0], [0.06, 0.7, 0.03], "#D8DCE2", "metal", undefined, G);
    bx(L, [0, 0.8, 0], [0.2, 0.28, 0.06], "#D8DCE2", "metal", undefined, G);
  }
}

export function accessoires(d: DonneesL, T: number, centre: V3, dehors: boolean): Liste {
  const L = liste();
  const s = sceneA(d.e, T);
  couverts(L, d, T);
  tiroirsA(L, d, T);
  frigoA(L, d, T);
  armoireA(L, d, T);
  chaiseA(L, d, T);
  mamieA(L, d, T);
  chatA(L, d, T);
  feu(L, T);
  porteA(L, d, T);
  traineauA(L, d, T);
  if (dehors || s >= 6) neige(L, T, dehors ? centre : [PORTE.x, 0, FOND - 10]);
  else neige(L, T, [centre[0], 0, FOND - 12]);
  etincelles(L, d, T);
  chutes(L, d, T);
  void cloche;
  return L;
}
