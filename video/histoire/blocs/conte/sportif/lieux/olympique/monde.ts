/**
 * Lieu « olympique » (Barcelone 1992) — géométrie fixe, fusionnée par zones teintées. Salle de compétition GÉNÉRIQUE : aucun symbole protégé
 * (les « disques colorés » sont une rangée droite de disques pleins de teintes variées, jamais entrelacés), aucune inscription sur les maillots ni les panneaux.
 *   Repère : parquet centré sur l'origine, long axe = x (±21), largeur = z (±11,2), +y = haut. Un adulte (échelle 1) mesure ≈ 2,9.
 *   Paniers aux deux extrémités (anneau en x = ±20,3, y = 4,6). Gradins sur les 4 côtés (spectateurs en blocs), banc et tunnel côté z < 0 (sortie des joueurs),
 *   toit sombre avec rampes de lumière, drapeaux UNIS suspendus, bandeau de disques colorés sur le mur est, tableau d'affichage cubique suspendu au centre (faces dynamiques dans Decor.tsx).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

export const HX = 21; // demi-longueur du parquet
export const HZ = 11.2; // demi-largeur
export const RIM: V3 = [20.3, 4.6, 0]; // anneau du panier est (x > 0)
export const R_ANNEAU = 0.9;
export const Y_TOIT = 34;
export const SCORE_Y = 15.5; // centre du tableau d'affichage
export const SCORE_H = 6.4;
export const SCORE_L = 14;

export const C = {
  marine: "#1F3F8F",
  marineS: "#14275A",
  nuit: "#0E1636",
  or: "#E5B53A",
  orS: "#B8862A",
  parquetA: "#D9A15C",
  parquetB: "#CE9650",
  blanc: "#F2F2F2",
  peinture: "#2B50A8",
  beton: "#2B3358",
  bleu: "#2C3E94",
  rouge: "#C94B3A",
  ocre: "#E8B93A",
};
const PALETTE_DRAPEAUX = ["#C8342E", "#2A56B5", "#F0C531", "#2E9A5A", "#F4F4F4", "#E8782C", "#1FA3A8", "#7A3FA8", "#D8467F"];
const PEAUX = ["#8A5A3C", "#C98F63", "#F0C4A0", "#6B4430", "#E6B48C", "#A06A45", "#F2CBA8"];
const HAUTS = ["#C94B3A", "#2C3E94", "#E8B93A", "#F2F2F2", "#1F7A8C", "#8C2A6E", "#3E9A63", "#D8467F", "#1F3F8F", "#E8782C"];

export type ZonesOlympique = {
  salle: THREE.BufferGeometry;
  parquet: THREE.BufferGeometry;
  foule: THREE.BufferGeometry;
  drapeaux: THREE.BufferGeometry;
  lampes: THREE.BufferGeometry;
  paniers: THREE.BufferGeometry;
  banc: THREE.BufferGeometry;
  podium: THREE.BufferGeometry;
  tapis: THREE.BufferGeometry;
  tableau: THREE.BufferGeometry;
  medaille: THREE.BufferGeometry;
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

const cyl24 = new THREE.CylinderGeometry(1, 1, 1, 28).toNonIndexed();
/** Disque plein (cylindre court) d'axe horizontal : `axe` = direction de la normale. */
function disque(b: Batisseur, p: V3, r: number, ep: number, c: string, axe: "x" | "z" | "y", lum = 1) {
  const q = new THREE.Quaternion();
  if (axe === "x") q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
  if (axe === "z") q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(r, ep, r));
  b.geo(cyl24, c, m, lum);
}

