/**
 * « Le dernier de la file » (humour) — le décor de TICKETVILLE (mémorisé : la grand-rue et sa sortie, la mairie, l'hôpital, le centre
 * administratif) et les accessoires animés (le chien, la mouette, le bébé en poussette et sa tétine, les pigeons, les plumes, l'escargot
 * et ses « Z », le guichet humain, les horloges qui s'emballent, les écrans « N° APPELÉ », le ticket N° 9000, les confettis, la poussière
 * des glissades). Voir monde.ts pour le plan. Rien d'emprunté : aucun logo, aucune marque, aucune interface de jeu ; textes inventés.
 */
import {
  AGENTE_S,
  ARBRES_R,
  BOUL,
  BUREAU_D,
  CHAISES_H,
  COMPTOIR,
  DISTRIB_B,
  DISTRIB_S,
  FENETRE_H,
  GUICHET_C,
  GUICHET_M,
  HORLOGE_R,
  L,
  LAMPES_R,
  MAISONS_N,
  MAISONS_S,
  NORD,
  PORTE_H,
  QB,
  QM,
  QS,
  NB_SORTIE,
  SALLE_C,
  SALLE_H,
  SALLE_M,
  SORTIE_X,
  SUD,
  TROTTOIR,
  Z_CHAISES,
} from "./monde";
import { chien, confettis, eclat, ecranNum, escargot, guichetH, horloge, mouette, pigeons, plumes, poussette, poussieres, sceneA, LIEU_S, ticket9000, type DonneesE, type Pigeon } from "./histoire";
import { bx, liste, pq, type Liste } from "./objets";
import { casseroleB, etoiles, ticketDore } from "./persos";
import { PI, alea, tr, type M4, type V3 } from "./poses";
import {
  RATIO_ENS,
  RATIO_GH,
  RATIO_NUM,
  RATIO_T9,
  texCadran,
  texCroix,
  texDamier,
  texDrapeau,
  texEcranDistrib,
  texEcranNum,
  texEnseigne,
  texGuichetHumain,
  texLino,
  texPanneau2,
  texPaves,
  texRoute,
  texSpirale,
  texTicket9000,
  texVisage,
  texVitrine,
  texZ,
} from "./toile";
import { F } from "./histoire";

const BLANC = "#F7F2E8";
const BOIS = "#8A5A32";
const OR = "#E8B030";
const TOIT = "#C8563A";
const ROUGE = "#D81E28";

