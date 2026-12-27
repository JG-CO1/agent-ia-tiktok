/**
 * SOUPLE — ESSAI DE COMBAT : Maël contre Iris, sur le toit, sous la pluie. PUR, fonction de t (secondes de la vidéo).
 *   corpsA(t)   le temps des corps : il s'arrête un instant à chaque impact, et s'étire une seule fois, sur le dernier coup
 *   sortieA(T)  l'inverse (le son s'y cale)
 *   camera(t)   le plan en cours ; mine(qui, T) le visage ; effets(t, cam) l'eau, les éclats, les chocs
 */
import * as THREE from "three";
import donnees from "../../../../public/mouvement/essai-souple.json";
import { bx, cy, liste, sp, type ListeO } from "../atelier/dessin";
import type { Eclairage, Lampe } from "../atelier/Scene";
import { PI, alea, borne, k01, mel, tr, type V3 } from "../fleurs/poses";
import { add, anneau, etoile, gravats, lignes, rayons, sub } from "../niveau99/combat";
import { ORANGE_PRENOM, etincelles, lueur, prenom, type Cam3 } from "../prenom/neon";
import { pluie } from "../prenom/rue";
import { CITERNE, RC, citerne, compte, linge, lumiereToit } from "../prenom/toit";
import { J, lire, point, qc, qv, type Coup, type Creux, type NomOs, type Pose } from "./squelette";
import type { Mine } from "./visage";

export const FILM = lire(donnees as never), COUPS = FILM.coups as Coup[], KO = 14.32, T0 = 0.16, T1 = 18.7, CUVE = 15.02;
const CIEL = "#35E6FF", FEU = "#FFB050", TONS = ["#5E78D6", "#43579E", "#8EA2E6"], TOUCHES = COUPS.filter((c) => c.touche);
export const P = (qui: string, T: number, o: NomOs, p?: V3): V3 => point(FILM.pose(qui, T), o, p);
/** Le bout du membre qui frappe. */
export const bout = (qui: string, m: string, T: number): V3 => { const g = m.endsWith("G"), s = g ? 1 : -1; return m.startsWith("poing") ? P(qui, T, g ? "mainG" : "mainD", [s * 0.83, 1.5, -0.01]) : P(qui, T, g ? "piedG" : "piedD", [s * 0.1, 0.05, 0.1]); };

// ------------------------------------------------------------------ l'eau : des gouttes rondes qui s'étirent dans leur vitesse, jamais des cubes
const AXE = new THREE.Vector3(1, 0, 0);
function goutte(L: ListeO, p: V3, v: V3, e: number, k = 1): void { const l = Math.hypot(...v), q = new THREE.Quaternion().setFromUnitVectors(AXE, l > 1e-4 ? new THREE.Vector3(v[0] / l, v[1] / l, v[2] / l) : AXE), x = Math.min(5, 1 + 0.3 * l); L.s.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(e * x, e, e)), c: "#D9F0FF", k: "lum", lum: Math.round(8 * 0.9 * k) / 8, nom: false } as ListeO["s"][number]); }
/** Une gerbe : `n` gouttes lancées en couronne depuis le sol. */
function eclabousse(L: ListeO, c: V3, u: number, n: number, v: number, g: number, dir: V3 = [0, 0, 0]): void { if (u <= 0 || u > 0.75) return; for (let i = 0; i < n; i++) { const a = 2 * PI * alea(g + i * 3), r = v * (0.25 + 0.6 * alea(g + i * 7)), w: V3 = [r * Math.cos(a) + dir[0], v * (0.45 + 0.75 * alea(g + i * 5)) + dir[1], r * Math.sin(a) + dir[2]], y = c[1] + w[1] * u - 5 * u * u; if (y < 0.01) continue; goutte(L, [c[0] + w[0] * u, y, c[2] + w[2] * u], [w[0], w[1] - 10 * u, w[2]], 0.011 + 0.017 * alea(g + i * 11)); } }
/** L'eau du toit repoussée par le souffle d'un coup : une couronne basse de gouttes qui court au sol. */
function onde(L: ListeO, u: number, c: V3, R0: number, D: number, h0: number, g: number): void { if (u <= 0 || u > D) return; const k = u / D, R = R0 * (1 - (1 - k) ** 2.2); for (let i = 0; i < 90; i++) { const a = (i / 90) * 2 * PI + 0.05 * alea(g + i), h = h0 * (1 - k) * (0.2 + 1.1 * alea(g + i * 3)), r = R * (0.93 + 0.12 * alea(g + i * 5)); goutte(L, [c[0] + r * Math.cos(a), 0.015 + h, c[2] + r * Math.sin(a)], [3.4 * Math.cos(a) * (1 - k), 1.6 * (0.5 - k), 3.4 * Math.sin(a) * (1 - k)], (0.012 + 0.018 * alea(g + i * 7)) * (1 - 0.6 * k)); } }