/** Anneau du panier + filet + panneau + potence, pour un panier à l'extrémité `s` (+1 : est, -1 : ouest). */
function panier(b: Batisseur, s: 1 | -1) {
  const xr = s * RIM[0];
  // panneau blanc (cadre marine, aucune inscription)
  bx(b, s * 21.35 - 0.1, s * 21.35 + 0.1, 4.7, 7.7, -2.3, 2.3, "#EEF0F4");
  bx(b, s * 21.2 - 0.04, s * 21.2 + 0.04, 4.9, 5.3, -0.9, 0.9, "#D6552A");
  bx(b, s * 21.45 - 0.05, s * 21.45 + 0.05, 4.65, 7.75, -2.4, -2.3, C.marine);
  bx(b, s * 21.45 - 0.05, s * 21.45 + 0.05, 4.65, 7.75, 2.3, 2.4, C.marine);
  // potence et poteau matelassé
  bx(b, s * 23.4, s * 24.6, 0, 3.6, -0.5, 0.5, C.marineS);
  bx(b, s * 21.4, s * 24.4, 3.4, 4.2, -0.25, 0.25, "#3A4670");
  bx(b, s * 24.3, s * 24.7, 3.4, 7.0, -0.25, 0.25, "#3A4670");
  // anneau : douze segments orange
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.boite([xr + Math.cos(a) * R_ANNEAU, RIM[1], Math.sin(a) * R_ANNEAU], [0.32, 0.12, 0.32], "#E8601C", [0, -a, 0], 1.1);
  }
  bx(b, s * 21.35 - 0.7, s * 21.35, RIM[1] - 0.06, RIM[1] + 0.06, -0.12, 0.12, "#E8601C");
  // filet : quatre étages de brins courts, de plus en plus étroits
  for (let k = 0; k < 4; k++) {
    const r = R_ANNEAU * (1 - 0.1 * (k + 1));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + k * 0.31;
      b.boite([xr + Math.cos(a) * r, RIM[1] - 0.28 - k * 0.27, Math.sin(a) * r], [0.06, 0.3, 0.06], "#F4F4F4", undefined, 1.15);
    }
  }
}

