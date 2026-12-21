/**
 * Lieu « turin » (vidéo Ronaldo, agent C) — géométries du décor (module SANS React), toutes génériques, AUCUNE inscription :
 *   - la ville : immeubles de cinq étages crème, ocre et gris clair, corniches, volets, toits de tuiles brun-rouge, coupoles génériques ;
 *   - la place à arcades (portiques à colonnes au rez-de-chaussée), pavage clair, lampadaires, rails de tram ; un tram orange et crème générique ;
 *   - une couronne de montagnes enneigées au loin ;
 *   - le vestiaire blanc (casiers blancs, l'un vide et ouvert, banc de bois clair, carrelage blanc, porte).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";
import { CASIER, PORTE_T, PZ, PZ_DX, PZ_DZ, TRAM_X, VT } from "./pos";

const PI = Math.PI;
const FACADES = ["#E6D7B8", "#D9B97E", "#D2A866", "#E9E2D2", "#C9C6BE", "#DCC9A2", "#CFAE78"];
const TUILES = ["#8E5A44", "#9A6248", "#7E5040"];
const VOLETS = ["#4E5A3E", "#5C4A36", "#3E4A50"];

export const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const deux = (b: Batisseur, l: Batisseur, p: V3, ry: number, f: () => void) => b.dans(p, ry, () => l.dans(p, ry, f));

/**
 * Façade d'immeuble dans le repère local : façade côté +z local (z = 0), largeur `W` le long de x, profondeur `D` vers −z, `n` étages de 3,6.
 * `arcades` : rez-de-chaussée en portique (colonnes, voûtes en blocs, galerie sombre). `detail` = fenêtres et volets.
 */
function immeuble(b: Batisseur, l: Batisseur, W: number, D: number, n: number, graine: number, arcades: boolean, detail = true) {
  const c = FACADES[Math.floor(alea(graine * 1.7) * FACADES.length)];
  const H = 1.2 + n * 3.6;
  const r0 = arcades ? 5.2 : 0;
  // corps de l'immeuble (en retrait au rez-de-chaussée s'il y a un portique)
  b.boite([0, (H + r0) / 2, -D / 2], [W, H - r0, D], c);
  if (arcades) {
    b.boite([0, r0 / 2, -D / 2 - 2.6], [W, r0, D - 5.2], "#3A342E");
    // colonnes et voûtes (blocs en escalier)
    const nb = Math.max(2, Math.round(W / 4.4));
    for (let k = 0; k <= nb; k++) {
      const x = -W / 2 + (k * W) / nb;
      b.boite([x, r0 / 2, -0.5], [0.9, r0, 0.9], "#EFE6D2");
      b.boite([x, 0.25, -0.5], [1.2, 0.5, 1.2], "#CFC6B2");
      if (k < nb) {
        const xm = x + W / nb / 2;
        b.boite([xm, r0 - 0.45, -0.5], [W / nb - 0.9, 0.9, 0.9], c);
        b.boite([xm, r0 - 1.05, -0.5], [W / nb - 2.0, 0.35, 0.9], c);
      }
    }
    // plafond sombre de la galerie, sol clair
    b.boite([0, r0 - 0.02, -2.6], [W, 0.1, 5.2], "#2E2A26");
    b.boite([0, 0.03, -2.6], [W, 0.06, 5.2], "#BDB6A6");
    if (detail) for (let k = 0; k < nb; k++) l.boite([-W / 2 + ((k + 0.5) * W) / nb, 2.0, -4.9], [W / nb - 1.6, 2.6, 0.1], "#F2CC86", undefined, 1.15);
  }
  // corniche, bandeaux d'étage, toit de tuiles à quatre pans (prisme bas)
  b.boite([0, H + 0.3, 0.2], [W + 0.6, 0.6, 0.8], "#EFE7D6");
  b.boite([0, r0 + 0.2 + (arcades ? 0 : 3.6), 0.08], [W, 0.3, 0.3], "#EDE4D0");
  b.dans([0, H + 0.6, -D / 2], 0, () => b.pignon([0, 0, 0], W + 0.4, 2.6, D + 0.4, TUILES[Math.floor(alea(graine * 2.3) * TUILES.length)]));
  if (!detail) {
    for (let e = arcades ? 1 : 0; e < n; e++) b.boite([0, 1.2 + e * 3.6 + 1.8, 0.06], [W - 1.4, 1.5, 0.1], "#5A5246");
    return;
  }
  // fenêtres à volets (quelques-unes allumées au soir)
  const nf = Math.max(2, Math.round(W / 3.6));
  for (let e = arcades ? 1 : 0; e < n; e++) {
    const y = 1.2 + e * 3.6 + 1.6;
    for (let k = 0; k < nf; k++) {
      const x = -W / 2 + ((k + 0.5) * W) / nf;
      const g = graine * 9.1 + e * 3.3 + k;
      if (alea(g) > 0.72) l.boite([x, y, 0.06], [1.2, 2.0, 0.08], "#F2CC86", undefined, 1.2);
      else b.boite([x, y, 0.06], [1.2, 2.0, 0.08], "#3A3632");
      const v = VOLETS[Math.floor(alea(g * 1.3) * VOLETS.length)];
      if (alea(g * 2.9) > 0.35) {
        b.boite([x - 0.95, y, 0.1], [0.6, 2.1, 0.08], v);
        b.boite([x + 0.95, y, 0.1], [0.6, 2.1, 0.08], v);
      }
      b.boite([x, y - 1.15, 0.2], [1.6, 0.16, 0.4], "#EFE7D6");
    }
  }
}