// ------------------------------------------------------------------ le temps
const GEL = (c: Coup): number => (c.T === KO ? 0.5 : c.force >= 2 ? 0.15 : c.force >= 1.3 ? 0.085 : c.force >= 1 ? 0.06 : 0.03);
/** L'image se tient PILE sur le contact : elle ralentit sur les derniers centimètres du poing et repart quand la tête part. */
const TC = (c: Coup): number => Math.round(c.T * FILM.fps) / FILM.fps, LG = (c: Coup): number => (c.T === KO ? 0.01 : 0.003 + 0.0015 * c.force);
const vitesse = (T: number): number => {
  for (const c of TOUCHES) { const L = LG(c); if (T >= TC(c) - L && T < TC(c)) return L / GEL(c); }
  if (T > KO - 0.3 && T < KO) return mel(1, 0.2, k01(T, KO - 0.3, KO - 0.18)); if (T >= KO && T < KO + 0.5) return mel(0.25, 1, k01(T, KO, KO + 0.36)); if (T > 12.95 && T < 13.4) return 0.62; if (T > 3.55 && T < 4.3) return 1.25; if (T > 15.35 && T < 17.3) return 1.45; return 1;
};
const PAS = 1 / 1920, TAB: number[] = [0]; for (let T = T0; T < T1; T += PAS) TAB.push(TAB[TAB.length - 1] + PAS / vitesse(T + PAS / 2));
export const DUREE = TAB[TAB.length - 1];
export const corpsA = (t: number): number => { let a = 0, b = TAB.length - 1; const x = borne(t, 0, DUREE); while (b - a > 1) { const m = (a + b) >> 1; if (TAB[m] <= x) a = m; else b = m; } return T0 + PAS * (a + (x - TAB[a]) / Math.max(1e-9, TAB[b] - TAB[a])); };
export const sortieA = (T: number): number => TAB[Math.round(borne(T - T0, 0, T1 - T0) / PAS)] ?? DUREE;
/** Tous les impacts, dans le temps de la vidéo : [instant, coup]. */
export const CHOCS: Array<[number, Coup]> = TOUCHES.map((c) => [sortieA(TC(c) - LG(c)), c]);

