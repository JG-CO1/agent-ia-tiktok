/**
 * « Le contrôle technique des excuses » (humour) — la géométrie fixe du monde (sans React) : une rue de blocs en plein jour, à sens unique (x ∈ [-3,1 ; 2,9], elle court le long de z),
 * trottoirs, immeubles pastel, arbres cubiques, et sur le trottoir de droite le POSTE DE CONTRÔLE : bureau, auvent rayé, enseigne, ordinateur cathodique, imprimante, encreur, cônes.
 * Repère : x vers la droite de l'écran, z vers la caméra principale, y vers le haut. Les avatars mesurent ~3 unités. Aucun logo, aucune marque : tout est inventé.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";
import { BARRIERE, BUREAU, ENCRE, FEU, FORM, IMPR, ORDI, PILE, TROT } from "./histoire";

export const PI = Math.PI;
export type SceneGeo = { ext: THREE.BufferGeometry; lum: THREE.BufferGeometry };
type B = { b: Batisseur; l: Batisseur };
const mk = (): B => ({ b: new Batisseur(false), l: new Batisseur(false) });
const pick = <T,>(l: T[], i: number) => l[Math.floor(alea(i * 7.31) * l.length) % l.length];

export type Panneau = { tex: string; p: V3; ry?: number; w: number; h: number; alpha?: boolean };
/** Gyrophare (sous le coin de l'auvent), enseigne du toit, écran de l'ordinateur (repère de l'ordinateur), perchoirs des oiseaux, banderole « ARTICLE 12 ». */
export const GYRO: V3 = [3.4, 4.72, 4.3];
export const ENSEIGNE = { p: [5.95, 6.98, 4.2] as V3, w: 5.6, h: 1.575 };
export const ECRAN = { y: 0.97, z: 0.645, w: 1.2, h: 0.94 };
export const PERCHOIRS: V3[] = [-2.1, -1.3, -0.2, 0.9, 1.8, 2.4].map((dx, i) => [ENSEIGNE.p[0] + dx, ENSEIGNE.p[1] + ENSEIGNE.h / 2 + 0.1, ENSEIGNE.p[2] - 0.02 * i] as V3);
export const BANDEROLE = { x: 6.55, y: 3.78, z: 0.98, w: 1.9, h: 2.08 };

const HERBE = "#74D14B";
const TROTTOIR = "#E4DCCB";
const TROTTOIR2 = "#D6CDB8";
const ASPH = "#5C6372";
const MURS = ["#FF9AA2", "#FFD36E", "#7FD1F5", "#9BE3A0", "#C7A6F2", "#FFB77A", "#F6EEDA", "#8FE0D0"];
const TOITS = ["#D9534F", "#3F6FB5", "#8A5A36", "#2FA39A", "#7A4FB5"];

// ------------------------------------------------------------------ Briques
function fenetre(b: Batisseur, x: number, y: number, z: number, w = 2.6, h = 3.2) {
  b.boite([x, y, z], [w, h, 0.16], "#FFFFFF");
  b.boite([x, y, z + 0.08], [w - 0.5, h - 0.5, 0.12], "#8ED3FF");
  b.boite([x, y, z + 0.16], [w - 0.4, 0.14, 0.06], "#FFFFFF");
  b.boite([x, y - h / 2 - 0.14, z + 0.2], [w + 0.5, 0.3, 0.5], "#E8E0D0");
}
/** Immeuble de blocs (façade vers +z à lacet 0). */
function immeuble(B: B, x: number, z: number, ry: number, w: number, d: number, h: number, mur: string, toit: string, i: number) {
  const { b } = B;
  b.dans([x, 0, z], ry, () => {
    b.boite([0, h / 2, 0], [w, h, d], mur);
    b.boite([0, 0.7, 0.04], [w + 0.3, 1.4, d + 0.1], "#BFB6A2");
    const nf = Math.max(1, Math.round((h - 2) / 5));
    const nc = Math.max(2, Math.round(w / 5.5));
    for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) {
      const wy = 4.0 + f * 5;
      if (wy + 1.8 > h - 0.5) continue;
      if (f === 0 && c === Math.floor(nc / 2)) {
        b.boite([(c - (nc - 1) / 2) * (w / nc), 2.3, d / 2 + 0.08], [2.8, 4.6, 0.16], "#FFFFFF");
        b.boite([(c - (nc - 1) / 2) * (w / nc), 2.2, d / 2 + 0.16], [2.3, 4.2, 0.12], pick(["#C0392B", "#2F6FB5", "#8A5A36", "#F39C12"], i));
        continue;
      }
      fenetre(b, (c - (nc - 1) / 2) * (w / nc), wy, d / 2 + 0.04);
    }
    b.boite([0, h + 0.4, 0], [w + 0.8, 0.8, d + 0.8], toit);
    if (i % 2) b.boite([w * 0.22, h + 1.6, -d * 0.15], [1.4, 1.8, 1.4], "#B5483A");
  });
}
function arbre(b: Batisseur, x: number, z: number, s = 1, i = 0) {
  const v = ["#4FBF48", "#43B25B", "#5CC84A"][i % 3];
  b.boite([x, 2 * s + TROT, z], [1.0 * s, 4 * s, 1.0 * s], "#8B5A2B");
  b.boite([x, 5.9 * s, z], [5.2 * s, 4.0 * s, 5.2 * s], v, [0, 0.3 + i * 0.1, 0]);
  b.boite([x, 8.2 * s, z], [3.6 * s, 3.0 * s, 3.6 * s], "#69D95A", [0, 0.5 + i * 0.1, 0]);
}
function lampadaire(B: B, x: number, z: number, h = 7) {
  B.b.cylindre([x, TROT, z], 0.2, h, "#3F4B5B", 6);
  B.b.boite([x, h + 0.3, z], [0.9, 0.3, 0.9], "#3F4B5B");
  B.l.boite([x, h + 0.9, z], [0.7, 0.8, 0.7], "#FFF3B0");
}
function cone(b: Batisseur, x: number, y: number, z: number) {
  b.boite([x, y + 0.04, z], [0.62, 0.08, 0.62], "#FF7A1A");
  b.cone([x, y + 0.08, z], 0.24, 0.86, "#FF7A1A", 8);
  b.cylindre([x, y + 0.34, z], 0.172, 0.15, "#FFFFFF", 8, 0.13);
}

