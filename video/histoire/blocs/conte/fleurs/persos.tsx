/**
 * « Règle n°9 » (fleurs) — les personnages, en boîtes et plaques (cf. objets.tsx), ≈ 3 u de haut, visages en texture expressive (toile.ts), et tout ce qui
 * pousse sur leurs têtes : fleurs (tige, feuilles, bouton, éclosion « pop » et pétales qui s'envolent), tulipe du dentiste, pâquerettes des élèves, haie
 * taillée du maire, JARDIN de la mère (des centaines de fleurs sur une motte de terre, tiges « héros » à étiquettes en carton), immense chapeau de paille.
 * Le narrateur (~11 ans) : sweat vert, crâne presque lisse (cheveux ras) ; la mère (~38 ans) : blouse de travail grise, tablier, cheveux noués.
 */
import * as THREE from "three";
import { repereEtiquette, tigeHeros, type Act, type Fl, type Genre } from "./histoire";
import { ETIQ_MERE, ETIQ_TAILLE } from "./monde";
import { bx, pq, seg, type Liste } from "./objets";
import { alea, borne, lisse, pt, squelette, tr, type M4, type V3 } from "./poses";
import { texCahier, texEtiquette, texEtiquetteFond, texVisage } from "./toile";

const PI = Math.PI;
export const C = {
  sweat: "#5FA86A",
  sweatF: "#4A8A56",
  jean: "#3A4E7A",
  peau: "#F0C6A0",
  peauM: "#E8B992",
  ras: "#B7896A",
  blouse: "#8E9199",
  blouseF: "#757880",
  tablier: "#CDB78C",
  cheveuxM: "#5E4030",
  paille: "#E4C27A",
  pailleF: "#C9A35A",
  ruban: "#5F9A6A",
  tige: "#4E8A3E",
  feuille: "#5FA04A",
  terre: "#5A3E2A",
  blanc: "#F7F5EF",
};
const HAUTS = ["#3E6E8E", "#B85A6A", "#5C7B4A", "#7A6A9E", "#C98A3E", "#4A6A9A", "#9E4E4E", "#3E8A7E", "#B89A5A", "#6E5A8E", "#D98A5E", "#5E8EB8"];
const CHEVEUX = ["#3A2A20", "#6E4A2E", "#1E1E22", "#A9824A", "#5A3A2A", "#8A8A8A", "#C98A4A"];
const PEAUX = ["#F0C6A0", "#D9A27A", "#F4D2B4", "#B97E5A", "#EBC0A0", "#8E5E40"];