/** Coupole générique (église ou palais) : tambour, dôme en couronnes empilées, lanterne. */
function coupole(b: Batisseur, r: number) {
  b.cylindre([0, 4, 0], r, 8, "#E4D8BE", 16);
  b.cylindre([0, 8.4, 0], r + 0.4, 0.8, "#EFE7D6", 16);
  for (let k = 0; k < 6; k++) {
    const a0 = (k / 6) * (PI / 2);
    const a1 = ((k + 1) / 6) * (PI / 2);
    b.cylindre([0, 8.8 + Math.sin(a0) * r * 0.95, 0], Math.cos(a0) * r, (Math.sin(a1) - Math.sin(a0)) * r * 0.95, k % 2 ? "#8A9AA0" : "#7E8E96", 16, Math.cos(a1) * r);
  }
  b.cylindre([0, 8.8 + r * 0.95 + 1.2, 0], r * 0.18, 2.4, "#EFE7D6", 8);
  b.cone([0, 8.8 + r * 0.95 + 2.4, 0], r * 0.2, 1.6, "#7E8E96", 8);
}

/** La ville autour du stade et de la place (immeubles en îlots), sans recouvrir la cuvette, la place ni la rue de la place au stade. */
export function construireVille(): { murs: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; sol: THREE.BufferGeometry } {
  const b = new Batisseur(false);
  const l = new Batisseur(false);
  const s = new Batisseur(false);
  s.disque([0, -0.05, 0], 900, "#7E7A70", 48);
  for (let gx = -12; gx <= 12; gx++)
    for (let gz = -12; gz <= 14; gz++) {
      const cx = gx * 40;
      const cz = gz * 38;
      if ((cx / 150) ** 2 + (cz / 120) ** 2 < 1) continue; // stade
      if (Math.abs(cx - PZ[0]) < PZ_DX + 40 && Math.abs(cz - PZ[2]) < PZ_DZ + 40) continue; // place
      if (Math.abs(cx) < 26 && cz > 60 && cz < 300) continue; // avenue de la place au stade
      const r = Math.hypot(cx, cz - 120);
      if (r > 560) continue;
      const g = gx * 17.3 + gz * 5.9;
      const n = 4 + Math.floor(alea(g) * 3);
      const det = r < 330;
      // îlot : quatre immeubles autour d'une cour
      for (const [dx, dz, ry, W] of [[0, 15, 0, 34], [0, -15, PI, 34], [15, 0, PI / 2, 26], [-15, 0, -PI / 2, 26]] as Array<[number, number, number, number]>)
        deux(b, l, [cx + dx, 0, cz + dz], ry, () => immeuble(b, l, W, 8, n, g + dx * 0.3 + dz * 0.7, false, det));
      if (alea(g * 3.7) > 0.93 && det) b.dans([cx, 1.2 + n * 3.6, cz], 0, () => coupole(b, 6));
    }
  // avenue : pavés clairs, trottoirs
  s.boite([0, 0.02, 180], [30, 0.04, 260], "#8E8A80");
  return { murs: b.construire(), fenetres: l.construire(), sol: s.construire() };
}

