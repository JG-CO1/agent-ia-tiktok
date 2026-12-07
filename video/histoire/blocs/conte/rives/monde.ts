/**
 * « Règle n°4 de la ville » — la géométrie du monde (sans React).
 * Repère : le canal court du sud (+z) au nord (-z) ; vu du sud, la rive GAUCHE (x < 0) est OCRE et la rive DROITE (x > 0) est TURQUOISE.
 * Le grand pont de bois traverse en z = 0 (tablier à y = 0,5) ; entre les deux barrières, la bande grise « du milieu ».
 * La maison de l'écluse est sur un îlot de pierre au milieu du canal (z ≈ -14), reliée au pont par une passerelle ; la porte est peinte moitié ocre, moitié turquoise.
 * Plus au nord : la vanne (z = -27). Mur du choix ocre à gauche (x = -23,6) et turquoise à droite (x = +23,6), face au canal.
 * Zones teintées séparément : rive ocre (lumière chaude), rive turquoise (lumière froide verdâtre), neutre (pont, îlot), lumières (fenêtres, lanternes).
 * Deux dioramas éloignés : la pièce de maman (x ≈ 400, z ≈ 0) et le grenier (x ≈ 400, z ≈ 100).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

const PI = Math.PI;
export const DEMI = 8.5;
export const EAU_Y = -1.3;
export const PONT_Y = 0.5;
export const X_MUR = 23.6;
export const Z_VANNE = -27;
export const ILE = { z: -14.2, demiX: 4.2, demiZ: 4.7 };
/** Seuil de la maison de l'écluse (devant la porte, côté pont). */
export const SEUIL: V3 = [0, PONT_Y, -11.0];
export const PORTE_Z = -11.2;
export const SALLE: V3 = [400, 0, 0];
export const GRENIER: V3 = [400, 0, 100];
export const salle = (x: number, y: number, z: number): V3 => [SALLE[0] + x, y, SALLE[2] + z];
export const gren = (x: number, y: number, z: number): V3 => [GRENIER[0] + x, y, GRENIER[2] + z];

/** Hauteur du sol en un point (pont, passerelle, îlot, quais). */
export function yMarche(x: number, z: number): number {
  const ax = Math.abs(x);
  if (Math.abs(z) < 2.6 && ax < 11) return ax <= 9.2 ? PONT_Y : PONT_Y * (1 - (ax - 9.2) / 1.8);
  if (ax < 1.1 && z < -2.6 && z > -9.7) return PONT_Y;
  if (Math.abs(x) < ILE.demiX && Math.abs(z - ILE.z) < ILE.demiZ) return PONT_Y;
  return 0;
}
/** Hauteur du tablier du pont en x (pour poser les personnages sur le pont). */
export const yPont = (x: number) => yMarche(x, 0);

export type Lieu = "rives" | "salle" | "grenier";
export const lieuDe = (cam: V3): Lieu => (cam[0] > 300 ? (cam[2] > 50 ? "grenier" : "salle") : "rives");

// ------------------------------------------------------------------ Palettes
type Pal = { murs: string[]; toits: string[]; volets: string; porte: string; pave: string; pave2: string; pierre: string; bord: string; mur: string; lum: string; ombre: string };
const PAL_O: Pal = {
  murs: ["#E39A4C", "#D9873A", "#EDB066", "#D07A34", "#E8A558"], toits: ["#9A4524", "#843A1E", "#A85A30"], volets: "#9C4C1A", porte: "#B8601C",
  pave: "#C99A62", pave2: "#B98A52", pierre: "#B88A58", bord: "#E5C08A", mur: "#EBA254", lum: "#FFC670", ombre: "#7A4A26",
};
const PAL_T: Pal = {
  murs: ["#25B5A8", "#1FA39A", "#43CBBB", "#169288", "#34BFB2"], toits: ["#0D5A66", "#0B4C58", "#12707A"], volets: "#0A6F78", porte: "#0A8F90",
  pave: "#6FB4AA", pave2: "#5CA39A", pierre: "#4C9A98", bord: "#A5DCD0", mur: "#2DBBB0", lum: "#D8FFE4", ombre: "#235F63",
};
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

type Bati = { b: Batisseur; l: Batisseur };

