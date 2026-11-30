/**
 * « Statue qui craque » — décors fixes en blocs (ombrage cuit par face), trois lieux éloignés de plus de 400 unités :
 *   PLACE    (0, 0, 0)     vieille place d'un bourg de pierre : socle de la statue au centre (la statue elle-même est dynamique),
 *                          anneau de maisons de pierre aux toits d'ardoise, clocher, lampadaires ambre, rues au sud (+z) et à l'est (+x)
 *   CHAMBRE  (-600, 0, 0)  chambre de Théo : lit contre le mur ouest (x < 0), fenêtre au nord (z = -7), porte à l'est (x = 9) sur un
 *                          couloir pâle ; le mur sud est absent (décor ouvert, caméra libre), le bourg lointain est visible par la fenêtre
 *   RUE      (600, 0, 0)   rue du commissariat : façades nord (z = -8) et sud (z = +8), panneau d'interdiction, porte du commissariat
 * Repères : un adulte mesure ≈ 3 unités ; la statue mesure ≈ 8,5 unités sur un socle de 3,3.
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";
import { toitPignon } from "../../minuit/monde";

export const PLACE: V3 = [0, 0, 0];
export const CHAMBRE: V3 = [-600, 0, 0];
export const RUE: V3 = [600, 0, 0];

export const SOCLE = 3.3; // hauteur du dessus du socle (pieds de la statue)
export const R_PLACE = 22;
export const CH = (p: V3): V3 => [CHAMBRE[0] + p[0], p[1], CHAMBRE[2] + p[2]];
export const RU = (p: V3): V3 => [RUE[0] + p[0], p[1], RUE[2] + p[2]];

// ------------------------------------------------------------------ Palette
export const COUL = {
  pierre: ["#8895A0", "#7C8995", "#93A0AA", "#74808C", "#8190A0", "#8A939B"],
  pierreClaire: "#A9B5BD",
  pierreSombre: "#56626E",
  ardoise: ["#34414F", "#2C3846", "#3A4859"],
  pave: "#6F7C87",
  paveLigne: "#55616C",
  route: "#4B5761",
  sol: "#35424D",
  statue: "#A8B0B2",
  veine: "#5F6A70",
  bois: "#5B4636",
  boisClair: "#8A6A48",
  vitre: "#16212C",
  ambre: "#FFC24D",
  ambreClair: "#FFD98A",
};

const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

/** Exécute `f` dans le même repère pour plusieurs bâtisseurs à la fois. */
function dans2(bs: Batisseur[], p: V3, ry: number, f: () => void) {
  if (!bs.length) return f();
  bs[0].dans(p, ry, () => dans2(bs.slice(1), p, ry, f));
}
const entre2 = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);

// ------------------------------------------------------------------ Maison de pierre (façade en z = 0, tournée vers +z)
type OptMaison = { w: number; d: number; h: number; mur: string; toit: string; seed: number; porteX?: number; lum?: number; hr?: number; cheminee?: boolean };
/**
 * Maison de pierre à étages : soubassement, chaînage d'angle, corniches, fenêtres (sombres ou allumées ambre : `L`), toit d'ardoise.
 * Renvoie les positions monde des fenêtres allumées (pour poser des halos).
 */
