/**
 * Lieu « portugal » (vidéo Ronaldo, agent D) — le vestiaire de 2014 (géométrie FIXE fusionnée, copie adaptée du vestiaire Messi « reconquete ») :
 * carrelage, murs vert sombre / rouge sombre (aplats génériques, aucun écusson, aucune inscription, aucun numéro), casiers en bois ouverts,
 * long banc, néons, table de soins. Le mur du fond est à z = −6,6 ; la pièce s'étend jusqu'à z = +16 (la caméra reste à l'intérieur).
 */
import * as THREE from "three";
import { Batisseur } from "../../../../geo";

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

export type ZonesVest = { piece: THREE.BufferGeometry; mobilier: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export function construireVestiaire(): ZonesVest {
  const p = new Batisseur(true);
  const m = new Batisseur(true);
  const l = new Batisseur(true);
  // sol carrelé (damier discret)
  for (let i = -10; i < 10; i++) for (let j = -4; j < 9; j++) p.boite([i * 2 + 1, -0.05, j * 2 + 1], [1.96, 0.1, 1.96], (i + j) % 2 ? "#A9AEB4" : "#9DA2A9");
  // murs : bas vert sombre, haut rouge sombre ; plinthe dorée discrète
  p.boite([0, 1.4, -6.6], [40, 2.8, 0.3], "#183A28");
  p.boite([0, 5.2, -6.6], [40, 4.8, 0.3], "#5A1A24");
  p.boite([0, 2.85, -6.42], [40, 0.12, 0.08], "#B89440");
  for (const sx of [-1, 1]) {
    p.boite([sx * 19.8, 1.4, 4.7], [0.3, 2.8, 22.6], "#183A28");
    p.boite([sx * 19.8, 5.2, 4.7], [0.3, 4.8, 22.6], "#5A1A24");
  }
  p.boite([0, 7.7, 4.7], [40, 0.2, 22.6], "#23262E");
  // casiers en bois (niches ouvertes) le long du fond, banc devant
  for (let k = -7; k <= 7; k++) {
    const x = k * 2.4;
    bx(m, x - 1.15, x + 1.15, 0, 0.12, -6.4, -4.6, "#3E2C1E");
    bx(m, x - 1.2, x - 1.08, 0, 5.4, -6.4, -4.6, "#6E4E34");
    bx(m, x + 1.08, x + 1.2, 0, 5.4, -6.4, -4.6, "#6E4E34");
    bx(m, x - 1.15, x + 1.15, 5.3, 5.45, -6.4, -4.6, "#6E4E34");
    bx(m, x - 1.1, x + 1.1, 0.12, 5.3, -6.42, -6.35, "#4E3826");
    bx(m, x - 1.1, x + 1.1, 4.3, 4.4, -6.4, -4.7, "#5E4430");
    bx(m, x - 1.1, x + 1.1, 1.0, 1.08, -6.4, -4.7, "#5E4430");
    // tenues unies suspendues et pliées (rouge sombre / vert sombre), chaussures blanches — aucun numéro
    bx(m, x - 0.7, x + 0.7, 1.08, 1.5, -6.2, -5.2, k % 2 ? "#7E1622" : "#1E5B3A");
    bx(m, x - 0.6, x - 0.1, 0.12, 0.45, -5.8, -5.0, "#EDEDED");
    bx(m, x + 0.1, x + 0.6, 0.12, 0.45, -5.8, -5.0, "#EDEDED");
    bx(m, x - 0.05, x + 0.05, 2.0, 3.9, -6.3, -6.2, "#9AA0A8");
    bx(m, x - 0.5, x + 0.5, 2.2, 3.8, -6.3, -6.15, k % 3 ? "#7E1622" : "#1E5B3A");
  }
  // long banc
  bx(m, -16, 16, 1.0, 1.25, -1.55, -0.15, "#7A5A3A");
  for (let k = -6; k <= 6; k += 2) bx(m, k * 2.4 - 0.15, k * 2.4 + 0.15, 0, 1.0, -1.25, -0.45, "#30343C");
  // table de soins à gauche de l'image (côté +x), sac du kiné au sol
  bx(m, 7.5, 13.5, 1.45, 1.75, 1.2, 3.6, "#D8DCE0");
  bx(m, 7.6, 13.4, 1.0, 1.45, 1.3, 3.5, "#2B2F36");
  for (const [x, z] of [[7.8, 1.4], [13.2, 1.4], [7.8, 3.4], [13.2, 3.4]]) bx(m, x - 0.12, x + 0.12, 0, 1.0, z - 0.12, z + 0.12, "#5A5F68");
  bx(m, 3.2, 4.6, 0, 0.75, 2.4, 3.2, "#1B3A2A");
  bx(m, 3.25, 4.55, 0.75, 0.85, 2.7, 2.9, "#B89440");
  // seau de glace
  m.cylindre([-3.6, 0, 1.8], 0.55, 0.9, "#C8CDD4", 10, 0.65);
  m.cylindre([-3.6, 0.9, 1.8], 0.6, 0.06, "#BFE6F4", 10);
  // néons au plafond, lumière froide
  for (const x of [-12, 0, 12]) bx(l, x - 3, x + 3, 7.45, 7.6, -1.6, -1.2, "#EEF4FF", 1.6);
  for (const x of [-12, 0, 12]) bx(l, x - 3, x + 3, 7.45, 7.6, 7.6, 8.0, "#EEF4FF", 1.5);
  return { piece: p.construire(), mobilier: m.construire(), lum: l.construire() };
}
