/**
 * « Faim-mémoire » — décors fixes en blocs (ombrage cuit par face), cinq lieux éloignés de plus de 400 unités :
 *   RUE       (0, 0, 0)     ville rationnée presque désaturée : cantine à comptoir sous un auvent de béton (assiettes vides alignées,
 *                           tubes de néon froids, affiche « INTERDIT DE MANGER », distributeur de gélules), rue de béton et d'immeubles gris,
 *                           brèche dorée dans un mur aveugle (x = -52), façade du commissariat (x = 43)
 *   VERGER    (600, 0, 0)   verger caché : mur de béton envahi de lierre, une brèche au sud (z = 11), l'herbe vert vif, UN pommier chargé
 *   TOIT      (-600, 0, 0)  toit de l'école (y = 14) : tuiles en blocs, cheminées, hangar d'escalier, clocheton ; le vide au nord (z = -9),
 *                           la cour de l'école 14 unités plus bas
 *   COMMIS    (0, 0, 600)   commissariat : bureau, lampe verte, fichiers, plan de la ville, distributeur de gélules, store ; néon froid
 *   CUISINE   (0, 0, -600)  cuisine de la famine (souvenir) : table, poêle froid, étagères vides, traits de jours, fenêtre
 * Repères : un adulte mesure ≈ 3 unités.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";

export const RUE: V3 = [0, 0, 0];
export const VERGER: V3 = [600, 0, 0];
export const TOIT: V3 = [-600, 0, 0];
export const COMMIS: V3 = [0, 0, 600];
export const CUISINE: V3 = [0, 0, -600];
export const H_TOIT = 14;

const at = (o: V3) => (p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export const ru = at(RUE);
export const vg = at(VERGER);
export const to = at(TOIT);
export const cm = at(COMMIS);
export const cu = at(CUISINE);

// ------------------------------------------------------------------ Palette (presque désaturée : seuls les accents claquent)
export const COUL = {
  beton: ["#9A9C9B", "#8F9293", "#A3A5A2", "#878B8E"],
  beige: ["#B3AA95", "#A89F8C", "#BDB4A0"],
  immeuble: ["#9B9C9A", "#A9A394", "#8E9298", "#B1A998", "#85898F", "#9E9A8E"],
  route: "#4E5256",
  trottoir: "#8E9092",
  sombre: "#44484E",
  vitre: "#363E46",
  cadre: "#B5B2A8",
  lumiere: "#D9D2B0",
  froid: "#EAF2FF",
  metal: "#6A7076",
  bois: "#6E5A44",
  boisClair: "#8E7658",
  vert: "#5FA33A",
  vertClair: "#7CBE46",
  feuille: ["#4E9A34", "#5FAF3E", "#3F8A2C", "#6BB844"],
  pomme: "#D3201A",
  ambre: "#FFC24D",
};

const BOITE1 = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

/** Immeuble de béton à fenêtres : la façade est en `zf`, tournée vers -z (face = -1) ou +z (face = 1). */
function immeuble(b: Batisseur, L: Batisseur, cx: number, zf: number, w: number, h: number, face: 1 | -1, seed: number, mur: string, lum = 0.14, d = 14, fenetres: V3[] = []) {
  const z0 = face < 0 ? zf : zf - d;
  const z1 = face < 0 ? zf + d : zf;
  ext(b, cx - w / 2, cx + w / 2, 0, h, z0, z1, mur);
  ext(b, cx - w / 2 - 0.2, cx + w / 2 + 0.2, h, h + 0.7, z0 - 0.2, z1 + 0.2, COUL.sombre);
  /** épaisseur t en avant de la façade */
  const zr = (t: number): [number, number] => (face < 0 ? [zf - t, zf + 0.02] : [zf - 0.02, zf + t]);
  const n = Math.max(2, Math.floor(w / 3.3));
  for (let e = 0; 3.6 + e * 3.7 < h - 2.2; e++) {
    for (let i = 0; i < n; i++) {
      const x = cx - w / 2 + ((i + 0.5) * w) / n;
      const y0 = 3.6 + e * 3.7;
      const allume = alea(seed * 13 + e * 7 + i * 3) < lum;
      ext(b, x - 0.95, x + 0.95, y0 - 0.15, y0 + 2.25, ...zr(0.12), COUL.cadre);
      if (allume) {
        ext(L, x - 0.75, x + 0.75, y0, y0 + 2.1, ...zr(0.2), COUL.lumiere, 0.85);
        fenetres.push([x, y0 + 1.0, zf + face * 0.6]);
      } else ext(b, x - 0.75, x + 0.75, y0, y0 + 2.1, ...zr(0.2), COUL.vitre);
      ext(b, x - 0.04, x + 0.04, y0, y0 + 2.1, ...zr(0.26), COUL.cadre);
    }
  }
  // rez-de-chaussée : rideau de fer fermé
  ext(b, cx - w / 2 + 0.6, cx + w / 2 - 0.6, 0, 3.0, ...zr(0.12), "#5B5F64");
  for (let y = 0.3; y < 3.0; y += 0.35) ext(b, cx - w / 2 + 0.6, cx + w / 2 - 0.6, y, y + 0.08, ...zr(0.2), "#464A50");
}

function lampadaire(b: Batisseur, L: Batisseur, p: V3, face: 1 | -1): V3 {
  ext(b, p[0] - 0.3, p[0] + 0.3, 0, 0.5, p[2] - 0.3, p[2] + 0.3, "#3A3F45");
  b.cylindre([p[0], 0.5, p[2]], 0.13, 5.4, "#3A3F45", 6);
  ext(b, p[0] - 0.12, p[0] + 0.12, 5.7, 5.85, p[2], p[2] + face * 1.3, "#3A3F45");
  ext(L, p[0] - 0.4, p[0] + 0.4, 5.3, 5.7, p[2] + face * 0.9, p[2] + face * 1.5, COUL.froid, 1.3);
  return [p[0], 5.4, p[2] + face * 1.2];
}

// ------------------------------------------------------------------ RUE ET CANTINE
export type DonneesRue = { lampes: V3[]; fenetres: V3[]; tubes: V3[] };
export const COMPTOIR_Z = -4.9;
export const PLAT_Y = 1.98;
export const DIST_X = 14;
export const DIST_Z = -13.9;
export const FACADE_Z = 19;
export const BRECHE_X = -52;
export const COMMIS_X = 43;
export const PORTE_COMMIS: V3 = [43, 0, 17.4];
export const PLAQUES_X = [-9, 5];

