/**
 * « École / Diapason » — décors fixes en blocs (ombrage cuit par face), cinq lieux éloignés de plus de 400 unités :
 *   COUR     (0, 0, 0)      façade d'école moderne froide (9 étages, baies vitrées, bandeaux colorés dynamiques), VIEUX BEFFROI de pierre au
 *                           sommet (cloche de bronze visible), marquise d'entrée, ailes de briques, cour pavée (anneaux peints), arbres nus,
 *                           grille. Le DIAPASON se dresse devant la marquise (z = -9). Estrade (rendue à part) au centre à partir de l'Appel.
 *   HALL     (600, 0, 0)    hall monumental + grand escalier + plaque des étages + porte basse « SOUS-SOL » ; la CLASSE HAUTE (étage 9)
 *                           est à +90 en x dans la même zone : grande baie au soleil, parquet doré, bancs de fenêtre.
 *   SOUS     (-600, 0, 0)   escalier de descente, classe des Grondements (néons verdâtres, tuyaux, tableaux à nettoyer), couloir de béton,
 *                           porte condamnée « SONNERIE », puits de pierre où pend une corde coupée, initiales gravées.
 *   BUREAU   (0, 0, 600)    bureau de M. Falsetto : boiseries, fenêtre en contre-jour, bocal de diapasons, trophées, carte des étages.
 *   CHAMBRE  (0, 0, -600)   chambre d'enfant chaude (souvenir du père) : lit, veilleuse ambre, ciel étoilé, vieille tour par la fenêtre.
 * Repères : un adulte mesure ≈ 3 unités (élève ≈ 2,4).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";

export const COUR: V3 = [0, 0, 0];
export const HALL: V3 = [600, 0, 0];
export const HAUT: V3 = [690, 0, 0];
export const SOUS: V3 = [-600, 0, 0];
export const BUREAU: V3 = [0, 0, 600];
export const CHAMBRE: V3 = [0, 0, -600];

const at = (o: V3) => (p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export const cr = at(COUR);
export const hl = at(HALL);
export const ht = at(HAUT);
export const ss = at(SOUS);
export const bu = at(BUREAU);
export const ch = at(CHAMBRE);

// ------------------------------------------------------------------ Repères de la cour
export const FH = 3.4; // hauteur d'un étage
export const FZ = -22; // plan de la façade (face vers +z)
export const DIAP: V3 = [0, 0, -9]; // le Diapason
export const CERCLE: V3 = [0, 0, 2]; // centre du cercle de l'Appel
export const R_CERCLE = 11;
export const PODIUM: V3 = [0, 0, 2];
export const TOUR: V3 = [-20, 0, -31];
export const H_TOIT = 9 * FH; // 30,6
export const H_BEL0 = 42; // plancher du beffroi
export const CLOCHE: V3 = [-20, 48.2, -31]; // pivot de la cloche (axe z)
export const TABLE_VERRES: V3 = [7.5, 0, -14.2];
export const PERCHOIRS: V3[] = [
  [-22.5, 31.2, -24.2], [-20, 31.2, -24.2], [-17.5, 31.2, -24.2], [-14.6, 31.2, -24.2],
  [-12.8, 36.6, -27], [-12.8, 36.6, -30],
  [-27.2, 36.6, -27.5], [-27.2, 36.6, -31],
  [-24.6, 43.9, -24.4], [-15.4, 43.9, -24.4], [-24.6, 43.9, -37.6], [-15.4, 43.9, -37.6],
  [-24.2, 50.9, -24.6], [-15.8, 50.9, -24.6],
  [-27.6, 31.2, -30], [-27.6, 31.2, -33],
  [-12.4, 31.2, -29], [-12.4, 31.2, -33], [-20, 31.2, -37.6], [-17, 31.2, -37.6],
];
export const COUL = {
  brique: ["#6F8896", "#6A8391", "#758D9A", "#667F8D"],
  pierre: ["#A39B87", "#9A927E", "#ADA591", "#938B77"],
  brasLumineux: "#E3B957",
  laiton: "#B8893A",
  laitonClair: "#D8B25C",
  beton: ["#8C9689", "#828C80", "#939C8F"],
};

const BOITE1 = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8).toNonIndexed();
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const lerpHex = (a: string, c: string, k: number) => {
  const A = new THREE.Color(a);
  const C = new THREE.Color(c);
  return `#${A.lerp(C, k).getHexString()}`;
};
/** Tube entre deux points (tuyau, corde, branche). */
function tube(b: Batisseur, a: V3, c: V3, r: number, col: string, lum = 1) {
  const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  b.geo(CYL8, col, new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), q, new THREE.Vector3(r, d.length(), r)), lum);
}
function branche(b: Batisseur, a: V3, c: V3, e: number, col: string) {
  const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize());
  b.geo(BOITE1, col, new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), q, new THREE.Vector3(e, e, d.length())));
}
/** Arbre nu : tronc et branches sombres. */
function arbre(b: Batisseur, x: number, z: number, h: number, seed: number) {
  b.cylindre([x, 0, z], 0.55, h, "#4A3E36", 6, 0.34);
  for (let k = 0; k < 7; k++) {
    const a = alea(seed * 7 + k) * Math.PI * 2;
    const y0 = h * (0.5 + alea(seed + k * 3) * 0.4);
    const L = 2.6 + alea(seed * 3 + k) * 2.4;
    const p0: V3 = [x, y0, z];
    const p1: V3 = [x + Math.sin(a) * L, y0 + L * (0.6 + alea(k + seed) * 0.5), z + Math.cos(a) * L];
    branche(b, p0, p1, 0.26, "#4A3E36");
    branche(b, p1, [p1[0] + Math.sin(a + 0.8) * L * 0.5, p1[1] + L * 0.4, p1[2] + Math.cos(a + 0.8) * L * 0.5], 0.14, "#54463C");
  }
}
const fenetreGrille = (b: Batisseur, L: Batisseur, x0: number, x1: number, y0: number, y1: number, z: number, face: 1 | -1, vitre: string, lum = 1, cadre = "#CBD3D6") => {
  const e = 0.16 * face;
  ext(b, x0 - 0.15, x1 + 0.15, y0 - 0.15, y1 + 0.15, Math.min(z, z + e), Math.max(z, z + e), cadre);
  ext(L, x0, x1, y0, y1, Math.min(z + e * 0.5, z + e * 1.5), Math.max(z + e * 0.5, z + e * 1.5), vitre, lum);
  ext(b, (x0 + x1) / 2 - 0.04, (x0 + x1) / 2 + 0.04, y0, y1, Math.min(z, z + e * 2), Math.max(z, z + e * 2), cadre);
};

