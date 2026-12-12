/**
 * « Poirville » (humour) — les décors (listes de boîtes et de plaques, cf. objets.tsx du monde bakoutoubo ; copie adaptée de « bourgoui ») et leurs
 * accessoires animés. Lumière chaude de fin d'après-midi, couleurs franches, décors lisibles :
 *   0 la place de Poirville (pavés, mairie à fronton et horloge, BALCON à balustres, drapeaux tricolores, le grand panneau « RÈGLEMENT » sous le
 *     balcon, façades colorées, arbres, réverbères, fanions vert et jaune) ;
 *   1 la rue pavée (BOULANGERIE et sa vitrine de viennoiseries sur le trottoir, la maison du héros, RESTAURANT et son pupitre de réservation,
 *     maisons jusqu'au bout de la rue) ;
 *   2 le bureau du maire (boiseries, bureau en bois, drapeau tricolore, portrait officiel d'une poire, le gros bouton rouge sous cloche) ;
 *   3 le marché (magasin municipal géant « POIRES DU MAIRE », montagnes de cagettes, panneaux PROMO, l'échoppe « ANTI-POIRE EXPRESS »).
 * Accessoires animés : la cloche et le bouton, l'alarme rouge du bureau, l'explosion cartoon (fumée en blocs, étoiles), l'amende qui se déroule,
 * les ballons et serpentins du restaurant.
 */
import { BALCON, BOUL, BOUTON, BOUTON_H, BUREAU, ECHOPPE, L as Lx, MAGASIN_Z, MAIRIE_Z, MAISON_X, PANNEAU, RESTO, herosPos, sceneA, type Act, type DonneesB } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { C, banane, petitePoire, regime } from "./persos";
import { PI, alea, borne, k01, lisse, mel, repereMain, tr, type M4, type V3 } from "./poses";
import { texAmende, texBouton, texCagette, texCiel, texEnseigne, texEtoile, texHalo, texHorloge, texPancarte, texPanneau, texPortrait, texVitre } from "./toile";

const PAVES = ["#C9B49A", "#BBA488", "#D4C2A8", "#C2AA8E"];
const TUILE = "#C8643A";
const BOIS = "#7A4A28";
const BOISF = "#5A3418";

// ================================================================== Briques
/** Sol pavé (rectangle x0..x1 × z0..z1, au niveau y). */
function paves(L: Liste, x0: number, x1: number, z0: number, z1: number, y = 0, pas = 1.0): void {
  bx(L, [(x0 + x1) / 2, y - 0.2, (z0 + z1) / 2], [x1 - x0, 0.3, z1 - z0], "#8A7A66", "mat");
  for (let x = x0; x < x1 - 0.01; x += pas)
    for (let z = z0; z < z1 - 0.01; z += pas) {
      const i = Math.round(x * 7.3 + z * 3.1);
      bx(L, [x + pas / 2, y - 0.02, Math.min(z1 - pas / 2, z + pas / 2)], [pas - 0.07, 0.1, pas - 0.07], PAVES[((i % 4) + 4) % 4], "mat");
    }
}
/** Fenêtre à volets (repère : centre, face vers +z local). */
function fenetre(L: Liste, M: M4, volet: string, l = 1.0, h = 1.4): void {
  bx(L, [0, 0, 0.02], [l + 0.16, h + 0.16, 0.06], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, 0, 0.05], [l, h, 0.04], "#5E86A8", "lisse", undefined, M);
  bx(L, [0, 0, 0.08], [0.05, h, 0.03], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, h * 0.1, 0.08], [l, 0.05, 0.03], "#F4F0E6", "lisse", undefined, M);
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.3), 0, 0.06], [0.48, h + 0.1, 0.05], volet, "mat", undefined, M);
  bx(L, [0, -h / 2 - 0.12, 0.12], [l + 0.3, 0.08, 0.22], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.25, 0.2], [l, 0.18, 0.2], "#B8643A", "mat", undefined, M);
  for (let i = 0; i < 5; i++) bx(L, [-l / 2 + 0.1 + (i * (l - 0.2)) / 4, -h / 2 - 0.1, 0.22], [0.14, 0.14, 0.14], ["#E23A6A", "#FFD21F", "#F2F2F2", "#E86A2A", "#B84AC8"][i], "mat", undefined, M);
}
/** Façade de maison (repère : milieu du pied de façade, face vers +z local). */
function maison(L: Liste, M: M4, l: number, h: number, couleur: string, volet: string, rdc = true): void {
  bx(L, [0, h / 2, -2], [l, h, 4], couleur, "mat", undefined, M);
  bx(L, [0, 0.4, 0.03], [l, 0.8, 0.06], "#BFAF96", "mat", undefined, M);
  bx(L, [0, h + 0.1, 0.1], [l + 0.2, 0.2, 0.3], "#F4EEE2", "lisse", undefined, M);
  for (let i = 0; i < 4; i++) bx(L, [0, h + 0.3 + i * 0.35, -0.3 - i * 0.55], [l + 0.3, 0.35, 1.2], i % 2 ? TUILE : "#B85A34", "mat", undefined, M);
  const n = Math.max(1, Math.round(l / 2.4));
  for (let k = 0; k < n; k++) {
    const x = -l / 2 + (k + 0.5) * (l / n);
    for (let y = rdc ? 1.9 : 4.4; y < h - 1; y += 2.5) fenetre(L, tr(M, [x, y, 0]), volet, 0.95, 1.35);
  }
}
/** Arbre en blocs (repère : sol) ; `fruits` : quelques poires dans le feuillage. */
function arbre(L: Liste, M: M4, h = 1, fruits = false): void {
  bx(L, [0, 1.2 * h, 0], [0.4, 2.4 * h, 0.4], "#6A4426", "mat", undefined, M);
  const B: Array<[V3, number, string]> = [
    [[0, 3.1 * h, 0], 2.2, "#4C9A3E"],
    [[0.7, 2.7 * h, 0.4], 1.5, "#5AAE48"],
    [[-0.7, 2.8 * h, -0.3], 1.6, "#3F8A36"],
    [[0.1, 3.9 * h, -0.2], 1.4, "#5AAE48"],
  ];
  for (const [p, s, c] of B) bx(L, p, [s * h, s * h * 0.85, s * h], c, "mat", [0, p[0], 0], M);
  if (fruits) for (let i = 0; i < 6; i++) petitePoire(L, tr(M, [Math.sin(i * 2.1) * 1.15 * h, (2.5 + 0.35 * (i % 3)) * h, Math.cos(i * 2.1) * 1.15 * h]), 2.4);
}
/** Réverbère (repère : sol). */
function reverbere(L: Liste, M: M4): void {
  bx(L, [0, 0.15, 0], [0.4, 0.3, 0.4], "#2A3A2E", "metal", undefined, M);
  bx(L, [0, 2.0, 0], [0.12, 4, 0.12], "#2A3A2E", "metal", undefined, M);
  bx(L, [0, 4.15, 0], [0.42, 0.5, 0.42], "#FFE8B0", "lum", undefined, M, 1.3);
  bx(L, [0, 4.45, 0], [0.55, 0.1, 0.55], "#2A3A2E", "metal", undefined, M);
}
/** Guirlande de fanions entre a et b (chaînette qui pend) ; couleurs de la ville : vert pomme et jaune poire. */
function fanions(L: Liste, a: V3, b: V3, n = 14, fl = 0.6, coul = ["#7CC242", "#FFD21F", "#B5D334", "#F4F0E6"]): void {
  const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - PI / 2;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) - fl * 4 * u * (1 - u), mel(a[2], b[2], u)];
    bx(L, p, [0.05, 0.05, 0.05], "#F4F0E6", "mat");
    if (i < n) {
      const v = u + 0.5 / n;
      const q: V3 = [mel(a[0], b[0], v), mel(a[1], b[1], v) - fl * 4 * v * (1 - v) - 0.22, mel(a[2], b[2], v)];
      bx(L, q, [0.3, 0.3, 0.02], coul[i % coul.length], "mat", [0, ry, PI / 4]);
    }
  }
}
/** Drapeau tricolore sur une hampe inclinée (repère : pied de la hampe). */
function drapeau(L: Liste, M: M4): void {
  bx(L, [0, 0.9, 0], [0.07, 1.8, 0.07], "#D8C08A", "metal", undefined, M);
  ["#1F4FBF", "#FFFFFF", "#D7262E"].forEach((c, i) => bx(L, [0.22 + i * 0.36, 1.45 - i * 0.01, 0], [0.36, 0.72, 0.03], c, "mat", undefined, M));
}
/** Ciel : grands panneaux peints autour d'un décor (ouest à `o − ouest`, est à `o + est`, nord/sud à ± `nz`), largeur `w`. */
function ciel(L: Liste, o: V3, ouest: number, est: number, nz: number, w = 220): void {
  pq(L, [o[0], 26, o[2] - nz], [w, 90], texCiel(), { brut: 1.0 });
  pq(L, [o[0], 26, o[2] + nz], [w, 90], texCiel(), { brut: 1.0, r: [0, PI, 0] });
  pq(L, [o[0] + est, 26, o[2]], [w, 90], texCiel(), { brut: 1.0, r: [0, -PI / 2, 0] });
  pq(L, [o[0] - ouest, 26, o[2]], [w, 90], texCiel(), { brut: 1.0, r: [0, PI / 2, 0] });
}
/** Cagette de poires (repère : sol), `n` poires dessus. */
function cagette(L: Liste, M: M4, n = 6): void {
  bx(L, [0, 0.2, 0], [0.9, 0.4, 0.62], "#D8B07A", "mat", undefined, M);
  bx(L, [0, 0.4, 0], [0.92, 0.04, 0.64], "#B88A50", "mat", undefined, M);
  pq(L, [0, 0.2, 0.312], [0.86, 0.36], texCagette(), { M, rug: 0.8 });
  for (let i = 0; i < n; i++) petitePoire(L, tr(M, [-0.28 + (i % 3) * 0.28, 0.52, -0.14 + Math.floor(i / 3) * 0.28], [0, i, 0]), 2.0);
}
/** Montagne de cagettes en pyramide (repère : sol, centre), `rangs` étages. */
function montagne(L: Liste, M: M4, rangs: number, larg: number): void {
  for (let r = 0; r < rangs; r++) {
    const n = larg - r;
    for (let i = 0; i < n; i++) for (let k = 0; k < Math.max(1, 2 - Math.floor(r / 2)); k++) cagette(L, tr(M, [(i - (n - 1) / 2) * 0.95, r * 0.44, -k * 0.66 - r * 0.2], [0, (alea(i + r * 7) - 0.5) * 0.12, 0]), r === rangs - 1 || k === 0 ? 6 : 0);
  }
}

