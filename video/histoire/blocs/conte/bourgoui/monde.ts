/**
 * « Bourg-les-Oui » (humour) — les décors (listes de boîtes et de plaques, cf. objets.tsx du monde bakoutoubo) et leurs accessoires animés.
 * Fin d'après-midi dorée, couleurs franches, décors lisibles :
 *   0 la place de la mairie (pavés, mairie à colonnes et fronton, drapeaux tricolores, le grand panneau « UNE SEULE RÈGLE » signé, le pupitre
 *     « MAIRIE », arbres, réverbères, façades colorées, fanions) ;
 *   1 la rue pavée (BOULANGERIE, LIBRAIRIE, CAFÉ avec terrasse et ardoise, puis la scène de la FÊTE DU RADIS : banderole, guirlandes de fanions,
 *     étal de radis, canons à confettis) ;
 *   2 l'intérieur de la boulangerie (vitrine réfrigérée, étagères de baguettes) ; 3 l'intérieur de la librairie (murs de livres, comptoir).
 * Accessoires animés : panneau qui se retourne, gâteau, tour de tomes, portefeuille qui s'envole et ses billets, confettis, la feuille du silence,
 * l'éclat du sourire, le décret, les chaises de la terrasse.
 */
import { CANONS_FETE, CANONS_PLACE, COMPTOIR, EP_TOME, GATEAU_COMPTOIR, L as Lx, MAIRE0, MAIRIE_Z, NB_TOMES, PANNEAU, PILE_COMPTOIR, PUPITRE, SCENE_FETE, chevre, inventaire, maloPos, sceneA, type Act, type DonneesB } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { COUL_TOMES, baguette, croissant, gateau, pileTomes } from "./persos";
import { ASSISE, PI, alea, borne, centreTete, k01, lisse, main, mel, squelette, tr, type M4, type V3 } from "./poses";
import { texArdoise, texBanderole, texBillet, texCiel, texDecret, texEclat, texEnseigne, texHorloge, texPanneau, texPupitre, texTome, texVitre } from "./toile";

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
      const dz = (Math.round(x / pas) % 2) * pas * 0.5;
      const zz = Math.min(z1 - pas / 2, z + pas / 2 + dz * 0);
      bx(L, [x + pas / 2, y - 0.02, zz], [pas - 0.07, 0.1, pas - 0.07], PAVES[((i % 4) + 4) % 4], "mat");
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
  // jardinière fleurie
  bx(L, [0, -h / 2 - 0.25, 0.2], [l, 0.18, 0.2], "#B8643A", "mat", undefined, M);
  for (let i = 0; i < 5; i++) bx(L, [-l / 2 + 0.1 + i * (l - 0.2) / 4, -h / 2 - 0.1, 0.22], [0.14, 0.14, 0.14], ["#E23A6A", "#FFD21F", "#F2F2F2", "#E86A2A", "#B84AC8"][i], "mat", undefined, M);
}
/** Façade de maison (repère : milieu du pied de façade, face vers +z local), largeur l, hauteur h, rez-de-chaussée `rdc` (false : pas de fenêtres au rez). */
function maison(L: Liste, M: M4, l: number, h: number, couleur: string, volet: string, rdc = true): void {
  bx(L, [0, h / 2, -2], [l, h, 4], couleur, "mat", undefined, M);
  bx(L, [0, 0.4, 0.03], [l, 0.8, 0.06], "#BFAF96", "mat", undefined, M);
  // corniche et toit
  bx(L, [0, h + 0.1, 0.1], [l + 0.2, 0.2, 0.3], "#F4EEE2", "lisse", undefined, M);
  for (let i = 0; i < 4; i++) bx(L, [0, h + 0.3 + i * 0.35, -0.3 - i * 0.55], [l + 0.3, 0.35, 1.2], i % 2 ? TUILE : "#B85A34", "mat", undefined, M);
  const n = Math.max(1, Math.round(l / 2.4));
  for (let k = 0; k < n; k++) {
    const x = -l / 2 + (k + 0.5) * (l / n);
    for (let y = rdc ? 1.9 : 4.4; y < h - 1; y += 2.5) fenetre(L, tr(M, [x, y, 0]), volet, 0.95, 1.35);
  }
}
/** Arbre en blocs (repère : sol). */
function arbre(L: Liste, M: M4, h = 1): void {
  bx(L, [0, 1.2 * h, 0], [0.4, 2.4 * h, 0.4], "#6A4426", "mat", undefined, M);
  const B: Array<[V3, number, string]> = [
    [[0, 3.1 * h, 0], 2.2, "#4C9A3E"],
    [[0.7, 2.7 * h, 0.4], 1.5, "#5AAE48"],
    [[-0.7, 2.8 * h, -0.3], 1.6, "#3F8A36"],
    [[0.1, 3.9 * h, -0.2], 1.4, "#5AAE48"],
  ];
  for (const [p, s, c] of B) bx(L, p, [s * h, s * h * 0.85, s * h], c, "mat", [0, p[0], 0], M);
}
/** Réverbère (repère : sol). */
function reverbere(L: Liste, M: M4): void {
  bx(L, [0, 0.15, 0], [0.4, 0.3, 0.4], "#2A3A2E", "metal", undefined, M);
  bx(L, [0, 2.0, 0], [0.12, 4, 0.12], "#2A3A2E", "metal", undefined, M);
  bx(L, [0, 4.15, 0], [0.42, 0.5, 0.42], "#FFE8B0", "lum", undefined, M, 1.3);
  bx(L, [0, 4.45, 0], [0.55, 0.1, 0.55], "#2A3A2E", "metal", undefined, M);
}
/** Guirlande de fanions entre a et b (chaînette qui pend). */
function fanions(L: Liste, a: V3, b: V3, n = 14, fl = 0.6, T = 0): void {
  const coul = ["#E23A3A", "#FFD21F", "#2A8AE8", "#3FB85C", "#F28AB8", "#FF8A1E"];
  const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - PI / 2;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p: V3 = [mel(a[0], b[0], u), mel(a[1], b[1], u) - fl * 4 * u * (1 - u), mel(a[2], b[2], u)];
    bx(L, p, [0.05, 0.05, 0.05], "#F4F0E6", "mat");
    if (i < n) {
      const q: V3 = [mel(a[0], b[0], u + 0.5 / n), mel(a[1], b[1], u + 0.5 / n) - fl * 4 * (u + 0.5 / n) * (1 - u - 0.5 / n) - 0.22, mel(a[2], b[2], u + 0.5 / n)];
      bx(L, q, [0.3, 0.3, 0.02], coul[i % coul.length], "mat", [0, ry, PI / 4 + 0.08 * Math.sin(T * 3 + i)]);
    }
  }
}
/** Drapeau tricolore sur une hampe inclinée (repère : pied de la hampe). */
function drapeau(L: Liste, M: M4, T = 0): void {
  bx(L, [0, 0.9, 0], [0.07, 1.8, 0.07], "#D8C08A", "metal", undefined, M);
  const w = 0.06 * Math.sin(T * 2.3);
  ["#1F4FBF", "#FFFFFF", "#D7262E"].forEach((c, i) => bx(L, [0.22 + i * 0.36, 1.45 - i * 0.01, 0], [0.36, 0.72, 0.03], c, "mat", [0, w * (i + 1), 0], M));
}
/** Canon à confettis (repère : sol), tube incliné vers le haut. */
function canon(L: Liste, M: M4, recul = 0): void {
  bx(L, [0, 0.2, 0], [0.5, 0.4, 0.5], "#3A3A44", "lisse", undefined, M);
  const Tb = tr(M, [0, 0.42 - recul * 0.05, 0], [0.35, 0, 0]);
  bx(L, [0, 0.4, 0], [0.32, 0.9, 0.32], "#E23A6A", "lisse", undefined, Tb);
  bx(L, [0, 0.86, 0], [0.36, 0.08, 0.36], "#FFD21F", "lisse", undefined, Tb);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.1 + i * 0.25, 0.165], [0.33, 0.06, 0.02], "#FFFFFF", "mat", undefined, Tb);
}
/** Chaise de bistrot (repère : sol, centre de l'assise, dossier vers -z). */
function chaise(L: Liste, M: M4): void {
  bx(L, [0, ASSISE - 0.04, 0], [0.62, 0.06, 0.58], "#2A5A3A", "lisse", undefined, M);
  bx(L, [0, 1.0, -0.28], [0.62, 0.5, 0.05], "#2A5A3A", "lisse", [-0.08, 0, 0], M);
  for (const [x, z] of [[-0.25, -0.24], [0.25, -0.24], [-0.25, 0.24], [0.25, 0.24]] as Array<[number, number]>) bx(L, [x, 0.3, z], [0.05, 0.6, 0.05], "#2A2A30", "metal", undefined, M);
}
/** Table de bistrot ronde (repère : sol). */
function table(L: Liste, M: M4): void {
  bx(L, [0, 1.02, 0], [0.9, 0.05, 0.9], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, 1.02, 0], [0.75, 0.05, 0.75], "#F4F0E6", "lisse", [0, PI / 4, 0], M);
  bx(L, [0, 0.5, 0], [0.08, 1.0, 0.08], "#2A2A30", "metal", undefined, M);
  bx(L, [0, 0.03, 0], [0.5, 0.06, 0.5], "#2A2A30", "metal", undefined, M);
  bx(L, [0.15, 1.17, 0.1], [0.12, 0.24, 0.12], "#DCEFF8", "lisse", undefined, M);
  bx(L, [-0.18, 1.1, -0.1], [0.16, 0.1, 0.16], "#FFFFFF", "lisse", undefined, M);
}
/**
 * Ciel : grands panneaux peints autour d'un décor (ouest à `o − ouest`, est à `o + est`, nord/sud à ± `nz`).
 * Contrôle du rendu : à ± 80 m, le panneau ouest de la rue (x = 2) coupait la place en deux (mur beige plein cadre) ; les panneaux de chaque
 * décor restent maintenant ENTRE les décors (place x ∈ [−18, 18], rue x ∈ [50, 116]).
 */
