/**
 * « Règle n°22 » (fenetre) — LA PIERRE SCULPTÉE : volumes de la statue taillés par champs de distance (visage, cheveux, mains, pieds) ou par profils drapés
 * (robe, corsage, châle, manches). Chaque géométrie porte sa position de REPOS (`aP`, `aN`) : le grain, les fissures et la mousse restent collés à la pierre
 * quand la robe bouge ; `aC` = creux (plis, sourcils, lèvres), plus sombres et plus moussus. Tout est déterministe.
 */
import * as THREE from "three";
import { alea, borne, lisse, mel, type V3 } from "../fleurs/poses";
import { OEIL, R_OEIL, type RigS } from "./rig";

const PI = Math.PI;
type Sdf = (x: number, y: number, z: number) => number;
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const elli = (x: number, y: number, z: number, c: V3, r: V3) => { const X = (x - c[0]) / r[0], Y = (y - c[1]) / r[1], Z = (z - c[2]) / r[2], k0 = Math.hypot(X, Y, Z), k1 = Math.hypot(X / r[0], Y / r[1], Z / r[2]); return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
const boule = (x: number, y: number, z: number, c: V3, r: number) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
/** Tige de `a` à `b`, rayon ra → rb. */
const tige = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb = ra) => { const X = b[0] - a[0], Y = b[1] - a[1], Z = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = borne((px * X + py * Y + pz * Z) / (X * X + Y * Y + Z * Z)); return Math.hypot(px - X * h, py - Y * h, pz - Z * h) - mel(ra, rb, h); };
const boite = (x: number, y: number, z: number, c: V3, h: V3, r: number) => { const X = Math.abs(x - c[0]) - h[0] + r, Y = Math.abs(y - c[1]) - h[1] + r, Z = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; };

/** Géométrie en grille (nu + 1) × (nv + 1) ; `repos` facultatif ; normales lissées, couture refermée si `ferme`. */
export function grille(nu: number, nv: number, pos: Float32Array, cav: Float32Array, ferme: boolean, repos?: { p: Float32Array; n: Float32Array }, g?: THREE.BufferGeometry): THREE.BufferGeometry {
  const w = nu + 1, N = w * (nv + 1);
  const nor = normales(nu, nv, pos, ferme);
  if (g) {
    (g.getAttribute("position") as THREE.BufferAttribute).copyArray(pos).needsUpdate = true;
    (g.getAttribute("normal") as THREE.BufferAttribute).copyArray(nor).needsUpdate = true;
    (g.getAttribute("aC") as THREE.BufferAttribute).copyArray(cav).needsUpdate = true;
    return g;
  }
  const ix: number[] = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + w; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const G = new THREE.BufferGeometry();
  G.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
  G.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nor), 3));
  G.setAttribute("aP", new THREE.BufferAttribute(repos ? repos.p : new Float32Array(pos), 3));
  G.setAttribute("aN", new THREE.BufferAttribute(repos ? repos.n : new Float32Array(nor), 3));
  G.setAttribute("aC", new THREE.BufferAttribute(new Float32Array(cav), 1));
  G.setIndex(N > 65535 ? new THREE.Uint32BufferAttribute(ix, 1) : new THREE.Uint16BufferAttribute(ix, 1));
  return G;
}
function normales(nu: number, nv: number, p: Float32Array, ferme: boolean): Float32Array {
  const w = nu + 1, r = new Float32Array(p.length);
  const at = (i: number, j: number) => { const I = ferme ? ((i % nu) + nu) % nu : borne(i, 0, nu); return (borne(j, 0, nv) * w + I) * 3; };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = at(i + 1, j), b = at(i - 1, j), c = at(i, j + 1), d = at(i, j - 1);
    const ux = p[a] - p[b], uy = p[a + 1] - p[b + 1], uz = p[a + 2] - p[b + 2], vx = p[c] - p[d], vy = p[c + 1] - p[d + 1], vz = p[c + 2] - p[d + 2];
    const x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux, l = Math.hypot(x, y, z) || 1, k = (j * w + i) * 3;
    r[k] = x / l; r[k + 1] = y / l; r[k + 2] = z / l;
  }
  return r;
}
/** Volume étoilé autour de `o`, taillé dans un champ de distance ; densité augmentée devant (`front`). */
export function taille(f: Sdf, o: V3, nu: number, nv: number, rmax: number, front = 0, creux = 9): THREE.BufferGeometry {
  const w = nu + 1, R = new Float32Array(w * (nv + 1)), P = new Float32Array(R.length * 3), C = new Float32Array(R.length);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = (i / nu) * 2 - 1, a = PI * (front ? u * (1 - front + front * u * u) : u), b = PI * borne(j / nv, 0.0005, 0.9995);
    const dx = Math.sin(b) * Math.sin(a), dy = Math.cos(b), dz = Math.sin(b) * Math.cos(a);
    let lo = 0.02, hi = rmax;
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (f(o[0] + dx * m, o[1] + dy * m, o[2] + dz * m) < 0) lo = m; else hi = m; }
    const q = j * w + i;
    R[q] = hi; P[q * 3] = o[0] + dx * hi; P[q * 3 + 1] = o[1] + dy * hi; P[q * 3 + 2] = o[2] + dz * hi;
  }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    let s = 0, n = 0;
    for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [-2, 2], [2, -2]]) { const I = (((i + a) % nu) + nu) % nu, J = j + b; if (J < 0 || J > nv) continue; s += R[J * w + I]; n++; }
    C[j * w + i] = borne((s / n - R[j * w + i]) * creux);
  }
  return grille(nu, nv, P, C, true);
}

