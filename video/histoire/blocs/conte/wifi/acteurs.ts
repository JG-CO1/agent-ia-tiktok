/** Humour-wifi — qui est là, à chaque plan : poses, visages, regards, objets tenus. Fonctions PURES du temps. */
import { F, acteur, paume, type ActeurM, type Face } from "../atelier/persos";
import { debout, fen, mixM, sursaut, type M4, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette } from "../physique/mouvement";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { CERCLE, E, EM, ESC_HAUT, ET, FAUT0, FAUT1, FAUT9, H_FAUT, H_GUER, MA1, MA2, MA4, MA9, MAK, MEDOR2, PAS, PI, RY9, RYK, RYV, TABS, TI1, TI4, TI9, TIK, VIDE, alea, borne, k01, lisse, mel, parle, placeC, planDe, pt, tr, type Donnees, type Plan, type V3 } from "./histoire";
import { BANC3, FEN, MT, PLAQUE } from "./lieux";
import { COQUES, COUSINS, CREME, ECHC, FLEURS, MAMIE, OR, PARCH, RAYURE, TIAGO, VERT, VERT_O } from "./styles";
import { texBatterie, texCahier, texConnecte, texEcranC, texEnvoi } from "./toile";

const N = false as const;
type Sq = ReturnType<typeof squelette>;
export type Ctx = { d: Donnees; T: number; p: Plan; e: ReturnType<typeof E> };
const J0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4 | null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Paupières : elles descendent, restent, remontent (jamais en une image). */
function cligne(y: Face["yeux"], T: number, g: number): Face["yeux"] { if (y !== "normal" && y !== "grand") return y; const u = (T + g) % 3.7; return u > 0.32 ? y : u < 0.09 || u > 0.23 ? "plisse" : "ferme"; }
function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) J0(L, [-0.12 + i * 0.08, -0.525, 0.03], [0.07, 0.09, 0.26], peau, "peau", C); }

// ------------------------------------------------------------------ Objets tenus
export function telephone(L: ListeO, M: M4, tex: ReturnType<typeof texBatterie> | null, coque: string, lum = 1.0, k = 1): void { J0(L, [0, 0, 0], [0.4 * k, 0.72 * k, 0.06 * k], coque, "lisse", M); if (tex) pq(L, [0, 0, 0.042 * k], [0.36 * k, 0.66 * k], tex, { M, brut: lum }); else J0(L, [0, 0, 0.042 * k], [0.36 * k, 0.66 * k, 0.012], "#14141E", "lisse", M); }
export function classeur(L: ListeO, M: M4, c: string, k = 1): void { J0(L, [0, 0, 0], [0.62 * k, 0.8 * k, 0.24 * k], c, "papier", M); J0(L, [0.02 * k, 0, 0], [0.63 * k, 0.74 * k, 0.17 * k], "#FFFDF4", "papier", M); J0(L, [-0.315 * k, 0.12 * k, 0], [0.02, 0.3 * k, 0.17 * k], "#FFFFFF", "papier", M); }
const cahier = (L: ListeO, M: M4, g = 0): void => { J0(L, [0, 0, -0.02], [0.72, 0.52, 0.04], "#D8372E", "papier", M); for (const s of [-1, 1]) pq(L, [s * 0.17, 0, 0.005 + 0.004 * s], [0.33, 0.48], texCahier(g + (s > 0 ? 1 : 0)), { M, rug: 0.95 }); };
const stylo = (L: ListeO, M: M4): void => { cy(L, [0, 0.12, 0], [0.07, 0.42, 0.07], "#2E6AD8", "lisse", undefined, M, undefined, N); cy(L, [0, -0.12, 0], [0.045, 0.09, 0.045], "#E8E4DA", "metal", undefined, M, undefined, N); };
/** Lampe frontale. */
const frontale = (L: ListeO, H: M4): void => { J0(L, [0, 0.72, 0], [0.88, 0.1, 0.88], "#E8443A", "tissu", H); cy(L, [0, 0.74, 0.47], [0.24, 0.12, 0.24], "#2A2E3E", "lisse", [PI / 2, 0, 0], H, undefined, N); cy(L, [0, 0.74, 0.54], [0.18, 0.03, 0.18], "#FFF4C0", "lum", [PI / 2, 0, 0], H, 2.2, N); };
/** Bottes trop grandes, boue jusqu'aux genoux. */
const bottes = (L: ListeO, sq: Sq): void => { for (const [g, p] of [[sq.genouG, sq.piedG], [sq.genouD, sq.piedD]] as const) { J0(L, [0, -0.12, 0], [0.56, 0.52, 0.56], "#3E9A5A", "lisse", g); J0(L, [0, 0.13, 0], [0.6, 0.07, 0.6], "#2E7A46", "lisse", g); J0(L, [0, -0.02, 0.1], [0.58, 0.26, 0.92], "#3E9A5A", "lisse", p); J0(L, [0, -0.13, 0.1], [0.62, 0.08, 0.98], "#F2E4C0", "mat", p); for (let i = 0; i < 5; i++) sp(L, [0.24 * Math.sin(i * 2.1), -0.28 + 0.1 * (i % 3), 0.28 * Math.cos(i * 1.3)], [0.17, 0.12, 0.1], "#5A3E26", "beton", undefined, g); } };

