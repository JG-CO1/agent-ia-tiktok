/**
 * Lieu « cour » — géométrie fixe : cour pavée au soleil couchant (orange et violet), mur bas à l'ouest percé d'une porte voûtée (le soleil est derrière), façades à fenêtres
 * cubiques à l'est, au nord et au sud, cubes (jardinières, caisses, banc, arbre cubique, fontaine sèche), lampadaire, silhouettes de toits à l'horizon.
 * Les OMBRES sont fabriquées à la main : quadrilatères allongés (enveloppes des boîtes décalées selon la hauteur) fusionnés en une seule géométrie violette semi-transparente.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { DEMI, H_FACADE, H_MUR_O, LAMPADAIRE, PORTE_H, PORTE_L, SH, decoupe, ombreBoite, type P2 } from "./histoire";

export { alea } from "./toile";
import { alea } from "./toile";

const hex2 = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const toHex = (r: number, g: number, b: number) => {
  const q = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
  return `#${q(r)}${q(g)}${q(b)}`;
};
type F3 = [number, number, number];
/** couleur d'aplat × facteur de lumière (orange du couchant, violet de l'ombre) : [hex, lum] */
function teinte(c: string, f: F3, k = 1): [string, number] {
  const [r, g, b] = hex2(c);
  const R = r * f[0] * k, G = g * f[1] * k, B = b * f[2] * k;
  const m = Math.max(1, R, G, B);
  return [toHex(R / m, G / m, B / m), m];
}
const SOLEIL: F3 = [1.12, 0.8, 0.58]; // faces et sols éclairés
const FLANC: F3 = [0.82, 0.58, 0.6]; // faces rasantes
const OMBRE: F3 = [0.34, 0.27, 0.5]; // faces à l'ombre

function bx(b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, f: F3 = FLANC, k = 1) {
  const [h, lum] = teinte(c, f, k);
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], h, undefined, lum);
}
type Boite = [number, number, number, number, number, number];

export type ZonesCour = { geo: THREE.BufferGeometry; lampes: THREE.BufferGeometry; ombres: THREE.BufferGeometry; silhouettes: THREE.BufferGeometry };