function maison(b: Batisseur, L: Batisseur, p: V3, ry: number, o: OptMaison): V3[] {
  const sortie: V3[] = [];
  const { w, d, h } = o;
  dans2([b, L], p, ry, () => {
    ext(b, -w / 2 - 0.15, w / 2 + 0.15, 0, 1.1, -d, 0.15, COUL.pierreSombre);
    ext(b, -w / 2, w / 2, 1.1, h, -d, 0, o.mur);
    // assises visibles : fines lignes sombres sur la façade
    for (let y = 2.2; y < h - 0.4; y += 1.6) ext(b, -w / 2 + 0.05, w / 2 - 0.05, y, y + 0.07, -0.03, 0.02, COUL.pierreSombre);
    // chaînage d'angle : pierres claires alternées
    for (let i = 0, y = 1.1; y < h - 0.6; y += 0.9, i++) for (const s of [-1, 1]) {
        const [x0, x1] = entre2(s * (w / 2) - (i % 2 ? 0.65 : 0.45) * s, s * (w / 2) + 0.06 * s);
        ext(b, x0, x1, y, y + 0.8, -0.02, 0.08, COUL.pierreClaire, 1.0);
      }
    const etages = Math.max(2, Math.round((h - 1.1) / 3.6));
    const fy = (h - 1.1) / etages;
    for (let e = 1; e <= etages; e++) ext(b, -w / 2 - 0.12, w / 2 + 0.12, 1.1 + e * fy - 0.16, 1.1 + e * fy + 0.1, -d, 0.16, COUL.pierreClaire);
    const n = Math.max(2, Math.floor(w / 3.4));
    for (let e = 0; e < etages; e++) {
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / n;
        const y0 = 1.1 + e * fy + 0.9;
        if (e === 0 && o.porteX !== undefined && Math.abs(x - o.porteX) < 1.9) continue;
        const allume = alea(o.seed * 13 + e * 7 + i * 3) < (o.lum ?? 0.25);
        ext(b, x - 0.8, x + 0.8, y0 - 0.12, y0 + 1.95, 0, 0.18, COUL.pierreClaire);
        if (allume) {
          ext(L, x - 0.62, x + 0.62, y0, y0 + 1.75, 0.0, 0.22, COUL.ambre, 1.0);
          ext(b, x - 0.62, x + 0.62, y0 + 0.82, y0 + 0.9, 0.2, 0.26, COUL.bois);
          ext(b, x - 0.04, x + 0.04, y0, y0 + 1.75, 0.2, 0.26, COUL.bois);
          sortie.push(versMonde(p, ry, [x, y0 + 0.9, 0.5]));
        } else {
          ext(b, x - 0.62, x + 0.62, y0, y0 + 1.75, 0.0, 0.22, COUL.vitre);
          ext(b, x - 0.04, x + 0.04, y0, y0 + 1.75, 0.2, 0.26, "#2A3340");
          ext(b, x - 0.62, x + 0.62, y0 + 0.82, y0 + 0.9, 0.2, 0.26, "#2A3340");
        }
        // volets
        ext(b, x - 1.08, x - 0.82, y0, y0 + 1.75, 0.0, 0.12, "#3F5160");
        ext(b, x + 0.82, x + 1.08, y0, y0 + 1.75, 0.0, 0.12, "#3F5160");
      }
    }
    if (o.porteX !== undefined) {
      const x = o.porteX;
      ext(b, x - 1.25, x + 1.25, 0, 3.7, 0, 0.3, COUL.pierreClaire);
      ext(b, x - 0.95, x + 0.95, 0, 3.3, 0.1, 0.36, "#2E2620");
      ext(b, x - 0.8, x - 0.05, 0.2, 3.1, 0.34, 0.4, "#3D3228");
      ext(b, x + 0.05, x + 0.8, 0.2, 3.1, 0.34, 0.4, "#3D3228");
      ext(b, x + 0.55, x + 0.7, 1.5, 1.65, 0.38, 0.5, "#C9A24A");
      ext(b, x - 1.7, x + 1.7, 0, 0.4, 0.3, 1.9, COUL.pierreClaire);
    }
    toitPignon(b, w, d, h, o.mur, o.toit, o.hr ?? w * 0.42);
    if (o.cheminee) {
      ext(b, w * 0.22, w * 0.22 + 1.1, h + 2.0, h + 5.2, -d * 0.7, -d * 0.7 + 1.1, "#6A5A55");
      ext(b, w * 0.22 - 0.12, w * 0.22 + 1.22, h + 5.2, h + 5.45, -d * 0.7 - 0.12, -d * 0.7 + 1.22, "#4A4040");
    }
  });
  return sortie;
}

/** Clocher de pierre : fût, beffroi ajouré, aiguille d'ardoise, cadran lumineux. */
function clocher(b: Batisseur, L: Batisseur, p: V3, ry: number) {
  dans2([b, L], p, ry, () => {
    ext(b, -4, 4, 0, 24, -8, 0, "#7F8C97");
    for (let y = 3; y < 24; y += 1.7) ext(b, -4.05, 4.05, y, y + 0.1, -8.05, 0.05, COUL.pierreSombre);
    for (let y = 0; y < 22; y += 1.4) for (const s of [-1, 1]) ext(b, s * 4 - 0.45, s * 4 + 0.45, y, y + 0.7, -8.05, 0.1, COUL.pierreClaire);
    ext(b, -4.4, 4.4, 24, 25, -8.4, 0.4, COUL.pierreClaire);
    // beffroi
    ext(b, -3.6, 3.6, 25, 31, -7.6, -0.4, "#7F8C97");
    for (const s of [-1, 1]) ext(b, s * 1.5 - 0.9, s * 1.5 + 0.9, 26.2, 29.8, -0.5, 0.05, "#10161E");
    ext(b, -4, 4, 31, 31.6, -8, 0, COUL.pierreClaire);
    b.cone([0, 31.6, -4], 5.8, 13, COUL.ardoise[1], 4, Math.PI / 4);
    b.boite([0, 45.4, -4], [0.2, 2.4, 0.2], "#2A323C");
    // cadran allumé
    ext(L, -1.6, 1.6, 17.4, 20.6, 0.1, 0.3, "#E9E4BE");
    ext(b, -0.12, 0.12, 18.2, 20.3, 0.28, 0.36, "#22262C");
    ext(b, -0.1, 1.0, 18.9, 19.1, 0.3, 0.38, "#22262C");
    ext(b, -1.9, 1.9, 17.2, 17.4, 0.0, 0.4, COUL.pierreClaire);
    ext(b, -1.9, 1.9, 20.6, 20.8, 0.0, 0.4, COUL.pierreClaire);
  });
}