// ================================================================== 0 — La place de Poirville
function place(L: Liste): void {
  paves(L, -18, 18, -17, 15, 0, 1.2);
  const Z = MAIRIE_Z;
  // la mairie : corps, soubassement, pilastres, frise « MAIRIE », fronton, horloge
  bx(L, [0, 5.5, Z - 2], [19, 11, 4], "#F2E6CC", "mat");
  bx(L, [0, 0.6, Z + 0.05], [19, 1.2, 0.2], "#D8C8A8", "mat");
  for (const x of [-9.0, -3.3, 3.3, 9.0]) bx(L, [x, 5.5, Z + 0.12], [0.9, 11, 0.36], "#E8D8B8", "mat");
  bx(L, [0, 7.35, Z + 0.4], [10.4, 0.9, 0.8], "#EFE2C6", "mat");
  pq(L, [0, 7.35, Z + 0.81], [6.2, 0.82], texEnseigne("MAIRIE", "#EFE2C6", "#7A5A1E", 1400, 190, false), { rug: 0.6 });
  for (let i = 0; i < 5; i++) bx(L, [0, 7.95 + i * 0.42, Z + 0.25], [10.6 - i * 2.2, 0.42, 0.7], "#F4EADA", "mat");
  pq(L, [0, 8.85, Z + 0.62], [1.2, 1.2], texHorloge(), { rug: 0.5 });
  // la porte-fenêtre du balcon (derrière le maire), encadrement
  bx(L, [0, 4.9, Z + 0.06], [2.2, 3.0, 0.1], "#F4F0E6", "lisse");
  bx(L, [0, 4.85, Z + 0.12], [1.9, 2.8, 0.06], "#4A6E8E", "lisse");
  bx(L, [0, 4.85, Z + 0.16], [0.06, 2.8, 0.04], "#F4F0E6", "lisse");
  // fenêtres de l'étage et du rez-de-chaussée
  for (const x of [-6.2, -4.6, 4.6, 6.2]) {
    bx(L, [x, 4.9, Z + 0.06], [1.1, 2.4, 0.1], "#F4F0E6", "lisse");
    bx(L, [x, 4.9, Z + 0.12], [0.92, 2.2, 0.06], "#5E86A8", "lisse");
  }
  // deux portes bleues sur les côtés (le panneau occupe le centre)
  for (const x of [-6.2, 6.2]) {
    bx(L, [x, 1.75, Z + 0.06], [1.9, 3.1, 0.12], "#1F3A7A", "lisse");
    bx(L, [x, 3.45, Z + 0.1], [2.2, 0.26, 0.2], "#F4F0E6", "lisse");
    for (let i = 0; i < 3; i++) bx(L, [x, 0.12 + i * 0.24, Z + 1.0 - i * 0.3], [2.6 - i * 0.3, 0.24, 0.9], "#E2D6BE", "lisse");
  }
  // le BALCON : dalle, consoles, balustrade (balustres), main courante ; drapeaux de part et d'autre
  const B = BALCON;
  const zc = (B.z0 + B.z1) / 2;
  bx(L, [0, B.y - 0.15, zc], [B.l, 0.3, B.z1 - B.z0], "#EFE6D2", "lisse");
  for (const x of [-2.1, -0.7, 0.7, 2.1]) bx(L, [x, B.y - 0.55, B.z0 + 0.5], [0.3, 0.5, 0.9], "#E2D6BE", "lisse", [0.5, 0, 0]);
  for (let i = 0; i <= 12; i++) bx(L, [-B.l / 2 + 0.2 + (i * (B.l - 0.4)) / 12, B.y + 0.42, B.z1 - 0.12], [0.16, 0.84, 0.16], "#F6F0E2", "lisse");
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) bx(L, [s * (B.l / 2 - 0.12), B.y + 0.42, B.z0 + 0.35 + i * 0.45], [0.16, 0.84, 0.16], "#F6F0E2", "lisse");
  bx(L, [0, B.y + 0.9, B.z1 - 0.12], [B.l + 0.1, 0.14, 0.3], "#EFE6D2", "lisse");
  for (const s of [1, -1]) bx(L, [s * (B.l / 2 - 0.12), B.y + 0.9, zc], [0.3, 0.14, B.z1 - B.z0], "#EFE6D2", "lisse");
  bx(L, [0, B.y + 0.08, B.z1 - 0.12], [B.l + 0.1, 0.12, 0.3], "#EFE6D2", "lisse");
  drapeau(L, tr(null, [1.6, 6.6, Z + 0.3], [0, 0, -0.5]));
  drapeau(L, tr(null, [-1.6, 6.6, Z + 0.3], [0, PI, 0.5]));
  // le panneau du règlement, sous le balcon, sur deux poteaux
  const P = PANNEAU;
  for (const s of [1, -1]) {
    bx(L, [s * (P.l / 2 + 0.1), (P.p[1] + P.h / 2 + 0.15) / 2, P.p[2] - 0.08], [0.2, P.p[1] + P.h / 2 + 0.15, 0.2], BOISF, "mat");
    bx(L, [s * (P.l / 2 + 0.1), 0.1, P.p[2] - 0.08], [0.45, 0.2, 0.45], "#8A8278", "mat");
  }
  bx(L, [0, P.p[1], P.p[2] - 0.06], [P.l + 0.3, P.h + 0.3, 0.1], "#2E5A3A", "lisse");
  pq(L, [0, P.p[1], P.p[2] + 0.005], [P.l, P.h], texPanneau(), { rug: 0.55 });
  // façades de la place
  const COUL = ["#F2C6A0", "#BFD9F2", "#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF", "#F7D8B8"];
  const VOL = ["#2E6A9A", "#C8503A", "#3F8A4A", "#7A4A9A", "#C89A2A"];
  for (let i = 0; i < 5; i++) {
    maison(L, tr(null, [-14.5, 0, -13 + i * 5.6], [0, PI / 2, 0]), 5.5, 8 + (i % 3) * 1.2, COUL[i], VOL[i % 5]);
    maison(L, tr(null, [14.5, 0, -13 + i * 5.6], [0, -PI / 2, 0]), 5.5, 8 + ((i + 1) % 3) * 1.2, COUL[(i + 3) % 7], VOL[(i + 2) % 5]);
    maison(L, tr(null, [-12 + i * 6, 0, 14.5], [0, PI, 0]), 5.9, 8.4 + (i % 2) * 1.4, COUL[(i + 5) % 7], VOL[(i + 1) % 5]);
  }
  for (const x of [-11.5, 11.5]) maison(L, tr(null, [x, 0, Z - 0.5]), 5, 9, COUL[x > 0 ? 1 : 4], VOL[x > 0 ? 0 : 3]);
  // poiriers, réverbères, bancs
  for (const [x, z, h] of [[-8.6, -9.6, 1.1], [8.6, -9.6, 1.05], [-12.2, 6, 1.0], [12.2, 6, 1.1], [-12.6, -2, 0.95], [12.6, -2.5, 1.0]] as Array<[number, number, number]>) arbre(L, tr(null, [x, 0, z]), h, true);
  for (const [x, z] of [[-5.4, -8.2], [5.4, -8.2], [-12.0, 2.5], [12.0, 2.5]] as Array<[number, number]>) reverbere(L, tr(null, [x, 0, z]));
  for (const x of [-12.3, 12.3]) {
    bx(L, [x, 0.5, -6], [0.6, 0.08, 2.2], BOIS, "lisse");
    bx(L, [x + (x > 0 ? 0.28 : -0.28), 0.85, -6], [0.08, 0.6, 2.2], BOIS, "lisse");
  }
  fanions(L, [-9.0, 9.8, MAIRIE_Z + 0.3], [-14.3, 7.5, 2], 16, 0.8);
  fanions(L, [9.0, 9.8, MAIRIE_Z + 0.3], [14.3, 7.5, 2], 16, 0.8);
  ciel(L, [0, 0, 0], 40, 40, 30);
}

