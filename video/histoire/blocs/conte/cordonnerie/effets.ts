/** « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — ce qui bouge sans être quelqu'un : feuilles, poussière des semelles, chaussures d'étagère, film de lumière, saisons, empreintes d'or. PUR. */
import { mainDe } from "../physique/mouvement";
import { PI, alea, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import type { ActeurM } from "../atelier/persos";
import { VELO, VELO_RY, acteurs, basketCord, chienP } from "./acteurs";
import { bx, carton, cy, devant, eclats, feuilles, impacts, liste, neige, nuance, pluie, poussiere, pq, rai, repere, sp, suspension, touffes, type ListeO } from "./outils";
import { E, EM, EMP, ENCL, H, H_ENCL, J_FILE, MUR_C, PENTE, TRONC, type Donnees } from "./histoire";
import { CREUX, PELOUSE, YE } from "./lieux";
import { basket, cartablePose, chien, empreintes, paire, telephoneEcran, valise, velo, vrac } from "./objets";
import { texEmpreinte, texLueur, texNeige } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
export const miniature = (cam: { fov: number }): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g), fr = (x: number) => x - Math.floor(x);
const mix = (a: string, b: string, k: number): string => { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `#${A.map((v, i) => Math.round(mel(v, B[i], Math.min(1, Math.max(0, k)))).toString(16).padStart(2, "0")).join("")}`; };
const ROUSSES = ["#E8872E", "#D8582A", "#F2B23A", "#C8452A"];

/** Ce que les semelles soulèvent : petits nuages, feuilles qui tournoient derrière elle. */
function trainee(L: ListeO, M: ActeurM | undefined, T: number, v: number, cap: number, pente = 0): void {
  if (!M || v < 0.8) return; const [x, y, z] = M.p, dx = -Math.sin(cap), dz = -Math.cos(cap);
  for (let i = 0; i < 10; i++) { const u = fr(T * 2.1 + i / 10), r = 0.35 + 1.5 * u, e = 0.05 + 0.26 * Math.sin(PI * u); sp(L, [x + dx * r + 0.3 * (alea(i) - 0.5), y + pente * r * -dz + 0.08 + 0.32 * u, z + dz * r + 0.3 * (alea(i * 3) - 0.5)], [e, e * 0.8, e], "#F4E6CE", "sans"); }
  for (let i = 0; i < 16; i++) { const u = fr(T * (0.9 + 0.5 * alea(i)) + alea(i * 5)), r = 0.2 + 2.7 * u, a = T * 6 + i * 2; bx(L, [x + dx * r + (0.25 + 0.6 * u) * Math.sin(a), y + pente * r * -dz + 0.12 + 1.0 * Math.sin(PI * u) * (0.4 + alea(i * 7)), z + dz * r + (0.2 + 0.4 * u) * Math.cos(a)], [0.19, 0.016, 0.13], ROUSSES[i % 4], "mat", [a, a * 0.7, i], null, undefined, false); }
}
const manonDe = (d: Donnees, T: number) => acteurs(d, T).find((a) => a.id === "manon");
/** Vitesse et cap de Manon, mesurés sur deux images. */
const allure = (d: Donnees, T: number): [number, number] => { const a = manonDe(d, T), b = manonDe(d, T - 1 / 30); if (!a || !b) return [0, 0]; const x = a.p[0] - b.p[0], z = a.p[2] - b.p[2], v = Math.hypot(x, z) * 30; return v > 9 ? [0, 0] : [v, Math.atan2(x, z)]; };

