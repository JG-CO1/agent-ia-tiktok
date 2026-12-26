/**
 * ATELIER (depuis le lot 35) — briques de dessin communes à tous les nouveaux mondes : mêmes listes que les mondes précédents (`bx`, `cy`, `sp`, `pq`,
 * `tube`), mais avec de VRAIES MATIÈRES : arêtes arrondies (biseau calculé par le shader, rayon constant quelle que soit la taille du bloc), coutures,
 * trame du tissu, fil du bois, joints de brique / carrelage / parquet, grain du plâtre, usure des arêtes, salissure en bas des murs, reflets propres à
 * chaque matière. Aucune image externe : tout est calculé dans le repère du bloc, à partir de sa taille réelle (1 unité ≈ 0,6 m).
 * Un appel de dessin par famille et par forme ; aucune horloge. Mode d'emploi : docs/PHYSIQUE-3D.md (partie « décors »).
 */
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Plaques, repereEcran, type Pq } from "../projection/objets";
import { tr, type M4, type V3 } from "../fleurs/poses";

export { Ciel, EnvCiel } from "../plage/objets";
export type { SpecCiel } from "../plage/objets";
export { repereEcran };
export type { Pq };

/**
 * Familles de matière. mat : plastique mat satiné (défaut) ; lisse : laqué ; metal ; lum : émissif (couleur × `lum`) ; peau ; tissu : toile cousue ;
 * laine : maille tricotée ; cuir ; bois : fil du bois ; parquet : lames ; platre : mur peint ; papier : carton, livre ; brique ; pierre : blocs taillés ; pave ;
 * carrelage ; beton ; herbe ; neige ; tole : tôle peinte ; verre : translucide ; sans : mat sans ombre portée ; ombre : invisible mais projette une ombre ;
 * encre : coque noire retournée (contour dessiné, voir ../prenom/encre.ts) ; mouille : sol noyé de pluie, à demi transparent (on voit dessous la copie renversée des choses).
 */
export const FAMILLES = ["mat", "lisse", "metal", "lum", "peau", "tissu", "laine", "cuir", "bois", "parquet", "platre", "papier", "brique", "pierre", "pave", "carrelage", "beton", "herbe", "neige", "tole", "verre", "sans", "encre", "mouille"] as const;
export type Fam = (typeof FAMILLES)[number];
export type Bt = { m: M4; c: string; k?: Fam; lum?: number; /** solide pour le contrôle physique : nom ; false = traversable (petit détail, tissu) */ nom?: string | false };
export type ListeO = { b: Bt[]; c: Bt[]; s: Bt[]; p: Pq[] };
export const liste = (): ListeO => ({ b: [], c: [], s: [], p: [] });
/** Boîte : centre `p`, taille `s`, couleur, famille, rotation ; `M` = repère parent. */
export function bx(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number, nom?: string | false): void {
  L.b.push({ m: tr(M, p, r, s), c, k, lum, nom });
}
/** Cylindre (axe y local, diamètre 1, hauteur 1). */
export function cy(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number, nom?: string | false): void {
  L.c.push({ m: tr(M, p, r, s), c, k, lum, nom });
}
/** Sphère (diamètre 1). */
export function sp(L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number): void {
  L.s.push({ m: tr(M, p, r, s), c, k, lum });
}
/** Plaque texturée (face vers +z local) : centre `p`, taille [l, h]. */
export function pq(L: ListeO, p: V3, s: [number, number], tex: THREE.Texture, o: Omit<Pq, "m" | "tex"> & { r?: V3; M?: M4 | null } = {}): void {
  const { r, M, ...reste } = o;
  L.p.push({ m: tr(M ?? null, p, r, [s[0], s[1], 1]), tex, ...reste });
}
const UP = new THREE.Vector3(0, 1, 0);
const Va = new THREE.Vector3();
const Qa = new THREE.Quaternion();
/** Tube (cylindre) de `a` à `b`, d'épaisseur `ep` (corde, câble, tige). */
export function tube(L: ListeO, a: V3, b: V3, ep: number, c: string, k: Fam = "mat", lum?: number): void {
  Va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const l = Va.length();
  if (l < 1e-4) return;
  Qa.setFromUnitVectors(UP, Va.normalize());
  L.c.push({ m: new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Qa, new THREE.Vector3(ep, l, ep)), c, k, lum, nom: false });
}
/** Câble ou guirlande qui pend entre deux points (`creux` = flèche en u). */
export function cable(L: ListeO, a: V3, b: V3, creux: number, ep: number, c: string, n = 7): V3[] {
  const P: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - creux * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]);
  }
  for (let i = 0; i < n; i++) tube(L, P[i], P[i + 1], ep, c);
  return P;
}
export function fondre(L: ListeO, src: ListeO): void {
  for (const k of ["b", "c", "s"] as const) for (const x of src[k]) L[k].push(x);
  for (const x of src.p) L.p.push(x);
}

