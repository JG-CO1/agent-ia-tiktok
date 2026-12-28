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
import { add, etoile, gravats, lignes, nor, rayons, sub } from "../niveau99/combat";
import { ORANGE_PRENOM, etincelles, lueur, prenom, type Cam3 } from "../prenom/neon";
import { pluie } from "../prenom/rue";
import { CITERNE, RC, citerne, linge, lumiereToit } from "../prenom/toit";
import { J, REPOS, lire, point, qc, qv, type Coup, type Creux, type NomOs, type Pose } from "./squelette";
import type { Mine } from "./visage";
import type { EtatAura, EtatSouffle } from "./Aura";
import { XD, terrain, type Chocs } from "./terrain";

export const FILM = lire(donnees as never), COUPS = FILM.coups as Coup[];
/** Les repères écrits par la chorégraphie : coup de pied, direct dans le vide, uppercut, dos au sol, debout, coup double, saut, dernier direct. */
export const { K, VIDE, UP, DOS, DEB, DB, TC: SAUT, KO } = (donnees as unknown as { reperes: Record<"K" | "VIDE" | "UP" | "DOS" | "DEB" | "DB" | "TC" | "KO", number> }).reperes, T0 = 0.16, T1 = KO + 4.66;
const G = COUPS.filter((c) => c.T > DEB && c.T < DB - 0.1).map((c) => c.T), H = COUPS.filter((c) => c.T > VIDE && c.T < UP - 0.1).map((c) => c.T);
/** L'instant où elle s'arrête net contre la citerne. */
export const CUVE = ((): number => { const x = (T: number): number => point(FILM.pose("iris", T), "torse")[0]; let v0 = 0; for (let T = KO + 0.3; T < KO + 1.4; T += 1 / 120) { const v = (x(T) - x(T - 1 / 120)) * 120; if (v < 0.45 * v0) return T - 1 / 120; v0 = Math.max(v0, v); } return KO + 0.7; })();
/** Son dos touche le toit après l'uppercut. */
export const TOIT = ((): number => { for (let T = UP + 0.4; T < DOS + 0.3; T += 1 / 120) if (point(FILM.pose("iris", T), "bassin")[1] < 0.24) return T; return DOS; })();
export const GENOUX = K + 0.36;
const CIEL = "#35E6FF", FEU = "#FFB050", TONS = ["#5E78D6", "#43579E", "#8EA2E6"], TOUCHES = COUPS.filter((c) => c.touche);
export const P = (qui: string, T: number, o: NomOs, p?: V3): V3 => point(FILM.pose(qui, T), o, p);
/** Le bout du membre qui frappe. */
export const bout = (qui: string, m: string, T: number): V3 => { const g = m.endsWith("G"), s = g ? 1 : -1; return m.startsWith("poing") ? P(qui, T, g ? "mainG" : "mainD", [s * 0.83, 1.5, -0.01]) : P(qui, T, g ? "piedG" : "piedD", [s * 0.1, 0.05, 0.1]); };

// ------------------------------------------------------------------ l'eau : des gouttes rondes qui s'étirent dans leur vitesse, jamais des cubes
const AXE = new THREE.Vector3(1, 0, 0);
export function goutte(L: ListeO, p: V3, v: V3, e: number, k = 1): void { const l = Math.hypot(...v), q = new THREE.Quaternion().setFromUnitVectors(AXE, l > 1e-4 ? new THREE.Vector3(v[0] / l, v[1] / l, v[2] / l) : AXE), x = Math.min(5, 1 + 0.3 * l); L.s.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(e * x, e, e)), c: "#D9F0FF", k: "lum", lum: Math.round(8 * 0.9 * k) / 8, nom: false } as ListeO["s"][number]); }
/** Une gerbe : `n` gouttes lancées en couronne depuis le sol. */
export function eclabousse(L: ListeO, c: V3, u: number, n: number, v: number, g: number, dir: V3 = [0, 0, 0]): void { if (u <= 0 || u > 0.75) return; for (let i = 0; i < n; i++) { const a = 2 * PI * alea(g + i * 3), r = v * (0.25 + 0.6 * alea(g + i * 7)), w: V3 = [r * Math.cos(a) + dir[0], v * (0.45 + 0.75 * alea(g + i * 5)) + dir[1], r * Math.sin(a) + dir[2]], y = c[1] + w[1] * u - 5 * u * u; if (y < 0.01) continue; goutte(L, [c[0] + w[0] * u, y, c[2] + w[2] * u], [w[0], w[1] - 10 * u, w[2]], 0.011 + 0.017 * alea(g + i * 11)); } }
/** L'eau du toit repoussée par le souffle d'un coup : une couronne basse de gouttes qui court au sol. */
export function onde(L: ListeO, u: number, c: V3, R0: number, D: number, h0: number, g: number): void { if (u <= 0 || u > D) return; const k = u / D, R = R0 * (1 - (1 - k) ** 2.2); for (let i = 0; i < 90; i++) { const a = (i / 90) * 2 * PI + 0.05 * alea(g + i), h = h0 * (1 - k) * (0.2 + 1.1 * alea(g + i * 3)), r = R * (0.93 + 0.12 * alea(g + i * 5)); goutte(L, [c[0] + r * Math.cos(a), 0.015 + h, c[2] + r * Math.sin(a)], [3.4 * Math.cos(a) * (1 - k), 1.6 * (0.5 - k), 3.4 * Math.sin(a) * (1 - k)], (0.012 + 0.018 * alea(g + i * 7)) * (1 - 0.6 * k)); } }

