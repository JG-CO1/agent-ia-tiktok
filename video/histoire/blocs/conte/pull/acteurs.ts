/**
 * « Règle n°23 » (pull) — qui est là, ce qu'il fait, ce qu'il ressent, plan par plan ; et l'attitude du PULL à chaque instant (`pullDe`).
 * Lou raconte en voix off (bouche fermée) sauf quand elle crie au pull ; papa parle à l'écran du téléphone. Regard avant le geste. PUR.
 */
import { nuance } from "../atelier/decors";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, mixP, regarde, respire, saisir, squelette, suit, trajet, type Trajet } from "../physique/mouvement";
import { billet } from "./objets";
import {
  CALIN_CH, COURSE, E, ECH, GP_J, LIT_H, PELUCHE, LOU_E, LOU_G, PAPA_C, PORTE_X, PULL_E, RETOUR, SEUIL, TRAVERSE, VENDEUR, dit, magie, seg, souvenir, t, trotte, type Donnees,
} from "./histoire";
import { add, doigts, loc, mv, pas, tient, vers, type SqP } from "./outils";
import { HANCHES, JOINTES, LARGES, LEVEES, LM, REPOS, bout, chemin, dandine, etreinte, geo, jusqua, melF, porte, ptM, traine, vague, versMonde, type Fab, type Pull } from "./pull";
import { DAME_P } from "./decors";

type Haut = Partial<Pose>;
// ------------------------------------------------------------------ Apparences
export const LOU: Style = { peau: "#F0C09A", poil: "#3E2619", coupe: "carre", tenue: "salopette", haut: "#F6F1E6", bas: "#D8573A", pied: "#3E6E9E", semelle: "#F6F1E6", c2: "#F6F1E6", c3: "#D8573A", iris: "#5A7A3A" };
export const PAPA: Style = { peau: "#E2AC84", poil: "#4A2E1E", coupe: "court", tenue: "pull", haut: "#F2EEE4", bas: "#2E3A54", pied: "#3A2A20", c2: "#23365A", c3: "#23365A", acc: ["bonnet"], iris: "#5A7A3A", carrure: 1.12 };
const VENDEUR_S: Style = { peau: "#E8B48E", poil: "#8A5A2E", coupe: "couronne", tenue: "manteau", haut: "#4A6E5A", bas: "#4A4238", pied: "#4A3222", c2: "#D8C8A4", c3: "#C8402E", acc: ["echarpe"], iris: "#3A2416" };
const DAME: Style = { peau: "#D8A078", poil: "#E6E0D6", coupe: "chignon", tenue: "robe", haut: "#4E8A9A", bas: "#4E8A9A", pied: "#C8402E", c2: "#FFF3DC", c3: "#C8402E", acc: ["lunettes", "boucles"], jupe: "#4E8A9A" };
const PASSANTS: Style[] = [
  { peau: "#7A4E34", poil: "#1A1412", coupe: "degrade", tenue: "veste", haut: "#8A6A3E", bas: "#3A3A44", pied: "#E8E4DA", c2: "#F4EBD6", c3: "#3A6A9A", acc: ["echarpe"] },
  { peau: "#F2CBA8", poil: "#C8702A", coupe: "tresses", tenue: "manteau", haut: "#7A5AA0", bas: "#4A3E5A", pied: "#3A3040", c2: "#F4EBD6", c3: "#E8B54A", acc: ["bonnet"] },
  { peau: "#C98E68", poil: "#EDEAE2", coupe: "couronne", tenue: "manteau", haut: "#5A6478", bas: "#4A4238", pied: "#4A3222", c2: "#C8C2B4", c3: "#6A4A2E", acc: ["chapeau"] },
];

// ------------------------------------------------------------------ Aides
const cligne = (T: number, g: number) => (T * 0.34 + g * 0.37) % 1 < 0.035;
const vis = (T: number, g: number, f: Face): Face => (cligne(T, g) && f.yeux !== "ferme" && f.yeux !== "joie" ? { ...f, yeux: "ferme" } : f);
const revers = (L: ListeO, H: M4, st: Style): void => { if (st.acc?.includes("bonnet")) bx(L, [0, 0.79, 0], [1.03, 0.17, 1.07], nuance(st.c3 ?? "#23365A", 1.25), "laine", undefined, H, undefined, false); };
/** Marinière de Lou : rayures sur le tee-shirt sous la salopette. */
function rayures(L: ListeO, sq: SqP, c = "#3E6E9E"): void {
  for (const y of [0.72, 0.86]) bx(L, [0, y, 0], [0.955, 0.055, 0.535], c, "tissu", undefined, sq.torse, undefined, false);
  for (const b of [sq.brasG, sq.brasD]) for (const y of [0.02, -0.12, -0.26]) bx(L, [0, y, 0], [0.435, 0.05, 0.455], c, "tissu", undefined, b, undefined, false);
  for (const b of [sq.coudeG, sq.coudeD]) for (const y of [-0.06, -0.2]) bx(L, [0, y, 0], [0.415, 0.05, 0.425], c, "tissu", undefined, b, undefined, false);
  sp(L, [-0.3, 0.76, 0.33], [0.2, 0.2, 0.09], "#E3A51E", "mat", undefined, tr(sq.tete, [0, 0, 0])); // barrette
}
type OptL = { style?: Style; ouv?: number; pli?: [number, number]; o?: Partial<ActeurM> & { rx?: number }; tenu?: (L: ListeO, sq: SqP, T: number) => void; nu?: boolean };
const lou = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptL = {}): ActeurM => {
  const st = q.style ?? LOU;
  return acteur("lou", p, ry, ECH.lou, pose, st, { ...face, traits: ["cils", "taches", ...(face.traits ?? [])] }, { ouv: q.ouv, ...q.o, plus: (L, sq, t0) => { if (!q.nu) rayures(L, sq); doigts(L, sq.coudeG, 1, st.peau, q.pli?.[0] ?? 0.4); doigts(L, sq.coudeD, -1, st.peau, q.pli?.[1] ?? 0.4); q.tenu?.(L, sq, t0); } });
};
/** Barbe en blocs, moustache. */
function barbe(L: ListeO, H: M4, c: string): void {
  const B = (p: V3, s: V3, k = c, r?: V3) => bx(L, p, s, k, "laine", r, H, undefined, false);
  B([0, 0.01, 0.36], [0.84, 0.17, 0.18]); B([0, -0.08, 0.3], [0.6, 0.14, 0.2], nuance(c, 0.9));
  for (const s of [-1, 1]) { B([s * 0.355, 0.2, 0.37], [0.13, 0.34, 0.16]); B([s * 0.4, 0.3, 0.16], [0.07, 0.42, 0.34], nuance(c, 0.9)); B([s * 0.115, 0.258, 0.425], [0.22, 0.06, 0.07], nuance(c, 1.12), [0, 0, -s * 0.12]); }
}
type OptP = { ech?: number; ouv?: number; pli?: [number, number]; o?: Partial<ActeurM> & { rx?: number }; tenu?: (L: ListeO, sq: SqP, T: number) => void };
const papa = (p: V3, ry: number, pose: Pose, face: Face, q: OptP = {}): ActeurM => acteur("papa", p, ry, q.ech ?? ECH.papa, pose, PAPA, face, {
  ouv: q.ouv, ...q.o, plus: (L, sq, t0) => {
    revers(L, sq.tete, PAPA); barbe(L, sq.tete, PAPA.poil); doigts(L, sq.coudeG, 1, PAPA.peau, q.pli?.[0] ?? 0.35); doigts(L, sq.coudeD, -1, PAPA.peau, q.pli?.[1] ?? 0.35);
    for (const y of [0.24, 0.78]) bx(L, [0, y, 0], [0.955 * 1.12, 0.09, 0.535 * 1.12], "#23365A", "laine", undefined, sq.torse, undefined, false);
    for (const b of [sq.brasG, sq.brasD]) for (const y of [0.0, -0.18, -0.34]) bx(L, [0, y, 0], [0.435, 0.07, 0.455], "#23365A", "laine", undefined, b, undefined, false); for (const b of [sq.coudeG, sq.coudeD]) bx(L, [0, -0.12, 0], [0.415, 0.07, 0.425], "#23365A", "laine", undefined, b, undefined, false);
    q.tenu?.(L, sq, t0);
  },
});
/** À genoux, assise sur ses talons (`k` = 1 ; 0 = debout). */
const genoux = (haut: Haut = {}): Pose => ({ y: -0.45, torse: 0.02, tete: [0, 0, 0], jg: [-0.45, 0.03, 2.02], jd: [-0.45, 0.03, 2.02], bg: [-0.4, 0.1, -0.6], bd: [-0.4, 0.1, -0.6], ...haut });

