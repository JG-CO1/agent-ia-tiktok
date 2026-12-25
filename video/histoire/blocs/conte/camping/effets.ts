/**
 * « Les tentes se souviennent » (camping-ombres) — ce qui bouge : la toile de la porte, la lampe qui tombe, la casserole, les bols, le tabouret, les lucioles, la brume, et les
 * surfaces de l'effet (les pins, l'eau). Hors navigateur (croquis), les ombres sont posées ici en bandes plates ; en vrai, `Decor.tsx` les dessine.
 */
import { brasVers } from "../physique/mouvement";
import { acteurs, bolDe, casserole, instantBol, ombresDe, tabouretDe, torche, type OmbrePosee } from "./acteurs";
import { E, H, H_TAB, MINI, PI, PORTE, TABLE, T_PRES, TF, alea, fen, hToile, k01, lisse, mel, porteDe, pt, tr, trouPorte, type Donnees, type Lieu, type M4, type V3 } from "./histoire";
import { toilesDe, ORANGE } from "./lieux";
import { bol, herisson, lattes, pans, tabouret } from "./objets";
import { silhouette, type Contours, type P2 } from "./ombres";
import { bx, liste, sp, tube, vapeur, type ListeO } from "./outils";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { texReflet } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
export const COUL_BOL = ["#3AA0D8", "#E8584A", "#FFD24A"];
/** Solides qui bougent. */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste();
  if (ou === "camp" || ou === "tente" || ou === "quai") { const p = ou === "quai" ? { h: PORTE.bas, e: 0 } : porteDe(d, T), t = toilesDe(ou as Lieu)[0], s = ou === "tente" ? -1 : 1; lattes(L, t.M, "#F0903C", 0.92, p.e > 0.05 ? p : null, s); if (p.e > 0.05) pans(L, t.M, "#F08A34", p, s, s < 0 ? 0.05 : 0.07); }
  if (ou === "rive") {
    const pl = H.seg(d, T), m4 = pl === "matin4" || pl === "midi", ete = pl === "ete1" || pl === "matin1" ? 0 : pl === "ete2" || pl === "matin2" ? 1 : 2; tabouret(L, tabouretDe(d, T), m4 ? mel(-0.72, -0.42, k01(T, E(d).pousse, E(d).pousseFin)) : -0.72, H_TAB, "#E8584A");
    const b = pl === "midi" ? { p: [0.24, 0.96, 0.42] as V3 } : bolDe(m4 ? T - E(d).c("matin4") : instantBol(d, T, pl)); bol(L, [b.p[0], Math.max(TABLE.s[1], b.p[1]), b.p[2]], COUL_BOL[ete]);
  }
  return L;
}

// ------------------------------------------------------------------ Les surfaces de l'effet
/** Le plan (vertical) posé devant les pins de gauche, et la nappe posée sur l'eau : centre, taille ; et la place du géant dessus (abscisse, pied, échelle). */
export const S_PINS = { z: 1.95, x0: -12.6, x1: -2.4, y0: 0, y1: 13.4, x: -6.35, ech: 3.15 } as const;
export const S_EAU = { y: -0.27, x0: -4, x1: 14.4, z0: -8.6, z1: -44, x: 5.2, ech: 3.5, etire: 3.0 } as const;

