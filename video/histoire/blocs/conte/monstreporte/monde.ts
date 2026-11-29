/**
 * « Le monstre à la porte » — décors fixes en blocs (ombrage cuit par face). Trois ensembles éloignés de plus de 400 unités
 * (Decor n'affiche que celui où se trouve la caméra) :
 *   RUE     (0, 0, 0)    une rue de maisons rigoureusement IDENTIQUES, de part et d'autre d'une chaussée qui file dans la brume. La nôtre :
 *                        côté ouest (x < 0), index 1, porte en (-12,5 ; 0,6 ; -18) tournée vers +x. Axe de la rue : z.
 *   SALON   (600, 0, 0)  le salon de notre maison, vu de l'intérieur : porte au sud (z = +5,5), table à l'ouest, horloge au nord-est.
 *   (le « salon d'avant » est le même volume : papier peint neuf, photos, tapis, rideaux apparaissent en surimpression)
 * Repères : un adulte mesure ≈ 3 unités ; porte 4 ; plafond du salon 6,4.
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";
import { toitPignon } from "../../minuit/monde";

export const RUE: V3 = [0, 0, 0];
export const SALON: V3 = [600, 0, 0];
/** Point du salon (repère local) → monde. */
export const S = (x: number, y: number, z: number): V3 => [SALON[0] + x, y, SALON[2] + z];

// ------------------------------------------------------------------ La rue
export const FAC = 12.5; // |x| de la façade des maisons
export const ZM = (i: number) => -2 - 16 * i; // z du centre de la i-ème maison (identique des deux côtés)
export const I_DEBUT = -2;
export const I_FIN = 9;
export const NOTRE_I = 1;
export const MAI = { w: 10, d: 8.5, h: 7.0, hr: 3.0, base: 0.5 };
/** Fenêtres (repère local de la maison : x le long de la façade, y hauteur, z = 0 façade). */
export const FENETRES = [
  { x: -3.2, y: 2.75, w: 2.2, h: 2.4 },
  { x: 3.2, y: 2.75, w: 2.2, h: 2.4 },
  { x: -3.0, y: 5.9, w: 2.0, h: 1.9 },
  { x: 3.0, y: 5.9, w: 2.0, h: 1.9 },
];
export const PONT_Y = 0.6; // dessus du perron
/** Le repère de la maison (côté −1 = ouest, façade tournée vers +x ; côté +1 = est, façade tournée vers −x). */
export const repereMaison = (cote: -1 | 1, i: number) => ({ o: [cote * FAC, 0, ZM(i)] as V3, ry: cote === -1 ? Math.PI / 2 : -Math.PI / 2 });
export const MAISON_NOTRE = repereMaison(-1, NOTRE_I);
/** Point local de la maison → monde. */
export const M = (cote: -1 | 1, i: number, p: V3): V3 => {
  const r = repereMaison(cote, i);
  return versMonde(r.o, r.ry, p);
};
export const PORTE: V3 = M(-1, NOTRE_I, [0, PONT_Y, 0]);
/** Où se tient la visiteuse devant la porte (sur le perron) et le bas des marches. */
export const PERRON: V3 = [-11.2, PONT_Y, ZM(NOTRE_I) + 0.99];
export const BAS_MARCHES: V3 = [-8.6, 0, ZM(NOTRE_I)];
export const TROTTOIR_X = 7.6;

export const COUL = {
  mur: "#CDC3A8",
  trim: "#E4DFD0",
  toit: "#3C434C",
  socle: "#7B766C",
  porte: "#2D5A4C",
  porteClair: "#3E7563",
  volet: "#2F5560",
  verre: "#14202A",
  deck: "#6D5A45",
  herbe: "#3E5A3E",
  route: "#2B343A",
  ligne: "#8E9484",
  trottoir: "#5E676B",
  bordure: "#7E878B",
  chemin: "#7A7468",
  poteau: "#2C3338",
  haie: "#2F4A35",
};

const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