function membres(L: Liste, sq: ReturnType<typeof squelette>, haut: string, bas: string, chauss: string, peau: string, mains = peau, manche = haut): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.2375, 0], [0.46, 0.475, 0.46], bas, "mat", undefined, j);
    bx(L, [0, -0.1675, 0], [0.45, 0.335, 0.45], bas, "mat", undefined, g);
    bx(L, [0, -0.405, 0.04], [0.47, 0.14, 0.56], chauss, "lisse", undefined, g);
  }
  for (const [b, c] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as Array<[M4, M4]>) {
    bx(L, [0, -0.15, 0], [0.44, 0.5, 0.44], haut, "mat", undefined, b);
    bx(L, [0, -0.17, 0], [0.43, 0.34, 0.43], manche, "mat", undefined, c);
    bx(L, [0, -0.435, 0], [0.42, 0.15, 0.42], mains, "mat", undefined, c);
  }
}
function cheveux(L: Liste, H: M4, c: string, long = 0, frange = true): void {
  bx(L, [0, 0.85, -0.02], [0.9, 0.16, 0.9], c, "mat", undefined, H);
  bx(L, [0, 0.55 - long / 2, -0.43], [0.9, 0.58 + long, 0.1], c, "mat", undefined, H);
  bx(L, [0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  bx(L, [-0.43, 0.6 - long / 2, -0.1], [0.08, 0.46 + long, 0.66], c, "mat", undefined, H);
  if (frange) bx(L, [0.06, 0.76, 0.42], [0.82, 0.14, 0.07], c, "mat", [0, 0, -0.06], H);
}
function lunettes(L: Liste, H: M4): void {
  for (const s of [-1, 1]) {
    bx(L, [s * 0.2, 0.47, 0.42], [0.26, 0.2, 0.03], "#2A2A30", "lisse", undefined, H);
    bx(L, [s * 0.2, 0.47, 0.425], [0.18, 0.12, 0.02], "#DDEBF2", "lisse", undefined, H);
    bx(L, [s * 0.41, 0.5, 0.18], [0.03, 0.04, 0.48], "#2A2A30", "lisse", undefined, H);
  }
  bx(L, [0, 0.5, 0.43], [0.12, 0.03, 0.03], "#2A2A30", "lisse", undefined, H);
}

// ================================================================== Les fleurs
/** Dessine une fleur dans le repère `M` (tige selon +y local, pied à l'origine). `g` croissance 0..1 ; `pop` âge depuis l'éclosion (pétales qui volent). */
export function fleur(L: Liste, M: M4, k: Genre, c: string, h: number, g: number, s = 1, pop?: number): void {
  if (g <= 0.001) return;
  const kt = lisse(borne(g / 0.5));
  const hs = h * kt;
  const lt = 0.032 * s;
  bx(L, [0, hs / 2, 0], [lt, Math.max(0.01, hs), lt], C.tige, "mat", undefined, M);
  // feuilles
  const kf = lisse(borne((g - 0.2) / 0.3));
  if (kf > 0.01 && k !== "paquerette") {
    bx(L, [0.05 * s * kf, hs * 0.38, 0], [0.12 * s * kf, 0.02 * s, 0.055 * s * kf], C.feuille, "mat", [0, 0.3, -0.55], M);
    bx(L, [-0.05 * s * kf, hs * 0.55, 0.01], [0.11 * s * kf, 0.02 * s, 0.05 * s * kf], C.feuille, "mat", [0, -0.4, 0.55], M);
  }
  // bouton puis éclosion (léger dépassement : le « pop »)
  const kb = lisse(borne((g - 0.4) / 0.2));
  if (kb < 0.01) return;
  const o = borne((g - 0.6) / 0.4);
  const ech = s * (0.55 + 0.45 * kb) * (o < 1 ? 1 + 0.38 * Math.sin(PI * o) * (o > 0 ? 1 : 0) : 1);
  const T = tr(M, [0, hs, 0], [0, 0, 0], ech);
  const ou = lisse(o);
  switch (k) {
    case "tulipe": {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * PI * 2 + 0.4;
        const P = tr(T, [0, 0.02, 0], [0, a, 0]);
        bx(L, [0, 0.1, 0.05], [0.12, 0.2, 0.035], c, "mat", [-0.06 - 0.32 * ou, 0, 0], P);
      }
      bx(L, [0, 0.06, 0], [0.11, 0.12, 0.11], c, "mat", undefined, T);
      break;
    }
    case "paquerette": {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2;
        const P = tr(T, [0, 0, 0], [0, a, 0]);
        bx(L, [0, 0.01, 0.07 * (0.4 + 0.6 * ou)], [0.035, 0.018, 0.11], c, "mat", [-1.2 * (1 - ou) - 0.08, 0, 0], P);
      }
      bx(L, [0, 0.025, 0], [0.065, 0.045, 0.065], "#F2C230", "mat", undefined, T);
      break;
    }
    case "rose": {
      bx(L, [0, 0.06, 0], [0.1, 0.1, 0.1], c, "mat", [0, 0.4, 0], T);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        const P = tr(T, [0, 0.03, 0], [0, a, 0]);
        bx(L, [0, 0.03, 0.06], [0.1, 0.09, 0.03], c, "mat", [-0.15 - 0.4 * ou, 0, 0], P);
      }
      break;
    }
    case "clochette": {
      bx(L, [0.04, 0.0, 0], [0.09, 0.03, 0.03], C.tige, "mat", [0, 0, -0.6], T);
      bx(L, [0.09, -0.07, 0], [0.1, 0.11, 0.1], c, "mat", undefined, T);
      bx(L, [0.09, -0.13, 0], [0.13, 0.03, 0.13], c, "mat", undefined, T);
      break;
    }
    default: {
      // fleur à cinq pétales (« petite » : la même, plus petite)
      const r = k === "petite" ? 0.7 : 1;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * PI * 2;
        const P = tr(T, [0, 0, 0], [0, a, 0], r);
        bx(L, [0, 0.015, 0.065 * (0.35 + 0.65 * ou)], [0.1, 0.03, 0.12], c, "mat", [-1.25 * (1 - ou) - 0.12, 0, 0], P);
      }
      bx(L, [0, 0.035, 0], [0.07 * r, 0.05 * r, 0.07 * r], "#F6C33A", "mat", undefined, T);
    }
  }
  // pétales qui s'envolent à l'éclosion (0,7 s)
  if (pop !== undefined && pop > 0 && pop < 0.7) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + 0.3;
      const v = 0.55 + 0.3 * alea(i * 3.3);
      const x = Math.cos(a) * v * pop;
      const z = Math.sin(a) * v * pop;
      const y = 0.05 + 0.9 * pop - 1.6 * pop * pop;
      const sc = 0.07 * (1 - pop / 0.7);
      bx(L, [x, y, z], [sc, sc * 0.3, sc * 1.2], c, "mat", [pop * 6 + i, pop * 4, 0], T);
    }
  }
}

