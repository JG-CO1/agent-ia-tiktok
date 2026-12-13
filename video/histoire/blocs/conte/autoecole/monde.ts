/**
 * « L'auto-école de l'enfer » (humour) — les décors (listes de boîtes et de plaques) et leurs accessoires animés, en PLEIN JOUR, couleurs vives :
 *   0 la rue de l'AUTO-ÉCOLE DU ROND-POINT (vitrine orange, enseigne, TABLEAU D'HONNEUR barré de rouge derrière la vitre, immeubles colorés) ;
 *   1 le PARKING (marquages blancs, rangées de cônes, poubelles, lampadaires, panneau P) ;
 *   2 la rue du CRÉNEAU (trottoir surélevé, façades, voitures garées) ;
 *   3 le grand ROND-POINT (anneau, îlot fleuri, RADAR sur poteau au centre, banc de la mamie, panneaux de sens giratoire) ;
 *   4 l'AVENUE (piste de slalom en cônes, platanes, immeubles, le CENTRE D'EXAMEN au bout).
 * Accessoires animés : les voitures, les poubelles fauchées, la peau de banane, le cône qui s'envole, la tête du radar, le frein à main,
 * la planchette qui s'envole, la boîte à gants qui déborde, la feuille d'examen tamponnée.
 */
import { CONES_X, CONE_VOL, CONE_Z, CRENEAU, ECOLE, FEUILLE, L as Lx, LIEUX, ROND, autoEcole, autresAutos, avenue, bacs, banane, coneVolant, repereAuto, sceneA, surAuto, type Act, type DonneesB, type Ev } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { contenuGants, feuilleExamen, figureAuto, figureBac, figureCone, freinMain, mainA, peauBanane, planchette, tamponObj } from "./persos";
import { PI, alea, k01, mel, pt, tr, type M4, type V3 } from "./poses";
import { texCiel, texEnseigne, texEnseigneEcole, texPancarte, texPanneauRoute, texRadar, texReflet, texTableau, texVitre } from "./toile";

const FACADES = ["#F2C14E", "#7EC8E3", "#F28A8A", "#9BD37A", "#F4E3C1", "#C9A7E8", "#FFB46B", "#E8E1D4"];
const ASPHALTE = "#5A5E66";
const TROTTOIR = "#C9C4BA";
const HERBE = "#6DBE45";

