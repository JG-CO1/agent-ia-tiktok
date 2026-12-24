/**
 * « La radio » (radio) — PUR : découpage calé sur les mots, instants des gestes, géographie des lieux, chemins des bandes.
 * LA RÈGLE VISIBLE : chaque message effacé ressort en BANDE DE PAPIER lumineuse (texte écrit dessus, à l'endroit), attirée par le grand pylône, rangée dans une petite boîte là-haut.
 * OBJET CENTRAL : la vieille radio crème à cadran orange. FIL ROUGE : trois petits points (téléphone → pylône → étoiles → cadran). 1 u ≈ 0,6 m.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["jaillit", 0, 0], ["cadran", 0, 4], ["efface0", 0, 6],
  ["jure", 1, 0], ["ecrit", 1, 6], ["hesite", 1, 11], ["mange", 1, 13], ["honte", 1, 17],
  ["vieille", 2, 0], ["allume", 2, 7], ["annonce", 2, 11], ["sort", 2, 18],
  ["lahaut", 3, 0], ["station", 3, 3], ["velo", 3, 9],
  ["boites", 4, 0], ["dame", 4, 7], ["ecrivent", 4, 13], ["lise", 4, 24],
  ["porte", 5, 0], ["jamais", 5, 13],
  ["sur", 6, 0], ["pose", 6, 5], ["prenom", 6, 12],
  ["ouvre", 7, 0], ["nuage", 7, 4],
  ["anniv", 8, 0], ["devant", 8, 4], ["pouce", 8, 12],
  ["memes", 9, 0], ["micro", 9, 10], ["parle", 9, 14], ["onde", 9, 17],
  ["vallee", 10, 0], ["autoradio", 10, 8], ["demitour", 10, 11],
  ["etreinte", 11, 0], ["question", 11, 5],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export type { Donnees, V3 };

/** Tailles : Ilyes (14 ans), Karim (20 ans), l'animatrice. */
export const EI = 0.86, EK = 0.97, EA = 0.93;
// ------------------------------------------------------------------ La cuisine (mur du fond z = −2,5 ; porte du couloir à droite)
export const BUFFET: V3 = [-0.95, 0, -1.98], H_BUF = 1.12, RADIO: V3 = [-0.95, H_BUF, -1.82], ER = 1.15;
/** Centre du haut-parleur, dans le repère de la radio. */
export const HP_LOC: V3 = [-0.25, 0.33, 0.25];
export const enR = (p: V3, ry: number, e: number, v: V3): V3 => [p[0] + (v[0] * Math.cos(ry) + v[2] * Math.sin(ry)) * e, p[1] + v[1] * e, p[2] + (-v[0] * Math.sin(ry) + v[2] * Math.cos(ry)) * e];
export const HP: V3 = enR(RADIO, 0, ER, HP_LOC);
export const IL0: V3 = [0.32, 0, -0.55], SEUIL_C: V3 = [1.8, 0, -2.5];
// ------------------------------------------------------------------ La chambre d'Ilyes : lit tête au mur du fond
export const LIT_I: V3 = [0, 0, -1.05], H_LIT = 0.75, PIEDS_LIT: V3 = [0, 1.0, 0.2];
// ------------------------------------------------------------------ Le perron : façade z = 0, plate-forme à 0,5
export const H_PER = 0.5, P_PER = 1.5, FEN_P: V3 = [2.35, 2.55, 0], RAD_P: V3 = [0, 0.27, 1.78];
export const AUTO_P: V3 = [1.25, 0, 6.4], RY_AUTO_P = -0.42;
// ------------------------------------------------------------------ La station : salle x ±4,6, z de −5,5 à 5,5 ; tout est rangé jusqu'à 15
export const SX = 4.6, SZ = 5.5, SH = 15;
export const CAISSE: V3 = [0.35, 0, -0.5], H_CAISSE = 0.5, BOITE: V3 = [0.35, 0, 0.74], S_BOITE: V3 = [1.0, 0.68, 0.84];
export const BUREAU: V3 = [-2.75, 0, -1.7], MICRO: V3 = [-0.92, 0, -1.42], H_TETE_MIC = 1.42, MARCHE: V3 = [-1.15, 0, -2.2], H_MARCHE = 0.42;
export const ECH_X = 1.7, ECH_Z = -4.75;
// ------------------------------------------------------------------ La ville vue d'en haut : colline au fond à droite
export const COL: V3 = [9, 0, -26], HCOL = 13, RCOL = 15, PYL: V3 = [9, HCOL, -26], HPYL = 7.5;
// ------------------------------------------------------------------ La vallée : route le long de x (z = 0), colline au fond
export const COLV: V3 = [-14, 0, -70];

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  return {
    c, fin: d.fin,
    montre0: t(d, 0, 6) + 0.05, efface0: t(d, 0, 7),
    pose3: t(d, 1, 2), tape: t(d, 1, 6) - 0.02, tapeFin: f(d, 1, 10) - 0.05, mange: t(d, 1, 14) - 0.1, mangeFin: f(d, 1, 16) - 0.1, cache: t(d, 1, 17) + 0.05,
    allume: t(d, 2, 8), aiguille: t(d, 2, 9), entreC: t(d, 2, 10) - 0.15, fige: t(d, 2, 13), sort: t(d, 2, 18) - 0.05,
    dehors: c("lahaut"), leve: t(d, 3, 1),
    pousse: t(d, 4, 0) - 0.1, leveT: t(d, 4, 2) - 0.1, glisse: c("dame"), descend: t(d, 4, 11), prend: t(d, 4, 20) - 0.1, montreB: t(d, 4, 22), lit: c("lise"), sourit: t(d, 4, 26), range: t(d, 4, 27) + 0.1,
    baisse: t(d, 5, 13), rien: t(d, 5, 19),
    regard: t(d, 6, 1), apporte: c("pose"), pose: t(d, 6, 8) + 0.2, main: t(d, 6, 13),
    ouvre: t(d, 7, 0) + 0.06, monte: t(d, 7, 2), haut: t(d, 7, 4), final: t(d, 7, 8), retombe: c("anniv"),
    souffle: t(d, 8, 2), front: t(d, 8, 9) + 0.1, ferme: t(d, 8, 12) + 0.35,
    colle: t(d, 9, 7) + 0.05, monteMic: t(d, 9, 11) - 0.15, prendMic: t(d, 9, 13) - 0.05, rouge: t(d, 9, 14) - 0.02, onde: c("onde") + 0.1,
    arrive: t(d, 10, 1), radioK: t(d, 10, 8) + 0.02, freine: t(d, 10, 11) - 0.02, tourne: t(d, 10, 13) - 0.1,
    serre: t(d, 11, 0) + 0.32, points: t(d, 11, 6),
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

const DANS: Record<Plan, string> = {
  jaillit: "cuisine", cadran: "cuisine", efface0: "cuisine", jure: "chambre", ecrit: "tel", hesite: "chambre", mange: "tel", honte: "chambre",
  vieille: "cuisine", allume: "cuisine", annonce: "cuisine", sort: "cuisine", lahaut: "perron", station: "ville", velo: "route",
  boites: "stationP", dame: "station", ecrivent: "station", lise: "station", porte: "globe", jamais: "station", sur: "station", pose: "station", prenom: "station",
  ouvre: "station", nuage: "station", anniv: "gateau", devant: "rueK", pouce: "chambreK", memes: "station", micro: "station", parle: "station",
  onde: "ville", vallee: "vallee", autoradio: "vallee", demitour: "vallee", etreinte: "aube", question: "aube",
};
/** T ≥ 200 : hors du film, poses des deux miniatures (cuisine, puis station). */
export const lieuDe = (d: Donnees, T: number): string => (T >= 210 ? "mini2" : T >= 200 ? "mini1" : DANS[H.seg(d, T)]);

// ------------------------------------------------------------------ Courbes
export type Courbe = { P: V3[]; s: number[]; l: number };
const cr = (a: number, b: number, c: number, e: number, u: number) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u * u * u);
/** Courbe lisse qui passe par les points `Q` (Catmull-Rom), abscisse curviligne comprise. */
export function courbe(Q: V3[], n = 10): Courbe {
  const P: V3[] = [];
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], e = Q[Math.min(Q.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const u = j / n; P.push([cr(a[0], b[0], c[0], e[0], u), cr(a[1], b[1], c[1], e[1], u), cr(a[2], b[2], c[2], e[2], u)]); }
  }
  P.push([...Q[Q.length - 1]] as V3);
  const s = [0];
  for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  return { P, s, l: s[s.length - 1] };
}
/** Point à l'abscisse `x` (prolongé en ligne droite aux bouts). */
export function sur(C: Courbe, x: number): V3 {
  const { P, s, l } = C, n = P.length;
  if (x <= 0 || x >= l) { const [a, b, y] = x <= 0 ? [P[0], P[1], x] : [P[n - 1], P[n - 2], l - x], q = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [a[0] + ((b[0] - a[0]) / q) * y, a[1] + ((b[1] - a[1]) / q) * y, a[2] + ((b[2] - a[2]) / q) * y]; }
  let i = 1; while (s[i] < x) i++;
  const u = (x - s[i - 1]) / Math.max(1e-6, s[i] - s[i - 1]), a = P[i - 1], b = P[i];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}
export const mv = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Va vite puis se pose (jamais linéaire). */
export const elan = (T: number, a: number, tau: number): number => (T <= a ? 0 : 1 - Math.exp(-(T - a) / tau));
export { PI, alea, borne, f, fen, k01, lisse, mel, t };