function ciel(L: Liste, o: V3, ouest: number, est: number, nz: number): void {
  pq(L, [o[0], 26, o[2] - nz], [220, 90], texCiel(), { brut: 1.0 });
  pq(L, [o[0], 26, o[2] + nz], [220, 90], texCiel(), { brut: 1.0, r: [0, PI, 0] });
  pq(L, [o[0] + est, 26, o[2]], [220, 90], texCiel(), { brut: 1.0, r: [0, -PI / 2, 0] });
  pq(L, [o[0] - ouest, 26, o[2]], [220, 90], texCiel(), { brut: 1.0, r: [0, PI / 2, 0] });
}

// ================================================================== 0 — La place de la mairie
function place(L: Liste): void {
  paves(L, -18, 18, -17, 15, 0, 1.2);
  // la mairie : corps, soubassement, colonnes, frise « MAIRIE », fronton, horloge, perron
  const Z = MAIRIE_Z;
  bx(L, [0, 5.5, Z - 2], [19, 11, 4], "#F2E6CC", "mat");
  bx(L, [0, 0.6, Z + 0.05], [19, 1.2, 0.2], "#D8C8A8", "mat");
  for (const x of [-7.6, 7.6]) bx(L, [x, 5.5, Z + 0.1], [1.2, 11, 0.4], "#E8D8B8", "mat");
  for (const x of [-4.2, -1.6, 1.6, 4.2]) {
    bx(L, [x, 3.5, Z + 0.55], [0.75, 6.2, 0.75], "#FBF6EC", "lisse");
    bx(L, [x, 0.55, Z + 0.55], [1.0, 0.3, 1.0], "#E8DCC4", "lisse");
    bx(L, [x, 6.65, Z + 0.55], [1.0, 0.3, 1.0], "#E8DCC4", "lisse");
  }
  bx(L, [0, 7.25, Z + 0.5], [10.4, 0.9, 1.0], "#EFE2C6", "mat");
  pq(L, [0, 7.25, Z + 1.01], [6.2, 0.82], texEnseigne("MAIRIE", "#EFE2C6", "#7A5A1E", 1400, 190, false), { rug: 0.6 });
  for (let i = 0; i < 5; i++) bx(L, [0, 7.85 + i * 0.42, Z + 0.3], [10.6 - i * 2.2, 0.42, 0.8], "#F4EADA", "mat");
  pq(L, [0, 8.75, Z + 0.72], [1.2, 1.2], texHorloge(), { rug: 0.5 });
  // fenêtres de l'étage (hautes, à petits bois) et porte bleue
  for (const x of [-6.2, -2.9, 2.9, 6.2]) {
    bx(L, [x, 4.6, Z + 0.06], [1.3, 2.4, 0.1], "#F4F0E6", "lisse");
    bx(L, [x, 4.6, Z + 0.12], [1.1, 2.2, 0.06], "#5E86A8", "lisse");
    bx(L, [x, 4.6, Z + 0.16], [0.05, 2.2, 0.04], "#F4F0E6", "lisse");
    bx(L, [x, 3.3, Z + 0.3], [1.5, 0.12, 0.5], "#2A3A55", "metal");
  }
  bx(L, [0, 1.9, Z + 0.06], [2.2, 3.4, 0.12], "#1F3A7A", "lisse");
  bx(L, [0, 3.75, Z + 0.1], [2.5, 0.3, 0.2], "#F4F0E6", "lisse");
  // perron
  for (let i = 0; i < 3; i++) bx(L, [0, 0.12 + i * 0.24, Z + 1.7 - i * 0.4], [9.0 - i * 0.6, 0.24, 1.2], "#E2D6BE", "lisse");
  // toit
  for (let i = 0; i < 3; i++) bx(L, [0, 11.2 + i * 0.4, Z - 1.2 - i * 0.6], [19.4, 0.4, 2.0], i % 2 ? "#5A6478" : "#4A5468", "mat");
  // le grand panneau : poteaux, cadre (la plaque qui se retourne est animée)
  const P = PANNEAU;
  for (const s of [1, -1]) {
    bx(L, [s * (P.l / 2 + 0.05), (P.p[1] + P.h / 2) / 2, P.p[2] - 0.06], [0.2, P.p[1] + P.h / 2, 0.2], BOISF, "mat");
    bx(L, [s * (P.l / 2 + 0.05), 0.1, P.p[2] - 0.06], [0.45, 0.2, 0.45], "#8A8278", "mat");
  }
  bx(L, [0, P.p[1] + P.h / 2 + 0.12, P.p[2] - 0.06], [P.l + 0.5, 0.18, 0.3], BOISF, "mat");
  // le pupitre « MAIRIE » : caisson en bois sombre, tablette inclinée, micro
  {
    const M = tr(null, PUPITRE);
    bx(L, [0, 0.72, 0], [1.3, 1.44, 0.7], "#4A2A16", "lisse", undefined, M);
    bx(L, [0, 1.5, -0.05], [1.45, 0.1, 0.85], "#6A3E22", "lisse", [-0.22, 0, 0], M);
    bx(L, [0, 0.06, 0], [1.45, 0.12, 0.8], "#3A2010", "lisse", undefined, M);
    pq(L, [0, 0.82, 0.352], [1.12, 0.88], texPupitre(), { M, rug: 0.5 });
    bx(L, [0.35, 1.75, 0.15], [0.04, 0.5, 0.04], "#2A2A30", "metal", [0.35, 0, 0], M);
    bx(L, [0.35, 2.0, 0.24], [0.11, 0.15, 0.11], "#3A3A44", "metal", undefined, M);
  }
  // drapeaux au-dessus de l'entrée
  drapeau(L, tr(null, [0.5, 8.1, Z + 0.4], [0, 0, -0.5]));
  drapeau(L, tr(null, [-0.5, 8.1, Z + 0.4], [0, PI, 0.5]));
  // canons à confettis au pied des marches
  for (const c of CANONS_PLACE) canon(L, tr(null, c, [0, c[0] > 0 ? -0.5 : 0.5, 0]));
  // façades de la place (gauche, droite, derrière la caméra)
  const COUL = ["#F2C6A0", "#BFD9F2", "#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF", "#F7D8B8"];
  const VOL = ["#2E6A9A", "#C8503A", "#3F8A4A", "#7A4A9A", "#C89A2A"];
  for (let i = 0; i < 5; i++) {
    maison(L, tr(null, [-14.5, 0, -13 + i * 5.6], [0, PI / 2, 0]), 5.5, 8 + (i % 3) * 1.2, COUL[i], VOL[i % 5]);
    maison(L, tr(null, [14.5, 0, -13 + i * 5.6], [0, -PI / 2, 0]), 5.5, 8 + ((i + 1) % 3) * 1.2, COUL[(i + 3) % 7], VOL[(i + 2) % 5]);
    maison(L, tr(null, [-12 + i * 6, 0, 14.5], [0, PI, 0]), 5.9, 8.4 + (i % 2) * 1.4, COUL[(i + 5) % 7], VOL[(i + 1) % 5]);
  }
  for (const x of [-11.5, 11.5]) maison(L, tr(null, [x, 0, Z - 0.5]), 5, 9, COUL[x > 0 ? 1 : 4], VOL[x > 0 ? 0 : 3]);
  // arbres, réverbères, bancs
  for (const [x, z, h] of [[-8.6, -9.5, 1.1], [8.6, -9.5, 1.05], [-10, 6, 1.0], [10, 6, 1.1], [-10.5, -2, 0.95], [10.5, -2.5, 1.0]] as Array<[number, number, number]>) arbre(L, tr(null, [x, 0, z]), h);
  for (const [x, z] of [[-5.4, -6.4], [5.4, -6.4], [-7.5, 3.5], [7.5, 3.5]] as Array<[number, number]>) reverbere(L, tr(null, [x, 0, z]));
  for (const x of [-9, 9]) {
    bx(L, [x, 0.5, 1], [0.6, 0.08, 2.2], BOIS, "lisse");
    bx(L, [x + (x > 0 ? 0.28 : -0.28), 0.85, 1], [0.08, 0.6, 2.2], BOIS, "lisse");
  }
  // guirlandes de fanions au-dessus de la place
  fanions(L, [-7.6, 9.6, MAIRIE_Z + 0.4], [-14.3, 7.5, 2], 16, 0.8);
  fanions(L, [7.6, 9.6, MAIRIE_Z + 0.4], [14.3, 7.5, 2], 16, 0.8);
  ciel(L, [0, 0, 0], 40, 40, 30);
}