// ------------------------------------------------------------------ Tiago
type OT = Partial<ActeurM> & { rx?: number; use?: number; mains?: "g" | "d" | "deux" | ""; frontale?: boolean; bottes?: boolean; sale?: boolean; ech?: number };
/** Il se décompose un peu plus à chaque scène : casquette de travers, épis, cernes. */
const usure = (c: Ctx): number => (c.T >= 200 ? 0.55 : borne((c.T - 3) / 36));
function tiago(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OT = {}): ActeurM {
  const { use = usure(c), frontale: fr, bottes: bo, sale, ech: _e, ...r } = o, ou = r.ouv ?? parle(c.d, c.T, "tiago"); void _e;
  return acteur("tiago", p, ry, ET, pose, TIAGO, { ...face, yeux: cligne(face.yeux, c.T, 0.9), traits: [...(use > 0.42 ? (["cernes"] as const) : []), ...(face.traits ?? [])] }, { ...r, ouv: ou, plus: (L, sq, T) => {
    const H = sq.tete, K = tr(H, [0, 0.9, 0], [0.03, 0.22 * use, -0.17 * use]); J0(L, [0, 0.05, -0.02], [0.95, 0.26, 0.95], VERT, "tissu", K); J0(L, [0, 0.19, -0.02], [0.8, 0.08, 0.8], VERT, "tissu", K); J0(L, [0, -0.05, -0.66], [0.8, 0.07, 0.48], VERT_O, "tissu", K, [-0.12, 0, 0]); sp(L, [0, 0.24, -0.02], [0.13, 0.07, 0.13], VERT_O, "mat", undefined, K); J0(L, [0, -0.04, 0.462], [0.42, 0.07, 0.03], VERT_O, "tissu", K); J0(L, [0, 0.03, 0.462], [0.34, 0.1, 0.02], TIAGO.poil, "mat", K);
    const n = 2 + Math.round(use * 6); for (let i = 0; i < n; i++) J0(L, [-0.4 + (0.8 * i) / Math.max(1, n - 1), 0.74 + 0.04 * alea(i), 0.42], [0.12, 0.15 + 0.12 * use * alea(i * 3), 0.09], TIAGO.poil, "mat", H, [-0.3 * use, 0, (alea(i * 7) - 0.5) * (0.5 + 1.4 * use)]);
    for (const y of [0.14, 0.35, 0.56, 0.76]) J0(L, [0, y, 0], [0.953, 0.1, 0.533], RAYURE, "tissu", sq.torse); for (const b of [sq.brasG, sq.brasD]) J0(L, [0, -0.1, 0], [0.432, 0.1, 0.452], RAYURE, "tissu", b);
    doigts(L, sq.coudeG, TIAGO.peau); doigts(L, sq.coudeD, TIAGO.peau); if (fr) frontale(L, H); if (bo) bottes(L, sq); if (sale) for (let i = 0; i < 7; i++) sp(L, [-0.34 + 0.11 * i, 0.2 + 0.6 * alea(i * 5), 0.262], [0.15, 0.12, 0.03], "#6A4A2E", "beton", undefined, sq.torse); r.plus?.(L, sq, T);
  } });
}
// ------------------------------------------------------------------ Mamie
type OM = Partial<ActeurM> & { rx?: number; /** canne : hauteur du bout au-dessus du sol ; ou direction pointée */ canne?: number | V3; tricot?: number; parapluie?: boolean; debout?: number };
function mamie(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OM = {}): ActeurM {
  const { canne, tricot, parapluie, ...r } = o;
  return acteur("mamie", p, ry, EM, pose, MAMIE, { ...face, yeux: cligne(face.yeux, c.T, 2.4), traits: ["lunettes", "rides", ...(face.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "mamie"), plus: (L, sq, T) => {
    // fleurs de la blouse, chaîne des lunettes, boucles
    const w = 0.52 * 1.1; for (let i = 0; i < 9; i++) { const x = -0.38 + 0.38 * (i % 3) + 0.08 * (alea(i) - 0.5), y = 0.18 + 0.27 * Math.floor(i / 3) + 0.06 * alea(i * 3); if (Math.abs(x) < 0.09) continue; for (const [q, e, k] of [[0, 0.13, FLEURS[i % 4]], [1, 0.055, "#D8443A"]] as const) sp(L, [x, y, w / 2 + 0.012 + 0.012 * q], [e, e, 0.03], k, "tissu", undefined, sq.torse); }
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = i / 6; sp(L, [s * mel(0.47, 0.3, u), mel(0.42, -0.12, u) - 0.05 * Math.sin(PI * u), mel(0.16, 0.42, u)], [0.055, 0.055, 0.055], OR, "metal", undefined, sq.tete); } for (const s of [-1, 1]) sp(L, [s * 0.47, 0.24, 0.02], [0.11, 0.11, 0.11], "#FFFFFF", "lisse", undefined, sq.tete);
    for (const P of [sq.piedG, sq.piedD]) sp(L, [0, 0.05, 0.28], [0.22, 0.2, 0.22], CREME, "laine", undefined, P);
    doigts(L, sq.coudeG, MAMIE.peau); doigts(L, sq.coudeD, MAMIE.peau);
    if (canne !== undefined) { const m = pt(sq.coudeD, [0, -0.5, 0.1]); if (typeof canne === "number") { const b: V3 = [m[0] + 0.12 * Math.sin(ry), p[1] + canne, m[2] + 0.12 * Math.cos(ry)]; tube(L, [m[0], m[1] + 0.12, m[2]], b, 0.085, "#7A3E22", "bois"); sp(L, b, [0.12, 0.09, 0.12], "#2A2428", "mat"); const R = tr(null, [m[0], m[1] + 0.13, m[2]], [0, ry, 0]); J0(L, [0, 0, 0.06], [0.1, 0.1, 0.34], "#8E4E2C", "bois", R); } else { const b: V3 = [m[0] + canne[0], m[1] + canne[1], m[2] + canne[2]], a: V3 = [m[0] - 0.16 * canne[0], m[1] - 0.16 * canne[1], m[2] - 0.16 * canne[2]]; tube(L, a, b, 0.085, "#7A3E22", "bois"); sp(L, b, [0.12, 0.12, 0.12], "#2A2428", "mat"); } }
    if (parapluie) { const m = pt(sq.coudeG, [0, -0.5, 0.1]), t: V3 = [m[0] - 0.1, m[1] + 1.95, m[2] - 0.1]; tube(L, [m[0], m[1] - 0.25, m[2]], t, 0.06, "#3A2A2E", "bois"); for (let i = 0; i < 5; i++) { const u = i / 4, d = 2.7 * Math.sin(0.28 + u * 1.25); cy(L, [t[0], t[1] - 0.05 - 0.46 * (1 - Math.cos(0.28 + u * 1.25)) * 1.1, t[2]], [d, 0.09, d], i % 2 ? "#FFF4DE" : "#E0508E", "tissu", undefined, null, undefined, N); } sp(L, [t[0], t[1] + 0.06, t[2]], [0.12, 0.2, 0.12], OR, "metal"); }
    if (tricot !== undefined) aiguilles(L, sq, tricot);
    r.plus?.(L, sq, T);
  } });
}
/** Le tricot : deux aiguilles qui se croisent (`k` = phase), l'écharpe sur les genoux. */
function aiguilles(L: ListeO, sq: Sq, k: number): void {
  const g = pt(sq.coudeG, [0, -0.52, 0.12]), d = pt(sq.coudeD, [0, -0.52, 0.12]), m: V3 = [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2 + 0.16, (g[2] + d[2]) / 2], a = 0.09 * Math.sin(k), b = 0.09 * Math.cos(k * 0.5);
  tube(L, [g[0] + (g[0] - m[0]) * 0.5, g[1] - 0.05, g[2]], [m[0] - (g[0] - m[0]) * 0.55, m[1] + 0.02 + 0.6 * a, m[2] + 0.12], 0.05, "#F2C84A", "lisse"); tube(L, [d[0] + (d[0] - m[0]) * 0.5, d[1] - 0.05, d[2]], [m[0] - (d[0] - m[0]) * 0.55, m[1] + 0.02 - 0.6 * a, m[2] + 0.18 + 0.4 * b], 0.05, "#F2C84A", "lisse");
  const M = tr(sq.torse, [0, 0.02, 0.62]); for (let i = 0; i < 6; i++) J0(L, [0, 0.14 - i * 0.15, 0.07 * Math.sin(i * 1.1) + 0.02 * i], [0.52, 0.17, 0.09], i % 2 ? "#FFF4DE" : "#E8443A", "laine", M);
}
// ------------------------------------------------------------------ Les cousins
type OC = Partial<ActeurM> & { rx?: number; tel?: number | null; ech?: number; frontale?: boolean };
/** `tel` : lueur du téléphone tenu à deux mains (null = sans téléphone). */
export function cousin(c: Ctx, i: number, p: V3, ry: number, pose: Pose, face: Face, o: OC = {}): ActeurM {
  const { tel = null, frontale: fr, ech = ECHC[i], ...r } = o, st = COUSINS[i];
  return acteur(`c${i}`, p, ry, ech, pose, st, { ...face, yeux: cligne(face.yeux, c.T, i * 0.73), traits: [...(i === 9 ? (["barbe", "cernes"] as const) : i % 4 === 1 ? (["taches"] as const) : (["joues"] as const)), ...(face.traits ?? [])] }, { figurant: i !== 6 || !c.p.startsWith("s8"), ...r, plus: (L, sq, T) => {
    if (tel !== null) { const M = tr(sq.torse, [0, 0.42, 0.62], [-0.75, 0, 0]); telephone(L, tr(M, [0, 0, 0], [0, PI, 0]), texEcranC(i % 4), COQUES[i % 7], 0.9); }
    if (i === 9) { J0(L, [0, 0.1, 0.4], [0.6, 0.2, 0.05], "#4A3A34", "laine", sq.tete); J0(L, [0, 0.0, 0.36], [0.5, 0.1, 0.12], "#4A3A34", "laine", sq.tete); for (const s of [-1, 1]) J0(L, [s * 0.37, 0.17, 0.3], [0.09, 0.3, 0.22], "#4A3A34", "laine", sq.tete); }
    if (fr) frontale(L, sq.tete); r.plus?.(L, sq, T);
  } });
}

// ------------------------------------------------------------------ Gestes
/** Debout, semelles au sol. */
const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, d = 0, g = 0): Pose => { const b: Pose = { ...debout(T, g), y: -0.015, ...haut }; return respire(d > 0.004 ? flechit(p, ry, ech, plante(p, ry, ech, b), d) : plante(p, ry, ech, b), T, g, 0); };
const bras = (a: Mb, b: Mb, k: number): Mb => mixM(a, b, lisse(borne(k)));
const rit = (T: number, a = 1): Partial<Pose> => ({ torse: -0.08 * a + 0.05 * a * h(T, 13), roulis: 0.02 * h(T, 6.5) });
/** Assis en tailleur, téléphone à deux mains : les pouces battent la mesure. */
const tailleur = (T: number, g: number, tete: V3 = [0, 0.3, 0], tel = 1): Pose => ({ y: 0.215 - 0.95, torse: 0.1 + 0.02 * h(T, 1.6, g), tete: [tete[0], tete[1] + 0.02 * h(T, 2.1, g), tete[2] ?? 0], jg: [-1.5, 0.62, 1.95], jd: [-1.5, 0.62, 1.95], pg: 0, pd: 0, bg: [mel(-0.35, -0.82, tel) + 0.03 * h(T, 17, g) * tel, mel(0.3, -0.12, tel), mel(-0.6, -1.15, tel)], bd: [mel(-0.35, -0.82, tel) + 0.03 * h(T, 19, g + 1) * tel, mel(0.3, -0.12, tel), mel(-0.6, -1.15, tel)] });
const MAINS_TRICOT = (k: number): Partial<Pose> => ({ bg: [-0.42 + 0.05 * Math.sin(k), -0.12, -1.3], bd: [-0.42 - 0.05 * Math.sin(k), -0.12, -1.3] });
/** Écrire vite sur un cahier tenu devant soi : la main droite court. */
const ecrit = (T: number, v = 1): Partial<Pose> => ({ bg: [-0.72, -0.05, -1.25], bd: [-0.86 + 0.05 * h(T, 21) * v, -0.22 + 0.08 * h(T, 9) * v, -1.3] });
const tientCahier = (g: number) => (L: ListeO, sq: Sq): void => { cahier(L, tr(sq.torse, [0.08, 0.42, 0.66], [-0.95, 0, 0]), g); stylo(L, tr(paume(sq, "d"), [0, 0.06, 0.1], [1.0, 0, 0.3])); };

type Fn = (c: Ctx) => ActeurM[];
const REL: V3 = [-1.28, 0, -2.75];
/** Le bras de Tiago dans le saut. */
const haut2 = (T: number, g: number): Mb => [-2.55 + 0.35 * h(T, 23, g), 0.55 + 0.12 * h(T, 19, g), -0.35];
/** La galerie : le fauteuil file devant les cadres. Position (x) à l'instant T. */
export function fauteuilG(d: Donnees, T: number): { x: number; v: number } {
  const e = E(d), a = e.c("s5p1"), b = e.fc("s5p1"), c = e.c("s5p3"), f = c + 0.75, X = (t: number): number => (t < b ? mel(0.6, 11.8, borne((t - a) / Math.max(0.3, b - a))) : t < c ? 6.5 * PAS + 1.15 : mel(MEDOR2 - 3.6, MEDOR2 - 1.02, 1 - (1 - borne((t - c) / (f - c))) ** 2.4)); return { x: X(T), v: (X(T + 0.01) - X(T - 0.01)) / 0.02 };
}
export const ZG = 0.42;

