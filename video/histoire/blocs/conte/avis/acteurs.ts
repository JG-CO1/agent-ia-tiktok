/** Humour-avis — qui est là, à chaque plan : poses, visages, regards, objets tenus. Fonctions PURES du temps. */
import { F, acteur, paume, type ActeurM, type Face } from "../atelier/persos";
import { debout, mixM, sursaut, type M4, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../physique/mouvement";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { tartine } from "./betes";
import { E, EF, EG, EM, EP, EY, PI, PLAF, PO, TABS, alea, borne, fen, k01, lisse, mel, parle, planDe, pt, tr, type Donnees, type Plan, type V3 } from "./histoire";
import { CREME, FRERE, GENS, GOURMAND, MAMIE, MAYA, MERE, OR, PERE } from "./styles";
import { texHotel, texTel } from "./toile";

const N = false as const;
type Sq = ReturnType<typeof squelette>;
export type Ctx = { d: Donnees; T: number; p: Plan; e: ReturnType<typeof E> };
const J0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Paupières : elles descendent, restent, remontent (jamais en une image). */
let ouverts = false;
function cligne(y: Face["yeux"], T: number, g: number): Face["yeux"] { if ((y !== "normal" && y !== "grand") || ouverts) return y; const u = (T + g) % 3.9; return u > 0.32 ? y : u < 0.09 || u > 0.23 ? "plisse" : "ferme"; }
function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) J0(L, [-0.12 + i * 0.08, -0.525, 0.03], [0.07, 0.09, 0.26], peau, "peau", C); }
/** Main qui appuie : trois doigts repliés, l'index qui part du poing (jamais un doigt seul dressé). Repère : la main, +z = vers la touche. */
function indexAppui(L: ListeO, M: M4, peau: string): void { J0(L, [0, 0, 0], [0.31, 0.3, 0.32], peau, "peau", M); J0(L, [0.09, 0.02, 0.27], [0.105, 0.105, 0.32], peau, "peau", M); for (let i = 0; i < 3; i++) J0(L, [-0.02 - i * 0.085, -0.02, 0.17], [0.078, 0.28, 0.12], peau, "peau", M); J0(L, [0.17, -0.06, 0.1], [0.08, 0.1, 0.22], peau, "peau", M, [0, 0.4, 0]); }
const bras = (a: Mb, b: Mb, k: number): Mb => mixM(a, b, lisse(borne(k)));
/** Debout, semelles au sol. */
const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, d = 0, g = 0): Pose => { const b: Pose = { ...debout(T, g), y: -0.015, ...haut }; return respire(d > 0.004 ? flechit(p, ry, ech, plante(p, ry, ech, b), d) : plante(p, ry, ech, b), T, g, 0); };

// ------------------------------------------------------------------ Objets tenus
export const COQUES: Record<string, string> = { mere: "#FFD23E", pere: "#E5302E", mamie: "#3EB86A", maya: "#8E72E8", frere: "#FFFFFF" };
export function telephone(L: ListeO, M: M4, coque: string, tex: ReturnType<typeof texTel> | null, k = 1): void { J0(L, [0, 0, 0], [0.42 * k, 0.74 * k, 0.07 * k], coque, "lisse", M); if (tex) pq(L, [0, 0, 0.035 * k + 0.014], [0.37 * k, 0.67 * k], tex, { M, brut: 0.95 }); else { J0(L, [0, 0, 0.038 * k], [0.37 * k, 0.67 * k, 0.012], "#BFD8FF", "lum", M, undefined, 0.75); } cy(L, [-0.11 * k, 0.26 * k, -0.045 * k], [0.09 * k, 0.03, 0.09 * k], "#2A2438", "lisse", [PI / 2, 0, 0], M, undefined, N); }
/** Téléphone tenu à deux mains devant soi, tête baissée ; les pouces tapent. */
const tape = (T: number, g: number, k = 1): Partial<Pose> => ({ bg: bras([-0.4, 0.2, -0.6], [-0.84 + 0.035 * h(T, 15, g), -0.14, -1.12], k), bd: bras([-0.4, 0.2, -0.6], [-0.84 + 0.035 * h(T, 17, g + 1), -0.14, -1.12], k) });
const telDeux = (L: ListeO, sq: Sq, coque: string): void => telephone(L, tr(sq.torse, [0, 0.36, 0.64], [-0.75, 0, 0]), coque, null);
export const tasseP = (L: ListeO, M: M4): void => { cy(L, [0, 0, 0], [0.3, 0.32, 0.3], "#FFD23E", "lisse", undefined, M, undefined, N); cy(L, [0, 0.14, 0], [0.25, 0.05, 0.25], "#5A3420", "lisse", undefined, M, undefined, N); J0(L, [0.19, 0, 0], [0.1, 0.2, 0.07], "#FFD23E", "lisse", M); };
const frite = (L: ListeO, M: M4, l = 0.42): void => J0(L, [0, 0, 0], [0.075, l, 0.075], "#FFC93E", "mat", M);
/** Manette inventée : deux poignées, un gros bouton. */
export const manette = (L: ListeO, M: M4, c: string): void => { J0(L, [0, 0, 0], [0.56, 0.24, 0.12], c, "lisse", M); for (const s of [-1, 1]) { sp(L, [s * 0.27, -0.06, 0], [0.24, 0.3, 0.18], c, "lisse", undefined, M); sp(L, [s * 0.18, 0.03, 0.08], [0.12, 0.12, 0.09], "#2A2438", "lisse", undefined, M); } cy(L, [0, 0.02, 0.07], [0.1, 0.04, 0.1], "#FFD23E", "lisse", [PI / 2, 0, 0], M, undefined, N); };