// ================================================================== 1 — La rue pavée
function boutique(L: Liste, cx: number, l: number, couleur: string, nom: string, fondEns: string, encre: string, store: [string, string], vitrine: (M: M4) => void, porteX: number): void {
  const M = tr(null, Lx(1, cx, 0, -6));
  maison(L, M, l, 8.2, couleur, "#2E5A7A", false);
  // devanture en bois peint, vitrine, porte vitrée, enseigne
  bx(L, [0, 1.75, 0.08], [l - 0.4, 3.5, 0.16], fondEns, "lisse", undefined, M);
  bx(L, [-l * 0.2, 1.55, 0.18], [l * 0.48, 2.3, 0.06], "#F4F0E6", "lisse", undefined, M);
  pq(L, [-l * 0.2, 1.55, 0.22], [l * 0.44, 2.1], texVitre("#A8C8DE"), { M, rug: 0.08, opac: 0.35 });
  vitrine(tr(M, [-l * 0.2, 0.75, -0.25]));
  const px = porteX - cx;
  bx(L, [px, 1.35, 0.2], [1.2, 2.7, 0.08], "#4A2A16", "lisse", undefined, M);
  pq(L, [px, 1.6, 0.25], [0.8, 1.6], texVitre("#8AB0CA"), { M, rug: 0.1 });
  bx(L, [px + 0.42, 1.3, 0.3], [0.08, 0.08, 0.16], "#E2B33C", "metal", undefined, M);
  // la clochette au-dessus de la porte
  bx(L, [px, 2.85, 0.32], [0.14, 0.14, 0.14], "#E2B33C", "metal", undefined, M);
  pq(L, [0, 3.2, 0.22], [l - 0.8, 0.82], texEnseigne(nom, fondEns, encre, 1400, 190), { M, rug: 0.45 });
  // store rayé
  const n = Math.round(l / 0.5);
  for (let i = 0; i < n; i++) bx(L, [-l / 2 + 0.25 + i * (l / n), 3.85, 0.65], [l / n, 0.08, 1.2], i % 2 ? store[0] : store[1], "mat", [0.35, 0, 0], M);
  for (let i = 0; i < n; i++) bx(L, [-l / 2 + 0.25 + i * (l / n), 3.53, 1.2], [l / n, 0.3, 0.05], i % 2 ? store[0] : store[1], "mat", undefined, M);
}
function rue(L: Liste): void {
  // chaussée pavée, trottoirs
  paves(L, Lx(1, -20, 0, 0)[0], Lx(1, 46, 0, 0)[0], -3.6, 3.6, 0, 1.0);
  for (const [z0, z1] of [[-6.2, -3.6], [3.6, 6.2]] as Array<[number, number]>) {
    bx(L, [Lx(1, 13, 0, 0)[0], 0.06, (z0 + z1) / 2], [66, 0.12, z1 - z0], "#D8CEBE", "mat");
    for (let x = -20; x < 46; x += 1.3) bx(L, [Lx(1, x + 0.65, 0, 0)[0], 0.125, (z0 + z1) / 2], [1.24, 0.02, z1 - z0 - 0.1], (Math.round(x) % 2 ? "#E2D8C8" : "#D6CCBA"), "mat");
    bx(L, [Lx(1, 13, 0, 0)[0], 0.1, z0 < 0 ? z1 : z0], [66, 0.2, 0.2], "#B8B0A2", "lisse");
  }
  // la boulangerie
  boutique(L, -11.5, 7, "#F4E2C2", "BOULANGERIE", "#8A2E1E", "#FFE8B0", ["#F4F0E6", "#C8323A"], (M) => {
    for (let i = 0; i < 9; i++) baguette(L, tr(M, [-1.2 + i * 0.3, 0.6, 0.1], [0.15 * (i % 2 ? 1 : -1), 0, 0.25]), 1.1);
    for (let i = 0; i < 4; i++) croissant(L, tr(M, [-1.0 + i * 0.6, 0.1, 0.4]), 1.6);
  }, -10.2);
  // la librairie
  boutique(L, -2.5, 7, "#C8DDEA", "LIBRAIRIE", "#1E3A5A", "#FFFFFF", ["#F4F0E6", "#2A5A8A"], (M) => {
    for (let k = 0; k < 4; k++) for (let i = 0; i < 6 + (k % 2) * 3; i++) bx(L, [-1.3 + k * 0.85, 0.05 + i * 0.09, 0.2], [0.6, 0.085, 0.42], COUL_TOMES[(i + k) % 4], "mat", [0, 0.1 * (alea(i + k) - 0.5), 0], M);
  }, -1.2);
  // le café, sa terrasse
  boutique(L, 7, 8, "#F2C8B8", "CAFÉ", "#2A5A3A", "#FFF4D0", ["#F4F0E6", "#2A7A4A"], (M) => {
    bx(L, [0, 0.4, 0.1], [2.6, 0.06, 0.6], "#C9A878", "lisse", undefined, M);
    for (let i = 0; i < 6; i++) bx(L, [-1.1 + i * 0.44, 0.62, 0.1], [0.18, 0.4, 0.18], ["#DCEFF8", "#F2A23A", "#5A2A14"][i % 3], "lisse", undefined, M);
  }, 9.4);
  for (const [x, z] of [[3.7, -4.7], [9.2, -4.7], [4.0, -1.6], [10.9, -1.4]] as Array<[number, number]>) table(L, tr(null, Lx(1, x, 0.12, z)));
  {
    const M = tr(null, Lx(1, 1.8, 0.12, -4.1), [0, 0.3, 0]);
    bx(L, [0, 0.55, -0.06], [0.7, 1.1, 0.06], "#8A5A30", "lisse", [-0.15, 0, 0], M);
    pq(L, [0, 0.62, 0.0], [0.6, 0.84], texArdoise(), { M, rug: 0.7, r: [-0.15, 0, 0] });
  }
  // maisons du côté nord (suite) et du côté sud
  const COUL = ["#F5E2A8", "#CBE6C3", "#F3B9B0", "#D8CBEF", "#BFD9F2", "#F2C6A0"];
  const VOL = ["#2E6A9A", "#C8503A", "#3F8A4A", "#7A4A9A", "#C89A2A"];
  maison(L, tr(null, Lx(1, -17.5, 0, -6)), 5, 8, COUL[4], VOL[1]);
  maison(L, tr(null, Lx(1, 14.5, 0, -6)), 6, 8.6, COUL[0], VOL[0]);
  for (let i = 0; i < 3; i++) maison(L, tr(null, Lx(1, 21.5 + i * 7.5, 0, -6.2)), 7.4, 8 + (i % 2) * 1.4, COUL[(i + 1) % 6], VOL[(i + 2) % 5]);
  for (let i = 0; i < 10; i++) maison(L, tr(null, Lx(1, -17 + i * 6.4, 0, 6.2), [0, PI, 0]), 6.3, 8 + (i % 3) * 1.1, COUL[(i + 3) % 6], VOL[i % 5]);
  for (const x of [-6.8, 1.8, 12.2, 23, 37]) reverbere(L, tr(null, Lx(1, x, 0.12, -4.0)));
  for (const x of [-9, 5, 18, 40]) arbre(L, tr(null, Lx(1, x, 0.12, 4.9)), 0.95);
  // ---- la fête du radis : la scène, son cadre, la banderole, les guirlandes, l'étal de radis
  const S = SCENE_FETE;
  bx(L, Lx(1, S.x, S.h / 2, (S.z0 + S.z1) / 2), [S.l, S.h, S.z1 - S.z0], "#B8844A", "lisse");
  for (let i = 0; i < 8; i++) bx(L, Lx(1, S.x - S.l / 2 + 0.375 + i * 0.75, S.h / 2, S.z1 + 0.02), [0.7, S.h - 0.06, 0.04], i % 2 ? "#E23A6A" : "#FFFFFF", "mat");
  bx(L, Lx(1, S.x, S.h + 0.02, (S.z0 + S.z1) / 2), [S.l + 0.1, 0.05, S.z1 - S.z0 + 0.1], "#C89458", "lisse");
  for (const s of [1, -1]) {
    bx(L, Lx(1, S.x + s * (S.l / 2 - 0.15), 2.7, S.z0 + 0.4), [0.2, 5.4, 0.2], "#F4F0E6", "lisse");
    bx(L, Lx(1, S.x + s * (S.l / 2 - 0.15), 5.5, S.z0 + 0.4), [0.34, 0.25, 0.34], "#FFD21F", "lisse");
  }
  pq(L, Lx(1, S.x, 4.3, S.z0 + 0.5), [S.l - 0.5, 1.3], texBanderole(), { rug: 0.6 });
  bx(L, Lx(1, S.x, 4.3, S.z0 + 0.42), [S.l - 0.4, 1.4, 0.06], "#F4F0E6", "mat");
  fanions(L, Lx(1, S.x - S.l / 2, 5.2, S.z0 + 0.4), Lx(1, S.x - 7, 6.5, 6), 16, 0.9);
  fanions(L, Lx(1, S.x + S.l / 2, 5.2, S.z0 + 0.4), Lx(1, S.x + 7, 6.5, 6), 16, 0.9);
  fanions(L, Lx(1, S.x - 9, 6.8, -6), Lx(1, S.x - 9, 6.8, 6), 18, 0.7);
  fanions(L, Lx(1, S.x + 9, 6.8, -6), Lx(1, S.x + 9, 6.8, 6), 18, 0.7);
  for (const c of CANONS_FETE) canon(L, tr(null, c, [0, c[0] > Lx(1, S.x, 0, 0)[0] ? -0.4 : 0.4, 0]));
  {
    const M = tr(null, Lx(1, S.x + 5.6, 0.12, -2.8), [0, -0.3, 0]);
    bx(L, [0, 0.9, 0], [2.2, 0.08, 1.0], "#F4F0E6", "lisse", undefined, M);
    bx(L, [0, 0.45, 0], [2.1, 0.9, 0.9], "#E23A6A", "mat", undefined, M);
    for (let i = 0; i < 12; i++) {
      const x = -0.9 + (i % 6) * 0.36;
      const z = -0.25 + Math.floor(i / 6) * 0.45;
      bx(L, [x, 1.05, z], [0.2, 0.2, 0.2], "#E0245E", "lisse", undefined, M);
      bx(L, [x, 1.25, z], [0.06, 0.25, 0.06], "#3FA85C", "mat", [0.3, i, 0.3], M);
    }
  }
  ciel(L, LIEUX1, 36, 38, 40);
}
const LIEUX1: V3 = Lx(1, 12, 0, 0);