// ================================================================== Briques
/** Sol : plaque texturée horizontale (aucune boîte dessous : rien de coplanaire). */
function sol(L: Liste, x0: number, x1: number, z0: number, z1: number, tex: ReturnType<typeof texPaves>, y = 0): void {
  pq(L, [(x0 + x1) / 2, y, (z0 + z1) / 2], [x1 - x0, z1 - z0], tex, { r: [-PI / 2, 0, 0], rug: 0.9 });
}
/** Fenêtre à cadre (repère : centre, face vers +z local). */
function fenetre(L: Liste, M: M4, l: number, h: number, cadre = BLANC, verre = "#7FB8DF"): void {
  bx(L, [0, 0, 0.1], [l + 0.3, h + 0.3, 0.2], cadre, "lisse", undefined, M);
  bx(L, [0, 0, 0.17], [l, h, 0.1], verre, "lisse", undefined, M);
  bx(L, [0, 0, 0.23], [0.08, h, 0.04], cadre, "lisse", undefined, M);
  bx(L, [0, -h / 2 - 0.12, 0.3], [l + 0.5, 0.1, 0.4], cadre, "lisse", undefined, M);
}
function volets(L: Liste, M: M4, l: number, h: number, c: string): void {
  for (const s of [1, -1]) bx(L, [s * (l / 2 + 0.55), 0, 0.12], [0.7, h + 0.2, 0.1], c, "mat", undefined, M);
}
function arbreRond(L: Liste, p: V3, h = 1): void {
  const M = tr(null, p, [0, 0, 0], h);
  bx(L, [0, 0.45, 0], [1.3, 0.9, 1.3], "#E86A3A", "mat", undefined, M);
  bx(L, [0, 1.8, 0], [0.4, 2.0, 0.4], "#6A4426", "mat", undefined, M);
  bx(L, [0, 3.4, 0], [2.4, 2.0, 2.4], "#3EAA4A", "mat", [0, 0.3, 0], M);
  bx(L, [0.2, 4.3, -0.1], [1.7, 1.4, 1.7], "#5CC24E", "mat", [0, 0.9, 0], M);
}
function lampadaire(L: Liste, p: V3): void {
  bx(L, [p[0], 0.25, p[2]], [0.5, 0.5, 0.5], "#2A2E5A", "metal");
  bx(L, [p[0], 2.6, p[2]], [0.18, 4.8, 0.18], "#2A2E5A", "metal");
  bx(L, [p[0], 5.15, p[2]], [0.6, 0.7, 0.6], "#FFF0B8", "lum", undefined, null, 1.1);
  bx(L, [p[0], 5.6, p[2]], [0.8, 0.18, 0.8], "#2A2E5A", "metal");
}
/** Maison (façade tournée de `ry`, 0 = vers +z), coin bas gauche vu de face en `p`. */
function maison(L: Liste, p: V3, ry: number, l: number, h: number, c: string, prof = 8): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [l / 2, h / 2, -prof / 2], [l, h, prof], c, "mat", undefined, M);
  bx(L, [l / 2, h + 0.2, -prof / 2], [l + 0.4, 0.4, prof + 0.4], TOIT, "mat", undefined, M);
  bx(L, [l / 2, h + 1.0, -prof / 2], [l - 0.6, 1.2, prof - 1.2], TOIT, "mat", undefined, M);
  bx(L, [l / 2, 0.35, 0.06], [l, 0.7, 0.12], "#9A8A78", "mat", undefined, M);
  const n = Math.max(1, Math.floor(l / 3.4));
  const pas = l / n;
  const etages = Math.max(1, Math.floor((h - 1.5) / 3.2));
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pas;
      if (e === 0 && i === Math.floor(n / 2)) {
        bx(L, [x, 1.6, 0.06], [1.8, 3.2, 0.12], alea(l + i) > 0.5 ? "#2E7AC8" : "#C83A5A", "lisse", undefined, M);
        bx(L, [x + 0.55, 1.6, 0.16], [0.14, 0.14, 0.1], OR, "metal", undefined, M);
        continue;
      }
      const W = tr(M, [x, 2.2 + e * 3.2, 0]);
      fenetre(L, W, 1.3, 1.6);
      volets(L, W, 1.3, 1.6, alea(i + e * 7 + l) > 0.5 ? "#FFFFFF" : "#3A5AA8");
    }
}
function auvent(L: Liste, x0: number, x1: number, y: number, z: number, c: string): void {
  const n = Math.max(2, Math.round((x1 - x0) / 0.6));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) bx(L, [x0 + (i + 0.5) * w, y, z + 0.65], [w + 0.01, 0.1, 1.5], i % 2 ? BLANC : c, "mat", [0.38, 0, 0]);
  bx(L, [(x0 + x1) / 2, y - 0.38, z + 1.33], [x1 - x0, 0.3, 0.06], c, "mat");
}
/** Plaque recto-verso. */
function plaque2(L: Liste, p: V3, s: [number, number], tex: ReturnType<typeof texPaves>, ry: number, o: { lum?: number } = {}): void {
  pq(L, p, s, tex, { r: [0, ry, 0], rug: 0.5, lum: o.lum });
  pq(L, p, s, tex, { r: [0, ry + PI, 0], rug: 0.5, lum: o.lum });
}
/** Distributeur de tickets (doré ou gris), tourné de `ry`. */
function distributeur(L: Liste, p: V3, ry: number, dore: boolean): void {
  const M = tr(null, p, [0, ry, 0]);
  const c = dore ? "#F2B630" : "#C8CCD4";
  bx(L, [0, 0.4, 0], [0.5, 0.8, 0.5], "#2A2A34", "lisse", undefined, M);
  bx(L, [0, 1.35, 0], [0.95, 1.1, 0.7], c, "metal", undefined, M);
  bx(L, [0, 2.0, 0], [1.0, 0.2, 0.75], dore ? "#D81E28" : "#2A6AD8", "lisse", undefined, M);
  pq(L, [0, 1.55, 0.36], [0.72, 0.36], texEcranDistrib(dore), { M, lum: 1.2 });
  bx(L, [0, 1.05, 0.36], [0.4, 0.06, 0.04], "#17171C", "lisse", undefined, M);
  bx(L, [0.3, 1.2, 0.37], [0.14, 0.14, 0.04], dore ? "#3AFF7A" : "#FF3A2A", "lum", undefined, M, 1.8);
}
/** Poteau à cordon (file d'attente) ; `corde` vers le poteau suivant (dx, dz). */
function poteau(L: Liste, p: V3, corde: [number, number] | null, c = ROUGE): void {
  bx(L, [p[0], 0.06, p[2]], [0.44, 0.12, 0.44], "#C8A040", "metal");
  bx(L, [p[0], 0.5, p[2]], [0.1, 0.9, 0.1], "#D8B048", "metal");
  bx(L, [p[0], 0.98, p[2]], [0.18, 0.1, 0.18], "#D8B048", "metal");
  if (corde) {
    const [dx, dz] = corde;
    const l = Math.hypot(dx, dz);
    bx(L, [p[0] + dx / 2, 0.82, p[2] + dz / 2], [0.08, 0.08, l], c, "mat", [0, Math.atan2(dx, dz), 0]);
  }
}
/** Rangée de poteaux à cordon de A à B. */
function cordons(L: Liste, a: V3, b: V3, n: number, c = ROUGE): void {
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p: V3 = [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u];
    poteau(L, p, i < n ? [(b[0] - a[0]) / n, (b[2] - a[2]) / n] : null, c);
  }
}
/** Panneau « FILE D'ATTENTE » sur pied. */
function panneauFile(L: Liste, p: V3, ry: number): void {
  bx(L, [p[0], 0.06, p[2]], [0.6, 0.12, 0.6], "#3A3A44", "metal");
  bx(L, [p[0], 1.3, p[2]], [0.1, 2.5, 0.1], "#3A3A44", "metal");
  plaque2(L, [p[0], 2.7, p[2]], [1.9, 0.75], texPanneau2("FILE", "D'ATTENTE", "#FFD21A", "#17171C", "#B3122A", "#17171C", 2.5), ry);
}
/** Salle intérieure : sol texturé, mur du fond (z0), murs latéraux (x0, x1), plafond (ne projette pas d'ombre), plinthes. */
function salle(L: Liste, lieu: number, s: { x0: number; x1: number; z0: number; h: number }, mur: string, bande: string, solTex: ReturnType<typeof texPaves>, z1 = 16): void {
  const o = L_(lieu);
  const { x0, x1, z0, h } = s;
  sol(L, o[0] + x0, o[0] + x1, o[2] + z0, o[2] + z1, solTex);
  bx(L, [o[0] + (x0 + x1) / 2, h / 2, o[2] + z0 - 0.3], [x1 - x0 + 1.2, h, 0.6], mur, "mat");
  for (const x of [x0 - 0.3, x1 + 0.3]) bx(L, [o[0] + x, h / 2, o[2] + (z0 + z1) / 2], [0.6, h, z1 - z0], mur, "mat");
  bx(L, [o[0] + (x0 + x1) / 2, h + 0.2, o[2] + (z0 + z1) / 2], [x1 - x0 + 1.2, 0.4, z1 - z0 + 0.6], "#F4F4F0", "sans");
  // bande décorative et plinthes
  bx(L, [o[0] + (x0 + x1) / 2, 1.2, o[2] + z0 + 0.06], [x1 - x0, 0.25, 0.12], bande, "lisse");
  bx(L, [o[0] + (x0 + x1) / 2, 0.12, o[2] + z0 + 0.06], [x1 - x0, 0.24, 0.12], "#5A5A66", "lisse");
  for (const [x, sg] of [[x0, 1], [x1, -1]] as Array<[number, number]>) {
    bx(L, [o[0] + x + sg * 0.06, 1.2, o[2] + (z0 + z1) / 2], [0.12, 0.25, z1 - z0], bande, "lisse");
    bx(L, [o[0] + x + sg * 0.06, 0.12, o[2] + (z0 + z1) / 2], [0.12, 0.24, z1 - z0], "#5A5A66", "lisse");
  }
}
const L_ = (lieu: number): V3 => L(lieu, 0, 0, 0);
/** Néon de plafond (émissif). */
function neon(L: Liste, p: V3, l: number, ry = 0): void {
  bx(L, p, [l, 0.12, 0.4], "#F4FAFF", "lum", [0, ry, 0], null, 1.5);
  bx(L, [p[0], p[1] + 0.12, p[2]], [l + 0.2, 0.1, 0.55], "#C8CCD4", "metal", [0, ry, 0]);
}

