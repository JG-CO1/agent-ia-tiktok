/**
 * « Il faut un PERMIS POUR PARLER dans cette ville » (humour) — le décor (listes de boîtes et de plaques) et les accessoires animés.
 * UN seul lieu, en PLEIN JOUR, couleurs vives : la RUE DE LA PAROLE. Trottoir nord (z ∈ [-12 ; -3,6]) : POLICE DE LA PAROLE, FLEURISTE,
 * BOULANGERIE (vitrine), CAFÉ (terrasse, store rayé, ardoise), PRESSING ; panneaux « PERMIS DE PARLER OBLIGATOIRE », bancs, lampadaires,
 * arbres, l'arbre en bac, l'affiche municipale de la loi, une voiture garée, un gros nuage. Façades sud en face (z = 12).
 * Accessoires : les CONTRAVENTIONS (déchirées, lancées, collées — elles restent et s'accumulent), la vitrine criblée, la tempête de
 * papiers (S8), la pluie de papiers finale (S10), les feuilles de l'arbre en bac (atchoum), le pigeon.
 * Rien d'emprunté : pas de logo, pas d'insigne réel ; textes inventés.
 */
import { AFFICHE, ARBRES_RUE, ARBRE_BAC, BANC_FIN, BANC_MAMIE, BOULANGERIE, CAFE, FLEURISTE, LAMPADAIRES, NUAGE, PANNEAU, PLAQUE_RUE, POSTE, PRESSING, RUE, TABLES, VITRINE, VOITURE, acteur, contraventions, pigeon, posPolicier, sceneA, squeletteA, type Act, type Contra, type DonneesB, type Ev } from "./histoire";
import * as THREE from "three";
import { bx, liste, pq, type Liste } from "./objets";
import { figurePigeon, mainA, repTicketPigeon, ticket } from "./persos";
import { PI, alea, k01, lisse, mel, pt, tr, type M4, type V3 } from "./poses";
import { sursaut } from "../bakoutoubo/poses";
import { texAffiche, texArdoise, texCiel, texEnseigne, texPanneau, texPlaqueRue, texPoste, texReflet, texStore, texVitre, texVitrinePain } from "./toile";

const FACADES = ["#F2C14E", "#7EC8E3", "#F28A8A", "#9BD37A", "#F4E3C1", "#C9A7E8", "#FFB46B", "#E8E1D4"];
const ASPHALTE = "#5A5E66";
const TROTTOIR = "#CFC9BE";
const BORDURE = "#B4AEA2";
/** Hauteurs : trottoirs à 0, chaussée en contrebas. */
const Y_ROUTE = -0.18;
export const solA = (z: number) => (z > RUE.BN && z < RUE.BS ? Y_ROUTE : 0);