// ================================================================== COUR
export type DonneesCour = { lampes: V3[]; neons: V3[] };
function cour(b: Batisseur, L: Batisseur): DonneesCour {
  const lampes: V3[] = [];
  const neons: V3[] = [];
  b.dans(COUR, 0, () => {
    // sol : dalle générale, pavage de la cour (grands carrés alternés), anneaux peints, marelle
    ext(b, -400, 400, -0.5, 0, -300, 300, "#6C7A82");
    for (let i = 0; i < 11; i++) for (let j = 0; j < 9; j++) {
      const x = -44 + i * 8;
      const z = -22 + j * 8;
      ext(b, x, x + 7.92, 0, 0.03, z, z + 7.92, (i + j) % 2 ? "#A9B8BE" : "#9CAEB5");
    }
    b.anneau([0, 0, 2], 10.55, 11.0, 0.045, "#EEF0E2", "#EEF0E2", 0, 56);
    b.anneau([0, 0, 2], 6.2, 6.55, 0.045, "#7FD3C6", "#7FD3C6", 0, 48);
    b.disque([0, 0.04, 2], 3.7, "#C4D2D6", 36);
    for (let k = 0; k < 6; k++) ext(b, -25, -23, 0.035, 0.07, 12 + k * 2.1, 13.9 + k * 2.1, k % 2 ? "#F2F0E4" : "#E4E2D4");
    // ----- façade : 9 étages, pilastres, baies, rez-de-chaussée, canopée
    const W = 30;
    ext(b, -W, W, 0, H_TOIT, -40, FZ, "#6B8493");
    ext(b, -W - 0.4, W + 0.4, H_TOIT, H_TOIT + 0.9, -40.4, FZ + 0.4, "#43586A");
    ext(b, -W - 0.2, W + 0.2, H_TOIT + 0.9, H_TOIT + 1.2, -40.2, FZ + 0.6, "#8FA7B6");
    for (let k = -6; k <= 6; k++) {
      const x = k * 5 + (k === -6 ? 0.4 : k === 6 ? -0.4 : 0);
      ext(b, x - 0.55, x + 0.55, 0, H_TOIT, FZ, FZ + 0.95, "#587282");
    }
    for (let i = 1; i <= 9; i++) {
      const y0 = (i - 1) * FH;
      const vitre = lerpHex("#2B4A5C", "#CFEAF0", (i - 1) / 8);
      const lum = i >= 6 ? 1.05 + (i - 6) * 0.04 : 1;
      for (let j = 0; j < 11; j++) {
        const xc = -25 + j * 5;
        if (i === 1 && Math.abs(xc) < 8) continue; // entrée
        if (i === 2 && Math.abs(xc) < 8) continue; // derrière la marquise : baies plus sombres (dessinées ci-dessous)
        fenetreGrille(b, L, xc - 1.9, xc + 1.9, y0 + 0.95, y0 + FH - 0.6, FZ, 1, vitre, lum);
      }
      if (i === 2) for (let j = 4; j <= 6; j++) fenetreGrille(b, L, -25 + j * 5 - 1.9, -25 + j * 5 + 1.9, y0 + 0.95, y0 + FH - 0.6, FZ, 1, "#274150", 1);
      // plinthe de bandeau : rail laiton
      ext(b, -W + 0.5, W - 0.5, y0 + 0.02, y0 + 0.1, FZ + 0.1, FZ + 1.0, "#9B7B3A");
    }
    // entrée : double porte vitrée, cadre laiton, hall éclairé derrière
    ext(b, -3.6, 3.6, 0, 3.8, FZ, FZ + 0.5, COUL.laiton);
    ext(L, -3.2, -0.12, 0.1, 3.5, FZ + 0.5, FZ + 0.6, "#BFE9E4", 1.1);
    ext(L, 0.12, 3.2, 0.1, 3.5, FZ + 0.5, FZ + 0.6, "#BFE9E4", 1.1);
    ext(b, -0.12, 0.12, 0, 3.6, FZ + 0.5, FZ + 0.7, COUL.laiton);
    for (let s = 0; s < 3; s++) ext(b, -5 + s * 0.2, 5 - s * 0.2, 0, 0.2 * (3 - s), FZ + 0.1 + s * 1.1, FZ + 1.2 + s * 1.1, "#A8B6BC");
    // soupiraux du sous-sol : petites fenêtres grillagées au ras du sol, lueur jaune
    for (const x of [-21, -13, -5, 5, 13, 21]) {
      ext(b, x - 1.3, x + 1.3, 0, 0.95, FZ, FZ + 0.4, "#3C4A52");
      ext(L, x - 1.1, x + 1.1, 0.1, 0.8, FZ + 0.4, FZ + 0.5, "#E9E08A", 1.0);
      for (let k = -2; k <= 2; k++) ext(b, x + k * 0.45 - 0.04, x + k * 0.45 + 0.04, 0.05, 0.85, FZ + 0.5, FZ + 0.6, "#20262A");
      lampes.push([x, 0.5, FZ + 1.4]);
    }
    // marquise (canopée) sur pilotis
    ext(b, -15, 15, 5.0, 5.55, FZ, FZ + 10.5, "#46606E");
    ext(b, -15.2, 15.2, 5.55, 5.7, FZ - 0.1, FZ + 10.7, "#8FA7B6");
    for (const x of [-14.2, -7.1, 0, 7.1, 14.2]) ext(b, x - 0.3, x + 0.3, 0, 5.0, FZ + 9.5, FZ + 10.1, "#9DB0B8");
    for (let k = 0; k < 6; k++) ext(b, -14.6 + k * 5.9, -14.1 + k * 5.9, 4.6, 5.0, FZ, FZ + 10.4, "#35495A");
    for (const x of [-10, -3.3, 3.3, 10]) {
      ext(L, x - 1.8, x + 1.8, 4.78, 4.9, FZ + 5.8, FZ + 6.2, "#E6F6FF", 1.5);
      neons.push([x, 4.7, FZ + 6]);
    }
    // ----- connecteurs et ailes de briques bleu-gris
    const brique = (x0: number, x1: number, z0: number, z1: number, h: number, seed: number) => {
      ext(b, x0, x1, 0, h, z0, z1, COUL.brique[seed % 4]);
      ext(b, x0 - 0.3, x1 + 0.3, h, h + 0.5, z0 - 0.3, z1 + 0.3, "#43586A");
    };
    brique(-44, -W, -40, FZ, 14, 1);
    brique(W, 44, -40, FZ, 14, 2);
    brique(-76, -44, -40, 36, 15.6, 3);
    brique(44, 76, -40, 36, 15.6, 0);
    for (const s of [-1, 1]) {
      // fenêtres sur la face intérieure de l'aile (face vers la cour) et sur les connecteurs
      for (let e = 0; e < 4; e++) for (let k = 0; k < 11; k++) {
        const z = -34 + k * 6.3;
        const y0 = 1.4 + e * 3.7;
        const xf = s * 44;
        ext(b, Math.min(xf, xf - s * 0.2), Math.max(xf, xf - s * 0.2), y0 - 0.12, y0 + 2.3, z - 1.9, z + 1.9, "#CBD3D6");
        ext(L, Math.min(xf - s * 0.1, xf - s * 0.3), Math.max(xf - s * 0.1, xf - s * 0.3), y0, y0 + 2.1, z - 1.7, z + 1.7, lerpHex("#3C6176", "#9FC8D4", (e + (k % 3) * 0.3) / 3.6), 1.0);
      }
      for (let e = 0; e < 3; e++) for (let k = 0; k < 2; k++) {
        const xc = s * (W + 4 + k * 6.5);
        fenetreGrille(b, L, xc - 1.8, xc + 1.8, 1.6 + e * 3.7, 3.7 + e * 3.7, FZ, 1, lerpHex("#3C6176", "#9FC8D4", e / 2.4), 1);
      }
    }
    // ----- vieux beffroi de pierre (cx = -20, cz = -31)
    const cx = TOUR[0];
    const cz = TOUR[2];
    ext(b, cx - 7.2, cx + 7.2, H_TOIT + 1.2, 42, cz - 6.2, cz + 6.2, COUL.pierre[0]);
    for (let y = H_TOIT + 2.4; y < 42; y += 1.6) ext(b, cx - 7.3, cx + 7.3, y, y + 0.14, cz - 6.3, cz + 6.3, "#7F775F");
    for (let y = H_TOIT + 1.2; y < 42; y += 1.6) for (const sx of [-1, 1]) {
      ext(b, cx + sx * 7.2 - 0.25, cx + sx * 7.2 + 0.25, y, y + 1.6, cz - 6.4, cz - 5.6, y % 3.2 < 1.6 ? "#B8B09A" : "#8E8670");
      ext(b, cx + sx * 7.2 - 0.25, cx + sx * 7.2 + 0.25, y, y + 1.6, cz + 5.6, cz + 6.4, y % 3.2 < 1.6 ? "#B8B09A" : "#8E8670");
    }
    // fentes de lumière (meurtrières) et corniche sous le beffroi
    for (const y of [H_TOIT + 6, H_TOIT + 9]) {
      ext(b, cx - 0.35, cx + 0.35, y, y + 2.2, cz + 6.2, cz + 6.3, "#1B1914");
      ext(b, cx - 5.5, cx - 4.8, y, y + 2.2, cz + 6.2, cz + 6.3, "#1B1914");
    }
    ext(b, cx - 7.8, cx + 7.8, 41.0, 42.0, cz - 6.8, cz + 6.8, "#8F8770");
    // beffroi : plancher, piles d'angle, appuis, linteaux, corniche
    ext(b, cx - 7, cx + 7, H_BEL0 - 0.3, H_BEL0 + 0.1, cz - 6, cz + 6, "#6E664F");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ext(b, cx + sx * 7 - (sx > 0 ? 2.2 : 0), cx + sx * 7 + (sx < 0 ? 2.2 : 0), H_BEL0, 50.2, cz + sz * 6 - (sz > 0 ? 2.2 : 0), cz + sz * 6 + (sz < 0 ? 2.2 : 0), COUL.pierre[1]);
    for (const sz of [-1, 1]) {
      ext(b, cx - 4.8, cx + 4.8, H_BEL0, H_BEL0 + 1.6, cz + sz * 6 - 0.4, cz + sz * 6 + 0.4, COUL.pierre[2]);
      ext(b, cx - 4.8, cx + 4.8, 48.4, 50.2, cz + sz * 6 - 0.4, cz + sz * 6 + 0.4, COUL.pierre[0]);
    }
    for (const sx of [-1, 1]) {
      ext(b, cx + sx * 7 - 0.4, cx + sx * 7 + 0.4, H_BEL0, H_BEL0 + 1.6, cz - 3.8, cz + 3.8, COUL.pierre[2]);
      ext(b, cx + sx * 7 - 0.4, cx + sx * 7 + 0.4, 48.4, 50.2, cz - 3.8, cz + 3.8, COUL.pierre[0]);
    }
    ext(b, cx - 7.8, cx + 7.8, 50.2, 51.1, cz - 6.8, cz + 6.8, "#8F8770");
    // poutre de la cloche (axe z) et chapes
    ext(b, cx - 0.35, cx + 0.35, 48.3, 49.0, cz - 6.6, cz + 6.6, "#4B3A28");
    for (const sz of [-1, 1]) ext(b, cx - 0.8, cx + 0.8, 47.0, 49.0, cz + sz * 5 - 0.5, cz + sz * 5 + 0.5, "#4B3A28");
    ext(b, cx - 1.2, cx + 1.2, 48.9, 49.2, cz - 1.0, cz + 1.0, "#2B2A28");
    // flèche : pyramide d'ardoise, girouette
    b.cone([cx, 51.1, cz], 10.6, 10.5, "#3A4A57", 4, Math.PI / 4);
    b.cylindre([cx, 61.4, cz], 0.12, 3.4, "#B8893A", 6);
    ext(b, cx - 0.04, cx + 0.04, 63.4, 64.0, cz - 0.9, cz + 0.9, "#B8893A");
    // mât et drapeau
    b.cylindre([24, H_TOIT + 1.2, -26], 0.18, 11, "#C9D0D3", 6);
    b.boule([24, H_TOIT + 12.5, -26], [0.32, 0.32, 0.32], "#E3B957", 0);
    // cheminées de ventilation et antennes sur le toit
    for (const x of [6, 14, -8]) ext(b, x - 1.2, x + 1.2, H_TOIT + 1.2, H_TOIT + 3.6, -34, -31.6, "#8E9AA2");
    // ----- arbres nus, bancs, lampadaires, grille
    for (const [x, z, h, s] of [[-34, 8, 8, 1], [34, 10, 7.4, 2], [-36, 28, 8.6, 3], [36, 30, 7.8, 4], [-14, 44, 7, 5], [16, 44, 7.6, 6], [-50, -10, 9, 7], [50, 4, 8.4, 8]] as Array<[number, number, number, number]>) arbre(b, x, z, h, s);
    for (const [x, z] of [[-30, 14], [30, 16], [-30, 34], [30, 34]] as Array<[number, number]>) {
      ext(b, x - 2.2, x + 2.2, 0.8, 0.95, z - 0.55, z + 0.55, "#7C5A38");
      ext(b, x - 2.2, x + 2.2, 1.3, 2.2, z + 0.5, z + 0.65, "#7C5A38");
      for (const dx of [-1.8, 1.8]) ext(b, x + dx - 0.12, x + dx + 0.12, 0, 0.8, z - 0.4, z + 0.4, "#2D363C");
    }
    for (const [x, z] of [[-26, 24], [26, 24], [-26, 42], [26, 42], [-38, -10], [38, -10]] as Array<[number, number]>) {
      b.cylindre([x, 0, z], 0.16, 7.2, "#3A464E", 6);
      ext(b, x - 0.6, x + 0.6, 7.2, 7.5, z - 0.6, z + 0.6, "#3A464E");
      ext(L, x - 0.5, x + 0.5, 7.0, 7.2, z - 0.5, z + 0.5, "#EAF6FF", 1.4);
      lampes.push([x, 7.0, z]);
    }
    // grille et portail de la cour, avec les piliers
    ext(b, -44, 44, 0, 1.0, 47.6, 48.4, "#6A7880");
    for (let x = -43.6; x <= 43.6; x += 1.4) ext(b, x - 0.07, x + 0.07, 1.0, 3.3, 47.9, 48.1, "#2D363C");
    ext(b, -44, 44, 3.2, 3.4, 47.85, 48.15, "#2D363C");
    for (const x of [-4.6, 4.6]) ext(b, x - 0.8, x + 0.8, 0, 4.4, 47.2, 48.8, "#8E9AA2");
    // skyline de la ville dans la brume autour de la cour
    for (let k = 0; k < 54; k++) {
      const a = (k / 54) * Math.PI * 2;
      const r = 130 + alea(k * 3) * 70;
      const w = 12 + alea(k * 5) * 16;
      const h = 14 + alea(k * 7) * 36;
      b.boite([Math.sin(a) * r, h / 2, Math.cos(a) * r - 10], [w, h, w * 0.9], k % 2 ? "#8EA2AD" : "#7F95A1", [0, a, 0]);
    }
  });
  return { lampes: lampes.map((p) => cr(p)), neons: neons.map((p) => cr(p)) };
}

