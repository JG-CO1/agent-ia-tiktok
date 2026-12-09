/**
 * Lieu « quartier » — géométrie fixe, deux mondes éloignés l'un de l'autre (le brouillard ferme chacun) :
 *  - BROOKLYN, décalé de OFF_B = (0, 0, -420) : rue pavée entre deux alignements d'immeubles de briques (perrons, escaliers de secours, corniches), lampadaires, voitures génériques, arbres,
 *    skyline lointaine au bout de la rue ;
 *  - WILMINGTON (origine) : rue calme, maisons basses à pignon (bardage clair, vérandas, volets), jardins, arbres, et le JARDIN de la famille à l'est de la maison jaune :
 *    pelouse (baseball : plaque et bases) puis dalle de basket avec panier, clôture à piquets, banc, potager.
 * Repère Wilmington : x vers l'est, z vers le sud (la rue est l'axe x, z ∈ [-5, 5]) ; la maison de la famille occupe x ∈ [-26, -6], z ∈ [-27, -13] ; le jardin x ∈ [-4, 36], z ∈ [-36, -13].
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "../terrain/pure";

export const OFF_B: V3 = [0, 0, -420];
/** panier du jardin (anneau) */
export const HOOP_Q: V3 = [30.0, 5.0, -25];
export const PLAQUE: V3 = [0, 0, -24.4];
export const bro = (x: number, y: number, z: number): V3 => [OFF_B[0] + x, OFF_B[1] + y, OFF_B[2] + z];

export type ZonesQuartier = { brooklyn: THREE.BufferGeometry; brookFen: THREE.BufferGeometry; wilm: THREE.BufferGeometry; wilmFen: THREE.BufferGeometry; arbres: THREE.BufferGeometry; loinB: THREE.BufferGeometry; loinW: THREE.BufferGeometry };

const BRIQUES = ["#A4503A", "#8E4533", "#B8704A", "#7C4A3A", "#C28A5E", "#9A4A38"];
const BARDAGE = ["#F1E4B8", "#CFE0E8", "#F4D58A", "#D6E6C2", "#F0C9B0", "#E6E0D4"];
const TOITS = ["#6B4A3E", "#4A5560", "#7A4A3A", "#58603F"];