/** Rien ne passe devant un visage : on retire de `G` ce qui tombe entre l'objectif et une tête. */
function degage(L: ListeO, G: ListeO, d: Donnees, T: number, cam: Cam): void {
  const C = cam.pos, tetes = acteurs(d, T).map((a) => { const e = a.sq.tete.elements, v = [e[12] + 0.5 * e[4] - C[0], e[13] + 0.5 * e[5] - C[1], e[14] + 0.5 * e[6] - C[2]], D = Math.hypot(v[0], v[1], v[2]); return { v: v.map((q) => q / D), D, r: 0.74 * Math.hypot(e[4], e[5], e[6]) }; });
  for (const b of G.b) { const e = b.m.elements, w = [e[12] - C[0], e[13] - C[1], e[14] - C[2]]; if (!tetes.some(({ v, D, r }) => { const t = w[0] * v[0] + w[1] * v[1] + w[2] * v[2]; return t > 0.05 && t < D + 0.3 && (Math.hypot(w[0] - t * v[0], w[1] - t * v[1], w[2] - t * v[2]) * D) / t < r; })) L.b.push(b); }
  L.s.push(...G.s); L.c.push(...G.c); L.p.push(...G.p);
}
/** Le houppier du platane : `f` = feuillage 0 (nu) .. 1, couleur. */
export function houppier(L: ListeO, p: V3, T: number, c: string, f: number): void {
  if (f < 0.03) return; for (let i = 0; i < 40; i++) { const u = (i + 0.5) / 40, a = i * 2.4, r = Math.sqrt(1 - (2 * u - 1) ** 2), s = (0.95 + 0.55 * alea(i * 3)) * mel(0.35, 1, f); if (alea(i * 17) > f + 0.02) continue; bx(L, [p[0] + 2.7 * r * Math.sin(a) + 0.05 * h(T, 1.1, i), p[1] + 6.7 + 1.75 * (2 * u - 1), p[2] + 2.5 * r * Math.cos(a)], [s, s * 0.72, s], nuance(c, 0.8 + 0.42 * alea(i * 5)), "herbe", [0.3 * (alea(i) - 0.5), a, 0.3 * (alea(i * 9) - 0.5)], null, undefined, "~feuillage"); }
}
/** Poids des saisons de l'effet : automne, hiver, printemps, été (pluie), automne (fondus doux). */
export function saison(d: Donnees, T: number): { aut: number; hiv: number; pri: number; ete: number } { const s = E(d).sais, D = 0.17, k = (a: number) => k01(T, a - D, a + D), a1 = k(s[1]), a2 = k(s[2]), a3 = k(s[3]), a4 = k(s[4]); return { aut: 1 - a1 + a4, hiv: a1 * (1 - a2), pri: a2 * (1 - a3), ete: a3 * (1 - a4) }; }
const R_C = Math.hypot(EMP[0] - TRONC[0], EMP[2] - TRONC[2]), A0 = Math.atan2(EMP[0] - TRONC[0], EMP[2] - TRONC[2]);
/** La couronne : la paire d'Anaïs, puis onze autres autour du tronc ; `k(i)` = éclat de la i-ème. */
export function couronne(L: ListeO, k: (i: number) => number, y = 0.03, e = 0.66, T = -1): void { for (let i = 0; i < 12; i++) { const a = A0 + (i * PI) / 6, P: V3 = [TRONC[0] + R_C * Math.sin(a), y + 0.001 * i, TRONC[2] + R_C * Math.cos(a)]; if (T >= 0) lueur(L, P, k(i), T, i); if (i) empreintes(L, P, a + PI / 2, k(i), e, 0.24); else empreintes(L, [EMP[0], y, EMP[2] - 0.16], PI, k(0), 0.92, 0.278); } }