// ================================================================== Briques
/** Chaussée (rectangle x0..x1 × z0..z1) avec, si `axe`, une ligne blanche discontinue au milieu (axe x). */
function chaussee(L: Liste, lieu: number, x0: number, x1: number, z0: number, z1: number, axe = true): void {
  bx(L, Lx(lieu, (x0 + x1) / 2, -0.1, (z0 + z1) / 2), [x1 - x0, 0.2, z1 - z0], ASPHALTE, "mat");
  if (axe) for (let x = x0 + 1; x < x1 - 2; x += 4) bx(L, Lx(lieu, x + 1, 0.01, (z0 + z1) / 2), [2, 0.02, 0.22], "#F4F4F0", "mat");
}
/** Trottoir surélevé (0,2) avec bordure. */
function trottoir(L: Liste, lieu: number, x0: number, x1: number, z0: number, z1: number): void {
  bx(L, Lx(lieu, (x0 + x1) / 2, 0.0, (z0 + z1) / 2), [x1 - x0, 0.4, z1 - z0], TROTTOIR, "mat");
  for (let x = x0; x < x1 - 0.1; x += 2) bx(L, Lx(lieu, x + 1, 0.205, (z0 + z1) / 2), [0.04, 0.01, z1 - z0 - 0.1], "#B4AEA2", "mat");
}
/** Fenêtre (repère : centre, face vers +z local). */
function fenetre(L: Liste, M: M4, l = 1.2, h = 1.5): void {
  bx(L, [0, 0, 0.03], [l + 0.18, h + 0.18, 0.06], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, 0, 0.06], [l, h, 0.04], "#6E9CC0", "lisse", undefined, M);
  bx(L, [0, 0, 0.09], [0.06, h, 0.03], "#F4F0E6", "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.1, 0.14], [l + 0.3, 0.08, 0.24], "#F4F0E6", "lisse", undefined, M);
}
/** Immeuble (repère : milieu du pied de façade, face vers +z local) ; `enseigne` au rez-de-chaussée. */
function immeuble(L: Liste, M: M4, l: number, h: number, couleur: string, enseigne?: [string, string, string]): void {
  bx(L, [0, h / 2, -3], [l, h, 6], couleur, "mat", undefined, M);
  bx(L, [0, h + 0.15, -2.9], [l + 0.3, 0.3, 6.2], "#E8E2D6", "lisse", undefined, M);
  bx(L, [0, 0.5, 0.04], [l, 1.0, 0.08], "#BDB3A2", "mat", undefined, M);
  const n = Math.max(1, Math.round(l / 2.8));
  for (let k = 0; k < n; k++) {
    const x = -l / 2 + (k + 0.5) * (l / n);
    for (let y = 5.4; y < h - 1.2; y += 3.0) fenetre(L, tr(M, [x, y, 0]));
  }
  if (enseigne) {
    // vitrine + enseigne
    bx(L, [0, 1.9, 0.05], [l - 1.2, 2.4, 0.06], "#3A4A5A", "lisse", undefined, M);
    pq(L, [0, 1.9, 0.1], [l - 1.2, 2.4], texVitre("#5E86A8"), { M, rug: 0.2 });
    bx(L, [0, 3.65, 0.25], [l - 0.6, 0.9, 0.3], enseigne[1], "lisse", undefined, M);
    pq(L, [0, 3.65, 0.41], [l - 0.8, 0.8], texEnseigne(enseigne[0], enseigne[1], enseigne[2], 1024, Math.round((1024 * 0.8) / (l - 0.8))), { M, rug: 0.5 });
  }
}
/** Arbre en blocs (repère : sol). */
function arbre(L: Liste, M: M4, h = 1): void {
  bx(L, [0, 1.4 * h, 0], [0.42, 2.8 * h, 0.42], "#6A4426", "mat", undefined, M);
  const B: Array<[V3, number, string]> = [
    [[0, 3.6 * h, 0], 2.4, "#3F9A3E"],
    [[0.8, 3.1 * h, 0.4], 1.6, "#55B048"],
    [[-0.8, 3.2 * h, -0.3], 1.7, "#348A33"],
    [[0.1, 4.5 * h, -0.2], 1.5, "#55B048"],
  ];
  for (const [p, s, c] of B) bx(L, p, [s * h, s * h * 0.85, s * h], c, "mat", [0, p[0], 0], M);
}
/** Lampadaire (repère : sol). */
function lampadaire(L: Liste, M: M4): void {
  bx(L, [0, 0.15, 0], [0.36, 0.3, 0.36], "#3A3E46", "metal", undefined, M);
  bx(L, [0, 2.6, 0], [0.14, 5.2, 0.14], "#3A3E46", "metal", undefined, M);
  bx(L, [0, 5.15, 0.5], [0.12, 0.12, 1.1], "#3A3E46", "metal", undefined, M);
  bx(L, [0, 5.0, 1.0], [0.5, 0.18, 0.7], "#E8E8E0", "lisse", undefined, M);
}
/** Panneau de signalisation générique (repère : sol, face vers +z). */
function panneau(L: Liste, M: M4, type: "cedez" | "giratoire" | "parking" | "stop", h = 2.6): void {
  bx(L, [0, h / 2, -0.06], [0.1, h, 0.1], "#9AA0AA", "metal", undefined, M);
  bx(L, [0, h + 0.2, -0.12], [0.9, 0.9, 0.04], "#C8CCD2", "metal", undefined, M);
  pq(L, [0, h + 0.2, -0.09], [1.0, 1.0], texPanneauRoute(type), { M, alpha: true, rug: 0.5 });
}
/** Ciel : grands panneaux peints autour d'un décor. */
function ciel(L: Liste, o: V3, r: number, w = 260): void {
  pq(L, [o[0], 22, o[2] - r], [w, 100], texCiel(), { brut: 1.0 });
  pq(L, [o[0], 22, o[2] + r], [w, 100], texCiel(), { brut: 1.0, r: [0, PI, 0] });
  pq(L, [o[0] + r, 22, o[2]], [w, 100], texCiel(), { brut: 1.0, r: [0, -PI / 2, 0] });
  pq(L, [o[0] - r, 22, o[2]], [w, 100], texCiel(), { brut: 1.0, r: [0, PI / 2, 0] });
}
/** Sol d'herbe sous un décor. */
function sol(L: Liste, lieu: number, r: number): void {
  bx(L, Lx(lieu, 0, -0.35, 0), [2 * r, 0.3, 2 * r], HERBE, "mat");
}
/** Rangée de bornes (petits potelets). */
function potelets(L: Liste, lieu: number, x0: number, x1: number, z: number, pas = 2.5): void {
  for (let x = x0; x <= x1; x += pas) bx(L, Lx(lieu, x, 0.75, z), [0.18, 1.1, 0.18], "#3A3E46", "metal");
}