// ================================================================== 2 — La boulangerie (intérieur)
function salle(L: Liste, lieu: number, mur: string, sol: [string, string], plancher: boolean): void {
  const o = Lx(lieu, 0, 0, 0);
  const x0 = -5;
  const x1 = 5;
  const z0 = -4.5;
  const z1 = 4.2;
  const h = 4.4;
  for (let x = x0; x < x1; x += plancher ? 0.5 : 1)
    for (let z = z0; z < z1; z += 1) bx(L, [o[0] + x + (plancher ? 0.25 : 0.5), -0.05, o[2] + z + 0.5], [plancher ? 0.48 : 0.98, 0.1, 0.98], (Math.round(x * 2) + Math.round(z)) % 2 ? sol[0] : sol[1], "lisse");
  bx(L, [o[0], h / 2, o[2] + z0 - 0.15], [x1 - x0 + 0.6, h, 0.3], mur, "mat");
  bx(L, [o[0] + x0 - 0.15, h / 2, o[2]], [0.3, h, z1 - z0], mur, "mat");
  bx(L, [o[0] + x1 + 0.15, h / 2, o[2]], [0.3, h, z1 - z0], mur, "mat");
  // mur de devant : porte (x 2..3.2), grande fenêtre lumineuse (x -3.5..0.5)
  bx(L, [o[0] - 4.25, h / 2, o[2] + z1 + 0.15], [1.5, h, 0.3], mur, "mat");
  bx(L, [o[0] + 1.25, h / 2, o[2] + z1 + 0.15], [1.5, h, 0.3], mur, "mat");
  bx(L, [o[0] + 4.1, h / 2, o[2] + z1 + 0.15], [1.8, h, 0.3], mur, "mat");
  bx(L, [o[0] - 1.5, 0.5, o[2] + z1 + 0.15], [4.0, 1.0, 0.3], mur, "mat");
  bx(L, [o[0] - 1.5, 3.7, o[2] + z1 + 0.15], [4.0, 1.4, 0.3], mur, "mat");
  bx(L, [o[0] + 2.6, 3.7, o[2] + z1 + 0.15], [1.2, 1.4, 0.3], mur, "mat");
  pq(L, [o[0] - 1.5, 2.0, o[2] + z1 + 0.1], [4.0, 2.0], texVitre("#FFE2B8"), { r: [0, PI, 0], lum: 1.15 });
  bx(L, [o[0] + 2.6, 1.5, o[2] + z1 + 0.12], [1.2, 3.0, 0.08], "#4A2A16", "lisse");
  bx(L, [o[0] + 2.6, 3.1, o[2] + z1 + 0.0], [0.14, 0.14, 0.14], "#E2B33C", "metal");
  // plafond (ne projette pas d'ombre) et suspensions
  bx(L, [o[0], h + 0.15, o[2]], [x1 - x0 + 0.6, 0.3, z1 - z0 + 0.6], "#F4EEE2", "sans");
  for (const x of [-2.5, 0, 2.5]) {
    bx(L, [o[0] + x, h - 0.5, o[2] - 0.4], [0.03, 1.0, 0.03], "#2A2A30", "sans");
    bx(L, [o[0] + x, h - 1.05, o[2] - 0.4], [0.5, 0.2, 0.5], "#FFE8B0", "lum", undefined, null, 1.5);
  }
  // plinthe
  bx(L, [o[0], 0.15, o[2] + z0 + 0.02], [x1 - x0, 0.3, 0.04], "#6A4A30", "mat");
}
function boulangerieInt(L: Liste): void {
  salle(L, 2, "#F6E6C8", ["#E8D8BE", "#C8643A"], false);
  const o = Lx(2, 0, 0, 0);
  // lambris du fond, enseigne
  bx(L, [o[0], 0.8, o[2] - 4.42], [10, 1.6, 0.06], "#C9A878", "mat");
  pq(L, [o[0], 3.75, o[2] - 4.38], [4.6, 0.62], texEnseigne("BOULANGERIE", "#8A2E1E", "#FFE8B0", 1400, 190), { rug: 0.5 });
  // étagères de pain : paniers de baguettes, miches
  for (let k = 0; k < 3; k++) {
    const y = 1.05 + k * 0.85;
    bx(L, [o[0], y, o[2] - 4.15], [8.6, 0.06, 0.6], "#A8784A", "lisse");
    for (let i = 0; i < 6; i++) {
      const x = -3.6 + i * 1.45;
      if ((i + k) % 2) {
        bx(L, [o[0] + x, y + 0.2, o[2] - 4.15], [0.9, 0.35, 0.45], "#C89A5A", "mat");
        for (let j = 0; j < 5; j++) baguette(L, tr(null, [o[0] + x - 0.3 + j * 0.15, y + 0.55, o[2] - 4.2], [-0.15, 0, (j - 2) * 0.12]), 0.85);
      } else for (let j = 0; j < 3; j++) bx(L, [o[0] + x - 0.35 + j * 0.35, y + 0.17, o[2] - 4.1], [0.32, 0.24, 0.36], j % 2 ? "#B8742E" : "#C98A3C", "lisse");
    }
  }
  // le comptoir-vitrine : façade bois, plateau, vitrine de pâtisseries
  const z = o[2] + COMPTOIR.z;
  bx(L, [o[0], COMPTOIR.h / 2, z], [6.4, COMPTOIR.h, COMPTOIR.p], "#8A5A30", "lisse");
  bx(L, [o[0], COMPTOIR.h + 0.03, z], [6.6, 0.06, COMPTOIR.p + 0.1], "#F4EEE2", "lisse");
  for (let i = 0; i < 6; i++) bx(L, [o[0] - 2.75 + i * 1.1, COMPTOIR.h / 2, z + 0.41], [0.9, 0.9, 0.03], "#A8784A", "lisse");
  bx(L, [o[0] + 1.6, COMPTOIR.h + 0.32, z + 0.05], [2.8, 0.56, 0.6], "#DCEFF8", "lisse");
  pq(L, [o[0] + 1.6, COMPTOIR.h + 0.32, z + 0.36], [2.8, 0.56], texVitre("#DCEAF2"), { opac: 0.25, rug: 0.05 });
  for (let i = 0; i < 8; i++) bx(L, [o[0] + 0.45 + (i % 4) * 0.7, COMPTOIR.h + 0.13 + Math.floor(i / 4) * 0.22, z + 0.12], [0.4, 0.1, 0.18], ["#6A3A1E", "#E8A43A", "#E23A6A", "#F4E2A0"][i % 4], "lisse");
  // caisse
  bx(L, [o[0] - 2.6, COMPTOIR.h + 0.2, z - 0.05], [0.6, 0.34, 0.5], "#3A3A44", "lisse");
  bx(L, [o[0] - 2.6, COMPTOIR.h + 0.42, z - 0.15], [0.5, 0.1, 0.2], "#2A2A30", "lisse", [-0.4, 0, 0]);
  // corbeilles de croissants sur le comptoir
  for (let i = 0; i < 3; i++) croissant(L, tr(null, [o[0] - 0.4 + i * 0.25, COMPTOIR.h + 0.12, z + 0.1], [0, i, 0]), 1.5);
}