// ------------------------------------------------------------------ Maisons des rives
/** `ry` : lacet (la façade regarde le canal). `lit` : fenêtres éclairées. */
function maison(B: Bati, x: number, z: number, ry: number, w: number, d: number, h: number, pal: Pal, i: number) {
  const { b, l } = B;
  const mur = pick(pal.murs, i);
  const toit = pick(pal.toits, i + 3);
  const nf = Math.max(2, Math.round(h / 3.1));
  const rh = 2.4 + alea(i * 3.3) * 1.6;
  const corps = () => {
    b.boite([0, h / 2, 0], [w, h, d], mur);
    b.boite([0, 0.45, 0.04], [w + 0.2, 0.9, d + 0.1], pal.pierre);
    for (let f = 1; f < nf; f++) b.boite([0, (h * f) / nf, 0.03], [w + 0.2, 0.18, d + 0.06], pal.bord);
    // toit à pignon face à la rue, rebord, cheminée
    b.pignon([0, h, 0], w + 0.9, rh, d + 0.9, toit);
    b.pignon([0, h, d / 2 + 0.46], w + 0.05, rh * 0.86, 0.1, mur);
    b.boite([w * 0.27, h + rh * 0.9, -d * 0.18], [0.9, 2.1, 0.9], pal.pierre);
    b.boite([w * 0.27, h + rh * 0.9 + 1.1, -d * 0.18], [1.1, 0.25, 1.1], pal.bord);
    // porte et fenêtres
    const porteX = i % 2 ? -w * 0.18 : w * 0.18;
    b.boite([porteX, 1.5, d / 2 + 0.04], [1.9, 3.0, 0.16], pal.porte);
    b.boite([porteX, 3.1, d / 2 + 0.05], [2.3, 0.22, 0.2], pal.bord);
    b.boite([porteX + 0.5, 1.45, d / 2 + 0.14], [0.14, 0.14, 0.1], "#2A2018");
    l.boite([porteX, 3.7, d / 2 + 0.3], [0.5, 0.6, 0.5], pal.lum);
    const ncol = w > 9 ? 3 : 2;
    for (let f = 0; f < nf; f++) {
      for (let c = 0; c < ncol; c++) {
        const wx = (c - (ncol - 1) / 2) * (w / ncol) * 0.92 + (ncol === 2 ? 0 : 0);
        const wy = 1.8 + f * (h / nf) + 0.6;
        if (f === 0 && Math.abs(wx - porteX) < 1.9) continue;
        if (wy > h - 0.8) continue;
        const lit = alea(i * 13.7 + f * 5.1 + c * 2.3) > 0.42;
        b.boite([wx, wy, d / 2 + 0.03], [1.5, 2.0, 0.1], "#F1EADA");
        if (lit) l.boite([wx, wy, d / 2 + 0.09], [1.1, 1.6, 0.06], pal.lum);
        else b.boite([wx, wy, d / 2 + 0.09], [1.1, 1.6, 0.06], "#23273A");
        b.boite([wx, wy, d / 2 + 0.14], [1.14, 0.08, 0.06], "#F1EADA");
        b.boite([wx - 0.95, wy, d / 2 + 0.09], [0.42, 1.9, 0.08], pal.volets);
        b.boite([wx + 0.95, wy, d / 2 + 0.09], [0.42, 1.9, 0.08], pal.volets);
      }
    }
  };
  b.dans([x, 0, z], ry, () => l.dans([x, 0, z], ry, corps));
}

/** Rangée de maisons le long d'un axe z, façades tournées vers le canal. */
function rangee(B: Bati, signe: 1 | -1, xFront: number, zs: number[], pal: Pal, graine: number, hmin = 6.5, hmax = 11.5) {
  const ry = signe < 0 ? PI / 2 : -PI / 2; // côté gauche (x < 0) : façade vers +x
  zs.forEach((z, k) => {
    const g = graine + k * 11;
    const w = 7.4 + alea(g) * 3;
    const d = 8 + alea(g + 1) * 3;
    const h = hmin + alea(g + 2) * (hmax - hmin);
    maison(B, signe * Math.abs(xFront) + (alea(g + 4) - 0.5) * 1.4, z, ry, w, d, h, pal, g);
  });
}

// ------------------------------------------------------------------ Mobilier de quai
function lampadaire(B: Bati, x: number, z: number, pal: Pal) {
  const { b, l } = B;
  b.cylindre([x, 0, z], 0.16, 4.6, "#25232C", 6);
  b.boite([x, 0.4, z], [0.5, 0.8, 0.5], "#25232C");
  b.boite([x * 0.985, 4.75, z], [0.78, 0.14, 0.78], "#25232C");
  l.boite([x * 0.985, 5.1, z], [0.52, 0.62, 0.52], pal.lum);
  b.boite([x * 0.985, 5.5, z], [0.78, 0.14, 0.78], "#25232C");
  b.cone([x * 0.985, 5.55, z], 0.5, 0.45, "#25232C", 4, PI / 4);
}
function bollard(b: Batisseur, x: number, z: number) {
  b.cylindre([x, 0, z], 0.28, 0.9, "#3A3036", 8);
  b.cylindre([x, 0.9, z], 0.38, 0.18, "#4A3E44", 8);
}
function tonneau(b: Batisseur, x: number, z: number, c: string) {
  b.cylindre([x, 0, z], 0.62, 1.3, c, 8);
  b.cylindre([x, 0.3, z], 0.66, 0.1, "#2B2622", 8);
  b.cylindre([x, 0.9, z], 0.66, 0.1, "#2B2622", 8);
}
function caisse(b: Batisseur, x: number, y: number, z: number, s: number, c: string, r = 0) {
  b.boite([x, y + s / 2, z], [s, s, s], c, [0, r, 0]);
  b.boite([x, y + s / 2, z], [s + 0.05, 0.12, s + 0.05], "#3A2C1E", [0, r, 0]);
}