const PLANS: Partial<Record<Plan, Fn>> = {
  // 1. TROIS PAGES
  s1p1: (c) => {
    const { T, e } = c, b = bond(T, e.saute, 1.2), u = borne((T - e.saute) / Math.max(0.1, b.t1 - e.saute)), air = lisse(borne(Math.min(u * 5, (1 - u) * 5))), p: V3 = [TI1[0], b.y, TI1[2]], ry = -0.3, se = k01(T, 0.42 / e.vit, 0.68 / e.vit), base = tient(T, p, ry, ET, { torse: mel(-0.1, 0.08, se), tete: [mel(-0.42, 0.22, se), mel(-0.1, 0.12, se), 0.06 * h(T, 14)], bg: bras([-0.9 + 0.2 * h(T, 18), 0.6, -1.1], haut2(T, 0), se), bd: bras([-0.7 + 0.2 * h(T, 16), 0.5, -1.2], haut2(T, 2), se) }, b.plie), saut: Pose = { ...base, jg: [-1.5, 0.2, 2.0], jd: [-1.15, 0.22, 1.95], pg: 0.3, pd: 0.4 };
    return [tiago(c, p, ry, mixP(base, saut, air), F("grand", "haut", "o", [mel(-0.8, 0, se), 0.2]), { ouv: 2, etat: { enLair: b.enLair, touche: [] } }), mamie(c, MA1, -0.12, tient(T, MA1, -0.12, EM, { tete: [0, 0.22, 0.03 * h(T, 2)], bd: [-0.42, 0.1, -0.5], bg: bras([-1.15, 0.0, -0.3], [-0.2, 0.04, -0.3], k01(T, 0.05, 0.6)) }), F("normal", "plat", "ferme"), { canne: 0.02 })];
  },
  s1p2: (c) => { const { T, e } = c, a = e.c("s1p2"), k = k01(T, a + 0.12, a + 0.55), q = k01(T, a + 0.75, a + 1.1); return [tiago(c, TI1, mel(-0.5, 0.05, k), tient(T, TI1, mel(-0.5, 0.05, k), ET, { torse: mel(0.12, 0.0, q), tete: [mel(0.3, -0.05, k), mel(0.42, -0.08, q), 0.05 * h(T, 3)], bg: bras([-0.7, 0.7, -0.6], [-0.5, 0.85, -0.7], k), bd: bras([-0.7, 0.7, -0.6], [-0.95, 0.7, -0.5], q) }, 0.1 * (1 - k)), F("grand", q > 0.5 ? "inquiet" : "haut", "triste", [0, mel(0.5, 0, q)])), mamie(c, MA1, -0.12, tient(T, MA1, -0.12, EM, { tete: [0, 0.2, 0.05 * h(T, 2.2)], bd: [-0.42, 0.1, -0.5], bg: bras([-0.2, 0.04, -0.3], [-0.95, 0.0, -1.0], fen(T, a + 0.5, a + 0.8, a + 1.4, a + 1.7)) }), F("normal", "plat", "sourire"), { canne: 0.02 })]; },
  // 2. JUSTE UNE PHOTO
  s2p1: (c) => { const { T, e } = c, k = k01(T, e.envoie - 0.35, e.envoie), p: V3 = [0.3, 0, 1.5], tr1 = 0.05 * h(T, 4.6); return [tiago(c, p, 0.06, tient(T, p, 0.06, ET, { torse: 0.03, tete: [0.12 * k + 0.04 * h(T, 2.2), 0.05, 0.05 * h(T, 1.9)], bg: bras([-0.25, 0.3, -0.5], [-0.75, 0.62, -0.95], k), bd: bras([-0.95, -0.02, -1.35], [-1.52 + tr1, 0.24, -1.05], k) }), F(k > 0.5 ? "grand" : "normal", "inquiet", "triste", [0, 0]), { plus: (L, sq) => { const m = pt(sq.coudeD, [0, -0.56, 0.06]); telephone(L, tr(null, [m[0] - 0.02, m[1] + 0.32, m[2] + 0.16], [-0.06, 0.05, 0.04]), texEnvoi(Math.floor(T * 3) % 3), "#E8443A", 0.95, 0.9); } }), mamie(c, REL, 0.75, tient(T, REL, 0.75, EM, { tete: [-0.25, 0.02, 0.04 * h(T, 2)], bd: [-0.42, 0.12, -0.5], bg: [-0.35, 0.3, -0.7] }, 0, 1), F("normal", "plat", "ferme"), { canne: 0.02 })]; },
  s2p2: (c) => { const { T, e } = c, a = e.c("s2p2"), k = k01(T, a + 0.05, a + 0.4), p = MA2, t: V3 = [0.86, 0, 1.2]; return [mamie(c, p, 0.5, tient(T, p, 0.5, EM, { torse: 0.1 * k, tete: [0.25, 0.0 - 0.08 * k, mel(0, 0.16, k)], bd: [-0.42, 0.14, -0.5], bg: bras([-0.2, 0.2, -0.4], [-1.05, 0.25, -0.7], k) }), F("normal", "haut", "ferme"), { canne: 0.02 }), tiago(c, t, -0.45, tient(T, t, -0.45, ET, { tete: [-0.35, 0.02, 0.06 * h(T, 3)], bg: [-0.3, 0.35, -0.6], bd: [-0.8, 0.0, -1.3] }, 0, 1), F("grand", "inquiet", "o", [-0.5, 0.1]), { plus: (L, sq) => telephone(L, tr(paume(sq, "d"), [0, 0.02, 0.12], [1.2, 0, 0]), texEnvoi(1), "#E8443A") })]; },
  s2p3: (c) => {
    const { T, e } = c, p = MA2, t: V3 = [0.86, 0, 1.2], y = 0.42 * fen(T, e.canne - 0.36, e.canne - 0.12, e.canne - 0.08, e.canne) + 0.05 * Math.abs(sursaut(T, e.canne, 20, 0.1)), sa = 0.12 * sursaut(T, e.canne, 13, 0.16), g = k01(T, e.cahier - 0.24, e.cahier), cl = k01(T, e.classeur - 0.24, e.classeur), st = k01(T, e.stylo - 0.26, e.stylo), po = tient(T, t, -0.35, ET, { torse: 0.04 - 0.08 * sa, tete: [mel(-0.4, -0.15, cl), mel(0.02, 0.14, cl), 0.06 * h(T, 3)], bg: bras(bras([-0.3, 0.35, -0.6], [-0.72, -0.05, -1.25], g), [-0.62, 0.0, -1.35], cl), bd: bras([-0.4, 0.2, -0.6], [-1.05 + 0.05 * h(T, 20) * g, mel(0.35, -0.1, g), -1.55], st) }, 0.06 * Math.max(0, sa) + 0.05 * cl);
    return [mamie(c, p, 0.42, tient(T, p, 0.42, EM, { torse: -0.02, tete: [0.1, -0.12, 0.02 * h(T, 2)], bd: [-0.42 - 0.75 * y, 0.14, -0.5 - 1.3 * y], bg: [-0.25, 0.42, -1.1] }), F("normal", T > e.canne - 0.1 ? "colere" : "plat", "ferme"), { canne: 0.02 + y }), tiago(c, t, -0.35, po, F("grand", "inquiet", cl > 0.5 ? "triste" : "o", [-0.3, 0.3 * g]), { plus: (L, sq) => { if (cl > 0.02) classeur(L, tr(sq.torse, [0.0, mel(0.0, 0.2, cl), 0.6], [-0.35, 0, 0.08]), "#8A5AC8", 1.25 * mel(0.5, 1, cl)); if (g > 0.02) cahier(L, tr(sq.torse, [0.05, mel(0.2, mel(0.44, 0.74, cl), g), 0.72], [-0.75, 0, 0]), 2); if (st > 0.02) stylo(L, tr(paume(sq, "d"), [0, 0.04, 0.1], [0.6, 0, 0.3])); } })];
  },
  // 3. DANS MA VILLE
  s3p1: (c) => ville(c, 0), s3p2: (c) => ville(c, 1), s3p3: (c) => ville(c, 2),
  // 4. LE PRÉNOM DU CHIEN
  s4p1: (c) => { const { T, e } = c, k = k01(T, e.pointe - 0.35, e.pointe + 0.1), b = 0.08 * h(T, 3.2) * k, v = k01(T, e.pointe + 0.5, e.pointe + 1.1); return [mamie(c, MA4, 0.42, tient(T, MA4, 0.42, EM, { torse: -0.04 * k, tete: [mel(0.1, 0.32, v), mel(0.02, -0.2, k * (1 - v)), 0.05 * h(T, 1.8)], bd: bras([-0.42, 0.14, -0.5], [-2.35 + b, 0.35, -0.3], k), bg: [-0.25, 0.42, -1.1] }), F("normal", "doux", "sourire", [0.2, -0.2 * k]), { canne: k > 0.03 ? m3([0.02, -0.75, 0.05], [mel(0.1, 0.42, v) + 0.4 * b, 0.98, -0.42], k) : 0.02 }), tiago(c, TI4, -0.3, tient(T, TI4, -0.3, ET, { torse: 0.04, tete: [mel(-0.2, -0.4, v), mel(0.2, -0.24, v), 0.05 * h(T, 2.4)], ...ecrit(T, 1 - v) }, 0, 1), F(v > 0.5 ? "grand" : "normal", "inquiet", "pince", [-0.3, mel(0.4, -0.3, v)]), { plus: tientCahier(3) })]; },
  s4p2: (c) => { const { T, e } = c, a = e.c("s4p2"), k = k01(T, a + 0.05, a + 0.35), r = k01(T, e.tetes + 0.42, e.tetes + 0.8); return [mamie(c, MA4, 0.42, tient(T, MA4, 0.42, EM, { tete: [0.35, 0.0, 0.03 * h(T, 2)], bd: [-0.42, 0.14, -0.5], bg: [-0.25, 0.42, -1.1] }), F("normal", "plat", "ferme", [0.4, 0]), { canne: 0.02 }), tiago(c, TI4, -0.1, tient(T, TI4, -0.1, ET, { torse: -0.03 * k, tete: [mel(-0.5, 0.25, r), mel(-0.1, 0.02, r), 0.1 * k], bg: bras([-0.72, -0.05, -1.25], [-0.85, 0.75, -1.0], k), bd: bras([-0.86, -0.22, -1.3], [-0.85, 0.75, -1.0], k) }, 0.03 * r), F("grand", r > 0.5 ? "inquiet" : "haut", "o", [mel(-0.4, 0, r), 0]))]; },
  s4p3: (c) => { const { T, e } = c, a = e.colle - 0.06, k = k01(T, a, a + 0.32), reb = 0.05 * sursaut(T, a + 0.32, 15, 0.14), deb = tient(T, TI4, 0.02, ET, { torse: mel(0, -0.16, k01(T, a - 0.06, a + 0.12)), tete: [mel(0.2, 0, k), 0.05, 0], bg: [-0.5, 0.5, -0.8], bd: [-0.5, 0.5, -0.8] }), as = assisSur(T, H_FAUT, ET, 0, { bg: [-1.15 - 1.0 * fen(T, a + 0.05, a + 0.2, a + 0.4, a + 0.75), 0.42, -0.7], bd: [-1.15 - 1.0 * fen(T, a + 0.05, a + 0.2, a + 0.4, a + 0.75), 0.42, -0.7] }), p: V3 = m3(TI4, [FAUT1[0], 0, FAUT1[2] + 0.14], k); return [mamie(c, MA4, 0.45, tient(T, MA4, 0.45, EM, { torse: 0.05, tete: [0.28, 0.02, 0.05 * h(T, 2)], bd: [-0.42, 0.14, -0.5], bg: bras([-0.25, 0.42, -1.1], [-1.05, 0.1, -0.45], fen(T, e.c("s4p3"), e.c("s4p3") + 0.3, a + 0.3, a + 0.7)) }), F("normal", "doux", "sourire", [0.3, 0.1]), { canne: 0.02 }), tiago(c, p, 0.02, { ...mixP(deb, { ...as, y: (as.y ?? 0) + reb }, k), tete: [mel(0.1, 0.0, k), 0.06 - 0.2 * fen(T, a, a + 0.15, a + 0.3, a + 0.55), 0.03 * h(T, 3)] }, F("grand", "haut", "o"), { posture: k > 0.5 ? "assis" : "debout", etat: { saisit: ["fauteuil", "accoudoir"], glisse: true } })]; },
  // 5. DIX-SEPT
  s5p1: (c) => { const { T } = c, g = fauteuilG(c.d, T), b = assisSur(T, H_FAUT, ET, 0, { bg: [-1.05, 0.38, -0.75], bd: [-0.95, 0.36, -0.75] }); return [tiago(c, [g.x, 0, ZG + 0.24], 0.12, { ...b, torse: 0.06, roulis: 0.12, tete: [-0.12 + 0.1 * h(T, 7), -0.05, 0.12] }, F("grand", "inquiet", "triste", [-0.6 + 1.2 * ((T * 4) % 1), 0]), { posture: "assis", etat: { glisse: true, saisit: ["fauteuil", "accoudoir"] } })]; },
  s5p2: (c) => { const { T, e } = c, a = e.c("s5p2"), g = fauteuilG(c.d, T), b = assisSur(T, H_FAUT, ET, 0, ecrit(T) as { bg: Mb; bd: Mb }), m: V3 = [g.x - 1.62, 0, ZG + 0.5], u = 0.5 + 0.5 * h(T - a, 9); return [tiago(c, [g.x, 0, ZG + 0.2], 0, { ...b, torse: 0.16, tete: [0.05, 0.24 + 0.05 * h(T, 11), 0.05 * h(T, 5)] }, F("plisse", "inquiet", "triste", [0, 0.6]), { posture: "assis", plus: tientCahier(5), etat: { saisit: ["fauteuil", "accoudoir"] } }), mamie(c, m, 0.55, tient(T, m, 0.55, EM, { tete: [0.1 * h(T, 6), -0.08, 0.1 * h(T, 4.5)], torse: -0.02, bg: [-1.3 - 0.7 * u, 0.55, -0.8], bd: [-1.2 - 0.6 * (1 - u), 0.5, -0.9] }), F("joie", "haut", "rire"), { ouv: (h(T, 21) > 0 ? 2 : 1) as 1 | 2 })]; },
  s5p3: (c) => { const { T, e } = c, a = e.c("s5p3"), g = fauteuilG(c.d, T), k = k01(T, a + 0.7, a + 1.15), b = assisSur(T, H_FAUT, ET, 0, { bg: [-1.0, 0.36, -0.75], bd: bras([-1.0, 0.36, -0.75], [-0.95, 0.42, -1.4], k) }), m: V3 = [MEDOR2 + 1.12, 0, ZG + 0.12]; return [tiago(c, [g.x, 0, ZG + 0.2], 0.15, { ...b, torse: mel(0.08, 0.04, k), tete: [mel(-0.1, 0.25, k), mel(0, -0.1, k), 0.06 * h(T, 2.5)] }, F(k > 0.4 ? "normal" : "grand", "inquiet", "triste", [0.5 * k, -0.4 * k]), { posture: "assis", etat: { glisse: true, saisit: ["fauteuil", "accoudoir"] } }), mamie(c, m, -0.42, tient(T, m, -0.42, EM, { torse: -0.03, tete: [-0.1, mel(0, -0.18, k), 0.12], bd: [-0.42, 0.14, -0.5], bg: bras([-0.2, 0.2, -0.4], [-1.02, -0.45, -1.75], k) }), F("ferme", "triste", "sourire"), { canne: 0.02 })]; },
  s5p4: (c) => { const { T, e } = c, a = e.c("s5p4"), g = fauteuilG(c.d, T), k = k01(T, e.premier - 0.25, e.premier + 0.15), b = assisSur(T, H_FAUT, ET, 0, { bg: [-1.0, 0.36, -0.75], bd: [-1.0, 0.36, -0.75] }), m: V3 = [MEDOR2 + 1.12, 0, ZG + 0.12]; return [tiago(c, [g.x, 0, ZG + 0.2], 0.15, { ...b, torse: 0.02 + 0.04 * k, tete: [mel(0.35, -0.12, k), mel(-0.1, 0.08, k), mel(0.05, 0.14, k) + 0.015 * h(T, 3)] }, F(k > 0.5 ? "grand" : "normal", k > 0.5 ? "triste" : "inquiet", "pince", [mel(0.5, 0, k), 0]), { posture: "assis", etat: { saisit: ["fauteuil", "accoudoir"] } }), mamie(c, m, -0.42, tient(T, m, -0.42, EM, { tete: [-0.1, -0.1, 0.1 + 0.05 * h(T - a, 2)], bd: [-0.42, 0.14, -0.5], bg: [-1.02, -0.45, -1.75] }), F("ferme", "triste", "sourire"), { canne: 0.02 })]; },
  // 6. LE TRACTEUR
  s6p1: (c) => champ(c, 0), s6p2: (c) => champ(c, 1), s6p3: (c) => champ(c, 2),
  // 7. QUATORZE COUSINS
  s7p1: (c) => [...tous(c), centre(c, 0)], s7p2: (c) => [...tous(c), centre(c, 1)], s7p3: (c) => [...tous(c), centre(c, 2)],
  s8p1: (c) => { const { T, e } = c, a = e.c("s8p1"), k = k01(T, a, a + 0.3), p = placeC(6).p, q: V3 = [p[0], 0, p[2] + 1.05]; return [...tous(c, 6), cousin(c, 6, q, 0.05, tient(T, q, 0.05, ECHC[6], { torse: -0.05, tete: [0.16 * h(T, 7), -0.12 * k, 0.06 * h(T, 9)], bg: [-2.6 + 0.15 * h(T, 15), 0.5, -0.45], bd: [-1.35, 0.1, -0.9 + 0.06 * h(T, 12)] }, 0.05 * Math.abs(h(T, 8))), F("grand", "colere", "rire"), { ouv: parle(c.d, T, "cousin") || 1, plus: (L, sq) => { const m = pt(sq.coudeD, [0, -0.58, 0.05]); telephone(L, tr(null, [m[0], m[1] + 0.26, m[2] + 0.12], [-0.05, 0.1, 0.05]), texEcranC(3), "#2E6AB8", 0.95); } })]; },
  s8p2: (c) => clavier(c, 0), s8p3: (c) => clavier(c, 1), s8p4: (c) => clavier(c, 2),
  // 8. PLUS COURT
  s9p1: (c) => { const { T, e } = c, k = k01(T, e.mamie - 0.15, e.mamie + 0.12), a = e.mamie; return [mamieTricot(c, T * 11), emballe(c, k, F("grand", T > a + 0.7 ? "inquiet" : "colere", "rire"), T)]; },
  s9p2: (c) => [mamieTricot(c, c.T * 11), emballe(c, 0.55, F("grand", "haut", "o"), c.T, { ouv: 0 })],
  s9p3: (c) => { const { T, e } = c, st = Math.min(T, e.mailles + 0.1), v = k01(T, e.silence + 0.1, e.silence + 0.5), g = k01(T, e.silence, e.silence + 0.6); return [mamieTricot(c, st * 11, v), emballe(c, mel(0.5, 0.0, g), F(g > 0.4 ? "grand" : "normal", g > 0.4 ? "triste" : "haut", g > 0.4 ? "pince" : "o"), T, { ouv: 0, bas: g })]; },
  // 9. AH.
  s10p1: (c) => { const { T, e } = c, a = e.c("s10p1"), k = k01(T, e.ah, e.ah + 0.45); return [mamieTricot(c, e.mailles * 11, 1), tiago(c, TI9, -0.3, tient(T, TI9, -0.3, ET, { torse: 0.03 + 0.05 * k, tete: [mel(-0.5, -0.1, k), mel(-0.02, 0.24, k), 0.04 * h(T - a, 1.6)], bg: [-0.05, 0.1, -0.12], bd: [-0.55, 0.05, -1.05] }, 0.04 * k), F("normal", "triste", "pince", [mel(-0.5, 0, k), 0.4 * k]), { plus: (L, sq) => telephone(L, tr(paume(sq, "d"), [0, 0.02, 0.12], [1.2, 0, 0]), texEcranC(1), "#E8443A", 0.8) })]; },
  s10p2: (c) => { const { T, e } = c, p: V3 = [0.42, 0, -0.62], a = e.c("s10p2"), k = k01(T, a, e.pose - 0.04), l = k01(T, e.pose + 0.12, e.pose + 0.5), but: V3 = [0.24, H_GUER + 0.18, 0.18], b0 = tient(T, p, -0.12, ET, { torse: 0.12 * k * (1 - l), tete: [-0.1, mel(0.15, 0.32, k * (1 - l)), 0.03 * h(T, 2)], bg: [-0.05, 0.12, -0.12], bd: [-0.55, 0.05, -1.05] }), po = saisir(p, -0.12, ET, b0, { d: but }, k * (1 - 0.8 * l)); return [mamieTricot(c, e.mailles * 11, 1), tiago(c, p, -0.12, po, F("normal", "doux", l > 0.5 ? "sourire" : "ferme", [0, 0.6]), { etat: { saisit: ["guéridon"] }, plus: (L, sq) => { if (T < e.pose) { const m = pt(sq.coudeD, [0, -0.56, 0.1]); telephone(L, tr(null, [m[0], m[1], m[2] + 0.05], [mel(-0.8, PI / 2, k), 0, 0]), texEcranC(1), "#E8443A", 0.8); } } })]; },
  s10p3: (c) => [...tous(c), centre(c, 3)],
  s10p4: (c) => { const { T, e } = c, a = e.c("s10p4"), k = k01(T, a, a + 0.35); return [mamieTricot(c, e.mailles * 11, 1), assisVide(c, { torse: 0.16 * k, tete: [-0.05, -0.04, 0.12 * k + 0.03 * h(T, 3)], bg: [-0.9, 0.05, -1.55], bd: [-0.9, 0.05, -1.55] }, F("grand", "haut", "sourire", [-0.4, 0]))]; },
  s11p1: (c) => { const { T, e } = c, k = k01(T, e.medor1 - 0.3, e.medor1 + 0.05), b = assisSur(T, 0.46 * EM, EM, 0, { bg: [-1.35, -0.02, -0.75], bd: [-1.35, -0.02, -0.75] }), r = k01(T, e.medor1 + 0.7, e.medor1 + 1.0); return [mamie(c, MA9, RY9, saisir(MA9, RY9, EM, { ...b, ...MAINS_TRICOT(0), torse: 0.05 * k, tete: [mel(0.15, -0.12, r), mel(0.1, -0.1, k), 0.08 * h(T, 4)] }, { g: [CAD1[0] - 0.4, CAD1[1] + 0.42, CAD1[2] + 0.02] }, k), F("grand", "haut", "rire", [0.3, 0], ["joues"]), { posture: "assis", etat: { saisit: ["chaise"] } }), assisVide(c, { ...rit(T, r), torse: mel(0.16, -0.1, r) + 0.05 * r * h(T, 13), tete: [-0.35, mel(0.05, -0.25, r), 0.05 * h(T, 6)], bg: bras([-0.9, 0.05, -1.55], [-0.6, -0.2, -1.7], r), bd: bras([-0.9, 0.05, -1.55], [-0.6, -0.2, -1.7], r) }, r > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "haut", "o", [-0.4, 0]), { ouv: r > 0.5 ? (h(T, 13) > 0 ? 2 : 1) : 0 })]; },
  // 10–12. LA CUISINE
  s11p2: (c) => cuisine(c), s12p1: (c) => cuisine(c), s12p2: (c) => cuisine(c), s12p3: (c) => cuisine(c), s12p4: (c) => cuisine(c), s13p1: (c) => cuisine(c), s13p2: (c) => cuisine(c), s13p3: (c) => cuisine(c),
  s14p1: (c) => question(c), m1: (c) => mini1(c), m2: (c) => mini2(c),
};