// ------------------------------------------------------------------ La tête
/** Épaisseur de cheveux 0..1 en un point du crâne : tirés vers l'arrière depuis la ligne du front. */
const chevelure = (x: number, y: number, z: number) => { const h = (x / 0.98) ** 2 + ((y + 0.3) / 1.3) ** 2, devant = lisse(borne((z - 0.05) / 0.35)); return mel(1, lisse(borne((h - 0.98) / 0.13)), devant) * lisse(borne((y + 1.02) / 0.3)); };
function visage(sou: number, mou: number): Sdf {
  const mc: V3[] = [[mel(0.36, 0.2, mou) + 0.09 * sou, -0.79 + 0.14 * sou - 0.01 * mou, 1.1 + 0.1 * mou - 0.05 * sou], [0.17, -0.765 + 0.025 * sou, 1.235 + 0.1 * mou], [0, -0.785 + 0.005 * sou, 1.27 + 0.11 * mou]];
  return (X, y, z) => {
    const x = Math.abs(X);
    let d = elli(x, y, z, [0, 0.25, -0.1], [1.2, 1.38, 1.36]);
    d = smin(d, elli(x, y, z, [0, -0.6, 0.2], [0.93, 0.98, 0.98]), 0.35);
    d = smin(d, boule(x, y, z, [0, -1.3, 0.86], 0.27), 0.3); // menton
    d = smin(d, boule(x, y, z, [0.6, -0.42 + 0.05 * sou, 0.7], 0.46 + 0.035 * sou), 0.3); // joues
    d = smin(d, elli(x, y, z, [0, -0.78, 0.96], [0.5, 0.34, 0.28]), 0.2);
    d = smin(d, tige(x, y, z, [0.2, 0.53, 1.13], [0.9, 0.5, 0.84], 0.11, 0.08), 0.2); // arcade
    d = smax(d, -elli(x, y, z, [OEIL[0], OEIL[1], 1.46], [0.56, 0.34, 0.42]), 0.16); // orbite
    d = smin(d, tige(x, y, z, [0, 0.46, 1.12], [0, -0.26, 1.42], 0.1, 0.15), 0.12); // nez
    d = smin(d, boule(x, y, z, [0, -0.3, 1.44], 0.155), 0.08);
    d = smin(d, boule(x, y, z, [0.15, -0.34, 1.3], 0.115), 0.07);
    // lèvres : deux bourrelets et la fente
    const sup = Math.min(tige(x, y, z, [mc[0][0], mc[0][1] + 0.012, mc[0][2]], [0.12, mc[1][1] + 0.075, mc[1][2] + 0.01], 0.03, 0.075), tige(x, y, z, [0.12, mc[1][1] + 0.075, mc[1][2] + 0.01], [0, mc[2][1] + 0.066, mc[2][2] + 0.005], 0.075, 0.066));
    const inf = tige(x, y, z, [mc[0][0] * 0.86, mc[0][1] - 0.02, mc[0][2] + 0.02], [0, mc[2][1] - 0.095, mc[2][2] - 0.005], 0.03, 0.098);
    d = smin(d, sup, 0.05); d = smin(d, inf, 0.05);
    const fente = Math.min(tige(x, y, z, [mc[0][0] + 0.03, mc[0][1] + 0.012 * sou, mc[0][2] + 0.03], mc[1].map((v, i) => v + (i === 2 ? 0.075 : 0)) as V3, 0.017, 0.024), tige(x, y, z, mc[1].map((v, i) => v + (i === 2 ? 0.075 : 0)) as V3, mc[2].map((v, i) => v + (i === 2 ? 0.08 : 0)) as V3, 0.024, 0.026));
    d = smax(d, -fente, 0.03);
    // cheveux : mèches tirées du front vers le chignon, raie au milieu, bandeau
    const k = chevelure(X, y, z);
    if (k > 0) {
      const ph = Math.atan2(X, y - 0.05), on = Math.abs(Math.sin(ph * 11 + 0.55 * Math.sin(z * 3.1 + 2 * Math.abs(ph)) + 0.8)), raie = Math.exp(-((X / 0.06) ** 2)) * (y > 0 ? 1 : 0);
      const q = z - 0.34 + 0.34 * (y - 0.2), ruban = Math.exp(-((q / 0.085) ** 4)) * lisse(borne((y + 0.45) / 0.2));
      d -= k * (0.17 + 0.075 * on ** 0.7 * (1 - ruban) - 0.07 * raie * (1 - ruban) + 0.1 * ruban);
    }
    return d;
  };
}
const caches = new Map<string, THREE.BufferGeometry>();
const memo = (c: string, f: () => THREE.BufferGeometry) => { let g = caches.get(c); if (!g) caches.set(c, (g = f())); return g; };
export const geoTete = (sourire = 0, moue = 0) => { const s = Math.round(borne(sourire) * 5) / 5, m = Math.round(borne(moue) * 4) / 4; return memo(`tete-${s}-${m}`, () => taille(visage(s, m), [0, -0.05, 0.12], 190, 150, 2.3, 0.5, 9)); };
export const geoChignon = () => memo("chignon", () => taille((x, y, z) => { const a = Math.atan2(x, y), r = Math.hypot(x, y); return elli(x, y, z, [0, 0, 0], [0.68, 0.64, 0.5]) - 0.06 * Math.abs(Math.sin(a * 2.5 + r * 7)) ** 0.7; }, [0, 0, 0], 70, 44, 1.2, 0, 14));
/** Globe de l'œil : UV projetées de face (la texture d'iris y est peinte à plat). */
export const geoOeil = () => memo("oeil", () => { const g = new THREE.SphereGeometry(R_OEIL, 48, 36), p = g.getAttribute("position"), u = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / (2 * R_OEIL), p.getZ(i) > 0 ? 0.5 + p.getY(i) / (2 * R_OEIL) : 0.02); return g; });
/** Paupières (haut, bas) : coques sphériques dont le bord se ferme. `c` = côté. */
const NS = 40, NR = 12;
export function geoPaupiere(haut: boolean, ferme: number, grand: number, sou: number, c: 1 | -1, g?: THREE.BufferGeometry): THREE.BufferGeometry {
  const P = new Float32Array((NS + 1) * (NR + 1) * 3), C = new Float32Array((NS + 1) * (NR + 1));
  const e0 = haut ? mel(0.5 + 0.22 * grand, -0.3, ferme) : mel(-0.42 - 0.12 * grand + 0.14 * sou, -0.33, ferme);
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NS; i++) {
    const s = (i / NS) * 2 - 1, k = j / NR, az = s * 1.12, arc = Math.max(0, 1 - s * s) ** 0.72, tilt = 0.09 * s * c - 0.03;
    const bord = e0 * arc + tilt, loin = haut ? 1.2 : -1.12, el = mel(bord, loin, Math.max(0, (j - 2) / (NR - 2)) ** 1.15) + (j < 2 ? (haut ? 0.02 : -0.02) * j : 0.0);
    const pli = haut ? Math.exp(-(((k - 0.5) / 0.09) ** 2)) : 0, r = R_OEIL * (j === 0 ? 0.985 : j === 1 ? 1.075 : 1.135 - 0.05 * k - 0.05 * pli - (k > 0.85 ? 0.35 * (k - 0.85) : 0)) * (1 - 0.05 * Math.abs(s) ** 6);
    const q = j * (NS + 1) + i;
    P[q * 3] = r * Math.cos(el) * Math.sin(az); P[q * 3 + 1] = r * Math.sin(el); P[q * 3 + 2] = r * Math.cos(el) * Math.cos(az);
    C[q] = j === 0 ? 0.9 : j === 1 ? 0.25 : 0.7 * pli;
  }
  if (!haut) { // même sens de parcours que la paupière du haut : normales vers l'extérieur
    for (let j = 0; j <= NR; j++) for (let i = 0; i < (NS + 1) / 2; i++) { const a = j * (NS + 1) + i, b = j * (NS + 1) + NS - i; for (let m = 0; m < 3; m++) { const t = P[a * 3 + m]; P[a * 3 + m] = P[b * 3 + m]; P[b * 3 + m] = t; } const t = C[a]; C[a] = C[b]; C[b] = t; }
  }
  return grille(NS, NR, P, C, false, undefined, g);
}