/** Triangule en éventail des polygones convexes à la hauteur y. */
function geoPolys(polys: P2[][], y: number): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const p of polys) {
    if (p.length < 3) continue;
    for (let i = 1; i < p.length - 1; i++) pos.push(p[0][0], y, p[0][1], p[i + 1][0], y, p[i + 1][1], p[i][0], y, p[i][1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

export function construireCour(): ZonesCour {
  const b = new Batisseur(true);
  const L = new Batisseur(true);
  const S = new Batisseur(true);
  const polys: P2[][] = [];
  const ombre = (...bo: Boite[]) => {
    for (const [x0, x1, y0, y1, z0, z1] of bo) {
      const p = decoupe(ombreBoite(x0, x1, y0, y1, z0, z1));
      if (p.length >= 3) polys.push(p);
    }
  };

  // =============================================================== SOL : pavés
  const PAVES = ["#D9946A", "#C98458", "#E0A478", "#BC7650", "#D08C60", "#C27A56"];
  const N = 40;
  const t = (2 * DEMI) / N;
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = -DEMI + t * i, z = -DEMI + t * j;
      const c = PAVES[Math.floor(alea(i * 31 + j * 17) * PAVES.length)];
      const [h, lum] = teinte(c, SOLEIL, 0.92 + 0.14 * alea(i * 7 + j * 13));
      b.quad([x, 0, z], [x, 0, z + t], [x + t, 0, z + t], [x + t, 0, z], h, lum);
    }
  // dehors, derrière la porte : rue ensoleillée, et silhouettes de toits à contre-jour
  {
    const [h, lum] = teinte("#E8A878", SOLEIL, 1.1);
    b.quad([-60, 0, -9], [-60, 0, 9], [-DEMI - 1, 0, 9], [-DEMI - 1, 0, -9], h, lum);
  }
  // =============================================================== MUR BAS DE L'OUEST + PORTE VOÛTÉE
  const pierre = "#9C7A8A";
  bx(b, -DEMI - 1, -DEMI, 0, H_MUR_O, -DEMI, -PORTE_L - 0.6, pierre, OMBRE);
  bx(b, -DEMI - 1, -DEMI, 0, H_MUR_O, PORTE_L + 0.6, DEMI, pierre, OMBRE);
  bx(b, -DEMI - 1, -DEMI, PORTE_H, H_MUR_O, -PORTE_L - 0.6, PORTE_L + 0.6, pierre, OMBRE);
  for (const s of [-1, 1]) {
    bx(b, -DEMI - 1.3, -DEMI + 0.4, 0, H_MUR_O + 0.9, s * (PORTE_L + 0.5) - 0.6, s * (PORTE_L + 0.5) + 0.6, "#B08A92", OMBRE);
    bx(b, -DEMI - 1.5, -DEMI + 0.6, H_MUR_O + 0.9, H_MUR_O + 1.3, s * (PORTE_L + 0.5) - 0.8, s * (PORTE_L + 0.5) + 0.8, "#B08A92", OMBRE);
  }
  bx(b, -DEMI - 1, -DEMI, 0, 0.18, -PORTE_L, PORTE_L, "#CFA27E", SOLEIL);
  // arche : linteau en « marches » (voûte cubique)
  bx(b, -DEMI - 1, -DEMI, PORTE_H - 0.4, PORTE_H, -PORTE_L + 0.4, PORTE_L - 0.4, pierre, OMBRE);
  bx(b, -DEMI - 1, -DEMI, PORTE_H - 0.8, PORTE_H - 0.4, -PORTE_L + 0.9, PORTE_L - 0.9, pierre, OMBRE);
  ombre([-DEMI - 1, -DEMI, 0, H_MUR_O, -DEMI, -PORTE_L - 0.6], [-DEMI - 1, -DEMI, 0, H_MUR_O, PORTE_L + 0.6, DEMI], [-DEMI - 1, -DEMI, PORTE_H, H_MUR_O, -PORTE_L - 0.6, PORTE_L + 0.6]);
  ombre([-DEMI - 1.3, -DEMI + 0.4, 0, H_MUR_O + 1.3, -PORTE_L - 1.1, -PORTE_L - 0.1], [-DEMI - 1.3, -DEMI + 0.4, 0, H_MUR_O + 1.3, PORTE_L + 0.1, PORTE_L + 1.1]);

  // =============================================================== FAÇADES : est (éclairée), nord et sud (rasantes), fenêtres cubiques
  const fenetres = (face: "E" | "N" | "S") => {
    const cols = [-18, -12, -6, 0, 6, 12, 18];
    const rangees: Array<[number, number]> = [[1.0, 3.4], [5.0, 7.4], [8.8, 11.2]];
    for (const a of cols)
      rangees.forEach(([y0, y1], r) => {
        const allume = alea(a * 3 + r * 11 + face.charCodeAt(0)) > 0.78;
        const w = 1.0;
        if (face === "E") {
          bx(b, DEMI - 0.35, DEMI, y0 - 0.15, y1 + 0.15, a - w - 0.15, a + w + 0.15, "#5A3A52", SOLEIL, 0.9);
          if (allume) bx(L, DEMI - 0.4, DEMI - 0.2, y0, y1, a - w, a + w, "#FFC878");
          else bx(b, DEMI - 0.45, DEMI - 0.2, y0, y1, a - w, a + w, "#2E1B3E", OMBRE);
          if (r > 0) bx(b, DEMI - 1.1, DEMI, y0 - 0.5, y0 - 0.15, a - w - 0.5, a + w + 0.5, "#8A5A66", SOLEIL, 0.9);
        } else {
          const z0 = face === "N" ? -DEMI : DEMI;
          const dz = face === "N" ? 1 : -1;
          bx(b, a - w - 0.15, a + w + 0.15, y0 - 0.15, y1 + 0.15, z0, z0 + dz * 0.35, "#5A3A52", FLANC);
          if (allume) bx(L, a - w, a + w, y0, y1, z0 + dz * 0.2, z0 + dz * 0.4, "#FFC878");
          else bx(b, a - w, a + w, y0, y1, z0 + dz * 0.2, z0 + dz * 0.45, "#2E1B3E", OMBRE);
        }
      });
  };
  // façade est : orange éclairée
  bx(b, DEMI, DEMI + 2, 0, H_FACADE, -DEMI - 2, DEMI + 2, "#E8AA7C", SOLEIL);
  bx(b, DEMI - 0.6, DEMI + 0.2, 0, 0.9, -DEMI, DEMI, "#9A5A5C", SOLEIL, 0.9);
  bx(b, DEMI - 0.8, DEMI + 0.2, H_FACADE - 0.3, H_FACADE + 0.6, -DEMI - 2, DEMI + 2, "#B8706A", SOLEIL);
  for (const z of [-22, -12, -2, 8, 18]) bx(b, DEMI - 0.5, DEMI, 0, H_FACADE, z - 0.35, z + 0.35, "#C98A6A", SOLEIL, 0.95);
  fenetres("E");
  // nord et sud : plan rasant, rosé-violet
  bx(b, -DEMI - 2, DEMI + 2, 0, H_FACADE, -DEMI - 2, -DEMI, "#C58A92", FLANC);
  bx(b, -DEMI - 2, DEMI + 2, 0, H_FACADE, DEMI, DEMI + 2, "#C58A92", FLANC);
  bx(b, -DEMI - 2, DEMI + 2, H_FACADE - 0.3, H_FACADE + 0.6, -DEMI - 2.4, -DEMI + 0.8, "#A8707E", FLANC);
  bx(b, -DEMI - 2, DEMI + 2, H_FACADE - 0.3, H_FACADE + 0.6, DEMI - 0.8, DEMI + 2.4, "#A8707E", FLANC);
  fenetres("N");
  fenetres("S");
  // ombres des façades sur le sol : le nord projette vers le sud (bande), le sud vers l'extérieur
  ombre([-DEMI, DEMI, 0, H_FACADE, -DEMI - 2, -DEMI]);

  // =============================================================== CUBES ET OBJETS (leurs ombres sont allongées)
  const cubes: Array<{ b: Boite; c: string }> = [];
  const ajoute = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, f: F3 = FLANC) => {
    bx(b, x0, x1, y0, y1, z0, z1, c, f);
    ombre([x0, x1, y0, y1, z0, z1]);
    cubes.push({ b: [x0, x1, y0, y1, z0, z1], c });
  };
  // arbre cubique (tronc + houppier en deux étages)
  ajoute(9.7, 10.3, 0, 3.4, -9.3, -8.7, "#6E4A3C");
  ajoute(8.4, 11.6, 3.2, 5.6, -10.6, -7.4, "#C8823C", SOLEIL);
  ajoute(9.0, 11.0, 5.6, 7.2, -10.0, -8.0, "#D89848", SOLEIL);
  // jardinières
  for (const [x, z, w] of [[-4, -10, 1.8], [7, 9, 1.8], [14, -12, 2.1], [-14, 11, 1.8]] as Array<[number, number, number]>) {
    ajoute(x - w / 2, x + w / 2, 0, 1.15, z - w / 2, z + w / 2, "#B8684A", SOLEIL);
    ajoute(x - w / 2 + 0.15, x + w / 2 - 0.15, 1.15, 1.7, z - w / 2 + 0.15, z + w / 2 - 0.15, "#7A8A3C", SOLEIL);
  }
  // pile de caisses
  ajoute(11.2, 13.2, 0, 2.0, 12.0, 14.0, "#B88A50", SOLEIL);
  ajoute(11.5, 13.0, 2.0, 3.5, 12.3, 13.8, "#A87A44", SOLEIL);
  ajoute(13.3, 14.4, 0, 1.1, 12.2, 13.3, "#C89860", SOLEIL);
  // banc : assise et dossier
  ajoute(-9.7, -6.3, 0.5, 0.75, 9.5, 10.5, "#8A5A4A");
  ajoute(-9.7, -6.3, 0.75, 2.2, 10.35, 10.55, "#8A5A4A");
  for (const x of [-9.5, -6.5]) ajoute(x - 0.15, x + 0.15, 0, 0.5, 9.6, 10.4, "#5A3A3E");
  // tonneaux
  ajoute(-15.3, -14.2, 0, 1.5, 6.4, 7.5, "#7A4A3E");
  ajoute(-15.0, -13.9, 0, 1.5, 7.9, 9.0, "#7A4A3E");
  // fontaine sèche : bassin, pilier, vasque
  ajoute(11.0, 15.0, 0, 0.95, 4.0, 8.0, "#A8847E", SOLEIL);
  ajoute(12.6, 13.4, 0.95, 3.2, 5.6, 6.4, "#B8948C", SOLEIL);
  ajoute(11.9, 14.1, 3.2, 3.8, 4.9, 7.1, "#B8948C", SOLEIL);
  // le lampadaire : fût, bras, lanterne (ombre longue, fine)
  const [lx, , lz] = LAMPADAIRE;
  ajoute(lx - 0.17, lx + 0.17, 0, 6.2, lz - 0.17, lz + 0.17, "#3A2A44", SOLEIL);
  ajoute(lx - 0.5, lx + 0.5, 0, 0.55, lz - 0.5, lz + 0.5, "#3A2A44", SOLEIL);
  ajoute(lx - 0.35, lx + 0.35, 6.2, 6.4, lz - 0.35, lz + 0.35, "#3A2A44", SOLEIL);
  ajoute(lx - 0.5, lx + 0.5, 6.4, 7.5, lz - 0.5, lz + 0.5, "#2A1E34", SOLEIL);
  ajoute(lx - 0.6, lx + 0.6, 7.5, 7.75, lz - 0.6, lz + 0.6, "#2A1E34", SOLEIL);
  bx(L, lx - 0.38, lx + 0.38, 6.55, 7.4, lz - 0.38, lz + 0.38, "#FFD98A");
  // cheminées et cubes sur les toits (silhouettes dans le ciel)
  for (let i = 0; i < 7; i++) {
    const x = -16 + i * 5.5;
    bx(b, x, x + 1.4, H_FACADE + 0.6, H_FACADE + 2 + alea(i) * 1.5, -DEMI + 0.4, -DEMI + 1.6, "#A8707E", FLANC);
    bx(b, x + 1, x + 2.4, H_FACADE + 0.6, H_FACADE + 2 + alea(i + 9) * 1.5, DEMI - 1.6, DEMI - 0.4, "#A8707E", FLANC);
  }

  // =============================================================== SILHOUETTES du quartier à l'ouest, à contre-jour (violet profond), devant le soleil
  for (let i = 0; i < 22; i++) {
    const z = -100 + i * 9.5 + alea(i) * 4;
    const x = -78 - alea(i + 3) * 40;
    const h = 7 + alea(i + 6) * 26;
    const w = 6 + alea(i + 9) * 9;
    S.boite([x, h / 2, z], [w, h, 6 + alea(i + 12) * 8], i % 3 ? "#4B2A5C" : "#5B3468");
  }
  // murs lointains de la rue, côtés nord/sud (fermer le vide)
  for (let i = 0; i < 6; i++) S.boite([-60 - i * 14, 6, -26 - alea(i) * 6], [12, 12 + alea(i + 4) * 8, 14], "#55306A");
  for (let i = 0; i < 6; i++) S.boite([-60 - i * 14, 6, 26 + alea(i + 20) * 6], [12, 12 + alea(i + 24) * 8, 14], "#55306A");

  return { geo: b.construire(), lampes: L.construire(), ombres: geoPolys(polys, 0.03), silhouettes: S.construire() };
}
void SH;
export type { V3 };