/** Au-dessus d'une paire allumée : un voile d'or debout et des grains qui montent (lisibles même au ras du sol). */
function lueur(L: ListeO, P: V3, k: number, T: number, i: number): void {
  if (k < 0.05) return; pq(L, [P[0], P[1] + 0.52, P[2]], [0.95, 1.05 * k], texLueur(), { r: [0, PI, 0], alpha: true, opac: Math.round(k * 0.5 * 20) / 20, brut: 1.12 });
  for (let j = 0; j < 5; j++) { const u = fr(T * (0.42 + 0.16 * alea(i * 7 + j)) + alea(i * 11 + j * 3)), s = 0.085 * k * Math.sin(PI * u) ** 0.6; if (s > 0.012) sp(L, [P[0] + 0.62 * (alea(i * 5 + j) - 0.5) + 0.05 * h(T, 2, j), P[1] + 0.08 + 1.35 * u, P[2] + 0.4 * (alea(i * 3 + j) - 0.5)], [s, s, s], "#FFC23A", "lum", undefined, null, 1.1); }
}
/** Éclat de la paire la plus proche d'un brin d'herbe (0 s'il n'est pas sur la couronne) : là, l'herbe s'efface. */
function surOr(x: number, z: number, k: (i: number) => number): number { const X = x - TRONC[0], Z = z - TRONC[2], r = Math.hypot(X, Z); if (Math.abs(r - R_C) > 0.36) return 0; return k((((Math.round((Math.atan2(X, Z) - A0) / (PI / 6)) % 12) + 12) % 12)); }
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T); if (ou === "chambre" && p === "s3p4") carton(L, [0.5, 0, -0.85], [1.3, 0.86 * 0.62, 1.0], 0.06); return L;
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T), e = E(d), mini = miniature(cam);
  if (ou === "pente" || ou === "coin" || ou === "quartier" || ou === "devanture") {
    const [v, cap] = allure(d, T), M = manonDe(d, T), q = M?.p ?? [0, 0, 0]; const G = liste(); trainee(G, M, T, v, cap, ou === "pente" ? PENTE : 0); feuilles(G, T, { c: [q[0], q[1] + 3.2, q[2] - 1.5], s: [9, 6.6, 8] }, 42, ROUSSES, 1.1); degage(L, G, d, T, cam);
    if (p === "s1p1") { const c = chienP(T, e.c("s1p1")); chien(L, c.p, -0.75, T, c.s, Math.max(0, h(T, 15))); }
    // une branche rousse, floue, tout près de l'objectif
    if (!mini && (p === "s5p1" || p === "s6p2")) for (let i = 0; i < 9; i++) { const c = devant(cam, -0.98 + 0.13 * i + 0.02 * h(T, 1.4, i), -0.99 + 0.07 * (i % 3), 2.2); bx(L, c, [0.26, 0.02, 0.18], ROUSSES[i % 4], "mat", [0.8 + i, i * 1.7, 0.4], null, undefined, false); }
    return L;
  }
  if (ou === "chambre") {
    poussiere(L, T, { c: [0.2, 2, 0.6], s: [4, 3, 3] }, 34); rai(L, [-2.6, 5.2, -0.6], [0.4, 0.2, 1.2], 1.0, cam.pos, 0.15);
    if (p === "s3p2") { const a = acteurs(d, T).find((x) => x.id === "anais"); if (a) { const m = pt(mainDe(a.sq as never, "g"), [0, 0, 0]), b = pt(a.sq.racine, [0.86, 0, -0.42]); valise(L, [b[0], 0, b[2]], a.ry, 0); void m; } }
    if (p === "s3p2" || p === "s3p3") paire(L, repere([-1.05, 0.03, p === "s3p2" ? 2.1 : 1.75], 0.35, 0.86), T, { trou: true, lac: 0.05, lang: 0.15 }, { lac: 0.05, lang: 0.1 });
    if (p === "s3p3") velo(L, tr(null, VELO, [0, VELO_RY, 0]), -T * 5); return L;
  }
  if (ou === "cordonnerie") {
    // les chaussures dépareillées battent du pied, chacune à sa façon ; au coup de marteau, toutes sursautent
    const sur = fen(T, e.coup, e.coup + 0.05, e.coup + 0.1, e.coup + 0.32), tous = p === "s4p3" ? k01(T, e.or - 0.1, e.or + 0.2) : 0, bat = (i: number) => mel(0.42 * Math.max(0, h(T, 6.6, (i % 4) * 1.57)) * (alea(i * 3) > 0.3 ? 1 : 0), 0.46 * Math.max(0, h(T, 6.6)), tous) + 0.5 * sur; let i = 0;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { i++; const x = -2.42 + k * 0.538; vrac(L, [x, YE(r) + 0.02 * 0 + 0.12 * sur, MUR_C + 0.24], 0.25 * (alea(i) - 0.5), i, bat(i), 0.9); }
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { i++; vrac(L, [s * 2.52, YE(r) + 0.12 * sur, -1.3 + k * 0.62], -s * (PI / 2) + 0.2 * (alea(i) - 0.5), i, bat(i), 0.9); }
    const B = basketCord(d, T); basket(L, B.M, 1, T, { trou: T < e.coup - 0.05, lac: B.k > 0.5 ? 0.55 + 0.3 * h(T, 3) : 0.2, lang: 0.4 }); basket(L, tr(null, [-1.86, 0.91 + 0.137 * EM, 0.86], [0, 1.15, 0], EM), -1, T, { lac: 0.3 + 0.5 * tous, lang: 0.3 + 0.4 * tous, nez: 0.35 * Math.max(0, h(T, 6.6)) * (T > e.coup ? 1 : 0) });
    if (T >= e.coup && T < e.coup + 0.5) { eclats(L, T, e.coup, [ENCL[0] + 0.02, H_ENCL + 0.24, ENCL[2] + 0.2], { n: 16, v: 2.4, dir: [0, 0.7, 0.5], c: ["#FFE9A0", "#FFC84A"], k: "mat", e: 0.06, sol: H_ENCL }); }
    poussiere(L, T, { c: [0.3, 2.2, 0.9], s: [4, 3, 2.4] }, 44, "#FFD9A0", 1.2);
    // le film de lumière : rien que des pas, qui montent de la semelle et passent au-dessus de leurs têtes
    if (p === "s4p3") for (let k = 0; k < 20; k++) { const a = e.film + 0.1 + k * 0.115, o = k01(T, a, a + 0.22); if (o < 0.04) continue; const u = k / 19, w = Math.min(1, u / 0.42), z = Math.max(0, (u - 0.42) / 0.58), x = 0.4 + 0.24 * lisse(Math.min(1, w * 4)) + 0.04 * Math.sin(w * 5) - 1.9 * lisse(z), y = 1.86 + 1.5 * w + 0.55 * Math.sin(z * PI * 0.75) + 0.04 * h(T, 2.4, k), tg = mel(0, 1.5, lisse(Math.min(1, z * 2.4))), s = k % 2 ? 1 : -1, c = Math.round(o * (0.72 + 0.28 * h(T, 2.2, -k * 0.6)) * 20) / 20; L.p.push({ m: tr(null, [x + s * 0.11 * Math.cos(tg), y + s * 0.11 * Math.sin(tg), 0.98 + 0.25 * z], [0, 0, tg], [0.25 * s, 0.38, 1]), tex: texEmpreinte(), alpha: true, additif: true, opac: c, brut: 1.1 }); }
    return L;
  }
  if (ou === "appel") { const G = liste(); feuilles(G, T, { c: [-2.4, 3, -0.8], s: [4, 6, 3] }, 16, ROUSSES, 0.7); degage(L, G, d, T, cam); poussiere(L, T, { c: [1.8, 2.4, -0.4], s: [2.6, 3, 2] }, 18); suspension(L, [2.35, 3.9, -1.3], 6.6, "#F2B830", 1); return L; }
  // ---------------------------------------------------------------- l'école : l'arbre et ses saisons
  const ef = p === "s10p3", s = ef ? saison(d, T) : { aut: 1, hiv: 0, pri: 0, ete: 0 }, souv = p === "s9p1" || p === "s9p2" || p === "s10p1" || p === "s10p2", base = souv ? "#D8B04A" : "#E8872E", c = mix(mix(mix(base, "#C9A98A", s.hiv), "#FFB6D0", s.pri), "#5DB04A", s.ete);
  houppier(L, TRONC, T, c, mini ? 1 : 1 - 0.97 * s.hiv);
  const Z = { c: [0.4, 3.3, -0.4] as V3, s: [7.5, 6.8, 7] as V3 }, nb = (k: number, n: number) => Math.round(k * n);
  const V = liste(); if (s.aut > 0.05) feuilles(V, T, Z, nb(s.aut, ef ? 60 : 24), ROUSSES, ef ? 1.7 : 0.75); if (s.pri > 0.05) feuilles(V, T, Z, nb(s.pri, 60), ["#FFC4DA", "#FFFFFF", "#FF9ABF"], 1.2); if (s.hiv > 0.05) neige(V, T, { c: [0, 3, -3], s: [9, 6.5, 11] }, nb(s.hiv, 190), 2.2); if (s.ete > 0.05) { pluie(L, T, { c: [0, 3.2, -2.5], s: [9, 7, 9] }, nb(s.ete, 170)); impacts(L, T, { c: [0, 0.02, -2.4], s: [7, 1, 5] }, nb(s.ete, 26)); }
  degage(L, V, d, T, cam);
  if (s.hiv > 0.03) { const o = Math.round(s.hiv * 20) / 20, P = PELOUSE; pq(L, [(P.x0 + P.x1) / 2, 0.028, (P.z0 + P.z1) / 2], [P.x1 - P.x0 + 0.9, P.z1 - P.z0 + 0.9], texNeige(), { r: [-PI / 2, 0, 0], alpha: true, opac: o, rug: 0.95 }); pq(L, [0, 0.021, -6.4], [11, 5.2], texNeige(), { r: [-PI / 2, 0, 0], alpha: true, opac: Math.round(o * 14) / 20, rug: 0.95 }); }
  if (s.pri > 0.05) for (let i = 0; i < 46; i++) { const x = PELOUSE.x0 + 0.3 + alea(i * 3) * 5.8, z = PELOUSE.z0 + 0.25 + alea(i * 7) * 4, q = 0.16 * s.pri; if (Math.abs(x - TRONC[0]) < 0.8 && Math.abs(z) < 0.8) continue; sp(L, [x, 0.06 + q * 0.7, z], [q, q, q], ["#FF8AB0", "#FFD24A", "#FFFFFF"][i % 3], "laine"); }
  // l'herbe, partout sauf là
  const pouls = 0.86 + 0.14 * h(T, 2.1), a0 = e.sais[0] + 0.15, eclat = mini ? undefined : ef ? (i: number) => k01(T, mel(a0, e.fille, i / 12), mel(a0, e.fille, i / 12) + 0.35) : p === "s13p1" ? (i: number) => (i ? 0.85 : 1) * pouls : undefined;
  const g = mix(mix("#6FAE46", "#B8C4C8", s.hiv), "#5EC04A", s.pri), G = liste(); touffes(G, 0.7, 0.5, 6.0, 4.2, 150, T, g, 0, 5); for (let i = 0; i < 46; i++) { const a = (i / 46) * 2 * PI; touffes(G, EMP[0] + 0.62 * Math.sin(a), EMP[2] - 0.16 + 0.66 * Math.cos(a), 0.1, 0.1, 1, T, g, 0, i * 11); } for (const b of G.b) { const x = b.m.elements[12], z = b.m.elements[14]; if (CREUX.some((q) => Math.abs(x - q[0]) < 0.25 && Math.abs(z - q[2]) < 0.51)) continue; if (mini && z > 1.35 && Math.abs(x - EMP[0]) < 0.95) continue; if (eclat && surOr(x, z, eclat) > 0.3) continue; if (s.hiv > 0.6 && alea(Math.round(x * 91 + z * 57)) > 0.35) continue; L.b.push(b); }
  // le cartable posé contre l'arbre pendant qu'elle guette
  if (ef && T < Math.min(e.assise, J_FILE(d).t0)) cartablePose(L, [TRONC[0] - 0.02, 0, 0.98], 0.3);
  // EMPREINTES D'OR
  if (mini) couronne(L, (i) => (i ? 0.34 : 1), 0.034);
  else if (p === "s8p2") { const k = k01(T, e.cle2 + 0.02, e.cle2 + 0.4); halo(L, k); }
  else if (ef && eclat) couronne(L, eclat, 0.036 + 0.02 * s.hiv, 0.86, T);
  else if (p === "s12p3") couronne(L, (i) => (i ? 0 : k01(T, e.c("s12p3") + 0.35, e.c("s12p3") + 0.8)), 0.03, 0.86, T);
  else if (p === "s13p1" && eclat) couronne(L, eclat, 0.03, 0.86, T);
  if (!mini && p === "s11p1") { const k = 1 - (1 - Math.min(1, (T - e.c("s11p1")) / 0.3)) ** 3, C = devant(cam, 0.02, mel(-1.3, 0.1, k), 3.1), M = tr(null, C, [Math.atan2(cam.pos[1] - cam.look[1], Math.hypot(cam.pos[0] - cam.look[0], cam.pos[2] - cam.look[2])) * -1, Math.atan2(cam.pos[0] - C[0], cam.pos[2] - C[2]), 0.05 + 0.015 * h(T, 2.3)], 0.92, "YXZ"); telephoneEcran(L, M, T < e.appel - 0.1 ? 0 : 1); mainTel(L, M); }
  if (!mini && p === "s7p2") for (let i = 0; i < 6; i++) { const q = devant(cam, -0.98 + 0.13 * i + 0.02 * h(T, 1.4, i), 1.05 - 0.05 * (i % 3), 2.1); bx(L, q, [0.28, 0.02, 0.19], ROUSSES[i % 4], "mat", [0.8 + i, i * 1.7, 0.4], null, undefined, false); }
  return L;
}
/** Lueur chaude autour des deux semelles posées. */
function halo(L: ListeO, k: number): void { if (k < 0.04) return; empreintes(L, [EMP[0], 0.032, EMP[2] - 0.16], PI, k * 0.9, 1.22, 0.21); }
/** La main de Manon qui tient le téléphone (elle sort du bas du cadre). */
function mainTel(L: ListeO, M: ReturnType<typeof tr>): void { const P = "#F6CDAE"; bx(L, [0.12, -1.2, -0.28], [0.62, 1.1, 0.34], P, "peau", [0, 0, -0.1], M, undefined, false); bx(L, [0.2, -1.95, -0.3], [0.74, 1.0, 0.5], "#FFE08A", "tissu", [0, 0, -0.1], M, undefined, false); bx(L, [0.55, -0.62, 0.0], [0.17, 0.52, 0.22], P, "peau", [0, 0, 0.12], M, undefined, false); for (let i = 0; i < 4; i++) bx(L, [-0.55, -0.88 + i * 0.2, -0.02], [0.17, 0.17, 0.3], P, "peau", undefined, M, undefined, false); void cy; }