/** Une maison de la rue (façade en z = 0, corps vers −z). Toutes sont strictement identiques. */
function maison(b: Batisseur, sansVolets: number[] = []) {
  const { w, d, h, hr, base } = MAI;
  ext(b, -w / 2 - 0.2, w / 2 + 0.2, 0, base, -d - 0.2, 0.2, COUL.socle);
  ext(b, -w / 2, w / 2, base, h, -d, 0, COUL.mur);
  ext(b, -w / 2 - 0.05, w / 2 + 0.05, 4.66, 4.84, -0.06, 0.1, COUL.trim); // corniche entre étages
  for (const s of [-1, 1]) ext(b, s * (w / 2 - 0.11) - 0.11, s * (w / 2 - 0.11) + 0.11, base, h, -0.06, 0.1, COUL.trim);
  toitPignon(b, w, d, h, COUL.mur, COUL.toit, hr);
  // cheminée (côté est de la maison)
  ext(b, 2.4, 3.4, h + 1.0, h + hr + 1.6, -d * 0.62 - 0.5, -d * 0.62 + 0.5, "#7A4A3C");
  ext(b, 2.3, 3.5, h + hr + 1.6, h + hr + 1.82, -d * 0.62 - 0.6, -d * 0.62 + 0.6, "#5E382E");
  // porte (de plain-pied avec le perron) et encadrement
  ext(b, -1.3, 1.3, PONT_Y, 4.62, 0, 0.14, COUL.trim);
  ext(b, -1.05, 1.05, PONT_Y, 4.35, 0.08, 0.2, COUL.porte);
  ext(b, -0.78, -0.08, 2.6, 4.05, 0.2, 0.25, COUL.porteClair);
  ext(b, 0.08, 0.78, 2.6, 4.05, 0.2, 0.25, COUL.porteClair);
  ext(b, -0.78, -0.08, 0.95, 2.35, 0.2, 0.25, COUL.porteClair);
  ext(b, 0.08, 0.78, 0.95, 2.35, 0.2, 0.25, COUL.porteClair);
  ext(b, 0.78, 0.94, 2.1, 2.3, 0.2, 0.36, "#C8A24A"); // poignée
  ext(b, -1.5, 1.5, 4.62, 4.84, 0.0, 0.7, COUL.trim); // linteau en avancée
  // plaque du numéro (le chiffre est dessiné dans Decor)
  ext(b, -0.95, 0.95, 5.0, 6.9, 0.0, 0.1, "#171D21");
  ext(b, -1.05, 1.05, 6.9, 7.0, 0.0, 0.12, COUL.trim);
  ext(b, -1.05, 1.05, 4.96, 5.04, 0.0, 0.12, COUL.trim);
  // perron : plancher, deux marches, garde-corps latéraux
  ext(b, -2.2, 2.2, 0, PONT_Y, 0, 2.4, COUL.deck);
  ext(b, -1.7, 1.7, 0, 0.3, 2.4, 3.1, COUL.deck, 0.9);
  ext(b, -2.2, 2.2, PONT_Y, PONT_Y + 0.05, 0.0, 2.45, "#5A4936", 0.94);
  for (const s of [-1, 1]) {
    ext(b, s * 2.1 - 0.06, s * 2.1 + 0.06, PONT_Y, PONT_Y + 1.5, 0.15, 0.27, COUL.trim);
    ext(b, s * 2.1 - 0.06, s * 2.1 + 0.06, PONT_Y, PONT_Y + 1.5, 2.28, 2.4, COUL.trim);
    ext(b, s * 2.1 - 0.05, s * 2.1 + 0.05, PONT_Y + 1.3, PONT_Y + 1.42, 0.15, 2.4, COUL.trim);
    ext(b, s * 2.1 - 0.04, s * 2.1 + 0.04, PONT_Y + 0.4, PONT_Y + 0.5, 0.15, 2.4, COUL.trim);
  }
  // lanterne de porche (corps ; la lumière est dynamique)
  ext(b, 1.9, 2.18, 3.35, 3.9, 0.05, 0.4, "#2A2E33");
  ext(b, 1.86, 2.22, 3.9, 3.98, 0.03, 0.44, "#2A2E33");
  ext(b, 1.86, 2.22, 3.28, 3.35, 0.03, 0.44, "#2A2E33");
  // fenêtres : cadre, vitre sombre, volets ouverts
  FENETRES.forEach((f, k) => {
    const x0 = f.x - f.w / 2;
    const x1 = f.x + f.w / 2;
    const y0 = f.y - f.h / 2;
    const y1 = f.y + f.h / 2;
    ext(b, x0, x1, y0, y1, 0.0, 0.1, COUL.verre);
    ext(b, x0 - 0.2, x1 + 0.2, y1, y1 + 0.2, 0.0, 0.16, COUL.trim);
    ext(b, x0 - 0.3, x1 + 0.3, y0 - 0.2, y0, 0.0, 0.34, COUL.trim, 0.95);
    ext(b, x0 - 0.2, x0, y0, y1, 0.0, 0.16, COUL.trim);
    ext(b, x1, x1 + 0.2, y0, y1, 0.0, 0.16, COUL.trim);
    ext(b, f.x - 0.045, f.x + 0.045, y0, y1, 0.08, 0.18, COUL.trim);
    ext(b, x0, x1, f.y - 0.045 + f.h * 0.14, f.y + 0.045 + f.h * 0.14, 0.08, 0.18, COUL.trim);
    if (!sansVolets.includes(k)) {
      for (const s of [-1, 1]) {
        const cx = f.x + s * (f.w / 2 + 0.2 + 0.36);
        ext(b, cx - 0.36, cx + 0.36, y0 - 0.05, y1 + 0.05, 0.0, 0.1, COUL.volet);
        for (let j = 0; j < 5; j++) ext(b, cx - 0.3, cx + 0.3, y0 + 0.15 + j * ((f.h - 0.2) / 4), y0 + 0.2 + j * ((f.h - 0.2) / 4), 0.1, 0.15, COUL.volet, 0.78);
      }
    }
  });
  // haie basse devant la façade
  for (const s of [-1, 1]) {
    ext(b, s * 3.4 - 1.6, s * 3.4 + 1.6, 0, 0.9, 0.9, 1.8, COUL.haie);
    ext(b, s * 3.4 - 1.2, s * 3.4 + 1.2, 0.9, 1.15, 1.0, 1.7, COUL.haie, 1.1);
  }
}