// ------------------------------------------------------------------ ce que le corps encaisse
export function creux(qui: string, t: number, T: number): Creux[] {
  const r: Creux[] = []; for (const [t0, c] of CHOCS) { if (c.sur !== qui || c.ou === "garde") continue; const u = t - t0; if (u < -0.01 || u > 0.9) continue; const tete = c.ou === "face" || c.ou === "menton", o: NomOs = tete ? "tete" : "dos2", a = FILM.pose(qui, c.T), b = FILM.pose(qui, T), lo = qv(qc(a.q[J[o]]), sub(c.p, a.p[J[o]])), ul = qv(qc(a.q[J[o]]), c.u), g = GEL(c), am = (tete ? 0.05 : 0.065) * (0.6 + 0.4 * c.force) * (u < 0 ? 0 : u < g ? 0.75 + 0.25 * (u / g) : Math.exp(-(u - g) * 11) * Math.cos((u - g) * 34)); r.push({ p: add(b.p[J[o]], qv(b.q[J[o]], lo)), u: qv(b.q[J[o]], ul), r: tete ? 0.115 : 0.15, a: am }); } return r;
}
export const tremble = (qui: string, t: number): V3 => { for (const [t0, c] of CHOCS) { const u = t - t0, g = GEL(c); if (u >= 0 && u < g && (c.sur === qui || c.force > 1.9)) { const n = Math.floor(u * 60), a = (c.sur === qui ? 0.01 : 0.004) * c.force * (1 - u / g); return [a * (n % 2 ? 1 : -1), a * 0.4 * ((n >> 1) % 2 ? 1 : -1), 0]; } } return [0, 0, 0]; };
export const blanc = (qui: string, t: number): number => { for (const [t0, c] of CHOCS) if (c.sur === qui && c.force >= 1.3 && t >= t0 - 0.002 && t < t0 + 0.03) return 0; return 0; };
export const etire = (t: number): number => { for (const [t0, c] of CHOCS) if (t >= t0 && t < t0 + GEL(c)) return 0.12; return 1; };
export function mine(qui: string, T: number, t: number): Mine {
  const recus = TOUCHES.filter((c) => c.sur === qui && c.ou !== "garde"), der = recus.filter((c) => T >= TC(c) - LG(c)).pop(), marques = borne(recus.filter((c) => T > c.T).reduce((s, c) => s + c.force, 0) / 7), sien = COUPS.find((c) => c.qui === qui && T > c.T - 0.2 && T < c.T + 0.1), souffle = 0.5 + 0.5 * Math.sin(t * 5.2 + (qui === "mael" ? 0 : 1.7));
  const cl = (Math.floor(t * 60) + (qui === "mael" ? 0 : 47)) % 190, clin = cl < 7 ? Math.abs(cl - 3) / 4 : 1, b = { marques, regard: [0, 0] as [number, number] };
  if (qui === "iris" && T >= KO - 0.01) return T < 17.3 ? { ...b, oeil: 0, sourcil: -0.6, bouche: T < KO + 0.3 ? "cri" : "o", ouv: T < KO + 0.3 ? 1 : 0.4 } : { ...b, oeil: 0.62 * k01(T, 17.35, 17.6) * clin, sourcil: 0.1, bouche: T > 17.9 ? "coin" : "ferme", regard: [0, 0.4] };
  if (der && T - der.T < 0.34) { const f = der.force; return { ...b, oeil: 0, oeil2: f > 1.4 ? 0 : 0.35, sourcil: -0.75, bouche: f >= 1.4 ? "cri" : "grimace", ouv: 0.9 }; }
  if (sien) { const k = k01(T, sien.T - 0.2, sien.T - 0.03); return { ...b, oeil: mel(0.75, 1.05, k), sourcil: 1, bouche: sien.force >= 1.3 ? "cri" : "dents", ouv: 0.35 + 0.65 * k, ombre: sien.force >= 2 ? 0.35 : 0, pupille: sien.force >= 2 ? 0.72 : 1 }; }
  if (T > 10.7 && T < 12.05) { const r = k01(T, 11.72, 11.9); return { ...b, oeil: mel(0.58, 0.95, r) * clin, sourcil: mel(0.25, 1, r), bouche: r > 0.5 ? "dents" : "o", ouv: 0.35 + 0.5 * souffle }; }
  if (qui === "mael" && T > KO + 0.5) return T < 17.4 ? { ...b, oeil: 0.72 * clin, sourcil: 0.3, bouche: "o", ouv: 0.3 + 0.5 * souffle } : { ...b, oeil: 0.8 * clin, sourcil: 0, bouche: "coin" };
  if (der && T - der.T < 0.8) return { ...b, oeil: 0.62, sourcil: 0.55, bouche: "dents", ouv: 0.7 };
  return { ...b, oeil: 0.86 * clin, sourcil: 0.85, bouche: qui === "iris" && T < 5 ? "ferme" : "dents", ouv: 0.7 };
}
export const feu = (qui: string, T: number, t: number): number => { let k = qui === "mael" ? 0.25 + 0.5 * k01(T, 5, 10) : 0.5; for (const [t0, c] of CHOCS) if (c.qui === qui && t >= t0) k += 0.7 * Math.exp(-(t - t0) * 5); if (qui === "mael" && T > 13.7) k = mel(k, 1.7, k01(T, 13.7, KO - 0.1)) * (T > KO + 0.4 ? mel(1, 0.4, k01(T, KO + 0.4, KO + 1.4)) : 1); return k; };

