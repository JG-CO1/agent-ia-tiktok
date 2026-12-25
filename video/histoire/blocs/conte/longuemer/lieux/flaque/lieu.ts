/**
 * Lieu « flaque » : le chapitre 4, à marée basse, à l'heure bleue (la lueur dans l'eau, Lou, le rétroviseur, « Compte ! »).
 * Table des plans : `coupe.ts` ; relief et forme des flaques : `formes.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; reflets, lueur, vague, miroir, objets : `objets.ts` ;
 * textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 * Le reflet est vrai : chaque personnage est dessiné une seconde fois, la tête en bas, sous le trou de la flaque ; la lueur, le nuage et les toits sont très loin derrière lui.
 */
import { eclats, gouttes } from "../../../atelier/decors";
import { liste, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { PI, alea, borne, fen, mel, type V3 } from "../../../fleurs/poses";
import { HEURE, LAMPE, eau, halo, mer, surface, type Grille, type LieuLM } from "../../commun";
import type { Donnees } from "../../temps";
import { mouette, voilier } from "../promenade/objets";
import { H, K, deb, ouDe, type Ou, type Seg } from "./coupe";
import { CIELS, fixe } from "./decor";
import { FLAQUES, YF, Y_EAU, Y_MER, surEau } from "./formes";
import { BOUT, CHEMIN, POINT, casse, defile, gronde, houleA, jeu, lueurA, mouille, pG, pMiroir, touche, troubleA, vagueA } from "./jeu";
import { cielDansEau, crabe, doigt, grains, lueur, miroirDePres, refletDe, reveil, ronds, soirs, trace, type Cam3 } from "./objets";

// ------------------------------------------------------------------ Lumières : l'heure bleue, trois soirs, trois nuances
const la = (p: V3, c: string, i: number, dd = 10): Lampe => ({ p, c, i, dd });
const soir = (ou: Ou): Eclairage => { const [zen, mil, hor] = CIELS[ou]; return { ...HEURE.bleue, ciel: { ...HEURE.bleue.ciel, zen, mil, hor }, envI: 0.36, hemi: ["#8FAAE0", "#5A5A78", 0.78] }; };
const SOIRS = Object.fromEntries((Object.keys(CIELS) as Ou[]).map((o) => [o, soir(o)])) as Record<Ou, Eclairage>;
/** Le crabe des plans FLA-3 et FLA-4 : où il est, ou null. */
function crabeA(d: Donnees, T: number): V3 | null { const s = H.seg(d, T); if (s !== "FLA-3" && s !== "FLA-4") return null; const P = POINT("s1"), x = P[0] - 1.18 * (T - deb(d, "FLA-4") - 0.95); return x < P[0] + 1.75 && x > P[0] - 1.5 ? [x, Y_EAU - 0.045, P[2] - 0.03 + 0.05 * Math.sin(T * 3)] : null; }
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T), ou = ouDe(s), E = SOIRS[ou], k = Math.round(lueurA(d, T) * (1 - 0.5 * troubleA(d, T)) * 30) / 30, P = POINT(ou), G = pG(ou);
  if (ou === "miroir") return { ...E, hemi: ["#A0B6E6", "#6E6A80", 0.95], appoint: [E.appoint[0], s === "RET-9" ? 0.02 : 0.001], lampes: s === "RET-9" ? [la([0, 15, 41], "#FFE9CC", 60, 40), la([-2, 13, 47], "#FFE9CC", 40, 30)] : [la([G[0] + 1.9, 1.25, G[2] - 0.7], "#D8E0FF", 2.4, 7)] }; // l'appoint suit la caméra : il brûlerait ses chaussures
  // la lueur éclaire d'en bas : une lampe au ras de l'eau, plus près d'eux que le point, jamais au-dessus du plafond qui protège les visages
  const compte = s.startsWith("CPT"), q = crabeA(d, T), w = q ? borne((Math.abs(q[0] - P[0]) - 0.35) / 0.75) : 1; // le crabe passe dessus : il cache la lueur, il ne prend pas feu
  return { ...E, lampes: [la([mel(P[0], G[0], compte ? 0 : 0.3), Y_EAU + (compte ? 0.42 : 0.12), mel(P[2], G[2], compte ? 0.06 : 0.34)], LAMPE, (compte ? 6.4 : 2.6) * k * mel(0.45, 1, w), 8), la([P[0], Y_EAU + 0.16, P[2]], LAMPE, (compte ? 0.9 : 1.6) * k * mel(0.06, 1, w), 5)] };
}

