/**
 * « Dans ce cinéma, l'écran garde un spectateur » (projection) — les décors (listes de boîtes, cylindres et plaques, cf. objets.tsx) et leurs accessoires animés.
 * Un vieux cinéma de quartier art déco, la nuit : velours bordeaux, dorures ternies, moquette à éventails, appliques en éventail, enseigne « CINÉMA L'ÉCLIPSE » (nom inventé).
 * 0 la salle (gradins, rangs A→J, scène, rideaux, cadre doré ; DERRIÈRE l'ouverture de l'écran, le décor 3D du film projeté : western, film de fusées, quai de nuit),
 * 1 la cabine (projecteur à bobines, hublots, bureau, registre, escalier), 2 l'entrée (rue, marquise, hall, guichet), 3 le couloir des affiches.
 */
import { AFFICHES, texAffiche, texCouverture, texEnseigne, texGenerique, texLame, texMoquette, texPanneau, texRang, texRegistre, texVapeur, texVelours, texCielFilm } from "./toile";
import { CAB, COULOIR, ECRAN, PLACE_ADO, PLACE_DAME, RANGS, SCENE_H, XS, Z_ECRAN, Z_SCENE, appliques, assise, film, generique, ligneManuscrite, ouvertureRegistre, periode, siege, yRang, zRang, E, type DonneesP, type Film } from "./histoire";
import { bx, cy, liste, pq, type Liste } from "./objets";
import { seauPopcorn } from "./persos";
import { PI, alea, borne, k01, tr, type V3 } from "./poses";

const OR = "#B8903E";
const OR_F = "#8A6A2A";
const VELOURS = "#5A1222";
const BOIS = "#4A2A1C";
const RX = -PI / 2;

/** Applique en éventail (rayons émissifs + coupelle dorée), face vers `ry`. `lum` = allumage. */
export function eventail(L: Liste, p: V3, ry: number, lum: number, e = 1): void {
  const M = tr(null, p, [0, ry, 0], e);
  bx(L, [0, -0.1, 0.02], [0.7, 0.12, 0.12], OR, "metal", undefined, M);
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + (i * 1.8) / 4;
    bx(L, [Math.sin(a) * 0.28, 0.18 + Math.cos(a) * 0.12, 0.06], [0.12, 0.46, 0.05], "#FFD9A0", "lum", [0, 0, -a], M, 0.25 + 2.3 * lum);
  }
  bx(L, [0, 0.05, 0.0], [0.82, 0.06, 0.06], OR_F, "metal", undefined, M);
}

