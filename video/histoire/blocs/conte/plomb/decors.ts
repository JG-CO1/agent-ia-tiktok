/**
 * « Règle n°11 » (plomb) — le décor (listes de boîtes, cylindres, sphères et plaques, cf. objets.tsx) et ce qui s'anime autour des personnages.
 * La ville : maisons pastel aux TOITS RONDS en tuiles (demi-cylindres nervurés), fenêtres à volets, jardinières, portes à auvent ; la grande place
 * pavée, la TOUR DE L'HORLOGE (cadran, cloche, dôme turquoise), la fontaine, les lampadaires et les bancs en fer, les arbres ronds, les fils
 * électriques et les guirlandes (fanions, ampoules, lanternes de papier le soir de la fête), la CORDONNERIE « SEMELLES DE PLOMB » (vitrine de
 * chaussures grises, grosse chaussure en enseigne), le panneau « RÈGLE N°11 », la table d'anniversaire, les pâtés de maisons alentour.
 * Ce qui bouge (fonction de l'image) : fenêtres, ampoules, lampadaires, aiguilles et cloche de l'horloge, eau de la fontaine, nuages, oiseaux,
 * empreintes de fonte, chaussures posées, table du souvenir (bougies « 7 » puis « 10 »), panneau « RÈGLE N°12 / DEMAIN », traînées d'étincelles.
 */
import { BANCS, CADRAN, MERE_FETE, CORDONNERIE, FONTAINE, H_LAMPA, LAMPADAIRES, MAISONS, NUAGES_Y, PANNEAU11, PANNEAU12, PLACE, RUE, RY_PANNEAU11, RY_PANNEAU12, R_FONTAINE, SOMMET_TOUR, TABLE_ANNIV, TOUR, type Maison } from "./monde";
import { E, FB_TABLE, ambiance, chaussuresPosees, cloche, empreintes, estDix, guirlande, heure, partFenetres, phase, traines, type DonneesP } from "./histoire";
import { bx, cy, liste, pq, sp, type ListeP } from "./objets";
import { chaussurePosee, etincelle, seg } from "./persos";
import { PI, alea, pt, tr, type M4, type V3 } from "./poses";
import { RATIO_ENSEIGNE, RATIO_R11, RATIO_R12, texCadran, texChiffre, texEnseigne, texHalo, texHerbe, texPave, texRegle11, texRegle12 } from "./toile";

const FER = "#2E4A44";
const BOIS = "#B8743E";

// ================================================================== Fenêtres (dessinées à chaque image : allumées / éteintes)
export type Fen = { M: M4; lp: V3; l: number; h: number; i: number };
const FEN: Fen[] = [];