/** La place à arcades (centre PZ) : pavage, portiques sur trois côtés, coupole au fond, lampadaires, rails de tram, statue-socle générique. */
export function construirePlace(): { murs: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; sol: THREE.BufferGeometry; lampes: V3[] } {
  const b = new Batisseur(false);
  const l = new Batisseur(false);
  const s = new Batisseur(false);
  const [cx, , cz] = PZ;
  // pavage : grandes dalles claires en damier doux, bandes plus sombres
  for (let i = -15; i < 15; i++)
    for (let j = -12; j < 12; j++) s.boite([cx + i * 4 + 2, 0.02, cz + j * 4 + 2], [3.96, 0.04, 3.96], (i + j) % 2 ? "#CFC7B6" : "#C6BEAC");
  for (const x of [-30, 0, 30]) s.boite([cx + x, 0.05, cz], [1.2, 0.03, PZ_DZ * 2], "#9E968A");
  // rails du tram (axe z) et pavés plus sombres
  s.boite([cx + TRAM_X, 0.05, cz], [3.6, 0.03, 600], "#8C857A");
  for (const dx of [-0.75, 0.75]) s.boite([cx + TRAM_X + dx, 0.09, cz], [0.16, 0.06, 600], "#5A5650");
  // portiques : côtés ouest (x = −PZ_DX) et est (+PZ_DX), fond nord (z = cz + PZ_DZ) ; une ouverture au sud vers l'avenue
  const cote = (p: V3, ry: number, L: number, g: number) => {
    const nb = Math.round(L / 30);
    for (let k = 0; k < nb; k++) {
      const x = -L / 2 + ((k + 0.5) * L) / nb;
      deux(b, l, p, ry, () => deux(b, l, [x, 0, 0], 0, () => immeuble(b, l, L / nb - 0.1, 14, 5, g + k * 1.9, true, true)));
    }
  };
  cote([cx - PZ_DX, 0, cz], PI / 2, PZ_DZ * 2, 11);
  cote([cx + PZ_DX, 0, cz], -PI / 2, PZ_DZ * 2, 23);
  cote([cx, 0, cz + PZ_DZ], PI, PZ_DX * 2, 37);
  // côté sud : deux blocs d'angle, avenue au milieu
  for (const sx of [-1, 1]) deux(b, l, [cx + sx * 43, 0, cz - PZ_DZ], 0, () => immeuble(b, l, 38, 14, 5, 51 + sx, true, true));
  // coupole au fond, au-dessus des toits
  b.dans([cx + 6, 19.2, cz + PZ_DZ + 9], 0, () => coupole(b, 8.5));
  // socle central (sans statue identifiable) et fontaine basse
  b.boite([cx + 8, 1.2, cz + 4], [5, 2.4, 5], "#D8CFBC");
  b.boite([cx + 8, 3.0, cz + 4], [3.6, 1.2, 3.6], "#E6DDCA");
  b.cylindre([cx + 8, 0.45, cz + 4], 5.5, 0.9, "#BFB6A4", 20);
  // lampadaires
  const lampes: V3[] = [];
  for (const x of [-46, -14, 14, 46])
    for (const z of [-34, 0, 34]) {
      b.boite([cx + x, 3.2, cz + z], [0.3, 6.4, 0.3], "#2E2E30");
      b.boite([cx + x, 6.5, cz + z], [0.9, 0.6, 0.9], "#3A3A3C");
      lampes.push([cx + x, 6.3, cz + z]);
    }
  return { murs: b.construire(), fenetres: l.construire(), sol: s.construire(), lampes };
}