// ------------------------------------------------------------------ Mains, pieds, membres
export const PHAL: Array<{ x: number; y: number; l: [number, number, number]; r: number; ec: number }> = [{ x: 0.36, y: -0.98, l: [0.45, 0.33, 0.27], r: 0.152, ec: 0.1 }, { x: 0.12, y: -1.03, l: [0.5, 0.37, 0.29], r: 0.157, ec: 0.02 }, { x: -0.12, y: -1.01, l: [0.46, 0.34, 0.28], r: 0.15, ec: -0.05 }, { x: -0.35, y: -0.92, l: [0.36, 0.26, 0.22], r: 0.13, ec: -0.13 }];
export const geoPaume = () => memo("paume", () => taille((x, y, z) => { let d = boite(x, y, z, [0, -0.55, 0], [0.5, 0.52, 0.17], 0.15); d = smin(d, tige(x, y, z, [0.1, -0.02, 0], [0.42, -0.5, 0.1], 0.2, 0.17), 0.12); d = smin(d, elli(x, y, z, [0, 0.02, 0], [0.33, 0.3, 0.25]), 0.2); d = smin(d, elli(x, y, z, [-0.26, -0.42, 0.13], [0.18, 0.38, 0.12]), 0.1); return smax(d, -tige(x, y, z, [-0.4, -0.72, 0.24], [0.3, -0.62, 0.24], 0.035), 0.06); }, [0, -0.45, 0], 64, 48, 1.2, 0, 12));
/** Phalange : du joint (0) vers −y, arrondie, un peu renflée aux articulations ; `bout` : dernière, avec l'ongle gravé au dos (−z). */
export const geoPhalange = (l: number, r: number, bout: boolean) => memo(`ph-${l}-${r}-${bout}`, () => taille((x, y, z) => { let d = tige(x, y, z, [0, 0, 0], [0, -l, 0], r, r * (bout ? 0.84 : 0.95)); d = smin(d, boule(x, y, z, [0, 0, 0], r * 1.06), 0.05); if (bout) { const b = boite(x, y, z, [0, -l + 0.02, -r * 0.92], [r * 0.55, 0.14, 0.03], 0.025); d = Math.min(smax(d, -(Math.abs(b) - 0.008), 0.012), d + 0.02); } return d; }, [0, -l / 2, 0], 30, 30, l + r * 1.4, 0, 16));
export const geoPied = () => memo("pied", () => taille((x, y, z) => { let d = elli(x, y, z, [0, 0.28, -0.42], [0.5, 0.42, 0.66]); d = smin(d, elli(x, y, z, [0.04, 0.2, 0.62], [0.62, 0.3, 0.95]), 0.3); d = smin(d, tige(x, y, z, [0, 0.4, -0.42], [0, 1.5, -0.46], 0.34, 0.36), 0.25); for (let i = 0; i < 5; i++) d = smin(d, elli(x, y, z, [0.42 - i * 0.215, 0.16, 1.5 - 0.1 * i - 0.02 * i * i], [0.15 - 0.012 * i, 0.16 - 0.012 * i, 0.26]), 0.05); return smax(d, -y, 0.06); }, [0, 0.42, 0.1], 84, 60, 2.2, 0.2, 10));
/** Avant-bras nu, du coude (0) au poignet (−l). */
export const geoAvant = (l: number) => memo(`av-${l}`, () => taille((x, y, z) => { let d = tige(x, y, z, [0, 0, 0], [0, -l * 0.4, 0], 0.4, 0.42); d = smin(d, tige(x, y, z, [0, -l * 0.4, 0], [0, -l, 0], 0.4, 0.25), 0.1); return smin(d, tige(x, y, z, [0, -l + 0.16, 0], [0, -l + 0.1, 0], 0.3, 0.3), 0.04); }, [0, -l / 2, 0], 40, 56, l, 0, 8));
/** Manche drapée : de l'épaule au coude, évasée, plis en spirale ; ouverte en bas (retour intérieur). */
export const geoManche = (l: number) => memo(`man-${l}`, () => {
  const nu = 60, nv = 26, P = new Float32Array((nu + 1) * (nv + 1) * 3), C = new Float32Array((nu + 1) * (nv + 1));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = Math.min(1, j / (nv - 3)), a = (i / nu) * 2 * PI, dedans = j > nv - 3 ? (j - nv + 3) / 3 : 0, bas = l * 1.12 + 0.34 * (0.5 - 0.5 * Math.cos(a)); // plus longue derrière
    const f = Math.abs(Math.sin(a * 4 + v * 2.6)), r = (mel(0.62, 0.8, v ** 1.4) - 0.1 * (0.35 + 0.65 * v) * (1 - f) ** 1.4) * (j === 0 ? 0.3 : j === 1 ? 0.8 : 1) * (1 - 0.32 * dedans), q = j * (nu + 1) + i;
    P[q * 3] = r * Math.sin(a); P[q * 3 + 1] = (j === 0 ? 0.52 : j === 1 ? 0.4 : mel(0.22, -bas, v)) + 0.25 * dedans; P[q * 3 + 2] = r * Math.cos(a); C[q] = borne((1 - f) ** 1.4 * 0.9 * (0.4 + v) + dedans);
  }
  return grille(nu, nv, P, C, true);
});

