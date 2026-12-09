/**
 * Lieu « campus » (scène 3 : université, 1981-1984) — géométrie fixe fusionnée par zones teintées. Quatre zones, chacune construite autour de SON origine
 * et posée dans le monde par le décor (le rendu ne montre que la zone de la caméra) :
 *   QUAD    (origine 0,0,0)        campus de briques en automne : grand hall au nord (z = -62), gymnase à l'est (x = +38…70), résidence à l'ouest, allées croisées,
 *                                  place ronde, pavillon des trophées (z = -40, deux piédestaux), terrain extérieur au sud-ouest, grande allée vers le sud (portail z = 70).
 *   GYM     (x = GX = 400)         gymnase d'entraînement : parquet 28 × 36, deux paniers (z = ±14), gradins escamotables à l'est, hautes fenêtres, poutres.
 *   ARENE   (x = AX = -400)        arène de la finale 1982 : parquet 24,4 × 46 (paniers en z = ±20,5), gradins sur 4 côtés (foule en blocs, 3 groupes qui sautent),
 *                                  tableau suspendu, toit sombre, rubans lumineux. Aucune inscription ; couleurs génériques bleu ciel / gris-rouge sombre.
 *   EXTER   (x = AX, z = +260)     extérieur de l'arène au crépuscule : bol lumineux, entrées, fanions, parvis.
 * Un adulte (échelle 1) mesure ≈ 3 unités ; panier à 4,4 ; ballon de rayon 0,34.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const GX = 400;
export const AX = -400;
export const EZ = 260; // décalage en z de l'extérieur de l'arène
export const Y_PANIER = 4.4;
export const Z_PANIER_ARENE = 20.5;
export const Z_PANIER_GYM = 13.5;

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, undefined, lum);

const C = {
  brique: ["#A8503C", "#B45B43"],
  briqueS: "#8E4130",
  pierre: "#E8DFCB",
  toit: "#4A4F5E",
  verre: "#34506E",
  verreL: "#F6C875",
  herbe: ["#8E9C40", "#A3A549", "#7E9038"],
  allee: "#D9C69F",
  haie: "#4F6B34",
  tronc: "#5A3F28",
  autom: ["#E2731F", "#C9431F", "#F0B52A", "#B8651E", "#D9892B"],
  print: ["#7DBB5A", "#9ACB6A", "#F2B8C6", "#6FAE4E", "#F7D6DE"],
  bois: ["#D49D5C", "#C98F4F", "#DCA865"],
  boisS: "#7A5A3A",
  bleuC: "#7FB2E5",
  gris: "#9097A3",
  rougeS: "#7B1F2E",
};

// ------------------------------------------------------------------ Arbres du quad (positions déterministes)
export type Arbre = { x: number; z: number; h: number; v: number };
export const ARBRES: Arbre[] = [];
{
  let n = 0;
  const poser = (x: number, z: number, h: number) => ARBRES.push({ x, z, h, v: n++ });
  // double rangée le long de la grande allée sud
  for (let z = 14; z <= 130; z += 9) {
    poser(-8.2, z + alea(z) * 2, 15 + alea(z * 3) * 3);
    poser(8.2, z + 4 + alea(z * 5) * 2, 15 + alea(z * 7) * 3);
  }
  // allée est-ouest, bosquets
  for (let x = -44; x <= 44; x += 11) if (Math.abs(x) > 12) {
    poser(x, -9.5 + alea(x) * 2, 14 + alea(x * 3) * 3);
    poser(x + 5, 9.8 + alea(x * 7) * 2, 14 + alea(x * 5) * 3);
  }
  for (let i = 0; i < 18; i++) {
    const a = alea(i * 13) * PI * 2;
    const r = 20 + alea(i * 7) * 22;
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r * 0.8 - 8;
    if (Math.abs(x) < 7 || Math.abs(z) < 8) continue;
    poser(x, z, 13 + alea(i * 3) * 5);
  }
  for (let i = 0; i < 14; i++) poser(-60 + i * 9 + alea(i) * 3, -30 + alea(i * 3) * 4, 14 + alea(i * 5) * 4);
  for (let i = 0; i < 10; i++) poser(-52 + i * 11.5, -48 + alea(i * 11) * 4, 15 + alea(i * 5) * 4);
}

export type ZonesCampus = {
  // quad
  qSol: THREE.BufferGeometry;
  qAllee: THREE.BufferGeometry;
  qBat: THREE.BufferGeometry;
  qVitres: THREE.BufferGeometry;
  qVitresL: THREE.BufferGeometry;
  qTroncs: THREE.BufferGeometry;
  qAutomne: THREE.BufferGeometry;
  qNus: THREE.BufferGeometry;
  qPrint: THREE.BufferGeometry;
  qNeige: THREE.BufferGeometry;
  qDeco: THREE.BufferGeometry;
  qLoin: THREE.BufferGeometry;
  // gymnase
  gSol: THREE.BufferGeometry;
  gMurs: THREE.BufferGeometry;
  gBois: THREE.BufferGeometry;
  gDeco: THREE.BufferGeometry;
  gLum: THREE.BufferGeometry;
  // arène
  aSol: THREE.BufferGeometry;
  aGradins: THREE.BufferGeometry;
  aFoule: THREE.BufferGeometry[];
  aDeco: THREE.BufferGeometry;
  aLum: THREE.BufferGeometry;
  aToit: THREE.BufferGeometry;
  // extérieur de l'arène
  eBat: THREE.BufferGeometry;
  eLum: THREE.BufferGeometry;
  eSol: THREE.BufferGeometry;
  eFoule: THREE.BufferGeometry;
};

/** Mur de briques (bandes alternées) : face `f` = +z, -z, +x ou -x. */
function murBrique(b: Batisseur, x0: number, x1: number, z0: number, z1: number, h: number, col = C.brique) {
  const n = Math.ceil(h / 1.1);
  for (let i = 0; i < n; i++) bx(b, x0, x1, (h * i) / n, (h * (i + 1)) / n, z0, z1, col[i % 2]);
}
/** Fenêtres régulières sur une face. `face` 0 : +z (fenêtres en x) ; 1 : -z ; 2 : +x (fenêtres en z) ; 3 : -x. */
function fenetres(bv: Batisseur, bl: Batisseur, face: number, a0: number, a1: number, plan: number, etages: number, pas: number, hEtage: number, y0: number, w = 1.5, h = 2.4, graine = 1, lit = 0.22) {
  for (let e = 0; e < etages; e++) {
    for (let a = a0 + pas / 2; a < a1; a += pas) {
      const y = y0 + e * hEtage;
      const allume = alea(graine * 31 + e * 7 + a * 1.3) < lit;
      const B = allume ? bl : bv;
      const col = allume ? C.verreL : C.verre;
      const lum = allume ? 1.0 : 1.0;
      const ep = 0.22;
      if (face === 0) bx(B, a - w / 2, a + w / 2, y, y + h, plan, plan + ep, col, lum);
      else if (face === 1) bx(B, a - w / 2, a + w / 2, y, y + h, plan - ep, plan, col, lum);
      else if (face === 2) bx(B, plan, plan + ep, y, y + h, a - w / 2, a + w / 2, col, lum);
      else bx(B, plan - ep, plan, y, y + h, a - w / 2, a + w / 2, col, lum);
      // appui de fenêtre clair
      if (face === 0) bx(bv, a - w / 2 - 0.1, a + w / 2 + 0.1, y - 0.15, y, plan, plan + ep + 0.1, C.pierre);
      else if (face === 1) bx(bv, a - w / 2 - 0.1, a + w / 2 + 0.1, y - 0.15, y, plan - ep - 0.1, plan, C.pierre);
      else if (face === 2) bx(bv, plan, plan + ep + 0.1, y - 0.15, y, a - w / 2 - 0.1, a + w / 2 + 0.1, C.pierre);
      else bx(bv, plan - ep - 0.1, plan, y - 0.15, y, a - w / 2 - 0.1, a + w / 2 + 0.1, C.pierre);
    }
  }
}
function arbre(tr: Batisseur, fe: Batisseur, nus: Batisseur, pr: Batisseur, a: Arbre) {
  const { x, z, h, v } = a;
  tr.cylindre([x, 0, z], 0.55, h * 0.46, C.tronc, 6, 0.38);
  const c = (i: number) => C.autom[(v + i) % 5];
  const p = (i: number) => C.print[(v + i) % 5];
  const rr = (i: number) => (alea(v * 7 + i) - 0.5);
  const geoms: Array<[V3, V3]> = [
    [[x, h * 0.62, z], [h * 0.3, h * 0.24, h * 0.3]],
    [[x + h * 0.17, h * 0.8, z + rr(1) * 2], [h * 0.23, h * 0.2, h * 0.23]],
    [[x - h * 0.16, h * 0.74, z + rr(2) * 2], [h * 0.22, h * 0.19, h * 0.22]],
    [[x + rr(3), h * 0.93, z - h * 0.06], [h * 0.17, h * 0.14, h * 0.17]],
  ];
  geoms.forEach(([pp, s], i) => {
    fe.boule(pp, s, c(i), 1, alea(v + i) * 3);
    pr.boule(pp, s, p(i), 1, alea(v + i) * 3);
  });
  // branches nues
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * PI * 2 + alea(v + i);
    const L = h * (0.32 + 0.14 * alea(v * 3 + i));
    nus.boite([x + Math.sin(ang) * L * 0.38, h * (0.56 + 0.08 * (i % 3)) + L * 0.3, z + Math.cos(ang) * L * 0.38], [0.22, L, 0.22], C.tronc, [Math.cos(ang) * 0.9, ang, -Math.sin(ang) * 0.9]);
  }
  nus.boite([x, h * 0.7, z], [0.3, h * 0.45, 0.3], C.tronc);
}
/** Panier de basket : planche de verre blanc + cadre bleu, anneau orange, poteau noir. `d` = sens vers le terrain (-1 : vers -z). Filet cuit si `filet`. */
export function panier(b: Batisseur, x: number, z: number, d: number, opt: { poteau?: boolean; haut?: number; filet?: boolean; couleur?: string } = {}) {
  const yR = opt.haut ?? Y_PANIER;
  const zb = z - d * 1.05; // planche derrière l'anneau
  bx(b, x - 3.1, x + 3.1, yR - 0.55, yR + 3.0, zb - 0.07, zb + 0.07, "#F2F5FA", 1.1);
  bx(b, x - 3.2, x + 3.2, yR - 0.62, yR - 0.5, zb - 0.1, zb + 0.1, opt.couleur ?? "#2E5AA8");
  bx(b, x - 3.2, x + 3.2, yR + 2.95, yR + 3.1, zb - 0.1, zb + 0.1, opt.couleur ?? "#2E5AA8");
  bx(b, x - 3.2, x - 3.08, yR - 0.6, yR + 3.1, zb - 0.1, zb + 0.1, opt.couleur ?? "#2E5AA8");
  bx(b, x + 3.08, x + 3.2, yR - 0.6, yR + 3.1, zb - 0.1, zb + 0.1, opt.couleur ?? "#2E5AA8");
  bx(b, x - 1.0, x + 1.0, yR - 0.1, yR + 1.2, zb - 0.1 * d, zb + 0.1 * d + 0.02, "#D8E4F2");
  // anneau
  const R = 0.62;
  const cz = z;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * PI * 2;
    b.boite([x + Math.cos(a) * R, yR, cz + Math.sin(a) * R], [0.28, 0.14, 0.28], "#E2531C", [0, -a, 0], 1.1);
  }
  bx(b, x - 0.08, x + 0.08, yR - 0.06, yR + 0.06, zb, cz - d * R, "#C9461A");
  if (opt.filet) for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    b.boite([x + Math.cos(a) * R * 0.78, yR - 0.5, cz + Math.sin(a) * R * 0.78], [0.05, 1.0, 0.05], "#F4F4F4", [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], 1.1);
  }
  if (opt.poteau) {
    bx(b, x - 0.25, x + 0.25, 0, yR + 0.5, zb - d * 1.5 - 0.25, zb - d * 1.5 + 0.25, "#1B1D24");
    bx(b, x - 0.2, x + 0.2, yR + 0.1, yR + 0.5, zb - d * 1.5, zb, "#1B1D24");
    bx(b, x - 1.3, x + 1.3, 0, 3.2, zb - d * 2.6 - 0.9, zb - d * 2.6 + 0.9, "#2E5AA8");
  }
}