/** Estrade de l'Appel (rendue seulement à partir de l'Appel). */
function estrade(b: Batisseur) {
  b.dans(COUR, 0, () => {
    b.cylindre([PODIUM[0], 0, PODIUM[2]], 3.8, 0.75, "#3B5463", 20);
    b.cylindre([PODIUM[0], 0.75, PODIUM[2]], 3.6, 0.08, "#D8B25C", 20);
    b.cylindre([PODIUM[0], 0.83, PODIUM[2]], 3.5, 0.05, "#2B4150", 20);
    // marches
    ext(b, -1.8, 1.8, 0, 0.38, PODIUM[2] + 3.6, PODIUM[2] + 4.9, "#5E7A8B");
    // deux oriflammes sur mâts de part et d'autre
    for (const x of [-7.5, 7.5]) {
      b.cylindre([x, 0, -13.5], 0.12, 9, "#C9D0D3", 6);
      ext(b, x - 0.9, x + 0.9, 3.4, 8.6, -13.5, -13.42, "#1F6F78");
      ext(b, x - 0.9, x + 0.9, 3.0, 3.4, -13.5, -13.42, "#E3B957");
    }
  });
}

// ================================================================== HALL (+ classe haute)
export const ESC = { x0: -6, x1: 6, z0: -2, nb: 22, marche: 0.55, haut: 0.35 };
export const H_PALIER = 7.7;
/** Hauteur de l'escalier du hall en un point z (repère local de la zone). */
export const hEscalier = (z: number) => Math.max(0, Math.min(H_PALIER, (ESC.z0 - z) * (ESC.haut / ESC.marche) - 0.17));
export const PORTE_SS: V3 = [-24, 0, -5.5];
export type DonneesHall = { tubes: V3[] };
function hall(b: Batisseur, L: Batisseur): DonneesHall {
  const tubes: V3[] = [];
  b.dans(HALL, 0, () => {
    const X = 24;
    const Z0 = -16;
    const Z1 = 12;
    const Hh = 15;
    for (let i = -6; i < 6; i++) for (let j = -4; j < 3; j++) ext(b, i * 4, i * 4 + 4, -0.3, 0, j * 4, j * 4 + 4, (i + j) & 1 ? "#C7D2D6" : "#93A9B2");
    ext(b, -X, X, Hh, Hh + 0.6, Z0, Z1, "#D5DDE0");
    ext(b, -X - 0.6, X + 0.6, 0, Hh + 0.6, Z0 - 0.6, Z0, "#CBD6DA");
    ext(b, -X - 0.6, X + 0.6, 0, Hh + 0.6, Z1, Z1 + 0.6, "#CBD6DA");
    for (const s of [-1, 1]) ext(b, s > 0 ? X : -X - 0.6, s > 0 ? X + 0.6 : -X, 0, Hh + 0.6, Z0, Z1, "#C2CED3");
    ext(b, -X, X, 0, 3.4, Z0, Z0 + 0.15, "#4E7A88");
    ext(b, -X, X, 3.4, 3.6, Z0, Z0 + 0.25, COUL.laiton);
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? X - 0.15 : -X, s > 0 ? X : -X + 0.15, 0, 3.4, Z0, Z1, "#4E7A88");
      ext(b, s > 0 ? X - 0.25 : -X, s > 0 ? X : -X + 0.25, 3.4, 3.6, Z0, Z1, COUL.laiton);
    }
    // escalier monumental, tapis, rampes
    for (let i = 0; i < ESC.nb; i++) {
      const z1 = ESC.z0 - ESC.marche * i;
      ext(b, ESC.x0, ESC.x1, 0, ESC.haut * (i + 1), z1 - ESC.marche, z1, i % 2 ? "#D7DEE1" : "#C6D0D5");
      ext(b, -1.7, 1.7, ESC.haut * (i + 1) - 0.02, ESC.haut * (i + 1) + 0.03, z1 - ESC.marche, z1 - 0.02, "#2D7683");
    }
    ext(b, -12, 12, 0, H_PALIER, Z0, -14.1, "#C8D2D6");
    ext(b, -12.2, 12.2, H_PALIER, H_PALIER + 0.12, Z0, -13.9, COUL.laiton);
    for (const s of [-1, 1]) {
      for (let k = 0; k <= 6; k++) {
        const i = k * 3.5;
        const z = ESC.z0 - ESC.marche * i - 0.2;
        const y = ESC.haut * (i + 1);
        ext(b, s * 6.1 - 0.07, s * 6.1 + 0.07, y, y + 1.3, z - 0.07, z + 0.07, COUL.laiton);
      }
      b.boite([s * 6.1, (ESC.haut * 0.5 + 1.3 + ESC.haut * 22 + 1.3) / 2 - 0.2, (-2 - 0.55 * 22 - 2) / 2 - 0.2], [0.12, 0.12, 12.9], COUL.laiton, [-0.567, 0, 0]);
      ext(b, s * 12 - 0.1, s * 12 + 0.1, H_PALIER, H_PALIER + 1.1, Z0, -14, COUL.laiton);
    }
    ext(b, -12, 12, H_PALIER + 1.0, H_PALIER + 1.1, -14.2, -14.0, COUL.laiton);
    // grande baie au-dessus du palier : le soleil
    ext(b, -9.6, 9.6, 8.0, 14.6, Z0 + 0.1, Z0 + 0.3, "#E6E0CC");
    ext(L, -9.0, 9.0, 8.6, 14.0, Z0 + 0.3, Z0 + 0.45, "#FFF1C4", 1.35);
    for (const x of [-6, -3, 0, 3, 6]) ext(b, x - 0.1, x + 0.1, 8.6, 14.0, Z0 + 0.45, Z0 + 0.6, "#E6E0CC");
    ext(b, -9.0, 9.0, 11.2, 11.4, Z0 + 0.45, Z0 + 0.6, "#E6E0CC");
    // colonnes, bancs, vestiaire à patères
    for (const x of [-16, -9.5, 9.5, 16]) {
      b.cylindre([x, 0, 4], 0.9, 15, "#DDE4E6", 10);
      b.cylindre([x, 0, 4], 1.15, 0.7, COUL.laiton, 10);
      b.cylindre([x, 14.3, 4], 1.15, 0.7, COUL.laiton, 10);
    }
    for (const [x, z] of [[-16, 8.5], [16, 8.5], [-16, -4], [18, -9.5]] as Array<[number, number]>) {
      ext(b, x - 2, x + 2, 1.1, 1.3, z - 0.6, z + 0.6, "#8A6B45");
      for (const dx of [-1.7, 1.7]) ext(b, x + dx - 0.1, x + dx + 0.1, 0, 1.1, z - 0.5, z + 0.5, "#3A464E");
    }
    for (let k = 0; k < 8; k++) {
      const z = -12 + k * 1.1;
      ext(b, X - 0.7, X - 0.15, 4.4, 4.5, z, z + 0.2, "#3A464E");
      ext(b, X - 0.6, X - 0.2, 2.1 + alea(k) * 0.6, 4.4, z + 0.02, z + 0.2, ["#5C7A92", "#8C8E94", "#496074", "#A8A89C"][k % 4]);
    }
    // plaque du tableau des étages : cadre laiton (le décalque est posé par Decor)
    ext(b, X - 0.4, X - 0.15, 3.6, 10.1, -11.1, -1.9, COUL.laiton);
    // porte basse du sous-sol : arche dans le mur gauche, escalier sombre qui descend
    ext(b, -X - 0.3, -X + 0.06, 0, 4.0, PORTE_SS[2] - 2.6, PORTE_SS[2] + 2.6, "#10171C");
    ext(b, -X - 0.1, -X + 0.35, 0, 4.0, PORTE_SS[2] - 2.6, PORTE_SS[2] - 2.35, COUL.laiton);
    ext(b, -X - 0.1, -X + 0.35, 0, 4.0, PORTE_SS[2] + 2.35, PORTE_SS[2] + 2.6, COUL.laiton);
    ext(b, -X - 0.1, -X + 0.35, 3.75, 4.0, PORTE_SS[2] - 2.6, PORTE_SS[2] + 2.6, COUL.laiton);
    ext(b, -X - 6.2, -X + 0.02, -0.3, 0.01, PORTE_SS[2] - 2.4, PORTE_SS[2] + 2.4, "#0E1318");
    // néons de plafond
    for (const x of [-16, -8, 0, 8, 16]) for (const z of [-8, 0, 8]) {
      ext(L, x - 2, x + 2, Hh - 0.25, Hh - 0.05, z - 0.25, z + 0.25, "#EAF6FF", 1.5);
      tubes.push([x, Hh - 0.3, z]);
    }
    // ----- classe haute (étage 9), 90 unités plus loin : on la construit dans le repère HAUT
  });
  b.dans(HAUT, 0, () => {
    const X = 20;
    const Z0 = -12;
    const Z1 = 12;
    const Hc = 7;
    for (let k = 0; k < 20; k++) ext(b, -X, X, -0.3, 0, Z0 + k * 1.2, Z0 + k * 1.2 + 1.2, k % 2 ? "#D5A468" : "#C99557");
    ext(b, -X - 0.6, X + 0.6, Hc, Hc + 0.5, Z0 - 0.6, Z1 + 0.6, "#EAE6D8");
    ext(b, -X - 0.6, X + 0.6, 0, Hc + 0.5, Z1, Z1 + 0.6, "#EEE8D6");
    for (const s of [-1, 1]) ext(b, s > 0 ? X : -X - 0.6, s > 0 ? X + 0.6 : -X, 0, Hc + 0.5, Z0, Z1, "#EEE8D6");
    ext(b, -X, X, 0, 1.0, Z1 - 0.15, Z1, "#2F8A92");
    // mur nord : grande baie vitrée au soleil, meneaux, banc de fenêtre
    ext(b, -X - 0.6, X + 0.6, 0, 1.1, Z0 - 0.6, Z0, "#EEE8D6");
    ext(b, -X - 0.6, X + 0.6, 6.4, Hc + 0.5, Z0 - 0.6, Z0, "#EEE8D6");
    for (let k = 0; k <= 8; k++) ext(b, -X + k * 5 - 0.35, -X + k * 5 + 0.35, 1.1, 6.4, Z0 - 0.6, Z0 + 0.1, "#EEE8D6");
    ext(L, -X + 0.35, X - 0.35, 1.1, 6.4, Z0 - 0.35, Z0 - 0.25, "#F6FBFF", 1.3);
    for (const y of [3.0, 4.8]) ext(b, -X, X, y, y + 0.12, Z0 - 0.4, Z0 + 0.05, "#EEE8D6");
    ext(b, -X + 0.6, X - 0.6, 0.0, 0.9, Z0 + 0.1, Z0 + 1.4, "#B8803C");
    ext(b, -X + 0.6, X - 0.6, 0.9, 1.0, Z0 + 0.05, Z0 + 1.5, "#D6A15A");
    ext(b, X - 0.1, X, 1.6, 6.2, -8, 8, "#E8E0CC");
    // pupitres : quatre rangées de quatre
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = -13 + c * 8.6;
      const z = -3 + r * 4.6;
      ext(b, x - 1.3, x + 1.3, 0.96, 1.08, z - 0.7, z + 0.7, "#C99A5A");
      for (const dx of [-1.1, 1.1]) for (const dz of [-0.5, 0.5]) ext(b, x + dx - 0.06, x + dx + 0.06, 0, 0.96, z + dz - 0.06, z + dz + 0.06, "#6B5A48");
      ext(b, x - 0.55, x + 0.55, 0.34, 0.42, z + 1.2, z + 2.0, "#9C7A4E");
      for (const dx of [-0.45, 0.45]) ext(b, x + dx - 0.05, x + dx + 0.05, 0, 0.34, z + 1.3, z + 1.4, "#6B5A48");
      for (const dx of [-0.45, 0.45]) ext(b, x + dx - 0.05, x + dx + 0.05, 0, 0.34, z + 1.9, z + 2.0, "#6B5A48");
      ext(b, x - 0.55, x + 0.55, 0.42, 1.2, z + 1.9, z + 2.0, "#9C7A4E");
    }
    // bureau du professeur et plantes
    ext(b, 8.5, 13.5, 1.5, 1.7, 6, 9, "#8A5E34");
    for (const dx of [-2.3, 2.3]) ext(b, 11 + dx - 0.15, 11 + dx + 0.15, 0, 1.5, 6.2, 8.8, "#6B4726");
    for (const [x, z] of [[-17.5, 9], [17.5, 9], [-17.5, -9.5]] as Array<[number, number]>) {
      b.cylindre([x, 0, z], 0.7, 1.2, "#B5623A", 8);
      for (let k = 0; k < 6; k++) b.boule([x + Math.sin(k * 1.9) * 0.6, 1.9 + (k % 3) * 0.5, z + Math.cos(k * 1.9) * 0.6], [0.7, 0.9, 0.7], "#4E9B54", 0, k);
    }
    for (const x of [-12, 0, 12]) for (const z of [-5, 5]) ext(L, x - 2.4, x + 2.4, Hc - 0.15, Hc - 0.02, z - 0.25, z + 0.25, "#FFF6DC", 1.4);
    // la ville, loin en dessous : toits dans la brume, au-delà de la baie (on regarde vers -z)
    for (let k = 0; k < 46; k++) {
      const x = -90 + alea(k * 3) * 180;
      const z = -40 - alea(k * 5) * 120;
      const w = 7 + alea(k * 7) * 12;
      const h = 3 + alea(k * 9) * 20;
      b.boite([x, -34 + h / 2 - 3, z], [w, h, w], k % 3 ? "#98AEB8" : "#8AA2AE");
    }
  });
  return { tubes: tubes.map((p) => hl(p)) };
}

