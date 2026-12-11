/**
 * « Dans ce cinéma, l'écran garde un spectateur » (projection) — squelette en blocs et poses (repris du monde « bakoutoubo », mêmes proportions). Fichier PUR (maths seulement) : utilisé par l'histoire, les plans (visée des têtes) et le dessin.
 * Mêmes proportions que l'avatar du dépôt (≈ 3 u de haut, bassin à 0,95) ; +z = devant le personnage, +x = sa gauche.
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import * as THREE from "three";

export type V3 = [number, number, number];
export type Mb = [number, number?, number?];
export type Pose = { y?: number; torse?: number; roulis?: number; tete?: [number, number, number?]; bg: Mb; bd: Mb; jg: Mb; jd: Mb };
export const HANCHE = 0.95;
export const PI = Math.PI;
export type M4 = THREE.Matrix4;

const E = new THREE.Euler();
const Q = new THREE.Quaternion();
const V = new THREE.Vector3();
const S = new THREE.Vector3();
/** Matrice fille : M × T(p) × R(r) × S(s). */
export function tr(M: M4 | null, p: V3, r?: V3, s?: V3 | number, ordre: THREE.EulerOrder = "XYZ"): M4 {
  const e = typeof s === "number" ? [s, s, s] : (s ?? [1, 1, 1]);
  const m = new THREE.Matrix4().compose(V.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(r?.[0] ?? 0, r?.[1] ?? 0, r?.[2] ?? 0, ordre)), S.set(e[0], e[1], e[2]));
  return M ? m.premultiply(M) : m;
}
export const pt = (M: M4, p: V3): V3 => {
  const v = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(M);
  return [v.x, v.y, v.z];
};