function quad(sol: Batisseur, allee: Batisseur, bat: Batisseur, vit: Batisseur, vitL: Batisseur, tr: Batisseur, au: Batisseur, nu: Batisseur, pr: Batisseur, neige: Batisseur, deco: Batisseur, loin: Batisseur) {
  // ---------- sol : herbe, pelouses, allées, place ronde
  bx(sol, -420, 420, -1.2, 0, -420, 420, C.herbe[0]);
  const pel = (x0: number, x1: number, z0: number, z1: number, i: number) => {
    sol.quad([x0, 0.04, z0], [x0, 0.04, z1], [x1, 0.04, z1], [x1, 0.04, z0], C.herbe[i % 3]);
    neige.quad([x0, 0.14, z0], [x0, 0.14, z1], [x1, 0.14, z1], [x1, 0.14, z0], "#F2F6FC", 1.1);
  };
  pel(-44, -6, -52, -8, 0); pel(6, 44, -52, -8, 1); pel(-44, -6, 8, 60, 2); pel(6, 44, 8, 60, 0);
  pel(-4, 4, 60, 150, 1);
  allee.quad([-4, 0.08, -54], [-4, 0.08, 150], [4, 0.08, 150], [4, 0.08, -54], C.allee);
  allee.quad([-46, 0.08, -4.5], [-46, 0.08, 4.5], [46, 0.08, 4.5], [46, 0.08, -4.5], C.allee);
  allee.quad([-6, 0.09, 44], [-6, 0.09, 50], [6, 0.09, 50], [6, 0.09, 44], "#C9B58C");
  for (let i = 0; i < 36; i++) {
    const a0 = (i / 36) * PI * 2;
    const a1 = ((i + 1) / 36) * PI * 2;
    allee.quad([0, 0.1, 0], [Math.sin(a0) * 11, 0.1, Math.cos(a0) * 11], [Math.sin(a1) * 11, 0.1, Math.cos(a1) * 11], [0, 0.1, 0], "#E3D2AC");
    allee.quad([Math.sin(a0) * 4.6, 0.12, Math.cos(a0) * 4.6], [Math.sin(a0) * 5.4, 0.12, Math.cos(a0) * 5.4], [Math.sin(a1) * 5.4, 0.12, Math.cos(a1) * 5.4], [Math.sin(a1) * 4.6, 0.12, Math.cos(a1) * 4.6], "#B7A47C");
  }
  // jardinière centrale (pierre) + petit arbre
  sol.cylindre([0, 0, 0], 3.6, 0.9, C.pierre, 14);
  sol.cylindre([0, 0.9, 0], 3.2, 0.1, "#6A4A2E", 14);
  // haies le long des allées
  for (const s of [-1, 1]) {
    bx(sol, s * 4.4 - 0.5, s * 4.4 + 0.5, 0, 1.2, 12, 58, C.haie);
    bx(sol, s * 4.4 - 0.5, s * 4.4 + 0.5, 0, 1.2, -52, -9, C.haie);
  }
  // ---------- grand hall au nord (z = -62), façade vers +z
  murBrique(bat, -26, 26, -74, -54, 18);
  bx(bat, -26.4, 26.4, 18, 18.8, -74.4, -53.6, C.pierre);
  bx(bat, -26.4, 26.4, 0, 1.4, -74.2, -53.8, "#7E8794");
  bat.dans([0, 18.8, -64], 0, () => bat.pignon([0, 0, 0], 52, 6, 20, C.toit));
  fenetres(vit, vitL, 0, -26, 26, -54, 4, 5.4, 4.2, 2.0, 1.8, 2.6, 1, 0.12);
  // portique : colonnes blanches, fronton
  for (let i = 0; i < 6; i++) bx(bat, -13 + i * 5.2 - 0.7, -13 + i * 5.2 + 0.7, 0, 13.5, -52.6, -51.2, C.pierre);
  bx(bat, -15.6, 15.6, 13.5, 14.8, -53.2, -50.4, C.pierre);
  bat.dans([0, 14.8, -52], 0, () => bat.pignon([0, 0, 0], 31.2, 4.4, 3, C.pierre));
  bx(bat, -15, 15, 0, 0.5, -52.8, -50.6, "#9AA3AF");
  bx(bat, -15.4, 15.4, 0, 0.9, -52.8, -48.8, "#9AA3AF");
  bx(vit, -3.2, 3.2, 0.9, 8.5, -54.1, -53.9, "#2B2318");
  bx(vitL, -2.7, 2.7, 1.0, 8.0, -53.95, -53.7, C.verreL);
  // tour de l'horloge (sans inscription : cadran nu, ajouté au décor)
  murBrique(bat, -5.5, 5.5, -69, -59, 34);
  bx(bat, -6.2, 6.2, 34, 35, -69.7, -58.3, C.pierre);
  bat.cone([0, 35, -64], 8.4, 12, C.toit, 4, PI / 4);
  fenetres(vit, vitL, 0, -5.5, 5.5, -59, 1, 11, 4, 24, 3.2, 5, 2, 0.5);
  // ---------- gymnase à l'est : briques, grand toit, entrée vitrée
  murBrique(bat, 38, 70, -24, 20, 12);
  bx(bat, 37.6, 70.4, 12, 12.8, -24.4, 20.4, C.pierre);
  bat.dans([54, 12.8, -2], PI / 2, () => bat.pignon([0, 0, 0], 44.8, 9, 32, C.toit));
  bx(bat, 37.8, 38.1, 0, 5.6, -8, 3, "#2B2318");
  bx(vitL, 37.6, 37.9, 0.6, 5.2, -7.4, 2.4, C.verreL, 1.25);
  for (const z of [-7.8, -2.5, 2.8]) bx(bat, 37.6, 38.3, 0, 5.8, z - 0.2, z + 0.2, C.pierre);
  bx(bat, 37.4, 38.4, 5.8, 6.4, -8.4, 3.4, C.pierre);
  bx(bat, 37.4, 38.0, 7.5, 11.0, -20, -12, C.bleuC); // bannière unie, sans inscription
  fenetres(vit, vitL, 3, -22, 18, 38, 1, 5.5, 4, 6.5, 2.2, 3.2, 3, 0.3);
  // ---------- résidence à l'ouest
  murBrique(bat, -70, -40, -30, 20, 16);
  bx(bat, -70.4, -39.6, 16, 16.8, -30.4, 20.4, C.pierre);
  bat.dans([-55, 16.8, -5], PI / 2, () => bat.pignon([0, 0, 0], 50.8, 6, 30, C.toit));
  fenetres(vit, vitL, 2, -30, 20, -40, 3, 4.2, 4.6, 2.2, 1.8, 2.6, 4, 0.3);
  bx(bat, -40.2, -39.6, 0, 4, -8, -2, "#2B2318");
  // ---------- pavillon des trophées (z = -40) : toit, colonnes, deux piédestaux
  bx(deco, -10, 10, 9.4, 10.2, -45, -35, C.pierre);
  deco.dans([0, 10.2, -40], 0, () => deco.pignon([0, 0, 0], 20.8, 3.4, 10.4, C.toit));
  for (const x of [-9.5, -6.4, 6.4, 9.5]) for (const z of [-44, -36]) bx(deco, x - 0.5, x + 0.5, 0, 9.4, z - 0.5, z + 0.5, C.pierre);
  bx(deco, -10, 10, 0, 0.5, -45, -35, "#B7B2A6");
  for (const x of [-3.2, 3.2]) {
    bx(deco, x - 1.4, x + 1.4, 0.5, 0.9, -41.4, -38.6, "#8E8A80");
    bx(deco, x - 1.0, x + 1.0, 0.9, 3.0, -41, -39, "#E4E0D4");
    bx(deco, x - 1.2, x + 1.2, 3.0, 3.3, -41.2, -38.8, "#B8B4A8");
  }
  // ---------- terrain extérieur au sud-ouest : asphalte, lignes, panier
  bx(sol, -34, -8, 0.02, 0.14, 20, 46, "#585C68");
  for (const [a, b2, c2, d2] of [[-34, -8, 20, 20.4], [-34, -8, 45.6, 46], [-34, -33.6, 20, 46], [-8.4, -8, 20, 46]] as number[][]) sol.quad([a, 0.16, c2], [a, 0.16, d2], [b2, 0.16, d2], [b2, 0.16, c2], "#EDEAE0");
  panier(deco, -21, 24.5, 1, { poteau: true, filet: true });
  bx(neige, -34, -8, 0.15, 0.2, 20, 46, "#F2F6FC", 1.1);
  // ---------- bancs, lampadaires, grille du portail
  for (const [x, z, ry] of [[-6.5, -20, 0], [6.5, -20, PI], [-14, 6, 0], [14, -6.2, PI], [-7, 30, 0], [7, 40, PI]] as number[][]) {
    deco.dans([x, 0, z], ry, () => {
      bx(deco, -2, 2, 1.0, 1.2, -0.5, 0.5, "#7A5A3A");
      bx(deco, -2, 2, 1.2, 2.4, -0.6, -0.4, "#6A4A2E");
      for (const s of [-1.7, 1.7]) bx(deco, s - 0.15, s + 0.15, 0, 1.0, -0.4, 0.4, "#2A2D35");
    });
    bx(neige, x - 2, x + 2, 1.2, 1.3, z - 0.5, z + 0.5, "#F2F6FC");
  }
  for (const [x, z] of [[-4.6, -30], [4.6, -30], [-4.6, 22], [4.6, 22], [-4.6, 60], [4.6, 60], [-4.6, 100], [4.6, 100], [-20, 0], [20, 0]] as number[][]) {
    bx(deco, x - 0.15, x + 0.15, 0, 8, z - 0.15, z + 0.15, "#2A2D35");
    bx(deco, x - 0.5, x + 0.5, 8, 8.9, z - 0.5, z + 0.5, "#FFE6A8", 1.3);
  }
  // portail de briques au sud (z = 70)
  for (const s of [-1, 1]) {
    murBrique(deco, s * 7.5 - 1.6, s * 7.5 + 1.6, 69, 71.4, 9);
    bx(deco, s * 7.5 - 2.0, s * 7.5 + 2.0, 9, 9.8, 68.6, 71.8, C.pierre);
    bx(deco, s * 12 - 5, s * 12 + 5, 0, 3.2, 69.6, 70.8, C.brique[1]);
    bx(deco, s * 17 - 5, s * 17 + 5, 0, 3.2, 69.6, 70.8, C.brique[0]);
  }
  bx(deco, -7.5, 7.5, 8.6, 9.4, 69.5, 70.9, "#2A2D35");
  // ---------- arbres
  for (const a of ARBRES) arbre(tr, au, nu, pr, a);
  // ---------- horizon : collines, ville lointaine, tour
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2;
    const r = 250 + alea(i * 5) * 60;
    loin.cone([Math.sin(a) * r, -3, Math.cos(a) * r], 60 + alea(i) * 50, 26 + alea(i * 7) * 30, i % 2 ? "#7C8F6A" : "#8E9C70", 6, alea(i));
  }
  for (let i = 0; i < 16; i++) {
    const a = PI + ((i + 0.5) / 16 - 0.5) * 2.2;
    const r = 190 + alea(i * 11) * 40;
    const w = 12 + alea(i) * 16;
    const h = 10 + alea(i * 3) * 22;
    bx(loin, Math.sin(a) * r - w / 2, Math.sin(a) * r + w / 2, 0, h, Math.cos(a) * r - 6, Math.cos(a) * r + 6, ["#9AA3B4", "#B3B7C4", "#8C95A8"][i % 3]);
  }
}