/** Une maison (repère : centre bas de la façade, +z local = devant). */
function maison(L: ListeP, m: Maison, g: number): void {
  const M = tr(null, [m.cx, 0, m.cz], [0, m.ry, 0]);
  const { w, p, h } = m;
  // corps (descend un peu sous le sol)
  bx(L, [0, (h - 0.5) / 2, -p / 2], [w, h + 0.5, p], m.mur, "mat", undefined, M);
  // soubassement et bandeau
  bx(L, [0, 0.3, 0.05], [w + 0.04, 0.6, 0.12], "#E8DCC8", "mat", undefined, M);
  bx(L, [0, h - 0.18, 0.08], [w + 0.1, 0.22, 0.18], "#FFF6E6", "lisse", undefined, M);
  // TOIT ROND en tuiles : demi-cylindre (axe le long de la façade), nervures sombres = rangs de tuiles
  const R = p / 2 + 0.25;
  cy(L, [0, h, -p / 2], [2 * R, w + 0.3, 2 * R], m.toit, "lisse", [0, 0, PI / 2], M);
  const nb = Math.max(3, Math.round(w / 0.85));
  for (let k = 0; k <= nb; k++) cy(L, [-w / 2 - 0.1 + ((w + 0.2) * k) / nb, h, -p / 2], [2 * R + 0.1, 0.12, 2 * R + 0.1], "#8E3A2A", "lisse", [0, 0, PI / 2], M);
  // cheminée
  if (alea(g * 4.1) > 0.4) bx(L, [w * 0.28 * (alea(g) > 0.5 ? 1 : -1), h + R * 0.75, -p * 0.62], [0.55, 1.6, 0.55], "#D98A6A", "mat", undefined, M);
  const cols = Math.max(1, Math.floor((w - 0.4) / 1.6));
  const pas = w / cols;
  const porteCol = m.special ? -1 : Math.floor(alea(g * 2.3) * cols);
  if (!m.detail) {
    for (let f = 0; ; f++) {
      const y = 1.8 + f * 2.4;
      if (y + 0.9 > h - 0.8) break;
      for (let c = 0; c < cols; c++) {
        const x = -w / 2 + pas * (c + 0.5);
        if (f === 0 && c === porteCol) {
          bx(L, [x, 1.1, 0.05], [1.0, 2.2, 0.12], m.volet, "lisse", undefined, M);
          continue;
        }
        FEN.push({ M, lp: [x, y, 0.04], l: 0.8, h: 1.2, i: FEN.length });
        bx(L, [x, y - 0.66, 0.1], [1.0, 0.1, 0.2], "#FFF6E6", "mat", undefined, M);
      }
    }
    return;
  }
  for (let f = 0; ; f++) {
    const y = 1.75 + f * 2.4;
    if (y + 0.9 > h - 0.9) break;
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + pas * (c + 0.5);
      if (f === 0 && m.special) continue;
      if (f === 0 && c === porteCol) {
        // porte d'entrée arrondie et petit auvent
        bx(L, [x, 1.15, 0.05], [1.05, 2.3, 0.12], m.volet, "lisse", undefined, M);
        cy(L, [x, 2.3, 0.05], [1.05, 0.12, 1.05], m.volet, "lisse", [PI / 2, 0, 0], M);
        bx(L, [x, 2.75, 0.45], [1.5, 0.08, 0.8], "#FFF6E6", "lisse", [0.25, 0, 0], M);
        sp(L, [x + 0.35, 1.2, 0.16], [0.08, 0.08, 0.08], "#E8C04A", "metal", undefined, M);
        continue;
      }
      FEN.push({ M, lp: [x, y, 0.04], l: 0.78, h: 1.2, i: FEN.length });
      // encadrement blanc, croisillon, volets colorés, jardinière fleurie
      bx(L, [x, y + 0.68, 0.1], [1.0, 0.12, 0.16], "#FFFFFF", "mat", undefined, M);
      bx(L, [x, y, 0.11], [0.05, 1.2, 0.06], "#FFFFFF", "mat", undefined, M);
      for (const s of [-1, 1]) bx(L, [x + s * 0.62, y, 0.1], [0.4, 1.28, 0.06], m.volet, "mat", undefined, M);
      if (f === 0 || alea(g * 7 + c + f * 3) > 0.45) {
        bx(L, [x, y - 0.72, 0.22], [1.0, 0.24, 0.32], "#B8743E", "mat", undefined, M);
        for (let k = 0; k < 4; k++) sp(L, [x - 0.36 + k * 0.24, y - 0.55, 0.24], [0.2, 0.2, 0.2], ["#FF5A7A", "#FFD24A", "#FF8AC8", "#FFFFFF"][(k + g) % 4], "mat", undefined, M);
      } else bx(L, [x, y - 0.66, 0.12], [1.0, 0.1, 0.22], "#FFFFFF", "mat", undefined, M);
    }
  }
}