export type Sq = { racine: M4; bassin: M4; torse: M4; tete: M4; brasG: M4; coudeG: M4; brasD: M4; coudeD: M4; jambeG: M4; genouG: M4; jambeD: M4; genouD: M4 };
/** Squelette d'un personnage posé en `p` (pieds), tourné de `ry`, basculé de `rx` autour des pieds (> 0 : vers l'avant). */
export function squelette(p: V3, ry: number, pose: Pose, ech = 1, rx = 0): Sq {
  const racine = tr(null, p, [rx, ry, 0], ech, "YXZ");
  const bassin = tr(racine, [0, HANCHE + (pose.y ?? 0), 0]);
  const torse = tr(bassin, [0, 0, 0], [pose.torse ?? 0, 0, pose.roulis ?? 0]);
  const t = pose.tete ?? [0, 0, 0];
  const tete = tr(torse, [0, 1.0, 0], [t[1], t[0], t[2] ?? 0], 1, "YXZ");
  const bras = (c: 1 | -1, m: Mb) => {
    const a = tr(torse, [c * 0.68, 0.9, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [a, tr(a, [0, -0.4, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const jambe = (c: 1 | -1, m: Mb) => {
    const a = tr(bassin, [c * 0.23, 0, 0], [m[0], 0, c * (m[1] ?? 0)]);
    return [a, tr(a, [0, -0.475, 0], [m[2] ?? 0, 0, 0])] as const;
  };
  const [brasG, coudeG] = bras(1, pose.bg);
  const [brasD, coudeD] = bras(-1, pose.bd);
  const [jambeG, genouG] = jambe(1, pose.jg);
  const [jambeD, genouD] = jambe(-1, pose.jd);
  return { racine, bassin, torse, tete, brasG, coudeG, brasD, coudeD, jambeG, genouG, jambeD, genouD };
}
/** Centre de la tête (monde). */
export const centreTete = (p: V3, ry: number, pose: Pose, ech = 1, rx = 0): V3 => pt(squelette(p, ry, pose, ech, rx).tete, [0, 0.4, 0]);

// ------------------------------------------------------------------ Maths
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mel = (a: number, b: number, k: number) => a + (b - a) * k;
export const lisse = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
/** 0 → 1 entre a et b (lissé). */
export const k01 = (T: number, a: number, b: number) => lisse((T - a) / Math.max(1e-4, b - a));
/** Fenêtre : monte de a à b, tient, redescend de c à d. */
export const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
/** Rebond amorti après un instant t0 (sursaut) : 1 au départ, oscille et s'éteint en ~0,5 s. */
export const sursaut = (T: number, t0: number, f = 14, tau = 0.14) => (T < t0 ? 0 : Math.exp(-(T - t0) / tau) * Math.cos((T - t0) * f));
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mm = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
export function mixP(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  const ta = a.tete ?? [0, 0, 0];
  const tb = b.tete ?? [0, 0, 0];
  return { y: mel(a.y ?? 0, b.y ?? 0, k), torse: mel(a.torse ?? 0, b.torse ?? 0, k), roulis: mel(a.roulis ?? 0, b.roulis ?? 0, k), tete: [mel(ta[0], tb[0], k), mel(ta[1], tb[1], k), mel(ta[2] ?? 0, tb[2] ?? 0, k)], bg: mm(a.bg, b.bg, k), bd: mm(a.bd, b.bd, k), jg: mm(a.jg, b.jg, k), jd: mm(a.jd, b.jd, k) };
}
export const mixM = mm;

// ------------------------------------------------------------------ Poses
/** Debout, bras le long du corps, respiration légère. */
export function debout(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.7 + g) * 0.03;
  return { bg: [r, 0.06, -0.05], bd: [-r, 0.06, -0.05], jg: [0], jd: [0], tete: [0, 0, 0] };
}
/** Marche / course (`amp` 1 = marche, 1.6 = course). */
export function marche(phase: number, amp = 1): Pose {
  const s = Math.sin(phase);
  const a = 0.6 * amp;
  return {
    y: Math.abs(Math.cos(phase)) * 0.06 * amp - 0.02,
    torse: 0.05 * amp * amp,
    tete: [0, 0, 0],
    jg: [-s * a, 0, Math.max(0, -Math.cos(phase)) * 0.6 * amp],
    jd: [s * a, 0, Math.max(0, Math.cos(phase)) * 0.6 * amp],
    bg: [s * a * 0.9, 0.05, -0.25 * amp],
    bd: [-s * a * 0.9, 0.05, -0.25 * amp],
  };
}
/** Hauteur d'assise des sièges du monde (pieds presque au sol). */
export const SIEGE = 0.3;
/** Hauteur du bassin d'un personnage assis sur une assise à `h`. */
export const assisY = (h: number) => h + 0.23 - HANCHE;
/** Assis (assise à `h` au-dessus du sol), mains sur les cuisses. */
export function assis(T: number, h = SIEGE, g = 0): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.015;
  return { y: assisY(h), torse: 0.03, tete: [0, 0, 0], jg: [-1.5, 0.02, 1.45], jd: [-1.5, 0.02, 1.45], bg: [-0.55 + r, 0.06, -0.85], bd: [-0.55 - r, 0.06, -0.85] };
}
/** Bras : gestes courants. */
export const G = {
  leve: (r = 0): Mb => [-3.0 + r, -0.08, -0.05],
  pointe: (r = 0): Mb => [-1.5 + r, -0.05, -0.05],
  quoi: (r = 0): Mb => [-0.75 + r, 0.5, -1.1],
  hanche: (): Mb => [0.25, 0.55, -1.5],
  tete: (r = 0): Mb => [-2.45 + r, -0.3, -2.1],
  bouche: (): Mb => [-1.55, -0.55, -2.15],
  tend: (r = 0): Mb => [-1.25 + r, -0.1, -0.35],
  croise: (): Mb => [-0.9, -0.55, -1.7],
  clap: (k: number): Mb => [-1.35, -0.5 + 0.28 * k, -0.9],
  oreille: (): Mb => [-2.3, 0.25, -2.35],
  poing: (r = 0): Mb => [0.35 + r, 0.4, -0.5],
  victoire: (r = 0): Mb => [-2.85 + r, 0.45, -0.2],
};
/** Pompes : `k` 0 = bras tendus, 1 = au sol. Renvoie la bascule du corps et la pose. */
export function pompe(k: number): { rx: number; pose: Pose } {
  const rx = mel(1.06, 1.34, k);
  const dos = mel(0, 0.85, k);
  return { rx, pose: { torse: 0, tete: [0, -0.75, 0], jg: [0, 0.02, 0], jd: [0, 0.02, 0], bg: [-rx + dos, 0.12, -dos * 1.5], bd: [-rx + dos, 0.12, -dos * 1.5] } };
}

// ------------------------------------------------------------------ Poses propres au cinéma
/** Paume en avant, bras tendu à hauteur d'épaule (contre l'écran). */
export const paume = (r = 0): Mb => [-1.45 + r, -0.12, -0.15];
/** Main levée, paume vers l'avant, coude plié (le père arrête le faisceau). */
export const leveMain = (r = 0): Mb => [-2.6 + r, -0.15, -0.55];
/** Avant-bras devant les yeux (ébloui par le faisceau). */
export const ebloui = (): Mb => [-2.2, -0.45, -1.95];
/** Main sur la rampe / bras qui pompe en courant. */
export function course(phase: number): Pose {
  const p = marche(phase, 1.55);
  p.torse = 0.2;
  return p;
}
/** Debout immobile, accablé : épaules basses, tête un peu penchée. */
export function accable(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.torse = 0.08;
  p.tete = [0, 0.18, 0];
  p.bg = [0.05, 0.04, -0.15];
  p.bd = [0.05, 0.04, -0.15];
  return p;
}