// ------------------------------------------------------------------ Papa sur son bateau
const TANGUE = (T: number) => 0.05 * Math.sin(T * 1.7);
/** Bras gauche tendu vers nous, la manche posée dessus. */
export function poseMesure(d: Donnees, T: number): Pose {
  const e = E(d), base = assisSur(T, 0.65, ECH.papa, 0.3), k = k01(T, e.mesure - 0.5, e.mesure + 0.05), g = k01(T, e.mesure, e.pile0);
  const p0: Pose = { ...base, torse: 0.06, roulis: TANGUE(T) * 0.6, bg: mixM([-0.8, 0.0, -1.3], [-0.7, 1.0, -0.06], k), bd: [-0.8, 0.0, -1.3], tete: [mel(0.2, 0.55, k), mel(0.24, 0.02, k), mel(0, 0.1, k)] };
  const sq = squelette(PAPA_C, 0.1, p0, ECH.papa), c = pt(sq.coudeG, [-0.1, mel(-0.02, -0.34, g), 0.32]);
  return saisir(PAPA_C, 0.1, ECH.papa, p0, { d: c }, k);
}
/** Tricot : les poings vont et viennent. */
export function poseTricot(T: number): { pose: Pose; g: V3; d: V3 } {
  const c = Math.sin(T * 9.5), p0: Pose = { ...assisSur(T, 0.65, ECH.papa, 0.3), torse: 0.14, roulis: TANGUE(T), tete: [0.04 * Math.sin(T * 1.3), 0.34, -TANGUE(T) * 1.2] };
  const g = loc(PAPA_C, 0.1, 1, [0.42 + 0.05 * c, 1.62 + 0.04 * c, 0.95]), dd = loc(PAPA_C, 0.1, 1, [-0.42 + 0.05 * Math.cos(T * 9.5), 1.62 - 0.04 * c, 0.95]);
  return { pose: saisir(PAPA_C, 0.1, ECH.papa, p0, { g, d: dd }), g, d: dd };
}

// ------------------------------------------------------------------ L'effet : hauteur des yeux de Lou, étreinte
const HUG = { z: 0.66, y0: 1.05, y1: 0.86 };
/** Étreinte dans la chambre : elle est debout, il est monté sur le lit. */
const HUG_CH = { z: 0.62, y0: 0.72, y1: 0.36 };

