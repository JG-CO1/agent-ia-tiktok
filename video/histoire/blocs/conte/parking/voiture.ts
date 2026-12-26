/**
 * « Le parking des derniers voyages » (parking-voiture) — LES VOITURES : la VERTE (ronde, cabossée, rayure en forme de poisson, valises et bouée sur le toit),
 * ses sièges, son petit chien en plastique, son rétroviseur ouvert ; les vieilles voitures d'à côté (inventées) ; et les VITRES : de l'eau de lumière où défile une saison.
 * Une vitre = une plaque de couleur (vue au croquis) + une fiche `Vitre`, dessinée par UN SEUL appel dans `Decor.tsx`. PUR.
 */
import { PI, V, alea, k01, mel, pt, respireV, tours, tr, type M4, type V3 } from "./histoire";
import { bx, cy, nuance, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { texPlaque } from "./toile";

/** Saisons des vitres. */
export const S = { ete: 0, neige: 1, pluie: 2, couchant: 3, tunnel: 4, mer: 5, nuit: 6, automne: 7, printemps: 8, noel: 9, station: 10 } as const;
export const TEINTE = ["#FFC24A", "#CFE2F6", "#6E88A6", "#FF7A48", "#C86A20", "#36C0D8", "#2A3E8C", "#E8802E", "#FFB0CC", "#3A4C9C", "#E8D8A0"];
export type Vitre = { /** repère de la plaque, déjà mis à l'échelle [largeur, hauteur, 1] */ m: M4; s: number; /** origine du paysage (u) et taille */ u0: number; v0: number; l: number; h: number; /** décalage de temps */ dec: number; /** sens du défilement : ±1 ; 2 = il s'ouvre au centre (pare-brise) */ sens: number; /** grossissement */ ech: number; /** éclat */ lum: number };
export type Lv = ListeO & { v?: Vitre[] };
/** Pose une vitre : centre `p`, taille [l, h], face vers +z local. */
export function vitre(L: Lv, M: M4 | null, p: V3, l: number, h: number, r: V3 | undefined, s: number, o: { dec?: number; sens?: number; u0?: number; v0?: number; ech?: number; lum?: number; fond?: boolean } = {}): void {
  if (o.fond !== false) bx(L, [0, 0, -0.014], [l, h, 0.012], TEINTE[s], "lum", undefined, tr(M, p, r), 0.8, false);
  (L.v ??= []).push({ m: tr(M, p, r, [l, h, 1]), s, u0: o.u0 ?? 0, v0: o.v0 ?? h / 2, l, h, dec: o.dec ?? 0, sens: o.sens ?? 1, ech: o.ech ?? 1, lum: o.lum ?? 1 });
}
const B = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "tole", r?: V3, nom: string | false = false, lum?: number): void => bx(L, p, s, c, k, r, M, lum, nom);
const C = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "tole", r?: V3): void => cy(L, p, s, c, k, r, M, undefined, false);
const O = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "tole", r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
const T2 = (L: ListeO, M: M4, a: V3, b: V3, e: number, c: string, k: Fam = "tole"): void => tube(L, pt(M, a), pt(M, b), e, c, k);

