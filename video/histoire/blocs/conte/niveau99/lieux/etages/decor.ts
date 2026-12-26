/**
 * Lieu « etages » : ce qui ne bouge pas. PUR. Même pierre que le premier étage (`lieux/bako/decor.ts`), en plus rangé et plus vide.
 * « galerie » : deuxième étage. Sol y = 0, mur du fond z = −5,6 ; arche de gauche (x = −10,2) : on arrive ; grande fenêtre (x 4,2 à 7,4) ; arche de droite (x = 10,2) : on monte. Cent cadres, comptés.
 * « palier » : troisième étage. Mur du fond z = −5,4 ; grande baie (x −3,6 à −0,4) ; patère, petit manteau et dessin d'enfant à gauche ; l'escalier monte à droite le long du mur, vers le +x.
 * « escalier » : la vis de la tour, vue de dedans : marches en arc (rayon 3,2 à 5), mur rond, le puits au milieu.
 */
import { affiche, nuance } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { RATIO_DESSIN, RATIO_ETAGE, RATIO_PLAQUE, texDessin, texEtage, texPlaque } from "./toile";
import type { Ou3 } from "./coupe";

export const PIERRE = "#A9B5CB", SOMBRE = "#8494B2", CORNICHE = "#6F82A8", DALLE = "#C6CCD8";
const MUR_G = "#93A9BF", BOIS = "#8A6A4C";
export const Z_G = -5.6, Z_P = -5.4;
/** Le miroir : ouverture (demi-largeur, bas, haut), cadre compris 3,5 x 4,2 ; sa place au mur. */
export const VERRE = { l: 1.5, y0: 0.32, y1: 4.0, b: 0.24 } as const;
export const MIROIR_MUR: V3 = [-2.6, 0.1, Z_G + 0.16];
/** La fenêtre de la galerie. */
export const FEN = { x0: 4.2, x1: 7.4, y0: 0.9, y1: 7.7 } as const;
/** L'escalier du palier : première marche, giron, hauteur, nombre, z de l'axe. */
export const ESC = { x0: 2.7, p: 0.56, h: 0.29, n: 14, z: -4.45, l: 1.8 } as const;
export const yEsc = (x: number, z: number): number => { if (z > ESC.z + ESC.l / 2 + 0.05) return 0; const i = Math.floor((x - ESC.x0) / ESC.p); return i < 0 ? 0 : ESC.h * Math.min(ESC.n, i + 1); };
/** La vis : rayon de marche, angle et hauteur d'une marche. Angle 0 = au fond ; il monte vers la droite. */
export const VIS = { r: 4.1, r0: 3.2, r1: 5.0, rm: 5.35, da: 0.13, h: 0.27, a0: -2.34, n: 37 } as const;
export const surVis = (a: number, rayon: number = VIS.r): [number, number] => [rayon * Math.sin(a), -rayon * Math.cos(a)];
export const yVis = (x: number, z: number): number => VIS.h * Math.max(0, Math.min(VIS.n, Math.floor((Math.atan2(x, -z) - VIS.a0) / VIS.da) + 1));

