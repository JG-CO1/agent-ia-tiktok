/**
 * SOUPLE — EXTRAIT DU DERNIER PRÉNOM : Maël contre Monsieur Minuit, rue des Néons. PUR, fonction de t (secondes de la vidéo).
 * Mêmes règles que combat.ts (style validé) : chaque impact tombe sur un demi-temps de la funk (176 à la minute), l'image s'arrête sur le contact, la caméra montre celui qui encaisse.
 * Minuit est dessiné 1,32 fois plus grand : `monde` passe de son squelette au décor, `local` fait l'inverse.
 */
import * as THREE from "three";
import donnees from "../../../../public/mouvement/duel-minuit.json";
import { nuance } from "../atelier/decors";
import { bx, cy, liste, type ListeO } from "../atelier/dessin";
import type { Eclairage } from "../atelier/Scene";
import { PI, alea, borne, k01, mel, tr, type V3 } from "../fleurs/poses";
import { add, etoile, gravats, lance, lignes, nor, rayons } from "../niveau99/combat";
import { etincelles, lueur, type Cam3 } from "../prenom/neon";
import { miroir } from "../prenom/encre";
import { LAVERIE, laverie, pluie, rueFixe } from "../prenom/rue";
import { eclaire as eclaireRue } from "../prenom/scene";
import { onoma, type EtatManga } from "./Manga";
import type { EtatAura, EtatSouffle } from "./Aura";
import { eclabousse, goutte, onde } from "./combat";
import { quartier, vie, type Secousses } from "./quartier";
import { J, REPOS, lire, point, qc, qv, type Coup, type Creux, type NomOs, type Pose } from "./squelette";
import type { Mine } from "./visage";