export const VERT = "#23A455", VERT_F = "#157A3C", VERT_C = "#4CC878", CREME = "#F6E9C6", CHROME = "#DCE4EC";
// ------------------------------------------------------------------ Roue
/** Une roue qui tourne : pneu, enjoliveur, cinq trous, une pastille rouge (on voit le tour) et un léger filé. `a` = angle (rad) ; axe le long de x. */
export function roue(L: ListeO, M: M4, x: number, z: number, a: number, file = 1, c = CHROME): void {
  const s = Math.sign(x), R = tr(M, [x, V.roue, z], [a, 0, 0]), d = 2 * V.roue;
  C(L, R, [0, 0, 0], [d, 0.3, d], "#22242A", "cuir", [0, 0, PI / 2]);
  for (let i = 0; i < 12; i++) { const q = (i * PI) / 6; B(L, R, [0, Math.cos(q) * V.roue * 0.985, Math.sin(q) * V.roue * 0.985], [0.28, 0.035, 0.09], "#34373E", "cuir", [q, 0, 0]); }
  C(L, R, [s * 0.1, 0, 0], [d * 0.72, 0.14, d * 0.72], "#8C949E", "metal", [0, 0, PI / 2]); C(L, R, [s * 0.15, 0, 0], [d * 0.62, 0.08, d * 0.62], c, "metal", [0, 0, PI / 2]); O(L, R, [s * 0.18, 0, 0], [0.12, 0.26, 0.26], CREME, "lisse");
  for (let i = 0; i < 5; i++) { const q = (i * 2 * PI) / 5; B(L, R, [s * 0.185, Math.cos(q) * 0.195, Math.sin(q) * 0.195], [0.03, 0.09, 0.075], "#3A4048", "mat", [q, 0, 0]); }
  B(L, R, [s * 0.2, 0.2, 0], [0.035, 0.15, 0.13], "#F03A2E", "lum", undefined, false, 0.75);
  if (file > 0) for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const q = a + i * 2.1 + k * 0.24, r = 0.2 + 0.075 * i; B(L, tr(M, [x, V.roue, z]), [s * 0.215, Math.cos(q) * r, Math.sin(q) * r], [0.012, 0.03, 0.09], "#FFFFFF", "lum", [q, 0, 0], false, 0.5 - 0.12 * k); }
}
// ------------------------------------------------------------------ La rayure en forme de poisson
/** Repère : plan de la portière, x local = vers l'arrière (−z de la voiture), y = haut, z = dehors. ≈ 0,95 u de long. */
export const POISSON: V3[] = [[0.46, 0.0, 0], [0.33, 0.125, 0], [0.13, 0.175, 0], [-0.08, 0.13, 0], [-0.26, 0.0, 0], [-0.46, -0.16, 0], [-0.4, 0.0, 0], [-0.46, 0.17, 0], [-0.26, 0.0, 0], [-0.08, -0.13, 0], [0.13, -0.17, 0], [0.33, -0.12, 0], [0.46, 0.0, 0]];
export function poisson(L: ListeO, M: M4, e = 1, c = "#F2F7E6"): void {
  for (let i = 0; i + 1 < POISSON.length; i++) { const a = POISSON[i], b = POISSON[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); B(L, M, [((a[0] + b[0]) / 2) * e, ((a[1] + b[1]) / 2) * e, 0.012], [l * e + 0.03, 0.036 * e, 0.022], c, "mat", [0, 0, Math.atan2(dy, dx)]); }
  B(L, M, [0.27 * e, 0.045 * e, 0.012], [0.05 * e, 0.05 * e, 0.024], c, "mat"); for (let i = 0; i < 2; i++) B(L, M, [(0.08 - 0.12 * i) * e, 0, 0.011], [0.024 * e, 0.12 * e, 0.02], c, "mat", [0, 0, 0.35]);
}
/** Point du monde sur le tracé du poisson, `u` de 0 à 1 (le doigt le suit). */
export const surPoisson = (M: M4, u: number, e = 1): V3 => { const n = POISSON.length - 1, x = Math.max(0, Math.min(0.9999, u)) * n, i = Math.floor(x), k = x - i, a = POISSON[i], b = POISSON[i + 1]; return pt(M, [mel(a[0], b[0], k) * e, mel(a[1], b[1], k) * e, 0.05]); };

