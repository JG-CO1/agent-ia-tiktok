/**
 * Lieu « finale » — géométrie FIXE (fusionnée par zones teintées) : la grande arène (finale NBA 1998 : violet/or contre rouge/noir ; Wizards 2000-2003 : bleu nuit/bronze,
 * même volume, autre palette), le bureau du copropriétaire (bleu nuit, bronze) et les foules (assises, debout, bras levés), découpées en 4 zones qui rebondissent chacune à son rythme.
 *   Repère de l'arène : x = grand axe du terrain (−22 … 22), z = largeur (−11,5 … 11,5), y vers le haut ; paniers à x = ±20,2 (cercle à y = 4,6) ; tribunes à partir de |z| = 17,5
 *   et |x| = 28 ; tunnel des joueurs au fond du côté −x (|z| < 5, du mur de tribune x = −28 jusqu'à x = −40, lumière chaude au bout) ; tableau cubique suspendu à y = 24.
 *   Un adulte (échelle 1) mesure ≈ 3,0 unités (1 unité ≈ 0,66 m) : le terrain mesure 44 × 23, le tir décisif est pris à ≈ 10 unités du cercle.
 *   Repère du bureau : décalé de BUREAU[0] sur x ; fenêtre panoramique sur la ville de nuit, bureau de bois, dossier, étagères de coupes génériques (aucune inscription).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const CX = 22; // demi-longueur du terrain
export const CZ = 11.5; // demi-largeur
export const PX = 20.2; // |x| du cercle du panier
export const PY = 4.6; // hauteur du cercle
export const ZS = 17.5; // début des tribunes latérales (|z|)
export const XS = 28; // début des tribunes de fond (|x|)
export const NR = 14; // rangs
export const PROF = 1.5; // profondeur d'un rang
export const H0 = 1.0;
export const MONTEE = 0.85;
export const hRang = (i: number) => H0 + i * MONTEE;
export const TABLEAU: V3 = [0, 25, 0];
export const TUNNEL = { x0: -XS, x1: -40, demi: 5, haut: 4.5 };
/** Décalage du bureau (le bureau n'est dessiné que pendant ses plans : jamais en même temps que l'arène). */
export const BUREAU: V3 = [0, 0, 400];

export type Pal = {
  /** couleurs de lattes du parquet */
  lattes: string[];
  apron: string;
  cle: string;
  cercle: string;
  ligne: string;
  rang: [string, string];
  contremarche: string;
  mur: string;
  led: string[];
  bannieres: string[];
  foule: string[];
  peau: string[];
  cheveux: string[];
  accent: string;
  panneau: string;
};
export const PAL_98: Pal = {
  lattes: ["#C68B4A", "#CF9755", "#BF8445", "#D29B5A"],
  apron: "#3C2616",
  cle: "#5A2D8C",
  cercle: "#D9A82E",
  ligne: "#F4F0E6",
  rang: ["#4A2F7A", "#3A2562"],
  contremarche: "#2A1B4A",
  mur: "#120C22",
  led: ["#FFD24A", "#FF4A3A", "#FFFFFF", "#8A5AFF"],
  bannieres: ["#6B3FA0", "#E3B53A", "#C8372D", "#2A1B4A"],
  foule: ["#6A3FA0", "#7B4FC0", "#E3B53A", "#F0F0F0", "#3A2A5A", "#C8372D", "#B58AE8", "#F2D272"],
  peau: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
  cheveux: ["#17120F", "#3A2A20", "#7A5A38", "#B9B9B9", "#0C0A09"],
  accent: "#D9A82E",
  panneau: "#DCE8F5",
};
export const PAL_WIZ: Pal = {
  lattes: ["#C28648", "#CB9150", "#BA7F42", "#CF9758"],
  apron: "#222A3E",
  cle: "#1B2A57",
  cercle: "#B4793A",
  ligne: "#F2EEE4",
  rang: ["#26396E", "#1D2D58"],
  contremarche: "#141C36",
  mur: "#0A0F20",
  led: ["#C98A4A", "#6FA6FF", "#FFFFFF", "#E8C48A"],
  bannieres: ["#1B2A57", "#B4793A", "#2E4FB0", "#141C36"],
  foule: ["#1F3A8A", "#2E4FB0", "#B4793A", "#E8E8EE", "#3A3A4A", "#5C7FD6", "#D9A86A", "#8E9AB8"],
  peau: ["#8A5A3C", "#C9966C", "#EDBE98", "#6B4630", "#F0C4A0", "#A8714A"],
  cheveux: ["#17120F", "#3A2A20", "#7A5A38", "#B9B9B9", "#0C0A09"],
  accent: "#B4793A",
  panneau: "#D6E2F2",
};