function rue(b: Batisseur, L: Batisseur): DonneesRue {
  const lampes: V3[] = [];
  const fenetres: V3[] = [];
  const tubes: V3[] = [];
  b.dans(RUE, 0, () => {
    // sol, chaussée, trottoirs
    ext(b, -150, 150, -0.4, 0, -100, 100, "#5C6064");
    ext(b, -150, 150, 0, 0.02, 1, 15, COUL.route);
    for (let x = -140; x < 140; x += 6) ext(b, x, x + 2.6, 0.02, 0.05, 7.8, 8.2, "#9A9C98");
    ext(b, -150, 150, 0, 0.04, 15, 19, COUL.trottoir);
    ext(b, -150, 150, 0, 0.04, -1, 1, COUL.trottoir);
    for (let x = -148; x < 148; x += 2.4) {
      ext(b, x, x + 0.05, 0.04, 0.06, 15, 19, "#74777A");
      ext(b, x, x + 0.05, 0.04, 0.06, -1, 1, "#74777A");
    }

    // ---- cantine : dalle, murs, auvent, colonnes, tubes de néon
    ext(b, -20, 20, 0, 0.03, -16, 1, "#9C9E9C");
    for (let x = -20; x < 20; x += 2) ext(b, x, x + 0.05, 0.03, 0.05, -16, 1, "#7E8082");
    for (let z = -16; z < 1; z += 2) ext(b, -20, 20, 0.03, 0.05, z, z + 0.05, "#7E8082");
    ext(b, -20.8, 20.8, 0, 11.2, -16.8, -15.8, COUL.beige[0]);
    ext(b, -20, 20, 0, 2.6, -15.8, -15.7, "#8E9AA0");
    ext(b, -20, 20, 2.6, 2.75, -15.8, -15.65, "#6E7478");
    for (const s of [-1, 1]) ext(b, s > 0 ? 20 : -20.8, s > 0 ? 20.8 : -20, 0, 11.2, -16, -6, COUL.beige[1]);
    ext(b, -21.5, 21.5, 11.2, 12.2, -17, 2.4, "#767A7D");
    ext(b, -21.5, 21.5, 12.2, 12.5, -17, 2.4, "#5E6266");
    for (const x of [-19, -7, 7, 19]) ext(b, x - 0.55, x + 0.55, 0, 11.2, 1.0, 2.0, COUL.beton[0]);
    for (const zc of [-11, -6.5, -2.5]) {
      for (const xc of [-14, -4, 6, 16]) {
        ext(L, xc - 2, xc + 2, 10.5, 10.7, zc - 0.22, zc + 0.22, COUL.froid, 1.4);
        ext(b, xc - 2.1, xc + 2.1, 10.7, 10.8, zc - 0.3, zc + 0.3, COUL.sombre);
        tubes.push([xc, 10.4, zc]);
      }
    }
    // comptoir de service (assiettes posées dessus) et étagère de vaisselle derrière
    ext(b, -19, 19, 0, 1.8, COMPTOIR_Z - 0.5, COMPTOIR_Z + 0.5, "#8F9496");
    ext(b, -19.2, 19.2, 1.8, 1.95, COMPTOIR_Z - 0.8, COMPTOIR_Z + 0.8, "#B2B7B8");
    for (let x = -18; x < 18; x += 1.5) ext(b, x, x + 0.04, 0.1, 1.7, COMPTOIR_Z + 0.5, COMPTOIR_Z + 0.55, "#7C8184");
    for (const y of [3.4, 5.4]) ext(b, -19, 19, y, y + 0.18, -15.7, -14.8, "#7C8286");
    for (let x = -18.4; x < 18; x += 0.9) for (const y of [3.58, 5.58]) ext(b, x, x + 0.5, y, y + 0.1 + alea(x * 3 + y) * 0.1, -15.5, -15.0, "#D6D4CC");
    // horloge murale (7 h 30)
    ext(b, -1.2, 1.2, 7.4, 9.8, -15.8, -15.55, "#3C4046");
    ext(b, -1.05, 1.05, 7.55, 9.65, -15.6, -15.45, "#E6E1D2");
    ext(b, -0.05, 0.05, 8.6, 9.4, -15.45, -15.35, "#1E2024");
    ext(b, -0.04, 0.8, 8.55, 8.65, -15.45, -15.35, "#1E2024");
    // distributeur de gélules (étiquette et vitre dessinées par Decor)
    ext(b, DIST_X - 1.9, DIST_X + 1.9, 0, 6.6, DIST_Z - 1.6, DIST_Z + 0.1, COUL.metal);
    ext(b, DIST_X - 1.5, DIST_X + 1.5, 2.6, 5.2, DIST_Z + 0.1, DIST_Z + 0.2, "#22272C");
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
      const sombre = (i + j) % 2 === 0;
      ext(b, DIST_X - 1.35 + i * 0.32, DIST_X - 1.1 + i * 0.32, 2.8 + j * 0.62, 3.3 + j * 0.62, DIST_Z + 0.2, DIST_Z + 0.32, sombre ? "#5E646B" : "#A5ABB1");
    }
    ext(b, DIST_X - 1.3, DIST_X + 1.3, 0.9, 2.0, DIST_Z + 0.1, DIST_Z + 1.2, "#2A2F34");
    ext(b, DIST_X - 1.1, DIST_X + 1.1, 1.0, 1.8, DIST_Z + 0.14, DIST_Z + 1.2, "#16191C");
    ext(b, DIST_X - 1.3, DIST_X + 1.3, 1.9, 2.05, DIST_Z + 0.1, DIST_Z + 1.35, "#8A9096");
    ext(b, DIST_X - 0.8, DIST_X + 0.8, 2.2, 2.45, DIST_Z + 0.1, DIST_Z + 0.25, "#16191C");
    // seconde machine (décor) et poubelle de métal
    ext(b, -16.4, -13.2, 0, 5.8, DIST_Z - 1.6, DIST_Z + 0.1, COUL.metal);
    ext(b, -16.0, -13.6, 2.4, 4.8, DIST_Z + 0.1, DIST_Z + 0.2, "#22272C");
    ext(b, -17.8, -17.0, 0, 1.4, -14.6, -13.8, "#5A5F64");

    // ---- rangées d'immeubles de part et d'autre (côté sud en face de la cantine, côté nord de part et d'autre de la cantine)
    let x = -150;
    let i = 0;
    while (x < 150) {
      const w = 11 + alea(i + 3) * 6;
      const cx = x + w / 2;
      const h = 15 + alea(i + 6) * 12;
      const mur = COUL.immeuble[i % COUL.immeuble.length];
      if (cx > 27 && cx < 63) {
        x += w + 0.4;
        i++;
        continue;
      }
      if (cx < BRECHE_X - 15 || cx > BRECHE_X + 15) immeuble(b, L, cx, FACADE_Z, w, h, -1, i + 1, mur, 0.14, 14, fenetres);
      if (Math.abs(cx) > 25) immeuble(b, L, cx, -16.8, w, h, 1, i + 40, COUL.immeuble[(i + 2) % COUL.immeuble.length], 0.12, 14, fenetres);
      x += w + 0.4;
      i++;
    }
    // mur aveugle autour de la brèche (le verger caché est derrière)
    {
      const w = 18;
      const cx = BRECHE_X;
      ext(b, cx - w / 2, cx - 0.9, 0, 17, FACADE_Z, FACADE_Z + 14, "#8F9190");
      ext(b, cx + 0.9, cx + w / 2, 0, 17, FACADE_Z, FACADE_Z + 14, "#8F9190");
      ext(b, cx - 0.9, cx + 0.9, 3.0, 17, FACADE_Z, FACADE_Z + 14, "#8F9190");
      ext(b, cx - w / 2 - 0.2, cx + w / 2 + 0.2, 17, 17.7, FACADE_Z - 0.2, FACADE_Z + 14.2, COUL.sombre);
      for (let k = 0; k < 14; k++) ext(b, cx - w / 2 + alea(k) * w, cx - w / 2 + alea(k) * w + 0.3 + alea(k + 4) * 0.8, 1 + alea(k + 2) * 12, 1.7 + alea(k + 2) * 12, FACADE_Z - 0.05, FACADE_Z + 0.05, "#7C7F80");
      // la brèche : ouverture étroite d'où déborde une lueur dorée
      ext(L, cx - 0.9, cx + 0.9, 0, 3.0, FACADE_Z + 1.2, FACADE_Z + 1.3, "#FFE2A0", 1.1);
      ext(b, cx - 1.1, cx - 0.9, 0, 3.2, FACADE_Z - 0.1, FACADE_Z + 1.2, "#6A6C6A");
      ext(b, cx + 0.9, cx + 1.1, 0, 3.2, FACADE_Z - 0.1, FACADE_Z + 1.2, "#6A6C6A");
      ext(b, cx - 1.1, cx + 1.1, 3.0, 3.25, FACADE_Z - 0.1, FACADE_Z + 1.2, "#6A6C6A");
      // brins d'herbe qui passent
      for (let k = 0; k < 9; k++) ext(b, cx - 0.8 + k * 0.2, cx - 0.7 + k * 0.2, 0.04, 0.5 + alea(k) * 0.7, FACADE_Z - 0.3 + alea(k + 3) * 0.3, FACADE_Z - 0.15 + alea(k + 3) * 0.3, COUL.vertClair, 1.1);
    }
    // commissariat : façade bleu-gris, perron, porte à deux battants, lanterne bleue
    {
      const cx = COMMIS_X;
      const w = 20;
      ext(b, cx - w / 2, cx + w / 2, 0, 17, FACADE_Z, FACADE_Z + 14, "#59616D");
      ext(b, cx - w / 2 - 0.2, cx + w / 2 + 0.2, 17, 17.8, FACADE_Z - 0.3, FACADE_Z + 14.2, "#2E343C");
      ext(b, cx - 3.6, cx + 3.6, 0, 0.55, 16.8, FACADE_Z, "#8E9092");
      ext(b, cx - 3.0, cx + 3.0, 0.55, 1.1, 17.7, FACADE_Z, "#A2A4A6");
      ext(b, cx - 2.3, cx + 2.3, 0, 6.5, FACADE_Z - 0.5, FACADE_Z, "#B5B8BC");
      ext(b, cx - 1.9, cx - 0.05, 1.1, 6.1, FACADE_Z - 0.55, FACADE_Z - 0.4, "#2F2D2C");
      ext(b, cx + 0.05, cx + 1.9, 1.1, 6.1, FACADE_Z - 0.55, FACADE_Z - 0.4, "#2F2D2C");
      ext(b, cx - 0.55, cx - 0.35, 3.2, 3.7, FACADE_Z - 0.7, FACADE_Z - 0.55, "#C9A24A");
      ext(b, cx + 0.35, cx + 0.55, 3.2, 3.7, FACADE_Z - 0.7, FACADE_Z - 0.55, "#C9A24A");
      ext(L, cx - 5.4, cx - 4.2, 5.2, 6.6, FACADE_Z - 0.8, FACADE_Z - 0.3, "#5AA0FF", 1.2);
      ext(b, cx - 5.5, cx - 4.1, 6.6, 6.75, FACADE_Z - 0.85, FACADE_Z - 0.25, "#2B323A");
      ext(b, cx - 5.5, cx - 4.1, 5.05, 5.2, FACADE_Z - 0.85, FACADE_Z - 0.25, "#2B323A");
      for (let e = 0; e < 3; e++) for (let k = 0; k < 4; k++) {
        const xw = cx - 7.5 + k * 5;
        if (k === 1 || k === 2) {
          if (e === 0) continue;
        }
        ext(b, xw - 1.0, xw + 1.0, 7.6 + e * 3.1, 9.9 + e * 3.1, FACADE_Z - 0.25, FACADE_Z, COUL.cadre);
        ext(b, xw - 0.8, xw + 0.8, 7.8 + e * 3.1, 9.7 + e * 3.1, FACADE_Z - 0.3, FACADE_Z, COUL.vitre);
      }
      for (const lx of [cx - 8.5, cx + 8.5]) lampes.push(lampadaire(b, L, [lx, 0, FACADE_Z - 3.4], -1));
    }
    // lampadaires de la rue (côté sud, face à la cantine)
    for (const lx of [-34, -18, 2, 22, 56, 74, -62, -80]) lampes.push(lampadaire(b, L, [lx, 0, 16.2], -1));
    for (const lx of [-30, 30, 50, -60]) lampes.push(lampadaire(b, L, [lx, 0, -0.4], 1));
    // bouches d'égout et caniveaux, poubelles
    for (let k = 0; k < 8; k++) ext(b, -90 + k * 26, -88.6 + k * 26, 0.02, 0.05, 11.2, 12.6, "#393D41");
  });
  const dec = (p: V3): V3 => [p[0] + RUE[0], p[1], p[2] + RUE[2]];
  return { lampes: lampes.map(dec), fenetres: fenetres.map(dec), tubes: tubes.map(dec) };
}