/** Tram générique orange et crème (axe z, avant vers −z), longueur 17, sans inscription ni numéro. */
export function construireTram(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  b.boite([0, 2.0, 0], [2.7, 3.0, 17], "#D9792E");
  b.boite([0, 0.45, 0], [2.6, 0.5, 16.6], "#3A3A3C");
  b.boite([0, 3.65, 0], [2.6, 0.35, 16.6], "#EFE6D0");
  for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) b.boite([sx * 1.36, 2.55, -6.6 + k * 2.65], [0.06, 1.3, 2.1], "#2A3440");
  b.boite([0, 2.55, -8.52], [2.1, 1.4, 0.06], "#2A3440");
  b.boite([0, 2.55, 8.52], [2.1, 1.4, 0.06], "#2A3440");
  b.boite([0, 4.05, -2], [0.2, 0.5, 0.2], "#2E2E30");
  b.boite([0, 4.4, -2], [1.6, 0.1, 0.12], "#2E2E30");
  return b.construire();
}
export const PHARES_TRAM: V3[] = [[-0.8, 1.2, -8.6], [0.8, 1.2, -8.6]];

/** Couronne de montagnes enneigées (silhouettes lointaines, insensibles au brouillard), centrée sur l'origine : Decor.tsx la recentre
 * sous la caméra (décor de fond sans parallaxe, comme un ciel), pour rester en deçà du plan lointain de la caméra (950). */
export function construireAlpes(): { roche: THREE.BufferGeometry; neige: THREE.BufferGeometry } {
  const r = new Batisseur(false);
  const n = new Batisseur(false);
  for (let i = 0; i < 64; i++) {
    const u = (i / 64) * 2 * PI + alea(i * 3.1) * 0.05;
    const d = 790 + alea(i * 1.7) * 100;
    const h = 110 + alea(i * 2.3) * 170 + (Math.cos(u - 0.6) > 0.3 ? 70 : 0);
    const rb = 85 + alea(i * 4.1) * 70;
    const p: V3 = [Math.sin(u) * d, -20, Math.cos(u) * d];
    const ry = alea(i * 5.3) * PI;
    r.cone(p, rb, h, alea(i) > 0.5 ? "#6E7A8E" : "#66728A", 5, ry);
    const kn = 0.34;
    n.cone([p[0], p[1] + h * (1 - kn), p[2]], rb * kn * 1.04, h * kn + 0.5, "#F2F5FA", 5, ry);
  }
  return { roche: r.construire(), neige: n.construire() };
}