// ------------------------------------------------------------------ LE PULL, plan par plan
const caches = new WeakMap<Donnees, { T: number; p: Pull | null }>();
export function pullDe(d: Donnees, T: number): Pull | null {
  const c = caches.get(d);
  if (c && c.T === T) return c.p;
  const p = calculePull(d, T);
  caches.set(d, { T, p });
  return p;
}
/** « Viens là » : les deux manches ouvertes vers l'avant (assez étroit pour tenir ENTIER dans l'image). */
const ACCUEIL: Fab = chemin([[0.74, 1.2, 0.16], [1.0, 1.3, 0.5], [1.14, 1.42, 0.92], [1.1, 1.52, 1.4]]);
const resp = (T: number, a = 0.02, w = 2.0) => 1 + a * Math.sin(T * w);
/** Coup de manche contre la porte : 0 = reculée, 1 = contre le bois. */
export const toc = (d: Donnees, T: number): number => { let k = 0; for (const x of E(d).toc) k = Math.max(k, T < x ? k01(T, x - 0.13, x) : 1 - 0.75 * k01(T, x + 0.05, x + 0.3)); return k; };
function calculePull(d: Donnees, T: number): Pull | null {
  const s = seg(d, T), e = E(d);
  if (s === "retour") { // image 0 : il la serre, tout seul, sur le pas de la porte
    const fort = fen(T, 0.45, 0.6, 0.7, 1.15), se = 0.5 + 0.5 * Math.sin(T * 3.1), m = melF(LARGES, etreinte(1, { ...HUG, y0: 0.98, y1: 0.84, serre: 0.4 * se + 1.6 * fort }), k01(T, -0.42, 0.3), 0.35); // à l'image 0, les manches sont déjà en train de se refermer
    return { p: [PORTE_X - 0.02, SEUIL - 0.02, 0.84], ry: PI, haut: 0.96 + 0.015 * se - 0.03 * fort, flexion: 0.2 + 0.06 * fort, roulis: 0.03 * Math.sin(T * 2.3), col: [-0.35 - 0.12 * fort, 0.1 * Math.sin(T * 1.7), -0.12], g: m, d: m, sol: SEUIL - 0.02, neige: 0.85, T };
  }
  if (s === "pied") {
    const q = trotte(RETOUR, T), g = dandine(q.s, q.v), h: V3 = [-Math.sin(q.ry), 0, -Math.cos(q.ry)];
    const m = traine(h, T, { amp: 0.32, w: 5.4, ecart: 0.6 });
    return { p: q.p, ry: q.ry + g.lacet - 0.05, roulis: g.roulis, tangage: g.tangage, flexion: g.flexion, cote: g.cote, haut: g.haut, col: [g.col[0] + 0.1, g.col[1] + 0.12, g.col[2]], g: m, d: m, sol: 0, neige: 0.75, T };
  }
  if (s === "veux") { // tenu à bout de bras, il comprend : le col tombe
    const k = k01(T, e.vexe, e.vexe + 0.35), b = 0.05 * Math.sin(T * 3.1);
    const p = P_VEUX(T), sac = chemin([[0.66, 0.8, 0.05], [0.68, 0.4, 0.06], [0.7, 0.0, 0.1], [0.78, -0.12, 0.42], [0.74, -0.12, 0.8]]);
    return { p, ry: P_RY + b * 0.6, roulis: b * 0.4, M: tr(null, p, [0.05, P_RY + b * 0.8, b], 1, "YXZ"), haut: 1.0, flexion: 0.06 + 0.2 * k, col: [0.45 + 0.85 * k, 0, 0.18 * k], g: vague(sac, T, 0.12, 3.1), d: vague(sac, T, 0.12, 3.1, 1), sol: 0, T };
  }
  if (s === "vend") { // la manche qui dépasse du colis et qui s'accroche
    const k = k01(T, e.fourre, e.scotch - 0.1), l = mel(1.25, 0.1, k), a: V3 = [0.46, 1.0, 0.98];
    const m: Fab = () => ({ d: Array.from({ length: 12 }, (_, i) => { const u = i / 11; const v: V3 = [0.8 * u + 0.35 * Math.sin(T * 9 - i * 0.5) * u, 1 - 0.7 * u * u, -0.75 * u * u]; const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n] as V3; }), l });
    return l < 0.16 ? null : { p: a, ry: 0, M: tr(null, [a[0] - 0.4, a[1] - 0.86, a[2]]), g: m, d: m, sol: 0.6, sansCorps: true, sansD: true, T };
  }
  if (s === "bateau") {
    const q = poseTricot(T), m = mv(q.g, q.d, 0.5), M = tr(null, [m[0], m[1] - 1.12, m[2] + 0.12], [0.1, 0.1, TANGUE(T) * 0.7], 0.9, "YXZ");
    const pend = chemin([[0.7, 0.55, 0.12], [0.84, 0.15, 0.2], [0.86, -0.3, 0.3], [0.9, -0.8, 0.45], [0.9, -0.95, 0.8]]);
    return { p: [m[0], 0, m[2]], ry: 0.1, M, col: [0.2, 0, 0], sansCol: true, g: vague(pend, T, 0.1, 1.7), d: vague(pend, T, 0.1, 1.7, 1), sol: 0.02, T };
  }
  if (s === "mesure") {
    const pose = poseMesure(d, T), sq = squelette(PAPA_C, 0.1, pose, ECH.papa), k = mel(0.5, 1, k01(T, e.mesure, e.pile0));
    const pts = [pt(sq.brasG, [0.0, 0.12, 0.27]), pt(sq.brasG, [-0.02, -0.04, 0.3]), pt(sq.brasG, [-0.04, -0.24, 0.31]), pt(sq.coudeG, [-0.05, 0.0, 0.31]), pt(sq.coudeG, [-0.05, -0.2, 0.31]), pt(sq.coudeG, [-0.05, -0.37, 0.3])];
    const n = (pts.length - 1) * k, i = Math.floor(n), P = pts.slice(1, i + 1); if (n - i > 0.02 && i + 1 < pts.length) P.push(mv(pts[i], pts[i + 1], n - i));
    const f: Fab = () => versMonde(P, true)(pts[0], tr(null, [0, 0, 0]), 1);
    const ep = pts[0], M = tr(null, [ep[0] - 0.42, ep[1] - 0.89, ep[2]]);
    return { p: [0, 0, 0], ry: 0, M, g: f, d: f, sol: 0, sansCorps: true, sansD: true, T };
  }
  if (s === "toc1" || s === "toc3") {
    const k = toc(d, T), p: V3 = [PORTE_X + 0.42, SEUIL - 0.02, 1.05], cib: V3 = [PORTE_X - 0.22, 1.66, 0.13];
    const main: Fab = versMonde([[p[0] - 0.64, 1.3, p[2] + mel(0.12, 0.04, k)], [p[0] - 0.7, mel(1.66, 1.58, k), p[2] + mel(0.02, -0.16, k)], [cib[0] - 0.02, mel(2.0, 1.72, k), mel(0.98, 0.64, k)], [cib[0], mel(2.1, 1.69, k), mel(0.8, 0.37, k)], [cib[0], mel(2.02, 1.66, k), mel(0.58, 0.1, k)]], true);
    return { p, ry: PI, tangage: 0.05 * k, flexion: 0.1, haut: resp(T, 0.012, 9), col: [0.75, 0, 0.05], g: main, d: vague(REPOS, T, 0.05), sol: 0.02, mouille: 1, neige: 0.4, trou: undefined, T };
  }
  const base: Pull = { p: PULL_E, ry: 0.0, g: REPOS, d: REPOS, sol: 0.05, mouille: 1, trou: "trou", T, haut: resp(T, 0.014, 2), col: [0.95, 0, 0], flexion: 0.14 };
  if (s === "trempe") { const f = 0.02 * Math.sin(T * 34) * (1 - k01(T, e.goutte, e.goutte + 0.4)); return { ...base, neige: 0.35, roulis: f, col: [mel(0.6, 0.95, k01(T, e.ouvre + 0.3, e.ouvre + 1.0)), 0.12, 0.06], g: vague(REPOS, T, 0.05, 20), d: vague(REPOS, T, 0.04, 20) }; }
  if (s === "trou") {
    const k = k01(T, e.coude - 0.3, e.coude + 0.35), leve = chemin([[0.74, 1.14, 0.12], [1.08, 1.1, 0.3], [1.2, 0.92, 0.46], [1.02, 0.66, 0.62], [0.74, 0.5, 0.7], [0.55, 0.2, 0.72]]);
    return { ...base, ry: 0.12, col: [0.95, mel(0, 0.6, k), 0.1 * k], cote: -0.06 * k, g: vague(melF(REPOS, leve, k, 0.3), T, 0.03, 9), d: REPOS };
  }
  const tendu = chemin([[0.62, 0.74, 0.24], [0.7, 0.66, 0.62], [0.52, 0.8, 0.98], [0.3, 0.92, 1.28], [0.14, 0.95, 1.52]]);
  if (s === "ticket") { const k = k01(T, e.tend - 0.55, e.tend + 0.35), tr0 = 0.012 * Math.sin(T * 23); return { ...base, col: [mel(0.8, 0.5, k), -0.12 * k, 0.14 * k], flexion: 0.14 + 0.1 * k, g: JOINTES, d: vague(melF(REPOS, tendu, k, 0.45), T, 0.03 + tr0, 5) }; }
  if (s === "pourquoi") return { ...base, col: [0.7, -0.2, 0.1], g: JOINTES, d: tendu };
  if (s === "taille") {
    const k = k01(T, e.baisse, e.baisse + 0.75), sur = 0.05 * fen(T, e.c.taille + 0.02, e.c.taille + 0.1, e.c.taille + 0.12, e.c.taille + 0.4);
    return { ...base, tangage: -sur, col: [mel(0.45, 1.5, k), -0.1 * (1 - k), 0.12 * k], flexion: mel(0.08, 0.5, k), haut: mel(1.02, 0.86, k), gonfle: mel(1, 0.95, k), g: melF(JOINTES, REPOS, k01(T, e.baisse, e.lache + 0.3), 0.4), d: melF(tendu, REPOS, k01(T, e.baisse - 0.1, e.lache + 0.3), 0.5) };
  }
  const or = magie(d, T), sec = k01(T, e.leve - 0.1, e.leve + 1.5);
  const chaud: Pull = { ...base, mouille: 0.95 * (1 - sec), or: s === "comprend" || s === "papa" ? 0 : 0.5 * or, trou: "trou" };
  if (s === "leve") {
    const k = borne((T - e.leve) / (e.haut - e.leve)), i = k01(T, e.souffle, e.leve + 0.2);
    return { ...chaud, col: [mel(1.5, 0.12, lisse(k * 0.8 + 0.25 * i)), -0.3 * i, 0.1 * (1 - i)], flexion: mel(0.5, -0.12, k01(T, e.souffle, e.haut)), haut: mel(0.86, 1.12, k01(T, e.souffle, e.haut)), gonfle: mel(0.95, 1.06, k), g: vague(melF(REPOS, LEVEES, k, 0.7), T, 0.1 * k, 1.8), d: vague(melF(REPOS, LEVEES, k, 0.7), T, 0.1 * k, 1.8, 2) };
  }
  if (s === "autour" || s === "tour" || s === "comprend" || s === "papa") {
    const a = k01(T, e.passe, e.serre - 0.1), b = k01(T, e.passe + 0.6, e.serre + 0.1) * 0.55 + 0.45 * k01(T, e.serre, e.pile), se = 0.5 + 0.5 * Math.sin((T - e.pile) * 1.7), serre = T > e.pile ? 0.3 + 0.7 * se : 0;
    const h = etreinte(b, { ...HUG, serre }), a1 = k01(T, e.passe, e.passe + 0.75), a2 = k01(T, e.passe + 0.6, e.serre), a3 = k01(T, e.serre - 0.45, e.serre + 0.15), f = melF(melF(vague(LEVEES, T, 0.1, 1.8), LARGES, a1, 0.25), h, a2, 0.2);
    return { ...chaud, trou: "trou", vrille: true, col: [mel(0.12, 0.62, a3), -0.2 * a3, 0.5 * a3], flexion: mel(-0.12, 0.2, a3), haut: mel(1.12, 0.84, a) + 0.012 * se, gonfle: 1.05, g: f, d: f };
  }
  const lit: Pull = { p: CALIN_CH, ry: 0, g: REPOS, d: REPOS, sol: CALIN_CH[1] - 0.02, trou: "piece", T, haut: resp(T, 0.016, 1.8), col: [0.55, 0, 0] };
  if (s === "visio") { const m = jusqua([[0.62, 0.7, 0.22], [0.76, 0.45, 0.5], [0.62, 0.36, 0.76], [0.31, 0.42, 0.9]]), v = 0.02 * Math.sin(T * 2.1); return { ...lit, col: [0.82 + v, 0.1, 0.06], flexion: 0.12, g: m, d: m }; }
  if (s === "huit" || s === "serre") {
    const k = k01(T, e.ouvreBras, e.ouvreBras + 0.75), a = k01(T, e.contact - 0.12, e.contact + 0.3), b = k01(T, e.contact, e.ferme), se = T > e.ferme ? 0.5 + 0.5 * Math.sin((T - e.ferme) * 2.2) : 0, choc = 0.12 * fen(T, e.contact, e.contact + 0.08, e.contact + 0.1, e.contact + 0.5);
    const ouv = vague(melF(REPOS, ACCUEIL, k, 0.55), T, 0.05, 2.4), h = etreinte(b, { ...HUG_CH, serre: se });
    return { ...lit, tangage: -choc, col: [mel(mel(0.95, 0.3, k), 0.42, a), mel(-0.35 * (1 - k), 0.1, a), 0.62 * a], flexion: mel(0.14, 0.24, a), haut: mel(1, 1.06, k), g: melF(ouv, h, a, 0.2), d: melF(ouv, h, a, 0.2) };
  }
  if (s === "abonne" || s === "question") {
    const w = fen(T, e.signe, e.signe + 0.5, e.fin + 0.9, e.fin + 1.6), b = Math.sin((T - e.signe) * 7.2), ab = s === "abonne" ? k01(T, e.abonne + 0.1, e.abonne + 0.6) : 0, by = Math.sin(T * 6.4);
    const salut = chemin([[0.74, 1.06, 0.08], [0.92 + 0.04 * b, 1.46, 0.12], [0.86 + 0.2 * b, 1.95, 0.16], [0.8 + 0.46 * b, 2.4, 0.2]]);
    const montre = chemin([[0.74, 0.96, 0.05], [1.0, 1.05, 0.0], [1.2, 1.3 + 0.06 * by, -0.05], [1.35, 1.62 + 0.08 * by, -0.1]]);
    const main: Fab = s === "question" ? melF(REPOS, salut, w, 0.5) : melF(REPOS, montre, ab, 0.5);
    return { p: PULL_F, ry: 0.06 + (s === "question" ? 0 : -0.05), g: s === "question" ? HANCHES_D(T) : REPOS, d: main, sol: 0, trou: "piece", T, neige: 0.35, haut: resp(T, 0.02, 3), roulis: 0.04 * (s === "question" ? b * w : by * ab), col: [0.42 + 0.05 * by * ab, 0.08, s === "question" ? 0.1 * b * w : 0.04], flexion: 0.05, cote: s === "question" ? 0.05 * b * w : 0 };
  }
  return null;
}
void HANCHES; void LM; void nuance;
/** L'autre manche tient la main de Lou. */
const HANCHES_D = (T: number): Fab => vague(jusqua([[0.62, 0.72, 0.06], [0.72, 0.5, 0.12], [0.84, 0.5, 0.14], [0.96, 0.66, 0.12]]), T, 0.0);
/** Où se tiennent Lou et le pull, le soir de fête. */
export const PULL_F: V3 = [-0.38, 0, 1.55], LOU_F: V3 = [1.0, 0, 1.85];
const P_RY = -0.12;
const P_VEUX = (T: number): V3 => [-0.12, 0.03 + 0.015 * Math.sin(T * 2.2), 0.92];
const LOU_V: V3 = [0.02, 0, -0.02];