function lampadaire(b: Batisseur, L: Batisseur, p: V3, ry: number): V3 {
  dans2([b, L], p, ry, () => {
    ext(b, -0.32, 0.32, 0, 0.5, -0.32, 0.32, "#2B323A");
    b.cylindre([0, 0.5, 0], 0.12, 4.3, "#2B323A", 6);
    ext(b, -0.5, 0.5, 4.8, 5.0, -0.5, 0.5, "#2B323A");
    ext(L, -0.38, 0.38, 5.0, 5.9, -0.38, 0.38, COUL.ambre, 1.0);
    b.cone([0, 5.9, 0], 0.62, 0.55, "#2B323A", 4, Math.PI / 4);
  });
  return [p[0], 5.45, p[2]];
}

// ------------------------------------------------------------------ Place
export type DonneesPlace = { lampes: V3[]; fenetres: V3[] };
const LAMPES_ANGLES = [0.5, 1.15, 2.0, 2.85, 3.6, 4.3, 5.0, 5.7];

function place(b: Batisseur, L: Batisseur): DonneesPlace {
  const lampes: V3[] = [];
  const fenetres: V3[] = [];
  // sol : terre sombre, dallage de la place, bordure, rues
  b.disque([0, -0.02, 0], 190, COUL.sol, 48);
  b.disque([0, 0.05, 0], R_PLACE, COUL.pave, 56);
  for (const r of [7.5, 13, 18.5]) b.anneau([0, 0, 0], r, r + 0.3, 0.08, COUL.paveLigne, COUL.paveLigne, 0, 56);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + 0.26;
    b.boite([Math.sin(a) * 13, 0.09, Math.cos(a) * 13], [0.3, 0.04, 17], COUL.paveLigne, [0, a, 0]);
  }
  b.anneau([0, 0, 0], R_PLACE, R_PLACE + 1.3, 0.35, COUL.pierreClaire, COUL.pierreSombre, 0.2, 56);
  ext(b, -4.6, 4.6, 0.03, 0.09, R_PLACE - 0.5, 160, COUL.route);
  ext(b, R_PLACE - 0.5, 160, 0.03, 0.09, -4.6, 4.6, COUL.route);
  for (let z = 26; z < 150; z += 6) ext(b, -4.6, -4.3, 0.09, 0.13, z, z + 3, COUL.pierreClaire);

  // socle de la statue : trois degrés, piédestal, corniche, plaque
  ext(b, -4.6, 4.6, 0, 0.55, -4.6, 4.6, "#8F9CA6");
  ext(b, -3.8, 3.8, 0.55, 1.1, -3.8, 3.8, "#98A5AF");
  ext(b, -2.5, 2.5, 1.1, 3.0, -2.5, 2.5, "#A4B0B8");
  ext(b, -2.9, 2.9, 3.0, SOCLE, -2.9, 2.9, "#B2BEC6");
  ext(b, -2.7, 2.7, 1.1, 1.4, -2.7, 2.7, "#8F9CA6");
  ext(b, -1.4, 1.4, 1.7, 2.6, 2.5, 2.62, "#5A6670");
  for (const x of [-1.1, -0.4, 0.3, 1.0]) ext(b, x - 0.12, x + 0.12, 1.95, 2.35, 2.62, 2.66, "#C6D0D6");

  // maisons : anneau autour de la place, avec deux rues ouvertes (sud et est)
  const N = 15;
  for (let i = 0; i < N; i++) {
    const th = ((i + 0.5) * 2 * Math.PI) / N + 0.12;
    const s = Math.sin(th);
    const c = Math.cos(th);
    if (Math.abs(Math.atan2(s, c)) < 0.34) continue; // rue du sud (+z)
    if (Math.abs(Math.atan2(c, s)) < 0.3 && s > 0) continue; // rue de l'est (+x)
    const R = 33 + alea(i) * 3;
    const w = 11 + alea(i + 20) * 2.5;
    const h = 11.5 + alea(i + 40) * 5;
    const f = maison(b, L, [R * s, 0, R * c], th + Math.PI, { w, d: 9.5, h, mur: COUL.pierre[i % COUL.pierre.length], toit: COUL.ardoise[i % 3], seed: i + 1, porteX: i % 3 === 0 ? 0 : undefined, lum: 0.22, cheminee: i % 2 === 0 });
    fenetres.push(...f);
  }
  // couronne lointaine (silhouettes), plus sombre et plus haute
  for (let i = 0; i < 26; i++) {
    const th = ((i + 0.3) * 2 * Math.PI) / 26;
    const s = Math.sin(th);
    const c = Math.cos(th);
    if (Math.abs(Math.atan2(s, c)) < 0.12 || (Math.abs(Math.atan2(c, s)) < 0.12 && s > 0)) continue;
    const R = 62 + alea(i + 70) * 14;
    const f = maison(b, L, [R * s, 0, R * c], th + Math.PI, { w: 14 + alea(i + 90) * 5, d: 10, h: 13 + alea(i + 110) * 9, mur: COUL.pierre[(i + 2) % COUL.pierre.length], toit: COUL.ardoise[(i + 1) % 3], seed: 50 + i, lum: 0.12 });
    fenetres.push(...f);
  }
  // maisons le long des deux rues
  for (let k = 0; k < 6; k++) {
    for (const s of [-1, 1]) {
      const z = 45 + k * 17;
      fenetres.push(...maison(b, L, [s * 9.2, 0, z], s > 0 ? -Math.PI / 2 : Math.PI / 2, { w: 12, d: 9, h: 11 + alea(k + s * 5 + 9) * 4, mur: COUL.pierre[(k + 1) % 6], toit: COUL.ardoise[k % 3], seed: 200 + k + (s > 0 ? 10 : 0), lum: 0.2 }));
      fenetres.push(...maison(b, L, [z, 0, s * 9.2], s > 0 ? Math.PI : 0, { w: 12, d: 9, h: 11 + alea(k + s * 5 + 29) * 4, mur: COUL.pierre[(k + 3) % 6], toit: COUL.ardoise[(k + 1) % 3], seed: 300 + k + (s > 0 ? 10 : 0), lum: 0.2 }));
    }
  }
  clocher(b, L, [-16, 0, -37], 0.45);

  for (const a of LAMPES_ANGLES) lampes.push(lampadaire(b, L, [Math.sin(a) * 19.5, 0.35, Math.cos(a) * 19.5], 0));
  // bancs de pierre face à la statue
  for (const a of [0.8, 2.4, 3.95, 5.5]) {
    b.dans([Math.sin(a) * 14.5, 0.1, Math.cos(a) * 14.5], a + Math.PI, () => {
      ext(b, -1.6, 1.6, 0, 0.7, -0.5, 0.5, "#8B98A3");
      ext(b, -1.7, 1.7, 0.7, 0.85, -0.6, 0.6, "#A4B0B8");
    });
  }
  // quelques arbres morts : troncs et branches en blocs
  for (const [x, z, k] of [[-19, 13, 1], [20, -12, 2], [-9, -21, 3]] as Array<[number, number, number]>) {
    b.dans([x, 0, z], k, () => {
      ext(b, -0.35, 0.35, 0, 4.2, -0.35, 0.35, "#2E2A30");
      b.boite([0.9, 4.4, 0], [2.4, 0.3, 0.3], "#2E2A30", [0, 0, 0.5]);
      b.boite([-0.9, 5.0, 0.2], [2.2, 0.28, 0.28], "#2E2A30", [0, 0.3, -0.6]);
      b.boite([0.3, 6.0, -0.4], [1.6, 0.24, 0.24], "#2E2A30", [0.4, 0, 0.9]);
    });
  }
  return { lampes, fenetres };
}

