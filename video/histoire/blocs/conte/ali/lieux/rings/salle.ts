/**
 * Lieu « rings » : outils communs aux quatre salles. Public en blocs AVEC des visages au premier rang et moins de détails au loin (des milliers de gens
 * pour le prix de quelques centaines), poutres orientées, faisceaux, fumée, cloche, ceinture brandie, vélo. Fonctions pures de T.
 */
import * as THREE from "three";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { texCone, texFumee, texRai } from "./toile";

export type Cam3 = { pos: V3; look: V3; fov: number };
const teinte = (c: string, k: number): string => {
  const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};
export { teinte };
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), HAUT = new THREE.Vector3(0, 1, 0);
/** Poutre ou panneau de `a` à `b` (axe z local), largeur `l` (horizontale), épaisseur `h`. Par défaut sans ombre portée et traversable. */
export function poutre(L: ListeO, a: V3, b: V3, l: number, h: number, c: string, k: Fam = "sans", lum?: number, nom: string | false = false): void {
  Z.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const d = Z.length();
  if (d < 1e-4) return;
  Z.divideScalar(d);
  X.crossVectors(HAUT, Z);
  if (X.lengthSq() < 1e-6) X.set(1, 0, 0);
  X.normalize();
  Y.crossVectors(Z, X);
  L.b.push({ m: new THREE.Matrix4().makeBasis(X.clone().multiplyScalar(l), Y.clone().multiplyScalar(h), Z.clone().multiplyScalar(d)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c, k, lum, nom });
}
export const cercle = (r: number, a: number, y = 0): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];

