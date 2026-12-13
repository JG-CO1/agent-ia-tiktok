/**
 * Lieu « reconquete » (vidéo Messi, scène 5, mots 0 → 107) — géométries (module SANS React), toutes génériques, sans aucune inscription :
 *   - « mara » : grand stade ovale de nuit (Maracanã 2021, style générique : deux anneaux, toit en anneau blanc), collines au loin, ville ;
 *   - « vide » : le grand stade bleu / grenat du lieu « barcelone » (même géométrie, `STYLE_BARCA`), vide, en plein jour ;
 *   - « vest » : un vestiaire (bancs, casiers en bois, carrelage), un casier qu'on vide ;
 *   - « paris » : terrain d'entraînement sur une hauteur, toits de zinc, immeubles crème, une tour métallique stylisée en blocs au loin ;
 *   - « wem » : stade de nuit aux sièges rouges, grande arche blanche au-dessus (Wembley, forme générique).
 * Le terrain (PX × PZ), les cages et la construction des stades viennent de `../barcelone/stade` (même agent, même univers).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "../barcelone/outils";
import { bx, cages, coins, terrain, type StyleStade } from "../barcelone/stade";
import { PX, PZ } from "../barcelone/monde";

const PI = Math.PI;
export { PX, PZ };

// ====================================================================== STADES
export const STYLE_MARA: StyleStade = {
  ea: PX + 16,
  eb: PZ + 16,
  nseg: 96,
  niveaux: [
    { d0: 0, d1: 24, h0: 1.8, h1: 14, siege: "#2E6DB4", siege2: "#E8C33A", front: "#E4E6EA" },
    { d0: 25, d1: 50, h0: 17, h1: 36, siege: "#E8C33A", siege2: "#2E6DB4", front: "#D8DBE0" },
  ],
  coque: "#C9CDD4",
  toit: { d0: 30, d1: 60, h: 44, dessus: "#F2F4F7", dessous: "#C9CED8", poutres: "#E6E9EE" },
  abords: "#3B8A3A",
  led: ["#2E8B4E", "#E8C33A", "#2E6DB4", "#F2F2F2"],
  coursive: "#F4F4F0",
};
export const STYLE_WEM: StyleStade = {
  ea: PX + 12,
  eb: PZ + 12,
  nseg: 96,
  niveaux: [
    { d0: 0, d1: 20, h0: 1.6, h1: 12, siege: "#B3262E", siege2: "#A0212A", front: "#22252F" },
    { d0: 21, d1: 36, h0: 15, h1: 25, siege: "#A0212A", siege2: "#B3262E", front: "#1C1F28" },
    { d0: 37, d1: 56, h0: 28, h1: 41, siege: "#B3262E", siege2: "#A0212A", front: "#1C1F28" },
  ],
  coque: "#2A2E3A",
  toit: { d0: 38, d1: 66, h: 49, dessus: "#D9DDE4", dessous: "#2A2E38", poutres: "#5A6070" },
  abords: "#3E7E38",
  led: ["#2B5FB4", "#86C3EC", "#F2F2F2", "#2B5FB4"],
  coursive: "#F2F2F2",
};

export type ZonesPelouse = { sol: THREE.BufferGeometry; lignes: THREE.BufferGeometry; cages: THREE.BufferGeometry };
/** Pelouse rayée + lignes + cages + drapeaux de coin + bancs de touche. */
export function construirePelouse(verts: [string, string, string], drapeau: string, banc: string): ZonesPelouse {
  const sol = new Batisseur(false);
  const li = new Batisseur(false);
  const st = new Batisseur(false);
  terrain(sol, li, PX, PZ, verts, 8, 8);
  cages(st, PX);
  coins(st, PX, PZ, drapeau);
  for (const x of [-14, 14]) {
    st.boite([x, 0.6, -PZ - 7.2], [10, 1.2, 1.2], "#2A2E3A");
    st.boite([x, 3.4, -PZ - 7.4], [10.6, 0.2, 3.2], "#BFC8D6");
    st.boite([x, 1.9, -PZ - 8.9], [10.6, 3.8, 0.2], banc);
  }
  // tunnel des joueurs (côté −z, au centre)
  bx(st, -4, 4, 0, 4.2, -PZ - 12, -PZ - 9, "#1A1D26");
  bx(st, -3, 3, 0, 3.4, -PZ - 9.05, -PZ - 9.0, "#07080C");
  return { sol: sol.construire(), lignes: li.construire(), cages: st.construire() };
}