export type ZonesArene = {
  parquet: THREE.BufferGeometry;
  lignes: THREE.BufferGeometry;
  tribunes: THREE.BufferGeometry;
  coque: THREE.BufferGeometry;
  structure: THREE.BufferGeometry;
  lumineux: THREE.BufferGeometry;
  bannieres: THREE.BufferGeometry;
  tunnel: THREE.BufferGeometry;
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

/** Segment de ligne au sol (quadrilatère plat de largeur l). */
function trait(b: Batisseur, x0: number, z0: number, x1: number, z1: number, l: number, c: string, y = 0.03) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const n = Math.hypot(dx, dz) || 1;
  const nx = (-dz / n) * (l / 2);
  const nz = (dx / n) * (l / 2);
  b.quad([x0 + nx, y, z0 + nz], [x0 - nx, y, z0 - nz], [x1 - nx, y, z1 - nz], [x1 + nx, y, z1 + nz], c);
}
function arc(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, n: number, l: number, c: string) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    trait(b, cx + r * Math.cos(u), cz + r * Math.sin(u), cx + r * Math.cos(v), cz + r * Math.sin(v), l, c);
  }
}

/** Les rangs d'une tribune : une boîte pleine par rang (assise + contremarche) ; `creux` retire le tunnel. */
function tribune(b: Batisseur, pal: Pal, cote: "z+" | "z-" | "x+" | "x-") {
  for (let i = 0; i < NR; i++) {
    const h = hRang(i);
    const p0 = (cote[0] === "z" ? ZS : XS) + i * PROF;
    const p1 = p0 + PROF;
    const sg = cote[1] === "+" ? 1 : -1;
    const c = pal.rang[i % 2];
    const L = cote[0] === "z" ? 49 : ZS;
    if (cote === "x-" && i < 8) {
      // tunnel des joueurs : couloir |z| < 5 creusé dans les 8 premiers rangs, dalles fines au-dessus à partir du rang 5
      const q0 = -p1;
      const q1 = -p0;
      bx(b, q0, q1, 0, h, TUNNEL.demi, L, c);
      bx(b, q0, q1, 0, h, -L, -TUNNEL.demi, c);
      if (i >= 5) bx(b, q0, q1, h - 0.3, h, -TUNNEL.demi, TUNNEL.demi, c);
      continue;
    }
    if (cote[0] === "z") bx(b, -49, 49, 0, h, sg > 0 ? p0 : -p1, sg > 0 ? p1 : -p0, c);
    else bx(b, sg > 0 ? p0 : -p1, sg > 0 ? p1 : -p0, 0, h, -L, L, c);
    // contremarche (face tournée vers le terrain) : bande foncée + liseré
    if (cote[0] === "z") {
      bx(b, -49, 49, h - 0.5, h - 0.2, sg > 0 ? p0 - 0.04 : -p0, sg > 0 ? p0 : -p0 + 0.04, pal.contremarche);
    } else {
      bx(b, sg > 0 ? p0 - 0.04 : -p0, sg > 0 ? p0 : -p0 + 0.04, h - 0.5, h - 0.2, -L, L, pal.contremarche);
    }
  }
}