export const FILM = lire(donnees as never), ECH: Record<string, number> = { mael: 1, minuit: 1.32 }, DEMI = 30 / 176, FIN_N = 95;
const { VENTRE, UP, KO, PIC, SOL, DEB } = (donnees as unknown as { reperes: Record<string, number> }).reperes, COUPS = [...FILM.coups].sort((a, b) => a.T - b.T), Z = -1;
/** Du nombre de demi-temps à l'instant des corps (la même que duel_minuit.py). */
const B = (n: number): number => n * DEMI, NB = (T: number): number => T / DEMI;
const T1 = B(FIN_N);
/** Le montage serre tout : [demi-temps des corps, demi-temps de la vidéo]. Les impacts restent sur la musique, tout ce qui les sépare va plus vite. */
const SERRE: Array<[number, number]> = [[0, 0], [10, 9], [13, 10.5], [15, 12], [29, 26], [34, 30], [41.2, 33.5], [45, 36], [47, 38], [52.6, 42], [56.2, 44.5], [58.5, 46], [73, 60.5], [78.4, 63.5], [81, 65], [95, 78]];
const VB = (n: number): number => { const i = Math.max(1, SERRE.findIndex((q) => n <= q[0])), a = SERRE[i - 1], b = SERRE[i]; return a[1] + ((n - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
export const seconde = (n: number): number => VB(n) * DEMI;
/** Où en sont les corps (en demi-temps) à cette seconde de la vidéo. */
export const ou = (t: number): number => corpsA(t) / DEMI;

// ------------------------------------------------------------------ du squelette au monde
const base = (q: string, T: number): V3 => { const b = FILM.pose(q, T).p[0]; return [b[0], 0, b[2]]; };
export const local = (q: string, T: number, p: V3): V3 => { const e = ECH[q], b = base(q, T); return [(p[0] - b[0]) / e, p[1] / e, (p[2] - b[2]) / e]; };
export const P = (q: string, T: number, o: NomOs, p?: V3): V3 => { const v = point(FILM.pose(q, T), o, p), e = ECH[q], b = base(q, T); return [b[0] + e * (v[0] - b[0]), e * v[1], b[2] + e * (v[2] - b[2])]; };
export const poseLocale = (q: string, T: number, T0 = T): Pose => { const p = FILM.pose(q, T), b = base(q, T0); return { q: p.q, p: p.p.map((v) => [v[0] - b[0], v[1], v[2] - b[2]] as V3) }; };
export const origine = (q: string, T: number): V3 => base(q, T);
const bout = (q: string, m: string, T: number): V3 => { const g = m.endsWith("G"), s = g ? 1 : -1; return m.startsWith("poing") ? P(q, T, g ? "mainG" : "mainD", [s * 0.83, 1.5, -0.01]) : P(q, T, g ? "piedG" : "piedD", [s * 0.1, 0.05, 0.1]); };

// ------------------------------------------------------------------ le temps
const serie = (c: Coup): boolean => c.qui === "minuit" && c.T > UP + 0.5 && c.T < KO, pare = (c: Coup): boolean => c.ou.startsWith("doigt"), PREMIER = COUPS[0], DER = COUPS.filter(serie).pop()!;
const VENTRE_ = COUPS.find((c) => c.ou === "ventre" && c.qui === "mael")!.T;
const GEL = (c: Coup): number => (c.T === KO ? 0.34 : c.T === UP || Math.abs(c.T - UP) < 1e-3 ? 0.22 : c === PREMIER ? 0.2 : Math.abs(c.T - PIC) < 1e-3 ? 0.13 : c === DER ? 0.14 : c.T === VENTRE_ ? 0.12 : c.force >= 1.5 ? 0.085 : serie(c) ? 0.055 : 0.045);
const TC = (c: Coup): number => Math.round(c.T * FILM.fps) / FILM.fps, LG = (c: Coup): number => 0.003 + 0.0015 * c.force;
type Rdv = { T: number; n: number; c?: Coup };
/** Les coups qui font basculer l'image en BD : [demi-temps, mot, hauteur du mot, couleur gardée, durée, décalage à droite, décalage en haut]. */
const BD: Array<[number, string, number, "mael" | "minuit", number, number, number]> = [[10, "TOC !", 0.9, "mael", 0.34, -0.55, 1.35], [29, "TCHAK !", 0.95, "minuit", 0.27, -0.9, 0.95], [45, "BAM !", 0.95, "mael", 0.345, -0.75, 1.55], [47, "KRAAK !", 1.2, "mael", 0.42, -0.5, 2.0], [58.5, "VLAN !", 0.95, "minuit", 0.26, -0.8, 1.25], [73, "KRAK !", 1.0, "minuit", 0.34, -1.0, 1.45], [81, "BOUM !", 1.35, "minuit", 0.66, -1.0, 1.75]];
const enBD = (c: Coup): boolean => BD.some(([n]) => Math.abs(c.T / DEMI - n) < 0.26);
const RDV: Rdv[] = [{ T: 0.02, n: 0 }, ...[13, 34, 41.2, 52.6, 56.2, 78.4].map((n) => ({ T: B(n), n: VB(n) })), ...COUPS.map((c) => ({ T: c.T, n: VB(Math.round(NB(c.T) * 2) / 2), c })), { T: T1, n: VB(FIN_N) }].sort((a, b) => a.T - b.T);
const TRONCONS = RDV.slice(0, -1).map((r, i) => { const s = RDV[i + 1], a = r.c ? TC(r.c) - LG(r.c) : r.T, z = r.c ? TC(r.c) : r.T, b = s.c ? TC(s.c) - LG(s.c) : s.T, g = r.c ? GEL(r.c) : 0; return { a, z, b, g, t0: r.n * DEMI, t1: s.n * DEMI }; });
export const DUREE = VB(FIN_N) * DEMI;
export const corpsA = (t: number): number => { const x = borne(t, 0, DUREE), q = TRONCONS.find((s) => x < s.t1) ?? TRONCONS[TRONCONS.length - 1], u = x - q.t0; if (u < q.g) return mel(q.a, q.z, u / q.g); return mel(q.z, q.b, (u - q.g) / (q.t1 - q.t0 - q.g)); };
export const sortieA = (T: number): number => { const q = TRONCONS.find((s) => T < s.b) ?? TRONCONS[TRONCONS.length - 1]; return T <= q.a ? q.t0 : T < q.z ? q.t0 + (q.g * (T - q.a)) / (q.z - q.a) : q.t0 + q.g + ((T - q.z) / (q.b - q.z)) * (q.t1 - q.t0 - q.g); };
export const CHOCS: Array<[number, Coup]> = RDV.filter((r) => r.c).map((r) => [r.n * DEMI, r.c!]);
const chocA = (T: number): [number, Coup] => CHOCS.find(([, c]) => Math.abs(c.T - T) < 1e-3)!;
export const T_UP = chocA(UP)[0], T_KO = chocA(KO)[0], T_PIC = chocA(PIC)[0];
/** Son dos traverse la vitrine, puis touche le carrelage. */
export const VITRE = ((): number => { for (let T = PIC; T < SOL; T += 1 / 240) if (P("mael", T, "torse")[0] < LAVERIE.x1 + 0.15) return T; return SOL; })(), T_VITRE = sortieA(VITRE);
export const CARREAU = ((): number => { for (let T = VITRE; T < SOL; T += 1 / 240) if (P("mael", T, "bassin")[1] < 0.3) return T; return SOL; })();
/** Les *ting* de Minuit, un avant chacune de ses attaques. */
export const TINGS = [27.2, 53, 56.4, 76].map(seconde);

/** Les téléportations : [qui, départ, arrivée] en temps des corps. Entre les deux, il n'est nulle part. */
export const TELES = (donnees as unknown as { teles: Array<[string, number, number]> }).teles.map(([q, a, b]) => ({ q, A: B(a), Z: B(b), ta: sortieA(B(a)), tz: sortieA(B(b)) }));
export const absent = (q: string, t: number): boolean => TELES.some((x) => x.q === q && t >= x.ta && t < x.tz);
/** Ce qui reste de lui un instant : sa silhouette de feu au départ, puis deux autres sur le chemin. */
export function fantomes(t: number): Array<{ q: string; T: number; o: V3; k: number }> { return TELES.flatMap((x) => { const u = t - x.ta; if (u < 0 || u > 0.3) return []; const a = base(x.q, x.A - 0.012), b = base(x.q, x.Z + 0.012), D = x.tz - x.ta; return [0, 0.4, 0.75].flatMap((k, i) => { const v = u - k * D; if (v < 0 || v > 0.17) return []; return [{ q: x.q, T: i ? x.Z + 0.012 : x.A - 0.012, o: [mel(a[0], b[0], k), 0, mel(a[2], b[2], k)] as V3, k: 1 - v / 0.17 }]; }); }); }

// ------------------------------------------------------------------ ce que le corps encaisse
const siege = (c: Coup): NomOs => (c.ou === "face" || c.ou === "menton" || c.ou === "nuque" ? "tete" : "dos2"), recus = (q: string): Array<[number, Coup]> => CHOCS.filter(([, c]) => c.sur === q && !pare(c));
const attache = (q: string, c: Coup, T: number, p: V3): V3 => { const o = siege(c), a = FILM.pose(q, c.T), b = FILM.pose(q, T), l = qv(qc(a.q[J[o]]), add(local(q, c.T, p), local(q, c.T, P(q, c.T, o)), -1)), v = local(q, T, P(q, T, o)); return add(v, qv(b.q[J[o]], l)); };
export function creux(q: string, t: number, T: number): Creux[] {
  return recus(q).flatMap(([t0, c]) => { const u = t - t0; if (u < -0.01 || u > 0.9) return []; const tete = siege(c) === "tete", o = siege(c), a = FILM.pose(q, c.T), b = FILM.pose(q, T), g = GEL(c), am = (tete ? 0.10 : 0.15) * (0.6 + 0.4 * c.force) * (q === "minuit" ? 0.7 : 1) * (u < 0 ? 0 : u < g ? 0.75 + 0.25 * (u / g) : Math.exp(-(u - g) * 8.5) * Math.cos((u - g) * 30)); return [{ p: attache(q, c, T, c.p), u: qv(b.q[J[o]], qv(qc(a.q[J[o]]), c.u)), r: tete ? 0.15 : 0.18, a: am }]; });
}
export const tremble = (q: string, t: number): V3 => { for (const [t0, c] of CHOCS) { const u = t - t0, g = GEL(c); if (u >= 0 && u < g && (c.sur === q || c.force > 1.9) && !(q === "minuit" && pare(c))) { const n = Math.floor(u * 60), a = (c.sur === q ? 0.03 : 0.006) * c.force * (1 - u / g); return [a * (n % 2 ? 1 : -1), a * 0.4 * ((n >> 1) % 2 ? 1 : -1), 0]; } } return [0, 0, 0]; };
export const blanc = (q: string, t: number): number => { for (const [t0, c] of recus(q)) if (c.force >= 1.9 && t >= t0 - 0.002 && t < t0 + 0.032) return 0.05; return 0; };
export function brulures(q: string, t: number, T: number): Array<{ p: V3; k: number; r: number }> {
  return recus(q).filter(([t0]) => t >= t0 && t < t0 + 1.1).slice(-2).map(([t0, c]) => { const u = t - t0, g = GEL(c), tt = siege(c) === "tete", k = borne(0.45 + 0.3 * c.force, 0, 1.2) * (tt ? 0.5 : 1) * (u < g ? 1 : Math.exp(-(u - g) * 3.2) * (0.75 + 0.25 * Math.cos((u - g) * 16))), l = attache(q, c, T, add(c.p, c.u, 0.05)), e = ECH[q], b = base(q, T); return { p: [b[0] + e * l[0], e * l[1], b[2] + e * l[2]] as V3, k, r: (0.1 + (0.1 + 0.05 * c.force) * (1 - Math.exp(-u * 14))) * (tt ? 0.62 : 1) }; });
}
export const traces = (q: string, T: number): Array<{ p: V3; k: number }> => (COUPS.filter((c) => c.sur === q && T > c.T + 0.02).slice(-6).map((c) => { const o = siege(c), a = FILM.pose(q, c.T); return { p: add(REPOS[J[o]], qv(qc(a.q[J[o]]), add(local(q, c.T, add(c.p, c.u, 0.04)), local(q, c.T, P(q, c.T, o)), -1))), k: borne(0.5 + 0.4 * c.force) }; }));
/** Le corps s'écrase dans le sens du coup, puis s'étire et revient : on lit la force du coup sans le son. */
export const ecrase = (q: string, t: number): V3 => { for (const [t0, c] of [...recus(q)].reverse()) { const u = t - t0, g = GEL(c); if (u < 0 || u > g + 0.32) continue; const f = Math.min(1.3, 0.55 + 0.35 * c.force), k = u < g ? 1 : Math.exp(-(u - g) * 13) * Math.cos((u - g) * 24), bas = c.ou === "menton" ? -1 : 1; return [1 - 0.16 * f * k * bas, 1 - 0.13 * f * k * bas, 1 + 0.15 * f * k * bas]; } return [1, 1, 1]; };
export const etire = (t: number): number => { for (const [t0, c] of CHOCS) if (t >= t0 && t < t0 + GEL(c)) return 0.12; return 1; };
export function mine(q: string, t: number): Mine {
  const n = ou(t), cl = (Math.floor(t * 60) + (q === "mael" ? 0 : 47)) % 190, clin = cl < 7 ? Math.abs(cl - 3) / 4 : 1, der = recus(q).filter(([t0]) => t >= t0 - 0.004).pop(), v = der ? t - der[0] : 9, souffle = 0.5 + 0.5 * Math.sin(t * 5.2);
  if (q === "minuit") {
    const g: Mine = { oeil: 0.62 * clin, sourcil: 0.15, regard: [0, -0.5], bouche: "ferme", ombre: 0.55 };
    if (n >= 45 && n < 47) return { ...g, oeil: 1.0, sourcil: -0.2, bouche: "o", ouv: 0.5, ombre: 0.2 };
    if (n >= 47 && n < 52.8) return { ...g, oeil: n < 48 ? 0 : 1.15, serre: n < 48, pupille: 0.55, sourcil: -0.6, bouche: n < 49 ? "grimace" : "o", ouv: 0.7, ombre: 0 };
    if (n >= 52.8) return { ...g, oeil: 0.78, sourcil: mel(0.1, 1, k01(n, 52.8, 54)), regard: [0, -0.4], bouche: n > 54.6 && n < 58 ? "coin" : "ferme", ombre: 0.72 }; return n > 14 && n < 26 ? { ...g, bouche: "coin" } : g;
  }
  const marques = borne(recus("mael").reduce((s, [t0, c]) => s + (t > t0 ? c.force * 0.16 : 0), 0)), sueur = borne(n / 40) * 0.9, b = { marques, sueur, regard: [0, 0.25] as [number, number] }, mal: Mine = { ...b, oeil: 0, serre: true, sourcil: 0.7, bouche: "cri", ouv: 1, sueur: 1 }, rage: Mine = { ...b, oeil: 0.95, sourcil: 1, bouche: "cri", ouv: 0.85 }, dents: Mine = { ...b, oeil: 0.86 * clin, sourcil: 1, bouche: "dents" };
  if (n >= 81) return { ...mal, bouche: n < 83 ? "cri" : "grimace", sourcil: n < 87 ? 0.7 : -0.3 }; if (n >= 73) return n < 74.5 ? mal : { ...b, oeil: n > 77.5 ? 1.1 : 0.45 + 0.1 * souffle, oeil2: 0, serre: true, sourcil: -0.6, regard: [0, 0.9], bouche: "o", ouv: 0.4 + 0.4 * souffle, sueur: 1 };
  if (n >= 58.4) return v < 0.06 ? { ...b, oeil: 1.15, pupille: 0.5, sourcil: -1, bouche: "o", ouv: 1 } : { ...mal, bouche: der![1].force > 1.35 ? "cri" : "grimace" };
  if (n >= 29 && n < 41.3) return n < 29.7 ? { ...b, oeil: 1.25, pupille: 0.45, sourcil: -1, bouche: "o", ouv: 1 } : n < 36 ? mal : n < 38 ? { ...b, oeil: 0.6, oeil2: 0, serre: true, sourcil: 0.45, bouche: "grimace", ouv: 0.8, sueur: 1 } : { ...dents, ombre: 0.35 };
  if (n < 4) return { ...dents, ombre: 0.2 }; if (n < 10) return rage; if (n < 11) return { ...b, oeil: 1.2, pupille: 0.5, sourcil: -0.9, bouche: "o", ouv: 0.9 }; if (n < 13.6) return dents; if (n < 26) return rage; if (n < 29) return { ...b, oeil: 1.05, pupille: 0.7, sourcil: -0.7, bouche: "o", ouv: 0.6 };
  if (n < 50) return rage; if (n < 56) return { ...b, oeil: 0.9, sourcil: 0.9, bouche: "coin" }; return { ...b, oeil: 1.1, pupille: 0.7, sourcil: -0.8, bouche: "o", ouv: 0.6, sueur: 1 };
}

// ------------------------------------------------------------------ l'aura et le souffle
export const TEINTE: Record<string, V3> = { mael: [1.35, 0.42, 0.07], minuit: [0.85, 0.25, 1.5] };
export function aura(q: string, t: number): EtatAura {
  const T = corpsA(t), n = ou(t), mal = recus(q).reduce((s, [t0]) => (t > t0 ? Math.max(s, 0.75 * Math.exp(-(t - t0) * 1.6)) : s), 0); let k = q === "mael" ? (n < 29 ? mel(0.35, 0.7, k01(n, 2, 5)) : n < 38 ? 0.12 : n < 58 ? mel(0.2, 1.1, k01(n, 38, 41)) : mel(0.5, 0.05, k01(n, 58, 73))) * (1 - mal) : n < 45 ? 0.26 : n < 53 ? 0.1 : mel(0.15, n < 74 ? 0.95 : 0.5, k01(n, 53, 56)) * (n > 83 ? mel(1, 0.4, k01(n, 83, 89)) : 1), m: V3 = [0, -9, 0], km = 0, r = 0.3;
  for (const [t0, c] of CHOCS) { if (c.qui !== q) continue; const v = t - t0, f = Math.max(0.8, c.force), a = c.T === KO ? k01(n, 78.6, 80.6) : k01(v, serie(c) ? -0.14 : -0.24, -0.04), e = a * (v < 0 ? 1 : (enBD(c) ? 0.45 : 1) * Math.exp(-Math.max(0, v - GEL(c)) * 6)) * (0.55 + 0.4 * f) * (c.T === KO ? 0.02 : serie(c) ? 0.45 : 1); if (e > km) { km = e; m = bout(q, c.m, T); } k += 0.22 * e * (serie(c) ? 0.4 : 1); }
  return { k: Math.min(1.35, k), c: TEINTE[q], m: local(q, T, m), km: Math.min(1.6, km), r, t };
}
export function souffles(t: number): EtatSouffle[] {
  const r: EtatSouffle[] = []; for (const [t0, c] of CHOCS) { const f = c.force, D = 0.26 + 0.1 * f, v = t - t0, g = GEL(c), u = v < 0 ? -1 : v < g ? 0.1 * (v / g) : 0.1 + (0.9 * (v - g)) / D; if (u < 0 || u >= 1) continue; const s = serie(c) && c !== DER; r.push({ p: add(c.p, c.u, pare(c) ? -0.1 : s ? 0.4 : c.T === KO ? -0.1 : 0.12), d: pare(c) ? [-c.u[0], 0.2, 0] : c.u, u, f: (pare(c) ? 0.6 : 0.95) * (enBD(c) ? 0.4 : 1) * (s ? 0.22 : c.T === KO ? 0.35 : c.force > 2 ? 0.7 : 1), c: TEINTE[c.qui], g: c.T * 3.7, taille: 0.62 + 0.42 * f }); if ((f >= 1.7 || c === PREMIER) && !s && v > g * 0.6) r.push({ p: [c.p[0], 0, c.p[2]], d: c.u, u: Math.min(0.999, (v - g * 0.6) / (0.34 + 0.1 * f)), f: 0.6, c: TEINTE[c.qui], g: c.T, sol: true, taille: 1.0 + 1.1 * f }); }
  for (const x of TELES) for (const [t0, T] of [[x.ta, x.A - 0.012], [x.tz, x.Z + 0.012]]) { const u = (t - t0) / 0.24; if (u > 0 && u < 1) { const p = P(x.q, T, "dos2"); r.push({ p, d: [0, 1, 0], u, f: 0.3, c: TEINTE[x.q], g: t0 * 3, taille: 1.0 * ECH[x.q] }); } }
  return r;
}

// ------------------------------------------------------------------ la caméra (image verticale)
const moy = (f: (T: number) => V3, T: number, l = 0.14): V3 => { let r: V3 = [0, 0, 0]; for (let i = -3; i <= 3; i++) r = add(r, f(borne(T + (i * l) / 3, 0.02, T1)), 1 / 7); return r; };
const M = (T: number, l?: number): V3 => moy((x) => P("mael", x, "bassin"), T, l), Q = (T: number, l?: number): V3 => moy((x) => P("minuit", x, "bassin"), T, l), MQ = (T: number, l?: number, k = 0.5): V3 => { const a = M(T, l), b = Q(T, l); return [mel(a[0], b[0], k), 0, mel(a[2], b[2], k)]; };
const vue = (c: V3, az: number, d0: number, y: number, h: number, fov = 46, d = d0 * 1.26): Cam3 => ({ pos: [c[0] + d * Math.sin(az), y, c[2] + d * Math.cos(az)], look: [c[0], h, c[2]], fov });
const entre = (a: Cam3, b: Cam3, k: number): Cam3 => ({ pos: [0, 1, 2].map((i) => mel(a.pos[i], b.pos[i], k)) as V3, look: [0, 1, 2].map((i) => mel(a.look[i], b.look[i], k)) as V3, fov: mel(a.fov, b.fov, k) }), doux = (k: number): number => k * k * (3 - 2 * k);
/** Le drone : tout en haut de la rue, il plonge entre les enseignes et arrive sur le premier coup. */
const VOL: Array<[number, V3, V3, number]> = [[0, [15, 25, 9], [-24, 2, -2], 62], [2.0, [6, 15, 6], [-21, 1.5, -1.5], 62], [4.0, [-3.5, 7.4, 3.6], [-20, 1.2, -1.2], 60], [5.8, [-9.8, 3.0, 2.4], [-19, 1.2, -1.0], 57], [7.6, [-11.6, 1.5, 3.2], [-17.2, 1.35, -0.9], 54], [10.9, [-12.9, 1.0, 4.4], [-15.7, 1.5, -1.0], 50]];
const drone = (n: number): Cam3 => { const x = Math.max(0, Math.min(VOL.length - 2, VOL.findIndex((v) => n < v[0]) < 0 ? VOL.length - 2 : VOL.findIndex((v) => n < v[0]) - 1)), g = (i: number) => VOL[Math.max(0, Math.min(VOL.length - 1, i))], a = g(x - 1), b = g(x), c = g(x + 1), d = g(x + 2), k = borne((n - b[0]) / (c[0] - b[0])), her = (p0: number, p1: number, p2: number, p3: number): number => { const m1 = ((p2 - p0) / Math.max(0.1, c[0] - a[0])) * (c[0] - b[0]), m2 = ((p3 - p1) / Math.max(0.1, d[0] - b[0])) * (c[0] - b[0]), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p1 + (k3 - 2 * k2 + k) * m1 + (-2 * k3 + 3 * k2) * p2 + (k3 - k2) * m2; }; return { pos: [0, 1, 2].map((i) => her(a[1][i], b[1][i], c[1][i], d[1][i])) as V3, look: [0, 1, 2].map((i) => her(a[2][i], b[2][i], c[2][i], d[2][i])) as V3, fov: mel(b[3], c[3], k) }; };
type Plan = { a: number; b: number; gros?: true; c: (T: number, k: number) => Cam3 };
/** `a`, `b` en demi-temps. az > 0 : on voit le visage de Maël ; az < 0 : celui de Minuit. */
export const PLANS: Plan[] = [
  { a: 0, b: 10.9, c: (_T, k) => drone(k * 10.9) },
  { a: 10.9, b: 13.6, c: (T, k) => vue(add(MQ(T, 0.2), [0.05, 0, 0]), mel(-0.1, 0.08, k), mel(4.5, 3.9, k), 1.0, 1.36, 46) },
  { a: 13.6, b: 21.9, c: (_T, k) => vue([mel(-15.75, -15, Math.min(1, k * 4)), 0, Z], mel(-0.42, -0.2, k), mel(5.0, 4.6, k), 0.8, 1.42, 49) }, // un seul plan : on le voit disparaître et ressortir de l'autre côté
  { a: 21.9, b: 26.2, c: (_T, k) => vue([-15.5, 0, Z], mel(0.5, 0.34, k), mel(4.5, 4.0, k), 0.8, 1.42, 48) },
  { a: 26.2, b: 30.25, gros: true, c: (T, k) => vue(add(MQ(T, 0.3), [-0.1, 0, 0]), mel(0.42, 0.34, k), mel(3.9, 3.4, k), 1.4, 1.55, 45) },
  { a: 30.25, b: 34.4, c: (_T, k) => ({ pos: [mel(-13.5, -13.9, k), 1.35, mel(4.5, 4.2, k)], look: [mel(-19.6, -19.9, k), 1.35, -1.2], fov: 52 }) }, // une caméra presque immobile : un décor blanc qui défile clignoterait
  { a: 34.4, b: 41.8, c: (T, k) => { const m = M(Math.min(T, B(41)), 0.3), h = moy((x) => P("mael", Math.min(x, B(41)), "tete", [0, 1.9, 0]), T, 0.3)[1]; return { pos: [m[0] + 2.3 + 0.6 * h, 0.35 + 0.2 * h, m[2] + 1.15], look: [m[0] + 0.12, 0.6 * h, m[2]], fov: mel(47, 52, k) }; } },
  { a: 41.8, b: 46.0, c: (_T, k) => vue([mel(-15.5, -15.2, k), 0, Z], mel(-0.3, -0.45, k), mel(4.7, 4.3, k), 0.75, 1.36, 49) },
  { a: 46.0, b: 52.6, c: (T, k) => vue(add(MQ(Math.max(T, B(46.4)), 0.25, 0.5), [0, 0, 0]), mel(-0.4, -0.1, doux(k)), mel(4.7, 6.3, doux(Math.min(1, k * 2.5))), 0.4, mel(1.5, 2.05, doux(Math.min(1, k * 3))), 55) },
  { a: 52.6, b: 56.2, gros: true, c: (T, k) => { const h = moy((x) => P("minuit", Math.min(x, B(56.5)), "tete", [0, 1.85, 0]), T, 0.2); return { pos: [h[0] - mel(2.0, 1.6, k), 2.0, h[2] + mel(2.0, 1.7, k)], look: [h[0], 2.25, h[2]], fov: 40 }; } },
  { a: 56.2, b: 65.5, c: (T, k) => vue(add(M(T, 0.26), [mel(0.8, 0.1, k01(k, 0, 0.3)), 0, 0]), mel(0.36, 0.16, k), mel(5.4, 5.3, k), 0.7, 1.42, 49) },
  { a: 65.5, b: 76.6, c: (T, k) => vue(add(M(T, 0.26), [mel(-0.3, 0.55, doux(k)), 0, 0]), mel(-0.1, 0.06, k), mel(5.3, 4.9, k), 0.7, 1.4, 49) },
  { a: 76.6, b: 85, c: (_T, k) => { const m = M(B(80.8), 0.1); return { pos: [m[0] - 1.5, 0.35, m[2] + 5.0], look: [m[0] + 0.75, mel(2.9, 1.5, doux(Math.min(1, k * 1.9))), m[2]], fov: 60 }; } },
  { a: 85, b: FIN_N, c: (_T, k) => { const m = M(KO, 0.1), q = Q(KO, 0.1), x = mel(m[0], q[0], 0.5); return entre({ pos: [x + 0.9, 0.9, 3.8], look: [x, 1.0, Z], fov: 54 }, { pos: [x + 2.6, 7.0, 7.2], look: [x - 0.1, 0.8, Z - 0.8], fov: 54 }, doux(borne((k - 0.12) / 0.8))); } },
];
/** La brume entre le combat et la rue : les corps ressortent, le fond reste vivant mais plus doux. */
export const brume = (t: number): number => 0.34 * k01(ou(t), 5.5, 10.5);
const coupBD = (n: number): [number, Coup] => CHOCS.find(([, c]) => Math.abs(NB(c.T) - n) < 0.26)!;
/** L'encre : elle jaillit du contact, tient, puis se retire. Les petits coups des Douze ne tachent que leur coin d'image. */
export function manga(t: number): EtatManga | null {
  for (const [n, , , q, D] of [...BD].reverse()) { const [t0, c] = coupBD(n), u = t - t0; if (u < 0 || u > D) continue; const r = u < 0.07 && n !== 47 ? 1.5 * (u / 0.07) ** 0.7 : u > D - 0.1 && ![29, 45, 81].includes(n) ? 1.5 * ((D - u) / 0.1) ** 1.4 : 1.5; return { p: c.p, r: n === 29 ? r * 0.2 : n === 73 || n === 58.5 ? r * 0.3 : r, c: q === "mael" ? [1.0, 0.42, 0.06] : [0.58, 0.22, 1.0], g: n }; }
  for (const [t0, c] of CHOCS) { const u = t - t0; if (![60.5, 66.5, 69.5].some((n) => Math.abs(c.T / DEMI - n) < 0.26) || u < 0 || u > 0.15) continue; return { p: c.p, r: 0.2 * Math.sin(Math.PI * Math.min(1, (u + 0.02) / 0.17)) ** 0.6, c: [0.58, 0.22, 1.0], g: c.T }; } return null;
}
function mots(L: ListeO, t: number, cam: Cam3): void { for (const [n, mot, h, q, D, sx, sy] of BD) { const [t0, c] = coupBD(n), u = t - t0; if (u < 0 || u > D) continue; const v = [c.p[0] - cam.pos[0], c.p[1] - cam.pos[1], c.p[2] - cam.pos[2]] as V3, l = Math.hypot(...v), dx = -v[2] / Math.hypot(v[0], v[2]), dz = v[0] / Math.hypot(v[0], v[2]); onoma(L, mot, [c.p[0] + (v[0] / l) * 1.0 + dx * sx, c.p[1] + sy, c.p[2] + (v[2] / l) * 1.0 + dz * sx], cam, h, q === "mael" ? "#FF7A1E" : "#8E3CFF", u, D); } }
export const planA = (t: number): number => { const n = ou(t), i = PLANS.findIndex((p) => n < p.b); return i < 0 ? PLANS.length - 1 : i; };
const recul = (u: number, d: V3, a: number): V3 => { const k = a * Math.exp(-7 * u) * Math.sin(2 * PI * 4.5 * u) * 1.35; return [d[0] * k, (d[1] * 0.5 - 0.35) * k, 0]; };
export function camera(t: number): Cam3 {
  const T = corpsA(t), i = planA(t), p = PLANS[i], ta = seconde(p.a), k = borne((t - ta) / (seconde(p.b) - ta)), c = p.c(T, k); let s: V3 = [0, 0, 0], z = 0;
  for (const [t0, q] of CHOCS) { const u = t - t0; if (u < 0 || u > 0.6 || t0 < ta - 0.02) continue; const f = q.force; s = add(s, recul(u, q.u, (0.03 + 0.03 * f) * (serie(q) && q !== DER ? 0.5 : 1))); z = Math.max(z, (serie(q) ? 0.025 : 0.05) * Math.min(2, f) * Math.exp(-u * 9)); }
  for (const [t0, a] of [[T_VITRE, 0.08], [sortieA(CARREAU), 0.07], [T_KO, 0.16]]) { const u = t - t0; if (u > 0 && u < 0.7) s = add(s, recul(u, [0, 1, 0], a)); }
  const w: V3 = [0.012 * Math.sin(t * 2.1), 0.01 * Math.sin(t * 2.9 + 1), 0]; return { pos: add(add(c.pos, s), w), look: add(add(c.look, s, 0.6), w, 0.4), fov: c.fov * (1 - Math.min(0.1, z)) };
}

// ------------------------------------------------------------------ le décor
const fixes = new Map<number, ListeO>(), TONS = ["#4A55B8", "#6A78DC", "#5663C6"], VERRE = ["#D8F1FF", "#A9DCFF", "#FFFFFF"];
export function decor(t: number): ListeO { const c = t >= T_VITRE ? 1 : 0, noir = t >= T_PIC + 0.04, vu = fixes.get(c + (noir ? 2 : 0)); if (vu) return vu; const L = liste(), A = liste(), R = liste(), V = quartier(c === 1, noir), F = rueFixe("avant-casse"); laverie(A, c); if (noir) for (const k of ["b", "c", "s"] as const) A[k] = A[k].map((x) => ({ ...x, c: nuance(x.c, 0.42), ...(x.lum !== undefined ? { lum: x.lum * 0.4 } : {}) })) as never; /* le choc fait sauter le courant : la laverie tombe dans la pénombre */ miroir(R, A, { seulLum: true, haut: 22, lum: 0.3 }); for (const k of ["b", "c", "s"] as const) L[k].push(...F[k], ...V[k], ...A[k], ...R[k]); for (const k of Object.keys(F) as Array<keyof ListeO>) if (!["b", "c", "s"].includes(k as string)) (L as Record<string, unknown>)[k as string] = Array.isArray(F[k]) ? [...(F[k] as unknown[]), ...((A[k] as unknown[] | undefined) ?? [])] : F[k]; fixes.set(c + (noir ? 2 : 0), L); return L; }
export const lumieres = (t: number): Eclairage => { const T = corpsA(t), x = t < seconde(11) ? -15.4 : MQ(T, 0.6)[0]; return eclaireRue(x, 0, 1); };
/** Le chapeau : l'uppercut l'envoie haut dans la rue, il retombe tout seul sur la chaussée. */
export function chapeau(L: ListeO, t: number): void {
  const u = t - T_UP; if (u < 0) return; const c0 = P("minuit", UP, "tete", [0, 2.02, 0]), D = seconde(58) - T_UP, k = borne(u / D), f: V3 = [c0[0] + 1.25, 0.03, -2.3], h = 4 * 2.35 * k * (1 - k), p: V3 = [mel(c0[0], f[0], k ** 1.2), mel(c0[1], f[1], k) + h, mel(c0[2], f[2], k)], w = 1 - k, M4 = tr(null, p, [w * 5.5 * k * 2.2 + 0.0, w * 1.4, w * 3.4 * k], 1.32), r = Math.max(0, u - D), q = r > 0 && r < 0.5 ? 0.05 * Math.sin(r * 40) * (1 - r / 0.5) : 0, N = tr(M4, [0, Math.abs(q), 0], [q * 2, 0, q]);
  cy(L, [0, 0, 0], [0.83, 0.05, 0.83], "#07050C", "sans", undefined, N, undefined, false); cy(L, [0, 0.002, 0], [0.79, 0.052, 0.79], "#1B1428", "lisse", undefined, N, undefined, "chapeau"); cy(L, [0.01, 0.28, 0], [0.45, 0.56, 0.45], "#0F0B18", "lisse", [0.03, 0, -0.04], N, undefined, "chapeau"); cy(L, [0, 0.07, 0], [0.46, 0.07, 0.46], "#8E3CFF", "lum", undefined, N, 0.9, false); cy(L, [0.025, 0.565, 0.01], [0.5, 0.03, 0.5], "#241B36", "sans", [0.03, 0, -0.04], N, undefined, false);
}
/** Le doigt : il ne sort que pour arrêter les coups. */
export function doigt(L: ListeO, t: number): void {
  const n = ou(t), T = corpsA(t); for (const [g, k] of [["G", k01(n, 8.6, 9.4) * (1 - k01(n, 31, 33))], ["D", Math.max(k01(n, 13.6, 14.4) * (1 - k01(n, 16.2, 17)), k01(n, 19.6, 20.4) * (1 - k01(n, 22, 23)))]] as const) {
    if (k < 0.02) continue; const s = g === "G" ? 1 : -1, o = `main${g}` as NomOs, q = FILM.pose("minuit", T).q[J[o]], c = P("minuit", T, o, [s * (0.835 + 0.125 * k), 1.515, 0.02]), m = new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(...q), new THREE.Vector3(1.32, 1.32, 1.32)) as never;
    for (const [d, a, b, col] of [[0.02, 0.062, 0.062, "#120A1E"], [0.022, 0.05, 0.066, "#3A2E58"], [0.024, 0.066, 0.05, "#2A2140"]] as const) bx(L, [0.004 * s, 0.001, 0], [0.27 * k + d, a, b], col, col === "#120A1E" ? "sans" : "lisse", undefined, m, undefined, false);
  }
}
/** La chaussée s'ouvre autour du dernier coup : les dalles se dressent, de moins en moins loin du centre. */
function cratere(L: ListeO, t: number, c: V3): void {
  const u = t - T_KO - 0.2; if (u <= 0) return; cy(L, [c[0], 0.012, c[2]], [4.6 * borne(u / 0.12), 0.01, 4.0 * borne(u / 0.12)], "#0A0E2E", "sans", undefined, null, undefined, false);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9 + 5 * r; i++) { const g = r * 40 + i * 3 + 900, a = ((i + 0.6 * alea(g)) / (9 + 5 * r)) * 2 * PI, R = 0.95 + 0.62 * r + 0.25 * alea(g + 1), v = u - 0.035 * r; if (v <= 0) continue; const k = 1 - Math.exp(-v * 15), re = k + 0.35 * Math.exp(-v * 7) * Math.sin(v * 16), inc = (0.3 + 0.75 * alea(g + 2)) * re * (1 - 0.14 * r), l = 0.5 + 0.35 * alea(g + 4), devant = Math.sin(a) > 0.35 ? 0.45 : 1; bx(L, [c[0] + R * Math.cos(a), 0.05 + 0.24 * inc * devant, c[2] + 0.86 * R * Math.sin(a)], [l * 1.15, 0.13, l], TONS[Math.floor(alea(g + 5) * 3)], "beton", [0, -a, inc * devant], null, undefined, "dalle"); }
  gravats(L, [c[0], 0.3, c[2]], u, { n: 46, v: 5.5, dir: [0, 6.2, 0.6], e: 0.24, g: 4100, reste: 30, tons: TONS }); etoile(L, tr(null, [c[0], 0.022, c[2]], [-PI / 2, 0, 0]), 5.2, borne(u / 0.1), 911, { n: 13, e: 0.1 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + 0.3, l = 3.0 * borne(u / 0.16); bx(L, [c[0] + (1.0 + l / 2) * Math.cos(a), 0.03, c[2] + (1.0 + l / 2) * Math.sin(a)], [l, 0.012, 0.05], "#8A4CFF", "lum", [0, -a, 0], null, 0.35 + 0.65 * Math.exp(-u * 2), false); }
}
const pres = (p: V3, cam: Cam3, d: number): boolean => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]) < d;
function vitre(L: ListeO, t: number, cam: Cam3): void { const u = t - T_VITRE; if (u <= 0) return; for (let i = 0; i < 90; i++) { const q = 31 + i * 5, z = mel(-4.4, 2.4, alea(q + 1)), y = 0.5 + 4 * alea(q), pr = Math.exp(-(((z - Z) / 1.3) ** 2) - ((y - 1.2) / 1.4) ** 2), dir = i % 5 === 0 ? 1 : -1, m = lance([LAVERIE.x1, y, z], [dir * (1.2 + (3 + 9 * alea(q + 2)) * (0.25 + pr)), 0.6 + 3.4 * alea(q + 3), 4 * (alea(q + 4) - 0.5)], u, 0.03, 14), e = 0.08 + 0.3 * alea(q + 6) ** 2; if (t > seconde(33.5) && (pres(m.p, cam, 2.6) || m.p[1] > 0.5)) continue; if (t >= seconde(41.2) && e > 0.12 && m.p[0] > LAVERIE.x1) continue; bx(L, m.p, [e, 0.025, e * 1.4], VERRE[i % 3], "lisse", [m.r * 3, i, m.r * 2], null, undefined, false); } }
/** La lessive : une machine crevée, la mousse qui déborde autour de lui. */
function mousse(L: ListeO, t: number, cam: Cam3): void { const s = t - sortieA(CARREAU); if (s <= 0) return; const c = P("mael", SOL, "bassin"); for (let i = 0; i < 60; i++) { const q = i * 9 + 901, k = 1 - Math.exp(-Math.max(0, s - 0.35 * alea(q)) * 4), a = 2 * PI * alea(q + 1), r = 0.9 + 1.7 * Math.sqrt(alea(q + 2)), d = (0.14 + 0.3 * alea(q + 4)) * k; if (d < 0.03 || pres([c[0] - 0.3 + r * Math.cos(a) * 1.2, 0.1, c[2] - 0.35 + r * Math.sin(a)], cam, 1.5)) continue; L.s.push({ m: tr(null, [c[0] - 0.3 + r * Math.cos(a) * 1.2, Math.max(0.3 * d, 0.1), c[2] - 0.35 + r * Math.sin(a)], undefined, [d, d * 0.86, d]), c: i % 9 === 0 ? "#D9EEFF" : "#F6FAFF", k: "lisse", nom: false } as ListeO["s"][number]); } }