// ------------------------------------------------------------------ Lou porte le pull (miroir, traversée)
export function porteDe(d: Donnees, T: number, sq: SqP, y = 0): Pull {
  const s = seg(d, T);
  if (s === "miroir") return porte(sq, ECH.lou, y, { suite: (_c, m) => [[m[0], m[1] - 0.3, m[2]], [m[0], y + 0.1, m[2]], [m[0] + (m[0] > sq.torse.elements[12] ? 0 : 0), y + 0.09, m[2] + 0.02], [m[0] + 0.25 * Math.sign(-1), y + 0.09, m[2] + 0.3 * Math.sign(m[2] - sq.torse.elements[14])]], T });
  const j = TRAVERSE(d), q = trotte(j, T), h: V3 = [-Math.sin(q.ry), 0, -Math.cos(q.ry)];
  return porte(sq, ECH.lou, y, { suite: (c, m) => { const w = 0.1 * Math.sin(T * 4 + (c === "g" ? 0 : 2)), X = c === "g" ? 0.1 : -0.1; return [[m[0] + h[0] * 0.12, m[1] - 0.3, m[2] + h[2] * 0.12], [m[0] + h[0] * 0.3 + X, y + 0.1, m[2] + h[2] * 0.3], [m[0] + h[0] * 0.75 + X + w, y + 0.09, m[2] + h[2] * 0.75], [m[0] + h[0] * 1.3 - w, y + 0.09, m[2] + h[2] * 1.3]]; }, T });
}