// ================================================================== 3 — La librairie (intérieur)
function etagereLivres(L: Liste, M: M4, l: number, h: number, seed: number): void {
  bx(L, [0, h / 2, -0.25], [l, h, 0.08], "#6A4426", "mat", undefined, M);
  const rangs = Math.floor(h / 0.62);
  for (let r = 0; r < rangs; r++) {
    const y = 0.1 + r * 0.62;
    bx(L, [0, y, 0], [l, 0.05, 0.5], "#7A4A28", "lisse", undefined, M);
    let x = -l / 2 + 0.06;
    let i = 0;
    while (x < l / 2 - 0.15) {
      const w = 0.07 + 0.06 * alea(seed + r * 31 + i);
      const hh = 0.36 + 0.16 * alea(seed + r * 17 + i * 3);
      bx(L, [x + w / 2, y + 0.03 + hh / 2, 0.02], [w * 0.95, hh, 0.36], ["#2A4A8A", "#8A2A2A", "#2A6A4A", "#C89A2A", "#5A3A7A", "#C85A2A", "#F4EEDC"][Math.floor(alea(seed + i * 7 + r) * 7)], "mat", undefined, M);
      x += w;
      i++;
    }
  }
}
function librairieInt(L: Liste): void {
  salle(L, 3, "#E8DCC4", ["#A8784A", "#9A6A3E"], true);
  const o = Lx(3, 0, 0, 0);
  etagereLivres(L, tr(null, [o[0], 0, o[2] - 4.15]), 9.6, 3.9, 11);
  etagereLivres(L, tr(null, [o[0] - 4.65, 0, o[2] - 0.5], [0, PI / 2, 0]), 7.4, 3.9, 37);
  etagereLivres(L, tr(null, [o[0] + 4.65, 0, o[2] - 0.5], [0, -PI / 2, 0]), 7.4, 3.9, 71);
  pq(L, [o[0], 4.15, o[2] - 4.28], [3.6, 0.46], texEnseigne("LIBRAIRIE", "#1E3A5A", "#FFFFFF", 1400, 190), { rug: 0.5 });
  // comptoir en bois, caisse ancienne, lampe verte
  const z = o[2] + COMPTOIR.z;
  bx(L, [o[0], COMPTOIR.h / 2, z], [5.2, COMPTOIR.h, COMPTOIR.p], "#6A3E22", "lisse");
  bx(L, [o[0], COMPTOIR.h + 0.03, z], [5.4, 0.06, COMPTOIR.p + 0.1], "#8A5A30", "lisse");
  bx(L, [o[0] + 1.6, COMPTOIR.h + 0.22, z], [0.6, 0.4, 0.5], "#C8A040", "metal");
  bx(L, [o[0] + 2.35, COMPTOIR.h + 0.3, z - 0.1], [0.05, 0.55, 0.05], "#C8A040", "metal");
  bx(L, [o[0] + 2.35, COMPTOIR.h + 0.6, z], [0.5, 0.14, 0.24], "#2A7A4A", "lisse");
  bx(L, [o[0] + 2.35, COMPTOIR.h + 0.52, z], [0.42, 0.04, 0.2], "#FFF2C0", "lum", undefined, null, 1.4);
  // piles de livres au sol
  for (const [x, zz, n] of [[-3.6, 1.6, 9], [-3.0, 2.6, 6], [3.4, 1.9, 11], [3.9, 0.9, 7]] as Array<[number, number, number]>) for (let i = 0; i < n; i++) bx(L, [o[0] + x, 0.05 + i * 0.09, o[2] + zz], [0.6, 0.085, 0.42], COUL_TOMES[(i * 3) % 4], "mat", [0, (alea(i + x) - 0.5) * 0.5, 0]);
  // échelle
  for (const s of [1, -1]) bx(L, [o[0] - 3.2 + s * 0.25, 1.9, o[2] - 3.6], [0.07, 3.8, 0.07], "#8A5A30", "lisse", [0.18, 0, 0]);
  for (let i = 0; i < 8; i++) bx(L, [o[0] - 3.2, 0.3 + i * 0.45, o[2] - 3.6 + 0.08 * (8 - i) * 0.1 - 0.06 * i * 0.18], [0.5, 0.05, 0.06], "#8A5A30", "lisse");
}