export function construireOlympique(): ZonesOlympique {
  const s = new Batisseur(true);
  const pq = new Batisseur(true);
  const fo = new Batisseur(true);
  const dr = new Batisseur(true);
  const la = new Batisseur(true);
  const pa = new Batisseur(true);
  const ba = new Batisseur(true);
  const po = new Batisseur(true);
  const ta = new Batisseur(true);
  const tb = new Batisseur(true);
  const me = new Batisseur(true);

  // ---------- Sol de la salle (béton sombre) et parquet
  bx(s, -56, 56, -0.6, -0.02, -42, 42, C.beton);
  bx(s, -HX - 3.4, HX + 3.4, -0.1, 0, -HZ - 3.2, HZ + 3.2, "#1B2A66"); // aire de dégagement marine
  for (let j = 0; j < 19; j++) {
    const z0 = -HZ + (j * 2 * HZ) / 19;
    const z1 = z0 + (2 * HZ) / 19 - 0.03;
    pq.quad([-HX, 0.01, z0], [-HX, 0.01, z1], [HX, 0.01, z1], [HX, 0.01, z0], j % 2 ? C.parquetA : C.parquetB, 1);
  }
  // peintures (raquettes) et cercle central : marine, sans inscription
  for (const sg of [-1, 1]) {
    pq.quad([sg * HX, 0.02, -3.7], [sg * HX, 0.02, 3.7], [sg * 14.4, 0.02, 3.7], [sg * 14.4, 0.02, -3.7], C.peinture, 1);
    pq.disque([sg * 14.4, 0.02, 0], 3.7, C.peinture, 30);
    pq.disque([sg * 14.4, 0.025, 0], 2.9, C.parquetA, 30);
    // arc à trois points : segments blancs
    for (let i = 0; i <= 26; i++) {
      const a = -1.35 + (i / 26) * 2.7;
      pq.boite([sg * 20.3 - sg * Math.cos(a) * 12.4, 0.03, Math.sin(a) * 12.4], [0.55, 0.02, 0.14], C.blanc, [0, sg > 0 ? a : -a, 0]);
    }
  }
  pq.disque([0, 0.02, 0], 3.7, C.peinture, 36);
  pq.disque([0, 0.025, 0], 3.4, C.parquetB, 36);
  bx(pq, -0.07, 0.07, 0.02, 0.04, -HZ, HZ, C.blanc);
  for (const z of [-HZ, HZ - 0.14]) bx(pq, -HX, HX, 0.02, 0.04, z, z + 0.14, C.blanc);
  for (const x of [-HX, HX - 0.14]) bx(pq, x, x + 0.14, 0.02, 0.04, -HZ, HZ, C.blanc);

  // ---------- Paniers
  panier(pa, 1);
  panier(pa, -1);

  // ---------- Panneaux publicitaires UNIS autour du parquet (aucune inscription)
  const PANN = ["#C94B3A", "#2C3E94", "#E8B93A", "#1F7A8C", "#F2F2F2", "#8C2A6E"];
  for (let i = 0; i < 16; i++) {
    const x = -HX - 1.5 + i * 2.9;
    bx(s, x, x + 2.8, 0, 1.0, HZ + 3.2, HZ + 3.5, PANN[i % PANN.length]);
    bx(s, x, x + 2.8, 0, 1.0, -HZ - 3.5, -HZ - 3.2, PANN[(i + 2) % PANN.length]);
  }
  for (let i = 0; i < 8; i++) {
    const z = -HZ + i * 2.9;
    bx(s, HX + 3.2, HX + 3.5, 0, 1.0, z, z + 2.8, PANN[(i + 1) % PANN.length]);
    bx(s, -HX - 3.5, -HX - 3.2, 0, 1.0, z, z + 2.8, PANN[(i + 3) % PANN.length]);
  }

  // ---------- Gradins : côtés longs (z > 0 et z < 0) et extrémités
  const RANGS = 14;
  const PROF = 1.7;
  const HM = 1.1;
  const seatCol = (r: number) => (r % 5 < 2 ? C.bleu : r % 5 < 4 ? C.rouge : C.ocre);
  const tunnel = (x: number, r: number) => x > -10 && x < -5.6 && r < 3;
  for (const sg of [1, -1]) {
    for (let r = 0; r < RANGS; r++) {
      const z0 = sg > 0 ? 14.2 + r * PROF : -(14.2 + (r + 1) * PROF);
      const top = HM * (r + 1);
      // en deux morceaux autour du tunnel (z < 0, rangées 0 à 2)
      if (sg < 0 && r < 3) {
        bx(s, -50, -10, 0, top, z0, z0 + PROF, seatCol(r));
        bx(s, -5.6, 50, 0, top, z0, z0 + PROF, seatCol(r));
      } else bx(s, -50, 50, 0, top, z0, z0 + PROF, seatCol(r));
      bx(s, -50, 50, top - 0.04, top, z0 + 0.2, z0 + PROF - 0.2, "#202A55", 1.05);
    }
    // contremarches claires (lisibilité des rangs)
    for (let r = 0; r < RANGS; r++) {
      const zf = sg > 0 ? 14.2 + r * PROF : -(14.2 + r * PROF);
      bx(s, -50, 50, HM * r, HM * r + 0.1, sg > 0 ? zf - 0.02 : zf - 0.1, sg > 0 ? zf + 0.1 : zf + 0.02, "#EEE6C8", 0.95);
    }
  }
  for (const sg of [1, -1]) {
    for (let r = 0; r < RANGS - 2; r++) {
      const x0 = sg > 0 ? 26 + r * PROF : -(26 + (r + 1) * PROF);
      bx(s, x0, x0 + PROF, 0, HM * (r + 1), -13.6, 13.6, seatCol(r));
      bx(s, x0 + 0.2, x0 + PROF - 0.2, HM * (r + 1) - 0.04, HM * (r + 1), -13.6, 13.6, "#202A55", 1.05);
    }
  }
  // murs de fond et toit
  bx(s, -53, 53, 0, Y_TOIT, 39, 40.2, "#16204A");
  bx(s, -53, 53, 0, Y_TOIT, -40.2, -39, "#16204A");
  bx(s, 52, 53.2, 0, Y_TOIT, -40, 40, "#18244F");
  bx(s, -53.2, -52, 0, Y_TOIT, -40, 40, "#18244F");
  bx(s, -54, 54, Y_TOIT, Y_TOIT + 1.2, -41, 41, "#0A1030");
  for (const z of [-30, -15, 0, 15, 30]) bx(s, -52, 52, Y_TOIT - 1.4, Y_TOIT, z - 0.5, z + 0.5, "#232C5C");
  for (const x of [-42, -21, 0, 21, 42]) bx(s, x - 0.5, x + 0.5, Y_TOIT - 1.4, Y_TOIT, -39, 39, "#232C5C");
  // bandes décoratives sur les murs (cadre clair sous le toit)
  bx(s, -52, 52, Y_TOIT - 3.0, Y_TOIT - 2.6, 38.8, 39, C.or);
  bx(s, -52, 52, Y_TOIT - 3.0, Y_TOIT - 2.6, -39, -38.8, C.or);

  // ---------- Tunnel des joueurs (z < 0, x ∈ [-10, -5,6]) : niche sombre sous les gradins
  bx(ba, -10, -5.6, 0, 6, -19.4, -19.2, "#04060F");
  bx(ba, -10.2, -9.9, 0, 6.2, -19.4, -14.2, C.marineS);
  bx(ba, -5.7, -5.4, 0, 6.2, -19.4, -14.2, C.marineS);
  bx(ba, -10.2, -5.4, 6.0, 6.5, -19.4, -14.2, C.marineS);
  bx(ba, -10, -5.6, -0.0, 0.02, -19.4, -14.2, "#0B1030");
  // ---------- Banc de touche : longue banquette basse + rangée de dossiers, côté z < 0
  bx(ba, -4.0, 14, 0, 0.95, -13.4, -12.2, "#2A3470");
  bx(ba, -4.0, 14, 0.95, 1.1, -13.4, -12.2, "#C9CFE8");
  bx(ba, -4.0, 14, 0.95, 2.1, -13.55, -13.35, "#2A3470");
  for (let i = 0; i < 12; i++) bx(ba, -3.4 + i * 1.2, -2.5 + i * 1.2, 1.1, 1.3, -13.3, -12.3, i % 2 ? "#1F3F8F" : "#2C4FA8");
  bx(ba, -14, -6.2, 0, 0.4, -12.8, -11.8, "#2A3470"); // table de marque basse (sans inscription)
  bx(ba, -14, -6.2, 0.4, 0.5, -12.9, -11.7, "#C9CFE8");

  // ---------- Foule : corps et têtes en blocs
  let n = 0;
  const spect = (x: number, y: number, z: number) => {
    const k = alea(n * 7 + Math.round(x * 3) + Math.round(z * 5));
    n++;
    if (k < 0.1) return; // places vides
    fo.boite([x, y + 0.55, z], [0.95, 1.1, 0.55], HAUTS[Math.floor(alea(n * 3.1) * HAUTS.length)], undefined, 0.95 + alea(n) * 0.15);
    fo.boite([x, y + 1.38, z], [0.56, 0.56, 0.56], PEAUX[Math.floor(alea(n * 1.7) * PEAUX.length)], undefined, 0.95 + alea(n * 2) * 0.1);
    if (alea(n * 9.1) < 0.3) fo.boite([x, y + 1.62, z], [0.6, 0.18, 0.6], ["#17120F", "#3A2A20", "#B8862A", "#F2F2F2"][Math.floor(alea(n * 4.4) * 4)]);
    // bras levés : quelques supporters
    if (alea(n * 5.3) < 0.18) fo.boite([x + 0.55, y + 1.3, z], [0.2, 0.9, 0.2], PEAUX[Math.floor(alea(n * 6.1) * PEAUX.length)]);
  };
  for (const sg of [1, -1]) {
    for (let r = 0; r < RANGS; r++) {
      const zc = sg > 0 ? 14.2 + r * PROF + PROF / 2 : -(14.2 + r * PROF + PROF / 2);
      for (let x = -47; x <= 47; x += 1.55) if (!(sg < 0 && tunnel(x, r))) spect(x + (r % 2) * 0.7, HM * (r + 1), zc);
    }
  }
  for (const sg of [1, -1]) {
    for (let r = 0; r < RANGS - 2; r++) {
      const xc = sg > 0 ? 26 + r * PROF + PROF / 2 : -(26 + r * PROF + PROF / 2);
      for (let z = -12.6; z <= 12.6; z += 1.55) spect(xc, HM * (r + 1), z + (r % 2) * 0.7);
    }
  }

  // ---------- Drapeaux UNIS suspendus au toit (aucun motif, aucun emblème)
  for (let i = 0; i < 14; i++) {
    const x = -45.5 + i * 7;
    for (const sg of [1, -1]) {
      const c = PALETTE_DRAPEAUX[(i * 2 + (sg > 0 ? 0 : 3)) % PALETTE_DRAPEAUX.length];
      bx(dr, x - 1.5, x + 1.5, 17.5, 26.5, sg * 38.6 - 0.1, sg * 38.6 + 0.1, c, 1.05);
      bx(dr, x - 1.6, x + 1.6, 26.5, 26.8, sg * 38.6 - 0.15, sg * 38.6 + 0.15, "#8D93A8");
    }
  }
  for (let i = 0; i < 9; i++) {
    const z = -28 + i * 7;
    for (const sg of [1, -1]) {
      const c = PALETTE_DRAPEAUX[(i * 3 + (sg > 0 ? 1 : 5)) % PALETTE_DRAPEAUX.length];
      bx(dr, sg * 51.6 - 0.1, sg * 51.6 + 0.1, 17.5, 26.5, z - 1.5, z + 1.5, c, 1.05);
      bx(dr, sg * 51.6 - 0.15, sg * 51.6 + 0.15, 26.5, 26.8, z - 1.6, z + 1.6, "#8D93A8");
    }
  }
  // bandeau de disques colorés (mur est) : rangée DROITE de disques pleins, teintes variées, rien d'entrelacé
  bx(dr, 51.5, 51.8, 9.2, 15.8, -22, 22, "#F3EFE2");
  bx(dr, 51.4, 51.6, 9.0, 9.3, -22.2, 22.2, C.or);
  bx(dr, 51.4, 51.6, 15.7, 16.0, -22.2, 22.2, C.or);
  const DISQUES = ["#1FA3A8", "#E8782C", "#7A3FA8", "#D8467F", "#8CC63F", "#3E8EDE"];
  DISQUES.forEach((c, i) => disque(dr, [51.4, 12.5, -16.5 + i * 6.6], 2.3, 0.18, c, "x"));
  // même bandeau sur le mur ouest
  bx(dr, -51.8, -51.5, 9.2, 15.8, -22, 22, "#F3EFE2");
  bx(dr, -51.6, -51.4, 9.0, 9.3, -22.2, 22.2, C.or);
  bx(dr, -51.6, -51.4, 15.7, 16.0, -22.2, 22.2, C.or);
  DISQUES.slice().reverse().forEach((c, i) => disque(dr, [-51.4, 12.5, -16.5 + i * 6.6], 2.3, 0.18, c, "x"));

  // ---------- Rampes de lumière (panneaux émissifs sous le toit)
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 9; i++) {
      bx(la, -40 + i * 10 - 2.2, -40 + i * 10 + 2.2, Y_TOIT - 2.1, Y_TOIT - 1.8, -27 + r * 18 - 0.5, -27 + r * 18 + 0.5, "#FFF4DC", 1.9);
    }
  }

  // ---------- Tableau d'affichage cubique suspendu au centre (boîtier et câbles ; les faces sont dynamiques)
  const h2 = SCORE_L / 2;
  bx(tb, -h2, h2, SCORE_Y - SCORE_H / 2, SCORE_Y + SCORE_H / 2, -h2, h2, "#0C1230");
  bx(tb, -h2 - 0.15, h2 + 0.15, SCORE_Y + SCORE_H / 2, SCORE_Y + SCORE_H / 2 + 0.35, -h2 - 0.15, h2 + 0.15, C.or);
  bx(tb, -h2 - 0.15, h2 + 0.15, SCORE_Y - SCORE_H / 2 - 0.35, SCORE_Y - SCORE_H / 2, -h2 - 0.15, h2 + 0.15, C.or);
  for (const [cx, cz] of [[-h2 + 0.4, -h2 + 0.4], [h2 - 0.4, -h2 + 0.4], [-h2 + 0.4, h2 - 0.4], [h2 - 0.4, h2 - 0.4]]) bx(tb, cx - 0.08, cx + 0.08, SCORE_Y + SCORE_H / 2, Y_TOIT, cz - 0.08, cz + 0.08, "#59607E");
  bx(tb, -h2 + 2, h2 - 2, SCORE_Y - SCORE_H / 2 - 1.6, SCORE_Y - SCORE_H / 2, -h2 + 2, h2 - 2, "#171E44");

  // ---------- Tapis d'honneur au centre : disque marine et couronne dorée
  ta.disque([0, 0.04, 0], 8.2, "#20336E", 40);
  ta.disque([0, 0.05, 0], 7.8, "#2A4388", 40);
  ta.disque([0, 0.055, 0], 7.1, "#20336E", 40);

  // ---------- Podium : trois marches dorées (centre plus haute) ; origine au sol, centré en x = 0, z = 0
  bx(po, -2.1, 2.1, 0, 3.2, -2.1, 2.1, "#E5B53A");
  bx(po, -2.1, 2.1, 3.2, 3.32, -2.1, 2.1, "#F3D77A", 1.08);
  bx(po, -6.5, -2.1, 0, 2.4, -2.1, 2.1, "#F0CC63");
  bx(po, -6.5, -2.1, 2.4, 2.5, -2.1, 2.1, "#F8E3A0", 1.08);
  bx(po, 2.1, 6.5, 0, 1.8, -2.1, 2.1, "#C9962F");
  bx(po, 2.1, 6.5, 1.8, 1.9, -2.1, 2.1, "#E5B53A", 1.08);
  for (const [x0, x1, h] of [[-6.5, -2.1, 2.4], [-2.1, 2.1, 3.2], [2.1, 6.5, 1.8]] as Array<[number, number, number]>) {
    bx(po, x0 + 0.1, x1 - 0.1, h * 0.35, h * 0.42, 2.1, 2.16, "#FFF1BF", 1.15); // liseré clair sur la face avant (sans chiffre)
  }

  // ---------- Médaille : disque doré, anneau, ruban marine et blanc (axe z : la face regarde +z)
  disque(me, [0, 0, 0], 1.0, 0.16, "#E8BC3E", "z", 1.1);
  disque(me, [0, 0, 0.1], 0.82, 0.05, "#F7D868", "z", 1.15);
  me.cylindre([0, 1.0, -0.02], 0.2, 0.3, "#C99A2E", 10);
  bx(me, -0.5, 0.5, 1.3, 2.2, -0.04, 0.04, C.marine);
  bx(me, -0.12, 0.12, 1.3, 2.2, -0.05, 0.05, "#F2F2F2");
  void ta;
  return {
    salle: s.construire(),
    parquet: pq.construire(),
    foule: fo.construire(),
    drapeaux: dr.construire(),
    lampes: la.construire(),
    paniers: pa.construire(),
    banc: ba.construire(),
    podium: po.construire(),
    tapis: ta.construire(),
    tableau: tb.construire(),
    medaille: me.construire(),
  };
}