// ================================================================== 0 — La rue de l'auto-école
function rueEcole(L: Liste): void {
  const o = LIEUX[0];
  sol(L, 0, 70);
  chaussee(L, 0, -60, 60, ECOLE.trottoir, 6.0);
  trottoir(L, 0, -60, 60, ECOLE.z - 4, ECOLE.trottoir);
  trottoir(L, 0, -60, 60, 6.0, 13.0);
  // l'auto-école : façade orange, enseigne, vitrine (le tableau d'honneur derrière la vitre), porte vitrée
  const Z = ECOLE.z;
  bx(L, Lx(0, 0, 5.0, Z - 3.2), [16, 10, 6.4], "#FFE2C2", "mat");
  bx(L, Lx(0, 0, 10.2, Z - 3.1), [16.4, 0.4, 6.6], "#E8E2D6", "lisse");
  bx(L, Lx(0, 0, 0.5, Z + 0.04), [16, 1.0, 0.08], "#E36A12", "lisse");
  for (const x of [-5.5, -1.8, 1.8, 5.5]) fenetre(L, tr(null, Lx(0, x, 7.2, Z)), 1.6, 1.8);
  // enseigne (caisson orange en saillie)
  bx(L, Lx(0, 0.6, 5.0, Z + 0.3), [9.6, 2.9, 0.5], "#FF7A1A", "lisse");
  pq(L, Lx(0, 0.6, 5.0, Z + 0.56), [9.3, 2.7], texEnseigneEcole(), { rug: 0.4 });
  // vitrine : intérieur sombre, le tableau d'honneur accroché, vitre à reflets
  // (tout est posé DEVANT le nu de la façade, z = Z : le bloc de façade est plein)
  bx(L, Lx(0, -2.6, 2.1, Z + 0.03), [8.8, 3.6, 0.06], "#E36A12", "lisse");
  bx(L, Lx(0, -2.6, 2.1, Z + 0.08), [8.4, 3.2, 0.04], "#2E3440", "lisse");
  bx(L, Lx(0, ECOLE.tableau[0], ECOLE.tableau[1], ECOLE.tableau[2] - 0.06), [3.1, 2.6, 0.1], "#8A5A22", "lisse");
  pq(L, Lx(0, ECOLE.tableau[0], ECOLE.tableau[1], ECOLE.tableau[2]), [2.9, 2.42], texTableau(), { rug: 0.6 });
  // un petit panneau « CODE · CONDUITE » à côté du tableau
  pq(L, Lx(0, -5.4, 2.6, Z + 0.12), [1.8, 0.7], texPancarte("CODE · CONDUITE", "#1F5FC8", "#FFFFFF", 512, 200), { rug: 0.5 });
  pq(L, Lx(0, -2.6, 2.1, Z + 0.3), [8.4, 3.2], texReflet(), { alpha: true, brut: 1.0 });
  // porte vitrée
  bx(L, Lx(0, 4.6, 1.6, Z + 0.03), [2.0, 3.2, 0.08], "#E36A12", "lisse");
  bx(L, Lx(0, 4.6, 1.55, Z + 0.08), [1.7, 2.9, 0.04], "#6E9CC0", "lisse");
  // voisins
  immeuble(L, tr(null, Lx(0, -13.5, 0, Z)), 11, 13, FACADES[1], ["CAFÉ", "#2A6A4A", "#FFFFFF"]);
  immeuble(L, tr(null, Lx(0, 13.5, 0, Z)), 11, 11, FACADES[3], ["FLEURS", "#E86A8A", "#FFFFFF"]);
  immeuble(L, tr(null, Lx(0, -26, 0, Z)), 14, 15, FACADES[4]);
  immeuble(L, tr(null, Lx(0, 26, 0, Z)), 14, 12, FACADES[0]);
  // en face (côté sud), façades tournées vers la rue
  for (const [x, l, h, c] of [[-24, 14, 12, 2], [-10, 14, 14, 5], [4, 14, 11, 6], [18, 14, 13, 7], [32, 14, 12, 0]] as Array<[number, number, number, number]>) immeuble(L, tr(null, Lx(0, x, 0, 13.6), [0, PI, 0]), l, h, FACADES[c]);
  for (const x of [-18, 9.5, 20]) arbre(L, tr(null, Lx(0, x, 0.2, -7.6)), 1);
  for (const x of [-16, -1, 16]) arbre(L, tr(null, Lx(0, x, 0.2, 11.0)), 1);
  for (const x of [-9, 9.8]) lampadaire(L, tr(null, Lx(0, x, 0.2, -6.2), [0, 0, 0]));
  panneau(L, tr(null, Lx(0, -7.6, 0.2, -6.0)), "parking", 2.4);
  ciel(L, o, 80);
}

