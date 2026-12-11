/**
 * Lieu « draft » (vidéo LeBron) — géométrie fixe, fusionnée par zones teintées. Aucun logo, aucune inscription, aucune marque.
 * Grande salle noire : scène à liseré blanc lumineux, marches au centre, pupitre générique, mur du fond noir (l'écran géant est dessiné par Decor.tsx),
 * piliers lumineux, portique de projecteurs, tables rondes nappées de blanc et public en silhouettes sombres, chaises de la table de LeBron.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "../../outils-b/pure";
import { ANGLES_PLACES, ECRAN, H_CHAISE, H_SCENE, MARCHES_Z, PUPITRE, TABLE_LBJ } from "./histoire";

export type ZonesDraft = { salle: THREE.BufferGeometry; lum: THREE.BufferGeometry; public: THREE.BufferGeometry };

const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#E6B98F", "#A8734C", "#5E3E2A"];
const HAUTS = ["#22252E", "#2C2F3A", "#1A1C22", "#3A3440", "#2A3340", "#4A4A52"];

/** Tables du public (hors table de LeBron). */
export const TABLES: V3[] = (() => {
  const t: V3[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const p: V3 = [-12 + c * 6 + (r % 2) * 2.2, 0, 3.0 + r * 6.2];
    if (Math.hypot(p[0] - TABLE_LBJ[0], p[2] - TABLE_LBJ[2]) < 4.5) continue;
    if (Math.abs(p[0]) < 2.4 && p[2] < 8) continue;
    t.push(p);
  }
  return t;
})();

