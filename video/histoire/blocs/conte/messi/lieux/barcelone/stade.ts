/**
 * Lieu « barcelone » (vidéo Messi) — briques de FOOTBALL génériques, géométrie fusionnée par zones teintées (aucune inscription, aucun logo) :
 *   - `terrain` : pelouse rayée, lignes blanches (surfaces, rond central, points de penalty, arcs de coin) ;
 *   - `cages` : poteaux blancs + filets (texture de mailles) ;
 *   - `construireStade` : cuvette ELLIPTIQUE à trois anneaux de gradins (sièges de couleur unie par zones), coque, toit facultatif,
 *     rampe de projecteurs, panneaux LED unis ; foule en TEXTURE posée sur les gradins (silhouettes de pixels, aucune personne réelle).
 * Échelle : 1,3 unité par mètre (un adulte à l'échelle 1 ≈ 3 unités). Repère : x = grand axe (buts en x = ±hx), z = largeur, y vers le haut.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const KM = 1.3;
export const BUT_DL = 4.75; // demi-largeur des cages
export const BUT_H = 3.6;
export const BUT_P = 2.6; // profondeur du filet

// ------------------------------------------------------------------ aides
export const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, undefined, lum);
/** Quadrilatère dont la face regarde `vers` (ordre des sommets corrigé si besoin). */
export function quadV(b: Batisseur, a: V3, c1: V3, c2: V3, d: V3, couleur: string, vers: V3, lum = 1) {
  const u: V3 = [c1[0] - a[0], c1[1] - a[1], c1[2] - a[2]];
  const v: V3 = [c2[0] - a[0], c2[1] - a[1], c2[2] - a[2]];
  const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (n[0] * vers[0] + n[1] * vers[1] + n[2] * vers[2] >= 0) b.quad(a, c1, c2, d, couleur, lum);
  else b.quad(d, c2, c1, a, couleur, lum);
}
const HAUT: V3 = [0, 1, 0];
export function trait(b: Batisseur, x0: number, z0: number, x1: number, z1: number, l: number, c: string, y = 0.035) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const n = Math.hypot(dx, dz) || 1;
  const nx = (-dz / n) * (l / 2);
  const nz = (dx / n) * (l / 2);
  quadV(b, [x0 + nx, y, z0 + nz], [x0 - nx, y, z0 - nz], [x1 - nx, y, z1 - nz], [x1 + nx, y, z1 + nz], c, HAUT);
}
export function arc(b: Batisseur, cx: number, cz: number, r: number, a0: number, a1: number, n: number, l: number, c: string) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    trait(b, cx + r * Math.cos(u), cz + r * Math.sin(u), cx + r * Math.cos(v), cz + r * Math.sin(v), l, c);
  }
}