type B = Parameters<typeof bx>[4];
const boite = (L: ListeO) => (p: V3, s: V3, c: string, k: B = "pierre", nom: string | false = false, r?: V3, M: M4 | null = null) => bx(L, p, s, c, k, r, M, undefined, nom);
/** Arche de pierre dans un mur du fond : piédroits, linteau, et derrière un bout d'escalier clair. `s` = 1 : les marches montent ; −1 : elles descendent. */
function arche(L: ListeO, x: number, z: number, l: number, h: number, s: 1 | -1, jour = "#C6D6EE"): void {
  const b = boite(L);
  for (const q of [-1, 1]) for (let i = 0; i < 4; i++) b([x + q * (l / 2 + 0.16), (h / 4) * (i + 0.5), z + 0.06], [0.46 + 0.16 * (i % 2), h / 4 - 0.03, 0.34], SOMBRE, "pierre", "mur");
  b([x, h + 0.26, z + 0.08], [l + 0.95, 0.56, 0.42], CORNICHE, "pierre", "mur");
  bx(L, [x, 2.4, z - 3.6], [l + 2.6, 7.4, 0.2], jour, "lum", undefined, null, 0.62, false);
  for (const q of [-1, 1]) b([x + q * (l / 2 + 0.3), 2.2, z - 2.1], [0.5, 7, 3], SOMBRE, "pierre", "mur"); b([x, h + 0.9, z - 2.1], [l + 0.4, 0.4, 3], SOMBRE);
  for (let i = 0; i < 6; i++) b([x, s > 0 ? 0.15 + 0.3 * i : -0.15 - 0.3 * i, z - 0.9 - 0.45 * i], [l + 0.1, 0.3, 0.46], i % 2 ? DALLE : nuance(DALLE, 0.94), "pierre", "marche");
}
/** Un cadre : bois, carton pâle, et le buste clair de quelqu'un qu'on a oublié (ou plus rien). */
export function vide(L: ListeO, x: number, y: number, l: number, h: number, g: number, M: M4): void {
  const bois = ["#7E6A5A", "#A28C74", "#D3CDC0", "#5F6B80", "#8C7A66"][Math.floor(alea(g) * 5)], R = tr(M, [x, y, 0], [0, 0, 0.09 * (alea(g + 7) - 0.5) * (alea(g + 3) > 0.6 ? 1.6 : 0.4)]), fond = ["#B7C7D4", "#C8D0CE", "#C3C2D2", "#BCCBC6"][Math.floor(alea(g + 11) * 4)], b = boite(L);
  b([0, 0, 0.05], [l, h, 0.1], bois, "bois", false, undefined, R); b([0, 0, 0.085], [l - 0.17, h - 0.17, 0.06], fond, "papier", false, undefined, R);
  if (alea(g + 5) > 0.2) { const c = nuance(fond, 1.13); sp(L, [0, 0.09 * h, 0.12], [0.3 * l, 0.34 * h, 0.02], c, "papier", undefined, R); b([0, -0.24 * h, 0.115], [0.54 * l, 0.27 * h, 0.018], c, "papier", false, undefined, R); }
  b([0, -h / 2 - 0.09, 0.03], [0.32 * l, 0.07, 0.03], "#E8E6DC", "papier", false, undefined, R);
}
/** Les cent places du mur : [x, y] ; le miroir, la fenêtre et les arches en laissent. */
export const CENT: Array<[number, number]> = (() => {
  const P: Array<[number, number]> = [];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) { const x = -8.15 + 1.06 * i, y = 1.5 + 1.16 * r; if (Math.abs(x - MIROIR_MUR[0]) < 2.25 && y < 5.4) continue; P.push([x, y]); }
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) P.push([-11.7 + 1.0 * i, 5.0 + 1.16 * r]);
  for (let r = 0; r < 7 && P.length < 100; r++) for (let i = 0; i < 4 && P.length < 100; i++) P.push([8.45 + 1.0 * i, 8.48 - 1.16 * r]);
  return P.slice(0, 100);
})();