// ------------------------------------------------------------------ Tout le monde
const memoA = new WeakMap<Donnees, { T: number; a: ActeurM[] }>();
export function gens(d: Donnees, T: number): ActeurM[] {
  const m = memoA.get(d);
  if (m && m.T === T) return m.a;
  const a = calcule(d, T);
  memoA.set(d, { T, a });
  return a;
}
export const sqDe = (d: Donnees, T: number, id: string): SqP | null => (gens(d, T).find((a) => a.id === id)?.sq as SqP | undefined) ?? null;
/** Lou contre le pull (à genoux) ou contre papa (debout) : même place, même geste. */
export function louCalin(d: Donnees, T: number): ActeurM {
  const e = E(d), s = seg(d, T), k = s === "autour" ? k01(T, e.genoux, e.genoux + 0.95) : 1, m = k01(T, e.passe + 0.5, e.serre), re = T > e.pile ? 1 : 0;
  const p = mv([LOU_G[0], 0, LOU_G[2] + 0.42], [LOU_G[0], 0, LOU_G[2] + 0.06], k), ry = PI, rsp = 0.02 * Math.sin(T * 1.9);
  const v = tient(T, p, ry, ECH.lou, { bg: [-0.3, 0.2, -0.7], bd: [-0.3, 0.2, -0.7], tete: [0, -0.25, 0] });
  let q = mixP(v, genoux({ torse: 0.02 }), k);
  const pl = pullDe(d, T), Fo = pl ? geo(pl) : null;
  if (Fo) { const g = add(Fo.epG, [-0.06, -0.24, 0.3]), dr = add(Fo.epD, [0.06, -0.3, 0.3]); q = saisir(p, ry, ECH.lou, q, { g: dr, d: g }, m); }
  const cote = k01(T, e.serre - 0.9, e.serre + 0.1);
  // elle regarde la manche se lever, puis pose la joue : son visage reste tourné vers nous
  q = { ...q, torse: (q.torse ?? 0) + 0.12 * m + rsp, tete: [mel(-1.0, -1.2, cote), mel(-0.34 * (1 - m), 0.05, cote), mel(0, 0.1, cote)] };
  const yeuxF = s === "comprend" ? T < e.yeux : s === "papa" ? true : T > e.serre - 0.15;
  const face: Face = s === "autour" && T < e.passe ? F("grand", "haut", "o", [0, 0.6]) : yeuxF ? F("ferme", s === "papa" ? "doux" : "triste", s === "papa" ? "doux" : "triste", [0, 0], ["joues"], s === "papa" ? 2 : 1) : s === "comprend" ? F("grand", "triste", T < e.larme ? "o" : "triste", [0.0, 0.1], ["joues"], T < e.larme ? 1 : 2) : F("grand", "triste", "o", [0, 0.3], ["joues"], 1);
  return lou(T, p, ry, q, face, { o: { posture: k > 0.15 ? "genoux" : "debout", etat: { saisit: ["pull"], recule: true, apparait: s === "papa" && T < e.retour + 0.1 } }, pli: [0.55, 0.55] });
}
// ------------------------------------------------------------------ Les habitants : chacun son occupation, et une réaction au moment fort
const HAB: Style[] = [
  { peau: "#F0C8A4", poil: "#6A3E22", coupe: "court", tenue: "manteau", haut: "#C8584A", bas: "#3E4656", pied: "#3A2A20", c2: "#F4EBD6", c3: "#E8B54A", acc: ["bonnet"] },
  { peau: "#8A5A3C", poil: "#1A1412", coupe: "chignon", tenue: "manteau", haut: "#E0A83A", bas: "#4A3E5A", pied: "#5A3A2A", c2: "#F4EBD6", c3: "#C8402E", acc: ["echarpe"] },
  { peau: "#E2B088", poil: "#D8D4CC", coupe: "court", tenue: "manteau", haut: "#3E7A8A", bas: "#4A4238", pied: "#3A3040", c2: "#D8E4E8", c3: "#7A5AA0", acc: ["bonnet"] },
  { peau: "#F4D2B0", poil: "#B85A2A", coupe: "tresses", tenue: "manteau", haut: "#6A9A5A", bas: "#5A4A3A", pied: "#7A3A2A", c2: "#F4EBD6", c3: "#F0EDE2", acc: ["bonnet"] },
  { peau: "#6E452E", poil: "#1A1412", coupe: "court", tenue: "manteau", haut: "#8A5AA8", bas: "#2E3A54", pied: "#2A2A30", c2: "#E8E4DA", c3: "#E8B54A", acc: ["echarpe"] },
];
type Occ = "pelle" | "paquet" | "tasse" | "guirlande" | "salue";
/** `tR` : il tourne la tête vers `cible`, recule d'un souffle ; `tF` : le moment fort (bras levés). */
function habitant(T: number, id: string, i: number, p: V3, ry: number, occ: Occ, tR: number, cible: V3, tF = 99): ActeurM {
  const st = HAB[i % 5], ech = 0.9 + 0.05 * (i % 3), w = Math.sin(T * (2.9 + 0.35 * i) + i * 1.7), r = k01(T, tR, tR + 0.3), sur = Math.max(fen(T, tR, tR + 0.2, tR + 0.6, tR + 1.2), fen(T, tF, tF + 0.2, tF + 0.9, tF + 1.6)), k = 0.5 + 0.5 * w, o = 1 - r;
  const G0: Record<Occ, [Pose["bg"], Pose["bd"], number]> = {
    pelle: [[-0.5 - 0.3 * k * o, 0.02, -0.75], [-0.95 - 0.25 * k * o, -0.12, -0.45], 0.1 + 0.22 * o * (1 - 0.5 * k)], paquet: [[-0.72, -0.06, -1.05 + 0.05 * w], [-0.72, -0.06, -1.05 + 0.05 * w], 0.02],
    tasse: [[-0.08, 0.14, -0.3], [-0.55 - 0.3 * Math.max(0, w) * o, 0.02, -1.75], 0.0], guirlande: [[-2.45 + 0.16 * w * o, 0.2, -0.4], [-2.5 - 0.16 * w * o, 0.2, -0.4], -0.04],
    salue: [[-2.5, 0.42 + 0.22 * Math.sin(T * 6.2 + i), -0.45], [-0.06, 0.14, -0.25], 0],
  };
  const [g0, d0, t0] = G0[occ], h: Pose["bg"] = [-1.35, 0.5, -1.35], q = occ === "guirlande" ? 0 : 0.8 * sur, a = regarde(p, ry, ech, cible, r);
  const pose = tient(T, p, ry, ech, { bg: mixM(g0, h, occ === "paquet" ? 0.25 * q : q), bd: mixM(d0, h, occ === "paquet" || occ === "tasse" ? 0.25 * q : q), torse: t0 - 0.15 * sur, tete: [a[0] + 0.1 * w * o, a[1] + 0.22 * o * (occ === "guirlande" ? -1.4 : 1), 0.05 * sur * (i % 2 ? 1 : -1)] }, i);
  return acteur(id, p, ry, ech, pose, st, sur > 0.3 ? F("grand", "haut", "o", [0, 0]) : vis(T, i, F("normal", r > 0.5 ? "haut" : "plat", "sourire", [0, r > 0.5 ? 0 : -0.3])), { figurant: true, plus: (L, sq) => {
    revers(L, sq.tete, st); doigts(L, sq.coudeG, 1, st.peau, 0.7); doigts(L, sq.coudeD, -1, st.peau, 0.7);
    const mg = pt(sq.coudeG, [0, -0.56, 0.06]), md = pt(sq.coudeD, [0, -0.56, 0.06]), m = mv(mg, md, 0.5), f = (x: number, y: number, z: number): V3 => pt(tr(null, p, [0, ry, 0]), [x, y, z]);
    if (occ === "pelle" && q < 0.2) { const b = f(0.1, 0.16 + 0.25 * k * o, 1.05); tube(L, mv(md, mg, -0.35), b, 0.06, "#9A6A42", "bois"); bx(L, b, [0.46, 0.05, 0.42], "#5A7A9A", "tole", [0.35, ry, 0], null, undefined, false); if (o * k > 0.35) sp(L, add(b, [0, 0.12, 0]), [0.42, 0.24, 0.36], "#F4F8FF", "neige"); }
    if (occ === "pelle" && q >= 0.2) tube(L, f(0.35, 0.04, 0.7), f(-0.75, 0.04, 0.95), 0.06, "#9A6A42", "bois");
    if (occ === "paquet") { const M = tr(null, [m[0], m[1] + 0.12, m[2]], [0, ry, 0]); bx(L, [0, 0, 0.06], [0.5, 0.42, 0.44], ["#EE5E9C", "#4E9AC8", "#F0B83A"][i % 3], "papier", undefined, M, undefined, false); bx(L, [0, 0, 0.06], [0.09, 0.44, 0.46], "#FFF6E0", "papier", undefined, M, undefined, false); bx(L, [0, 0, 0.06], [0.52, 0.44, 0.09], "#FFF6E0", "papier", undefined, M, undefined, false); for (const s of [-1, 1]) sp(L, [s * 0.1, 0.27, 0.06], [0.2, 0.12, 0.12], "#FFF6E0", "papier", undefined, M); }
    if (occ === "tasse") cy(L, add(md, [0, 0.12, 0]), [0.17, 0.22, 0.17], "#F2EEE4", "lisse", undefined, null, undefined, false);
    if (occ === "guirlande") for (let j = 0; j < 9; j++) { const u = j / 8, c = add(mv(md, mg, u * 1.5 - 0.25), [0, 0.1 - 1.1 * u * (1 - u), 0]); sp(L, c, [0.24, 0.2, 0.24], "#2E7A4E", "tissu"); if (j % 2) sp(L, add(c, [0, -0.1, 0.09]), [0.1, 0.1, 0.1], ["#FFC24A", "#E04848", "#8AB8FF"][j % 3], "lum", undefined, null, 1.1); }
  } });
}
const passant = (id: string, i: number, T: number, pts: [number, number][], t0: number, v: number, g: number): ActeurM => { const j = JT(id, pts, t0, v), q = suit(j, T, 0.96, () => 0, { g }); return acteur(id, q.p, q.ry, 0.96, q.pose, PASSANTS[i], F("normal", "plat", "sourire", [0, 0]), { figurant: true, plus: (L, sq) => revers(L, sq.tete, PASSANTS[i]) }); };
const jts = new Map<string, Trajet>();
const JT = (id: string, pts: [number, number][], t0: number, v: number): Trajet => { const c = `${id}|${t0}`; return jts.get(c) ?? (jts.set(c, trajet(pts, t0, v)), jts.get(c)!); };