export function construireArene(pal: Pal): ZonesArene {
  const par = new Batisseur(true);
  const li = new Batisseur(true);
  const tr = new Batisseur(true);
  const co = new Batisseur(true);
  const st = new Batisseur(true);
  const lu = new Batisseur(true);
  const ba = new Batisseur(true);
  const tu = new Batisseur(true);

  // ---------- sol : dalle sombre sous toute l'arène, parquet clair sur le terrain
  bx(par, -XS - 1, XS + 1, -0.6, -0.02, -ZS - 1, ZS + 1, pal.apron);
  for (let j = 0; j < 23; j++) {
    const z0 = -CZ + j;
    par.quad([-CX, 0.01, z0 + 0.02], [-CX, 0.01, z0 + 0.98], [CX, 0.01, z0 + 0.98], [CX, 0.01, z0 + 0.02], pal.lattes[j % pal.lattes.length], 0.92 + alea(j * 3.1) * 0.16);
  }
  // pourtour du terrain (parquet plus sombre jusqu'aux bancs) : lattes sur 2,5 de large
  for (const sg of [-1, 1]) {
    par.quad([-CX - 2.5, 0.008, sg * CZ], [-CX - 2.5, 0.008, sg * (CZ + 2.5)], [CX + 2.5, 0.008, sg * (CZ + 2.5)], [CX + 2.5, 0.008, sg * CZ], pal.apron, 1.4);
    par.quad([sg * CX, 0.008, -CZ], [sg * CX, 0.008, CZ], [sg * (CX + 2.5), 0.008, CZ], [sg * (CX + 2.5), 0.008, -CZ], pal.apron, 1.4);
  }
  // peinture des raquettes (violet / bleu) + disque central
  for (const sg of [-1, 1]) {
    li.quad([sg * CX, 0.02, -3.7], [sg * CX, 0.02, 3.7], [sg * (CX - 8.8), 0.02, 3.7], [sg * (CX - 8.8), 0.02, -3.7], pal.cle);
  }
  const disque = (r: number, c: string, y: number) => li.disque([0, y, 0], r, c, 36);
  disque(2.9, pal.cle, 0.022);
  disque(1.35, pal.cercle, 0.024);

  // ---------- lignes
  const L = pal.ligne;
  const lw = 0.14;
  trait(li, -CX, -CZ, CX, -CZ, lw, L);
  trait(li, -CX, CZ, CX, CZ, lw, L);
  trait(li, -CX, -CZ, -CX, CZ, lw, L);
  trait(li, CX, -CZ, CX, CZ, lw, L);
  trait(li, 0, -CZ, 0, CZ, lw, L);
  arc(li, 0, 0, 2.9, 0, 2 * PI, 30, lw, L);
  for (const sg of [-1, 1]) {
    // raquette, ligne de lancer franc, cercle de lancer franc, demi-cercle sous le panier, ligne à trois points
    trait(li, sg * CX, -3.7, sg * (CX - 8.8), -3.7, lw, L);
    trait(li, sg * CX, 3.7, sg * (CX - 8.8), 3.7, lw, L);
    trait(li, sg * (CX - 8.8), -3.7, sg * (CX - 8.8), 3.7, lw, L);
    arc(li, sg * (CX - 8.8), 0, 2.9, sg > 0 ? -PI / 2 : PI / 2, sg > 0 ? PI / 2 : (3 * PI) / 2, 14, lw, L);
    arc(li, sg * PX, 0, 2.7, sg > 0 ? PI / 2 : -PI / 2, sg > 0 ? (3 * PI) / 2 : PI / 2, 12, lw, L);
    const a = Math.asin(10.2 / 11);
    arc(li, sg * PX, 0, 11, sg > 0 ? PI - a : -a, sg > 0 ? PI + a : a, 28, lw, L);
    const xa = PX - Math.sqrt(11 * 11 - 10.2 * 10.2);
    trait(li, sg * CX, -10.2, sg * xa, -10.2, lw, L);
    trait(li, sg * CX, 10.2, sg * xa, 10.2, lw, L);
  }

  // ---------- paniers : montant, bras, panneau, cercle (huit blocs), marque du panneau
  for (const sg of [-1, 1]) {
    bx(st, sg * 25.2 - 0.6, sg * 25.2 + 0.6, 0, 5.8, -0.7, 0.7, "#2A2A32");
    bx(st, sg * 25.2 - 1.1, sg * 25.2 + 1.1, 0, 3.6, -1.1, 1.1, pal.cle);
    bx(st, sg * 25.2 - 1.15, sg * 25.2 + 1.15, 3.2, 3.6, -1.15, 1.15, pal.accent);
    bx(st, Math.min(sg * 21.1, sg * 25.2), Math.max(sg * 21.1, sg * 25.2), 5.3, 5.7, -0.3, 0.3, "#2A2A32");
    bx(st, sg * 21.0 - 0.1, sg * 21.0 + 0.1, 4.2, 6.2, -1.5, 1.5, pal.panneau, 1.15);
    // carré de tir, noir fin
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 4.62, -0.6, 0.6, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 5.3, 5.37, -0.6, 0.6, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 5.37, -0.62, -0.55, "#1A1A22");
    bx(st, sg * 20.85 - 0.02, sg * 20.85 + 0.02, 4.55, 5.37, 0.55, 0.62, "#1A1A22");
    bx(st, sg * 20.85 - 0.05, sg * 20.85 + 0.05, 4.1, 4.3, -1.5, 1.5, "#2A2A32");
    // cercle : douze petits blocs orange
    for (let k = 0; k < 12; k++) {
      const u = (k / 12) * 2 * PI;
      st.boite([sg * PX + 0.52 * Math.cos(u) * sg, PY, 0.52 * Math.sin(u)], [0.2, 0.1, 0.2], "#F26A1B", undefined, 1.25);
    }
    bx(st, sg === 1 ? 20.6 : -20.9, sg === 1 ? 20.9 : -20.6, PY - 0.06, PY + 0.06, -0.1, 0.1, "#F26A1B", 1.2);
  }

  // ---------- bancs, table de marque (côté +z), photographes (silhouettes fixes sur le côté -z : bandeaux de LED)
  bx(st, -14.5, -3.5, 0, 0.9, 13.4, 14.4, "#2A2A32"); // banc 1
  bx(st, -14.5, -3.5, 0.9, 2.3, 14.3, 14.45, "#2A2A32");
  bx(st, 3.5, 14.5, 0, 0.9, 13.4, 14.4, "#2A2A32"); // banc 2
  bx(st, 3.5, 14.5, 0.9, 2.3, 14.3, 14.45, "#2A2A32");
  bx(st, -6, 6, 0, 2.2, 15.0, 16.6, pal.cle); // table de marque
  bx(st, -6, 6, 2.2, 2.35, 14.9, 16.7, pal.accent);
  for (let i = 0; i < 5; i++) {
    st.boite([-4.2 + i * 2.1, 2.7, 15.8], [0.9, 0.6, 0.7], "#1A1A22", [0.3, 0, 0]);
    lu.boite([-4.2 + i * 2.1, 2.72, 15.45], [0.78, 0.5, 0.04], "#BFD8FF", [0.3, 0, 0], 1.0);
  }
  // bandeau de LED autour du terrain (contremarche du premier rang) : cellules colorées
  for (const sg of [-1, 1]) {
    for (let i = 0; i < 60; i++) {
      const x = -48 + i * 1.6;
      lu.boite([x + 0.8, 0.55, sg * (ZS - 0.1)], [1.4, 0.7, 0.12], pal.led[Math.floor(alea(i * 1.7 + sg * 9) * pal.led.length)], undefined, 0.9 + alea(i * 0.7 + sg * 3) * 0.5);
    }
  }
  for (const sg of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const z = -ZS + 1 + i * 1.7;
      if (sg < 0 && Math.abs(z) < TUNNEL.demi + 0.9) continue;
      lu.boite([sg * (XS - 0.1), 0.55, z + 0.8], [0.12, 0.7, 1.4], pal.led[Math.floor(alea(i * 2.3 + sg * 5) * pal.led.length)], undefined, 0.9 + alea(i * 1.1 + sg) * 0.5);
    }
  }

  // ---------- tribunes
  for (const c of ["z+", "z-", "x+", "x-"] as const) tribune(tr, pal, c);

  // ---------- tunnel des joueurs (côté -x) : parois, sol, plafond, fond éclairé
  bx(tu, -40, -XS, -0.1, 0, -TUNNEL.demi, TUNNEL.demi, "#1A1A20");
  bx(tu, -40, -XS, TUNNEL.haut, TUNNEL.haut + 0.25, -TUNNEL.demi - 0.3, TUNNEL.demi + 0.3, "#16161C");
  bx(tu, -40, -XS, 0, TUNNEL.haut, -TUNNEL.demi - 0.3, -TUNNEL.demi, "#1E1E26");
  bx(tu, -40, -XS, 0, TUNNEL.haut, TUNNEL.demi, TUNNEL.demi + 0.3, "#1E1E26");
  bx(tu, -40.1, -40, 0, TUNNEL.haut, -TUNNEL.demi, TUNNEL.demi, "#1A1A20");
  lu.boite([-39.9, 2.25, 0], [0.2, 4.2, 8.2], "#FFE9B8", undefined, 1.5);
  for (let k = 0; k < 4; k++) lu.boite([-30 - k * 3, TUNNEL.haut - 0.05, 0], [1.6, 0.1, 2.2], "#FFE2A8", undefined, 1.2);
  // encadrement de l'ouverture
  bx(tu, -XS - 0.2, -XS, 0, TUNNEL.haut + 0.5, -TUNNEL.demi - 0.5, -TUNNEL.demi, pal.accent);
  bx(tu, -XS - 0.2, -XS, 0, TUNNEL.haut + 0.5, TUNNEL.demi, TUNNEL.demi + 0.5, pal.accent);
  bx(tu, -XS - 0.2, -XS, TUNNEL.haut, TUNNEL.haut + 0.5, -TUNNEL.demi, TUNNEL.demi, pal.accent);

  // ---------- coque : murs du fond, toit, fermes, projecteurs
  const HM = hRang(NR - 1) + 0.2;
  bx(co, -50, 50, 0, 48, -ZS - NR * PROF - 1.2, -ZS - NR * PROF, pal.mur);
  bx(co, -50, 50, 0, 48, ZS + NR * PROF, ZS + NR * PROF + 1.2, pal.mur);
  bx(co, XS + NR * PROF, XS + NR * PROF + 1.2, 0, 48, -45, 45, pal.mur);
  bx(co, -XS - NR * PROF - 1.2, -XS - NR * PROF, 0, 48, -45, 45, pal.mur);
  bx(co, -52, 52, 46, 48, -48, 48, "#0A0814");
  // galerie haute : bandeau lumineux au sommet des tribunes
  for (const sg of [-1, 1]) {
    lu.boite([0, HM + 0.3, sg * (ZS + NR * PROF - 0.15)], [96, 0.18, 0.08], pal.accent, undefined, 1.4);
    lu.boite([sg * (XS + NR * PROF - 0.15), HM + 0.3, 0], [0.08, 0.18, 36], pal.accent, undefined, 1.4);
  }
  for (let i = -4; i <= 4; i++) {
    bx(co, -50, 50, 39.2, 40.0, i * 9 - 0.4, i * 9 + 0.4, "#1C1C26");
    bx(co, i * 11 - 0.4, i * 11 + 0.4, 39.2, 40.0, -42, 42, "#1C1C26");
    for (let j = -3; j <= 3; j++) {
      const x = j * 12 + (i % 2) * 3;
      const z = i * 9;
      bx(co, x - 0.3, x + 0.3, 36.8, 39.2, z - 0.1, z + 0.1, "#1C1C26");
      lu.boite([x, 36.5, z], [1.5, 0.5, 1.5], "#FFF4D8", undefined, 1.6);
    }
  }
  // suspentes du tableau
  for (const [dx, dz] of [[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]]) bx(co, TABLEAU[0] + dx - 0.1, TABLEAU[0] + dx + 0.1, TABLEAU[1] + 3, 39.2, dz - 0.1, dz + 0.1, "#1C1C26");
  // cube du tableau : carcasse (les quatre faces d'écran sont ajoutées en dynamique)
  bx(st, TABLEAU[0] - 6.2, TABLEAU[0] + 6.2, TABLEAU[1] - 3.1, TABLEAU[1] - 2.8, -6.2, 6.2, "#16161C");
  bx(st, TABLEAU[0] - 6.2, TABLEAU[0] + 6.2, TABLEAU[1] + 2.8, TABLEAU[1] + 3.1, -6.2, 6.2, "#16161C");
  for (const [dx, dz] of [[-6.1, -6.1], [6.1, -6.1], [-6.1, 6.1], [6.1, 6.1]]) bx(st, TABLEAU[0] + dx - 0.15, TABLEAU[0] + dx + 0.15, TABLEAU[1] - 3, TABLEAU[1] + 3, dz - 0.15, dz + 0.15, "#16161C");
  bx(st, TABLEAU[0] - 6.0, TABLEAU[0] + 6.0, TABLEAU[1] - 3.0, TABLEAU[1] + 3.0, -6.0, 6.0, "#0C0C12");
  // petits écrans sous le cube
  lu.boite([0, TABLEAU[1] - 3.25, 0], [7, 0.12, 7], "#2A2A33", undefined, 0.7);

  // ---------- bannières suspendues au fond des tribunes (aucune inscription, bandes simples)
  const nb = 9;
  for (let s = 0; s < 2; s++) {
    for (let i = 0; i < nb; i++) {
      const x = -40 + i * 10;
      const z = (s === 0 ? -1 : 1) * (ZS + NR * PROF - 0.4);
      const c = pal.bannieres[(i + s) % pal.bannieres.length];
      const h = 7 + alea(i * 5 + s) * 2.5;
      bx(ba, x - 1.7, x + 1.7, 36 - h, 36, z - 0.1, z + 0.1, c);
      bx(ba, x - 1.7, x + 1.7, 36 - 1.0, 36 - 0.6, z - 0.12, z + 0.12, pal.accent);
      bx(ba, x - 1.7, x + 1.7, 36 - h + 0.6, 36 - h + 1.0, z - 0.12, z + 0.12, pal.accent);
      bx(ba, x - 0.15, x + 0.15, 36, 40, z - 0.05, z + 0.05, "#1C1C26");
    }
  }
  for (let i = 0; i < 5; i++) {
    const z = -20 + i * 10;
    const x = XS + NR * PROF - 0.4;
    const c = pal.bannieres[i % pal.bannieres.length];
    for (const sg of [-1, 1]) {
      bx(ba, sg * x - 0.1, sg * x + 0.1, 28, 36, z - 1.7, z + 1.7, c);
      bx(ba, sg * x - 0.12, sg * x + 0.12, 28.6, 29, z - 1.7, z + 1.7, pal.accent);
    }
  }

  return { parquet: par.construire(), lignes: li.construire(), tribunes: tr.construire(), coque: co.construire(), structure: st.construire(), lumineux: lu.construire(), bannieres: ba.construire(), tunnel: tu.construire() };
}