// ------------------------------------------------------------------ L'eau
const basse = (G: Grille): Grille => ({ ...G, f: (u, v) => { const q = G.f(u, v); return { ...q, p: [q.p[0], q.p[1] + Y_MER, q.p[2]] }; } });
/** Le nuage et les toits qu'on voit dans chaque flaque : le nuage à côté de la lueur, de l'autre côté des genoux. */
const DANS: Record<Ou, { nuages: Array<[V3, number, number]>; toits: [V3, number, number]; c1: string; c2: string; toit: string }> = (() => {
  const f = (ou: Ou, n: Array<[number, number, number, number]>, c1: string, c2: string, toit: string) => ({ nuages: n.map(([u, v, l, g]) => [surEau(ou, u, v), l, g] as [V3, number, number]), toits: [surEau(ou, 0, 0.92), FLAQUES[ou].rx * 2.3, 0.3] as [V3, number, number], c1, c2, toit });
  return { s1: f("s1", [[-0.62, 0.05, 1.25, 1], [0.62, -0.5, 1.0, 5]], "#E8C4CC", "#A89AC8", "#232A4C"), s2: f("s2", [[-0.78, 0.05, 1.0, 8], [0.5, -0.55, 1.3, 3]], "#FFC8A8", "#C890B0", "#2A2648"), s3: f("s3", [[-0.6, 0.1, 1.5, 6], [0.55, -0.5, 0.9, 2]], "#D8E0E4", "#8EA8C4", "#1E2C48"), lou: f("lou", [[-0.82, 0.0, 0.9, 4], [0.82, -0.1, 1.0, 7]], "#F0CCD0", "#B098C8", "#252A4E"), miroir: f("miroir", [], "#FFFFFF", "#FFFFFF", "#000000"), compte: f("compte", [[-0.8, -0.1, 1.0, 9], [0.84, 0.0, 0.9, 1]], "#B8BCE0", "#7E8AC0", "#1A2142") };
})();