// ================================================================== 1 — Le parking
function parking(L: Liste): void {
  const o = LIEUX[1];
  sol(L, 1, 70);
  bx(L, Lx(1, 0, -0.1, 0), [64, 0.2, 40], "#62666E", "mat");
  // marquages : places en épi au nord et au sud, flèches au sol
  for (let x = -28; x <= 28; x += 4) {
    bx(L, Lx(1, x, 0.01, -15), [0.18, 0.02, 6], "#F4F4F0", "mat");
    bx(L, Lx(1, x, 0.01, 15), [0.18, 0.02, 6], "#F4F4F0", "mat");
  }
  bx(L, Lx(1, 0, 0.01, -11.9), [56, 0.02, 0.18], "#F4F4F0", "mat");
  bx(L, Lx(1, 0, 0.01, 11.9), [56, 0.02, 0.18], "#F4F4F0", "mat");
  for (const x of [-22, 22]) {
    bx(L, Lx(1, x, 0.01, 0), [3, 0.02, 0.5], "#F4F4F0", "mat");
    bx(L, Lx(1, x + 1.8, 0.01, 0), [0.9, 0.02, 1.4], "#F4F4F0", "mat", [0, PI / 4, 0]);
  }
  // rangées de cônes d'entraînement (décor)
  for (let i = 0; i < 6; i++) {
    figureCone(L, tr(null, Lx(1, 20 + i * 1.6, 0, -6.5)));
    figureCone(L, tr(null, Lx(1, -28 + i * 1.6, 0, 7.5)));
  }
  // bordures, lampadaires, arbres, le bâtiment (centre commercial générique) et le panneau P
  potelets(L, 1, -30, 30, -19.5, 3);
  for (const x of [-20, 0, 20]) lampadaire(L, tr(null, Lx(1, x, 0, 18.6), [0, PI, 0]));
  for (const x of [-26, -8, 10, 28]) arbre(L, tr(null, Lx(1, x, 0, 22)), 1.1);
  immeuble(L, tr(null, Lx(1, -12, 0, -21)), 26, 9, FACADES[6], ["MAGASIN", "#2A6AD8", "#FFFFFF"]);
  immeuble(L, tr(null, Lx(1, 16, 0, -21)), 22, 11, FACADES[7]);
  panneau(L, tr(null, Lx(1, 30.5, 0, -10)), "parking", 2.8);
  ciel(L, o, 75);
}

