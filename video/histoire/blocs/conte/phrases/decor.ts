/**
 * « Personne ne finit ses phrases » — le décor : chaque ÉLÉMENT de la ville (monde.ts) a sa fonction de dessin ; un élément absent n'est pas
 * dessiné, un élément qui « poppe » est mis à l'échelle autour de son pied. Dessous, le CHAMP est toujours là.
 */
import * as THREE from "three";
import {
  acteur, bulleA, bulles, eclairA, presence, present, sceneA, type DonneesE, type Ev, type Pouf,
} from "./histoire";
import { BANC2, COMPTOIR, ELEMS, FOUR, IDS, NORD, PLACE, PLACE_B, PONT, RIVIERE, TROU, type IdE } from "./monde";
import { bl, bx, listeP, pq, verser, type ListeP } from "./objets";
import { baguetteB, bout, bulleB, tarteB } from "./persos";
import { PI, alea, k01, mel, tr, type V3 } from "./poses";
import { texCahier, texChamp, texDamier, texEau, texPanneau, texRayures } from "./toile";

// ------------------------------------------------------------------ Briques
type Mais = { x0: number; x1: number; h: number; z?: number; c: string; toit: string; volet: string; etages?: number; rdc?: boolean; plat?: boolean; cols?: number };
/** Façade de livre d'images : murs, bandeau, fenêtres à volets et jardinières, toit pentu en gradins. */
function maison(L: ListeP, o: Mais): void {
  const z = o.z ?? NORD;
  const l = o.x1 - o.x0;
  const cx = (o.x0 + o.x1) / 2;
  const p = 5;
  bx(L, [cx, o.h / 2, z - p / 2], [l - 0.04, o.h, p], o.c);
  bx(L, [cx, 0.3, z - p / 2 + 0.06], [l + 0.05, 0.6, p + 0.1], "#FFFFFF");
  bx(L, [cx, o.h - 0.12, z - p / 2 + 0.1], [l + 0.2, 0.3, p + 0.2], "#FFFFFF");
  if (!o.plat) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n;
      bx(L, [cx, o.h + 0.25 + i * 0.5, z - p / 2 + 0.1], [(l + 0.7) * k, 0.52, p + 0.5 - i * 0.12], i % 2 ? o.toit : o.toit, "mat");
    }
    bx(L, [cx + l * 0.27, o.h + 1.9, z - 1.6], [0.7, 1.9, 0.7], "#C8604A");
    bx(L, [cx + l * 0.27, o.h + 2.9, z - 1.6], [0.9, 0.2, 0.9], "#FFFFFF");
  } else bx(L, [cx, o.h + 0.25, z - p / 2 + 0.2], [l + 0.5, 0.5, p + 0.6], o.toit);
  const cols = o.cols ?? Math.max(2, Math.round(l / 2.4));
  const y0 = o.rdc === false ? 2.0 : 5.6;
  const et = o.etages ?? 1;
  for (let j = 0; j < et; j++)
    for (let i = 0; i < cols; i++) {
      const x = o.x0 + ((i + 0.5) / cols) * l;
      const y = y0 + j * 2.9;
      if (y + 0.9 > o.h - 0.3) continue;
      bx(L, [x, y, z + 0.05], [1.12, 1.56, 0.16], "#FFFFFF");
      bx(L, [x, y, z + 0.1], [0.9, 1.34, 0.14], "#8FD2F2", "lisse");
      bx(L, [x, y, z + 0.14], [0.08, 1.34, 0.12], "#FFFFFF");
      bx(L, [x, y + 0.12, z + 0.14], [0.9, 0.08, 0.12], "#FFFFFF");
      for (const s of [1, -1]) bx(L, [x + s * 0.74, y, z + 0.08], [0.34, 1.5, 0.12], o.volet);
      bx(L, [x, y - 0.92, z + 0.22], [1.2, 0.26, 0.36], "#C8683A");
      for (let k = 0; k < 4; k++) bl(L, [x - 0.42 + k * 0.28, y - 0.7, z + 0.26], 0.3, ["#FF5A7A", "#FFFFFF", "#FFD23A", "#5AC46A"][(k + i + j) % 4]);
    }
}
/** Enseigne en façade : caisson, plaque, à 0,5 u du mur. */
function enseigne(L: ListeP, texte: string, x: number, y: number, l: number, h: number, fond: string, encre: string, z = NORD): void {
  bx(L, [x, y, z + 0.42], [l + 0.16, h + 0.16, 0.36], "#FFFFFF", "lisse");
  bx(L, [x, y, z + 0.14], [l * 0.7, 0.2, 0.3], "#5A4A4A");
  pq(L, [x, y, z + 0.63], [l, h], texPanneau(texte, fond, encre, l / h), { brut: 0.96 });
}
function store(L: ListeP, x: number, l: number, y: number, a: string, b: string): void {
  const n = Math.round(l / 0.55);
  pq(L, [x, y, NORD + 0.72], [l, 1.35], texRayures(a, b, n), { r: [-0.95, 0, 0] });
  bx(L, [x, y + 0.02, NORD + 0.68], [l, 1.33, 0.05], "#FFFFFF", "mat", [-0.95, 0, 0]);
  for (let i = 0; i < n; i++) bl(L, [x - l / 2 + ((i + 0.5) * l) / n, y - 0.42, NORD + 1.24], [l / n, 0.34, 0.1], i % 2 ? a : b);
}
function vitrine(L: ListeP, x: number, l: number, cadre: string): void {
  bx(L, [x, 1.75, NORD + 0.06], [l + 0.24, 2.5, 0.2], cadre, "lisse");
  bx(L, [x, 1.75, NORD + 0.12], [l, 2.26, 0.18], "#FFE9B8", "lisse");
}
function porte(L: ListeP, x: number, c: string): void {
  bx(L, [x, 1.5, NORD + 0.06], [1.5, 3.0, 0.2], "#FFFFFF");
  bx(L, [x, 1.46, NORD + 0.12], [1.24, 2.84, 0.18], c, "lisse");
  bx(L, [x, 2.05, NORD + 0.17], [0.8, 1.2, 0.16], "#BFE6F5", "lisse");
  bl(L, [x + 0.46, 1.4, NORD + 0.28], 0.14, "#FFD23A", "metal");
}
function arbre(L: ListeP, x: number, z: number, c: string, c2: string): void {
  bx(L, [x, 1.0, z], [0.42, 2.0, 0.42], "#8A5A34");
  for (const [dx, y, dz, r] of [[0, 3.1, 0, 2.3], [-0.6, 2.6, 0.25, 1.5], [0.65, 2.7, 0.1, 1.5], [0.1, 3.9, -0.05, 1.5]]) bl(L, [x + dx, y, z + dz], r, dx < 0 ? c2 : c);
  for (let i = 0; i < 7; i++) bl(L, [x + (alea(i + x) - 0.5) * 1.8, 2.4 + alea(i + 7) * 1.6, z + 0.85 + 0.15 * alea(i)], 0.22, "#FF5A4A");
}
/** Banc en forme de VIRGULE : une grosse boule (le point) et une queue qui s'enroule. */
function bancVirgule(L: ListeP, p: V3, c: string): void {
  const M = tr(null, p);
  bx(L, [0, 0.62, 0], [2.3, 0.2, 0.9], c, "lisse", undefined, M);
  for (const s of [1, -1]) bx(L, [s * 0.85, 0.28, 0], [0.22, 0.56, 0.6], "#FFFFFF", "mat", undefined, M);
  // la virgule, dressée derrière
  bl(L, [-0.45, 1.6, -0.5], [1.0, 1.0, 0.4], c, "lisse", M);
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    bl(L, [-0.1 - 0.75 * u * u, 1.5 - 0.85 * u, -0.5], [0.62 - 0.42 * u, 0.62 - 0.36 * u, 0.36], c, "lisse", M);
  }
}