// ================================================================== Le jardin de la mère (repère de la tête)
type Plant = { x: number; z: number; h: number; rx: number; rz: number; k: Genre; c: string; s: number };
let memoJardin: Plant[] | null = null;
const COUL_J = ["#E0475A", "#F2C230", "#8E5BC9", "#F7F5EF", "#F08AB0", "#F08A3C", "#4C8BD6", "#D9387A", "#FFE08A", "#B07AE0"];
function plantes(): Plant[] {
  if (memoJardin) return memoJardin;
  const out: Plant[] = [];
  const genres: Genre[] = ["fleur", "petite", "tulipe", "paquerette", "rose", "clochette", "petite", "fleur"];
  for (let i = 0; i < 170; i++) {
    const a = alea(i * 1.13) * PI * 2;
    const r = Math.sqrt(alea(i * 2.39)) * 0.64;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.95;
    // dôme : plus haut au centre, tiges penchées vers l'extérieur
    const h = 0.14 + (0.42 - 0.3 * (r / 0.64)) * (0.6 + 0.6 * alea(i * 3.7));
    const pen = 0.15 + 0.7 * (r / 0.64);
    out.push({ x, z, h, rx: Math.sin(a) * pen, rz: -Math.cos(a) * pen, k: genres[Math.floor(alea(i * 5.9) * genres.length)], c: COUL_J[Math.floor(alea(i * 7.7) * COUL_J.length)], s: 0.75 + 0.4 * alea(i * 9.1) });
  }
  return (memoJardin = out);
}
export function jardin(L: Liste, H: M4, k = 1, T = 0): void {
  if (k < 0.01) return;
  // motte de terre, gazon qui déborde, mousse et lierre qui retombent sur les côtés
  bx(L, [0, 0.86, 0], [0.98, 0.14, 0.96], C.terre, "mat", undefined, H);
  bx(L, [0, 0.95, 0.01], [1.14, 0.08, 1.1], "#6FA855", "mat", undefined, H);
  bx(L, [0, 1.0, 0.0], [0.96, 0.06, 0.94], "#5E9A48", "mat", undefined, H);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * PI * 2;
    const l = 0.16 + 0.22 * alea(i * 4.3);
    bx(L, [Math.cos(a) * 0.57, 0.93 - l / 2, Math.sin(a) * 0.55], [0.11, l, 0.11], i % 2 ? "#5FA04A" : "#4E8A3E", "mat", [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], H);
  }
  for (const p of plantes()) {
    const M = tr(H, [p.x, 0.99, p.z], [p.rx, 0, p.rz]);
    fleur(L, M, p.k, p.c, p.h, 1, p.s);
  }
  // petites étiquettes « de fond » sur quelques tiges (illisibles, flou de profondeur)
  for (let i = 0; i < 26; i++) {
    const p = plantes()[i * 6 + 3];
    const M = tr(H, [p.x, 0.99, p.z], [p.rx, 0, p.rz]);
    const ang = Math.atan2(p.x, p.z);
    pq(L, [0, p.h * 0.55, 0.04], [0.16, 0.095], texEtiquetteFond(i), { M: tr(M, [0, 0, 0], [0, ang - Math.atan2(p.rz, p.rx) * 0, 0]), alpha: true, rug: 0.85 });
  }
  // les tiges héros (étiquettes lisibles des gros plans)
  ETIQ_MERE.forEach((e, i) => {
    const Tg = tigeHeros(H, i);
    fleur(L, Tg, i % 2 ? "rose" : "fleur", ["#E0475A", "#F2C230", "#8E5BC9", "#F08AB0"][i], e.h, 1, 1.25);
    const Me = repereEtiquette(H, i);
    // ficelle : du haut de l'étiquette jusqu'à la tige
    seg(L, pt(Me, [-0.17, ETIQ_TAILLE[1] / 2 - 0.02, 0]), pt(Tg, [0, e.h * 0.78, 0]), 0.008, "#8A7050");
    pq(L, [0, 0, 0], ETIQ_TAILLE, texEtiquette(e.texte), { M: Me, alpha: true, rug: 0.85 });
    pq(L, [0, 0, -0.004], ETIQ_TAILLE, texEtiquetteFond(i), { M: tr(Me, [0, 0, 0], [0, PI, 0]), alpha: true, rug: 0.85 });
  });
  void T;
}