// ================================================================== SOUS-SOL
export const STAIR_SS = { x0: -46, x1: -26, y0: 7, nb: 18 };
export const hStairSS = (x: number) => Math.max(0, Math.min(STAIR_SS.y0, ((STAIR_SS.x1 - x) / (STAIR_SS.x1 - STAIR_SS.x0)) * STAIR_SS.y0 - 0.12));
export const CLASSE = { x0: -24, x1: 12, z0: -10, z1: 10, h: 5 };
export const COULOIR = { x0: 12, x1: 90, z0: -3, z1: 3, h: 4.2 };
export const PUITS = { x0: 91, x1: 107, z0: -5.5, z1: 5.5, h: 28 };
export const CORDE_X = 99;
export const CORDE_BAS = 8.1;
export const POULIE_Y = 24;
export type DonneesSous = { neons: V3[]; ampoules: V3[] };
function sousSol(b: Batisseur, L: Batisseur): DonneesSous {
  const neons: V3[] = [];
  const ampoules: V3[] = [];
  b.dans(SOUS, 0, () => {
    const beton = COUL.beton;
    // ----- escalier de descente (le long de +x) : bloc plein marche par marche
    const S = STAIR_SS;
    ext(b, S.x0 - 4, S.x0, 0, S.y0, -3.4, 3.4, "#7C867A");
    for (let i = 0; i < S.nb; i++) {
      const x0 = S.x0 + ((S.x1 - S.x0) / S.nb) * i;
      const x1 = S.x0 + ((S.x1 - S.x0) / S.nb) * (i + 1);
      ext(b, x0, x1, 0, S.y0 - (S.y0 / S.nb) * (i + 1), -3.4, 3.4, i % 2 ? "#858F82" : "#7A8478");
    }
    for (const s of [-1, 1]) ext(b, S.x0 - 4, CLASSE.x0, 0, 11.5, s > 0 ? 3.4 : -4, s > 0 ? 4 : -3.4, "#6F7B6E");
    ext(b, S.x0 - 4, CLASSE.x0, 11.5, 12.1, -4, 4, "#5C6858");
    ext(b, S.x0 - 4.6, S.x0 - 4, 0, 12.1, -4, 4, "#6F7B6E");
    // porte d'entrée en haut : cadre et lumière blanche du hall
    ext(L, S.x0 - 4.05, S.x0 - 3.95, S.y0, S.y0 + 4.4, -2.1, 2.1, "#FFFFFF", 1.5);
    for (let k = 0; k < 4; k++) {
      const x = S.x0 + 4 + k * 5.2;
      ampoules.push([x, 10.2, 0]);
      tube(b, [x, 12.1, 0], [x, 10.4, 0], 0.03, "#20201C");
      ext(L, x - 0.18, x + 0.18, 9.9, 10.3, -0.18, 0.18, "#FFE9A0", 1.5);
    }
    // main courante : tube rouillé
    for (const s of [-1, 1]) tube(b, [S.x0, S.y0 + 1.0, s * 3.1], [S.x1, 1.0, s * 3.1], 0.07, "#6B4A32");
    // ----- classe des Grondements
    const C = CLASSE;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) ext(b, C.x0 + i * 3, C.x0 + i * 3 + 3, -0.3, 0, C.z0 + j * 3, C.z0 + j * 3 + 3, (i + j) & 1 ? "#7B8176" : "#737A6F");
    ext(b, C.x0, C.x1, C.h, C.h + 0.5, C.z0, C.z1, "#6E7A68");
    ext(b, C.x0 - 0.6, C.x0, 0, C.h + 0.5, C.z0, C.z1, beton[0]);
    ext(b, C.x1, C.x1 + 0.6, 0, C.h + 0.5, C.z0, -1.6, beton[0]);
    ext(b, C.x1, C.x1 + 0.6, 0, C.h + 0.5, 1.6, C.z1, beton[0]);
    ext(b, C.x1, C.x1 + 0.6, 3.9, C.h + 0.5, -1.6, 1.6, beton[0]);
    for (const s of [-1, 1]) {
      ext(b, C.x0, C.x1, 0, C.h + 0.5, s > 0 ? C.z1 : C.z0 - 0.6, s > 0 ? C.z1 + 0.6 : C.z0, beton[1]);
      ext(b, C.x0, C.x1, 0, 1.4, s > 0 ? C.z1 - 0.15 : C.z0, s > 0 ? C.z1 : C.z0 + 0.15, "#5C6858");
    }
    // porte de la classe vers le couloir (cadre), soupiraux et traces d'humidité
    ext(b, C.x1 - 0.1, C.x1 + 0.1, 0, 0.1, -1.6, 1.6, "#4A4E44");
    for (const k of [-6, 4]) {
      ext(b, k - 1.8, k + 1.8, 3.6, 4.6, C.z1 - 0.1, C.z1 + 0.05, "#262A26");
      ext(L, k - 1.6, k + 1.6, 3.75, 4.45, C.z1 - 0.2, C.z1 - 0.1, "#DFE6C0", 1.2);
      for (let q = -1; q <= 1; q++) ext(b, k + q * 1.0 - 0.04, k + q * 1.0 + 0.04, 3.6, 4.6, C.z1 - 0.3, C.z1 - 0.2, "#161815");
    }
    for (let k = 0; k < 18; k++) ext(b, C.x0 + alea(k) * 34, C.x0 + alea(k) * 34 + 0.5 + alea(k + 3) * 1.6, 0.8 + alea(k + 5) * 3.4, 1.4 + alea(k + 5) * 3.8, C.z1 - 0.2, C.z1 - 0.12, "#566352");
    // tuyaux au plafond (axe x) et colliers, néons verdâtres
    for (const z of [-7.6, -4.2, 3.0, 6.8]) {
      tube(b, [C.x0, C.h - 0.5, z], [C.x1, C.h - 0.5, z], 0.34, z < 0 ? "#7D7468" : "#6C7480");
      for (let x = C.x0 + 2; x < C.x1; x += 6) ext(b, x - 0.12, x + 0.12, C.h - 0.9, C.h, z - 0.4, z + 0.4, "#35332E");
    }
    tube(b, [-6, C.h - 0.5, C.z0], [-6, C.h - 0.5, C.z1], 0.26, "#8A6048");
    for (const [x, z] of [[-17, -2], [-8, -2], [1, -2], [8, 4], [-14, 5], [-3, 6]] as Array<[number, number]>) {
      ext(b, x - 1.7, x + 1.7, C.h - 0.2, C.h, z - 0.35, z + 0.35, "#34382F");
      ext(L, x - 1.5, x + 1.5, C.h - 0.28, C.h - 0.18, z - 0.2, z + 0.2, "#E9F2B0", 1.5);
      neons.push([x, C.h - 0.4, z]);
    }
    // tableaux appuyés et rangés : cadre brun, planches (les décalques sont posés par Decor)
    for (let k = 0; k < 4; k++) ext(b, -19 + k * 5.4, -14.4 + k * 5.4, 1.15, 4.0, C.z0 + 0.15, C.z0 + 0.35, "#6B4A2A");
    ext(b, -21, 7, 0, 1.0, C.z0 + 0.1, C.z0 + 0.8, "#5C6858");
    // radiateur, seau, caisse de plateaux
    ext(b, 7, 10, 0.5, 2.6, C.z1 - 1.0, C.z1 - 0.2, "#7E7A70");
    for (let k = 0; k < 7; k++) ext(b, 7.1 + k * 0.42, 7.4 + k * 0.42, 0.55, 2.55, C.z1 - 1.1, C.z1 - 0.9, "#9B968A");
    ext(b, -22.2, -20.6, 0, 1.5, 4, 5.6, "#8C7A52");
    // ----- couloir de béton (axe x) : sol, murs, plafond, tuyaux, ampoules, portes
    const K = COULOIR;
    for (let i = 0; i < 26; i++) ext(b, K.x0 + i * 3, K.x0 + i * 3 + 3, -0.3, 0, K.z0, K.z1, i & 1 ? "#757C72" : "#6C7369");
    ext(b, K.x0, K.x1, 0, 0.02, -0.2, 0.2, "#CDB84A");
    ext(b, K.x0, K.x1 + 1, K.h, K.h + 0.5, K.z0 - 0.6, K.z1 + 0.6, "#68726A");
    for (const s of [-1, 1]) {
      ext(b, K.x0, K.x1 + 1, 0, K.h + 0.5, s > 0 ? K.z1 : K.z0 - 0.6, s > 0 ? K.z1 + 0.6 : K.z0, beton[(s + 3) % 3]);
      ext(b, K.x0, K.x1 + 1, 0, 1.3, s > 0 ? K.z1 - 0.12 : K.z0, s > 0 ? K.z1 : K.z0 + 0.12, "#566352");
    }
    for (const z of [-1.7, 1.7]) {
      tube(b, [K.x0, K.h - 0.4, z], [K.x1, K.h - 0.4, z], 0.22, z < 0 ? "#7D7468" : "#6C7480");
      for (let x = K.x0 + 4; x < K.x1; x += 8) ext(b, x - 0.1, x + 0.1, K.h - 0.7, K.h, z - 0.3, z + 0.3, "#35332E");
    }
    tube(b, [K.x0, 2.6, K.z1 - 0.35], [K.x1, 2.6, K.z1 - 0.35], 0.16, "#8A6048");
    for (let k = 0; k < 9; k++) {
      const x = K.x0 + 6 + k * 8.6;
      tube(b, [x, K.h, 0], [x, K.h - 0.7, 0], 0.025, "#20201C");
      ext(L, x - 0.16, x + 0.16, K.h - 1.0, K.h - 0.65, -0.16, 0.16, k % 4 === 2 ? "#8A8660" : "#FFE9A0", k % 4 === 2 ? 0.7 : 1.5);
      if (k % 4 !== 2) ampoules.push([x, K.h - 0.9, 0]);
    }
    // portes latérales : chaufferie (lueur orange), débarras, grille
    for (const [x, s, col] of [[30, -1, "#3F4640"], [46, 1, "#4A4338"], [60, -1, "#3A4442"], [74, 1, "#3F4640"]] as Array<[number, number, string]>) {
      ext(b, x - 1.3, x + 1.3, 0, 3.4, s > 0 ? K.z1 - 0.35 : K.z0, s > 0 ? K.z1 : K.z0 + 0.35, col);
      ext(b, x - 1.5, x + 1.5, 3.4, 3.6, s > 0 ? K.z1 - 0.45 : K.z0, s > 0 ? K.z1 : K.z0 + 0.45, "#2A2E2A");
      ext(b, x + 0.9, x + 1.0, 1.4, 1.7, s > 0 ? K.z1 - 0.5 : K.z0 + 0.35, s > 0 ? K.z1 - 0.35 : K.z0 + 0.5, "#C9A24A");
    }
    ext(L, 28.9, 31.1, 0.0, 3.0, K.z0 + 0.3, K.z0 + 0.34, "#FF8A3A", 0.9); // fente orange de la chaufferie
    ext(b, K.x0 + 20, K.x0 + 20.8, 0, 2.2, K.z1 - 0.9, K.z1 - 0.1, "#B6372E");
    ext(b, 56, 56.9, 0.6, 1.9, K.z1 - 0.7, K.z1 - 0.1, "#B6372E");
    for (const x of [22, 38, 52, 66, 80]) b.cylindre([x, 0, K.z0 + 0.5], 0.2, 0.9, "#6B4A2A", 6);
    // flaques claires au sol
    for (const [x, z, w] of [[33, 0.6, 2.2], [54, -0.9, 3.0], [71, 0.4, 1.8]] as Array<[number, number, number]>) ext(L, x - w / 2, x + w / 2, 0.02, 0.04, z - 0.7, z + 0.7, "#6E7E78", 0.9);
    // ----- porte condamnée (cadre ; les planches et la porte sont dynamiques)
    ext(b, K.x1, K.x1 + 1, 0, K.h, K.z0, -1.7, "#5C6458");
    ext(b, K.x1, K.x1 + 1, 0, K.h, 1.7, K.z1, "#5C6458");
    ext(b, K.x1, K.x1 + 1, 3.5, K.h, -1.7, 1.7, "#5C6458");
    ext(b, K.x1 - 0.1, K.x1 + 1.05, 0, 3.55, -1.78, -1.68, "#3E322A");
    ext(b, K.x1 - 0.1, K.x1 + 1.05, 0, 3.55, 1.68, 1.78, "#3E322A");
    ext(b, K.x1 - 0.1, K.x1 + 1.05, 3.5, 3.62, -1.78, 1.78, "#3E322A");
    // ----- puits de pierre : quatre murs, sol, ouverture lumineuse en haut, poutres, échelle, poulie
    const P = PUITS;
    ext(b, P.x0, P.x1, -0.3, 0, P.z0, P.z1, "#6B6A5E");
    for (const s of [-1, 1]) ext(b, P.x0, P.x1, 0, P.h, s > 0 ? P.z1 : P.z0 - 0.8, s > 0 ? P.z1 + 0.8 : P.z0, COUL.pierre[s > 0 ? 1 : 2]);
    ext(b, P.x1, P.x1 + 0.8, 0, P.h, P.z0, P.z1, COUL.pierre[3]);
    ext(b, P.x0, P.x0 + 0.9, 0, K.h, P.z0, K.z0, COUL.pierre[0]);
    ext(b, P.x0, P.x0 + 0.9, 0, K.h, K.z1, P.z1, COUL.pierre[0]);
    ext(b, P.x0, P.x0 + 0.9, K.h, P.h, P.z0, P.z1, COUL.pierre[0]);
    for (let y = 1.6; y < P.h; y += 1.6) for (const s of [-1, 1]) {
      ext(b, P.x0, P.x1, y, y + 0.12, s > 0 ? P.z1 - 0.1 : P.z0, s > 0 ? P.z1 : P.z0 + 0.1, "#767058");
      ext(b, P.x1 - 0.1, P.x1, y, y + 0.12, P.z0, P.z1, "#767058");
    }
    for (let k = 0; k < 40; k++) {
      const sx = alea(k * 3) * 16 + P.x0;
      const sy = 1 + alea(k * 5) * 26;
      ext(b, sx, sx + 0.8 + alea(k) * 1.4, sy, sy + 0.7 + alea(k + 3) * 0.8, P.z1 - 0.15, P.z1 - 0.05, alea(k + 9) > 0.5 ? "#8E8670" : "#A39B87");
    }
    ext(b, P.x0 - 0.1, P.x1 + 0.8, P.h, P.h + 1, P.z0 - 0.8, P.z1 + 0.8, "#4F4A3C");
    ext(L, 94, 104, P.h - 0.02, P.h + 0.02, -2.6, 2.6, "#FFF2C0", 1.8);
    for (const y of [12, 19]) ext(b, P.x0, P.x1, y, y + 0.5, -0.4, 0.4, "#4B3A28");
    ext(b, 98.3, 99.7, POULIE_Y - 1.2, POULIE_Y + 3.6, -0.5, 0.5, "#4B3A28");
    b.cylindre([99, POULIE_Y, 0], 1.3, 0.5, "#3A322A", 10);
    // échelle de bois le long du mur sud
    for (const z of [P.z1 - 0.9, P.z1 - 0.45]) ext(b, 100.4, 100.5, 0, 22, z - 0.05, z + 0.05, "#6B4A2A");
    for (let y = 0.6; y < 22; y += 0.7) ext(b, 100.3, 100.6, y, y + 0.08, P.z1 - 0.95, P.z1 - 0.4, "#6B4A2A");
    // débris au sol : planches, poussière, seau, bobine de corde coupée
    for (const [x, z, a] of [[96, 3, 0.6], [103, -3, -0.4], [98, -3.8, 0.2]] as Array<[number, number, number]>) b.boite([x, 0.12, z], [2.6, 0.18, 0.5], "#5A4632", [0, a, 0]);
    for (let k = 0; k < 7; k++) b.boule([CORDE_X + 0.2 + Math.sin(k * 1.1) * 0.7, 0.2, 0.2 + Math.cos(k * 1.1) * 0.7], [0.4, 0.2, 0.4], "#8E7A52", 0, k);
  });
  return { neons: neons.map((p) => ss(p)), ampoules: ampoules.map((p) => ss(p)) };
}