// ------------------------------------------------------------------ Les éléments
const DESSINS: Record<IdE, (L: ListeP) => void> = {
  arbre1: (L) => arbre(L, ELEMS.arbre1.c[0], ELEMS.arbre1.c[2], "#3DBB5A", "#5FD070"),
  arbre2: (L) => arbre(L, ELEMS.arbre2.c[0], ELEMS.arbre2.c[2], "#FF9A3A", "#FFB95A"),
  arbre3: (L) => arbre(L, ELEMS.arbre3.c[0], ELEMS.arbre3.c[2] + 0.9, "#3DBB5A", "#5FD070"),
  lampe1: (L) => {
    const [x, , z] = ELEMS.lampe1.c;
    bx(L, [x, 0.2, z], [0.6, 0.4, 0.6], "#2A3A6A", "lisse");
    bx(L, [x, 2.0, z], [0.18, 4.0, 0.18], "#2A3A6A", "lisse");
    bl(L, [x, 4.35, z], 0.85, "#FFF2B0", "lisse");
    bx(L, [x, 4.86, z], [0.5, 0.16, 0.5], "#2A3A6A", "lisse");
  },
  statue: (L) => {
    // la statue du « ? » (fondateur anonyme : un bonhomme de pierre, le doigt levé, la phrase en suspens)
    const [x, , z] = ELEMS.statue.c;
    bx(L, [x, 0.6, z], [1.7, 1.2, 1.7], "#D8D4E2");
    bx(L, [x, 1.26, z], [1.9, 0.2, 1.9], "#EDEAF4");
    for (const i of [-1, 0, 1]) bl(L, [x + i * 0.42, 0.66, z + 0.87], [0.24, 0.24, 0.12], "#4A4A66");
    const g = "#BDB8CC";
    bx(L, [x, 2.2, z], [0.9, 1.6, 0.6], g);
    bl(L, [x, 3.4, z], 0.85, g);
    bx(L, [x - 0.55, 3.0, z], [0.26, 1.3, 0.26], g, "mat", [0, 0, 0.2]);
    bx(L, [x + 0.56, 2.3, z], [0.26, 1.0, 0.3], g, "mat", [0, 0, 0.12]);
  },
  parasol: (L) => {
    const [x, , z] = ELEMS.parasol.c;
    bx(L, [x, 1.5, z], [0.12, 3.0, 0.12], "#FFFFFF");
    bl(L, [x, 2.85, z], [2.7, 1.1, 2.7], "#FFD93A");
    bl(L, [x, 2.95, z], [1.8, 1.1, 2.76], "#FF6F59");
    bx(L, [x, 0.95, z], [1.3, 0.1, 1.3], "#FFFFFF", "lisse");
    bx(L, [x, 0.06, z], [0.9, 0.12, 0.9], "#5A5A70");
  },
  pot: (L) => {
    const [x, , z] = ELEMS.pot.c;
    bx(L, [x, 0.5, z], [1.0, 1.0, 1.0], "#C8683A");
    bx(L, [x, 1.0, z], [1.16, 0.2, 1.16], "#E0885A");
    for (let i = 0; i < 4; i++) bl(L, [x, 1.4 + i * 0.52, z], 1.1 - i * 0.2, i % 2 ? "#4CC46A" : "#3AAE58");
  },
  velo: (L) => {
    const [x, , z] = ELEMS.velo.c;
    for (const s of [1, -1]) {
      for (let i = 0; i < 12; i++) bx(L, [x + s * 0.62 + 0.42 * Math.cos((i / 12) * 2 * PI), 0.48 + 0.42 * Math.sin((i / 12) * 2 * PI), z], [0.09, 0.24, 0.1], "#2A2A34", "mat", [0, 0, (i / 12) * 2 * PI]);
      bx(L, [x + s * 0.32, 0.78, z], [0.08, 0.86, 0.08], "#16B8B4", "lisse", [0, 0, s * 0.9]);
    }
    bx(L, [x, 1.04, z], [0.86, 0.08, 0.08], "#16B8B4", "lisse");
    bx(L, [x - 0.42, 1.24, z], [0.4, 0.1, 0.24], "#5A3A22");
    bx(L, [x + 0.46, 1.32, z], [0.08, 0.1, 0.7], "#C8CCD4", "metal");
  },
  banc1: (L) => bancVirgule(L, ELEMS.banc1.c as V3, "#FF6F59"),
  banc2: (L) => bancVirgule(L, BANC2, "#16B8B4"),
  violon: () => undefined, // le violoniste (personnage)
  passants: () => undefined, // les passants (personnages)
  fontaine: (L) => {
    // les trois points « … »
    const [x, , z] = ELEMS.fontaine.c;
    bx(L, [x, 0.3, z], [5.2, 0.6, 2.4], "#FFFFFF", "lisse");
    bx(L, [x, 0.34, z], [4.8, 0.6, 2.0], "#2AA8E8", "lisse");
    ["#FF6F59", "#FFD93A", "#16B8B4"].forEach((c, i) => bl(L, [x + (i - 1) * 1.6, 1.5, z], 1.4, c, "lisse"));
    for (const i of [-1, 0, 1]) bx(L, [x + i * 1.6, 0.75, z], [0.4, 0.4, 0.4], "#FFFFFF", "lisse");
  },
  piscine: (L) => {
    const [x, , z] = ELEMS.piscine.c;
    bx(L, [x, 0.4, z], [4.8, 0.8, 3.4], "#FFFFFF", "lisse");
    pq(L, [x, 0.42, z + 1.72], [4.8, 0.7], texRayures("#2AA8E8", "#FFFFFF", 10));
    pq(L, [x, 0.83, z], [4.3, 2.9], texEau(false), { r: [-PI / 2, 0, 0], rug: 0.2 });
    for (const s of [1, -1]) bx(L, [x + s * 1.9, 2.0, z - 1.6], [0.14, 2.6, 0.14], "#FFFFFF", "lisse");
    bx(L, [x, 3.0, z - 1.6], [4.2, 1.16, 0.16], "#FFFFFF", "lisse");
    pq(L, [x, 3.0, z - 1.5], [4.0, 1.0], texPanneau("PISCI", "#2AA8E8", "#FFFFFF", 4.0), { brut: 0.96 });
    for (const s of [0, 0.35]) bx(L, [x + 1.7 + s, 1.3, z + 1.2], [0.07, 1.1, 0.07], "#C8CCD4", "metal");
  },
  coiff: (L) => {
    maison(L, { x0: -2, x1: 3, h: 8, c: "#22C4BE", toit: "#2A5AA8", volet: "#FFFFFF", cols: 2 });
    // le mur à moitié peint
    bx(L, [2.25, 4.5, NORD + 0.02], [1.45, 1.6, 0.1], "#FFD93A");
    bx(L, [1.95, 3.6, NORD + 0.03], [0.8, 0.6, 0.1], "#FFD93A");
    vitrine(L, -0.9, 1.7, "#FFFFFF");
    porte(L, 1.35, "#FF6F59");
    enseigne(L, "COIFF", -0.25, 4.35, 3.2, 1.05, "#1B2A6B", "#FFFFFF");
    // l'échelle du peintre
    for (const s of [1.85, 2.75]) bx(L, [s, 1.0, NORD + 1.0], [0.1, 2.0, 0.1], "#C89A5A");
    for (const y of [0.5, 1.0, 1.66]) bx(L, [2.3, y, NORD + 1.0], [1.0, 0.1, y > 1.5 ? 0.6 : 0.12], "#C89A5A");
  },
  tatie: (L) => {
    maison(L, { x0: -19, x1: -13.6, h: 8, c: "#A77BEA", toit: "#5A34A8", volet: "#FFD93A" });
    porte(L, -17.8, "#FFD93A");
    vitrine(L, -15.4, 2.4, "#FFFFFF");
    for (let i = 0; i < 5; i++) bl(L, [-16.4 + i * 0.5, 0.9, NORD + 0.4], 0.5, i % 2 ? "#FF6FA0" : "#5AC46A");
  },
  clocher: (L) => {
    const [x, , z] = ELEMS.clocher.c;
    bx(L, [x, 5.5, z], [3.2, 11, 3.2], "#FFF2DA");
    bx(L, [x, 11, z], [3.6, 0.4, 3.6], "#FFFFFF");
    bx(L, [x, 9.6, z + 1.55], [1.5, 1.9, 0.2], "#3A3A5A");
    bl(L, [x, 9.6, z + 1.75], [0.9, 0.9, 0.4], "#FFC93A", "metal");
    bl(L, [x, 7.4, z + 1.62], [1.7, 1.7, 0.16], "#FFFFFF", "lisse");
    bx(L, [x, 7.7, z + 1.75], [0.1, 0.6, 0.06], "#1A1A22");
    bx(L, [x + 0.2, 7.4, z + 1.75], [0.45, 0.1, 0.06], "#1A1A22");
    for (let i = 0; i < 6; i++) bx(L, [x, 11.4 + i * 0.7, z], [3.4 - i * 0.56, 0.72, 3.4 - i * 0.56], "#EE3322");
    for (let i = 0; i < 3; i++) bx(L, [x, 2 + i * 1.6, z + 1.62], [0.6, 0.9, 0.1], "#8FD2F2", "lisse");
  },
  pharma: (L) => {
    maison(L, { x0: 11, x1: 16, h: 8.5, c: "#9BE08A", toit: "#2E9A5A", volet: "#FFFFFF" });
    vitrine(L, 12.6, 2.1, "#FFFFFF");
    porte(L, 14.9, "#2E9A5A");
    enseigne(L, "PHARMA", 13.5, 4.3, 3.9, 1.0, "#2E9A5A", "#FFFFFF");
  },
  cine: (L) => {
    maison(L, { x0: 3.5, x1: 10.5, h: 9, c: "#E83A4A", toit: "#8A1A3A", volet: "#FFD93A", plat: true, cols: 0 });
    for (let i = 0; i < 3; i++) {
      bx(L, [5 + i * 2, 1.5, NORD + 0.06], [1.5, 3.0, 0.2], "#FFD93A", "lisse");
      bx(L, [5 + i * 2, 1.45, NORD + 0.12], [1.2, 2.8, 0.18], "#5A1A2A", "lisse");
    }
    // la marquise : « LE RETOUR DU »
    bx(L, [7, 4.6, NORD + 0.75], [6.2, 2.0, 1.4], "#FFFFFF", "lisse");
    pq(L, [7, 4.6, NORD + 1.48], [5.9, 1.75], texPanneau("LE RETOUR DU", "#FFF8E0", "#1B1B2A", 5.9 / 1.75, "#E83A4A"), { brut: 1 });
    for (let i = 0; i < 12; i++) for (const y of [3.52, 5.68]) bl(L, [4.1 + i * 0.527, y, NORD + 1.46], 0.2, i % 2 ? "#FFF2A0" : "#FFD23A", "lum", null, 1.1);
    // l'enseigne et la moitié de l'affiche
    bx(L, [7, 7.35, NORD + 0.42], [4.8, 1.5, 0.36], "#FFFFFF", "lisse");
    pq(L, [7, 7.35, NORD + 0.63], [4.6, 1.3], texPanneau("CINÉM", "#1B2A6B", "#FFD93A", 4.6 / 1.3, "#FFD93A"), { brut: 0.98 });
  },
  tour1: (L) => maison(L, { x0: 4.6, x1: 10, h: 16.5, z: -19, c: "#FFB45A", toit: "#D86A2A", volet: "#FFFFFF", etages: 5, plat: true, rdc: false }),
  tour2: (L) => maison(L, { x0: 12, x1: 17, h: 14.5, z: -19, c: "#8FB8F8", toit: "#3A5AC8", volet: "#FFFFFF", etages: 4, rdc: false }),
  tour0: (L) => maison(L, { x0: -5, x1: 1, h: 13, z: -19, c: "#FF9FC0", toit: "#D8407A", volet: "#FFFFFF", etages: 4, rdc: false }),
  tour3: (L) => maison(L, { x0: -21, x1: -15.5, h: 13.5, z: -19, c: "#FFE07A", toit: "#E89A2A", volet: "#16B8B4", etages: 4, rdc: false }),
  docte: (L) => {
    maison(L, { x0: 16.6, x1: 22, h: 10.5, c: "#FFFFFF", toit: "#16B8B4", volet: "#FF6F59", etages: 2 });
    vitrine(L, 18.4, 2.0, "#16B8B4");
    porte(L, 20.7, "#16B8B4");
    enseigne(L, "DOCTE", 19.3, 4.3, 3.7, 1.0, "#FF6F59", "#FFFFFF");
  },
  boulange: (L) => {
    maison(L, { x0: -9.5, x1: -2.5, h: 8, c: "#FF7F66", toit: "#C8382A", volet: "#FFFFFF", cols: 3 });
    vitrine(L, -7.6, 2.9, "#FFFFFF");
    porte(L, -3.7, "#8A4A24");
    // pains en vitrine
    for (let j = 0; j < 2; j++) {
      bx(L, [-7.6, 1.0 + j * 0.95, NORD + 0.32], [2.7, 0.08, 0.36], "#C89A5A");
      for (let i = 0; i < 5; i++) bl(L, [-8.65 + i * 0.52, 1.24 + j * 0.95, NORD + 0.36], [0.44, 0.34, 0.3], i % 2 ? "#D98A34" : "#E8A850");
    }
    for (let i = 0; i < 3; i++) bl(L, [-5.4 + i * 0.3, 1.5, NORD + 0.4], [0.2, 2.0, 0.2], i % 2 ? "#D98A34" : "#E09A42");
    store(L, -6, 6.5, 3.45, "#FF5A4A", "#FFFFFF");
    enseigne(L, "BOULANGE", -6, 4.85, 5.4, 1.15, "#FFD93A", "#7A2A1A");
    // le comptoir sur le trottoir
    const { x, z, l, h, p } = COMPTOIR;
    bx(L, [x, h / 2, z], [l, h, p], "#C8783A");
    bx(L, [x, h + 0.05, z], [l + 0.24, 0.14, p + 0.24], "#FFF2DA", "lisse");
    pq(L, [x, h / 2, z + p / 2 + 0.02], [l - 0.2, h - 0.2], texRayures("#FFD93A", "#FFFFFF", 10));
    for (let i = 0; i < 3; i++) bl(L, [x - 1.6 + i * 0.62, h + 0.27, z + 0.1], [0.58, 0.36, 0.5], i % 2 ? "#E8A850" : "#D98A34");
    bx(L, [x + 1.3, h + 0.5, z], [0.8, 0.8, 0.6], "#C89A5A");
    for (let i = 0; i < 4; i++) baguetteB(L, tr(null, [x + 1.08 + i * 0.15, h + 1.1, z], [PI / 2 + 0.1 * (i - 1.5), 0, 0], 0.72));
  },
  epice: (L) => {
    maison(L, { x0: -25.5, x1: -19.6, h: 8.5, c: "#FFD93A", toit: "#2E9A5A", volet: "#2E9A5A" });
    porte(L, -20.9, "#2E9A5A");
    vitrine(L, -23.4, 2.8, "#FFFFFF");
    enseigne(L, "ÉPICE", -22.5, 4.4, 3.8, 1.1, "#2E9A5A", "#FFFFFF");
  },
  cuisine: (L) => {
    // la cuisine-terrasse de tatie
    const [x, , z] = ELEMS.cuisine.c;
    bx(L, [x, 0.03, z], [7.6, 0.08, 5.4], "#FFFFFF");
    pq(L, [x, 0.085, z], [7.4, 5.2], texDamier("#FF9AB8", "#FFF4E8", 7, 5), { r: [-PI / 2, 0, 0] });
    for (const [bx0, l] of [[-16.3, 2.6], [-11.2, 2.4]]) {
      bx(L, [bx0, 0.55, FOUR.z - 0.1], [l, 1.1, 1.2], "#16B8B4", "lisse");
      bx(L, [bx0, 1.14, FOUR.z - 0.1], [l + 0.1, 0.1, 1.3], "#FFFFFF", "lisse");
      for (const s of [1, -1]) bx(L, [bx0 + s * l * 0.24, 0.55, FOUR.z + 0.52], [l * 0.42, 0.86, 0.06], "#0E9A96", "lisse");
    }
    [["#FF6F59", 0.5], ["#FFD93A", 0.38], ["#FFFFFF", 0.6], ["#5AC46A", 0.42]].forEach(([c, h], i) => {
      bx(L, [-17.2 + i * 0.52, 1.2 + (h as number) / 2, FOUR.z - 0.2], [0.36, h as number, 0.36], c as string, "lisse");
      bx(L, [-17.2 + i * 0.52, 1.24 + (h as number), FOUR.z - 0.2], [0.4, 0.09, 0.4], "#5A3A22");
    });
    for (let i = 0; i < 4; i++) bl(L, [-11.9 + i * 0.42, 1.36, FOUR.z], 0.36, i % 2 ? "#FF3A3A" : "#FF8A3A", "lisse");
    // le four
    bx(L, [FOUR.x, FOUR.h / 2, FOUR.z - 0.06], [FOUR.l, FOUR.h, FOUR.p - 0.1], "#F2F2F8", "lisse");
    bx(L, [FOUR.x, 0.68, FOUR.z + FOUR.p / 2 - 0.09], [FOUR.l - 0.36, 0.92, 0.08], "#1A1416");
    bx(L, [FOUR.x, FOUR.h + 0.04, FOUR.z - 0.06], [FOUR.l + 0.1, 0.1, FOUR.p], "#3A3A48", "lisse");
    bx(L, [FOUR.x, FOUR.h + 1.35, FOUR.z - 0.4], [0.5, 2.6, 0.5], "#C8CCD8", "lisse");
    for (let i = 0; i < 4; i++) bl(L, [FOUR.x - 0.62 + i * 0.42, 1.36, FOUR.z + FOUR.p / 2 - 0.08], 0.17, "#EE3322", "lisse");
  },
  pont: (L) => {
    const x = PONT.x;
    for (const [z0, z1] of [[RIVIERE.z0 - 1.4, 21.1], [25.4, RIVIERE.z1 + 1.4]]) {
      const cz = (z0 + z1) / 2;
      bx(L, [x, 0.15, cz], [PONT.l, 0.3, z1 - z0], "#C8784A");
      for (let i = 0; i < Math.floor((z1 - z0) / 0.5); i++) bx(L, [x, 0.31, z0 + 0.25 + i * 0.5], [PONT.l - 0.1, 0.04, 0.4], i % 2 ? "#E09A62" : "#D88A52");
      for (const s of [1, -1]) {
        bx(L, [x + s * (PONT.l / 2 - 0.1), 1.0, cz], [0.18, 0.18, z1 - z0], "#EE3322");
        for (const zz of [z0 + 0.2, z1 - 0.3]) bx(L, [x + s * (PONT.l / 2 - 0.1), 0.6, zz], [0.2, 1.1, 0.2], "#EE3322");
      }
    }
    // planches cassées au bord du vide
    for (let i = 0; i < 6; i++) {
      bx(L, [x - 1.3 + i * 0.52, 0.2, 21.2 + 0.35 * alea(i)], [0.4, 0.16, 0.7 + 0.5 * alea(i + 3)], "#D88A52", "mat", [0.2 * alea(i + 5), 0, 0]);
      bx(L, [x - 1.3 + i * 0.52, 0.2, 25.2 - 0.35 * alea(i + 8)], [0.4, 0.16, 0.7 + 0.5 * alea(i + 13)], "#D88A52", "mat", [-0.2 * alea(i + 5), 0, 0]);
    }
    // le panneau : « DANGER, NE PAS »
    bx(L, [x - 2.4, 1.3, 18.9], [0.2, 2.6, 0.2], "#FFFFFF");
    bx(L, [x - 2.4, 2.75, 18.86], [2.75, 1.75, 0.14], "#1D1D28");
    pq(L, [x - 2.4, 2.75, 18.76], [2.6, 1.6], texPanneau("DANGER,\nNE PAS", "#FFD21F", "#1D1D28", 2.6 / 1.6, "#EE3322"), { r: [0, PI, 0], brut: 0.98 });
  },
  riviere: (L) => {
    const cz = (RIVIERE.z0 + RIVIERE.z1) / 2;
    pq(L, [0, 0.06, cz], [64, RIVIERE.z1 - RIVIERE.z0], texEau(false), { r: [-PI / 2, 0, 0], rug: 0.75 });
    for (const z of [RIVIERE.z0, RIVIERE.z1]) bx(L, [0, 0.09, z], [64, 0.2, 0.5], "#E8DCC8");
  },
  sud: (L) => {
    const cs = ["#FFB45A", "#8FB8F8", "#FF9FC0", "#9BE08A", "#A77BEA", "#FFE07A"];
    for (let i = 0; i < 7; i++) {
      const x = -20 + i * 6;
      const h = 5 + 2.4 * alea(i + 2);
      bx(L, [x, h / 2, 34], [5.4, h, 4], cs[i % 6]);
      for (let k = 0; k < 4; k++) bx(L, [x, h + 0.25 + k * 0.5, 34], [5.8 * (1 - k / 4), 0.52, 4.4], i % 2 ? "#C8382A" : "#3A5AC8");
      for (const s of [1, -1]) for (let j = 0; j < 2; j++) bx(L, [x + s * 1.2, 1.7 + j * 2.2, 31.96], [1.0, 1.2, 0.12], "#FFFFFF", "lisse");
    }
  },
  trou: (L) => pq(L, [TROU.x, 0.07, TROU.z], [TROU.r * 2.25, TROU.r * 2.25], texEau(true), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.3 }),
  place: (L) => {
    const l = PLACE.x1 - PLACE.x0;
    const p = PLACE.z1 - PLACE.z0;
    pq(L, [0, 0.03, (PLACE.z0 + PLACE.z1) / 2], [l, p], texCahier(l / 6, p / 6), { r: [-PI / 2, 0, 0], rug: 0.95 });
    bx(L, [-1.4 - 11.3, 0.035, (PLACE.z0 + PLACE.z1) / 2], [0.12, 0.02, p], "#F06A6A");
    bx(L, [0, 0.12, NORD + 0.45], [l, 0.24, 0.9], "#F2E2CC");
  },
  placeB: (L) => {
    const { x0, x1, z0, z1 } = PLACE_B;
    pq(L, [(x0 + x1) / 2, 0.05, (z0 + z1) / 2], [x1 - x0, z1 - z0], texCahier((x1 - x0) / 6, (z1 - z0) / 6), { r: [-PI / 2, 0, 0], rug: 0.95 });
    bx(L, [(x0 + x1) / 2, 0.13, NORD + 0.47], [x1 - x0, 0.24, 0.92], "#F2E2CC");
  },
  nuage1: (L) => nuage(L, ELEMS.nuage1.c as V3, 1),
  nuage2: (L) => nuage(L, ELEMS.nuage2.c as V3, 1.05),
  meule: (L) => {
    const [x, , z] = ELEMS.meule.c;
    for (let i = 0; i < 5; i++) bl(L, [x - 0.8 + i * 0.4, 1.05, z], [0.8, 2.1, 2.1], i % 2 ? "#F2C84A" : "#E8B83A");
  },
  vache: (L) => {
    const [x, , z] = ELEMS.vache.c;
    const M = tr(null, [x, 0, z], [0, 0.35, 0]);
    bx(L, [0, 1.2, 0], [1.9, 1.0, 0.95], "#FFFFFF", "mat", undefined, M);
    for (const [a, b, d] of [[0.5, 1.4, 0.49], [-0.4, 1.1, 0.49], [-0.1, 1.6, 0.4]]) bl(L, [a, b, d], [0.62, 0.5, 0.12], "#2A2226", "mat", M);
    for (const [a, b] of [[0.7, 0.3], [0.7, -0.3], [-0.7, 0.3], [-0.7, -0.3]]) bx(L, [a, 0.36, b], [0.26, 0.74, 0.26], "#FFFFFF", "mat", undefined, M);
    bx(L, [-1.2, 1.75, 0.2], [0.72, 0.62, 0.62], "#FFFFFF", "mat", [0, 0.8, 0], M);
    bl(L, [-1.4, 1.58, 0.5], [0.62, 0.38, 0.4], "#FFB0B8", "mat", M);
    for (const s of [0.18, -0.18]) bl(L, [-1.24 + s * 0.9, 1.86, 0.52 + s * 0.6], 0.12, "#14100E", "lisse", M);
    for (const s of [1, -1]) bx(L, [-1.15 + s * 0.3, 2.06, 0.1 + s * 0.24], [0.3, 0.12, 0.14], "#2A2226", "mat", [0, 0.8, s * 0.3], M);
  },
  fleur1: (L) => fleur(L, ELEMS.fleur1.c as V3, "#FF5A7A"),
  fleur2: (L) => fleur(L, ELEMS.fleur2.c as V3, "#FFFFFF"),
};
function nuage(L: ListeP, p: V3, k: number): void {
  for (const [x, y, r] of [[0, 0, 7], [-4.6, -0.8, 5], [4.6, -0.7, 5.4], [-2.2, 1.6, 5], [2.4, 1.4, 4.6]]) bl(L, [p[0] + x * k, p[1] + y * k, p[2]], [r * k, r * 0.78 * k, r * 0.7 * k], "#FFFFFF", "sans");
}
function fleur(L: ListeP, p: V3, c: string): void {
  bx(L, [p[0], 0.5, p[2]], [0.09, 1.0, 0.09], "#2E9A4A");
  for (let i = 0; i < 6; i++) bl(L, [p[0] + 0.24 * Math.cos((i / 6) * 2 * PI), 1.1 + 0.24 * Math.sin((i / 6) * 2 * PI), p[2]], [0.28, 0.28, 0.14], c);
  bl(L, [p[0], 1.1, p[2] + 0.06], 0.22, "#FFD23A");
}
/** Ces éléments-là n'existent que dans le champ : on ne les dessine que lorsque la place n'est plus là. */
const DU_CHAMP: IdE[] = ["meule", "vache", "fleur1", "fleur2"];
/** … et les fleurs, seulement quand le dernier bout de trottoir a disparu lui aussi. */
const pousse = (e: Ev, id: IdE, T: number) => !DU_CHAMP.includes(id) || (!present(e, "place", T) && (!id.startsWith("fleur") || !present(e, "placeB", T)));