// ================================================================== 0. LA GRAND-RUE ET SA SORTIE
function rue(L: Liste): void {
  // sols : trottoir nord, chaussée, trottoir sud, campagne après la sortie
  sol(L, -60, 140, NORD, TROTTOIR, texPaves(50, 1.2));
  sol(L, -60, 140, TROTTOIR, 8, texRoute(25));
  sol(L, -60, 88, 8, SUD, texPaves(37, 1));
  bx(L, [40, 0.08, TROTTOIR], [200, 0.16, 0.3], "#D8D4CC", "lisse");
  bx(L, [24, 0.08, 8], [128, 0.16, 0.3], "#D8D4CC", "lisse");
  // la campagne au-delà de l'arche : prés, collines, arbres
  bx(L, [150, -0.5, -41], [120, 1.0, 62], "#7AC85A", "mat");
  bx(L, [148, -0.5, 44], [120, 1.0, 72], "#7AC85A", "mat");
  for (let i = 0; i < 6; i++) bx(L, [120 + i * 18, 3 + 3 * alea(i), -60 - 10 * alea(i + 3)], [30, 8 + 6 * alea(i), 24], i % 2 ? "#5AB04A" : "#6ABE52", "mat", [0, 0.3 * i, 0]);
  for (let i = 0; i < 8; i++) arbreRond(L, [104 + i * 7, 0, i % 2 ? -12 : 14], 1.2);
  // rangée nord
  for (const m of MAISONS_N) maison(L, [m.x0, 0, NORD], 0, m.x1 - m.x0, m.h, m.c);
  boulangerie(L);
  // rangée sud (contrechamps)
  for (const m of MAISONS_S) maison(L, [m.x1, 0, SUD], PI, m.x1 - m.x0, m.h, m.c);
  for (const [x, z] of ARBRES_R) arbreRond(L, [x, 0, z], 1);
  for (const [x, z] of LAMPES_R) lampadaire(L, [x, 0, z]);
  // distributeurs de tickets dorés partout dans la rue, panneaux FILE D'ATTENTE
  distributeur(L, DISTRIB_B, 0, true);
  distributeur(L, [24, 0, -8.6], 0, true);
  distributeur(L, [-30, 0, -8.6], 0, true);
  distributeur(L, [46, 0, 9.0], PI, true);
  panneauFile(L, [-17.5, 0, -8.9], 0);
  // la grande horloge de rue (aiguilles animées : accessoires)
  bx(L, [HORLOGE_R[0], 2.3, HORLOGE_R[2]], [0.22, 4.6, 0.22], "#2A2E5A", "metal");
  bx(L, [HORLOGE_R[0], 5.2, HORLOGE_R[2]], [1.6, 1.6, 0.4], "#2A2E5A", "metal");
  pq(L, [HORLOGE_R[0], 5.2, HORLOGE_R[2] + 0.22], [1.4, 1.4], texCadran(), { rug: 0.4 });
  // la file de la boulangerie : cordons derrière la file (contre la vitrine)
  cordons(L, [-17, 0, -8.75], [1.2, 0, -8.75], 7);
  // fanions colorés au-dessus de la rue
  for (let k = 0; k < 3; k++) {
    const x0 = -24 + k * 30;
    for (let i = 0; i < 14; i++) {
      const u = i / 13;
      const z = mel(NORD + 0.4, SUD - 0.4, u);
      bx(L, [x0 + 0.5 * Math.sin(u * 3), 7.6 - 1.2 * Math.sin(PI * u), z], [0.04, 0.55, 0.5], ["#FF4A8A", "#FFD21A", "#3AC8FF", "#7AE84A"][(i + k) % 4], "mat", [0, 0, 0.2]);
    }
  }
  sortie(L);
}
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
/** La boulangerie : façade jaune citron, porte, grande vitrine de baguettes, auvent rose, enseigne, comptoir de rue. */
function boulangerie(L: Liste): void {
  const { x0, x1, h, c, porte } = BOUL;
  const z = NORD;
  bx(L, [(x0 + x1) / 2, h / 2, z - 4], [x1 - x0, h, 8], c, "mat");
  bx(L, [(x0 + x1) / 2, 0.35, z + 0.06], [x1 - x0, 0.7, 0.12], "#B89A6A", "mat");
  // porte (vitrée, encadrement blanc)
  bx(L, [porte, 1.75, z + 0.08], [2.0, 3.5, 0.16], "#C8E8F4", "lisse");
  bx(L, [porte, 1.75, z + 0.18], [0.1, 3.5, 0.06], BLANC, "lisse");
  bx(L, [porte, 3.62, z + 0.14], [2.4, 0.24, 0.22], BLANC, "lisse");
  for (const s of [1, -1]) bx(L, [porte + s * 1.1, 1.75, z + 0.14], [0.2, 3.5, 0.22], BLANC, "lisse");
  // grande vitrine
  const v0 = -1.8;
  const v1 = 5.8;
  pq(L, [(v0 + v1) / 2, 2.35, z + 0.14], [v1 - v0, 2.5], texVitrine(), { rug: 0.25 });
  bx(L, [(v0 + v1) / 2, 1.0, z + 0.25], [v1 - v0 + 0.3, 0.14, 0.4], BLANC, "lisse");
  bx(L, [(v0 + v1) / 2, 3.68, z + 0.2], [v1 - v0 + 0.3, 0.14, 0.3], BLANC, "lisse");
  for (const x of [v0 - 0.1, v1 + 0.1]) bx(L, [x, 2.35, z + 0.2], [0.18, 2.8, 0.3], BLANC, "lisse");
  auvent(L, -2.0, 6.0, 4.3, z, "#FF7AB0");
  auvent(L, porte - 1.3, porte + 1.3, 4.3, z, "#FF7AB0");
  // étage : fenêtres à volets roses
  for (const x of [-3.6, 0.6, 4.4]) {
    const W = tr(null, [x, 6.4, z]);
    fenetre(L, W, 1.3, 1.6);
    volets(L, W, 1.3, 1.6, "#FF7AB0");
  }
  // enseigne BOULANGERIE
  const eh = 1.2;
  const ew = eh * RATIO_ENS;
  bx(L, [0.4, 4.95, z + 0.2], [ew + 0.24, eh + 0.24, 0.3], "#B3122A", "lisse");
  pq(L, [0.4, 4.95, z + 0.37], [ew, eh], texEnseigne("BOULANGERIE", "#FFF4D0", "#B3122A", "#B3122A"), { rug: 0.5 });
  bx(L, [(x0 + x1) / 2, h + 0.2, z - 4], [x1 - x0 + 0.4, 0.4, 8.4], "#B3122A", "mat");
  bx(L, [(x0 + x1) / 2, h + 1.0, z - 4], [x1 - x0 - 0.6, 1.2, 7.2], "#B3122A", "mat");
  // une baguette géante dorée en enseigne, au-dessus de la porte
  bx(L, [porte, 8.1, z + 0.6], [3.2, 0.5, 0.5], "#D89A48", "mat", [0, 0, 0.12]);
  for (let i = 0; i < 4; i++) bx(L, [porte - 1.1 + i * 0.7, 8.18 + i * 0.08, z + 0.86], [0.3, 0.1, 0.06], "#F2D49A", "mat", [0, 0, 0.5]);
  // le COMPTOIR DE RUE (bois, paniers de baguettes)
  const [cx, , cz] = COMPTOIR.p;
  const [sx, sy, sz] = COMPTOIR.s;
  bx(L, [cx, sy / 2, cz], [sx, sy, sz], BOIS, "lisse");
  bx(L, [cx, sy + 0.05, cz], [sx + 0.2, 0.1, sz + 0.2], "#F4E8D0", "lisse");
  bx(L, [cx - sx / 2 - 0.01, 0.6, cz], [0.04, 0.5, sz - 0.3], "#FF7AB0", "mat");
  for (let i = 0; i < 6; i++) bx(L, [cx + (alea(i) - 0.5) * 0.4, sy + 0.45, cz - 0.8 + i * 0.32], [0.16, 0.9, 0.16], "#D89A48", "mat", [0.15 * (alea(i + 2) - 0.5), 0, 0.3 * (alea(i + 4) - 0.5)]);
  bx(L, [cx, sy + 0.2, cz], [0.6, 0.3, 2.0], "#C8864A", "mat");
  // petit tableau noir « BAGUETTE 1 € » (prix inventé, sans marque)
  bx(L, [-6.6, 0.8, z + 1.0], [0.08, 1.6, 0.1], "#5A3A22", "mat", [0.25, 0, 0]);
}
/** LA SORTIE DE TICKETVILLE : arche au-dessus de la route, panneau, écran N° APPELÉ, distributeur, file immense. */
function sortie(L: Liste): void {
  const x = SORTIE_X;
  for (const z of [-6.2, 7.2]) {
    bx(L, [x, 4.2, z], [1.4, 8.4, 1.4], "#F4E9D2", "mat");
    bx(L, [x, 0.4, z], [1.8, 0.8, 1.8], "#C8BCA8", "mat");
    bx(L, [x, 8.6, z], [1.8, 0.4, 1.8], "#F2B630", "metal");
  }
  bx(L, [x, 9.3, 0.5], [1.2, 1.4, 15.0], "#2A4FB0", "lisse");
  bx(L, [x, 10.15, 0.5], [1.3, 0.3, 15.2], "#F2B630", "metal");
  // panneau tourné vers la ville (vers -x)
  pq(L, [x - 0.62, 9.3, 0.5], [13.4, 1.2], texEnseigne("SORTIE DE TICKETVILLE", "#2A4FB0", "#FFFFFF", "#F2B630", 11.2), { r: [0, -PI / 2, 0], rug: 0.5 });
  pq(L, [x + 0.62, 9.3, 0.5], [13.4, 1.2], texEnseigne("AU REVOIR !", "#2A4FB0", "#FFFFFF", "#F2B630", 11.2), { r: [0, PI / 2, 0], rug: 0.5 });
  // le panneau « SORTIE DE TICKETVILLE » aussi sur pied, au bord de la route (lisible de loin)
  bx(L, [70.5, 1.6, -6.4], [0.2, 3.2, 0.2], "#3A3A44", "metal");
  bx(L, [74.5, 1.6, -6.4], [0.2, 3.2, 0.2], "#3A3A44", "metal");
  plaque2(L, [72.5, 3.9, -6.4], [5.4, 2.25], texPanneau2("SORTIE DE", "TICKETVILLE", "#FFFFFF", "#2A4FB0", "#D81E28", "#2A4FB0", 2.4), 0.25);
  // écran N° APPELÉ sur le pilier nord : accessoires (il change)
  // le distributeur de la sortie (gris : ici, pas de ticket doré pour Bernard)
  distributeur(L, DISTRIB_S, 0.7, false);
  panneauFile(L, [AGENTE_S[0] - 2.2, 0, -4.2], 0.5);
  // cordons le long de la file
  cordons(L, [QS(NB_SORTIE - 1)[0] - 1, 0, -1.2], [x - 1.5, 0, -1.2], 12, "#2A4FB0");
}