// ------------------------------------------------------------------ Les scènes à plusieurs
export const TI3: V3[] = [[-1.0, 0, 1.2], [-1.0, 0, 0.6], [-0.95, 0, 1.5]];
function ville(c: Ctx, n: 0 | 1 | 2): ActeurM[] {
  const { T, e } = c, a = e.c((["s3p1", "s3p2", "s3p3"] as const)[n]), p = TI3[n], k = k01(T, a + 0.1, a + 0.5), ry = [0.12, 0.35, 0.05][n];
  const t = tiago(c, p, ry, tient(T, p, ry, ET, n === 0 ? { tete: [mel(-0.3, 0.1, k), 0, 0.06 * h(T, 3)], bg: bras([-0.4, 0.4, -0.8], [-1.75, 1.0, -0.35], k), bd: [-0.7, 0.35, -1.2] } : n === 1 ? { tete: [mel(0.45, -0.15, k), 0.02, 0.1], bg: bras([-1.35, 0.5, -0.5], [-0.8, 0.7, -1.2], k), bd: [-0.55, 0.55, -1.0] } : { torse: -0.05 * k, tete: [0.05, -0.12, 0.08 * h(T, 3)], bg: bras([-0.6, 0.5, -1.1], [-1.9, 1.15, -0.4], k), bd: bras([-0.6, 0.5, -1.1], [-1.9, 1.15, -0.4], k) }), F(n === 1 ? "normal" : "grand", n === 1 ? "plat" : "haut", n === 1 ? "pince" : "triste"));
  // sur le banc : la mamie du voisin raconte, le petit note
  const M = tr(null, BANC3, [0, -0.2, 0]), q = (x: number): V3 => pt(M, [x, 0, 0.1]), u = 0.5 + 0.5 * h(T, 5), g = q(-0.62), m = q(0.62), bg = assisSur(T, 0.38, 0.62, 1, ecrit(T) as { bg: Mb; bd: Mb }), bm = assisSur(T, 0.38, EM, 2, { bg: [-1.25 - 0.6 * u, 0.4, -0.9], bd: [-0.8, 0.1, -0.9] });
  const vieille = acteur("voisine", m, -0.5, EM, { ...bm, tete: [-0.15 + 0.1 * h(T, 4), -0.05, 0.1 * h(T, 3)] }, { ...MAMIE, haut: "#E8703A", poil: "#D8D4E4", jupe: "#3A5A9A", c3: "#F2B83A", pied: "#8A5AC8" }, F("joie", "haut", "rire", [0, 0], ["rides", "lunettes"]), { ouv: h(T, 17) > -0.2 ? (h(T, 11) > 0 ? 2 : 1) : 0, posture: "assis", figurant: true, etat: { saisit: ["banc", "dossier", "pied de banc"], fond: true } });
  const petit = cousin(c, 7, g, 0.15, { ...bg, torse: 0.18, tete: [0.1, 0.24 + 0.05 * h(T, 10), 0] }, F("plisse", "inquiet", "langue", [0, 0.6]), { ech: 0.62, posture: "assis", etat: { saisit: ["banc", "dossier", "pied de banc"] }, plus: tientCahier(7) });
  return [t, vieille, petit];
}
const SOUS_PLUIE: V3 = [-1.05, 0, 1.55];
function champ(c: Ctx, n: 0 | 1 | 2): ActeurM[] {
  const { T, e } = c, m = SOUS_PLUIE;
  if (n === 2) {
    const a = e.frotte, p: V3 = [0.86, 0, 0.02], ry = -1.95, w = 0.2 * h(T - a, 17), b = tient(T, p, ry, ET, { torse: 0.3, tete: [0.95, 0.02, 0.05 * h(T, 5)], bd: [-0.6, 0.35, -0.9], bg: [-0.5, 0.45, -0.7] }, 0.14), but: V3 = pt(MT, [PLAQUE[0] + 0.3 + w, PLAQUE[1] + 0.04 + 0.05 * h(T, 11), PLAQUE[2] + 0.13]), m9: V3 = [-1.32, 0, 0.75];
    return [tiago(c, p, ry, saisir(p, ry, ET, b, { d: but }, k01(T, a - 0.02, a + 0.25)), F("grand", "inquiet", "triste", [0, 0]), { bottes: true, sale: true, etat: { saisit: ["tracteur"] } }), mamie(c, m9, 0.4, tient(T, m9, 0.4, EM, { tete: [0.42, 0.04, 0.04 * h(T, 2)], bg: [-1.05, 0.12, -1.35], bd: [-0.42, 0.14, -0.5] }), F("normal", "plat", "sourire", [0.3, 0]), { parapluie: true, canne: 0.02 })];
  }
  const p: V3 = [1.0, 0, 1.2], a = e.c(n ? "s6p2" : "s6p1"), k = n ? k01(T, a, a + 0.3) : 0, v = n ? k01(T, e.lierre + 0.3, e.lierre + 0.62) : 0, po = n ? 1 : k01(T, e.montre - 0.3, e.montre + 0.05);
  return [mamie(c, m, 0.4, tient(T, m, 0.4, EM, { tete: [mel(0.1, 0.35, po), 0.02, 0.05 * h(T, 2)], bg: [-1.05, 0.12, -1.35], bd: bras([-0.42, 0.14, -0.5], [-1.45, 0.75, -0.15], n ? 0 : po) }), F("normal", "plat", "ferme", [0.3, 0]), { parapluie: true, canne: !n && po > 0.03 ? m3([0.05, -0.75, 0.05], [0.72, 0.1, -0.72], po) : 0.02 }),
    tiago(c, p, -0.2, tient(T, p, -0.2, ET, { torse: 0.05, tete: [n ? mel(0.2, -0.75, v) : -0.4 + 0.1 * h(T, 3), n ? -0.06 : 0.12, 0.05 * h(T, 6)], roulis: 0.015 * h(T, 24), bg: n ? bras([-2.75, 0.18, -0.75], [-0.9, 0.9, -1.0], k) : [-2.75, 0.18, -0.75], bd: n ? bras([-2.75, 0.18, -0.75], [-0.9, 0.9, -1.0], k) : [-2.75, 0.18, -0.75] }), F(n ? "grand" : "plisse", n ? "haut" : "triste", n ? "o" : "triste", [n ? mel(0, -0.8, v) : -0.3, 0]), { sale: true, plus: (L, sq) => { if (!n) { const A = pt(sq.coudeG, [0, -0.55, 0]), B = pt(sq.coudeD, [0, -0.55, 0]); classeur(L, tr(null, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.12, (A[2] + B[2]) / 2], [PI / 2, 0, PI / 2 - 0.2]), "#8A5AC8", 1.7); } } })];
}
/** Quand le cousin `i` pose son téléphone : l'un après l'autre, comme des dominos. */
export const domino = (d: Donnees, i: number): number => E(d).dominos + (i * Math.min(1, (E(d).fc("s10p3") - E(d).c("s10p3")) / 1.1) * 0.9) / 14;
/** Les quatorze, assis en cercle. `sauf` : celui qui s'est levé. */
export function tous(c: Ctx, sauf = -1): ActeurM[] {
  const { T, d, p } = c, pose = p === "s10p3", R: ActeurM[] = [];
  for (let i = 0; i < 14; i++) {
    if (i === sauf) continue; const q = placeC(i), t0 = domino(d, i), k = pose ? k01(T, t0 - 0.24, t0) : 0, l = pose ? k01(T, t0 + 0.1, t0 + 0.42) : 0, ec = ECHC[i], g = i * 1.9, crie = sauf >= 0 ? k01(T, c.e.c("s8p1") + 0.1 + 0.03 * i, c.e.c("s8p1") + 0.42 + 0.03 * i) : 0, S = placeC(6), re = crie ? regarde(q.p, q.ry, ec, [S.p[0], 1.8, S.p[2] + 1.05]) : [0, 0, 0];
    const b = tailleur(T, g, [crie * re[0] + 0.08 * h(T, 1.1, g), mel(mel(0.3, -0.02, l), re[1], crie), 0.05 * h(T, 1.4, g)], 1), z: Pose = { ...b, torse: (b.torse ?? 0) + 0.2 * k * (1 - l), bd: bras(b.bd, [-0.95, 0.12, -0.25], k * (1 - l)), bg: bras(b.bg, [-0.5, 0.2, -0.9], k) }; if (l > 0) z.bd = bras(z.bd, [-0.5, 0.2, -0.9], l);
    R.push(cousin(c, i, q.p, q.ry, z, l > 0.5 ? F("normal", "haut", "sourire") : crie > 0.5 ? F("grand", "haut", "o") : F(i % 3 ? "normal" : "plisse", i % 2 ? "inquiet" : "plat", i % 5 === 2 ? "langue" : "pince", [0, 0.6]), { tel: k > 0.55 ? null : 0.9, posture: "assis", plus: i === 4 && !pose ? (L) => { const M = tr(null, q.p, [0, q.ry, 0]); for (let n = 0; n < 9; n++) J0(L, [-0.85 + 0.04 * (alea(n) - 0.5), 0.05 + 0.09 * n, 0.1], [0.52, 0.08, 0.68], n % 2 ? "#FFFDF4" : PARCH, "papier", M, [0, 0.3 * (alea(n * 3) - 0.5), 0]); } : undefined }));
  }
  return R;
}
/** Tiago, debout au milieu du cercle. */
function centre(c: Ctx, n: 0 | 1 | 2 | 3): ActeurM {
  const { T, e } = c, p: V3 = n < 2 ? [-0.62, 0, -1.6] : [CERCLE[0] + 0.1, 0, CERCLE[2] + 0.35], a = e.c((["s7p1", "s7p2", "s7p3", "s10p3"] as const)[n]), k = k01(T, a + 0.05, a + 0.45);
  const po: Partial<Pose> = n === 0 ? { tete: [mel(-0.5, 0.05, k), 0.04, 0.05 * h(T, 3)], bg: bras([-0.4, 0.4, -0.8], [-1.3, 0.95, -0.4], k), bd: [-0.5, 0.5, -1.0] } : n === 1 ? { tete: [0.35 * h(T - a, 5), 0, 0.05], bg: [-1.5, 1.1, -0.3], bd: [-1.5, 1.1, -0.3] } : n === 2 ? { tete: [mel(0, -0.55, k), 0.08, 0.05 * h(T, 3)], bg: bras([-1.5, 1.1, -0.3], [-0.6, 0.6, -1.4], k), bd: bras([-1.5, 1.1, -0.3], [-1.35, 0.8, -0.4], k) } : { tete: [mel(-0.6, 0.5, k01(T, a + 0.1, a + 0.95)), 0.05, 0], bg: [-0.4, 0.4, -0.9], bd: [-0.4, 0.4, -0.9] };
  return tiago(c, p, 0, tient(T, p, 0, ET, po), n === 3 ? F("grand", "doux", "sourire") : F(n === 1 ? "grand" : "normal", n === 1 ? "haut" : "inquiet", "triste", [0, 0]), n === 3 ? { ouv: parle(c.d, T, "tiago") } : {});
}
/** Sur les touches : lampes frontales et cordes. Places des grimpeurs. */
export const GRIMPE: Array<{ i: number; p: V3; ry: number }> = [{ i: 1, p: [2.1, 0, -9.4], ry: -0.3 }, { i: 3, p: [2.35, 0, -2.6], ry: -0.5 }, { i: 5, p: [-4.4, 0, -2.5], ry: 0.7 }, { i: 8, p: [1.95, 0, -6.0], ry: -0.6 }, { i: 11, p: [-2.1, 0, -6.2], ry: 0.4 }, { i: 12, p: [4.6, 0, -6.1], ry: -0.8 }, { i: 13, p: [-1.2, 0, -9.4], ry: 0.2 }, { i: 9, p: [4.6, 0, 0.6], ry: -0.7 }];
/** Ceux qui descendent en rappel dans la rue (contre la touche E et la touche R). */
export const RAPPEL: Array<{ i: number; x: number; z: number; ry: number; y: number }> = [{ i: 2, x: -0.82, z: 0.55, ry: 0.55, y: -3.0 }, { i: 10, x: 0.72, z: -2.35, ry: -0.8, y: -3.4 }];
function clavier(c: Ctx, n: 0 | 1 | 2): ActeurM[] {
  const { T, e } = c, a = e.c("s8p2"), cherche = (g: number): V3 => [0.55 * h(T, 1.7, g), 0.42 + 0.1 * h(T, 2.3, g), 0], R: ActeurM[] = [];
  const L6: V3 = [-1.6, 0, 1.0], t: V3 = [1.0, 0, 1.0], k = k01(T, a, a + 0.3), s = k01(T, e.c("s8p3") + 0.05, e.c("s8p3") + 0.4);
  R.push(cousin(c, 6, L6, 0.35, tient(T, L6, 0.35, ECHC[6], n === 0 ? { torse: -0.06 * k, tete: [0.2 * h(T, 6), -0.15 * k, 0], bg: bras([-0.9, 0.4, -1.2], [-2.25, 0.45, -1.9], k), bd: bras([-0.9, 0.4, -1.2], [-2.25, 0.45, -1.9], k) } : { torse: 0.12, tete: cherche(0), bg: [-0.6, 0.5, -0.9], bd: [-1.2, 0.2, -0.8] }), F("grand", "haut", "o"), { frontale: true, ouv: n ? 0 : parle(c.d, T, "cousin") || 2 }));
  if (n < 2) R.push(tiago(c, t, -0.2, tient(T, t, -0.2, ET, n ? { torse: -0.02, tete: [mel(-0.4, 0.15, s), mel(0.3, 0, s), 0.14 * s], bg: bras([-0.4, 0.3, -0.7], [-0.75, 0.75, -1.35], s), bd: bras([-0.4, 0.3, -0.7], [-0.75, 0.75, -1.35], s) } : { torse: 0.12, tete: cherche(3), bg: [-0.4, 0.4, -0.8], bd: [-1.1, 0.2, -0.9] }), F(n ? "normal" : "grand", n ? "triste" : "haut", n ? "pince" : "o"), { frontale: true }));
  for (const q of GRIMPE) if (n < 2 || q.p[2] > -5) R.push(cousin(c, q.i, q.p, q.ry + 0.2 * h(T, 0.8, q.i), tient(T, q.p, q.ry + 0.2 * h(T, 0.8, q.i), ECHC[q.i], { torse: 0.1, tete: cherche(q.i * 2), bg: [-0.5, 0.35, -0.9], bd: [-1.15 + 0.15 * h(T, 3, q.i), 0.3, -0.7] }, 0, q.i), F("grand", "haut", "o"), { frontale: true, etat: { glisse: true } }));
  for (const q of RAPPEL) { if (n === 2 && q.i === 2) continue; const y = q.y + 0.5 - 0.45 * ((T - a) % 9) * 0.35 + 0.05 * h(T, 5, q.i), z: Pose = { y: 0, torse: 0.1, tete: cherche(q.i), bg: [-2.6, 0.12, -0.5], bd: [-2.3, 0.12, -0.7], jg: [-0.95 + 0.12 * h(T, 4, q.i), 0.12, 0.8], jd: [-0.7 - 0.12 * h(T, 4, q.i), 0.12, 0.9], pg: 0.3, pd: 0.3 }; R.push(cousin(c, q.i, [q.x, y, q.z], q.ry, z, F("grand", "haut", "o"), { frontale: true, etat: { enLair: true, saisit: ["touche"] } })); }
  return R;
}
/** Mamie au tricot, sur sa chaise. `k` = phase des aiguilles ; `v` 0..1 : elle lève les yeux. */
function mamieTricot(c: Ctx, k: number, v = 0): ActeurM { const b = assisSur(c.T, 0.46 * EM, EM, 0); return mamie(c, MA9, RY9, { ...b, ...MAINS_TRICOT(k), torse: 0.07 + 0.015 * h(c.T, 1.7), tete: [mel(-0.18, 0.3, v), mel(0.24, -0.1, v), 0.02 * h(c.T, 1.4)] }, F("normal", v > 0.5 ? "doux" : "plat", v > 0.5 ? "sourire" : "ferme", [mel(0, 0.4, v), mel(0.8, 0, v)]), { posture: "assis", tricot: k, etat: { saisit: ["chaise"] } }); }
const assisVide = (c: Ctx, haut: Partial<Pose>, face: Face, o: OT = {}): ActeurM => tiago(c, VIDE, RYV, { ...assisSur(c.T, 0.46 * ET, ET, 1), ...haut }, face, { posture: "assis", etat: { saisit: ["chaise", "dossier"] }, ...o });
/** Médor Un, dressé sur le guéridon. */
export const CAD1: V3 = [-0.06, H_GUER + 0.02, 0.34];
/** Debout SUR le fauteuil, le parchemin autour du corps. `k` : les bras se lèvent. */
export const P9: V3 = [FAUT9[0], H_FAUT + 0.02, FAUT9[2] + 0.12];
function emballe(c: Ctx, k: number, face: Face, T: number, o: OT & { bas?: number } = {}): ActeurM { const { bas = 0, ...r } = o, ry = -0.25; return tiago(c, P9, ry, tient(T, P9, ry, ET, { torse: -0.04 * k + 0.02 * h(T, 7), roulis: 0.03 * h(T, 3.1), tete: [mel(-0.35, 0.15, k), mel(0.02, -0.14, k), 0.07 * h(T, 4)], bg: bras(bras([-1.0, 0.85, -0.9], [-2.35 + 0.12 * h(T, 13), 0.7, -0.55], k), [-0.1, 0.3, -0.2], bas), bd: bras(bras([-0.9, 0.85, -1.0], [-1.9 + 0.12 * h(T, 11), 0.95, -0.5], k), [-0.1, 0.3, -0.2], bas) }), face, { etat: { saisit: ["fauteuil", "~assise"] }, ...r }); }