// ================================================================== Briques
function fenetre(L: Liste, M: M4, l = 1.2, h = 1.5): void {
  bx(L, [0, 0, 0.03], [l + 0.18, h + 0.18, 0.06], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, 0, 0.06], [l, h, 0.04], "#6E9CC0", "lisse", undefined, M);
  bx(L, [0, 0, 0.09], [0.06, h, 0.03], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.1, 0.14], [l + 0.3, 0.08, 0.24], "#F4F0E6", "lisse", undefined, M);
}
/** Immeuble (repère : milieu du pied de façade, face vers +z local) ; étages à fenêtres à partir de 5 m. */
function immeuble(L: Liste, M: M4, l: number, h: number, couleur: string): void {
  bx(L, [0, h / 2, -3], [l, h, 6], couleur, "mat", undefined, M);
  bx(L, [0, h + 0.15, -2.9], [l + 0.3, 0.3, 6.2], "#E8E2D6", "lisse", undefined, M);
  bx(L, [0, 0.3, 0.04], [l, 0.6, 0.08], "#BDB3A2", "mat", undefined, M);
  bx(L, [0, 4.55, 0.08], [l, 0.16, 0.16], "#F4F0E6", "lisse", undefined, M);
  const n = Math.max(1, Math.round(l / 2.8));
  for (let k = 0; k < n; k++) {
    const x = -l / 2 + (k + 0.5) * (l / n);
    for (let y = 6.0; y < h - 1.2; y += 3.0) fenetre(L, tr(M, [x, y, 0]));
  }
}
/** Boutique au rez-de-chaussée (repère de l'immeuble) : vitrine de x0 à x1 (locaux), porte, enseigne en caisson, store rayé. */
function boutique(L: Liste, M: M4, x0: number, x1: number, ens: { nom: string; fond: string; encre: string; sous?: string } | null, o: { porte?: number; store?: [string, string]; vitre?: string; vitrine?: boolean } = {}): void {
  const l = x1 - x0;
  const cx = (x0 + x1) / 2;
  if (o.vitrine !== false) {
    bx(L, [cx, 1.95, 0.04], [l, 2.7, 0.08], "#3A4A5A", "lisse", undefined, M);
    pq(L, [cx, 1.95, 0.1], [l - 0.2, 2.5], texVitre(o.vitre ?? "#5E86A8"), { M, rug: 0.2 });
    pq(L, [cx, 1.95, 0.14], [l - 0.2, 2.5], texReflet(), { M, alpha: true, brut: 1.0 });
  }
  if (o.porte !== undefined) {
    bx(L, [o.porte, 1.5, 0.08], [1.3, 3.0, 0.1], "#2E3440", "lisse", undefined, M);
    bx(L, [o.porte, 1.55, 0.14], [1.0, 2.7, 0.04], "#6E9CC0", "lisse", undefined, M);
    bx(L, [o.porte + 0.36, 1.5, 0.2], [0.06, 0.3, 0.08], "#D8DCE2", "metal", undefined, M);
  }
  if (ens) {
    const w = Math.min(l + 0.6, 7.4);
    bx(L, [cx, 3.85, 0.22], [w, 0.95, 0.32], ens.fond, "lisse", undefined, M);
    pq(L, [cx, 3.85, 0.39], [w - 0.2, 0.85], texEnseigne(ens.nom, ens.fond, ens.encre, 1024, Math.round((1024 * 0.85) / (w - 0.2)), ens.sous), { M, rug: 0.5 });
  }
  if (o.store) {
    // store en pente (rayé), sous l'enseigne
    pq(L, [cx, 3.05, 0.75], [l + 0.4, 1.5], texStore(o.store[0], o.store[1]), { M, r: [-1.15, 0, 0], rug: 0.8 });
    bx(L, [cx, 2.78, 1.42], [l + 0.4, 0.22, 0.04], o.store[0], "mat", undefined, M);
  }
}
function arbre(L: Liste, M: M4, h = 1): void {
  bx(L, [0, 1.6 * h, 0], [0.4, 3.2 * h, 0.4], "#6A4426", "mat", undefined, M);
  const B: Array<[V3, number, string]> = [
    [[0, 4.1 * h, 0], 2.4, "#3F9A3E"],
    [[0.8, 3.7 * h, 0.4], 1.6, "#55B048"],
    [[-0.8, 3.8 * h, -0.3], 1.7, "#348A33"],
    [[0.1, 5.0 * h, -0.2], 1.5, "#55B048"],
  ];
  for (const [p, s, c] of B) bx(L, p, [s * h, s * h * 0.85, s * h], c, "mat", [0, p[0], 0], M);
  bx(L, [0, 0.01, 0], [1.3, 0.02, 1.3], "#6A5A44", "mat", undefined, M);
}
function lampadaire(L: Liste, M: M4): void {
  bx(L, [0, 0.15, 0], [0.36, 0.3, 0.36], "#2E4A3A", "metal", undefined, M);
  bx(L, [0, 2.7, 0], [0.16, 5.4, 0.16], "#2E4A3A", "metal", undefined, M);
  bx(L, [0, 5.35, 0.45], [0.12, 0.12, 1.0], "#2E4A3A", "metal", undefined, M);
  bx(L, [0, 5.15, 0.9], [0.5, 0.3, 0.5], "#2E4A3A", "metal", undefined, M);
  bx(L, [0, 4.96, 0.9], [0.36, 0.1, 0.36], "#FFF4C8", "lisse", undefined, M);
}
function banc(L: Liste, M: M4): void {
  bx(L, [0, 0.56, 0], [2.8, 0.12, 0.9], "#C8642A", "lisse", undefined, M);
  bx(L, [0, 1.1, -0.42], [2.8, 0.6, 0.1], "#C8642A", "lisse", [-0.12, 0, 0], M);
  for (const x of [-1.2, 1.2]) {
    bx(L, [x, 0.25, 0], [0.12, 0.5, 0.8], "#2E3440", "metal", undefined, M);
    bx(L, [x, 0.8, -0.4], [0.1, 0.6, 0.1], "#2E3440", "metal", undefined, M);
  }
}
/** Panneau inventé (repère : sol, face vers +z). */
function panneauParole(L: Liste, M: M4, l1: string, l2: string): void {
  bx(L, [0, 1.4, -0.06], [0.12, 2.8, 0.12], "#9AA0AA", "metal", undefined, M);
  bx(L, [0, 2.95, -0.1], [1.96, 1.08, 0.05], "#C8CCD2", "metal", undefined, M);
  pq(L, [0, 2.95, -0.07], [1.92, 1.05], texPanneau(l1, l2, "#FFFFFF", "#1F5FC8", "#1A1F3A"), { M, rug: 0.5 });
}
function table(L: Liste, M: M4): void {
  bx(L, [0, 1.0, 0], [1.1, 0.07, 1.1], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, 0.5, 0], [0.1, 1.0, 0.1], "#2E3440", "metal", undefined, M);
  bx(L, [0, 0.03, 0], [0.6, 0.06, 0.6], "#2E3440", "metal", undefined, M);
}
function chaise(L: Liste, M: M4): void {
  bx(L, [0, 0.6, 0], [0.62, 0.06, 0.6], "#C83A3A", "lisse", undefined, M);
  bx(L, [0, 0.98, -0.28], [0.62, 0.62, 0.05], "#C83A3A", "lisse", undefined, M);
  for (const [x, z] of [[-0.26, -0.25], [0.26, -0.25], [-0.26, 0.25], [0.26, 0.25]]) bx(L, [x, 0.3, z], [0.05, 0.6, 0.05], "#2E3440", "metal", undefined, M);
}
function ciel(L: Liste, r: number, w = 300): void {
  pq(L, [0, 22, -r], [w, 100], texCiel(), { brut: 1.0 });
  pq(L, [0, 22, r], [w, 100], texCiel(), { brut: 1.0, r: [0, PI, 0] });
  pq(L, [r, 22, 0], [w, 100], texCiel(), { brut: 1.0, r: [0, -PI / 2, 0] });
  pq(L, [-r, 22, 0], [w, 100], texCiel(), { brut: 1.0, r: [0, PI / 2, 0] });
}