let memo: Liste | undefined;
/** Décor fixe (calculé une fois). */
export function decor(): Liste {
  if (!memo) {
    const L = liste();
    place(L);
    rue(L);
    boulangerieInt(L);
    librairieInt(L);
    memo = L;
  }
  return memo;
}

// ================================================================== Accessoires animés
/** Confettis d'un canon : particules (cubes plats colorés), tirées à t0 vers le haut, freinées, qui retombent en voletant. */
function confettis(L: Liste, base: V3, dir: V3, t0: number, T: number, n: number, seed: number): void {
  const u = T - t0;
  if (u < 0 || u > 3.6) return;
  const coul = ["#E23A3A", "#FFD21F", "#2A8AE8", "#3FB85C", "#F28AB8", "#FF8A1E", "#FFFFFF", "#9A5AE8"];
  for (let i = 0; i < n; i++) {
    const a = alea(seed + i * 1.7);
    const b = alea(seed + i * 2.9);
    const c = alea(seed + i * 4.3);
    const v = 7 + 6 * a;
    const ang = (b - 0.5) * 1.4;
    const vx = dir[0] * v + Math.cos(ang * 3) * 2.2 * (c - 0.5) * 2;
    const vz = dir[2] * v + Math.sin(ang * 3) * 2.2 * (c - 0.5) * 2;
    const vy = dir[1] * v;
    // freinage fort (papier), chute lente
    const k = 2.4;
    const e = (1 - Math.exp(-k * u)) / k;
    const y = base[1] + 0.9 + vy * e - 1.2 * u * u * 0.5 - 0.6 * u;
    if (y < 0.02) continue;
    const fl = 0.25 * Math.sin(u * (5 + 4 * a) + i);
    bx(L, [base[0] + vx * e + fl, y, base[2] + vz * e + 0.2 * Math.cos(u * 4 + i)], [0.14, 0.1, 0.012], coul[i % coul.length], "mat", [u * (6 + 7 * b), u * (4 + 5 * c), u * 5]);
  }
  // bouffée de fumée à la bouche du canon
  if (u < 0.5) for (let i = 0; i < 5; i++) {
    const s = 0.25 + 0.6 * u + 0.08 * i;
    bx(L, [base[0] + dir[0] * (0.8 + u), base[1] + 1.1 + u * 0.8 + i * 0.05, base[2] + dir[2] * (0.8 + u) + (i - 2) * 0.12], [s, s, s], "#F4F0EC", "mat", [i, u * 3, 0]);
  }
}