// ------------------------------------------------------------------ Le buste
const courbe = (pts: Array<[number, number]>, y: number) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < y) i++; const [a, b] = [pts[i - 1], pts[i]]; return mel(a[1], b[1], lisse(borne((y - a[0]) / (b[0] - a[0])))); };
export const geoCorsage = () => memo("corsage", () => {
  const nu = 90, nv = 56, P = new Float32Array((nu + 1) * (nv + 1) * 3), C = new Float32Array((nu + 1) * (nv + 1));
  const X: Array<[number, number]> = [[-0.4, 1.38], [0.4, 1.3], [1.15, 1.06], [2.1, 1.3], [2.9, 1.5], [3.35, 1.42], [3.7, 0.86], [3.95, 0.58], [4.95, 0.5]], Z: Array<[number, number]> = [[-0.4, 1.12], [0.4, 1.02], [1.15, 0.82], [2.1, 1.0], [2.9, 0.98], [3.35, 0.82], [3.7, 0.66], [3.95, 0.57], [4.95, 0.5]];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const y = mel(-0.4, 4.95, j / nv), a = (i / nu) * 2 * PI, s = Math.sin(a), c = Math.cos(a), tissu = y < 3.6 ? 1 : 0;
    // drapé : plis en V de l'épaule vers la ceinture, resserrés à la taille
    const f = Math.abs(Math.sin(y > 1.15 ? 6.5 * Math.abs(s) * (1 + 0.25 * (y - 1.15)) + 2.6 * (y - 1.15) : a * 7)), am = 0.075 * tissu * (1 - Math.exp(-(((y - 1.15) / 0.25) ** 2)));
    const bu = c > 0 ? 0.2 * Math.exp(-(((Math.abs(s) - 0.42) / 0.3) ** 2) - ((y - 2.25) / 0.5) ** 2) : 0, r = -am * (1 - f) ** 1.3, q = j * (nu + 1) + i;
    const ce = Math.exp(-(((y - 1.15) / 0.16) ** 4)) * 0.09;
    P[q * 3] = (courbe(X, y) + r + ce) * s; P[q * 3 + 1] = y; P[q * 3 + 2] = (courbe(Z, y) + r + bu + ce) * c; C[q] = borne((1 - f) ** 1.3 * 0.9 * (am / 0.075));
  }
  for (let j = 0; j <= nv; j++) for (let i = 0; i < (nu + 1) / 2; i++) echange(P, C, j * (nu + 1) + i, j * (nu + 1) + nu - i); // y croissant : on inverse le tour
  return grille(nu, nv, P, C, true);
});
function echange(P: Float32Array, C: Float32Array, a: number, b: number) { for (let m = 0; m < 3; m++) { const t = P[a * 3 + m]; P[a * 3 + m] = P[b * 3 + m]; P[b * 3 + m] = t; } const t = C[a]; C[a] = C[b]; C[b] = t; }
/** Châle : couvre les épaules, plis concentriques, pointe devant et derrière. */
export const geoChale = () => memo("chale", () => {
  const nu = 110, nv = 26, P = new Float32Array((nu + 1) * (nv + 1) * 3), C = new Float32Array((nu + 1) * (nv + 1));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const v = j / nv, a = (i / nu) * 2 * PI, s = Math.sin(a), c = Math.cos(a), dv = j > nv - 3 ? (j - nv + 3) / 3 : 0, u = Math.min(1, j / (nv - 3));
    const pointe = Math.max(0, Math.abs(c) - 0.35) ** 1.2 * 1.15, f = Math.abs(Math.sin(u * 10 + 0.7 * Math.cos(2 * a) + 0.35 * Math.sin(5 * a)));
    const x = (mel(0.62, 2.02, Math.sin((u * PI) / 2) ** 0.95) - 0.06 * (1 - f)) * (1 - 0.12 * dv), z = (mel(0.6, 1.3, Math.sin((u * PI) / 2) ** 0.9) + 0.06 * u * (c > 0 ? 1 : 0) - 0.06 * (1 - f)) * (1 - 0.12 * dv), y = 3.98 - 0.06 * u - 1.05 * u ** 2.3 - pointe * u ** 1.7 + 0.12 * dv, q = j * (nu + 1) + i;
    P[q * 3] = x * s; P[q * 3 + 1] = y; P[q * 3 + 2] = z * c; C[q] = borne((1 - f) ** 1.5 + dv);
  }
  return grille(nu, nv, P, C, true);
});