// ------------------------------------------------------------------ VERGER CACHÉ
export type DonneesVerger = { pommes: V3[] };
export const ARBRE: V3 = [0, 0, 0];
export const BRECHE_V_Z = 11;
/** Pomme que Nina cueille : au bout d'une branche basse (repère local du verger). */
export const POMME_V: V3 = [3.3, 2.7, 4.7];

function verger(b: Batisseur): DonneesVerger {
  const pommes: V3[] = [];
  b.dans(VERGER, 0, () => {
    ext(b, -170, 170, -0.4, 0, -170, 170, "#6D7072");
    // herbe vive : pelouse, plages plus claires, brins et fleurs
    b.disque([0, 0.01, 0], 30, COUL.vert, 40);
    b.disque([3, 0.02, -3], 18, "#6FB43E", 36);
    b.disque([-8, 0.025, 4], 9, COUL.vertClair, 24);
    b.disque([9, 0.025, -9], 8, "#6BB844", 24);
    for (let k = 0; k < 190; k++) {
      const a = alea(k * 3) * Math.PI * 2;
      const r = Math.sqrt(alea(k * 5 + 1)) * 26;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      if (Math.abs(x) > 20.5 || z < -22 || z > 9.5) continue;
      ext(b, x, x + 0.14, 0.01, 0.35 + alea(k) * 0.5, z, z + 0.14, k % 3 ? "#4E9A34" : COUL.vertClair, 1.1);
      if (k % 5 === 0) ext(b, x + 0.2, x + 0.42, 0.01, 0.4, z, z + 0.22, k % 10 === 0 ? "#F3E6A0" : "#F2F2EA", 1.1);
    }
    // mur d'enceinte : béton gris rongé par le lierre, brèche au sud
    const mur = (x0: number, x1: number, z0: number, z1: number, h0: number, seed: number) => {
      const long = Math.max(x1 - x0, z1 - z0);
      const horiz = x1 - x0 > z1 - z0;
      for (let k = 0; k * 2.2 < long; k++) {
        const h = h0 + alea(seed + k) * 2.4;
        const a = k * 2.2;
        if (horiz) ext(b, x0 + a, Math.min(x1, x0 + a + 2.2), 0, h, z0, z1, COUL.beton[k % 4]);
        else ext(b, x0, x1, 0, h, z0 + a, Math.min(z1, z0 + a + 2.2), COUL.beton[(k + 1) % 4]);
      }
    };
    mur(-24, 24, -26, -24.8, 9, 3);
    mur(-24, -22.8, -26, 12, 9, 17);
    mur(22.8, 24, -26, 12, 9, 31);
    mur(-24, -2.2, 11, 12.4, 9, 7);
    mur(2.2, 24, 11, 12.4, 9, 11);
    ext(b, -2.2, -1.9, 0, 9.4, 10.9, 12.5, "#7C7F80");
    ext(b, 1.9, 2.2, 0, 9.4, 10.9, 12.5, "#7C7F80");
    ext(b, -2.2, 2.2, 7.4, 9.6, 10.9, 12.5, COUL.beton[2]);
    // lierre
    for (let k = 0; k < 70; k++) {
      const side = k % 4;
      const t = alea(k * 7) * 44 - 22;
      const hh = 3 + alea(k * 9) * 6;
      const w = 0.8 + alea(k * 11) * 1.6;
      const c = ["#4E8A38", "#5FA043", "#3F7A2C"][k % 3];
      if (side === 0) ext(b, t, t + w, 9 - hh, 9 + 0.3, -24.8, -24.4, c);
      else if (side === 1) ext(b, -22.8, -22.4, 9 - hh, 9.3, t * 0.7, t * 0.7 + w, c);
      else if (side === 2) ext(b, 22.4, 22.8, 9 - hh, 9.3, t * 0.7, t * 0.7 + w, c);
      else if (Math.abs(t) > 3.2) ext(b, t, t + w, 9 - hh, 9.3, 11.0 - 0.4, 11.0, c);
    }
    // pommier : tronc, fourche, branches (dont la branche basse de la pomme), couronne de feuillage
    b.cylindre([ARBRE[0], 0, ARBRE[2]], 1.35, 4.8, "#6A4A30", 8, 1.0);
    b.cylindre([ARBRE[0], 4.8, ARBRE[2]], 1.0, 3.4, "#6F4E33", 8, 0.7);
    ext(b, ARBRE[0] - 1.5, ARBRE[0] + 1.5, 0, 0.5, ARBRE[2] - 1.5, ARBRE[2] + 1.5, "#5E4029");
    const br = (a: V3, c: V3, e: number, col = "#6A4A30") => {
      const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize());
      b.geo(BOITE1, col, new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), q, new THREE.Vector3(e, e, d.length())));
    };
    br([ARBRE[0], 3.4, ARBRE[2] + 0.3], [POMME_V[0], POMME_V[1] + 0.75, POMME_V[2]], 0.5);
    ext(b, POMME_V[0] - 0.04, POMME_V[0] + 0.04, POMME_V[1] + 0.3, POMME_V[1] + 0.5, POMME_V[2] - 0.04, POMME_V[2] + 0.04, "#5A3E28");
    b.boule([POMME_V[0], POMME_V[1] + 1.15, POMME_V[2]], [1.3, 0.8, 1.2], COUL.feuille[1], 1, 3);
    br([ARBRE[0], 7.5, ARBRE[2]], [-4.6, 10.2, -7], 0.55);
    br([ARBRE[0], 7.8, ARBRE[2]], [4.8, 10.6, -7.6], 0.55);
    br([ARBRE[0], 7.0, ARBRE[2]], [-5.2, 9.0, -1], 0.5);
    br([ARBRE[0], 7.0, ARBRE[2]], [5.6, 9.2, -1.4], 0.5);
    br([ARBRE[0], 6.4, ARBRE[2]], [-2.6, 6.0, 1.6], 0.42);
    // couronne : amas de boules de feuillage
    const cx = ARBRE[0];
    const cz = ARBRE[2];
    for (let k = 0; k < 22; k++) {
      const a = alea(k * 3 + 1) * Math.PI * 2;
      const r = 1 + alea(k * 5 + 2) * 5.6;
      const y = 8.2 + alea(k * 7 + 3) * 4.2 - r * 0.18;
      const s = 2.3 + alea(k * 11 + 4) * 1.9;
      b.boule([cx + Math.sin(a) * r, y, cz + Math.cos(a) * r * 0.9], [s * 1.15, s * 0.82, s * 1.05], COUL.feuille[k % 4], 1, alea(k));
    }
    for (let k = 0; k < 8; k++) b.boule([cx + Math.sin(k * 0.8) * 6.6, 6.6 + alea(k) * 1.2, cz + Math.cos(k * 0.9) * 5.2], [1.9, 1.3, 1.9], COUL.feuille[(k + 1) % 4], 1, k);
    // pommes rouges accrochées (le tronc et la branche basse restent dégagés pour la pomme de Nina)
    for (let k = 0; k < 34; k++) {
      const a = alea(k * 13 + 5) * Math.PI * 2;
      const r = 2.6 + alea(k * 17 + 6) * 4.4;
      const p: V3 = [cx + Math.sin(a) * r, 5.3 + alea(k * 19 + 7) * 3.6, cz + Math.cos(a) * r * 0.9];
      if (Math.hypot(p[0] - POMME_V[0], p[2] - POMME_V[2]) < 1.3 && p[1] < 5) continue;
      b.boule(p, [0.34, 0.31, 0.34], COUL.pomme, 1, k);
      pommes.push(p);
    }
    // quelques pommes tombées dans l'herbe
    for (const [x, z] of [[-3.4, -2.2], [4.6, -6.3], [-5.8, -8.4], [1.6, 3.0]] as Array<[number, number]>) b.boule([x, 0.28, z], [0.3, 0.28, 0.3], "#B81E18", 1, x);
    // silhouette grise de la ville autour, qui s'efface dans la brume dorée
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      const r = 70 + alea(k * 3) * 30;
      const w = 8 + alea(k * 5) * 10;
      b.boite([Math.sin(a) * r, (10 + alea(k * 7) * 18) / 2, Math.cos(a) * r], [w, 10 + alea(k * 7) * 18, w * 0.8], k % 2 ? "#8A8E92" : "#7C8084", [0, a, 0]);
    }
  });
  return { pommes: pommes.map((p) => vg(p)) };
}