// ------------------------------------------------------------------ Pont, îlot, vanne (zone neutre)
const BOIS = ["#7E5C3C", "#6E4F33", "#8A6842"];
function pont(b: Batisseur, l: Batisseur) {
  // tablier : planches posées en travers (x), pente aux deux extrémités
  for (let k = -11; k <= 11; k += 0.95) {
    const x = k;
    const ax = Math.abs(x);
    const y = ax <= 9.2 ? PONT_Y : PONT_Y * Math.max(0, 1 - (ax - 9.2) / 1.8);
    const pente = ax <= 9.2 ? 0 : Math.atan2(PONT_Y, 1.8) * Math.sign(x);
    const milieu = ax < 1.65;
    const col = milieu ? (Math.round(k * 3) % 2 ? "#B9BCC8" : "#A9ACB8") : BOIS[Math.abs(Math.round(k)) % 3];
    b.boite([x, y - 0.12, 0], [0.9, 0.24, 5.2], col, [0, 0, pente]);
  }
  // longerons et pilotis
  b.boite([0, -0.05, 2.4], [19.5, 0.4, 0.4], "#4A3524");
  b.boite([0, -0.05, -2.4], [19.5, 0.4, 0.4], "#4A3524");
  for (const x of [-7.4, -3.7, 0, 3.7, 7.4]) {
    for (const z of [-2.2, 2.2]) b.cylindre([x, EAU_Y - 0.4, z], 0.32, 1.9 + 0.5 - EAU_Y - 1.9 + 0.4, "#3E2D20", 6);
    b.boite([x, -0.5, 0], [0.5, 0.3, 5.0], "#3A2A1E");
  }
  // garde-corps : montants, lisse haute et basse (gris dans la bande du milieu)
  for (const z of [-2.55, 2.55]) {
    for (let x = -9.2; x <= 9.21; x += 1.85) {
      const milieu = Math.abs(x) < 1.8;
      b.boite([x, 1.35, z], [0.26, 1.7, 0.26], milieu ? "#8E91A0" : "#5A4430");
    }
    b.boite([0, 2.05, z], [18.6, 0.2, 0.3], "#6A5036");
    b.boite([0, 1.5, z], [18.6, 0.14, 0.2], "#6A5036");
    b.boite([0, 2.05, z], [3.6, 0.22, 0.32], "#9094A2");
    b.boite([0, 1.5, z], [3.6, 0.16, 0.22], "#9094A2");
  }
  // lanternes du pont
  for (const x of [-8.8, -4.4, 4.4, 8.8]) for (const z of [-2.55, 2.55]) {
    b.boite([x, 2.5, z], [0.5, 0.12, 0.5], "#25232C");
    l.boite([x, 2.85, z], [0.4, 0.5, 0.4], "#FFD890");
    b.boite([x, 3.18, z], [0.55, 0.12, 0.55], "#25232C");
  }
  // portique du panneau (le panneau lui-même est dessiné dans Decor)
  for (const x of [-3.2, 3.2]) for (const z of [-2.55, 2.55]) b.boite([x, 3.4, z], [0.4, 6.8, 0.4], "#4A3524");
  for (const x of [-3.2, 3.2]) b.boite([x, 6.7, 0], [0.4, 0.4, 5.5], "#4A3524");
  b.boite([0, 6.7, 0], [6.8, 0.4, 0.4], "#4A3524");
  // montants des barrières (x = ±1,7) : poteau au nord du tablier
  for (const x of [-1.7, 1.7]) {
    b.boite([x, 1.3, -2.45], [0.5, 2.1, 0.5], x < 0 ? "#B8601C" : "#0A8F90");
    b.boite([x, 2.45, -2.45], [0.7, 0.18, 0.7], "#2A2018");
  }
}
export const BARRIERES: Array<{ x: number; turquoise: boolean }> = [{ x: -1.7, turquoise: false }, { x: 1.7, turquoise: true }];