// ================================================================== 1. LA MAIRIE
function mairie(L: Liste): void {
  const o = L_(1);
  const P = (x: number, y: number, z: number): V3 => [o[0] + x, y, o[2] + z];
  salle(L, 1, SALLE_M, "#F4E2C2", "#B8862A", texDamier(13, 11));
  const { x0, x1, z0, h } = SALLE_M;
  // colonnes contre le mur du fond
  for (const x of [-8.4, -1.6, 10.6]) {
    bx(L, P(x, h / 2, z0 + 0.9), [1.0, h, 1.0], "#FBF4E2", "lisse");
    bx(L, P(x, 0.25, z0 + 0.9), [1.4, 0.5, 1.4], "#E8DCC8", "lisse");
    bx(L, P(x, h - 0.3, z0 + 0.9), [1.4, 0.6, 1.4], "#E8DCC8", "lisse");
  }
  // enseigne MAIRIE, horloge, drapeau, portraits (inventés : cadres dorés vides de visage)
  const eh = 1.1;
  bx(L, P(2.0, 7.0, z0 + 0.12), [eh * RATIO_ENS + 0.2, eh + 0.2, 0.2], "#2A3A6A", "lisse");
  pq(L, P(2.0, 7.0, z0 + 0.25), [eh * RATIO_ENS, eh], texEnseigne("MAIRIE", "#2A3A6A", "#FFFFFF", "#E8B030"), { rug: 0.5 });
  bx(L, P(-5.0, 5.6, z0 + 0.15), [2.4, 2.4, 0.3], "#E8B030", "metal", [0, 0, PI / 4]);
  pq(L, P(-5.0, 5.6, z0 + 0.32), [2.2, 2.2], texCadran(), { rug: 0.4 });
  bx(L, P(x0 + 1.2, 3.5, z0 + 1.2), [0.14, 7, 0.14], "#D8D8DC", "metal");
  pq(L, P(x0 + 2.4, 6.0, z0 + 1.2), [2.2, 1.45], texDrapeau(), { rug: 0.8 });
  pq(L, P(x0 + 2.4, 6.0, z0 + 1.18), [2.2, 1.45], texDrapeau(), { rug: 0.8, r: [0, PI, 0] });
  // le GUICHET « ÉTAT CIVIL » (comptoir, cloison derrière l'agente, panneau)
  const [gx, , gz] = GUICHET_M.p;
  const [sx, sy, sz] = GUICHET_M.s;
  bx(L, P(gx, sy / 2, gz), [sx, sy, sz], BOIS, "lisse");
  bx(L, P(gx, sy + 0.05, gz), [sx + 0.25, 0.1, sz + 0.25], "#F4E8D0", "lisse");
  bx(L, P(gx - sx / 2 - 0.02, 0.62, gz), [0.04, 0.6, sz - 0.4], "#2A4FB0", "mat");
  bx(L, P(x1 - 0.5, 3.0, -4.5), [0.4, 6.0, 7.0], "#E8D4B0", "mat");
  plaque2(L, P(8.2, 4.4, -4.4), [3.0, 1.25], texPanneau2("GUICHET 1", "ÉTAT CIVIL", "#2A4FB0", "#FFFFFF", "#FFD21A", "#FFFFFF", 2.4), -0.45);
  bx(L, P(8.2, 5.4, -4.4), [0.06, 0.9, 0.06], "#3A3A44", "metal");
  // bancs, plantes, distributeur doré, cordons, panneau FILE D'ATTENTE
  for (const x of [-6.5, -4.9]) bx(L, P(x, 0.5, -7.75), [1.5, 0.12, 0.9], BOIS, "lisse");
  bx(L, P(-5.7, 0.25, -7.75), [3.0, 0.5, 0.2], "#5A3A22", "mat");
  bx(L, P(-5.7, 0.9, -8.15), [3.2, 0.8, 0.12], BOIS, "lisse");
  for (const x of [-12, 11.6]) {
    bx(L, P(x, 0.45, 8), [1.0, 0.9, 1.0], "#E86A3A", "mat");
    bx(L, P(x, 1.6, 8), [1.3, 1.6, 1.3], "#3EAA4A", "mat", [0, 0.4, 0]);
  }
  distributeur(L, P(-11.6, 0, -3.0), PI / 2, true);
  panneauFile(L, P(-1.5, 0, -6.2), 0);
  cordons(L, P(-9.5, 0, -5.7), P(5.2, 0, -5.7), 6, "#B3122A");
  for (let i = 0; i < 3; i++) neon(L, P(-6 + i * 6, h - 0.2, -2), 3.0);
}