// ------------------------------------------------------------------ TOIT DE L'ÉCOLE
export const TOIT_X = 16;
export const TOIT_Z0 = -9;
export const TOIT_Z1 = 9;
export const PORTE_HANGAR: V3 = [8.4, H_TOIT, -0.6];
export const COUR_Z = -19;

function toit(b: Batisseur, L: Batisseur): { lampes: V3[] } {
  b.dans(TOIT, 0, () => {
    const H = H_TOIT;
    // cour de l'école (14 unités plus bas), école, immeubles gris alentour
    ext(b, -90, 90, -0.4, 0, -80, 80, "#82858A");
    ext(b, -26, 26, 0, 0.05, -34, -13, "#8E9092");
    for (let k = -24; k <= 24; k += 4) ext(b, k, k + 0.07, 0.05, 0.08, -34, -13, "#76797C");
    for (let k = -34; k <= -13; k += 3) ext(b, -26, 26, 0.05, 0.08, k, k + 0.07, "#76797C");
    // marelle tracée à la craie
    for (let k = 0; k < 5; k++) ext(b, -3, -1, 0.05, 0.09, -30 + k * 2.0, -28.1 + k * 2.0, k % 2 ? "#B8B6A6" : "#A8A696");
    // corps de l'école : façade nord percée de fenêtres, porte et perron
    ext(b, -TOIT_X - 1, TOIT_X + 1, 0, H, TOIT_Z0 - 1.3, TOIT_Z1 + 1.3, "#B2A992");
    for (let e = 0; e < 3; e++) for (let k = 0; k < 7; k++) {
      const x = -13.5 + k * 4.5;
      ext(b, x - 1.2, x + 1.2, 2.2 + e * 3.7, 5.4 + e * 3.7, TOIT_Z0 - 1.5, TOIT_Z0 - 1.3, "#CFC9B6");
      ext(b, x - 0.95, x + 0.95, 2.45 + e * 3.7, 5.15 + e * 3.7, TOIT_Z0 - 1.6, TOIT_Z0 - 1.3, e === 1 && k === 3 ? "#5A5E66" : COUL.vitre);
      ext(b, x - 0.05, x + 0.05, 2.45 + e * 3.7, 5.15 + e * 3.7, TOIT_Z0 - 1.62, TOIT_Z0 - 1.5, "#CFC9B6");
    }
    ext(b, -2.4, 2.4, 0, 3.4, TOIT_Z0 - 1.9, TOIT_Z0 - 1.3, "#6E6A60");
    ext(b, -2.0, 2.0, 0, 3.0, TOIT_Z0 - 2.0, TOIT_Z0 - 1.9, "#3A3733");
    ext(b, -3.2, 3.2, 0, 0.5, TOIT_Z0 - 3.4, TOIT_Z0 - 1.9, "#8E9092");
    ext(b, -TOIT_X - 1.2, TOIT_X + 1.2, H - 0.5, H + 0.15, TOIT_Z0 - 1.5, TOIT_Z1 + 1.5, "#C4BDA8");
    // surface du toit : tuiles en blocs (rangées décalées, deux tons de terre grise)
    ext(b, -TOIT_X, TOIT_X, H - 0.15, H, TOIT_Z0, TOIT_Z1, "#6E6258");
    for (let r = 0; r < 15; r++) {
      const z0 = TOIT_Z0 + r * 1.2;
      for (let k = 0; k * 1.5 < 2 * TOIT_X; k++) {
        const x0 = -TOIT_X + k * 1.5 + (r % 2 ? 0.75 : 0);
        if (x0 + 1.4 > TOIT_X) continue;
        ext(b, x0, x0 + 1.4, H, H + 0.12 + (k % 3) * 0.02, z0, z0 + 1.1, (k + r) % 3 === 0 ? "#8A7868" : (k + r) % 3 === 1 ? "#7E6E60" : "#947F6E");
      }
    }
    // parapet : bas côté vide (nord), plus haut ailleurs
    ext(b, -TOIT_X - 0.6, TOIT_X + 0.6, H, H + 0.55, TOIT_Z0 - 0.6, TOIT_Z0, "#A6A092");
    ext(b, -TOIT_X - 0.7, TOIT_X + 0.7, H + 0.55, H + 0.7, TOIT_Z0 - 0.7, TOIT_Z0 + 0.1, "#BDB7A8");
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? TOIT_X : -TOIT_X - 0.6, s > 0 ? TOIT_X + 0.6 : -TOIT_X, H, H + 1.1, TOIT_Z0, TOIT_Z1 + 0.6, "#A6A092");
      ext(b, s > 0 ? TOIT_X - 0.1 : -TOIT_X - 0.7, s > 0 ? TOIT_X + 0.7 : -TOIT_X + 0.1, H + 1.1, H + 1.25, TOIT_Z0, TOIT_Z1 + 0.7, "#BDB7A8");
    }
    ext(b, -TOIT_X, TOIT_X, H, H + 1.1, TOIT_Z1, TOIT_Z1 + 0.6, "#A6A092");
    ext(b, -TOIT_X, TOIT_X, H + 1.1, H + 1.25, TOIT_Z1 - 0.1, TOIT_Z1 + 0.7, "#BDB7A8");
    // cheminées, hangar d'escalier (porte ouverte, sombre), clocheton, aération, antenne
    for (const [x, z, h] of [[-11, -2.4, 4.8], [-4.6, 5.2, 5.6], [13.6, -7, 4.2]] as Array<[number, number, number]>) {
      ext(b, x - 1.1, x + 1.1, H, H + h, z - 1.1, z + 1.1, "#9E8F80");
      ext(b, x - 1.3, x + 1.3, H + h, H + h + 0.4, z - 1.3, z + 1.3, "#6C5F55");
      ext(b, x - 0.8, x + 0.8, H + h + 0.4, H + h + 0.42, z - 0.8, z + 0.8, "#1E1B19");
      for (let y = H + 0.6; y < H + h; y += 0.7) ext(b, x - 1.12, x + 1.12, y, y + 0.06, z - 1.12, z + 1.12, "#8A7C6E");
    }
    ext(b, 9.4, 16, H, H + 5.6, -3.6, 2.4, "#B2A992");
    ext(b, 9.2, 16.2, H + 5.6, H + 6.0, -3.8, 2.6, "#C4BDA8");
    ext(b, 9.2, 9.6, H, H + 4.1, -1.6, 0.4, "#C4BDA8");
    ext(b, 9.3, 9.45, H, H + 3.9, -1.45, 0.25, "#14110F");
    ext(b, 8.2, 9.4, H, H + 0.25, -1.8, 0.6, "#8E9092");
    ext(b, -10.5, -6.5, H, H + 3.0, -5.5, -1.5, "#B2A992");
    for (const s of [-1, 1]) for (const t of [-1, 1]) ext(b, -8.5 + s * 1.7 - 0.2, -8.5 + s * 1.7 + 0.2, H + 3.0, H + 5.6, -3.5 + t * 1.7 - 0.2, -3.5 + t * 1.7 + 0.2, "#C4BDA8");
    ext(b, -10.8, -6.2, H + 5.6, H + 6.0, -5.8, -1.2, "#8E7A68");
    b.cone([-8.5, H + 6.0, -3.5], 3.3, 2.6, "#7C6A5C", 4, Math.PI / 4);
    b.cylindre([-8.5, H + 3.1, -3.5], 0.5, 1.4, "#8A6A3A", 8, 0.8);
    ext(b, -8.1, -7.9, H + 5.0, H + 5.6, -3.7, -3.3, "#14110F");
    for (const [x, z] of [[0.4, -4.5], [-1.5, 6.5], [6.4, -7.4]] as Array<[number, number]>) {
      ext(b, x - 0.8, x + 0.8, H, H + 1.0, z - 0.8, z + 0.8, "#7C8286");
      ext(b, x - 0.95, x + 0.95, H + 1.0, H + 1.15, z - 0.95, z + 0.95, "#5E6468");
    }
    ext(b, -13.2, -13.05, H, H + 7.2, 6.6, 6.75, "#4A4D52");
    for (const y of [H + 4.6, H + 5.6, H + 6.5]) ext(b, -14.2, -12.0, y, y + 0.08, 6.6, 6.75, "#4A4D52");

    // lointain : toits des immeubles voisins qui montent dans la brume
    for (let k = 0; k < 50; k++) {
      const a = (k / 50) * Math.PI * 2;
      const r = 62 + alea(k * 3) * 36;
      const w = 9 + alea(k * 5) * 10;
      const h = 10 + alea(k * 7) * 24;
      b.boite([Math.sin(a) * r, h / 2, Math.cos(a) * r], [w, h, w * 0.9], k % 3 ? "#7C8186" : "#8A8E92", [0, a, 0]);
    }
  });
  return { lampes: [] };
}