// ------------------------------------------------------------------ Croquis : une ombre en bandes
const NODE = typeof (globalThis as { HTMLCanvasElement?: unknown }).HTMLCanvasElement === "undefined";
const coupe = (P: P2[], y: number): [number, number] | null => { let a = Infinity, b = -Infinity; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if ((p[1] <= y) === (q[1] <= y)) continue; const x = p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); a = Math.min(a, x); b = Math.max(b, x); } return b > a ? [a, b] : null; };
export function bandes(C: Contours, dy: number, f: (x0: number, x1: number, y: number) => void, max: (x: number) => number): void {
  const T = [...C.corps, ...C.bras], ys = T.flatMap((P) => P.map((p) => p[1])); if (!ys.length) return;
  for (let y = Math.max(0.02, Math.min(...ys)) + dy / 2; y < Math.max(...ys); y += dy) {
    const I = T.map((P) => coupe(P, y)).filter((q): q is [number, number] => !!q).sort((p, q) => p[0] - q[0]), U: Array<[number, number]> = [];
    for (const [a, b] of I) { const l = U[U.length - 1]; if (l && a <= l[1] + 0.01) l[1] = Math.max(l[1], b); else U.push([a, b]); }
    for (const P of C.trous) { const t = coupe(P, y); if (!t) continue; for (let i = U.length - 1; i >= 0; i--) { const [a, b] = U[i]; if (t[1] <= a || t[0] >= b) continue; const R: Array<[number, number]> = []; if (t[0] > a) R.push([a, t[0]]); if (t[1] < b) R.push([t[1], b]); U.splice(i, 1, ...R); } }
    for (const [a, b] of U) { let p = a, q = b; while (p < q && max(p) < y) p += 0.05; while (q > p && max(q) < y) q -= 0.05; if (q - p > 0.02) f(p, q, y); }
  }
}
function croquisOmbres(L: ListeO, d: Donnees, T: number, ou: Lieu): void {
  const Q = ombresDe(d, T), N = "#4A1C0C";
  for (const t of toilesDe(ou)) for (const o of Q) if (o.toile === t.id && o.k > 0.15) { const s = t.miroir ? -1 : 1; bandes(silhouette(o, T), 0.07, (a, b, y) => bx(L, [(s * (a + b)) / 2, y, 0.05], [b - a, 0.074, 0.02], N, "lum", undefined, t.M, 1 - 0.5 * (1 - o.k), false), hToile); }
  for (const o of Q) if (o.k > 0.15) {
    if (o.toile === "pins") bandes(silhouette(o, T), 0.05, (a, b, y) => bx(L, [S_PINS.x + (S_PINS.ech * (a + b)) / 2, y * S_PINS.ech, S_PINS.z], [(b - a) * S_PINS.ech, 0.053 * S_PINS.ech, 0.02], "#10281E", "lum", undefined, null, 1, false), () => 99);
    if (o.toile === "eau") bandes(silhouette(o, T), 0.05, (a, b, y) => bx(L, [S_EAU.x + (S_EAU.ech * (a + b)) / 2, S_EAU.y, S_EAU.z0 - y * S_EAU.ech * S_EAU.etire], [(b - a) * S_EAU.ech, 0.02, 0.053 * S_EAU.ech * S_EAU.etire], "#0C2036", "lum", undefined, null, 1, false), () => 99);
  }
}
// ------------------------------------------------------------------ La vie
const face = (p: V3, cam: Cam): number => Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
export function halo(L: ListeO, p: V3, s: number, cam: Cam, opac: number, chaud = true, sy = s): void { L.p.push({ m: tr(null, p, [0, face(p, cam), 0], [s, sy, 1]), tex: chaud ? texHaloChaud() : texHalo(), alpha: true, additif: true, opac: Math.round(opac * 20) / 20, brut: 0.8 }); }
/** Lucioles : points chauds qui dérivent, jamais devant un visage (elles restent loin de la caméra). */
function lucioles(L: ListeO, T: number, c: V3, s: V3, n: number, coul = "#FFE58A"): void { for (let i = 0; i < n; i++) { const k = 0.5 + 0.5 * Math.sin(T * (0.9 + 0.7 * alea(i)) + i * 2.1), e = 0.035 + 0.045 * k; bx(L, [c[0] + (alea(i * 3) - 0.5) * s[0] + 0.5 * Math.sin(T * 0.5 + i), c[1] + (alea(i * 5) - 0.5) * s[1] + 0.3 * Math.sin(T * 0.8 + i * 2), c[2] + (alea(i * 7) - 0.5) * s[2] + 0.4 * Math.cos(T * 0.4 + i)], [e, e, e], coul, "lum", [i, i, 0], null, 0.5 + 0.9 * k, false); } }
/** Reflets de lune, de tente, sur l'eau : touches claires qui frémissent. */
function reflets(L: ListeO, T: number, x: number, z0: number, sens: 1 | -1, coul: string, n: number, l: number, p: number, y: number, lum: number): void { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, w = l * (0.4 + 0.9 * u) * (0.35 + 0.65 * alea(i * 3)), f = 0.6 + 0.4 * Math.sin(T * 1.7 + i * 1.9); bx(L, [x + (alea(i * 7) - 0.5) * l * 0.7 + 0.12 * Math.sin(T * 1.1 + i), y, z0 + sens * p * u], [w * f, 0.012, 0.08 + 0.22 * u], coul, "lum", undefined, null, lum * (0.55 + 0.45 * f), false); } }
function brume(L: ListeO, T: number, cam: Cam, z: number, n: number, op: number, y = 0.1): void { for (let i = 0; i < n; i++) { const x = -9 + ((i * 18) / (n - 1)) + 1.2 * Math.sin(T * 0.16 + i * 1.7), q: V3 = [x, y + 0.25 * Math.sin(i * 2.3), z + 1.4 * Math.sin(i * 3.1)]; L.p.push({ m: tr(null, q, [0, face(q, cam), 0], [6.5, 1.9, 1]), tex: texHalo(), alpha: true, opac: Math.round(op * (0.8 + 0.2 * Math.sin(T * 0.4 + i)) * 20) / 20, brut: 0.85 }); } }