// ------------------------------------------------------------------ Ce qui bouge
const VOL: Array<[number, number, number, number]> = [[-9, 7.5, -16, 0], [8, 9.5, -22, 2.1], [15, 8.2, -9, 4.2]];
function effets(d: Donnees, T: number, cam: Cam3, v: string): ListeO {
  const L = liste(), s = H.seg(d, T) as Seg, k = K(d), a0 = deb(d, s), ou = v as Ou, f = FLAQUES[ou], devant = cam.pos[2] < f.c[1] + f.rz;
  VOL.slice(0, 2 + (f.g % 2)).forEach(([x, y, z, g]) => mouette(L, [f.c[0] + x + 6 * Math.sin(T * 0.33 + g), y + 0.7 * Math.sin(T * 0.8 + g), z + 5 * Math.cos(T * 0.33 + g)], T * 0.33 + g + PI / 2, T, 0.9, g)); voilier(L, [f.c[0] - 34, Y_MER, -78], T);
  if (ou === "miroir") { const q = defile(d, T); miroirDePres(L, cam, T, s === "RET-9" ? 0.6 + 0.4 * q : 0.5); return L; }
  // ---- dans l'eau : le ciel à l'envers, le double de chacun, la lueur
  const gens = jeu(d, T), P = POINT(ou), h = houleA(d, T); refletDe(L, gens, T, h);
  const D = DANS[ou], glisse = 0.05 * Math.sin(T * 0.23); cielDansEau(L, cam.pos, { ...D, nuages: D.nuages.map(([p, l, g]) => [[p[0] + glisse, p[1], devant ? p[2] : 2 * f.c[1] - p[2]], l, g] as [V3, number, number]), toits: devant ? D.toits : undefined });
  if (devant) lueur(L, cam.pos, P, Math.round(lueurA(d, T) * 30) / 30, T, troubleA(d, T) + h * 3);
  // ---- la vie du bord de l'eau
  if (s === "FLA-2") ronds(L, T, a0 + 0.5, [P[0] + 1.1, 0, P[2] - 0.4], { r: 0.5, k: 0.5 });
  const p = crabeA(d, T); if (p) { const x = p[0]; crabe(L, p, 0.12 * Math.sin(T * 5), T, 1.5, 0.3); crabeALEnvers(L, p, T); for (let i = 0; i < 3; i++) ronds(L, T, Math.floor(T * 2.5 - i) / 2.5, [x + 0.47 * i * 0.9 + 0.1, 0, p[2]], { n: 1, r: 0.22, duree: 0.9, k: 0.4 }); }
  if (s === "FLA-6" || s === "FLA-7") ronds(L, T, touche(d), [BOUT()[0] + 0.03, 0, BOUT()[2] - 0.08], { n: 4, r: 1.0, duree: 1.7, k: 0.9 });
  if (s === "FLA-7") { const w = 0.9 * fen(T, k.derriere + 0.08, k.derriere + 0.26, k.derriere + 0.4, k.derriere + 0.62); if (w > 0.02) { const q: V3 = [f.c[0] - 3.9 + 3.2 * (T - k.derriere - 0.35), 10.1, 28.4]; halo(L, q, cam.pos, 3.8, w); halo(L, q, cam.pos, 1.7, w); } } // une lueur frôle un toit, une demi-seconde
  if (ou === "s2" || ou === "s3") { reveil(L, [pG(ou)[0] + 1.25, YF + 0.02, pG(ou)[2] - 0.35], PI + 0.32, T); soirs(L, [pG(ou)[0] + 0.92, YF + 0.03, pG(ou)[2] - 0.62], ou === "s2" ? 2 : T > k.apres - 0.04 ? 3 : 2); }
  if (s === "CPT-4") { const p: V3 = [P[0] + 2.0 - 0.3 * (T - a0), YF, 2.05]; crabe(L, p, 0.3, T, 1.2, 0.8); }
  // ---- la plage gronde, la vague fine arrive
  const g = gronde(d, T); if (g > 0.02) { const q = pG(ou); grains(L, T, [q[0] - 0.7, YF, q[2] - 0.3], [6.4, 4.2], g, 210); if (s === "RET-10" || s === "RET-12") for (let i = 0; i < 5; i++) ronds(L, T, Math.floor(T * 3.2 - i) / 3.2, [f.c[0] + (alea(i + Math.floor(T * 3.2 - i)) - 0.5) * 3.4, 0, f.c[1] + (alea(i * 3 + Math.floor(T * 3.2 - i)) - 0.5) * 1.5], { n: 1, r: 0.35, duree: 1.2, k: 0.7 * g }); }
  const w = mouille(d, T); if (w > 0) trace(L, CHEMIN, w);
  const o = vagueA(d, T); if (o && o.a > 0.08 && T < casse(d)) { const G = doigt(o), q = G.f(1, 0).p; for (let i = 0; i < 16; i++) { const u = (T * 2.4 + i / 16) % 1, e = 0.05 + 0.05 * alea(i); sp(L, [q[0] + (alea(i * 3) - 0.5) * 0.5 - 0.2 * u, q[1] + 0.5 * 4 * u * (1 - u) * alea(i * 7), q[2] + (alea(i * 5) - 0.5) * 0.4], [e, e, e], "#DDF2F8", "lisse"); } }
  const c = casse(d); if (T > c && (s === "RET-12" || s === "RET-13" || s === "RET-14")) { const m = pMiroir(d, c); eclats(L, T, c, [m[0], m[1], m[2] - 0.12], { n: 46, v: 2.1, dir: [-0.2, 0.55, -0.95], c: ["#DCE8F6", "#A8BCE0", "#F4F8FF"], k: "metal", e: 0.12, sol: YF, temps: 0.42, g: 7 }); gouttes(L, c + (T - c) * 0.45, c, [m[0], m[1] + 0.05, m[2] - 0.16], { n: 40, v: 2.4, dir: [-0.2, 0.6, -0.95], c: "#BFE4F0", e: 0.085, sol: YF, duree: 0.2 }); }
  return L;
}
/** Le ventre du crabe, dans l'eau. */
function crabeALEnvers(L: ListeO, p: V3, T: number): void { const R = liste(); crabe(R, p, 0.12 * Math.sin(T * 5), T, 1.5, 0.3); for (const k of ["b", "c", "s"] as const) for (const x of R[k]) { const m = x.m.clone(), e = m.elements; e[13] = 2 * Y_EAU - e[13] - 0.02; L[k].push({ ...x, m }); } }

export const LIEU: LieuLM = {
  id: "flaque",
  ou: (d, T) => ouDe(H.seg(d, T)),
  acteurs: jeu,
  fixe,
  effets,
  lumiere: (d, T) => eclairage(d, T),
  eaux: (d, T, v) => {
    const ou = v as Ou, g = gronde(d, T), s = H.seg(d, T), o = vagueA(d, T), E = [eau("mer", basse(surface(mer(T, { amp: 0.42 + 2.4 * g, cx: FLAQUES[ou].c[0] }), { zMax: -2 })))];
    if (o && o.a > 0.045 && (s === "RET-11" || s === "RET-12" || s === "RET-13" || s === "RET-14")) E.push(eau("doigt", doigt(o), { ech: 1.3, opac: 0.93, ordre: 15 })); return E;
  },
  champs: (v) => ({ dune: v === "miroir" }),
};