function ile(b: Batisseur, l: Batisseur) {
  const { z, demiX, demiZ } = ILE;
  // îlot de pierre
  b.boite([0, -0.4, z], [demiX * 2, 1.8, demiZ * 2], "#8A8A94");
  b.boite([0, 0.28, z], [demiX * 2 + 0.3, 0.44, demiZ * 2 + 0.3], "#A4A4AE");
  for (let k = 0; k < 24; k++) b.boite([-demiX + 0.3 + (k % 8) * 1.1, -0.1 + ((k * 7) % 3) * 0.35 - 0.5, z + (k < 12 ? demiZ + 0.05 : -demiZ - 0.05)], [1.0, 0.5, 0.2], k % 2 ? "#7C7C86" : "#92929C");
  // passerelle vers le pont
  b.boite([0, 0.36, -6.1], [2.0, 0.2, 7.2], "#7A5A3A");
  for (const x of [-1.05, 1.05]) {
    b.boite([x, 1.2, -6.1], [0.14, 0.14, 7.2], "#5A4430");
    for (let zz = -2.8; zz > -9.6; zz -= 1.7) b.boite([x, 0.85, zz], [0.2, 1.1, 0.2], "#5A4430");
  }
  // la maison de l'écluse : pierre claire, toit d'ardoise, grenier éclairé
  const mx = 0;
  const mz = z - 1.1;
  b.boite([mx, 2.7, mz], [6.4, 4.4, 7.0], "#D9D2BF");
  b.boite([mx, 0.8, mz + 0.05], [6.6, 1.2, 7.1], "#A9A294");
  b.boite([mx, 3.4, mz + 0.03], [6.55, 0.2, 7.05], "#C4BCA6");
  b.pignon([mx, 4.9, mz], 7.6, 3.2, 7.8, "#565B6C");
  b.pignon([mx, 4.9, mz + 3.55], 6.6, 2.85, 0.1, "#D9D2BF");
  b.boite([2.2, 7.3, mz - 1.5], [0.9, 2.2, 0.9], "#A9A294");
  // porte : deux moitiés nettes, ligne verticale à x = 0
  const pz = PORTE_Z + 0.05;
  b.boite([0, 2.0, pz - 0.05], [2.9, 3.9, 0.16], "#4A4640");
  b.boite([-0.6, 1.85, pz + 0.04], [1.2, 3.55, 0.12], "#E0903E");
  b.boite([0.6, 1.85, pz + 0.04], [1.2, 3.55, 0.12], "#17B7AE");
  b.boite([0, 1.85, pz + 0.12], [0.03, 3.55, 0.05], "#1A1A1E");
  for (const sx of [-1, 1]) {
    b.boite([sx * 0.6, 3.3, pz + 0.12], [1.0, 0.1, 0.05], sx < 0 ? "#B8601C" : "#0A8F90");
    b.boite([sx * 0.6, 0.9, pz + 0.12], [1.0, 0.1, 0.05], sx < 0 ? "#B8601C" : "#0A8F90");
    b.boite([sx * 0.25, 1.7, pz + 0.14], [0.1, 0.1, 0.07], "#E8D58A");
  }
  b.boite([0, 0.55, pz + 0.55], [3.6, 0.18, 1.0], "#8A8A94");
  l.boite([0, 4.5, pz + 0.35], [0.5, 0.6, 0.5], "#FFD890");
  // fenêtres de la façade : volets neutres, vitre éclairée
  for (const sx of [-2.1, 2.1]) {
    b.boite([sx, 2.7, pz + 0.04], [1.5, 1.9, 0.1], "#EDE6D4");
    l.boite([sx, 2.7, pz + 0.1], [1.1, 1.5, 0.06], "#FFC770");
    b.boite([sx, 2.7, pz + 0.15], [1.14, 0.08, 0.06], "#EDE6D4");
  }
  // lucarne ronde du grenier (disque lumineux)
  l.boite([0, 6.1, pz + 0.28], [1.3, 1.3, 0.1], "#FFE2A0", [0, 0, PI / 4]);
  b.boite([0, 6.1, pz + 0.2], [1.6, 1.6, 0.1], "#EDE6D4", [0, 0, PI / 4]);
  // boîte à lettres de l'écluse : grise, à droite de la porte (sans couleur de rive)
  b.cylindre([2.6, PONT_Y, pz + 0.8], 0.09, 1.9, "#4A4A52", 6);
  b.boite([2.6, 2.45, pz + 0.8], [1.0, 0.8, 0.7], "#8E919C");
  b.boite([2.6, 2.6, pz + 1.17], [0.7, 0.1, 0.05], "#1A1A22");
  b.boite([2.6, 2.95, pz + 0.8], [1.06, 0.16, 0.76], "#6E717C");
  // pontons, anneaux et bollards
  b.boite([-5.0, -0.7, z + 0.6], [1.6, 0.18, 3.6], "#6E4F33");
  for (const [x, zz] of [[-4.6, z - 1.2], [-4.6, z + 2.4], [4.6, z - 3.9], [4.0, z + 4.6]] as number[][]) {
    b.cylindre([x, -0.5, zz], 0.22, 1.5, "#3A2C20", 6);
  }
  // vanne et passage d'eau (z = Z_VANNE) : portes noires, passerelle de service
  b.boite([0, -0.1, Z_VANNE], [17.2, 2.3, 1.0], "#3A2E26");
  for (let x = -8; x <= 8; x += 1.0) b.boite([x, 0.1, Z_VANNE + 0.52], [0.9, 2.5, 0.08], Math.round(x) % 2 ? "#2F251F" : "#463A30");
  b.boite([0, 1.2, Z_VANNE], [17.2, 0.28, 1.4], "#6A5036");
  for (const x of [-8, -4, 0, 4, 8]) b.boite([x, 1.8, Z_VANNE + 0.6], [0.2, 1.2, 0.2], "#4A3524");
  b.boite([0, 2.3, Z_VANNE + 0.6], [16.4, 0.14, 0.2], "#4A3524");
  for (const x of [-4.2, 4.2]) b.boite([x, 2.0, Z_VANNE - 3.0], [0.55, 0.55, 6.6], "#2E2620", [0.13, 0, 0]);
  for (const x of [-4.2, 4.2]) l.boite([x, 1.4, Z_VANNE + 0.9], [0.3, 0.4, 0.3], "#FFD08A");
}