// ================================================================== 2. L'HÔPITAL
function hopital(L: Liste): void {
  const o = L_(2);
  const P = (x: number, y: number, z: number): V3 => [o[0] + x, y, o[2] + z];
  const { x0, x1, z0, h } = SALLE_H;
  // ouvertures : porte ouest (entrée), fenêtre ouest (les pigeons), porte du CABINET 1 (est) : on reconstruit les murs latéraux par morceaux
  sol(L, o[0] + x0, o[0] + x1, o[2] + z0, o[2] + 16, texLino(12, 12));
  bx(L, P(0, h / 2, z0 - 0.3), [x1 - x0 + 1.2, h, 0.6], "#DDF4EC", "mat");
  bx(L, P(0, h + 0.2, 3.5), [x1 - x0 + 1.2, 0.4, 25.6], "#F4F4F0", "sans");
  const murLat = (x: number, trous: Array<{ z0: number; z1: number; y0: number; y1: number }>) => {
    const z0m = z0;
    const z1m = 16;
    // découpe simple : bandes verticales autour des trous
    const bords = [z0m, ...trous.flatMap((t) => [t.z0, t.z1]), z1m].sort((a, b) => a - b);
    for (let i = 0; i < bords.length - 1; i++) {
      const a = bords[i];
      const b = bords[i + 1];
      const t = trous.find((q) => q.z0 <= a + 1e-3 && q.z1 >= b - 1e-3);
      if (!t) bx(L, P(x, h / 2, (a + b) / 2), [0.6, h, b - a], "#DDF4EC", "mat");
      else {
        if (t.y0 > 0.01) bx(L, P(x, t.y0 / 2, (a + b) / 2), [0.6, t.y0, b - a], "#DDF4EC", "mat");
        bx(L, P(x, (t.y1 + h) / 2, (a + b) / 2), [0.6, h - t.y1, b - a], "#DDF4EC", "mat");
      }
    }
  };
  murLat(x0 - 0.3, [
    { z0: -3.9, z1: -1.3, y0: 0, y1: 3.8 },
    { z0: FENETRE_H.z - 1.2, z1: FENETRE_H.z + 1.2, y0: FENETRE_H.y - 0.9, y1: FENETRE_H.y + 0.9 },
  ]);
  murLat(x1 + 0.3, [{ z0: PORTE_H.z - PORTE_H.l / 2, z1: PORTE_H.z + PORTE_H.l / 2, y0: 0, y1: PORTE_H.h }]);
  // dehors derrière les ouvertures : ciel clair (fenêtre), couloir (portes)
  bx(L, P(x0 - 2.5, 4, FENETRE_H.z), [0.3, 6, 4], "#BFE6FF", "lum", undefined, null, 1.0);
  bx(L, P(x0 - 2.5, 2, -2.6), [0.3, 4, 4], "#F4F8F4", "mat");
  bx(L, P(x1 + 2.5, 2, PORTE_H.z), [0.3, 4, 4], "#E8F0FF", "mat");
  // battant de la porte du cabinet (ouvert), encadrements
  bx(L, P(x1 - 0.2, PORTE_H.h / 2, PORTE_H.z + PORTE_H.l / 2 + 0.6), [0.12, PORTE_H.h, 1.2], "#F4F4F0", "lisse", [0, 0.5, 0]);
  bx(L, P(x1 - 0.1, PORTE_H.h + 0.15, PORTE_H.z), [0.2, 0.3, PORTE_H.l + 0.4], "#18A850", "lisse");
  bx(L, P(x0 + 0.1, 3.95, -2.6), [0.2, 0.3, 3.0], "#18A850", "lisse");
  // bande verte, plinthes
  bx(L, P(0, 1.2, z0 + 0.06), [x1 - x0, 0.3, 0.12], "#18A850", "lisse");
  bx(L, P(0, 0.12, z0 + 0.06), [x1 - x0, 0.24, 0.12], "#5A6A66", "lisse");
  // panneau « CABINET 1 → » au-dessus de l'infirmière, croix verte lumineuse, affiche « CHUT »
  plaque2(L, P(9.3, 4.7, z0 + 0.4), [3.2, 1.33], texPanneau2("CABINET 1", "→", "#FFFFFF", "#18A850", "#18A850", "#18A850", 2.4), 0);
  pq(L, P(2.2, 5.9, z0 + 0.12), [1.6, 1.6], texCroix(), { alpha: true, lum: 1.6 });
  plaque2(L, P(-8.2, 5.4, z0 + 0.4), [3.2, 1.33], texPanneau2("SALLE", "D'ATTENTE", "#FFFFFF", "#2A4FB0", "#2A4FB0", "#2A4FB0", 2.4), 0);
  // les chaises orange en rang
  for (const x of CHAISES_H) {
    bx(L, P(x, 0.46, Z_CHAISES + 0.05), [1.1, 0.12, 0.9], "#F08A2A", "lisse");
    bx(L, P(x, 1.05, Z_CHAISES - 0.42), [1.1, 1.0, 0.1], "#F08A2A", "lisse");
    for (const sx of [-0.45, 0.45]) bx(L, P(x + sx, 0.2, Z_CHAISES + 0.05), [0.08, 0.4, 0.7], "#5A5A66", "metal");
  }
  bx(L, P((CHAISES_H[0] + CHAISES_H[CHAISES_H.length - 1]) / 2, 0.35, Z_CHAISES + 0.05), [CHAISES_H[CHAISES_H.length - 1] - CHAISES_H[0] + 1.2, 0.08, 0.2], "#5A5A66", "metal");
  // plante, distributeur de tickets dorés, cordons, panneau FILE D'ATTENTE, néons
  bx(L, P(x0 + 1.0, 0.45, -8.0), [0.9, 0.9, 0.9], "#F4F4F0", "mat");
  bx(L, P(x0 + 1.0, 1.6, -8.0), [1.2, 1.6, 1.2], "#3EAA4A", "mat", [0, 0.5, 0]);
  distributeur(L, P(3.4, 0, z0 + 0.8), 0, true);
  cordons(L, P(-5, 0, -5.7), P(7.6, 0, -5.7), 5, "#18A850");
  for (let i = 0; i < 3; i++) neon(L, P(-7 + i * 7, h - 0.2, -3), 3.0);
}

// ================================================================== 3. LE CENTRE ADMINISTRATIF
function centre(L: Liste): void {
  const o = L_(3);
  const P = (x: number, y: number, z: number): V3 => [o[0] + x, y, o[2] + z];
  salle(L, 3, SALLE_C, "#9FB4CC", "#2A4F8A", texLino(16, 14, true), 18);
  const { x0, x1, z0, h } = SALLE_C;
  // les guichets du fond, numérotés (fenêtres éclairées, numéros)
  for (const [x, n] of [[-12.5, "1"], [-8.0, "2"], [8.0, "3"], [12.5, "4"]] as Array<[number, string]>) {
    bx(L, P(x, 0.6, z0 + 0.8), [3.6, 1.2, 1.0], "#5A6E8A", "lisse");
    bx(L, P(x, 1.25, z0 + 0.8), [3.8, 0.1, 1.2], "#E8ECF0", "lisse");
    bx(L, P(x, 2.6, z0 + 0.25), [3.0, 2.2, 0.12], "#BFE0F4", "lum", undefined, null, 0.7);
    plaque2(L, P(x, 4.4, z0 + 0.5), [1.6, 1.0], texEcranNum(n), 0, { lum: 1.3 });
  }
  // grand panneau CENTRE ADMINISTRATIF
  const eh = 1.3;
  bx(L, P(0, 8.2, z0 + 0.12), [eh * 8 + 0.3, eh + 0.3, 0.2], "#17306A", "lisse");
  pq(L, P(0, 8.2, z0 + 0.25), [eh * 8, eh], texEnseigne("CENTRE ADMINISTRATIF", "#17306A", "#FFFFFF", "#FFD21A", 8), { rug: 0.5 });
  // grandes fenêtres hautes (murs latéraux)
  for (const z of [-6, 0, 6, 12])
    for (const [x, sg] of [[x0 + 0.05, 1], [x1 - 0.05, -1]] as Array<[number, number]>) bx(L, P(x + sg * 0.05, 5.6, z), [0.1, 3.4, 3.4], "#CFEAF8", "lum", undefined, null, 0.85);
  // le bureau de la directrice (papiers, tampon encreur, plante)
  const [bxx, , bzz] = BUREAU_D;
  bx(L, P(bxx, 0.95, bzz), [2.6, 0.12, 1.3], "#6A3A22", "lisse");
  bx(L, P(bxx, 0.45, bzz - 0.5), [2.4, 0.9, 0.12], "#5A2A18", "lisse");
  for (const sx of [-1.15, 1.15]) bx(L, P(bxx + sx, 0.45, bzz), [0.16, 0.9, 1.2], "#5A2A18", "lisse");
  for (let i = 0; i < 4; i++) bx(L, P(bxx - 0.7 + i * 0.05, 1.06 + i * 0.04, bzz + 0.1), [0.6, 0.04, 0.8], "#FFFFFF", "mat", [0, 0.1 * i, 0]);
  bx(L, P(bxx + 0.8, 1.06, bzz + 0.2), [0.4, 0.06, 0.3], "#D81E28", "mat");
  // files à cordons en serpentin (vides : tout le monde viendra devant Bernard), distributeurs
  for (let r = 0; r < 4; r++) cordons(L, P(-14.5, 0, -6 + r * 3.2), P(-5.5, 0, -6 + r * 3.2), 4, "#B3122A");
  for (let r = 0; r < 3; r++) cordons(L, P(6.5, 0, -1 + r * 3.2), P(14.5, 0, -1 + r * 3.2), 4, "#B3122A");
  distributeur(L, P(-14.6, 0, 6.5), PI / 2, true);
  distributeur(L, P(14.6, 0, 6.5), -PI / 2, true);
  panneauFile(L, P(-9.5, 0, 7.0), 0);
  for (let i = 0; i < 4; i++) for (const z of [-4, 4]) neon(L, P(-10.5 + i * 7, h - 0.2, z), 3.0);
  // plantes
  for (const x of [-15, 15]) {
    bx(L, P(x, 0.45, -9.6), [1.0, 0.9, 1.0], "#E86A3A", "mat");
    bx(L, P(x, 1.7, -9.6), [1.4, 1.8, 1.4], "#3EAA4A", "mat", [0, 0.4, 0]);
  }
}