export const CHOCS_RUE: Secousses = { tous: [...CHOCS.map(([a, c]): [number, number] => [a + GEL(c) * 0.5, (serie(c) ? 0.35 : pare(c) && c !== PREMIER ? 0.25 : 0.55) * Math.min(2.2, c.force)]), [T_VITRE, 0.8]], doigt: seconde(10), up: T_UP, onze: chocA(DER.T)[0], ko: T_KO, vitre: T_VITRE, sol: sortieA(CARREAU) };
/** La trace d'une téléportation : des traits tendus du départ à l'arrivée, l'eau fendue dessous, l'air qui claque aux deux bouts. */
function teleport(L: ListeO, t: number, cam: Cam3): void {
  TELES.forEach((x, n) => { const u = t - x.ta, D = x.tz - x.ta; if (u < 0 || u > D + 0.3) return; const e = ECH[x.q], a = P(x.q, x.A - 0.012, "bassin"), b = P(x.q, x.Z + 0.012, "bassin"), d = add(b, a, -1), l = Math.hypot(...d) || 1, ry = Math.atan2(-d[2], d[0]), rz = Math.asin(d[1] / l), c = x.q === "mael" ? "#FFB050" : "#B070FF", av = borne(u / D), q = borne((u - D * 0.35) / (D + 0.1)), f = 1 - q;
    for (let i = 0; i < 26; i++) { const g = n * 100 + i * 7, k0 = q * (0.8 + 0.4 * alea(g)), k1 = Math.min(1, av * (0.85 + 0.4 * alea(g + 1))); if (k1 - k0 < 0.03) continue; const m = add(a, d, (k0 + k1) / 2), y = e * (alea(g + 2) * 1.75 - 0.85), z = 0.34 * e * (alea(g + 3) - 0.5); bx(L, [m[0] - z * Math.sin(ry), Math.max(0.08, m[1] + y), m[2] + z * Math.cos(ry)], [l * (k1 - k0), (0.008 + 0.03 * alea(g + 4)) * (0.3 + f), 0.012], i % 3 ? c : "#FFFFFF", "lum", [0, ry, rz], null, 0.95, false); }
    for (let i = 0; i < 5; i++) { const k = (i + 0.5) / 5, p = add(a, d, k); eclabousse(L, [p[0], 0.03, p[2]], u - k * D, 7, 1.9, 6000 + n * 40 + i * 5, [0, 0.4, 0]); } etincelles(L, [a[0], a[1] + 0.3, a[2]], t, x.ta, c, 16, 1.2); etincelles(L, [b[0], b[1] + 0.3, b[2]], t, x.tz, c, 16, 1.3); onde(L, t - x.tz, [b[0], 0, b[2]], 1.5, 0.35, 0.14, 6500 + n); void cam; });
}
export function effets(t: number, cam: Cam3): ListeO {
  const L = liste(), T = corpsA(t), n = ou(t), m = P("mael", T, "bassin"), q = P("minuit", T, "bassin"), feu = "#FFB050", vio = "#B070FF", CK: V3 = [P("mael", KO, "torse")[0], 0, Z];
  mots(L, t, cam); vie(L, t, cam, CHOCS_RUE); chapeau(L, t); doigt(L, t); vitre(L, t, cam); mousse(L, t, cam); cratere(L, t, CK);
  // Minuit n'a pas d'ombre : un rond violet, rien dedans
  if (!absent("minuit", t)) { cy(L, [q[0], 0.012, q[2]], [2.0, 0.004, 2.0], "#7A2BE0", "lum", undefined, null, 0.35 + 0.35 * k01(n, 53, 56), false); cy(L, [q[0], 0.015, q[2]], [1.9, 0.004, 1.9], "#141C54", "mouille", undefined, null, undefined, false); }
  // la pluie : le premier coup la chasse, elle s'arrête net, puis elle retombe
  const stop = seconde(10), Tp = t < stop ? t : t < stop + 0.55 ? stop + 0.04 * (t - stop) : t - 0.53; pluie(L, Tp + 40, cam, { n: 560, l: 0.8, k: 0.9, vent: [-0.14, 0, 0.05], v: 24 });
  for (const o of ["piedG", "piedD"] as const) for (let k = 0; k < 9; k++) { const s = Math.floor(T / 0.045 - k) * 0.045; if (s < 0.1 || s > KO || (s > VITRE && s < DEB)) continue; const a = P("mael", s, o), b = P("mael", s - 0.045, o), v = Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.045, y = (b[1] - a[1]) / 0.045; if (a[1] > 0.16 || (v < 1.7 && y < 1.4)) continue; eclabousse(L, [a[0], 0.02, a[2]], T - s, 4, 0.9 + 0.22 * Math.min(6, v), Math.round(s * 997) + (o === "piedG" ? 3 : 8)); }
  for (const [t0, c] of CHOCS) {
    const v = t - t0; if (v < 0 || v > 1.4) continue; const f = c.force, col = c.qui === "mael" ? feu : vio, p = c.p, g = Math.round(c.T * 100), s = serie(c) && c !== DER, G = GEL(c), u = Math.max(0, v - 0.6 * G);
    if (v < 0.055 && f >= 1 && !s && !enBD(c)) rayons(L, cam, p, { n: Math.round(9 + 6 * f), g, r: 0.2 + 0.05 * f, l: 0.12 + 0.15 * f, e: 0.004 + 0.0025 * f, c: "#FFFFFF", lum: 1.4 }); lueur(L, p, cam.pos, (0.45 + 0.28 * f) * (s ? 0.6 : 1), (s ? 0.07 : c.T === KO ? 0.1 : f > 2 ? 0.26 : 0.36) * (enBD(c) ? 0.3 : 1) * Math.exp(-v * 13), col); if (u > 0) etincelles(L, p, t, t0 + 0.6 * G, col, Math.round(6 + 5 * f), 0.8 + 0.35 * f);
    if (f >= 1.2 && u > 0 && u < 0.42 && !pare(c)) { const d = nor(c.u), q0 = 1 - Math.exp(-u * 11), fin = 1 - u / 0.42; for (let i = 0; i < Math.round((s ? 7 : 14) * f); i++) { const a = 2 * PI * alea(g + i * 17), bord = i % 3 === 0, r0 = (bord ? 0.3 + 0.24 * f * q0 : 0.05 + 0.26 * alea(g + i * 19)) * (0.8 + 0.4 * alea(g + i * 31)), x = 0.2 + (bord ? 0.35 : 0.3 + 1.5 * f * alea(g + i * 23)) * q0, l = (bord ? 0.16 : 0.42 * f) * (0.4 + alea(g + i * 29)) * fin, e = (0.007 + 0.006 * f) * (0.5 + alea(g + i * 37)) * fin, ax = Math.atan2(d[1], d[0]), X = -Math.sin(ax), Y = Math.cos(ax); bx(L, [p[0] + d[0] * x + X * r0 * Math.sin(a), p[1] + d[1] * x + Y * r0 * Math.sin(a), p[2] + r0 * Math.cos(a)], [l, e, e], i % 4 ? "#FFFFFF" : col, "lum", [0, 0, ax], null, 1.1, false); } }
    const w = Math.max(0, T - c.T); if (w > 0.002 && w < 0.7) for (let i = 0; i < Math.round((s ? 12 : 24) * f); i++) { const a = 2 * PI * alea(g + i * 3), r = 0.4 + 1.5 * alea(g + i * 7), dx = pare(c) ? -c.u[0] : c.u[0], d: V3 = [dx * (1.5 + 4.2 * f * alea(g + i * 5)), 0.6 + 2.6 * alea(g + i * 11) + r * Math.sin(a), r * Math.cos(a) * 1.4], x: V3 = [p[0] + d[0] * w, p[1] + d[1] * w - 5 * w * w, p[2] + d[2] * w]; if (x[1] > 0.02) goutte(L, x, [d[0], d[1] - 10 * w, d[2]], 0.012 + 0.016 * alea(g + i), 1); }
    if (f >= 1.4 && !s) { onde(L, u, [p[0], 0, p[2]], 1.0 + 1.4 * f, 0.5, 0.1 + 0.13 * f, g); eclabousse(L, [p[0], 0.05, p[2]], u, Math.round(9 * f), 1.5 + 0.9 * f, g + 5); }
    // le coup ressort dans le dos : un cône de poussière et d'eau, et des éclats de rue
    if (!pare(c) && c.T !== KO && u > 0 && u < 0.5) { const d = nor(c.u), fin = 1 - u / 0.5; for (let i = 0; i < 26; i++) { const q0 = 1 - Math.exp(-u * (9 + 6 * alea(g + i))), a = 2 * PI * alea(g + i * 41), x = 0.25 + (0.6 + 2.0 * alea(g + i * 43)) * q0 * Math.min(1.6, f), r0 = (0.08 + 0.42 * x) * (0.4 + 0.6 * alea(g + i * 47)), e = (0.025 + 0.055 * alea(g + i * 53)) * fin; L.s.push({ m: tr(null, [p[0] + d[0] * x - d[1] * r0 * Math.sin(a), p[1] + d[1] * x + (Math.abs(d[0]) > 0.5 ? r0 * Math.sin(a) : 0), p[2] + d[2] * x + r0 * Math.cos(a)], undefined, [e, e, e]), c: i % 3 ? "#C9D6FF" : col, k: "sans", nom: false } as ListeO["s"][number]); } }
    // les Douze Coups : à chaque coup, le sol se fend un peu plus sous lui
    if (serie(c)) { const i = COUPS.filter((z) => serie(z) && z.T <= c.T).length, x = P("mael", c.T, "bassin"); if (u > 0) gravats(L, [x[0] - 0.2, 0.1, x[2]], u, { n: 6 + i, v: 3 + 0.2 * i, dir: [-1.2, 2.4 + 0.2 * i, 0.5], e: 0.08 + 0.012 * i, g: 2000 + i * 50, reste: 2, tons: TONS }); }
  }
  COUPS.filter(serie).forEach((c, i) => { const u = t - chocA(c.T)[0]; if (u <= 0) return; const x = P("mael", c.T, "bassin"); etoile(L, tr(null, [x[0] - 0.15, 0.02 + 0.0005 * i, x[2] + 0.1], [-PI / 2, 0, 0]), 0.7 + 0.11 * i, borne(u / 0.07), 300 + i * 7, { n: 7, e: 0.028 + 0.004 * i }); });
  // sous le premier coup, l'air chassé derrière Maël fend la chaussée ; sous l'uppercut aussi
  { const u = t - seconde(10) - 0.1; if (u > 0) etoile(L, tr(null, [-16.4, 0.02, Z], [-PI / 2, 0, 0]), 1.6, borne(u / 0.08), 271, { n: 9, e: 0.045 }); const w = t - T_UP - 0.1; if (w > 0) { etoile(L, tr(null, [-15.9, 0.021, Z + 0.1], [-PI / 2, 0, 0]), 1.9, borne(w / 0.08), 277, { n: 9, e: 0.05 }); gravats(L, [-15.9, 0.1, Z], w * 0.55, { n: 16, v: 2.6, dir: [0.4, 4.6, 0.3], e: 0.13, g: 900, reste: 3, tons: TONS }); } }
  // il file comme une balle, l'eau s'ouvre dessous
  teleport(L, t, cam);
  if (T > PIC + 0.03 && T < CARREAU) { lignes(L, P("mael", T, "torse"), [-1, 0.03, 0], T, { n: 16, r0: 0.6, r: 1.7, v: 46, k: 0.55, l: 2.0, e: 0.01 }); for (let j = 0; j < 8; j++) { const s = T - 0.05 * j; if (s > PIC + 0.05 && s < VITRE) { const x = P("mael", s, "bassin"); eclabousse(L, [x[0], 0.02, x[2] + 0.1], 0.05 * j + 0.02, 7, 1.7, 500 + Math.floor(s * 20) * 9); } } }
  if (T > KO && T < KO + 1) eclabousse(L, [CK[0], 0.05, CK[2]], t - T_KO - 0.2, 60, 5.2, 7300);
  // les *ting* : un éclat d'or sur ses médailles ; et ses yeux qui s'allument
  for (const t0 of TINGS) { const u = t - t0; if (u < 0 || u > 0.4) continue; const p = add(P("minuit", T, "torse", [0.1, 1.42, 0.17]), [-0.05, 0, 0.05]), k = Math.sin(PI * Math.min(1, u / 0.4)); lueur(L, p, cam.pos, 0.5 * k, 0.5 * k, "#FFD36A"); rayons(L, cam, p, { n: 4, g: 5, r: 0.02, l: 0.34 * k, e: 0.012 * k + 0.001, c: "#FFF4D0", lum: 1.4 }); }
  const y = k01(n, 53, 54.5) * (1 - k01(n, 85, 89)); if (y > 0) for (const s of [-1, 1]) lueur(L, P("minuit", T, "tete", [0.075 * s, 1.838, 0.26]), cam.pos, 0.24 * y, 0.85 * y, "#B45CFF");
  void m; return L;
}
/** L'ombre de Maël, avec son prénom dedans : elle rétrécit quand il devient fort, elle s'éteint à la fin. */
export function ombreMael(t: number): { x: number; z: number; l: number; k: number; vu: boolean } { const T = corpsA(t), n = ou(t), m = M(T, 0.2); return { x: m[0], z: m[2] + 0.15, l: n < 29 ? 3.6 : mel(3.6, 2.4, k01(n, 38, 41)), k: 1, vu: !(T > VITRE - 0.05 && n < 41.9) && n < 81 && !absent("mael", t) }; }