// ------------------------------------------------------------------ Les deux rives (ocre, turquoise)
export type Lampe = { p: V3; cote: "O" | "T" | "N" };
export type Boite = { p: V3; turquoise: boolean };
export type Rives = { ocre: THREE.BufferGeometry; turq: THREE.BufferGeometry; neutre: THREE.BufferGeometry; lumO: THREE.BufferGeometry; lumT: THREE.BufferGeometry; lumN: THREE.BufferGeometry; lampes: Lampe[]; boites: Boite[] };

export function construireRives(): Rives {
  const bo = new Batisseur();
  const bt = new Batisseur();
  const bn = new Batisseur();
  const lo = new Batisseur();
  const lt = new Batisseur();
  const ln = new Batisseur();
  const lampes: Lampe[] = [];
  const boites: Boite[] = [];
  const cotes: Array<{ s: 1 | -1; b: Batisseur; l: Batisseur; pal: Pal; g: number }> = [
    { s: -1, b: bo, l: lo, pal: PAL_O, g: 100 },
    { s: 1, b: bt, l: lt, pal: PAL_T, g: 300 },
  ];
  for (const { s, b, l, pal, g } of cotes) {
    const B: Bati = { b, l };
    // sol : dalle générale + pavés rapportés
    b.boite([s * 55, -0.15, -6], [93, 0.3, 190], pal.pave);
    for (let k = 0; k < 340; k++) {
      const x = 9.5 + alea(g + k) * 78;
      const z = -80 + alea(g + k + 0.5) * 160;
      b.boite([s * x, 0.012, z], [2.2 + alea(g + k * 2) * 4, 0.03, 2.2 + alea(g + k * 3) * 4], k % 3 ? pal.pave2 : pal.bord, [0, alea(g + k * 5) * 0.06, 0]);
    }
    // quai : mur de pierre, couronnement, anneaux
    b.boite([s * (DEMI + 0.5), -0.65, -4], [1.0, 1.3, 150], pal.pierre);
    b.boite([s * (DEMI + 0.5), 0.1, -4], [1.2, 0.3, 150], pal.bord);
    for (let z = -80; z < 70; z += 3.7) b.boite([s * (DEMI - 0.02), -0.45 - ((z * 3) % 1) * 0.3, z], [0.06, 0.4, 3.4], "#00000030".length ? pal.ombre : pal.pierre);
    // quai : mur peint de la rive jusqu'au pont (rangée de moellons clairs)
    for (let z = -80; z < 70; z += 2.4) b.boite([s * (DEMI + 0.01), -0.9, z], [0.1, 0.18, 1.7], pal.bord);
    // façades
    rangee(B, s, 15, [-60, -51, -42, -33, -24, -15.5, -7, 28, 38, 48, 58, 68], pal, g + 5);
    rangee(B, s, 31, [-62, -52, -42, -32, -22, -12, -2, 28, 38, 48, 58, 68], pal, g + 400, 8, 14);
    rangee(B, s, 47, [-66, -54, -42, -30, -18, -6, 8, 20, 32, 44, 56], pal, g + 800, 9, 17);
    // lampadaires le long du quai, tonneaux, bollards, caisses
    for (let z = -24; z <= 42; z += 8) {
      if (Math.abs(z) < 9.5 && z > -8) continue;
      lampadaire(B, s * (DEMI + 0.9), z + 0.7, pal);
      lampes.push({ p: [s * (DEMI + 0.9) * 0.985, 5.1, z + 0.7], cote: s < 0 ? "O" : "T" });
      bollard(b, s * (DEMI + 0.5), z + 4);
    }
    // approche du pont
    for (const z of [-4.2, 4.2]) lampadaire(B, s * 11.6, z, pal), lampes.push({ p: [s * 11.6 * 0.985, 5.1, z], cote: s < 0 ? "O" : "T" });
    tonneau(b, s * 12.5, -8.5, "#7A5A3A");
    tonneau(b, s * 13.4, -7.6, "#6E4F33");
    caisse(b, s * 13.0, 0, -10.5, 1.4, "#8A6A44", 0.3);
    caisse(b, s * 13.0, 1.4, -10.4, 1.0, "#7A5A38", -0.2);
    tonneau(b, s * 12.0, 27, "#7A5A3A");
    caisse(b, s * 12.8, 0, 30, 1.5, "#8A6A44");
    // mur du choix : grande surface peinte, face au canal, et couronnement
    b.boite([s * (X_MUR + 0.4), 3.3, 13], [0.8, 6.6, 18], pal.mur);
    b.boite([s * (X_MUR + 0.4), 6.75, 13], [1.2, 0.3, 18.4], pal.ombre);
    b.boite([s * (X_MUR + 0.4), 0.45, 13], [1.0, 0.9, 18.4], pal.pierre);
    for (const z of [3.8, 22.2]) b.boite([s * (X_MUR + 0.4), 3.6, z], [1.2, 7.2, 0.9], pal.ombre);
    // banc devant le mur, plaque de sol de la place du choix
    b.boite([s * 18.5, 0.02, 13], [9.5, 0.04, 20], pal.bord);
    b.boite([s * 17.9, 0.02, 13], [0.35, 0.05, 20], pal.ombre);
    for (const z of [5, 21]) b.boite([s * (X_MUR - 1.6), 0.55, z], [0.9, 0.2, 2.6], "#6E4F33"), b.boite([s * (X_MUR - 1.6), 0.25, z], [0.7, 0.5, 2.4], pal.pierre);
    // boîtes aux lettres au ras de l'eau : fixées sur le mur du quai, fente vers le canal
    for (const z of [-9.4, -13.2, -17.0, -20.8]) {
      const cx = s * (DEMI - 0.7);
      b.boite([cx, -0.55, z], [1.0, 1.1, 1.2], s < 0 ? "#E0903E" : "#17B7AE");
      b.boite([cx, -0.02, z], [1.08, 0.14, 1.28], s < 0 ? "#9C4C1A" : "#0A6F78");
      b.boite([cx - s * 0.52, -0.45, z], [0.06, 0.12, 0.7], "#101018");
      b.boite([cx - s * 0.53, -0.9, z], [0.06, 0.24, 0.5], "#F6F0E0");
      b.boite([s * (DEMI - 0.1), 0.15, z], [0.2, 0.2, 0.2], "#25232C");
      (s < 0 ? lo : lt).boite([cx - s * 0.1, 0.62, z], [0.3, 0.36, 0.3], pal.lum);
      boites.push({ p: [cx - s * 0.55, -0.45, z], turquoise: s > 0 });
    }
  }
  // lanternes de l'îlot et de la passerelle
  lampes.push({ p: [0, 4.5, PORTE_Z + 0.35], cote: "N" }, { p: [0, 6.1, PORTE_Z + 0.3], cote: "N" });
  for (const x of [-3.7, 3.7]) lampes.push({ p: [x, 2.85, 0], cote: "N" });
  pont(bn, ln);
  ile(bn, ln);
  // rangée de maisons lointaines et collines (silhouettes)
  for (let k = 0; k < 16; k++) {
    const s = k % 2 ? 1 : -1;
    const x = s * (66 + alea(k * 4.3) * 40);
    const z = -150 + k * 22;
    (s < 0 ? bo : bt).boule([x, 8, z], [26 + alea(k) * 14, 10 + alea(k * 2) * 8, 22], s < 0 ? "#8A5A3E" : "#2A6A70", 0);
  }
  return {
    ocre: bo.construire(), turq: bt.construire(), neutre: bn.construire(), lumO: lo.construire(), lumT: lt.construire(), lumN: ln.construire(), lampes, boites,
  };
}

