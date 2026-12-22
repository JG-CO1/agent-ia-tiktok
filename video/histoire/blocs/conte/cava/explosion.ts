/**
 * « Règle n°20 » (cava) — la coque de porcelaine de Sami vole en éclats : 1 500 morceaux partis de la SURFACE de son corps, simulés une fois pour toutes
 * (pas fixe, hasard semé) : gravité, rebonds sur la table, les chaises, le plan de travail et le sol, murs ; ils se couchent et RESTENT. PUR.
 */
import * as THREE from "three";
import { liste, type ListeO } from "../atelier/dessin";
import { alea, PI, type Sq, type V3 } from "../fleurs/poses";
import { corpsDe } from "../physique/corps";
import { CH_NOE, CH_PERE, CH_SAMI, TABLE, TABLE_S } from "./decors";

export const NB_ECLATS = 1500;
const HZ = 60, DUREE = 3.4, NF = Math.round(HZ * DUREE) + 1, G = 14;
type Bloc = [number, number, number, number, number, number]; // x0 x1 y0 y1 z0 z1
const siege = (c: V3): Bloc => [c[0] - 0.42, c[0] + 0.42, 0, 0.5, c[2] - 0.42, c[2] + 0.42];
const OBST: Bloc[] = [
  [TABLE[0] - TABLE_S[0] / 2, TABLE[0] + TABLE_S[0] / 2, TABLE_S[1] - 0.2, TABLE_S[1], TABLE[2] - TABLE_S[2] / 2, TABLE[2] + TABLE_S[2] / 2],
  siege(CH_SAMI), siege(CH_NOE), siege(CH_PERE), [-4.3, 0.8, 0, 1.48, -4.3, -3.3], [1.2, 2.7, 0, 3.42, -4.3, -3.05],
];
type Sim = { d: Float32Array; e: Float32Array; genre: Uint8Array };
let sim: Sim | undefined;
export function simuler(sq: Sq): Sim {
  if (sim) return sim;
  const boites = Object.values(corpsDe(sq)), poids = boites.map((b) => b.h[0] * b.h[1] + b.h[1] * b.h[2] + b.h[0] * b.h[2]), tot = poids.reduce((a, b) => a + b, 0);
  const d = new Float32Array(NB_ECLATS * NF * 6), e = new Float32Array(NB_ECLATS * 3), genre = new Uint8Array(NB_ECLATS);
  const C: V3 = [sq.torse.elements[12], sq.torse.elements[13] + 0.55, sq.torse.elements[14]];
  for (let i = 0; i < NB_ECLATS; i++) {
    const r = (k: number) => alea(i * 1.37 + k * 911.3);
    let q = r(1) * tot, j = 0;
    while (j < boites.length - 1 && q > poids[j]) q -= poids[j++];
    const b = boites[j], f = Math.floor(r(2) * 3), sg = r(3) < 0.5 ? -1 : 1, l: V3 = [2 * r(4) - 1, 2 * r(5) - 1, 2 * r(6) - 1];
    l[f] = sg;
    let p: V3 = [0, 1, 2].map((k) => b.c[k] + b.ax[0][k] * l[0] * b.h[0] + b.ax[1][k] * l[1] * b.h[1] + b.ax[2][k] * l[2] * b.h[2]) as V3;
    p[1] = Math.max(0.06, p[1]);
    const dir: V3 = [p[0] - C[0] + (r(7) - 0.5) * 0.7, p[1] - C[1] + 0.5 * r(8), p[2] - C[2] + (r(9) - 0.5) * 0.7], n = Math.hypot(...dir) || 1;
    const vit = 1.6 + 7.4 * r(10) ** 1.5, cam = i % 6 === 0 ? 1 : 0; // un éclat sur six file vers nous : il emplit l'écran
    const v: V3 = cam ? [(0.16 + 0.5 * (r(11) - 0.5)) * 9, (0.12 + 0.42 * (r(12) - 0.35)) * 9, (0.75 + 0.5 * r(13)) * 9.5] : [(dir[0] / n) * vit, (dir[1] / n) * vit + 1.7 + 1.6 * r(14), (dir[2] / n) * vit];
    const rot: V3 = [r(15) * 6, r(16) * 6, r(17) * 6], w: V3 = [(r(18) - 0.5) * 22, (r(19) - 0.5) * 16, (r(20) - 0.5) * 22];
    const gros = r(21) < 0.13 ? 1.9 : 1, t0 = (0.05 + 0.115 * r(22)) * gros;
    e.set([t0, 0.02 + 0.012 * r(23), t0 * (0.45 + 0.6 * r(24))], i * 3);
    genre[i] = r(25) < 0.3 ? 1 : r(25) < 0.41 ? 2 : r(25) < 0.55 ? 3 : 0; // 1 or, 2 tissu du sweat, 3 ivoire ombré, 0 blanc
    const mur: Bloc = [-4.6, 4.6, 0, 99, -4.12, 6.7];
    let couche = false;
    for (let k = 0; k < NF; k++) {
      d.set([p[0], p[1], p[2], rot[0], rot[1], rot[2]], (i * NF + k) * 6);
      if (couche) continue;
      for (let s = 0; s < 2; s++) {
        const h = 1 / HZ / 2, av: V3 = [...p];
        v[1] -= G * h;
        p = [p[0] + v[0] * h, p[1] + v[1] * h, p[2] + v[2] * h];
        for (let a = 0; a < 3; a++) rot[a] += w[a] * h;
        for (const a of [0, 2] as const) { const m0 = a ? mur[4] : mur[0], m1 = a ? mur[5] : mur[1]; if (p[a] < m0) { p[a] = m0; v[a] *= -0.35; } else if (p[a] > m1) { p[a] = m1; v[a] *= -0.35; } }
        let sol = 0;
        for (const o of OBST) {
          if (p[0] < o[0] || p[0] > o[1] || p[2] < o[4] || p[2] > o[5] || p[1] > o[3] + 0.012 || p[1] < o[2]) continue;
          if (av[1] >= o[3]) sol = o[3];
          else if (av[1] <= o[2]) { v[1] = -Math.abs(v[1]) * 0.3; p[1] = o[2] - 0.01; }
          else { if (av[0] <= o[0] || av[0] >= o[1]) { v[0] *= -0.35; p[0] = av[0]; } else { v[2] *= -0.35; p[2] = av[2]; } }
        }
        if (p[1] <= sol + 0.014) {
          p[1] = sol + 0.014 + 0.003 * r(26);
          if (Math.abs(v[1]) < 0.9) { couche = true; rot[0] = 0; rot[2] = 0; v[0] = v[2] = 0; break; }
          v[1] = Math.abs(v[1]) * (0.26 + 0.16 * r(27)); v[0] *= 0.55; v[2] *= 0.55;
          for (let a = 0; a < 3; a++) w[a] *= 0.6;
        }
      }
    }
  }
  return (sim = { d, e, genre });
}
const Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3();
const COUL = [["#FFFDF6", "#F6EFE2", "#FFFFFF"], ["#FFC24A", "#FFD47A", "#F2A830"], ["#7A1E32", "#5A1424", "#8E2A3E"], ["#E6D2B8", "#F0C8A4", "#DCC4A4"]];
/** Les éclats à l'instant `s` (temps de simulation). `brille` : éclat de l'or. `sauf` : zone gardée libre (les genoux de Sami) [x, z, rayon]. */
export function eclatsDe(sq: Sq, s: number, brille: number, sauf?: [number, number, number]): ListeO {
  const L = liste();
  if (s <= 0) return L;
  const S = simuler(sq), k = Math.min(NF - 1.001, s * HZ), k0 = Math.floor(k), u = k - k0;
  for (let i = 0; i < NB_ECLATS; i++) {
    const a = (i * NF + k0) * 6, b = a + 6, x = (j: number) => S.d[a + j] + (S.d[b + j] - S.d[a + j]) * u;
    const p: V3 = [x(0), x(1), x(2)];
    if (sauf && p[1] < 0.1 && Math.hypot(p[0] - sauf[0], p[2] - sauf[1]) < sauf[2]) continue;
    const pose = S.d[b + 3] === 0 && S.d[b + 5] === 0, g = S.genre[i];
    EU.set(pose ? 0 : x(3), x(4), pose ? 0 : x(5));
    const m = new THREE.Matrix4().compose(V.set(...p), Q.setFromEuler(EU), SC.set(S.e[i * 3], S.e[i * 3 + 1], S.e[i * 3 + 2]));
    L.b.push({ m, c: COUL[g][i % 3], k: g === 1 ? "lum" : g === 2 ? "tissu" : "lisse", lum: brille * (0.7 + 0.6 * alea(i)), nom: false });
  }
  return L;
}
/** Feuilles de papier soufflées de la table et du frigo : elles s'envolent, planent, se posent. */
export function papiers(L: ListeO, s: number, T: number): void {
  for (let i = 0; i < 13; i++) {
    const r = (k: number) => alea(i * 3.7 + k * 57.1), dep: V3 = i < 8 ? [TABLE[0] - 0.55 + 0.16 * i, TABLE_S[1] + 0.012 + i * 0.004, TABLE[2] - 0.3 + 0.5 * r(1)] : [1.75 + 0.1 * (i - 8), 1.3 + 0.35 * (i - 8), -3.03];
    const k = s <= 0 ? 0 : 1 - Math.exp(-s / 0.55), a: V3 = [dep[0] + (r(2) - 0.35) * 3.4 * k, 0, dep[2] + (r(3) - 0.25) * 3.6 * k];
    const y = s <= 0 ? dep[1] : Math.max(0.03 + i * 0.002, dep[1] + (1.5 + 1.4 * r(4)) * k - 0.95 * s * (0.8 + 0.4 * r(5)));
    const vol = s > 0 && y > 0.06 ? 1 : 0, b = vol * Math.min(1, s / 0.2);
    const rx = i < 8 ? 0 : (PI / 2) * (1 - k);
    const m = new THREE.Matrix4().compose(V.set(a[0] + 0.12 * b * Math.sin(s * 5 + i), y, a[2]), Q.setFromEuler(EU.set(rx + b * 0.9 * Math.sin(s * 4.2 + i), i * 0.8 + s * vol * 1.6, b * 0.8 * Math.cos(s * 3.6 + i * 2))), SC.set(0.36, 0.008, 0.48));
    L.b.push({ m, c: i % 3 ? "#FBF7EC" : "#E8F0F8", k: "papier", nom: false });
    const m2 = m.clone().multiply(new THREE.Matrix4().compose(V.set(0, 0.6, 0.1), Q.identity(), SC.set(0.7, 0.3, 0.05)));
    L.b.push({ m: m2, c: "#9AA4B8", k: "sans", nom: false });
  }
}
export { PI };