// ------------------------------------------------------------------ Gymnase d'entraînement (origine locale, parquet centré)
function gymnase(sol: Batisseur, murs: Batisseur, bois: Batisseur, deco: Batisseur, lum: Batisseur) {
  // plancher hors-jeu et parquet (le dessin du parquet est une texture posée dans le décor)
  bx(sol, -60, 60, -1, 0, -60, 60, "#6A4A2E");
  // murs : briques claires + bandeau de protection bleu
  const W = 22;
  const L = 28;
  const H = 20;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) bx(murs, s * W - 0.3, s * W + 0.3, (H * i) / 8, (H * (i + 1)) / 8, -L, L, i % 2 ? "#D8C7A8" : "#CDBB9A");
    bx(murs, s * W - 0.5, s * W + 0.1, 0, 3.4, -L, L, "#3F6FB5");
    bx(murs, -W, W, 0, 3.4, s * L - 0.1, s * L + 0.5, "#3F6FB5");
  }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) bx(murs, -W, W, (H * i) / 8, (H * (i + 1)) / 8, s * L - 0.3, s * L + 0.3, i % 2 ? "#D8C7A8" : "#CDBB9A");
  // hautes fenêtres (lumière chaude) sur les deux grands côtés
  for (const s of [-1, 1]) for (let z = -24; z <= 24; z += 6) bx(lum, s * (W - 0.4) - 0.05, s * (W - 0.4) + 0.05, 11.5, 17.5, z - 1.6, z + 1.6, "#FFD79A", 1.6);
  // plafond : toit sombre + poutres
  bx(murs, -W - 0.4, W + 0.4, H, H + 0.6, -L - 0.4, L + 0.4, "#2E333F");
  for (let z = -L + 3; z < L; z += 6) {
    bx(deco, -W, W, H - 1.4, H, z - 0.35, z + 0.35, "#4A4F5E");
    bx(deco, -W, W, H - 3.6, H - 3.4, z - 0.12, z + 0.12, "#5A5F6E");
  }
  for (let x = -W + 4; x < W; x += 9) bx(deco, x - 0.2, x + 0.2, H - 1.4, H, -L, L, "#3B404D");
  // plafonniers (blocs lumineux)
  for (let x = -12; x <= 12; x += 12) for (let z = -20; z <= 20; z += 10) {
    bx(lum, x - 1.6, x + 1.6, H - 3.2, H - 3.0, z - 0.6, z + 0.6, "#FFF3D4", 1.9);
    bx(deco, x - 0.04, x + 0.04, H - 3.0, H - 1.4, z - 0.04, z + 0.04, "#2A2D35");
  }
  // gradins escamotables côté +x : trois rangées de bois
  for (let k = 0; k < 4; k++) {
    bx(bois, 14 + k * 1.6, 15.6 + k * 1.6, k * 1.0, k * 1.0 + 0.3, -12, 12, C.bois[k % 3]);
    bx(bois, 14 + k * 1.6, 14.2 + k * 1.6, 0, k * 1.0 + 0.3, -12, 12, C.boisS);
  }
  // paniers, bannières unies, horloge nue, porte, râtelier de ballons
  panier(deco, 0, Z_PANIER_GYM, -1, { poteau: false, filet: true });
  panier(deco, 0, -Z_PANIER_GYM, 1, { poteau: false, filet: true });
  for (const s of [-1, 1]) {
    bx(deco, -0.12, 0.12, 8.5, 20, s * (Z_PANIER_GYM + 1.7) - 0.12, s * (Z_PANIER_GYM + 1.7) + 0.12, "#1B1D24");
    bx(deco, -0.12, 0.12, 11, 11.3, s * (Z_PANIER_GYM + 1.1) - 0.5, s * (Z_PANIER_GYM + 1.7) + 0.5, "#1B1D24");
  }
  for (let i = 0; i < 6; i++) bx(deco, -W + 6 + i * 6, -W + 8.2 + i * 6, 11.5, 17, L - 0.45, L - 0.3, i % 2 ? C.bleuC : "#EDEDED");
  bx(deco, -1.2, 1.2, 12, 14.4, -L + 0.3, -L + 0.45, "#EDEDED"); // horloge : support blanc (cadran au décor)
  bx(deco, -W + 0.1, -W + 0.4, 0, 8, -3, 3, "#3F4A5E");
  bx(deco, W - 4.6, W - 2.6, 0, 3.2, -L + 1.0, -L + 2.4, "#4A4F5E"); // râtelier
  bx(deco, W - 4.7, W - 2.5, 3.2, 3.4, -L + 0.9, -L + 2.5, "#2A2D35");
  // lignes de lumière du soleil bas (rayons dessinés dans le décor)
}