// ------------------------------------------------------------------ La famille
type O = Partial<ActeurM> & { rx?: number };
/** Maya : boucles, sweat orange, cordons ; `tartine` tenue dans la main droite ; `index` : la main droite pointe. */
function maya(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O & { bandeau?: boolean } = {}): ActeurM {
  const { bandeau, ...r } = o; return acteur("maya", p, ry, EY, pose, bandeau ? { ...MAYA, acc: ["bandeau"], c3: "#E5302E" } : MAYA, { ...face, yeux: cligne(face.yeux, c.T, 0.9), traits: ["taches", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "maya"), plus: (L, sq, T) => {
    for (let i = 0; i < 7; i++) sp(L, [-0.36 + 0.12 * i, 0.83 + 0.05 * alea(i * 5), 0.43], [0.19, 0.18, 0.15], i % 2 ? "#3A2018" : "#50301F", "laine", undefined, sq.tete); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) sp(L, [s * 0.46, 0.78 - 0.13 * i, 0.12 - 0.16 * i], [0.2, 0.2, 0.22], i % 2 ? "#50301F" : "#3A2018", "laine", undefined, sq.tete);
    J0(L, [0, 0.62, 0.268], [0.3, 0.3, 0.02], "#FFE2B0", "tissu", sq.torse, [0, 0, PI / 4]); J0(L, [0, 0.62, 0.274], [0.18, 0.18, 0.02], "#E5302E", "tissu", sq.torse, [0, 0, PI / 4]); doigts(L, sq.coudeG, MAYA.peau); doigts(L, sq.coudeD, MAYA.peau); r.plus?.(L, sq, T);
  } });
}
/** La mère : lunettes sur la tête, broche, talons. */
function mere(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O & { tel?: boolean } = {}): ActeurM {
  const { tel, ...r } = o; return acteur("mere", p, ry, EM, pose, MERE, { ...face, yeux: cligne(face.yeux, c.T, 2.1), traits: ["cils", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "mere"), plus: (L, sq, T) => {
    const H = tr(sq.tete, [0, 0.9, 0.36], [-0.5, 0, 0]); for (const s of [-1, 1]) { J0(L, [s * 0.2, 0, 0], [0.32, 0.22, 0.05], "#2A2438", "lisse", H); J0(L, [s * 0.2, 0, 0.02], [0.24, 0.15, 0.04], "#A8D8F0", "lisse", H); J0(L, [s * 0.43, -0.02, -0.24], [0.04, 0.05, 0.5], "#2A2438", "lisse", H); } J0(L, [0, 0.02, 0], [0.1, 0.05, 0.04], "#2A2438", "lisse", H); sp(L, [0.28, 0.76, 0.29], [0.13, 0.13, 0.06], OR, "metal", undefined, sq.torse);
    doigts(L, sq.coudeG, MERE.peau); if (r.id !== "index") doigts(L, sq.coudeD, MERE.peau); if (tel) telDeux(L, sq, COQUES.mere); r.plus?.(L, sq, T);
  } });
}
/** Le père : peignoir, moustache, tasse. */
function pere(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O & { tel?: boolean; tasse?: "g" | "d"; serviette?: number } = {}): ActeurM {
  const { tel, tasse, serviette, ...r } = o; return acteur("pere", p, ry, EP, pose, PERE, { ...face, yeux: cligne(face.yeux, c.T, 3.0), traits: ["moustache", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "pere"), plus: (L, sq, T) => {
    J0(L, [0.26, 0.66, 0.305], [0.24, 0.24, 0.03], "#FFF4DE", "tissu", sq.torse); doigts(L, sq.coudeG, PERE.peau); doigts(L, sq.coudeD, PERE.peau); if (tel) telDeux(L, sq, COQUES.pere); if (tasse) tasseP(L, tr(paume(sq, tasse, [0, 0.02, 0.2]), [0, 0, 0], [PI / 2 - 0.05, 0, 0]));
    if (serviette !== undefined) { const C = sq.coudeG, w = 0.06 * h(T, 7) * serviette; J0(L, [0, -0.14, 0], [0.47, 0.34, 0.47], "#FFFFFF", "tissu", C); const a = pt(C, [0, -0.14, 0]), M = tr(null, a, [w, r.id === "x" ? 0 : ry, 0]); J0(L, [0, -0.36, 0.17], [0.44, 0.6, 0.07], "#FFFFFF", "tissu", M); J0(L, [0, -0.6, 0.175], [0.45, 0.07, 0.075], "#E5302E", "tissu", M); J0(L, [0, -0.32, -0.17], [0.44, 0.52, 0.07], "#F2EEE6", "tissu", M); } r.plus?.(L, sq, T);
  } });
}
/** Mamie : chignon, lunettes, tricot. `tricot` = phase des aiguilles. */
function mamie(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O & { tel?: boolean; tricot?: number } = {}): ActeurM {
  const { tel, tricot, ...r } = o; return acteur("mamie", p, ry, EG, pose, MAMIE, { ...face, yeux: cligne(face.yeux, c.T, 1.4), traits: ["lunettes", "rides", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "mamie"), plus: (L, sq, T) => {
    for (let i = 0; i < 9; i++) { const x = -0.38 + 0.38 * (i % 3) + 0.08 * (alea(i) - 0.5), y = 0.18 + 0.27 * Math.floor(i / 3) + 0.06 * alea(i * 3); if (Math.abs(x) < 0.09) continue; sp(L, [x, y, 0.293], [0.13, 0.13, 0.03], ["#FFD23E", "#FF9AC0", "#FFFFFF"][i % 3], "tissu", undefined, sq.torse); } for (const s of [-1, 1]) sp(L, [s * 0.47, 0.24, 0.02], [0.11, 0.11, 0.11], "#FFFFFF", "lisse", undefined, sq.tete);
    doigts(L, sq.coudeG, MAMIE.peau); doigts(L, sq.coudeD, MAMIE.peau); if (tel) telDeux(L, sq, COQUES.mamie); if (tricot !== undefined) aiguilles(L, sq, tricot); r.plus?.(L, sq, T);
  } });
}
function aiguilles(L: ListeO, sq: Sq, k: number): void {
  const g = pt(sq.coudeG, [0, -0.52, 0.12]), d = pt(sq.coudeD, [0, -0.52, 0.12]), m: V3 = [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 + 0.16, (g[2] + d[2]) / 2], a = 0.09 * Math.sin(k), b = 0.09 * Math.cos(k * 0.5);
  tube(L, [g[0] + (g[0] - m[0]) * 0.5, g[1] - 0.05, g[2]], [m[0] - (g[0] - m[0]) * 0.55, m[1] + 0.02 + 0.6 * a, m[2] + 0.12], 0.05, OR, "lisse"); tube(L, [d[0] + (d[0] - m[0]) * 0.5, d[1] - 0.05, d[2]], [m[0] - (d[0] - m[0]) * 0.55, m[1] + 0.02 - 0.6 * a, m[2] + 0.18 + 0.4 * b], 0.05, OR, "lisse");
  const M = tr(sq.torse, [0, 0.02, 0.62]); for (let i = 0; i < 6; i++) J0(L, [0, 0.14 - i * 0.15, 0.07 * Math.sin(i * 1.1) + 0.02 * i], [0.52, 0.17, 0.09], i % 2 ? "#FFF4DE" : "#E8508E", "laine", M);
}
/** Le petit frère : cape rouge qui bat (`vent` 0..1), étoile jaune sur le tee-shirt, sourire troué. */
function frere(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O & { vent?: number; man?: string } = {}): ActeurM {
  const { vent = 0.15, man, ...r } = o; return acteur("frere", p, ry, EF, pose, FRERE, { ...face, yeux: cligne(face.yeux, c.T, 0.2), traits: ["trou", "joues", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "frere"), plus: (L, sq, T) => {
    const assis = r.posture === "assis"; J0(L, [0, 0.97, 0.0], [0.7, 0.13, 0.62], "#E5302E", "tissu", sq.torse); let M = tr(sq.torse, [0, 0.95, -0.3], [0.1 + 0.55 * vent, 0, 0]); for (let i = 0; i < (assis ? 4 : 6); i++) { const l = 0.86 + 0.06 * i; J0(L, [0, -0.13, 0], [l, 0.3, 0.055], i % 2 ? "#D8242A" : "#E5302E", "tissu", M); M = tr(M, [0, -0.26, 0], [(0.1 + 0.32 * vent) * Math.sin(T * (3 + 7 * vent) - i * 0.9) + 0.05 * vent, 0, 0]); }
    for (const a of [0, 1, 2]) J0(L, [0, 0.55, 0.268 + 0.004 * a], [0.32, 0.11, 0.02], "#FFD84A", "tissu", sq.torse, [0, 0, (a * PI) / 3 + PI / 6]); J0(L, [0, 0.55, 0.28], [0.17, 0.17, 0.02], "#FFD84A", "tissu", sq.torse); doigts(L, sq.coudeG, FRERE.peau); doigts(L, sq.coudeD, FRERE.peau); if (man) manette(L, tr(sq.torse, [0, 0.34, 0.68], [-0.85, 0, 0], 1.25), man); r.plus?.(L, sq, T);
  } });
}
const gens = (c: Ctx, i: number, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => acteur(`g${i}`, p, ry, [0.86, 0.9, 0.88, 0.8][i], pose, GENS[i], { ...face, yeux: cligne(face.yeux, c.T, i * 0.9) }, { figurant: true, ...o, plus: (L, sq, T) => { doigts(L, sq.coudeG, GENS[i].peau); doigts(L, sq.coudeD, GENS[i].peau); o.plus?.(L, sq, T); } });
const tournee = (p: V3, ry: number, ech: number, cible: V3): [number, number, number] => regarde(p, ry, ech, cible, 1);

// ------------------------------------------------------------------ Plan par plan
/** la tartine arrêtée devant la bouche */
const MANGE: Mb = [-1.32, -0.34, -1.28];
/** Les places reprises ailleurs. */
export const PM4: V3 = [-1.05, 0, 0.7], PP4: V3 = [1.24, 0, 0.6], PG: V3 = [3.3, 0, -1.5], PE: V3 = [1.16, 0, -0.5], PF10: V3 = [1.42, 0, 1.7], PY10: V3 = [-0.15, 0, 0.2];
export const CH9: V3 = [-0.25, 0, 0.6], H_CH9 = 0.62, MA9: V3 = [-1.25, 0, 0.6], RY9 = 0.38;
/** Le repas : places, assises. */
export const RB = 0.72, MG: V3 = [-1.42, 0, 0.35], MD: V3 = [1.42, 0, 0.35], FA: V3 = [-0.78, 0, -1.02], FB: V3 = [0.62, 0, -1.02], H_REP: Record<string, number> = { mere: 0.46 * EM, pere: 0.46 * EP, mamie: 0.42, maya: 0.46 * EY, frere: 0.74 };
/** Le salon le soir : assis par terre devant la télé. */
export const SM: V3 = [-0.88, 0, 0.35], SF: V3 = [0.38, 0, 1.0];
const tailleur = (T: number, g: number, tete: V3, man = 1): Pose => ({ y: 0.215 - 0.95, torse: 0.08 + 0.02 * h(T, 1.6, g), tete: [tete[0], tete[1] + 0.02 * h(T, 2.1, g), tete[2] ?? 0], jg: [-1.5, 0.62, 1.95], jd: [-1.5, 0.62, 1.95], pg: 0, pd: 0, bg: [mel(-0.35, -0.8, man) + 0.05 * h(T, 13, g) * man, mel(0.3, -0.1, man), mel(-0.6, -1.12, man)], bd: [mel(-0.35, -0.8, man) + 0.05 * h(T, 15, g + 1) * man, mel(0.3, -0.1, man), mel(-0.6, -1.12, man)] });
type Fn = (c: Ctx) => ActeurM[];

/** Le trajet de Maya dans la rue, et ceux des passants. */
const rueT = (c: Ctx): ActeurM[] => {
  const { T, e } = c, a = e.c("s3p1"), v = (pts: P2[], w: number, ry?: number) => trajet(pts, a - 0.6, w, { ryFin: ry }), R: ActeurM[] = [];
  const jm = suit(v([[-1.5, -2.5], [-1.38, -1.1], [-0.3, 1.3]], 1.2, 0.05), T, EY, undefined, { haut: { torse: 0.1, tete: [0.55 * h(T, 1.6), -0.04, 0.05] } }); R.push(maya(c, jm.p, jm.ry, jm.pose, F("grand", "inquiet", "pince", [0.4 * h(T, 1.6), 0])));
  const j0 = suit(v([[3.3, 1.0], [1.55, 0.85]], 0.85, -0.7), T, 0.86, undefined, { g: 1, haut: { tete: [-0.35, -0.1, 0] } }); R.push(gens(c, 0, j0.p, j0.ry, j0.pose, F("joie", "haut", "sourire")));
  const j2 = suit(v([[3.7, -0.5], [-3.6, -0.75]], 1.0), T, 0.88, undefined, { g: 2, haut: { tete: [0.3, 0.0, 0] } }); R.push(gens(c, 2, j2.p, j2.ry, j2.pose, F("normal", "plat", "pince")));
  const p3: V3 = [-2.22, 0, 0.25]; R.push(gens(c, 3, p3, 0.45, tient(T, p3, 0.45, 0.8, { tete: [0.35 + 0.1 * h(T, 2), 0.05, 0], ...tape(T, 2) }, 0, 3), F("normal", "haut", "sourire", [0.4, 0]), { plus: (L, sq) => telDeux(L, sq, "#3EB86A") })); return R;
};
const gourmand = (c: Ctx, ry: number, haut: Partial<Pose>, face: Face): ActeurM => acteur("gourmand", PG, ry, 0.92, tient(c.T, PG, ry, 0.92, haut, 0, 2), GOURMAND, { ...face, yeux: cligne(face.yeux, c.T, 1.2), traits: ["moustache", ...(face.traits ?? [])] }, { figurant: true, plus: (L, sq) => { doigts(L, sq.coudeG, GOURMAND.peau); doigts(L, sq.coudeD, GOURMAND.peau); } });
/** La famille en rang : le suspense du « trois ». */
const rang = (c: Ctx, n: 0 | 1 | 2): ActeurM[] => {
  const { T, e } = c, y: V3 = [0, 0, 1.0], pf: V3 = [-1.24, 0, 0.35], pp: V3 = [1.36, 0, -0.35], a = e.atchoum, u = n === 2 ? k01(T, a - 0.28, a - 0.06) : n === 1 ? k01(T, e.pluche + 0.15, a - 0.1) * 0.8 : 0, x = n === 2 ? k01(T, a - 0.03, a + 0.09) : 0, r = n === 2 ? k01(T, a + 0.42, a + 0.8) : 0, sou = n === 2 ? fen(T, a, a + 0.14, a + 0.4, a + 0.9) : 0;
  const poings: Mb = [-0.95 + 0.06 * h(T, 21), -0.05, -1.75]; const b: Partial<Pose> = n < 2 ? { torse: -0.07 - 0.16 * u, tete: [0, mel(-0.3, -0.42, u), 0.04 * h(T, 9)], bg: bras(poings, [-1.2, 0.5, -0.9], u), bd: bras(poings, [-1.2, 0.5, -0.9], u) } : { torse: mel(mel(-0.3, 0.38, x), 0.05, r), tete: [0, mel(mel(-0.5, 0.22, x), -0.35, r), 0.05 * r], bg: bras(bras([-1.2, 0.5, -0.9], [0.55, 0.7, -0.4], x), [-0.5, 0.45, -1.3], r), bd: bras(bras([-1.2, 0.5, -0.9], [0.55, 0.7, -0.4], x), [-0.5, 0.45, -1.3], r) };
  const M = maya(c, y, 0, tient(T, y, 0, EY, b, n === 2 ? 0.12 * u * (1 - x) + 0.1 * x * (1 - r) : 0.02 + 0.02 * h(T, 11)), n === 2 ? (x > 0.4 && r < 0.4 ? F("ferme", "colere", "o") : r > 0.4 ? F("grand", "triste", "triste", [0, 1]) : F("plisse", "inquiet", "o", [0, 0])) : u > 0.3 ? F("plisse", "inquiet", u > 0.55 ? "o" : "pince", [0, 0.2]) : F("grand", "haut", n ? "force" : "sourire", [0, 1]), n === 2 ? { ouv: x > 0.2 && r < 0.5 ? 2 : u > 0.3 && r < 0.5 ? 1 : 0 } : {});
  const bat = T * 17, tam = (g: number): Mb => [-0.95 + 0.28 * Math.max(0, h(bat, 1, g)), 0.05, -0.95], casser = sou;
  const fr = frere(c, pf, 0.35, tient(T, pf, 0.35, EF, { torse: -0.18 * casser, tete: [0.4, -0.22 - 0.2 * casser, 0], bg: casser > 0.05 ? bras(tam(0), [-2.3, 0.6, -0.4], casser) : tam(0), bd: casser > 0.05 ? bras(tam(PI), [-2.3, 0.6, -0.4], casser) : tam(PI) }), F("grand", "haut", n === 2 && x > 0.3 ? "o" : "rire", [0.4, 0.6]), { ouv: n === 2 && x > 0.3 ? 1 : 0, vent: 0.12 + 0.88 * sou, plus: (L, sq) => { const R = tr(sq.torse, [0, 0.12, 0.6]); cy(L, [0, 0, 0], [0.86, 0.46, 0.86], "#2FA8E0", "metal", undefined, R, undefined, N); cy(L, [0, 0.235, 0], [0.9, 0.04, 0.9], "#D8E4F0", "metal", undefined, R, undefined, N); for (const s of [-1, 1]) J0(L, [s * 0.5, 0.12, 0], [0.16, 0.09, 0.26], "#2A2438", "lisse", R); for (const [C, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as const) { const q = pt(C, [0, -0.5, 0.05]), w = pt(C, [-s * 0.1, -0.62, 0.48]); tube(L, q, w, 0.055, "#8E4E2C", "bois"); sp(L, w, [0.13, 0.1, 0.13], "#C8844A", "bois"); } } });
  const pe = pere(c, pp, -0.4, tient(T, pp, -0.4, EP, { torse: -0.2 * sou, tete: [-0.35, -0.16 - 0.22 * sou, 0.04 * h(T, 3)], bg: [-0.62, 0.1, -1.4], bd: n ? [-0.5, 0.2, -1.5 + 0.1 * h(T, 14)] : [-2.0 + 0.1 * h(T, 14), 0.35, -0.9] }), F(sou > 0.3 ? "ferme" : "grand", "haut", sou > 0.3 ? "force" : "o", [-0.5, 0.5]), { serviette: 1 + 3 * sou });
  return [M, fr, pe];
};
/** Autour de la table, chacun note en silence. */
function repas(c: Ctx, n: 0 | 1 | 2): ActeurM[] {
  const { T, e } = c, R: ActeurM[] = [], poseA = (id: string, p: V3, ry: number, ech: number, g: number, lev: number, dir: number): { p: V3; ry: number; pose: Pose } => { const b = assisSur(T, H_REP[id], ech, g, tape(T, g) as { bg: Mb; bd: Mb }); return { p, ry, pose: { ...b, torse: 0.1 + 0.015 * h(T, 1.5, g), tete: [dir * lev, mel(0.36, -0.02, lev) + 0.025 * h(T, 2.6, g), 0.03 * h(T, 1.7, g)] } }; };
  const et = { saisit: ["chaise", "table", "assise", "dossier"] };
  if (n < 2) { const a = poseA("mere", MG, RB, EM, 0, n === 0 ? 0 : k01(T, e.mere + 0.35, e.mere + 0.75), 0.25); R.push(mere(c, a.p, a.ry, a.pose, F("bas", "plat", n && T > e.mere + 0.5 ? "doux" : "ferme", [0, 0.7]), { tel: true, posture: "assis", etat: et })); }
  { const a = poseA("maya", FB, -0.05, EY, 2, n === 0 ? 0.75 + 0.2 * h(T, 1.1) : 0.6, n === 1 ? -0.7 : n ? 0.7 : 0.35 * h(T, 1.4)); R.push(maya(c, a.p, a.ry, { ...a.pose, bg: [-0.62, 0.1, -1.15], bd: [-0.62, 0.1, -1.15] }, F("grand", "doux", n && T > e.mere + 0.4 ? "sourire" : "pince", [n === 1 ? -0.6 : n ? 0.6 : 0.5 * h(T, 1.4), 0]), { posture: "assis", etat: et })); }
  if (n < 2) { const a = poseA("mamie", FA, 0.15, EG, 1, 0, 0); R.push(mamie(c, a.p, a.ry, a.pose, F("bas", "plat", "ferme", [0, 0.7]), { tel: true, posture: "assis", etat: et })); }
  { const a = poseA("pere", MD, -RB, EP, 3, n === 2 ? k01(T, e.pere + 0.3, e.pere + 0.7) : 0, 0.1); R.push(pere(c, a.p, a.ry, a.pose, F("bas", n === 2 && T > e.pere + 0.4 ? "doux" : "plat", n === 2 && T > e.pere + 0.4 ? "sourire" : "ferme", [0, 0.7]), { tel: true, posture: "assis", etat: et })); }
  return R;
}
export const ASSIETTE0: V3 = [-0.34, TABS[1], 0.42], ASSIETTE1: V3 = [0.42, TABS[1], 0.42];
export const assietteDe = (c: Ctx): V3 => m3(ASSIETTE0, ASSIETTE1, c.p === "s13p1" ? 0.5 : c.p === "s12p4" ? k01(c.T, c.e.frites, c.e.frites + 0.75) : 0);
/** Maya et son frère, face à face, les frites entre eux. */
function frites(c: Ctx, n: 0 | 1 | 2 | 3 | 4): ActeurM[] {
  const { T, e } = c, et = { saisit: ["chaise", "table", "assise", "dossier"] }, rm = n === 4 ? 0.42 : RB, rf = n === 4 ? -0.42 : -RB, A = assietteDe(c); let M: ActeurM, B: ActeurM;
  { const b = assisSur(T, H_REP.maya, EY, 0), k = n === 0 ? k01(T, e.merci - 0.2, e.merci + 0.25) : 0, q = n === 2 ? k01(T, e.parQui, e.parQui + 0.25) : 0, z = n === 4 ? 0.5 + 0.5 * h(T, 1.7) : 0;
    const pz: Pose = n === 0 ? { ...b, torse: 0.08 + 0.12 * k, tete: [0.25, -0.02, 0.14 * k + 0.05 * h(T, 2)], bg: bras([-0.6, 0.15, -1.2], [-1.2, 0.35, -0.75], k), bd: [-0.75, -0.42, -1.75] } : n === 1 ? { ...b, tete: [0.32, 0.02, 0.1 + 0.03 * h(T, 2)], bg: [-0.75, -0.3, -1.6], bd: [-0.75, -0.3, -1.6] } : n === 2 ? { ...b, torse: mel(0.08, -0.1, q), tete: [mel(0.32, 0.1, q), -0.06, 0.05 * h(T, 8)], bg: bras([-0.75, -0.3, -1.6], [-1.0, 0.75, -1.0], q), bd: bras([-0.75, -0.3, -1.6], [-1.0, 0.75, -1.0], q) } : n === 3 ? { ...b, torse: 0.12, tete: [0.35, mel(0.02, 0.24, k01(T, e.frites, e.frites + 0.5)), 0.04 * h(T, 3)], bg: bras([-1.0, 0.75, -1.0], [-0.95, 0.15, -0.7], k01(T, e.frites - 0.1, e.frites + 0.5)), bd: [-0.7, 0.25, -1.1] } : { ...b, torse: 0.05, tete: [0.08 * h(T, 1.4), -0.05, 0.07 * h(T, 2.1)], bg: [-0.6, 0.12, -1.2], bd: [-1.28 - 0.12 * z, 0.1, -1.35] };
    M = maya(c, MG, rm, pz, n === 0 ? F("joie", "doux", "sourire", [0.4, 0.2]) : n === 1 ? F("grand", "doux", "doux", [0.5, 0.2]) : n === 2 ? F("grand", "colere", "o", [0.4, 0]) : n === 3 ? F("grand", "haut", "o", [0.4, 0.9]) : F("grand", "haut", "sourire"), { posture: "assis", etat: et, plus: n === 4 ? (L, sq) => frite(L, tr(paume(sq, "d", [0, 0.02, 0.14]), [0, 0, 0], [0.5, 0, 0.1]), 0.5) : undefined }); }
  { const b = assisSur(T, H_REP.frere, EF, 1), z = 0.5 + 0.5 * h(T, 1.9, 1.5), k = n === 3 ? k01(T, e.frites - 0.32, e.frites) : 0, s = n === 1 ? k01(T, e.sponso - 0.1, e.sponso + 0.25) : 0;
    let pz: Pose = n === 0 ? { ...b, tete: [-0.2, -0.05, 0.08 * h(T, 3)], bg: [-0.5, 0.2, -1.1], bd: [-0.5, 0.2, -1.1] } : n === 1 ? { ...b, torse: -0.05, tete: [mel(-0.15, 0.25, s), -0.08, 0.06 * h(T, 4)], bg: bras([-0.5, 0.2, -1.1], [-1.25, 0.65, -1.35], s), bd: bras([-0.5, 0.2, -1.1], [-1.25, 0.65, -1.35], s) } : n === 2 ? { ...b, tete: [-0.15 + 0.1 * h(T, 3), -0.04, 0], bg: [-0.5, 0.2, -1.1], bd: [-0.5, 0.2, -1.1] } : n === 3 ? { ...b, torse: 0.16, tete: [-0.12, -0.1, 0.05 * h(T, 3)], bg: [-0.5, 0.2, -1.1], bd: [-0.8, 0.1, -0.9] } : { ...b, torse: 0.05, tete: [0.1 * h(T, 1.7, 1), -0.08, -0.07 * h(T, 2.3)], bg: [-1.35 - 0.12 * z, 0.12, -1.3], bd: [-0.55, 0.2, -1.1] };
    if (n === 3) pz = saisir(MD, rf, EF, pz, { d: [A[0] + 0.33, A[1] + 0.12, A[2] + 0.06] }, k);
    B = frere(c, MD, rf, pz, n === 1 && T > e.sponso ? F("plisse", "haut", "sourire", [-0.3, 0]) : n === 3 ? F("normal", "plat", "sourire", [-0.6, 0]) : F(n === 4 ? "grand" : "joie", "haut", "sourire", [0, 0]), { posture: "assis", etat: et, plus: n === 4 ? (L, sq) => frite(L, tr(paume(sq, "g", [0, 0.02, 0.16]), [0, 0, 0], [0.5, 0, -0.1]), 0.6) : undefined }); }
  return [M, B];
}

const PLANS: Partial<Record<Plan, Fn>> = {
  // 1. DEUX ÉTOILES
  s1p1: (c) => { const { T, e } = c, p: V3 = [-0.25, 0, 1.0], a = sursaut(T, e.accroche, 18, 0.12) * 0.09, k = k01(T, e.accroche, e.accroche + 0.2), q: V3 = [1.42, 0, -0.75];
    const choc = e.clacs.reduce((s, x) => s + 0.07 * sursaut(T, x, 26, 0.07), 0);
    return [maya(c, p, 0.12, tient(T, p, 0.12, EY, { torse: -0.03, tete: [0.02, mel(-0.12, -0.34, k) + choc, 0.05 * h(T, 5)], bd: [MANGE[0] + 0.12 * (1 - k), MANGE[1], MANGE[2]!], bg: bras([-0.35, 0.2, -0.7], [-0.8, 0.62, -1.2], k) }, 0.02 + Math.max(0, a)), F("haut", "haut", "o", [0, 0]), { ouv: T < t0(c) ? 1 : parle(c.d, T, "maya") || 1, plus: (L, sq) => tartine(L, tr(paume(sq, "d", [0.02, 0.05, 0.22]), [0, 0, 0], [0.55, 0.35, 0.1]), 0.5, { confiture: true }) }),
      mere(c, q, -0.5, tient(T, q, -0.5, EM, { torse: 0.05, tete: [-0.05, 0.28, 0], bg: [-0.84, -0.14, -1.12], bd: [-0.9 - 0.1 * Math.max(0, h(T, 24)), -0.2, -1.1] }, 0, 1), F("bas", "plat", "pince", [0, 0.7]), { tel: true, ouv: 0 })]; },
  s1p2: (c) => { const { T, e } = c, p: V3 = [0.2, 0, 0.7], u = (T - e.appuie) / 0.36, ap = T < e.appuie ? 0 : Math.max(0, Math.sin(Math.min(2.5, u) * PI)) ** 0.6, pose = tient(T, p, 0.1, EM, { torse: 0.06, tete: [-0.02, 0.2 + 0.05 * ap, 0.03], bg: [-0.5, 0.06, -1.05] }, 0.02 * ap), M = tr(squelette(p, 0.1, pose, EM).torse, [0.3, 0.26, 0.8], [-0.24, -0.06, -0.06]), but = pt(M, [mel(-0.74, -0.54, ap), mel(0.22, 0.12, ap), mel(0.44, 0.28, ap)]);
    return [mere(c, p, 0.1, saisir(p, 0.1, EM, pose, { d: but, g: pt(M, [0.2, -0.3, -0.12]) }), F("bas", "colere", "pince", [0, 0.8]), { id: "index", ouv: 0, plus: (L) => { telephone(L, M, COQUES.mere, texTel(2, ap > 0.55 || T > e.appuie + 0.3), 1.25); indexAppui(L, tr(null, but, [0.05, PI / 2 + 0.55, 0], EM), MERE.peau); } } as O)]; },
  s1p3: (c) => { const { T, e } = c, p: V3 = [-0.78, 0, 0.95], q: V3 = [1.02, 0, 0.1], k = k01(T, e.publie, e.publie + 0.25), r = tournee(p, 0.2, EY, [q[0], 2.2, q[2]]);
    return [maya(c, p, 0.2, tient(T, p, 0.2, EY, { torse: -0.04 * k, tete: [mel(0, Math.min(0.55, r[0]), k), mel(-0.34, -0.04, k), 0.05 * h(T, 4)], bd: bras([MANGE[0], MANGE[1], MANGE[2]!], [-0.7, 0.62, -1.25], k), bg: bras([-0.8, 0.62, -1.2], [-0.85, 0.6, -1.3], k) }), F("grand", "inquiet", "o", [0.5 * k, 0]), { plus: (L, sq) => tartine(L, tr(paume(sq, "d", [0.02, 0.05, 0.22]), [0, 0, 0], [0.55, 0.35, 0.1]), 0.5, { confiture: true }) }),
      mere(c, q, -0.4, tient(T, q, -0.4, EM, { torse: 0.02, tete: [mel(0, -0.2, k), mel(0.28, -0.06, k), 0], ...tape(T, 1, 1) }, 0, 1), F(k > 0.5 ? "normal" : "bas", "plat", k > 0.5 ? "doux" : "pince", [-0.4 * k, 0]), { tel: true, ouv: 0 })]; },
  // 2. NON CONFORME
  s2p1: (c) => { const { T } = c, q: V3 = [0.8, 0, 0.3], p: V3 = [-1.22, 0, 0.45], b = tient(T, q, -0.18, EM, { torse: 0.03, tete: [-0.12 + 0.08 * h(T, 3), 0.0, 0.05 * h(T, 4)], bg: [-0.3, 0.55, -1.6] }), P = photo(T);
    return [mere(c, q, -0.18, saisir(q, -0.18, EM, b, { d: pt(P, [0.4, -0.3, 0.0]) }), F("normal", "colere", "pince", [-0.2, 0]), { plus: (L) => cadrePhoto(L, P) }), maya(c, p, 0.35, tient(T, p, 0.35, EY, { torse: 0.12, tete: [0.3, 0.16, 0.06 * h(T, 2.6)], bg: [-0.4, 0.3, -0.9], bd: [-0.3, 0.3, -0.8] }), F("grand", "inquiet", "pince", [0.5, 0.2]))]; },
  s2p2: (c) => { const { T, e } = c, p: V3 = [-0.88, 0, 0.95], q: V3 = [1.12, 0, 0.45], a = e.c("s2p2"), k = k01(T, a, a + 0.28), v = k01(T, e.pull + 0.1, e.pull + 0.45), s = sursaut(T, e.pull + 0.62, 16, 0.12);
    return [maya(c, p, 0.25, tient(T, p, 0.25, EY, { torse: -0.06 * k, tete: [mel(0.35, 0.62, v), mel(-0.05, -0.18, v) + 0.1 * Math.max(0, s), 0.06 * h(T, 6)], bg: bras([-0.4, 0.3, -0.9], [-1.0, 0.95, -0.95], k), bd: bras([-0.3, 0.3, -0.8], [-1.0, 0.95, -0.95], k) }), F("grand", "haut", "o", [0.4, v > 0.5 ? -0.3 : 0])),
      mere(c, q, -0.35, tient(T, q, -0.35, EM, { torse: 0.0, tete: [mel(-0.15, -0.65, v), mel(0.02, -0.2, v), 0], bg: [-0.3, 0.55, -1.6], bd: [-0.3, 0.55, -1.6] }, 0, 1), F("normal", v > 0.4 ? "haut" : "colere", "pince", [-0.4, 0]), { ouv: 0 })]; },
  // 3. DANS MA VILLE
  s3p1: (c) => [...rueT(c), gourmand(c, PI - 0.45, { torse: 0.12, tete: [0.1 * h(c.T, 2), 0.05, 0], bg: [-1.3, 0.2, -0.9], bd: [-1.3, 0.2, -0.9] }, F("grand", "haut", "langue"))],
  s3p2: (c) => { const { T, e } = c, v = k01(T, e.rideau + 0.12, e.rideau + 0.6), ry = mel(-1.35, -0.35, v), p: V3 = [1.05, 0, -0.35], r = k01(T, e.rideau + 0.1, e.rideau + 0.45);
    return [gourmand(c, ry, { torse: mel(0.14, 0.02, v), tete: [mel(-0.35, 0.05, v), mel(0.1, 0.18, v), 0.05 * h(T, 3)], bg: bras([-1.25, 0.2, -0.8], [-0.3, 0.35, -0.5], v), bd: bras([-1.25 + 0.06 * h(T, 6), 0.2, -0.9], [-0.35, 0.3, -0.6], v) }, v > 0.5 ? F("grand", "triste", "triste", [-0.2, 0.3], [], 1) : F("grand", "haut", "langue", [-0.5, 0])),
      maya(c, p, 0.35, tient(T, p, 0.35, EY, { torse: mel(0.03, -0.08, r), tete: [mel(0.1 + 0.15 * h(T, 1.8), 0.6, r), mel(-0.05, -0.08, r), 0.05 * h(T, 2.4)], bg: bras([-0.35, 0.2, -0.6], [-0.95, 0.5, -1.4], r), bd: bras([-0.5, 0.25, -1.3], [-0.95, 0.5, -1.4], r) }), F("grand", r > 0.4 ? "haut" : "inquiet", r > 0.4 ? "o" : "pince", [0.6, 0]))]; },
  // 4. TIÈDE
  s4p1: (c) => { const { T, e } = c, TH = thermo(c), b = tient(T, PP4, -0.62, EP, { torse: 0.06, tete: [-0.05, mel(0.06, 0.02, k01(T, e.sort, e.sort + 0.3)), 0.03 * h(T, 2)], bg: [-0.62, 0.15, -1.35] }, 0, 1);
    return [maya(c, PM4, 0.7, tient(T, PM4, 0.7, EY, { torse: 0.03, tete: [-0.15, -0.08, 0.04 * h(T, 3)], bg: [-0.4, 0.3, -0.7], bd: [-0.4, 0.3, -0.7] }), F("grand", T > e.tiede ? "haut" : "doux", T > e.tiede ? "o" : "sourire", [0.5, 0]), { ouv: T < e.trempe ? 1 : 0 }),
      pere(c, PP4, -0.62, saisir(PP4, -0.62, EP, b, { d: TH.main }), F(T > e.sort ? "plisse" : "normal", T > e.sort + 0.2 ? "haut" : "plat", "pince", [-0.6, T > e.sort ? -0.4 : 0.1]), { tasse: "g", plus: (L) => thermometre(L, TH.M) })]; },
  s4p2: (c) => { const { T, e } = c, a = e.c("s4p2"), k = k01(T, a, a + 0.25), p: V3 = [-0.72, 0, 1.0], q: V3 = [1.12, 0, 0.0], b = T - a;
    return [maya(c, p, 0.12, tient(T, p, 0.12, EY, { torse: 0.03 - 0.1 * k, tete: [mel(0.45, 0.05, k), -0.08, 0.08 * h(T, 11)], bg: bras([-0.4, 0.3, -0.7], [-1.5, 0.62, -1.3], k), bd: bras([-0.4, 0.3, -0.7], [-1.5, 0.62, -1.3], k) }), F("grand", "colere", "o", [0.2, 0])),
      pere(c, q, -0.4, tient(T, q, -0.4, EP, { torse: -0.04, tete: [-0.1, mel(0.1, -0.12, lisse(b)), 0.03], bg: bras([-0.62, 0.15, -1.35], [-1.35, -0.42, -1.62], lisse(b * 1.2)), bd: [-0.3, 0.55, -1.6] }, 0, 1), F("ferme", "haut", "pince"), { tasse: "g", ouv: 0 })]; },
  // 5. LE CHIEN
  s5p1: (c) => { const { T, e } = c, p: V3 = [-1.4, 0, -0.7], k = k01(T, e.secoue, e.secoue + 0.3); return [maya(c, p, 0.4, tient(T, p, 0.4, EY, { torse: mel(0.1, -0.03, k), tete: [0.35, mel(0.1, 0.0, k), 0.06 * h(T, 2.2)], bg: bras([-0.85, -0.45, -1.6], [-1.1, 0.4, -1.75], k), bd: bras([-0.85, -0.45, -1.65], [-1.1, 0.4, -1.75], k) }), F("grand", k > 0.5 ? "haut" : "inquiet", k > 0.5 ? "o" : "pince", [0.6, 0]), {})]; },
  s5p2: (c) => { const { T, e } = c, a = e.c("s5p2"), j = trajet([[-2.9, 0.1], [-0.92, 0.72]], a - 0.35, 3.6, { ryFin: 0.5 }), m = suit(j, T, EY, undefined, { haut: { torse: 0.18 }, amp: 0.5 }), verse = k01(T, j.t1 + 0.1, j.t1 + 0.45), SAC = sacCroq(m.p, m.ry, verse), po = saisir(m.p, m.ry, EY, { ...m.pose, torse: 0.18 + 0.12 * verse, tete: [0.25, 0.12 + 0.12 * verse, 0.05 * h(T, 9)] }, { g: pt(SAC, [0.3, 0.05, 0.1]), d: pt(SAC, [-0.3, -0.05, 0.1]) });
    return [maya(c, m.p, m.ry, po, F("grand", "inquiet", "force", [0.5, 0.3], ["sueur"]), { plus: (L) => dessineSac(L, SAC) })]; },
  s5p3: (c) => { const { T, e } = c, a = e.c("s5p3"), k = k01(T, a, a + 0.28), p: V3 = [-1.22, 0, 0.85], q: V3 = [-0.28, 0, -1.3]; return [maya(c, p, 0.45, tient(T, p, 0.45, EY, { torse: 0.02 + 0.03 * h(T, 8), tete: [mel(0.5, 0.0, k01(T, a + 0.9, a + 1.3)), -0.02, 0.08 * h(T, 7)], bg: bras([-0.4, 0.3, -0.7], [-1.12 + 0.06 * h(T, 9), 0.15, -0.35], k), bd: bras([-0.4, 0.3, -0.7], [-0.9, 0.75, -1.35], k) }), F("grand", "colere", "o", [0.3, 0])),
      mere(c, q, -0.1, tient(T, q, -0.1, EM, { torse: 0.03, tete: [-0.25 + 0.25 * h(T, 1.6), 0.08, 0.05], ...tape(T, 1) }, 0, 2), F("normal", "plat", "pince", [-0.3, 0]), { tel: true, ouv: 0 })]; },
  s5p4: (c) => { const { T, e } = c, a = e.c("s5p4"), k = k01(T, a, a + 0.3), q: V3 = [2.5, 0, -1.35], p: V3 = [1.0, 0, -0.75]; return [mere(c, q, -0.15, tient(T, q, -0.15, EM, { torse: 0.0, tete: [-0.4, -0.02, 0.05 * h(T, 4)], bg: bras([-0.4, 0.3, -0.7], [-1.72, 0.95, -0.25], k), bd: [-0.55, -0.12, -1.7] }, 0, 1), F("normal", "haut", "doux", [-0.5, 0]), {}), maya(c, p, 0.8, tient(T, p, 0.8, EY, { torse: -0.05 * k, tete: [0.3, -0.12, 0.05 * h(T, 5)], bg: bras([-0.4, 0.3, -0.7], [-1.5, -0.1, -2.0], k), bd: bras([-0.4, 0.3, -0.7], [-1.5, -0.1, -2.0], k) }), F("grand", "haut", "o", [0.6, -0.2]), { ouv: 1 })]; },
  // 6. J'AI TOUT DONNÉ
  s6p1: (c) => { const { T, e } = c, a = e.c("s6p1"), m = suit(trajet([[-0.35, -3.9], [-0.35, 1.05]], a - 0.5, 2.0, { ryFin: 0.0 }), T, EY, undefined, { amp: 1.15, haut: { tete: [0, -0.06, 0.04 * h(T, 8)] } }), f = suit(trajet([[0.95, -4.6], [0.95, 0.2]], a - 0.5, 2.0, { ryFin: -0.1 }), T, EF, undefined, { amp: 1.3, g: 1, haut: { tete: [-0.15, -0.1, 0.05 * h(T, 9)] } });
    return [maya(c, m.p, m.ry, m.pose, F("normal", "colere", "force"), { bandeau: true }), frere(c, f.p, f.ry, f.pose, F("grand", "haut", "rire"), { vent: 0.6, ouv: 0 })]; },
  s6p2: (c) => { const { T, e } = c, a = e.c("s6p2"), p: V3 = [0, 0, 0.5], w = 0.05 * h(T, 7), k = k01(T, a - 0.1, a + 0.35); return [maya(c, p, 0, tient(T, p, 0, EY, { torse: -0.02, roulis: 0.03 * h(T, 6), tete: [0.25 * h(T, 3), -0.06, 0.06 * h(T, 6)], bg: [-1.45 + w, 0.62, -0.75 + 0.2 * (1 - k)], bd: [-1.45 - w, 0.62, -0.75 + 0.2 * (1 - k)] }, 0.03 + 0.02 * h(T, 6)), F("grand", "inquiet", "force", [0.6 * h(T, 3), 0], ["sueur"]), { bandeau: true, plus: (L, sq) => { for (const s of [1, -1] as const) pileAssiettes(L, pt(s > 0 ? sq.coudeG : sq.coudeD, [0, -0.52, 0.2]), 9, T, s); } })]; },
  s6p3: (c) => { const { T, e } = c, p: V3 = [-0.6, 0, 1.0], q: V3 = [0.95, 0, 0.45], pose = tient(T, p, 0.12, EY, { torse: 0.02, tete: [0.1, -0.05, 0.05 * h(T, 5)] }), H = squelette(p, 0.12, pose, EY).tete, k = k01(T, e.c("s6p3") - 0.1, e.c("s6p3") + 0.25);
    return [maya(c, p, 0.12, saisir(p, 0.12, EY, pose, { g: pt(H, [0.72, 0.1, 0.5]), d: pt(H, [-0.72, 0.1, 0.5]) }), F("grand", "inquiet", "force", [0.5, 0]), { bandeau: true, ouv: 0, plus: (L, sq) => { const w = mel(0.3, 0.6, k); J0(L, [0, 0.13, 0.485], [w + 0.05, 0.2, 0.02], "#5A1420", "mat", sq.tete); J0(L, [0, 0.13, 0.5], [w, 0.15, 0.02], "#FFFFFF", "lisse", sq.tete); J0(L, [0, 0.13, 0.512], [w, 0.014, 0.012], "#8E8A9A", "mat", sq.tete); for (let i = -2; i <= 2; i++) J0(L, [i * w * 0.18, 0.13, 0.512], [0.012, 0.15, 0.012], "#8E8A9A", "mat", sq.tete); for (const s of [-1, 1]) J0(L, [s * (w * 0.5 + 0.13), 0.14, 0.545], [0.34, 0.1, 0.1], MAYA.peau, "peau", sq.tete, [0, s * 0.12, 0]); } }),
      mere(c, q, -0.55, tient(T, q, -0.55, EM, { torse: 0.24, tete: [-0.02, -0.1, 0.08 * h(T, 3)], bg: [-0.3, 0.55, -1.6], bd: [-0.75, -0.1, -1.3] }, 0, 1), F("plisse", "haut", "pince", [-0.4, 0]), { ouv: 0 })]; },
  s6p4: (c) => portier(c, 0), s7p1: (c) => portier(c, 1),
  // 8. DEUX VIRGULE NEUF
  s8p1: (c) => rang(c, 0), s8p2: (c) => rang(c, 1), s8p3: (c) => rang(c, 2),
  s8p4: (c) => { const { T, e } = c, a = e.c("s8p4"), q: V3 = [0.72, 0, 0.8], p: V3 = [-0.98, 0, 0.1], k = k01(T, a + 0.55, a + 0.95); return [pere(c, q, -0.15, tient(T, q, -0.15, EP, { torse: 0.02, tete: [mel(0.1, -0.35, k), 0.05, 0.05 * h(T, 3)], bg: [-0.62, 0.1, -1.4], bd: bras([-0.35, 0.3, -0.6], [-0.95, 0.7, -1.2], k) }), F("normal", "triste", "triste", [mel(0, -0.5, k), 0], ["sueur"]), { serviette: 1 }), maya(c, p, 0.3, tient(T, p, 0.3, EY, { torse: 0.1, tete: [0.3, 0.12, 0.05 * h(T, 2)], bg: [-0.5, -0.1, -1.0], bd: [-1.5, -0.42, -1.85] }), F("grand", "triste", "pince", [0.5, 0]), { ouv: 0 })]; },
  // 9. PAS UN GRILLE-PAIN
  s9p1: (c) => { const { T, e } = c, a = e.crie, k = k01(T, a - 0.05, a + 0.2), p: V3 = [CH9[0], H_CH9, CH9[2]], b = Math.max(0, h(T, 13)) * 0.05, q: V3 = [-1.62, 0, -0.35], r: V3 = [1.12, 0, -0.1], sou = fen(T, a, a + 0.2, a + 1.7, a + 2.2);
    return [maya(c, p, 0.05, tient(T, p, 0.05, EY, { torse: mel(0.05, -0.12, k) + b, tete: [0.06 * h(T, 9), -0.12, 0.1 * h(T, 10)], bg: bras([-0.5, 0.4, -1.0], [-2.65 + 0.15 * h(T, 15), 0.5, -0.45], k), bd: bras([-0.5, 0.4, -1.0], [-2.65 - 0.15 * h(T, 15), 0.5, -0.45], k) }, 0.03 + b), F("ferme", "colere", "o"), { etat: { saisit: ["chaise", "~assise", "assise"] } }),
      mere(c, q, 0.55, tient(T, q, 0.55, EM, { torse: -0.16 * sou, tete: [0.2, -0.12, 0.05 * h(T, 6)], bg: [-1.35, 0.25, -1.9], bd: [-1.35, 0.25, -1.9] }, 0, 1), F(sou > 0.5 ? "ferme" : "grand", "haut", "force"), { ouv: 0 }), pere(c, r, -0.55, tient(T, r, -0.55, EP, { torse: -0.18 * sou, tete: [-0.2, -0.15, 0.05 * h(T, 7)], bg: [-0.62, 0.15, -1.35], bd: [-1.3, 0.3, -1.9] }, 0, 2), F("grand", "haut", "o"), { ouv: 0, tasse: "g" })]; },
  s9p2: (c) => { const { T, e } = c, p: V3 = [1.66, 0, 0.3]; return [grandMere(c), maya(c, p, -0.45, tient(T, p, -0.45, EY, { torse: 0.08 + 0.05 * h(T, 7), tete: [-0.4, 0.02, 0.04 * h(T, 6)], bg: [-0.7, 0.55, -1.2], bd: [-0.7, 0.55, -1.2] }), F("grand", "haut", "o", [-0.6, 0]), { ouv: 0 })]; void e; },
  s9p3: (c) => [grandMere(c)],
  // 10. CINQ ÉTOILES
  s10p1: (c) => { const { T, e } = c, k = k01(T, e.allume, e.allume + 0.5), v = k01(T, e.murs, e.murs + 0.7), o = bond(T, e.murs + 0.25, 0.0); void o; const ouv = parle(c.d, T, "frere") ? 0 : undefined;
    return [maya(c, PY10, 0.1, tient(T, PY10, 0.1, EY, { torse: mel(0.02, -0.12, v), tete: [0.12 * h(T, 1.1), mel(0.05, mel(-0.35, -0.5, v), k), 0.06 * h(T, 1.7)], bg: bras([-0.2, 0.15, -0.3], [-0.95, 0.85, -0.6], v), bd: bras([-0.2, 0.15, -0.3], [-0.95, 0.85, -0.6], v) }), F("grand", "haut", v > 0.3 ? "sourire" : "o", [0, k > 0.5 ? -0.6 : 0]), { ouv }),
      frere(c, PF10, -0.5, { ...tailleur(T, 1, [-0.1 - 0.15 * v, mel(0.12, -0.3, v), 0.05 * h(T, 2)], 1) }, F("grand", "haut", "sourire", [-0.2, v > 0.4 ? -0.5 : 0.3]), { posture: "assis", man: "#FFD23E", vent: 0.1 + 0.5 * v })]; },
  s10p2: (c) => { const { T, e } = c, a = e.c("s10p2"), g = k01(T, a + 0.15, a + 0.45), u = Math.abs(h(T - a, 7)); return [frere(c, SF, 0.35, { ...tailleur(T, 1, [0.25, -0.12 - 0.1 * u * g, 0.08 * h(T, 7)], 1), torse: 0.02 - 0.08 * g, bg: bras([-0.8, -0.1, -1.12], [-2.5 + 0.2 * h(T, 14), 0.4, -0.5], g), bd: bras([-0.8, -0.1, -1.12], [-1.2, 0.2, -1.2], g) }, F("joie", "haut", "rire"), { posture: "assis", vent: 0.5, plus: (L, sq) => manette(L, tr(paume(sq, "d", [0, 0, 0.2]), [0, 0, 0], [0.6, 0, 0.3], 1.2), "#FFD23E") }),
      maya(c, SM, 0.42, { ...tailleur(T, 2, [0.1, 0.02, 0.1 * h(T, 3)], 1), torse: 0.05, bd: bras([-0.8, -0.1, -1.12], [-1.45, -0.35, -2.1], g) }, F("grand", "doux", "doux", [0.5, 0.2]), { posture: "assis", ouv: 0, plus: (L, sq) => manette(L, tr(paume(sq, "g", [0, 0, 0.2]), [0, 0, 0], [0.6, 0, PI], 1.0), "#8E72E8") })]; },
  s10p3: (c) => { const { T, e } = c, a = e.c("s10p3"), g = k01(T, a + 0.1, a + 0.45), fait = k01(T, a + 0.5, a + 1.0); return [frere(c, SF, 0.0, { ...tailleur(T, 1, [mel(0.2, -0.05, g), -0.06, 0.12 * g + 0.04 * h(T, 4)], 1), torse: 0.1 * g, bg: [-0.8, -0.1, -1.12], bd: bras([-0.8, -0.1, -1.12], [-1.35, 0.25, -2.0], g) }, F(g > 0.5 ? "plisse" : "grand", "haut", "sourire", [-0.5 * g, 0]), { posture: "assis", vent: 0.2, plus: (L, sq) => manette(L, tr(paume(sq, "g", [-0.05, 0, 0.2]), [0, 0, 0], [0.6, 0, 0.0], 1.2), "#FFD23E") }),
      maya(c, SM, 0.42, { ...tailleur(T, 2, [mel(0.1, -0.35, fait), mel(0.02, -0.3, fait), 0.12 * h(T, 2.3)], 1), torse: mel(0.05, -0.12, fait), bg: bras([-0.8, -0.1, -1.12], [-1.1, 0.75, -0.9], fait), bd: bras([-0.8, -0.1, -1.12], [-1.1, 0.75, -0.9], fait) }, F("haut", "triste", "o", [-0.4, 0]), { posture: "assis", ouv: 0 })]; },
  // 11. LES TÉLÉPHONES
  s11p1: (c) => repas(c, 0), s11p2: (c) => repas(c, 1), s11p3: (c) => repas(c, 2),
  // 12–13. LES FRITES
  s12p1: (c) => frites(c, 0), s12p2: (c) => frites(c, 1), s12p3: (c) => frites(c, 2), s12p4: (c) => frites(c, 3), s13p1: (c) => frites(c, 4),
  // miniatures
  m1: (c) => { const p: V3 = [0, 0, 1.0], q: V3 = [1.75, 0, -1.7]; return [maya(c, p, 0.0, tient(0.4, p, 0, EY, { torse: 0, tete: [0.0, -0.05, 0.08], bg: [-0.75, 0.62, -1.35], bd: [-0.75, 0.62, -1.35] }), F("grand", "haut", "o", [0, -0.7]), { ouv: 1 }), mere(c, q, -0.45, tient(0.4, q, -0.45, EM, { tete: [-0.05, 0.28, 0], ...tape(0.4, 1) }), F("bas", "plat", "pince", [0, 0.7]), { tel: true, ouv: 0 })]; },
  m2: (c) => { const p: V3 = [0.62, 0, 0.75]; return [maya(c, p, -0.12, tient(0.4, p, -0.12, EY, { torse: 0.03, tete: [-0.22, 0.0, 0.1], bg: [-0.3, 0.55, -1.6], bd: [-0.85, 0.3, -1.3] }), F("grand", "colere", "pince", [-0.8, 0]), { ouv: 0 })]; },
};
const t0 = (c: Ctx): number => c.e.accroche + 0.2;

// ------------------------------------------------------------------ Objets et gens de plusieurs plans
/** LA PHOTO, tenue à bout de bras. */
export const photo = (T: number): M4 => tr(null, [-0.05 + 0.012 * h(T, 2.3), 1.42 + 0.012 * h(T, 1.9), 1.1], [-0.05, 0.06, 0.03 + 0.012 * h(T, 1.5)]);
function cadrePhoto(L: ListeO, M: M4): void { J0(L, [0, 0, -0.03], [1.1, 0.87, 0.05], "#FFFFFF", "papier", M); pq(L, [0, 0, 0.004], [1.02, 0.79], texHotel(), { M, brut: 0.8 }); J0(L, [0.4, -0.3, 0.03], [0.1, 0.2, 0.07], MERE.peau, "peau", M, [0, 0, 0.3]); }
/** Le thermomètre : dans la bulle, puis levé, lu. `main` = point tenu. */
export function thermo(c: Ctx): { M: M4; main: V3; k: number } { const { T, e } = c, in0 = k01(T, e.trempe - 0.3, e.trempe), out = k01(T, e.sort, e.sort + 0.4), bas = mel(mel(0.45, 0.0, in0), 0.34, out), x = mel(0.5, 0.62, out), M = tr(null, [x, 2.72 + bas * 0.55, 0.98], [0, 0, mel(0.1, 0.32, out)]); return { M, main: pt(M, [0, 0.32, 0]), k: in0 * (1 - out) }; }
function thermometre(L: ListeO, M: M4): void { cy(L, [0, 0.0, 0], [0.15, 1.0, 0.15], "#EAF6FF", "lisse", undefined, M, undefined, N); cy(L, [0, -0.2, 0.05], [0.07, 0.62, 0.07], "#E5302E", "lisse", undefined, M, undefined, N); sp(L, [0, -0.52, 0], [0.24, 0.24, 0.24], "#E5302E", "lisse", undefined, M); for (let i = 0; i < 6; i++) J0(L, [0.055, -0.28 + i * 0.11, 0.075], [0.06, 0.018, 0.02], "#2A2438", "mat", M); cy(L, [0, 0.52, 0], [0.18, 0.1, 0.18], OR, "metal", undefined, M, undefined, N); }
/** Le sac de croquettes, et le jet. */
const sacCroq = (p: V3, ry: number, v: number): M4 => tr(tr(null, p, [0, ry, 0], EY), [0.0, mel(1.12, 1.42, v), 0.82], [mel(0.05, 1.75, v), 0, 0]);
export const goulot = (c: Ctx): { p: V3; k: number; t: number } => { const j = trajet([[-2.9, 0.1], [-0.92, 0.72]], c.e.c("s5p2") - 0.35, 3.6, { ryFin: 0.5 }), m = suit(j, c.T, EY, undefined, { amp: 0.5 }), v = k01(c.T, j.t1 + 0.1, j.t1 + 0.45); return { p: pt(sacCroq(m.p, m.ry, v), [0, 0.5, 0]), k: v, t: j.t1 + 0.4 }; };
function dessineSac(L: ListeO, M: M4): void { J0(L, [0, 0, 0], [0.72, 0.95, 0.4], "#3EB86A", "papier", M); J0(L, [0, 0.02, 0.205], [0.5, 0.5, 0.02], "#FFF4DE", "papier", M); for (const [x, y, l] of [[0, 0, 0.26], [0, 0, 0.26]] as const) J0(L, [x, y, 0.22], [l, 0.09, 0.02], "#C8844A", "mat", M); for (const s of [-1, 1]) for (const q of [-1, 1]) sp(L, [s * 0.14, q * 0.05, 0.225], [0.12, 0.12, 0.04], "#C8844A", "mat", undefined, M); J0(L, [0, 0.49, 0], [0.74, 0.06, 0.42], "#1E8A46", "papier", M); }
/** Pile d'assiettes qui brillent, en équilibre sur la main. */
function pileAssiettes(L: ListeO, p: V3, n: number, T: number, s: 1 | -1): void { for (let i = 0; i < n; i++) { const x = p[0] + s * 0.012 * i * h(T, 6 + s, i * 0.35), z = p[2] + 0.012 * i * h(T, 5, i * 0.3); cy(L, [x, p[1] + 0.08 + i * 0.105, z], [0.78, 0.045, 0.78], i % 3 === 1 ? "#FFD23E" : i % 3 ? "#8ED8F0" : "#FFFFFF", "lisse", undefined, null, undefined, N); cy(L, [x, p[1] + 0.045 + i * 0.105, z], [0.46, 0.05, 0.46], "#E8EEF4", "lisse", undefined, null, undefined, N); } }
/** Elle tient la porte. `n` 1 : la nuit tombe. */
function portier(c: Ctx, n: 0 | 1): ActeurM[] {
  const { T, e } = c, a = e.c("s6p4"), nuit = n ? k01(T, e.minuterie, e.minuterie + 0.3) : 0, ry = -0.42, S = placeEscargot(c), v = n ? k01(T, e.demitour + 0.35, e.demitour + 0.75) : 0, r = tournee(PE, ry, EY, [S.p[0], 0.2, S.p[2]]);
  const b = tient(T, PE, ry, EY, { torse: mel(-0.04, 0.1, nuit) - 0.06 * v, tete: [mel(Math.max(-0.5, r[0]), mel(Math.max(-0.5, r[0]), 0.35, v), n), mel(mel(0.26, 0.42, nuit), -0.02, v), 0.05 * h(T, 1.8) + 0.08 * v], bd: n ? bras([-0.25, 0.3, -0.5], [-0.9, 0.55, -1.2], v) : bras([-0.4, 0.3, -0.6], [-0.95 + 0.1 * h(T, 6), 0.35, -0.5], k01(T, a, a + 0.35)) }, 0.02 + 0.06 * nuit * (1 - v));
  return [maya(c, PE, ry, saisir(PE, ry, EY, b, { g: [PO.x1 - 0.02, 1.62, PE[2] + 0.05] }), n ? (v > 0.4 ? F("grand", "triste", "pince", [0.2, 0], ["cernes"]) : F("plisse", "triste", "pince", [-0.5, 0.6], ["cernes"])) : F("normal", "doux", "sourire", [-0.6, 0.4]), { bandeau: true, etat: { saisit: ["porte", "mur"] } })];
}
/** L'escargot : il avance vers la porte… puis il fait demi-tour. */
export function placeEscargot(c: Ctx): { p: V3; ry: number; v: number } { const { T, e, p } = c, a = e.c("s6p4"), l = 0.16, x0: V3 = [-0.95, 0, 0.5], ry = 2.05, av = (t: number) => l * (t - a); if (p !== "s7p1") { const s = av(T); return { p: [x0[0] + Math.sin(ry) * s, 0, x0[2] + Math.cos(ry) * s], ry, v: 1 }; } const s = av(Math.min(T, e.demitour)) + 0.0, k = k01(T, e.demitour, e.demitour + 0.55), q = Math.max(0, T - e.demitour - 0.45) * 0.3, r2 = ry + PI * k; return { p: [x0[0] + Math.sin(ry) * (s - q), 0, x0[2] + Math.cos(ry) * (s - q)], ry: r2, v: 1 }; }
/** Mamie, sur sa chaise, tricote : elle ne lève pas les yeux. */
function grandMere(c: Ctx): ActeurM { const { T } = c, b = assisSur(T, 0.42, EG, 0, { bg: [-0.42 + 0.05 * Math.sin(T * 9), -0.12, -1.3], bd: [-0.42 - 0.05 * Math.sin(T * 9), -0.12, -1.3] }); return mamie(c, MA9, RY9, { ...b, torse: 0.08, tete: [-0.12 + 0.05 * h(T, 2), 0.24 + 0.03 * h(T, 3), 0.06 * h(T, 2.4)] }, F("bas", "plat", "doux", [0, 0.6]), { tricot: T * 9, posture: "assis", etat: { saisit: ["chaise"] } }); }

const memo: { d: Donnees | null; T: number; r: ActeurM[] } = { d: null, T: -1, r: [] };
export function acteurs(d: Donnees, T: number): ActeurM[] { if (memo.d === d && memo.T === T) return memo.r; const c: Ctx = { d, T, p: planDe(d, T), e: E(d) }; memo.d = d; memo.T = T; ouverts = c.p === "s13p1" || T >= 200; return (memo.r = PLANS[c.p]?.(c) ?? []); }
void PLAF; void CREME;