// ------------------------------------------------------------------ LA VERTE
export type Verte = {
  /** opaque : toutes les vitres sont des paysages (on ne voit pas dedans) ; ouvert : on voit la famille, seules les vitres du fond défilent ; route : fenêtres baissées, le vrai paysage est dehors */
  vitres: "opaque" | "ouvert" | "route"; /** côté du fond (−1 ou 1) en mode ouvert */ fond?: 1 | -1;
  /** portière arrière +x : angle (rad) */ porte?: number; /** l'avant (capot, tableau de bord, sièges avant) n'est pas dessiné : la caméra est dedans */ coupe?: boolean;
  dedans?: boolean; /** vitesse des roues 0..1 */ v?: number; /** clignotant */ clign?: boolean; phares?: number; /** le chien hoche la tête 0..1, et tourne la tête (rad) */ chien?: number; chienRy?: number; bagages?: boolean; saison?: number;
  /** direction du volant (rad) */ vol?: number; /** on ne dessine pas le rétroviseur */ sansRetro?: boolean;
};
const N = (s: string): string => s;
export const portePivot = (M: M4, a: number): M4 => tr(M, [V.me - 0.03, 0, V.pz0], [0, a, 0]);
/** Repère du poisson sur la portière (x local vers l'arrière). */
export const M_POISSON = (M: M4, a = 0): M4 => tr(portePivot(M, a), [0.07, 0.84, 0.94], [0, PI / 2, 0]);
export function verte(L: Lv, M: M4, T: number, o: Verte): void {
  const s0 = o.saison ?? S.ete, v = o.v ?? 1, ang = tours(T, v), G = tr(M, [0, respireV(T) * v, 0], [0.004 * Math.sin(T * 13) * v, 0, 0.006 * Math.sin(T * 17) * v]);
  for (const x of [-1, 1]) { if (!o.coupe) roue(L, M, x * (V.me - 0.06), V.rav, ang, v); roue(L, M, x * (V.me - 0.06), V.rar, ang, v); }
  const zAv = o.coupe ? 2.1 : 2.3;
  // plancher, bas de caisse
  B(L, G, [0, V.sol - 0.05, (zAv - 2.7) / 2], [2 * V.mi, 0.1, zAv + 2.7], "#4A4038", "tissu", undefined, N("plancher"));
  // flancs (sous les vitres)
  for (const x of [-1, 1]) {
    const cote = (z0: number, z1: number, y0 = 0.5, c = VERT) => { B(L, G, [x * (V.me - 0.05), (y0 + V.belt) / 2, (z0 + z1) / 2], [0.12, V.belt - y0, z1 - z0], c, "lisse", undefined, N("flanc")); };
    if (!o.coupe) { cote(1.2, 2.5, 0.62); cote(V.pz1 + 0.04, 1.18); } else cote(V.pz1 + 0.04, 2.1);
    if (x < 0) cote(V.pz0, V.pz1);
    cote(-2.72, V.pz0 - 0.02, 0.62);
    // bas de caisse, baguette crème, ligne de portières, poignée
    B(L, G, [x * (V.me - 0.07), 0.46, 0.0], [0.13, 0.14, 2.7], VERT_F, "lisse"); if (!o.coupe) B(L, G, [x * (V.me + 0.012), 0.74, 1.0], [0.035, 0.07, 2.0], CREME, "lisse"); B(L, G, [x * (V.me + 0.012), 0.74, -2.2], [0.035, 0.07, 0.9], CREME, "lisse");
    if (x < 0) { B(L, G, [x * (V.me + 0.012), 0.74, -0.87], [0.035, 0.07, 1.64], CREME, "lisse"); B(L, G, [x * (V.me + 0.03), 1.05, -0.28], [0.06, 0.06, 0.26], CHROME, "metal"); }
    if (!o.coupe) B(L, G, [x * (V.me + 0.03), 1.05, 0.95], [0.06, 0.06, 0.26], CHROME, "metal");
    // ailes rondes
    for (const [z, l] of (o.coupe ? [[V.rar, 1.3]] : [[V.rav, 1.42], [V.rar, 1.36]]) as Array<[number, number]>) { O(L, G, [x * (V.me - 0.16), 0.92, z], [0.66, 0.82, l], VERT, "lisse"); C(L, G, [x * (V.me + 0.03), V.roue + 0.02, z], [1.04, 0.1, 1.04], VERT_F, "lisse", [0, 0, PI / 2]); }
    // montants : avant, milieu, arrière
    if (!o.coupe) T2(L, G, [x * (V.mi + 0.02), V.belt, 1.42], [x * (V.mi - 0.12), V.toit, 0.9], 0.12, VERT, "lisse");
    T2(L, G, [x * (V.mi + 0.03), V.belt, 0.02], [x * (V.mi - 0.1), V.toit, 0.02], 0.12, VERT, "lisse"); T2(L, G, [x * (V.mi + 0.0), V.belt, -2.62], [x * (V.mi - 0.14), V.toit, -2.12], 0.16, VERT, "lisse");
    T2(L, G, [x * (V.mi + 0.03), V.belt, -1.86], [x * (V.mi - 0.1), V.toit, -1.8], 0.12, VERT, "lisse");
    B(L, G, [x * (V.mi - 0.1), V.toit - 0.02, -0.6], [0.12, 0.12, o.coupe ? 3.1 : 3.0], VERT, "lisse");
  }
  // toit rond (deux étages) et son ciel de toit
  B(L, G, [0, V.toit + 0.03, o.coupe ? -0.3 : -0.6], [2.78, 0.09, o.coupe ? 3.6 : 3.04], VERT, "lisse", undefined, N("toit")); O(L, G, [0, V.toit + 0.165, -0.62], [2.94, 0.3, 3.2], VERT, "lisse"); B(L, G, [0, V.toit - 0.03, o.coupe ? -0.3 : -0.6], [2.7, 0.03, o.coupe ? 3.6 : 2.96], "#E8D8B4", "tissu");
  // l'arrière : lunette, coffre rond, pare-chocs, feux
  B(L, G, [0, V.toit - 0.05, -2.14], [2.7, 0.12, 0.12], VERT, "lisse"); O(L, G, [0, 0.98, -2.5], [3.0, 1.0, 0.86], VERT, "lisse"); B(L, G, [0, 0.85, -2.66], [2.9, 0.74, 0.14], VERT, "lisse", undefined, N("coffre")); B(L, G, [0, 0.52, -2.9], [3.1, 0.15, 0.13], CHROME, "metal");
  for (const x of [-1, 1]) C(L, G, [x * 1.24, 0.95, -2.9], [0.3, 0.08, 0.3], "#E0302A", "lum", [PI / 2, 0, 0]);
  // plage arrière et banquette
  B(L, G, [0, 1.3, -2.18], [2.86, 0.07, 0.72], "#5C4A38", "tissu", undefined, N("plage"));
  if (o.dedans || o.vitres !== "opaque") {
    siege(L, G, 0, V.hAr, V.dAr, 3.0, 0.84, 0.92, 3);
    if (!o.coupe) { for (const x of [-0.82, 0.82]) siege(L, G, x, V.hAv, V.dAv, 1.16, 0.86, 1.0, 1); tableau(L, G, T, o); }
    chien(L, tr(G, [-0.5, 1.335, -2.08], undefined, 1.45), T, o.chien ?? 1, o.chienRy ?? 0);
  }
  if (!o.coupe) nez(L, G, T, o);
  // portière arrière, côté +x (charnière à l'arrière)
  const P = portePivot(G, o.porte ?? 0), lp = V.pz1 - V.pz0;
  B(L, P, [-0.02, (0.5 + V.belt) / 2, lp / 2], [0.12, V.belt - 0.5, lp - 0.03], VERT, "lisse", undefined, N("portiere")); B(L, P, [0.045, 0.62, lp / 2], [0.03, 0.07, lp - 0.1], CREME, "lisse"); B(L, P, [0.07, 1.06, lp - 0.24], [0.06, 0.06, 0.26], CHROME, "metal"); B(L, P, [-0.09, 0.86, lp / 2], [0.04, 0.5, lp - 0.2], "#C8A878", "cuir");
  B(L, P, [0.045, 1.0, 0.32], [0.02, 0.2, 0.3], VERT_F, "tole", [0, 0, 0.3]); B(L, P, [0.05, 0.99, 0.33], [0.02, 0.1, 0.16], "#A86A3A", "tole", [0, 0, 0.5]);
  T2(L, P, [-0.05, V.belt, lp - 0.05], [-0.17, V.toit - 0.08, lp - 0.05], 0.07, CHROME, "metal"); T2(L, P, [-0.05, V.belt, 0.06], [-0.17, V.toit - 0.08, 0.06], 0.07, CHROME, "metal"); T2(L, P, [-0.17, V.toit - 0.08, 0.04], [-0.17, V.toit - 0.08, lp - 0.04], 0.07, CHROME, "metal");
  poisson(L, tr(P, [0.045, 0.86, 0.9], [0, PI / 2, 0]), 1.32);
  // vitres
  if (o.vitres !== "route") {
    const f = o.fond ?? -1, op = o.vitres === "opaque", hv = V.toit - V.belt, y = (V.toit + V.belt) / 2, pente = Math.atan2(0.13, hv), lat = (x: 1 | -1, z0: number, z1: number, dedans: boolean, R: M4 = G, dx = 0) => vitre(L, R, [x * (V.mi - 0.045) + dx - (dedans ? x * 0.0 : 0), y, (z0 + z1) / 2], z1 - z0, hv, dedans ? [-pente, (-x * PI) / 2, 0] : [-pente, (x * PI) / 2, 0], s0, { sens: dedans ? -x : x, u0: dedans ? x * ((z0 + z1) / 2) : -x * ((z0 + z1) / 2), lum: op ? 1 : 1.05 });
    if (op) { lat(-1, -2.4, 1.2, false); if (!o.porte) lat(1, -2.4, 1.2, false); else { lat(1, 0.04, 1.2, false); } vitre(L, G, [0, y, 1.13], 2.8, 1.48, [-0.36, 0, 0], s0, { sens: 2 }); vitre(L, G, [0, y, -2.36], 2.7, 1.45, [-0.34, PI, 0], s0, { sens: 2 }); if (o.porte) { lat(-1, -2.4, 1.2, true); vitre(L, G, [0, y, -2.32], 2.7, 1.4, [0.34, 0, 0], s0, { sens: 2 }); } }
    else { lat(f, -2.4, 1.2, true); vitre(L, G, [0, y, -2.32], 2.7, 1.4, [0.34, 0, 0], s0, { sens: 2 }); }
  }
  if (o.bagages !== false) bagages(L, G, T, v);
}
/** Banquette ou siège : assise à `h`, face du dossier à `z`, `l` large ; rayures de vieille toile. */
function siege(L: ListeO, G: M4, x: number, h: number, z: number, l: number, p: number, hd: number, n: number): void {
  B(L, G, [x, h - 0.12, z + p / 2 - 0.02], [l, 0.24, p], "#C8784A", "tissu", undefined, N("assise")); B(L, G, [x, h + hd / 2 - 0.06, z - 0.09], [l, hd, 0.18], "#C8784A", "tissu", undefined, N("dossier siege"));
  B(L, G, [x, h + hd - 0.06, z - 0.09], [l + 0.02, 0.1, 0.22], "#8A4A2C", "cuir");
  for (let i = 0; i < 3 * n; i++) { const X = x - l / 2 + ((i + 0.5) * l) / (3 * n); B(L, G, [X, h + hd / 2 - 0.08, z + 0.004], [0.1, hd - 0.2, 0.02], "#F0C890", "tissu"); B(L, G, [X, h + 0.004, z + p / 2], [0.1, 0.018, p - 0.1], "#F0C890", "tissu"); }
}
/** Tableau de bord, volant, rétroviseur OUVERT (un cadre, pas de vitre à traverser), grigri. */
function tableau(L: ListeO, G: M4, T: number, o: Verte): void {
  B(L, G, [0, 1.12, 1.42], [3.0, 0.2, 0.34], "#6A4A34", "cuir", undefined, N("tableau")); B(L, G, [0, 1.225, 1.4], [3.02, 0.05, 0.4], "#8A6446", "cuir");
  const W = tr(G, V.volant, [-0.42, 0, 0]), a = o.vol ?? 0.05 * Math.sin(T * 2.1); for (let i = 0; i < 14; i++) { const q = a + (i * PI) / 7; B(L, W, [Math.sin(q) * 0.3, Math.cos(q) * 0.3, 0], [0.145, 0.055, 0.055], "#3A2A20", "cuir", [0, 0, -q]); } for (const q of [a + 1.57, a - 1.57, a + 3.14]) B(L, W, [Math.sin(q) * 0.15, Math.cos(q) * 0.15, 0.01], [0.05, 0.28, 0.03], CHROME, "metal", [0, 0, -q]); C(L, W, [0, 0, 0.02], [0.16, 0.06, 0.16], VERT, "lisse", [PI / 2, 0, 0]);
  T2(L, G, [V.volant[0], V.volant[1], V.volant[2] + 0.04], [V.volant[0], 1.12, 1.4], 0.08, "#3A2A20", "cuir");
  if (!o.sansRetro) retro(L, tr(G, V.retro, [0.05, 0, 0]));
  T2(L, G, [0, V.retro[1] - 0.15, V.retro[2]], [0.03 * Math.sin(T * 6), V.retro[1] - 0.42, V.retro[2] + 0.02 * Math.sin(T * 5)], 0.015, "#F4F0E0", "tissu"); O(L, G, [0.035 * Math.sin(T * 6), V.retro[1] - 0.47, V.retro[2]], [0.12, 0.12, 0.05], "#FFC21E", "lisse");
}
export const RETRO = { l: 0.86, h: 0.3 } as const;
/** Le cadre du rétroviseur : quatre baguettes arrondies ; au milieu, rien. */
export function retro(L: ListeO, M: M4, e = 1, c = "#2A2624", hh?: number): void {
  const l = RETRO.l * e, h = (hh ?? RETRO.h) * e, b = 0.05 * e; for (const y of [-1, 1]) { B(L, M, [0, (y * h) / 2, 0], [l, b, b * 1.4], c, "lisse"); B(L, M, [0, (y * (h - b * 0.9)) / 2, 0.02 * e], [l - b, b * 0.3, b], CHROME, "metal"); } for (const x of [-1, 1]) { B(L, M, [(x * l) / 2, 0, 0], [b, h, b * 1.4], c, "lisse"); for (const y of [-1, 1]) O(L, M, [(x * l) / 2, (y * h) / 2, 0], [b * 1.5, b * 1.5, b * 1.5], c, "lisse"); }
  T2(L, M, [0, h / 2, 0], [0, h / 2 + 0.13 * e, 0.03 * e], 0.05 * e, c, "lisse");
}
/** Le nez : capot rond, grands phares, calandre qui sourit, pare-chocs, plaque « ÉTÉ », clignotant. */
function nez(L: ListeO, G: M4, T: number, o: Verte): void {
  B(L, G, [0, 0.98, 1.98], [2.7, 0.44, 1.24], VERT, "lisse", undefined, N("capot")); O(L, G, [0, 1.1, 1.92], [2.74, 0.52, 1.72], VERT, "lisse"); O(L, G, [0, 0.95, 2.3], [2.9, 0.78, 0.98], VERT, "lisse"); B(L, G, [0, 1.345, 1.86], [0.12, 0.04, 1.2], VERT_C, "lisse");
  const on = o.phares ?? 1; for (const x of [-1, 1]) { C(L, G, [x * 1.16, 0.98, 2.6], [0.52, 0.24, 0.52], CHROME, "metal", [PI / 2, 0, 0]); cy(L, [x * 1.16, 0.98, 2.725], [0.41, 0.03, 0.41], "#FFF0C0", "lum", [PI / 2, 0, 0], G, 0.75 + 0.75 * on, false); }
  // jupe avant, calandre : un sourire chromé
  B(L, G, [0, 0.62, 2.5], [2.96, 0.34, 0.42], VERT_F, "lisse");
  B(L, G, [0, 0.8, 2.735], [1.26, 0.26, 0.06], "#26302A", "mat"); for (let i = 0; i < 5; i++) B(L, G, [0, 0.71 + i * 0.05, 2.77], [1.2, 0.018, 0.03], CHROME, "metal"); for (let i = -3; i <= 3; i++) B(L, G, [i * 0.2, 0.655 + 0.012 * i * i, 2.79], [0.23, 0.05, 0.05], CHROME, "metal", [0, 0, 0.12 * i]);
  B(L, G, [0, 0.5, 2.88], [3.0, 0.16, 0.14], CHROME, "metal", undefined, N("pare-chocs")); for (const x of [-1, 1]) { O(L, G, [x * 1.5, 0.5, 2.84], [0.24, 0.2, 0.26], CHROME, "metal"); B(L, G, [x * 0.86, 0.53, 2.94], [0.1, 0.28, 0.08], CHROME, "metal"); }
  B(L, G, [0, 0.5, 2.965], [0.98, 0.32, 0.03], "#16181C", "mat"); pq(L, [0, 0.5, 2.985], [0.94, 0.285], texPlaque("ÉTÉ"), { M: G, rug: 0.5 });
  const cl = o.clign !== false && (T * 1.5) % 1 < 0.5; for (const x of [-1, 1]) O(L, G, [x * 1.52, 0.8, 2.52], [0.2, 0.18, 0.2], "#FF9A1E", x > 0 && cl ? "lum" : "lisse", undefined, 1.8);
  // bosses, rouille, un autocollant
  O(L, G, [-0.7, 1.33, 2.2], [0.6, 0.06, 0.4], VERT_F, "tole", [0.14, 0.4, 0]); B(L, G, [1.5, 0.62, 2.62], [0.16, 0.12, 0.05], "#A86A3A", "tole", [0, 0.4, 0.3]);
  // essuie-glaces
  for (const x of [-0.9, 0.35]) T2(L, G, [x, 1.3, 1.44], [x + 0.62, 1.42, 1.4], 0.03, "#22242A");
}
/** Valises et bouée sur le toit : sanglées, elles tressautent dans le vent. */
export function bagages(L: ListeO, G: M4, T: number, v = 1): void {
  const y0 = V.toit + 0.21, j = (g: number) => 0.022 * v * Math.abs(Math.sin(T * 11 + g)), b = (g: number) => 0.02 * v * Math.sin(T * 9 + g);
  for (const z of [-1.55, 0.35]) { T2(L, G, [-1.2, y0 - 0.02, z], [1.2, y0 - 0.02, z], 0.07, CHROME, "metal"); for (const x of [-1.1, 1.1]) T2(L, G, [x, V.toit, z], [x, y0, z], 0.06, CHROME, "metal"); }
  const val = (x: number, y: number, z: number, s: V3, c: string, ry: number, g: number) => { const Q = tr(G, [x, y0 + y + s[1] / 2 + j(g), z], [b(g), ry, b(g + 2)]); B(L, Q, [0, 0, 0], s, c, "cuir"); for (const q of [-0.3, 0.3]) B(L, Q, [q * s[0], 0, 0], [0.1, s[1] + 0.03, s[2] + 0.03], nuance(c, 0.62), "cuir"); B(L, Q, [0, 0.02, s[2] / 2 + 0.05], [0.3, 0.07, 0.07], nuance(c, 0.5), "cuir"); for (const x2 of [-1, 1]) for (const z2 of [-1, 1]) B(L, Q, [(x2 * s[0]) / 2, -s[1] / 2 + 0.05, (z2 * s[2]) / 2], [0.1, 0.1, 0.1], "#E8C050", "metal"); };
  val(-0.62, 0, -0.75, [1.12, 0.42, 1.5], "#B4662E", 0.04, 0); val(0.66, 0, -1.0, [1.02, 0.36, 1.0], "#D8402E", -0.06, 1.3); val(-0.42, 0.45, -0.8, [0.98, 0.34, 0.92], "#2E78C0", 0.12, 2.6); val(0.68, 0.39, -1.0, [0.72, 0.28, 0.7], "#F2C23A", -0.16, 4);
  // la bouée, sanglée debout à l'avant
  const Q = tr(G, [0.5, y0 + 0.36 + j(3), 0.08], [-0.42 + b(1) * 2, 0, b(5) * 2]); for (let i = 0; i < 16; i++) { const q = (i * PI) / 8; O(L, Q, [Math.sin(q) * 0.33, Math.cos(q) * 0.33, 0], [0.26, 0.2, 0.2], i % 4 < 2 ? "#FF4A3A" : "#FFFFFF", "lisse", [0, 0, -q]); }
  // les bouts de sangle claquent vers l'arrière
  for (const [x, y, g] of [[-1.12, 0.1, 0], [1.16, 0.12, 2], [0.1, 0.62, 4]] as V3[]) { let p: V3 = [x, y0 + y, -1.35]; for (let i = 0; i < 5; i++) { const q: V3 = [p[0] + 0.05 * v * Math.sin(T * 15 + g + i * 1.3), p[1] + (0.07 * Math.sin(T * 19 + g - i * 1.1) * v - 0.05 * (1 - v)), p[2] - 0.17 * (0.3 + 0.7 * v)]; T2(L, G, p, q, 0.05, i % 2 ? "#F4D23A" : "#E8A81E", "tissu"); p = q; } }
}
/** Le petit chien en plastique de la plage arrière. `M` = sous ses pattes, il regarde vers l'avant de la voiture (+z). */
export function chien(L: ListeO, M: M4, T: number, hoche: number, ry = 0): void {
  const c = "#C8843E", f = "#8A5424"; B(L, M, [0, 0.12, -0.06], [0.2, 0.16, 0.36], c, "lisse"); for (const x of [-1, 1]) for (const z of [-1, 1]) B(L, M, [x * 0.07, 0.04, -0.06 + z * 0.13], [0.07, 0.1, 0.08], c, "lisse"); B(L, M, [0, 0.22, -0.26], [0.05, 0.14, 0.05], c, "lisse", [-0.5, 0, 0]);
  const H = tr(M, [0, 0.24, 0.13], [0.2 * hoche * Math.sin(T * 8.5), ry, 0.08 * hoche * Math.sin(T * 4.2)]); O(L, H, [0, 0.06, 0], [0.27, 0.25, 0.26], c, "lisse"); O(L, H, [0, 0.02, 0.13], [0.16, 0.13, 0.16], "#F0D8A8", "lisse"); O(L, H, [0, 0.055, 0.21], [0.06, 0.05, 0.05], "#1E1410", "lisse");
  for (const x of [-1, 1]) { O(L, H, [x * 0.07, 0.11, 0.105], [0.055, 0.06, 0.04], "#FFFFFF", "lum", undefined, 0.9); O(L, H, [x * 0.07, 0.11, 0.125], [0.03, 0.035, 0.03], "#101010", "lisse"); B(L, H, [x * 0.14, 0.03, -0.01], [0.05, 0.2, 0.12], f, "lisse", [0, 0, x * 0.25]); } B(L, M, [0, 0.21, 0.09], [0.16, 0.04, 0.12], "#D8302A", "lisse");
}