// ================================================================== 1 — La rue pavée
function boutique(L: Liste, cx: number, l: number, couleur: string, nom: string, fondEns: string, encre: string, store: [string, string], vitrine: (M: M4) => void, porteX: number): void {
  const M = tr(null, Lx(1, cx, 0, -6));
  maison(L, M, l, 8.2, couleur, "#2E5A7A", false);
  bx(L, [0, 1.75, 0.08], [l - 0.4, 3.5, 0.16], fondEns, "lisse", undefined, M);
  bx(L, [-l * 0.2, 1.55, 0.18], [l * 0.48, 2.3, 0.06], "#F4F0E6", "lisse", undefined, M);
  pq(L, [-l * 0.2, 1.55, 0.22], [l * 0.44, 2.1], texVitre("#A8C8DE"), { M, rug: 0.08, opac: 0.35 });
  vitrine(tr(M, [-l * 0.2, 0.75, -0.25]));
  const px = porteX - cx;
  bx(L, [px, 1.35, 0.2], [1.2, 2.7, 0.08], "#4A2A16", "lisse", undefined, M);
  pq(L, [px, 1.6, 0.25], [0.8, 1.6], texVitre("#8AB0CA"), { M, rug: 0.1 });
  bx(L, [px + 0.42, 1.3, 0.3], [0.08, 0.08, 0.16], "#E2B33C", "metal", undefined, M);
  pq(L, [0, 3.2, 0.22], [l - 0.8, 0.82], texEnseigne(nom, fondEns, encre, 1400, 190), { M, rug: 0.45 });
  const n = Math.round(l / 0.5);
  for (let i = 0; i < n; i++) bx(L, [-l / 2 + 0.25 + i * (l / n), 3.85, 0.65], [l / n, 0.08, 1.2], i % 2 ? store[0] : store[1], "mat", [0.35, 0, 0], M);
  for (let i = 0; i < n; i++) bx(L, [-l / 2 + 0.25 + i * (l / n), 3.53, 1.2], [l / n, 0.3, 0.05], i % 2 ? store[0] : store[1], "mat", undefined, M);
}
/** Pain au chocolat (repère : centre). */
function painChoc(L: Liste, M: M4, e = 1): void {
  bx(L, [0, 0, 0], [0.32 * e, 0.12 * e, 0.2 * e], "#D89040", "lisse", undefined, M);
  bx(L, [0, 0.065 * e, 0], [0.3 * e, 0.02 * e, 0.18 * e], "#B86A28", "lisse", undefined, M);
  for (const x of [-0.08, 0.08]) bx(L, [x * e, 0.07 * e, 0], [0.04 * e, 0.03 * e, 0.19 * e], "#3A1A0A", "lisse", undefined, M);
}
/** Croissant (repère : centre). */
function croissant(L: Liste, M: M4, e = 1): void {
  bx(L, [0, 0, 0], [0.22 * e, 0.12 * e, 0.14 * e], "#E0A040", "lisse", undefined, M);
  bx(L, [0.15 * e, -0.03 * e, 0.04 * e], [0.13 * e, 0.09 * e, 0.1 * e], "#D08A30", "lisse", [0, 0.5, 0], M);
  bx(L, [-0.15 * e, -0.03 * e, 0.04 * e], [0.13 * e, 0.09 * e, 0.1 * e], "#D08A30", "lisse", [0, -0.5, 0], M);
}
function rue(L: Liste): void {
  paves(L, Lx(1, -22, 0, 0)[0], Lx(1, 62, 0, 0)[0], -3.6, 3.6, 0, 1.0);
  for (const [z0, z1] of [[-6.2, -3.6], [3.6, 6.2]] as Array<[number, number]>) {
    bx(L, [Lx(1, 20, 0, 0)[0], 0.06, (z0 + z1) / 2], [84, 0.12, z1 - z0], "#D8CEBE", "mat");
    for (let x = -22; x < 62; x += 1.3) bx(L, [Lx(1, x + 0.65, 0, 0)[0], 0.125, (z0 + z1) / 2], [1.24, 0.02, z1 - z0 - 0.1], Math.round(x) % 2 ? "#E2D8C8" : "#D6CCBA", "mat");
    bx(L, [Lx(1, 20, 0, 0)[0], 0.1, z0 < 0 ? z1 : z0], [84, 0.2, 0.2], "#B8B0A2", "lisse");
  }
  // la boulangerie, sa vitrine-comptoir sur le trottoir (viennoiseries), le boulanger derrière
  boutique(L, BOUL.x, 7, "#F4E2C2", "BOULANGERIE", "#8A2E1E", "#FFE8B0", ["#F4F0E6", "#C8323A"], (M) => {
    for (let i = 0; i < 6; i++) croissant(L, tr(M, [-1.1 + i * 0.44, 0.1, 0.4]), 1.6);
    for (let i = 0; i < 5; i++) painChoc(L, tr(M, [-1.0 + i * 0.5, 0.55, 0.4]), 1.5);
  }, BOUL.x + 1.6);
  {
    const [vx, vz] = BOUL.vitrine;
    const M = tr(null, Lx(1, vx, 0.12, vz));
    bx(L, [0, 0.5, 0], [0.9, 1.0, 2.3], "#8A5A30", "lisse", undefined, M);
    for (let i = 0; i < 3; i++) bx(L, [0.46, 0.5, -0.75 + i * 0.75], [0.03, 0.8, 0.62], "#A8784A", "lisse", undefined, M);
    bx(L, [0, 1.02, 0], [0.96, 0.06, 2.36], "#F4EEE2", "lisse", undefined, M);
    // la vitre et ses viennoiseries
    for (let i = 0; i < 4; i++) croissant(L, tr(M, [0.1, 1.14, -0.8 + i * 0.52], [0, PI / 2, 0]), 1.3);
    for (let i = 0; i < 4; i++) painChoc(L, tr(M, [-0.2, 1.12, -0.75 + i * 0.5], [0, PI / 2, 0]), 1.2);
    bx(L, [0, 1.42, 0], [0.82, 0.04, 2.3], "#DCEFF8", "lisse", undefined, M);
    pq(L, [0.42, 1.23, 0], [2.3, 0.38], texVitre("#DCEAF2"), { M, opac: 0.25, rug: 0.05, r: [0, PI / 2, 0] });
    // la petite ardoise « PAIN AU CHOCOLAT »
    pq(L, [0.47, 0.55, 0], [1.4, 0.5], texPancarte("PAIN AU CHOCOLAT", "#2A2E2C", "#FFFFFF", 700, 250), { M, rug: 0.7, r: [0, PI / 2, 0] });
  }
  // la maison du héros
  maison(L, tr(null, Lx(1, MAISON_X, 0, -6)), 6, 8.4, "#BFD9F2", "#C8503A", true);
  bx(L, Lx(1, MAISON_X, 1.35, -5.92), [1.2, 2.7, 0.1], "#2E8A4A", "lisse");
  bx(L, Lx(1, MAISON_X + 0.4, 1.35, -5.84), [0.08, 0.08, 0.1], "#E2B33C", "metal");
  for (const x of [-1.5, 1.5]) {
    bx(L, Lx(1, MAISON_X + x, 0.35, -5.5), [0.5, 0.5, 0.5], "#B8643A", "mat");
    bx(L, Lx(1, MAISON_X + x, 0.8, -5.5), [0.6, 0.5, 0.6], "#4C9A3E", "mat");
  }
  // le restaurant et son pupitre de réservation (livre ouvert)
  boutique(L, RESTO.x, 8, "#F2C8B8", "RESTAURANT", "#2A5A3A", "#FFF4D0", ["#F4F0E6", "#2A7A4A"], (M) => {
    bx(L, [0, 0.4, 0.1], [2.6, 0.06, 0.6], "#C9A878", "lisse", undefined, M);
    for (let i = 0; i < 5; i++) bx(L, [-1.0 + i * 0.5, 0.6, 0.1], [0.3, 0.35, 0.3], ["#F4F0E6", "#E23A3A", "#FFD21F"][i % 3], "lisse", undefined, M);
  }, RESTO.x + 2.2);
  {
    const [px, pz] = RESTO.pupitre;
    const M = tr(null, Lx(1, px, 0.12, pz));
    bx(L, [0, 0.55, 0], [0.7, 1.1, 0.45], "#5A3418", "lisse", undefined, M);
    bx(L, [0, 1.12, 0.02], [0.8, 0.06, 0.55], "#7A4A28", "lisse", [-0.2, 0, 0], M);
    bx(L, [-0.17, 1.17, 0.02], [0.32, 0.02, 0.42], "#FFFDF5", "mat", [-0.2, 0, 0.06], M);
    bx(L, [0.17, 1.17, 0.02], [0.32, 0.02, 0.42], "#FFFDF5", "mat", [-0.2, 0, -0.06], M);
    // petites tables en terrasse
    for (const [x, z] of [[4.6, -4.7], [11.6, -4.8]] as Array<[number, number]>) {
      const T = tr(null, Lx(1, x, 0.12, z));
      bx(L, [0, 1.02, 0], [0.9, 0.05, 0.9], "#F4F0E6", "lisse", undefined, T);
      bx(L, [0, 0.5, 0], [0.08, 1.0, 0.08], "#2A2A30", "metal", undefined, T);
      bx(L, [0, 0.03, 0], [0.5, 0.06, 0.5], "#2A2A30", "metal", undefined, T);
    }
  }
  // maisons du côté nord (suite) et du côté sud
  const COUL = ["#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF", "#BFD9F2", "#F2C6A0"];
  const VOL = ["#2E6A9A", "#C8503A", "#3F8A4A", "#7A4A9A", "#C89A2A"];
  maison(L, tr(null, Lx(1, -20.5, 0, -6)), 6, 8, COUL[4], VOL[1]);
  maison(L, tr(null, Lx(1, -8.25, 0, -6)), 4.5, 8.8, COUL[1], VOL[3]);
  maison(L, tr(null, Lx(1, 2.5, 0, -6)), 5, 9.2, COUL[3], VOL[2]);
  for (let i = 0; i < 6; i++) maison(L, tr(null, Lx(1, 15.8 + i * 7.4, 0, -6.2)), 7.3, 8 + (i % 2) * 1.4, COUL[(i + 1) % 6], VOL[(i + 2) % 5]);
  for (let i = 0; i < 14; i++) maison(L, tr(null, Lx(1, -19 + i * 6.0, 0, 6.2), [0, PI, 0]), 5.9, 8 + (i % 3) * 1.1, COUL[(i + 3) % 6], VOL[i % 5]);
  for (const x of [-17.5, -6.0, 13.5, 25, 37, 49]) reverbere(L, tr(null, Lx(1, x, 0.12, -4.0)));
  for (const x of [-11, 3, 21, 33, 45, 57]) arbre(L, tr(null, Lx(1, x, 0.12, 4.9)), 0.95, x % 2 === 1);
  fanions(L, Lx(1, -4, 6.4, -6), Lx(1, -4, 6.4, 6), 18, 0.7);
  fanions(L, Lx(1, 22, 6.4, -6), Lx(1, 22, 6.4, 6), 18, 0.7);
  fanions(L, Lx(1, 42, 6.4, -6), Lx(1, 42, 6.4, 6), 18, 0.7);
  ciel(L, Lx(1, 20, 0, 0), 44, 46, 40);
}