// ------------------------------------------------------------------ La cuisine
/** Derrière la table : ceux qui veillent (place, qui). */
export const VEILLEURS: Array<{ i: number; p: V3; ry: number }> = [{ i: 7, p: [-0.7, 0, -1.28], ry: 0.12 }, { i: 10, p: [0.08, 0, -1.22], ry: 0 }, { i: 2, p: [0.9, 0, -1.3], ry: -0.15 }, { i: 1, p: [-1.55, 0, -2.38], ry: 0.25 }, { i: 9, p: [-0.35, 0, -2.38], ry: 0.1 }, { i: 12, p: [0.9, 0, -2.38], ry: -0.1 }, { i: 5, p: [2.12, 0, -2.36], ry: -0.3 }, { i: 3, p: [-2.25, 0, -1.12], ry: 0.5 }, { i: 8, p: [2.4, 0, -1.05], ry: -0.5 }];
export const TOMBE: V3 = [-0.2, 0, 1.3];
function cuisine(c: Ctx): ActeurM[] {
  const { T, p, e } = c, R: ActeurM[] = [], a = e.c(p as "s12p1"), rire = p === "s11p2", joie = p === "s12p2" ? k01(T, e.connecte, e.connecte + 0.2) : 0, sombre = p === "s12p4" ? k01(T, e.eteint, e.eteint + 0.3) : 0, dodo = p === "s13p1" || p === "s13p2" || p === "s13p3", vise: V3 = p === "s12p1" || p === "s12p4" || p === "s12p3" ? [0.75, 1.7, 0.75] : dodo ? [-0.2, 1.4, 0.3] : [0, 1.6, 3];
  for (const q of VEILLEURS) {
    const ec = ECHC[q.i], b = bond(T, e.oui + 0.05 + 0.045 * (q.i % 7), 0.32), y = joie ? b.y : 0, P: V3 = [q.p[0], y, q.p[2]], re = regarde(q.p, q.ry, ec, vise), g = q.i, haut: Partial<Pose> = rire ? { ...rit(T + g * 0.17, 1), tete: [0.15 * h(T, 2, g), -0.14 + 0.08 * h(T, 13, g), 0.08 * h(T, 5, g)], bg: [-0.5, 0.08, g % 2 ? -1.7 : -0.8], bd: [-0.4, 0.1, -0.6] } : joie ? { torse: -0.06, tete: [0.1 * h(T, 8, g), -0.15, 0.1 * h(T, 7, g)], bg: bras([-0.4, 0.3, -0.6], [-2.75 + 0.25 * h(T, 12, g), 0.0, -0.3], joie), bd: bras([-0.4, 0.3, -0.6], [-2.75 + 0.25 * h(T, 14, g), 0.0, -0.3], joie) } : { torse: 0.1 + 0.06 * sombre, tete: [re[0], re[1] + 0.02 * h(T, 2, g) + 0.18 * sombre, 0.05 * h(T, 1.2, g)], bg: [-0.35, 0.1, -0.7], bd: [-0.35, 0.1, -0.7] };
    const f = rire ? F("joie", "haut", "rire", [0, 0], ["joues"]) : joie > 0.5 ? F(g % 2 ? "joie" : "grand", "haut", "rire") : sombre > 0.5 ? F("normal", "triste", "triste") : dodo ? F("normal", "doux", "sourire") : F("grand", "inquiet", p === "s12p4" ? "o" : "pince", [0.2, 0.3]);
    R.push(cousin(c, g, P, q.ry, tient(T, P, q.ry, ec, haut, joie ? b.plie : 0, g), f, { ouv: rire || joie > 0.5 ? (h(T, 13, g) > 0 ? 2 : 1) : 0, etat: { enLair: joie ? b.enLair : false, touche: VEILLEURS.map((x) => `c${x.i}`) } }));
  }
  // celui qui tourne de l'œil
  if (p === "s12p2" || p === "s12p4") { const k = p === "s12p4" ? 1 : k01(T, e.tombe, e.tombe + 0.5), ec = ECHC[13], ry = 3.3, P: V3 = [TOMBE[0], mel(0, 0.24 * ec, k), TOMBE[2]], ho = joie * (1 - k); R.push(cousin(c, 13, P, ry, { ...mixP(tient(T, [P[0], 0, P[2]], ry, ec, { bg: [-2.7 * ho, 0.08, -0.2], bd: [-2.7 * ho, 0.08, -0.2], tete: [0, -0.1, 0] }), { y: 0, torse: 0, tete: [0.25, 0, 0.1], bg: [-0.3, 0.5, -0.2], bd: [-0.2, 0.55, -0.2], jg: [-0.12, 0.22, 0.2], jd: [0.05, 0.2, 0.1], pg: 0, pd: 0 }, k) }, F(k > 0.3 ? "ferme" : "grand", "haut", k > 0.3 ? "sourire" : "o"), { rx: -1.52 * k, posture: k > 0.4 ? "couche" : "debout", etat: { enLair: k > 0 && k < 1, glisse: true } })); }
  // mamie
  const as = assisSur(T, 0.46 * EM, EM, 0), M0: Face = F("normal", "doux", "sourire", [0.3, 0.2]);
  if (p === "s13p1") { const s: V3 = [-1.12, 0, 0.95], k = k01(T, e.boite - 0.35, e.boite + 0.05); R.push(mamie(c, s, 0.42, tient(T, s, 0.42, EM, { torse: 0.04, tete: [mel(0.05, 0.25, k), mel(-0.02, 0.1, k), 0.05 * h(T, 2.4)], bg: bras([-0.4, 0.3, -0.8], [-1.0, 0.0, -0.75], k), bd: bras([-0.3, 0.35, -0.8], [-0.35, 0.5, -1.2], k) }), F("normal", "haut", "sourire", [0.2, 0.1]), { etat: { touche: ["tiago"] } })); }
  else { const al = p === "s13p2" ? k01(T, e.album, e.album + 0.35) : p === "s13p3" ? 1 : 0, r = rire ? 1 : 0; R.push(mamie(c, MAK, RYK, { ...as, ...(rire ? rit(T, 0.9) : {}), tete: [p === "s12p4" ? 0.1 : mel(-0.05, -0.25, al), rire ? -0.12 : mel(0.02, 0.16, al), 0.05 * h(T, 2.2)], bg: rire ? [-0.65, 0.0, -1.5] : bras([-0.85, 0.04, -0.85], [-1.12, 0.1, -0.7], al), bd: joie ? [-1.05 + 0.2 * h(T, 16), -0.35, -1.2] : bras([-0.85, 0.04, -0.85], [-1.05, -0.05, -0.8], al) }, r ? F("joie", "haut", "rire", [0, 0], ["joues"]) : joie > 0.5 ? F("joie", "haut", "sourire") : M0, { ouv: r ? (h(T, 12) > 0 ? 2 : 1) : undefined, posture: "assis", etat: { saisit: ["chaise", "table", "dossier"] } })); }
  // Tiago (sur l'insert, c'est lui qui regarde : on est à sa place)
  if (p === "s12p3") return R;
  if (p === "s12p2") { const s: V3 = [1.18, 0, 1.78], b = bond(T, e.oui - 0.02, 0.75), P: V3 = [s[0], b.y, s[2]]; R.push(tiago(c, P, -0.05, tient(T, P, -0.05, ET, { torse: -0.08 * joie, tete: [0.06 * h(T, 9), mel(0.2, -0.16, joie), 0.08 * h(T, 7)], bg: bras([-0.9, 0.0, -1.3], [-2.75 + 0.15 * h(T, 14), 0.42, -0.2], joie), bd: bras([-0.9, 0.0, -1.3], [-2.75 + 0.15 * h(T, 15), 0.26, -0.2], joie) }, b.plie), F(joie > 0.5 ? "grand" : "normal", "haut", "rire", [0, 0], ["joues"]), { ouv: Math.max(1, parle(c.d, T, "tiago")) as 1 | 2, etat: { enLair: b.enLair }, plus: (L, sq) => { const m = pt(sq.coudeG, [0, -0.56, 0.06]); telephone(L, tr(null, [m[0], m[1] + 0.3, m[2] + 0.08], [0, 0, 0.08]), texConnecte(), "#E8443A", 1.0); } })); }
  else if (p === "s13p1" || p === "s13p2" || p === "s13p3") {
    const s: V3 = [1.4, 0, 1.45], k = p === "s13p3" ? k01(T, e.assoit, e.assoit + 0.42) : 0, re = p === "s13p3" ? k01(T, e.regarde - 0.2, e.regarde + 0.12) : 0, P = m3(s, [TIK[0], 0, TIK[2]], k), ry = mel(-0.45, -RYK, k), st = tient(T, P, ry, ET, { torse: 0.05, tete: [mel(-0.3, 0.42, re * (1 - k)), mel(0.18, 0.0, re), mel(0.05, 0.12, re)], bg: [-0.1, 0.14, -0.15], bd: p === "s13p1" ? bras([-0.8, 0, -1.2], [-0.25, 0.3, -0.5], k01(T, a, a + 0.4)) : [-0.25, 0.25, -0.4] }, 0.02), si: Pose = { ...assisSur(T, 0.46 * ET, ET, 1, { bg: [-0.95, 0.05, -1.35], bd: [-0.95, 0.05, -1.35] }), tete: [0.15, 0.02, 0.06] }; R.push(tiago(c, P, ry, mixP(st, si, k), k > 0.45 ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : re > 0.5 ? F("grand", "plat", "pince") : F(p === "s13p1" ? "grand" : "normal", p === "s13p1" ? "haut" : "triste", p === "s13p1" ? "sourire" : "pince", [-0.4, 0.4]), { posture: k > 0.5 ? "assis" : "debout", etat: { saisit: ["chaise", "table", "dossier"], glisse: k > 0, touche: ["mamie"] } }));
  } else { const tel = p !== "s11p2", tr2 = p === "s12p1" ? 0.03 * h(T, 34) * k01(T, a + 0.3, e.lettre) : 0, k = p === "s12p1" ? k01(T, a + 0.35, e.lettre) : 0, b = assisSur(T, 0.46 * ET, ET, 1); R.push(tiago(c, TIK, -RYK + 0.25, { ...b, ...(rire ? rit(T + 0.2, 1.1) : { torse: 0.12 + 0.1 * sombre }), tete: [rire ? -0.1 : mel(0.0, 0.28, p === "s12p4" ? k01(T, a + 0.3, a + 0.7) * (1 - 0.6 * sombre) : 0), rire ? -0.16 : mel(0.22, 0.04, p === "s12p4" ? k01(T, a + 0.3, a + 0.7) * (1 - sombre) : 0) + 0.12 * sombre, 0.05 * h(T, 3)], bg: rire ? [-0.6, -0.1, -1.6] : [-0.92, -0.05, -1.3], bd: rire ? [-0.9 + 0.2 * h(T, 9), 0.4, -0.8] : bras([-0.95, -0.02, -1.3], [-1.32 + tr2, -0.15, -1.35], k) }, rire ? F("joie", "haut", "rire", [0, 0], ["joues"]) : sombre > 0.5 ? F("ferme", "triste", "triste") : F("grand", "inquiet", p === "s12p4" ? "triste" : "pince", [0, 0.4]), { ouv: rire ? (parle(c.d, T, "tiago") || 1) : undefined, posture: "assis", etat: { saisit: ["chaise", "table", "dossier"] }, plus: tel ? (L, sq) => telephone(L, tr(pt2(sq.coudeG), [0, 0.22, 0.12], [-0.42, -RYK + 0.55, 0]), sombre > 0.5 ? null : p === "s12p4" ? texBatterie() : texEcranC(4), "#E8443A", 1.0, 0.85) : undefined })); }
  return R;
}
const pt2 = (C: M4): M4 => { const m = pt(C, [0, -0.5, 0.06]); return tr(null, m); };