/** Toutes les parties animées. */
export function accessoires(d: DonneesB, T: number, acts: Act[]): Liste {
  const L = liste();
  const e = d.e;
  const s = sceneA(e, T);
  const malo = acts.find((a) => a.id === "malo");
  const maire = acts.find((a) => a.id === "maire");
  // ---- le panneau : se retourne sur « interdit de dire oui »
  {
    const k = lisse(k01(T, e.flip, e.flip + 0.45));
    const P = PANNEAU;
    const M = tr(null, P.p, [0, PI * k, 0.08 * Math.sin(PI * k)]);
    bx(L, [0, 0, 0], [P.l + 0.3, P.h + 0.3, 0.12], "#2E5A3A", "lisse", undefined, M);
    pq(L, [0, 0, 0.065], [P.l, P.h], texPanneau(false), { M, rug: 0.55 });
    pq(L, [0, 0, -0.065], [P.l, P.h], texPanneau(true), { M, rug: 0.55, r: [0, PI, 0] });
  }
  // ---- l'éclat du sourire « dentifrice » (S0)
  if (maire && s === 0 && T >= e.sourire0) {
    const u = T - (e.sourire0 + 0.3);
    if (u > -0.1 && u < 0.9) {
      const h = centreTete(maire.p, maire.ry, maire.pose);
      const sc = 0.06 + 0.3 * Math.max(0, Math.sin(PI * borne((u + 0.1) / 0.75)));
      const rot = u * 2.5;
      pq(L, [h[0] + 0.24, h[1] - 0.2, h[2] + 0.46], [sc, sc], texEclat(), { brut: 1.6, alpha: true, r: [0, 0, rot] });
    }
  }
  // ---- le gâteau de mariage : sort de sous le comptoir, puis glisse dans les bras de Malo
  if (s === 1 && T >= e.gateau1 - 0.15 && T < e.gateauVers + 0.28) {
    const k = lisse(k01(T, e.gateau1 - 0.15, e.gateau1 + 0.3));
    const p0: V3 = [GATEAU_COMPTOIR[0], GATEAU_COMPTOIR[1] - 0.9 + 0.9 * k + 0.03, GATEAU_COMPTOIR[2]];
    if (T < e.gateauVers || !malo) gateau(L, tr(null, p0, [0, 0, 0]));
    else {
      const u = lisse((T - e.gateauVers) / 0.28);
      const g = main(malo.p, malo.ry, malo.pose, "g");
      const dd = main(malo.p, malo.ry, malo.pose, "d");
      const p1: V3 = [(g[0] + dd[0]) / 2, (g[1] + dd[1]) / 2 - 0.05, (g[2] + dd[2]) / 2];
      gateau(L, tr(null, [mel(p0[0], p1[0], u), mel(p0[1], p1[1], u) + 0.3 * Math.sin(PI * u), mel(p0[2], p1[2], u)], [0, malo.ry * u, 0]));
    }
  }
  // ---- la tour de quarante tomes (en japonais) sur le comptoir, puis sur le dos de Malo
  if (s === 2) {
    if (T < e.pileVers) {
      const M = tr(null, PILE_COMPTOIR, [0, 0.12, 0]);
      pileTomes(L, M, NB_TOMES, 0);
      for (let i = 0; i < NB_TOMES; i++) pq(L, [0.008, i * EP_TOME + EP_TOME / 2, 0.222], [0.6, EP_TOME * 0.9], texTome(i + 1, COUL_TOMES[i % 4]), { M, rug: 0.7 });
    } else if (T < e.pileVers + 0.36 && malo) {
      const u = lisse((T - e.pileVers) / 0.36);
      const sq = squelette(malo.p, malo.ry, malo.pose);
      const dos = new Float32Array(3);
      void dos;
      const B = tr(sq.torse, [0, 0.05, -0.5]);
      const p1 = new Array(3).fill(0) as number[];
      const el = B.elements;
      p1[0] = el[12];
      p1[1] = el[13];
      p1[2] = el[14];
      const p: V3 = [mel(PILE_COMPTOIR[0], p1[0], u), mel(PILE_COMPTOIR[1], p1[1], u) + 1.2 * Math.sin(PI * u), mel(PILE_COMPTOIR[2], p1[2], u)];
      pileTomes(L, tr(null, p, [0.3 * Math.sin(PI * u), malo.ry * u, 0]), NB_TOMES, 0.1 * Math.sin(PI * u));
    }
  }
  // ---- jour 4 : le gâteau et la tour de tomes posés au bord de la scène
  if (s === 4 && T >= e.cuts.s4scene) {
    gateau(L, tr(null, Lx(1, SCENE_FETE.x + 2.3, SCENE_FETE.h, -4.6)));
    pileTomes(L, tr(null, Lx(1, SCENE_FETE.x + 1.3, SCENE_FETE.h, -4.8), [0, 0.3, 0]), NB_TOMES, 0);
    baguette(L, tr(null, Lx(1, SCENE_FETE.x + 2.0, SCENE_FETE.h + 0.07, -3.9), [PI / 2, 0.4, 0]), 1.15);
  }
  // ---- jour 5 : « NON ! » — le gâteau s'écrase, la tour s'écroule (puis tout reste au sol)
  if (s >= 5 && T >= e.chute) {
    const m0 = maloPos(d, e.chute).p;
    const u = borne((T - e.chute) / 0.38);
    const gy = u < 1 ? 1.35 + 1.2 * Math.sin(PI * u * 0.6) - 1.6 * u * u : 0;
    if (!(s === 7 && T >= e.cuts.s7pupitre)) {
      gateau(L, tr(null, [m0[0] + 0.15 + 0.7 * u, Math.max(0, gy), m0[2] + 0.4 + 0.9 * u], [0.6 * u * (1 - u), 0, 0.4 * u * (1 - u)]), u >= 1 ? 1 : 0);
      for (let i = 0; i < NB_TOMES; i++) {
        const a = alea(i * 3.3) * PI * 2;
        const r = 0.9 + 1.6 * alea(i * 5.1);
        const y0 = 1.25 + i * EP_TOME;
        const v = borne((T - e.chute - i * 0.004) / (0.3 + 0.2 * alea(i)));
        const y = Math.max(0.035 + (i % 4) * 0.068 * (r < 1.4 ? 1 : 0), y0 * (1 - v * v));
        const x = m0[0] + Math.sin(a) * r * v - 0.1;
        const z = m0[2] - 0.6 + Math.cos(a) * r * v;
        bx(L, [x, y, z], [0.62, EP_TOME * 0.96, 0.44], COUL_TOMES[i % 4], "mat", [v * (alea(i) - 0.5) * 0.6, a + v * 2, v * (alea(i * 2) - 0.5) * 0.5]);
      }
      baguette(L, tr(null, [m0[0] - 0.9, 0.08, m0[2] + 0.5], [PI / 2, 0.8, 0]), 1.15);
      croissant(L, tr(null, [m0[0] - 0.5, 0.07, m0[2] + 1.1], [0, 1, 0]), 1.5);
      croissant(L, tr(null, [m0[0] + 1.2, 0.07, m0[2] - 0.3], [0, 2, 0]), 1.5);
    }
  }
  // ---- jour 3 : le portefeuille sort de la poche, s'ouvre, les billets s'échappent, il s'envole en battant des « ailes »
  if (s === 3 && malo && T >= e.porte3 - 0.15) {
    const h0 = centreTete(malo.p, malo.ry, malo.pose);
    const base: V3 = [malo.p[0] + 0.55 * Math.cos(malo.ry), 1.0, malo.p[2] - 0.55 * Math.sin(malo.ry)];
    const u = T - (e.porte3 - 0.15);
    const monte = borne(u / 0.5);
    const vol = Math.max(0, T - e.envole);
    const p: V3 = [base[0] + 0.3 * monte + 1.6 * vol + 0.3 * Math.sin(vol * 5), base[1] + 1.2 * lisse(monte) + 1.5 * vol + 0.15 * Math.sin(vol * 9), base[2] + 0.5 * monte + 0.6 * vol];
    if (p[1] < 9) {
      const ouvre = k01(T, e.envole - 0.35, e.envole - 0.1);
      const bat = vol > 0 ? 0.6 * Math.sin(vol * 22) : 0;
      const W = tr(null, p, [0.2, malo.ry + 0.4, 0]);
      for (const sg of [1, -1]) {
        const A = tr(W, [0, 0, 0], [0, 0, sg * (PI / 2) * (1 - ouvre) * 0 + sg * (0.15 + 1.2 * ouvre + bat)]);
        bx(L, [sg * 0.18, 0, 0], [0.36, 0.04, 0.3], "#7A4A28", "lisse", undefined, A);
        bx(L, [sg * 0.18, 0.025, 0], [0.32, 0.02, 0.26], "#5A3418", "mat", undefined, A);
      }
    }
    void h0;
    // les billets
    if (T >= e.envole - 0.15) {
      for (let i = 0; i < 9; i++) {
        const v = T - (e.envole - 0.15) - i * 0.06;
        if (v < 0) continue;
        const a = alea(i * 7.7) * PI * 2;
        const x = base[0] + 0.3 + Math.cos(a) * (0.6 + 0.9 * v) + 0.25 * Math.sin(v * 6 + i);
        const z = base[2] + 0.5 + Math.sin(a) * (0.5 + 0.6 * v) + 0.15;
        const y = base[1] + 1.2 + 2.2 * v - 0.9 * v * v + 0.12 * Math.sin(v * 8 + i);
        if (y < 0.1 || v > 3.5) continue;
        pq(L, [x, y, z], [0.5, 0.25], texBillet(), { rug: 0.8, r: [Math.sin(v * 7 + i) * 1.2, v * 3 + i, Math.cos(v * 5 + i) * 0.8] });
      }
    }
  }
  // ---- chaises sous les habitants assis (terrasse du café)
  if (s === 3) for (const a of acts) if (a.role === "villageois" && (a.pose.y ?? 0) < -0.2) chaise(L, tr(null, [a.p[0], a.p[1] + 0.12, a.p[2]], [0, a.ry, 0]));
  // ---- confettis : la fête du radis, le premier décret
  if (s === 4) {
    canonsTir(L, CANONS_FETE, e.pop4, T, Lx(1, SCENE_FETE.x, 0, 0)[0]);
  }
  if (s === 7) canonsTir(L, CANONS_PLACE, e.pop7, T, 0);
  // ---- la feuille qui tombe pendant le silence
  if (s >= 5 && T >= e.feuille && T < e.feuille + 3.2) {
    const u = T - e.feuille;
    const y = 4.6 - 1.45 * u;
    if (y > 0.03) bx(L, [-1.6 + 0.5 * Math.sin(u * 2.6), y, 2.2 + 0.3 * Math.cos(u * 2.1)], [0.24, 0.02, 0.16], "#E8A63A", "mat", [0.6 * Math.sin(u * 3.1), u * 2, 0.5 * Math.cos(u * 2.7)]);
  }
  // ---- le décret posé sur le pupitre
  if (s === 7 && T >= e.cuts.s7pupitre) {
    const M = tr(null, PUPITRE);
    pq(L, [-0.15, 1.6, -0.02], [0.42, 0.56], texDecret(), { M, r: [-PI / 2 - 0.22, 0, 0.1], rug: 0.8 });
  }
  void MAIRE0;
  return L;
}
/** Tir des canons (direction : vers le haut et vers le centre). */
function canonsTir(L: Liste, canons: V3[], t0: number, T: number, cx: number): void {
  canons.forEach((c, i) => {
    const sg = c[0] > cx ? -1 : 1;
    const dir: V3 = [0.32 * sg, 0.9, 0.3];
    confettis(L, c, dir, t0 + i * 0.06, T, 80, 100 + i * 37);
  });
}
/** La chèvre (dessinée à part) : état exporté pour le Decor. */
export const etatChevre = chevre;
export const inv = inventaire;