function calcule(d: Donnees, T: number): ActeurM[] {
  const s = seg(d, T), e = E(d), A: ActeurM[] = [];
  switch (s) {
    case "retour": { // serrée par un pull vide : elle n'ose plus bouger, le billet encore à la main
      const p: V3 = [PORTE_X - 0.02, SEUIL, 0.1], fort = fen(T, 0.45, 0.6, 0.7, 1.15), k = k01(T, 0.75, 1.15);
      const pose = tient(T, p, 0.1, ECH.lou, { bd: [-0.95 - 0.03 * Math.sin(T * 3), 0.5, -1.5], bg: [-0.42, 0.62 + 0.1 * fort, -0.75], torse: -0.06 - 0.05 * fort, tete: [mel(0.42, 0.62, k), mel(0.2, 0.0, k) - 0.05 * fort, 0.07 - 0.05 * k] }, 1);
      A.push(lou(T, p, 0.1, pose, F("grand", "haut", T > 0.45 && T < 1.0 ? "o" : "pince", [k > 0.5 ? 0.1 : -0.3, k > 0.5 ? 0 : -0.7]), { pli: [0.2, 0.75], o: { etat: { saisit: ["pull"] } }, tenu: (L, sq) => billet(L, tr(sq.coudeD, [0.02, -0.62, 0.14], [-1.75, 0.0, 0.12]), 0.22, 1.05) }));
      break;
    }
    case "pied": { // sur le seuil, billet à la main, elle le voit revenir
      const p: V3 = [PORTE_X - 0.02, SEUIL, 0.1], pl = pullDe(d, T)!, but = add(pl.p, [0, 1.1, 0]), rec = k01(T, 0.5, 1.1);
      const pose = tient(T, p, -0.28, ECH.lou, { bd: [-1.0 - 0.03 * Math.sin(T * 3), 0.12, -1.35], bg: [-0.5, 0.42, -1.0], torse: -0.05 * rec, tete: regarde(p, -0.28, ECH.lou, but, 0.75) }, 1);
      A.push(lou(T, p, -0.28, pose, F("grand", "haut", "o", [-0.6, -0.3]), { pli: [0.3, 0.75], tenu: (L, sq) => billet(L, tr(sq.coudeD, [0.02, -0.62, 0.14], [-1.75, 0.0, 0.12]), 0.22, 1.05) }));
      break;
    }
    case "panneau": {
      A.push(passant("pa0", 0, T, [[-1.15, -12], [-1.0, -2.2], [-0.3, 3]], e.c.panneau - 1.7, 2.2, 1), passant("pa1", 1, T, [[-3.0, -4.6], [-2.9, -14]], e.c.panneau - 1.0, 1.9, 2));
      break;
    }
    case "cadeau": { // il compte ses sous ; la peluche qu'il a vendue se plante derrière lui
      const p = VENDEUR, k = k01(T, e.sent - 0.12, e.sent + 0.12), k2 = k01(T, e.sent + 0.55, e.sent + 0.8), c = Math.sin(T * 8);
      const pose = tient(T, p, 0.12, 1, { torse: 0.05 - 0.06 * k, bg: mixM([-0.72, -0.16, -1.42], [-0.62, 0.02, -1.3], k), bd: mixM([-0.78, -0.14 - 0.03 * c, -1.42 + 0.08 * c], [-0.62, 0.02, -1.3], k), tete: [-0.42 * k2, mel(0.3, -0.04, k), 0.05 * k2] }, 2);
      const f: Face = T < e.sent ? vis(T, 2, F("joie", "haut", "sourire", [0, -0.4], ["joues", "moustache"])) : F(T < e.sent + 0.5 ? "grand" : "plisse", T < e.sent + 0.5 ? "haut" : "inquiet", T < e.sent + 0.5 ? "pince" : "force", [T < e.sent + 0.25 ? 0 : -0.9, 0], ["moustache", "sueur"]);
      A.push(acteur("vendeur", p, 0.12, 1, pose, VENDEUR_S, f, { plus: (L, sq) => {
        doigts(L, sq.coudeG, 1, VENDEUR_S.peau, 0.6); doigts(L, sq.coudeD, -1, VENDEUR_S.peau, 0.6);
        for (let i = 0; i < 3; i++) billet(L, tr(sq.coudeG, [-0.12 - 0.02 * i, -0.62, 0.12 + 0.02 * i], [-1.7, 0.1 * i, 0.3 - 0.28 * i]), 0.12, 0.85); billet(L, tr(sq.coudeD, [0.08, -0.62, 0.14], [-1.7, 0.1, -0.2 + 0.1 * c]), 0.15, 0.85);
      } }));
      const ps = trotte(PELUCHE(d), T).p, c0: V3 = [ps[0], 1.5, ps[2]];
      A.push(habitant(T, "h1", 0, [-0.85, 0, -4.4], -0.5, "pelle", e.peluche - 1.35, c0, e.peluche + 0.08), habitant(T, "h2", 1, [-2.0, 0, -9.6], 0.1, "paquet", e.peluche - 1.95, c0, e.peluche + 0.2), habitant(T, "h3", 2, [-3.55, 0, -7.7], 0.35, "tasse", e.peluche - 2.4, c0, e.peluche + 0.27), habitant(T, "h4", 3, [-0.9, 0, -7.4], -0.25, "guirlande", e.peluche - 2.2, c0, e.peluche + 0.14));
      A.push(passant("pa1", 1, T, [[-3.0, -26], [-2.8, -11]], e.c.cadeau - 1.2, 2.0, 2));
      break;
    }
    case "grillepain": {
      const p: V3 = [-2.55, 0, -1.4], sq0 = tient(T, p, 0.75, 0.98, { bg: [-0.62, 0.1, -1.3], bd: [-0.62, 0.1, -1.3] }, 1), k = k01(T, e.c.grillepain + 1.5, e.c.grillepain + 2.0);
      A.push(acteur("lecteur", p, 0.75, 0.98, { ...sq0, tete: [mel(0.1, 0.35, k), mel(0.3, 0.2, k), 0] }, PASSANTS[2], F("normal", "plat", "ferme", [0.4, -0.4], ["lunettes"]), { plus: (L, sq) => { // il lit son journal : ça n'étonne plus personne
        const a = pt(sq.coudeG, [0, -0.55, 0.05]), b = pt(sq.coudeD, [0, -0.55, 0.05]), m = mv(a, b, 0.5), M = tr(null, [m[0], m[1] + 0.12, m[2]], [-0.45, 0.75, 0], 1, "YXZ"); for (const x of [-1, 1]) bx(L, [x * 0.29, 0, 0.03], [0.58, 0.74, 0.015], "#EFEBDF", "papier", [0, x * 0.22, 0], M, undefined, false);
        for (let i = 0; i < 10; i++) bx(L, [(i % 2 ? 1 : -1) * 0.29, 0.26 - 0.12 * Math.floor(i / 2), 0.062], [0.44, i < 2 ? 0.07 : 0.03, 0.01], "#4A4E58", "papier", [0, (i % 2 ? 1 : -1) * 0.22, 0], M, undefined, false);
      } }));
      const g = trotte(GP_J(d), T).p, c0: V3 = [g[0], 0.9, g[2]], g0 = e.c.grillepain;
      A.push(habitant(T, "h1", 0, [0.45, 0, -7.5], -0.45, "pelle", g0 + 0.25, c0, g0 + 1.15), habitant(T, "h2", 1, [-0.55, 0, -10.4], -0.15, "paquet", g0 + 0.12, c0, g0 + 1.3), habitant(T, "h4", 3, [1.5, 0, -8.8], -0.4, "guirlande", g0 + 0.45, c0, g0 + 1.4), habitant(T, "h3", 2, [-0.75, 0, -12.7], 0.0, "tasse", g0 + 0.2, c0, g0 + 1.22));
      A.push(passant("pa1", 1, T, [[-2.0, -13.4], [-2.0, -24]], e.c.grillepain - 0.8, 1.8, 2));
      break;
    }
    case "boude": break;
    case "veux": {
      const pl = pullDe(d, T)!, Fo = geo(pl), k = k01(T, e.vexe - 0.7, e.vexe - 0.3), p = LOU_V;
      const pose0 = tient(T, p, 0, ECH.lou, { torse: -0.07, tete: [mel(-0.1, 0.55, k), mel(0.16, -0.12, k), mel(0.12, -0.1, k)] }, 3), pose = saisir(p, 0, ECH.lou, pose0, { g: add(Fo.epG, [0.03, 0.12, -0.06]), d: add(Fo.epD, [-0.03, 0.12, -0.06]) });
      A.push(lou(T, p, 0, pose, k < 0.5 ? F("plisse", "colere", "pince", [-0.1, -0.7]) : F("ferme", "haut", "pince", [0.6, 0.4]), { pli: [0.8, 0.8] }));
      break;
    }
    case "miroir": { // de dos à gauche ; son reflet nous fait face
      const z = MIR_Z, p: V3 = [-1.45, 0, z], i = e.moche.filter((x) => T > x).length, h = fen(T, e.moche[2] - 0.1, e.moche[2] + 0.1, 99, 100), bal = 0.05 * Math.sin(T * 5);
      const haut: Haut = { bg: mixM([-0.25, 0.28 + bal, -0.1], [-0.75, 0.75, -0.3], h), bd: mixM([-0.25, 0.28 - bal, -0.1], [-0.75, 0.75, -0.3], h), tete: [0, i === 0 ? 0.28 : 0.08, i === 1 ? 0.12 : i > 1 ? -0.08 : 0], torse: 0.03 };
      const f = i === 0 ? F("grand", "inquiet", "pince", [0, -0.6]) : i < 3 ? F("grand", "inquiet", "force", [0, -0.2]) : F("plisse", "triste", "langue", [0, 0]);
      const ryD = -PI / 2, ryR = PI / 2, r: V3 = [MIR_X - (p[0] - MIR_X), 0, z];
      const hr: Haut = { ...haut, bg: haut.bd, bd: haut.bg, tete: [0, haut.tete![1], -(haut.tete![2] ?? 0)] };
      A.push(lou(T, p, ryD, tient(T, p, ryD, ECH.lou, haut, 1), f, { style: PULLEE, nu: true }));
      const R = acteur("reflet", r, ryR, ECH.lou, tient(T, r, ryR, ECH.lou, hr, 1), PULLEE, { ...f, traits: ["cils", "taches"] }, { figurant: false, plus: (L, sq) => { doigts(L, sq.coudeG, 1, LOU.peau, 0.4); doigts(L, sq.coudeD, -1, LOU.peau, 0.4); } });
      A.push(R);
      break;
    }
    case "traine": { // elle marche, met le pied sur sa manche
      const j = TRAVERSE(d), tb = fen(T, e.trebuche, e.trebuche + 0.14, e.trebuche + 0.5, e.trebuche + 1.0), q = suit(j, T, ECH.lou, () => 0, { amp: 0.35, g: 1 });
      A.push(lou(T, q.p, q.ry, { ...q.pose, torse: (q.pose.torse ?? 0) + 0.32 * tb, bg: mixM(q.pose.bg, [-0.9, 0.7, -0.3], tb), bd: mixM(q.pose.bd, [-0.9, 0.7, -0.3], tb) }, F(tb > 0.3 ? "grand" : "plisse", tb > 0.3 ? "haut" : "colere", tb > 0.3 ? "o" : "pince", [0, -0.5]), { style: PULLEE, nu: true }));
      break;
    }
    case "bateau": {
      const q = poseTricot(T), re = Math.sin(T * 9.5) * 0.2;
      A.push(papa(PAPA_C, 0.1, q.pose, F("bas", "doux", "langue", [re, -0.7], ["joues", "sueur"]), { pli: [0.95, 0.95], o: { posture: "assis" }, tenu: (L) => aiguilles(L, q.g, q.d, T) }));
      break;
    }
    case "mesure": {
      const k = k01(T, e.pile0 - 0.05, e.pile0 + 0.2);
      A.push(papa(PAPA_C, 0.1, poseMesure(d, T), k > 0.5 ? F("joie", "doux", "sourire", [0, 0], ["joues", "rides"]) : F("bas", "haut", "langue", [0.6, -0.4], ["joues"]), { pli: [0.12, 0.7], o: { posture: "assis" } }));
      break;
    }
    case "vend": {
      const p: V3 = [0.05, 0, 0.12], k = k01(T, e.fourre - 0.25, e.fourre), pl = pullDe(d, T), tap = k01(T, e.scotch - 0.25, e.scotch), ca: V3 = [0.05, 1.42, 0.95];
      const g: V3 = pl ? mv(add(ca, [0.3, 0.05, -0.1]), add(ptM(bout(pl, "g", 0.55)), [0, 0.05, -0.06]), (1 - tap) * k) : add(ca, [0.26, 0.02, 0.0]), dr = add(ca, [-0.26, 0.02 + 0.1 * (1 - k), 0.05 * tap]);
      const p0 = tient(T, p, 0, ECH.lou, { torse: 0.16 + 0.05 * k, tete: [0.22 * (1 - tap), 0.14, 0] }, 2);
      A.push(lou(T, p, 0, saisir(p, 0, ECH.lou, p0, { g, d: dr }), T < e.scotch ? F("plisse", "colere", "force", [0.5, -0.6], ["sueur"]) : F("joie", "haut", "sourire", [0, 0], ["joues"]), { pli: [0.3, 0.2], o: { etat: { saisit: ["colis", "table"] } } }));
      break;
    }
    case "carte": { // la dame, au bout du pays
      const k = k01(T, e.livre - 0.35, e.livre), ry = 0.12, pose = tient(T, DAME_P, ry, 0.44, { bg: mixM([-0.3, 0.3, -0.5], [-0.75, 0.12, -0.75], k), bd: mixM([-2.3 + 0.3 * Math.sin(T * 9), 0.35, -0.4], [-0.75, 0.12, -0.75], k), tete: [0.1, 0.05, 0] });
      A.push(acteur("dame", DAME_P, ry, 0.44, pose, DAME, F("joie", "haut", "rire", [0, 0], ["joues"]), { ouv: 0 }));
      break;
    }
    case "bon": { // affalée au bord du lit, contente d'elle ; puis la photo de papa la regarde
      const p: V3 = [0.98, 0, -1.56], k = k01(T, e.pages[1] - 0.15, e.pages[1] + 0.25), c = Math.sin(T * 3.4), b0 = assisSur(T, LIT_H + 0.145, ECH.lou, 0.4);
      const pose: Pose = { ...b0, torse: mel(-0.1, 0.04, k), jg: [b0.jg[0], 0.05, mel(1.1 + 0.25 * c, 1.35, k)], jd: [b0.jd[0], 0.05, mel(1.1 - 0.25 * c, 1.35, k)], bg: mixM([0.62, 0.32, -0.2], [0.35, 0.3, -0.3], k), bd: mixM([-1.15 + 0.06 * c, 0.05, -1.25], [-0.72, 0.05, -1.0], k), tete: [mel(0.02, -0.72, k), mel(-0.08, -0.1, k), mel(0.06, 0, k)] };
      A.push(lou(T, p, 0.1, pose, k < 0.5 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : F("normal", "inquiet", "pince", [-0.8, 0.5]), { pli: [0.1, 0.8], o: { posture: "assis" }, tenu: (L, sq) => billet(L, tr(sq.coudeD, [0.02, -0.62, 0.14], [-1.75, 0.0, 0.15 * c]), 0.2, 1.0) }));
      break;
    }
    case "toc1": case "toc3": break;
    case "toc2": { // elle s'arrête net, la tasse à la main
      const p: V3 = [0.15, 0, 1.25], k = k01(T, e.toc[1] + 0.02, e.toc[1] + 0.14), k2 = k01(T, e.toc[1] + 0.2, e.toc[1] + 0.5), pose = tient(T, p, 0.12, ECH.lou, { bg: [-0.82, -0.1, -1.3], bd: [-0.82, -0.1, -1.3], tete: [mel(-0.1, 0.62, k2), mel(0.24, -0.05, k), 0.0], torse: 0.03 - 0.05 * k }, 4);
      const tz: V3 = [p[0] + 0.07, 1.22 + 0.01 * Math.sin(T * 2), p[2] + 0.62], pt2 = saisir(p, 0.12, ECH.lou, pose, { g: add(tz, [0.17, 0, -0.02]), d: add(tz, [-0.17, 0, -0.02]) });
      A.push(lou(T, p, 0.12, pt2, k < 0.5 ? F("bas", "plat", "sourire", [0, -0.6]) : F("grand", "haut", "pince", [0.95, 0.0]), { pli: [0.5, 0.5], tenu: (L) => tassePleine(L, tz) }));
      break;
    }
    case "trempe": case "trou": case "ticket": case "pourquoi": case "taille": case "leve": {
      const p = LOU_E, but = PULL_E, ry0 = vers(p, but), pl = pullDe(d, T);
      if (s === "trou" || s === "ticket") break; // hors champ : plans serrés sur le pull
      if (s === "pourquoi") { // elle crie
        const ci = dit(d, T, 7, 0, 4), h = 0.5 + 0.5 * Math.sin(T * 13), pose = tient(T, p, ry0, ECH.lou, { torse: 0.1 + 0.03 * h, bg: [-0.72, 0.6, -1.25 - 0.1 * h], bd: [-0.78, 0.55, -1.2 + 0.1 * h], tete: [0.0, 0.06 - 0.05 * h, -0.05] }, 1, 0.5);
        A.push(lou(T, p, ry0, pose, F("grand", "colere", ci ? "rire" : "force", [0, -0.3], ["joues"], 1), { ouv: ci, pli: [0.1, 0.1] }));
      } else if (s === "taille") {
        const k = k01(T, t(d, 7, 6), t(d, 7, 6) + 0.2) * (1 - k01(T, e.lache + 0.1, e.lache + 0.7)), pose = tient(T, p, ry0, ECH.lou, { torse: 0.08 * k, bg: mixM([-0.05, 0.12, -0.2], [-1.35, 0.1, -0.12], k), bd: mixM([0, 0.14, -0.2], [0.25, 0.3, -0.7], k), tete: [0, 0.2, 0] }, 1);
        A.push(lou(T, p, ry0, pose, F("grand", "colere", "rire", [0, -0.4]), { ouv: dit(d, T, 7, 5, 10), pli: [0.9, 0.9] }));
      } else if (s === "trempe") A.push(lou(T, p, ry0, tient(T, p, ry0, ECH.lou, { tete: [0, 0.22, 0] }, 1), F("grand", "haut", "o", [0, -0.4])));
      else { // les manches montent : elle lève les yeux
        const k = k01(T, e.leve, e.haut), st = k01(T, e.souffle, e.leve), pose = tient(T, p, ry0 + 0.0, ECH.lou, { torse: 0.02 - 0.1 * k, bg: mixM([0, 0.14, -0.2], [-0.2, 0.34, -0.4], k), bd: mixM([0, 0.14, -0.2], [0.15, 0.2, -0.3], k), tete: [0.42 * st, mel(0.24, -0.42, k), 0] }, 1);
        A.push(lou(T, p, ry0, pose, F("grand", "haut", "o", [0.3, mel(-0.3, 0.7, k)], ["joues"], 1)));
      }
      void pl;
      break;
    }
    case "autour": case "tour": case "comprend": A.push(louCalin(d, T)); break;
    case "papa": {
      if (!souvenir(d, T)) { A.push(louCalin(d, T)); break; }
      // même place que contre le pull, dos contre lui : ses bras à lui font pile le tour, on voit leurs deux visages
      const p: V3 = [LOU_G[0], 0, LOU_G[2] + 0.05], r = 0.02 * Math.sin(T * 1.9), pp: V3 = [PULL_E[0] - 0.02, 0, PULL_E[2] - 0.12], m: V3 = [p[0], 0.8 + r, p[2] + 0.36];
      const po = saisir(pp, 0, ECH.papa, genouxPapa(T), { g: add(m, [0.1, 0.05, 0]), d: add(m, [-0.1, -0.05, 0.05]) }), sp0 = squelette(pp, 0, po, ECH.papa);
      const q = saisir(p, 0, ECH.lou, genoux({ torse: 0.02 + r, tete: [0.16, -0.06, 0.13] }), { g: pt(sp0.coudeG, [0.0, -0.36, 0.3]), d: pt(sp0.coudeD, [0.0, -0.36, 0.3]) });
      A.push(lou(T, p, 0, q, F("ferme", "doux", "doux", [0, 0], ["joues"], 1), { o: { posture: "genoux", etat: { touche: ["papa"] } }, pli: [0.5, 0.5] }));
      A.push(papa(pp, 0, po, F(T > e.fondu + 1.0 ? "ferme" : "bas", "triste", "doux", [0.2, -0.5], ["joues", "rides"], 1), { pli: [0.25, 0.25], o: { posture: "genoux", etat: { touche: ["lou"] } } }));
      break;
    }
    case "visio": { // le vrai papa, en petit, derrière l'écran
      const c = TEL_C, ech = 0.36, parle = dit(d, T, 11, 0, 6), k = k01(T, t(d, 11, 3) - 0.15, t(d, 11, 3) + 0.2), p: V3 = [c[0] + 0.02, c[1] - 0.86, c[2] - 0.225];
      const pose: Pose = respire({ y: 0, torse: 0.05, tete: [0.05 - 0.06 * k, 0.02 + 0.05 * k, mel(0.08, -0.1, k)], jg: [1.45, 0, 0], jd: [1.45, 0, 0], bg: [0.1, 0.05, -0.2], bd: [0.1, 0.05, -0.2] }, T, 0, 0.1);
      A.push(papa(p, 0, pose, vis(T, 5, F(k > 0.5 ? "plisse" : "normal", k > 0.5 ? "triste" : "doux", parle ? "rire" : "doux", [0, 0.05], ["joues", "rides"], k > 0.5 ? 2 : 1)), { ech, ouv: parle, o: { etat: { enLair: true, fond: true } } }));
      break;
    }
    case "huit": break;
    case "serre": {
      const j = COURSE(d), q = suit(j, T, ECH.lou, () => 0, { amp: 1.2 }), a = k01(T, e.contact - 0.22, e.contact + 0.05), p = q.p, pl = pullDe(d, T), r = 0.02 * Math.sin(T * 1.9), cote = k01(T, e.contact, e.ferme + 0.1), at = p;
      let pose = q.pose;
      if (T > e.contact - 0.35) { pose = mixP(q.pose, { ...q.pose, bg: [-1.5, 0.35, -0.3], bd: [-1.5, 0.35, -0.3] }, k01(T, e.contact - 0.35, e.contact - 0.05)); if (T > j.t1 + 0.24) pose = tient(T, at, q.ry, ECH.lou, { bg: pose.bg, bd: pose.bd }); }
      if (pl && T > e.contact - 0.15) { const Fo = geo(pl); pose = saisir(at, q.ry, ECH.lou, pose, { g: add(Fo.epD, [0.02, -0.62, 0.26]), d: add(Fo.epG, [-0.04, -0.4, 0.28]) }, a); }
      pose = { ...pose, torse: (pose.torse ?? 0) + 0.1 * a + r, tete: [mel(0, 1.66, cote), mel(-0.12, 0.04, cote), -0.1 * cote] };
      A.push(lou(T, at, q.ry, pose, T < e.contact ? F("joie", "haut", "rire", [0, 0.3], ["joues"]) : F("ferme", "doux", "doux", [0, 0], ["joues"], T > t(d, 12, 13) ? 1 : 0), { ouv: T < e.contact - 0.1 ? 1 : 0, o: { etat: { saisit: ["lit"] } } }));
      break;
    }
    case "abonne": case "question": {
      { const c0: V3 = [0.4, 1.8, -0.6], a0 = e.abonne + 0.1; A.push(habitant(T, "h1", 0, [-1.35, 0, -4.6], 0.15, "salue", a0, c0, e.toast + 0.12), habitant(T, "h2", 1, [-0.8, 0, -6.0], 0.1, "paquet", a0 + 0.2, c0, e.toast + 0.2), habitant(T, "h4", 3, [-2.2, 0, -7.0], 0.2, "salue", a0 + 0.12, c0, e.toast + 0.26), habitant(T, "h5", 4, [-1.2, 0, -8.3], 0.1, "tasse", a0 + 0.3, c0, e.toast + 0.16)); }
      const p = LOU_F, pl = pullDe(d, T)!, m = ptM(bout(pl, "g")), k = s === "question" ? 1 : k01(T, e.abonne + 0.2, e.abonne + 0.7), y = Math.sin(T * 6.4), re = s === "question" ? k01(T, e.signe - 0.1, e.signe + 0.3) * (1 - k01(T, e.signe + 1.1, e.signe + 1.5)) : 0;
      const p0 = tient(T, p, -0.1, ECH.lou, { bg: s === "question" ? [0.02, 0.1, -0.15] : mixM([0, 0.1, -0.1], [-2.5 + 0.12 * y, 0.35, -0.4], k), roulis: 0.02 * y * (s === "question" ? 0 : 1), tete: [mel(0, -0.75, re), -0.04, 0.05] }, 2);
      const pose = s === "question" ? saisir(p, -0.1, ECH.lou, p0, { d: m }) : { ...p0, bd: [-0.4, 0.14, -0.7] as Pose["bd"] };
      A.push(lou(T, p, -0.1, pose, s === "question" ? F(re > 0.4 ? "joie" : "normal", "haut", "sourire", [0, 0], ["joues"]) : vis(T, 1, F("joie", "haut", "sourire", [0, 0], ["joues"])), { pli: [0.2, 0.6] }));
      break;
    }
  }
  return A;
}
export const MIR_X = -3.0, MIR_Z = 0.7;
export const TEL_C: V3 = [CALIN_CH[0], CALIN_CH[1] + 0.52, CALIN_CH[2] + 0.88];
/** Lou en pyjama de laine : les bras prennent la couleur du pull porté. */
const PULLEE: Style = { ...LOU, tenue: "tshirt", haut: "#2C8A55", c2: "#2C8A55", mhaut: "laine", bas: "#D8573A", bras: false };
const genouxPapa = (T: number): Pose => ({ y: -0.33, torse: 0.2 + 0.015 * Math.sin(T * 1.9), tete: [-0.1, 0.06, -0.12], jg: [-0.1, 0.12, 1.67], jd: [-0.1, 0.12, 1.67], bg: [-1.2, 0.0, -0.6], bd: [-1.2, 0.0, -0.6] });
/** Deux aiguilles minuscules dans d'énormes poings. */
function aiguilles(L: ListeO, g: V3, d: V3, T: number): void {
  const m = mv(g, d, 0.5), c = 0.05 * Math.sin(T * 9.5);
  tube(L, add(g, [0.1, 0.16, 0.12]), add(m, [-0.2, 0.34 + c, 0.3]), 0.05, "#E9EDF2", "metal"); tube(L, add(d, [-0.1, 0.16, 0.12]), add(m, [0.2, 0.34 - c, 0.34]), 0.05, "#E9EDF2", "metal");
  sp(L, add(g, [0.12, 0.19, 0.11]), [0.09, 0.09, 0.09], "#C8402E", "lisse"); sp(L, add(d, [-0.12, 0.19, 0.11]), [0.09, 0.09, 0.09], "#C8402E", "lisse");
}
function tassePleine(L: ListeO, p: V3): void { cy(L, p, [0.3, 0.3, 0.3], "#EE5E9C", "lisse", undefined, null, undefined, false); cy(L, add(p, [0, 0.152, 0]), [0.25, 0.01, 0.25], "#5A3420", "lisse", undefined, null, undefined, false); for (let i = 0; i < 3; i++) bx(L, add(p, [-0.06 + 0.06 * i, 0.17, 0.03 * (i % 2)]), [0.07, 0.05, 0.07], "#FFF6EE", "mat", [0, i, 0], null, undefined, false); }
void alea; void G;