// ------------------------------------------------------------------ Public
/** Une place : position des pieds (siège), orientation, graine, assombrissement (1 = plein jour). */
export type Place = { p: V3; ry: number; q: number; n: number; /** rang */ i: number };
/** Tribune ronde : `rangs` rangs à partir du rayon `r0`, marche `h` ; `trous` = secteurs d'angle laissés libres (allées). */
export function rondes(o: { r0: number; rangs: number; pas?: number; prof?: number; y0?: number; h: number; nuit?: number; g?: number; trous?: Array<[number, number]> }): Place[] {
  const P: Place[] = [], pas = o.pas ?? 0.98, prof = o.prof ?? 0.98;
  for (let i = 0; i < o.rangs; i++) {
    const r = o.r0 + i * prof, n = Math.floor((2 * PI * r) / pas);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 2 * PI - PI + (i % 2 ? PI / n : 0), q = (o.g ?? 0) + i * 211 + j * 7;
      if (alea(q) < 0.05 || (o.trous ?? []).some(([u, v]) => a > u && a < v)) continue;
      P.push({ p: cercle(r, a, (o.y0 ?? 0) + i * o.h), ry: a + PI, q, n: 1 - (o.nuit ?? 0.5) * (i / Math.max(1, o.rangs - 1)), i });
    }
  }
  return P;
}
/** Rangées droites : `c` = milieu du premier rang, `ry` = regard ; allée centrale facultative (demi-largeur). */
export function droites(o: { c: V3; ry: number; rangs: number; parRang: number; pas?: number; prof?: number; h: number; nuit?: number; g?: number; allee?: number }): Place[] {
  const P: Place[] = [], M = tr(null, o.c, [0, o.ry, 0]), e = M.elements, pas = o.pas ?? 0.98;
  for (let i = 0; i < o.rangs; i++) for (let j = 0; j < o.parRang; j++) {
    const q = (o.g ?? 0) + i * 97 + j * 13, x = (j - (o.parRang - 1) / 2) * pas + (alea(q * 3) - 0.5) * 0.16, z = -i * (o.prof ?? 0.98);
    if (alea(q) < 0.05 || Math.abs(x) < (o.allee ?? 0)) continue;
    P.push({ p: [e[0] * x + e[8] * z + e[12], e[13] + i * o.h, e[2] * x + e[10] * z + e[14]], ry: o.ry, q, n: 1 - (o.nuit ?? 0.5) * (i / Math.max(1, o.rangs - 1)), i });
  }
  return P;
}
const PEAUX = ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"];
export type SpecPublic = {
  /** 0 assis calme, 1 debout en délire */ energie: number | ((p: V3) => number); teintes: string[]; /** part de chapeaux */ chapeau?: number; chapeaux?: string[]; poils?: string[];
  /** assombrit tout (nuit) */ k?: number; /** distances des niveaux de détail */ pres?: number; loin?: number; /** ne pas dessiner à moins de */ garde?: number; /** costumes : plastron blanc et cravate */ costume?: number;
};
/** Dessine le public vu par la caméra (le reste est ignoré). */
export function publicB(L: ListeO, T: number, P: Place[], cam: Cam3, o: SpecPublic): void {
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(...f) || 1;
  const th = Math.tan((cam.fov * PI) / 360), cosM = Math.cos(Math.atan(th * Math.hypot(1, 16 / 9)) + 0.06), pres = o.pres ?? 15, loin = o.loin ?? 24, gd = o.garde ?? 2.3, k0 = o.k ?? 1;
  const CH = o.chapeaux ?? ["#2A2622", "#4A3A2A", "#5A5A60", "#8A7A5A"], PO = o.poils ?? ["#1E1614", "#1E1614", "#3A2A1E", "#8A5E34", "#B8B0A4"];
  for (const s of P) {
    const dx = s.p[0] - cam.pos[0], dy = s.p[1] + 1 - cam.pos[1], dz = s.p[2] - cam.pos[2], D = Math.hypot(dx, dy, dz);
    if (D < gd || (D > 4 && (dx * f[0] + dy * f[1] + dz * f[2]) / (D * l) < cosM)) continue;
    const q = s.q, a = alea(q * 1.7), b = alea(q * 3), en = typeof o.energie === "number" ? o.energie : o.energie(s.p), nu = s.n * k0;
    const saut = Math.max(0, Math.sin(T * (4.2 + 3 * b) + q)) * en, deb = en > 0.55 ? Math.min(1, (en - 0.55) * 3.2) * (alea(q * 23) < 0.85 ? 1 : 0) : 0;
    const N = tr(null, [s.p[0], s.p[1] + 0.26 * saut + 0.4 * deb, s.p[2]], [0, s.ry + (alea(q * 7) - 0.5) * 0.4 + 0.08 * Math.sin(T * 0.8 + q), 0.05 * en * Math.sin(T * 3 + q)], 0.9 + 0.16 * a);
    const haut = teinte(o.teintes[Math.floor(alea(q * 5) * o.teintes.length)], nu), peau = teinte(PEAUX[Math.floor(alea(q * 11) * PEAUX.length)], nu), poil = teinte(PO[Math.floor(alea(q * 17) * PO.length)], nu);
    const leve = alea(q * 19) < en * 0.8;
    bx(L, [0, 0.62 - 0.2 * deb, 0], [0.64, 0.85 + 0.4 * deb, 0.42], haut, "tissu", undefined, N, undefined, false);
    bx(L, [0, 1.32, 0.02], [0.54, 0.54, 0.52], peau, "peau", undefined, N, undefined, false);
    const chap = alea(q * 29) < (o.chapeau ?? 0), fem = !chap && alea(q * 31) < 0.36;
    if (chap) { const c = teinte(CH[Math.floor(alea(q * 37) * CH.length)], nu); bx(L, [0, 1.58, 0.02], [0.82, 0.06, 0.82], c, "tissu", undefined, N, undefined, false); if (D < loin) bx(L, [0, 1.72, 0], [0.56, 0.26, 0.56], c, "tissu", undefined, N, undefined, false); }
    else { bx(L, [0, 1.6, -0.03], [0.58, 0.16, 0.58], poil, "mat", undefined, N, undefined, false); if (fem && D < loin) bx(L, [0, 1.26, -0.27], [0.62, 0.62, 0.14], poil, "mat", undefined, N, undefined, false); }
    if (D < pres) {
      for (const c of [-1, 1]) { bx(L, [c * 0.12, 1.36, 0.285], [0.075, 0.1, 0.02], "#1A1412", "lisse", undefined, N, undefined, false); bx(L, [c * 0.12, 1.45, 0.285], [0.12, 0.03, 0.02], poil, "mat", [0, 0, en > 0.6 ? c * 0.3 : 0], N, undefined, false); }
      bx(L, [0, 1.18, 0.285], en > 0.55 ? [0.2, 0.12 + 0.05 * saut, 0.02] : [0.15, 0.03, 0.02], en > 0.55 ? "#5A1A1A" : "#7A3A30", "mat", undefined, N, undefined, false);
      if (alea(q * 41) < (o.costume ?? 0)) { bx(L, [0, 0.82, 0.215], [0.22, 0.42, 0.02], teinte("#F4F0E6", nu), "tissu", undefined, N, undefined, false); bx(L, [0, 0.8, 0.23], [0.07, 0.4, 0.02], teinte(alea(q * 43) > 0.5 ? "#7A1E28" : "#22262E", nu), "tissu", undefined, N, undefined, false); }
    }
    if (D < loin || leve) for (const c of [-1, 1]) bx(L, [c * 0.41, leve ? 1.38 + 0.14 * saut : 0.62, leve ? 0.05 : 0.12], [0.17, 0.66, 0.18], leve ? peau : haut, "tissu", [leve ? 0 : -0.35, 0, -c * (leve ? 0.22 : 0.05)], N, undefined, false);
  }
}
/** Gradins ronds sous le public (blocs tangents). */
export function gradinsRonds(L: ListeO, o: { r0: number; rangs: number; prof?: number; y0?: number; h: number; c: string; c2?: string; n?: number; k?: Fam; nom?: string | false }): void {
  const prof = o.prof ?? 0.98, n = o.n ?? 40;
  for (let i = 0; i < o.rangs; i++) {
    const y = (o.y0 ?? 0) + i * o.h;
    if (y < 0.02) continue;
    const r = o.r0 + i * prof;
    for (let j = 0; j < n; j++) { const a = (j / n) * 2 * PI, l = 2 * (r + prof / 2) * Math.tan(PI / n) + 0.02; bx(L, cercle(r, a, y / 2 - 0.01), [l, y, prof], j % 2 && o.c2 ? o.c2 : o.c, o.k ?? "beton", [0, a, 0], null, undefined, o.nom ?? "gradin"); }
  }
}

