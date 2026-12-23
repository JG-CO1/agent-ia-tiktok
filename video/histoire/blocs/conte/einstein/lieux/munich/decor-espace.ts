/** L'espace imaginaire de l'ouverture : une planète de blocs qui défile sous les pieds d'Albert, des traînées d'étoiles, le rayon qu'il poursuit, la planète minuscule au point bleu, et l'espace qui se replie. PUR. */
import { cut, type Donnees } from "../../../atelier/temps";
import { marche as foulee } from "../../../fleurs/poses";
import { RAYON, rayon } from "../../commun";
import { B, C, PI, alea, k01, mainDe, mel, pt, sp, squelette, tr, tube, type ListeO, type M4, type Pose, type Sq, type V3 } from "./outils";
import { K, deb, type Seg } from "./coupe";

export const ECHE = 0.58;
const CADENCE = 12.4;
/** Hauteur du corps : la course, et un grand bond vers la lumière au mot « voir ». */
export const saut = (d: Donnees, T: number): number => { const t0 = K(d).voir - 0.3, u = (T - t0) / 0.95; return u <= 0 || u >= 1 ? 0 : 0.62 * 4 * u * (1 - u); };
/** La course sur le vide : buste en avant, bras gauche tendu vers la tête du rayon, l'autre qui pompe. `vers` = lacet et tangage de la tête. */
export function course(d: Donnees, T: number, vers: [number, number] = [0, -0.1]): Pose {
  const f = T * CADENCE, j = saut(d, T) / 0.62, q = foulee(f, 1.75), s = Math.sin(T * 9.3), v = 0.05 * Math.sin(T * 12.4);
  return { ...q, y: (q.y ?? 0) + 0.02, torse: 0.3 - 0.12 * j, roulis: 0.05 * Math.sin(f), tete: [vers[0], vers[1] - 0.12, 0.04 * Math.sin(f)], bg: [-1.86 - 0.24 * j + v, -0.06, -0.12 - 0.1 * (1 + s)], bd: [1.0 * Math.sin(f) + 0.25, 0.12, -1.15], jg: [mel(q.jg[0], -0.95, j), 0, mel(q.jg[2] ?? 0, 0.5, j)], jd: [mel(q.jd[0], 0.75, j), 0, mel(q.jd[2] ?? 0, 0.9, j)] };
}
/** Tête du rayon : toujours à un cheveu de ses doigts. */
export function teteRayon(d: Donnees, T: number): V3 { const m = pt(mainDe(squelette([0, saut(d, T), 0], PI / 2, course(d, T), ECHE), "g"), [0, 0, 0]), e = 0.3 + 0.11 * Math.sin(T * 5.2) - 0.1 * (saut(d, T) / 0.62); return [m[0] + e, m[1] + 0.07 + 0.04 * Math.sin(T * 7), m[2]]; }