// ------------------------------------------------------------------ COMMISSARIAT
export const CM_W = 14;
export const CM_Z0 = -10;
export const CM_Z1 = 6;
export const CM_H = 12;
export const BUREAU = { x0: 3.0, x1: 10.0, z0: -8.4, z1: -4.4, h: 2.0 };
export const LAMPE_VERTE: V3 = [4.6, 2.0, -6.4]; // base de la lampe (repère local)
export const FENETRE_CM = { x0: -10.5, x1: -4.0, y0: 3.8, y1: 8.8 };
export const DIST_CM = { x: -11.4, z: -8.8 };

function commissariat(b: Batisseur, L: Batisseur) {
  b.dans(COMMIS, 0, () => {
    const W = CM_W;
    // sol en damier gris, plafond, murs
    for (let i = -7; i < 7; i++) for (let j = -5; j < 3; j++) ext(b, i * 2, i * 2 + 2, -0.2, 0, j * 2, j * 2 + 2, (i + j) % 2 ? "#8E9396" : "#767B80");
    b.quad([-W, CM_H, CM_Z0], [-W, CM_H, CM_Z1], [W, CM_H, CM_Z1], [W, CM_H, CM_Z0], "#B8B6AA");
    b.quad([-W, CM_H, CM_Z0], [W, CM_H, CM_Z0], [W, CM_H, CM_Z1], [-W, CM_H, CM_Z1], "#B8B6AA");
    // mur du fond : haut beige sale, lambris vert-de-gris
    ext(b, -W - 0.6, W + 0.6, 0, CM_H, CM_Z0 - 0.6, CM_Z0, "#B5AE98");
    ext(b, -W, W, 0, 3.4, CM_Z0, CM_Z0 + 0.12, "#7E8F86");
    ext(b, -W, W, 3.4, 3.6, CM_Z0, CM_Z0 + 0.2, "#D2CCB8");
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? W : -W - 0.6, s > 0 ? W + 0.6 : -W, 0, CM_H, CM_Z0, CM_Z1, "#A9A28E");
      ext(b, s > 0 ? W - 0.12 : -W, s > 0 ? W : -W + 0.12, 0, 3.4, CM_Z0, CM_Z1, "#7E8F86");
    }
    // fenêtre à store (rais de lumière froids) sur le mur du fond
    const f = FENETRE_CM;
    ext(b, f.x0 - 0.3, f.x1 + 0.3, f.y0 - 0.3, f.y1 + 0.3, CM_Z0 + 0.1, CM_Z0 + 0.3, "#D2CCB8");
    ext(L, f.x0, f.x1, f.y0, f.y1, CM_Z0 + 0.3, CM_Z0 + 0.4, "#CFE0F0", 1.1);
    for (let y = f.y0; y < f.y1; y += 0.5) ext(b, f.x0 - 0.1, f.x1 + 0.1, y, y + 0.22, CM_Z0 + 0.4, CM_Z0 + 0.5, "#B8BDC2");
    // plan de la ville (dessiné par Decor) : cadre de bois
    ext(b, 1.8, 10.6, 4.6, 10.4, CM_Z0 + 0.1, CM_Z0 + 0.3, "#5C4A38");
    // bureau du capitaine : plateau, caissons, chaise, papiers, lampe verte
    const d = BUREAU;
    ext(b, d.x0, d.x1, d.h - 0.2, d.h, d.z0, d.z1, COUL.boisClair);
    for (const x of [d.x0 + 0.1, d.x1 - 1.9]) ext(b, x, x + 1.8, 0, d.h - 0.2, d.z0 + 0.2, d.z1 - 0.2, COUL.bois);
    for (const x of [d.x0 + 0.1, d.x1 - 1.9]) for (let k = 0; k < 3; k++) ext(b, x + 0.1, x + 1.7, 0.2 + k * 0.55, 0.7 + k * 0.55, d.z1 - 0.22, d.z1 - 0.16, "#7E6850");
    ext(b, d.x0 + 0.4, d.x0 + 1.4, d.h, d.h + 0.12, d.z0 + 0.5, d.z0 + 1.5, "#D8D2C0");
    ext(b, d.x0 + 0.5, d.x0 + 1.6, d.h, d.h + 0.35, d.z1 - 1.5, d.z1 - 0.7, "#D8D2C0");
    ext(b, d.x1 - 2.6, d.x1 - 1.0, d.h, d.h + 0.55, d.z0 + 0.6, d.z0 + 1.6, "#3A3F46");
    ext(b, d.x1 - 2.5, d.x1 - 1.1, d.h + 0.55, d.h + 0.7, d.z0 + 0.7, d.z0 + 1.5, "#2A2E33");
    ext(b, 5.8, 8.2, 0, 3.4, d.z0 - 1.3, d.z0 - 0.2, "#3C3A36");
    ext(b, 6.0, 8.0, 3.4, 5.4, d.z0 - 1.3, d.z0 - 0.7, "#3C3A36");
    const l = LAMPE_VERTE;
    ext(b, l[0] - 0.5, l[0] + 0.5, l[1], l[1] + 0.12, l[2] - 0.5, l[2] + 0.5, "#2A3A2E");
    ext(b, l[0] - 0.07, l[0] + 0.07, l[1] + 0.12, l[1] + 1.6, l[2] - 0.07, l[2] + 0.07, "#B9A24A");
    ext(b, l[0] - 0.55, l[0] + 0.25, l[1] + 1.55, l[1] + 1.75, l[2] - 0.55, l[2] + 0.55, "#2F8A55");
    ext(b, l[0] - 0.4, l[0] + 0.15, l[1] + 1.4, l[1] + 1.56, l[2] - 0.4, l[2] + 0.4, "#FFE9A0", 1.3);
    // fichiers : armoires à tiroirs, dossiers
    for (let k = 0; k < 4; k++) {
      const z = -8.2 + k * 1.7;
      ext(b, -W, -W + 2.2, 0, 5.4, z, z + 1.6, "#747A80");
      for (let r = 0; r < 4; r++) {
        ext(b, -W + 2.2, -W + 2.26, 0.2 + r * 1.25, 1.2 + r * 1.25, z + 0.1, z + 1.5, "#8A9096");
        ext(b, -W + 2.26, -W + 2.34, 0.55 + r * 1.25, 0.75 + r * 1.25, z + 0.55, z + 1.05, "#2A2E33");
      }
    }
    ext(b, -W + 0.1, -W + 2.3, 5.4, 5.5, -8.2, -1.6, "#5E6468");
    for (let k = 0; k < 8; k++) ext(b, -W + 0.3 + (k % 2) * 0.9, -W + 1.0 + (k % 2) * 0.9, 5.5, 6.3 + (k % 3) * 0.3, -8.0 + k * 0.85, -7.5 + k * 0.85, ["#C9C2A8", "#8C8F94", "#B5AE98"][k % 3]);
    // petit distributeur de gélules du commissariat (mur gauche du fond)
    ext(b, DIST_CM.x - 1.2, DIST_CM.x + 1.2, 0, 5.2, DIST_CM.z - 0.9, DIST_CM.z + 0.9, COUL.metal);
    // banc d'attente et poubelle
    ext(b, 8.6, 12.2, 0.9, 1.1, 0.4, 1.9, COUL.boisClair);
    for (const x of [8.8, 12.0]) ext(b, x - 0.1, x + 0.1, 0, 0.9, 0.5, 1.8, "#3A3F46");
    // tubes de néon
    for (const [x, z] of [[-8, -4], [0, -4], [8, -4], [-8, 2], [0, 2], [8, 2]] as Array<[number, number]>) {
      ext(L, x - 2, x + 2, CM_H - 0.5, CM_H - 0.3, z - 0.2, z + 0.2, COUL.froid, 1.5);
      ext(b, x - 2.1, x + 2.1, CM_H - 0.3, CM_H, z - 0.3, z + 0.3, COUL.sombre);
    }
  });
}