// ================================================================== Chapeau de paille, haie
/** Immense chapeau de paille, repère `M` à la base de la calotte (centre du bord). */
export function chapeau(L: Liste, M: M4): void {
  const r = 1.36;
  for (const a of [0, PI / 4]) {
    bx(L, [0, 0, 0], [r * 1.86, 0.05, r * 0.78], C.paille, "mat", [0, a, 0], M);
    bx(L, [0, 0, 0], [r * 0.78, 0.05, r * 1.86], C.paille, "mat", [0, a, 0], M);
  }
  // bord légèrement relevé : un anneau de segments
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2;
    bx(L, [Math.cos(a) * r * 0.97, 0.04, Math.sin(a) * r * 0.97], [0.56, 0.05, 0.16], C.pailleF, "mat", [0, -a + PI / 2, 0.25], M);
  }
  // tressage : cercles concentriques plus foncés
  for (const rr of [0.85, 1.12]) for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    bx(L, [Math.cos(a) * rr, 0.03, Math.sin(a) * rr], [0.46 * rr, 0.012, 0.035], C.pailleF, "mat", [0, -a + PI / 2, 0], M);
  }
  bx(L, [0, 0.42, 0], [1.26, 0.8, 1.2], C.paille, "mat", undefined, M);
  bx(L, [0, 0.84, 0], [1.06, 0.1, 1.0], C.paille, "mat", undefined, M);
  bx(L, [0, 0.14, 0], [1.29, 0.2, 1.23], C.ruban, "mat", undefined, M);
  bx(L, [0.55, 0.14, 0.45], [0.24, 0.2, 0.08], C.ruban, "mat", [0, 0.8, 0], M);
  bx(L, [0.62, -0.06, 0.52], [0.1, 0.32, 0.04], C.ruban, "mat", [0, 0.8, 0.2], M);
  // une petite fleur glissée dans le ruban (un clin d'œil)
  fleur(L, tr(M, [-0.5, 0.16, 0.48], [1.2, 0, 0.3]), "petite", "#F08AB0", 0.05, 1, 0.9);
}
function haie(L: Liste, H: M4, k: number): void {
  const M = tr(H, [0, 0.8, 0], [0, 0, 0], [k, k, k]);
  bx(L, [0, 0.5, 0], [1.5, 0.95, 1.25], "#3E7A3E", "mat", undefined, M);
  for (let i = 0; i < 40; i++) {
    const f = i % 5;
    const u = alea(i * 1.7) - 0.5;
    const v = alea(i * 2.9);
    const p: V3 = f === 0 ? [u * 1.4, 0.98, (v - 0.5) * 1.15] : f === 1 ? [0.76, 0.1 + v * 0.8, u * 1.15] : f === 2 ? [-0.76, 0.1 + v * 0.8, u * 1.15] : f === 3 ? [u * 1.4, 0.1 + v * 0.8, 0.63] : [u * 1.4, 0.1 + v * 0.8, -0.63];
    bx(L, p, [0.24, 0.2, 0.24], ["#4A8A44", "#3A6E38", "#5A9A4C"][i % 3], "mat", [v, u * 2, 0], M);
  }
  // boule taillée au sommet
  bx(L, [0, 1.2, 0], [0.42, 0.42, 0.42], "#4A8A44", "mat", [0, 0.4, 0], M);
  bx(L, [0, 1.2, 0], [0.34, 0.5, 0.34], "#3E7A3E", "mat", [0, 0.4, 0], M);
}