export function construireDraft(): ZonesDraft {
  const S = new Batisseur(true);
  const L = new Batisseur(false);
  const P = new Batisseur(false);
  const s = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string, r?: V3) => S.boite([x, y, z], [sx, sy, sz], c, r);
  const l = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => L.boite([x, y, z], [sx, sy, sz], c);

  // sol : moquette sombre, allée centrale un peu plus claire
  s(0, -0.05, 6, 90, 0.1, 70, "#121318");
  s(0.6, 0.0, 1.0, 2.6, 0.02, 11, "#1E2028");
  // scène : plateau noir, liseré blanc lumineux sur l'avant, marches au centre
  s(0, H_SCENE / 2, -10, 30, H_SCENE, 10, "#15161C");
  l(0, H_SCENE - 0.06, -4.98, 30, 0.08, 0.06, "#F4F7FF");
  l(0, 0.12, -4.98, 30, 0.05, 0.06, "#8FA4D8");
  for (let k = 0; k < 3; k++) {
    // marche k : dessus à (k+1)·H/3, nez à z = MARCHES_Z + 0,1 − 0,5·k, jusqu'au bord de la scène
    const zf = MARCHES_Z + 0.1 - k * 0.5;
    const h = (H_SCENE * (k + 1)) / 3;
    s(0.6, h / 2, (zf - 5.02) / 2, 3.4, h, zf + 5.02, "#1C1D24");
    l(0.6, h + 0.01, zf - 0.03, 3.4, 0.03, 0.05, "#C9D4F2");
  }
  // mur du fond (noir) et cadre de l'écran
  s(0, 12, -16.2, 60, 24, 0.4, "#08090C");
  s(ECRAN.c[0], ECRAN.c[1], ECRAN.c[2] - 0.15, ECRAN.l + 0.8, ECRAN.h + 0.8, 0.2, "#1A1B22");
  // pupitre générique (bois sombre, aucun logo), petite lampe
  s(PUPITRE[0], H_SCENE + 0.62, PUPITRE[2], 1.2, 1.24, 0.7, "#2A2018");
  s(PUPITRE[0], H_SCENE + 1.28, PUPITRE[2] + 0.05, 1.3, 0.08, 0.86, "#3A2C20", [0.18, 0, 0]);
  l(PUPITRE[0], H_SCENE + 0.62, PUPITRE[2] + 0.36, 0.9, 0.04, 0.02, "#F4F7FF");
  // piliers lumineux de part et d'autre de l'écran, et le long des murs
  for (const x of [-15.5, 15.5]) {
    s(x, 7, -15.6, 1.4, 14, 1.0, "#101116");
    l(x, 7, -15.05, 0.3, 13.2, 0.06, "#E8EEFF");
  }
  for (let i = 0; i < 6; i++) for (const x of [-26, 26]) l(x, 5.5, -8 + i * 7, 0.08, 9, 0.5, "#3A4C88");
  for (const x of [-26.3, 26.3]) s(x, 10, 6, 0.4, 20, 60, "#0B0C10");
  // portique de projecteurs
  for (const z of [-3, 8]) s(0, 15.2, z, 44, 0.5, 0.5, "#2A2C34");
  for (let i = 0; i < 8; i++) for (const z of [-3, 8]) s(-17.5 + i * 5, 14.6, z, 0.7, 0.8, 0.7, "#1C1D22");
  // tables rondes (nappes blanches) et chaises de la table de LeBron
  const table = (B: Batisseur, p: V3) => {
    B.cylindre([p[0], 0, p[2]], 1.45, 1.12, "#D8DAE2", 18);
    B.cylindre([p[0], 1.12, p[2]], 1.5, 0.05, "#EEF0F6", 18);
  };
  table(S, TABLE_LBJ);
  l(TABLE_LBJ[0], 1.2, TABLE_LBJ[2], 0.25, 0.25, 0.25, "#FFE6A8");
  for (const a of ANGLES_PLACES) {
    const x = TABLE_LBJ[0] + Math.sin(a) * 2.1;
    const z = TABLE_LBJ[2] + Math.cos(a) * 2.1;
    const ry = Math.atan2(-x, -9 - z);
    S.dans([x, 0, z], ry, () => {
      // repère local : +z vers la scène (là où il regarde) ; assise un peu en avant des hanches, dossier derrière
      S.boite([0, H_CHAISE - 0.06, 0.2], [0.9, 0.12, 0.9], "#2A2C34");
      for (const [dx, dz] of [[-0.38, -0.2], [0.38, -0.2], [-0.38, 0.58], [0.38, 0.58]]) S.boite([dx, (H_CHAISE - 0.1) / 2, dz], [0.08, H_CHAISE - 0.1, 0.08], "#2A2C34");
      S.boite([0, H_CHAISE + 0.55, -0.3], [0.9, 1.1, 0.1], "#2A2C34");
    });
  }
  // public : tables et convives assis (silhouettes sombres, aucun détail)
  let id = 0;
  for (const p of TABLES) {
    table(P, p);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + alea(id + 3) * 0.4;
      const x = p[0] + Math.sin(a) * 2.05;
      const z = p[2] + Math.cos(a) * 2.05;
      id++;
      if (alea(id * 7) < 0.12) continue;
      const ry = Math.atan2(-x * 0.2, -9 - z);
      P.boite([x, 1.35, z], [0.95, 1.4, 0.7], HAUTS[Math.floor(alea(id + 11) * HAUTS.length)], [0, ry, 0]);
      P.boite([x, 2.35, z], [0.62, 0.62, 0.62], PEAUX[Math.floor(alea(id + 17) * PEAUX.length)], [0, ry, 0]);
      P.boite([x, 2.7, z], [0.66, 0.16, 0.66], "#17120F", [0, ry, 0]);
      P.boite([x, 0.5, z], [0.8, 1.0, 0.8], "#1A1B20", [0, ry, 0]);
    }
  }
  // gradins du fond (public lointain, en silhouettes)
  for (let r = 0; r < 6; r++) {
    const z = 30 + r * 1.8;
    const y = 0.6 + r * 1.0;
    s(0, y / 2, z, 52, y, 1.8, "#14151A");
    for (let i = 0; i < 40; i++) {
      id++;
      if (alea(id * 3) < 0.2) continue;
      const x = -24 + i * 1.2 + (alea(id) - 0.5) * 0.3;
      P.boite([x, y + 0.9, z], [0.9, 1.6, 0.6], HAUTS[Math.floor(alea(id + 5) * HAUTS.length)]);
      P.boite([x, y + 2.0, z], [0.6, 0.6, 0.6], PEAUX[Math.floor(alea(id + 9) * PEAUX.length)]);
    }
  }
  return { salle: S.construire(), lum: L.construire(), public: P.construire() };
}