// ------------------------------------------------------------------ Rue du commissariat
export type DonneesRue = { lampes: V3[]; fenetres: V3[] };
export const RUE_PORTE_X = 2.4; // porte du commissariat (façade nord)
export const PANNEAU_RUE: V3 = [-7.4, 4.6, -7.9]; // panneau d'interdiction (mur nord)
function rue(b: Batisseur, L: Batisseur): DonneesRue {
  const lampes: V3[] = [];
  const fenetres: V3[] = [];
  dans2([b, L], RUE, 0, () => {
    ext(b, -90, 90, -0.3, 0, -60, 60, COUL.sol);
    ext(b, -90, 90, 0, 0.06, -6.4, 6.4, COUL.route);
    for (let x = -88; x < 88; x += 2.2) ext(b, x, x + 0.06, 0.06, 0.1, -6.4, 6.4, "#3F4A54");
    for (const s of [-1, 1]) {
      ext(b, -90, 90, 0, 0.32, s > 0 ? 6.4 : -8, s > 0 ? 8 : -6.4, "#7C8993");
      ext(b, -90, 90, 0.32, 0.4, s > 0 ? 6.4 : -6.6, s > 0 ? 6.6 : -6.4, COUL.pierreClaire);
    }
    // façades nord (z = -8, face +z) et sud (z = +8, face -z)
    let x = -84;
    let i = 0;
    while (x < 84) {
      const w = 9.5 + alea(i + 3) * 4;
      const cx = x + w / 2;
      const zoneNord = cx > -14.5 && cx < 9.5;
      if (!zoneNord) fenetres.push(...maison(b, L, [cx, 0, -8], 0, { w, d: 10, h: 11 + alea(i + 6) * 5, mur: COUL.pierre[i % COUL.pierre.length], toit: COUL.ardoise[i % 3], seed: 400 + i, lum: 0.3, porteX: i % 4 === 1 ? alea(i) * 2 - 1 : undefined, cheminee: i % 2 === 0 }));
      fenetres.push(...maison(b, L, [cx, 0, 8], Math.PI, { w, d: 10, h: 11 + alea(i + 8) * 5, mur: COUL.pierre[(i + 2) % COUL.pierre.length], toit: COUL.ardoise[(i + 1) % 3], seed: 500 + i, lum: 0.3, porteX: i % 4 === 2 ? 0.5 : undefined }));
      x += w + 0.4;
      i++;
    }
    // mur du panneau (maison pleine, peu de fenêtres) et commissariat (façade large, porte à double battant)
    fenetres.push(...maison(b, L, [-8.8, 0, -8], 0, { w: 9.2, d: 10, h: 11.5, mur: "#8896A2", toit: COUL.ardoise[2], seed: 76, lum: 0.0 }));
    fenetres.push(...maison(b, L, [2.4, 0, -8], 0, { w: 12, d: 11, h: 12.5, mur: "#7A8793", toit: COUL.ardoise[0], seed: 77, lum: 0.15, porteX: 0 }));
    // lanterne bleue au-dessus de la porte et plaque (la plaque POLICE est dessinée par Decor)
    ext(L, 4.3, 5.5, 4.2, 5.4, 0.2, 0.5, "#5AA0FF");
    ext(b, 4.2, 5.6, 5.4, 5.55, 0.15, 0.55, "#2B323A");
    ext(b, 4.2, 5.6, 4.1, 4.2, 0.15, 0.55, "#2B323A");
    // poteaux et lampadaires de rue
    for (const px of [-14, 9, 24, -30, 40, -46]) {
      lampes.push(lampadaire(b, L, [px, 0.4, -6.0], 0));
      lampes.push(lampadaire(b, L, [px + 6, 0.4, 6.0], 0));
    }
    // arbres morts au bord du trottoir
    for (const [ax, az] of [[-20, 6.9], [16, 6.9], [-36, -6.9]] as Array<[number, number]>) {
      ext(b, ax - 0.3, ax + 0.3, 0.4, 4.4, az - 0.3, az + 0.3, "#2E2A30");
      b.boite([ax + 0.8, 4.6, az], [2.2, 0.28, 0.28], "#2E2A30", [0, 0, 0.5]);
      b.boite([ax - 0.8, 5.1, az], [2.0, 0.26, 0.26], "#2E2A30", [0, 0, -0.6]);
    }
  });
  const dec = (p: V3): V3 => [p[0] + RUE[0], p[1], p[2] + RUE[2]];
  return { lampes: lampes.map(dec), fenetres: fenetres.map(dec) };
}