// ------------------------------------------------------------------ Géométries
/** Cube à arêtes arrondies : 24 sommets (3 par coin), triangles des 6 faces, des 12 arêtes et des 8 coins. Le shader écarte les sommets du rayon
 *  voulu ; sans lui (passes d'ombre et de profondeur) les triangles d'arête sont plats et la forme reste un cube exact. */
const CUBE = (() => {
  const pos: number[] = [], nor: number[] = [], ix: number[] = [];
  const id = (s: V3, k: number) => ((s[0] > 0 ? 1 : 0) + (s[1] > 0 ? 2 : 0) + (s[2] > 0 ? 4 : 0)) * 3 + k;
  for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) {
    const s: V3 = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
    pos.push(s[0] / 2, s[1] / 2, s[2] / 2);
    const n = [0, 0, 0];
    n[k] = s[k];
    nor.push(...n);
  }
  const P = (i: number) => new THREE.Vector3(pos[i * 3] - 0.12 * Math.sign(pos[i * 3]) * (nor[i * 3] ? 0 : 1), pos[i * 3 + 1] - 0.12 * Math.sign(pos[i * 3 + 1]) * (nor[i * 3 + 1] ? 0 : 1), pos[i * 3 + 2] - 0.12 * Math.sign(pos[i * 3 + 2]) * (nor[i * 3 + 2] ? 0 : 1));
  const tri = (a: number, b: number, c: number) => {
    const [A, B, C] = [P(a), P(b), P(c)];
    const n = B.clone().sub(A).cross(C.clone().sub(A));
    if (n.dot(A.add(B).add(C)) < 0) ix.push(a, c, b);
    else ix.push(a, b, c);
  };
  const S = [-1, 1];
  for (let k = 0; k < 3; k++) {
    const [u, v] = [(k + 1) % 3, (k + 2) % 3];
    const s = (a: number, b: number, c: number): V3 => { const q: V3 = [0, 0, 0]; q[k] = a; q[u] = b; q[v] = c; return q; };
    for (const a of S) { tri(id(s(a, -1, -1), k), id(s(a, 1, -1), k), id(s(a, 1, 1), k)); tri(id(s(a, -1, -1), k), id(s(a, 1, 1), k), id(s(a, -1, 1), k)); }
    // arête parallèle à v, entre les faces k et u
    for (const a of S) for (const b of S) { tri(id(s(a, b, -1), k), id(s(a, b, 1), k), id(s(a, b, 1), u)); tri(id(s(a, b, -1), k), id(s(a, b, 1), u), id(s(a, b, -1), u)); }
  }
  for (const a of S) for (const b of S) for (const c of S) tri(id([a, b, c], 0), id([a, b, c], 1), id([a, b, c], 2));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(ix);
  return g;
})();
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 22);
const SPH = new THREE.IcosahedronGeometry(0.5, 3);