// ================================================================== La rue
function rue(L: Liste): void {
  const X0 = -70;
  const X1 = 70;
  // sol, chaussée, trottoirs, bordures, passage piéton
  bx(L, [0, -0.6, 0], [200, 0.2, 200], "#7A8A6A", "mat");
  bx(L, [0, Y_ROUTE - 0.25, 0], [X1 - X0, 0.5, RUE.BS - RUE.BN], ASPHALTE, "mat");
  for (const [z0, z1] of [[-30, RUE.BN], [RUE.BS, 30]]) {
    bx(L, [0, -0.25, (z0 + z1) / 2], [X1 - X0, 0.5, z1 - z0], TROTTOIR, "mat");
    for (let x = X0; x < X1; x += 1.6) bx(L, [x + 0.8, 0.003, (z0 + z1) / 2], [0.03, 0.01, z1 - z0], "#C0BAAE", "mat");
  }
  for (const z of [RUE.BN, RUE.BS]) bx(L, [0, -0.08, z], [X1 - X0, 0.2, 0.3], BORDURE, "lisse");
  for (let x = X0 + 2; x < X1 - 2; x += 5) bx(L, [x, Y_ROUTE + 0.01, 0], [2.4, 0.02, 0.2], "#F4F4F0", "mat");
  for (let z = RUE.BN + 0.6; z < RUE.BS - 0.4; z += 1.0) bx(L, [-36, Y_ROUTE + 0.012, z], [3.0, 0.02, 0.5], "#F4F4F0", "mat");

  // ---- façades nord (nu à z = FN), d'ouest en est
  const N = (x: number) => tr(null, [x, 0, RUE.FN]);
  const larg = (a: [number, number]) => a[1] - a[0];
  const mil = (a: [number, number]) => (a[0] + a[1]) / 2;
  // la POLICE DE LA PAROLE (bâtiment blanc et bleu, inventé, sans insigne)
  {
    const M = N(mil(POSTE));
    const l = larg(POSTE);
    immeuble(L, M, l, 12, "#EEF1F6");
    bx(L, [0, 0.9, 0.06], [l, 1.8, 0.1], "#1F3F8A", "lisse", undefined, M);
    boutique(L, M, -l / 2 + 0.6, -1.4, null, { vitre: "#4E6E98" });
    boutique(L, M, 1.6, l / 2 - 0.6, null, { vitre: "#4E6E98" });
    bx(L, [0.1, 1.6, 0.08], [2.0, 3.2, 0.1], "#1F3F8A", "lisse", undefined, M);
    bx(L, [0.1, 1.55, 0.14], [1.6, 2.9, 0.04], "#2E3440", "lisse", undefined, M);
    bx(L, [0, 4.0, 0.25], [7.0, 1.0, 0.35], "#1F3F8A", "lisse", undefined, M);
    pq(L, [0, 4.0, 0.43], [6.8, 0.9 * 1.0], texPoste(), { M, rug: 0.5 });
    // marches
    bx(L, [0.1, 0.06, 0.6], [3.0, 0.12, 1.2], "#E8E2D6", "mat", undefined, M);
  }
  // FLEURISTE
  {
    const M = N(mil(FLEURISTE));
    const l = larg(FLEURISTE);
    immeuble(L, M, l, 13, FACADES[2]);
    boutique(L, M, -l / 2 + 0.5, 1.2, { nom: "FLEURISTE", fond: "#E86A8A", encre: "#FFFFFF" }, { porte: 2.4, store: ["#E86A8A", "#FFFFFF"], vitre: "#6AA87A" });
    // étals de fleurs sur le trottoir
    const FL = ["#E23A6A", "#FFD21F", "#F28AB8", "#FF7A1A", "#B84AC8", "#FFFFFF"];
    for (let i = 0; i < 3; i++) {
      const x = FLEURISTE[0] + 1.4 + i * 1.5;
      bx(L, [x, 0.35, RUE.FN + 1.0], [1.2, 0.7, 0.8], "#A86A3A", "mat");
      for (let j = 0; j < 8; j++) {
        const a = alea(i * 17 + j);
        bx(L, [x - 0.45 + (j % 4) * 0.3, 0.82 + 0.06 * a, RUE.FN + 0.8 + Math.floor(j / 4) * 0.35], [0.22, 0.22, 0.22], FL[(i * 3 + j) % FL.length], "mat", [0, a, 0]);
      }
    }
  }
  // BOULANGERIE : la grande vitrine (pains), la porte
  {
    const M = N(mil(BOULANGERIE));
    const l = larg(BOULANGERIE);
    const c = mil(BOULANGERIE);
    immeuble(L, M, l, 12, FACADES[4]);
    bx(L, [(VITRINE.x0 + VITRINE.x1) / 2 - c, 2.1, 0.04], [VITRINE.x1 - VITRINE.x0 + 0.3, VITRINE.y1 - VITRINE.y0 + 0.3, 0.08], "#8A4A1A", "lisse", undefined, M);
    pq(L, [(VITRINE.x0 + VITRINE.x1) / 2 - c, (VITRINE.y0 + VITRINE.y1) / 2, 0.1], [VITRINE.x1 - VITRINE.x0, VITRINE.y1 - VITRINE.y0], texVitrinePain(), { M, rug: 0.4 });
    pq(L, [(VITRINE.x0 + VITRINE.x1) / 2 - c, (VITRINE.y0 + VITRINE.y1) / 2, 0.13], [VITRINE.x1 - VITRINE.x0, VITRINE.y1 - VITRINE.y0], texReflet(), { M, alpha: true, brut: 1.0 });
    boutique(L, M, -l / 2 + 0.4, l / 2 - 0.4, { nom: "BOULANGERIE", fond: "#F8E8C8", encre: "#8A4A1A" }, { porte: 2.6, vitrine: false });
  }
  // CAFÉ : store rayé, terrasse, ardoise
  {
    const M = N(mil(CAFE));
    const l = larg(CAFE);
    immeuble(L, M, l, 11, FACADES[1]);
    boutique(L, M, -l / 2 + 0.6, l / 2 - 0.6, { nom: "CAFÉ DU COIN", fond: "#2A6A4A", encre: "#FFFFFF" }, { porte: -1.0, store: ["#D7262E", "#FFFFFF"], vitre: "#5A7A6A" });
    for (const tb of TABLES) {
      table(L, tr(null, tb));
      chaise(L, tr(null, [tb[0] - 0.85, 0, tb[2]], [0, PI / 2, 0]));
      chaise(L, tr(null, [tb[0] + 0.3, 0, tb[2] + 1.05], [0, PI - 0.5, 0]));
    }
    // ardoise sur pied (chevalet)
    const A = tr(null, [CAFE[0] + 0.9, 0, RUE.FN + 1.7], [0, 0.35, 0]);
    bx(L, [0, 0.75, -0.05], [0.9, 1.5, 0.06], "#6A4426", "mat", [-0.12, 0, 0], A);
    pq(L, [0, 0.8, 0.0], [0.76, 1.06], texArdoise(), { M: tr(A, [0, 0, 0], [-0.12, 0, 0]), rug: 0.9 });
    // la plaque de rue
    bx(L, [PLAQUE_RUE[0], PLAQUE_RUE[1], RUE.FN + 0.05], [1.46, 0.5, 0.08], "#E8ECF4", "lisse");
    pq(L, [PLAQUE_RUE[0], PLAQUE_RUE[1], RUE.FN + 0.1], [1.4, 0.466], texPlaqueRue(), { rug: 0.4 });
  }
  // PRESSING
  {
    const M = N(mil(PRESSING));
    const l = larg(PRESSING);
    immeuble(L, M, l, 14, FACADES[3]);
    boutique(L, M, -l / 2 + 0.5, l / 2 - 1.8, { nom: "PRESSING", fond: "#1F5FC8", encre: "#FFFFFF" }, { porte: l / 2 - 1.0, store: ["#1F5FC8", "#FFFFFF"] });
  }
  // voisins (ouest et est)
  for (const [x, l, h, c] of [[-38.5, 15, 13, 5], [-53, 14, 12, 0], [25, 14, 12, 6], [39, 14, 13, 7], [53, 14, 11, 2]] as Array<[number, number, number, number]>) {
    const M = N(x);
    immeuble(L, M, l, h, FACADES[c]);
    boutique(L, M, -l / 2 + 0.6, l / 2 - 2.2, null, { porte: l / 2 - 1.3 });
  }
  // ---- façades sud (face à la rue)
  const SUD: Array<[number, number, number, number, string | null, string]> = [
    [-46, 14, 12, 3, null, ""],
    [-32, 14, 13, 6, "LIBRAIRIE", "#6A3A8A"],
    [-18, 14, 11, 0, "PRIMEUR", "#3FA85C"],
    [-4, 14, 14, 5, null, ""],
    [10, 14, 12, 7, "COIFFURE", "#E84A8A"],
    [24, 14, 13, 1, null, ""],
    [38, 14, 12, 4, "QUINCAILLERIE", "#C86A1A"],
  ];
  for (const [x, l, h, c, nom, fond] of SUD) {
    const M = tr(null, [x, 0, RUE.FS], [0, PI, 0]);
    immeuble(L, M, l, h, FACADES[c]);
    boutique(L, M, -l / 2 + 0.6, l / 2 - 2.2, nom ? { nom, fond, encre: "#FFFFFF" } : null, { porte: l / 2 - 1.3 });
  }

  // ---- mobilier
  panneauParole(L, tr(null, PANNEAU, [0, 0.12, 0]), "PERMIS DE PARLER", "OBLIGATOIRE");
  panneauParole(L, tr(null, [14.2, 0, -8.4], [0, -0.1, 0]), "ZONE DE PAROLE", "CONTRÔLÉE");
  panneauParole(L, tr(null, [-12.0, 0, 8.4], [0, PI, 0]), "PERMIS DE PARLER", "OBLIGATOIRE");
  banc(L, tr(null, BANC_MAMIE));
  banc(L, tr(null, BANC_FIN));
  for (const x of LAMPADAIRES) lampadaire(L, tr(null, [x, 0, RUE.BN - 0.6]));
  for (const x of [-22, -4, 20, 30]) lampadaire(L, tr(null, [x, 0, RUE.BS + 0.6], [0, PI, 0]));
  for (const x of ARBRES_RUE) arbre(L, tr(null, [x, 0, -4.7]), 1);
  for (const x of [-30, -15.5, 24, 34]) arbre(L, tr(null, [x, 0, 4.9]), 1);
  // l'affiche de la loi (panneau d'affichage municipal, deux pieds verts)
  {
    const M = tr(null, AFFICHE, [0, -0.2, 0]);
    for (const x of [-0.95, 0.95]) bx(L, [x, 1.4, 0], [0.12, 2.8, 0.12], "#2E6A4A", "metal", undefined, M);
    bx(L, [0, 2.25, -0.04], [1.86, 2.36, 0.08], "#2E6A4A", "lisse", undefined, M);
    bx(L, [0, 3.5, 0.0], [2.1, 0.14, 0.3], "#2E6A4A", "lisse", undefined, M);
    pq(L, [0, 2.25, 0.01], [1.68, 2.24], texAffiche(), { M, rug: 0.5 });
  }
  // l'arbre en bac (son feuillage est dans les accessoires : il le perd à l'éternuement)
  bx(L, [ARBRE_BAC[0], 0.4, ARBRE_BAC[2]], [1.0, 0.8, 1.0], "#8A5A3A", "lisse");
  bx(L, [ARBRE_BAC[0], 0.81, ARBRE_BAC[2]], [0.86, 0.04, 0.86], "#4A3A2A", "mat");
  bx(L, [ARBRE_BAC[0], 1.5, ARBRE_BAC[2]], [0.16, 1.4, 0.16], "#6A4426", "mat");
  bx(L, [ARBRE_BAC[0] + 0.25, 2.1, ARBRE_BAC[2]], [0.5, 0.08, 0.08], "#6A4426", "mat", [0, 0, 0.6]);
  bx(L, [ARBRE_BAC[0] - 0.22, 2.2, ARBRE_BAC[2]], [0.45, 0.08, 0.08], "#6A4426", "mat", [0, 0, -0.7]);
  // la voiture garée (bleu canard), le long du trottoir nord
  {
    const M = tr(null, [VOITURE[0], Y_ROUTE, VOITURE[2]]);
    bx(L, [0, 0.75, 0], [4.2, 0.9, 1.96], "#2AA6A0", "lisse", undefined, M);
    bx(L, [-0.2, 1.5, 0], [2.4, 0.66, 1.8], "#2AA6A0", "lisse", undefined, M);
    bx(L, [-0.2, 1.5, 0], [2.3, 0.54, 1.84], "#3A4E62", "lisse", undefined, M);
    bx(L, [-0.2, 1.88, 0], [2.3, 0.1, 1.7], "#2AA6A0", "lisse", undefined, M);
    for (const x of [-1.35, 1.35]) for (const z of [-0.92, 0.92]) bx(L, [x, 0.36, z], [0.72, 0.72, 0.3], "#1E1E22", "mat", undefined, M);
    bx(L, [2.11, 0.8, 0.62], [0.04, 0.2, 0.36], "#FFF4C8", "lum", undefined, M, 0.4);
    bx(L, [2.11, 0.8, -0.62], [0.04, 0.2, 0.36], "#FFF4C8", "lum", undefined, M, 0.4);
  }
  // le gros nuage (blocs blancs) tout au bout de la rue, côté ouest, face à la rue (+z local = +x monde)
  const Mn = tr(null, NUAGE, [0, PI / 2, 0], 1.6);
  for (const [p, s] of [
    [[0, 0, 0], [7, 2.8, 3]],
    [[-3.2, -0.4, 0.4], [3.6, 2.0, 2.6]],
    [[3.4, -0.3, 0.2], [3.8, 2.2, 2.8]],
    [[0.6, 1.5, -0.3], [4.0, 2.0, 2.6]],
  ] as Array<[V3, V3]>)
    bx(L, p, s, "#FFFFFF", "lum", undefined, Mn, 0.55);
  ciel(L, 90);
}