// ------------------------------------------------------------------ Arène de la finale
const TIERS_COTE = 16;
const TIERS_FOND = 12;
function arene(sol: Batisseur, grad: Batisseur, foule: Batisseur[], deco: Batisseur, lum: Batisseur, toit: Batisseur) {
  bx(sol, -140, 140, -1, 0, -140, 140, "#1B2438");
  // paniers suspendus (filet dessiné dynamiquement pour celui de l'action, cuit pour l'autre)
  panier(deco, 0, Z_PANIER_ARENE, -1, { poteau: false, filet: false });
  panier(deco, 0, -Z_PANIER_ARENE, 1, { poteau: false, filet: true });
  for (const s of [-1, 1]) {
    bx(deco, -0.3, 0.3, 8.8, 44, s * (Z_PANIER_ARENE + 2.9) - 0.3, s * (Z_PANIER_ARENE + 2.9) + 0.3, "#2A2D35");
    bx(deco, -0.2, 0.2, 7.8, 8.4, s * (Z_PANIER_ARENE + 1.2) - 0.3, s * (Z_PANIER_ARENE + 2.9) + 0.3, "#2A2D35");
  }
  // gradins : côtés (x = ±(15 + …)) et fonds (z = ±(27,5 + …))
  const gens = (b: Batisseur, x: number, y: number, z: number, g: number, tenue: number) => {
    const r = alea(g * 5.1 + x * 0.7 + z * 1.3);
    const col = r < 0.58 ? C.bleuC : r < 0.74 ? "#F2F2F2" : r < 0.88 ? C.gris : r < 0.95 ? "#8C2535" : "#2E5AA8";
    b.boite([x, y + 0.55, z], [0.95, 1.1, 0.7], col);
    b.boite([x, y + 1.35, z], [0.62, 0.62, 0.62], ["#E6B98F", "#B98056", "#8A5A3C", "#F1CDA6"][Math.floor(alea(g * 9.1 + x + z) * 4)]);
    void tenue;
  };
  let n = 0;
  for (const s of [-1, 1]) for (let k = 0; k < TIERS_COTE; k++) {
    const x = s * (14.6 + k * 1.55);
    const y = 1.0 + k * 1.12;
    bx(grad, Math.min(x, x + s * 1.55), Math.max(x, x + s * 1.55), y - 0.9, y, -31, 31, k % 2 ? "#26335A" : "#2D3B66");
    bx(grad, x + s * 0.0 - 0.05, x + s * 0.0 + 0.05, y - 1.1, y + 0.1, -31, 31, "#1A2442");
    for (let z = -29.5; z <= 29.5; z += 1.72) {
      if (alea(n * 3.7 + 1) < 0.07) { n++; continue; }
      gens(foule[n % 3], x + s * 0.95, y, z + (alea(n) - 0.5) * 0.3, n, 0);
      n++;
    }
  }
  for (const s of [-1, 1]) for (let k = 0; k < TIERS_FOND; k++) {
    const z = s * (26.2 + k * 1.55);
    const y = 1.0 + k * 1.12;
    bx(grad, -14, 14, y - 0.9, y, Math.min(z, z + s * 1.55), Math.max(z, z + s * 1.55), k % 2 ? "#26335A" : "#2D3B66");
    for (let x = -13; x <= 13; x += 1.72) {
      if (alea(n * 3.7 + 2) < 0.08) { n++; continue; }
      gens(foule[n % 3], x + (alea(n) - 0.5) * 0.3, y, z + s * 0.95, n, 1);
      n++;
    }
  }
  // garde-corps de bord de terrain, bancs, tables des officiels
  for (const s of [-1, 1]) {
    bx(deco, s * 13.8 - 0.15, s * 13.8 + 0.15, 0, 1.3, -26, 26, "#2E5AA8");
    bx(deco, -13, 13, 0, 1.3, s * 25.4 - 0.15, s * 25.4 + 0.15, "#2E5AA8");
    bx(deco, s * 14.4 - 0.6, s * 14.4 + 0.6, 0.0, 1.0, -12, -4, "#3A4260"); // banc de joueurs
    bx(deco, s * 14.4 - 0.6, s * 14.4 + 0.6, 1.0, 1.12, -12, -4, "#8A94B0");
  }
  bx(deco, -13.4, -12.2, 0, 1.3, -3, 3, "#EDEDED"); // table des officiels
  // balcon et ruban lumineux (blocs émissifs bleu ciel / blanc)
  const yb = 1.0 + TIERS_COTE * 1.12;
  for (const s of [-1, 1]) {
    bx(deco, s * (14.6 + TIERS_COTE * 1.55), s * (14.6 + TIERS_COTE * 1.55) + s * 1.2, 0, yb + 9, -33, 33, "#141B30");
    for (let z = -31; z < 31; z += 2) bx(lum, s * (14.4 + TIERS_COTE * 1.55) - 0.05, s * (14.4 + TIERS_COTE * 1.55) + 0.05, yb + 2.2, yb + 2.8, z, z + 1.7, z % 4 < 2 ? "#9CD0FF" : "#FFFFFF", 1.7);
    bx(deco, -16, 16, 0, 1.0 + TIERS_FOND * 1.12 + 9, s * (26.2 + TIERS_FOND * 1.55) - 0.2, s * (26.2 + TIERS_FOND * 1.55) + 1.4 * s, "#141B30");
  }
  const yf = 1.0 + TIERS_FOND * 1.12;
  for (const s of [-1, 1]) for (let x = -14; x < 14; x += 2) bx(lum, x, x + 1.7, yf + 2.2, yf + 2.8, s * (26.0 + TIERS_FOND * 1.55) - 0.1 * s, s * (26.0 + TIERS_FOND * 1.55) + 0.1 * s, x % 4 < 2 ? "#9CD0FF" : "#FFFFFF", 1.7);
  // fanions sans inscription suspendus (bleu ciel et gris/rouge)
  for (let i = 0; i < 12; i++) {
    const z = -27 + i * 5;
    for (const s of [-1, 1]) {
      bx(deco, s * 17 - 0.02, s * 17 + 0.02, 22, 31, z - 1.2, z + 1.2, i % 2 ? C.bleuC : C.gris);
      bx(deco, s * 17 - 0.03, s * 17 + 0.03, 22, 23, z - 1.2, z + 1.2, i % 2 ? "#FFFFFF" : C.rougeS);
    }
  }
  // toit : plafond sombre, fermes, projecteurs
  bx(toit, -60, 60, 46, 47, -60, 60, "#0E1424");
  for (let z = -48; z <= 48; z += 8) bx(toit, -50, 50, 41.5, 43, z - 0.4, z + 0.4, "#1E2740");
  for (let x = -48; x <= 48; x += 16) bx(toit, x - 0.4, x + 0.4, 41.5, 43, -50, 50, "#1E2740");
  for (let x = -18; x <= 18; x += 9) for (let z = -36; z <= 36; z += 9) bx(lum, x - 1.4, x + 1.4, 40.4, 41.4, z - 1.4, z + 1.4, "#FFF6E0", 2.0);
  // tableau suspendu : caisson noir, quatre faces (textures dans le décor) et câbles
  bx(deco, -5.4, 5.4, 18, 24.4, -5.4, 5.4, "#10131B");
  bx(deco, -5.6, 5.6, 24.4, 25, -5.6, 5.6, "#1E2330");
  bx(deco, -5.6, 5.6, 17.4, 18, -5.6, 5.6, "#1E2330");
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]] as number[][]) bx(deco, x - 0.06, x + 0.06, 25, 41.5, z - 0.06, z + 0.06, "#2A2D35");
}