/** Lampadaire de trottoir (le foyer est dynamique) ; la tête est à +z local. */
function lampadaire(b: Batisseur) {
  ext(b, -0.22, 0.22, 0, 0.5, -0.22, 0.22, "#3A4146");
  ext(b, -0.1, 0.1, 0.5, 5.2, -0.1, 0.1, COUL.poteau);
  ext(b, -0.08, 0.08, 5.1, 5.24, 0, 1.05, COUL.poteau);
  ext(b, -0.3, 0.3, 4.95, 5.12, 0.85, 1.4, "#2A2F34");
  ext(b, -0.3, 0.3, 5.12, 5.2, 0.85, 1.4, "#1F2327");
  ext(b, -0.34, 0.34, 5.16, 5.34, 0.8, 1.45, "#2A2F34");
}

/** Index de LA fenêtre à volets mobiles (côté ouest, maisons −1 et 0, étage, côté est de la façade locale). */
export const VOLETS_MOBILES: Array<{ cote: -1 | 1; i: number; f: number }> = [
  { cote: -1, i: -1, f: 3 },
  { cote: -1, i: 0, f: 2 },
];

export type ZonesRue = { rue: THREE.BufferGeometry };
/**
 * `vue` = la rue telle qu'on la voit par la porte ouverte du salon : sans les maisons de l'ouest (elles se trouveraient dans la pièce),
 * avec les marches du perron et le chemin. Le groupe est posé par Decor de façon que notre porte coïncide avec celle du salon.
 */