const memo = new WeakMap<Ev, Liste>();
export function decor(d: DonneesB): Liste {
  let L = memo.get(d.e);
  if (!L) {
    L = liste();
    rue(L);
    memo.set(d.e, L);
  }
  return L;
}

// ================================================================== Les contraventions
/** Repère de l'hôte d'une contravention (et facteur d'échelle à compenser), ou null s'il n'est pas là. */
function hote(d: DonneesB, c: Contra, T: number): { M: M4; ech: number } | null {
  const h = c.sur;
  if (h.k === "monde") return { M: tr(null, h.p, h.r ?? [0, 0, 0]), ech: 1 };
  if (h.k === "pigeon") {
    const g = pigeon(d, T);
    return g ? { M: repTicketPigeon(g), ech: 1 } : null;
  }
  const a = acteur(d, T, h.act);
  if (!a) return null;
  const ech = a.ech ?? 1;
  if (h.k === "os") return { M: tr(squeletteA(a)[h.os], h.p, h.r ?? [0, 0, 0]), ech };
  return { M: tr(mainA(a, h.cote), h.p, h.r ?? [0, 0, 0]), ech };
}
const posM = (M: M4): V3 => pt(M, [0, 0, 0]);
/** Main droite du verbalisateur (monde) à l'instant T. */
function mainDe(d: DonneesB, qui: string, T: number): V3 {
  const a = acteur(d, T, qui);
  if (!a) {
    const P = posPolicier(d.e, T).p;
    return [P[0], 2.0, P[2]];
  }
  return pt(mainA(a, "d"), [0, -0.15, 0.12]);
}
const UN = new THREE.Vector3(1, 1, 1);
/** Orientation (sans échelle) d'un repère. */
function orient(M: M4): THREE.Quaternion {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  M.decompose(p, q, s);
  return q;
}
/** Repère de vol : position `p`, orientation interpolée de `q0` à `q1` (avec vrilles au milieu du vol). */
function repVol(p: V3, q0: THREE.Quaternion, q1: THREE.Quaternion, k: number, i: number): M4 {
  const q = q0.clone().slerp(q1, k);
  const v = k * (1 - k) * 4;
  const spin = new THREE.Quaternion().setFromEuler(new THREE.Euler(v * (2.5 + 2 * alea(i)), v * (3 + alea(i + 1)), v * 1.5));
  q.multiply(spin);
  return new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), q, UN);
}
/** Vol d'un papier de `p0` à `p1` (arc), avec vrilles ; k ∈ [0, 1]. */
function vol(p0: V3, p1: V3, k: number, h: number, i: number): { p: V3; r: V3 } {
  return {
    p: [mel(p0[0], p1[0], k), mel(p0[1], p1[1], k) + 4 * k * (1 - k) * h, mel(p0[2], p1[2], k)],
    r: [k * (5 + 3 * alea(i)) * (1 - k), k * (7 + 2 * alea(i + 1)) * (1 - k), k * 3 * (1 - k)],
  };
}
function contraventionsA(L: Liste, d: DonneesB, T: number): void {
  const liste_ = contraventions(d.e);
  liste_.forEach((c, i) => {
    if (T < c.dechire) return;
    if (c.jusqua !== undefined && T >= c.jusqua) return;
    if (T < c.colle) {
      // en vol : de la main du verbalisateur à l'hôte
      const p0 = mainDe(d, c.de, c.dechire);
      const H1 = hote(d, c, c.colle);
      if (!H1) return;
      const p1 = posM(H1.M);
      const k = Math.min(1, (T - c.dechire) / Math.max(0.05, c.colle - c.dechire));
      const dist = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]);
      const v = vol(p0, p1, k, Math.min(4.5, 0.25 + dist * 0.28), i * 7);
      const tireur = acteur(d, c.dechire, c.de);
      const q0 = tireur ? orient(mainA(tireur, "d")) : orient(H1.M);
      const lv = mel(Math.min(c.l, 0.66), c.l, k * k);
      ticket(L, tr(repVol(v.p, q0, orient(H1.M), lisse(k), i * 7), [0, 0, 0], undefined, 1 + 0.2 * Math.sin(k * PI)), c.montant, c.motif, lv);
      return;
    }
    const H = hote(d, c, T);
    if (!H) return;
    const s = 1 + 0.32 * Math.max(0, sursaut(T, c.colle, 20, 0.09));
    ticket(L, tr(H.M, [0, 0, 0], undefined, s / H.ech), c.montant, c.motif, c.l);
  });
}