// ================================================================== 2 — Le bureau du maire
function salle(L: Liste, lieu: number, mur: string, sol: [string, string]): void {
  const o = Lx(lieu, 0, 0, 0);
  const x0 = -5;
  const x1 = 5;
  const z0 = -4.5;
  const z1 = 4.2;
  const h = 4.4;
  for (let x = x0; x < x1; x += 0.5) for (let z = z0; z < z1; z += 1) bx(L, [o[0] + x + 0.25, -0.05, o[2] + z + 0.5], [0.48, 0.1, 0.98], (Math.round(x * 2) + Math.round(z)) % 2 ? sol[0] : sol[1], "lisse");
  bx(L, [o[0], h / 2, o[2] + z0 - 0.15], [x1 - x0 + 0.6, h, 0.3], mur, "mat");
  bx(L, [o[0] + x0 - 0.15, h / 2, o[2]], [0.3, h, z1 - z0], mur, "mat");
  bx(L, [o[0] + x1 + 0.15, h / 2, o[2]], [0.3, h, z1 - z0], mur, "mat");
  bx(L, [o[0] - 4.25, h / 2, o[2] + z1 + 0.15], [1.5, h, 0.3], mur, "mat");
  bx(L, [o[0] + 1.25, h / 2, o[2] + z1 + 0.15], [1.5, h, 0.3], mur, "mat");
  bx(L, [o[0] + 4.1, h / 2, o[2] + z1 + 0.15], [1.8, h, 0.3], mur, "mat");
  bx(L, [o[0] - 1.5, 0.5, o[2] + z1 + 0.15], [4.0, 1.0, 0.3], mur, "mat");
  bx(L, [o[0] - 1.5, 3.7, o[2] + z1 + 0.15], [4.0, 1.4, 0.3], mur, "mat");
  bx(L, [o[0] + 2.6, 3.7, o[2] + z1 + 0.15], [1.2, 1.4, 0.3], mur, "mat");
  pq(L, [o[0] - 1.5, 2.0, o[2] + z1 + 0.1], [4.0, 2.0], texVitre("#FFE2B8"), { r: [0, PI, 0], lum: 1.15 });
  bx(L, [o[0] + 2.6, 1.5, o[2] + z1 + 0.12], [1.2, 3.0, 0.08], "#4A2A16", "lisse");
  bx(L, [o[0], h + 0.15, o[2]], [x1 - x0 + 0.6, 0.3, z1 - z0 + 0.6], "#F4EEE2", "sans");
  for (const x of [-2.5, 2.5]) {
    bx(L, [o[0] + x, h - 0.5, o[2] - 0.4], [0.03, 1.0, 0.03], "#2A2A30", "sans");
    bx(L, [o[0] + x, h - 1.05, o[2] - 0.4], [0.5, 0.2, 0.5], "#FFE8B0", "lum", undefined, null, 1.5);
  }
  bx(L, [o[0], 0.15, o[2] + z0 + 0.02], [x1 - x0, 0.3, 0.04], "#6A4A30", "mat");
}
function bureau(L: Liste): void {
  salle(L, 2, "#E8D8B8", ["#8A5A30", "#7A4A28"]);
  const o = Lx(2, 0, 0, 0);
  // boiseries basses, tapis rouge
  bx(L, [o[0], 0.75, o[2] - 4.42], [10, 1.5, 0.06], "#7A4A28", "mat");
  for (const s of [1, -1]) bx(L, [o[0] + s * 4.92, 0.75, o[2] - 0.2], [0.06, 1.5, 8.4], "#7A4A28", "mat");
  bx(L, [o[0], 0.01, o[2] - 1.3], [5.2, 0.02, 4.4], "#9A1E2A", "mat");
  bx(L, [o[0], 0.015, o[2] - 1.3], [4.8, 0.02, 4.0], "#B8303A", "mat");
  // le portrait officiel d'une poire
  bx(L, [o[0], 2.85, o[2] - 4.4], [1.7, 2.1, 0.08], "#C89A3A", "metal");
  pq(L, [o[0], 2.85, o[2] - 4.35], [1.55, 1.94], texPortrait(), { rug: 0.5 });
  // le drapeau tricolore sur pied
  {
    const M = tr(null, Lx(2, -2.6, 0, -3.6));
    bx(L, [0, 0.08, 0], [0.5, 0.16, 0.5], "#C8A040", "metal", undefined, M);
    bx(L, [0, 1.6, 0], [0.07, 3.2, 0.07], "#C8A040", "metal", undefined, M);
    ["#1F4FBF", "#FFFFFF", "#D7262E"].forEach((c, i) => bx(L, [0.25 + i * 0.4, 2.55 - 0.05 * i, 0.0], [0.4, 1.1 - 0.06 * i, 0.03], c, "mat", [0, 0.25, 0], M));
  }
  // bibliothèque et classeurs à droite, plante verte à gauche
  for (let r = 0; r < 4; r++) {
    bx(L, [o[0] + 3.6, 0.5 + r * 0.8, o[2] - 4.1], [2.2, 0.05, 0.5], "#6A3E22", "lisse");
    for (let i = 0; i < 9; i++) bx(L, [o[0] + 2.65 + i * 0.22, 0.75 + r * 0.8, o[2] - 4.1], [0.16, 0.42, 0.38], ["#2A4A8A", "#8A2A2A", "#2A6A4A", "#C89A2A", "#5A3A7A"][(i + r) % 5], "mat");
  }
  bx(L, [o[0] - 4.2, 0.4, o[2] - 3.9], [0.6, 0.8, 0.6], "#B8643A", "mat");
  bx(L, [o[0] - 4.2, 1.3, o[2] - 3.9], [0.9, 1.1, 0.9], "#4C9A3E", "mat");
  // le bureau en bois massif, plateau de cuir vert, encrier, tampon, une coupe de poires
  const z = o[2] + BUREAU.z;
  bx(L, [o[0], BUREAU.h / 2, z], [BUREAU.l, BUREAU.h, BUREAU.p], "#6A3E22", "lisse");
  bx(L, [o[0], BUREAU.h + 0.03, z], [BUREAU.l + 0.12, 0.06, BUREAU.p + 0.1], "#8A5A30", "lisse");
  bx(L, [o[0] - 0.2, BUREAU.h + 0.065, z - 0.05], [1.5, 0.01, 0.7], "#2E6A3A", "mat");
  for (let i = 0; i < 3; i++) bx(L, [o[0] - 0.9 + i * 0.9, BUREAU.h / 2, z + BUREAU.p / 2 + 0.01], [0.8, 0.8, 0.03], "#7A4A28", "lisse");
  bx(L, [o[0] - 0.9, BUREAU.h + 0.12, z - 0.2], [0.2, 0.12, 0.2], "#1A1A22", "lisse");
  bx(L, [o[0] - 1.05, BUREAU.h + 0.2, z - 0.2], [0.03, 0.3, 0.03], "#F4F0E6", "mat", [0, 0, 0.4]);
  bx(L, [o[0] + 0.2, BUREAU.h + 0.1, z - 0.15], [0.5, 0.1, 0.35], "#FFFDF5", "mat");
  // la coupe de poires
  bx(L, [o[0] - 0.35, BUREAU.h + 0.12, z - 0.3], [0.55, 0.12, 0.55], "#C8CCD2", "metal");
  for (let i = 0; i < 4; i++) petitePoire(L, tr(null, [o[0] - 0.45 + (i % 2) * 0.2, BUREAU.h + 0.32, z - 0.4 + Math.floor(i / 2) * 0.2], [0, i, 0]), 2.2);
  // le fauteuil du maire (dossier haut, cuir bordeaux)
  bx(L, [o[0], 0.4, z - 1.0], [1.0, 0.1, 0.9], "#3A1A10", "lisse");
  bx(L, [o[0], 0.68, z - 0.95], [1.0, 0.22, 0.9], "#7A1E2E", "lisse");
  bx(L, [o[0], 1.55, z - 1.42], [1.1, 1.6, 0.2], "#7A1E2E", "lisse");
  for (const s of [1, -1]) bx(L, [o[0] + s * 0.55, 0.95, z - 0.95], [0.14, 0.3, 0.8], "#5A1420", "lisse");
  // le socle du bouton : plaque « POIRE MAXIMUM » rayée jaune et noir
  const b = BOUTON;
  bx(L, [b[0], b[1] + 0.05, b[2]], [0.48, 0.1, 0.42], "#1A1A22", "lisse");
  pq(L, [b[0], b[1] + 0.05, b[2] + 0.212], [0.46, 0.1], texBouton(), { rug: 0.6 });
  pq(L, [b[0], BUREAU.h / 2 + 0.1, o[2] + BUREAU.z + BUREAU.p / 2 + 0.03], [0.8, 0.25], texBouton(), { rug: 0.6 });
  // la sirène murale rouge (éteinte : elle s'allume dans les accessoires)
  bx(L, [o[0] - 3.2, 3.6, o[2] - 4.4], [0.4, 0.2, 0.2], "#2A2A30", "lisse");
}