// ------------------------------------------------------------------ Le poste de contrôle
function poste(B: B, pann: Panneau[]) {
  const { b, l } = B;
  const cx = (BUREAU.x0 + BUREAU.x1) / 2;
  const cz = (BUREAU.z0 + BUREAU.z1) / 2;
  const lx = BUREAU.x1 - BUREAU.x0;
  const lz = BUREAU.z1 - BUREAU.z0;
  // bureau : caisson clair, plateau de bois, bande de chantier jaune et noire, plaque
  b.boite([cx, (TROT + BUREAU.y - 0.1) / 2, cz], [lx, BUREAU.y - 0.1 - TROT, lz], "#F6EEDA");
  b.boite([cx, BUREAU.y - 0.05, cz], [lx + 0.2, 0.1, lz + 0.15], "#8A5A36");
  for (let k = 0; k < 11; k++) b.boite([BUREAU.x0 + 0.25 + k * 0.5, TROT + 0.17, BUREAU.z1 + 0.02], [0.5, 0.34, 0.04], k % 2 ? "#23262E" : "#FFD23F");
  b.boite([cx, 1.0, BUREAU.z1 + 0.02], [3.7, 0.86, 0.05], "#2F4F8F");
  pann.push({ tex: "guichet", p: [cx, 1.0, BUREAU.z1 + 0.05], w: 3.5, h: 0.74 });
  // mur du fond (seulement derrière le matériel : la rue reste visible derrière l'agent), mur de droite (pas de poteau à gauche : l'auvent est en porte-à-faux, rien ne coupe la vue sur la rue)
  b.boite([7.15, 3.2, 0.45], [3.1, 6.0, 0.3], "#F6EEDA");
  b.boite([7.15, 0.8, 0.47], [3.14, 1.2, 0.3], "#6F8FAF");
  b.boite([8.8, 3.2, 2.4], [0.3, 6.0, 4.2], "#F6EEDA");
  b.boite([8.82, 0.8, 2.4], [0.3, 1.2, 4.24], "#6F8FAF");
  // étagère de classeurs colorés au mur
  b.boite([7.5, 5.0, 0.78], [2.3, 0.1, 0.4], "#8A5A36");
  ["#E8433A", "#2F7BE8", "#3DBE6C", "#FFD23F", "#8E44AD", "#FF8A2B", "#1ABC9C"].forEach((c, k) => b.boite([6.6 + k * 0.3, 5.42, 0.78], [0.24, 0.74 - (k % 3) * 0.08, 0.34], c));
  // auvent rayé rouge et blanc, incliné vers l'avant, avec son lambrequin
  for (let k = 0; k < 10; k++) {
    const x = 3.25 + k * 0.6;
    const c = k % 2 ? "#FFFFFF" : "#E8433A";
    b.boite([x, 5.8, 2.4], [0.6, 0.12, 4.3], c, [0.188, 0, 0]);
    b.boite([x, 5.2, 4.52], [0.6, 0.38, 0.06], c);
  }
  b.cylindre([8.8, 5.3, 4.45], 0.09, 0.1, "#3F4B5B", 6);
  // enseigne sur le toit
  b.boite([ENSEIGNE.p[0] - 2.2, 6.0, 4.1], [0.16, 0.5, 0.16], "#3F4B5B");
  b.boite([ENSEIGNE.p[0] + 2.2, 6.0, 4.1], [0.16, 0.5, 0.16], "#3F4B5B");
  b.boite([ENSEIGNE.p[0], ENSEIGNE.p[1], ENSEIGNE.p[2] - 0.08], [ENSEIGNE.w + 0.24, ENSEIGNE.h + 0.24, 0.14], "#F4C20D");
  pann.push({ tex: "enseigne", p: ENSEIGNE.p, w: ENSEIGNE.w, h: ENSEIGNE.h });
  // tige du gyrophare
  b.boite([GYRO[0], GYRO[1] + 0.3, GYRO[2]], [0.1, 0.5, 0.1], "#3F4B5B");
  // ---- sur le bureau : bac des formulaires tamponnés, pile de formulaires vierges, encreur, imprimante, ordinateur cathodique, pot à crayons
  b.boite([PILE.x, BUREAU.y + 0.025, PILE.z], [1.24, 0.05, 1.58], "#3F4B5B");
  b.boite([FORM.x, BUREAU.y + 0.05, FORM.z], [FORM.w + 0.02, 0.1, FORM.h + 0.02], "#FFFFFF");
  b.boite([FORM.x, BUREAU.y + 0.03, FORM.z], [FORM.w + 0.04, 0.02, FORM.h + 0.04], "#C9CED8");
  b.boite([ENCRE[0], BUREAU.y + 0.07, ENCRE[2]], [1.2, 0.14, 0.7], "#2B2F45");
  b.boite([ENCRE[0], BUREAU.y + 0.15, ENCRE[2]], [1.06, 0.02, 0.56], "#B3261E");
  b.boite([IMPR.x, IMPR.y + 0.3, IMPR.z - 0.1], [1.3, 0.6, 0.9], "#DADFE8");
  b.boite([IMPR.x, IMPR.y + 0.63, IMPR.z - 0.1], [1.1, 0.06, 0.7], "#AEB6C4");
  b.boite([IMPR.x, IMPR.y + 0.43, IMPR.z + 0.355], [1.04, 0.07, 0.02], "#23262E");
  b.boite([IMPR.x, IMPR.y + 0.37, IMPR.z + 0.6], [1.06, 0.05, 0.52], "#AEB6C4");
  l.boite([IMPR.x + 0.5, IMPR.y + 0.5, IMPR.z + 0.36], [0.08, 0.08, 0.02], "#5CFF8A");
  b.dans([ORDI.x, ORDI.y, ORDI.z], ORDI.ry, () => {
    b.boite([0, 0.1, 0], [0.9, 0.2, 0.9], "#BEB7A4");
    b.boite([0, 0.27, 0], [0.4, 0.14, 0.4], "#BEB7A4");
    b.boite([0, ECRAN.y, -0.05], [1.5, 1.26, 1.3], "#D8D2C2");
    b.boite([0, ECRAN.y, 0.6], [1.42, 1.16, 0.06], "#BEB7A4");
    b.boite([0, ECRAN.y, 0.615], [ECRAN.w + 0.06, ECRAN.h + 0.06, 0.04], "#14171F");
    l.boite([0.56, 0.43, 0.64], [0.08, 0.05, 0.02], "#5CFF8A");
    b.boite([0.2, 0.05, 0.88], [1.1, 0.1, 0.34], "#D8D2C2");
    b.boite([0.2, 0.105, 0.88], [0.98, 0.02, 0.24], "#8A93A6");
  });
  b.cylindre([3.35, BUREAU.y, 3.72], 0.13, 0.3, "#3F4B5B", 8);
  b.boite([3.32, BUREAU.y + 0.42, 3.72], [0.05, 0.3, 0.05], "#E8433A", [0, 0, 0.2]);
  b.boite([3.4, BUREAU.y + 0.44, 3.7], [0.05, 0.34, 0.05], "#2F7BE8", [0, 0, -0.15]);
  // ---- barrière : fût sur le trottoir de gauche, fourche de repos à droite
  b.boite([BARRIERE.x, TROT + 0.9, BARRIERE.z], [0.6, 1.8, 0.6], "#F4F4F8");
  b.boite([BARRIERE.x, TROT + 0.5, BARRIERE.z], [0.64, 0.3, 0.64], "#E8392B");
  b.boite([BARRIERE.x, TROT + 1.9, BARRIERE.z], [0.7, 0.2, 0.7], "#3F4B5B");
  b.boite([3.05, TROT + 0.68, BARRIERE.z], [0.18, 1.36, 0.18], "#3F4B5B");
  // ---- feu tricolore (pied ; la tête, mobile, est dessinée dans Decor)
  b.boite([FEU.x, TROT + 0.25, FEU.z], [0.7, 0.5, 0.7], "#3F4B5B");
  b.cylindre([FEU.x, TROT, FEU.z], 0.14, 2.6, "#3F4B5B", 8);
  // ---- panneau « ZONE 30 » derrière la voiture
  b.cylindre([3.75, TROT, -1.9], 0.07, 4.1, "#AEB6C4", 6);
  b.boite([3.75, 3.85, -1.86], [1.16, 1.16, 0.06], "#F4F4F8");
  pann.push({ tex: "zone30", p: [3.75, 3.85, -1.82], w: 1.1, h: 1.1, alpha: true });
  // ---- cônes
  cone(b, 2.5, 0, 4.5);
  cone(b, -2.65, 0, 4.5);
  cone(b, 3.5, TROT, 5.7);
  cone(b, 9.6, TROT, 4.6);
  cone(b, -2.7, 0, 0.6);
}