// ================================================================== Papiers : vitrine criblée, tempête, pluie finale
type Papier = { t0: number; p0: V3; v: V3; ry: number; motif: string; montant: string; l: number };
const MOTIFS = ["EXISTENCE BRUYANTE", "RESPIRATION BAVARDE", "OMBRE NON DÉCLARÉE", "TROTTOIR BAVARD", "REGARD TROP FORT", "SOURIRE SANS PERMIS"];
const memoV = new WeakMap<Ev, Array<{ t0: number; t1: number; p: V3; r: number }>>();
/** Vitrine de la boulangerie : une rafale de contraventions entre « publicité » et la fin de la scène. */
function vitrineTickets(e: Ev) {
  let l = memoV.get(e);
  if (l) return l;
  l = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t0 = e.pub + 0.2 + (i / n) * Math.max(0.6, e.fin3 - e.pub - 0.3);
    const x = mel(VITRINE.x0 + 0.35, VITRINE.x1 - 0.35, alea(i * 3.7 + 1));
    const y = mel(VITRINE.y0 + 0.3, VITRINE.y1 - 0.3, alea(i * 5.1 + 2));
    l.push({ t0, t1: t0 + 0.22, p: [x, y, VITRINE.z + 0.16 + i * 0.004], r: (alea(i * 2.3) - 0.5) * 0.7 });
  }
  memoV.set(e, l);
  return l;
}
const memoT = new WeakMap<Ev, Papier[]>();
/** La tempête (S8) : il tourne sur lui-même et lance des papiers dans toutes les directions ; ils retombent et RESTENT. */
function tempete(d: DonneesB): Papier[] {
  const e = d.e;
  let l = memoT.get(e);
  if (l) return l;
  l = [];
  const n = 34;
  const t1 = Math.max(e.tout + 1.5, e.fin7 - 0.3);
  for (let i = 0; i < n; i++) {
    const t0 = e.tout + (i / n) * (t1 - e.tout);
    const P = posPolicier(e, t0).p;
    const a = alea(i * 4.3 + 0.7) * 2 * PI;
    const sp = 4.5 + 4 * alea(i * 1.9 + 3);
    l.push({ t0, p0: [P[0], 2.1, P[2]], v: [Math.sin(a) * sp, 3.5 + 3 * alea(i * 2.9), Math.cos(a) * sp], ry: a, motif: MOTIFS[i % MOTIFS.length], montant: "VERBALISÉ", l: 0.46 });
  }
  memoT.set(e, l);
  return l;
}
const memoP = new WeakMap<Ev, Papier[]>();
/** La pluie de papiers finale (S10) : ils tombent du ciel sur toute la rue. */
function pluie(d: DonneesB): Papier[] {
  const e = d.e;
  let l = memoP.get(e);
  if (l) return l;
  l = [];
  const n = 110;
  for (let i = 0; i < n; i++) {
    const t0 = e.hier - 0.3 + 2.4 * alea(i * 3.3 + 9);
    const x = mel(-14, 16, alea(i * 7.7 + 1));
    const z = mel(-11.2, 5.5, alea(i * 5.3 + 2));
    l.push({ t0, p0: [x, 9 + 4 * alea(i), z], v: [0, 0, 0], ry: alea(i * 1.3) * 2 * PI, motif: MOTIFS[(i + 2) % MOTIFS.length], montant: "VERBALISÉ", l: 0.5 });
  }
  memoP.set(e, l);
  return l;
}
/** Position d'un papier (vol balistique puis chute en feuille morte), posé à plat au sol ensuite. */
function papier(L: Liste, q: Papier, T: number, i: number, chute = 1.7): void {
  const u = T - q.t0;
  if (u < 0) return;
  const g = 9;
  const ta = q.v[1] / g;
  const hx = 0.7 * (1 - Math.exp(-u / 0.7));
  let x = q.p0[0] + q.v[0] * hx;
  let z = q.p0[2] + q.v[2] * hx;
  z = Math.max(RUE.FN + 0.3, Math.min(RUE.FS - 0.3, z));
  const yA = q.p0[1] + q.v[1] * ta - 0.5 * g * ta * ta;
  let y = u < ta ? q.p0[1] + q.v[1] * u - 0.5 * g * u * u : yA - chute * (u - ta);
  const sol = solA(z) + 0.012 + (i % 7) * 0.0015;
  if (y <= sol) {
    ticket(L, tr(null, [x, sol, z], [-PI / 2, 0, q.ry], 1), q.montant, q.motif, q.l);
    return;
  }
  const bal = Math.sin(u * 5 + i) * 0.35;
  x += bal;
  ticket(L, tr(null, [x, y, z], [Math.sin(u * 6 + i) * 1.1, q.ry + u * 3, Math.cos(u * 4.5 + i) * 0.8]), q.montant, q.motif, q.l);
}
function papiers(L: Liste, d: DonneesB, T: number): void {
  const e = d.e;
  // la vitrine criblée (S4 → fin)
  for (const [i, v] of vitrineTickets(e).entries()) {
    if (T < v.t0) continue;
    if (T < v.t1) {
      const p0 = mainDe(d, "policier", v.t0);
      const w = vol(p0, v.p, (T - v.t0) / (v.t1 - v.t0), 0.4, i * 3);
      ticket(L, tr(null, w.p, w.r), "900 €", "PUBLICITÉ ORALE", 0.5);
    } else ticket(L, tr(null, v.p, [0, 0, v.r], 1 + 0.3 * Math.max(0, sursaut(T, v.t1, 20, 0.08))), "900 €", "PUBLICITÉ ORALE", 0.5);
  }
  tempete(d).forEach((q, i) => papier(L, q, T, i));
  pluie(d).forEach((q, i) => papier(L, q, T, i + 40, 2.4));
}