/** Ville et collines autour du stade de nuit (blocs sombres, fenêtres allumées, reliefs). */
export function construireVilleNuit(rayon: number, collines: boolean, jour = false): THREE.BufferGeometry {
  const vi = new Batisseur(false);
  for (let k = 0; k < 110; k++) {
    const u = (k / 110) * 2 * PI;
    const r = rayon + alea(k * 3.3) * 150;
    const x = Math.cos(u) * r * 1.2;
    const z = Math.sin(u) * r;
    const h = 8 + alea(k * 1.7) * 26;
    vi.dans([x, 0, z], -u, () => {
      vi.boite([0, h / 2, 0], [14 + alea(k) * 14, h, 12], jour ? ["#E8E0D0", "#D8D2C4", "#C9C2B4", "#EDE6D8"][k % 4] : "#141827");
      if (jour) vi.boite([0, h + 0.6, 0], [14 + alea(k) * 14 - 1, 1.2, 11], "#B8603E");
      else for (let f = 0; f < 6; f++) if (alea(k * 7 + f) > 0.45) vi.boite([(alea(k * 11 + f) - 0.5) * 12, 2 + alea(k * 13 + f) * (h - 3), 6.1], [1.2, 1.0, 0.1], "#FFD58A", undefined, 1.6);
    });
  }
  if (collines)
    for (let k = 0; k < 14; k++) {
      const u = -0.6 + (k / 13) * 2.2;
      const r = 520 + alea(k * 2.1) * 120;
      vi.boule([Math.cos(u) * r, -20, Math.sin(u) * r], [110 + alea(k) * 80, 90 + alea(k * 4) * 120, 90], jour ? "#6E8A58" : "#0E1622", 0, alea(k));
    }
  vi.quad([-1000, -0.2, -1000], [-1000, -0.2, 1000], [1000, -0.2, 1000], [1000, -0.2, -1000], jour ? "#8A8E80" : "#0C0F18");
  return vi.construire();
}

/** Grande arche blanche en treillis au-dessus du stade (forme générique) : un arc incliné, tronçons de tube. */
export function construireArche(s: StyleStade): THREE.BufferGeometry {
  const b = new Batisseur(false);
  const L = s.ea + 34;
  const H = 118;
  const N = 60;
  const incl = 0.38; // inclinaison vers +z (au-dessus de la tribune nord)
  const pt = (k: number): V3 => {
    const u = -1 + (2 * k) / N;
    const h = H * (1 - u * u);
    return [u * L, h * Math.cos(incl), s.eb * 0.55 + h * Math.sin(incl)];
  };
  for (let k = 0; k < N; k++) {
    const a = pt(k);
    const c = pt(k + 1);
    const m: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
    const d = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    // repère du tronçon : rotation autour de z (pente dans le plan de l'arche), puis inclinaison du plan autour de x
    const dh = Math.hypot(c[1] - a[1], c[2] - a[2]) * Math.sign(c[1] - a[1]);
    const rz = Math.atan2(dh, c[0] - a[0]);
    b.boite(m, [d + 0.4, 3.2, 3.2], "#F4F6FA", [incl, 0, rz], 1.15);
    // anneaux du treillis
    if (k % 2 === 0) b.boite(a, [0.6, 4.4, 4.4], "#DDE2EA", [incl, 0, rz]);
  }
  // câbles vers le toit (fins, gris)
  for (let k = 6; k < N - 5; k += 6) {
    const a = pt(k);
    const bas: V3 = [a[0], s.niveaux[s.niveaux.length - 1].h1 + 6, s.eb * 0.55];
    const m: V3 = [(a[0] + bas[0]) / 2, (a[1] + bas[1]) / 2, (a[2] + bas[2]) / 2];
    const d = Math.hypot(a[1] - bas[1], a[2] - bas[2]);
    b.boite(m, [0.25, d, 0.25], "#8A93A3", [-Math.atan2(a[2] - bas[2], a[1] - bas[1]), 0, 0]);
  }
  return b.construire();
}