// ================================================================== 2 — La rue du créneau
function rueCreneau(L: Liste): void {
  const o = LIEUX[2];
  sol(L, 2, 70);
  chaussee(L, 2, -60, 60, CRENEAU.bord, 6.5);
  trottoir(L, 2, -60, 60, CRENEAU.mur, CRENEAU.bord);
  trottoir(L, 2, -60, 60, 6.5, 10.5);
  // marquage des places le long du trottoir
  for (let x = -24; x <= 24; x += 7.2) bx(L, Lx(2, x, 0.01, -3.4), [0.15, 0.02, 3.6], "#F4F4F0", "mat");
  // façades nord (le « mur »), boutiques
  const Z = CRENEAU.mur;
  immeuble(L, tr(null, Lx(2, -18, 0, Z)), 12, 13, FACADES[2], ["BOULANGERIE", "#F4E3C1", "#8A4A1A"]);
  immeuble(L, tr(null, Lx(2, -6, 0, Z)), 12, 11, FACADES[5]);
  immeuble(L, tr(null, Lx(2, 6, 0, Z)), 12, 14, FACADES[3], ["PRESSING", "#1F5FC8", "#FFFFFF"]);
  immeuble(L, tr(null, Lx(2, 18, 0, Z)), 12, 12, FACADES[0]);
  immeuble(L, tr(null, Lx(2, -31, 0, Z)), 14, 12, FACADES[7]);
  immeuble(L, tr(null, Lx(2, 31, 0, Z)), 14, 13, FACADES[1]);
  for (const [x, c] of [[-22, 4], [-8, 6], [6, 2], [20, 5]] as Array<[number, number]>) immeuble(L, tr(null, Lx(2, x, 0, 11), [0, PI, 0]), 14, 12, FACADES[c]);
  for (const x of [-12.5, 12.5]) arbre(L, tr(null, Lx(2, x, 0.2, -9.6)), 1);
  for (const x of [-26, 26]) lampadaire(L, tr(null, Lx(2, x, 0.2, -6.4)));
  ciel(L, o, 80);
}