/** La cordonnerie : vitrine de chaussures grises, porte, enseigne « CORDONNERIE — SEMELLES DE PLOMB », grosse chaussure suspendue. */
function cordonnerie(L: ListeP): void {
  const m = CORDONNERIE;
  const M = tr(null, [m.cx, 0, m.cz], [0, m.ry, 0]);
  const w = m.w;
  // devanture bois bleu plomb
  bx(L, [0, 1.45, 0.08], [w - 0.3, 2.9, 0.16], "#3C4A5A", "lisse", undefined, M);
  // vitrine (fond chaud) et étagères de chaussures grises
  bx(L, [-0.7, 1.45, 0.12], [2.9, 1.9, 0.06], "#FFE8C0", "lum", undefined, M, 0.55);
  for (const y of [0.85, 1.55]) {
    bx(L, [-0.7, y, 0.3], [2.8, 0.06, 0.34], "#8A5A3A", "lisse", undefined, M);
    for (let i = 0; i < 4; i++) {
      const S = tr(M, [-1.75 + i * 0.7, y + 0.03, 0.32], [0, 0.4, 0], 0.55);
      chaussureDeco(L, S);
    }
  }
  bx(L, [-0.7, 2.45, 0.2], [3.1, 0.12, 0.22], "#2A3440", "lisse", undefined, M);
  // porte
  bx(L, [1.55, 1.15, 0.2], [1.0, 2.3, 0.08], "#2A3440", "lisse", undefined, M);
  sp(L, [1.25, 1.2, 0.27], [0.08, 0.08, 0.08], "#E8C04A", "metal", undefined, M);
  // enseigne (panneau en saillie : planche + texture à 0,07 devant)
  const ew = Math.min(w - 0.4, 4.6);
  bx(L, [0, 3.55, 0.3], [ew + 0.2, ew / RATIO_ENSEIGNE + 0.2, 0.14], "#2A3440", "lisse", undefined, M);
  pq(L, [0, 3.55, 0.45], [ew, ew / RATIO_ENSEIGNE], texEnseigne(), { M, rug: 0.5 });
  // grosse chaussure de plomb suspendue à une potence
  bx(L, [w / 2 - 0.4, 4.6, 0.7], [0.08, 0.08, 1.3], "#1E2A30", "metal", undefined, M);
  seg(L, pt(M, [w / 2 - 0.4, 4.6, 1.25]), pt(M, [w / 2 - 0.4, 4.15, 1.25]), 0.04, "#1E2A30");
  chaussureDeco(L, tr(M, [w / 2 - 0.4, 3.55, 1.25], [0, PI / 2, 0], 1.3));
}
/** Chaussure de plomb décorative (repère au sol de la chaussure). */
function chaussureDeco(L: ListeP, S: M4): void {
  bx(L, [0, 0.035, 0.04], [0.62, 0.07, 0.8], "#5A6068", "lisse", undefined, S);
  bx(L, [0, 0.165, 0.03], [0.56, 0.2, 0.72], "#A4ABB4", "metal", undefined, S);
  bx(L, [0, 0.42, -0.12], [0.5, 0.36, 0.46], "#A4ABB4", "metal", undefined, S);
  for (const z of [0.1, 0.24]) bx(L, [0, 0.27, z], [0.34, 0.03, 0.04], "#EDEAE4", "mat", undefined, S);
}

/** La tour de l'horloge : corps crème à bandes corail, cadran, chambre de la cloche, dôme turquoise. */
function tour(L: ListeP): void {
  const { x, z, cote: c, h } = TOUR;
  bx(L, [x, 0.7, z], [c + 0.9, 1.4, c + 0.9], "#E8846A", "mat");
  bx(L, [x, h / 2, z], [c, h, c], "#F6E2BC", "mat");
  for (const y of [5.6, 11.2, h - 0.3]) bx(L, [x, y, z], [c + 0.4, 0.4, c + 0.4], "#E8846A", "lisse");
  // petites fenêtres étroites
  for (const y of [3.4, 8.4, 13.2]) for (const s of [-1, 1]) bx(L, [x + s * 0.9, y, z + c / 2 + 0.05], [0.5, 1.2, 0.08], "#3A4A6A", "lisse");
  // porte
  bx(L, [x, 1.5, z + c / 2 + 0.06], [1.6, 3.0, 0.1], "#8A4A2A", "lisse");
  cy(L, [x, 3.0, z + c / 2 + 0.06], [1.6, 0.1, 1.6], "#8A4A2A", "lisse", [PI / 2, 0, 0]);
  // cadran : disque blanc + texture, cerclage laiton
  cy(L, [CADRAN[0], CADRAN[1], CADRAN[2] - 0.08], [2 * TOUR.cadranR + 0.5, 0.2, 2 * TOUR.cadranR + 0.5], "#C8A04A", "metal", [PI / 2, 0, 0]);
  pq(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.06], [2 * TOUR.cadranR, 2 * TOUR.cadranR], texCadran(), { alpha: true, rug: 0.5 });
  // chambre de la cloche (quatre piliers), dôme turquoise et girouette dorée
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(L, [x + sx * (c / 2 - 0.4), h + 1.6, z + sz * (c / 2 - 0.4)], [0.8, 3.2, 0.8], "#F6E2BC", "mat");
  bx(L, [x, h + 3.35, z], [c + 0.3, 0.3, c + 0.3], "#E8846A", "lisse");
  sp(L, [x, h + 3.5, z], [c + 0.2, 5.0, c + 0.2], "#3FB0A0", "lisse");
  cy(L, [x, SOMMET_TOUR - 0.6, z], [0.12, 2.0, 0.12], "#E8C04A", "metal");
  sp(L, [x, SOMMET_TOUR + 0.3, z], [0.45, 0.45, 0.45], "#E8C04A", "metal");
}