// ------------------------------------------------------------------ Chambre de Théo
export const CH_W = 9; // demi-largeur (x)
export const CH_D = 7; // demi-profondeur (z)
export const CH_H = 7;
export const LIT = { x0: -8.8, x1: -1.4, z0: -2.0, z1: 2.0, matelas: 1.15 };
export const LAMPE_CH: V3 = [-8.0, 2.65, -3.3]; // lampe de chevet (local)
export const FENETRE_CH = { x0: -4.2, x1: 0.2, y0: 2.8, y1: 5.9 };
export const PORTE_CH = { z0: -2.3, z1: 2.3, h: 6.5 };
export const TENTE: V3 = [40, 0, 0]; // sous la couverture (local à la chambre)

function chambre(C: Batisseur, L: Batisseur, D: Batisseur) {
  dans2([C, L, D], CHAMBRE, 0, () => {
    // sol et tapis
    ext(C, -CH_W, CH_W, -0.2, 0, -CH_D, CH_D, "#4E3A2C");
    for (let z = -6.4; z < 7; z += 1.2) ext(C, -CH_W, CH_W, 0, 0.02, z, z + 0.05, "#3A2B20");
    ext(C, -1.2, 5.2, 0.02, 0.06, -2.4, 4.4, "#7A3F3A");
    ext(C, -0.9, 4.9, 0.06, 0.08, -2.1, 4.1, "#9C5A4A");
    // plafond : face tournée vers le bas (invisible vu d'en haut)
    C.quad([-CH_W, CH_H, -CH_D], [-CH_W, CH_H, CH_D], [CH_W, CH_H, CH_D], [CH_W, CH_H, -CH_D], "#8E9B98");
    C.quad([-CH_W, CH_H, -CH_D], [CH_W, CH_H, -CH_D], [CH_W, CH_H, CH_D], [-CH_W, CH_H, CH_D], "#8E9B98");
    for (const z of [-5.2, -2.6, 0, 2.6, 5.2]) ext(C, -CH_W, CH_W, CH_H - 0.2, CH_H, z - 0.12, z + 0.12, "#5F6F6C");
    // murs : ouest (plein), nord (fenêtre), est (porte). Le mur sud est absent (décor ouvert).
    ext(C, -CH_W - 0.6, -CH_W, 0, CH_H, -CH_D - 0.6, CH_D, "#7C8F8A");
    // nord : autour de la fenêtre
    const f = FENETRE_CH;
    ext(C, -CH_W, f.x0, 0, CH_H, -CH_D - 0.6, -CH_D, "#7C8F8A");
    ext(C, f.x1, CH_W + 0.6, 0, CH_H, -CH_D - 0.6, -CH_D, "#7C8F8A");
    ext(C, f.x0, f.x1, 0, f.y0, -CH_D - 0.6, -CH_D, "#7C8F8A");
    ext(C, f.x0, f.x1, f.y1, CH_H, -CH_D - 0.6, -CH_D, "#7C8F8A");
    // cadre et appui de fenêtre, croisillons
    ext(C, f.x0 - 0.2, f.x1 + 0.2, f.y1, f.y1 + 0.25, -CH_D - 0.1, -CH_D + 0.35, "#D8D2C0");
    ext(C, f.x0 - 0.35, f.x1 + 0.35, f.y0 - 0.2, f.y0, -CH_D - 0.1, -CH_D + 0.7, "#D8D2C0");
    ext(C, f.x0 - 0.2, f.x0, f.y0, f.y1, -CH_D - 0.1, -CH_D + 0.35, "#D8D2C0");
    ext(C, f.x1, f.x1 + 0.2, f.y0, f.y1, -CH_D - 0.1, -CH_D + 0.35, "#D8D2C0");
    // volets ouverts de chaque côté (battants contre le mur)
    ext(C, f.x0 - 1.15, f.x0 - 0.25, f.y0, f.y1, -CH_D + 0.05, -CH_D + 0.2, "#4D6A66");
    ext(C, f.x1 + 0.25, f.x1 + 1.15, f.y0, f.y1, -CH_D + 0.05, -CH_D + 0.2, "#4D6A66");
    // est : porte
    const p = PORTE_CH;
    ext(C, CH_W, CH_W + 0.6, 0, CH_H, -CH_D - 0.6, p.z0, "#7C8F8A");
    ext(C, CH_W, CH_W + 0.6, 0, CH_H, p.z1, CH_D + 0.6, "#7C8F8A");
    ext(C, CH_W, CH_W + 0.6, p.h, CH_H, p.z0, p.z1, "#7C8F8A");
    ext(C, CH_W - 0.25, CH_W + 0.6, 0, p.h + 0.25, p.z0 - 0.3, p.z0, "#3F2F24");
    ext(C, CH_W - 0.25, CH_W + 0.6, 0, p.h + 0.25, p.z1, p.z1 + 0.3, "#3F2F24");
    ext(C, CH_W - 0.25, CH_W + 0.6, p.h, p.h + 0.3, p.z0 - 0.3, p.z1 + 0.3, "#3F2F24");
    // plinthes et lambris
    ext(C, -CH_W, -CH_W + 0.15, 0, 0.55, -CH_D, CH_D, "#2F2A26");
    ext(C, -CH_W, -CH_W + 0.1, 0.55, 2.3, -CH_D, CH_D, "#5A6E6A");
    ext(C, f.x1, CH_W, 0, 0.55, -CH_D, -CH_D + 0.15, "#2F2A26");
    ext(C, -CH_W, f.x0, 0, 0.55, -CH_D, -CH_D + 0.15, "#2F2A26");
    ext(C, CH_W - 0.15, CH_W, 0, 0.55, -CH_D, p.z0 - 0.3, "#2F2A26");
    ext(C, CH_W - 0.15, CH_W, 0, 0.55, p.z1 + 0.3, CH_D, "#2F2A26");

    // lit : cadre, matelas, tête de lit, pied, oreiller, drap rabattu, couverture
    const l = LIT;
    ext(C, l.x0, l.x1, 0.3, 0.8, l.z0, l.z1, "#6B4A30");
    for (const [x, z] of [[l.x0 + 0.1, l.z0 + 0.1], [l.x1 - 0.2, l.z0 + 0.1], [l.x0 + 0.1, l.z1 - 0.2], [l.x1 - 0.2, l.z1 - 0.2]]) ext(C, x, x + 0.2, 0, 0.3, z, z + 0.1, "#4A3220");
    ext(C, l.x0, l.x1, 0.8, l.matelas, l.z0 + 0.1, l.z1 - 0.1, "#D9D2BE");
    ext(C, l.x0, l.x0 + 0.3, 0.3, 3.3, l.z0, l.z1, "#6B4A30");
    ext(C, l.x0 + 0.3, l.x0 + 0.42, 2.2, 3.1, l.z0 + 0.2, l.z1 - 0.2, "#7A573A");
    ext(C, l.x1 - 0.2, l.x1, 0.3, 1.9, l.z0, l.z1, "#6B4A30");
    ext(C, l.x0 + 0.45, l.x0 + 1.9, l.matelas, l.matelas + 0.42, l.z0 + 0.4, l.z1 - 0.4, "#ECE6D6");
    ext(C, -6.9, -6.35, l.matelas, l.matelas + 0.82, l.z0 + 0.05, l.z1 - 0.05, "#E9E2D0");
    ext(C, -6.35, l.x1 - 0.2, l.matelas, l.matelas + 0.78, l.z0 - 0.15, l.z1 + 0.15, "#3C6E8E");
    ext(C, -6.0, -2.0, l.matelas + 0.78, l.matelas + 0.92, l.z0 + 0.4, l.z1 - 0.4, "#3C6E8E");
    for (let x = -5.8; x < -1.6; x += 0.9) ext(C, x, x + 0.06, l.matelas + 0.06, l.matelas + 0.78, l.z1 + 0.14, l.z1 + 0.16, "#2D5873");
    // table de chevet et lampe
    ext(C, -8.8, -7.0, 0, 1.7, -4.1, -2.4, "#7A5A3E");
    ext(C, -8.75, -7.05, 1.7, 1.78, -4.15, -2.35, "#8A6A48");
    ext(C, -8.75, -7.05, 0.7, 0.76, -4.1, -2.4, "#5B4636");
    ext(C, -8.4, -7.6, 1.78, 2.0, -3.8, -2.8, "#2B2118");
    C.cylindre([-8.0, 2.0, -3.3], 0.1, 0.55, "#2B2118", 6);
    ext(L, -8.55, -7.45, 2.4, 3.35, -3.85, -2.75, COUL.ambreClair, 1.0);
    ext(C, -8.3, -7.7, 3.35, 3.45, -3.65, -2.95, "#2B2118");
    // armoire, bibliothèque, bureau et chaise, coffre à jouets
    ext(C, -8.9, -5.2, 0, 5.8, -CH_D, -CH_D + 1.3, "#6E5238");
    ext(C, -8.9, -7.05, 0.2, 5.6, -CH_D + 1.3, -CH_D + 1.36, "#7C5E42");
    ext(C, -7.0, -5.3, 0.2, 5.6, -CH_D + 1.3, -CH_D + 1.36, "#7C5E42");
    ext(C, -7.1, -7.0, 2.4, 3.0, -CH_D + 1.36, -CH_D + 1.44, "#C9A24A");
    ext(C, 4.0, 8.9, 0, 0.1, -CH_D, -CH_D + 2.6, "#2F2A26");
    ext(C, 4.2, 8.8, 2.3, 2.5, -CH_D, -CH_D + 2.4, "#8A6A48");
    for (const x of [4.3, 8.6]) ext(C, x - 0.12, x + 0.12, 0, 2.3, -CH_D + 2.0, -CH_D + 2.3, "#6B4A30");
    ext(C, 4.3, 5.3, 0, 2.3, -CH_D + 0.1, -CH_D + 0.4, "#6B4A30");
    ext(C, 6.0, 7.4, 0.9, 1.0, -CH_D + 2.8, -CH_D + 4.1, "#6B4A30");
    for (const [x, z] of [[6.1, -CH_D + 2.9], [7.3, -CH_D + 2.9], [6.1, -CH_D + 4.0], [7.3, -CH_D + 4.0]]) ext(C, x - 0.05, x + 0.05, 0, 0.9, z - 0.05, z + 0.05, "#6B4A30");
    ext(C, 6.0, 7.4, 1.0, 2.9, -CH_D + 4.0, -CH_D + 4.1, "#6B4A30");
    const CL = ["#9C3B32", "#2F5D8C", "#D9A63A", "#3F7A55", "#7A4A8A", "#C8C2B0"];
    ext(C, 4.2, 8.6, 2.5, 2.54, -CH_D, -CH_D + 0.3, "#5B4636");
    for (let i = 0; i < 9; i++) ext(C, 4.5 + i * 0.4, 4.78 + i * 0.4, 2.5, 3.4 + (i % 3) * 0.25, -CH_D + 0.05, -CH_D + 0.35, CL[i % 6]);
    ext(C, 7.2, 8.2, 0, 1.2, 3.8, 5.6, "#5B4A3A");
    ext(C, 7.2, 8.2, 1.2, 1.3, 3.8, 5.6, "#8A6A48");
    // affiche punaisée sur le mur ouest
    ext(C, -CH_W + 0.1, -CH_W + 0.16, 3.4, 5.4, -4.6, -2.8, "#C9BFA0");
    ext(C, -CH_W + 0.16, -CH_W + 0.2, 3.8, 5.0, -4.3, -3.1, "#4F6F8F");
    // couloir derrière la porte : parois et fond pâle (contre-jour)
    ext(D, CH_W + 6.5, CH_W + 6.8, 0, CH_H, -4, 4, "#BFD6EE", 1.4);
    ext(C, CH_W + 0.6, CH_W + 6.5, -0.2, 0, -4, 4, "#52606A");
    ext(C, CH_W + 0.6, CH_W + 6.5, CH_H, CH_H + 0.2, -4, 4, "#52606A");
    ext(C, CH_W + 0.6, CH_W + 6.5, 0, CH_H, p.z1 + 0.0, 4, "#8696A6");
    ext(C, CH_W + 0.6, CH_W + 6.5, 0, CH_H, -4, p.z0, "#8696A6");
  });
  // ----- tente : l'intérieur est dessiné par Decor (BackSide) ; rien de fixe ici
  // ----- bourg lointain visible par la fenêtre (silhouettes sombres, fenêtres allumées)
  dans2([D], CHAMBRE, 0, () => {
    for (let i = 0; i < 38; i++) {
      const x = -90 + i * 5.2 + alea(i) * 2;
      const z = -48 - alea(i + 11) * 40;
      const w = 7 + alea(i + 3) * 6;
      const h = 8 + alea(i + 5) * 12;
      ext(D, x - w / 2, x + w / 2, 0, h, z - 5, z + 5, i % 2 ? "#243242" : "#1C2938");
      D.boite([x, h + 1.8, z], [w + 0.6, 3.6, 8.2], "#18222E", [0, 0, 0], 1);
      if (alea(i + 8) < 0.28) ext(D, x - 0.6, x + 0.6, h * 0.55, h * 0.55 + 1.5, z + 5, z + 5.2, COUL.ambre, 0.9);
    }
    ext(D, -150, 150, -0.5, 0, -150, -42, "#17212C");
    ext(D, -15.8, -9.2, 0, 3.6, -49, -43, "#2A3846");
    ext(D, -15.2, -9.8, 3.6, 4.0, -48.4, -43.6, "#33445A");
    // clocher lointain
    ext(D, -33, -27, 0, 38, -72, -66, "#2A3948");
    D.cone([-30, 38, -69], 5.2, 12, "#1A2531", 4, Math.PI / 4);
  });
}

// ------------------------------------------------------------------ Construction
export type ZonesStatue = {
  place: THREE.BufferGeometry;
  placeLum: THREE.BufferGeometry;
  rue: THREE.BufferGeometry;
  rueLum: THREE.BufferGeometry;
  chambre: THREE.BufferGeometry;
  chambreLum: THREE.BufferGeometry;
  dehors: THREE.BufferGeometry;
  donneesPlace: DonneesPlace;
  donneesRue: DonneesRue;
};
export function construireStatuecraque(): ZonesStatue {
  const P = new Batisseur(false);
  const PL = new Batisseur(false);
  const dp = place(P, PL);
  const R = new Batisseur(false);
  const RL = new Batisseur(false);
  const dr = rue(R, RL);
  const C = new Batisseur(true);
  const CL = new Batisseur(false);
  const D = new Batisseur(false);
  chambre(C, CL, D);
  return { place: P.construire(), placeLum: PL.construire(), rue: R.construire(), rueLum: RL.construire(), chambre: C.construire(), chambreLum: CL.construire(), dehors: D.construire(), donneesPlace: dp, donneesRue: dr };
}