// ------------------------------------------------------------------ CUISINE (souvenir de la famine)
export const KU = { x: 9, z0: -8, z1: 5.5, h: 9 };
export const TABLE_K = { x0: -3.8, x1: 3.8, z0: -5.0, z1: -1.8, h: 1.55 };
export const PAIN_K: V3 = [0, TABLE_K.h, -2.6];
export const FENETRE_K = { x0: 3.0, x1: 7.0, y0: 3.4, y1: 7.0 };

function cuisine(b: Batisseur, L: Batisseur) {
  b.dans(CUISINE, 0, () => {
    const W = KU.x;
    // plancher, plafond, murs, plinthes
    for (let k = 0; k < 14; k++) ext(b, -W + k * 1.3, -W + k * 1.3 + 1.25, -0.2, 0, KU.z0, KU.z1, k % 2 ? "#8E6C48" : "#82623F");
    b.quad([-W, KU.h, KU.z0], [-W, KU.h, KU.z1], [W, KU.h, KU.z1], [W, KU.h, KU.z0], "#9A8260");
    b.quad([-W, KU.h, KU.z0], [W, KU.h, KU.z0], [W, KU.h, KU.z1], [-W, KU.h, KU.z1], "#9A8260");
    for (const x of [-6, -2, 2, 6]) ext(b, x - 0.3, x + 0.3, KU.h - 0.4, KU.h, KU.z0, KU.z1, "#6E5436");
    ext(b, -W - 0.6, W + 0.6, 0, KU.h, KU.z0 - 0.6, KU.z0, "#B09468");
    ext(b, -W, W, 0, 0.5, KU.z0, KU.z0 + 0.1, "#5E4630");
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? W : -W - 0.6, s > 0 ? W + 0.6 : -W, 0, KU.h, KU.z0, KU.z1, "#A98C60");
      ext(b, s > 0 ? W - 0.1 : -W, s > 0 ? W : -W + 0.1, 0, 0.5, KU.z0, KU.z1, "#5E4630");
    }
    // fenêtre (mur de droite) : une lumière pâle, un voisin maigre derrière
    const f = FENETRE_K;
    ext(b, f.x0 - 0.3, f.x1 + 0.3, f.y0 - 0.3, f.y1 + 0.3, KU.z0 + 0.1, KU.z0 + 0.3, "#6E5436");
    ext(L, f.x0, f.x1, f.y0, f.y1, KU.z0 + 0.3, KU.z0 + 0.4, "#FFE8B8", 1.1);
    ext(b, (f.x0 + f.x1) / 2 - 0.08, (f.x0 + f.x1) / 2 + 0.08, f.y0, f.y1, KU.z0 + 0.4, KU.z0 + 0.5, "#6E5436");
    ext(b, f.x0, f.x1, (f.y0 + f.y1) / 2 - 0.08, (f.y0 + f.y1) / 2 + 0.08, KU.z0 + 0.4, KU.z0 + 0.5, "#6E5436");
    // table (plateau, pieds), deux tabourets, assiettes vides
    const t = TABLE_K;
    ext(b, t.x0, t.x1, t.h - 0.2, t.h, t.z0, t.z1, "#9C7A50");
    for (const x of [t.x0 + 0.3, t.x1 - 0.5]) for (const z of [t.z0 + 0.2, t.z1 - 0.4]) ext(b, x, x + 0.25, 0, t.h - 0.2, z, z + 0.25, "#6E5436");
    for (const x of [-2.4, 2.4]) {
      ext(b, x - 0.55, x + 0.55, 1.35, 1.5, -0.9, 0.2, "#8E6C48");
      for (const dx of [-0.45, 0.45]) for (const dz of [-0.8, 0.1]) ext(b, x + dx - 0.07, x + dx + 0.07, 0, 1.35, dz - 0.07, dz + 0.07, "#6E5436");
    }
    for (const x of [-2.5, -0.9, 1.6, 2.7]) {
      b.cylindre([x, t.h, -2.7], 0.5, 0.06, "#D8D2C0", 10);
      b.cylindre([x, t.h + 0.06, -2.7], 0.3, 0.02, "#B8B2A0", 10);
    }
    // planche à pain et miche : le DERNIER pain (au centre de la table)
    ext(b, PAIN_K[0] - 1.05, PAIN_K[0] + 1.05, PAIN_K[1], PAIN_K[1] + 0.1, PAIN_K[2] - 0.7, PAIN_K[2] + 0.7, "#B08A58");
    // poêle froid, casseroles, étagères vides, buffet aux portes ouvertes
    ext(b, -8.6, -4.6, 0, 3.2, KU.z0 + 0.2, KU.z0 + 2.4, "#3A3A3C");
    ext(b, -8.6, -4.6, 3.2, 3.4, KU.z0 + 0.1, KU.z0 + 2.5, "#2C2C2E");
    b.cylindre([-6.6, 3.4, KU.z0 + 1.3], 0.7, 0.8, "#52504E", 10);
    ext(b, -6.0, -5.2, 3.4, 3.46, KU.z0 + 0.8, KU.z0 + 1.0, "#6E6A64");
    for (const y of [4.6, 6.2]) ext(b, -3.4, 1.6, y, y + 0.14, KU.z0 + 0.1, KU.z0 + 0.9, "#7E603C");
    for (const [x, y] of [[-2.2, 4.74], [-0.8, 6.34]] as Array<[number, number]>) b.cylindre([x, y, KU.z0 + 0.5], 0.28, 0.5, "#C6BC98", 8);
    ext(b, -3.2, -3.0, 4.6, 6.4, KU.z0 + 0.1, KU.z0 + 0.3, "#6E5436");
    for (const [x, y] of [[-7.2, 6.6], [-6.2, 6.9], [-5.2, 6.5]] as Array<[number, number]>) {
      b.cylindre([x, y, KU.z0 + 0.5], 0.4, 0.5, "#7A6A58", 8, 0.34);
    }
    ext(b, 5.6, 8.6, 0, 3.0, KU.z0 + 0.1, KU.z0 + 1.9, "#7E603C");
    ext(b, 5.8, 6.4, 0.2, 2.9, KU.z0 + 1.9, KU.z0 + 2.4, "#6E5436");
    ext(b, 5.9, 8.3, 1.6, 1.7, KU.z0 + 0.4, KU.z0 + 1.9, "#C9B58E");
    // petite chaise de l'enfant, panier vide, torchon
    ext(b, -2.4, -1.7, 0, 1.0, 1.4, 2.1, "#8E6C48");
    ext(b, -2.4, -1.7, 1.0, 2.0, 1.95, 2.1, "#8E6C48");
    ext(b, -7.2, -5.6, 0, 1.2, 0.8, 2.4, "#A07E50");
    for (let y = 0.3; y < 1.2; y += 0.3) ext(b, -7.25, -5.55, y, y + 0.06, 0.75, 2.45, "#7E603C");
    // mur sud (derrière la mère et l'enfant) : porte, traits de jours, patère
    ext(b, -W - 0.6, W + 0.6, 0, KU.h, KU.z1, KU.z1 + 0.6, "#B09468");
    ext(b, -W, W, 0, 0.5, KU.z1 - 0.1, KU.z1, "#5E4630");
    ext(b, 4.6, 7.4, 0, 6.6, KU.z1 - 0.3, KU.z1, "#6E5436");
    ext(b, 4.9, 7.1, 0.1, 6.3, KU.z1 - 0.35, KU.z1 - 0.3, "#8A6A46");
    ext(b, 6.55, 6.8, 3.0, 3.3, KU.z1 - 0.45, KU.z1 - 0.35, "#C9A24A");
    ext(b, -8.2, -8.0, 4.6, 5.0, KU.z1 - 0.2, KU.z1, "#4A3A2A");
    // lit-cage lumineux du souvenir : un rais de fenêtre au sol
    ext(L, 3.2, 6.8, 0.0, 0.03, -4.5, -0.5, "#FFE8B8", 0.6);
  });
}