// ================================================================== 3 — Le marché (magasin municipal, échoppe)
function marche3(L: Liste): void {
  const o = Lx(3, 0, 0, 0);
  paves(L, o[0] - 18, o[0] + 18, o[2] - 12, o[2] + 12, 0, 1.2);
  // le magasin municipal géant
  const Z = o[2] + MAGASIN_Z;
  bx(L, [o[0], 5, Z - 2.5], [16, 10, 5], "#F2EAB8", "mat");
  bx(L, [o[0], 0.5, Z + 0.05], [16, 1.0, 0.2], "#C8B87A", "mat");
  for (const x of [-7.6, -2.6, 2.6, 7.6]) bx(L, [o[0] + x, 5, Z + 0.12], [0.6, 10, 0.3], "#E2D68E", "mat");
  // l'enseigne géante
  bx(L, [o[0], 6.4, Z + 0.25], [12.4, 2.0, 0.3], "#2E7A2A", "lisse");
  pq(L, [o[0], 6.4, Z + 0.41], [12.0, 1.76], texEnseigne("POIRES DU MAIRE", "#2E7A2A", "#FFE84A", 1600, 236), { rug: 0.4 });
  for (let i = 0; i < 10; i++) bx(L, [o[0] - 5.8 + i * 1.29, 7.55, Z + 0.35], [0.22, 0.22, 0.12], "#FFF2B0", "lum", undefined, null, 1.6);
  // grandes vitrines pleines de poires
  for (const x of [-5.1, 5.1]) {
    bx(L, [o[0] + x, 2.6, Z + 0.1], [4.2, 3.4, 0.1], "#F4F0E6", "lisse");
    bx(L, [o[0] + x, 2.6, Z + 0.16], [3.9, 3.1, 0.04], "#A8C8DE", "lisse");
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) petitePoire(L, tr(null, [o[0] + x - 1.6 + i * 0.53, 1.35 + r * 0.95, Z + 0.32], [0, i + r, 0]), 3.2);
  }
  // la porte
  bx(L, [o[0], 1.6, Z + 0.12], [2.6, 3.2, 0.12], "#2E5A2A", "lisse");
  pq(L, [o[0], 1.75, Z + 0.2], [2.2, 2.6], texVitre("#C8DEA8"), { rug: 0.1 });
  // la poire géante sur le toit (blocs)
  {
    const prof = [1.3, 1.75, 1.95, 1.9, 1.7, 1.35, 1.05, 0.95, 0.9, 0.75];
    prof.forEach((r, i) => {
      const y = 10.3 + i * 0.38;
      bx(L, [o[0], y, Z - 1.8], [2 * r, 0.39, 2 * r * 0.9], i % 2 ? C.poire : C.poireF, "lisse");
      bx(L, [o[0], y, Z - 1.8], [1.36 * r, 0.39, 1.36 * r], i % 2 ? C.poire : C.poireF, "lisse", [0, PI / 4, 0]);
    });
    bx(L, [o[0], 14.3, Z - 1.8], [0.25, 0.7, 0.25], C.queue, "mat", [0, 0, -0.2]);
    bx(L, [o[0] + 0.55, 14.5, Z - 1.8], [0.8, 0.12, 0.4], C.feuille, "mat", [0, 0, -0.4]);
  }
  // montagnes de cagettes, panneaux PROMO sur pieds
  montagne(L, tr(null, Lx(3, -5.4, 0, -6.0)), 4, 5);
  montagne(L, tr(null, Lx(3, 5.4, 0, -6.0)), 4, 5);
  montagne(L, tr(null, Lx(3, -2.0, 0, -4.9)), 3, 4);
  for (const [x, z, r] of [[-7.4, -3.4, 0.35], [3.3, -3.2, -0.25]] as Array<[number, number, number]>) {
    const M = tr(null, Lx(3, x, 0, z), [0, r, 0]);
    for (const s of [1, -1]) bx(L, [s * 0.55, 0.8, 0], [0.08, 1.6, 0.08], "#5A3418", "lisse", undefined, M);
    bx(L, [0, 1.95, 0], [1.6, 0.8, 0.06], "#D7262E", "lisse", undefined, M);
    pq(L, [0, 1.95, 0.035], [1.5, 0.7], texPancarte("PROMO", "#FFD21F", "#D7262E", 512, 240), { M, rug: 0.5 });
  }
  // l'échoppe « ANTI-POIRE EXPRESS » : comptoir en bois, poteaux, auvent rayé jaune et blanc, régimes de bananes
  {
    const M = tr(null, Lx(3, ECHOPPE.x, 0, ECHOPPE.z));
    bx(L, [0, ECHOPPE.h / 2, 0], [ECHOPPE.l, ECHOPPE.h, 0.7], "#A8743A", "lisse", undefined, M);
    for (let i = 0; i < 6; i++) bx(L, [-ECHOPPE.l / 2 + 0.24 + i * 0.47, ECHOPPE.h / 2, 0.36], [0.4, ECHOPPE.h - 0.1, 0.03], i % 2 ? "#B8844A" : "#9A6A34", "lisse", undefined, M);
    bx(L, [0, ECHOPPE.h + 0.03, 0], [ECHOPPE.l + 0.12, 0.06, 0.8], "#C89458", "lisse", undefined, M);
    pq(L, [0, 0.6, 0.39], [2.2, 0.45], texPancarte("QUE DES BANANES", "#FFF4C0", "#7A4A10", 800, 164), { M, rug: 0.6 });
    for (const s of [1, -1]) bx(L, [s * (ECHOPPE.l / 2 - 0.06), 1.6, -0.25], [0.12, 3.2, 0.12], "#7A4A28", "lisse", undefined, M);
    for (const s of [1, -1]) bx(L, [s * (ECHOPPE.l / 2 - 0.06), 1.6, -1.55], [0.12, 3.2, 0.12], "#7A4A28", "lisse", undefined, M);
    const n = 7;
    for (let i = 0; i < n; i++) bx(L, [-ECHOPPE.l / 2 + (i + 0.5) * ((ECHOPPE.l + 0.3) / n) - 0.15, 3.25, -0.75], [(ECHOPPE.l + 0.3) / n, 0.08, 1.9], i % 2 ? "#FFFFFF" : "#FFD21F", "mat", [0.18, 0, 0], M);
    for (let i = 0; i < n; i++) bx(L, [-ECHOPPE.l / 2 + (i + 0.5) * ((ECHOPPE.l + 0.3) / n) - 0.15, 2.98, 0.18], [(ECHOPPE.l + 0.3) / n, 0.32, 0.05], i % 2 ? "#FFFFFF" : "#FFD21F", "mat", undefined, M);
    // l'enseigne au-dessus de l'auvent
    bx(L, [0, 3.75, 0.05], [ECHOPPE.l + 0.4, 0.62, 0.1], "#2A2A30", "lisse", undefined, M);
    pq(L, [0, 3.75, 0.11], [ECHOPPE.l + 0.3, 0.54], texEnseigne("ANTI-POIRE EXPRESS", "#FFD21F", "#1A1A22", 1400, 260), { M, rug: 0.45 });
    // régimes suspendus à la poutre, piles de bananes sur le comptoir
    bx(L, [0, 2.75, 0.05], [ECHOPPE.l, 0.08, 0.08], "#7A4A28", "lisse", undefined, M);
    // régimes accrochés aux deux bouts de la poutre (jamais devant le visage du vendeur)
    for (const [x, k] of [[-1.22, 0], [-0.92, 1], [0.92, 2], [1.22, 3]]) regime(L, tr(M, [x, 2.66, 0.05], [0, k * 0.7, 0]), 4, 0.95);
    for (let i = 0; i < 7; i++) banane(L, tr(M, [-1.15 + i * 0.36, ECHOPPE.h + 0.12, 0.05 + (i % 2) * 0.12], [PI / 2, 0.3 * (i % 3), 0.2]), 1.3);
    // caisses de bananes de part et d'autre
    for (const s of [1, -1]) {
      const K = tr(M, [s * (ECHOPPE.l / 2 + 0.6), 0, 0.1]);
      bx(L, [0, 0.3, 0], [0.8, 0.6, 0.6], "#D8B07A", "mat", undefined, K);
      for (let i = 0; i < 4; i++) banane(L, tr(K, [-0.24 + (i % 2) * 0.3, 0.68, -0.1 + Math.floor(i / 2) * 0.2], [PI / 2, i, 0.2]), 1.3);
    }
  }
  // façades autour du marché
  const COUL = ["#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF", "#BFD9F2", "#F2C6A0"];
  const VOL = ["#2E6A9A", "#C8503A", "#3F8A4A", "#7A4A9A", "#C89A2A"];
  for (let i = 0; i < 4; i++) {
    maison(L, tr(null, Lx(3, -15.5, 0, -9 + i * 5.8), [0, PI / 2, 0]), 5.7, 8 + (i % 3) * 1.2, COUL[i], VOL[i % 5]);
    maison(L, tr(null, Lx(3, 15.5, 0, -9 + i * 5.8), [0, -PI / 2, 0]), 5.7, 8 + ((i + 1) % 3) * 1.2, COUL[(i + 2) % 6], VOL[(i + 2) % 5]);
  }
  for (let i = 0; i < 5; i++) maison(L, tr(null, Lx(3, -12 + i * 6, 0, 12.5), [0, PI, 0]), 5.9, 8.4 + (i % 2) * 1.4, COUL[(i + 4) % 6], VOL[(i + 1) % 5]);
  for (const x of [-11.5, 11.5]) maison(L, tr(null, Lx(3, x, 0, MAGASIN_Z - 0.5)), 6.5, 8.6, COUL[x > 0 ? 3 : 5], VOL[x > 0 ? 0 : 3]);
  for (const [x, z] of [[-10, 1.5], [12.6, 3.5], [-12.4, 7.5]] as Array<[number, number]>) arbre(L, tr(null, Lx(3, x, 0, z)), 1.0, true);
  for (const [x, z] of [[-9.5, -4.5], [12.5, -3.5]] as Array<[number, number]>) reverbere(L, tr(null, Lx(3, x, 0, z)));
  fanions(L, Lx(3, -8, 8.6, MAGASIN_Z + 0.2), Lx(3, -14, 7.2, 4), 14, 0.8);
  fanions(L, Lx(3, 8, 8.6, MAGASIN_Z + 0.2), Lx(3, 14, 7.2, 4), 14, 0.8);
  ciel(L, o, 30, 30, 26, 120);
}