/** Mèches qui volent en arrière (à dessiner dans `plus`). */
export function cheveux(L: ListeO, sq: Sq, T: number, c = "#2E2420"): void {
  for (let i = 0; i < 9; i++) { const x = -0.34 + 0.085 * i, y = 0.74 + 0.06 * (i % 3) - 0.1 * Math.abs(i - 4) * 0.3, M = tr(sq.tete, [x, y, -0.3], [0.32 * Math.sin(T * 17 + i * 1.3) + 0.12 * (i % 3) - 0.1, 0.22 * (x / 0.34) + 0.1 * Math.sin(T * 13 + i), 0]); B(L, [0, 0, -0.2], [0.1, 0.11, 0.44 + 0.1 * (i % 2)], c, "mat", undefined, M); B(L, [0, 0.03, -0.46], [0.07, 0.07, 0.2], c, "mat", [0.25, 0, 0], M); }
}
/** Le sol du vide : une grande planète en blocs, ronde à l'horizon, qui file sous ses pieds. */
function planete(L: ListeO, T: number): void {
  const P = 2.3, V = 15, dec = (T * V) % P, n0 = Math.floor((T * V) / P);
  for (let i = -13; i < 12; i++) for (let j = -9; j < 5; j++) {
    const x = i * P - dec, z = j * P, k = i + n0, r2 = x * x + z * z, g = 0.5 + 0.28 * Math.sin(k * 0.33 + j * 0.42) + 0.3 * Math.sin(k * 0.17 - j * 0.61 + 2) + 0.12 * (alea(k * 13 + j * 7) - 0.5), terre = g > 0.56, haut = terre ? 0.35 + 1.5 * (g - 0.5) : 0.1;
    const c = !terre ? (g > 0.4 ? "#2F78C8" : (k + j) % 2 ? "#1E4FA0" : "#24599F") : g > 0.86 ? "#E6ECF4" : g > 0.7 ? "#C9A562" : (k + j) % 2 ? "#4C9558" : "#3F8450";
    B(L, [x, -3.35 - r2 / 74 + haut / 2, z], [P - 0.06, 1.0 + haut, P - 0.06], c, terre ? "herbe" : "lisse", [z / 40, 0, -x / 40]);
    if (alea(k * 5 + j * 31) > 0.9) for (let q = 0; q < 3; q++) B(L, [x + q * 0.8 - 0.8, -1.75 - r2 / 74 + 0.16 * (q % 2), z + 0.3 * (q % 2)], [1.0, 0.42, 0.9], "#F4F8FF", "sans");
  }
}
/** Astres lointains : ils dérivent lentement vers l'arrière. */
function astres(L: ListeO, T: number): void {
  const X = (x: number, v: number) => x - v * T;
  const A: V3 = [X(9, 1.5), 7.5, -30]; sp(L, A, [7.4, 7.4, 7.4], "#D88A5A", "mat"); for (let i = 0; i < 26; i++) { const a = (i * PI) / 13 + 0.12 * T, r = 6.1; C(L, [A[0] + Math.cos(a) * r, A[1] + Math.sin(a) * r * 0.24 + Math.cos(a) * 1.3, A[2] + Math.sin(a) * r * 0.9], [1.42, 0.12, 1.42], i % 2 ? "#F0D0A0" : "#C89A72", "mat", [0.2, 0, 0.2]); }
  sp(L, [X(-13, 1.0), 9.5, -36], [4.6, 4.6, 4.6], "#7E92C8", "mat"); sp(L, [X(-12.2, 1.0), 10.4, -34.4], [1.2, 1.2, 1.2], "#5E72A8", "mat"); sp(L, [X(24, 1.8), 13, -38], [3.4, 3.4, 3.4], "#8E6AA8", "mat");
  // nébuleuse : de grands nuages bleu nuit derrière tout
  for (let i = 0; i < 16; i++) { const x = -52 + i * 7 - 0.8 * T, y = 3 + 13 * alea(i * 3) + 5 * Math.sin(i * 0.8); sp(L, [x, y, -58], [17 + 9 * alea(i), 8 + 6 * alea(i * 5), 5], ["#14256A", "#1B2F80", "#2A2470", "#123A78"][i % 4], "lum", [0, 0, 0.3 * Math.sin(i)], null, 0.55); }
}
/** Étoiles : un ciel fixe et des traînées qui filent vers l'arrière. */
function etoilesFilantes(L: ListeO, T: number, force = 1): void {
  for (let i = 0; i < 150; i++) { const x = ((((alea(i * 3) * 120 - T * (2 + 3 * alea(i))) % 120) + 120) % 120) - 60, y = -6 + 40 * alea(i * 7), z = -28 - 26 * alea(i * 11), e = 0.1 + 0.2 * alea(i * 13) ** 2; sp(L, [x, y, z], [e, e, e], i % 6 === 0 ? "#FFE8B8" : i % 4 === 0 ? "#BCD4FF" : "#FFFFFF", "lum", undefined, null, 1.3); }
  for (let i = 0; i < 46 * force; i++) { const v = 34 + 22 * alea(i * 5), l = 2.2 + 3.6 * alea(i * 9), x = ((((alea(i * 17) * 60 - T * v) % 60) + 60) % 60) - 34, y = -1.6 + 9.5 * alea(i * 23), z = -3.4 - 9 * alea(i * 29); tube(L, [x, y, z], [x + l, y, z], 0.035 + 0.03 * alea(i), i % 3 ? "#CFE0FF" : RAYON, "lum", 1.2); }
}
/** Étincelles à chaque pas, éjectées vers l'arrière. */
function etincelles(L: ListeO, d: Donnees, T: number): void {
  const pas = PI / CADENCE, n = Math.floor(T / pas); if (saut(d, T) > 0.12) return;
  for (let i = 0; i < 6; i++) { const t0 = (n - i) * pas, u = T - t0; if (u < 0 || u > 0.55) continue; for (let k = 0; k < 9; k++) { const g = (n - i) * 13 + k, vx = -3 - 5 * alea(g), vy = 1.2 + 3.2 * alea(g * 3), vz = 2.6 * (alea(g * 7) - 0.5), e = 0.075 * (1 - u / 0.55); B(L, [0.1 + vx * u, 0.06 + vy * u - 5 * u * u, vz * u], [e, e, e], k % 3 ? RAYON : "#FFFFFF", "lum", [g, T * 9, g], null, 1.7); } }
}
/** Le rayon sous ses pieds : il arrive du fond, passe sous lui et se redresse juste devant sa main. */
function rail(L: ListeO, d: Donnees, T: number, s: Seg): void {
  const t = teteRayon(d, T), o = 0.05 * Math.sin(T * 6), bas = -0.075;
  rayon(L, T, [-34, -2.6 + 3 * Math.sin(T * 0.7), -9], t, 1, { ep: s === "MUN-06" ? 0.08 : 0.1, n: 52, vagues: 0.0, courbe: [[-18, -1.2 + Math.sin(T * 1.1), -4], [-7, bas - 0.15, -0.7], [-2.2, bas, 0], [0.35, bas, -0.02], [mel(0.35, t[0], 0.72), mel(bas, t[1], 0.28) - 0.05 + o, t[2] * 0.7]] });
}
/** Planète minuscule et son point bleu qui pulse. */
const MINI = { c: [0.1, -1.98, 0.0] as V3, r: 1.62 };
function planeteMinuscule(L: ListeO, T: number, k: number): void {
  const R = MINI.r, M = tr(null, MINI.c, [0.15, 0, -T * 0.9]); sp(L, [0, 0, 0], [2 * R, 2 * R, 2 * R], "#2A66B8", "lisse", undefined, M);
  for (let i = 0; i < 30; i++) { const y = 1 - (2 * (i + 0.5)) / 30, q = Math.sqrt(1 - y * y), a = i * 2.399, N = tr(M, [Math.cos(a) * q * R, y * R, Math.sin(a) * q * R], [0, -a, 0]), Q = tr(N, [0, 0, 0], [0, 0, Math.asin(y)]); const c = i % 5 === 0 ? "#EAF0F8" : i % 5 === 1 ? "#C9A562" : i % 2 ? "#4C9558" : "#3F8450"; if (i % 3 !== 2) B(L, [0, 0, 0], [0.16, 0.46 + 0.24 * alea(i), 0.44 + 0.3 * alea(i * 3)], c, "herbe", undefined, Q); if (i % 7 === 3) B(L, [0.3, 0, 0], [0.14, 0.3, 0.56], "#F4F8FF", "sans", undefined, Q); }
  // le point bleu : toujours du côté de la caméra, posé sur la surface
  const D = tr(null, MINI.c, [0, 0.62, 0]), P = tr(D, [0, R * 0.42, R * 0.97], [-0.42, 0, 0]), p = 0.5 + 0.5 * Math.sin(T * 7);
  for (let i = 0; i < 2; i++) { const u = ((T * 1.1 + i * 0.5) % 1), r = (0.3 + 0.95 * u) * k; for (let j = 0; j < 26; j++) { const a = (j * PI) / 13; B(L, [Math.cos(a) * r, Math.sin(a) * r, 0.09], [0.12 * r + 0.02, 0.05 * (1 - u) + 0.008, 0.02], "#7EC0FF", "lum", [0, 0, a + PI / 2], P, 1.4 * (1 - u)); } }
  C(L, [0, 0, 0.09], [0.56 * k, 0.05, 0.56 * k], "#FFFFFF", "lum", [PI / 2, 0, 0], P, 1.1); C(L, [0, 0, 0.12], [(0.4 + 0.05 * p) * k, 0.06, (0.4 + 0.05 * p) * k], "#1E7BFF", "lum", [PI / 2, 0, 0], P, 1.5);
}
export function espaceMobile(L: ListeO, d: Donnees, T: number, s: Seg): void {
  etoilesFilantes(L, T, s === "MUN-07" ? 0.6 : 1); astres(L, T); rail(L, d, T, s); etincelles(L, d, T);
  if (s === "MUN-06") planeteMinuscule(L, T, k01(T, K(d).telephone - 0.75, K(d).telephone - 0.35)); else planete(L, T);
}
/** L'espace qui se replie : un paravent d'étoiles, en accordéon, tiré d'un coup vers la gauche. `k` 0 = tendu (il cache le salon), 1 = replié. */
export function paravent(L: ListeO, T: number, k: number): void {
  if (k > 0.995) return; const N = 14, l = 0.92, a = 1.5 * k, w = l * Math.cos(a); let x = -5.4 - 2.6 * k * k; const M0: M4 = tr(null, [0, 0, -1.75]);
  for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1, M = tr(M0, [x + w / 2, 2.3, 0], [0, s * a, 0]); B(L, [0, 0, 0], [l + 0.02, 4.9, 0.06], i % 2 ? "#0B1440" : "#0E1A52", "mat", undefined, M); for (let j = 0; j < 10; j++) { const e = 0.035 + 0.05 * alea(i * 11 + j) ** 2; sp(L, [(alea(i * 7 + j * 3) - 0.5) * l * 0.9, (alea(i * 5 + j * 13) - 0.5) * 4.6, 0.05], [e, e, e], j % 4 ? "#FFFFFF" : "#FFE8B8", "lum", undefined, M, 1.4 + 0.3 * Math.sin(T * 9 + j)); } x += w; }
}
/** Instant où l'espace se replie. */
export const repli = (d: Donnees): number => deb(d, "MUN-08") + 0.34;
export { cut };