// ================================================================== 0 — LA SALLE
function decorSalle(): Liste {
  const L = liste();
  // ---- sol de l'avant-scène, gradins, allée en rampe, passerelle du fond
  pq(L, [0, 0.0, -7.8], [17.2, 4.0], texMoquette([6, 1.4]), { r: [RX, 0, 0], rug: 0.95 });
  bx(L, [0, -0.25, -7.8], [17.2, 0.5, 4.0], "#2A0A12");
  for (let r = 1; r < 10; r++) {
    const y = yRang(r);
    const z = zRang(r);
    for (const s of [-1, 1]) bx(L, [s * 4.8, y / 2, z], [7.6, y, 1.6], "#3A0C16");
    // nez de marche doré (petit liseré)
    for (const s of [-1, 1]) bx(L, [s * 4.8, y - 0.01, z - 0.79], [7.6, 0.04, 0.04], OR_F, "metal");
  }
  for (const s of [-1, 1]) bx(L, [s * 4.8, -0.05, zRang(0)], [7.6, 0.1, 1.6], "#3A0C16");
  bx(L, [0, 0.94, 2.2], [1.9, 0.12, 16.15], "#4A0E1A", "mat", [-0.124, 0, 0]);
  bx(L, [0, 1.0, 10.7], [17.2, 2.0, 1.0], "#3A0C16");
  // ---- les fauteuils (dossiers, accoudoirs, joues de rang avec la lettre)
  for (let r = 0; r < 10; r++) {
    const y = yRang(r);
    const z = zRang(r);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const x = s * XS[i];
        bx(L, [x, y + 0.92, z + 0.4], [0.9, 1.12, 0.16], "#8A1626", "mat", [0.1, 0, 0]);
        bx(L, [x, y + 1.47, z + 0.45], [0.92, 0.06, 0.2], OR_F, "metal", [0.1, 0, 0]);
        bx(L, [x, y + 0.92, z + 0.5], [0.94, 1.14, 0.06], "#3A0A12", "mat", [0.1, 0, 0]);
        bx(L, [x, y + 0.12, z + 0.2], [0.16, 0.24, 0.16], "#1A1418", "lisse");
      }
      for (let i = 0; i <= 6; i++) {
        const x = s * (1.0 + i * 1.1);
        bx(L, [x, y + 0.6, z + 0.05], [0.12, 0.08, 0.66], "#2A1A16", "lisse");
        bx(L, [x, y + 0.3, z + 0.2], [0.08, 0.55, 0.08], "#1A1418", "lisse");
      }
      // joue de rang côté allée + plaque de laiton (lettre) + veilleuse d'allée
      bx(L, [s * 0.98, y + 0.5, z + 0.1], [0.08, 1.0, 0.95], BOIS, "lisse");
      pq(L, [s * 0.93, y + 0.68, z + 0.05], [0.34, 0.34], texRang(RANGS[r]), { r: [0, s > 0 ? -PI / 2 : PI / 2, 0], rug: 0.35, metal: 0.4 });
      bx(L, [s * 0.92, y + 0.12, z - 0.25], [0.04, 0.07, 0.14], "#FFC070", "lum", undefined, null, 2.2);
    }
  }
  // ---- murs latéraux : velours, pilastres dorés
  for (const s of [-1, 1]) {
    bx(L, [s * 8.85, 5.75, -0.6], [0.5, 11.5, 23.6], VELOURS);
    pq(L, [s * 8.58, 5.2, -0.6], [23.4, 10.2], texVelours([12, 3]), { r: [0, s > 0 ? -PI / 2 : PI / 2, 0], rug: 0.95 });
    for (let k = 0; k < 6; k++) {
      const z = -10 + k * 4.1;
      bx(L, [s * 8.45, 5.6, z], [0.3, 11.2, 0.5], OR_F, "metal");
      bx(L, [s * 8.4, 10.9, z], [0.42, 0.4, 0.7], OR, "metal");
    }
    bx(L, [s * 8.5, 0.5, -0.6], [0.2, 1.0, 23.4], "#2A0A10");
  }
  // ---- plafond à caissons
  bx(L, [0, 11.75, -0.6], [17.8, 0.5, 23.8], "#1E0A10", "sans");
  for (let k = 0; k < 6; k++) bx(L, [0, 11.42, -10 + k * 4.1], [17.2, 0.2, 0.3], OR_F, "sans");
  // ---- mur du fond : cabine (hublots), portes capitonnées, SORTIE
  bx(L, [0, 5.75, 11.45], [17.8, 11.5, 0.5], "#3A0E18");
  for (const [x, y, d] of [[0, 7.35, 0.9], [2.1, 7.1, 0.7]] as Array<[number, number, number]>) {
    cy(L, [x, y, 11.15], [d + 0.3, 0.14, d + 0.3], OR, "metal", [PI / 2, 0, 0]);
    cy(L, [x, y, 11.17], [d, 0.12, d], "#0A0608", "lisse", [PI / 2, 0, 0]);
  }
  cy(L, [0, 7.35, 11.12], [0.5, 0.1, 0.5], "#FFF4E0", "lum", [PI / 2, 0, 0], null, 4.0);
  for (const s of [-1, 1]) {
    bx(L, [s * 6.4, 3.3, 11.17], [2.2, 2.6, 0.1], "#6A1A22", "mat");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bx(L, [s * 6.4 - 0.75 + i * 0.5, 2.4 + j * 0.6, 11.11], [0.06, 0.06, 0.04], OR, "metal");
    pq(L, [s * 6.4, 5.0, 11.1], [1.2, 0.36], texPanneau(["SORTIE"], "#04140C", "#3BFF9A", 384, 116), { r: [0, PI, 0], lum: 1.6 });
  }
  // ---- la scène, son nez doré, les marches
  bx(L, [0, SCENE_H / 2, -11.1], [17.2, SCENE_H, 2.6], "#2A120E", "lisse");
  bx(L, [0, SCENE_H + 0.02, -9.84], [17.2, 0.06, 0.1], OR, "metal");
  bx(L, [0, 0.12, Z_SCENE + 0.3], [2.4, 0.24, 0.6], "#2A120E", "lisse");
  bx(L, [0, 0.35, Z_SCENE - 0.3 + 0.3], [2.4, 0.22, 0.01], OR_F, "metal");
  bx(L, [0, 0.35, Z_SCENE - 0.15], [2.4, 0.47 - 0.24, 0.3], "#2A120E", "lisse");
  // ---- le cadre de scène (mur percé de l'ouverture de l'écran), moulures, rideaux, lambrequin
  const zc = Z_ECRAN + 0.0;
  bx(L, [-7.85, 5.75, zc - 0.1], [1.7, 11.5, 0.4], "#3A0E18");
  bx(L, [7.85, 5.75, zc - 0.1], [1.7, 11.5, 0.4], "#3A0E18");
  bx(L, [0, 10.0, zc - 0.1], [17.4, 3.2, 0.4], "#3A0E18");
  bx(L, [0, ECRAN.y1 + 0.12, zc + 0.15], [14.6, 0.24, 0.16], OR, "metal");
  for (const s of [-1, 1]) bx(L, [s * 7.12, (ECRAN.y0 + ECRAN.y1) / 2 + 0.1, zc + 0.15], [0.24, ECRAN.y1 - ECRAN.y0 + 0.2, 0.16], OR, "metal");
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const x = s * (6.55 + i * 0.22);
      bx(L, [x, 5.4, zc + 0.55 + (i % 2) * 0.12], [0.26, 9.6, 0.2], i % 2 ? "#7A1020" : "#9A1A2A");
    }
  for (let i = 0; i < 34; i++) bx(L, [-8.25 + i * 0.5, 9.4, zc + 0.75 + (i % 2) * 0.08], [0.52, 1.6, 0.16], i % 2 ? "#7A1020" : "#9A1A2A");
  bx(L, [0, 8.55, zc + 0.86], [17.0, 0.12, 0.1], OR, "metal");
  for (let i = 0; i < 68; i++) bx(L, [-8.4 + i * 0.25, 8.4, zc + 0.88], [0.05, 0.26, 0.05], OR, "metal");
  // ---- côté « film » : coulisses sombres (bords de l'ouverture vus de biais)
  for (const s of [-1, 1]) bx(L, [s * 20, 8, -23], [1, 20, 22], "#0A0808");
  return L;
}