// ------------------------------------------------------------------ Lumière visible, fumée
const vers = (cam: V3, p: V3) => Math.atan2(cam[0] - p[0], cam[2] - p[2]);
/** Cône du projecteur, de `haut` à `bas`, tourné vers la caméra. */
export function cone(L: ListeO, haut: V3, yBas: number, l: number, cam: V3, force = 0.4): void {
  const m: V3 = [haut[0], (haut[1] + yBas) / 2, haut[2]];
  L.p.push({ m: tr(null, m, [0, vers(cam, m), 0], [l, haut[1] - yBas, 1]), tex: texCone(), alpha: true, additif: true, opac: Math.round(force * 40) / 40, brut: 1 });
}
/** Rai de jour de `a` (haut) vers `b` (bas), largeur `l`. */
export function rayon(L: ListeO, a: V3, b: V3, l: number, cam: V3, force = 0.3): void {
  Y.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const d = Y.length();
  Y.divideScalar(d);
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  Z.set(cam[0] - m[0], cam[1] - m[1], cam[2] - m[2]);
  X.crossVectors(Y, Z).normalize();
  Z.crossVectors(X, Y);
  L.p.push({ m: new THREE.Matrix4().makeBasis(X.clone().multiplyScalar(l), Y.clone().multiplyScalar(d), Z.clone()).setPosition(m[0], m[1], m[2]), tex: texRai(), alpha: true, additif: true, opac: Math.round(force * 40) / 40, brut: 1 });
}
/** Nappes de fumée qui dérivent lentement dans une zone. */
export function fumee(L: ListeO, T: number, cam: V3, c: V3, s: V3, n = 12, force = 0.3, e = 5, dMin = 2.4): void {
  for (let i = 0; i < n; i++) {
    const u = (alea(i * 3) + T * 0.012 * (0.6 + alea(i))) % 1, p: V3 = [c[0] + (u - 0.5) * s[0], c[1] + (alea(i * 5) - 0.5) * s[1] + 0.2 * Math.sin(T * 0.4 + i), c[2] + (alea(i * 7) - 0.5) * s[2]];
    if (Math.hypot(p[0] - cam[0], p[2] - cam[2]) < dMin) continue;
    const q = e * (0.6 + 0.8 * alea(i * 11));
    L.p.push({ m: tr(null, p, [0, vers(cam, p), 0.25 * Math.sin(T * 0.13 + i)], [q * 1.7, q, 1]), tex: texFumee(i % 4), alpha: true, opac: Math.round(force * Math.sin(PI * u) * 40) / 40, brut: 0.75 });
  }
}
/** Éclairs d'appareils photo parmi des places réelles (petits points, jamais un flash plein écran). */
export function eclairs(L: ListeO, T: number, P: Place[], parSeconde: number, e = 0.2): void {
  const N = 3;
  for (let c = 0; c < N; c++) {
    const x = (T * parSeconde) / N + c / N, k = Math.floor(x), u = (x - k) * (N / parSeconde);
    if (u > 0.12) continue;
    const s = P[Math.floor(alea(k * 3 + c * 71) * P.length)];
    if (s) sp(L, [s.p[0] + Math.sin(s.ry) * 0.4, s.p[1] + 1.5, s.p[2] + Math.cos(s.ry) * 0.4], [e, e, e], "#FFFFFF", "lum", undefined, null, 5 * (1 - u / 0.12));
  }
}

