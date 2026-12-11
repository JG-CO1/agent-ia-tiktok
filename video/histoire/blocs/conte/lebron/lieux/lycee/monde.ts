/**
 * Lieu « lycee » (vidéo LeBron) — géométrie fixe, fusionnée par zones teintées. Aucun logo, aucun nom d'établissement, aucun numéro.
 *  - GYMNASE (origine) : murs vert sapin à soubassement or, parquet chaud, raquettes vertes, lignes or et crème, grandes tribunes nord (9 rangs), petite tribune sud,
 *    banc d'équipe, chaises des recruteurs, deux caméras de télévision génériques sur trépied, rampes de lampes au plafond, porte du couloir à l'ouest.
 *  - FAÇADE (OFF_F) : lycée de briques à tour centrale (aucune inscription), fenêtres à encadrement de pierre, perron, pelouse, allée, arbres, réverbères ; ville lointaine.
 *  - FOOTBALL (OFF_T) : terrain rayé, lignes blanches SANS chiffres, poteaux jaunes, piste, tribune nord, quatre pylônes d'éclairage.
 *  - STUDIO (OFF_S) : sol sombre, fond arrondi vert, boîtes à lumière sur pieds, grille de plafond.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "../../outils-b/pure";
import { BANC, OFF_F, OFF_S, OFF_T, TABLE, H_TABLE } from "./histoire";

export type ZonesLycee = {
  gym: THREE.BufferGeometry;
  gymLampes: THREE.BufferGeometry;
  foule: [THREE.BufferGeometry, THREE.BufferGeometry, THREE.BufferGeometry];
  table: THREE.BufferGeometry;
  facade: THREE.BufferGeometry;
  facadeFen: THREE.BufferGeometry;
  ville: THREE.BufferGeometry;
  villeFen: THREE.BufferGeometry;
  foot: THREE.BufferGeometry;
  footLampes: THREE.BufferGeometry;
  footFoule: THREE.BufferGeometry;
  studio: THREE.BufferGeometry;
  studioLum: THREE.BufferGeometry;
};

export const C = {
  vert: "#1F5A3A",
  vertS: "#163F2A",
  vertMur: "#1B4A33",
  or: "#D9AE3A",
  orS: "#A8832A",
  creme: "#F2E6C0",
  parquetA: "#D69B57",
  parquetB: "#CB904E",
  brique: "#8C3B2A",
  briqueS: "#6E2E22",
  pierre: "#E2D3B0",
};
const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#E6B98F", "#A8734C", "#B58463", "#5E3E2A", "#F0C4A0"];
const HAUTS_GYM = ["#1F5A3A", "#E8C14A", "#F2F2F2", "#1F5A3A", "#D9AE3A", "#2E6B48", "#F2F2F2", "#7A8A9A", "#B8584A", "#1F5A3A"];
const HAUTS_FOOT = ["#1F5A3A", "#E8C14A", "#F2F2F2", "#2E6B48", "#3A4A6A", "#8A6A3A"];
const CHEVEUX = ["#17120F", "#3A2A1E", "#0C0A09", "#5A4030", "#8A6A3A"];

/** Tribunes du gymnase (partagées avec le décor) */
export const TRIB_N = { n: 9, z0: -14.8, pas: 1.85, h0: 0.8, dh: 1.0 };
export const TRIB_S = { n: 5, z0: 21.2, pas: 1.85, h0: 0.8, dh: 1.0 };
export const GYM = { x: 30, zN: -32.5, zS: 31, h: 22 };

/** Un spectateur en blocs (corps, tête, cheveux, parfois un bras levé). */
function spectateur(B: Batisseur, x: number, y: number, z: number, id: number, hauts: string[], ry = 0) {
  const hh = 1.45 + alea(id + 13) * 0.35;
  B.boite([x, y + hh / 2 - 1.1, z], [1.0, hh + 1.1, 0.78], hauts[Math.floor(alea(id + 19) * hauts.length)], [0, ry, 0]);
  B.boite([x, y + hh + 0.42, z], [0.7, 0.7, 0.7], PEAUX[Math.floor(alea(id + 23) * PEAUX.length)], [0, ry, 0]);
  B.boite([x, y + hh + 0.8, z], [0.74, 0.2, 0.74], CHEVEUX[Math.floor(alea(id + 29) * CHEVEUX.length)], [0, ry, 0]);
  if (alea(id + 31) < 0.28) B.boite([x + 0.66, y + hh * 0.75, z], [0.24, hh * 0.95, 0.24], PEAUX[Math.floor(alea(id + 37) * PEAUX.length)]);
}