// ------------------------------------------------------------------ La robe : elle suit les genoux et les pieds
const NA = 144, NY = 44;
let reposRobe: { p: Float32Array; n: Float32Array } | undefined;
export function geoRobe(r: RigS, T: number, g?: THREE.BufferGeometry): THREE.BufferGeometry {
  const P = new Float32Array((NA + 1) * (NY + 1) * 3), C = new Float32Array((NA + 1) * (NY + 1));
  const Hx = r.pose.b?.[0] ?? 0, Hy = 7.0 + (r.pose.b?.[1] ?? 0), Hz = r.pose.b?.[2] ?? 0, J = [r.jg, r.jd], S = [r.pose.pg ?? [0.62, 0, 0], r.pose.pd ?? [-0.62, 0, 0]] as V3[];
  const mx = (S[0][0] + S[1][0]) / 2, mz = (S[0][2] + S[1][2]) / 2, le = r.pose.lean ?? 0;
  if (!reposRobe) reposRobe = { p: new Float32Array(P.length), n: new Float32Array(P.length) };
  for (let i = 0; i <= NA; i++) {
    const a = (i / NA) * 2 * PI, s = Math.sin(a), c = Math.cos(a);
    // l'ourlet se soulève au-dessus du pied en l'air
    let hem = 0.5 + 0.05 * Math.sin(a * 5);
    for (const q of S) { const dx = q[0] - mx, dz = q[2] - mz, l = Math.hypot(dx, dz) || 1; hem += Math.max(0, (dx * s + dz * c) / l) ** 2 * q[1] * 0.72 * Math.min(1, l); }
    const ph = 9 * a + 0.9 * Math.sin(2 * a + 1) + 0.5 * Math.sin(5 * a);
    for (let j = 0; j <= NY; j++) {
      const v = borne((j - 2) / (NY - 2)), y = j === 0 ? 1.5 : j === 1 ? hem + 0.12 : mel(hem, Hy + 0.32, v), w = borne((y - 0.4) / (Hy - 0.1)), k = j < 2 ? 0 : w;
      const cx = mel(mx, Hx, lisse(k) * 0.45 + 0.55 * k), cz = mel(mz, Hz + 0.32 * Math.sin(le) * 0, lisse(k) * 0.45 + 0.55 * k);
      const bx = mel(1.95, 1.34, Math.min(1, k / 0.86)) + 0.1 * Math.exp(-(((k - 0.86) / 0.1) ** 2)), bz = mel(1.8, 1.08, Math.min(1, k / 0.86)) + 0.06 * Math.exp(-(((k - 0.86) / 0.1) ** 2));
      let R = 1 / Math.hypot(s / bx, c / bz);
      for (const [h, m, e] of J) { // les jambes poussent l'étoffe
        const o = y > m[1] ? borne((y - m[1]) / Math.max(0.3, h[1] - m[1])) : 0, u = y > m[1] ? 0 : borne((m[1] - y) / Math.max(0.3, m[1] - e[1]));
        const lx = y > m[1] ? mel(m[0], h[0], o) : mel(m[0], e[0], u), lz = (y > m[1] ? mel(m[2], h[2], o) : mel(m[2], e[2] + 0.35 * u, u)) , pr = (lx - cx) * s + (lz - cz) * c + mel(0.66, 0.74, o) + 0.12 * u;
        R = -smin(-R, -pr, 0.55);
      }
      const am = mel(0.36, 0.05, k ** 0.7) * (j < 2 ? 0.8 : 1), f = Math.abs(Math.sin(ph + 0.25 * Math.sin(3 * k) + 0.05 * Math.sin(T * 1.7 + a * 3) * (1 - k))), f2 = Math.abs(Math.sin(2.1 * ph + 1.3)), cr = (1 - f) ** 1.35;
      R -= am * cr + am * 0.25 * (1 - f2) ** 2 - am * 0.3;
      if (j === 0) R *= 0.05; if (j === 1) R *= 0.86;
      const q = j * (NA + 1) + i;
      P[q * 3] = cx + R * s; P[q * 3 + 1] = y; P[q * 3 + 2] = cz + R * c; C[q] = j < 2 ? 1 : borne(cr * 1.05);
      if (!g) { reposRobe.p[q * 3] = 1.6 * s; reposRobe.p[q * 3 + 1] = (j / NY) * 7; reposRobe.p[q * 3 + 2] = 1.6 * c; reposRobe.n[q * 3] = s; reposRobe.n[q * 3 + 2] = c; }
    }
  }
  for (let j = 0; j <= NY; j++) for (let i = 0; i < (NA + 1) / 2; i++) echange(P, C, j * (NA + 1) + i, j * (NA + 1) + NA - i);
  if (!g) for (let j = 0; j <= NY; j++) for (let i = 0; i < (NA + 1) / 2; i++) { const a = j * (NA + 1) + i, b = j * (NA + 1) + NA - i; for (const t of [reposRobe.p, reposRobe.n]) for (let m = 0; m < 3; m++) { const x = t[a * 3 + m]; t[a * 3 + m] = t[b * 3 + m]; t[b * 3 + m] = x; } }
  return grille(NA, NY, P, C, true, g ? undefined : reposRobe, g);
}