// ================================================================== Décors des FILMS (derrière l'écran ; palette désaturée/sépia)
function solFilm(L: Liste, c: string): void {
  bx(L, [0, SCENE_H - 0.25, -23.2], [40, 0.5, 21.6], c);
}
function cielFilm(L: Liste, n: number): void {
  pq(L, [0, 12, -33.5], [60, 30], texCielFilm(n), { brut: 1.0 });
}
function filmWestern(): Liste {
  const L = liste();
  solFilm(L, "#C4A47C");
  cielFilm(L, 0);
  cy(L, [9, 13.5, -33.2], [3.4, 0.1, 3.4], "#FFF2D0", "lum", [PI / 2, 0, 0], null, 1.6);
  // mesas
  for (const [x, z, w, h, dd] of [[-17, -30, 8, 6, 4], [-8, -31, 5, 8.5, 3], [12, -30.5, 9, 5, 4], [21, -29, 5, 7, 3]] as Array<[number, number, number, number, number]>) {
    bx(L, [x, SCENE_H + h / 2, z], [w, h, dd], "#A47E5C");
    bx(L, [x, SCENE_H + h + 0.2, z], [w * 0.8, 0.4, dd * 0.8], "#B48C68");
    bx(L, [x - w * 0.42, SCENE_H + 0.8, z + dd * 0.4], [w * 0.4, 1.6, 1.2], "#9A7656");
  }
  // le saloon
  bx(L, [-9.6, SCENE_H + 2.6, -19.5], [5.4, 5.2, 0.4], "#8A6A4C");
  bx(L, [-9.6, SCENE_H + 5.6, -19.5], [4.4, 1.0, 0.3], "#7A5A40");
  pq(L, [-9.6, SCENE_H + 4.6, -19.25], [3.0, 0.75], texPanneau(["SALOON"], "#6A4A30", "#EBDDBE", 512, 128), { rug: 0.9 });
  bx(L, [-9.6, SCENE_H + 1.3, -19.25], [1.4, 2.0, 0.1], "#3A2A1C");
  bx(L, [-9.6, SCENE_H + 3.1, -18.5], [5.6, 0.12, 1.8], "#6A4E36");
  for (const x of [-12.1, -7.1]) bx(L, [x, SCENE_H + 1.5, -17.7], [0.16, 3.0, 0.16], "#6A4E36");
  // cactus, rochers, barrière, tonneaux
  for (const [x, z, h] of [[-5.6, -14.6, 2.6], [6.4, -16.4, 3.2], [-12, -23, 2.4], [9.5, -22, 2.0]] as Array<[number, number, number]>) {
    bx(L, [x, SCENE_H + h / 2, z], [0.42, h, 0.42], "#6E7656");
    bx(L, [x + 0.42, SCENE_H + h * 0.6, z], [0.5, 0.3, 0.3], "#6E7656");
    bx(L, [x + 0.62, SCENE_H + h * 0.78, z], [0.3, 0.6, 0.3], "#6E7656");
    bx(L, [x - 0.4, SCENE_H + h * 0.45, z], [0.4, 0.26, 0.28], "#6E7656");
    bx(L, [x - 0.55, SCENE_H + h * 0.6, z], [0.26, 0.5, 0.28], "#6E7656");
  }
  for (let i = 0; i < 7; i++) bx(L, [-6 + alea(i) * 14, SCENE_H + 0.2, -13.6 - alea(i + 9) * 12], [0.5 + alea(i + 3) * 0.8, 0.4 + alea(i + 5) * 0.4, 0.6], "#9A7A5C", "mat", [0, alea(i) * 3, 0]);
  for (let i = 0; i < 6; i++) bx(L, [2 + i * 1.6, SCENE_H + 0.6, -24], [0.14, 1.2, 0.14], "#6A4E36");
  bx(L, [6, SCENE_H + 1.0, -24], [9.6, 0.1, 0.08], "#6A4E36");
  bx(L, [6, SCENE_H + 0.55, -24], [9.6, 0.1, 0.08], "#6A4E36");
  cy(L, [-6.6, SCENE_H + 0.45, -18.2], [0.7, 0.9, 0.7], "#6A4A30", "mat");
  return L;
}
function filmFusee(): Liste {
  const L = liste();
  solFilm(L, "#75706A");
  cielFilm(L, 1);
  for (let i = 0; i < 6; i++) cy(L, [-12 + alea(i) * 24, SCENE_H + 0.03, -16 - alea(i + 4) * 14], [1.4 + alea(i) * 2, 0.1, 1.2 + alea(i) * 1.6], "#5E5A54");
  // la fusée (corps, hublots, ailerons, coiffe en gradins)
  const x = 3.4;
  const z = -21;
  for (let k = 0; k < 6; k++) bx(L, [x, SCENE_H + 0.8 + k * 1.3, z], [1.7, 1.3, 1.7], k % 2 ? "#BEB8AC" : "#CAC4B8", "lisse");
  for (let k = 0; k < 4; k++) bx(L, [x, SCENE_H + 8.4 + k * 0.45, z], [1.4 - k * 0.32, 0.45, 1.4 - k * 0.32], k === 3 ? "#A0443A" : "#C2BCB0", "lisse");
  for (const [dx, dz] of [[1.15, 0], [-1.15, 0], [0, 1.15], [0, -1.15]]) bx(L, [x + dx, SCENE_H + 0.9, z + dz], [dx ? 0.6 : 0.12, 1.8, dz ? 0.6 : 0.12], "#A0443A");
  cy(L, [x, SCENE_H + 5.0, z + 0.87], [0.6, 0.06, 0.6], "#FFE6B0", "lum", [PI / 2, 0, 0], null, 1.6);
  // la tour de lancement (treillis)
  for (const [dx, dz] of [[2.0, -0.6], [2.0, 0.6], [3.2, -0.6], [3.2, 0.6]]) bx(L, [x + dx, SCENE_H + 5.5, z + dz], [0.12, 11, 0.12], "#6A6660", "metal");
  for (let k = 0; k < 10; k++) bx(L, [x + 2.6, SCENE_H + 0.6 + k * 1.1, z], [1.3, 0.08, 1.3], "#6A6660", "metal");
  bx(L, [x + 1.3, SCENE_H + 7.6, z], [1.2, 0.12, 0.3], "#6A6660", "metal");
  bx(L, [x, SCENE_H + 0.05, z], [4, 0.1, 4], "#5A5650", "lisse");
  // rochers
  for (let i = 0; i < 6; i++) bx(L, [-10 + alea(i + 20) * 8, SCENE_H + 0.3, -14 - alea(i + 30) * 10], [0.8 + alea(i) * 1.2, 0.6 + alea(i + 1) * 0.6, 0.9], "#5E5A54", "mat", [0, alea(i) * 3, 0]);
  return L;
}
function filmQuai(): Liste {
  const L = liste();
  // quai (côté gauche), voie en contrebas (droite), wagon aux fenêtres éclairées
  bx(L, [-8, SCENE_H - 0.25, -23.2], [25, 0.5, 21.6], "#4E4A44");
  bx(L, [4.5, SCENE_H - 0.02, -23.2], [0.5, 0.06, 21.6], "#B8A878");
  bx(L, [13, -0.6, -23.2], [17, 0.5, 21.6], "#2E2A26");
  for (const x of [6.4, 8.0]) bx(L, [x, -0.28, -23.2], [0.14, 0.16, 21.6], "#8A8680", "metal");
  for (let k = 0; k < 14; k++) bx(L, [7.2, -0.33, -13 - k * 1.5], [2.6, 0.1, 0.3], "#3A3026");
  cielFilm(L, 2);
  // wagon
  bx(L, [7.2, 2.6, -24], [3.2, 4.2, 14], "#3A4640", "lisse");
  bx(L, [7.2, 4.85, -24], [3.0, 0.3, 14], "#2A322E");
  for (let k = 0; k < 6; k++) bx(L, [5.58, 3.0, -18.5 - k * 2.2], [0.06, 1.1, 1.4], "#FFD9A0", "lum", undefined, null, 1.4);
  // réverbère, banc, colonnes de la marquise du quai, panneau
  cy(L, [-3.4, SCENE_H + 2.4, -17], [0.18, 4.8, 0.18], "#2A2824", "metal");
  bx(L, [-3.4, SCENE_H + 5.0, -17], [0.6, 0.7, 0.6], "#2A2824", "metal");
  bx(L, [-3.4, SCENE_H + 4.95, -17], [0.46, 0.5, 0.46], "#FFE2B0", "lum", undefined, null, 2.6);
  bx(L, [-5.2, SCENE_H + 0.5, -19.5], [2.4, 0.12, 0.7], "#5A4632", "lisse");
  bx(L, [-5.2, SCENE_H + 0.95, -19.8], [2.4, 0.7, 0.1], "#5A4632", "lisse");
  for (const x of [-6.2, -4.2]) bx(L, [x, SCENE_H + 0.25, -19.5], [0.1, 0.5, 0.6], "#2A2824", "metal");
  for (let k = 0; k < 4; k++) {
    bx(L, [-8.5, SCENE_H + 4.5, -14 - k * 5], [0.3, 9, 0.3], "#3A3632", "metal");
    bx(L, [1.5, SCENE_H + 4.5, -14 - k * 5], [0.3, 9, 0.3], "#3A3632", "metal");
  }
  bx(L, [-3.5, SCENE_H + 9.1, -21], [11, 0.3, 18], "#2A2622", "sans");
  bx(L, [0.8, SCENE_H + 6.0, -19], [2.2, 0.08, 0.08], "#2A2824", "metal");
  pq(L, [0.8, SCENE_H + 5.5, -19], [1.8, 0.62], texPanneau(["QUAI 3"], "#E8E0CC", "#2A2824", 512, 176), { rug: 0.8 });
  return L;
}
function filmNoir(): Liste {
  return liste();
}
const FILMS: Record<Film, () => Liste> = { western: filmWestern, fusee: filmFusee, quai: filmQuai, generique: filmNoir };
const memoFilm = new Map<Film, Liste>();
export const decorFilm = (fm: Film): Liste => {
  let l = memoFilm.get(fm);
  if (!l) {
    l = FILMS[fm]();
    memoFilm.set(fm, l);
  }
  return l;
};