const memoE = new Map<IdE, ListeP>();
function elem(id: IdE): ListeP {
  let l = memoE.get(id);
  if (!l) {
    l = listeP();
    DESSINS[id](l);
    memoE.set(id, l);
  }
  return l;
}
/** Le champ : herbe, collines à l'horizon, brins épars. */
let champ0: ListeP | null = null;
function champ(): ListeP {
  if (champ0) return champ0;
  const L = listeP();
  pq(L, [0, 0, -40], [400, 260], texChamp(50, 32), { r: [-PI / 2, 0, 0], rug: 1 });
  for (const [x, z, l, h, c] of [[-70, -110, 120, 26, "#7CCB58"], [30, -125, 150, 34, "#68BC4E"], [95, -105, 90, 22, "#8AD462"], [-20, -100, 80, 14, "#8AD462"], [0, 140, 260, 30, "#7CCB58"]] as Array<[number, number, number, number, string]>) bl(L, [x, -2, z], [l, h, 40], c, "sans");
  champ0 = L;
  return L;
}
const memoF = new Map<string, ListeP>();
/** Partie stable du décor (éléments entièrement présents), mémorisée par état de la ville. */
export function fixe(e: Ev, T: number): ListeP {
  const camp = !present(e, "place", T);
  const ids = IDS.filter((id) => presence(e, id, T) === 1 && !(id === "placeB" && !camp) && pousse(e, id, T));
  const cle = ids.join(",");
  let L = memoF.get(cle);
  if (!L) {
    L = listeP();
    verser(L, champ());
    for (const id of ids) verser(L, elem(id));
    if (memoF.size > 40) memoF.clear();
    memoF.set(cle, L);
  }
  return L;
}