/** `v2` : sans les cent cadres, l'horloge ni le banc (ils se cassent : `duel40-decor.ts` les dessine), et des murs plus hauts (on filme d'en bas). */
function galerie(v2 = false): ListeO {
  const L = liste(), b = boite(L), Z = Z_G - 0.4;
  b([0, -0.2, 2], [27, 0.4, 18], "#B39B84", "parquet", "sol"); b([-0.5, 0.012, 1.3], [15, 0.024, 4.6], "#8FA3BE", "laine"); b([-0.5, 0.018, 1.3], [14.2, 0.028, 3.9], "#A3B5CC", "laine");
  const pan = (x0: number, x1: number, y0: number, y1: number) => b([(x0 + x1) / 2, (y0 + y1) / 2, Z], [x1 - x0, y1 - y0, 0.8], MUR_G, "platre", "mur");
  pan(-13, -11.35, 0, 10); pan(-9.05, FEN.x0, 0, 10); pan(-11.35, -9.05, 3.9, 10); pan(FEN.x0, FEN.x1, 0, FEN.y0); pan(FEN.x0, FEN.x1, FEN.y1, 10); pan(FEN.x1, 9.05, 0, 10); pan(9.05, 11.35, 3.9, 10); pan(11.35, 13, 0, 10);
  arche(L, -10.2, Z_G, 2.3, 3.9, -1); arche(L, 10.2, Z_G, 2.3, 3.9, 1);
  for (const s of [-1, 1]) { b([s * 13, 5, 1.5], [0.8, 10, 15], MUR_G, "platre", "mur"); b([s * 12.55, 0.45, 1.5], [0.12, 0.9, 15], CORNICHE, "pierre"); }
  for (const [x0, x1] of [[-9.0, FEN.x0], [FEN.x1, 9.0]] as const) { b([(x0 + x1) / 2, 0.42, Z_G + 0.03], [x1 - x0, 0.84, 0.1], SOMBRE, "pierre"); b([(x0 + x1) / 2, 0.88, Z_G + 0.06], [x1 - x0, 0.1, 0.16], CORNICHE, "pierre"); }
  b([0, 9.75, Z_G + 0.12], [26, 0.5, 0.4], CORNICHE, "pierre"); for (const x of [-9.6, -3.2, 3.2, 9.6]) b([x, 10.1, 1.5], [0.6, 0.5, 14.6], "#7E6A5A", "bois");
  // les cent cadres
  const M = tr(null, [0, 0, Z_G]); if (!v2) CENT.forEach(([x, y], i) => vide(L, x + 0.07 * (alea(i * 3) - 0.5), y + 0.07 * (alea(i * 5) - 0.5), 0.74 + 0.16 * alea(i * 7), 0.84 + 0.18 * alea(i * 11), i * 13, M));
  // là où pend le miroir : la trace claire et deux crochets
  b([MIROIR_MUR[0], 2.25, Z_G + 0.015], [3.3, 4.0, 0.03], "#AABCCD", "platre"); for (const s of [-1, 1]) b([MIROIR_MUR[0] + s * 1.1, 4.42, Z_G + 0.12], [0.1, 0.24, 0.24], "#5E6A80", "metal");
  pq(L, [MIROIR_MUR[0], 4.86, Z_G + 0.1], [2.5, 2.5 * RATIO_PLAQUE], texPlaque(), { rug: 0.5 }); b([MIROIR_MUR[0], 4.86, Z_G + 0.05], [2.62, 2.62 * RATIO_PLAQUE, 0.08], "#26324A", "mat");
  // la fenêtre : montants, allège, le ciel derrière
  for (const x of [FEN.x0 + 0.06, (FEN.x0 + FEN.x1) / 2, FEN.x1 - 0.06]) b([x, (FEN.y0 + FEN.y1) / 2, Z_G - 0.3], [0.13, FEN.y1 - FEN.y0, 0.16], "#E6EAF0", "bois"); for (const y of [FEN.y0 + 0.05, 3.2, 5.5, FEN.y1 - 0.05]) b([(FEN.x0 + FEN.x1) / 2, y, Z_G - 0.3], [FEN.x1 - FEN.x0, 0.12, 0.16], "#E6EAF0", "bois");
  b([(FEN.x0 + FEN.x1) / 2, FEN.y0 - 0.02, Z_G + 0.12], [FEN.x1 - FEN.x0 + 0.5, 0.14, 0.5], CORNICHE, "pierre", "appui"); tube(L, [FEN.x0 - 0.5, FEN.y1 + 0.34, Z_G + 0.42], [FEN.x1 + 0.5, FEN.y1 + 0.34, Z_G + 0.42], 0.1, "#5E6A80", "metal");
  if (v2) { b([0, 15, Z], [27, 10.2, 0.8], MUR_G, "platre"); for (const s of [-1, 1]) { b([s * 13, 15, 1.5], [0.8, 10.2, 15], MUR_G, "platre"); b([s * 13, 10, 13], [0.8, 20, 9], MUR_G, "platre"); } b([0, -0.2, 13], [27, 0.4, 6], "#B39B84", "parquet"); }
  // l'horloge arrêtée : il a tapé sur le balancier
  if (!v2) {
  b([8.25, 1.9, Z_G + 0.42], [0.96, 3.8, 0.6], "#6A5546", "bois", "horloge"); b([8.25, 3.98, Z_G + 0.42], [1.14, 0.26, 0.76], "#5A473A", "bois"); cy(L, [8.25, 3.2, Z_G + 0.74], [0.74, 0.05, 0.74], "#F1EDE0", "lisse", [PI / 2, 0, 0], null, undefined, false);
  b([8.25, 3.33, Z_G + 0.78], [0.045, 0.28, 0.02], "#27303C", "mat"); b([8.33, 3.2, Z_G + 0.78], [0.18, 0.045, 0.02], "#27303C", "mat"); b([8.25, 1.75, Z_G + 0.73], [0.6, 1.9, 0.04], "#2F2A2A", "mat"); b([8.17, 1.75, Z_G + 0.78], [0.05, 1.1, 0.03], "#B9C2CC", "metal", false, [0, 0, 0.5]); cy(L, [8.45, 1.16, Z_G + 0.79], [0.3, 0.04, 0.3], "#B9C2CC", "metal", [PI / 2, 0, 0.5], null, undefined, false);
  // un banc couché, un pot, les marques de poing dans le plâtre
  b([-6.6, 0.44, -4.5], [2.4, 0.14, 0.5], BOIS, "bois", "banc"); for (const s of [-1, 1]) b([-6.6 + s * 0.95, 0.2, -4.5], [0.16, 0.4, 0.42], nuance(BOIS, 0.85), "bois", "banc");
  }
  for (const [x, y, e] of [[3.95, 2.3, 0.34], [3.72, 1.45, 0.26], [7.62, 2.7, 0.3], [-8.85, 2.1, 0.3]] as const) { cy(L, [x, y, Z_G + 0.005], [e, 0.03, e], "#6B7F97", "sans", [PI / 2, 0, 0], null, undefined, false); for (let i = 0; i < 5; i++) b([x + 0.72 * e * Math.cos(i * 1.3 + x), y + 0.72 * e * Math.sin(i * 1.3 + x), Z_G + 0.01], [0.42 * e, 0.03, 0.02], "#6B7F97", "sans", false, [0, 0, i * 1.3 + x]); }
  // le panneau de l'étage, pendu à deux chaînes devant le mur
  affiche(L, [-7.1, 6.05, -3.5], 0, [4.0, 4.0 * RATIO_ETAGE], texEtage(2), 0); b([-7.1, 6.05, -3.55], [4.2, 4.2 * RATIO_ETAGE, 0.09], BOIS, "bois"); for (const s of [-1, 1]) b([-7.1 + s * 1.7, 8.5, -3.55], [0.06, 2.9, 0.06], "#5E6A80", "metal");
  return L;
}