export function construireRue(vue = false): ZonesRue {
  const b = new Batisseur();
  // sol : herbe, chaussée, trottoirs, bordures, ligne médiane pointillée
  const Z0 = -230;
  const Z1 = 90;
  ext(b, -90, 90, -0.3, 0, Z0, Z1, COUL.herbe);
  ext(b, -6.2, 6.2, -0.1, 0.02, Z0, Z1, COUL.route);
  for (const s of [-1, 1]) {
    ext(b, s * 6.2 - 0.12, s * 6.2 + 0.12, 0, 0.22, Z0, Z1, COUL.bordure);
    ext(b, s < 0 ? -9.2 : 6.2, s < 0 ? -6.2 : 9.2, 0, 0.2, Z0, Z1, COUL.trottoir);
  }
  for (let z = Z1; z > Z0; z -= 7) ext(b, -0.12, 0.12, 0.02, 0.04, z - 1.6, z, COUL.ligne);
  // maisons identiques, lampadaires, chemin dallé vers chaque porte, boîtes aux lettres
  for (const cote of [-1, 1] as const) {
    for (let i = I_DEBUT; i <= I_FIN; i++) {
      const r = repereMaison(cote, i);
      const mobiles = VOLETS_MOBILES.filter((v) => v.cote === cote && v.i === i).map((v) => v.f);
      if (!(vue && cote === -1)) {
        b.dans(r.o, r.ry, () => {
          maison(b, mobiles);
          // chemin du perron au trottoir (local +z = vers la rue)
          ext(b, -1.2, 1.2, 0, 0.06, 3.1, FAC - 9.2, COUL.chemin);
        });
      }
      b.dans([cote * 8.2, 0, ZM(i) + 4.2], cote === -1 ? Math.PI / 2 : -Math.PI / 2, () => lampadaire(b));
    }
  }
  if (vue) {
    const zn = ZM(NOTRE_I);
    ext(b, -10.1, -9.4, 0, 0.3, zn - 1.7, zn + 1.7, COUL.deck, 0.9);
    ext(b, -9.4, -9.0, 0, 0.06, zn - 1.2, zn + 1.2, COUL.chemin);
    ext(b, -12.4, -9.0, 0, 0.06, zn - 1.2, zn + 1.2, COUL.chemin);
    for (const s of [-1, 1]) for (const dx of [-0.8, 0.8]) ext(b, -12.0 + dx * 1.7 - 1.6, -12.0 + dx * 1.7 + 1.6, 0, 0.9, zn + s * 3.4 - 1.5, zn + s * 3.4 + 1.5, COUL.haie);
  }
  // collines lointaines (silhouettes dans la brume, au bout de la rue et sur les côtés)
  for (let k = 0; k < 14; k++) {
    const a = k * 0.47;
    const x = Math.sin(a * 5.3) * 80;
    b.cone([x, 0, -215 - (k % 3) * 20], 40 + (k % 4) * 8, 22 + (k % 5) * 6, "#233630", 6, a);
  }
  return { rue: b.construire() };
}

// ------------------------------------------------------------------ Le salon (repère local, origine au centre du sol)
export const SW = 8; // demi-largeur (x)
export const SD = 5.5; // demi-profondeur (z)
export const SH = 6.4; // plafond
export const PORTE_S = { x0: -2.3, x1: 0.3, h: 4.7, z: SD }; // la porte, au mur sud ; gonds à droite (x = 0,3), serrure à gauche
export const SERRURE: V3 = [-2.0, 2.5, SD];
export const ARMOIRE = { demi: 1.5, prof: 1.6, haut: 5.4, xLoin: 2.5, xBloque: -0.4, z: SD - 0.95 };
export const TABLE = { x0: -7.2, x1: -2.4, z0: -1.2, z1: 1.2, h: 1.5 };
export const CHAISE_PERE: V3 = [-6.0, 0, 2.25]; // côté porte, regarde vers le nord (−z) ; l'ouest est à sa gauche
export const HORLOGE: V3 = [5.2, 4.7, -SD + 0.35];
export const LAMPE: V3 = [-3.4, TABLE.h, 0];
export const FEN_FOND = { x0: -5.8, x1: -2.2, y0: 2.3, y1: 5.3 };
export const FOYER = { z0: -1.6, z1: 1.6 }; // cheminée sur le mur est
/** L'extérieur vu par la porte ouverte : le décor de fond est à z = SD + 11. */
export const PONT_DEHORS = { z0: SD, z1: SD + 5 };

export const COULS = {
  parquet: "#8B6A47",
  parquetLigne: "#5E4630",
  plafond: "#6E6A5B",
  poutre: "#3E3226",
  mur: "#8A8670",
  plinthe: "#2E251C",
  bois: "#6B4A30",
  boisSombre: "#45301F",
  boisClair: "#8A6340",
  pierre: "#6A675F",
  suie: "#1E1B18",
  drap: "#B9B6AA",
};

function chaise(b: Batisseur, x: number, z: number, ry: number, c = COULS.bois) {
  b.dans([x, 0, z], ry, () => {
    ext(b, -0.66, 0.66, 0.5, 0.64, -0.62, 0.62, c);
    for (const sx of [-0.58, 0.58]) for (const sz of [-0.54, 0.54]) ext(b, sx - 0.07, sx + 0.07, 0, 0.5, sz - 0.07, sz + 0.07, COULS.boisSombre);
    ext(b, -0.66, 0.66, 0.64, 2.0, -0.68, -0.54, c);
    for (const dx of [-0.4, 0, 0.4]) ext(b, dx - 0.05, dx + 0.05, 0.9, 1.9, -0.66, -0.56, COULS.boisSombre);
  });
}