// ------------------------------------------------------------------ Diorama : la pièce de maman
export type Interieur = { sol: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export function construireSalle(): Interieur {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  const O = SALLE;
  b.dans(O, 0, () => {
    // sol de planches, murs de plâtre, poutres
    for (let k = 0; k < 16; k++) b.boite([-7.2 + k * 0.96, -0.1, 0], [0.92, 0.2, 11.6], k % 2 ? "#6A4A30" : "#5E4129");
    b.boite([0, 3.1, -5.9], [15.6, 6.4, 0.6], "#CDBFA3");
    b.boite([-7.4, 3.1, 0], [0.6, 6.4, 12], "#C4B596");
    b.boite([7.4, 3.1, 0], [0.6, 6.4, 12], "#C4B596");
    b.boite([0, 3.1, 5.9], [15.6, 6.4, 0.6], "#CDBFA3");
    b.boite([0, 6.45, 0], [15.6, 0.4, 12], "#5A4430");
    for (let x = -6; x <= 6; x += 3) b.boite([x, 6.1, 0], [0.5, 0.4, 11.8], "#3E2D20");
    b.boite([0, 0.5, -5.55], [15, 1.0, 0.2], "#8A7258");
    // la porte (dedans) : moitié ocre / moitié turquoise, ligne nette
    b.boite([0, 2.0, 5.55], [3.0, 4.0, 0.2], "#4A4640");
    b.boite([-0.6, 1.9, 5.45], [1.2, 3.7, 0.14], "#E0903E");
    b.boite([0.6, 1.9, 5.45], [1.2, 3.7, 0.14], "#17B7AE");
    b.boite([0, 1.9, 5.36], [0.03, 3.7, 0.05], "#1A1A1E");
    b.boite([0.3, 1.7, 5.32], [0.12, 0.12, 0.12], "#E8D58A");
    // table, chaises, étagère de bocaux, buffet, poêle, lit
    b.boite([-1.6, 1.55, 0.4], [4.6, 0.26, 2.4], "#7A5A3A");
    for (const [x, z] of [[-3.6, -0.6], [0.4, -0.6], [-3.6, 1.4], [0.4, 1.4]]) b.boite([x, 0.75, z], [0.3, 1.5, 0.3], "#5A4430");
    for (const [x, z] of [[-4.0, 0.4], [0.9, 0.4]]) {
      b.boite([x, 0.95, z], [1.0, 0.2, 1.0], "#6A4A30");
      b.boite([x + (x < -2 ? -0.42 : 0.42), 1.8, z], [0.14, 1.5, 1.0], "#6A4A30");
      for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) b.boite([x + dx, 0.4, z + dz], [0.14, 0.8, 0.14], "#5A4430");
    }
    b.boite([0.0, 3.4, -5.52], [7.0, 0.2, 0.9], "#6A4A30");
    b.boite([0.0, 5.0, -5.52], [7.0, 0.2, 0.9], "#6A4A30");
    for (let k = 0; k < 8; k++) {
      b.boite([-3.0 + k * 0.85, 3.85, -5.5], [0.5, 0.8, 0.5], ["#9AA0A8", "#A87C4A", "#7C8C70", "#B0A08A"][k % 4]);
      b.boite([-3.0 + k * 0.85, 5.45, -5.5], [0.5, 0.7, 0.5], ["#B0A08A", "#9AA0A8", "#A87C4A", "#7C8C70"][k % 4]);
    }
    b.boite([-5.6, 2.2, -3.6], [2.4, 4.4, 1.4], "#6A4A30");
    b.boite([-5.6, 2.2, -2.88], [2.0, 4.0, 0.06], "#5A3E28");
    b.boite([-5.0, 1.0, 3.4], [3.2, 1.0, 5.4], "#5A4430");
    b.boite([-5.0, 1.55, 3.4], [3.0, 0.4, 5.2], "#8E919C");
    b.boite([-5.0, 1.95, 4.8], [2.8, 0.4, 1.6], "#E6E0D0");
    b.boite([5.8, 1.6, -4.0], [1.8, 3.2, 1.8], "#25232C");
    b.cylindre([5.8, 3.2, -4.0], 0.3, 3.2, "#25232C", 6);
    l.boite([5.1, 1.2, -3.2], [0.06, 0.8, 0.8], "#FF9A3A");
    // lampe suspendue, tapis, fenêtre (cadre ; le ciel de la fenêtre est dessiné dans Decor)
    l.boite([0.5, 5.2, 0.4], [0.7, 0.7, 0.7], "#FFD890");
    b.boite([0.5, 5.9, 0.4], [0.06, 1.2, 0.06], "#25232C");
    b.boite([-1.6, 0.02, 2.8], [5.2, 0.04, 3.2], "#8E7A5E");
    b.boite([-7.05, 4.0, 1.6], [0.2, 3.0, 0.24], "#EDE6D4");
    b.boite([-7.05, 5.5, 1.6], [0.24, 0.24, 3.4], "#EDE6D4");
    b.boite([-7.05, 2.55, 1.6], [0.24, 0.24, 3.4], "#EDE6D4");
    for (const z of [-0.0, 3.2]) b.boite([-7.05, 4.0, z], [0.24, 3.1, 0.24], "#EDE6D4");
    b.boite([-7.05, 4.0, 1.6], [0.24, 0.16, 3.4], "#EDE6D4");
    // ballots de lettres sur la table (liasses nouées)
    for (let k = 0; k < 6; k++) {
      b.boite([-3.0 + (k % 3) * 1.1, 1.82 + (k < 3 ? 0 : 0.28), 0.0 + (k < 3 ? 0 : 0.2)], [0.8, 0.28, 0.55], "#F2EBDA");
      b.boite([-3.0 + (k % 3) * 1.1, 1.84 + (k < 3 ? 0 : 0.28), 0.0 + (k < 3 ? 0 : 0.2)], [0.1, 0.32, 0.6], k % 2 ? "#E0903E" : "#17B7AE");
    }
  });
  return { sol: b.construire(), lum: l.construire() };
}