// ------------------------------------------------------------------ Matières
type Reglage = { rug: number; metal?: number; /** rayon des arêtes (u) */ r?: number; /** numéro du motif dans le shader */ motif: number; opac?: number };
const REG: Record<Exclude<Fam, "lum" | "encre">, Reglage> = {
  mat: { rug: 0.72, r: 0.03, motif: 0 }, sans: { rug: 0.8, r: 0.03, motif: 0 }, lisse: { rug: 0.26, r: 0.035, motif: 0 }, metal: { rug: 0.36, metal: 0.9, r: 0.02, motif: 1 },
  peau: { rug: 0.62, r: 0.055, motif: 2 }, tissu: { rug: 0.93, r: 0.045, motif: 3 }, laine: { rug: 0.97, r: 0.055, motif: 4 }, cuir: { rug: 0.46, r: 0.045, motif: 5 },
  bois: { rug: 0.62, r: 0.025, motif: 6 }, parquet: { rug: 0.44, r: 0.01, motif: 7 }, platre: { rug: 0.92, r: 0.02, motif: 8 }, papier: { rug: 0.9, r: 0.012, motif: 9 },
  brique: { rug: 0.92, r: 0.015, motif: 10 }, pierre: { rug: 0.9, r: 0.03, motif: 11 }, pave: { rug: 0.72, r: 0.02, motif: 12 }, carrelage: { rug: 0.2, r: 0.012, motif: 13 },
  beton: { rug: 0.93, r: 0.02, motif: 14 }, herbe: { rug: 0.97, r: 0.05, motif: 15 }, neige: { rug: 0.82, r: 0.09, motif: 16 }, tole: { rug: 0.42, metal: 0.35, r: 0.02, motif: 17 },
  verre: { rug: 0.08, metal: 0.1, r: 0.01, motif: 0, opac: 0.3 }, mouille: { rug: 0.2, metal: 0.1, r: 0.01, motif: 18, opac: 0.6 },
};
const SOMMET_TETE = /* glsl */ `
#include <common>
varying vec3 vP; varying vec3 vH; varying vec3 vN0; varying float vG;
uniform float uR;
float hacher(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
`;
const SOMMET_POS = /* glsl */ `
#include <begin_vertex>
{
  #ifdef USE_INSTANCING
  vec3 ech = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vG = hacher(floor(instanceMatrix[3].xyz * 7.0 + 0.5) + ech * 3.0);
  #else
  vec3 ech = vec3(1.0); vG = 0.0;
  #endif
  vH = ech * 0.5;
  #ifdef CUBE_ROND
  float rr = min(uR, 0.32 * min(ech.x, min(ech.y, ech.z)));
  vec3 q = sign(position) * (vH - rr * (1.0 - abs(normal)));
  transformed = q / max(ech, vec3(1e-5));
  #endif
  vP = transformed * ech; vN0 = normal;
}
`;
const FRAG_TETE = /* glsl */ `
#include <common>
varying vec3 vP; varying vec3 vH; varying vec3 vN0; varying float vG;
uniform int uMotif;
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float joint(float x, float l, float w) { float d = abs(fract(x / l + 0.5) - 0.5) * l; return smoothstep(w, w * 0.35, d); }
float gRug; float gHaut;
/** Coordonnées sur la face regardée : uv en unités du monde, t = demi-tailles de la face. */
void matiere(inout vec3 col) {
  vec3 a = abs(vN0); vec2 uv, t; float cote = 0.0;
  if (a.y >= a.x && a.y >= a.z) { uv = vP.xz; t = vH.xz; } else if (a.x >= a.z) { uv = vP.zy; t = vH.zy; cote = 1.0; } else { uv = vP.xy; t = vH.xy; cote = 1.0; }
  vec2 g = uv + vG * 17.0; vec2 bord = t - abs(uv); float db = min(bord.x, bord.y);
  float fin = clamp(1.0 - length(fwidth(uv)) * 14.0, 0.0, 1.0); // le grain fin s'efface au loin (pas de fourmillement)
  float mfin = clamp(1.0 - length(fwidth(uv)) * 4.0, 0.0, 1.0);
  gRug = 0.0; gHaut = 0.0; float v = 1.0;
  float us = bruit(g * 5.0); float arete = smoothstep(0.07, 0.0, db);
  if (uMotif == 0) { v += (bruit(g * 3.0) - 0.5) * 0.05 + arete * us * 0.10; gRug = (bruit(g * 9.0) - 0.5) * 0.12; }
  else if (uMotif == 1) { float b = bruit(vec2(g.x * 60.0, g.y * 2.0)); v += (b - 0.5) * 0.10 * mfin + arete * 0.18; gRug = (b - 0.5) * 0.18; }
  else if (uMotif == 2) { v += (bruit(g * 26.0) - 0.5) * 0.035 * fin + (bruit(g * 2.5) - 0.5) * 0.04; }
  else if (uMotif == 3 || uMotif == 5) {
    if (uMotif == 3) { float w = sin(uv.x * 210.0) * sin(uv.y * 210.0); float ft = fin * fin; v += w * 0.045 * ft + (bruit(g * 7.0) - 0.5) * 0.08 + (bruit(vec2(g.x * 2.0, g.y * 0.8)) - 0.5) * 0.06; gHaut = w * 0.14 * ft; }
    else { float c = bruit(g * 34.0) * 0.6 + bruit(g * 15.0) * 0.4; v += (c - 0.5) * 0.16 * fin; gRug = (c - 0.5) * 0.25; gHaut = c * 0.5 * fin; }
    // surpiqûre : un sillon puis des points de fil le long des bords
    float s = min(t.x, t.y) > 0.13 ? 1.0 : 0.0; float sil = smoothstep(0.012, 0.0, abs(db - 0.055)); float long_ = bord.x < bord.y ? uv.y : uv.x;
    float pts = step(0.35, fract(long_ * 15.0)) * smoothstep(0.009, 0.003, abs(db - 0.055));
    v -= s * sil * 0.16 * mfin; col = mix(col, col * 1.45 + 0.05, s * pts * 0.55 * mfin);
  }
  else if (uMotif == 4) { float x = uv.x * 21.0; float m = abs(fract(x) - 0.5); float y = fract(uv.y * 25.0 + m * 1.2); float k = smoothstep(0.5, 0.12, m) * (0.5 + 0.5 * sin(y * 6.2831)); v += (k - 0.35) * 0.15 * mfin + (bruit(g * 9.0) - 0.5) * 0.06; gHaut = k * 0.6 * mfin; }
  else if (uMotif == 6) { vec2 q = t.x > t.y ? g : g.yx; float o = bruit(vec2(q.x * 1.1, q.y * 7.0)); float l = 0.5 + 0.5 * sin((q.y * 15.0 + o * 5.0) * 3.1416); v += (l - 0.5) * 0.17 + (bruit(vec2(q.x * 3.0, q.y * 55.0)) - 0.5) * 0.14 * mfin + arete * us * 0.16; gRug = (l - 0.5) * 0.12; }
  else if (uMotif == 7) { vec2 q = t.x > t.y ? uv : uv.yx; float r = floor(q.y / 0.42); float dx = q.x + h21(vec2(r, 3.0)) * 3.0; float n = floor(dx / 3.0); float id = h21(vec2(r, n)); float f = bruit(vec2(q.x * 1.6 + id * 40.0, q.y * 14.0 + id * 9.0)); v = 0.86 + id * 0.24 + (f - 0.5) * 0.18; float j = max(joint(q.y, 0.42, 0.016), joint(dx, 3.0, 0.016)); v *= 1.0 - 0.55 * j * mfin; gRug = 0.3 * j + (f - 0.5) * 0.2; }
  else if (uMotif == 8) { v += (bruit(g * 22.0) - 0.5) * 0.045 * fin + (bruit(g * 0.7) - 0.5) * 0.09; gHaut = bruit(g * 22.0) * 0.35 * fin; if (cote > 0.5) v -= 0.13 * smoothstep(0.7, 0.0, uv.y + t.y) * (0.5 + us) * step(1.5, t.y * 2.0); }
  else if (uMotif == 9) { v += (bruit(g * 30.0) - 0.5) * 0.05 * fin + arete * 0.06; }
  else if (uMotif == 10) { float r = floor(uv.y / 0.26); float x = uv.x + mod(r, 2.0) * 0.31; float id = h21(vec2(floor(x / 0.62 + 0.5), r)); v = 0.80 + id * 0.36 + (bruit(g * 16.0) - 0.5) * 0.16; float j = max(joint(uv.y - 0.0, 0.26, 0.026), joint(x + 0.31, 0.62, 0.026)); col = mix(col * v, vec3(0.62, 0.57, 0.52), j * 0.75); v = 1.0; gHaut = -j; }
  else if (uMotif == 11) { float r = floor(uv.y / 0.55); float x = uv.x + h21(vec2(r, 1.0)) * 1.1; float id = h21(vec2(floor(x / 1.1 + 0.5), r)); v = 0.84 + id * 0.24 + (bruit(g * 9.0) - 0.5) * 0.20; float j = max(joint(uv.y, 0.55, 0.03), joint(x + 0.55, 1.1, 0.03)); v *= 1.0 - 0.45 * j; gHaut = -j; }
  else if (uMotif == 12) { float r = floor(uv.y / 0.44); float x = uv.x + mod(r, 2.0) * 0.22; vec2 c = vec2(fract(x / 0.44) - 0.5, fract(uv.y / 0.44) - 0.5); float d = max(abs(c.x), abs(c.y)) + 0.35 * dot(c, c); float id = h21(vec2(floor(x / 0.44), r)); v = 0.82 + id * 0.30 + (bruit(g * 14.0) - 0.5) * 0.12; float j = smoothstep(0.49, 0.58, d); v *= 1.0 - 0.55 * j; gHaut = -j; gRug = -0.18 * id + 0.2 * j; }
  else if (uMotif == 13) { float id = h21(floor(uv / 0.6 + 0.5)); v = 0.94 + id * 0.09; float j = max(joint(uv.x + 0.3, 0.6, 0.02), joint(uv.y + 0.3, 0.6, 0.02)); v *= 1.0 - 0.32 * j; gRug = 0.6 * j + 0.05 * id; gHaut = -j * 0.6; }
  else if (uMotif == 14) { v += (bruit(g * 3.0) - 0.5) * 0.14 + (bruit(g * 24.0) - 0.5) * 0.09 * fin; float tr_ = smoothstep(0.80, 0.86, bruit(g * 7.0)); v -= tr_ * 0.10; }
  else if (uMotif == 15) { float b = bruit(vec2(g.x * 24.0, g.y * 24.0)); v = 0.80 + b * 0.32 * mfin + 0.2 * (1.0 - mfin) * 0.5 + bruit(g * 1.3) * 0.22; col = mix(col, col * vec3(1.18, 1.05, 0.7), bruit(g * 0.8) * 0.35); }
  else if (uMotif == 16) { v += (bruit(g * 2.0) - 0.5) * 0.06; float e = step(0.985, h21(floor(uv * 42.0))) * fin; gRug = -0.5 * e; v += e * 0.25; }
  else if (uMotif == 17) { v += (bruit(g * 2.0) - 0.5) * 0.06 + arete * us * 0.22; float ra = smoothstep(0.66, 0.78, bruit(g * vec2(6.0, 1.6))) * smoothstep(0.35, 0.0, db); col = mix(col, vec3(0.36, 0.17, 0.08), ra * 0.55); gRug = ra * 0.4; }
  else if (uMotif == 18) { float f = smoothstep(0.42, 0.62, bruit(g * 0.32) * 0.65 + bruit(g * 1.1) * 0.35); v = 0.82 + 0.3 * f + (bruit(g * 11.0) - 0.5) * 0.12 * mfin; gRug = 0.34 * f; gHaut = bruit(g * 7.0) * 0.5 * f * mfin; }
  col *= v;
}
`;
/** Une lumière éteinte ou hors de portée ne coûte plus rien : three l'ajoute (nulle) à chaque pixel, ici la boucle est sautée. Même image. */
{
  const C = THREE.ShaderChunk as unknown as Record<string, string>;
  const appel = "\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
  if (!C.lights_fragment_begin.includes("saut <")) C.lights_fragment_begin = C.lights_fragment_begin.replace(appel, `\t\tfor ( int saut = 0; saut < 1 && directLight.visible; saut ++ ) {\n${appel}\n\t\t}`);
}
/** Passe de profondeur (invisible) dessinée avant les couleurs : chaque pixel n'est ensuite peint qu'une fois, au lieu d'une fois par objet empilé. Même image. */
const avants = new Map<string, THREE.Material>();
function prepasse(k: Exclude<Fam, "lum" | "encre">, cube: boolean): THREE.Material {
  const cle = `${k}|${cube}`;
  let m = avants.get(cle);
  if (m) return m;
  const s = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 0.5, polygonOffsetUnits: 2, fog: false });
  if (cube) s.defines = { ...(s.defines ?? {}), CUBE_ROND: "" };
  s.onBeforeCompile = (sh) => {
    sh.uniforms.uR = { value: REG[k].r ?? 0.03 };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", SOMMET_TETE).replace("#include <begin_vertex>", SOMMET_POS);
  };
  s.customProgramCacheKey = () => `prepasse-${cube ? "c" : "s"}`;
  avants.set(cle, (m = s));
  return m;
}
const mats = new Map<string, THREE.Material>();
function materiau(k: Fam, cube: boolean): THREE.Material {
  const cle = `${k}|${cube}`;
  let m = mats.get(cle);
  if (m) return m;
  if (k === "lum") m = new THREE.MeshBasicMaterial();
  else if (k === "encre") m = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
  else {
    const q = REG[k];
    const s = new THREE.MeshStandardMaterial({ roughness: q.rug, metalness: q.metal ?? 0, transparent: q.opac !== undefined, opacity: q.opac ?? 1, depthWrite: q.opac === undefined || k === "mouille" });
    if (cube) s.defines = { ...s.defines, CUBE_ROND: "" };
    s.onBeforeCompile = (sh) => {
      sh.uniforms.uR = { value: q.r ?? 0.03 };
      sh.uniforms.uMotif = { value: q.motif };
      sh.vertexShader = sh.vertexShader.replace("#include <common>", SOMMET_TETE).replace("#include <begin_vertex>", SOMMET_POS);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", FRAG_TETE)
        .replace("#include <color_fragment>", "#include <color_fragment>\n matiere(diffuseColor.rgb);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + gRug, 0.05, 1.0);")
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float de = dot(dx, r1); vec3 gr = sign(de) * (dFdx(gHaut) * r1 + dFdy(gHaut) * r2) * 0.012; normal = normalize(abs(de) * normal - gr); }");
    };
    s.customProgramCacheKey = () => `atelier-${cube ? "c" : "s"}`;
    m = s;
  }
  mats.set(cle, m);
  return m;
}
const couleurs = new Map<string, THREE.Color>();
const TMP = new THREE.Color();
function couleur(c: string, lum?: number): THREE.Color {
  let v = couleurs.get(c);
  if (!v) couleurs.set(c, (v = new THREE.Color(c)));
  return lum === undefined ? v : TMP.copy(v).multiplyScalar(lum);
}
const Lot: React.FC<{ l: Bt[]; k: Fam; geo: THREE.BufferGeometry }> = ({ l, k, geo }) => {
  const cap = Math.max(32, 2 ** Math.ceil(Math.log2(Math.max(1, l.length))));
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, materiau(k, geo === CUBE), cap);
    m.frustumCulled = false;
    m.castShadow = k !== "lum" && k !== "sans" && k !== "verre" && k !== "encre" && k !== "mouille";
    m.receiveShadow = k !== "lum" && k !== "encre";
    if (k === "verre") m.renderOrder = 30;
    if (k === "mouille") m.renderOrder = -20; // le premier des translucides : les halos passent par-dessus
    return m;
  }, [cap, k, geo]);
  useLayoutEffect(() => {
    for (let i = 0; i < l.length; i++) {
      mesh.setMatrixAt(i, l[i].m);
      mesh.setColorAt(i, couleur(l[i].c, k === "lum" ? (l[i].lum ?? 1.6) : undefined));
    }
    mesh.count = l.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [mesh, l, k]);
  useEffect(() => () => void mesh.dispose(), [mesh]);
  const avant = useMemo(() => {
    if (k === "lum" || k === "verre" || k === "encre" || k === "mouille") return null;
    const m = new THREE.InstancedMesh(geo, prepasse(k, geo === CUBE), 1);
    m.instanceMatrix = mesh.instanceMatrix; // les mêmes positions, partagées
    m.frustumCulled = false;
    m.renderOrder = -50;
    m.userData.horsProfondeur = true;
    return m;
  }, [mesh, k, geo]);
  useLayoutEffect(() => {
    if (avant) avant.count = l.length;
  });
  return avant ? <><primitive object={avant} /><primitive object={mesh} /></> : <primitive object={mesh} />;
};
const Formes: React.FC<{ l: Bt[]; geo: THREE.BufferGeometry }> = ({ l, geo }) => {
  const lots = useMemo(() => {
    const r = new Map<Fam, Bt[]>();
    for (const b of l) (r.get(b.k ?? "mat") ?? r.set(b.k ?? "mat", []).get(b.k ?? "mat")!).push(b);
    return r;
  }, [l]);
  return <>{FAMILLES.map((k) => (lots.has(k) ? <Lot key={k} l={lots.get(k)!} k={k} geo={geo} /> : null))}</>;
};
/** Dessine une liste. */
export const Dessin: React.FC<{ l: ListeO }> = ({ l }) => (
  <>
    <Formes l={l.b} geo={CUBE} />
    {l.c.length > 0 && <Formes l={l.c} geo={CYL} />}
    {l.s.length > 0 && <Formes l={l.s} geo={SPH} />}
    {l.p.length > 0 && <Plaques l={l.p} />}
  </>
);