// ------------------------------------------------------------------ le temps
const GEL = (c: Coup): number => (c.T === KO ? 0.4 : c.force >= 2 ? 0.15 : c.force >= 1.7 ? 0.11 : c.force >= 1.3 ? 0.08 : c.force >= 1 ? 0.05 : 0.03);
/** L'image se tient PILE sur le contact : elle ralentit sur les derniers centimètres du poing et repart quand la tête part. */
const TC = (c: Coup): number => Math.round(c.T * FILM.fps) / FILM.fps, LG = (c: Coup): number => (c.T === KO ? 0.01 : 0.003 + 0.0015 * c.force);
/** Le tempo de la funk : 176 à la minute. Tous les impacts tombent sur un demi-temps, les plus gros sur le premier temps d'une mesure. */
export const DEMI = 30 / 176;
/** L'allure voulue, avant le calage sur la musique : après un coup, un rien plus lent, puis tout repart. */
const allure = (T: number): number => {
  if (T > KO - 0.3 && T < KO) return mel(1, 0.2, k01(T, KO - 0.3, KO - 0.16)); if (T >= KO && T < KO + 0.4) return mel(0.35, 1, k01(T, KO, KO + 0.3)); if (T > SAUT - 0.18 && T < SAUT + 0.2) return 0.62; if (T > KO + 1.03 && T < KO + 2.98) return 1.5;
  for (const c of TOUCHES) if (c.force >= 1.3 && T >= TC(c) && T < TC(c) + 0.1) return mel(0.55, 1, k01(T, TC(c) + 0.02, TC(c) + 0.1)); // le corps part, puis tout reprend : on lit la réaction
  return 1;
};
const PAS = 1 / 1920, coupA = (T: number): Coup | undefined => TOUCHES.find((c) => Math.abs(c.T - T) < 1e-6);
/** Le rendez-vous de chaque impact avec la musique : [instant du combat, demi-temps depuis le début de la vidéo]. */
const RDV: Array<[number, number]> = ([[T0, 0], ...TOUCHES.filter((c) => c.T < K - 0.1).map((c, i): [number, number] => [c.T, [2, 6, 9][i]]), [K, 14], ...H.map((T, i): [number, number] => [T, [30, 33, 35][i]]), [UP, 39], [TOIT, 44], ...G.map((T, i): [number, number] => [T, [55, 58, 61, 65][i]]), [DB, 69], [KO - 0.3, 93 - 0.95 / DEMI], [KO, 93], [CUVE, 101]] as Array<[number, number]>);
const debut = (T: number): number => { const c = coupA(T); return c ? TC(c) - LG(c) : T; }, reprise = (T: number): number => { const c = coupA(T); return c ? TC(c) : T; };
/** Un tronçon par intervalle : l'arrêt sur image, puis le mouvement accéléré juste ce qu'il faut pour arriver à l'heure. */
export const TRONCONS = RDV.slice(0, -1).map(([A, a], i) => { const [B, b] = RDV[i + 1], z = reprise(A), y = debut(B), g = coupA(A) ? GEL(coupA(A)!) : 0; let R = 0; const n = Math.max(8, Math.round((y - z) / PAS)), h = (y - z) / n; for (let k = 0; k < n; k++) R += h / allure(z + (k + 0.5) * h); return { a: debut(A), z, b: y, g, v: R / ((b - a) * DEMI - g) }; });
const vitesse = (T: number): number => { for (const q of TRONCONS) if (T >= q.a && T < q.b) return T < q.z ? (q.z - q.a) / q.g : allure(T) * q.v; return T < T0 ? 1 : allure(T) * (T > KO + 4.1 ? 0.85 : 1.12); };
const TAB: number[] = [0]; for (let T = T0; T < T1; T += PAS) TAB.push(TAB[TAB.length - 1] + PAS / vitesse(T + PAS / 2));
export const DUREE = TAB[TAB.length - 1];
export const corpsA = (t: number): number => { let a = 0, b = TAB.length - 1; const x = borne(t, 0, DUREE); while (b - a > 1) { const m = (a + b) >> 1; if (TAB[m] <= x) a = m; else b = m; } return T0 + PAS * (a + (x - TAB[a]) / Math.max(1e-9, TAB[b] - TAB[a])); };
export const sortieA = (T: number): number => TAB[Math.round(borne(T - T0, 0, T1 - T0) / PAS)] ?? DUREE;
/** Tous les impacts, dans le temps de la vidéo : [instant, coup]. */
export const CHOCS: Array<[number, Coup]> = TOUCHES.map((c) => [sortieA(TC(c) - LG(c)), c]);