// ------------------------------------------------------------------ Objets
/** Cloche de ring sur son support ; `t0` = instants de frappe. `p` = base du support. */
export function cloche(L: ListeO, p: V3, T: number, coups: number[], ry = 0): V3 {
  let a = 0.55, vib = 0;
  for (const t0 of coups) { const u = T - t0; if (u > -0.5 && u < 0.4) a = u < -0.12 ? 0.55 + 0.5 * ((u + 0.5) / 0.38) : u < 0 ? 1.05 * (-u / 0.12) : 0.55 * Math.min(1, u / 0.3); if (u >= 0 && u < 2) vib += 0.05 * Math.exp(-u / 0.5) * Math.sin(u * 70); }
  const M = tr(null, p, [0, ry, 0]), C = tr(M, [0, 1.0, 0], [vib, 0, vib * 0.6]);
  bx(L, [0, 0.46, -0.16], [0.6, 0.92, 0.12], "#5A3A22", "bois", undefined, M, undefined, "support de cloche"); bx(L, [0, 1.05, -0.16], [0.9, 1.05, 0.1], "#6E4A2C", "bois", undefined, M, undefined, "support de cloche");
  for (const x of [-0.36, 0.36]) for (const y of [0.62, 1.48]) cy(L, [x, y, -0.1], [0.07, 0.03, 0.07], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, false);
  cy(L, [0, 0, 0.02], [0.78, 0.09, 0.78], "#B8862E", "metal", [PI / 2, 0, 0], C, undefined, false); cy(L, [0, 0, 0.1], [0.66, 0.1, 0.66], "#D8A844", "metal", [PI / 2, 0, 0], C, undefined, false);
  sp(L, [0, 0, 0.14], [0.58, 0.58, 0.26], "#E8BC58", "metal", undefined, C); sp(L, [0, 0, 0.27], [0.13, 0.13, 0.1], "#8A5E22", "metal", undefined, C);
  const B = tr(M, [0.5, 1.42, 0.2], [0, 0, a - 0.62]);
  tube(L, ...([[0, 0, 0], [0, -0.44, 0]].map((v) => { const e = B.elements; return [e[4] * v[1] + e[12], e[5] * v[1] + e[13], e[6] * v[1] + e[14]] as V3; }) as [V3, V3]), 0.05, "#C8CCD4", "metal");
  sp(L, [0, -0.46, 0], [0.17, 0.17, 0.17], "#3A3C44", "metal", undefined, B); cy(L, [0, 0, 0], [0.1, 0.14, 0.1], "#8A8E96", "metal", [PI / 2, 0, 0], B, undefined, false);
  return [C.elements[12], C.elements[13], C.elements[14]];
}
/** Panneau lumineux ou carton sur un mât. `p` = pied du mât, `h` = hauteur du centre. */
export function panneau(L: ListeO, p: V3, ry: number, s: [number, number], tex: THREE.Texture, h: number, o: { lum?: number; cadre?: string; mat?: boolean } = {}): void {
  const M = tr(null, p, [0, ry, 0]);
  if (o.mat !== false) cy(L, [0, h / 2, -0.08], [0.1, h, 0.1], "#3A3E48", "metal", undefined, M, undefined, false);
  bx(L, [0, h, -0.05], [s[0] + 0.16, s[1] + 0.16, 0.12], o.cadre ?? "#2A2C34", "metal", undefined, M, undefined, false);
  pq(L, [0, h, 0.02], s, tex, { M, ...(o.lum ? { brut: o.lum } : { rug: 0.7 }) });
}
/** Vélo rouge d'enfant, posé sur sa béquille : roues dans le plan x-y local, guidon vers +x. */
export function velo(L: ListeO, M: M4, c = "#C8262E"): void {
  const P = (x: number, y: number, z = 0): V3 => { const e = M.elements; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
  for (const x of [-0.78, 0.78]) {
    const N = 18;
    for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI, b = ((i + 1) / N) * 2 * PI; tube(L, P(x + 0.5 * Math.cos(a), 0.53 + 0.5 * Math.sin(a)), P(x + 0.5 * Math.cos(b), 0.53 + 0.5 * Math.sin(b)), 0.075, "#1E1E22", "mat"); tube(L, P(x + 0.44 * Math.cos(a), 0.53 + 0.44 * Math.sin(a)), P(x + 0.44 * Math.cos(b), 0.53 + 0.44 * Math.sin(b)), 0.035, "#D8DCE2", "metal"); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI; tube(L, P(x + 0.43 * Math.cos(a), 0.53 + 0.43 * Math.sin(a)), P(x - 0.43 * Math.cos(a), 0.53 - 0.43 * Math.sin(a)), 0.014, "#C8CCD4", "metal"); }
    cy(L, [x, 0.53, 0], [0.12, 0.14, 0.12], "#A8ACB4", "metal", [PI / 2, 0, 0], M, undefined, false);
  }
  const T = (a: [number, number], b: [number, number], e = 0.085) => tube(L, P(...a), P(...b), e, c, "lisse");
  T([-0.78, 0.53], [-0.24, 0.5]); T([-0.24, 0.5], [-0.36, 1.12]); T([-0.36, 1.05], [0.52, 1.12]); T([-0.24, 0.5], [0.54, 1.02]); T([-0.78, 0.53], [-0.36, 1.05], 0.06); T([0.78, 0.53], [0.52, 1.16], 0.075);
  tube(L, P(0.52, 1.12), P(0.46, 1.36), 0.06, "#C8CCD4", "metal"); tube(L, P(0.46, 1.36, -0.34), P(0.46, 1.36, 0.34), 0.055, "#D8DCE2", "metal");
  for (const z of [-0.36, 0.36]) tube(L, P(0.5, 1.36, z), P(0.3, 1.35, z), 0.085, "#F4F0E6", "mat");
  bx(L, [-0.38, 1.2, 0], [0.46, 0.1, 0.26], "#5A3A22", "cuir", undefined, M, undefined, false);
  for (const [x, a] of [[-0.78, 0.2], [0.78, -0.2]]) bx(L, [x, 1.1, 0], [0.6, 0.04, 0.14], c, "lisse", [0, 0, a * 0.6], M, undefined, false);
  tube(L, P(-0.3, 0.48, 0.05), P(-0.44, 0.03, 0.3), 0.045, "#A8ACB4", "metal"); cy(L, [-0.24, 0.5, 0.08], [0.26, 0.03, 0.26], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, false);
}
/** Chapeaux et casquettes lancés en l'air à partir de `t0` (Miami). */
export function chapeaux(L: ListeO, T: number, t0: number, c: V3, s: V3, n = 14, plafond = 6.5, cam?: V3): void {
  for (let i = 0; i < n; i++) {
    const u = T - t0 - 0.9 * alea(i * 3);
    if (u < 0) continue;
    const v = 6.2 + (plafond - 5) * alea(i * 5), y = c[1] + v * u - 4.6 * u * u;
    if (y < c[1] - 0.4) continue;
    const M = tr(null, [c[0] + (alea(i * 7) - 0.5) * s[0] + (alea(i * 9) - 0.5) * 2 * u, y, c[2] + (alea(i * 11) - 0.5) * s[2]], [u * (3 + 3 * alea(i)), u * 4 + i, u * 2]);
    if (cam && Math.hypot(M.elements[12] - cam[0], M.elements[14] - cam[2]) < 2.6) continue; // aucun chapeau ne frôle l'objectif
    const q = ["#3A342C", "#6A5A42", "#8A8A90", "#2A2622"][i % 4];
    bx(L, [0, 0, 0], [0.82, 0.05, 0.82], q, "tissu", undefined, M, undefined, false); bx(L, [0, 0.15, 0], [0.54, 0.26, 0.54], q, "tissu", undefined, M, undefined, false);
  }
}
/** Serviette posée sur les épaules (repère du torse d'un acteur). */
export function serviette(L: ListeO, torse: M4, w = 1): void {
  for (const s of [-1, 1]) { bx(L, [s * 0.34 * w, 0.72, 0.3 * w], [0.26, 0.62, 0.06], "#F4F0E6", "laine", [0, 0, -s * 0.05], torse, undefined, false); bx(L, [s * 0.34 * w, 1.02, 0], [0.26, 0.07, 0.66 * w], "#F4F0E6", "laine", undefined, torse, undefined, false); }
  bx(L, [0, 0.98, -0.3 * w], [0.9 * w, 0.2, 0.08], "#EAE4D6", "laine", undefined, torse, undefined, false);
}
export function seau(L: ListeO, p: V3, T: number): void {
  cy(L, [p[0], p[1] + 0.22, p[2]], [0.46, 0.44, 0.46], "#A8B0B8", "tole", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.43, p[2]], [0.5, 0.04, 0.5], "#C8D0D8", "metal", undefined, null, undefined, false);
  cy(L, [p[0], p[1] + 0.4, p[2]], [0.42, 0.02, 0.42], "#5A8AA8", "lisse", undefined, null, undefined, false); bx(L, [p[0] + 0.12, p[1] + 0.44 + 0.01 * Math.sin(T * 2), p[2] + 0.05], [0.2, 0.1, 0.16], "#E8B84A", "laine", [0.1, 0.6, 0], null, undefined, false);
}
export function bouteille(L: ListeO, p: V3): void {
  cy(L, [p[0], p[1] + 0.2, p[2]], [0.17, 0.4, 0.17], "#CFE4EA", "lisse", undefined, null, undefined, false); cy(L, [p[0], p[1] + 0.47, p[2]], [0.07, 0.16, 0.07], "#F4F0E6", "tissu", undefined, null, undefined, false);
}
/**
 * Gants de boxe LISSES : une boule nette, un pouce, une manchette blanche. À dessiner à la place de l'accessoire « gants » du moteur, dont la
 * boîte intérieure perce la sphère aux coins (pointes) et dont le relief de cuir bosselle la boule.
 */
export function gantsLisses(L: ListeO, coudes: { coudeG: M4; coudeD: M4 }, c: string): void {
  for (const [k, s] of [[coudes.coudeG, 1], [coudes.coudeD, -1]] as Array<[M4, number]>) {
    sp(L, [0, -0.53, 0.03], [0.55, 0.52, 0.59], c, "lisse", undefined, k);
    sp(L, [-s * 0.215, -0.43, 0.17], [0.19, 0.33, 0.23], teinte(c, 1.1), "lisse", [0.35, 0, s * 0.12], k);
    bx(L, [0, -0.29, 0], [0.43, 0.19, 0.44], "#F4F0E8", "mat", undefined, k, undefined, false); bx(L, [0, -0.29, 0], [0.44, 0.05, 0.45], c, "lisse", undefined, k, undefined, false);
  }
}