// ================================================================== 1 — LA CABINE (et l'escalier)
function decorCabine(): Liste {
  const L = liste();
  // plancher, murs, plafond
  bx(L, [0, -0.25, 0], [8.8, 0.5, 6.8], "#3A2A20", "lisse");
  for (let i = 0; i < 9; i++) bx(L, [-4 + i, 0.004, 0], [0.03, 0.01, 6.6], "#2A1C14");
  bx(L, [0, 4.45, 0], [8.8, 0.5, 6.8], "#2A2420", "sans");
  // mur avant (vers la salle) percé des deux hublots
  const zf = -3.25;
  const trous = [[CAB.hublot[0], CAB.hublot[1], 0.9], [CAB.hublotV[0], CAB.hublotV[1], 0.7]] as Array<[number, number, number]>;
  bx(L, [-2.6, 2.1, zf], [3.2, 4.2, 0.5], "#5A4A3E");
  bx(L, [3.35, 2.1, zf], [1.7, 4.2, 0.5], "#5A4A3E");
  bx(L, [1.05, 0.65, zf], [2.9, 1.3, 0.5], "#5A4A3E");
  bx(L, [1.05, 3.4, zf], [2.9, 1.6, 0.5], "#5A4A3E");
  bx(L, [1.05, 1.95, zf], [1.2, 1.3, 0.5], "#5A4A3E");
  for (const [x, y, dd] of trous) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      bx(L, [x + Math.sin(a) * dd * 0.5, y + Math.cos(a) * dd * 0.5, zf + 0.27], [dd * 0.42, 0.1, 0.08], OR, "metal", [0, 0, -a]);
    }
  }
  bx(L, [-4.65, 2.1, 0], [0.5, 4.2, 6.8], "#5A4A3E");
  bx(L, [4.65, 2.1, 0], [0.5, 4.2, 6.8], "#5A4A3E");
  // mur du fond avec la porte (vers l'escalier)
  bx(L, [-1.1, 2.1, 3.65], [6.6, 4.2, 0.5], "#5A4A3E");
  bx(L, [3.9, 2.1, 3.65], [1.1, 4.2, 0.5], "#5A4A3E");
  bx(L, [2.55, 3.6, 3.65], [1.6, 1.2, 0.5], "#5A4A3E");
  bx(L, [1.72, 1.5, 3.65], [0.08, 3.0, 0.6], BOIS, "lisse");
  bx(L, [3.38, 1.5, 3.65], [0.08, 3.0, 0.6], BOIS, "lisse");
  // le projecteur : socle, carter de lampe (ouïes), mécanisme, objectif
  bx(L, [0, 0.55, -1.3], [1.0, 1.1, 1.2], "#2E3A36", "lisse");
  bx(L, [0, 1.6, -1.0], [0.9, 1.0, 1.8], "#3A4A44", "lisse");
  for (let i = 0; i < 5; i++) bx(L, [0.46, 1.4 + i * 0.12, -0.6], [0.04, 0.05, 0.6], "#1A2220", "lisse");
  bx(L, [0, 1.95, -2.15], [0.7, 0.8, 0.5], "#2A3632", "lisse");
  cy(L, [0, 1.95, -2.6], [0.32, 0.55, 0.32], "#1A1A1C", "metal", [PI / 2, 0, 0]);
  cy(L, [0, 1.95, -2.88], [0.26, 0.04, 0.26], "#FFF6E0", "lum", [PI / 2, 0, 0], null, 3.0);
  cy(L, [0, 2.25, -0.2], [0.24, 0.5, 0.24], "#2A3632", "metal");
  bx(L, [0, 1.5, 0.15], [0.05, 0.05, 0.05], "#FF5A3A", "lum", undefined, null, 2.0);
  // le bureau du projectionniste, la lampe verte, les boîtes de films
  // bureau profond (le registre ouvert y tient en long), lampe verte dans le coin du fond
  bx(L, [CAB.desk[0], 1.0, CAB.desk[2]], [1.3, 0.1, 2.0], BOIS, "lisse");
  for (const [dx, dz] of [[-0.55, -0.9], [0.55, -0.9], [-0.55, 0.9], [0.55, 0.9]]) bx(L, [CAB.desk[0] + dx, 0.48, CAB.desk[2] + dz], [0.1, 0.96, 0.1], BOIS, "lisse");
  const lp: V3 = [CAB.desk[0] - 0.5, 0, CAB.desk[2] + 0.92];
  bx(L, [lp[0], 1.08, lp[2]], [0.26, 0.06, 0.2], OR_F, "metal");
  bx(L, [lp[0], 1.3, lp[2]], [0.04, 0.4, 0.04], OR_F, "metal");
  bx(L, [lp[0], 1.52, lp[2] - 0.07], [0.5, 0.14, 0.24], "#1E5A34", "lisse");
  bx(L, [lp[0], 1.44, lp[2] - 0.07], [0.4, 0.03, 0.16], "#FFE2A8", "lum", undefined, null, 1.3);
  for (let k = 0; k < 3; k++) {
    bx(L, [-4.2, 0.9 + k * 1.0, -0.4], [0.5, 0.06, 4.0], BOIS, "lisse");
    for (let i = 0; i < 6; i++) cy(L, [-4.15, 1.08 + k * 1.0, -2.0 + i * 0.62], [0.55, 0.3, 0.55], i % 2 ? "#6A6E72" : "#8A6A3A", "metal", [0, 0, PI / 2]);
  }
  // affichette « SILENCE — PROJECTION »
  pq(L, [-2.6, 2.75, zf + 0.27], [1.4, 0.5], texPanneau(["SILENCE", "PROJECTION"], "#F0E6CC", "#5A1A14", 512, 180), { rug: 0.8 });
  // l'escalier (descend vers +z), ses murs, l'ampoule nue
  for (let k = 0; k < 18; k++) {
    const z = 3.9 + k * 0.34;
    const y = -k * 0.228;
    bx(L, [2.55, y - 0.12, z], [1.6, 0.24, 0.36], "#3A2A20", "lisse");
    bx(L, [2.55, y - 0.005, z - 0.16], [1.6, 0.02, 0.04], OR_F, "metal");
  }
  bx(L, [2.55, -2.5, 6.4], [1.6, 5.0, 6.0], "#241A14", "mat", [-0.588, 0, 0]);
  for (const x of [1.5, 3.6]) bx(L, [x, -0.6, 6.6], [0.5, 7.6, 6.4], "#4A3C32");
  bx(L, [2.55, 4.45, 6.6], [2.6, 0.5, 6.4], "#2A2420", "sans");
  bx(L, [1.82, 0.4, 6.6], [0.08, 0.08, 6.2], OR_F, "metal", [-0.588, 0, 0]);
  // la salle vue par les hublots, en contrebas (écran lointain, dossiers)
  bx(L, [0, -5.7, -18], [30, 0.5, 30], "#140608");
  for (let r = 0; r < 8; r++) for (let s = -1; s <= 1; s += 2) bx(L, [s * 4.2, -4.6 + r * 0.2, -10.5 - r * 1.6], [7, 0.9, 0.2], "#3A0A12");
  return L;
}