// ================================================================== Personnage
export function figure(L: Liste, a: Act, T = 0): void {
  const ech = a.ech ?? 1;
  const sq = squelette(a.p, a.ry, a.pose, ech, a.rx ?? 0);
  const To = sq.torse;
  const H = sq.tete;
  const v = a.v;
  let peau = PEAUX[v % PEAUX.length];
  let haut = HAUTS[v % HAUTS.length];
  let bas = ["#3A3A44", "#4A3E36", "#2E3A4A", "#5A4A3A"][v % 4];
  let chauss = ["#2A2428", "#6A3A2A", "#3A3A44"][v % 3];
  let mains = peau;
  let manche = haut;
  switch (a.role) {
    case "narr":
      peau = C.peau;
      haut = C.sweat;
      manche = C.sweat;
      bas = C.jean;
      chauss = "#E8E4DC";
      break;
    case "mere":
      peau = C.peauM;
      haut = C.blouse;
      manche = C.blouse;
      bas = "#5A5A62";
      chauss = "#4A3428";
      break;
    case "dentiste":
      peau = "#F2C8A8";
      haut = "#DDE5EC";
      manche = "#DDE5EC";
      bas = "#5A6A7A";
      chauss = "#E8E8EC";
      break;
    case "patient":
      peau = "#F4D2B4";
      haut = "#7A8AA8";
      bas = "#3A3A44";
      break;
    case "maitresse":
      peau = "#EBC0A0";
      haut = "#B85A6A";
      bas = "#4A4A5A";
      break;
    case "maire":
      peau = "#E8B992";
      haut = "#2E3442";
      bas = "#2E3442";
      chauss = "#1A1A1E";
      break;
    case "monsieur":
      peau = "#F2C2A0";
      haut = "#6A5A8A";
      manche = "#F4EEE2";
      bas = "#3A3A44";
      break;
    case "fillette":
      peau = "#F4D2B4";
      haut = "#F2C230";
      bas = "#F2C230";
      chauss = "#C94A4A";
      break;
    case "eleve":
      peau = PEAUX[(v * 2) % PEAUX.length];
      haut = ["#E0475A", "#4C8BD6", "#F2B632", "#7FC9A0", "#9A7AE0", "#F08A3C"][v % 6];
      manche = haut;
      bas = ["#3E4E7A", "#5A4A3A", "#3A3A44"][v % 3];
      chauss = ["#E8E4DC", "#3A3A44", "#C94A4A"][v % 3];
      break;
    default:
      break;
  }
  if (a.terre) mains = "#6A4A30";
  membres(L, sq, haut, bas, chauss, peau, mains, manche);
  if (a.terre) for (const c of [sq.coudeG, sq.coudeD]) {
    bx(L, [0.08, -0.47, 0.18], [0.16, 0.1, 0.1], "#4A3020", "mat", undefined, c);
    bx(L, [-0.1, -0.42, -0.2], [0.12, 0.08, 0.06], "#4A3020", "mat", undefined, c);
  }
  // ---------------------------------------------------------------- torse, bassin
  bx(L, [0, 0.5, 0], [0.92, 1.0, 0.46], haut, "mat", undefined, To);
  const robe = a.role === "mere" || a.role === "maitresse" || a.role === "fillette" || a.role === "dentiste";
  const couleurBassin = a.role === "mere" ? C.blouse : a.role === "dentiste" ? "#DDE5EC" : a.role === "maitresse" ? "#4A4A5A" : a.role === "fillette" ? "#F2C230" : bas;
  bx(L, [0, robe ? -0.24 : -0.02, 0], [robe ? 1.0 : 0.95, robe ? 0.56 : 0.12, robe ? 0.52 : 0.49], couleurBassin, "mat", undefined, sq.bassin);
  // ---------------------------------------------------------------- tête, visage
  bx(L, [0, 0.4, 0], [0.8, 0.8, 0.8], peau, "mat", undefined, H);
  const poil = a.role === "mere" ? C.cheveuxM : a.role === "narr" ? "#5A3A26" : a.role === "dentiste" ? "#8A8480" : a.role === "maire" ? "#4A3A30" : a.role === "monsieur" ? "#5A3A26" : undefined;
  pq(L, [0, 0.4, 0.403], [0.8, 0.8], texVisage({ peau, yeux: a.face.yeux, regard: a.face.regard, sourcils: a.face.sourcils, bouche: a.face.bouche, ouv: a.ouv, traits: a.face.traits, poil, iris: a.role === "mere" || a.role === "narr" ? "#5A3A26" : undefined }), { M: H });
  switch (a.role) {
    case "narr": {
      // cheveux ras (presque le crâne) : une calotte à peine plus sombre que la peau
      bx(L, [0, 0.815, -0.02], [0.82, 0.04, 0.84], C.ras, "mat", undefined, H);
      bx(L, [0, 0.62, -0.41], [0.82, 0.38, 0.03], C.ras, "mat", undefined, H);
      // capuche du sweat dans le dos, cordons, poche ventrale
      bx(L, [0, 0.98, -0.32], [0.8, 0.26, 0.3], C.sweatF, "mat", [-0.35, 0, 0], To);
      for (const s of [-1, 1]) bx(L, [s * 0.12, 0.78, 0.24], [0.03, 0.26, 0.02], "#F4EEE2", "mat", undefined, To);
      bx(L, [0, 0.2, 0.24], [0.56, 0.24, 0.03], C.sweatF, "mat", undefined, To);
      break;
    }
    case "mere": {
      // cheveux tirés en arrière, chignon bas ; blouse de travail, tablier noué
      bx(L, [0, 0.82, -0.04], [0.88, 0.1, 0.86], C.cheveuxM, "mat", undefined, H);
      bx(L, [0, 0.5, -0.43], [0.88, 0.62, 0.08], C.cheveuxM, "mat", undefined, H);
      bx(L, [0.43, 0.56, -0.12], [0.06, 0.42, 0.6], C.cheveuxM, "mat", undefined, H);
      bx(L, [-0.43, 0.56, -0.12], [0.06, 0.42, 0.6], C.cheveuxM, "mat", undefined, H);
      bx(L, [0, 0.32, -0.56], [0.34, 0.3, 0.22], C.cheveuxM, "mat", undefined, H);
      bx(L, [0, 0.42, 0.245], [0.7, 0.8, 0.03], C.tablier, "mat", undefined, To);
      bx(L, [0, -0.3, 0.27], [0.74, 0.62, 0.03], C.tablier, "mat", undefined, sq.bassin);
      bx(L, [0, 0.0, 0.0], [0.96, 0.06, 0.5], C.tablier, "mat", undefined, To);
      bx(L, [0.18, -0.2, 0.29], [0.24, 0.2, 0.02], "#B9A27A", "mat", undefined, sq.bassin);
      bx(L, [0, 0.96, 0.2], [0.36, 0.08, 0.08], C.blouseF, "mat", undefined, To);
      // bas de la blouse
      bx(L, [0, -0.62, 0], [1.0, 0.24, 0.52], C.blouse, "mat", undefined, sq.bassin);
      break;
    }
    case "dentiste": {
      cheveux(L, H, "#8A8480", 0, false);
      lunettes(L, H);
      bx(L, [0, 0.95, 0.2], [0.44, 0.1, 0.08], "#9FC4E8", "mat", undefined, To);
      bx(L, [0.22, 0.7, 0.245], [0.16, 0.2, 0.02], "#DDE2E8", "mat", undefined, To);
      bx(L, [0, -0.62, 0], [1.0, 0.3, 0.52], "#DDE5EC", "mat", undefined, sq.bassin);
      break;
    }
    case "patient": {
      cheveux(L, H, "#3A2A20", 0, true);
      bx(L, [0, 0.82, 0.25], [0.6, 0.36, 0.02], "#8CC8E8", "mat", undefined, To);
      break;
    }
    case "maitresse": {
      bx(L, [0, 0.84, -0.02], [0.9, 0.14, 0.9], "#6E4A2E", "mat", undefined, H);
      bx(L, [0, 0.56, -0.43], [0.9, 0.56, 0.1], "#6E4A2E", "mat", undefined, H);
      bx(L, [0.43, 0.6, -0.1], [0.08, 0.42, 0.64], "#6E4A2E", "mat", undefined, H);
      bx(L, [-0.43, 0.6, -0.1], [0.08, 0.42, 0.64], "#6E4A2E", "mat", undefined, H);
      bx(L, [0, 0.98, -0.18], [0.36, 0.3, 0.3], "#6E4A2E", "mat", undefined, H);
      lunettes(L, H);
      bx(L, [0, 0.5, 0.236], [0.34, 0.96, 0.02], "#F4EEE2", "mat", undefined, To);
      break;
    }
    case "maire": {
      cheveux(L, H, "#4A3A30", 0, false);
      // chemise, cravate, ÉCHARPE DORÉE en bandoulière (inventée : unie, sans couleurs nationales), franges
      bx(L, [0, 0.62, 0.236], [0.3, 0.76, 0.02], "#F4F1E8", "mat", undefined, To);
      bx(L, [0, 0.6, 0.25], [0.1, 0.6, 0.02], "#7A2E3A", "mat", undefined, To);
      bx(L, [0, 0.5, 0.0], [0.24, 1.32, 0.5], "#E2B33A", "metal", [0, 0, 0.72], To);
      bx(L, [0.38, -0.08, 0.0], [0.24, 0.16, 0.54], "#C99A2A", "metal", [0, 0, 0.72], To);
      for (let i = 0; i < 4; i++) bx(L, [0.42 + i * 0.03, -0.24, 0.22 - i * 0.1], [0.03, 0.16, 0.03], "#E2B33A", "metal", undefined, To);
      bx(L, [0, -0.42, 0], [0.96, 0.36, 0.5], "#2E3442", "mat", undefined, sq.bassin);
      break;
    }
    case "monsieur": {
      cheveux(L, H, "#5A3A26", 0, false);
      bx(L, [0, 0.5, 0.236], [0.5, 0.96, 0.02], "#F4EEE2", "mat", undefined, To);
      bx(L, [0, 0.66, 0.25], [0.18, 0.1, 0.02], "#C94A4A", "mat", undefined, To);
      break;
    }
    case "fillette": {
      cheveux(L, H, "#6E4A2E", 0, true);
      for (const s of [-1, 1]) {
        bx(L, [s * 0.55, 0.55, -0.1], [0.2, 0.34, 0.2], "#6E4A2E", "mat", [0, 0, s * 0.4], H);
        bx(L, [s * 0.47, 0.7, -0.1], [0.08, 0.1, 0.12], "#E0475A", "mat", undefined, H);
      }
      break;
    }
    case "eleve": {
      cheveux(L, H, CHEVEUX[(v + 3) % CHEVEUX.length], v % 3 === 1 ? 0.3 : 0, true);
      // cartable
      bx(L, [0, 0.5, -0.36], [0.66, 0.66, 0.26], ["#C94A4A", "#3E6E8E", "#E2B33A", "#5C7B4A"][v % 4], "mat", undefined, To);
      for (const s of [-1, 1]) bx(L, [s * 0.24, 0.6, 0.0], [0.07, 0.9, 0.5], "#3A3036", "mat", undefined, To);
      break;
    }
    default: {
      cheveux(L, H, CHEVEUX[v % CHEVEUX.length], v % 4 === 1 ? 0.24 : 0, v % 3 !== 2);
      bx(L, [0, 0.98, 0.12], [0.7, 0.1, 0.28], HAUTS[(v + 5) % HAUTS.length], "mat", undefined, To);
      if (a.role === "parent" && v % 2) bx(L, [0, -0.36, 0], [1.0, 0.5, 0.52], haut, "mat", undefined, sq.bassin);
    }
  }
  // ---------------------------------------------------------------- ce qui pousse sur la tête
  if (a.fleurs) {
    const couche = (a.rx ?? 0) < -1;
    for (const fl of a.fleurs) {
      const M = couche ? tr(H, [fl.x, 0.74, fl.z + 0.05], [1.2, 0, fl.r ?? 0]) : tr(H, [fl.x, 0.8, fl.z], [-(fl.z * 0.6), 0, (fl.r ?? 0) - fl.x * 0.6]);
      fleur(L, M, fl.k, fl.c, fl.h, fl.g, couche ? ECH_COUCHE : a.role === "eleve" || a.role === "fillette" || a.role === "narr" ? 1.15 : 1.3, fl.pop);
    }
  }
  if (a.haie) haie(L, H, a.haie);
  if (a.chapeau) chapeau(L, tr(H, [0, 0.82, 0]));
  else if (a.jardin) jardin(L, H, a.jardin, T);
  // ---------------------------------------------------------------- objets tenus
  switch (a.tient) {
    case "cahier": {
      const M = tr(To, [0, 0.62, 0.62], [-1.0, 0, 0]);
      bx(L, [0, 0, -0.012], [0.42, 0.54, 0.02], "#F4F1E8", "mat", undefined, M);
      pq(L, [0, 0, 0.002], [0.42, 0.54], texCahier(["#E0475A", "#4C8BD6", "#F2B632", "#7FC9A0"][v % 4]), { M, rug: 0.7 });
      break;
    }
    case "fraise": {
      const M = tr(sq.coudeD, [0, -0.56, 0.06], [-0.5, 0, 0]);
      bx(L, [0, 0, 0.0], [0.1, 0.1, 0.5], "#D8DCE2", "lisse", undefined, M);
      bx(L, [0, 0.03, 0.3], [0.05, 0.05, 0.14], "#9AA2AE", "metal", undefined, M);
      bx(L, [0, 0.03, 0.4], [0.02, 0.02, 0.08], "#E8ECF0", "metal", undefined, M);
      seg(L, pt(M, [0, 0, -0.25]), pt(M, [0.1, -0.9, -0.6]), 0.03, "#5A6A7A");
      break;
    }
    case "ciseaux": {
      // sécateur de jardin : poignées rouges, lames d'acier (ouverture `ouvre`)
      const M = tr(sq.coudeD, [0, -0.56, 0.08], [-1.2, 0, 0], 1.35);
      const o = (a.ouvre ?? 0) * 0.45;
      for (const s of [-1, 1]) {
        const P = tr(M, [0, 0, 0], [0, 0, s * o * 0.5]);
        bx(L, [s * 0.03, -0.12, 0], [0.06, 0.24, 0.05], "#C9343A", "lisse", undefined, P);
        bx(L, [s * 0.015, 0.14, 0], [0.035, 0.24, 0.025], "#E9EDF2", "lisse", undefined, P);
      }
      bx(L, [0, 0.02, 0], [0.06, 0.06, 0.06], "#8A929C", "metal", undefined, M);
      // les fleurs coupées dans la main gauche
      bouquet(L, sq.coudeG, a.nb ?? 0);
      break;
    }
    case "bouquet":
      bouquet(L, sq.coudeD, a.nb ?? 3);
      break;
    default:
      break;
  }
}
/** Petites fleurs coupées tenues dans une main (repère du coude). */
function bouquet(L: Liste, coude: M4, n: number): void {
  const cols = ["#E0475A", "#F2C230", "#8E5BC9"];
  for (let i = 0; i < n; i++) {
    const M = tr(coude, [0, -0.5, 0.06], [-1.1 + i * 0.25, 0, (i - 1) * 0.35]);
    fleur(L, M, "petite", cols[i % 3], 0.34, 1, 1.1);
  }
}
/** Échelle des petites fleurs du narrateur couché (scène des ciseaux : elles doivent se lire). */
export const ECH_COUCHE = 1.9;
/** Repère (monde) de la fleur `fl` sur la tête d'un acteur couché, comme dans `figure`. */
export function repereFleurCouche(a: Act, fl: Omit<Fl, "g">): M4 {
  const H = squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).tete;
  return tr(H, [fl.x, 0.74, fl.z + 0.05], [1.2, 0, fl.r ?? 0]);
}
/** Main gauche (monde) d'un acteur : là où `bouquet` range les fleurs coupées. */
export function mainGauche(a: Act): V3 {
  return pt(squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).coudeG, [0, -0.5, 0.06]);
}
/** Centre de la tête (monde) d'un acteur. */
export function teteDe(a: Act): V3 {
  return pt(squelette(a.p, a.ry, a.pose, a.ech ?? 1, a.rx ?? 0).tete, [0, 0.4, 0]);
}
export { THREE };
void (0 as unknown as Fl);