// ------------------------------------------------------------------ Les vieilles voitures d'à côté (inventées)
export type Vieille = { c: string; c2?: string; s: number; plaque: string; forme: 0 | 1 | 2 | 3; dec?: number; guirlande?: boolean; bagage?: boolean };
/** Même repère que la verte (nez vers +z). Formes : 0 berline, 1 break carré, 2 camionnette haute, 3 petite ronde. Les roues sont dessinées à part (elles tournent). */
export function vieille(L: Lv, M: M4, o: Vieille): void {
  const F = [{ l: 3.0, h: 2.45, zc0: -1.7, zc1: 1.1, belt: 1.15, nez: 2.8 }, { l: 3.1, h: 2.6, zc0: -2.6, zc1: 1.1, belt: 1.2, nez: 2.75 }, { l: 3.2, h: 3.25, zc0: -2.6, zc1: 1.9, belt: 1.45, nez: 2.6 }, { l: 2.7, h: 2.5, zc0: -1.8, zc1: 1.2, belt: 1.15, nez: 2.3 }][o.forme], c2 = o.c2 ?? nuance(o.c, 0.8), w = F.l, z0 = -2.6, hc = F.h - F.belt, s = o.s, dec = o.dec ?? 0;
  B(L, M, [0, (0.42 + F.belt) / 2, (F.nez + z0) / 2], [w, F.belt - 0.42, F.nez - z0], o.c, "lisse", undefined, "voiture"); O(L, M, [0, F.belt - 0.12, F.nez - 0.35], [w * 0.98, 0.7, 1.1], o.c, "lisse"); B(L, M, [0, 0.42, (F.nez + z0) / 2], [w + 0.05, 0.16, F.nez - z0 - 0.3], c2, "lisse");
  for (const x of [-1, 1]) for (const z of [V.rav - 0.1, V.rar + 0.1]) C(L, M, [x * (w / 2 + 0.0), 0.5, z], [1.06, 0.12, 1.06], c2, "lisse", [0, 0, PI / 2]);
  // toit et montants
  const zt0 = F.zc0 + 0.25, zt1 = F.zc1 - 0.38; B(L, M, [0, F.h, (zt0 + zt1) / 2], [w * 0.86, 0.12, zt1 - zt0 + 0.1], o.forme === 1 ? c2 : o.c, "lisse", undefined, "toit"); O(L, M, [0, F.h + 0.02, (zt0 + zt1) / 2], [w * 0.88, 0.3, zt1 - zt0 + 0.2], o.forme === 1 ? c2 : o.c, "lisse");
  for (const x of [-1, 1]) { T2(L, M, [x * w * 0.485, F.belt, F.zc1], [x * w * 0.42, F.h, zt1], 0.12, o.c, "lisse"); T2(L, M, [x * w * 0.485, F.belt, F.zc0], [x * w * 0.42, F.h, zt0], 0.14, o.c, "lisse"); T2(L, M, [x * w * 0.485, F.belt, -0.2], [x * w * 0.42, F.h, -0.2], 0.12, o.c, "lisse"); }
  // les vitres : la saison
  const y = (F.belt + F.h) / 2, pe = Math.atan2(w * 0.065, hc), hl = Math.hypot(hc, 0.38); for (const x of [-1, 1] as const) vitre(L, M, [x * w * 0.448, y, (F.zc0 + F.zc1) / 2 - 0.05], F.zc1 - F.zc0 - 0.35, hc, [-pe, (x * PI) / 2, 0], s, { sens: x, dec, u0: x * 3 });
  vitre(L, M, [0, y, F.zc1 - 0.19], w * 0.86, hl, [-Math.atan2(0.38, hc), 0, 0], s, { sens: 2, dec }); vitre(L, M, [0, y, F.zc0 + 0.12], w * 0.86, hl, [-Math.atan2(0.25, hc), PI, 0], s, { sens: 2, dec, fond: true });
  // phares, calandre, plaque, pare-chocs
  for (const x of [-1, 1]) { if (o.forme === 1 || o.forme === 2) { B(L, M, [x * w * 0.38, 0.86, F.nez + 0.02], [0.46, 0.3, 0.08], CHROME, "metal"); B(L, M, [x * w * 0.38, 0.86, F.nez + 0.055], [0.38, 0.22, 0.04], "#FFF0C0", "lum", undefined, false, 0.9); } else { C(L, M, [x * w * 0.38, 0.9, F.nez + 0.02], [0.5, 0.14, 0.5], CHROME, "metal", [PI / 2, 0, 0]); cy(L, [x * w * 0.38, 0.9, F.nez + 0.095], [0.4, 0.03, 0.4], "#FFF0C0", "lum", [PI / 2, 0, 0], M, 0.9, false); } }
  B(L, M, [0, 0.84, F.nez + 0.03], [w * 0.42, 0.24, 0.05], "#2A2E34", "mat"); for (let i = 0; i < 3; i++) B(L, M, [0, 0.77 + i * 0.07, F.nez + 0.06], [w * 0.4, 0.025, 0.03], CHROME, "metal"); B(L, M, [0, 0.46, F.nez + 0.14], [w * 0.96, 0.15, 0.13], CHROME, "metal");
  B(L, M, [0, 0.47, F.nez + 0.215], [0.96, 0.31, 0.03], "#16181C", "mat"); pq(L, [0, 0.47, F.nez + 0.236], [0.92, 0.28], texPlaque(o.plaque), { M, rug: 0.5 });
  if (o.bagage) { B(L, M, [-0.4, F.h + 0.36, -0.4], [1.0, 0.36, 1.2], "#8A5A34", "cuir"); B(L, M, [0.6, F.h + 0.32, -0.5], [0.8, 0.3, 0.9], "#3E7AA8", "cuir"); }
  if (o.guirlande) for (let i = 0; i < 13; i++) { const u = i / 12, X = (u - 0.5) * w * 0.98; O(L, M, [X, F.belt + 0.02 - 0.16 * Math.sin(u * PI * 3) ** 2, F.nez - 0.2 + 0.1 * Math.sin(u * PI)], [0.12, 0.14, 0.12], ["#FF4A3A", "#FFD23A", "#4AD86A", "#4AA8FF"][i % 4], "lum", undefined, 1.3); }
}
/** Les quatre roues d'une vieille voiture (elles tournent aussi, sur place). */
export const rouesV = (L: ListeO, M: M4, o: Vieille, T: number, g: number): void => { const w = [3.0, 3.1, 3.2, 2.7][o.forme]; for (const x of [-1, 1]) for (const z of [V.rav - 0.1, V.rar + 0.1]) roue(L, M, x * (w / 2 - 0.03), z, T * (12 + 4 * alea(g)) + g, 0.6, "#B8C0CA"); };
export const FLOTTE: Vieille[] = [
  { c: "#C8322E", s: S.noel, plaque: "NOËL", forme: 1, guirlande: true, bagage: true }, { c: "#5A8AC8", s: S.neige, plaque: "NEIGE", forme: 0 }, { c: "#E8B83A", s: S.couchant, plaque: "MAMIE", forme: 3 }, { c: "#8A6AC0", s: S.pluie, plaque: "ÉCOLE", forme: 0 }, { c: "#F0EAD8", s: S.mer, plaque: "PLAGE", forme: 2, bagage: true }, { c: "#D8703A", s: S.tunnel, plaque: "PARIS", forme: 1 }, { c: "#7AB8A8", s: S.printemps, plaque: "MARIAGE", forme: 3 }, { c: "#A84A5A", s: S.automne, plaque: "FORÊT", forme: 0, bagage: true }, { c: "#3E6A9A", s: S.nuit, plaque: "CAMPING", forme: 2 },
];
export const flotte = (i: number): Vieille => ({ ...FLOTTE[((i % 9) + 9) % 9], dec: i * 3.7 });
export const eveil = (T: number, a: number): number => k01(T, a, a + 0.5);