// ================================================================== BUREAU DE M. FALSETTO
export const BU = { x0: -16, x1: 16, z0: -12, z1: 10, h: 8 };
export const BUREAU_DESK = { x0: -5.5, x1: 5.5, z0: -7.8, z1: -4.4, h: 2.5 };
function bureau(b: Batisseur, L: Batisseur) {
  b.dans(BUREAU, 0, () => {
    const R = BU;
    for (let k = 0; k < 22; k++) ext(b, R.x0, R.x1, -0.3, 0, R.z0 + k, R.z0 + k + 1, k % 2 ? "#4C3526" : "#523A2A");
    ext(b, -8, 8, 0, 0.06, -3.5, 8, "#4B2547");
    ext(b, -7.7, 7.7, 0.06, 0.1, -3.2, 7.7, "#6A2F61");
    ext(b, R.x0, R.x1, R.h, R.h + 0.5, R.z0, R.z1, "#2A3F42");
    for (const x of [-9, 0, 9]) ext(b, x - 0.3, x + 0.3, R.h - 0.6, R.h, R.z0, R.z1, "#3A2A20");
    ext(b, R.x0 - 0.6, R.x1 + 0.6, 0, R.h + 0.5, R.z0 - 0.6, R.z0, "#2F4A4D");
    ext(b, R.x0 - 0.6, R.x1 + 0.6, 0, R.h + 0.5, R.z1, R.z1 + 0.6, "#2F4A4D");
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? R.x1 : R.x0 - 0.6, s > 0 ? R.x1 + 0.6 : R.x0, 0, R.h + 0.5, R.z0, R.z1, "#2C4548");
      ext(b, s > 0 ? R.x1 - 0.15 : R.x0, s > 0 ? R.x1 : R.x0 + 0.15, 0, 3.3, R.z0, R.z1, "#3A2A20");
      ext(b, s > 0 ? R.x1 - 0.22 : R.x0, s > 0 ? R.x1 : R.x0 + 0.22, 3.3, 3.5, R.z0, R.z1, COUL.laiton);
    }
    ext(b, R.x0, R.x1, 0, 3.3, R.z0, R.z0 + 0.15, "#3A2A20");
    ext(b, R.x0, R.x1, 3.3, 3.5, R.z0, R.z0 + 0.22, COUL.laiton);
    // grande fenêtre en contre-jour, rideaux prune
    ext(b, -10.6, 10.6, 1.4, 7.4, R.z0 + 0.1, R.z0 + 0.3, "#CDBFA0");
    ext(L, -10, 10, 1.9, 6.9, R.z0 + 0.3, R.z0 + 0.4, "#CFE6EA", 1.35);
    for (const x of [-6.7, -3.4, 0, 3.4, 6.7]) ext(b, x - 0.08, x + 0.08, 1.9, 6.9, R.z0 + 0.4, R.z0 + 0.5, "#CDBFA0");
    ext(b, -10, 10, 4.3, 4.4, R.z0 + 0.4, R.z0 + 0.5, "#CDBFA0");
    ext(b, -10, 10, 1.9, 2.0, R.z0 + 0.3, R.z0 + 1.2, "#CDBFA0");
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? 8.6 : -11.4, s > 0 ? 11.4 : -8.6, 0.6, 7.7, R.z0 + 0.8, R.z0 + 1.5, "#5A2252");
      for (let k = 0; k < 5; k++) ext(b, (s > 0 ? 8.6 : -11.4) + k * 0.56, (s > 0 ? 8.6 : -11.4) + k * 0.56 + 0.18, 0.6, 7.7, R.z0 + 1.5, R.z0 + 1.62, "#6F2D66");
    }
    ext(b, -11.6, 11.6, 7.6, 7.9, R.z0 + 0.7, R.z0 + 1.7, COUL.laiton);
    // emblème : grand diapason doré sur le mur au-dessus de la fenêtre (deux dents + manche)
    ext(b, -0.8, -0.4, 5.6 + 2.0, 7.5 + 0.2, R.z0 + 0.12, R.z0 + 0.3, COUL.laitonClair);
    // bureau : plateau, caissons, fauteuil à haut dossier, lampe, registre, bocal
    const D = BUREAU_DESK;
    ext(b, D.x0, D.x1, D.h - 0.25, D.h, D.z0, D.z1, "#6E4A2E");
    ext(b, D.x0 - 0.1, D.x1 + 0.1, D.h, D.h + 0.07, D.z0 - 0.1, D.z1 + 0.1, "#2E5148");
    for (const x of [D.x0 + 0.2, D.x1 - 1.8]) ext(b, x, x + 1.6, 0, D.h - 0.25, D.z0 + 0.2, D.z1 - 0.2, "#5C3B22");
    ext(b, D.x0 + 1.9, D.x1 - 1.9, 0.5, D.h - 0.25, D.z0 + 0.5, D.z0 + 0.7, "#4B3019");
    ext(b, -0.9, 0.9, D.h - 1.4, D.h - 0.6, D.z1 - 0.02, D.z1 + 0.08, COUL.laiton); // plaque devant
    ext(b, -1.9, 1.9, 0, 3.0, D.z0 - 2.2, D.z0 - 1.1, "#4A1F44");
    ext(b, -1.9, 1.9, 3.0, 6.6, D.z0 - 1.5, D.z0 - 1.1, "#4A1F44");
    ext(b, -2.1, -1.7, 2.6, 4.6, D.z0 - 2.0, D.z0 - 1.1, "#4A1F44");
    ext(b, 1.7, 2.1, 2.6, 4.6, D.z0 - 2.0, D.z0 - 1.1, "#4A1F44");
    ext(b, 2.8, 4.4, D.h + 0.07, D.h + 0.36, D.z0 + 0.6, D.z0 + 2.2, "#A93D2E");
    ext(b, 2.9, 4.3, D.h + 0.36, D.h + 0.42, D.z0 + 0.7, D.z0 + 2.1, "#EFE6C8");
    ext(b, -4.8, -4.0, D.h + 0.07, D.h + 0.14, D.z0 + 0.8, D.z0 + 1.6, "#3A2A1C");
    ext(b, -4.5, -4.3, D.h + 0.14, D.h + 1.4, D.z0 + 1.1, D.z0 + 1.3, COUL.laiton);
    ext(L, -5.1, -3.7, D.h + 1.4, D.h + 1.8, D.z0 + 0.9, D.z0 + 1.5, "#FFD27A", 1.4);
    // vitrine à trophées (mur gauche) : étagères et coupes
    ext(b, R.x0, R.x0 + 1.2, 0, 6.2, -4, 6, "#3A2A20");
    for (let k = 0; k < 4; k++) {
      ext(b, R.x0 + 1.2, R.x0 + 1.25, 0.5 + k * 1.5, 0.58 + k * 1.5, -3.6, 5.6, COUL.laiton);
      for (let q = 0; q < 6; q++) {
        const z = -3 + q * 1.5;
        b.cylindre([R.x0 + 1.9, 0.6 + k * 1.5, z], 0.34, 0.4, COUL.laitonClair, 8, 0.12);
        b.cylindre([R.x0 + 1.9, 1.0 + k * 1.5, z], 0.3, 0.5, COUL.laitonClair, 8, 0.4);
      }
    }
    ext(L, R.x0 + 1.25, R.x0 + 1.3, 0.2, 6.0, -3.8, 5.8, "#7A6A4A", 0.4);
    // devise (sur le mur du fond, à droite) et carte des étages (mur droit) : encadrements
    ext(b, 9.9, 14.9, 3.9, 7.1, R.z0 + 0.1, R.z0 + 0.3, COUL.laiton);
    ext(b, R.x1 - 0.4, R.x1 - 0.1, 2.9, 7.7, -5.4, 4.8, COUL.laiton);
    // lustre de laiton et luminaires de plafond
    b.cylindre([0, R.h - 1.6, -1], 0.12, 1.6, COUL.laiton, 6);
    ext(L, -1.4, 1.4, R.h - 2.1, R.h - 1.7, -2.4, 0.4, "#FFE9B0", 1.5);
    ext(b, -1.6, 1.6, R.h - 1.7, R.h - 1.5, -2.6, 0.6, COUL.laiton);
    for (const [x, z] of [[-9, -6], [9, -6], [-9, 4], [9, 4]] as Array<[number, number]>) ext(L, x - 1, x + 1, R.h - 0.1, R.h, z - 0.5, z + 0.5, "#FFE4A8", 1.2);
    // deux fauteuils devant le bureau
    for (const x of [-4.5, 4.5]) {
      ext(b, x - 1.1, x + 1.1, 0.6, 1.5, 2.4, 3.8, "#55234D");
      ext(b, x - 1.1, x + 1.1, 1.5, 2.9, 3.6, 3.9, "#55234D");
    }
  });
}