/** Le sol et son tapis rond. */
export function palierSol(L: ListeO): void {
  const b = boite(L); b([1, -0.2, 1.5], [24, 0.4, 16], DALLE, "carrelage", "sol"); cy(L, [0, 0.015, -0.9], [7.0, 0.03, 7.0], "#5E8E9C", "laine", undefined, null, undefined, false); cy(L, [0, 0.022, -0.9], [6.3, 0.034, 6.3], "#9DBDC6", "laine", undefined, null, undefined, false); cy(L, [0, 0.03, -0.9], [5.7, 0.036, 5.7], "#78A3B0", "laine", undefined, null, undefined, false);
}
/** Les murs et tout ce qui y tient (version 2 : ils restent en place quand le palier descend). */
export function palierMurs(L: ListeO): void {
  const b = boite(L), Z = Z_P - 0.4, H = 9.6;
  const pan = (x0: number, x1: number, y0: number, y1: number) => b([(x0 + x1) / 2, (y0 + y1) / 2, Z], [x1 - x0, y1 - y0, 0.8], PIERRE, "pierre", "mur"), F = { x0: -3.5, x1: -0.3, y0: 1.0, y1: 7.6 };
  pan(-9.5, F.x0, 0, H); pan(F.x0, F.x1, 0, F.y0); pan(F.x0, F.x1, F.y1, H); pan(F.x1, 9.9, 0, H); pan(9.9, 12.6, 0, 4.0); pan(9.9, 12.6, 7.9, H);
  // la baie : le soir, les nuages, plus bas
  for (const x of [F.x0 + 0.05, (F.x0 + F.x1) / 2, F.x1 - 0.05]) b([x, (F.y0 + F.y1) / 2, Z_P - 0.25], [0.12, F.y1 - F.y0, 0.16], "#E6EAF0", "bois"); for (const y of [F.y0 + 0.05, 5.1, F.y1 - 0.05]) b([(F.x0 + F.x1) / 2, y, Z_P - 0.25], [F.x1 - F.x0, 0.12, 0.16], "#E6EAF0", "bois");
  b([(F.x0 + F.x1) / 2, F.y0, Z_P + 0.14], [F.x1 - F.x0 + 0.5, 0.16, 0.5], CORNICHE, "pierre", "appui"); for (const x of [F.x0 - 0.22, F.x1 + 0.22]) b([x, (F.y0 + F.y1) / 2, Z_P + 0.04], [0.42, F.y1 - F.y0 + 0.5, 0.2], SOMBRE, "pierre");
  for (const s of [-1, 1]) b([s > 0 ? 13 : -9.6, 5, 1.5], [0.8, H + 0.4, 14.6], PIERRE, "pierre", "mur"); b([1.5, H - 0.1, Z_P + 0.14], [22, 0.5, 0.44], CORNICHE, "pierre"); b([-6.4, 0.34, Z_P + 0.05], [5.6, 0.68, 0.14], SOMBRE, "pierre");
  // la patère : un grand crochet vide, un petit manteau vert, deux petites bottes ; le dessin d'enfant
  b([-6.0, 3.0, Z_P + 0.07], [2.5, 0.24, 0.12], BOIS, "bois"); for (const x of [-6.9, -6.0, -5.1]) b([x, 2.95, Z_P + 0.2], [0.08, 0.1, 0.26], "#5E6A80", "metal");
  { const m = "#7CC79A", M = tr(null, [-5.1, 2.2, Z_P + 0.26]); b([0, 0, 0], [0.74, 1.05, 0.26], m, "laine", false, undefined, M); b([0, 0.58, -0.02], [0.44, 0.3, 0.3], nuance(m, 0.9), "laine", false, undefined, M); for (const s of [-1, 1]) b([s * 0.44, -0.08, 0], [0.2, 0.86, 0.22], nuance(m, 0.95), "laine", false, [0, 0, s * 0.1], M); for (let i = 0; i < 3; i++) b([0, 0.3 - 0.27 * i, 0.14], [0.09, 0.05, 0.03], "#F2F0E6", "lisse", false, undefined, M); }
  for (const s of [-1, 1]) { b([-5.1 + s * 0.2, 0.32, Z_P + 0.62], [0.24, 0.52, 0.26], "#5A8CBE", "lisse", "botte"); b([-5.1 + s * 0.2, 0.12, Z_P + 0.74], [0.25, 0.22, 0.46], "#5A8CBE", "lisse", "botte"); }
  affiche(L, [-7.9, 3.25, Z_P + 0.06], 0, [1.75, 1.75 * RATIO_DESSIN], texDessin(), 0.04);
  // tout est droit, astiqué : la console, sa tasse, trois livres au cordeau, la carafe
  b([-7.7, 1.18, Z_P + 0.55], [2.3, 0.12, 0.8], "#6A5546", "bois", "console"); for (const s of [-1, 1]) b([-7.7 + s * 1.02, 0.56, Z_P + 0.55], [0.12, 1.12, 0.66], "#6A5546", "bois", "console"); for (let i = 0; i < 3; i++) b([-8.4 + 0.19 * i, 1.5, Z_P + 0.5], [0.16, 0.52, 0.42], ["#4E7C8E", "#C4CFD6", "#5E7A6A"][i], "papier"); cy(L, [-7.1, 1.38, Z_P + 0.6], [0.24, 0.26, 0.24], "#E9EDF0", "lisse", undefined, null, undefined, false);
  // le panneau de l'étage, au-dessus des marches ; le support du compteur d'appels (le compteur change : `objets.ts`)
  affiche(L, [4.35, 6.55, Z_P + 0.13], 0, [3.7, 3.7 * RATIO_ETAGE], texEtage(3), 0); b([4.35, 6.55, Z_P + 0.06], [3.9, 3.9 * RATIO_ETAGE, 0.09], BOIS, "bois");
  // une applique : la lumière chaude
  for (const x of [2.05, -4.35]) { b([x, 4.5, Z_P + 0.12], [0.24, 0.5, 0.16], "#5E6A80", "metal"); bx(L, [x, 4.95, Z_P + 0.34], [0.46, 0.6, 0.42], "#FFE6CC", "lum", undefined, null, 1.05, false); }
  bx(L, [11.2, 5.95, Z_P - 1.6], [3.4, 4.6, 0.2], "#D9DCF6", "lum", undefined, null, 0.85, false);
}
/** L'escalier et sa rampe. Version 2 : `sans(i)` = la marche `i` a disparu, `nu(i)` = son barreau aussi ; la main courante s'arrête là. */
export function palierEsc(L: ListeO, sans: (i: number) => boolean = () => false, nu: (i: number) => boolean = () => false): void {
  const b = boite(L);
  // l'escalier, sa rampe
  for (let i = 0; i < ESC.n; i++) { if (sans(i)) continue; const x = ESC.x0 + ESC.p * (i + 0.5), y = ESC.h * (i + 1); b([x, y / 2, ESC.z], [ESC.p, y, ESC.l], i % 2 ? DALLE : nuance(DALLE, 0.95), "pierre", "marche"); b([x, y + 0.012, ESC.z], [ESC.p + 0.05, 0.05, ESC.l + 0.08], "#D8DEE8", "pierre"); }
  const yh = ESC.h * ESC.n; b([11.6, yh / 2, ESC.z], [2.2, yh, ESC.l], DALLE, "pierre", "marche");
  for (let i = 6; i < ESC.n; i++) { if (nu(i)) continue; const x = ESC.x0 + ESC.p * (i + 0.5), y = ESC.h * (i + 1), z = ESC.z + ESC.l / 2 - 0.1; b([x, y + 0.55, z], [0.09, 1.1, 0.09], "#E6EAF0", "bois", false); }
  { let i0 = 6.2; while (i0 < ESC.n && nu(Math.floor(i0))) i0 = Math.floor(i0) + 1; const a: V3 = [ESC.x0 + ESC.p * i0, ESC.h * (0.8 + i0) + 1.12, ESC.z + ESC.l / 2 - 0.1], c: V3 = [ESC.x0 + ESC.p * ESC.n, yh + 1.12, ESC.z + ESC.l / 2 - 0.1]; tube(L, a, c, 0.16, "#7E6A5A", "bois"); }
}
function palier(): ListeO { const L = liste(); palierSol(L); palierMurs(L); palierEsc(L); return L; }