export function construireLycee(): ZonesLycee {
  // =============================================================== GYMNASE
  const G = new Batisseur(false);
  const GL = new Batisseur(false);
  const FA = new Batisseur(false);
  const FB = new Batisseur(false);
  const FC = new Batisseur(false);
  const TB = new Batisseur(false);
  const g = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => G.boite([x, y, z], [sx, sy, sz], c);
  // sol hors terrain (caoutchouc vert sombre) et parquet en lattes
  g(0, -0.06, -1, 62, 0.1, 66, "#1A2E22");
  for (let i = 0; i < 26; i++) g(-26 + i * 2 + 1, 0.0, 0, 2.0, 0.1, 27.5, i % 2 ? C.parquetA : C.parquetB);
  const ligne = (cx: number, cz: number, w: number, d: number, c = C.creme) => g(cx, 0.08, cz, w, 0.04, d, c);
  // raquettes vertes, rond central or
  for (const s of [-1, 1]) g(s * 18.0, 0.07, 0, 8.6, 0.04, 6.0, C.vert);
  for (let k = 0; k < 48; k++) {
    const a = (k / 48) * Math.PI * 2;
    G.boite([3.4 * Math.cos(a), 0.075, 3.4 * Math.sin(a)], [0.75, 0.04, 0.75], C.or);
  }
  G.boite([0, 0.07, 0], [2.6, 0.04, 2.6], C.vert, [0, Math.PI / 4, 0]);
  ligne(0, -12, 44.3, 0.3, C.or);
  ligne(0, 12, 44.3, 0.3, C.or);
  ligne(-22, 0, 0.3, 24.3, C.or);
  ligne(22, 0, 0.3, 24.3, C.or);
  ligne(0, 0, 0.3, 24);
  for (const s of [-1, 1]) {
    ligne(s * 18.0, -3.0, 8.6, 0.25);
    ligne(s * 18.0, 3.0, 8.6, 0.25);
    ligne(s * 13.7, 0, 0.25, 6.0);
    for (let k = 0; k <= 30; k++) {
      const a = -1.2 + (2.4 * k) / 30;
      ligne(s * (20.3 - 10.6 * Math.cos(a)), 10.6 * Math.sin(a), 0.7, 0.25);
    }
    for (let k = 0; k < 16; k++) {
      const a = -Math.PI / 2 + (Math.PI * k) / 15;
      ligne(s * (13.7 - 3.0 * Math.cos(a)), 3.0 * Math.sin(a), 0.5, 0.22);
    }
  }
  // murs : vert sapin, soubassement or, frise crème
  const mur = (x: number, z: number, sx: number, sz: number) => {
    g(x, GYM.h / 2, z, sx, GYM.h, sz, C.vertMur);
    const dx = sx < 1 ? (x > 0 ? -0.35 : 0.35) : 0;
    const dz = sz < 1 ? (z > 0 ? -0.35 : 0.35) : 0;
    g(x + dx, 1.6, z + dz, sx < 1 ? 0.2 : sx, 3.2, sz < 1 ? 0.2 : sz, C.orS);
    g(x + dx * 1.2, 3.35, z + dz * 1.2, sx < 1 ? 0.25 : sx, 0.3, sz < 1 ? 0.25 : sz, C.creme);
    g(x + dx * 1.2, 12.0, z + dz * 1.2, sx < 1 ? 0.25 : sx, 0.5, sz < 1 ? 0.25 : sz, C.or);
  };
  mur(0, GYM.zN, 61, 0.6);
  mur(0, GYM.zS, 61, 0.6);
  mur(GYM.x, -1, 0.6, 64);
  mur(-GYM.x, -1, 0.6, 64);
  // porte du couloir (mur ouest) : chambranle or, ouverture sombre éclairée de l'intérieur
  g(-GYM.x + 0.45, 3.4, 7.0, 0.3, 6.8, 6.4, C.or);
  g(-GYM.x + 0.55, 3.1, 7.0, 0.3, 6.2, 5.4, "#F6E7B8");
  // plafond, charpente, rampes de lampes
  g(0, GYM.h + 0.2, -1, 61, 0.4, 64, "#1E2A24");
  for (let x = -26; x <= 26.1; x += 6.5) g(x, GYM.h - 0.8, -1, 0.6, 1.2, 63, "#2E3A33");
  for (let z = -28; z <= 26; z += 9) g(0, GYM.h - 1.5, z, 60, 0.4, 0.4, "#2E3A33");
  for (let x = -21; x <= 21.1; x += 7) for (let z = -18; z <= 12.1; z += 7.5) {
    g(x, GYM.h - 1.0, z, 3.2, 0.5, 1.6, "#3A463E");
    GL.boite([x, GYM.h - 1.3, z], [2.8, 0.15, 1.3], "#FFF4D6");
  }
  // tribunes nord : gradins, planches, rambarde ; tribunes sud (plus petites)
  const tribune = (T: typeof TRIB_N, dir: 1 | -1) => {
    for (let k = 0; k < T.n; k++) {
      const y = T.h0 + k * T.dh;
      const z = T.z0 + dir * k * T.pas;
      g(0, y / 2, z, 56, y, T.pas, k % 2 ? "#5E4630" : "#6A4F35");
      g(0, y + 0.06, z, 56, 0.14, T.pas - 0.06, "#B88A52");
      g(0, y - 0.25, z - dir * T.pas / 2, 56, 0.4, 0.1, C.vert);
    }
    const zr = T.z0 - dir * T.pas * 0.6;
    g(0, 1.7, zr, 56, 0.1, 0.1, "#9AA09A");
    for (let x = -28; x <= 28.1; x += 4) g(x, 0.85, zr, 0.12, 1.7, 0.12, "#9AA09A");
  };
  tribune(TRIB_N, -1);
  tribune(TRIB_S, 1);
  // la foule (trois groupes qui bondissent en décalage)
  const GR = [FA, FB, FC];
  let id = 0;
  for (const [T, dir] of [[TRIB_N, -1], [TRIB_S, 1]] as Array<[typeof TRIB_N, 1 | -1]>) {
    for (let k = 0; k < T.n; k++) {
      const y = T.h0 + k * T.dh + 0.14;
      const z = T.z0 + dir * k * T.pas + dir * 0.1;
      for (let x = -26.5; x <= 26.6; x += 1.38) {
        id++;
        if (alea(id * 3.1 + 7) < 0.08) continue;
        spectateur(GR[id % 3], x + (alea(id + 11) - 0.5) * 0.4, y, z + (alea(id + 17) - 0.5) * 0.3, id, HAUTS_GYM, dir === 1 ? Math.PI : 0);
      }
    }
  }
  // paniers (structure fixée au sol derrière la ligne de fond)
  for (const s of [-1, 1] as const) {
    g(s * 25.2, 0.6, 0, 1.6, 1.2, 2.2, C.vert); // embase
    g(s * 25.2, 5.6, 0, 0.45, 10, 0.45, "#5B636E");
    g(s * 23.5, 8.0, 0, 3.6, 0.35, 0.35, "#5B636E");
    g(s * 22.3, 6.9, 0, 0.3, 2.4, 0.3, "#5B636E");
    g(s * 21.55, 6.0, 0, 0.2, 2.9, 4.8, "#F4F4F4"); // panneau
    g(s * 21.43, 5.8, 0, 0.06, 1.1, 1.7, C.or);
    g(s * 21.4, 5.8, 0, 0.06, 0.8, 1.3, "#F4F4F4");
    g(s * 21.05, 5.0, 0, 0.8, 0.12, 0.12, "#E56A24");
  }
  // bord de terrain sud : banc d'équipe, chaises des recruteurs, table de marque, caméras de télévision génériques
  g(BANC[0], 0.47, BANC[2], 8.0, 0.14, 1.0, "#6A4F35");
  g(BANC[0], 0.22, BANC[2], 7.6, 0.44, 0.7, "#3A463E");
  g(BANC[0], 1.4, BANC[2] + 0.62, 8.0, 1.5, 0.2, C.vert);
  for (let j = 0; j < 4; j++) {
    const x = 2.4 + j * 2.5;
    g(x, 0.48, 14.5, 1.1, 0.12, 1.1, "#2A2E36");
    g(x, 1.2, 15.05, 1.1, 1.4, 0.12, "#2A2E36");
    for (const dx of [-0.45, 0.45]) g(x + dx, 0.24, 14.5, 0.1, 0.48, 0.9, "#7A7F88");
  }
  g(-1.5, 0.8, 16.6, 6.0, 1.6, 1.3, C.vertS);
  g(-1.5, 1.66, 16.6, 6.2, 0.12, 1.5, C.or);
  for (const [x, z] of [[-14.5, 17.4], [12.5, 17.4]] as Array<[number, number]>) {
    for (const a of [0, 2.1, 4.2]) G.boite([x + Math.sin(a) * 0.45, 1.0, z + Math.cos(a) * 0.45], [0.09, 2.1, 0.09], "#4A4E56", [Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22]);
    g(x, 2.05, z, 0.5, 0.25, 0.5, "#2A2E36");
    g(x, 2.55, z - 0.35, 0.75, 0.75, 1.5, "#1C1E24"); // corps de la caméra
    g(x, 2.55, z - 1.2, 0.5, 0.5, 0.3, "#3A3E48"); // objectif
    g(x, 3.05, z - 0.2, 0.4, 0.25, 0.7, "#2A2E36");
  }
  // bannières unies (sans texte) sur les murs est et ouest
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const z = -16 + i * 9;
    if (s === -1 && i === 2) continue; // la porte
    g(s * (GYM.x - 0.45), 14.5, z, 0.15, 5.0, 3.0, i % 2 ? C.or : C.vert);
    g(s * (GYM.x - 0.5), 12.2, z, 0.2, 0.4, 3.0, i % 2 ? C.vert : C.or);
  }
  // cadre du tableau de score (mur ouest, la face lumineuse est dans le décor)
  g(-GYM.x + 0.5, 15.5, -9, 0.4, 5.0, 10.6, "#20262A");
  // table des trophées (nappe verte à liseré or)
  TB.boite([TABLE[0], H_TABLE / 2, TABLE[2]], [8.4, H_TABLE, 1.9], C.vert);
  TB.boite([TABLE[0], H_TABLE - 0.08, TABLE[2]], [8.6, 0.16, 2.1], C.or);
  TB.boite([TABLE[0], 0.5, TABLE[2] + 0.97], [8.4, 0.2, 0.04], C.or);

  // =============================================================== FAÇADE
  const F = new Batisseur(false);
  const FF = new Batisseur(false);
  const V = new Batisseur(false);
  const VF = new Batisseur(false);
  const [ox, , oz] = OFF_F;
  const f = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => F.boite([ox + x, y, oz + z], [sx, sy, sz], c);
  // sol : pelouse, allée, perron, rue, trottoirs
  f(0, -0.08, 30, 220, 0.1, 120, "#4A7536");
  for (let i = 0; i < 26; i++) f(-90 + i * 7.2, -0.04, 30, 3.6, 0.05, 110, i % 2 ? "#507C3A" : "#47713A");
  f(0, 0.0, 26, 4.6, 0.08, 46, "#CDBF9E");
  f(0, 0.0, 52, 220, 0.08, 9, "#34363E");
  f(0, 0.06, 46.6, 220, 0.12, 2.0, "#B9B2A2");
  for (let x = -100; x <= 100; x += 8) f(x, 0.05, 52, 3.2, 0.06, 0.25, "#D9C878");
  // bâtiment principal (briques, bandeaux de pierre, corniche), toit d'ardoise
  f(0, 7.2, -12, 54, 14.4, 16, C.brique);
  for (let y = 1.2; y < 14; y += 0.9) f(0, y, -3.98, 54.02, 0.06, 0.06, C.briqueS);
  f(0, 0.5, -3.85, 54.4, 1.0, 0.4, C.pierre);
  f(0, 7.0, -3.8, 54.4, 0.45, 0.5, C.pierre);
  f(0, 14.3, -3.7, 55, 0.8, 0.8, C.pierre);
  f(0, 15.2, -12, 54.6, 1.4, 16.6, "#3E4450");
  f(0, 16.3, -12, 50, 1.2, 12, "#353A44");
  // fenêtres (deux étages) : encadrement de pierre, vitre (zone dynamique), arc
  for (let x = -24; x <= 24.1; x += 4.4) {
    if (Math.abs(x) < 7.5) continue;
    for (const y of [3.6, 10.4]) {
      f(x, y, -3.85, 2.5, 4.0, 0.3, C.pierre);
      f(x, y + 2.25, -3.82, 1.6, 0.5, 0.36, C.pierre);
      FF.boite([ox + x, y, oz - 3.66], [1.9, 3.4, 0.1], "#C8D4DE");
      f(x, y, -3.6, 0.14, 3.4, 0.14, C.pierre);
      f(x, y + 0.4, -3.6, 1.9, 0.12, 0.14, C.pierre);
    }
  }
  // tour centrale : briques, chaînage de pierre, grande fenêtre cintrée, clocher (ouvertures sombres), toit pointu
  f(0, 13, -6, 13, 26, 12, C.brique);
  for (let y = 1.2; y < 26; y += 0.9) f(0, y, 0.02, 13.02, 0.06, 0.06, C.briqueS);
  for (const s of [-1, 1]) for (let y = 1; y < 26; y += 2.2) f(s * 6.3, y, 0.05, 0.7, 1.1, 0.3, C.pierre);
  f(0, 26.4, -6, 13.8, 0.9, 12.8, C.pierre);
  F.pignon([ox, 26.85, oz - 6], 14.2, 8, 12.6, "#3E4450");
  f(0, 11.5, 0.12, 5.6, 6.4, 0.3, C.pierre);
  FF.boite([ox, 11.3, oz + 0.3], [4.6, 5.6, 0.1], "#C8D4DE");
  f(0, 11.3, 0.38, 0.18, 5.6, 0.14, C.pierre);
  f(0, 12.4, 0.38, 4.6, 0.16, 0.14, C.pierre);
  f(0, 14.9, 0.15, 3.6, 0.9, 0.36, C.pierre);
  for (const x of [-3.2, 0, 3.2]) {
    f(x, 21.5, 0.1, 2.0, 3.6, 0.3, C.pierre);
    f(x, 21.4, 0.2, 1.4, 3.0, 0.2, "#1A1714");
  }
  // portail : encadrement de pierre, double porte vert sapin, poignées or ; perron de trois marches ; deux lanternes
  f(0, 3.3, 0.2, 6.4, 6.6, 0.5, C.pierre);
  f(0, 2.75, 0.4, 4.4, 5.5, 0.2, "#1E4A30");
  f(0, 2.75, 0.52, 0.12, 5.4, 0.1, "#12301F");
  for (const s of [-1, 1]) {
    f(s * 1.1, 1.6, 0.52, 1.5, 1.8, 0.08, "#235638");
    f(s * 1.1, 3.9, 0.52, 1.5, 1.8, 0.08, "#235638");
    f(s * 0.35, 2.6, 0.6, 0.12, 0.6, 0.12, C.or);
  }
  for (let k = 0; k < 3; k++) f(0, 0.1 + k * 0.1, 3.0 - k * 0.8, 9 - k * 1.2, 0.2 + k * 0.2, 0.8, "#CFC6B4");
  for (const s of [-1, 1]) {
    f(s * 4.1, 4.2, 0.6, 0.5, 0.9, 0.5, "#2A2620");
    FF.boite([ox + s * 4.1, 4.2, oz + 0.9], [0.36, 0.6, 0.1], "#F6D89A");
  }
  // arbres, haies, réverbères le long de l'allée
  for (const [x, z, h] of [[-13, 9, 7.5], [13, 10, 8], [-21, 20, 9], [22, 19, 8.5], [-11, 31, 7], [12, 32, 7.5], [-30, 8, 9], [31, 7, 9.5]] as Array<[number, number, number]>) {
    f(x, h * 0.3, z, 0.7, h * 0.6, 0.7, "#5A3E2A");
    F.boule([ox + x, h * 0.7, oz + z], [h * 0.32, h * 0.3, h * 0.32], "#3E6A2E", 0, x);
    F.boule([ox + x + 0.8, h * 0.88, oz + z - 0.4], [h * 0.22, h * 0.2, h * 0.22], "#4F7D36", 0, z);
  }
  for (const s of [-1, 1]) f(s * 16, 0.7, -2.4, 18, 1.4, 1.4, "#2F5A2A");
  for (let z = 8; z <= 40; z += 10) for (const s of [-1, 1]) {
    f(s * 3.4, 2.4, z, 0.18, 4.8, 0.18, "#2A2E36");
    f(s * 3.4, 4.9, z, 0.5, 0.3, 0.5, "#2A2E36");
    FF.boite([ox + s * 3.4, 4.55, oz + z], [0.36, 0.45, 0.36], "#F6D89A");
  }
  // ville lointaine (vers +z) : immeubles bas en blocs, fenêtres allumées la nuit
  for (let i = 0; i < 70; i++) {
    const x = -260 + i * 7.6 + (alea(i + 3) - 0.5) * 3;
    const z = 150 + alea(i + 5) * 70;
    const h = 6 + alea(i + 7) * 26 + (Math.abs(x) < 50 ? 14 : 0);
    const w = 5 + alea(i + 9) * 5;
    V.boite([ox + x, h / 2, oz + z], [w, h, w], i % 3 ? "#1E2438" : "#262C42");
    for (let y = 2; y < h - 1; y += 2.4) if (alea(i * 7 + y) < 0.45) VF.boite([ox + x + (alea(i + y) - 0.5) * w * 0.6, y, oz + z - w / 2 - 0.05], [0.8, 0.9, 0.1], "#F6D07A");
  }

  // =============================================================== FOOTBALL AMÉRICAIN
  const T = new Batisseur(false);
  const TL = new Batisseur(false);
  const TC = new Batisseur(false);
  const [tx, , tz] = OFF_T;
  const t = (x: number, y: number, z: number, sx: number, sy: number, sz: number, c: string) => T.boite([tx + x, y, tz + z], [sx, sy, sz], c);
  t(0, -0.1, 0, 200, 0.1, 140, "#141A16");
  t(0, -0.03, 0, 140, 0.06, 66, "#6E3A2E"); // piste
  for (let i = 0; i < 12; i++) t(-60 + i * 10 + 5, 0.0, 0, 10, 0.06, 54, i % 2 ? "#2E6B34" : "#286230");
  for (const s of [-1, 1]) t(s * 55, 0.01, 0, 10, 0.06, 54, "#1F5A30");
  for (let x = -50; x <= 50; x += 5) t(x, 0.05, 0, x % 10 === 0 ? 0.3 : 0.2, 0.04, 48, "#F2F2EE");
  for (let x = -49; x <= 49; x += 1) if (x % 5) for (const z of [-24, -6, 6, 24]) t(x, 0.05, z * 0.98, 0.14, 0.04, 0.8, "#F2F2EE");
  for (const z of [-24.6, 24.6]) t(0, 0.05, z, 120, 0.04, 0.4, "#F2F2EE");
  for (const s of [-1, 1]) {
    t(s * 60.5, 2.6, 0, 0.35, 5.2, 0.35, "#E8C14A");
    t(s * 60.5, 5.2, 0, 0.3, 0.3, 5.8, "#E8C14A");
    for (const z of [-2.8, 2.8]) t(s * 60.5, 8.6, z, 0.24, 7.0, 0.24, "#E8C14A");
  }
  // tribune nord et sa foule
  for (let k = 0; k < 7; k++) {
    const y = 0.8 + k * 1.0;
    const z = -32 - k * 1.85;
    t(0, y / 2, z, 90, y, 1.85, k % 2 ? "#5A606A" : "#666C76");
    for (let x = -43; x <= 43; x += 1.4) {
      const n = k * 80 + Math.round(x * 3);
      if (alea(n * 1.7 + 5) < 0.22) continue;
      spectateur(TC, tx + x, y + 0.12, tz + z, n + 900, HAUTS_FOOT);
    }
  }
  t(0, 1.8, -30.6, 90, 0.1, 0.1, "#9AA09A");
  // pylônes d'éclairage (rampes lumineuses : zone émissive)
  for (const [x, z] of [[-42, -46], [42, -46], [-42, 40], [42, 40]] as Array<[number, number]>) {
    t(x, 14, z, 0.9, 28, 0.9, "#4A4E56");
    t(x, 28.6, z, 7.4, 3.6, 0.6, "#2A2E36");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) TL.boite([tx + x - 2.7 + i * 1.8, 27.8 + j * 1.6, tz + z + (z < 0 ? 0.35 : -0.35)], [1.4, 1.2, 0.1], "#FFF6DA");
  }
  // clôture sud
  for (let x = -70; x <= 70; x += 3) t(x, 1.1, 34, 0.12, 2.2, 0.12, "#5A606A");
  t(0, 2.1, 34, 140, 0.1, 0.1, "#5A606A");

  // =============================================================== STUDIO PHOTO
  const S = new Batisseur(false);
  const SL = new Batisseur(false);
  const [sx, , sz] = OFF_S;
  const s = (x: number, y: number, z: number, wx: number, wy: number, wz: number, c: string, r?: V3) => S.boite([sx + x, y, sz + z], [wx, wy, wz], c, r);
  s(0, -0.08, 3, 40, 0.12, 34, "#202024");
  s(0, 8, -12.5, 40, 16, 0.6, "#18181C");
  for (const k of [-1, 1]) s(k * 19.5, 8, 2, 0.6, 16, 30, "#1C1C20");
  s(0, 16.2, 2, 40, 0.4, 30, "#141418");
  // fond arrondi (vert sapin) : paroi, courbe en trois segments, sol
  s(0, 8.2, -9.2, 22, 13, 0.3, "#18452E");
  s(0, 1.05, -8.55, 22, 0.3, 1.4, "#18452E", [-0.95, 0, 0]);
  s(0, 0.3, -7.55, 22, 0.3, 1.3, "#18452E", [-0.4, 0, 0]);
  s(0, 0.04, -3.2, 22, 0.08, 8.0, "#1B4A32");
  // boîtes à lumière sur pieds (faces émissives)
  for (const [x, z, ry] of [[-6.2, 3.6, 0.75], [6.2, 3.6, -0.75], [0, 6.5, 0]] as Array<[number, number, number]>) {
    const h = ry === 0 ? 8.4 : 5.2;
    if (ry === 0) {
      // la boîte centrale est suspendue au plafond (pas de pied dans l'axe de la couverture)
      s(x, (h + 0.5 + 15.6) / 2, z, 0.06, 15.6 - h - 0.5, 0.06, "#3A3A40");
    } else {
      s(x, h / 2, z, 0.14, h, 0.14, "#3A3A40");
      for (const a of [0, 2.1, 4.2]) s(x + Math.sin(a) * 0.5, 0.1, z + Math.cos(a) * 0.5, 0.1, 0.1, 1.0, "#3A3A40", [0, a, 0]);
    }
    S.boite([sx + x, h + 0.2, sz + z], [ry === 0 ? 3.4 : 2.0, ry === 0 ? 0.6 : 2.6, ry === 0 ? 1.4 : 0.6], "#2A2A30", [ry === 0 ? 0.25 : 0, ry, 0]);
    SL.boite([sx + x - Math.sin(ry) * 0.33, h + 0.2 - (ry === 0 ? 0.33 : 0), sz + z - Math.cos(ry) * 0.33 * (ry === 0 ? 0 : 1)], [ry === 0 ? 3.1 : 1.8, ry === 0 ? 0.1 : 2.4, ry === 0 ? 1.2 : 0.08], "#FFFDF4", [ry === 0 ? 0.25 : 0, ry, 0]);
  }
  for (let x = -16; x <= 16; x += 4) s(x, 15.6, 2, 0.3, 0.3, 28, "#2A2A30");

  return {
    gym: G.construire(),
    gymLampes: GL.construire(),
    foule: [FA.construire(), FB.construire(), FC.construire()],
    table: TB.construire(),
    facade: F.construire(),
    facadeFen: FF.construire(),
    ville: V.construire(),
    villeFen: VF.construire(),
    foot: T.construire(),
    footLampes: TL.construire(),
    footFoule: TC.construire(),
    studio: S.construire(),
    studioLum: SL.construire(),
  };
}
export { OFF_S, OFF_T };