/** La fontaine ronde (bassin, colonne, vasque). */
function fontaine(L: ListeP): void {
  const [x, , z] = FONTAINE;
  cy(L, [x, 0.35, z], [2 * R_FONTAINE, 0.7, 2 * R_FONTAINE], "#F2EADC", "lisse");
  cy(L, [x, 0.4, z], [2 * R_FONTAINE - 0.5, 0.72, 2 * R_FONTAINE - 0.5], "#6EC6E8", "lisse");
  cy(L, [x, 1.3, z], [0.6, 1.8, 0.6], "#F2EADC", "lisse");
  cy(L, [x, 2.2, z], [1.8, 0.3, 1.8], "#F2EADC", "lisse");
  cy(L, [x, 2.32, z], [1.4, 0.1, 1.4], "#8AD6F2", "lisse");
}
/** Lampadaire : fût vert, crosse, lanterne (la lanterne elle-même est dessinée à chaque image). */
function lampadaire(L: ListeP, x: number, z: number): void {
  cy(L, [x, 0.2, z], [0.55, 0.4, 0.55], FER, "metal");
  cy(L, [x, H_LAMPA / 2, z], [0.16, H_LAMPA, 0.16], FER, "metal");
  bx(L, [x, H_LAMPA + 0.05, z], [0.6, 0.12, 0.6], FER, "metal");
  cy(L, [x, H_LAMPA + 0.85, z], [0.7, 0.2, 0.7], FER, "metal");
  sp(L, [x, H_LAMPA + 1.05, z], [0.25, 0.25, 0.25], FER, "metal");
}
export const TETES_LAMPA: V3[] = LAMPADAIRES.map(([x, z]) => [x, H_LAMPA + 0.45, z]);
/** Banc en fer : pieds et accoudoirs verts, lattes de bois. */
function banc(L: ListeP, p: V3, ry: number): void {
  const M = tr(null, p, [0, ry, 0]);
  for (const s of [-1, 1]) {
    bx(L, [s * 1.35, 0.32, 0], [0.1, 0.64, 0.7], FER, "metal", undefined, M);
    bx(L, [s * 1.35, 0.85, -0.25], [0.1, 0.6, 0.1], FER, "metal", undefined, M);
  }
  for (let i = 0; i < 3; i++) bx(L, [0, 0.6, 0.22 - i * 0.2], [2.8, 0.06, 0.16], BOIS, "lisse", undefined, M);
  for (let i = 0; i < 2; i++) bx(L, [0, 0.95 + i * 0.24, -0.32], [2.8, 0.14, 0.05], BOIS, "lisse", [-0.15, 0, 0], M);
}
/** Arbre rond (tronc, houppier de sphères). */
function arbre(L: ListeP, x: number, z: number, g: number, s = 1): void {
  cy(L, [x, 1.4 * s, z], [0.45 * s, 2.8 * s, 0.45 * s], "#7A5234", "mat");
  const vert = ["#6CC06A", "#8AD06A", "#5AB07A"][g % 3];
  sp(L, [x, 3.9 * s, z], [3.4 * s, 3.0 * s, 3.4 * s], vert, "mat");
  sp(L, [x + 0.9 * s, 4.6 * s, z - 0.4 * s], [2.2 * s, 2.0 * s, 2.2 * s], vert, "mat");
  sp(L, [x - 0.8 * s, 4.4 * s, z + 0.6 * s], [2.0 * s, 1.8 * s, 2.0 * s], vert, "mat");
}
/** Panneau sur deux poteaux : planche + texture (0,08 devant). */
function panneau(L: ListeP, p: V3, ry: number, w: number, ratio: number, tex: ReturnType<typeof texRegle11>, y = 3.1): void {
  const M = tr(null, p, [0, ry, 0]);
  const h = w / ratio;
  for (const s of [-1, 1]) cy(L, [s * (w / 2 - 0.3), (y + h / 2) / 2, -0.12], [0.2, y + h / 2, 0.2], "#2E4A6A", "metal", undefined, M);
  bx(L, [0, y, -0.06], [w + 0.2, h + 0.2, 0.12], "#1E3A5A", "lisse", undefined, M);
  pq(L, [0, y, 0.02], [w, h], tex, { M, rug: 0.55 });
}