function salonStatique(b: Batisseur) {
  // sol, plafond, poutres
  ext(b, -SW - 0.5, SW + 0.5, -0.3, 0, -SD - 0.5, SD + 0.5, COULS.parquet);
  for (let z = -5; z < SD; z += 1.1) ext(b, -SW, SW, 0, 0.012, z - 0.025, z + 0.025, COULS.parquetLigne);
  ext(b, -SW - 0.5, SW + 0.5, SH, SH + 0.5, -SD - 0.5, SD + 0.5, COULS.plafond);
  for (let x = -6.5; x <= 6.5; x += 3.25) ext(b, x - 0.25, x + 0.25, SH - 0.5, SH, -SD, SD, COULS.poutre);
  // murs (la face intérieure reçoit le papier peint dynamique)
  ext(b, -SW - 0.5, -SW, 0, SH, -SD - 0.5, SD + 0.5, COULS.mur); // ouest
  ext(b, SW, SW + 0.5, 0, SH, -SD - 0.5, SD + 0.5, COULS.mur); // est
  // nord, percé d'une fenêtre
  const f = FEN_FOND;
  ext(b, -SW - 0.5, f.x0, 0, SH, -SD - 0.5, -SD, COULS.mur);
  ext(b, f.x1, SW + 0.5, 0, SH, -SD - 0.5, -SD, COULS.mur);
  ext(b, f.x0, f.x1, 0, f.y0, -SD - 0.5, -SD, COULS.mur);
  ext(b, f.x0, f.x1, f.y1, SH, -SD - 0.5, -SD, COULS.mur);
  ext(b, f.x0 - 0.2, f.x1 + 0.2, f.y1, f.y1 + 0.2, -SD, -SD + 0.3, COULS.boisClair);
  ext(b, f.x0 - 0.3, f.x1 + 0.3, f.y0 - 0.2, f.y0, -SD, -SD + 0.5, COULS.boisClair);
  ext(b, f.x0 - 0.2, f.x0, f.y0, f.y1, -SD, -SD + 0.3, COULS.boisClair);
  ext(b, f.x1, f.x1 + 0.2, f.y0, f.y1, -SD, -SD + 0.3, COULS.boisClair);
  ext(b, (f.x0 + f.x1) / 2 - 0.06, (f.x0 + f.x1) / 2 + 0.06, f.y0, f.y1, -SD, -SD + 0.18, COULS.boisClair);
  ext(b, f.x0, f.x1, (f.y0 + f.y1) / 2 - 0.06, (f.y0 + f.y1) / 2 + 0.06, -SD, -SD + 0.18, COULS.boisClair);
  // sud, percé de la porte (le panneau de porte est dynamique)
  const p = PORTE_S;
  ext(b, -SW - 0.5, p.x0, 0, SH, SD, SD + 0.5, COULS.mur);
  ext(b, p.x1, SW + 0.5, 0, SH, SD, SD + 0.5, COULS.mur);
  ext(b, p.x0, p.x1, p.h + 0.3, SH, SD, SD + 0.5, COULS.mur);
  ext(b, p.x0 - 0.2, p.x1 + 0.2, p.h, p.h + 0.3, SD - 0.3, SD + 0.1, COULS.boisClair);
  ext(b, p.x0 - 0.2, p.x0, 0, p.h, SD - 0.3, SD + 0.1, COULS.boisClair);
  ext(b, p.x1, p.x1 + 0.2, 0, p.h, SD - 0.3, SD + 0.1, COULS.boisClair);
  ext(b, p.x0, p.x1, -0.02, 0.04, SD - 0.3, SD + 0.5, COULS.boisSombre); // seuil
  // plinthes
  ext(b, -SW, -SW + 0.14, 0, 0.5, -SD, SD, COULS.plinthe);
  ext(b, SW - 0.14, SW, 0, 0.5, -SD, SD, COULS.plinthe);
  ext(b, -SW, SW, 0, 0.5, -SD, -SD + 0.14, COULS.plinthe);
  ext(b, -SW, p.x0, 0, 0.5, SD - 0.14, SD, COULS.plinthe);
  ext(b, p.x1, SW, 0, 0.5, SD - 0.14, SD, COULS.plinthe);
  // le perron, devant la porte : plancher de bois et garde-corps (la rue est dessinée par Decor, en dessous)
  ext(b, -3.2, 1.2, -0.3, 0, SD + 0.5, SD + 2.4, COUL.deck);
  for (const x of [-3.1, 1.1]) {
    ext(b, x - 0.06, x + 0.06, 0, 1.5, SD + 0.5, SD + 0.62, COUL.trim);
    ext(b, x - 0.06, x + 0.06, 0, 1.5, SD + 2.28, SD + 2.4, COUL.trim);
    ext(b, x - 0.05, x + 0.05, 1.3, 1.42, SD + 0.5, SD + 2.4, COUL.trim);
    ext(b, x - 0.04, x + 0.04, 0.4, 0.5, SD + 0.5, SD + 2.4, COUL.trim);
  }
  // table : plateau, quatre pieds, deux chaises à l'ouest-sud (côté porte) et au nord
  const t = TABLE;
  ext(b, t.x0, t.x1, t.h - 0.2, t.h, t.z0, t.z1, COULS.boisClair);
  ext(b, t.x0 + 0.1, t.x1 - 0.1, t.h - 0.38, t.h - 0.2, t.z0 + 0.1, t.z1 - 0.1, COULS.boisSombre);
  for (const x of [t.x0 + 0.25, t.x1 - 0.25]) for (const z of [t.z0 + 0.25, t.z1 - 0.25]) ext(b, x - 0.13, x + 0.13, 0, t.h - 0.2, z - 0.13, z + 0.13, COULS.bois);
  chaise(b, CHAISE_PERE[0], CHAISE_PERE[2], Math.PI, COULS.bois);
  chaise(b, -3.4, CHAISE_PERE[2], Math.PI, COULS.bois);
  chaise(b, -6.0, -2.25, 0, COULS.bois);
  chaise(b, -3.4, -2.25, 0, COULS.bois);
  // lampe à pétrole : socle et verre (la flamme est dynamique)
  b.dans(LAMPE, 0, () => {
    ext(b, -0.22, 0.22, 0, 0.1, -0.22, 0.22, "#B08A3A");
    ext(b, -0.08, 0.08, 0.1, 0.5, -0.08, 0.08, "#B08A3A");
    ext(b, -0.2, 0.2, 0.5, 0.95, -0.2, 0.2, "#E9D9A8", 1.1);
    ext(b, -0.12, 0.12, 0.95, 1.1, -0.12, 0.12, "#B08A3A");
  });
  // horloge comtoise : caisse, pendule derrière la vitre (cadran dynamique)
  b.dans([HORLOGE[0], 0, HORLOGE[2]], 0, () => {
    ext(b, -0.9, 0.9, 0, 0.7, -0.35, 0.35, COULS.boisSombre);
    ext(b, -0.7, 0.7, 0.7, 3.5, -0.3, 0.3, COULS.bois);
    ext(b, -0.9, 0.9, 3.5, 5.5, -0.4, 0.4, COULS.boisSombre);
    ext(b, -1.0, 1.0, 5.5, 5.75, -0.45, 0.45, COULS.boisClair);
    ext(b, -0.55, 0.55, 0.9, 3.2, 0.28, 0.34, "#22302E", 0.9);
  });
  // cheminée froide, sur le mur est, avec son manteau
  const fz0 = FOYER.z0;
  const fz1 = FOYER.z1;
  ext(b, SW - 1.3, SW, 0, 0.35, fz0 - 0.8, fz1 + 0.8, COULS.pierre);
  ext(b, SW - 0.9, SW, 0.35, 3.8, fz0 - 0.4, fz0 + 0.5, COULS.pierre);
  ext(b, SW - 0.9, SW, 0.35, 3.8, fz1 - 0.5, fz1 + 0.4, COULS.pierre);
  ext(b, SW - 1.05, SW, 3.8, 4.2, fz0 - 0.5, fz1 + 0.5, COULS.pierre);
  ext(b, SW - 0.85, SW, 0.35, 3.8, fz0 + 0.5, fz1 - 0.5, COULS.suie);
  ext(b, SW - 1.3, SW, 4.2, 4.35, fz0 - 0.7, fz1 + 0.7, COULS.boisClair);
  // bibliothèque basse au nord-est, buffet à l'ouest
  ext(b, 2.2, 4.2, 0, 2.4, -SD, -SD + 1.0, COULS.bois);
  ext(b, 2.2, 4.2, 2.4, 2.5, -SD, -SD + 1.05, COULS.boisClair);
  for (let k = 0; k < 4; k++) ext(b, 2.35, 4.05, 0.3 + k * 0.55, 0.33 + k * 0.55, -SD + 0.9, -SD + 1.02, COULS.boisSombre);
  ext(b, -SW, -SW + 1.0, 0, 2.2, -4.4, -2.4, COULS.bois);
  ext(b, -SW, -SW + 1.05, 2.2, 2.3, -4.45, -2.35, COULS.boisClair);
  // fauteuil sous un drap (est) et petite table basse : la version « poussière » est dynamique (drap), le bâti reste
  ext(b, 4.4, 6.2, 0, 0.55, -0.4, 1.4, COULS.boisSombre);
  ext(b, 4.4, 6.2, 0.55, 1.6, 1.15, 1.4, COULS.boisSombre);
  // seuil de la cheminée
  ext(b, SW - 1.6, SW - 1.3, 0, 0.1, fz0 - 1.0, fz1 + 1.0, COULS.pierre);
}