// ====================================================================== Foules
export type EtatFoule = "assis" | "debout" | "bras";
/** Quatre zones (rythmes différents) : chaque spectateur appartient à l'une d'elles. */
export function construireFoule(pal: Pal, etat: EtatFoule): THREE.BufferGeometry[] {
  const g = [0, 1, 2, 3].map(() => new Batisseur(true));
  let idx = 0;
  const place = (x: number, z: number, y: number, face: number) => {
    const k = Math.floor(alea(idx * 3.17 + 0.5) * 4);
    const b = g[k];
    const sh = pal.foule[Math.floor(alea(idx * 1.31 + 7) * pal.foule.length)];
    const pe = pal.peau[Math.floor(alea(idx * 2.71 + 3) * pal.peau.length)];
    const ch = pal.cheveux[Math.floor(alea(idx * 4.13 + 1) * pal.cheveux.length)];
    b.dans([x, y, z], face, () => {
      if (etat === "assis") {
        b.boite([0, 0.8, 0], [0.8, 0.9, 0.55], sh);
        b.boite([0, 1.55, 0.02], [0.55, 0.55, 0.55], pe);
        b.boite([0, 1.88, 0], [0.58, 0.14, 0.58], ch);
      } else {
        b.boite([0, 0.95, 0], [0.8, 1.5, 0.55], sh);
        b.boite([0, 2.0, 0.02], [0.55, 0.55, 0.55], pe);
        b.boite([0, 2.33, 0], [0.58, 0.14, 0.58], ch);
        if (etat === "bras") {
          const deux = alea(idx * 5.9 + 2) > 0.28;
          b.boite([-0.55, 2.0, 0], [0.2, 1.15, 0.2], sh, [0, 0, 0.28]);
          b.boite([-0.78, 2.62, 0], [0.24, 0.24, 0.24], pe);
          if (deux) {
            b.boite([0.55, 2.0, 0], [0.2, 1.15, 0.2], sh, [0, 0, -0.28]);
            b.boite([0.78, 2.62, 0], [0.24, 0.24, 0.24], pe);
          }
        } else {
          b.boite([-0.5, 1.0, 0.1], [0.18, 1.0, 0.18], sh, [-0.25, 0, 0.05]);
          b.boite([0.5, 1.0, 0.1], [0.18, 1.0, 0.18], sh, [-0.25, 0, -0.05]);
        }
      }
    });
    idx++;
  };
  const pas = 1.4;
  for (let i = 0; i < NR; i++) {
    const h = hRang(i);
    const p = ZS + (i + 0.5) * PROF;
    for (let x = -47.6; x < 48; x += pas) {
      place(x, p, h, PI);
      place(x, -p, h, 0);
    }
  }
  for (let i = 0; i < NR; i++) {
    const h = hRang(i);
    const p = XS + (i + 0.5) * PROF;
    for (let z = -16.8; z < 17.2; z += pas) {
      place(p, z, h, -PI / 2);
      if (i >= 8 || Math.abs(z) > TUNNEL.demi + 0.4) place(-p, z, h, PI / 2);
    }
  }
  return g.map((b) => b.construire());
}