// ------------------------------------------------------------------ la caméra
const moy = (f: (T: number) => V3, T: number, l = 0.14): V3 => { let r: V3 = [0, 0, 0]; for (let i = -3; i <= 3; i++) r = add(r, f(borne(T + (i * l) / 3, T0, T1)), 1 / 7); return r; };
const M = (T: number, l?: number): V3 => moy((x) => P("mael", x, "bassin"), T, l), I = (T: number, l?: number): V3 => moy((x) => P("iris", x, "bassin"), T, l), MI = (T: number, l?: number): V3 => { const a = M(T, l), b = I(T, l); return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]; };
const ecart = (T: number): number => Math.abs(M(T, 0.3)[0] - I(T, 0.3)[0]);
type Plan = { a: number; b: number; /** gros plan : le fond se floute, pas de prénom */ gros?: true; noms?: true; c: (T: number, k: number) => Cam3 };
const vue = (c: V3, az: number, d: number, y: number, h: number, fov = 32): Cam3 => ({ pos: [c[0] + d * Math.sin(az), y, c[2] + d * Math.cos(az)], look: [c[0], h, c[2]], fov });
export const PLANS: Plan[] = [
  { a: T0, b: 1.16, c: (T, k) => vue(MI(T, 0.25), mel(-0.62, -0.42, k), mel(4.7, 4.3, k), 0.75, 1.06, 34) },
  { a: 1.16, b: 2.62, c: (T, k) => vue(add(MI(T, 0.3), [0.15 * k, 0, 0]), mel(0.52, 0.3, k), mel(4.4, 4.9, k), 1.2, 1.04, 33) },
  { a: 2.62, b: 3.72, c: (T, k) => vue(add(MI(T, 0.3), [0.2, 0, 0]), mel(0.02, -0.16, k), mel(4.8, 5.6, k), 0.55, 1.1, 35) },
  { a: 3.72, b: 4.62, c: (T, k) => { const m = M(T, 0.3); return { pos: [m[0] - 3.1 + 0.3 * k, 0.8, m[2] + 2.75 - 0.2 * k], look: [m[0] - 0.05, 1.14, m[2]], fov: 35 }; } },
  { a: 4.62, b: 5.58, noms: true, c: (T, k) => { const m = M(T, 0.2), x = MI(T, 0.3); return vue([mel(m[0] - 0.7, x[0], k), 0, 0], 0.18, mel(4.8, 5.1, k), 0.8, 1.2, 34); } },
  { a: 5.58, b: 7.2, c: (T, k) => vue(MI(T, 0.3), mel(-0.72, -0.3, k), mel(4.5, 4.4, k), 1.1, 1.04, 33) },
  { a: 7.2, b: 8.28, c: (T, k) => vue(add(MI(T, 0.3), [-0.15 * k, 0, 0]), mel(0.42, 0.24, k), mel(4.4, 5.2, k), 0.5, mel(1.05, 1.2, k), 35) },
  { a: 8.28, b: 10.24, c: (T, k) => vue(MI(T, 0.45), mel(0.55, -0.08, 1 - (1 - k) ** 2), mel(4.7, 4.4, k), mel(1.25, 1.0, k), 1.04, 33) },
  { a: 10.24, b: 10.39, gros: true, c: (T, k) => { const a = P("mael", 10.32, "tete", [0, 1.8, 0]), b = P("iris", 10.32, "tete", [0, 1.8, 0]); return { pos: [(a[0] + b[0]) / 2 - 0.1 + 0.05 * k, 1.28, 2.15 - 0.1 * k], look: [(a[0] + b[0]) / 2, 1.56, (a[2] + b[2]) / 2], fov: 39 }; } },
  { a: 10.39, b: 10.98, c: (T, k) => vue(MI(T, 0.45), 0, mel(4.7, 5.9, 1 - (1 - k) ** 2), 0.95, 1.1, 33) },
  { a: 10.98, b: 11.72, noms: true, c: (T, k) => { const m = M(T, 0.4), i = I(T, 0.4); return { pos: [i[0] - 1.75, 1.5, i[2] + 1.35 - 0.1 * k], look: [m[0] - 0.7, 1.12, m[2]], fov: 33 - 1.5 * k }; } },
  { a: 11.72, b: 12.22, c: (T, k) => { const i = I(T, 0.4); return { pos: [i[0] + 2.35 - 0.3 * k, 1.05, i[2] + 1.5], look: [i[0] + 0.16, 1.18, i[2]], fov: 33 }; } },
  { a: 12.22, b: 13.52, c: (T, k) => { const x = MI(T, 0.45); return { pos: [x[0] * 0.6 + 0.45, 0.32, 5.4 - 0.7 * k], look: [x[0] * 0.8 + 0.05, 1.18, 0], fov: 37 }; } },
  { a: 13.52, b: 13.94, c: (T, k) => { const m = M(T, 0.3), i = I(T, 0.3); return vue([(m[0] + i[0]) / 2, 0, (m[2] + i[2]) / 2], mel(-0.3, -0.12, k), mel(4.7, 4.3, k), 0.8, 1.06, 33); } },
  { a: 13.94, b: KO - 0.16, gros: true, c: (T, k) => { const h = moy((x) => P("mael", x, "tete", [0, 1.8, 0]), T, 0.1); return { pos: [h[0] + 1.0 - 0.1 * k, 1.5, h[2] + 1.75 - 0.12 * k], look: [h[0] + 0.1, h[1] - 0.18, h[2]], fov: 36 }; } },
  { a: KO - 0.16, b: KO + 0.05, gros: true, c: (T, k) => { const c = COUPS[COUPS.length - 1].p; return { pos: [c[0] - 0.8 + 0.06 * k, 1.44, 2.12 - 0.14 * k], look: [c[0] - 0.05, 1.5, 0], fov: 37 }; } },
  { a: KO + 0.05, b: 14.98, c: (T, k) => { const i = I(T, 0.12); return { pos: [i[0] - 1.7, 0.85, 5.6], look: [i[0] - 0.35, mel(1.3, 1.75, k), 0], fov: 36 }; } },
  { a: 14.98, b: 16.3, c: (T, k) => ({ pos: [mel(4.4, 4.1, k), 1.25, mel(6.6, 7.0, k)], look: [mel(7.9, 7.2, k), 1.4, -0.3], fov: 36 }) },
  { a: 16.3, b: 17.35, c: (T, k) => { const m = M(T, 0.4); return { pos: [m[0] + 3.3 - 0.4 * k, 0.62, m[2] + 2.1 - 0.25 * k], look: [m[0] + 0.12, 1.1, m[2]], fov: 34 }; } },
  { a: 17.35, b: T1, c: (T, k) => ({ pos: [mel(5.35, 5.6, k), mel(0.5, 0.6, k), mel(2.75, 2.5, k)], look: [mel(8.05, 8.0, k), mel(0.42, 0.52, k), 0.3], fov: 33 }) },
];
export const planA = (T: number): number => Math.max(0, PLANS.findIndex((p) => T < p.b) < 0 ? PLANS.length - 1 : PLANS.findIndex((p) => T < p.b));
/** La caméra encaisse : poussée dans le sens du coup puis retour amorti. Jamais au hasard : une secousse image par image fait clignoter les néons. */
const recul = (u: number, d: V3, a: number): V3 => { const k = a * Math.exp(-7 * u) * Math.sin(2 * PI * 4.5 * u) * 1.35; return [d[0] * k, (d[1] * 0.5 - 0.35) * k, 0]; };
export function camera(t: number): Cam3 {
  const T = corpsA(t), n = planA(T), p = PLANS[n], ta = sortieA(p.a), k = borne((t - ta) / Math.max(0.01, sortieA(p.b) - ta)), c = p.c(T, k); void ecart; let s: V3 = [0, 0, 0], z = 0;
  for (const [t0, q] of CHOCS) { const u = t - t0; if (u < 0 || u > 0.6 || t0 < ta - 0.02) continue; const f = q.force; s = add(s, recul(u, q.u, 0.03 + 0.022 * f)); z = Math.max(z, 0.03 * Math.min(2, f) * Math.exp(-u * 9)); } const uc = t - sortieA(CUVE); if (uc > 0 && uc < 0.6) s = add(s, recul(uc, [1, -0.5, 0], 0.16));
  const w: V3 = [0.012 * Math.sin(t * 2.1), 0.01 * Math.sin(t * 2.9 + 1), 0]; return { pos: add(add(c.pos, s), w), look: add(add(c.look, s, 0.6), w, 0.4), fov: c.fov * (1 - Math.min(0.1, z)) };
}