// ================================================================== L'arbre en bac (il perd ses feuilles à l'éternuement)
function arbreBac(L: Liste, d: DonneesB, T: number): void {
  const e = d.e;
  const k = k01(T, e.atchoum - 0.02, e.atchoum + 0.25);
  const c: V3 = [ARBRE_BAC[0], 2.5, ARBRE_BAC[2]];
  // feuillage : il fond d'un coup
  const s = 1 - 0.85 * k;
  if (s > 0.16) {
    bx(L, c, [1.5 * s, 1.2 * s, 1.5 * s], "#4FAF44", "mat", [0, 0.3, 0]);
    bx(L, [c[0] + 0.4 * s, c[1] + 0.45 * s, c[2]], [0.9 * s, 0.8 * s, 0.9 * s], "#3F9A3E", "mat", [0, 0.7, 0]);
  }
  if (T < e.atchoum - 0.02) return;
  // les feuilles s'envolent vers l'est (souffle) puis retombent
  for (let i = 0; i < 26; i++) {
    const u = T - e.atchoum - 0.02 * (i % 5);
    if (u < 0) continue;
    const a = alea(i * 3.1);
    const b = alea(i * 5.7 + 1);
    const x = c[0] + (0.6 + 2.6 * a) * (1 - Math.exp(-u / 0.5)) + Math.sin(u * 4 + i) * 0.25;
    const z = c[2] + (b - 0.3) * 2.2 * (1 - Math.exp(-u / 0.5));
    const y = Math.max(0.03, c[1] + (b - 0.5) * 0.8 + 1.2 * u * Math.exp(-u / 0.25) - 0.9 * u);
    const r: V3 = y > 0.05 ? [u * 5 + i, u * 3, u * 4] : [0, i, 0];
    bx(L, [x, y, z], [0.16, 0.03, 0.12], i % 3 ? "#4FAF44" : "#7AC84A", "mat", r);
  }
}

// ================================================================== Tous les accessoires
export function accessoires(d: DonneesB, T: number, acts: Act[]): Liste {
  const L = liste();
  const e = d.e;
  void acts;
  void sceneA;
  arbreBac(L, d, T);
  const g = pigeon(d, T);
  if (g) figurePigeon(L, g);
  contraventionsA(L, d, T);
  papiers(L, d, T);
  void e;
  return L;
}