// ================================================================== 2 — L'ENTRÉE (rue, marquise, hall, guichet)
function decorEntree(): Liste {
  const L = liste();
  // la rue : trottoir, bordure, chaussée, réverbère
  bx(L, [0, -0.25, 2.5], [40, 0.5, 5.0], "#5A5654", "lisse");
  for (let i = 0; i < 20; i++) bx(L, [-19 + i * 2, 0.003, 2.5], [0.03, 0.01, 5.0], "#46423F");
  bx(L, [0, -0.15, 5.1], [40, 0.3, 0.3], "#7A7672", "lisse");
  bx(L, [0, -0.45, 11], [40, 0.5, 12], "#1E1E22", "lisse");
  for (let i = 0; i < 6; i++) bx(L, [-15 + i * 6, -0.19, 8.0], [2.4, 0.02, 0.2], "#C8C4B8");
  cy(L, [6.8, 2.6, 4.2], [0.18, 5.2, 0.18], "#1E1E22", "metal");
  bx(L, [6.8, 5.35, 4.2], [0.55, 0.7, 0.55], "#1E1E22", "metal");
  bx(L, [6.8, 5.3, 4.2], [0.42, 0.5, 0.42], "#FFE0A8", "lum", undefined, null, 2.4);
  // la façade art déco : pierre crème, pilastres cannelés, porte vitrée, vitrines d'affiches
  const zf = -0.25;
  bx(L, [-6.3, 5, zf], [7.4, 10, 0.5], "#C2AE92");
  bx(L, [6.3, 5, zf], [7.4, 10, 0.5], "#C2AE92");
  bx(L, [0, 7.2, zf], [5.2, 5.6, 0.5], "#C2AE92");
  for (const x of [-9.4, -6.6, -2.85, 2.85, 6.6, 9.4]) {
    bx(L, [x, 5, 0.12], [0.5, 10, 0.25], "#B29C80");
    for (const dx of [-0.13, 0.0, 0.13]) bx(L, [x + dx, 5, 0.26], [0.05, 9.6, 0.04], "#9E8A70");
  }
  bx(L, [0, 10.1, 0.05], [20, 0.3, 0.7], OR_F, "metal");
  for (let i = 0; i < 5; i++) bx(L, [0, 8.0 + i * 0.32, 0.02], [4.4 - i * 0.7, 0.18, 0.12], OR, "metal");
  // porte vitrée (cadres dorés, vitres sombres translucides)
  for (const x of [-2.4, -1.2, 0, 1.2, 2.4]) bx(L, [x, 1.7, 0], [0.1, 3.4, 0.14], OR, "metal");
  bx(L, [0, 3.45, 0], [4.9, 0.14, 0.18], OR, "metal");
  // vitrines d'affiches de part et d'autre
  for (const [x, i] of [[-4.6, 0], [4.6, 3]] as Array<[number, number]>) {
    bx(L, [x, 2.2, 0.12], [1.7, 2.5, 0.2], OR, "metal");
    pq(L, [x, 2.2, 0.235], [1.4, 2.1], texAffiche(i), { lum: 0.55 });
  }
  // la marquise : caisson, enseigne lumineuse, sous-face
  bx(L, [0, 4.0, 1.3], [9.4, 0.5, 2.6], "#2A1A16", "lisse");
  bx(L, [0, 4.6, 2.55], [9.4, 2.2, 0.2], "#1A0C10", "lisse");
  pq(L, [0, 4.6, 2.66], [8.6, 1.85], texEnseigne(), { lum: 1.6 });
  for (const s of [-1, 1]) {
    bx(L, [s * 4.75, 4.6, 1.4], [0.15, 2.2, 2.6], "#1A0C10", "lisse");
    pq(L, [s * 4.84, 4.6, 1.4], [2.3, 1.0], texPanneau(["L'ÉCLIPSE"], "#12060A", "#FFE7B0", 512, 220), { r: [0, s * PI / 2, 0], lum: 1.4 });
  }
  bx(L, [0, 3.73, 1.3], [9.0, 0.04, 2.3], "#FFE6B8", "lum", undefined, null, 1.1);
  // lame verticale « ÉCLIPSE »
  bx(L, [5.6, 7.2, 1.0], [0.25, 5.2, 1.6], "#16070C", "lisse");
  for (const s of [-1, 1]) pq(L, [5.6 + s * 0.135, 7.2, 1.0], [1.0, 5.0], texLame(), { r: [0, s * PI / 2, 0], lum: 1.5 });
  // ---- le hall : moquette, murs velours, plafond, lustre, guichet, portes capitonnées
  pq(L, [0, 0.0, -6], [16, 11.4], texMoquette([5, 3.6]), { r: [RX, 0, 0], rug: 0.95 });
  bx(L, [0, -0.25, -6], [16, 0.5, 11.4], "#2A0A12");
  for (const s of [-1, 1]) {
    bx(L, [s * 8.25, 3, -6], [0.5, 6, 11.6], VELOURS);
    pq(L, [s * 7.98, 2.8, -6], [11.4, 5.6], texVelours([6, 2]), { r: [0, s > 0 ? -PI / 2 : PI / 2, 0], rug: 0.95 });
    for (const z of [-2.2, -6, -9.8]) bx(L, [s * 7.85, 3, z], [0.3, 6, 0.4], OR_F, "metal");
  }
  bx(L, [0, 6.25, -6], [16.6, 0.5, 12], "#1E0A10", "sans");
  bx(L, [0, 3, -11.95], [16.6, 6, 0.5], "#3A0E18");
  for (const x of [-1.05, 1.05]) {
    bx(L, [x, 1.5, -11.65], [2.0, 3.0, 0.16], "#6A1A22");
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) bx(L, [x - 0.6 + i * 0.6, 0.6 + j * 0.62, -11.56], [0.06, 0.06, 0.04], OR, "metal");
    cy(L, [x, 2.4, -11.56], [0.42, 0.04, 0.42], "#1A0A08", "lisse", [PI / 2, 0, 0]);
  }
  bx(L, [0, 3.12, -11.6], [4.4, 0.16, 0.2], OR, "metal");
  pq(L, [0, 3.65, -11.68], [1.8, 0.5], texPanneau(["SALLE 1"], "#12060A", "#FFE0A0", 512, 142), { lum: 1.4 });
  // guichet (kiosque d'acajou, vitre, « CAISSE »)
  const g = [-5.4, 0, -5.0];
  bx(L, [g[0], 0.55, g[2]], [2.4, 1.1, 2.4], "#5A2418", "lisse");
  bx(L, [g[0] + 1.25, 1.14, g[2]], [0.5, 0.08, 2.5], OR_F, "metal");
  for (const dz of [-1.15, 1.15]) bx(L, [g[0] + 1.15, 1.9, g[2] + dz], [0.16, 1.6, 0.16], OR, "metal");
  bx(L, [g[0], 2.85, g[2]], [2.6, 0.5, 2.6], "#5A2418", "lisse");
  pq(L, [g[0] + 1.32, 2.85, g[2]], [1.8, 0.4], texPanneau(["CAISSE"], "#12060A", "#FFE0A0", 512, 116), { r: [0, PI / 2, 0], lum: 1.3 });
  bx(L, [g[0] - 1.15, 1.9, g[2]], [0.1, 1.6, 2.4], "#3A160E");
  // lustre du hall
  cy(L, [0, 5.6, -5.5], [1.6, 0.3, 1.6], OR, "metal");
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    bx(L, [Math.sin(a) * 0.7, 5.25, -5.5 + Math.cos(a) * 0.7], [0.14, 0.3, 0.14], "#FFE2B0", "lum", undefined, null, 2.2);
  }
  bx(L, [0, 5.95, -5.5], [0.06, 0.6, 0.06], OR_F, "metal");
  return L;
}