// ------------------------------------------------------------------ terrain
/** Pelouse rayée (bandes de `bande` unités en x) de demi-dimensions hx × hz, débord `marge` (herbe plus sombre), lignes blanches. */
export function terrain(sol: Batisseur, li: Batisseur, hx: number, hz: number, verts: [string, string, string], marge = 10, bande = 8.5) {
  // débord
  quadV(sol, [-hx - marge, -0.01, -hz - marge], [hx + marge, -0.01, -hz - marge], [hx + marge, -0.01, hz + marge], [-hx - marge, -0.01, hz + marge], verts[2], HAUT);
  const n = Math.ceil((2 * hx) / bande);
  for (let i = 0; i < n; i++) {
    const x0 = -hx + i * bande;
    const x1 = Math.min(hx, x0 + bande);
    quadV(sol, [x0, 0, -hz], [x1, 0, -hz], [x1, 0, hz], [x0, 0, hz], verts[i % 2], HAUT, 0.97 + alea(i * 3.1) * 0.06);
  }
  const L = "#F4F4EE";
  const w = 0.26;
  trait(li, -hx, -hz, hx, -hz, w, L);
  trait(li, -hx, hz, hx, hz, w, L);
  trait(li, -hx, -hz, -hx, hz, w, L);
  trait(li, hx, -hz, hx, hz, w, L);
  trait(li, 0, -hz, 0, hz, w, L);
  arc(li, 0, 0, 9.15 * KM, 0, 2 * PI, 40, w, L);
  li.disque([0, 0.04, 0], 0.35, L, 12);
  const pd = 16.5 * KM;
  const pl = Math.min(20.15 * KM, hz - 3);
  const gd = 5.5 * KM;
  const gl = 9.16 * KM;
  const sp = 11 * KM;
  for (const sg of [-1, 1]) {
    const xg = sg * hx;
    trait(li, xg, -pl, xg - sg * pd, -pl, w, L);
    trait(li, xg, pl, xg - sg * pd, pl, w, L);
    trait(li, xg - sg * pd, -pl, xg - sg * pd, pl, w, L);
    trait(li, xg, -gl, xg - sg * gd, -gl, w, L);
    trait(li, xg, gl, xg - sg * gd, gl, w, L);
    trait(li, xg - sg * gd, -gl, xg - sg * gd, gl, w, L);
    li.disque([xg - sg * sp, 0.04, 0], 0.3, L, 10);
    const a = Math.acos((pd - sp) / (9.15 * KM));
    const c0 = sg > 0 ? PI - a : -a;
    arc(li, xg - sg * sp, 0, 9.15 * KM, c0, c0 + 2 * a, 14, w, L);
    for (const sz of [-1, 1]) {
      // quart de cercle tourné vers l'intérieur du terrain
      const a0 = sg > 0 ? (sz > 0 ? PI : PI / 2) : sz > 0 ? -PI / 2 : 0;
      arc(li, xg, sz * hz, 1.3, a0, a0 + PI / 2, 4, w, L);
    }
  }
}
/** Poteaux de coin (petits drapeaux unis, sans motif). */
export function coins(st: Batisseur, hx: number, hz: number, drapeau: string) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      st.boite([sx * hx, 1.0, sz * hz], [0.1, 2.0, 0.1], "#F2F2F2");
      st.boite([sx * hx + 0.28 * sx * -1, 1.8, sz * hz], [0.55, 0.4, 0.04], drapeau, undefined, 1.15);
    }
}
/** Poteaux et barre transversale des deux buts (le filet est dessiné à part, voir `Filets` dans les décors). */
export function cages(st: Batisseur, hx: number) {
  for (const sg of [-1, 1]) {
    const x = sg * hx;
    for (const sz of [-1, 1]) {
      st.boite([x, BUT_H / 2, sz * BUT_DL], [0.24, BUT_H, 0.24], "#F7F7F7", undefined, 1.15);
      st.boite([x + sg * BUT_P, BUT_H * 0.4, sz * BUT_DL], [0.08, BUT_H * 0.8, 0.08], "#D8D8D8");
    }
    st.boite([x, BUT_H, 0], [0.24, 0.24, BUT_DL * 2 + 0.24], "#F7F7F7", undefined, 1.15);
    st.boite([x + sg * BUT_P, BUT_H * 0.8, 0], [0.08, 0.08, BUT_DL * 2], "#D8D8D8");
    st.boite([x + (sg * BUT_P) / 2, 0.04, 0], [BUT_P, 0.06, BUT_DL * 2], "#D8D8D8");
  }
}
/** Géométrie d'un filet (fond, toit en pente, côtés) pour le but de signe `sg`, avec UV de mailles. */
export function geoFilet(hx: number, sg: number): THREE.BufferGeometry {
  const x0 = sg * hx;
  const x1 = sg * (hx + BUT_P);
  const pos: number[] = [];
  const uv: number[] = [];
  const quad = (a: V3, b: V3, c: V3, d: V3, wu: number, wv: number) => {
    pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    uv.push(0, 0, wu, 0, wu, wv, 0, 0, wu, wv, 0, wv);
  };
  const m = 0.55; // taille d'une maille
  quad([x1, 0, -BUT_DL], [x1, 0, BUT_DL], [x1, BUT_H * 0.8, BUT_DL], [x1, BUT_H * 0.8, -BUT_DL], (2 * BUT_DL) / m, (BUT_H * 0.8) / m);
  quad([x0, BUT_H, -BUT_DL], [x0, BUT_H, BUT_DL], [x1, BUT_H * 0.8, BUT_DL], [x1, BUT_H * 0.8, -BUT_DL], (2 * BUT_DL) / m, BUT_P / m);
  for (const sz of [-1, 1]) quad([x0, 0, sz * BUT_DL], [x1, 0, sz * BUT_DL], [x1, BUT_H * 0.8, sz * BUT_DL], [x0, BUT_H, sz * BUT_DL], BUT_P / m, BUT_H / m);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

// ------------------------------------------------------------------ stade
export type Niveau = { d0: number; d1: number; h0: number; h1: number; siege: string; siege2: string; front: string };
export type StyleStade = {
  ea: number;
  eb: number;
  nseg: number;
  niveaux: Niveau[];
  coque: string;
  /** toit en anneau : de d0 à d1, hauteur h ; couleurs dessus / dessous */
  toit?: { d0: number; d1: number; h: number; dessus: string; dessous: string; poutres?: string };
  /** couleur de l'herbe hors terrain jusqu'aux gradins */
  abords: string;
  /** cellules des panneaux LED (couleurs unies, aucune inscription) */
  led: string[];
  /** coursives lumineuses entre les niveaux */
  coursive: string;
};
export const ellipse = (s: { ea: number; eb: number }, u: number, d: number, y = 0): V3 => [Math.cos(u) * (s.ea + d), y, Math.sin(u) * (s.eb + d)];

export type ZonesStade = {
  gradins: THREE.BufferGeometry;
  coque: THREE.BufferGeometry;
  lumineux: THREE.BufferGeometry;
  abords: THREE.BufferGeometry;
  /** surfaces de foule (UV : u le long des gradins, v le long de la pente) — une par niveau */
  foule: THREE.BufferGeometry[];
};

export function construireStade(s: StyleStade): ZonesStade {
  const gr = new Batisseur(true);
  const co = new Batisseur(true);
  const lu = new Batisseur(true);
  const ab = new Batisseur(true);
  const N = s.nseg;
  const centre = (p: V3): V3 => [-p[0], 0, -p[2]];
  // abords (herbe) entre le terrain et le premier rang, puis dalle sombre sous la cuvette
  for (let k = 0; k < N; k++) {
    const u0 = (k / N) * 2 * PI;
    const u1 = ((k + 1) / N) * 2 * PI;
    quadV(ab, ellipse(s, u0, -s.ea, -0.03), ellipse(s, u1, -s.ea, -0.03), ellipse(s, u1, 0, -0.03), ellipse(s, u0, 0, -0.03), s.abords, HAUT);
  }
  const foules: THREE.BufferGeometry[] = [];
  for (const [j, nv] of s.niveaux.entries()) {
    const fp: number[] = [];
    const fu: number[] = [];
    let longueur = 0;
    for (let k = 0; k < N; k++) {
      const u0 = (k / N) * 2 * PI;
      const u1 = ((k + 1) / N) * 2 * PI;
      const a0 = ellipse(s, u0, nv.d0, nv.h0);
      const a1 = ellipse(s, u1, nv.d0, nv.h0);
      const b0 = ellipse(s, u0, nv.d1, nv.h1);
      const b1 = ellipse(s, u1, nv.d1, nv.h1);
      // zones de sièges : grands aplats alternés par blocs de 6 segments (aucun motif lisible)
      const c = Math.floor(k / 6) % 2 ? nv.siege : nv.siege2;
      quadV(gr, a0, a1, b1, b0, c, HAUT);
      // marches (lignes sombres) pour lire les rangs
      for (let r = 1; r < 8; r++) {
        const f = r / 8;
        const m0 = ellipse(s, u0, nv.d0 + (nv.d1 - nv.d0) * f, nv.h0 + (nv.h1 - nv.h0) * f + 0.05);
        const m1 = ellipse(s, u1, nv.d0 + (nv.d1 - nv.d0) * f, nv.h0 + (nv.h1 - nv.h0) * f + 0.05);
        const n0 = ellipse(s, u0, nv.d0 + (nv.d1 - nv.d0) * f + 0.35, nv.h0 + (nv.h1 - nv.h0) * f + 0.05);
        const n1 = ellipse(s, u1, nv.d0 + (nv.d1 - nv.d0) * f + 0.35, nv.h0 + (nv.h1 - nv.h0) * f + 0.05);
        quadV(gr, m0, m1, n1, n0, "#0E0F16", HAUT, 0.9);
      }
      // front du niveau (mur vertical sous le premier rang)
      const f0 = ellipse(s, u0, nv.d0, nv.h0 - (j === 0 ? nv.h0 : 2.6));
      const f1 = ellipse(s, u1, nv.d0, nv.h0 - (j === 0 ? nv.h0 : 2.6));
      quadV(gr, f0, f1, a1, a0, nv.front, centre(a0));
      // coursive lumineuse en tête du front (sauf premier niveau : panneaux LED)
      if (j > 0) {
        const g0 = ellipse(s, u0, nv.d0 - 0.06, nv.h0 - 0.9);
        const g1 = ellipse(s, u1, nv.d0 - 0.06, nv.h0 - 0.9);
        quadV(lu, g0, g1, [g1[0], nv.h0 - 0.5, g1[2]], [g0[0], nv.h0 - 0.5, g0[2]], s.coursive, centre(a0), 1.3);
      }
      // dos du niveau (mur vertical derrière le dernier rang)
      const d0 = ellipse(s, u0, nv.d1, 0);
      const d1 = ellipse(s, u1, nv.d1, 0);
      quadV(co, d0, d1, [b1[0], nv.h1 + 1.2, b1[2]], [b0[0], nv.h1 + 1.2, b0[2]], s.coque, centre(a0));
      // surface de foule (légèrement au-dessus des sièges)
      const L = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]);
      const pente = Math.hypot(nv.d1 - nv.d0, nv.h1 - nv.h0);
      const e = 0.28;
      const p = (q: V3): V3 => [q[0], q[1] + e, q[2]];
      fp.push(...p(a0), ...p(a1), ...p(b1), ...p(a0), ...p(b1), ...p(b0));
      const ua = longueur / 58;
      const ub = (longueur + L) / 58;
      const vb = pente / 17.5;
      fu.push(ua, 0, ub, 0, ub, vb, ua, 0, ub, vb, ua, vb);
      longueur += L;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(fu, 2));
    g.computeBoundingSphere();
    foules.push(g);
  }
  // panneaux LED au bord du terrain (juste devant le premier rang), cellules unies
  for (let k = 0; k < N * 2; k++) {
    const u0 = (k / (N * 2)) * 2 * PI;
    const u1 = ((k + 1) / (N * 2)) * 2 * PI;
    const c = s.led[Math.floor(k / 3) % s.led.length];
    const a0 = ellipse(s, u0, -3.2, 0);
    const a1 = ellipse(s, u1, -3.2, 0);
    quadV(lu, a0, a1, [a1[0], 1.25, a1[2]], [a0[0], 1.25, a0[2]], c, centre(a0), 1.0 + alea(k * 0.7) * 0.25);
    quadV(co, [a0[0], 1.25, a0[2]], [a1[0], 1.25, a1[2]], ellipse(s, u1, -2.6, 1.25), ellipse(s, u0, -2.6, 1.25), "#15161C", HAUT);
  }
  // coque extérieure : mur jusqu'au sommet + couronne
  const der = s.niveaux[s.niveaux.length - 1];
  const hm = der.h1 + 4;
  for (let k = 0; k < N; k++) {
    const u0 = (k / N) * 2 * PI;
    const u1 = ((k + 1) / N) * 2 * PI;
    const a0 = ellipse(s, u0, der.d1 + 0.5, 0);
    const a1 = ellipse(s, u1, der.d1 + 0.5, 0);
    quadV(co, a0, a1, [a1[0], hm, a1[2]], [a0[0], hm, a0[2]], s.coque, a0, 0.8);
    quadV(co, a0, a1, [a1[0], hm, a1[2]], [a0[0], hm, a0[2]], s.coque, centre(a0), 0.9);
    quadV(co, [a0[0], hm, a0[2]], [a1[0], hm, a1[2]], ellipse(s, u1, der.d1 - 2, hm), ellipse(s, u0, der.d1 - 2, hm), s.coque, HAUT);
    // pilastres réguliers sur la façade extérieure
    if (k % 2 === 0) co.dans(ellipse(s, u0, der.d1 + 1.1, 0), -u0, () => co.boite([0, hm / 2, 0], [1.1, hm, 1.4], "#2A2E3A"));
  }
  // toit (anneau) + rampe de projecteurs
  if (s.toit) {
    const t = s.toit;
    for (let k = 0; k < N; k++) {
      const u0 = (k / N) * 2 * PI;
      const u1 = ((k + 1) / N) * 2 * PI;
      const a0 = ellipse(s, u0, t.d0, t.h);
      const a1 = ellipse(s, u1, t.d0, t.h);
      const b0 = ellipse(s, u0, t.d1, t.h + 2.5);
      const b1 = ellipse(s, u1, t.d1, t.h + 2.5);
      quadV(co, a0, a1, b1, b0, t.dessus, HAUT);
      quadV(co, a0, a1, b1, b0, t.dessous, [0, -1, 0], 0.85);
      quadV(co, [a0[0], t.h - 1.2, a0[2]], [a1[0], t.h - 1.2, a1[2]], a1, a0, t.dessous, centre(a0), 0.9);
      // projecteurs (cellules blanches émissives au bord intérieur du toit)
      if (k % 2 === 0) {
        const m = ellipse(s, (u0 + u1) / 2, t.d0 + 0.4, t.h - 0.9);
        lu.dans(m, -u0, () => lu.boite([0, 0, 0], [0.9, 0.7, 2.6], "#F4F8FF", undefined, 1.7));
      }
      if (t.poutres && k % 4 === 0) {
        co.dans(ellipse(s, u0, (t.d0 + t.d1) / 2, t.h + 2.4), -u0, () => co.boite([0, 0, 0], [t.d1 - t.d0, 0.9, 0.6], t.poutres!, [0, PI / 2, 0]));
      }
    }
  }
  return { gradins: gr.construire(), coque: co.construire(), lumineux: lu.construire(), abords: ab.construire(), foule: foules };
}