export function construireQuartier(): ZonesQuartier {
  const B = new Batisseur(false);
  const BF = new Batisseur(false);
  const W = new Batisseur(false);
  const WF = new Batisseur(false);
  const A = new Batisseur(false);
  const LB = new Batisseur(false);
  const LW = new Batisseur(false);
  const [ox, , oz] = OFF_B;

  // =============================================================== BROOKLYN
  const bb = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => B.boite([ox + x, y, oz + z], [sx, sy, sz], c);
  // sol : chaussée, trottoirs, bordures
  B.quad([ox - 7, 0, oz - 260], [ox - 7, 0, oz + 80], [ox + 7, 0, oz + 80], [ox + 7, 0, oz - 260], "#4A4D58");
  for (const s of [-1, 1]) {
    B.quad([ox + s * 7, 0.2, oz - 260], [ox + s * 7, 0.2, oz + 80], [ox + s * 12, 0.2, oz + 80], [ox + s * 12, 0.2, oz - 260], "#B9B4A8");
    bb(s * 7, 0.1, -90, 0.5, 0.4, 340, "#8F8B82");
  }
  for (let z = -250; z < 80; z += 10) bb(0, 0.05, z, 0.3, 0.04, 4.2, "#E6D6A0");
  for (let z = -250; z < 80; z += 6) for (const s of [-1, 1]) bb(s * 9.6, 0.21, z, 0.1, 0.03, 6, "#A29E94"); // joints du trottoir
  // immeubles : alignements des deux côtés
  const immeuble = (side: -1 | 1, zc: number, w: number, h: number, i: number) => {
    const d = 18;
    const brique = BRIQUES[(i * 3 + (side > 0 ? 1 : 0)) % BRIQUES.length];
    const xf = side * 12;
    const xc = side * (12 + d / 2);
    bb(xc, h / 2, zc, d, h, w, brique);
    // soubassement et corniche
    bb(xf - side * 0.15, 1.6, zc, 0.4, 3.2, w, "#6E5A50");
    bb(xf - side * 0.8, h + 0.5, zc, 2.0, 1.2, w + 0.6, "#E6D9BE");
    bb(xf - side * 0.4, h - 1.6, zc, 0.8, 0.5, w + 0.4, "#D8C9A8");
    // fenêtres : colonnes régulières, rangées par étage
    const nc = Math.max(2, Math.floor(w / 5));
    const nf = Math.floor((h - 9) / 6.4);
    for (let c = 0; c < nc; c++) {
      const wz = zc - w / 2 + (w / nc) * (c + 0.5);
      for (let r = 0; r < nf; r++) {
        const y0 = 9.6 + r * 6.4;
        bb(xf - side * 0.2, y0 + 1.7, wz, 0.5, 4.0, 2.8, "#E6D9BE");
        const allume = alea(i * 31 + c * 7 + r * 3 + (side > 0 ? 5 : 0)) > 0.78;
        const [G, f] = allume ? [BF, "#FFD890"] : [B, "#2B3550"];
        G.boite([ox + xf - side * 0.5, y0 + 1.7, oz + wz], [0.4, 3.4, 2.2], f);
        bb(xf - side * 0.7, y0 - 0.5, wz, 1.2, 0.35, 3.4, "#C9BA98"); // appui
      }
      // fenêtres du rez-de-chaussée surélevé
      bb(xf - side * 0.3, 5.0, wz, 0.5, 3.2, 2.4, "#E6D9BE");
      B.boite([ox + xf - side * 0.6, 5.0, oz + wz], [0.4, 2.7, 2.0], "#2B3550");
    }
    // perron : escalier, porte, rampe
    const pz = zc + (alea(i + 3) - 0.5) * (w - 8);
    for (let k = 0; k < 5; k++) bb(xf - side * (0.8 + k * 0.9), 0.5 + (4 - k) * 0.7, pz, 1.0, 1.0 + (4 - k) * 1.4, 4.0, "#B8AE9C");
    bb(xf - side * 0.3, 2.6, pz, 0.5, 5.2, 2.4, "#6E2A22");
    bb(xf - side * 0.4, 5.4, pz, 0.5, 0.7, 2.8, "#E6D9BE");
    // escalier de secours (plateformes + rambardes)
    if (i % 2 === 0) {
      const fz = zc + w / 2 - 2.6;
      for (let r = 0; r < nf; r++) {
        const y0 = 9.2 + r * 6.4;
        bb(xf - side * 1.4, y0, fz, 2.4, 0.2, 4.2, "#2A2D36");
        bb(xf - side * 2.5, y0 + 1.0, fz, 0.12, 2.0, 4.2, "#2A2D36");
      }
    }
    // toit : réservoir d'eau sur certains
    if (i % 3 === 1) {
      bb(xc + side * 2, h + 3, zc, 4.4, 4.4, 4.4, "#7A5A3A");
      bb(xc + side * 2, h + 5.8, zc, 5.2, 1.2, 5.2, "#4A3A2A");
    }
    for (let k = 0; k < 2; k++) bb(xc - side * 2 + k * 3, h + 1.6, zc + (k ? 1 : -1) * w * 0.25, 1.8, 2.6, 1.8, brique);
  };
  let z = 60;
  let i = 0;
  while (z > -250) {
    const w = 18 + alea(i + 4) * 14;
    const h = 30 + Math.floor(alea(i * 2 + 9) * 4) * 6.4;
    immeuble(-1, z - w / 2, w, h, i);
    immeuble(1, z - w / 2, w, h + (alea(i + 21) > 0.5 ? 6.4 : 0), i + 50);
    z -= w + 0.4;
    i++;
  }
  // bout de la rue : mur d'immeubles en travers
  bb(0, 26, -262, 80, 52, 14, "#8E4533");
  // lampadaires, bouches d'incendie, arbres, voitures
  for (let k = 0; k < 12; k++)
    for (const s of [-1, 1]) {
      const zz = 40 - k * 22 + (s > 0 ? 8 : 0);
      bb(s * 8.4, 4.4, zz, 0.3, 8.8, 0.3, "#2F3340");
      bb(s * 7.8, 8.9, zz, 1.4, 0.3, 0.3, "#2F3340");
      BF.boite([ox + s * 7.2, 8.6, oz + zz], [0.9, 0.5, 0.9], "#FFE3A0");
      bb(s * 8.9, 0.9, zz + 5, 0.9, 1.8, 0.9, "#C2352B");
      // arbre cubique
      bb(s * 10.6, 2.2, zz - 7, 0.7, 4.4, 0.7, "#5E4430");
      A.boule([ox + s * 10.6, 6.6, oz + zz - 7], [2.9, 2.6, 2.9], k % 2 ? "#4E7A3A" : "#6A8A44", 0);
    }
  const voiture = (x: number, zz: number, c: string, ry = 0) => {
    B.dans([ox + x, 0, oz + zz], ry, () => {
      B.boite([0, 1.2, 0], [3.4, 1.5, 6.6], c);
      B.boite([0, 2.5, -0.3], [3.0, 1.2, 3.4], c);
      B.boite([0, 2.55, -0.3], [3.06, 0.9, 3.0], "#9FB4C8");
      for (const sx of [-1.7, 1.7]) for (const sz of [-2.2, 2.2]) B.boite([sx, 0.5, sz], [0.4, 1.0, 1.0], "#17181C");
    });
  };
  voiture(-5, 14, "#4A6FA5");
  voiture(-5, -22, "#C9A04A");
  voiture(5, -4, "#7A8A5C");
  voiture(5, -48, "#9A4A4A");
  voiture(-5, -70, "#E0DAC8");
  // skyline lointaine
  for (let k = 0; k < 30; k++) {
    const x = -200 + k * 14 + alea(k) * 6;
    const h = 40 + alea(k + 5) * 110;
    LB.boite([ox + x, h / 2, oz - 330 - alea(k + 9) * 30], [10 + alea(k + 3) * 10, h, 12], k % 3 === 0 ? "#6F6C88" : k % 3 === 1 ? "#7E7A98" : "#8A86A4");
  }
  LB.boite([ox, 80, oz - 360], [12, 160, 12], "#7A769A");
  LB.cone([ox, 160, oz - 360], 6, 36, "#8A86A4", 4, Math.PI / 4);

  // =============================================================== WILMINGTON
  const w = (x: number, y: number, zz: number, sx: number, sy: number, sz: number, c: string) => W.boite([x, y, zz], [sx, sy, sz], c);
  // sol : pelouse, rue, trottoirs
  W.quad([-400, 0, -400], [-400, 0, 400], [400, 0, 400], [400, 0, -400], "#6FA84E");
  W.quad([-400, 0.04, -5], [-400, 0.04, 5], [400, 0.04, 5], [400, 0.04, -5], "#5A5E66");
  for (let x = -150; x < 150; x += 8) w(x, 0.08, 0, 3.2, 0.03, 0.26, "#E8D28A");
  for (const s of [-1, 1]) {
    W.quad([-400, 0.1, s * 5], [-400, 0.1, s * 7], [400, 0.1, s * 7], [400, 0.1, s * 5], "#C8C3B8");
    w(0, 0.12, s * 5, 800, 0.22, 0.4, "#9A968C");
  }
  // maisons
  const maison = (cx: number, cz: number, wd: number, dp: number, hh: number, mur: string, toit: string, nord: boolean, i: number) => {
    const fz = nord ? cz + dp / 2 : cz - dp / 2; // plan de la façade
    const sg = nord ? 1 : -1; // vers la rue
    w(cx, hh / 2, cz, wd, hh, dp, mur);
    // toit à pignon (faîte le long de x)
    W.dans([cx, hh, cz], Math.PI / 2, () => W.pignon([0, 0, 0], dp + 1.6, 5.2, wd + 1.4, toit));
    w(cx + wd * 0.25, hh + 6, cz, 1.6, 3.0, 1.6, "#8E5A46"); // cheminée
    // fenêtres (cadre clair, vitre, volets)
    const n = Math.max(2, Math.floor(wd / 7));
    for (let k = 0; k < n; k++) {
      const wx = cx - wd / 2 + (wd / n) * (k + 0.5);
      if (k === Math.floor(n / 2)) continue; // porte au milieu
      w(wx, hh * 0.55, fz + sg * 0.1, 2.8, 3.3, 0.4, "#FFFFFF");
      const allume = alea(i * 5 + k) > 0.6;
      (allume ? WF : W).boite([wx, hh * 0.55, fz + sg * 0.35], [2.2, 2.7, 0.2], allume ? "#FFE3A8" : "#3C5470");
      w(wx - 1.9, hh * 0.55, fz + sg * 0.3, 0.9, 3.2, 0.3, i % 2 ? "#3F6A58" : "#7A3A3A");
      w(wx + 1.9, hh * 0.55, fz + sg * 0.3, 0.9, 3.2, 0.3, i % 2 ? "#3F6A58" : "#7A3A3A");
    }
    // véranda : dalle, poteaux, toit plat, marches, porte
    const px = cx - wd / 2 + (wd / n) * (Math.floor(n / 2) + 0.5);
    w(px, 0.5, fz + sg * 2.0, 8, 1.0, 4, "#B9B1A2");
    for (const dx of [-3.6, 3.6]) w(px + dx, 3.4, fz + sg * 3.7, 0.4, 5.4, 0.4, "#FFFFFF");
    w(px, 6.3, fz + sg * 2.1, 9, 0.5, 4.8, toit);
    w(px, 2.6, fz + sg * 0.15, 2.2, 4.4, 0.3, "#8A3A2E");
    for (let k = 0; k < 3; k++) w(px, 0.3 - k * 0.0 + 0.2, fz + sg * (4.5 + k * 0.7), 3.6, 0.5 - 0.0 + 0.0, 0.7, "#A8A092");
    // allée
    W.quad([px - 1.4, 0.06, fz + sg * 5], [px + 1.4, 0.06, fz + sg * 5], [px + 1.4, 0.06, nord ? -7 : 7], [px - 1.4, 0.06, nord ? -7 : 7], "#C9C2B2");
  };
  // côté sud (face à la maison de la famille, vers le nord)
  const couleurs = (i: number) => [BARDAGE[i % BARDAGE.length], TOITS[(i + 1) % TOITS.length]] as const;
  for (let k = -5; k <= 5; k++) {
    if (k === 0) continue;
    const [m, t] = couleurs(k + 9);
    maison(k * 34 + 8, 22, 22 + alea(k) * 4, 14, 8.4, m, t, false, k + 9);
  }
  // côté nord : voisins et maison de la famille (jaune)
  maison(-16, -20, 20, 14, 8.6, "#F4D45A", "#7A4A3A", true, 77);
  for (const k of [-5, -4, -3, -2, 2, 3, 4, 5]) {
    const [m, t] = couleurs(k + 20);
    if (k > 0) maison(k * 30 + 28, -21, 20, 13, 8.4, m, t, true, k + 20);
    else maison(k * 30 - 30, -21, 20, 13, 8.4, m, t, true, k + 20);
  }
  // arrière-plan de la maison de la famille : seulement la façade nous importe (on voit la façade sud depuis la rue)
  // clôtures de devant (piquets blancs)
  const piquets = (x0: number, x1: number, zz: number, h = 2.1) => {
    for (let x = x0; x <= x1; x += 1.1) w(x, h / 2, zz, 0.3, h, 0.2, "#FFFFFF");
    w((x0 + x1) / 2, h * 0.75, zz, x1 - x0, 0.25, 0.22, "#FFFFFF");
    w((x0 + x1) / 2, h * 0.3, zz, x1 - x0, 0.25, 0.22, "#FFFFFF");
  };
  piquets(-30, -4, -12.8);
  piquets(8, 36, -12.8);
  // le jardin : pelouse claire, plaque et bases de baseball, dalle de basket, potager, banc
  W.quad([-4, 0.03, -36], [-4, 0.03, -13], [36, 0.03, -13], [36, 0.03, -36], "#86BC58");
  W.quad([13, 0.06, -37], [13, 0.06, -14], [35.5, 0.06, -14], [35.5, 0.06, -37], "#A9A598"); // dalle
  const l = (x: number, zz: number, sx: number, sz: number) => w(x, 0.09, zz, sx, 0.03, sz, "#EFEFE6");
  l(24, -36.5, 22, 0.3);
  l(24, -14.5, 22, 0.3);
  l(13.4, -25.5, 0.3, 22);
  l(35, -25.5, 0.3, 22);
  W.disque([24, 0.075, -25], 3.6, "#EFEFE6", 24);
  W.disque([24, 0.08, -25], 3.35, "#A9A598", 24);
  l(31.5, -25.5, 7, 0.3);
  w(33.6, 0.07, -25, 5, 0.04, 6, "#8E5A58");
  // panier du jardin : poteau, panneau
  w(HOOP_Q[0] + 2.4, 5.6, HOOP_Q[2], 0.4, 11.2, 0.4, "#5E6572");
  w(HOOP_Q[0] + 1.6, 5.9, HOOP_Q[2], 1.6, 0.26, 0.26, "#5E6572");
  w(HOOP_Q[0] + 1.4, 5.7, HOOP_Q[2], 0.2, 3.0, 4.8, "#F4F4F4");
  w(HOOP_Q[0] + 1.28, 5.5, HOOP_Q[2], 0.05, 1.0, 1.8, "#D9622B");
  w(HOOP_Q[0] + 0.7, HOOP_Q[1], HOOP_Q[2], 1.4, 0.12, 0.12, "#D9622B");
  // baseball : plaque en pentagone (boîte), bases
  w(PLAQUE[0], 0.1, PLAQUE[2], 1.4, 0.06, 1.4, "#F4F4EC");
  w(PLAQUE[0], 0.07, PLAQUE[2] + 0.0, 4.2, 0.03, 4.8, "#C6AE84");
  w(7.4, 0.07, PLAQUE[2], 1.6, 0.06, 1.6, "#C6AE84");
  w(7.4, 0.1, PLAQUE[2], 0.8, 0.06, 0.8, "#F4F4EC");
  // potager et banc le long de la maison
  for (let k = 0; k < 4; k++) w(-1 + k * 0.0, 0.3, -19.5 - k * 1.8, 5.0, 0.6, 0.9, "#6A4A33");
  w(11.0, 0.9, -30.5, 3.4, 0.2, 1.0, "#8A5A33");
  w(11.0, 1.6, -31.0, 3.4, 0.9, 0.16, "#8A5A33");
  // clôture de fond et de côté (bois)
  w(14, 2.0, -37.2, 54, 4.0, 0.4, "#9A6A44");
  w(37.2, 2.0, -25, 0.4, 4.0, 24, "#9A6A44");
  w(-4.2, 2.0, -30, 0.4, 4.0, 14, "#9A6A44");
  // poteaux téléphoniques, boîtes aux lettres, arbres
  for (let x = -120; x <= 120; x += 40) {
    w(x, 6.0, 6.2, 0.4, 12.0, 0.4, "#5A4636");
    w(x, 11.2, 6.2, 0.2, 0.3, 4.0, "#5A4636");
    w(x, 10.2, 6.2, 0.2, 0.3, 3.0, "#5A4636");
  }
  const chene = (x: number, zz: number, s = 1) => {
    A.cylindre([x, 0, zz], 0.7 * s, 6 * s, "#6B4A2B", 6);
    A.boule([x, 8.6 * s, zz], [4.4 * s, 4.2 * s, 4.4 * s], "#4F8A3C", 0);
    A.boule([x + 2.2 * s, 7.6 * s, zz + 0.8], [3.2 * s, 3.0 * s, 3.2 * s], "#5E9A44", 0);
    A.boule([x - 2.0 * s, 7.8 * s, zz - 0.6], [3.0 * s, 2.8 * s, 3.0 * s], "#46803A", 0);
  };
  for (let k = -7; k <= 7; k++) {
    chene(k * 17 + alea(k) * 4, 8.6 + alea(k + 9) * 2, 0.9 + alea(k + 2) * 0.3);
    if (k % 2 === 0) chene(k * 19 - 5, -8.4 - alea(k + 4) * 1.5, 0.8);
  }
  chene(37, -31, 1.3);
  chene(-32, -32, 1.2);
  chene(40, -14, 1.0);
  // lointain : collines d'arbres et toits
  for (let k = 0; k < 40; k++) {
    const x = -300 + k * 15 + alea(k + 11) * 5;
    LW.boule([x, 8, -110 - alea(k) * 12], [14 + alea(k + 4) * 6, 10 + alea(k + 7) * 5, 12], k % 2 ? "#4C7F46" : "#5B8F4E", 0);
  }
  return { brooklyn: B.construire(), brookFen: BF.construire(), wilm: W.construire(), wilmFen: WF.construire(), arbres: A.construire(), loinB: LB.construire(), loinW: LW.construire() };
}