const memo = new WeakMap<object, Liste>();
export function decor(d: DonneesE): Liste {
  let Lst = memo.get(d.e);
  if (!Lst) {
    Lst = liste();
    rue(Lst);
    mairie(Lst);
    hopital(Lst);
    centre(Lst);
    memo.set(d.e, Lst);
  }
  return Lst;
}

// ================================================================== ACCESSOIRES
function aiguilles(L: Liste, c: V3, r: number, ang: [number, number], ry = 0): void {
  const M = tr(null, c, [0, ry, 0]);
  bx(L, [0.42 * r * Math.sin(ang[0]) * 0.5, 0.42 * r * Math.cos(ang[0]) * 0.5, 0.06], [0.1 * r, 0.46 * r, 0.04], "#17171C", "lisse", [0, 0, -ang[0]], M);
  bx(L, [0.66 * r * Math.sin(ang[1]) * 0.5, 0.66 * r * Math.cos(ang[1]) * 0.5, 0.09], [0.06 * r, 0.7 * r, 0.04], "#B3122A", "lisse", [0, 0, -ang[1]], M);
  bx(L, [0, 0, 0.11], [0.12 * r, 0.12 * r, 0.04], "#17171C", "lisse", undefined, M);
}
/** LE CHIEN (gros, roux) : ticket doré dans la gueule (tenu en travers, bien visible), queue qui remue ; mouette et escargot sur le dos. */
function chienB(L: Liste, d: DonneesE, T: number): void {
  const c = chien(d, T);
  if (!c) return;
  const M = tr(null, c.p, [0, c.ry, 0], 1.35);
  const BR = "#D8864A";
  const as = c.assis;
  const ph = c.court ? T * 18 : 0;
  bx(L, [0, 0.58 - 0.12 * as, 0], [0.46, 0.42, 0.9], BR, "mat", [-0.35 * as, 0, 0], M);
  bx(L, [0, 0.95, 0.46], [0.4, 0.38, 0.4], BR, "mat", undefined, M);
  bx(L, [0, 0.88, 0.74], [0.22, 0.18, 0.2], "#F2D2A8", "mat", undefined, M);
  // mâchoire (s'ouvre quand il aboie)
  bx(L, [0, 0.76 - 0.06 * c.aboie, 0.74], [0.2, 0.06, 0.2], "#F2D2A8", "mat", [0.4 * c.aboie, 0, 0], M);
  bx(L, [0, 0.93, 0.85], [0.09, 0.07, 0.04], "#17171C", "lisse", undefined, M);
  for (const s of [1, -1]) {
    bx(L, [s * 0.11, 1.05, 0.665], [0.07, 0.07, 0.02], "#17171C", "lisse", undefined, M);
    bx(L, [s * 0.22, 1.0, 0.42], [0.07, 0.3, 0.18], "#8A4A1A", "mat", [0, 0, s * 0.25], M);
  }
  for (const [x, z, k] of [[0.15, 0.34, 0], [-0.15, 0.34, PI], [0.15, -0.34, PI], [-0.15, -0.34, 0]] as Array<[number, number, number]>)
    bx(L, [x, 0.22, z * (z < 0 ? 1 - 0.3 * as : 1)], [0.11, 0.44, 0.11], BR, "mat", [0.5 * Math.sin(ph + k) * c.court, 0, 0], M);
  bx(L, [0, 0.76, -0.52], [0.07, 0.07, 0.34], BR, "mat", [0.6 + 0.3 * Math.sin(T * 14), 0.5 * Math.sin(T * 14), 0], M);
  bx(L, [0, 0.76, 0.33], [0.42, 0.07, 0.1], "#2A6AD8", "lisse", undefined, M);
  // ticket doré dans la gueule (en travers, face au côté)
  if (sceneA(d.e, T) !== 6 || T > 0) ticketDore(L, tr(M, [0, 0.82, 0.88], [0, PI / 2 - 0.5, 0.05 * Math.sin(T * 7)]), 0.6, eclat(d, T, "chien"), T, false, 7);
  if (c.escargot) escargotB(L, tr(M, [0, 0.8 - 0.12 * as, -0.15], [0, 0, 0], 0.55), T, 0, 1, d, false);
  if (c.mouette) mouetteB(L, tr(M, [0, 1.15, 0.42], [0, 0, 0], 0.75), 0, sceneA(d.e, T) === 1 ? bosse(T, d.e.cri2, d.e.cri2 + 0.3) : 0, T, d, true);
}
const bosse = (T: number, a: number, b: number) => (T < a || T > b ? 0 : Math.sin((PI * (T - a)) / (b - a)));
/** LA MOUETTE : blanche, ailes grises, bec jaune (ticket doré au bec). */
function mouetteB(L: Liste, M: M4, vol: number, crie: number, T: number, d: DonneesE, ticket: boolean): void {
  bx(L, [0, 0.25, 0], [0.32, 0.3, 0.62], "#FBFBF8", "mat", undefined, M);
  bx(L, [0, 0.5, 0.26], [0.26, 0.26, 0.26], "#FBFBF8", "mat", undefined, M);
  bx(L, [0, 0.48, 0.45], [0.08, 0.06 + 0.06 * crie, 0.2], "#F2C230", "lisse", [-0.3 * crie, 0, 0], M);
  for (const s of [1, -1]) bx(L, [s * 0.1, 0.56, 0.36], [0.05, 0.05, 0.03], "#17171C", "lisse", undefined, M);
  const b = vol ? 0.9 * Math.sin(T * 26) : 0.1;
  for (const s of [1, -1]) bx(L, [s * (0.2 + 0.25 * vol), 0.32 + 0.1 * vol, -0.02], [0.18 + 0.5 * vol, 0.05, 0.42], "#9AA4B0", "mat", [0, 0, s * b], M);
  bx(L, [0, 0.27, -0.38], [0.24, 0.05, 0.2], "#6A7480", "mat", undefined, M);
  if (!vol) for (const s of [1, -1]) bx(L, [s * 0.08, 0.05, 0.02], [0.04, 0.12, 0.04], "#F2A23A", "mat", undefined, M);
  if (ticket) ticketDore(L, tr(M, [0.0, 0.42, 0.62], [0, PI / 2 - 0.4, 0]), 0.5, eclat(d, T, "mouette"), T, false, 11);
}
/** LE BÉBÉ dans sa poussette (qui roule toute seule) ; ticket doré accroché à la poignée ; la tétine. */
function poussetteB(L: Liste, d: DonneesE, T: number): void {
  const b = poussette(d, T);
  if (!b) return;
  const M = tr(null, b.p, [0, b.ry, 0]);
  const roule = T * 9;
  for (const [x, z] of [[0.45, 0.55], [-0.45, 0.55], [0.45, -0.5], [-0.45, -0.5]]) {
    bx(L, [x, 0.25, z], [0.08, 0.5, 0.5], "#202024", "lisse", [roule, 0, 0], M);
    bx(L, [x, 0.25, z], [0.1, 0.18, 0.18], "#C8CCD4", "metal", undefined, M);
  }
  bx(L, [0, 0.62, 0], [0.9, 0.12, 1.2], "#C8CCD4", "metal", undefined, M);
  bx(L, [0, 0.98, 0.05], [0.95, 0.62, 1.1], "#7AC8F0", "mat", undefined, M);
  bx(L, [0, 1.25, 0.05], [1.0, 0.1, 1.15], "#FFFFFF", "mat", undefined, M);
  // capote
  bx(L, [0, 1.52, -0.35], [1.0, 0.75, 0.5], "#2A6AD8", "mat", [-0.35, 0, 0], M);
  // poignée (derrière) et le TICKET DORÉ accroché
  bx(L, [0, 1.45, -0.72], [0.1, 0.9, 0.1], "#C8CCD4", "metal", [0.5, 0, 0], M);
  bx(L, [0, 1.85, -0.95], [0.8, 0.1, 0.1], "#202024", "lisse", undefined, M);
  ticketDore(L, tr(M, [0, 1.48, -1.02], [0, PI / 2 - 0.25 + 0.06 * Math.sin(T * 6), 0]), 0.72, eclat(d, T, "bebe"), T, false, 5);
  // le bébé (tête ronde, bonnet, regard vers nous)
  const H = tr(M, [0, 1.42, 0.22], [0, -0.85 + 0.15 * Math.sin(T * 2.3), 0], 0.7);
  bx(L, [0, 0, 0], [0.8, 0.8, 0.8], "#F6D2B4", "mat", undefined, H);
  bx(L, [0, 0.45, -0.05], [0.86, 0.22, 0.86], "#FF9AC8", "mat", undefined, H);
  bx(L, [0, 0.62, -0.05], [0.18, 0.16, 0.18], "#FFFFFF", "mat", undefined, H);
  const face = b.rit > 0.5 ? F("joie", "haut", "gencives") : b.babille > 0.3 ? F("rond", "haut", "o") : F("grand", "doux", "sourire", [0.2, 0]);
  pq(L, [0, 0, 0.403], [0.8, 0.8], texVisage({ qui: "bebe", peau: "#F6D2B4", face, ouv: 0 }), { M: H });
  // la tétine : dans la bouche… ou en vol / posée sur le comptoir (avec son petit ticket doré)
  if (b.tetine) {
    const G = tr(null, b.tetine, [0, b.ry - PI / 2 + 0.4, b.tetineVol * T * 12]);
    tetineB(L, G);
    ticketDore(L, tr(G, [0, 0.32, 0]), 0.36, eclat(d, T, "tetine"), T, false, 13);
  } else if (b.rit < 0.5) tetineB(L, tr(H, [0, -0.2, 0.43], [PI / 2, 0, 0], 0.7));
}
function tetineB(L: Liste, G: M4): void {
  bx(L, [0, 0, 0], [0.32, 0.22, 0.06], "#FF5A9A", "lisse", undefined, G);
  bx(L, [0, 0, 0.07], [0.12, 0.12, 0.12], "#FFE0A0", "lisse", undefined, G);
  bx(L, [0, 0, -0.08], [0.2, 0.2, 0.05], "#FF5A9A", "lisse", undefined, G);
}
/** LES PIGEONS (Monsieur Pigeon : plus gros, ticket doré au bec). */
function pigeonB(L: Liste, d: DonneesE, q: Pigeon, T: number, i: number): void {
  const M = tr(null, q.p, [0, q.ry, 0], 0.9 * q.ech);
  const sautille = q.vol ? 0 : 0.03 * Math.max(0, Math.sin(T * 9 + i * 2));
  bx(L, [0, 0.2 + sautille, 0], [0.26, 0.24, 0.42], "#8A8E9A", "mat", undefined, M);
  bx(L, [0, 0.4 + sautille, 0.18], [0.17, 0.17, 0.17], "#6A7080", "mat", [0.2 * Math.sin(T * 7 + i), 0, 0], M);
  bx(L, [0, 0.38 + sautille, 0.29], [0.05, 0.04, 0.08], "#E8A83A", "mat", undefined, M);
  bx(L, [0, 0.33 + sautille, 0.12], [0.2, 0.07, 0.1], "#5AA88A", "lisse", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 0.07, 0.44 + sautille, 0.25], [0.04, 0.04, 0.03], "#E84A2A", "lisse", undefined, M);
  const b = q.vol ? 0.9 * Math.sin(T * 30 + i) : 0.05;
  for (const s of [1, -1]) bx(L, [s * 0.2, 0.27 + sautille, -0.02], [0.32, 0.04, 0.28], "#7A7E8A", "mat", [0, 0, s * b], M);
  if (!q.vol) for (const s of [1, -1]) bx(L, [s * 0.06, 0.05, 0.02], [0.03, 0.1, 0.03], "#E87A5A", "mat", undefined, M);
  if (q.ticket) ticketDore(L, tr(M, [0, 0.44 + sautille, 0.5], [0, PI / 2 - 0.4, 0]), q.ech > 1.3 ? 0.42 : 0.3, i === 0 ? eclat(d, T, "pigeon") : 0, T, false, 17 + i);
}
/** L'ESCARGOT : corps, coquille en spirale, antennes (tombent quand il dort), drapeau-ticket doré planté sur la coquille, « Z ». */
function escargotB(L: Liste, M: M4, T: number, dort: number, antennes: number, d: DonneesE, ticket = true): void {
  const ond = 0.03 * Math.sin(T * 3);
  bx(L, [0, 0.12, 0.1], [0.34, 0.24, 1.25 + ond], "#C8D86A", "mat", undefined, M);
  bx(L, [0, 0.3, 0.62], [0.3, 0.32, 0.3], "#C8D86A", "mat", undefined, M);
  for (const s of [1, -1]) {
    const Ma = tr(M, [s * 0.08, 0.44, 0.66], [0.3 + 1.1 * (1 - antennes), 0, s * 0.25]);
    bx(L, [0, 0.18, 0], [0.05, 0.36, 0.05], "#B8C85A", "mat", undefined, Ma);
    bx(L, [0, 0.38, 0], [0.11, 0.11, 0.11], "#FFFFFF", "mat", undefined, Ma);
    bx(L, [0, 0.38, 0.05], [0.06, dort > 0.5 ? 0.02 : 0.06, 0.04], "#17171C", "lisse", undefined, Ma);
  }
  // coquille en spirale (orange et brun)
  const cols = ["#C8641E", "#E89A3A", "#A84A14", "#F2B04A"];
  for (let k = 0; k < 4; k++) bx(L, [0, 0.62 - k * 0.04 + 0.03 * k, -0.15 + 0.05 * k], [0.4 - 0.02 * k, 0.86 - 0.18 * k, 0.86 - 0.18 * k], cols[k], "mat", [0, 0, 0], M);
  for (const sg of [1, -1]) pq(L, [sg * 0.205, 0.62, -0.15], [0.84, 0.84], texSpirale(), { M, r: [0, (sg * PI) / 2, 0], rug: 0.7 });
  if (ticket) {
    bx(L, [0, 1.25, -0.15], [0.04, 0.9, 0.04], "#5A3A22", "mat", undefined, M);
    ticketDore(L, tr(M, [0.0, 1.55, -0.15], [0, PI / 2 - 0.35 + 0.08 * Math.sin(T * 3), 0]), 0.62, eclat(d, T, "escargot"), T, false, 23);
  }
  void dort;
}
function escargotScene(L: Liste, d: DonneesE, T: number, cam: V3): void {
  const s = escargot(d, T);
  if (!s) return;
  const M = tr(null, s.p, [0, s.ry, 0], s.ech ?? 1);
  escargotB(L, M, T, s.dort, s.antennes, d);
  if (s.dort > 0.05) {
    for (let i = 0; i < 3; i++) {
      const u = (T * 0.7 + i / 3) % 1;
      const p: V3 = [s.p[0] + 0.3 + 0.5 * u, s.p[1] + 1.2 + 1.3 * u, s.p[2] + 0.2 * Math.sin(u * 6)];
      const r = (0.25 + 0.3 * u) * s.dort;
      pq(L, p, [r, r], texZ(), { alpha: true, brut: 1.2, r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], opac: Math.round((1 - u) * 10) / 10 || 0.1 });
    }
  }
}
/** LE GUICHET HUMAIN : comptoir qui monte du sol, cloisons qui glissent, toit qui descend, panneau lumineux (recto-verso). */
function guichetB(L: Liste, d: DonneesE, T: number): void {
  const g = guichetH(d, T);
  if (g.k <= 0.001) return;
  const o3 = L_(3);
  const x = o3[0] + GUICHET_C[0];
  const z = o3[2] + GUICHET_C[2];
  const k = g.k;
  const ko = Math.min(1, k * 1.2);
  // comptoir (devant Bernard)
  const hC = 1.2 * Math.min(1, k * 1.6);
  bx(L, [x, hC / 2, z + 0.95], [2.7, hC, 0.7], "#2A4F8A", "lisse");
  if (hC > 1.0) {
    bx(L, [x, hC + 0.05, z + 0.95], [2.9, 0.1, 0.85], "#E8ECF0", "lisse");
    bx(L, [x, 0.62, z + 1.31], [2.4, 0.5, 0.02], "#FFD21A", "lisse");
  }
  // cloisons latérales (glissent depuis les côtés)
  for (const s of [1, -1]) {
    const xs = x + s * (1.5 + 2.5 * (1 - ko));
    bx(L, [xs, 1.5, z + 0.15], [0.16, 3.0, 2.2], "#6A84A8", "lisse");
    bx(L, [xs, 1.5, z + 1.27], [0.24, 3.0, 0.12], "#FFD21A", "metal");
  }
  // toit (descend)
  const yT = 3.2 + 2.5 * (1 - ko);
  bx(L, [x, yT, z + 0.2], [3.3, 0.2, 2.5], "#2A4F8A", "lisse");
  // le PANNEAU LUMINEUX « GUICHET HUMAIN — PRIORITÉ ABSOLUE »
  const w = 4.2;
  const hP = w / RATIO_GH;
  const yP = yT + 0.25 + hP / 2;
  bx(L, [x, yP, z + 0.2], [w + 0.25, hP + 0.25, 0.3], "#F2B630", "metal");
  const lum = 0.25 + 1.35 * g.lum;
  pq(L, [x, yP, z + 0.37], [w, hP], texGuichetHumain(), { lum });
  pq(L, [x, yP, z + 0.03], [w, hP], texGuichetHumain(), { lum, r: [0, PI, 0] });
}
export function accessoires(d: DonneesE, T: number, cam: V3): Liste {
  const Lst = liste();
  const e = d.e;
  const s = sceneA(e, T);
  const lieu = LIEU_S[s];
  chienB(Lst, d, T);
  const mo = mouette(d, T);
  if (mo && mo.vol) mouetteB(Lst, tr(null, mo.p, [0, mo.ry, 0], 1.0), mo.vol, mo.crie, T, d, true);
  poussetteB(Lst, d, T);
  pigeons(d, T).forEach((q, i) => pigeonB(Lst, d, q, T, i));
  for (const f of plumes(d, T)) bx(Lst, f.p, [0.08, 0.32, 0.03], "#C8CCD6", "mat", [0.4 * Math.sin(f.r), f.r, 0.6 * Math.cos(f.r)]);
  escargotScene(Lst, d, T, cam);
  guichetB(Lst, d, T);
  for (const c of confettis(d, T)) bx(Lst, c.p, [0.14, 0.02, 0.1], c.c, "mat", [c.r, c.r * 0.7, c.r * 1.3]);
  for (const p of poussieres(d, T)) if (p.o > 0.05) bx(Lst, p.p, [p.r * p.o, p.r * p.o, p.r * p.o], "#D8CCB8", "mat", [p.r * 3, p.r * 5, 0]);
  // horloges (rue, mairie, hôpital)
  if (lieu === 0) aiguilles(Lst, [HORLOGE_R[0], 5.2, HORLOGE_R[2] + 0.24], 1.3, horloge(d, T, 0));
  if (lieu === 1) aiguilles(Lst, L(1, -5.0, 5.6, SALLE_M.z0 + 0.34), 2.0, horloge(d, T, 1));
  if (lieu === 2) {
    bx(Lst, L(2, 0.6, 5.4, SALLE_H.z0 + 0.1), [1.7, 1.7, 0.2], "#FFFFFF", "lisse");
    pq(Lst, L(2, 0.6, 5.4, SALLE_H.z0 + 0.22), [1.5, 1.5], texCadran(), { rug: 0.4 });
    aiguilles(Lst, L(2, 0.6, 5.4, SALLE_H.z0 + 0.24), 1.4, horloge(d, T, 2));
    // écran « N° APPELÉ »
    const p = L(2, 5.0, 5.0, SALLE_H.z0 + 0.25);
    bx(Lst, [p[0], p[1], p[2] - 0.1], [2.6, 1.75, 0.2], "#2A2A30", "lisse");
    pq(Lst, p, [2.4, 2.4 / RATIO_NUM], texEcranNum(ecranNum(d, T, 2)), { lum: 1.4 });
  }
  if (lieu === 0 && s === 7) {
    // écran N° APPELÉ de la sortie (sur le pilier nord, tourné vers la ville)
    const p: V3 = [SORTIE_X - 0.75, 5.6, -6.2];
    bx(Lst, [p[0] + 0.1, p[1], p[2]], [0.2, 1.75, 2.6], "#2A2A30", "lisse");
    pq(Lst, p, [2.4, 2.4 / RATIO_NUM], texEcranNum(ecranNum(d, T, 0)), { lum: 1.4, r: [0, -PI / 2, 0] });
    // le ticket N° 9000 qui sort du distributeur
    const k = ticket9000(d, T);
    if (k > 0.01) {
      const G = tr(null, DISTRIB_S, [0, 0.7, 0]);
      const h = 0.68 * k;
      pq(Lst, [0, 1.05 - h / 2, 0.4], [0.42, h], texTicket9000(), { M: G, rug: 0.8 });
    }
  }
  void RATIO_T9;
  void QB;
  void QM;
  void BOIS;
  void casseroleB;
  void etoiles;
  return Lst;
}