// ------------------------------------------------------------------ ce que le corps encaisse
export function creux(qui: string, t: number, T: number): Creux[] {
  const r: Creux[] = []; for (const [t0, c] of CHOCS) { if (c.sur !== qui || c.ou === "garde") continue; const u = t - t0; if (u < -0.01 || u > 0.9) continue; const tete = c.ou === "face" || c.ou === "menton", o: NomOs = tete ? "tete" : "dos2", a = FILM.pose(qui, c.T), b = FILM.pose(qui, T), lo = qv(qc(a.q[J[o]]), sub(c.p, a.p[J[o]])), ul = qv(qc(a.q[J[o]]), c.u), g = GEL(c), am = (tete ? 0.062 : 0.085) * (0.6 + 0.4 * c.force) * (u < 0 ? 0 : u < g ? 0.75 + 0.25 * (u / g) : Math.exp(-(u - g) * 8.5) * Math.cos((u - g) * 30)); r.push({ p: add(b.p[J[o]], qv(b.q[J[o]], lo)), u: qv(b.q[J[o]], ul), r: tete ? 0.15 : 0.18, a: am }); } return r;
}
export const tremble = (qui: string, t: number): V3 => { for (const [t0, c] of CHOCS) { const u = t - t0, g = GEL(c); if (u >= 0 && u < g && (c.sur === qui || c.force > 1.9)) { const n = Math.floor(u * 60), a = (c.sur === qui ? 0.01 : 0.004) * c.force * (1 - u / g); return [a * (n % 2 ? 1 : -1), a * 0.4 * ((n >> 1) % 2 ? 1 : -1), 0]; } } return [0, 0, 0]; };
/** Deux images où celui qui prend le coup s'éclaire à peine : l'œil va sur lui, on lit encore sa pose. Pas dans la rafale qui mène au coup double : les coups y sont trop serrés, tout clignoterait. */
export const blanc = (qui: string, t: number): number => { for (const [t0, c] of CHOCS) if (c.sur === qui && c.force >= 1.3 && !(c.T > DB - 1.6 && c.T <= DB) && t >= t0 - 0.002 && t < t0 + 0.032) return 0.05; return 0; };
const siege = (c: Coup): NomOs => (c.ou === "face" || c.ou === "menton" ? "tete" : "dos2");
/** La douleur se voit là où elle est : un point chaud qui s'ouvre sur le corps pendant l'arrêt, puis bat et s'éteint. [x, y, z, force], rayon. */
export function brulures(qui: string, t: number, T: number): Array<{ p: V3; k: number; r: number }> {
  return CHOCS.filter(([t0, c]) => c.sur === qui && c.ou !== "garde" && t >= t0 && t < t0 + 1.1).slice(-2).map(([t0, c]) => { const u = t - t0, o = siege(c), a = FILM.pose(qui, c.T), b = FILM.pose(qui, T), g = GEL(c), tt = o === "tete", k = borne(0.45 + 0.3 * c.force, 0, 1.2) * (tt ? 0.5 : 1) * (u < g ? 1 : Math.exp(-(u - g) * 3.2) * (0.75 + 0.25 * Math.cos((u - g) * 16))); return { p: add(b.p[J[o]], qv(b.q[J[o]], qv(qc(a.q[J[o]]), sub(add(c.p, c.u, 0.05), a.p[J[o]])))), k, r: (0.1 + (0.1 + 0.05 * c.force) * (1 - Math.exp(-u * 14))) * (tt ? 0.62 : 1) }; });
}
/** Ce que le combat laisse : une trace par coup, à sa place sur le corps (repère bras en croix). */
export function traces(qui: string, T: number): Array<{ p: V3; k: number }> { return TOUCHES.filter((c) => c.sur === qui && c.ou !== "garde" && T > c.T + 0.02).slice(-6).map((c) => { const o = siege(c), a = FILM.pose(qui, c.T); return { p: add(REPOS[J[o]], qv(qc(a.q[J[o]]), sub(add(c.p, c.u, 0.04), a.p[J[o]]))), k: borne(0.35 + 0.3 * c.force) }; }); }
export const etire = (t: number): number => { for (const [t0, c] of CHOCS) if (t >= t0 && t < t0 + GEL(c)) return 0.12; return 1; };
export function mine(qui: string, T: number, t: number): Mine {
  const recus = TOUCHES.filter((c) => c.sur === qui && c.ou !== "garde"), der = recus.filter((c) => T >= TC(c) - LG(c)).pop(), marques = borne(recus.filter((c) => T > c.T).reduce((s, c) => s + c.force * (siege(c) === "tete" ? 1 : 0.35), 0) / 6), sien = COUPS.find((c) => c.qui === qui && T > c.T - 0.2 && T < c.T + 0.1), souffle = 0.5 + 0.5 * Math.sin(t * 5.2 + (qui === "mael" ? 0 : 1.7));
  const cl = (Math.floor(t * 60) + (qui === "mael" ? 0 : 47)) % 190, clin = cl < 7 ? Math.abs(cl - 3) / 4 : 1, sueur = borne((T - 2) / 9) * 0.9, b = { marques, sueur, regard: [0, 0] as [number, number] }, mal: Mine = { ...b, oeil: 0, serre: true, sourcil: 0.7, bouche: "grimace", ouv: 1, sueur: 1 }, borgne: Mine = { ...b, oeil: 0.6, oeil2: 0, serre: true, sourcil: 0.45, bouche: "grimace", ouv: 0.8, sueur: 1 };
  if (qui === "iris" && T >= KO - 0.01) return T < KO + 2.98 ? { ...mal, bouche: T < KO + 0.5 ? "cri" : "grimace" } : { ...b, oeil: 0.62 * k01(T, KO + 3.03, KO + 3.28) * clin, sourcil: 0.1, bouche: T > KO + 3.58 ? "coin" : "grimace", regard: [0, 0.4] };
  // il est à genoux, le souffle coupé ; elle est sur le dos, puis elle se relève
  if (qui === "mael" && T >= K - 0.01 && T < K + 1.95) { const v = T - K; return v < 0.05 ? { ...b, oeil: 1.25, pupille: 0.45, sourcil: -1, bouche: "o", ouv: 1 } : v < 0.62 ? { ...mal, bouche: "cri" } : v < 1.25 ? { ...mal, bouche: "cri", ouv: 0.35 + 0.4 * souffle } : v < 1.55 ? { ...borgne, regard: [0.4, 0.8] } : { ...b, oeil: 0.85, sourcil: 1, bouche: "dents", regard: [0.3, 0.9], ombre: 0.3 }; }
  if (qui === "iris" && T >= UP - 0.01 && T < DEB + 0.02) { const v = T - UP; return v < 0.04 ? { ...b, oeil: 1.25, pupille: 0.45, sourcil: -1, bouche: "o", ouv: 1 } : T < DOS + 0.25 ? { ...mal, bouche: "cri" } : T < DOS + 0.75 ? mal : T < DEB - 0.45 ? borgne : { ...b, oeil: 0.8, sourcil: 1, bouche: "dents", ombre: 0.3 }; }
  if (T >= DB - 0.01 && T < DB + 1.95) { const v = T - DB, fin = qui === "mael" ? 1.45 : 1.55; return v < 0.55 ? { ...mal, bouche: "cri" } : v < 1.0 ? mal : v < fin ? { ...borgne, bouche: "o", ouv: 0.35 + 0.5 * souffle } : { ...b, oeil: 0.85, sourcil: 1, bouche: "dents" }; }
  if (der && T - der.T < 0.3) return der.T - T > -0.03 ? { ...b, oeil: 1.2, pupille: 0.5, sourcil: -1, bouche: "o", ouv: 1 } : { ...mal, bouche: der.force >= 1.5 ? "cri" : "grimace" };
  if (sien) { const k = k01(T, sien.T - 0.2, sien.T - 0.03); return { ...b, oeil: mel(0.75, 1.05, k), sourcil: 1, bouche: sien.force >= 1.3 ? "cri" : "dents", ouv: 0.35 + 0.65 * k, ombre: sien.force >= 2 ? 0.35 : 0, pupille: sien.force >= 2 ? 0.72 : 1 }; }
  if (der && T - der.T < 0.95) return borgne;
  if (qui === "mael" && T > KO + 0.5) return T < KO + 3.08 ? { ...b, oeil: 0.72 * clin, sourcil: 0.1, bouche: "o", ouv: 0.3 + 0.5 * souffle, sueur: 1 } : { ...b, oeil: 0.8 * clin, sourcil: 0, bouche: "coin" };
  if (qui === "mael" && T > UP + 0.5 && T < DEB) return { ...b, oeil: 0.62 * clin, sourcil: 0.3, bouche: "o", ouv: 0.3 + 0.5 * souffle, sueur: 1 };
  return { ...b, oeil: 0.86 * clin, sourcil: 0.85, bouche: qui === "iris" && T < K + 2 ? "ferme" : "dents", ouv: 0.7 };
}
export const feu = (qui: string, T: number, t: number): number => { let k = qui === "mael" ? 0.25 + 0.5 * k01(T, VIDE - 0.7, DB) : 0.5; for (const [t0, c] of CHOCS) if (c.qui === qui && t >= t0) k += 0.7 * Math.exp(-(t - t0) * 5); if (qui === "mael" && T > KO - 0.62) k = mel(k, 1.7, k01(T, KO - 0.62, KO - 0.1)) * (T > KO + 0.4 ? mel(1, 0.4, k01(T, KO + 0.4, KO + 1.4)) : 1); return k; };