function exterieur(bat: Batisseur, lum: Batisseur, sol: Batisseur, foule: Batisseur) {
  bx(sol, -300, 300, -1, 0, -300, 300, "#232B3E");
  // parvis clair et marches
  sol.quad([-60, 0.1, -50], [-60, 0.1, 80], [60, 0.1, 80], [60, 0.1, -50], "#5A6580");
  // bol de l'arène : tambour cylindrique + toit plat
  bat.cylindre([0, 0, -140], 90, 34, "#2E3A5C", 24);
  bat.cylindre([0, 34, -140], 92, 3, "#1B2440", 24);
  bat.cylindre([0, 37, -140], 78, 5, "#243052", 24);
  // bandes lumineuses (anneaux émissifs)
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * PI * 2;
    if (Math.cos(a) < -0.2) continue; // seulement le côté visible (+z)
    lum.boite([Math.sin(a) * 90.5, 26, -140 + Math.cos(a) * 90.5], [5.6, 2, 0.6], i % 2 ? "#9CD0FF" : "#FFFFFF", [0, a, 0], 1.7);
    lum.boite([Math.sin(a) * 90.5, 10, -140 + Math.cos(a) * 90.5], [5.6, 1.2, 0.6], i % 2 ? "#FFFFFF" : "#9CD0FF", [0, a, 0], 1.5);
  }
  // entrées éclairées
  for (let i = 0; i < 5; i++) {
    const x = -32 + i * 16;
    const z = -140 + Math.sqrt(Math.max(0, 90 * 90 - x * x)) + 0.4;
    lum.boite([x, 5, z], [8, 9, 0.5], "#FFD99A", [0, Math.asin(x / 90) * 1.0, 0], 1.7);
    bat.boite([x, 10.5, z + 1.2], [10, 1.4, 3], "#141B30", [0, Math.asin(x / 90), 0]);
  }
  // mâts de fanions, lampadaires du parvis
  for (let i = 0; i < 10; i++) {
    const x = -54 + i * 12;
    bx(bat, x - 0.15, x + 0.15, 0, 20, 40, 40.3, "#2A2D35");
    bx(bat, x + 0.15, x + 3.6, 14.5, 19.5, 40, 40.1, i % 2 ? C.bleuC : C.gris);
    bx(bat, x + 0.15, x + 3.6, 14.5, 15.6, 40, 40.12, i % 2 ? "#FFFFFF" : C.rougeS);
    bx(lum, x - 0.6, x + 0.6, 19.6, 20.4, 39.4, 40.9, "#FFE6B0", 1.8);
  }
  // supporters : silhouettes sur le parvis (couleurs des deux camps)
  for (let i = 0; i < 160; i++) {
    const x = -52 + alea(i * 3.1) * 104;
    const z = -44 + alea(i * 7.3) * 80;
    const r = alea(i * 11.7);
    const col = r < 0.6 ? C.bleuC : r < 0.8 ? "#F2F2F2" : r < 0.93 ? C.gris : "#8C2535";
    foule.boite([x, 1.1, z], [0.95, 1.5, 0.7], col);
    foule.boite([x, 2.2, z], [0.62, 0.62, 0.62], ["#E6B98F", "#B98056", "#8A5A3C", "#F1CDA6"][Math.floor(alea(i * 9.1) * 4)]);
  }
  // collines et bâtiments lointains
  for (let i = 0; i < 20; i++) {
    const a = PI + ((i + 0.5) / 20 - 0.5) * 2.4;
    const r = 220 + alea(i * 5) * 50;
    bx(sol, Math.sin(a) * r - 8, Math.sin(a) * r + 8, 0, 14 + alea(i) * 30, -100 + Math.cos(a) * r, -92 + Math.cos(a) * r, "#1C2540");
  }
}