// ------------------------------------------------------------------ l'eau, les éclats, les chocs
const pieds = ["piedG", "piedD"] as const;
export function effets(t: number, cam: Cam3): ListeO {
  const L = liste(), T = corpsA(t), n = planA(T);
  linge(L, T, Math.max(0, ...CHOCS.map(([t0, c]) => (t > t0 && t < t0 + 0.9 ? (c.force / 3) * Math.exp(-(t - t0) * 4) : 0)))); compte(L, 1);
  const uc = T - CUVE; citerne(L, -1, T, uc > 0 && uc < 0.7 ? 1.6 * (1 - uc / 0.7) : 0, k01(uc, 0, 0.05)); if (T > 14.6 && T < CUVE) void 0;
  // les ombres : petite ombre, grande force ; elles sont presque à égalité
  for (const [q, r, c] of [["mael", 0.36, "#FF8A2A"], ["iris", 0.32, CIEL]] as const) { const b = P(q, T, "bassin"), h = borne(1.25 - 0.35 * Math.max(0, b[1] - 0.95), 0.4, 1.1), al2 = b[1] < 0.5 ? 1.5 : 1; cy(L, [b[0], 0.022, b[2]], [2 * r * h * al2 + 0.07, 0.004, 1.5 * r * h + 0.07], c, "lum", undefined, null, 1.3, false); cy(L, [b[0], 0.027, b[2]], [2 * r * h * al2, 0.004, 1.5 * r * h], "#03040C", "lum", undefined, null, 1, false); }
  // les prénoms, hors des gros plans
  if (PLANS[n].noms) for (const [q, txt, c] of [["mael", "MAËL", ORANGE_PRENOM], ["iris", "IRIS", CIEL]] as const) { const h = P(q, T, "tete", [0, 2.02, 0]), ko = q === "iris" && T > KO; prenom(L, [h[0], h[1] + (ko ? 0.34 : 0.34), h[2]], txt, T, cam, { c, taille: 0.17, etat: ko && T < 17.4 ? (j) => ({ k: alea(Math.floor(t * 16) * 7 + j * 13) > 0.5 ? 0.9 : 0.1 }) : undefined }); }
  pluie(L, T * 1.0 + 40, cam, { n: 620, l: T > KO - 0.2 && T < KO + 0.1 ? 0.2 : 0.8, k: 0.9, vent: [-0.14, 0, 0.05], v: 24 });
  // l'eau du sol : chaque pas qui claque ou qui glisse
  for (const q of ["mael", "iris"] as const) for (const o of pieds) for (let k = 0; k < 9; k++) { const s = Math.floor(T / 0.045 - k) * 0.045; if (s < T0 + 0.05 || (q === "iris" && s > KO)) continue; const a = P(q, s, o), b = P(q, s - 0.045, o), v = Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.045, y = (b[1] - a[1]) / 0.045; if (a[1] > 0.16 || (v < 1.7 && y < 1.4)) continue; eclabousse(L, [a[0], 0.02, a[2]], T - s, 4, 0.9 + 0.22 * Math.min(6, v), Math.round(s * 997) + (o === "piedG" ? 3 : 8)); }
  // il glisse en arrière sur l'eau : deux gerbes sous ses semelles
  if (T > 3.14 && T < 4.0) for (let k = 0; k < 12; k++) { const x = T - k * 0.03; if (x < 3.14 || x > 3.7) continue; for (const o of pieds) { const a = P("mael", x, o); if (a[1] < 0.2) eclabousse(L, [a[0] - 0.05, 0.02, a[2]], k * 0.03 + 0.01, 7, 1.5, 3000 + Math.floor(x * 33) * 7 + (o === "piedG" ? 1 : 2), [1.1, 0.3, 0]); } }
  // le poing qui se charge, pendant le seul ralenti
  if (T > KO - 0.6 && T < KO) { const k = k01(T, KO - 0.6, KO - 0.05), p = bout("mael", "poingD", T); lueur(L, p, cam.pos, 0.35 + 0.8 * k, 0.75 * k, "#FF8A2A"); for (let j = 0; j < 12; j++) { const v = (t * 1.6 + alea(j * 3)) % 1, a = 2 * PI * alea(j * 5), r = 0.8 * (1 - v); goutte(L, add(p, [r * Math.cos(a), r * Math.sin(a), 0.4 * r * Math.sin(a * 3)]), [-Math.cos(a), -Math.sin(a), 0], 0.018 * k, v); } }
  for (const [t0, c] of CHOCS) {
    const v = t - t0; if (v < 0 || v > 1) continue; const f = c.force, col = c.qui === "mael" ? FEU : CIEL, p = c.p, g = Math.round(c.T * 100), ko = c.T === KO;
    if (v < 0.055 && f >= 1) rayons(L, cam, p, { n: Math.round(9 + 6 * f), g, r: 0.2 + 0.05 * f, l: 0.12 + 0.15 * f, e: 0.004 + 0.0025 * f, c: "#FFFFFF", lum: 1.4 }); const seul = TOUCHES.filter((q) => q.T === c.T).length > 1 ? 0.5 : 1; lueur(L, p, cam.pos, (0.5 + 0.35 * f) * (seul < 1 ? 0.7 : 1), 0.85 * seul * Math.exp(-v * (ko ? 5 : 11)), col); const u = Math.max(0, v - 0.6 * GEL(c));
    if (u > 0) { etincelles(L, p, t, t0 + 0.6 * GEL(c), col, Math.round(6 + 5 * f), 0.8 + 0.35 * f); }
    // la pluie accrochée au corps part d'un coup, dans le sens du coup
    const w = Math.max(0, T - c.T); if (w > 0.002 && w < 0.7) for (let i = 0; i < Math.round(16 * f); i++) { const a = 2 * PI * alea(g + i * 3), s = 0.4 + 1.5 * alea(g + i * 7), d: V3 = [c.u[0] * (1.5 + 4.2 * f * alea(g + i * 5)), 0.6 + 2.6 * alea(g + i * 11) + s * Math.sin(a), s * Math.cos(a) * 1.4], q: V3 = [p[0] + d[0] * w, p[1] + d[1] * w - 5 * w * w, p[2] + d[2] * w]; if (q[1] > 0.02) goutte(L, q, [d[0], d[1] - 10 * w, d[2]], 0.012 + 0.016 * alea(g + i), 1); }
    if (f >= 1.4) { onde(L, u, [p[0], 0, p[2]], 1.0 + 1.3 * f, 0.5, 0.1 + 0.13 * f, g); eclabousse(L, [p[0], 0.05, p[2]], u, Math.round(9 * f), 1.5 + 0.9 * f, g + 5); }
  }
  // le dernier coup : le toit se fend, elle part comme une balle
  if (T > KO) { etoile(L, tr(null, [-0.1, 0.02, 0.05], [-PI / 2, 0, 0]), 1.5, borne((T - KO) / 0.07), 271, { n: 10, e: 0.05 }); gravats(L, [-0.1, 0.1, 0.05], T - KO, { n: 18, v: 2.8, dir: [0.8, 2.8, 0.4], e: 0.12, g: 900, reste: 8, tons: TONS }); }
  if (T > KO + 0.05 && T < CUVE) { const i = P("iris", T, "torse"); lignes(L, i, [1, 0.05, 0], T, { n: 40, r0: 0.6, r: 1.8, v: 46, k: 0.9, l: 2.2, e: 0.012 }); for (let j = 0; j < 8; j++) { const s = T - 0.05 * j; if (s > KO + 0.05) { const q = P("iris", s, "bassin"); eclabousse(L, [q[0], 0.02, q[2] + 0.1], 0.05 * j + 0.02, 7, 1.7, 500 + Math.floor(s * 20) * 9); } } }
  if (uc > 0) { flot(L, uc, T); gravats(L, [CITERNE[0] - RC, 1.9, CITERNE[2]], uc, { n: 14, v: 2.6, dir: [-2.6, 1.8, 0.5], e: 0.13, g: 950, reste: 8, tons: ["#8EA6F0", "#5E7AD0", "#33459A"] }); }
  if (uc > 0 && uc < 0.09) rayons(L, cam, [CITERNE[0] - RC, 1.8, CITERNE[2]], { n: 26, g: 77, r: 0.6, l: 0.5, e: 0.008, c: "#FFFFFF", lum: 1.4 }); 
  return L;
}
/** La tôle s'ouvre : quatre jets, puis l'eau court sur le toit jusqu'à ses pieds. */
function flot(L: ListeO, u: number, T: number): void {
  const x = CITERNE[0] - RC, z = CITERNE[2], F: Array<[number, number, number]> = [[1.75, -0.35, 1], [2.2, 0.3, 0.9], [1.4, 0.15, 1.1], [2.45, -0.1, 0.7]];
  F.forEach(([y, dz, f], j) => { const force = f * 3.4 * Math.exp(-u * 0.2); for (let i = 0; i < 60; i++) { const a = i * 0.016 + (T % 0.016); if (u < a) continue; const v0: V3 = [-force * (0.97 + 0.06 * alea(i * 3 + j)), 0.5 * f, (dz * 1.2 + 0.1 * (alea(i * 7 + j) - 0.5)) * f], p: V3 = [x + v0[0] * a, y + v0[1] * a - 4.9 * a * a, z + dz + v0[2] * a], v: V3 = [v0[0], v0[1] - 9.8 * a, v0[2]]; if (p[1] < 0.02) continue; const l = Math.hypot(...v), q = new THREE.Quaternion().setFromUnitVectors(AXE, new THREE.Vector3(v[0] / l, v[1] / l, v[2] / l)), r = (0.045 + 0.05 * a) * (0.8 + 0.4 * alea(i * 5 + j)); L.s.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(0.05 * l + 0.06, r, r)), c: i % 4 ? "#A9D6FF" : "#EAF7FF", k: "lum", lum: 0.75, nom: false } as ListeO["s"][number]); if (p[1] < 0.16) eclabousse(L, [p[0], 0.02, p[2]], 0.06 + (0.16 * ((T * 7 + i * 0.37) % 1)), 7, 1.5, i * 5 + j * 31 + Math.floor(T * 7 + i * 0.37)); } });
  const R = 6.5 * (1 - Math.exp(-u * 0.75)); cy(L, [x - 0.9, 0.007, z + 0.5], [2 * R, 0.01, 2 * R * 0.62], "#3A5CC4", "mouille", undefined, null, undefined, false); cy(L, [x - 0.9, 0.003, z + 0.5], [2 * R + 0.09, 0.008, 2 * R * 0.62 + 0.09], "#9CC4FF", "lum", undefined, null, 0.6, false);
}
export function lumieres(t: number): Eclairage {
  const T = corpsA(t), x = T > KO ? mel(1.5, 7.5, k01(T, KO, CUVE)) : MI(T, 0.3)[0]; let e = 0, p: V3 = [0, 2, 1], c = FEU; for (const [t0, q] of CHOCS) if (t >= t0 && t < t0 + 0.4) { const k = q.force * 22 * Math.exp(-(t - t0) * 8); if (k > e) { e = k; p = add(q.p, [0, 0.2, 1.2]); c = q.qui === "mael" ? FEU : CIEL; } } const l: Lampe[] = e > 1 ? [{ p, c, i: Math.round(e), dd: 12 }] : []; const b = lumiereToit(x, l); return { ...b, lampes: b.lampes!.map((q, i) => (i === 0 ? { ...q, i: 150 } : i === 1 || i === 2 ? { ...q, i: 30 } : q)) };
}
/** Le membre qui frappe laisse une traînée. */
export function rubans(T: number): Array<{ pts: V3[]; c: V3; o: number; l: number }> {
  const r: Array<{ pts: V3[]; c: V3; o: number; l: number }> = []; for (const c of COUPS) { const d = T - c.T; if (d < -0.16 || d > 0.14) continue; const fin = Math.min(T, c.T + 0.03), pts: V3[] = []; for (let k = 0; k < 9; k++) pts.push(bout(c.qui, c.m, Math.max(T0, fin - k * 0.016))); const long = pts.reduce((s, p, i) => (i ? s + Math.hypot(...sub(p, pts[i - 1])) : 0), 0); if (long < 0.25) continue; r.push({ pts, c: c.qui === "mael" ? [1.3, 0.42, 0.08] : [0.1, 0.95, 1.3], o: 0.9 * k01(d, -0.16, -0.08) * (1 - k01(d, 0.02, 0.14)), l: c.m.startsWith("pied") ? 0.11 : 0.075 }); } return r;
}
export type { Pose };