// ------------------------------------------------------------------ la caméra
const moy = (f: (T: number) => V3, T: number, l = 0.14): V3 => { let r: V3 = [0, 0, 0]; for (let i = -3; i <= 3; i++) r = add(r, f(borne(T + (i * l) / 3, T0, T1)), 1 / 7); return r; };
const M = (T: number, l?: number): V3 => moy((x) => P("mael", x, "bassin"), T, l), I = (T: number, l?: number): V3 => moy((x) => P("iris", x, "bassin"), T, l), MI = (T: number, l?: number): V3 => { const a = M(T, l), b = I(T, l); return [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2]; };
const ecart = (T: number): number => Math.abs(M(T, 0.3)[0] - I(T, 0.3)[0]);
type Plan = { a: number; b: number; /** gros plan : le fond se floute,  */ gros?: true; c: (T: number, k: number) => Cam3 };
const vue = (c: V3, az: number, d: number, y: number, h: number, fov = 32): Cam3 => ({ pos: [c[0] + d * Math.sin(az), y, c[2] + d * Math.cos(az)], look: [c[0], h, c[2]], fov });
/** La règle de cadrage : la caméra se met du côté où l'on voit le VISAGE de celui qui encaisse (az < 0 : Maël, az > 0 : Iris). */
export const PLANS: Plan[] = [
  { a: T0, b: 1.02, c: (T, k) => vue(MI(T, 0.25), mel(0.6, 0.4, k), mel(4.6, 4.2, k), 0.75, 1.06, 34) },
  { a: 1.02, b: 2.5, c: (T, k) => vue(add(MI(T, 0.3), [0.15 + 0.15 * k, 0, 0]), mel(-0.62, -0.5, k), mel(4.0, 4.1, k), 1.1, 1.06, 33) },
  { a: 2.5, b: K + 0.3, c: (T, k) => vue(add(MI(T, 0.3), [0.25, 0, 0]), mel(-0.2, -0.5, k), mel(4.6, 4.9, k), 0.5, 1.02, 35) },
  { a: K + 0.3, b: K + 1.28, c: (T, k) => { const m = M(T, 0.3); return { pos: [m[0] - 2.1 + 0.3 * k, 0.3, m[2] + 2.35 - 0.2 * k], look: [m[0] - 0.22, 0.58, m[2]], fov: 34 }; } },
  { a: K + 1.28, b: K + 1.98, gros: true, c: (T, k) => { const h = moy((x) => P("mael", x, "tete", [0, 1.8, 0]), T, 0.2); return { pos: [h[0] - 1.6 + 0.12 * k, h[1] - 0.18, h[2] + 1.15 - 0.08 * k], look: [h[0] + 0.1, h[1] - 0.16, h[2]], fov: 35 }; } },
  { a: K + 1.98, b: VIDE - 0.14, c: (T, k) => { const m = M(T, 0.2), x = MI(T, 0.3); return vue([mel(m[0] - 0.7, x[0], k), 0, 0], 0.18, mel(4.8, 5.1, k), 0.8, 1.2, 34); } },
  { a: VIDE - 0.14, b: H[2] + 0.24, c: (T, k) => vue(add(MI(T, 0.3), [-0.12, 0, 0]), mel(0.34, 0.2, k), mel(4.3, 4.0, k), 0.62, 0.98, 33) },
  { a: H[2] + 0.24, b: UP + 0.1, c: (T, k) => vue(add(MI(T, 0.3), [-0.1, 0, 0]), mel(0.42, 0.5, k), mel(3.9, 3.8, k), 0.38, 1.14, 36) },
  { a: UP + 0.1, b: TOIT - 0.1, c: (T, k) => vue(add(MI(T, 0.3), [-0.35 * k, 0, 0]), 0.14, mel(5.0, 5.5, k), 0.55, mel(1.5, 1.2, k), 36) },
  { a: TOIT - 0.1, b: DOS + 0.72, c: (T, k) => { const i = I(DOS + 0.1, 0.1); return { pos: [i[0] + 1.35 - 0.15 * k, 0.55, i[2] + 2.75 - 0.2 * k], look: [i[0] - 0.12, 0.42, i[2]], fov: 36 }; } },
  { a: DOS + 0.72, b: DEB - 0.42, c: (T, k) => vue(add(MI(T, 0.5), [0.1, 0, 0]), mel(0.34, 0.2, k), mel(5.2, 4.9, k), 0.9, 1.05, 34) },
  { a: DEB - 0.42, b: G[0] + 0.28, c: (T, k) => vue(add(MI(T, 0.4), [0.12, 0, 0]), mel(-0.5, -0.6, k), mel(4.3, 4.0, k), 1.0, 1.06, 33) },
  { a: G[0] + 0.28, b: G[2] - 0.22, c: (T, k) => vue(add(MI(T, 0.4), [-0.12, 0, 0]), mel(0.36, 0.26, k), 3.9, 0.9, 1.06, 33) },
  { a: G[2] - 0.22, b: DB - 0.1, c: (T, k) => vue(add(MI(T, 0.4), [mel(0.1, -0.08, k), 0, 0]), mel(-0.34, -0.24, k), mel(4.0, 4.1, k), 0.75, 1.04, 33) },
  { a: DB - 0.1, b: DB + 0.06, gros: true, c: (T, k) => { const a = P("mael", DB, "tete", [0, 1.8, 0]), b = P("iris", DB, "tete", [0, 1.8, 0]); return { pos: [(a[0] + b[0]) / 2 - 0.1 + 0.05 * k, 1.28, 2.3 - 0.1 * k], look: [(a[0] + b[0]) / 2, 1.56, (a[2] + b[2]) / 2], fov: 39 }; } },
  { a: DB + 0.06, b: DB + 0.66, c: (T, k) => vue(MI(T, 0.45), 0, mel(5.0, 5.7, k), 0.95, 1.05, 34) },
  { a: DB + 0.66, b: DB + 1.36, c: (T, k) => { const i = I(T, 0.4); return { pos: [i[0] + 2.35 - 0.2 * k, 1.0, i[2] + 1.65], look: [i[0] + 0.14, 1.06, i[2]], fov: 34 }; } },
  { a: DB + 1.36, b: SAUT - 0.94, c: (T, k) => { const m = M(T, 0.4), h = moy((x) => P("mael", x, "tete", [0, 1.9, 0]), T, 0.4)[1], e = 1.7 + 1.35 * h; return { pos: [m[0] - e * 0.82, 0.55 + 0.25 * h, m[2] + e * 0.6], look: [m[0] - 0.1, 0.62 * h + 0.06, m[2]], fov: 36 }; } },
  { a: SAUT - 0.94, b: SAUT + 0.36, c: (T, k) => { const x = MI(T, 0.45); return { pos: [x[0] * 0.75 + 0.3, 0.32, 5.4 - 0.7 * k], look: [x[0] * 0.9 + 0.02, 1.18, 0], fov: 37 }; } },
  { a: SAUT + 0.36, b: KO - 0.38, c: (T, k) => { const m = M(T, 0.3), i = I(T, 0.3); return vue([(m[0] + i[0]) / 2, 0, (m[2] + i[2]) / 2], mel(-0.3, -0.12, k), mel(4.7, 4.3, k), 0.8, 1.06, 33); } },
  { a: KO - 0.38, b: KO - 0.16, gros: true, c: (T, k) => { const h = moy((x) => P("mael", x, "tete", [0, 1.8, 0]), T, 0.1); return { pos: [h[0] + 1.0 - 0.1 * k, 1.5, h[2] + 1.85 - 0.12 * k], look: [h[0] + 0.1, h[1] - 0.18, h[2]], fov: 36 }; } },
  { a: KO - 0.16, b: KO + 0.05, gros: true, c: (T, k) => { const c = COUPS[COUPS.length - 1].p; return { pos: [c[0] - 0.95 + 0.06 * k, 1.44, 2.2 - 0.14 * k], look: [c[0] - 0.02, 1.5, 0], fov: 37 }; } },
  // un seul plan pour l'envol et le choc : la caméra bouge à peine, c'est elle qui traverse l'image (un fond de fenêtres allumées qui défile clignoterait)
  { a: KO + 0.05, b: CUVE + 0.01, c: (T, k) => ({ pos: [mel(3.5, 3.8, k), 0.95, 7.3], look: [mel(4.5, 4.9, k), 1.5, -0.3], fov: 39 }) },
  { a: CUVE + 0.01, b: KO + 1.98, c: (T, k) => ({ pos: [mel(4.7, 4.5, k), 0.9, mel(5.0, 5.5, k)], look: [mel(7.5, 7.3, k), mel(1.35, 1.1, k), 0], fov: 36 }) },
  { a: KO + 1.98, b: KO + 3.45, c: (T, k) => { const m = M(T, 0.4); return { pos: [m[0] + 3.3 - 0.4 * k, 0.62, m[2] + 2.1 - 0.25 * k], look: [m[0] + 0.12, 1.1, m[2]], fov: 34 }; } },
  { a: KO + 3.45, b: T1, c: (T, k) => ({ pos: [mel(5.35, 5.75, k), mel(0.46, 0.52, k), mel(1.95, 1.85, k)], look: [mel(7.95, 8.1, k), mel(0.42, 0.48, k), mel(1.05, 1.1, k)], fov: 33 }) },
];
const t0A = (T: number): number => sortieA(T);
export const planA = (T: number): number => Math.max(0, PLANS.findIndex((p) => T < p.b) < 0 ? PLANS.length - 1 : PLANS.findIndex((p) => T < p.b));
/** La caméra encaisse : poussée dans le sens du coup puis retour amorti. Jamais au hasard : une secousse image par image fait clignoter les néons. */
const recul = (u: number, d: V3, a: number): V3 => { const k = a * Math.exp(-7 * u) * Math.sin(2 * PI * 4.5 * u) * 1.35; return [d[0] * k, (d[1] * 0.5 - 0.35) * k, 0]; };
export function camera(t: number): Cam3 {
  const T = corpsA(t), n = planA(T), p = PLANS[n], ta = sortieA(p.a), k = borne((t - ta) / Math.max(0.01, sortieA(p.b) - ta)), c = p.c(T, k); void ecart; let s: V3 = [0, 0, 0], z = 0;
  for (const [t0, q] of CHOCS) { const u = t - t0; if (u < 0 || u > 0.6 || t0 < ta - 0.02) continue; const f = q.force; s = add(s, recul(u, q.T === DB ? [0, 1, 0] : q.u, q.T === DB ? 0.05 : 0.026 + 0.018 * f)); z = Math.max(z, 0.03 * Math.min(2, f) * Math.exp(-u * 9)); } const uc = t - sortieA(CUVE); if (uc > 0 && uc < 0.6) s = add(s, recul(uc, [1, -0.5, 0], 0.16)); const ut = t - sortieA(TOIT); if (ut > 0 && ut < 0.6 && t0A(TOIT) >= ta - 0.02) s = add(s, recul(ut, [0, 1, 0], 0.1));
  const w: V3 = [0.012 * Math.sin(t * 2.1), 0.01 * Math.sin(t * 2.9 + 1), 0]; return { pos: add(add(c.pos, s), w), look: add(add(c.look, s, 0.6), w, 0.4), fov: c.fov * (1 - Math.min(0.1, z)) };
}