// ------------------------------------------------------------------ Et toi ?
/** Le canapé à deux places, l'album entre eux, face à nous. */
export const CAN14: V3 = [-0.02, 0, 0.55], H14 = 0.4;
function question(c: Ctx): ActeurM[] {
  const { T, e } = c, z = CAN14[2] + 0.22, a = e.question, m: V3 = [CAN14[0] - 0.78, 0, z], t: V3 = [CAN14[0] + 0.78, 0, z], g = k01(T, a + 0.9, a + 1.3), w = fen(T, a + 2.2, a + 2.5, a + 3.0, a + 3.3);
  return [mamie(c, m, 0.12, { ...assisSur(T, H14, EM, 0, { bg: [-0.95, -0.12, -0.85], bd: [-0.62, 0.2, -0.9] }), torse: 0.03 + 0.012 * h(T, 1.6), tete: [mel(0.35, 0.02, k01(T, a + 0.5, a + 0.9)), 0.03, 0.05 * h(T, 1.7)] }, F("normal", "doux", "sourire"), { posture: "assis", etat: { saisit: ["canape", "~assise", "~dossier", "accoudoir"], touche: ["tiago"] } }),
    tiago(c, t, -0.1, { ...assisSur(T, H14, ET, 1, { bg: bras([-0.62, 0.25, -0.9], [-1.5 + 0.06 * h(T, 5), 0.35, -0.75], g * (1 - 0.7 * w)), bd: [-0.95, -0.12, -0.85] }), torse: 0.04 + 0.06 * g, tete: [0.08 * h(T, 1.3), -0.04 - 0.03 * g, mel(0.02, 0.1, g) + 0.04 * h(T, 2.1)] }, F("grand", "haut", "sourire", [0, 0], ["joues"]), { use: 0.7, posture: "assis", etat: { saisit: ["canape", "~assise", "~dossier", "accoudoir"], touche: ["mamie"] } })];
}
// ------------------------------------------------------------------ Miniatures
function mini1(c: Ctx): ActeurM[] { const ry = -0.12; return [tiago(c, P9, ry, tient(c.T, P9, ry, ET, { torse: -0.03, roulis: 0.03, tete: [0.1, -0.05, 0.1], bg: [-2.45, 0.75, -0.55], bd: [-2.2, 0.85, -0.6] }), F("grand", "haut", "o"), { ouv: 2, use: 0.6 })]; }
export const MI2: V3 = [-0.1, 0, -2.6];
function mini2(c: Ctx): ActeurM[] { const b = tient(c.T, MI2, 0.1, EM, { torse: 0.02, tete: [-0.02, 0.03, 0.08], bg: [-0.3, 0.45, -1.2], bd: [-0.3, 0.45, -1.2] }), M = tr(null, [MI2[0] - 0.02, 0.98, MI2[2] + 0.62], [0, 0.1, 0], 0.96); return [mamie(c, MI2, 0.1, saisir(MI2, 0.1, EM, b, { g: pt(M, [0.56, -0.16, 0.0]), d: pt(M, [-0.56, -0.16, 0.0]) }), F("grand", "haut", "sourire", [0, 0]), {})]; }

export function acteurs(d: Donnees, T: number): ActeurM[] { const p = planDe(d, T); return PLANS[p]?.({ d, T, p, e: E(d) }) ?? []; }
export const trouve = (d: Donnees, T: number, id: string): ActeurM | undefined => acteurs(d, T).find((a) => a.id === id);
void [liste, jambeVers, squelette, FEN, FAUT0, ESC_HAUT, TABS, texCahier];