// ================================================================== 3 — Le rond-point
function rondPoint(L: Liste): void {
  const o = LIEUX[3];
  sol(L, 3, 80);
  // anneau (segments), bord intérieur, bord extérieur
  const N = 64;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 2 * PI;
    const r = (ROND.ilot + ROND.ext) / 2;
    bx(L, Lx(3, Math.sin(a) * r, -0.1, Math.cos(a) * r), [ROND.ext - ROND.ilot + 0.4, 0.2, ((2 * PI * ROND.ext) / N) * 1.1], ASPHALTE, "mat", [0, a + PI / 2, 0]);
    bx(L, Lx(3, Math.sin(a) * (ROND.ext + 1.0), 0.0, Math.cos(a) * (ROND.ext + 1.0)), [2.0, 0.4, ((2 * PI * (ROND.ext + 1)) / N) * 1.12], TROTTOIR, "mat", [0, a + PI / 2, 0]);
    if (i % 2 === 0) bx(L, Lx(3, Math.sin(a) * ROND.r, 0.01, Math.cos(a) * ROND.r), [0.2, 0.02, 1.2], "#F4F4F0", "mat", [0, a, 0]);
  }
  // l'îlot fleuri (tranches de « cylindre »), bordure blanche et rouge
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI;
    bx(L, Lx(3, 0, 0.2, 0), [2 * ROND.ilot * Math.cos(PI / 24), 0.4, 2 * ROND.ilot * Math.sin(PI / 24) * 1.04], HERBE, "mat", [0, a, 0]);
    bx(L, Lx(3, Math.sin(a) * ROND.ilot, 0.25, Math.cos(a) * ROND.ilot), [0.4, 0.5, (2 * PI * ROND.ilot) / 24], i % 2 ? "#F4F4F0" : "#E0141E", "lisse", [0, a + PI / 2, 0]);
  }
  const FL = ["#E23A6A", "#FFD21F", "#F28AB8", "#FF7A1A", "#B84AC8", "#FFFFFF"];
  for (let i = 0; i < 90; i++) {
    const a = i * 2.39996;
    const r = 1.6 + 3.4 * Math.sqrt(alea(i * 3.1));
    const p = Lx(3, Math.sin(a) * r, 0.5, Math.cos(a) * r);
    bx(L, [p[0], p[1] + 0.12, p[2]], [0.3, 0.3, 0.3], FL[i % FL.length], "mat", [0, a, 0]);
    bx(L, [p[0], p[1], p[2]], [0.08, 0.3, 0.08], "#3F8A36", "mat");
  }
  // le radar : socle au centre de l'îlot (la tête tourne : accessoires)
  bx(L, Lx(3, 0, 0.6, 0), [0.9, 0.5, 0.9], "#8A8E96", "lisse");
  bx(L, Lx(3, 0, 2.6, 0), [0.28, 4.4, 0.28], "#9AA0AA", "metal");
  // routes qui partent (N, S, E, O)
  for (const a of [0, PI / 2, PI, -PI / 2]) {
    const M = tr(null, Lx(3, 0, 0, 0), [0, a, 0]);
    bx(L, [0, -0.11, ROND.ext + 18], [9, 0.2, 36], ASPHALTE, "mat", undefined, M);
    for (let z = ROND.ext + 3; z < ROND.ext + 34; z += 4) bx(L, [0, 0.0, z], [0.2, 0.02, 2], "#F4F4F0", "mat", undefined, M);
    for (const s of [1, -1]) bx(L, [s * 6.5, 0.0, ROND.ext + 18], [4, 0.4, 36], TROTTOIR, "mat", undefined, M);
    // panneau de sens giratoire à l'entrée
    panneau(L, tr(M, [5.2, 0.2, ROND.ext + 3.2], [0, 0, 0]), "giratoire", 2.4);
    panneau(L, tr(M, [5.2, 0.2, ROND.ext + 4.4], [0, 0, 0]), "cedez", 1.4);
  }
  // le banc de la mamie (à l'est, face au centre) + lampadaire, arbres, immeubles au loin
  const b = Lx(3, ROND.banc * Math.sin(ROND.mamie), 0, ROND.banc * Math.cos(ROND.mamie));
  const Mb = tr(null, b, [0, ROND.mamie + PI, 0]);
  bx(L, [0, 0.62, -0.05], [2.8, 0.12, 0.9], "#8A5A2A", "lisse", undefined, Mb);
  bx(L, [0, 1.2, -0.52], [2.8, 0.7, 0.1], "#8A5A2A", "lisse", [-0.12, 0, 0], Mb);
  for (const x of [-1.2, 1.2]) bx(L, [x, 0.3, -0.1], [0.12, 0.6, 0.8], "#3A3E46", "metal", undefined, Mb);
  for (const [x, z] of [[19, -12], [-19, 12], [-19, -12], [12, 19], [-12, -20], [24, 8]] as Array<[number, number]>) arbre(L, tr(null, Lx(3, x, 0, z)), 1.2);
  for (const [x, z, a, c] of [[-34, -34, 0.785, 0], [34, -34, -0.785, 2], [-34, 34, 2.36, 3], [36, 30, -2.36, 5], [0, -44, 0, 6], [44, 0, -PI / 2, 1]] as Array<[number, number, number, number]>) immeuble(L, tr(null, Lx(3, x, 0, z), [0, a, 0]), 16, 14, FACADES[c]);
  lampadaire(L, tr(null, Lx(3, ROND.banc + 1.8, 0.2, -2.2), [0, -PI / 2, 0]));
  ciel(L, o, 90, 300);
}