// ================================================================== CHAMBRE D'ENFANT (souvenir)
export const CHB = { x0: -9, x1: 9, z0: -8, z1: 7, h: 6.2 };
export const LIT = { x0: -7.4, x1: 1.4, z0: -8, z1: -4.2, h: 0.8 };
function chambre(b: Batisseur, L: Batisseur) {
  b.dans(CHAMBRE, 0, () => {
    const R = CHB;
    for (let k = 0; k < 15; k++) ext(b, R.x0, R.x1, -0.3, 0, R.z0 + k, R.z0 + k + 1, k % 2 ? "#9A6A3C" : "#8E6034");
    ext(b, R.x0, R.x1, R.h, R.h + 0.5, R.z0, R.z1, "#E5C79C");
    const mur = (x0: number, x1: number, z0: number, z1: number, h0: number, h1: number) => {
      ext(b, x0, x1, h0, h1, z0, z1, "#EBC892");
    };
    mur(R.x0 - 0.6, R.x1 + 0.6, R.z0 - 0.6, R.z0, 0, R.h + 0.5);
    mur(R.x0 - 0.6, R.x1 + 0.6, R.z1, R.z1 + 0.6, 0, R.h + 0.5);
    mur(R.x0 - 0.6, R.x0, R.z0, R.z1, 0, R.h + 0.5);
    mur(R.x1, R.x1 + 0.6, R.z0, R.z1, 0, R.h + 0.5);
    // rayures de papier peint et plinthes
    for (let k = 0; k < 24; k++) {
      const x = R.x0 + 0.4 + k * 0.75;
      ext(b, x, x + 0.14, 1.0, R.h - 0.2, R.z0, R.z0 + 0.05, "#DDB279");
    }
    for (let k = 0; k < 20; k++) {
      const z = R.z0 + 0.4 + k * 0.75;
      ext(b, R.x1 - 0.05, R.x1, 1.0, R.h - 0.2, z, z + 0.14, "#DDB279");
      ext(b, R.x0, R.x0 + 0.05, 1.0, R.h - 0.2, z, z + 0.14, "#DDB279");
    }
    ext(b, R.x0, R.x1, 0, 0.8, R.z0, R.z0 + 0.12, "#7A4F2D");
    ext(b, R.x0, R.x0 + 0.12, 0, 0.8, R.z0, R.z1, "#7A4F2D");
    ext(b, R.x1 - 0.12, R.x1, 0, 0.8, R.z0, R.z1, "#7A4F2D");
    // fenêtre à gauche : ciel étoilé (décalque), rideaux
    ext(b, R.x0 + 0.02, R.x0 + 0.3, 1.5, 5.4, -3.6, 1.6, "#F2E4C8");
    ext(b, R.x0 + 0.1, R.x0 + 0.55, 0.9, 1.5, -3.8, 1.8, "#F2E4C8");
    for (const z of [-3.6, 1.2]) ext(b, R.x0 + 0.1, R.x0 + 0.5, 1.5, 5.6, z, z + 0.4, "#B5543A");
    ext(b, R.x0 + 0.1, R.x0 + 0.5, 5.4, 5.7, -4.2, 2.2, COUL.laiton);
    // lit : cadre, tête, matelas, couverture bleue à étoiles, oreiller
    const Lt = LIT;
    ext(b, Lt.x0, Lt.x1, 0.25, 0.5, Lt.z0, Lt.z1, "#7A4F2D");
    ext(b, Lt.x0 - 0.3, Lt.x0 + 0.1, 0.0, 2.4, Lt.z0, Lt.z1, "#6A4326");
    ext(b, Lt.x1 - 0.1, Lt.x1 + 0.1, 0.0, 1.2, Lt.z0, Lt.z1, "#6A4326");
    ext(b, Lt.x0 + 0.1, Lt.x1 - 0.1, 0.5, 0.7, Lt.z0 + 0.05, Lt.z1 - 0.05, "#F2EAD6");
    ext(b, Lt.x0 + 2.2, Lt.x1 - 0.05, 0.7, 0.8, Lt.z0 + 0.05, Lt.z1 - 0.02, "#3F6EA8");
    ext(b, Lt.x0 + 2.2, Lt.x1 - 0.05, 0.75, 0.82, Lt.z1 - 0.5, Lt.z1 - 0.02, "#6C93C8");
    for (let k = 0; k < 7; k++) ext(b, Lt.x0 + 2.8 + k * 0.62, Lt.x0 + 3.0 + k * 0.62, 0.81, 0.84, Lt.z0 + 0.4 + (k % 3) * 1.0, Lt.z0 + 0.6 + (k % 3) * 1.0, "#F4DA8C");
    ext(b, Lt.x0 + 0.2, Lt.x0 + 1.9, 0.7, 1.0, Lt.z0 + 0.7, Lt.z1 - 0.7, "#FBF5E6");
    // chaise du père, tirée contre le lit
    ext(b, -5.6, -4.2, 0.5, 0.6, -3.8, -2.5, "#8A5B34");
    for (const [x, z] of [[-5.55, -3.75], [-4.25, -3.75], [-5.55, -2.55], [-4.25, -2.55]] as Array<[number, number]>) ext(b, x - 0.05, x + 0.05, 0, 0.5, z - 0.05, z + 0.05, "#6A4326");
    ext(b, -5.6, -4.2, 0.6, 1.7, -2.6, -2.5, "#8A5B34");
    // table de nuit, lampe ambre, photo du père
    ext(b, 1.9, 3.7, 0, 0.95, -7.6, -5.8, "#7A4F2D");
    ext(b, 1.8, 3.8, 0.95, 1.05, -7.7, -5.7, "#8A5B34");
    ext(b, 2.1, 3.1, 1.05, 1.15, -7.2, -6.2, "#3A2A1C");
    ext(b, 2.55, 2.65, 1.15, 1.95, -6.75, -6.65, COUL.laiton);
    ext(L, 2.0, 3.2, 1.95, 2.75, -7.3, -6.1, "#FFC060", 1.6);
    ext(b, 3.05, 3.7, 1.05, 1.75, -6.8, -6.5, "#5A3E26");
    // étagère aux jouets (dont la petite cloche) sur le mur du fond à droite
    ext(b, 4.2, 8.8, 3.4, 3.55, R.z0 + 0.1, R.z0 + 1.0, "#7A4F2D");
    ext(b, 4.2, 8.8, 4.9, 5.05, R.z0 + 0.1, R.z0 + 1.0, "#7A4F2D");
    ext(b, 4.6, 5.6, 3.55, 4.4, R.z0 + 0.2, R.z0 + 0.8, "#C0392B");
    ext(b, 6.2, 7.0, 3.55, 4.1, R.z0 + 0.25, R.z0 + 0.85, "#4A8A6A");
    b.cone([7.9, 3.55, R.z0 + 0.55], 0.55, 0.9, "#D8B25C", 8);
    b.boule([7.9, 3.4, R.z0 + 0.55], [0.12, 0.12, 0.12], "#7A5A22", 0);
    ext(b, 5.0, 5.9, 5.05, 5.7, R.z0 + 0.3, R.z0 + 0.8, "#E0A33C");
    ext(b, 6.8, 7.4, 5.05, 5.9, R.z0 + 0.3, R.z0 + 0.8, "#3F6EA8");
    // tapis rond, porte avec lumière du couloir, coffre à jouets
    b.disque([-2.2, 0.03, -0.5], 3.6, "#B3472E", 28);
    b.disque([-2.2, 0.04, -0.5], 2.6, "#E0A04C", 28);
    b.disque([-2.2, 0.05, -0.5], 1.4, "#B3472E", 28);
    ext(b, 3.8, 6.8, 0, 4.4, R.z1 - 0.2, R.z1, "#6A4326");
    ext(L, 4.0, 6.6, 0.05, 4.3, R.z1 - 0.28, R.z1 - 0.2, "#FFD79A", 1.0);
    ext(b, 6.2, 8.6, 0, 0.8, 3.4, 5.2, "#8A5B34");
    ext(b, 6.1, 8.7, 0.8, 0.92, 3.3, 5.3, "#6A4326");
    // plafond : poutre et pose du ciel étoilé (décalque dans Decor)
    ext(b, R.x0, R.x1, R.h - 0.08, R.h, R.z0, R.z1, "#D9BC90");
  });
}