/** Vestiaire blanc (centre VT) : carrelage blanc, casiers blancs (l'un vide et ouvert : CASIER), banc clair, néons, porte dans le mur +x. */
export function construireVestiaireBlanc(): { piece: THREE.BufferGeometry; mobilier: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const p = new Batisseur(true);
  const m = new Batisseur(true);
  const l = new Batisseur(true);
  const [cx, , cz] = VT;
  for (let i = -9; i < 9; i++) for (let j = -4; j < 8; j++) p.boite([cx + i * 2 + 1, -0.05, cz + j * 2 + 1], [1.96, 0.1, 1.96], (i + j) % 2 ? "#E4E6EA" : "#D8DBE0");
  p.boite([cx, 5.1, cz - 6.6], [36, 10.2, 0.3], "#F2F2F0");
  p.boite([cx - 17.9, 5.1, cz + 4], [0.3, 10.2, 22], "#ECECEA");
  const zp = PORTE_T[2];
  p.boite([cx + 17.9, 5.1, (cz - 7 + zp - 1.6) / 2], [0.3, 10.2, zp - 1.6 - (cz - 7)], "#ECECEA");
  p.boite([cx + 17.9, 5.1, (zp + 1.6 + cz + 15) / 2], [0.3, 10.2, cz + 15 - (zp + 1.6)], "#ECECEA");
  p.boite([cx + 17.9, 7.6, zp], [0.3, 5.2, 3.2], "#ECECEA");
  bx(m, cx + 17.6, cx + 17.75, 0, 5.15, zp - 1.75, zp - 1.6, "#9A9EA6");
  bx(m, cx + 17.6, cx + 17.75, 0, 5.15, zp + 1.6, zp + 1.75, "#9A9EA6");
  bx(m, cx + 17.6, cx + 17.75, 5.0, 5.15, zp - 1.75, zp + 1.75, "#9A9EA6");
  p.boite([cx, 10.25, cz + 4], [36, 0.2, 22], "#D0D3D8");
  // plinthe grise, bande anthracite à mi-hauteur
  p.boite([cx, 0.3, cz - 6.42], [36, 0.6, 0.06], "#9A9EA6");
  p.boite([cx, 6.2, cz - 6.42], [36, 0.25, 0.06], "#3A3C42");
  // casiers blancs fermés (portes pleines) ; un casier ouvert et vide à CASIER
  for (let k = -6; k <= 6; k++) {
    const x = cx + k * 2.5;
    const vide = Math.abs(x - CASIER[0]) < 0.1;
    bx(m, x - 1.22, x + 1.22, 0, 5.6, cz - 6.45, cz - 4.7, vide ? "#C8CCD2" : "#F4F4F2");
    if (vide) {
      bx(m, x - 1.1, x + 1.1, 0.12, 5.45, cz - 6.44, cz - 4.69, "#B4B9C0");
      bx(m, x - 1.1, x + 1.1, 4.3, 4.4, cz - 6.4, cz - 4.75, "#E4E6EA");
      // porte ouverte (pivotée)
      m.dans([x + 1.2, 0, cz - 4.7], 1.25, () => bx(m, -2.35, -0.05, 0.1, 5.5, -0.04, 0.04, "#F4F4F2"));
    } else {
      bx(m, x - 1.17, x + 1.17, 0.1, 5.5, cz - 4.71, cz - 4.66, "#FAFAF8");
      bx(m, x + 0.75, x + 0.85, 2.6, 3.2, cz - 4.66, cz - 4.6, "#9A9EA6");
      for (let v = 0; v < 3; v++) bx(m, x - 0.6, x + 0.6, 4.6 + v * 0.22, 4.68 + v * 0.22, cz - 4.66, cz - 4.62, "#C8CCD2");
    }
  }
  // banc de bois clair devant les casiers
  bx(m, cx - 16, cx + 16, 1.0, 1.25, cz - 1.6, cz - 0.1, "#C9A878");
  for (let k = -6; k <= 6; k += 2) bx(m, cx + k * 2.5 - 0.15, cx + k * 2.5 + 0.15, 0, 1.0, cz - 1.3, cz - 0.4, "#9A9EA6");
  // grand miroir sombre sur le mur −x (aucun reflet de personne), serviettes pliées
  bx(m, cx - 17.7, cx - 17.6, 2.6, 7.4, cz + 0.5, cz + 9.5, "#5E6670");
  for (let k = 0; k < 4; k++) bx(m, cx - 14 + k * 1.6, cx - 12.9 + k * 1.6, 1.25, 1.5, cz - 1.3, cz - 0.5, "#F4F4F2");
  for (const x of [-11, 0, 11]) bx(l, cx + x - 3, cx + x + 3, 10.0, 10.15, cz - 0.6, cz - 0.2, "#F4F8FF", 1.6);
  return { piece: p.construire(), mobilier: m.construire(), lum: l.construire() };
}