// ================================================================== 4 — L'avenue (slalom, centre d'examen)
function avenueDecor(L: Liste, e: Ev): void {
  const o = LIEUX[4];
  const av = avenue(e);
  const X = av.xFin;
  sol(L, 4, 140);
  chaussee(L, 4, -90, 130, -6, 6);
  trottoir(L, 4, -90, 130, -11, -6);
  trottoir(L, 4, -90, 130, 6, 11);
  // piste de slalom : marquage au sol jaune ; les cônes (sauf celui qui s'envole)
  bx(L, Lx(4, -38, 0.01, CONE_Z + 3.4), [30, 0.02, 0.15], "#FFD21F", "mat");
  bx(L, Lx(4, -38, 0.01, CONE_Z - 3.4), [30, 0.02, 0.15], "#FFD21F", "mat");
  CONES_X.forEach((x, i) => {
    if (i !== CONE_VOL) figureCone(L, tr(null, Lx(4, x, 0, CONE_Z)));
  });
  // façades : les immeubles de part et d'autre, le CENTRE D'EXAMEN côté nord en face de l'arrêt final
  const nord: Array<[number, number, number]> = [];
  for (let x = -84; x < 128; x += 15) if (Math.abs(x - X) > 17) nord.push([x, 10 + ((x * 7) % 5), Math.abs(Math.round(x / 15)) % 8]);
  for (const [x, h, c] of nord) immeuble(L, tr(null, Lx(4, x, 0, -11.5)), 14, h, FACADES[c]);
  for (let x = -80; x < 128; x += 15) immeuble(L, tr(null, Lx(4, x, 0, 11.5), [0, PI, 0]), 14, 10 + ((x * 3) % 5), FACADES[(Math.abs(Math.round(x / 15)) + 3) % 8]);
  // le centre d'examen : bâtiment blanc et bleu, grand panneau, drapeau neutre, parvis
  const M = tr(null, Lx(4, X, 0, -12));
  bx(L, [0, 6, -5], [30, 12, 10], "#F4F6FA", "mat", undefined, M);
  bx(L, [0, 12.25, -5], [30.4, 0.5, 10.4], "#1F5FC8", "lisse", undefined, M);
  bx(L, [0, 6.7, 0.3], [11.6, 2.0, 0.5], "#1F5FC8", "lisse", undefined, M);
  pq(L, [0, 6.7, 0.6], [11.2, 1.75], texEnseigne("CENTRE D'EXAMEN", "#1F5FC8", "#FFFFFF", 1400, 220, true), { M, rug: 0.4 });
  for (const x of [-11, -5.5, 5.5, 11]) fenetre(L, tr(M, [x, 4.2, 0]), 2.6, 2.2);
  bx(L, [0, 1.8, 0.05], [4.4, 3.6, 0.1], "#3A4A5A", "lisse", undefined, M);
  bx(L, [0, 1.8, 0.12], [4.0, 3.3, 0.04], "#6E9CC0", "lisse", undefined, M);
  bx(L, [0, 0.12, 2.0], [10, 0.25, 4], "#E8E2D6", "mat", undefined, M);
  for (const x of [-4.5, 4.5]) bx(L, [x, 1.5, 1.6], [0.5, 3.0, 0.5], "#F4F6FA", "lisse", undefined, M);
  // arbres d'alignement (côté sud) et lampadaires
  for (let x = -70; x < 120; x += 18) arbre(L, tr(null, Lx(4, x + 9, 0.2, 8.6)), 1.1);
  for (let x = -72; x < 120; x += 24) lampadaire(L, tr(null, Lx(4, x, 0.2, -7.0)));
  panneau(L, tr(null, Lx(4, -58, 0.2, -6.8)), "cedez", 2.2);
  ciel(L, o, 150, 360);
}

const memo = new WeakMap<Ev, Liste>();
/** Décor fixe (calculé une fois par récit : la position du centre d'examen dépend de la trajectoire). */
export function decor(d: DonneesB): Liste {
  let L = memo.get(d.e);
  if (!L) {
    L = liste();
    rueEcole(L);
    parking(L);
    rueCreneau(L);
    rondPoint(L);
    avenueDecor(L, d.e);
    memo.set(d.e, L);
  }
  return L;
}