let memo: Liste | undefined;
/** Décor fixe (calculé une fois). */
export function decor(): Liste {
  if (!memo) {
    const L = liste();
    place(L);
    rue(L);
    bureau(L);
    marche3(L);
    memo = L;
  }
  return memo;
}

// ================================================================== Accessoires animés
/** Ballon gonflable (repère : nœud) qui tire sur sa ficelle. */
function ballon(L: Liste, base: V3, i: number, k: number, T: number): void {
  const coul = ["#E23A3A", "#FFD21F", "#2A8AE8", "#3FB85C", "#F28AB8", "#FF8A1E"];
  const h = 1.3 + 0.5 * k + 0.25 * (i % 3);
  const x = base[0] + i * 0.22 + 0.5 * k + 0.1 * Math.sin(T * 1.7 + i);
  const z = base[2] + 0.08 * Math.cos(T * 1.3 + i);
  const y = base[1] + h * k;
  if (k <= 0.01) return;
  for (let s = 0; s < 6; s++) bx(L, [mel(base[0], x, s / 6), mel(base[1], y - 0.25, s / 6), mel(base[2], z, s / 6)], [0.015, h * k * 0.18, 0.015], "#F4F0E6", "mat");
  bx(L, [x, y, z], [0.36, 0.44, 0.36], coul[i % coul.length], "lisse", [0, i, 0]);
  bx(L, [x, y, z], [0.3, 0.36, 0.42], coul[i % coul.length], "lisse", [0, i + PI / 4, 0]);
  bx(L, [x, y - 0.25, z], [0.08, 0.06, 0.08], coul[i % coul.length], "lisse");
  bx(L, [x - 0.08, y + 0.1, z + 0.17], [0.07, 0.1, 0.03], "#FFFFFF", "lisse");
}
/** Serpentin qui tombe en spirale (de `p`, longueur `l`). */
function serpentin(L: Liste, p: V3, l: number, c: string, k: number, i: number): void {
  const n = Math.round(10 * k);
  for (let s = 0; s < n; s++) {
    const u = s / 10;
    bx(L, [p[0] + 0.12 * Math.sin(u * 14 + i), p[1] - u * l, p[2] + 0.12 * Math.cos(u * 14 + i)], [0.1, 0.03, 0.04], c, "mat", [0, u * 14 + i, 0.6]);
  }
}
/** Nuage de fumée cartoon en blocs + étoiles, à partir de `t0`. */
function explosion(L: Liste, c: V3, t0: number, T: number, ech = 1): void {
  const u = T - t0;
  if (u < 0 || u > 2.0) return;
  const gonfle = 1 - Math.exp(-u / 0.12);
  const fond = borne((u - 0.8) / 1.0);
  // éclair blanc-jaune du premier instant
  if (u < 0.18) bx(L, c, [3.2 * ech * (0.4 + u * 4), 2.6 * ech * (0.4 + u * 4), 2.2 * ech], "#FFF2A0", "lum", undefined, null, 2.2 * (1 - u / 0.18) + 0.6);
  for (let i = 0; i < 26; i++) {
    const a = alea(i * 3.1) * PI * 2;
    const b = (alea(i * 7.7) - 0.3) * 1.2;
    const r = (0.7 + 1.5 * alea(i * 5.3)) * ech * gonfle * (1 + 0.25 * u);
    const s = (0.5 + 0.7 * alea(i * 2.3)) * ech * (0.4 + 0.8 * gonfle) * (1 - 0.7 * fond);
    if (s < 0.05) continue;
    const p: V3 = [c[0] + Math.cos(a) * Math.cos(b) * r, c[1] + Math.sin(b) * r * 0.8 + 0.5 * u, c[2] + Math.sin(a) * Math.cos(b) * r * 0.7];
    const g = ["#F4F2EE", "#D8D6D2", "#BDBAB4", "#FFFFFF"][i % 4];
    bx(L, p, [s, s, s], u < 0.25 && i % 3 === 0 ? "#FFB43A" : g, "mat", [i, u * 0.8 + i, i * 0.5]);
  }
  // étoiles qui tournoient autour
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2 + u * 3.2;
    const r = (1.6 + 0.4 * Math.sin(u * 5 + i)) * ech * gonfle;
    const s = 0.55 * ech * (1 - fond) * gonfle;
    if (s < 0.05) continue;
    pq(L, [c[0] + Math.cos(a) * r, c[1] + 0.9 * ech + 0.35 * Math.sin(a * 2 + u * 4), c[2] + Math.sin(a) * r * 0.6 + 0.6], [s, s], texEtoile(), { alpha: true, brut: 1.15, r: [0, 0, u * 4 + i] });
  }
}