// ------------------------------------------------------------------ l'eau, les éclats, les chocs
const pieds = ["piedG", "piedD"] as const;
{ const a = P("iris", TOIT, "dos2"); XD.x = a[0]; XD.z = a[2]; }
/** Ce que chaque coup casse dans le décor, et quand : juste après l'arrêt sur image, quand le souffle passe. */
const apres = (T: number, d = 0.01): number => { const q = CHOCS.find(([, c]) => Math.abs(c.T - T) < 1e-6)!; return q[0] + GEL(q[1]) * 0.7 + d; };
export const DEGATS: Chocs = { pied: apres(K), ventre: apres(H[0]), cotes: apres(H[1]), face: apres(H[2]), upper: apres(UP), dalle: sortieA(TOIT), g3: apres(G[2]), g4: apres(G[3]), double: apres(DB), ko: apres(KO), cuve: sortieA(CUVE), secousses: [...CHOCS.map(([t0, c]): [number, number] => [t0 + GEL(c) * 0.5, 0.3 * c.force * (c.T === DB ? 0.6 : 1)]), [sortieA(TOIT), 0.7], [sortieA(CUVE), 1]] };
const TEINTE = { mael: [1.35, 0.42, 0.07] as V3, iris: [0.08, 0.86, 1.35] as V3 };
/** L'aura : elle couve tout le combat, elle s'embrase sur le membre qui part, elle se vide dans le coup. */
export function aura(qui: string, T: number, t: number): EtatAura {
  const c0 = TEINTE[qui as "mael"], ko = qui === "iris" && T > KO, mal = CHOCS.reduce((s, [t0, c]) => (c.sur === qui && c.ou !== "garde" && t > t0 ? Math.max(s, 0.75 * Math.exp(-(t - t0) * 1.6)) : s), 0); let k = (qui === "mael" ? 0.42 + 0.4 * k01(T, VIDE - 0.9, DB) : 0.56) * (1 - mal), m: V3 = [0, -9, 0], km = 0, r = 0.3;
  for (const c of COUPS) { if (c.qui !== qui) continue; const v = t - sortieA(TC(c) - LG(c)), f = Math.max(0.8, c.force), a = c.T === KO ? k01(T, KO - 0.62, KO - 0.1) : k01(v, -0.24, -0.05), e = a * (v < 0 ? 1 : Math.exp(-Math.max(0, v - GEL(c)) * 6)) * (0.55 + 0.4 * f) * (c.T === DB ? 0.5 : c.T === KO ? 0.5 : 1); if (e > km) { km = e; m = bout(qui, c.m, T); r = c.m.startsWith("pied") ? 0.36 : 0.3; } k += 0.3 * e * (c.T === KO ? 1.2 : 1); }
  if (ko) k *= 0.15; if (qui === "mael" && T > KO + 0.6) k *= mel(1, 0.55, k01(T, KO + 0.6, KO + 1.6)); return { k: Math.min(1.35, k), c: c0, m, km: Math.min(1.7, km), r, t };
}
/** Le souffle des coups : un front qui s'ouvre dans le sens de la frappe, et une couronne au sol pour les plus durs. */
export function souffles(t: number): EtatSouffle[] {
  const r: EtatSouffle[] = []; for (const [t0, c] of CHOCS) { const f = c.force, D = 0.26 + 0.1 * f, v = t - t0, g = GEL(c), u = v < 0 ? -1 : v < g ? 0.1 * (v / g) : 0.1 + (0.9 * (v - g)) / D; if (u < 0 || u >= 1) continue; const q = TEINTE[c.qui as "mael"], ko = c.T === KO, db = c.T === DB; r.push({ p: add(c.p, c.u, ko ? 0.1 : 0.04), d: c.u, u, f: (c.ou === "garde" ? 0.55 : 0.95) * (db ? 0.42 : ko ? 0.7 : 1), c: q, g: c.T * 3.7 + (c.qui === "mael" ? 0 : 5), taille: (0.62 + 0.42 * f) * (ko ? 1.15 : 1) }); if (f >= 1.7 && v > g * 0.6) r.push({ p: [c.p[0], 0, c.p[2]], d: c.u, u: Math.min(0.999, (v - g * 0.6) / (0.34 + 0.1 * f)), f: db ? 0.45 : 0.62, c: q, g: c.T, sol: true, taille: 1.0 + 0.95 * f }); }
  for (const [a, x, z, k, c] of [[DEGATS.dalle, XD.x, XD.z, 2.2, TEINTE.mael], [DEGATS.cuve, CITERNE[0] - RC, CITERNE[2], 0, TEINTE.mael]] as Array<[number, number, number, number, V3]>) { const u = (t - a) / 0.5; if (u >= 0 && u < 1) r.push(k ? { p: [x, 0, z], d: [0, 1, 0], u, f: 0.6, c, g: 3, sol: true, taille: k } : { p: [x, 1.8, z], d: [-1, 0, 0], u, f: 0.9, c, g: 8, taille: 2.1 }); } return r;
}
export function effets(t: number, cam: Cam3): ListeO {
  const L = liste(), T = corpsA(t), n = planA(T);
  linge(L, T, Math.max(0, ...CHOCS.map(([t0, c]) => (t > t0 && t < t0 + 0.9 ? (c.T === DB ? 0.7 : c.force / 2.6) * Math.exp(-(t - t0) * 4) : 0))), 0.4); terrain(L, t, DEGATS);
  const uc = T - CUVE; citerne(L, -1, T, uc > 0 && uc < 0.7 ? 1.6 * (1 - uc / 0.7) : 0, k01(uc, 0, 0.05));
  // les ombres : petite ombre, grande force ; elles sont presque à égalité
  for (const [q, r, c] of [["mael", 0.36, "#FF8A2A"], ["iris", 0.32, CIEL]] as const) { const b = P(q, T, "bassin"), h = borne(1.25 - 0.35 * Math.max(0, b[1] - 0.95), 0.4, 1.1), al2 = b[1] < 0.5 ? 1.5 : 1; cy(L, [b[0], 0.022, b[2]], [2 * r * h * al2 + 0.07, 0.004, 1.5 * r * h + 0.07], c, "lum", undefined, null, 1.3, false); cy(L, [b[0], 0.027, b[2]], [2 * r * h * al2, 0.004, 1.5 * r * h], "#03040C", "lum", undefined, null, 1, false); }
  pluie(L, T * 1.0 + 40, cam, { n: 620, l: T > KO - 0.2 && T < KO + 0.1 ? 0.2 : 0.8, k: 0.9, vent: [-0.14, 0, 0.05], v: 24 });
  // l'eau du sol : chaque pas qui claque ou qui glisse
  for (const q of ["mael", "iris"] as const) for (const o of pieds) for (let k = 0; k < 9; k++) { const s = Math.floor(T / 0.045 - k) * 0.045; if (s < T0 + 0.05 || (q === "iris" && s > KO)) continue; const a = P(q, s, o), b = P(q, s - 0.045, o), v = Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.045, y = (b[1] - a[1]) / 0.045; if (a[1] > 0.16 || (v < 1.7 && y < 1.4)) continue; eclabousse(L, [a[0], 0.02, a[2]], T - s, 4, 0.9 + 0.22 * Math.min(6, v), Math.round(s * 997) + (o === "piedG" ? 3 : 8)); }
  // il glisse en arrière sur l'eau : deux gerbes sous ses semelles
  if (T > K + 0.04 && T < K + 0.9) for (let k = 0; k < 12; k++) { const x = T - k * 0.03; if (x < K + 0.04 || x > K + 0.6) continue; for (const o of pieds) { const a = P("mael", x, o); if (a[1] < 0.2) eclabousse(L, [a[0] - 0.05, 0.02, a[2]], k * 0.03 + 0.01, 7, 1.5, 3000 + Math.floor(x * 33) * 7 + (o === "piedG" ? 1 : 2), [1.1, 0.3, 0]); } }
  // le poing qui se charge, pendant le seul ralenti
  if (T > KO - 0.6 && T < KO) { const k = k01(T, KO - 0.6, KO - 0.05), p = bout("mael", "poingD", T); lueur(L, p, cam.pos, 0.3 + 0.35 * k, 0.4 * k, "#FF8A2A"); for (let j = 0; j < 12; j++) { const v = (t * 1.6 + alea(j * 3)) % 1, a = 2 * PI * alea(j * 5), r = 0.8 * (1 - v); goutte(L, add(p, [r * Math.cos(a), r * Math.sin(a), 0.4 * r * Math.sin(a * 3)]), [-Math.cos(a), -Math.sin(a), 0], 0.018 * k, v); } }
  for (const [t0, c] of CHOCS) {
    const v = t - t0; if (v < 0 || v > 1) continue; const f = c.force, col = c.qui === "mael" ? FEU : CIEL, p = c.p, g = Math.round(c.T * 100), ko = c.T === KO;
    if (v < 0.055 && f >= 1 && !(c.T === DB && c.qui === "iris")) rayons(L, cam, p, { n: c.T === DB ? 11 : Math.round(9 + 6 * f), g, r: 0.2 + 0.05 * f, l: c.T === DB ? 0.2 : 0.12 + 0.15 * f, e: 0.004 + 0.0025 * f, c: "#FFFFFF", lum: 1.4 }); const seul = TOUCHES.filter((q) => q.T === c.T).length > 1 ? 0.5 : 1; lueur(L, p, cam.pos, (0.45 + 0.28 * f) * (seul < 1 ? 0.7 : 1), (seul < 1 ? 0.24 : ko ? 0.38 : 0.45) * Math.exp(-v * (ko ? 5 : 11)), col); const u = Math.max(0, v - 0.6 * GEL(c));
    if (u > 0) { etincelles(L, p, t, t0 + 0.6 * GEL(c), col, Math.round(6 + 5 * f), 0.8 + 0.35 * f); }
    // le coup traverse : l'air sort de l'autre côté du corps, en anneaux et en traits
    if (f >= 1.3 && u > 0 && u < 0.42) { const d = nor(c.u), q0 = 1 - Math.exp(-u * 11), fin = 1 - u / 0.42; for (let i = 0; i < Math.round((c.T === DB ? 5 : 15) * f); i++) { const a = 2 * PI * alea(g + i * 17), bord = i % 3 === 0, r0 = (bord ? 0.3 + 0.24 * f * q0 : 0.05 + 0.26 * alea(g + i * 19)) * (0.8 + 0.4 * alea(g + i * 31)), x = 0.2 + (bord ? 0.35 : 0.3 + 1.5 * f * alea(g + i * 23)) * q0, l = (bord ? 0.16 : 0.42 * f) * (0.4 + alea(g + i * 29)) * fin, e = (0.007 + 0.006 * f) * (0.5 + alea(g + i * 37)) * fin; bx(L, [p[0] + d[0] * x, p[1] + r0 * Math.sin(a), p[2] + r0 * Math.cos(a)], [l, e, e], i % 4 ? "#FFFFFF" : col, "lum", undefined, null, 1.1, false); } }
    // la pluie accrochée au corps part d'un coup, dans le sens du coup
    const w = Math.max(0, T - c.T); if (w > 0.002 && w < 0.7) for (let i = 0; i < Math.round(24 * f); i++) { const a = 2 * PI * alea(g + i * 3), s = 0.4 + 1.5 * alea(g + i * 7), d: V3 = [c.u[0] * (1.5 + 4.2 * f * alea(g + i * 5)), 0.6 + 2.6 * alea(g + i * 11) + s * Math.sin(a), s * Math.cos(a) * 1.4], q: V3 = [p[0] + d[0] * w, p[1] + d[1] * w - 5 * w * w, p[2] + d[2] * w]; if (q[1] > 0.02) goutte(L, q, [d[0], d[1] - 10 * w, d[2]], 0.012 + 0.016 * alea(g + i), 1); }
    if (f >= 1.4) { onde(L, u, [p[0], 0, p[2]], 1.0 + 1.3 * f, 0.5, 0.1 + 0.13 * f, g); eclabousse(L, [p[0], 0.05, p[2]], u, Math.round(9 * f), 1.5 + 0.9 * f, g + 5); }
  }
  // deux chutes : ses genoux à lui, son dos à elle ; l'eau saute sous le poids
  { const ug = t - sortieA(GENOUX), us = t - sortieA(TOIT); for (const o of ["jambeG", "jambeD"] as const) { const a = P("mael", GENOUX + 0.05, o); eclabousse(L, [a[0], 0.03, a[2]], ug, 16, 2.4, o === "jambeG" ? 7100 : 7200, [0.5, 0, 0]); } if (us > 0 && us < 0.9) { const a = P("iris", TOIT, "dos2"); eclabousse(L, [a[0], 0.04, a[2]], us, 60, 3.6, 7300); eclabousse(L, [a[0] - 0.35, 0.04, a[2]], us, 26, 2.8, 7400); onde(L, us, [a[0], 0, a[2]], 2.4, 0.55, 0.3, 7500); etoile(L, tr(null, [a[0], 0.02, a[2]], [-PI / 2, 0, 0]), 0.8, borne(us / 0.06), 733, { n: 7, e: 0.032 }); } else if (us > 0) { const a = P("iris", TOIT, "dos2"); etoile(L, tr(null, [a[0], 0.02, a[2]], [-PI / 2, 0, 0]), 0.8, 1, 733, { n: 7, e: 0.032 }); } }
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
  const T = corpsA(t), x = T > KO ? mel(1.5, 7.5, k01(T, KO, CUVE)) : MI(T, 0.3)[0]; let e = 0, p: V3 = [0, 2, 1], c = FEU; for (const [t0, q] of CHOCS) if (t >= t0 && t < t0 + 0.4) { const k = (q.T === DB ? 0.8 : q.force) * 6 * Math.exp(-(t - t0) * 8); if (k > e) { e = k; p = add(q.p, [0, 0.2, 1.2]); c = q.qui === "mael" ? FEU : CIEL; } } const l: Lampe[] = e > 1 ? [{ p, c, i: Math.round(e), dd: 7 }] : []; const b = lumiereToit(x, l); return { ...b, lampes: b.lampes!.map((q, i) => (i === 0 ? { ...q, i: 150 } : i === 1 || i === 2 ? { ...q, i: 30 } : q)) };
}
/** Le membre qui frappe laisse une traînée. */
export function rubans(T: number): Array<{ pts: V3[]; c: V3; o: number; l: number }> {
  const r: Array<{ pts: V3[]; c: V3; o: number; l: number }> = []; for (const c of COUPS) { const d = T - c.T; if (d < -0.16 || d > 0.14) continue; const fin = Math.min(T, c.T + 0.03), pts: V3[] = []; for (let k = 0; k < 9; k++) pts.push(bout(c.qui, c.m, Math.max(T0, fin - k * 0.016))); const long = pts.reduce((s, p, i) => (i ? s + Math.hypot(...sub(p, pts[i - 1])) : 0), 0); if (long < 0.25) continue; r.push({ pts, c: c.qui === "mael" ? [1.3, 0.42, 0.08] : [0.1, 0.95, 1.3], o: 0.9 * k01(d, -0.16, -0.08) * (1 - k01(d, 0.02, 0.14)), l: c.m.startsWith("pied") ? 0.11 : 0.075 }); } return r;
}
export type { Pose };