// ================================================================== 3 — LE COULOIR DES AFFICHES
function decorCouloir(): Liste {
  const L = liste();
  pq(L, [0, 0.0, -5.5], [4.8, 22], texMoquette([1.8, 8], "#4A0E18", "#A47A34"), { r: [RX, 0, 0], rug: 0.95 });
  bx(L, [0, -0.25, -5.5], [5.2, 0.5, 22.4], "#2A0A12");
  for (const s of [-1, 1]) {
    bx(L, [s * 2.65, 2.4, -5.5], [0.5, 4.8, 22.4], VELOURS);
    pq(L, [s * 2.39, 2.3, -5.5], [22.2, 4.5], texVelours([10, 2]), { r: [0, s > 0 ? -PI / 2 : PI / 2, 0], rug: 0.95 });
    bx(L, [s * 2.3, 0.35, -5.5], [0.12, 0.7, 22.2], BOIS, "lisse");
    bx(L, [s * 2.3, 4.45, -5.5], [0.2, 0.15, 22.2], OR_F, "metal");
  }
  bx(L, [0, 4.85, -5.5], [5.6, 0.3, 22.4], "#1E0A10", "sans");
  for (let k = 0; k < 7; k++) bx(L, [0, 4.66, 4 - k * 3.2], [4.6, 0.1, 0.2], OR_F, "sans");
  // les affiches : cadres dorés, réglettes lumineuses
  COULOIR.zs.forEach((z, i) => {
    bx(L, [COULOIR.xMur + 0.04, COULOIR.y, z], [0.14, 3.2, 2.25], OR, "metal");
    pq(L, [COULOIR.xMur + 0.125, COULOIR.y, z], [1.9, 2.85], texAffiche(i), { r: [0, PI / 2, 0], rug: 0.7 });
    bx(L, [COULOIR.xMur + 0.25, COULOIR.y + 1.85, z], [0.36, 0.08, 1.4], OR_F, "metal");
    bx(L, [COULOIR.xMur + 0.36, COULOIR.y + 1.8, z], [0.06, 0.04, 1.3], "#FFE6B8", "lum", undefined, null, 2.4);
  });
  // le fond : porte capitonnée de la salle ; l'entrée derrière
  bx(L, [0, 2.4, -16.6], [5.2, 4.8, 0.5], "#3A0E18");
  bx(L, [0, 1.5, -16.3], [2.2, 3.0, 0.12], "#6A1A22");
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) bx(L, [-0.6 + i * 0.6, 0.6 + j * 0.62, -16.22], [0.06, 0.06, 0.04], OR, "metal");
  pq(L, [0, 3.5, -16.32], [1.6, 0.45], texPanneau(["SALLE 1"], "#12060A", "#FFE0A0", 512, 142), { lum: 1.4 });
  bx(L, [0, 2.4, 5.6], [5.2, 4.8, 0.5], "#3A0E18");
  return L;
}