// ------------------------------------------------------------------ Diorama : le grenier
export function construireGrenier(): Interieur {
  const b = new Batisseur(true);
  const l = new Batisseur(true);
  b.dans(GRENIER, 0, () => {
    for (let k = 0; k < 16; k++) b.boite([-7.2 + k * 0.96, -0.1, 0], [0.92, 0.2, 11.6], k % 2 ? "#6A4A30" : "#5A4029");
    // chevrons : deux pans de toit, pignons
    const lg = Math.hypot(5.5, 5.3);
    const a = Math.atan2(5.3, 5.5);
    b.boite([0, 4.95, -2.8], [15.6, 0.3, lg], "#6A4F38", [a, 0, 0]);
    b.boite([0, 4.95, 2.8], [15.6, 0.3, lg], "#6A4F38", [-a, 0, 0]);
    for (let x = -7; x <= 7; x += 2.0) {
      b.boite([x, 4.7, -2.75], [0.34, 0.4, lg - 0.1], "#3E2D20", [a, 0, 0]);
      b.boite([x, 4.7, 2.75], [0.34, 0.4, lg - 0.1], "#3E2D20", [-a, 0, 0]);
      b.boite([x, 3.0, 0], [0.4, 0.4, 11.2], "#3E2D20");
    }
    b.boite([0, 7.55, 0], [15.6, 0.34, 0.5], "#2E2218");
    b.boite([-7.4, 1.1, 0], [0.6, 2.4, 12], "#C4B596");
    b.boite([7.4, 1.1, 0], [0.6, 2.4, 12], "#C4B596");
    for (const sx of [-1, 1]) b.dans([sx * 7.15, 2.3, 0], sx * (PI / 2), () => b.pignon([0, 0, 0], 11.2, 5.3, 0.4, "#B8A988"));
    b.boite([-6.9, 1.2, 0], [0.2, 2.4, 11.8], "#7A6A52");
    b.boite([0, 1.1, -5.7], [15.6, 2.4, 0.5], "#B8A988");
    b.boite([0, 1.1, 5.7], [15.6, 2.4, 0.5], "#B8A988");
    // la lucarne ronde (pignon est) : disque doré
    l.boite([7.0, 3.9, 0], [0.1, 1.9, 1.9], "#FFE6A8", [0, 0, 0]);
    b.boite([6.95, 3.9, 0], [0.16, 2.4, 0.3], "#EDE6D4");
    b.boite([6.95, 3.9, 0], [0.16, 0.3, 2.4], "#EDE6D4");
    // la grande caisse ouverte : fond, côtés, couvercle relevé
    const cx = 0;
    const cz = -0.8;
    b.boite([cx, 0.9, cz], [3.6, 1.8, 2.4], "#7A5A3A");
    b.boite([cx, 1.82, cz - 1.15], [3.7, 0.24, 0.16], "#5A4430");
    b.boite([cx, 1.82, cz + 1.15], [3.7, 0.24, 0.16], "#5A4430");
    b.boite([cx - 1.78, 1.82, cz], [0.16, 0.24, 2.4], "#5A4430");
    b.boite([cx + 1.78, 1.82, cz], [0.16, 0.24, 2.4], "#5A4430");
    b.boite([cx, 2.9, cz - 1.9], [3.8, 0.22, 2.7], "#6A4A30", [0.95, 0, 0]);
    // des centaines de lettres : dans la caisse (liasses) et sur le sol (avalanche)
    const ENV = ["#F4EDDA", "#EFE6CF", "#F8F2E4", "#E8DDC2"];
    for (let k = 0; k < 150; k++) {
      const x = cx - 1.55 + alea(k * 1.7) * 3.1;
      const z = cz - 1.0 + alea(k * 2.3) * 2.0;
      const y = 1.82 + alea(k * 3.1) * 0.5 + (k % 5) * 0.03;
      b.boite([x, y, z], [0.62, 0.05, 0.42], ENV[k % 4], [alea(k) * 0.4 - 0.2, alea(k * 5) * PI, alea(k * 7) * 0.4 - 0.2]);
      if (k % 4 === 0) b.boite([x, y + 0.03, z], [0.18, 0.04, 0.12], k % 8 === 0 ? "#E0903E" : "#17B7AE", [0, alea(k * 5) * PI, 0]);
    }
    for (let k = 0; k < 120; k++) {
      const ang = alea(k * 4.1) * PI * 2;
      const r = 2.0 + alea(k * 6.3) * 4.0;
      const x = cx + Math.cos(ang) * r * 1.3;
      const z = cz + 1.5 + Math.sin(ang) * r * 0.7;
      if (Math.abs(x) > 6.4 || z > 5.0 || z < -5.0) continue;
      b.boite([x, 0.03 + (k % 3) * 0.015, z], [0.62, 0.04, 0.42], ENV[k % 4], [0, alea(k * 9) * PI, 0]);
      if (k % 5 === 0) b.boite([x, 0.07, z], [0.18, 0.03, 0.12], k % 10 === 0 ? "#E0903E" : "#17B7AE", [0, alea(k * 9) * PI, 0]);
    }
    // piles de liasses nouées le long des murs, malles, mannequin sous un drap
    for (let k = 0; k < 8; k++) {
      b.boite([-6.2, 0.5 + (k % 4) * 0.55, -3.6 + Math.floor(k / 4) * 1.2], [1.2, 0.5, 0.9], "#F2EBDA");
      b.boite([-6.2, 0.5 + (k % 4) * 0.55, -3.6 + Math.floor(k / 4) * 1.2], [0.14, 0.54, 0.94], k % 2 ? "#E0903E" : "#17B7AE");
    }
    b.boite([5.4, 0.8, 3.2], [2.2, 1.6, 1.6], "#5A4430");
    b.boite([5.4, 1.65, 3.2], [2.3, 0.2, 1.7], "#3E2D20");
    b.boite([-4.6, 1.5, 3.6], [1.2, 3.0, 1.2], "#B9B7AE");
    b.boite([-4.6, 3.3, 3.6], [0.9, 0.9, 0.9], "#C4C2B8");
    b.boite([3.0, 0.5, 3.8], [2.4, 1.0, 1.8], "#8E8272");
    b.cylindre([-2.8, 0, 4.0], 0.7, 1.4, "#7A5A3A", 8);
    // un coffre à cordes accroché et des sacs de toile suspendus
    for (let k = 0; k < 4; k++) {
      b.boite([-5.2 + k * 3.2, 4.1, -4.4], [0.9, 1.3, 0.8], "#C2AE86");
      b.boite([-5.2 + k * 3.2, 4.9, -4.4], [0.08, 1.2, 0.08], "#3E2D20");
    }
  });
  return { sol: b.construire(), lum: l.construire() };
}