/** Armoire à deux portes (origine = centre au sol, façade lisible vers −z). */
export function construireArmoire(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  const { demi, prof, haut } = ARMOIRE;
  ext(b, -demi, demi, 0.25, haut, -prof / 2, prof / 2, "#4C3524");
  ext(b, -demi - 0.12, demi + 0.12, haut, haut + 0.25, -prof / 2 - 0.12, prof / 2 + 0.12, "#5E4430");
  ext(b, -demi - 0.08, demi + 0.08, 0, 0.25, -prof / 2 - 0.06, prof / 2 + 0.06, "#3A281A");
  for (const s of [-1, 1]) {
    ext(b, s * (demi / 2) - demi / 2 + 0.07, s * (demi / 2) + demi / 2 - 0.07, 0.5, haut - 0.3, -prof / 2 - 0.1, -prof / 2, "#5E432E");
    ext(b, s * (demi / 2) - demi / 2 + 0.3, s * (demi / 2) + demi / 2 - 0.3, 0.8, haut * 0.5 - 0.1, -prof / 2 - 0.14, -prof / 2 - 0.1, "#6E5139");
    ext(b, s * (demi / 2) - demi / 2 + 0.3, s * (demi / 2) + demi / 2 - 0.3, haut * 0.5 + 0.2, haut - 0.6, -prof / 2 - 0.14, -prof / 2 - 0.1, "#6E5139");
  }
  ext(b, -0.04, 0.04, 0.4, haut - 0.2, -prof / 2 - 0.12, -prof / 2 - 0.08, "#2A1D12");
  for (const s of [-1, 1]) ext(b, s * 0.22 - 0.06, s * 0.22 + 0.06, haut * 0.45, haut * 0.45 + 0.4, -prof / 2 - 0.2, -prof / 2 - 0.1, "#C8A24A");
  return b.construire();
}