function rue(): { geo: SceneGeo; pann: Panneau[] } {
  const B = mk();
  const { b, l } = B;
  const pann: Panneau[] = [];
  // sol : herbe, chaussée à sens unique, trottoirs
  b.boite([0, -0.5, -70], [500, 1, 500], HERBE);
  b.boite([-0.1, 0, -80], [6.0, 0.04, 260], ASPH);
  b.boite([7.95, TROT / 2, -80], [10.1, TROT, 260], TROTTOIR);
  b.boite([-6.55, TROT / 2, -80], [6.9, TROT, 260], TROTTOIR);
  b.boite([2.98, TROT / 2 + 0.005, -80], [0.16, TROT + 0.01, 260], TROTTOIR2);
  b.boite([-3.18, TROT / 2 + 0.005, -80], [0.16, TROT + 0.01, 260], TROTTOIR2);
  for (let k = -52; k <= 12; k++) {
    b.boite([7.95, TROT + 0.006, k * 4], [10.1, 0.012, 0.1], TROTTOIR2);
    b.boite([-6.55, TROT + 0.006, k * 4], [6.9, 0.012, 0.1], TROTTOIR2);
  }
  b.boite([-2.85, 0.026, -80], [0.14, 0.012, 260], "#FFFFFF");
  b.boite([2.65, 0.026, -80], [0.14, 0.012, 260], "#FFFFFF");
  b.boite([-0.1, 0.026, 3.95], [5.3, 0.012, 0.36], "#FFFFFF");
  poste(B, pann);
  // immeubles pastel des deux côtés, puis la rue se ferme au loin
  for (let k = 0; k < 11; k++) {
    const z = 22 - k * 17;
    immeuble(B, 20.5, z, -PI / 2, 15.5, 15, 11 + ((k * 3) % 4) * 2.5, pick(MURS, k + 2), pick(TOITS, k + 1), k + 3);
    immeuble(B, -17.5, z + 5, PI / 2, 15.5, 15, 12 + ((k * 5) % 4) * 2.5, pick(MURS, k + 5), pick(TOITS, k + 3), k + 20);
  }
  immeuble(B, 0, -176, 0, 46, 14, 24, "#C7A6F2", "#3F6FB5", 41);
  immeuble(B, -40, -172, 0, 30, 14, 17, "#FFD36E", "#D9534F", 42);
  immeuble(B, 40, -172, 0, 30, 14, 19, "#9BE3A0", "#8A5A36", 43);
  // arbres et lampadaires
  [-12, -30, -48, -66, -84, -102, -120].forEach((z, i) => {
    arbre(b, 11.3, z + 3, 0.9 + (i % 3) * 0.08, i);
    arbre(b, -8.6, z - 4, 0.9 + ((i + 1) % 3) * 0.08, i + 3);
  });
  arbre(b, 11.6, 8, 0.95, 2);
  arbre(b, -8.4, 12, 0.95, 4);
  for (const z of [-20, -56, -92]) {
    lampadaire(B, 9.6, z, 7);
    lampadaire(B, -5.6, z - 9, 7);
  }
  void l;
  return { geo: { ext: b.construire(), lum: l.construire() }, pann };
}

export type Monde = { scene: SceneGeo; panneaux: Panneau[] };
let cache: Monde | null = null;
export function construireMonde(): Monde {
  if (cache) return cache;
  const v = rue();
  cache = { scene: v.geo, panneaux: v.pann };
  return cache;
}