// ====================================================================== Bureau (bleu nuit, bronze)
export type ZonesBureau = { piece: THREE.BufferGeometry; bois: THREE.BufferGeometry; ville: THREE.BufferGeometry; lumineux: THREE.BufferGeometry; objets: THREE.BufferGeometry };
export const BW = 15; // demi-largeur (x)
export const BD = 10; // demi-profondeur (z) : baie vitrée en z = +BD, porte dans le mur x = -BW
export const BH = 7.2;
/** Fauteuil de bureau (derrière le bureau, côté fenêtre) : le joueur y est assis, face à la salle (lacet π). */
export const FAUTEUIL: V3 = [0, 0, 2.9];
export const H_FAUTEUIL = 0.7; // hauteur du bassin assis
/** Dessus du bureau (y). */
export const Y_BUREAU = 1.6;
/** Pièce de 30 × 20 (repère local ; dessinée à BUREAU) : moquette bleu nuit, lambris bronze, baie vitrée sur une ville de nuit. Mobilier < 1,7 de haut sauf étagères. */
export function construireBureau(): ZonesBureau {
  const pi = new Batisseur(true);
  const bo = new Batisseur(true);
  const vi = new Batisseur(false);
  const lu = new Batisseur(true);
  const ob = new Batisseur(true);
  const W = BW;
  const D = BD;
  const H = BH;
  // sol : moquette bleu nuit, tapis bronze
  bx(pi, -W, W, -0.4, 0, -D, D, "#14203F");
  bx(pi, -9, 9, 0, 0.04, -5.5, 5.5, "#23366B");
  bx(pi, -8.6, 8.6, 0.04, 0.06, -5.1, 5.1, "#B4793A");
  bx(pi, -8.3, 8.3, 0.06, 0.08, -4.8, 4.8, "#23366B");
  // murs : fond (z = -D), côtés, plafond ; mur fenêtre (z = +D) percé d'une baie
  bx(pi, -W, W, 0, H, -D - 0.5, -D, "#2B3558");
  bx(pi, -W - 0.5, -W, 0, H, -D, D, "#2B3558");
  bx(pi, W, W + 0.5, 0, H, -D, D, "#2B3558");
  bx(pi, -W - 0.5, W + 0.5, H, H + 0.5, -D - 0.5, D + 0.5, "#1B2342");
  bx(pi, -W, W, 0, 1.4, D, D + 0.5, "#2B3558");
  bx(pi, -W, W, 6.2, H, D, D + 0.5, "#2B3558");
  bx(pi, -W, -12, 1.4, 6.2, D, D + 0.5, "#2B3558");
  bx(pi, 12, W, 1.4, 6.2, D, D + 0.5, "#2B3558");
  for (let i = 0; i < 7; i++) bx(bo, -12 + i * 4 - 0.1, -12 + i * 4 + 0.1, 1.4, 6.2, D - 0.1, D + 0.2, "#B4793A");
  bx(bo, -12, 12, 6.1, 6.3, D - 0.1, D + 0.2, "#B4793A");
  bx(bo, -12, 12, 1.3, 1.5, D - 0.1, D + 0.2, "#B4793A");
  // lambris et liserés bronze
  for (const [x0, x1, z0, z1] of [[-W, W, -D, -D + 0.1], [W - 0.1, W, -D, D], [-W, -W + 0.1, -D, D]] as number[][]) {
    bx(bo, x0, x1, 0, 0.45, z0, z1, "#7A5226");
    bx(bo, x0, x1, 2.4, 2.52, z0, z1, "#B4793A");
  }
  bx(bo, -W, W, 6.6, 6.75, -D, -D + 0.1, "#B4793A");
  // porte (mur -x, z = 0) : cadre bronze, battant ouvert vers l'extérieur (sombre)
  bx(pi, -W - 0.5, -W, 0, 4.1, -1.4, 1.4, "#07070B");
  bx(bo, -W, -W + 0.15, 0, 4.1, -1.6, -1.4, "#B4793A");
  bx(bo, -W, -W + 0.15, 0, 4.1, 1.4, 1.6, "#B4793A");
  bx(bo, -W, -W + 0.15, 4.0, 4.25, -1.6, 1.6, "#B4793A");
  lu.boite([-W - 0.4, 2.0, 0], [0.2, 4.0, 2.8], "#FFE9B8", undefined, 1.2);
  // grand bureau (bois sombre), plateau, deux caissons, liseré bronze
  bx(bo, -4.2, 4.2, 1.45, 1.6, -1.1, 1.1, "#4A2E19");
  bx(bo, -4.2, 4.2, 1.4, 1.45, -1.1, 1.1, "#B4793A");
  for (const sx of [-3.5, 3.5]) bx(bo, sx - 0.6, sx + 0.6, 0, 1.45, -1.0, 1.0, "#3A2514");
  bx(bo, -2.9, 2.9, 0.45, 1.45, -1.0, -0.85, "#3A2514");
  // fauteuil (z = +2,9) et deux chaises visiteur
  bx(ob, -0.8, 0.8, 0.45, 0.6, 2.1, 3.7, "#15151B");
  bx(ob, -0.85, 0.85, 0.6, 3.0, 3.55, 3.85, "#1D1D25");
  bx(ob, -0.95, -0.8, 0.6, 1.5, 2.1, 3.6, "#15151B");
  bx(ob, 0.8, 0.95, 0.6, 1.5, 2.1, 3.6, "#15151B");
  bx(ob, -0.12, 0.12, 0.0, 0.45, 2.8, 3.0, "#2A2A32");
  for (const sx of [-4.5, 4.5]) {
    bx(ob, sx - 0.75, sx + 0.75, 0.5, 0.62, -3.9, -2.4, "#23366B");
    bx(ob, sx - 0.75, sx + 0.75, 0.62, 2.0, -4.0, -3.85, "#23366B");
    for (const dx of [-0.65, 0.65]) for (const dz of [-3.85, -2.5]) bx(ob, sx + dx - 0.06, sx + dx + 0.06, 0, 0.5, dz - 0.06, dz + 0.06, "#B4793A");
  }
  // objets sur le bureau : lampe, écran, carnet
  bx(ob, -3.4, -2.6, 1.6, 1.66, -0.4, 0.4, "#B4793A");
  bx(ob, -3.04, -2.96, 1.66, 2.5, -0.04, 0.04, "#B4793A");
  lu.boite([-3.0, 2.62, 0], [0.9, 0.3, 0.7], "#FFE2A8", undefined, 1.8);
  bx(ob, 2.0, 3.5, 1.6, 2.9, 0.1, 0.22, "#1A1A22");
  lu.boite([2.75, 2.25, -0.0], [1.3, 0.95, 0.04], "#9FC4FF", undefined, 1.2);
  bx(ob, 2.55, 2.95, 1.6, 1.68, -0.2, 0.1, "#1A1A22");
  bx(ob, 0.9, 1.7, 1.6, 1.66, -0.7, -0.1, "#F0E6C8"); // carnet fermé
  // bibliothèque (mur du fond, côté +x) : coupes génériques dorées, ballons, livres
  bx(bo, 7.5, 14, 0, 6.2, -D + 0.1, -D + 1.5, "#3A2514");
  for (let k = 0; k < 5; k++) bx(bo, 7.6, 13.9, 1.2 + k * 1.2, 1.32 + k * 1.2, -D + 0.1, -D + 1.4, "#7A5226");
  for (let k = 0; k < 5; k++) {
    for (let j = 0; j < 4; j++) {
      const x = 8.4 + j * 1.5;
      const y = 1.32 + k * 1.2;
      const z = -D + 0.85;
      if ((j + k) % 3 === 0) {
        ob.cylindre([x, y, z], 0.2, 0.08, "#E8B830", 8);
        ob.cylindre([x, y + 0.08, z], 0.07, 0.3, "#E8B830", 6);
        ob.cylindre([x, y + 0.38, z], 0.12, 0.4, "#E8B830", 8, 0.28);
      } else if ((j + k) % 3 === 1) {
        ob.boule([x, y + 0.35, z], [0.35, 0.35, 0.35], "#E8761E", 1);
      } else {
        for (let q = 0; q < 4; q++) ob.boite([x - 0.3 + q * 0.2, y + 0.4, z], [0.15, 0.8, 0.5], ["#23366B", "#B4793A", "#7A5226", "#2E4FB0"][q], undefined, 1);
      }
    }
  }
  // table basse avec la maquette de l'arène (blocs bleus et bronze)
  bx(bo, -12.5, -8.5, 0, 1.1, -7.0, -3.0, "#4A2E19");
  bx(ob, -12.2, -8.8, 1.1, 1.18, -6.7, -3.3, "#B4793A");
  bx(ob, -11.8, -9.2, 1.18, 1.4, -6.3, -3.7, "#E8E8EE");
  bx(ob, -12.0, -9.0, 1.18, 1.9, -6.5, -3.5, "#23366B");
  bx(ob, -11.6, -9.4, 1.9, 2.05, -6.1, -3.9, "#B4793A");
  // plantes
  for (const [x, z] of [[-13.2, -8.4], [13.2, 8.6], [-13.2, 8.6]] as Array<[number, number]>) {
    ob.cylindre([x, 0, z], 0.7, 1.2, "#23366B", 8);
    ob.boule([x, 2.5, z], [1.3, 1.5, 1.3], "#2F8A5A", 1);
    ob.boule([x + 0.4, 3.6, z], [0.9, 1.0, 0.9], "#3FA06A", 1);
  }
  // luminaires de plafond
  for (const x of [-9, 0, 9]) for (const z of [-5, 4]) lu.boite([x, H - 0.1, z], [2.2, 0.15, 2.2], "#FFE9C8", undefined, 1.5);

  // ---------- skyline de nuit derrière la baie (z > D) : tours de blocs, fenêtres allumées
  for (let i = 0; i < 50; i++) {
    const x = -80 + i * 3.3 + alea(i) * 1.6;
    const w = 3 + alea(i * 3) * 3.5;
    const h = 10 + alea(i * 5) * 42;
    const z = D + 28 + alea(i * 7) * 70;
    const c = ["#0B1226", "#0E1630", "#0A0F20", "#111A38"][i % 4];
    bx(vi, x - w / 2, x + w / 2, -4, h, z, z + 6, c);
    for (let k = 0; k < 14; k++) {
      if (alea(i * 31 + k * 1.7) > 0.45) {
        const wx = x - w / 2 + 0.5 + alea(i * 7 + k) * (w - 1.2);
        const wy = 2 + alea(i * 11 + k * 3) * (h - 3);
        vi.boite([wx, wy, z - 0.05], [0.5, 0.6, 0.05], alea(i + k) > 0.5 ? "#FFE2A8" : "#BFD8FF", undefined, 1.4);
      }
    }
  }
  return { piece: pi.construire(), bois: bo.construire(), ville: vi.construire(), lumineux: lu.construire(), objets: ob.construire() };
}

// ====================================================================== Coupe générique (six trophées)
export function construireCoupe(): THREE.BufferGeometry {
  const b = new Batisseur(true);
  b.cylindre([0, 0, 0], 0.62, 0.18, "#3A2A14", 10);
  b.cylindre([0, 0.18, 0], 0.5, 0.12, "#F2C230", 10);
  b.cylindre([0, 0.3, 0], 0.13, 0.7, "#F2C230", 8);
  b.cylindre([0, 0.62, 0], 0.26, 0.12, "#D9A82E", 8);
  b.cylindre([0, 1.0, 0], 0.22, 1.0, "#F6D060", 10, 0.62);
  for (const s of [-1, 1]) {
    b.boite([s * 0.78, 1.62, 0], [0.18, 0.5, 0.12], "#F2C230");
    b.boite([s * 0.68, 1.4, 0], [0.34, 0.12, 0.12], "#F2C230");
    b.boite([s * 0.68, 1.85, 0], [0.34, 0.12, 0.12], "#F2C230");
  }
  b.boule([0, 2.15, 0], [0.34, 0.34, 0.34], "#FFE48A", 1);
  return b.construire();
}