// ------------------------------------------------------------------ Construction
export type ZonesFaim = {
  rue: THREE.BufferGeometry;
  rueLum: THREE.BufferGeometry;
  verger: THREE.BufferGeometry;
  toit: THREE.BufferGeometry;
  toitLum: THREE.BufferGeometry;
  commis: THREE.BufferGeometry;
  commisLum: THREE.BufferGeometry;
  cuisine: THREE.BufferGeometry;
  cuisineLum: THREE.BufferGeometry;
  donneesRue: DonneesRue;
  donneesVerger: DonneesVerger;
};
export function construireFaimmemoire(): ZonesFaim {
  const R = new Batisseur(false);
  const RL = new Batisseur(false);
  const dr = rue(R, RL);
  const V = new Batisseur(false);
  const dv = verger(V);
  const T = new Batisseur(false);
  const TL = new Batisseur(false);
  toit(T, TL);
  const C = new Batisseur(true);
  const CL = new Batisseur(false);
  commissariat(C, CL);
  const K = new Batisseur(true);
  const KL = new Batisseur(false);
  cuisine(K, KL);
  return {
    rue: R.construire(),
    rueLum: RL.construire(),
    verger: V.construire(),
    toit: T.construire(),
    toitLum: TL.construire(),
    commis: C.construire(),
    commisLum: CL.construire(),
    cuisine: K.construire(),
    cuisineLum: KL.construire(),
    donneesRue: dr,
    donneesVerger: dv,
  };
}