// ------------------------------------------------------------------ Textures (données : R = ton, V = fissures, B = mousse) et iris
const texs = new Map<string, THREE.CanvasTexture>();
function toile(cle: string, w: number, h: number, f: (c: CanvasRenderingContext2D) => void, donnees = false): THREE.CanvasTexture {
  let t = texs.get(cle);
  if (!t) { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; f(cv.getContext("2d")!); t = new THREE.CanvasTexture(cv); t.colorSpace = donnees ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = donnees ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; texs.set(cle, t); }
  return t;
}
export const texPierre = () => toile("pierre", 1024, 1024, (c) => {
  const im = c.createImageData(1024, 1024), W = 1024;
  const h2 = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const br = (x: number, y: number, f: number, s: number) => { const X = (x / W) * f, Y = (y / W) * f, i = Math.floor(X), j = Math.floor(Y), u = lisse(X - i), v = lisse(Y - j), m = (a: number, b: number) => h2(((a % f) + f) % f, ((b % f) + f) % f, s); return mel(mel(m(i, j), m(i + 1, j), u), mel(m(i, j + 1), m(i + 1, j + 1), u), v); };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4, g = 0.3 * br(x, y, 5, 1) + 0.22 * br(x, y, 13, 2) + 0.2 * br(x, y, 37, 3) + 0.16 * br(x, y, 128, 4) + 0.12 * h2(x, y, 5), pores = br(x, y, 90, 6) > 0.86 ? 0.22 : 0;
    im.data[k] = 255 * borne(0.12 + 0.86 * g - pores); im.data[k + 1] = 0; im.data[k + 2] = 255 * borne((0.5 * br(x, y, 6, 7) + 0.3 * br(x, y, 17, 8) + 0.2 * br(x, y, 70, 9) - 0.3) * 1.9); im.data[k + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  // fissures : lignes brisées qui se ramifient (canal vert), répétées aux bords
  c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
  const trait = (P: Array<[number, number]>, l: number, v: number) => { for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, W], [0, -W]]) { c.strokeStyle = `rgb(0,${v},0)`; c.lineWidth = l; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x + ox, y + oy) : c.moveTo(x + ox, y + oy))); c.stroke(); } };
  const fend = (x: number, y: number, a: number, n: number, l: number, g: number) => {
    const P: Array<[number, number]> = [[x, y]];
    for (let i = 0; i < n; i++) { a += (alea(g + i * 3) - 0.5) * 1.1; x += Math.cos(a) * (14 + 26 * alea(g + i)); y += Math.sin(a) * (14 + 26 * alea(g + i)); P.push([x, y]); if (l > 1.4 && alea(g + i * 7) > 0.72) fend(x, y, a + (alea(g + i) > 0.5 ? 0.9 : -0.9), 3 + Math.floor(5 * alea(g + i * 5)), l * 0.6, g + 50 + i); }
    trait(P, l * 2.6, 60); trait(P, l, 195);
  };
  for (let k = 0; k < 7; k++) fend(alea(k * 9 + 1) * W, alea(k * 9 + 2) * W, alea(k * 5) * 6.28, 8 + Math.floor(9 * alea(k * 3)), 3.4, 100 + k * 77);
}, true);
/** Iris d'ambre gravé dans une sclère de pierre claire, vu de face. */
export const texIris = () => toile("iris", 1024, 1024, (c) => {
  const W = 1024, m = W / 2, R = W * 0.262;
  c.fillStyle = "#DCE1DA"; c.fillRect(0, 0, W, W);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${alea(i) > 0.5 ? "255,255,250" : "120,132,128"},${0.05 + 0.1 * alea(i * 3)})`; c.beginPath(); c.arc(alea(i * 5) * W, alea(i * 7) * W, 2 + 9 * alea(i * 9), 0, 7); c.fill(); }
  for (let i = 0; i < 16; i++) { const a = alea(i * 3) * 6.28, r0 = W * (0.34 + 0.1 * alea(i)); c.strokeStyle = "rgba(96,112,110,0.42)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(m + Math.cos(a) * W * 0.5, m + Math.sin(a) * W * 0.5); c.quadraticCurveTo(m + Math.cos(a + 0.12) * W * 0.42, m + Math.sin(a + 0.12) * W * 0.42, m + Math.cos(a + 0.05) * r0, m + Math.sin(a + 0.05) * r0); c.stroke(); }
  let g = c.createRadialGradient(m, m, R * 0.95, m, m, R * 1.32); g.addColorStop(0, "rgba(30,40,46,0.75)"); g.addColorStop(1, "rgba(30,40,46,0)"); c.fillStyle = g; c.beginPath(); c.arc(m, m, R * 1.32, 0, 7); c.fill();
  g = c.createRadialGradient(m, m, R * 0.3, m, m, R); g.addColorStop(0, "#FFD27A"); g.addColorStop(0.45, "#F0A238"); g.addColorStop(0.8, "#B8651C"); g.addColorStop(1, "#4A2A14"); c.fillStyle = g; c.beginPath(); c.arc(m, m, R, 0, 7); c.fill();
  for (let i = 0; i < 150; i++) { const a = (i / 150) * 6.2832 + 0.05 * alea(i), r0 = R * (0.42 + 0.1 * alea(i * 3)), r1 = R * (0.72 + 0.24 * alea(i * 5)); c.strokeStyle = i % 3 ? "rgba(92,44,12,0.42)" : "rgba(255,232,160,0.5)"; c.lineWidth = 1.6 + 3 * alea(i * 7); c.beginPath(); c.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0); c.lineTo(m + Math.cos(a + 0.03) * r1, m + Math.sin(a + 0.03) * r1); c.stroke(); }
  c.strokeStyle = "#1A1210"; c.lineWidth = 15; c.beginPath(); c.arc(m, m, R, 0, 7); c.stroke();
  g = c.createRadialGradient(m, m, R * 0.3, m, m, R * 0.46); g.addColorStop(0, "#07080C"); g.addColorStop(0.8, "#07080C"); g.addColorStop(1, "rgba(7,8,12,0)"); c.fillStyle = g; c.beginPath(); c.arc(m, m, R * 0.48, 0, 7); c.fill();
});