/** Panneau de porte (origine = gond, le panneau s'étend vers −x ; face intérieure vers −z). */
export function construirePorte(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  const w = PORTE_S.x1 - PORTE_S.x0;
  const h = PORTE_S.h;
  ext(b, -w, 0, 0, h, -0.14, 0.14, "#4B382A");
  for (const [y0, y1] of [[0.25, 2.0], [2.2, h - 0.25]] as Array<[number, number]>) ext(b, -w + 0.2, -0.2, y0, y1, -0.2, -0.14, "#5C4535");
  ext(b, -w + 0.12, -w + 0.34, 2.05, 2.35, -0.3, -0.12, "#B08A3A"); // poignée intérieure
  ext(b, -w + 0.1, -w + 0.4, 2.35, 2.65, -0.17, -0.12, "#B08A3A"); // plaque de serrure
  ext(b, -w + 0.2, -w + 0.3, 2.4, 2.6, -0.2, -0.17, "#050505"); // trou de serrure
  // verrou
  ext(b, -w + 0.1, -w + 0.7, 3.4, 3.52, -0.24, -0.14, "#2A2A2E");
  return b.construire();
}

/** Éléments qui n'existent que dans le « salon d'avant » (apparaissent en surimpression) : tapis, canapé, rideaux, vase, nappe. */
export function construireAvant(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  ext(b, -6.2, 1.6, 0.0, 0.05, -3.6, 3.4, "#9C3E2F"); // tapis
  ext(b, -6.0, 1.4, 0.05, 0.07, -3.4, 3.2, "#C9A24A");
  ext(b, -5.6, 1.0, 0.07, 0.09, -3.0, 2.8, "#9C3E2F");
  ext(b, TABLE.x0 - 0.1, TABLE.x1 + 0.1, TABLE.h, TABLE.h + 0.05, TABLE.z0 - 0.1, TABLE.z1 + 0.1, "#F0E2C4"); // nappe
  ext(b, -7.0, -6.3, TABLE.h + 0.05, TABLE.h + 0.6, -0.6, -0.1, "#4B7FA8"); // vase
  for (const [dx, dz, c] of [[0, 0, "#D9423C"], [0.25, 0.15, "#F2C230"], [-0.2, 0.2, "#F0F0F0"], [0.1, -0.2, "#E0749E"]] as Array<[number, number, string]>) ext(b, -6.65 + dx - 0.16, -6.65 + dx + 0.16, TABLE.h + 0.6, TABLE.h + 1.0, -0.35 + dz - 0.16, -0.35 + dz + 0.16, c, 1.15);
  // canapé et deux fauteuils côté est
  ext(b, 4.8, 6.4, 0.0, 0.6, -3.2, -0.2, "#3E6B5C");
  ext(b, 6.0, 6.4, 0.6, 1.9, -3.2, -0.2, "#3E6B5C");
  ext(b, 4.8, 6.4, 0.6, 1.1, -3.2, -2.9, "#4B7E6D");
  ext(b, 4.8, 6.4, 0.6, 1.1, -0.5, -0.2, "#4B7E6D");
  ext(b, 3.4, 4.8, 0.0, 0.5, 0.4, 2.2, "#B8742E");
  ext(b, 3.4, 3.8, 0.5, 1.5, 0.4, 2.2, "#B8742E");
  // rideaux ouverts de chaque côté de la fenêtre du fond
  const f = FEN_FOND;
  for (const [x0, x1] of [[f.x0 - 0.9, f.x0 + 0.1], [f.x1 - 0.1, f.x1 + 0.9]] as Array<[number, number]>) {
    for (let k = 0; k < 4; k++) ext(b, x0 + k * ((x1 - x0) / 4), x0 + (k + 0.8) * ((x1 - x0) / 4), 1.4, f.y1 + 0.5, -SD + 0.2, -SD + 0.45 + (k % 2) * 0.08, "#B55A3C", 0.9 + (k % 2) * 0.2);
  }
  ext(b, f.x0 - 1.1, f.x1 + 1.1, f.y1 + 0.5, f.y1 + 0.62, -SD + 0.2, -SD + 0.5, "#C8A24A");
  return b.construire();
}