// ================================================================== Construction
export type ZonesEcole = {
  cour: THREE.BufferGeometry;
  courLum: THREE.BufferGeometry;
  estrade: THREE.BufferGeometry;
  hall: THREE.BufferGeometry;
  hallLum: THREE.BufferGeometry;
  sous: THREE.BufferGeometry;
  sousLum: THREE.BufferGeometry;
  bureau: THREE.BufferGeometry;
  bureauLum: THREE.BufferGeometry;
  chambre: THREE.BufferGeometry;
  chambreLum: THREE.BufferGeometry;
  donneesCour: DonneesCour;
  donneesHall: DonneesHall;
  donneesSous: DonneesSous;
};
export function construireEcole(): ZonesEcole {
  const C = new Batisseur(false);
  const CL = new Batisseur(false);
  const dc = cour(C, CL);
  const E = new Batisseur(false);
  estrade(E);
  const H = new Batisseur(true);
  const HL = new Batisseur(false);
  const dh = hall(H, HL);
  const S = new Batisseur(true);
  const SL = new Batisseur(false);
  const ds = sousSol(S, SL);
  const B = new Batisseur(true);
  const BL = new Batisseur(false);
  bureau(B, BL);
  const K = new Batisseur(true);
  const KL = new Batisseur(false);
  chambre(K, KL);
  return {
    cour: C.construire(), courLum: CL.construire(), estrade: E.construire(),
    hall: H.construire(), hallLum: HL.construire(),
    sous: S.construire(), sousLum: SL.construire(),
    bureau: B.construire(), bureauLum: BL.construire(),
    chambre: K.construire(), chambreLum: KL.construire(),
    donneesCour: dc, donneesHall: dh, donneesSous: ds,
  };
}