// ================================================================== Guirlandes et fils
type Fil = { a: V3; b: V3; fleche: number };
const FILS: Fil[] = [
  { a: [-PLACE.x, 7.0, -10], b: [PLACE.x, 7.0, -10], fleche: 1.4 },
  { a: [-PLACE.x, 7.2, -1.5], b: [PLACE.x, 7.2, -1.5], fleche: 1.5 },
  { a: [-PLACE.x, 7.0, 7.0], b: [PLACE.x, 7.0, 7.0], fleche: 1.4 },
  { a: [-10, 7.6, PLACE.zN], b: [-10, 7.2, PLACE.zS], fleche: 1.6 },
  { a: [10, 7.6, PLACE.zN], b: [10, 7.2, PLACE.zS], fleche: 1.6 },
];
const AMPOULES: V3[] = [];
const LANTERNES: Array<{ p: V3; c: string }> = [];
const fil = (f: Fil, u: number): V3 => [f.a[0] + (f.b[0] - f.a[0]) * u, f.a[1] + (f.b[1] - f.a[1]) * u - f.fleche * Math.sin(PI * u), f.a[2] + (f.b[2] - f.a[2]) * u];
function guirlandes(L: ListeP): void {
  const FANIONS = ["#FF5A6E", "#FFC93C", "#4FC3F7", "#9CCC65", "#BA68C8", "#FF8A50"];
  FILS.forEach((f, j) => {
    const l = Math.hypot(f.b[0] - f.a[0], f.b[2] - f.a[2]);
    const nb = Math.round(l / 0.7);
    let prev = fil(f, 0);
    for (let k = 1; k <= nb; k++) {
      const u = k / nb;
      const q = fil(f, u);
      seg(L, prev, q, 0.03, "#2A2A2E");
      if (k < nb) {
        if (k % 2) {
          // fanion (losange coloré qui pend)
          const ry = Math.atan2(f.b[0] - f.a[0], f.b[2] - f.a[2]) + PI / 2;
          bx(L, [q[0], q[1] - 0.32, q[2]], [0.42, 0.42, 0.03], FANIONS[(k + j) % FANIONS.length], "mat", [0, ry, PI / 4]);
        } else AMPOULES.push([q[0], q[1] - 0.12, q[2]]);
        if (k % 6 === 3) LANTERNES.push({ p: [q[0], q[1] - 0.75, q[2]], c: FANIONS[(k * 7 + j) % FANIONS.length] });
      }
      prev = q;
    }
  });
  // fils électriques entre les toits de la grand-rue
  for (let z = 24; z < RUE.z1 - 4; z += 9) seg(L, [-RUE.x, 8.6, z], [RUE.x, 8.6, z + 3], 0.03, "#222228");
}

// ================================================================== La ville (décor fixe)
function ville(): ListeP {
  const L = liste();
  // sol : prairie au-delà, pavés dans toute la ville
  bx(L, [0, -0.6, 0], [700, 1.0, 700], "#9CC46A", "mat");
  pq(L, [0, -0.08, 0], [700, 700], texHerbe([70, 70]), { r: [-PI / 2, 0, 0], rug: 0.95 });
  pq(L, [0, 0, -6], [184, 180], texPave([46, 45]), { r: [-PI / 2, 0, 0], rug: 0.8 });
  // bordure de la place (trottoirs légèrement surélevés devant les façades)
  MAISONS.forEach((m, g) => (m.special === "cordonnerie" ? (maison(L, m, g), cordonnerie(L)) : maison(L, m, g)));
  tour(L);
  fontaine(L);
  for (const [x, z] of LAMPADAIRES) lampadaire(L, x, z);
  for (const b of BANCS) banc(L, b.p, b.ry);
  for (const [x, z, g] of [[-15.6, -14.6, 0], [15.6, -14.6, 1], [-15.8, 12.0, 2], [15.8, 12.0, 0]] as Array<[number, number, number]>) arbre(L, x, z, g);
  // arbres des jardins et de la campagne
  for (let i = 0; i < 70; i++) {
    const a = alea(i * 3.1) * PI * 2;
    const r = 30 + alea(i * 5.7) * 80;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 6;
    if (Math.abs(x) < 26 && z > -30 && z < 76) continue;
    arbre(L, x, z, i, 0.8 + 0.5 * alea(i));
  }
  panneau(L, PANNEAU11, RY_PANNEAU11, 4.4, RATIO_R11, texRegle11());
  guirlandes(L);
  // la table d'anniversaire (scène 2) : nappe, gâteau à étages, assiettes
  const [tx, , tz] = TABLE_ANNIV;
  bx(L, [tx, 1.0, tz], [1.4, 0.08, 2.6], "#FFFFFF", "mat");
  bx(L, [tx, 0.88, tz], [1.46, 0.2, 2.66], "#FF9AB8", "mat");
  for (const a of [-1, 1]) for (const b of [-1, 1]) cy(L, [tx + a * 0.55, 0.5, tz + b * 1.1], [0.1, 1.0, 0.1], "#8A5E3A", "lisse");
  gateau(L, [tx, 1.04, tz], "#FFF0F4", "#FF7AA8");
  for (const dz of [-0.85, 0.85]) cy(L, [tx, 1.06, tz + dz], [0.36, 0.04, 0.36], "#F4F0EA", "lisse");
  return L;
}
/** Gâteau à deux étages, bougies. */
function gateau(L: ListeP, p: V3, c1: string, c2: string): void {
  cy(L, [p[0], p[1] + 0.2, p[2]], [0.9, 0.4, 0.9], c1, "lisse");
  cy(L, [p[0], p[1] + 0.42, p[2]], [0.94, 0.06, 0.94], c2, "lisse");
  cy(L, [p[0], p[1] + 0.6, p[2]], [0.6, 0.32, 0.6], c1, "lisse");
  for (let i = 0; i < 6; i++) sp(L, [p[0] + Math.cos(i) * 0.38, p[1] + 0.44, p[2] + Math.sin(i) * 0.38], [0.1, 0.1, 0.1], "#E8304A", "lisse");
}