// ================================================================== Accessoires animés
/** La planchette du moniteur : envolée au frein à main, posée sur le capot ensuite. */
function planchetteVol(L: Liste, d: DonneesB, T: number, acts: Act[]): void {
  const e = d.e;
  const s = sceneA(e, T);
  if (s < 5 || T < e.planche0 || T >= e.cuts.final) return;
  const a = autoEcole(d, T);
  const capot: V3 = [-0.3, 1.86, 2.4];
  if (T >= e.planche1) {
    planchette(L, tr(repereAuto(a), capot, [-PI / 2, 0.5, 0]));
    return;
  }
  const mon = acts.find((x) => x.id === "moniteur");
  const p0 = mon ? pt(mainA(mon, "d"), [0, -0.1, 0.1]) : surAuto(a, [-0.9, 2.2, 0.4]);
  const p1 = surAuto(autoEcole(d, e.planche1), capot);
  const k = (T - e.planche0) / (e.planche1 - e.planche0);
  const p: V3 = [mel(p0[0], p1[0], k), mel(p0[1], p1[1], k) + 4 * k * (1 - k) * 3.4, mel(p0[2], p1[2], k)];
  planchette(L, tr(null, p, [k * 9, k * 4, k * 6]));
}
/** Le gros tampon : dans la main du moniteur, puis TCHAC sur la feuille du candidat. */
function tamponVol(L: Liste, d: DonneesB, T: number, acts: Act[]): void {
  const e = d.e;
  if (sceneA(e, T) !== 7 || T >= e.vous7b || T >= e.cuts.final) return;
  const mon = acts.find((x) => x.id === "moniteur");
  if (!mon) return;
  const a = autoEcole(d, T);
  const main = pt(mainA(mon, "d"), [0, -0.1, 0.12]);
  const sur = surAuto(a, [FEUILLE[0], FEUILLE[1] + 0.26, FEUILLE[2]]);
  const k = k01(T, e.tampon - 0.14, e.tampon) * (1 - k01(T, e.tampon + 0.4, e.tampon + 0.7));
  const p: V3 = [mel(main[0], sur[0], k), mel(main[1], sur[1], k), mel(main[2], sur[2], k)];
  tamponObj(L, tr(null, p, [0, a.ry, 0]));
}
export function accessoires(d: DonneesB, T: number, acts: Act[]): Liste {
  const L = liste();
  const e = d.e;
  const s = sceneA(e, T);
  // la voiture d'auto-école et les autres
  const a = autoEcole(d, T);
  figureAuto(L, a, T);
  for (const b of autresAutos(d, T)) figureAuto(L, b, T);
  // frein à main : relevé au craquage (S5), il le reste jusqu'au départ du moniteur
  freinMain(L, a, s >= 5 ? k01(T, e.stop - 0.05, e.stop + 0.08) : 0);
  // le contenu de la boîte à gants (S6 ; en S7 la feuille d'examen doit rester visible)
  if (s === 6) contenuGants(L, a, a.gants ?? 0);
  // la feuille d'examen sur le tableau de bord (S7), tamponnée « RECALÉ »
  if (s === 7) feuilleExamen(L, a, T >= e.tampon);
  // poubelles du parking
  bacs(d, T).forEach((b, i) => figureBac(L, b, i));
  const ban = banane(d, T);
  if (ban) peauBanane(L, ban.M, 1.3);
  // le cône qui s'envole (puis sur le toit, en « gyrophare » pendant « prioritaires »)
  const cv = coneVolant(d, T);
  if (cv) figureCone(L, cv, a.cone === 2 && T < e.cuts.scene[5] ? 1 : 0, T);
  // la tête du radar du rond-point : elle suit la voiture ; yeux en spirale au « tournis »
  if (s === 3) {
    const c = Lx(3, 0, 4.9, 0);
    const ang = Math.atan2(a.p[0] - c[0], a.p[2] - c[2]);
    const M = tr(null, c, [0, ang, 0]);
    bx(L, [0, 0, -0.1], [1.3, 1.0, 1.1], "#8A8E96", "lisse", undefined, M);
    bx(L, [0, 0.58, -0.1], [1.4, 0.14, 1.2], "#5A5E66", "lisse", undefined, M);
    pq(L, [0, 0, 0.46], [1.1, 0.82], texRadar(T >= e.tournis - 0.3, Math.sin(T * 9) > 0.85), { M, lum: 1.0 });
  }
  planchetteVol(L, d, T, acts);
  tamponVol(L, d, T, acts);
  return L;
}
void mel;
