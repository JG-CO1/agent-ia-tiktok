/**
 * Lieu « terrain » — géométrie fixe, fusionnée par zones teintées (nuit bleue / aube dorée) :
 *  - sol : herbe, asphalte du court, lignes, route vers le campus, trottoirs ;
 *  - bat : panier(s) et poteau, poteaux d'éclairage, clôture (poteaux, lisses), bancs, socles des trophées, arbres de la route ;
 *  - loin : silhouette de ville (nuit) et campus de brique avec sa tour (aube) ;
 *  - fenetres : fenêtres allumées de la ville (nuit), tête des lampes.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea, H_PANIER } from "./pure";
import { GATE_X0, GATE_X1, HOOP, POTEAUX, TROPHEES, Z_FENCE } from "./histoire";

export type ZonesTerrain = { sol: THREE.BufferGeometry; bat: THREE.BufferGeometry; loin: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; campus: THREE.BufferGeometry; feuillage: THREE.BufferGeometry };

const GAZON = ["#3E7A3C", "#468440", "#397236", "#4A8A44"];
const ASPHALTE = "#4B5160";
const LIGNE = "#EDEDED";

export function construireTerrain(): ZonesTerrain {
  const s = new Batisseur(false); // sol
  const b = new Batisseur(false); // structures
  const l = new Batisseur(false); // loin
  const f = new Batisseur(false); // fenêtres allumées / têtes de lampes
  const c = new Batisseur(false); // campus (aube)
  const v = new Batisseur(false); // feuillages

  // =============================================================== SOL
  // herbe : grandes dalles damées (variation de verts)
  for (let i = -8; i < 8; i++)
    for (let j = -4; j < 12; j++) {
      const x0 = i * 40;
      const z0 = j * 40 - 120;
      s.quad([x0, 0, z0], [x0, 0, z0 + 40], [x0 + 40, 0, z0 + 40], [x0 + 40, 0, z0], GAZON[(i * 3 + j * 7 + 40) % 4], 1);
    }
  // asphalte du court
  s.quad([-21, 0.03, -13], [-21, 0.03, 13], [21, 0.03, 13], [21, 0.03, -13], ASPHALTE);
  // zone de peinture (raquette) sous le panier
  s.boite([HOOP[0] + 1.0, 0.04, 0], [9, 0.04, 7], "#6A3F4A");
  // lignes
  const ligne = (cx: number, cz: number, w: number, d: number) => s.boite([cx, 0.07, cz], [w, 0.03, d], LIGNE);
  ligne(0, -12.2, 41.4, 0.3);
  ligne(0, 12.2, 41.4, 0.3);
  ligne(-20.6, 0, 0.3, 24.4);
  ligne(20.6, 0, 0.3, 24.4);
  ligne(0, 0, 0.3, 24.2); // médiane
  s.disque([0, 0.065, 0], 3.3, LIGNE, 36);
  s.disque([0, 0.07, 0], 3.05, ASPHALTE, 36);
  // raquette + lancer franc (est et ouest)
  for (const sx of [1, -1]) {
    const x0 = sx * 20.6;
    const x1 = sx * 11.2;
    ligne((x0 + x1) / 2, -3.5, Math.abs(x0 - x1), 0.3);
    ligne((x0 + x1) / 2, 3.5, Math.abs(x0 - x1), 0.3);
    ligne(x1, 0, 0.3, 7.3);
    s.disque([x1, 0.065, 0], 3.5, LIGNE, 24);
    s.disque([x1, 0.07, 0], 3.25, sx > 0 ? "#6A3F4A" : ASPHALTE, 24);
  }
  // arc de trois points (est)
  for (let k = 0; k < 22; k++) {
    const a = -1.25 + (2.5 * k) / 21;
    ligne(HOOP[0] - 6.6 * Math.cos(a) - 0.8, 6.6 * Math.sin(a) * 1.15, 0.5, 0.3);
  }
  // route vers le campus (portail au sud)
  s.quad([-4.2, 0.02, 13], [-4.2, 0.02, 330], [4.2, 0.02, 330], [4.2, 0.02, 13], "#5A5E6B");
  s.quad([-5.8, 0.025, 13], [-5.8, 0.025, 330], [-4.2, 0.025, 330], [-4.2, 0.025, 13], "#B8B2A3");
  s.quad([4.2, 0.025, 13], [4.2, 0.025, 330], [5.8, 0.025, 330], [5.8, 0.025, 13], "#B8B2A3");
  for (let z = 18; z < 330; z += 8) s.boite([0, 0.06, z], [0.28, 0.03, 3.4], "#E8D7A0");
  // allée en gravier depuis le portail vers le court
  s.quad([-3.3, 0.032, 11], [-3.3, 0.032, 13.2], [2.3, 0.032, 13.2], [2.3, 0.032, 11], "#7A7467");

  // =============================================================== PANIER (est)
  const [hx] = HOOP;
  b.cylindre([hx + 3.5, 0, 0], 0.26, 11.0, "#6B7380", 8);
  b.boite([hx + 2.2, H_PANIER + 0.6, 0], [2.8, 0.26, 0.26], "#6B7380");
  b.boite([hx + 1.5, H_PANIER + 0.7, 0], [0.2, 3.0, 5.0], "#F4F4F4"); // panneau
  b.boite([hx + 1.38, H_PANIER + 0.45, 0], [0.06, 1.1, 1.8], "#E56A24");
  b.boite([hx + 1.35, H_PANIER + 0.45, 0], [0.06, 0.8, 1.4], "#F4F4F4");
  b.boite([hx + 0.75, H_PANIER, 0], [1.5, 0.12, 0.12], "#E56A24"); // attache
  b.boite([hx + 3.5, 0.55, 0], [1.1, 1.1, 1.1], "#C94F3A"); // protection du poteau
  // =============================================================== POTEAUX D'ÉCLAIRAGE
  for (const [x, z] of POTEAUX) {
    b.cylindre([x, 0, z], 0.28, 13.5, "#555B68", 8);
    b.boite([x, 13.6, z + (z < 0 ? 0.9 : -0.9)], [0.3, 0.3, 2.0], "#555B68");
    f.boite([x, 13.35, z + (z < 0 ? 1.8 : -1.8)], [2.4, 0.4, 1.0], "#FFF3D2");
  }
  f.boite([hx + 2.3, 11.1, 0], [1.0, 0.4, 2.8], "#FFF3D2");
  b.boite([hx + 3.0, 11.2, 0], [1.4, 0.2, 0.2], "#555B68");

  // =============================================================== CLÔTURE (poteaux et lisses ; le grillage est dessiné à part)
  const poste = (x: number, z: number) => b.boite([x, 3.1, z], [0.22, 6.2, 0.22], "#7B828E");
  for (let x = -21; x <= 21.01; x += 4.2) {
    poste(x, -Z_FENCE);
    if (x < GATE_X0 - 0.3 || x > GATE_X1 + 0.3) poste(x, Z_FENCE);
  }
  for (let z = -12.6; z <= 12.7; z += 4.2) {
    poste(-21, z);
    poste(21, z);
  }
  b.boite([0, 6.2, -Z_FENCE], [42.4, 0.22, 0.22], "#7B828E");
  b.boite([(-21 + GATE_X0) / 2, 6.2, Z_FENCE], [21 + GATE_X0, 0.22, 0.22], "#7B828E");
  b.boite([(21 + GATE_X1) / 2, 6.2, Z_FENCE], [21 - GATE_X1, 0.22, 0.22], "#7B828E");
  b.boite([-21, 6.2, 0], [0.22, 0.22, 25.4], "#7B828E");
  b.boite([21, 6.2, 0], [0.22, 0.22, 25.4], "#7B828E");
  // montants du portail
  b.boite([GATE_X0 - 0.2, 3.3, Z_FENCE], [0.4, 6.6, 0.4], "#5F6672");
  b.boite([GATE_X1 + 0.2, 3.3, Z_FENCE], [0.4, 6.6, 0.4], "#5F6672");

  // =============================================================== BANCS ET OBJETS
  for (const x of [-12, 9]) {
    b.boite([x, 1.0, -11.2], [4.2, 0.2, 1.1], "#8A5A33");
    b.boite([x, 1.8, -11.7], [4.2, 1.0, 0.18], "#8A5A33");
    for (const dx of [-1.8, 1.8]) b.boite([x + dx, 0.5, -11.2], [0.2, 1.0, 0.9], "#3A3F4A");
  }
  // socles du mur de trophées : un muret bas en pierre, derrière
  b.boite([-19.6, 1.1, 0], [1.1, 2.2, 21], "#4F5565");
  b.boite([-19.6, 2.35, 0], [1.4, 0.3, 21.6], "#6A7183");
  void TROPHEES;

  // =============================================================== LOIN : ville de nuit (silhouettes + fenêtres)
  for (let i = 0; i < 46; i++) {
    const x = -300 + i * 13.5 + alea(i) * 6;
    const h = 14 + alea(i + 9) * 46 + (Math.abs(x) < 70 ? 10 : 0);
    const w = 9 + alea(i + 31) * 10;
    const z = -190 - alea(i + 17) * 40;
    l.boite([x, h / 2, z], [w, h, 10 + alea(i + 3) * 8], i % 3 === 0 ? "#2A3350" : i % 3 === 1 ? "#222B45" : "#323B5A");
    for (let k = 0; k < 7; k++) {
      if (alea(i * 13 + k) < 0.55) {
        const wx = x + (alea(i * 7 + k * 3) - 0.5) * (w - 2.4);
        const wy = 4 + alea(i * 5 + k * 11) * (h - 6);
        f.boite([wx, wy, z + 6.1], [1.1, 1.4, 0.3], alea(i + k) < 0.7 ? "#FFD27A" : "#BFE0FF");
      }
    }
  }
  // collines d'arbres sombres
  for (let i = 0; i < 40; i++) {
    const x = -280 + i * 14 + alea(i + 70) * 5;
    l.boule([x, 6, -95 - alea(i + 80) * 10], [10 + alea(i) * 6, 8 + alea(i + 2) * 5, 10], i % 2 ? "#1F4A2D" : "#27593A", 0);
  }

  // =============================================================== ARBRES le long de la route
  const arbre = (x: number, z: number, h: number, couleur: string) => {
    v.cylindre([x, 0, z], 0.55, h, "#6B4A2B", 6);
    v.boule([x, h + 3.2, z], [3.4, 3.6, 3.4], couleur, 0);
    v.boule([x + 0.8, h + 5.0, z - 0.4], [2.5, 2.6, 2.5], couleur === "#3E8A45" ? "#4A9A50" : "#378040", 0);
  };
  for (let z = 24; z < 300; z += 17) {
    arbre(-9.2, z, 5.2 + alea(z) * 1.5, z % 34 < 17 ? "#3E8A45" : "#357A3C");
    arbre(9.2, z + 8, 5.2 + alea(z + 4) * 1.5, z % 34 < 17 ? "#357A3C" : "#3E8A45");
  }
  // arbres autour du court
  for (let i = 0; i < 18; i++) {
    const side = i % 2 ? 1 : -1;
    const x = -60 + i * 8 + alea(i + 200) * 4;
    arbre(x, side * (22 + alea(i + 210) * 12) - (side > 0 ? 0 : 6), 5 + alea(i) * 2, "#3E8A45");
  }
  // =============================================================== CAMPUS (loin, au sud : brique claire, tour de l'horloge)
  const brique = "#B65A3E";
  const brique2 = "#C46B49";
  const campus = (cx: number, cz: number, w: number, d: number, h: number, col: string) => {
    c.boite([cx, h / 2, cz], [w, h, d], col);
    c.boite([cx, h + 0.8, cz], [w + 2, 1.6, d + 2], "#E8DCC0");
    for (let k = 0; k < Math.floor(w / 6); k++) for (let r = 0; r < Math.floor(h / 7); r++) c.boite([cx - w / 2 + 4 + k * 6, 4 + r * 7, cz - d / 2 - 0.2], [2.2, 3.4, 0.4], "#F3E3B0");
  };
  campus(0, 330, 70, 22, 26, brique);
  campus(-62, 336, 44, 20, 20, brique2);
  campus(62, 336, 44, 20, 20, brique2);
  campus(-110, 345, 38, 18, 16, brique);
  campus(110, 345, 38, 18, 16, brique);
  // tour de l'horloge
  c.boite([0, 40, 332], [12, 80, 12], brique);
  c.boite([0, 82, 332], [14, 3, 14], "#E8DCC0");
  c.cone([0, 84, 332], 10.5, 22, "#4A5560", 4, PI4());
  c.boite([0, 62, 325.7], [7, 7, 0.6], "#F4EBD2");
  // pelouse claire devant
  c.quad([-140, 0.05, 300], [-140, 0.05, 330], [140, 0.05, 330], [140, 0.05, 300], "#78B05A");
  return { sol: s.construire(), bat: b.construire(), loin: l.construire(), fenetres: f.construire(), campus: c.construire(), feuillage: v.construire() };
}
const PI4 = () => Math.PI / 4;
export type { V3 };