function escalier(): ListeO {
  const L = liste(), b = boite(L);
  for (let i = 0; i < VIS.n; i++) { const a = VIS.a0 + VIS.da * (i + 0.5), [x, z] = surVis(a), y = VIS.h * (i + 1); b([x, y - 0.2, z], [0.545, 0.4, VIS.r1 - VIS.r0], i % 2 ? DALLE : nuance(DALLE, 0.94), "pierre", "marche", [0, -a, 0]); b([x, y - 0.55, z], [0.66, 0.36, (VIS.r1 - VIS.r0) * 0.98], SOMBRE, "pierre", false, [0, -a, 0]); }
  // le mur rond, par hauts panneaux ; une fenêtre étroite sur trois
  for (let i = -9; i <= 9; i++) {
    const a = i * 0.265, x = VIS.rm * Math.sin(a) * 1.04, z = -VIS.rm * Math.cos(a) * 1.04, R: V3 = [0, -a, 0], fen = (i + 30) % 3 === 0;
    if (!fen) { b([x, 7, z], [1.52, 26, 0.36], i % 2 ? PIERRE : nuance(PIERRE, 0.96), "pierre", "mur", R); continue; }
    const yc = VIS.h * ((a - VIS.a0) / VIS.da) + 2.1; b([x, (yc - 1.3 - 6) / 2, z], [1.52, yc - 1.3 + 6, 0.36], PIERRE, "pierre", "mur", R); b([x, (yc + 1.3 + 20) / 2, z], [1.52, 20 - yc - 1.3, 0.36], PIERRE, "pierre", "mur", R);
    for (const s of [-1, 1]) b([x + s * 0.62 * Math.cos(a), yc, z + s * 0.62 * Math.sin(a)], [0.3, 2.7, 0.44], SOMBRE, "pierre", false, R); b([x, yc - 1.32, z], [1.5, 0.22, 0.6], CORNICHE, "pierre", false, R); b([x, yc + 1.32, z], [1.5, 0.22, 0.52], CORNICHE, "pierre", false, R);
  }
  // la corde qui sert de rampe, des lanternes pâles
  for (let i = 0; i < 24; i++) { const a = -2.0 + i * 0.17, y = (q: number) => VIS.h * ((q - VIS.a0) / VIS.da) + 1.35, P = (q: number): V3 => { const [x, z] = surVis(q, 5.02); return [x, y(q), z]; }; tube(L, P(a), P(a + 0.17), 0.07, "#8A7A68", "laine"); }
  for (const a of [-1.32, -0.27, 1.05]) { const [x, z] = surVis(a, 5.08), y = VIS.h * ((a - VIS.a0) / VIS.da) + 3.6; b([x, y + 0.42, z], [0.1, 0.5, 0.1], "#5E6A80", "metal"); bx(L, [x, y, z], [0.34, 0.5, 0.34], "#FFE9D6", "lum", [0, -a, 0], null, 0.95, false); for (const q of [-0.28, 0.28]) b([x, y + q, z], [0.44, 0.07, 0.44], "#5E6A80", "metal", false, [0, -a, 0]); }
  return L;
}

const MEMO = new Map<string, ListeO>();
/** Les états cassés du palier (version 2) sont rendus par `duel60-decor.ts`. */
export function fixe(ou: string): ListeO { let L = MEMO.get(ou); if (!L) { const o = ou as Ou3; L = ou === "galerie-v2" ? galerie(true) : o === "galerie" ? galerie() : o === "palier" ? palier() : escalier(); MEMO.set(ou, L); } return L; }