const DECORS = [decorSalle, decorCabine, decorEntree, decorCouloir];
const memo: Array<Liste | undefined> = [];
/** Décor fixe d'un lieu (calculé une fois). */
export function decor(lieu: number): Liste {
  return (memo[lieu] ??= (DECORS[lieu] ?? decorSalle)());
}

// ================================================================== Accessoires animés
/** Pop-corn de la dame : seau qui tombe à « vide », grains qui roulent. */
function popcorn(L: Liste, d: DonneesP, T: number): void {
  const e = E(d);
  const p = PLACE_DAME;
  const k = k01(T, e.vide, e.vide + 0.32);
  const lap: V3 = [p[0] - 0.05, p[1] + 0.82, p[2] - 0.3];
  const sol: V3 = [p[0] + 0.15, p[1] + 0.2, p[2] - 0.75];
  const y = lap[1] + (sol[1] - lap[1]) * k * k;
  seauPopcorn(L, tr(null, [lap[0] + (sol[0] - lap[0]) * k, y, lap[2] + (sol[2] - lap[2]) * k], [k * 1.4, 0.3, k * 0.4]), 1 - k);
  if (T > e.vide) {
    for (let i = 0; i < 18; i++) {
      const u = T - e.vide - alea(i) * 0.12;
      if (u < 0) continue;
      const vx = (alea(i + 7) - 0.5) * 1.6;
      const vz = -0.4 - alea(i + 11) * 1.0;
      const vy = 1.2 + alea(i + 13) * 1.4;
      const tt = Math.min(u, 0.9);
      const yy = Math.max(p[1] + 0.06, lap[1] + vy * tt - 4.9 * tt * tt);
      bx(L, [lap[0] + vx * tt, yy, lap[2] + vz * tt], [0.09, 0.08, 0.09], "#F6E2A8", "mat", [i, i * 1.7 + tt * 6, 0]);
    }
  }
}
/** Assises de tous les sièges (baissées si occupées, relevées sinon ; la dame : claque à « vide »). */
function assises(L: Liste, d: DonneesP, T: number): void {
  for (let r = 0; r < 10; r++) {
    const y = yRang(r);
    const z = zRang(r);
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const col = s * (i + 1);
        const up = assise(d, T, r, col);
        const ang = 1.42 * up;
        const M = tr(null, [s * XS[i], y + 0.32, z + 0.3], [ang, 0, 0]);
        bx(L, [0, -0.04, -0.36], [0.86, 0.14, 0.72], "#9A1C2C", "mat", undefined, M);
        bx(L, [0, -0.12, -0.36], [0.82, 0.04, 0.68], "#2A1A16", "lisse", undefined, M);
      }
  }
}
/** Vapeur des fauteuils « encore chauds » (face caméra). */
function vapeur(L: Liste, d: DonneesP, T: number, cam: V3): void {
  const e = E(d);
  const k = k01(T, e.chauds - 0.4, e.chauds + 0.2) * (1 - k01(T, e.depuis - 0.2, e.depuis + 0.3));
  if (k < 0.02) return;
  for (const [j, p] of [PLACE_DAME, PLACE_ADO].entries()) {
    for (let i = 0; i < 3; i++) {
      const ph = (T * 0.45 + i / 3 + j * 0.17) % 1;
      const q: V3 = [p[0] + Math.sin(T * 1.3 + i * 2) * 0.08, p[1] + 0.45 + ph * 1.1, p[2] - 0.25];
      const ry = Math.atan2(cam[0] - q[0], cam[2] - q[2]);
      pq(L, q, [0.55 + ph * 0.4, 1.0 + ph * 0.5], texVapeur(), { r: [0, ry, 0], brut: 1.0, alpha: true, opac: Math.round(k * (1 - ph) * 0.8 * 10) / 10 });
    }
  }
}
export function accessoires(d: DonneesP, T: number, lieu: number, cam: V3): Liste {
  const L = liste();
  const e = E(d);
  switch (lieu) {
    case 0: {
      assises(L, d, T);
      if (periode(d, T) === "semaine") {
        popcorn(L, d, T);
        vapeur(L, d, T, cam);
      }
      const a = appliques(d, T);
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) eventail(L, [s * 8.2, 5.4, -8 + k * 4.1], s > 0 ? -PI / 2 : PI / 2, a);
      // générique : rideau noir de l'image + texte qui défile
      const g = generique(d, T);
      if (g > 0.01) {
        const t0 = periode(d, T) === "semaine" ? e.depuis : e.pour + 0.2;
        pq(L, [0, 4.6, Z_ECRAN - 0.3], [15, 8.4], texPanneau([" "], "#050405", "#050405", 64, 64), { brut: 1.0, opac: Math.round(g * 10) / 10 });
        const yc = 4.6 + 2.3 - 9.2 + 0.55 * Math.max(0, T - t0 - 0.6);
        pq(L, [0, yc, Z_ECRAN - 0.25], [4.6, 18.4], texGenerique(), { brut: 1.0, alpha: true, opac: Math.round(g * 10) / 10 });
      }
      break;
    }
    case 1: {
      // bobines qui tournent (rayons), film entre les bobines
      for (const [z, y, dd, v] of [[-1.7, 3.05, 1.5, 2.2], [0.25, 2.85, 1.3, -1.8]] as Array<[number, number, number, number]>) {
        cy(L, [0, y, z], [dd, 0.1, dd], "#8A8E92", "metal", [0, 0, PI / 2]);
        cy(L, [0.06, y, z], [dd * 0.75, 0.04, dd * 0.75], "#2A2624", "lisse", [0, 0, PI / 2]);
        for (let i = 0; i < 3; i++) bx(L, [0.1, y, z], [0.04, dd * 0.95, 0.1], "#B8BCC0", "metal", [T * v + (i * PI) / 3, 0, 0]);
        cy(L, [0.12, y, z], [0.16, 0.06, 0.16], "#D8DCE0", "metal", [0, 0, PI / 2]);
      }
      bx(L, [0.05, 2.45, -1.95], [0.02, 1.1, 0.04], "#1A1414", "lisse", [0.3, 0, 0]);
      bx(L, [0.05, 2.3, 0.05], [0.02, 1.0, 0.04], "#1A1414", "lisse", [-0.4, 0, 0]);
      // le registre : la couverture bascule autour du dos (x = 0), puis la double page (texte lisible)
      const k = ouvertureRegistre(d, T);
      const Mr = tr(null, CAB.registre, [0, PI / 2, 0]);
      bx(L, [0, -0.05, 0], [1.64, 0.03, 1.14], "#3A1410", "lisse", undefined, Mr);
      bx(L, [0.4, -0.01, 0], [0.78, 0.06, 1.06], "#EDE2C4", "mat", undefined, Mr);
      if (k >= 0.98) {
        bx(L, [-0.4, -0.01, 0], [0.78, 0.06, 1.06], "#EDE2C4", "mat", undefined, Mr);
        pq(L, [0, 0.03, 0], [1.52, 1.07], texRegistre(ligneManuscrite(d, T)), { M: Mr, r: [RX, 0, 0], rug: 0.92 });
      } else {
        const Mc = tr(Mr, [0, 0.03, 0], [0, 0, PI * k]);
        bx(L, [0.41, 0.015, 0], [0.82, 0.03, 1.12], "#4A1A14", "lisse", undefined, Mc);
        if (k < 0.5) pq(L, [0.41, 0.035, 0], [0.7, 0.49], texCouverture(), { M: Mc, r: [RX, 0, 0], rug: 0.6 });
      }
      break;
    }
    case 2: {
      // ampoules chenillard de la marquise
      for (let i = 0; i < 26; i++) {
        const on = (i + Math.floor(T * 5)) % 3 === 0;
        bx(L, [-4.5 + i * 0.36, 3.45, 2.62], [0.14, 0.14, 0.14], "#FFD27A", "lum", undefined, null, on ? 3.6 : 1.1);
        bx(L, [-4.5 + i * 0.36, 5.75, 2.62], [0.14, 0.14, 0.14], "#FFD27A", "lum", undefined, null, on ? 1.1 : 3.6);
      }
      // vitres de la porte (translucides)
      for (const x of [-1.8, -0.6, 0.6, 1.8]) pq(L, [x, 1.7, 0.02], [1.08, 3.3], texPanneau([" "], "#20323A", "#20323A", 32, 32), { brut: 0.6, opac: 0.3 });
      const a = 1;
      for (const s of [-1, 1]) for (const z of [-4.1, -7.9]) eventail(L, [s * 7.95, 3.6, z], s > 0 ? -PI / 2 : PI / 2, a);
      break;
    }
    case 3: {
      for (const z of [1.9, -1.9, -5.7, -9.5, -13.3]) eventail(L, [2.3, 3.2, z], -PI / 2, 0.9);
      break;
    }
    default:
      break;
  }
  void film;
  void ECRAN;
  void AFFICHES;
  void siege;
  void borne;
  return L;
}