export function construireCampus(): ZonesCampus {
  const nb = () => new Batisseur(false);
  const q = { sol: nb(), allee: nb(), bat: nb(), vit: nb(), vitL: nb(), tr: nb(), au: nb(), nu: nb(), pr: nb(), neige: nb(), deco: nb(), loin: nb() };
  quad(q.sol, q.allee, q.bat, q.vit, q.vitL, q.tr, q.au, q.nu, q.pr, q.neige, q.deco, q.loin);
  const g = { sol: nb(), murs: nb(), bois: nb(), deco: nb(), lum: nb() };
  gymnase(g.sol, g.murs, g.bois, g.deco, g.lum);
  const a = { sol: nb(), grad: nb(), f0: nb(), f1: nb(), f2: nb(), deco: nb(), lum: nb(), toit: nb() };
  arene(a.sol, a.grad, [a.f0, a.f1, a.f2], a.deco, a.lum, a.toit);
  const e = { bat: nb(), lum: nb(), sol: nb(), foule: nb() };
  exterieur(e.bat, e.lum, e.sol, e.foule);
  return {
    qSol: q.sol.construire(), qAllee: q.allee.construire(), qBat: q.bat.construire(), qVitres: q.vit.construire(), qVitresL: q.vitL.construire(), qTroncs: q.tr.construire(),
    qAutomne: q.au.construire(), qNus: q.nu.construire(), qPrint: q.pr.construire(), qNeige: q.neige.construire(), qDeco: q.deco.construire(), qLoin: q.loin.construire(),
    gSol: g.sol.construire(), gMurs: g.murs.construire(), gBois: g.bois.construire(), gDeco: g.deco.construire(), gLum: g.lum.construire(),
    aSol: a.sol.construire(), aGradins: a.grad.construire(), aFoule: [a.f0.construire(), a.f1.construire(), a.f2.construire()], aDeco: a.deco.construire(), aLum: a.lum.construire(), aToit: a.toit.construire(),
    eBat: e.bat.construire(), eLum: e.lum.construire(), eSol: e.sol.construire(), eFoule: e.foule.construire(),
  };
}