// ------------------------------------------------------------------ La fumée des « poufs » et des « pops »
export const D_FUMEE = 0.85;
function fumee(L: ListeP, c: V3, s: V3, u: number, force: number, g: number, pop: boolean): void {
  if (u < 0 || u >= 1) return;
  const vol = Math.cbrt(Math.max(0.05, s[0] * s[1] * Math.max(0.8, s[2])));
  const n = Math.round(Math.min(34, 9 + vol * 3.2 + 6 * force));
  const base = Math.min(3.4, 0.42 * vol + 0.42) * (0.55 + 0.6 * force);
  const nait = Math.min(1, u / 0.13);
  const gonfle = 0.55 + 0.55 * Math.sqrt(nait) + 0.18 * u;
  const meurt = u < 0.35 ? 1 : 1 - (u - 0.35) / 0.65;
  for (let i = 0; i < n; i++) {
    const a = alea(g + i * 3.1) - 0.5;
    const b = alea(g + i * 5.7 + 1);
    const d = alea(g + i * 7.3 + 2);
    const e2 = 1 + 0.55 * u;
    const r = base * (0.55 + 0.75 * alea(g + i * 2.3)) * gonfle * Math.max(0, meurt - 0.25 * alea(g + i));
    if (r <= 0.02) continue;
    bl(L, [c[0] + a * s[0] * 1.05 * e2, c[1] + 0.25 + b * s[1] * 0.98 + u * 0.8 * (0.4 + b), c[2] + (d - 0.35) * s[2] * 0.9 * e2 + 0.3], r, i % 4 === 0 ? "#E4E0F0" : pop && i % 3 === 0 ? "#FFF0B8" : "#FFFFFF", "sans");
  }
  // petits éclats du « pop »
  if (pop && u < 0.6)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 2 * PI + g;
      const r = (0.5 + u * 1.3) * vol * 0.8;
      bl(L, [c[0] + Math.cos(a) * r, c[1] + s[1] * 0.5 + Math.sin(a) * r, c[2] + s[2] / 2 + 0.4], 0.26 * (1 - u / 0.6) * Math.min(1.6, 0.6 + vol * 0.12), ["#FFD23A", "#FF6F59", "#16B8B4"][i % 3], "lum", null, 0.95);
    }
}