// ------------------------------------------------------------------ texture de foule (silhouettes de pixels)
export function dessinerFoule(c: CanvasRenderingContext2D, maillots: string[], fond: string, bras: boolean, graine = 1) {
  const W = 1024;
  const H = 512;
  c.fillStyle = fond;
  c.fillRect(0, 0, W, H);
  const peaux = ["#E9BF98", "#C9966C", "#8A5A3C", "#F0C9A6", "#A8714A", "#6B4630"];
  const chev = ["#17120F", "#3A2A20", "#7A5A38", "#B9B4AA", "#0C0A09", "#C79A4A"];
  const rangs = 16;
  for (let r = 0; r < rangs; r++) {
    const y0 = r * 32;
    c.fillStyle = "rgba(0,0,0,0.35)";
    c.fillRect(0, y0 + 28, W, 4);
    for (let i = 0; i < 64; i++) {
      const s = graine * 1000 + r * 97 + i;
      if (alea(s * 1.7) < 0.06) continue;
      const x = i * 16 + (alea(s * 2.3) - 0.5) * 4;
      const sh = maillots[Math.floor(alea(s * 3.1) * maillots.length)];
      const pe = peaux[Math.floor(alea(s * 4.7) * peaux.length)];
      const ch = chev[Math.floor(alea(s * 5.3) * chev.length)];
      const dy = (alea(s * 6.1) - 0.5) * 3;
      c.fillStyle = sh;
      c.fillRect(x + 2, y0 + 14 + dy, 12, 14);
      c.fillStyle = pe;
      c.fillRect(x + 4, y0 + 5 + dy, 8, 9);
      c.fillStyle = ch;
      c.fillRect(x + 4, y0 + 4 + dy, 8, 3);
      if (bras && alea(s * 7.9) < 0.75) {
        c.fillStyle = sh;
        c.fillRect(x + 1, y0 - 2 + dy, 3, 14);
        c.fillRect(x + 12, y0 - 2 + dy, 3, 14);
        c.fillStyle = pe;
        c.fillRect(x + 1, y0 - 5 + dy, 3, 3);
        c.fillRect(x + 12, y0 - 5 + dy, 3, 3);
      }
    }
  }
}