// ====================================================================== VESTIAIRE
/** casier qu'on vide : centre de la niche (le casier n° 0, sans aucun numéro affiché) */
export const CASIER: V3 = [0, 0, -5.2];
export const CARTON: V3 = [2.8, 1.25, -0.8];
export type ZonesVest = { piece: THREE.BufferGeometry; mobilier: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export function construireVestiaire(): ZonesVest {
  const p = new Batisseur(true);
  const m = new Batisseur(true);
  const l = new Batisseur(true);
  // sol carrelé (damier discret)
  for (let i = -8; i < 8; i++) for (let j = -4; j < 6; j++) p.boite([i * 2 + 1, -0.05, j * 2 + 1], [1.96, 0.1, 1.96], (i + j) % 2 ? "#BFC3C9" : "#B2B7BE");
  // murs : bas bleu nuit, haut grenat sombre (aplats génériques)
  p.boite([0, 1.4, -6.6], [34, 2.8, 0.3], "#1F2E5A");
  p.boite([0, 5.2, -6.6], [34, 4.8, 0.3], "#5A1C2E");
  p.boite([-16.8, 3.8, 0], [0.3, 7.6, 14], "#1F2E5A");
  p.boite([16.8, 3.8, 0], [0.3, 7.6, 14], "#1F2E5A");
  p.boite([0, 7.7, 0], [34, 0.2, 14], "#2A2E3A");
  // rangée de casiers en bois (niches ouvertes), banc devant
  for (let k = -6; k <= 6; k++) {
    const x = k * 2.4;
    bx(m, x - 1.15, x + 1.15, 0, 0.12, -6.4, -4.6, "#4A3424");
    bx(m, x - 1.2, x - 1.08, 0, 5.4, -6.4, -4.6, "#7A5638");
    bx(m, x + 1.08, x + 1.2, 0, 5.4, -6.4, -4.6, "#7A5638");
    bx(m, x - 1.15, x + 1.15, 5.3, 5.45, -6.4, -4.6, "#7A5638");
    bx(m, x - 1.1, x + 1.1, 0.12, 5.3, -6.42, -6.35, "#5E422C");
    bx(m, x - 1.1, x + 1.1, 4.3, 4.4, -6.4, -4.7, "#6A4A30");
    bx(m, x - 1.1, x + 1.1, 1.0, 1.08, -6.4, -4.7, "#6A4A30");
    // les autres casiers sont occupés : tenues pliées, chaussures (aplats unis)
    if (k !== 0) {
      bx(m, x - 0.7, x + 0.7, 1.08, 1.5, -6.2, -5.2, k % 2 ? "#1F4AA8" : "#7A1E3A");
      bx(m, x - 0.6, x - 0.1, 0.12, 0.45, -5.8, -5.0, "#F2F2F2");
      bx(m, x + 0.1, x + 0.6, 0.12, 0.45, -5.8, -5.0, "#F2F2F2");
      bx(m, x - 0.05, x + 0.05, 2.0, 3.9, -6.3, -6.2, "#9AA0A8");
      bx(m, x - 0.5, x + 0.5, 2.2, 3.8, -6.3, -6.15, k % 3 ? "#1F4AA8" : "#7A1E3A");
    }
  }
  // banc
  bx(m, -15, 15, 1.0, 1.25, -1.5, -0.1, "#8A6440");
  for (let k = -6; k <= 6; k += 2) bx(m, k * 2.4 - 0.15, k * 2.4 + 0.15, 0, 1.0, -1.2, -0.4, "#3A3E48");
  // néons au plafond
  for (const x of [-10, 0, 10]) bx(l, x - 3, x + 3, 7.45, 7.6, -1.5, -1.1, "#F4F8FF", 1.6);
  return { piece: p.construire(), mobilier: m.construire(), lum: l.construire() };
}

// ====================================================================== PARIS
export type ZonesParis = { sol: THREE.BufferGeometry; lignes: THREE.BufferGeometry; ville: THREE.BufferGeometry; tour: THREE.BufferGeometry; lum: THREE.BufferGeometry };
/** la tour métallique stylisée (au loin, vers −z) */
export const TOUR: V3 = [-120, 0, -560];
export function construireParis(): ZonesParis {
  const sol = new Batisseur(false);
  const li = new Batisseur(false);
  terrain(sol, li, 40, 26, ["#3F8F3A", "#4A9A42", "#3A8236"], 6, 6);
  for (let k = -2; k <= 2; k++) li.boite([k * 16, 0.6, -33], [15.6, 1.2, 0.3], "#E9E4D8");
  for (let k = -2; k <= 2; k++) li.boite([k * 16, 1.25, -33], [15.6, 0.12, 0.5], "#1B2648");
  // ville : immeubles crème à toits de zinc bleu-gris, rangées jusqu'à l'horizon, plus clairsemées au loin
  const vi = new Batisseur(false);
  for (let r = 0; r < 9; r++)
    for (let k = 0; k < 26; k++) {
      const x = -520 + k * 40 + (alea(r * 31 + k) - 0.5) * 16;
      const z = -70 - r * 55 - alea(r * 7 + k * 3) * 20;
      if (Math.hypot(x - TOUR[0], z - TOUR[2]) < 60) continue;
      const w = 26 + alea(k * 3 + r) * 12;
      const h = 14 + alea(k * 5 + r * 2) * 8;
      const d = 22;
      vi.boite([x, h / 2 - 4, z], [w, h, d], alea(k + r * 9) > 0.3 ? "#E4D8BE" : "#D8CBB0");
      vi.boite([x, h - 4 + 2.4, z], [w - 1, 4.8, d - 4], "#6E7C8E");
      for (let f = 0; f < 5; f++) vi.boite([x - w / 2 + 3 + f * ((w - 6) / 4), h - 4 + 5.2, z + (alea(f + k) - 0.5) * 6], [1.2, 2, 1.2], "#B85A3A");
      // fenêtres allumées (crépuscule)
      for (let f = 0; f < 8; f++) if (alea(k * 13 + r * 5 + f) > 0.5) vi.boite([x - w / 2 + 2 + alea(f * 3 + k) * (w - 4), -2 + alea(f * 7 + r) * (h - 4), z + d / 2 + 0.06], [1.4, 1.6, 0.1], "#FFD58A", undefined, 1.5);
    }
  // sol lointain
  vi.quad([-1200, -4.2, -40], [1200, -4.2, -40], [1200, -4.2, -1200], [-1200, -4.2, -1200], "#5A6250");
  // tour métallique stylisée en blocs : quatre pieds qui se rejoignent, deux plateformes, flèche
  const t = new Batisseur(false);
  const acier = "#7A5A48";
  const H = 210;
  const larg = (y: number) => 34 * Math.pow(1 - y / H, 1.8) + 1.2;
  for (let k = 0; k < 28; k++) {
    const y0 = (k / 28) * H * 0.92;
    const y1 = ((k + 1) / 28) * H * 0.92;
    const w0 = larg(y0);
    const w1 = larg(y1);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const a: V3 = [TOUR[0] + sx * w0, y0, TOUR[2] + sz * w0];
        const c: V3 = [TOUR[0] + sx * w1, y1, TOUR[2] + sz * w1];
        const m: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
        const d = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
        const ang = Math.atan2(w0 - w1, y1 - y0);
        t.boite(m, [2.2, d + 0.4, 2.2], acier, [sz * -ang, 0, sx * ang]);
      }
    // entretoises (treillis)
    if (k % 2 === 0) {
      t.boite([TOUR[0], y0, TOUR[2] + w0], [w0 * 2, 0.8, 0.8], acier);
      t.boite([TOUR[0], y0, TOUR[2] - w0], [w0 * 2, 0.8, 0.8], acier);
      t.boite([TOUR[0] + w0, y0, TOUR[2]], [0.8, 0.8, w0 * 2], acier);
      t.boite([TOUR[0] - w0, y0, TOUR[2]], [0.8, 0.8, w0 * 2], acier);
    }
  }
  // arches basses et plateformes
  for (const y of [22, 70]) t.boite([TOUR[0], y, TOUR[2]], [larg(y) * 2 + 5, 3.2, larg(y) * 2 + 5], "#6A4C3C");
  t.boite([TOUR[0], H * 0.93, TOUR[2]], [5, 6, 5], "#6A4C3C");
  t.cylindre([TOUR[0], H * 0.95, TOUR[2]], 0.6, 16, "#6A4C3C", 6);
  const lum = new Batisseur(false);
  for (let k = 0; k < 40; k++) {
    const y = (k / 40) * H * 0.9;
    const w = larg(y);
    for (const sx of [-1, 1]) lum.boite([TOUR[0] + sx * w, y, TOUR[2] + w + 0.6], [0.8, 0.8, 0.3], "#FFD27A", undefined, 1.8);
  }
  return { sol: sol.construire(), lignes: li.construire(), ville: vi.construire(), tour: t.construire(), lum: lum.construire() };
}