/** Éléments du « salon d'aujourd'hui » qui s'effacent en surimpression : drap sur le fauteuil, toiles d'araignée, bougeoir fondu. */
export function construirePoussiere(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  ext(b, 4.3, 6.3, 0.0, 0.75, -0.5, 1.5, COULS.drap);
  ext(b, 4.3, 6.3, 0.75, 1.8, 1.0, 1.5, COULS.drap);
  ext(b, 4.3, 4.6, 0.0, 1.2, -0.5, 1.5, COULS.drap, 0.9);
  // toiles d'araignée dans les angles du plafond
  for (let k = 0; k < 10; k++) {
    const u = k / 10;
    ext(b, SW - 0.05 - u * 1.3, SW - 0.02 - u * 1.3, SH - 0.1 - u * 1.2, SH - 0.06 - u * 1.2, -SD + 0.05, -SD + 1.4 - u * 0.9, "#CFCFC8", 1.15);
    ext(b, -SW + 0.02 + u * 1.3, -SW + 0.05 + u * 1.3, SH - 0.1 - u * 1.2, SH - 0.06 - u * 1.2, SD - 1.4 + u * 0.9, SD - 0.05, "#CFCFC8", 1.15);
  }
  // plaid de poussière sur la table
  ext(b, TABLE.x0 + 0.2, TABLE.x1 - 0.2, TABLE.h, TABLE.h + 0.015, TABLE.z0 + 0.2, TABLE.z1 - 0.2, "#7E7A6C");
  return b.construire();
}

export type ZonesSalon = { vue: THREE.BufferGeometry; salon: THREE.BufferGeometry; armoire: THREE.BufferGeometry; porte: THREE.BufferGeometry; avant: THREE.BufferGeometry; poussiere: THREE.BufferGeometry };
export function construireSalon(): ZonesSalon {
  const b = new Batisseur(true);
  salonStatique(b);
  return { vue: construireRue(true).rue, salon: b.construire(), armoire: construireArmoire(), porte: construirePorte(), avant: construireAvant(), poussiere: construirePoussiere() };
}

// ------------------------------------------------------------------ Heures (partagées par Decor, plans, sons)
export const PERIODE_TIC = 1;