/** Tout ce qui bouge : éléments en train d'apparaître, fumées, objets des gags, bulles. */
export function accessoires(d: DonneesE, T: number, TV: number): ListeP {
  const e = d.e;
  const L = listeP();
  const s = sceneA(e, T);
  // ---- éléments en transition
  const camp = !present(e, "place", T);
  for (const id of IDS) {
    const k = presence(e, id, T);
    if (k <= 0 || k === 1 || id === "place" || (id === "placeB" && !camp)) continue;
    if (!pousse(e, id, T)) continue;
    const c = ELEMS[id].c;
    const M = new THREE.Matrix4().makeTranslation(c[0], c[1], c[2]).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-c[0], -c[1], -c[2]));
    verser(L, elem(id), M);
  }
  // ---- fumées
  const tous: Array<[Pouf, boolean]> = [...e.dispo.map((p): [Pouf, boolean] => [p, false]), ...e.retour.map((p): [Pouf, boolean] => [p, true])];
  tous.forEach(([p, pop], i) => {
    const u = (T - p.t) / D_FUMEE;
    if (u < 0 || u >= 1) return;
    if (p.id === "baguette") {
      const g = acteur(d, T, "gontran");
      if (g) {
        // petite et basse : elle ne doit pas masquer son visage
        const m = bout(g, "d");
        const A = listeP();
        fumee(A, [0, 0, 0], [0.7, 0.6, 0.5], u, 0.1, i * 17, pop);
        verser(L, A, tr(null, [m[0] - 0.25, m[1] - 0.75, m[2]], undefined, 0.62));
      }
      return;
    }
    if (p.id === "place" || p.id === "placeB" || p.id === "riviere" || p.id === "sud" || (pop && p.id === "trou")) return; // le sol change sous les autres fumées
    if (DU_CHAMP.includes(p.id) && !camp && !pop) return;
    const E = ELEMS[p.id];
    fumee(L, E.c as V3, E.s as V3, u, p.force, i * 17, pop);
  });
  // ---- S1 : le SPLASH, les ronds dans l'eau
  if (s === 0) {
    const u = T - e.splash1;
    if (u >= 0 && u < 0.95) {
      for (let i = 0; i < 46; i++) {
        const a = alea(i) * 2 * PI;
        const v = 1.2 + 1.6 * alea(i + 50);
        const vy = 5.5 + 5.5 * alea(i + 90);
        const y = vy * u - 9.8 * u * u;
        if (y < 0) continue;
        bl(L, [TROU.x + Math.cos(a) * (0.5 + v * u), y, TROU.z + Math.sin(a) * (0.5 + v * u)], [0.24, 0.34, 0.24], i % 3 ? "#5CC0FF" : "#FFFFFF", "lisse");
      }
      const h = Math.max(0, Math.sin(Math.min(1, u / 0.6) * PI)) * 2.6;
      if (h > 0.05) for (let i = 0; i < 150; i++) {
        // couronne d'éclaboussures : gerbes de gouttes de plus en plus fines, penchées vers l'extérieur
        const a = (Math.floor(i / 10) / 15) * 2 * PI + 0.25 * alea(i + 200);
        const v = (i % 10) / 9;
        const g = h * (0.65 + 0.6 * alea(Math.floor(i / 10) + 300));
        const r = 0.75 + 0.75 * v * v + 0.08 * alea(i + 400);
        bl(L, [TROU.x + r * Math.cos(a), 0.1 + g * v, TROU.z + r * Math.sin(a)], (0.42 - 0.26 * v) * (0.8 + 0.5 * alea(i + 500)), i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? "#8FD6FF" : "#4DB4F6", "lisse");
      }
    }
    if (T > e.splash1) for (let i = 0; i < 3; i++) {
      const w = ((T - e.splash1) * 0.8 + i / 3) % 1;
      for (let k = 0; k < 18; k++) bl(L, [TROU.x + (0.5 + 0.65 * w) * Math.cos((k / 18) * 2 * PI), 0.09, TROU.z + (0.5 + 0.65 * w) * Math.sin((k / 18) * 2 * PI)], [0.2, 0.03, 0.08], "#E8F8FF", "sans", null);
    }
  }
  // ---- S4 : la porte du four, la tarte, le BOUM
  if (present(e, "cuisine", T)) {
    const enf = e.jamais4b + 0.5;
    const ouv = s === 3 ? k01(T, enf - 0.2, enf + 0.1) * (1 - k01(T, e.claque4 - 0.14, e.claque4)) : 0;
    const zf = FOUR.z + FOUR.p / 2;
    const apres = T >= e.boum4;
    const vole = apres && s === 3 ? Math.min(1, (T - e.boum4) / 0.5) : apres ? 1 : 0;
    const M = apres ? tr(null, [FOUR.x + 0.9 * vole, mel(0.7, 0.2, vole) + 2.4 * Math.sin(PI * vole), zf + 2.6 * vole], [-1.5 * vole + 6.28 * vole, 0.4 * vole, 0]) : tr(null, [FOUR.x, 0.2, zf], [1.5 * ouv, 0, 0]);
    const o: V3 = apres ? [0, 0, 0] : [0, 0.48, 0];
    bx(L, o, [FOUR.l - 0.3, 0.96, 0.12], apres ? "#3A3434" : "#D8DCE8", "lisse", undefined, M);
    bx(L, [o[0], o[1], 0.07], [FOUR.l - 0.7, 0.5, 0.04], apres ? "#1A1614" : "#FF9A3A", apres ? "mat" : "lisse", undefined, M);
    bx(L, [o[0], o[1] + 0.38, 0.12], [1.2, 0.09, 0.09], "#8A8E9A", "metal", undefined, M);
    if (s === 3 && T >= enf + 0.6 && T < e.boum4) tarteB(L, tr(null, [FOUR.x, 0.55, zf - 0.4], undefined, 0.9));
    if (apres && s === 3) {
      const u = T - e.boum4;
      // boule de feu puis fumée noire
      if (u < 0.3) for (let i = 0; i < 18; i++) bl(L, [FOUR.x + (alea(i) - 0.5) * 7 * u, 0.9 + alea(i + 8) * 6 * u, zf + 0.3 + alea(i + 16) * 5 * u], (1.0 + 3 * u) * (1 - u / 0.34) * (0.7 + 0.6 * alea(i + 4)), i % 3 === 0 ? "#FFF2A0" : i % 3 === 1 ? "#FFB02A" : "#FF6A1A", "lum", null, 1.2);
      if (u < 1.5) for (let i = 0; i < 30; i++) {
        const w = Math.min(1, u / 1.5);
        const a = alea(i) * 2 * PI;
        const r = (0.4 + 2.4 * alea(i + 5)) * Math.min(1, u * 3.4);
        bl(L, [FOUR.x + Math.cos(a) * r * 1.3, 0.8 + alea(i + 30) * 2.6 + 2.2 * w, zf + 0.2 + Math.sin(a) * r * 0.6], (0.75 + 0.7 * alea(i + 3)) * Math.max(0, 1 - w * 1.05) * Math.min(1, u * 9), i % 3 ? "#4A4448" : "#6E666C", "sans");
      }
      // filets de fumée qui restent
      for (let i = 0; i < 7; i++) {
        const w = (T * 0.5 + i / 7) % 1;
        bl(L, [FOUR.x + 0.3 * Math.sin(w * 7 + i), 1.3 + 2.4 * w, zf - 0.1], 0.5 * Math.sin(PI * w), "#5E565C", "sans");
      }
      // éclats de tarte
      if (u < 1.0) for (let i = 0; i < 12; i++) bl(L, [FOUR.x + (alea(i + 60) - 0.5) * 8 * u, 1 + (5 + 4 * alea(i + 61)) * u - 10 * u * u, zf + 3.4 * u * alea(i + 62)], 0.2, i % 2 ? "#E8384A" : "#D89040");
    }
    if (apres) for (const [x, y, l, h] of [[FOUR.x, 0.95, 1.9, 1.2], [FOUR.x - 1.3, 1.0, 0.9, 0.7], [FOUR.x + 1.4, 0.9, 0.8, 0.8]]) bl(L, [x, y, zf + 0.0], [l, h, 0.08], "#2E282A");
  }
  // ---- S5 : pétales qui volent
  if (s === 4 || (s === 8 && T >= e.margot9)) {
    for (let i = 0; i < 26; i++) {
      const w = (T * 0.33 + alea(i)) % 1;
      const p: V3 = [6.4 + alea(i + 7) * 6 + 0.5 * Math.sin(T * 2 + i), 4.6 - 4.5 * w, -2.6 + alea(i + 14) * 4.4];
      L.b.push({ m: tr(null, p, [T * 3 + i, T * 2 + i * 2, i], [0.2, 0.03, 0.15]), c: i % 3 ? "#FF8AB4" : "#FFD0E0", k: "sans" });
    }
    for (let i = 0; i < 16; i++) bl(L, [6.8 + alea(i + 90) * 5, 0.08, -2 + alea(i + 71) * 3.6], [0.2, 0.04, 0.15], "#FF8AB4");
  }
  // ---- la fontaine : jets
  if (presence(e, "fontaine", T) === 1) {
    const [x, , z] = ELEMS.fontaine.c;
    for (const i of [-1, 0, 1]) for (let k = 0; k < 7; k++) {
      const w = (T * 1.1 + k / 7) % 1;
      for (const g of [1, -1]) bl(L, [x + i * 1.6 + g * 0.75 * w, 2.25 + 0.9 * w - 2.3 * w * w, z + 0.45 * w], 0.17, "#A8E2FF", "sans");
    }
  }
  // ---- S9 : confettis de la ville revenue, applaudissements
  const fin = e.retour.find((p) => p.id === "coiff")!.t;
  if (T > fin) for (let i = 0; i < 60; i++) {
    const u = T - fin - 0.5 * alea(i);
    if (u < 0) continue;
    const p: V3 = [(alea(i + 3) - 0.5) * 9, 7.5 - 2.6 * u * (0.7 + 0.6 * alea(i)) , -5 + alea(i + 9) * 7];
    if (p[1] < 0.1) continue;
    L.b.push({ m: tr(null, p, [T * 4 + i, T * 3 + i, i], [0.2, 0.03, 0.13]), c: ["#FFD23A", "#FF6F59", "#16B8B4", "#FFFFFF", "#A77BEA"][i % 5], k: "sans" });
  }
  // ---- les bulles « … »
  if (!eclairA(e, TV))
    for (const b of bulles(e)) {
      if (T < b.t0 || sceneA(e, b.t0) !== s) continue;
      const q = bulleA(d, b, T);
      if (q) bulleB(L, b.texte, b.l, tr(null, q.p, q.r, Math.max(0.05, q.k)), b.rz > 0 ? 1 : -1);
    }

  return L;
}