let cache: ListeP | null = null;
/** Décor fixe (construit une fois). */
export function decor(): ListeP {
  if (!cache) cache = ville();
  return cache;
}

// ================================================================== Nuages et oiseaux
type Nuage = { c: V3; puffs: Array<{ o: V3; s: V3 }> };
export const NUAGES: Nuage[] = (() => {
  const out: Nuage[] = [];
  for (let i = 0; i < 46; i++) {
    const a = alea(i * 2.3 + 0.5) * PI * 2;
    const r = 8 + alea(i * 4.1) * 95;
    const c: V3 = [Math.cos(a) * r, NUAGES_Y + 2 + alea(i * 6.1) * 8, Math.sin(a) * r - 12];
    // pas de nuage pile dans le chemin de l'envol (le fils et la mère montent vers (-1.6, 50, -9))
    if (Math.hypot(c[0] + 1.6, c[2] + 9) < 9) continue;
    const puffs: Nuage["puffs"] = [];
    const n = 4 + Math.floor(alea(i * 9.3) * 3);
    for (let k = 0; k < n; k++) {
      const s = 5 + alea(i * 7 + k) * 5;
      puffs.push({ o: [(k - n / 2) * 3.4 + alea(i + k) * 1.5, alea(i * 3 + k) * 2.2, (alea(i * 5 + k) - 0.5) * 4], s: [s * 1.3, s * 0.75, s] });
    }
    out.push({ c, puffs });
  }
  return out;
})();
/** Vol d'oiseaux autour de la tour (altitude ≈ 30) : positions et battement d'ailes. */
export function oiseaux(T: number): Array<{ p: V3; ry: number; aile: number }> {
  const out: Array<{ p: V3; ry: number; aile: number }> = [];
  for (let i = 0; i < 14; i++) {
    const r = 6 + 5 * alea(i * 3.3);
    const w = 0.35 + 0.15 * alea(i * 1.7);
    const a = T * w + i * 0.45;
    const p: V3 = [-3.0 + Math.cos(a) * r, 29.5 + 3.0 * alea(i * 5.1) + 0.6 * Math.sin(T * 1.3 + i), -5.5 + Math.sin(a) * r];
    out.push({ p, ry: -a, aile: Math.sin(T * 14 + i * 2.1) });
  }
  return out;
}