/** Toutes les parties animées. */
export function accessoires(d: DonneesB, T: number, acts: Act[]): Liste {
  const L = liste();
  const e = d.e;
  const s = sceneA(e, T);
  // ---- le gros bouton rouge sous cloche (bureau) : la cloche saute, le bouton s'enfonce
  {
    const b = BOUTON;
    const presse = T >= e.impact && s >= 12 && s <= 13 ? Math.min(1, (T - e.impact) / 0.06) : 0;
    const ressort = T >= e.impact + 0.6 ? 0.5 : 1;
    const enf = presse * ressort;
    bx(L, [b[0], b[1] + 0.13 - 0.06 * enf, b[2]], [0.3, 0.1, 0.3], "#D7262E", "lisse");
    bx(L, [b[0], b[1] + 0.12 - 0.06 * enf, b[2]], [0.22, 0.12, 0.22], "#FF3A3A", "lisse", [0, PI / 4, 0]);
    bx(L, [b[0], b[1] + 0.13, b[2]], [0.34, 0.04, 0.34], "#2A2A30", "lisse");
    // la cloche de verre (montants dorés + vitres), éjectée à l'impact
    const u = T >= e.impact && s >= 12 ? T - e.impact : -1;
    const vol = u > 0 ? Math.min(u, 1.2) : 0;
    const M = tr(null, [b[0] + 0.9 * vol, b[1] + 0.1 + Math.max(-0.1, 2.2 * vol - 4.5 * vol * vol), b[2] - 0.3 * vol], [vol * 4, 0, vol * 5]);
    if (!(u > 1.2)) {
      for (const [x, z] of [[0.2, 0.18], [-0.2, 0.18], [0.2, -0.18], [-0.2, -0.18]] as Array<[number, number]>) bx(L, [x, 0.17, z], [0.025, 0.34, 0.025], C.or, "metal", undefined, M);
      bx(L, [0, 0.35, 0], [0.44, 0.03, 0.4], C.or, "metal", undefined, M);
      const V = texVitre("#DCEAF2");
      pq(L, [0, 0.17, 0.2], [0.4, 0.34], V, { M, opac: 0.22, rug: 0.05 });
      pq(L, [0, 0.17, -0.2], [0.4, 0.34], V, { M, opac: 0.22, rug: 0.05, r: [0, PI, 0] });
      pq(L, [0.2, 0.17, 0], [0.36, 0.34], V, { M, opac: 0.22, rug: 0.05, r: [0, PI / 2, 0] });
      pq(L, [-0.2, 0.17, 0], [0.36, 0.34], V, { M, opac: 0.22, rug: 0.05, r: [0, -PI / 2, 0] });
    } else {
      // tombée au sol, couchée
      const P = tr(null, Lx(2, 2.1, 0.2, -0.6), [0, 0.6, PI / 2]);
      for (const [x, z] of [[0.2, 0.18], [-0.2, 0.18], [0.2, -0.18], [-0.2, -0.18]] as Array<[number, number]>) bx(L, [x, 0.17, z], [0.025, 0.34, 0.025], C.or, "metal", undefined, P);
    }
    void BOUTON_H;
  }
  // ---- l'alarme rouge du bureau (le protocole est enclenché)
  if ((s === 12 && T >= e.impact) || (s === 13 && T < e.cuts.s13place)) {
    const on = 0.5 + 0.5 * Math.sin((T - e.impact) * 14);
    const o = Lx(2, -3.2, 3.6, -4.25);
    bx(L, o, [0.34, 0.3, 0.3], "#FF2A2A", "lum", undefined, null, 0.6 + 2.8 * on);
    pq(L, [o[0], o[1], o[2] + 0.2], [1.6 * (0.5 + on), 1.6 * (0.5 + on)], texHalo("#FF3030"), { brut: 1.2, alpha: true });
  }
  // ---- l'explosion cartoon (bureau)
  if (s === 13 && T < e.cuts.s13place) explosion(L, Lx(2, -0.3, 1.8, -1.7), e.boum, T, 0.85);
  // ---- l'amende : le rouleau dans les mains de l'agent, la bande qui se déroule jusqu'au sol puis vers le héros
  if (s === 9) {
    const ag = acts.find((a) => a.id === "agent");
    if (ag) {
      const g = repereMain(ag.p, ag.ry, ag.pose, "g");
      const dd = repereMain(ag.p, ag.ry, ag.pose, "d");
      const pg = [g.elements[12], g.elements[13], g.elements[14]];
      const pd = [dd.elements[12], dd.elements[13], dd.elements[14]];
      const m: V3 = [(pg[0] + pd[0]) / 2, (pg[1] + pd[1]) / 2 + 0.05, (pg[2] + pd[2]) / 2];
      const W = 0.62;
      const k = lisse(borne((T - e.deroule) / 0.55));
      const hp = herosPos(d, T).p;
      // le rouleau (cylindre de papier), en travers
      bx(L, m, [0.7, 0.12, 0.12], "#FFFDF2", "mat", [0, ag.ry, 0]);
      // la bande : 0,62 × 3,72 (proportions de la texture) ; d'abord la partie qui pend (jusqu'au sol), puis celle qui traîne vers le héros
      const longTot = 3.72 * k;
      const chute = Math.min(longTot, m[1]);
      const sol = Math.max(0, longTot - chute);
      const dir = Math.atan2(hp[0] - ag.p[0], hp[2] - ag.p[2]);
      const ux = Math.sin(dir);
      const uz = Math.cos(dir);
      const top: V3 = [m[0] + ux * 0.08, m[1], m[2] + uz * 0.08];
      if (chute > 0.02) {
        // tournée vers la rue (et le héros) pour être lisible
        const Mv = tr(null, [top[0], top[1] - chute / 2, top[2]], [0, dir + 0.6, 0]);
        pq(L, [0, 0, 0.004], [W, chute], texAmende("haut"), { M: Mv, rug: 0.85 });
        pq(L, [0, 0, -0.004], [W, chute], texAmende("haut"), { M: Mv, rug: 0.85, r: [0, PI, 0] });
      }
      if (sol > 0.02) {
        const Mg = tr(null, [top[0] + (ux * sol) / 2, 0.025, top[2] + (uz * sol) / 2], [0, dir, 0]);
        pq(L, [0, 0, 0], [W, sol], texAmende("bas"), { M: Mg, rug: 0.85, r: [-PI / 2, 0, 0] });
        bx(L, [top[0] + ux * sol, 0.1, top[2] + uz * sol], [W, 0.18, 0.18], "#FFFDF2", "mat", [0, dir + PI / 2, 0]);
      }
    }
  }
  // ---- le restaurant : ballons qui s'envolent du pupitre, serpentins
  if (s === 7) {
    const k = lisse(k01(T, e.fete7, e.fete7 + 0.6));
    const base = Lx(1, RESTO.pupitre[0] + 0.75, 1.25, RESTO.pupitre[1] + 0.2);
    for (let i = 0; i < 6; i++) ballon(L, base, i, k, T);
    const cols = ["#E23A3A", "#FFD21F", "#2A8AE8", "#3FB85C", "#F28AB8"];
    for (let i = 0; i < 7; i++) serpentin(L, Lx(1, RESTO.x - 3 + i * 1.0, 3.5, -5.9), 1.4 + 0.5 * (i % 3), cols[i % cols.length], k01(T, e.fete7 + 0.05 * i, e.fete7 + 0.5 + 0.05 * i), i);
  }
  void ECHOPPE;
  return L;
}