/** La lampe torche : dans sa main, puis elle tombe, rebondit, roule dans l'herbe ; son faisceau balaie. */
export function lampeTombee(d: Donnees, T: number): { p: V3; r: V3 } {
  const e = E(d), a = acteurs(d, 0.0)[0], m = a ? pt(a.sq.coudeD, [0, -0.5, 0.1]) : ([1, 1.4, 3.6] as V3), A: V3 = [m[0] - 0.1, m[1], m[2] + 0.1], u = Math.max(0, T - e.lache), D = e.sol - e.lache, k = Math.min(1, u / D), y = k < 1 ? mel(A[1], 0.14, k * k) + 0.5 * k * (1 - k) : 0.14 + 0.24 * Math.max(0, Math.sin(((u - D) / 0.26) * PI)) * (u - D < 0.26 ? 1 : 0), r = Math.max(0, u - D), av = 1 - Math.exp(-r * 2.6);
  return { p: [mel(A[0], 0.35, k) - 0.75 * av, y, mel(A[2], 4.25, k) + 0.2 * av], r: [PI / 2, mel(-0.6, -2.2, k) - 1.6 * av, 9 * k + 7 * av] };
}
/** Où est la casserole qui glisse de la bassine. */
export function chute(d: Donnees, T: number): M4 | null {
  const e = E(d); if (T < e.glisse) return null; const a = acteurs(d, Math.min(T, e.glisse)).find((q) => q.id === "marc") ?? acteurs(d, e.arrete + 0.2).find((q) => q.id === "marc"); if (!a) return null;
  const b = pt(tr(a.sq.torse, [0, 0.34, 0.66]), [0.24, 0.48, 0.02]), D = e.tombe - e.glisse, k = Math.min(1, (T - e.glisse) / D), v = Math.max(0, T - e.tombe), y = k < 1 ? mel(b[1], 0.16, k * k) + 0.55 * k * (1 - k) : 0.16 + 0.1 * Math.max(0, Math.sin((v / 0.24) * PI)) * (v < 0.24 ? 1 : 0), s = 1 - Math.exp(-v * 3);
  return tr(null, [mel(b[0], 0.72, k) - 0.18 * s, y, mel(b[2], 4.1, k) + 0.1 * s], [mel(0.1, 1.35, k), mel(0.4, 1.4, k), 0.3 * k], 1.04);
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d); if (NODE) croquisOmbres(L, d, T, ou as Lieu);
  const pl = T >= MINI ? "mini" : H.seg(d, T);
  if (ou === "camp") {
    lucioles(L, T, [0, 2.6, -1.5], [15, 4.6, 5], 26); reflets(L, T, 4.4, -9, -1, "#CFE0FF", 26, 3.4, 26, -0.28, 0.75);
    const f = 0.42 + 0.03 * Math.sin(T * 2.3); halo(L, [0, 2.3, -0.4], 11.5, cam, f, true, 9); halo(L, [-2.75, 0.4, 2.5], 1.7, cam, 0.5);
    if (pl === "dresse" || pl === "ouvre") { const t = T < e.lache ? null : lampeTombee(d, T); if (t) { torche(L, tr(null, t.p, t.r), 1); const M = tr(null, t.p, t.r), a = pt(M, [0, 0.45, 0]), b = pt(M, [0, 3.0, 0]); b[1] = Math.max(0.12, b[1]); halo(L, a, 1.25, cam, 0.6); for (let i = 1; i < 6; i++) { const u = i / 6; halo(L, [mel(a[0], b[0], u), Math.max(0.1, mel(a[1], b[1], u)), mel(a[2], b[2], u)], 0.7 + 1.5 * u, cam, 0.34 * (1 - 0.8 * u), true, 0.4 + 0.5 * u); } } else { const a = acteurs(d, T)[0], M = tr(a.sq.coudeD, [0, -0.5, 0.06], [PI / 2, 0, 0]); torche(L, M, 1); halo(L, pt(M, [0, 0.45, 0]), 1.3, cam, 0.6); } }
    if (pl === "ouvre") { const k = k01(T, e.ecarte, e.ecarte + 0.4); halo(L, [PORTE.x - 0.1, 1.1, 0.5], 2.6 * k + 0.01, cam, 0.5 * k); }
    if (["nuit", "ombre", "lui", "bon", "non1", "salut", "non2", "repete", "pere", "cherches", "loin", "avant1", "avant2"].includes(pl)) veille(L, T, cam);
    if (pl === "lue" || pl === "plus" || pl === "enleve" || pl === "dehors") { const M = chute(d, T); if (M) { casserole(L, M); const v = T - e.tombe; if (v > 0 && v < 0.5) for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.3 + 0.9 * v; bx(L, [0.68 + Math.cos(a) * r, 0.12 + 1.5 * v - 3.4 * v * v + 0.05 * (i % 3), 4.12 + Math.sin(a) * r * 0.7], [0.05, 0.16, 0.03], "#8ACB5E", "herbe", [a, a, v * 6], null, undefined, false); } } }
    if (pl === "effet") {
      // la lumière sort de la tente : des poussières dorées montent, l'eau s'allume
      const k = k01(T, e.deborde - 0.2, e.deborde + 1.0); for (let i = 0; i < 70; i++) { const u = (alea(i * 3) + (T - e.deborde) * (0.1 + 0.1 * alea(i))) % 1, a = alea(i * 7) * PI * 2, r = 1.5 + 7 * u * alea(i * 5 + 1); if (u < 0) continue; const s = 0.07 * Math.sin(PI * u) * k; if (s < 0.008) continue; bx(L, [Math.cos(a) * r, 1 + 8.5 * u, -1.2 + Math.sin(a) * r * 0.55], [s, s, s], i % 3 ? "#FFD98A" : "#FFB45A", "lum", [i, i * 2, T], null, 1.2, false); }
      
    }
  }
  if (ou === "allee") { lucioles(L, T, [0, 3.4, -9], [12, 4.6, 22], 34); if (pl === "rejouent") { const u = T - e.c("rejouent"); herisson(L, [-1.15 + 0.62 * u, 0, 0.75], PI / 2, T); } reflets(L, T, 0.6, -41, -1, "#CFE0FF", 26, 5, 40, -0.28, 0.8); for (const t of toilesDe("allee")) { const c = pt(t.M, [0, 2.2, -0.5]); halo(L, c, 9.5, cam, 0.3, true, 7.5); } }
  if (ou === "tente") { halo(L, [0, 3.4, 3.2], 3.4, cam, 0.42 + 0.03 * Math.sin(T * 2)); for (let i = 0; i < 24; i++) { const u = (alea(i * 3) + T * 0.03) % 1, s = 0.022 + 0.02 * alea(i); bx(L, [(alea(i * 5) - 0.5) * 4.6 + 0.15 * Math.sin(T + i), 0.4 + 3.6 * u, 1.2 + 4.4 * alea(i * 7)], [s, s, s], "#FFE0A0", "lum", [i, i, 0], null, 0.9 * Math.sin(PI * u), false); }
    if (pl === "vide") for (let i = 0; i < 3; i++) { const u = (T * 0.5 + i / 3) % 1; void u; } }
  if (ou === "rive") { const j = pl === "midi" ? k01(T, e.midi, e.midi + 2.6) : 0; brume(L, T, cam, 5.6, 6, 0.34 * (1 - 0.85 * j), -0.15); brume(L, T + 9, cam, -8.4, 6, 0.4 * (1 - 0.9 * j), 0.7); reflets(L, T, 0.4, 3.6, 1, "#D8F2FF", 26, 3.4, 7, -0.44, 0.62 + 0.2 * j); canards(L, T, e.c("ete1")); for (let i = 0; i < 5; i++) { const u = T * 0.5 + i * 1.3, x = -2.4 + ((u * 1.1) % 6), y = 5.6 + 0.4 * Math.sin(u * 2 + i) + 0.35 * i, b = Math.sin(T * 9 + i); for (const s of [-1, 1]) bx(L, [x + s * 0.13, y + 0.04 * b, -7], [0.28, 0.035, 0.1], "#FFFFFF", "mat", [0, 0, s * 0.5 * b], null, undefined, false); } if (pl === "midi") papillons(L, T);
    const ib = pl === "midi" ? 9 : pl === "matin4" ? T - e.c("matin4") : instantBol(d, T, pl), pb = bolDe(ib).p; vapeur(L, [pb[0], Math.max(TABLE.s[1], pb[1]) + 0.2, pb[2]], T, cam.pos, { n: 3, h: 0.6, r: 0.24, force: 0.2, vite: 0.6 }); }
  if (ou === "quai") { lucioles(L, T, [0, 2.6, -2.4], [11, 4, 5], 26); halo(L, [0, 2.2, -3.9], 11, cam, 0.42, true, 8.6); reflets(L, T, 0, 3.8, 1, "#FFB45A", 34, 3.8, 7.5, -0.44, 0.62); reflets(L, T + 5, 2.6, 4.0, 1, "#CFE0FF", 14, 2.4, 7, -0.438, 0.6); for (const x of [-1.6, 1.62]) halo(L, [x, 0.5, 3.0], 1.5, cam, 0.5);
    const u = T - e.checkQ - 0.76; if (pl === "check" && u > 0 && u < 0.9) for (let i = 0; i < 12; i++) { const a = i * 0.524, r = 0.18 + 0.75 * lisse(Math.min(1, u / 0.6)), s = 0.1 * (1 - u / 0.9); bx(L, [-0.02 + r * Math.cos(a), 2.95 + r * Math.sin(a), -3.28], [s * 1.8, s * 0.6, 0.03], i % 2 ? "#FFF2C0" : "#FFC24A", "lum", [0, 0, a], null, 1.2, false); } }
  return L;
}
/** Ce qu'elle a posé près d'elle : sa lampe, allumée dans l'herbe, une gourde, un gobelet qui fume. */
function veille(L: ListeO, T: number, cam: Cam): void {
  const M = tr(null, [0.5, 0.13, 5.0], [PI / 2, 0.0, 1.15]); torche(L, M, 1); const a = pt(M, [0, 0.46, 0]), b = pt(M, [0, 2.4, 0]); halo(L, a, 0.8, cam, 0.5); for (let i = 1; i < 5; i++) { const u = i / 5; halo(L, [mel(a[0], b[0], u), 0.13, mel(a[2], b[2], u)], 0.7 + 1.1 * u, cam, 0.3 * (1 - 0.8 * u), true, 0.35 + 0.3 * u); }
  L.c.push({ m: tr(null, [1.66, 0.27, 4.9], undefined, [0.27, 0.54, 0.27]), c: "#3AA0D8", k: "lisse", nom: false }, { m: tr(null, [1.66, 0.58, 4.9], undefined, [0.18, 0.1, 0.18]), c: "#F6EBD0", k: "lisse", nom: false }, { m: tr(null, [1.24, 0.11, 5.35], undefined, [0.22, 0.22, 0.22]), c: "#E8584A", k: "lisse", nom: false }, { m: tr(null, [1.24, 0.215, 5.35], undefined, [0.18, 0.02, 0.18]), c: "#6A3A22", k: "mat", nom: false });
  vapeur(L, [1.24, 0.24, 5.35], T, cam.pos, { n: 3, h: 0.7, r: 0.3, force: 0.22, vite: 0.5 });
}
/** Une cane et ses trois petits traversent le lac au premier plan (hors des visages, sous la table). */
function canards(L: ListeO, T: number, t0: number): void {
  const X = (((T - t0) * 0.42) % 7) - 1.6;
  for (let i = 0; i < 4; i++) { const g = i ? 0.55 : 1, x = X - (i ? 0.62 + 0.46 * i : 0), M = tr(null, [x, -0.45 + 0.02 * Math.sin(T * 5 + i), 5.35 + 0.08 * Math.sin(i * 2)], [0, PI / 2, 0.04 * Math.sin(T * 5 + i)], g), c = i ? "#FFD84A" : "#FFFFFF"; sp(L, [0, 0.16, 0], [0.42, 0.34, 0.66], c, "mat", undefined, M); bx(L, [0, 0.27, -0.32], [0.16, 0.08, 0.2], c, "mat", [-0.5, 0, 0], M, undefined, false); sp(L, [0, 0.46, 0.25], [0.27, 0.27, 0.27], c, "mat", undefined, M); bx(L, [0, 0.43, 0.42], [0.14, 0.05, 0.15], "#FF8A2A", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) sp(L, [s * 0.11, 0.5, 0.32], [0.045, 0.045, 0.045], "#1A1A20", "lisse", undefined, M); }
}
function papillons(L: ListeO, T: number): void { for (let i = 0; i < 3; i++) { const b = 0.9 * Math.sin(T * 14 + i * 2), p: V3 = [-2.4 + 1.6 * i + 0.4 * Math.sin(T * 1.4 + i), 2.9 + 0.3 * Math.sin(T * 2.2 + i * 2), -1.6]; for (const s of [-1, 1]) bx(L, [p[0] + s * 0.07, p[1], p[2]], [0.15, 0.02, 0.17], ["#FFD24A", "#FFFFFF", "#8AC8FF"][i], "mat", [0, 0.4, s * b], null, undefined, false); } }
export type { OmbrePosee };
void sp; void brasVers; void ORANGE; void T_PRES; void TF; void fen; void trouPorte; void texReflet;