// ================================================================== Ce qui s'anime
const CHAUDES = ["#FFC46A", "#FFD08A", "#FFB85C", "#FFCB78", "#FFDDA0"];
/** Éléments animés à l'instant T (`fb` = souvenir). */
export function anime(d: DonneesP, T: number, fb: boolean, cam: V3): ListeP {
  const L = liste();
  const e = E(d);
  decor();
  const ph = phase(d, T);
  // fenêtres
  const part = partFenetres(d, T, fb);
  for (const f of FEN) {
    const on = alea(f.i * 1.913 + 7) < part;
    if (on) bx(L, f.lp, [f.l, f.h, 0.08], CHAUDES[f.i % CHAUDES.length], "lum", undefined, f.M, Math.round((1.2 + 0.7 * alea(f.i * 1.7)) * 10) / 10);
    else bx(L, f.lp, [f.l, f.h, 0.08], ph < 0.5 || fb ? "#5A7E9E" : "#2A3450", "lisse", undefined, f.M);
  }
  // guirlandes : ampoules et lanternes de papier (allumées le soir de la fête)
  const gk = guirlande(d, T, fb);
  AMPOULES.forEach((p, i) => {
    if (gk > 0.05) {
      sp(L, p, [0.2, 0.24, 0.2], CHAUDES[i % CHAUDES.length], "lum", undefined, null, Math.round((2.2 + 0.6 * alea(i)) * gk * 10) / 10);
      if (i % 3 === 0) halo(L, p, 0.9, 0.25 * gk, cam);
    } else sp(L, p, [0.16, 0.2, 0.16], "#E8E2D6", "lisse");
  });
  if (gk > 0.05)
    LANTERNES.forEach((l, i) => {
      cy(L, l.p, [0.55, 0.7, 0.55], l.c, "lum", undefined, null, 1.3);
      cy(L, [l.p[0], l.p[1] + 0.38, l.p[2]], [0.3, 0.08, 0.3], "#2A2A2E", "mat");
      seg(L, [l.p[0], l.p[1] + 0.4, l.p[2]], [l.p[0], l.p[1] + 0.75, l.p[2]], 0.02, "#2A2A2E");
      if (i % 2 === 0) halo(L, l.p, 1.2, 0.2, cam);
    });
  // lampadaires (allumés au crépuscule)
  const lk = fb ? 0 : ph < 0.8 ? 0 : 1;
  TETES_LAMPA.forEach((p) => {
    bx(L, p, [0.5, 0.7, 0.5], lk ? "#FFD49A" : "#F2EEE4", lk ? "lum" : "lisse", undefined, null, 2.4);
    if (lk) halo(L, p, 1.8, 0.35, cam);
  });
  // horloge : aiguilles (petite, grande) ; cloche
  const hh = heure(d, T);
  const ah = ((hh % 12) / 12) * PI * 2;
  const am = ((hh % 1) * PI * 2);
  for (const [a, l, ep, z] of [[ah, 1.05, 0.16, 0.14], [am, 1.5, 0.1, 0.2]] as Array<[number, number, number, number]>) {
    const M = tr(null, [CADRAN[0], CADRAN[1], CADRAN[2] + z], [0, 0, -a]);
    bx(L, [0, l / 2 - 0.15, 0], [ep, l, 0.04], "#1E2A44", "lisse", undefined, M);
  }
  sp(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.24], [0.2, 0.2, 0.08], "#C8A04A", "metal");
  const Cm = tr(null, [TOUR.x, TOUR.h + 2.9, TOUR.z], [cloche(d, T), 0, 0]);
  cy(L, [0, -0.8, 0], [1.5, 1.4, 1.5], "#D8A84A", "metal", undefined, Cm);
  cy(L, [0, -0.1, 0], [0.8, 0.3, 0.8], "#D8A84A", "metal", undefined, Cm);
  bx(L, [0, 0.15, 0], [2.6, 0.2, 0.25], "#5A3A22", "mat", undefined, Cm);
  // fontaine : jet d'eau
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    const u = (T * 1.2 + i * 0.13) % 1;
    sp(L, [FONTAINE[0] + Math.cos(a) * (0.4 + 0.9 * u), 2.6 + 0.9 * Math.sin(PI * u) - 0.5 * u, FONTAINE[2] + Math.sin(a) * (0.4 + 0.9 * u)], [0.14, 0.2, 0.14], "#BFEAFA", "lisse");
  }
  // nuages (couleur selon l'heure : dessus clair, dessous ombré)
  const amb = ambiance(d, T, fb);
  for (const n of NUAGES) {
    const dx = 0.4 * T;
    for (const q of n.puffs) sp(L, [n.c[0] + q.o[0] + dx, n.c[1] + q.o[1], n.c[2] + q.o[2]], q.s, amb.nuageC, "sans");
    sp(L, [n.c[0] + dx, n.c[1] - 1.2, n.c[2]], [n.puffs.length * 3.6, 2.4, 6], amb.nuageO, "sans");
  }
  // oiseaux
  if (!fb)
    for (const o of oiseaux(T)) {
      const M = tr(null, o.p, [0, o.ry, 0]);
      bx(L, [0, 0, 0], [0.3, 0.26, 0.7], "#F4F2EE", "mat", undefined, M);
      bx(L, [0, 0.05, 0.42], [0.18, 0.16, 0.2], "#2A2A2E", "mat", undefined, M);
      for (const s of [-1, 1]) bx(L, [s * 0.5, 0.06, 0], [0.9, 0.05, 0.38], "#E8E6E2", "mat", [0, 0, s * 0.6 * o.aile], M);
    }
  // empreintes de fonte dans les pavés (elles restent)
  if (!fb)
    for (const em of empreintes(d)) {
      if (T < em.t) continue;
      const M = tr(null, [em.p[0], 0.02, em.p[2]], [0, em.ry, 0]);
      bx(L, [0, 0, 0.05], [0.72, 0.05, 0.96], "#5A4E42", "mat", undefined, M);
      bx(L, [0, 0.01, 0.05], [0.58, 0.05, 0.8], "#3A322C", "mat", undefined, M);
    }
  // chaussures posées : celles du fils au pied du banc, les sabots de fonte de la mère (ils tombent lourdement)
  if (!fb) {
    const cp = chaussuresPosees(d, T);
    const b = BANCS[1];
    if (cp.fils) for (const s of [-1, 1]) chaussurePosee(L, [b.p[0] + Math.sin(b.ry) * 1.0 + s * 0.35 * Math.cos(b.ry), 0, b.p[2] + Math.cos(b.ry) * 1.0 - s * 0.35 * Math.sin(b.ry)], b.ry + 0.2 * s, false);
    if (cp.mere >= 0) {
      const [mx, , mz] = [MERE_FETE[0] + 0.7, 0, MERE_FETE[2] + 0.6];
      const y = 0.35 * (1 - cp.mere);
      for (const s of [-1, 1]) chaussurePosee(L, [mx + s * 0.34, y, mz + 0.1 * s], -0.8 + 0.15 * s, true);
    }
  }
  // le souvenir : la table d'anniversaire, gâteau et bougie-chiffre (« 7 », puis « 10 »)
  if (fb) {
    const [tx, , tz] = FB_TABLE;
    bx(L, [tx, 1.0, tz], [2.6, 0.08, 1.4], "#FFFFFF", "mat");
    bx(L, [tx, 0.88, tz], [2.66, 0.2, 1.46], "#9AD0F5", "mat");
    for (const a of [-1, 1]) for (const b of [-1, 1]) cy(L, [tx + a * 1.1, 0.5, tz + b * 0.55], [0.1, 1.0, 0.1], "#8A5E3A", "lisse");
    gateau(L, [tx, 1.04, tz], "#FFF8E8", "#7AC8F0");
    const n = estDix(d, T) ? "10" : "7";
    pq(L, [tx, 2.05, tz + 0.02], [0.7, 0.7], texChiffre(n), { alpha: true, rug: 0.6 });
    const fl: V3 = [tx, 2.5, tz + 0.04];
    sp(L, fl, [0.08, 0.16, 0.08], "#FFD27A", "lum", undefined, null, 3);
    halo(L, fl, 0.7, 0.6, cam);
  }
  // panneau « RÈGLE N°12 / DEMAIN » (la nuit de la fin)
  if (!fb && T >= e.s8 - 0.1) {
    const M = tr(null, PANNEAU12, [0, RY_PANNEAU12, 0]);
    const w = 3.8;
    const h = w / RATIO_R12;
    for (const s of [-1, 1]) cy(L, [s * (w / 2 - 0.3), 1.6, -0.12], [0.2, 3.2, 0.2], "#2E4A6A", "metal", undefined, M);
    bx(L, [0, 2.9, -0.06], [w + 0.2, h + 0.2, 0.12], "#1E3A5A", "lisse", undefined, M);
    pq(L, [0, 2.9, 0.02], [w, h], texRegle12(), { M, lum: 0.9 });
    // petite lampe au-dessus du panneau
    bx(L, [0, 2.9 + h / 2 + 0.25, 0.25], [0.8, 0.12, 0.3], "#FFE8B0", "lum", undefined, M, 2.0);
  }
  // traînées d'étincelles des envols
  for (const tr0 of traines(d, T)) etincelle(L, tr0.p, 0.55 * tr0.gros * (0.5 + 0.5 * tr0.k), Math.min(1.6, 1.6 * tr0.k), cam);
  return L;
}
/** Halo additif tourné vers la caméra ; grossit un peu avec la distance pour rester lisible. */
export function halo(L: ListeP, p: V3, s0: number, f: number, cam: V3): void {
  const dist = Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
  const s = s0 * (0.6 + 0.012 * dist);
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  const q = Math.round(f * 10) / 10;
  if (q > 0) pq(L, p, [s, s], texHalo(), { r: [rx, ry, 0], brut: q, additif: true });
}
export { AMPOULES, LANTERNES };
