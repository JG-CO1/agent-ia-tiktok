/**
 * « Les tentes se souviennent » (camping-ombres) — qui est là, à chaque instant : Alma et Marc en vrai (`acteurs`), et les OMBRES sur les toiles (`ombresDe`).
 * Une ombre et un vrai personnage jouent les mêmes gestes, par les mêmes fonctions (gestes.ts). PUR.
 */
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, sp, tube, type ListeO } from "../atelier/dessin";
import { assisSur, mixP, plante, regarde, respire, saisir, suit } from "../physique/mouvement";
import { debout } from "../fleurs/poses";
import * as G from "./gestes";
import { E, EA, ECOUTE, EM, ETES, H, H_TAB, MINI, PI, QUAI, T_ALMA, T_MARC, T_PRES, alea, bavarde, borne, dit, eteDe, fen, k01, lisse, mel, pt, t, tr, trajets, type Donnees, type Ete, type M4, type Pose, type V3 } from "./histoire";
import { profil, type Ombre } from "./ombres";

// ------------------------------------------------------------------ Apparences
const PEAU_A = "#F2C09A", PEAU_M = "#E6B088";
export const BOTTE = "#E8483C";
export const ALMA: Style = { peau: PEAU_A, poil: "#7A3E22", coupe: "long", iris: "#3E8A5A", tenue: "hoodie", haut: "#F0AE2C", bas: "#4A78C8", pied: BOTTE, semelle: "#F6E7C8", c2: "#FFD77A" };
const marc = (e: Ete): Style => ({ peau: PEAU_M, poil: "#4A3226", coupe: "court", iris: "#5A4632", tenue: "veste", haut: e === 1 ? "#3A78B0" : e === 2 ? "#A8503C" : "#3E9A62", bas: "#5A5470", pied: "#8A5430", semelle: "#EAD9B8", c2: "#F2E6CC", mhaut: "laine", carrure: 1.06, acc: e === 1 ? ["casquette"] : e === 2 ? ["bonnet"] : [], c3: e === 1 ? "#E8B23A" : "#2E5A8A" });
export const MARC: Record<Ete, Style> = { 1: marc(1), 2: marc(2), 3: marc(3) };
const TR_A = ["taches", "cils", "joues"] as const, TR_M = ["barbe"] as const;
const fa = (y: Parameters<typeof F>[0], s: Parameters<typeof F>[1], b: Parameters<typeof F>[2], r?: [number, number], l: 0 | 1 | 2 = 0): Face => F(y, s, b, r, [...TR_A], l);
const fm = (y: Parameters<typeof F>[0], s: Parameters<typeof F>[1], b: Parameters<typeof F>[2], r?: [number, number], l: 0 | 1 | 2 = 0): Face => F(y, s, b, r, [...TR_M], l);
/** Clignement naturel. */
const cl = (f: Face, T: number, g = 0): Face => { const u = (T * 0.31 + g) % 1; return u < 0.035 && f.yeux !== "joie" ? { ...f, yeux: "ferme" } : f; };

/** Les tiges des bottes de pluie. */
const bottes = (L: ListeO, sq: { genouG: M4; genouD: M4 }): void => { for (const g of [sq.genouG, sq.genouD]) { bx(L, [0, -0.2, 0], [0.45, 0.28, 0.47], BOTTE, "lisse", undefined, g, undefined, false); bx(L, [0, -0.07, 0], [0.48, 0.05, 0.5], "#FFF2DC", "lisse", undefined, g, undefined, false); } };
/** Les lunettes rondes, en volume : `dy` = glissées sur le nez ; `M` = ailleurs que sur son visage (dans sa main). */
export function monture(L: ListeO, M: M4, r: number, c: string, dy = 0, branches = true): void {
  const n = 12, y = 0.431 + dy, z = 0.44 - dy * 0.6;
  for (const s of [-1, 1]) {
    const P = Array.from({ length: n + 1 }, (_, i): V3 => { const q = (i * 2 * PI) / n; return pt(M, [s * 0.158 + r * Math.cos(q), y + r * Math.sin(q), z]); });
    for (let i = 0; i < n; i++) tube(L, P[i], P[i + 1], 0.042, c, "lisse");
    if (branches) tube(L, pt(M, [s * (0.158 + r), y + 0.02, z]), pt(M, [s * 0.44, 0.45, -0.02]), 0.035, c, "lisse");
  }
  tube(L, pt(M, [-0.158 + r, y + 0.02, z]), pt(M, [0.158 - r, y + 0.02, z]), 0.036, c, "lisse");
}
/** L'index tendu, au bout du poing droit, vers le coin de la monture. */
const doigt = (L: ListeO, sq: { coudeD: M4; tete: M4 }, k: number, peau: string): void => { if (k < 0.06) return; const a = pt(sq.coudeD, [0, -0.47, 0.02]), b = pt(sq.tete, [-0.31, 0.37, 0.49]), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, u = Math.min(1, 0.36 / l) * k; tube(L, a, [mel(a[0], b[0], u), mel(a[1], b[1], u), mel(a[2], b[2], u)], 0.1, peau, "peau"); };

type Opt = Partial<ActeurM>;
const alma = (p: V3, ry: number, pose: Pose, face: Face, o: Opt = {}, ech = EA): ActeurM => acteur("alma", p, ry, ech, pose, ALMA, face, { ...o, plus: (L, sq, T) => { bottes(L, sq); o.plus?.(L, sq, T); } });
/** Marc, vrai : `lun` = décalage de ses lunettes, null = il ne les porte pas. */
const marcV = (p: V3, ry: number, pose: Pose, face: Face, ete: Ete, lun: number | null = 0, index = 0, o: Opt = {}): ActeurM => acteur("marc", p, ry, EM, pose, MARC[ete], face, { ...o, plus: (L, sq, T) => { if (lun !== null) monture(L, sq.tete, ETES[ete].r, ETES[ete].lun, lun); doigt(L, sq, index, PEAU_M); o.plus?.(L, sq, T); } });

// ------------------------------------------------------------------ Poses de repos
/** À genoux, le dos rond, les mains devant (Marc, son ombre, et Alma qui l'imite). */
export const genoux = (T: number, g = 0, dos = 0.17): Pose => { const r = 0.02 * Math.sin(T * 1.7 + g); return { y: -0.27, torse: dos + r, tete: [0, -0.1 - r, 0], jg: [0.02, 0.05, 1.5], jd: [-0.05, 0.05, 1.55], bg: [-0.35 + r, 0.05, -0.75], bd: [-0.4 - r, 0.05, -0.8], pg: 2.7, pd: 2.7 }; };
/** Le même, posé sur un vrai sol : le pied suit le tibia. */
const genouxSol = (T: number, g = 0, dos = 0.1): Pose => ({ ...genoux(T, g, dos), jg: [0.02, 0.05, 1.5], jd: [0.0, 0.05, 1.5], pg: 1.4, pd: 1.4, y: -0.25 });
const voute = (T: number, g = 0): Pose => { const p = respire(debout(T, g), T, g); return { ...p, torse: (p.torse ?? 0) + 0.14, tete: [0, -0.1, 0], bg: [-0.12, 0.08, -0.35], bd: [-0.12, 0.08, -0.35] }; };

// ------------------------------------------------------------------ LES OMBRES
/** Une ombre et la toile qui la porte. */
export type OmbrePosee = Ombre & { toile: "A" | "rouge" | "verte" | "violette" | "bleue" | "jaune" | "pins" | "eau" };
const OF = F("normal", "doux", "ferme");
const SIL_M: Record<Ete, Style> = MARC;
type Spec = { id: string; toile?: OmbrePosee["toile"]; x: number; y?: number; sens?: 1 | -1; ech: number; ete?: Ete; k?: number; ouv?: number; base?: Pose };
/** L'ombre de Marc, à genoux par défaut : repos + gestes. */
function ombreMarc(T: number, s: Spec, C: G.Calque[]): OmbrePosee {
  const j = G.jouer(s.base ?? genoux(T, 0), C), sens = s.sens ?? 1, ete = s.ete ?? 3;
  return { toile: s.toile ?? "A", a: profil(s.id, s.x + sens * j.avance * s.ech, s.y ?? 0.02, sens, s.ech, j.pose, SIL_M[ete], OF), k: s.k ?? 1, ouv: s.ouv ?? 0, lun: j.lun, index: j.index, pouce: j.pouce, ouverte: j.ouverte };
}
function ombreAlma(T: number, s: Spec, C: G.Calque[]): OmbrePosee {
  const j = G.jouer(s.base ?? genoux(T, 1.3, 0.1), C), sens = s.sens ?? 1;
  return { toile: s.toile ?? "A", a: profil(s.id, s.x + sens * j.avance * s.ech, s.y ?? 0.02, sens, s.ech, j.pose, ALMA, OF), k: s.k ?? 1, ouv: s.ouv ?? 0, lun: null, index: 0, pouce: j.pouce, ouverte: j.ouverte };
}
/** Place et taille de l'ombre de Marc sur la toile orange, et de celle d'Alma. */
export const XO = -1.3, EO = 1.3, XOA = -1.1, EOA = 1.2;
/** Les trois étés côte à côte. */
export const TROIS: Record<Ete, { x: number; ech: number }> = { 3: { x: 0.7, ech: 0.98 }, 2: { x: -0.66, ech: 0.98 }, 1: { x: -2.02, ech: 0.9 } };
/** Une voix sans son : la bouche s'ouvre et se ferme doucement (on n'entend pas, on voit). */
const murmure = (T: number, g = 0): number => Math.max(0, 0.9 * Math.sin(T * 7 + g) + 0.5 * Math.sin(T * 11.3 + 2 * g));
/** Tous les gestes de Marc en ombre, dans l'ordre : une seule partition, du premier « Bon » à « je suis pas loin ». */
function partition(d: Donnees, T: number): G.Calque[] {
  const e = E(d);
  return [
    G.lunettes(T - e.lunOmbre),
    G.cheveux(T - e.bon, e.non1 - e.bon - 0.86), G.non(T - e.non1, 1.25),
    G.pouce(T - e.pouce, 0.16), G.check(T - e.check), G.front(T - e.front1, 0.62),
    G.tend(T - e.sac - 0.15, 0.55), G.non(T - e.sac - 1.35, 0.8), G.pouce(T - e.rep - 0.2, 0.3), G.front(T - e.rep - 0.95, 0.3),
    G.coeur(T - e.pere - 0.1, 0.75), G.tend(T - e.mais, e.loin - e.mais - 0.75), G.coeur(T - e.loin, 1.4),
  ];
}
/** « Je suis pas loin » : la main tendue, puis sur le cœur (le même geste, trois étés). */
export const DUREE_PHRASE = 2.7;
export const phrase = (u: number): G.Calque[] => { const v = ((u % DUREE_PHRASE) + DUREE_PHRASE) % DUREE_PHRASE; return [G.tend(v, 0.25), G.coeur(v - 0.95, 0.9)]; };
const bouchePhrase = (T: number, u: number): number => { const v = ((u % DUREE_PHRASE) + DUREE_PHRASE) % DUREE_PHRASE; return v < 1.9 ? murmure(T) : 0; };

/** Les objets d'ombre : brosse, cartes, oreiller. */
const plat = (L: ListeO, p: V3, s: [number, number], r = 0): void => bx(L, p, [s[0], s[1], 0.02], "#000000", "mat", [0, 0, r]);
function voisins(d: Donnees, T: number): OmbrePosee[] {
  const e = E(d), R: OmbrePosee[] = [], st = (o: Partial<Style>): Style => ({ peau: "#E0A880", poil: "#5A3A2A", coupe: "court", tenue: "pyjama", haut: "#C84A3A", bas: "#C84A3A", pied: "#5A3A2A", ...o });
  const pose = (toile: OmbrePosee["toile"], id: string, x: number, sens: 1 | -1, ech: number, p: Pose, style: Style, o: Partial<Ombre> = {}, y = 0.02): void => { R.push({ toile, a: profil(id, x, y, sens, ech, p, style, OF), k: 1, ouv: 0, lun: null, ...o }); };
  // rouge : le monsieur en caleçon long chante dans sa brosse
  { const s = Math.sin(T * 4.1), b = Math.max(0, Math.sin(T * 5.3)), base: Pose = { ...debout(T), torse: -0.1 + 0.07 * s, tete: [0, -0.2 - 0.12 * b, 0], bg: [-2.2 + 0.25 * s, 0.1, -0.35], bd: [-1, 0, -1], jg: [-0.12 - 0.06 * s, 0, 0.1], jd: [0.14, 0, 0.05] };
    const j = G.jouer(base, [{ k: 1, vise: [-0.2, 0.06, 0.66] }]);
    pose("rouge", "chanteur", -0.42 + 0.1 * s, 1, 1.24, { ...j.pose, y: 0.02 }, st({ carrure: 1.5, acc: ["bonnet"], c3: "#FFFFFF" }), { ouv: 0.5 + 1.5 * b, tenu: (L, m, k) => { plat(L, [m[0] + 0.03 * k, m[1] + 0.02 * k, 0], [0.09 * k, 0.6 * k], -0.25); plat(L, [m[0] + 0.12 * k, m[1] + 0.36 * k, 0], [0.24 * k, 0.32 * k], -0.25); } }); }
  // verte : une partie de cartes vieille de vingt ans ; quelqu'un triche
  { const k = k01(T, e.triche, e.triche + 0.34), c = k01(T, e.cache, e.cache + 0.42), pris = k01(T, e.vus + 0.35, e.vus + 0.8), jeu = (L: ListeO, m: V3, q: number, n = 3, s = 1): void => { for (let i = 0; i < n; i++) plat(L, [m[0] + s * (0.1 + 0.11 * (i - 1)) * q, m[1] + 0.27 * q, 0], [0.17 * q, 0.34 * q], -s * 0.32 * (i - 1)); };
    const J: Array<[string, number, 1 | -1, Partial<Style>, number]> = [["joueur1", -2.06, 1, { coupe: "chauve", carrure: 1.2 }, 0.2], ["joueur2", -1.02, 1, { coupe: "chignon" }, 1.7], ["joueur3", 1.02, -1, { acc: ["beret"], coupe: "court", c3: "#334455" }, 2.9], ["tricheur", 2.06, -1, { acc: ["chapeau"], c3: "#6A3A2A", coupe: "court" }, 4.1]];
    for (const [id, x, sens, s, g] of J) {
      const tri = id === "tricheur", b = genoux(T, g, 0.08), pose3 = Math.max(0, Math.sin((T - e.carte) * 2.6 + g * 1.4)) ** 6, dos = id === "joueur3" ? PI * k : 0;
      const p: Pose = { ...b, torse: (b.torse ?? 0) + (tri ? -0.22 * pris : 0.2 * k * (id === "joueur3" ? -0.6 : 1)), tete: [dos, tri ? mel(-0.05, 0.12, pris) : -0.08 - 0.05 * k, 0], bd: [-0.62 - 0.6 * pose3 * (1 - k), 0, -1.5 + 1.2 * pose3 * (1 - k)], bg: tri ? [mel(-0.4, 0.95, c), 0, mel(-1.2, -0.3, c)] : [-0.35, 0, -0.9] };
      pose("verte", id, x + (tri ? 0.06 * pris * Math.sin(T * 30) * 0.2 : 0), sens, 0.84, p, st(s), { ouv: tri ? 1.2 * pris : k > 0.5 ? 1.0 : 0, tenu: (L, m, q) => jeu(L, m, q, 3, sens), plus: tri && c > 0.05 ? (L) => { const ch = Math.max(0, T - e.vus - 0.3), y = Math.max(0.12, 0.86 - 4.5 * ch * ch); plat(L, [x + 0.5 * c, y, 0], [0.18, 0.32], 0.5 + 3 * Math.min(ch, 0.45)); } : undefined });
    } }
  // violette : deux vieux amoureux dansent
  { const s = Math.sin(T * 2.3), a = Math.sin(T * 4.6); for (const [id, sens, sty] of [["danseur", 1, { acc: ["beret"], c3: "#2A2A3A" }], ["danseuse", -1, { coupe: "chignon", tenue: "robe" }]] as Array<[string, 1 | -1, Partial<Style>]>) pose("violette", id, sens * -0.56 + 0.42 * s, sens, sens > 0 ? 1.22 : 1.1, { ...debout(T), y: 0.02 * Math.abs(a), torse: 0.05 - 0.05 * s * sens, tete: [0, sens > 0 ? 0.06 : -0.16, 0], bd: [-1.55 - 0.1 * s, 0, -0.35], bg: [-1.05, 0, -0.7], jg: [-0.22 * s * sens, 0, 0.1 + 0.12 * Math.max(0, a)], jd: [0.22 * s * sens, 0, 0.1 + 0.12 * Math.max(0, -a)] }, st(sty)); }
  // bleue : bataille d'oreillers
  for (const [id, sens, g] of [["petit1", 1, 0], ["petit2", -1, PI]] as Array<[string, 1 | -1, number]>) { const u = Math.sin(T * 5.2 + g), b = 0.34 * Math.abs(Math.sin(T * 5.2 + g + 0.6)); pose("bleue", id, sens * -0.92, sens, 0.98, { ...debout(T), y: 0, torse: 0.12 * u, tete: [0, -0.1, 0], bd: [-1.7 - 0.95 * u, 0, -0.3], bg: [-0.8 + 0.5 * u, 0, -0.5], jg: [-0.4 * b, 0, 0.9 * b], jd: [0.2 * b, 0, 0.8 * b] }, st({ coupe: id === "petit1" ? "couettes" : "petard" }), { ouv: 1.4, ouverte: 0, tenu: (L, m, k) => plat(L, [m[0] + sens * 0.32 * k, m[1] + 0.12 * k, 0], [0.86 * k, 0.56 * k], sens * (0.9 - u)) }, 0.02 + b); }
  // jaune : il saute dans son sac de couchage
  { const b = Math.abs(Math.sin(T * 3.4)); pose("jaune", "sauteur", 0.75 * Math.sin(T * 0.8), Math.cos(T * 0.8) > 0 ? 1 : -1, 1.18, { ...debout(T), torse: 0.12, bg: [-0.9, 0, -0.7], bd: [-0.8, 0, -0.9], tete: [0, -0.08, 0] }, st({ coupe: "afro" }), { ouv: 0.8 * b, plus: (L) => { const x = 0.75 * Math.sin(T * 0.8), y = 0.02 + 0.5 * b; plat(L, [x, y + 0.72, 0], [0.92, 1.44]); plat(L, [x, y + 0.1, 0], [1.05, 0.2]); } }, 0.02 + 0.5 * b); }
  return R;
}
/** Le sac de couchage vide, en ombre, devant l'ombre à genoux. */
const sacPlat = (x: number, l = 1.75) => (L: ListeO): void => { plat(L, [x, 0.13, 0], [l, 0.26]); plat(L, [x + l * 0.32, 0.27, 0], [l * 0.3, 0.2]); plat(L, [x - l * 0.3, 0.2, 0], [l * 0.25, 0.14]); };

const memoO = new WeakMap<Donnees, { T: number; v: OmbrePosee[] }>();
/** Toutes les ombres à l'instant T, par toile. */
export function ombresDe(d: Donnees, T: number): OmbrePosee[] {
  const m = memoO.get(d); if (m && m.T === T) return m.v; const v = calcule(d, T); memoO.set(d, { T, v }); return v;
}
function calcule(d: Donnees, T: number): OmbrePosee[] {
  if (T >= MINI) return miniOmbres(T);
  const e = E(d), pl = H.seg(d, T);
  switch (pl) {
    case "dresse": case "ouvre": case "vide": {
      const k = k01(T, e.dresse, 0.72), v = 0.1 * Math.sin(T * 5), base = mixP({ ...genoux(T, 0, 0.75), tete: [0, 0.25, 0], bg: [-0.9, 0, -1.2], bd: [-0.7, 0, -1.4] }, { ...debout(T), torse: 0.1 + 0.3 * v, tete: [0, -0.05 - v, 0], bg: [-3.95 - v, 0.1, -0.12], bd: [-2.18 + v, 0.1, -0.12], jg: [-0.2, 0, 0.2], jd: [0.22, 0, 0.12] }, k), o = ombreMarc(T, { id: "ombre", x: mel(-1.25, -0.85, k), ech: 1.36, ouv: 0.4 + 0.9 * k * (0.6 + 0.4 * Math.sin(T * 6)), base }, []);
      return [{ ...o, ouverte: k, allonge: mel(1, 1.42, k) }];
    }
    case "rien": case "rejouent": case "enombres": case "rouge": case "verte": case "triche": return voisins(d, T);
    case "nuit": case "ombre": case "lui": {
      const k = k01(T, e.genou, e.genou + 0.75), base = mixP({ ...voute(T), torse: 0.24, tete: [0, 0.1, 0], y: 0 }, genoux(T), k);
      return [{ ...ombreMarc(T, { id: "ombre", x: mel(-0.35, XO, k01(T, e.c("nuit"), e.genou + 0.5)), ech: EO, base }, partition(d, T)), plus: sacPlat(1.0) }];
    }
    case "bon": case "non1": case "salut": case "non2": case "pere": case "cherches": case "loin": {
      const s = pl === "bon" || pl === "non1" || pl === "salut" || pl === "non2" ? 5 : 7;
      return [{ ...ombreMarc(T, { id: "ombre", x: XO, ech: EO, ouv: dit(d, T, s, 0, 40) }, partition(d, T)), plus: sacPlat(1.0) }];
    }
    case "sac": case "repete": return [{ ...ombreMarc(T, { id: "ombre", x: XO, ech: EO, ouv: murmure(T) }, partition(d, T)), plus: sacPlat(1.0) }];
    case "avant1": case "avant2": case "effet": {
      const u = T - e.phrase, b = pl === "effet" ? 1 - k01(T, e.deborde, e.deborde + 0.9) : 1, C = phrase(u), o = bouchePhrase(T, u), k1 = k01(T, e.vient1, e.vient1 + 0.7), k2 = k01(T, e.vient2, e.vient2 + 0.75), R: OmbrePosee[] = [];
      const g = (ete: Ete, k: number): OmbrePosee => ombreMarc(T, { id: `ombre${ete}`, x: TROIS[ete].x, ech: TROIS[ete].ech, ete, k, ouv: o }, C);
      if (pl === "avant1") return [ombreMarc(T, { id: "ombre2", x: -1.55, ech: 1.16, ete: 2, k: k2, ouv: o }, C), ombreMarc(T, { id: "ombre3", x: 0.42, ech: 1.16, ouv: o }, C)];
      if (pl === "avant2") return [g(1, k1), g(2, 1), g(3, 1)];
      // l'effet : les trois débordent de la toile, sur les pins, sur l'eau ; celle du milieu grandit sur la tente
      const dehors = 1 - b; if (b > 0.02) R.push(g(1, b), g(3, b));
      R.push(ombreMarc(T, { id: "ombre2", x: mel(TROIS[2].x, -0.75, lisse(dehors)), ech: mel(TROIS[2].ech, 1.34, lisse(dehors)), ete: 2, ouv: o }, C));
      if (dehors > 0.02) R.push(ombreMarc(T, { id: "geant1", toile: "pins", x: 0, y: 0, ech: 1, ete: 1, k: dehors, ouv: o }, C), ombreMarc(T, { id: "geant3", toile: "eau", x: 0, y: 0, ech: 1, ete: 3, k: dehors, ouv: o }, C));
      return R;
    }
    case "laisse": case "dehors": case "lue": case "plus": case "enleve": {
      const C = [G.tend(T - e.chaussure, 0.55), G.front(T - e.front2, 0.4), G.front(T - e.front3, 0.45), G.tend(T - e.moi + 0.75, e.loin2 - e.moi + 0.1), G.coeur(T - e.loin2, 2.2)];
      const chaussure = (L: ListeO): void => { plat(L, [1.15, 0.2, 0], [0.95, 0.4]); plat(L, [1.2, 0.5, 0], [0.62, 0.2]); plat(L, [1.02, 0.66, 0], [0.26, 0.3]); };
      return [{ ...ombreAlma(T, { id: "ombreA", x: XOA, ech: EOA * 1.08, ouv: pl === "plus" || pl === "enleve" ? dit(d, T, 12, 9, 15) : pl === "lue" ? 0 : murmure(T) }, C), plus: chaussure }];
    }
    case "question": case "check": {
      // les deux, sur la toile, derrière eux : ils se cherchent, puis la main claque dans l'autre
      const u = T - e.checkQ, c = [G.check(u, false)], bat = 0.03 * Math.sin(T * 5), base = (g: number): Pose => ({ ...voute(T, g), torse: 0.08 + bat * (g ? 1 : -1), tete: [0, g ? -0.2 : 0.02, 0] });
      return [{ ...ombreMarc(T, { id: "ombre", x: -1.16, ech: 1.24, base: base(0), ouv: u > 0.75 ? 0.9 : 0 }, c), ouverte: k01(u, 0, 0.36) }, ombreAlma(T, { id: "ombreA", x: 1.0, sens: -1, ech: 1.02, base: base(1), ouv: u > 0.75 ? 1.2 : 0 }, c)];
    }
    default: return [];
  }
}
function miniOmbres(T: number): OmbrePosee[] {
  if (T < 201.5) return [{ ...ombreMarc(T, { id: "ombre", x: -0.5, ech: 1.36, ouv: 1.5, base: { ...debout(T), torse: 0.1, tete: [0, -0.08, 0], bg: [-3.95, 0.1, -0.12], bd: [-2.18, 0.1, -0.12], jg: [-0.2, 0, 0.2], jd: [0.22, 0, 0.12] } }, []), ouverte: 1, allonge: 1.42 }];
  const C = [G.tend(0.9, 1)];
  return ([1, 2, 3] as Ete[]).map((ete) => ombreMarc(T, { id: `ombre${ete}`, x: ({ 1: -1.52, 2: -0.36, 3: 0.8 } as Record<Ete, number>)[ete], y: 1.2, ech: 0.8, ete, ouv: 1.2 }, C)).map((o, i) => (i ? o : { ...o, plus: (L: ListeO) => plat(L, [0, 0.62, 0], [7, 1.24]) }));
}

// ------------------------------------------------------------------ LES VRAIS
const oeil = (x: number, y = 0): [number, number] => [x, y];
/** Alma assise dans l'herbe, tournée vers la toile. */
function ecoute(T: number, face: Face, o: { tete?: [number, number, number]; torse?: number; bras?: Partial<Pose>; ry?: number; plus?: ActeurM["plus"] } = {}): ActeurM {
  const b = assisSur(T, 0.03, EA, 0.7), p: Pose = { ...b, torse: (b.torse ?? 0) + 0.1 + (o.torse ?? 0), tete: o.tete ?? [-0.04, -0.16, 0], bg: [-1.0, 0.0, -0.5], bd: [-1.0, 0.0, -0.5], ...o.bras };
  return alma(ECOUTE, o.ry ?? -1.4, p, cl(face, T, 0.3), { posture: "assis", ouv: 0, plus: o.plus });
}
/** La table du matin, LE même plan à chaque fois. `u` = secondes depuis la coupe. */
export function bolDe(u: number): { p: V3; k: number } { const k = k01(u, 0.02, 0.5); return { p: [mel(-0.42, 0.24, k), 0.96 + 0.13 * Math.sin(PI * k), mel(0.5, 0.42, k)], k }; }
export const instantBol = (d: Donnees, T: number, pl: string): number => T - E(d).c(pl as "ete1") - (pl === "ete3" ? E(d).merci - E(d).c("ete3") - 0.25 : 0);
function aTable(d: Donnees, T: number, pl: Plan2): ActeurM[] {
  const e = E(d), ete = eteDe(pl), u = T - e.c(pl), ea = ETES[ete].ea, court = pl.startsWith("matin"), bol = bolDe(instantBol(d, T, pl)), R: ActeurM[] = [];
  // Marc : il tend le bol, il sourit, et il tourne la tête une demi-seconde trop tard
  const tard = court ? k01(u, 0.95, 1.3) : k01(u, pl === "ete3" ? 1.35 : 0.6, pl === "ete3" ? 1.7 : 0.95), hoche = pl === "ete3" ? 0.22 * Math.sin(borne((T - e.hoche3) / 0.5) * PI) : court ? 0 : 0.22 * Math.sin(borne((u - 0.12) / 0.45) * PI);
  const lun = pl === "ete3" ? T - e.lunVrai : -9, C = [G.lunettes(lun)], base = assisSur(T, H_TAB, EM, 0), rm = 0.72;
  const j = G.jouer({ ...base, torse: 0.13, tete: [mel(0.12, -0.62, tard), 0.02 + hoche, 0], bd: [-0.7, 0.06, -0.8] }, C), avec = saisir(T_MARC, rm, EM, j.pose, { g: [bol.p[0] - 0.2, bol.p[1] + 0.12, bol.p[2] - 0.06] }, 1 - k01(u, court ? 0.95 : 1.4, court ? 1.4 : 1.8));
  const parle = pl === "matin3" ? dit(d, T, 10, 7, 8) : pl === "matin4" ? dit(d, T, 13, 0, 1) : 0, sourit = pl === "ete1" || pl === "ete2" ? "doux" : "sourire";
  R.push(marcV(T_MARC, rm, avec, cl(fm(tard > 0.5 ? "normal" : "normal", "doux", sourit, oeil(tard > 0.3 ? 0 : 0.3)), T, 0.1), ete, G.glisse(lun), j.index, { posture: "assis", ouv: parle, etat: { saisit: ["~bol"] } }));
  // Alma : elle hoche la tête, elle prend le bol, elle regarde le lac (la première)
  const vite = k01(u, court ? 0.52 : pl === "ete3" ? 1.2 : 0.4, court ? 0.82 : pl === "ete3" ? 1.5 : 0.7), h2 = pl === "ete3" ? 0.24 * Math.sin(borne((T - e.hoche3 - 0.22) / 0.5) * PI) : 0.2 * Math.sin(borne((u - 0.3) / 0.45) * PI), ra = -0.72, ab = assisSur(T, H_TAB, ea, 1.1);
  const pa = saisir(T_ALMA, ra, ea, { ...ab, tete: [mel(-0.1, 0.62, vite), 0.02 + h2, 0] }, { d: [bol.p[0] + 0.2, bol.p[1] + 0.1, bol.p[2] + 0.04] }, k01(u, court ? 0.34 : 0.6, court ? 0.66 : 1.0));
  R.push(alma(T_ALMA, ra, pa, cl(fa(ete === 1 ? "normal" : "normal", ete === 1 ? "inquiet" : "plat", ete === 1 ? "ferme" : ete === 2 ? "pince" : "doux", oeil(vite > 0.4 ? 0.2 : -0.3)), T, 0.5), { posture: "assis", etat: { saisit: ["~bol"] } }, ea));
  return R;
}
type Plan2 = "ete1" | "ete2" | "ete3" | "matin1" | "matin2" | "matin3" | "matin4";
/** Le tabouret qu'elle pousse : position au fil du geste. */
export function tabouretDe(d: Donnees, T: number): V3 { const e = E(d), k = H.seg(d, T) === "midi" ? 1 : H.seg(d, T) === "matin4" ? k01(T, e.pousse, e.pousseFin) : 0; return [mel(T_ALMA[0], T_PRES[0], k), 0, mel(T_ALMA[2], T_PRES[2], k) + 0.32 * Math.sin(PI * k)]; }

/** La bassine de vaisselle, tenue devant lui. */
export const BASSINE: V3 = [0, 0.34, 0.66];
export function vaisselle(L: ListeO, M: M4, tombee: boolean): void {
  bx(L, [0, 0.0, 0], [0.98, 0.06, 0.56], "#2E8AC8", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.5, 0.14, 0], [0.06, 0.32, 0.6], "#3A9ADC", "lisse", [0, 0, -s * 0.12], M, undefined, false); bx(L, [0, 0.14, s * 0.29], [1.0, 0.32, 0.06], "#3A9ADC", "lisse", [s * 0.12, 0, 0], M, undefined, false); }
  bx(L, [0, 0.31, 0], [0.86, 0.04, 0.5], "#F6FBFF", "sans", undefined, M, undefined, false); for (let i = 0; i < 7; i++) sp(L, [-0.36 + 0.12 * i, 0.33 + 0.03 * alea(i), 0.16 * Math.sin(i * 2.4)], [0.15, 0.13, 0.15], "#FFFFFF", "sans", undefined, M);
  bx(L, [-0.26, 0.42, 0.02], [0.05, 0.34, 0.3], "#F2E8D0", "lisse", [0, 0, 0.2], M, undefined, false); bx(L, [-0.16, 0.4, -0.04], [0.05, 0.32, 0.3], "#E8B04A", "lisse", [0, 0, 0.1], M, undefined, false);
  if (!tombee) casserole(L, tr(M, [0.24, 0.48, 0.02], [0.1, 0.5, 0.12]));
}
export function casserole(L: ListeO, M: M4): void { L.c.push({ m: tr(M, [0, 0, 0], undefined, [0.42, 0.26, 0.42]), c: "#D8433A", k: "lisse", nom: false }, { m: tr(M, [0, 0.128, 0], undefined, [0.36, 0.02, 0.36]), c: "#3A2A2A", k: "mat", nom: false }, { m: tr(M, [0, 0.12, 0], undefined, [0.45, 0.04, 0.45]), c: "#F2E8D8", k: "lisse", nom: false }); bx(L, [0, 0.07, 0.36], [0.08, 0.06, 0.34], "#2A2A30", "mat", undefined, M, undefined, false); }
const porteBassine = (p: Pose): Pose => ({ ...p, bg: [-0.95, -0.18, -0.62], bd: [-0.95, -0.18, -0.62] });

export function acteurs(d: Donnees, T: number): ActeurM[] {
  if (T >= MINI) return miniActeurs(T);
  const e = E(d), pl = H.seg(d, T), J = trajets(d);
  switch (pl) {
    case "dresse": {
      // elle sursaute : les mains partent en l'air, la lampe s'échappe
      const s = k01(T, -0.12, 0.18), r = k01(T, 0.18, 0.75), p: V3 = [1.12 + 0.2 * r, 0, 3.15 + 0.28 * r], b = debout(T), pose = plante(p, -0.72, EA, { ...b, torse: -0.16 * s + 0.04 * r, tete: [-0.5, -0.14 + 0.06 * Math.sin(T * 26) * (1 - r), 0], bg: [mel(-0.8, -2.2 + 0.7 * r, s), 0.45 * s, -0.7], bd: [mel(-1.1, -1.9 + 0.6 * r, s), 0.4 * s, -0.9], y: -0.03 - 0.05 * s });
      return [alma(p, -0.72, pose, fa("grand", "haut", "o", oeil(-0.8, -0.2)), { ouv: 2 })];
    }
    case "ouvre": {
      // la main sur le curseur, d'un trait, de bas en haut ; puis elle écarte la toile et regarde
      const u = lisse(borne((T - e.zip) / (e.zipFin - e.zip))), y = mel(0.72, 1.98, u), p: V3 = [2.06, 0, 0.98], ry = -2.0, plie = mel(0.3, 0, u), q = plante(p, ry, EA, { ...debout(T), torse: mel(0.34, 0.06, u), tete: [0.78, mel(-0.05, -0.12, u), 0], y: -plie, bg: [-0.5, 0.3, -0.9], bd: [-0.8, 0, -0.8] });
      const ec = k01(T, e.zipFin, e.zipFin + 0.3); return [alma(p, ry, saisir(p, ry, EA, q, { d: [mel(1.36, 1.62, ec), mel(y, 1.55, ec), 0.2] }, 1), fa("grand", "haut", ec > 0.4 ? "o" : "pince", oeil(-0.7, 0)), { etat: { saisit: ["~toile"] } })];
    }
    case "vide": {
      // vue de dedans : elle passe la tête entre les pans ; à gauche, à droite : personne
      const u = T - e.c("vide"), r = 0.62 * Math.sin(borne((u - 0.05) / 1.05) * PI * 1.5), p: V3 = [-1.3, 0, -0.78], b = debout(T); return [alma(p, 0.12, plante(p, 0.12, EA, { ...b, y: -0.42, torse: 0.42, tete: [-r, -0.3, 0.06 * Math.sin(u * 5)], bg: [-0.75, 0.38, -0.7], bd: [-0.75, 0.38, -0.7] }), fa("grand", "haut", "o", oeil(-r)), { ouv: 1 })];
    }
    case "rien": return [];
    case "rejouent": case "enombres": {
      const m = suit(J.alma, T, EA, () => 0, { regard: undefined }), s = pl === "rejouent" ? 0.75 * Math.sin((T - e.c("rejouent")) * 1.9) : 0, p: Pose = { ...m.pose, tete: [s, -0.14, 0], bd: [-0.85, 0.05, -0.75] };
      if (pl === "enombres") { const q = locTente("violette", [1.78, 0, 2.4]); return [alma(q.p, q.ry - 0.85, respire({ ...debout(T), tete: [-0.3, -0.18, 0.08], bg: [-0.8, -0.2, -1.4], bd: [-0.8, -0.2, -1.4] }, T), cl(fa("normal", "doux", "sourire", oeil(-0.6, -0.2)), T))]; }
      return [alma(m.p, m.ry, p, cl(fa("normal", "haut", "doux", oeil(borne(s * 1.2, -1, 1), -0.2)), T), { plus: (L, sq) => torche(L, tr(sq.coudeD, [0, -0.5, 0.08], [PI / 2 + 0.2, 0, 0]), 1) })];
    }
    case "rouge": { const q = locTente("rouge", [1.72, 0, 2.4]), s = Math.sin(T * 4.1); return [alma(q.p, q.ry - 0.72, { ...debout(T), torse: 0.03 * s, tete: [-0.36, -0.14, 0.12 * s], bg: [-0.5, 0.15, -1.3 + 0.12 * s], bd: [-0.5, 0.15, -1.3 - 0.12 * s] }, fa("joie", "haut", "sourire"), {})]; }
    case "verte": case "triche": { const q = locTente("verte", [-1.9, 0, 2.3]), k = k01(T, e.vus, e.vus + 0.35); return [alma(q.p, q.ry + 0.72, respire({ ...debout(T), torse: 0.06 + 0.1 * k, tete: [0.34, -0.1, -0.08], bg: [mel(-0.3, -1.45, k), 0.02, mel(-0.5, -0.4, k)], bd: [-0.3, 0.1, -0.5] }, T), fa(k > 0.4 ? "grand" : "normal", "haut", k > 0.4 ? "o" : "doux", oeil(0.6, -0.1)), { ouv: k > 0.4 ? 1 : 0 })]; }
    case "nous": {
      // chacun de son côté : quand l'un regarde, l'autre vient de détourner les yeux
      const u = T - e.c(pl), fr = (u * 1.75) % 1, h = u < 1.9 || u > 2.75 ? Math.max(0, Math.sin(fr * PI)) : 0.5, ra = k01(u, 0.7, 1.0) * (1 - k01(u, 1.7, 1.95)), rm = k01(u, 1.85, 2.15), pm: V3 = [1.45, 0, 2.2], pa: V3 = [-1.3, 0, 2.6];
      const pmz: Pose = { ...genouxSol(T, 0, 0.3), torse: mel(0.34, 0.14, rm), tete: [mel(0.1, -0.85, rm), mel(0.2, -0.12, rm), 0], bd: [mel(-1.0, -2.1, h), 0.05, -0.5], bg: [-0.7, 0.1, -0.5] };
      return [marcV(pm, 0.35, pmz, cl(fm("normal", rm > 0.5 ? "inquiet" : "plat", rm > 0.5 ? "doux" : "ferme", oeil(rm > 0.5 ? -0.8 : 0.1, rm > 0.5 ? 0 : 0.4)), T), 3, -0.03, 0, { posture: "genoux", plus: (L, sq) => maillet(L, sq.coudeD) }),
        alma(pa, 0.1, respire({ ...debout(T), tete: [mel(-0.55, 0.75, ra), 0.04, 0], bg: [-1.05, -0.24, -1.15], bd: [-1.05, -0.24, -1.15] }, T), cl(fa("normal", "inquiet", "pince", oeil(mel(-0.4, 0.8, ra))), T, 0.4), { plus: (L, sq) => rouleau(L, tr(sq.torse, [0, 0.42, 0.62])) })];
    }
    case "ete1": case "ete2": case "ete3": case "matin1": case "matin2": case "matin3": return aTable(d, T, pl);
    case "nuit": case "ombre": {
      // elle s'approche de l'herbe, s'assoit : elle a compris qu'il y a quelqu'un
      const k = k01(T, e.lunOmbre + 0.45, e.lunOmbre + 0.8); return [ecoute(T, fa(k > 0.4 ? "grand" : "normal", k > 0.4 ? "haut" : "inquiet", k > 0.4 ? "o" : "ferme", oeil(-0.8, -0.3)), { torse: 0.05 * k, tete: [0.05, -0.18 - 0.05 * k, 0] })];
    }
    case "lui": { const k = k01(T, e.main, e.main + 0.32); return [ecoute(T, fa("grand", "triste", k > 0.6 ? "doux" : "o", oeil(-0.7, -0.3), 1), { torse: -0.03, tete: [0.36, -0.14, 0.05], bras: { bd: [mel(-1.0, -0.72, k), mel(0, -0.42, k), mel(-0.5, -1.75, k)], bg: [mel(-1.0, -0.72, k), mel(0, -0.42, k), mel(-0.5, -1.75, k)] } })]; }
    case "bon": return [ecoute(T, fa("grand", "doux", "o", oeil(-0.8, -0.3)))];
    case "non1": return [ecoute(T, fa("normal", "triste", "doux", oeil(-0.8, -0.3)), { tete: [0.12, -0.12, 0.08] })];
    case "salut": { const k = k01(T, e.check + 0.7, e.check + 1.0); return [ecoute(T, fa(k > 0.5 ? "joie" : "grand", "haut", k > 0.5 ? "sourire" : "doux", oeil(-0.8, -0.3)), { torse: 0.04 * k, tete: [0.14, -0.14 + 0.05 * k, 0] })]; }
    case "non2": { const k = k01(T, e.front1 + 0.34, e.front1 + 0.6); return [ecoute(T, fa(k > 0.5 ? "joie" : "normal", "doux", "sourire", oeil(-0.8, -0.3)), { tete: [0.16, -0.12 + 0.06 * k, 0.1 * k] })]; }
    case "sac": { const p: V3 = [-1.3, 0, -0.55]; return [alma(p, 0.42, { ...genouxSol(T, 0.6, 0.16), tete: [0.3, 0.12, 0.08], bg: [-0.75, 0.02, -0.6], bd: [-0.75, 0.02, -0.6] }, cl(fa("normal", "triste", "ferme", oeil(0.5, 0.4)), T), { posture: "genoux" })]; }
    case "repete": { const u = T - e.rep; return [ecoute(T, fa("normal", "doux", "sourire", oeil(-0.8, -0.2), 1), { tete: [0.42, -0.1 + 0.02 * Math.sin(u * 2), 0.12], torse: 0.03 })]; }
    case "pere": return [ecoute(T, fa("grand", "triste", "ferme", oeil(-0.8, -0.3), 1), { tete: [0.14, -0.06, 0.04] })];
    case "cherches": { const k = k01(T, e.mais + 0.5, e.mais + 1.0); return [ecoute(T, fa("normal", "triste", "doux", oeil(-0.7, -0.3), 1), { torse: 0.06 * k, tete: [0.3, -0.14, 0.05], bras: { bg: [-0.95, -0.15, -1.0], bd: [-0.95, -0.15, -1.0] } })]; }
    case "loin": return [ecoute(T, fa("normal", "triste", "doux", oeil(-0.7, -0.3), 1), { tete: [0.1, -0.2, 0], bras: { bg: [-0.95, -0.15, -1.0], bd: [-0.95, -0.15, -1.0] } })];
    case "avant1": { const k = k01(T, e.vient2 + 0.1, e.vient2 + 0.5); return [ecoute(T, fa(k > 0.4 ? "grand" : "normal", "haut", k > 0.4 ? "o" : "doux", oeil(-0.8, -0.3), 1), { torse: -0.06 * k, tete: [0.12, -0.18, 0] })]; }
    case "avant2": return [ecoute(T, fa("grand", "triste", "o", oeil(-0.8, -0.4), 1), { tete: [0.14, -0.2, 0] })];
    case "effet": {
      // elle suit des yeux les ombres qui passent au-dessus d'elle, puis tourne la tête vers nous
      const v = k01(T, e.fc("effet") - 1.7, e.fc("effet") - 1.15), m = Math.sin((T - e.c("effet")) * 1.3) * (1 - v); return [ecoute(T, fa(v > 0.5 ? "normal" : "grand", v > 0.5 ? "doux" : "haut", v > 0.5 ? "sourire" : "o", oeil(-0.3 * (1 - v)), 1), { ry: -0.75, tete: [mel(-0.35 + 0.4 * m, 0.62, v), mel(-0.3, -0.12, v), 0], torse: -0.05 })];
    }
    case "laisse": {
      const C = [G.tend(T - e.chaussure, 0.55), G.front(T - e.front2, 0.4)], p: V3 = [-0.62, 0, 4.7], j = G.jouer({ ...genouxSol(T, 1.3, 0.1) }, C), f = k01(T, e.front2 + 0.3, e.front2 + 0.55);
      return [alma(p, 0.95, j.pose, fa(f > 0.5 ? "ferme" : "normal", f > 0.5 ? "triste" : "doux", f > 0.5 ? "pince" : "doux", oeil(0.3, 0.3)), { posture: "genoux", ouv: f > 0.3 ? 0 : borne(murmure(T) * 0.8, 0, 1) > 0.4 ? 1 : 0, etat: { glisse: true } })];
    }
    case "dehors": case "lue": {
      const m = suit(J.marc, T, EM, () => 0, {}), k = k01(T, e.arrete - 0.2, e.arrete + 0.25), dis = k01(T, e.tombe - 0.2, e.tombe + 0.2);
      if (T < e.revient - 0.4 && pl === "dehors") return [];
      return [marcV(m.p, m.ry, porteBassine({ ...m.pose, torse: (m.pose.torse ?? 0) + 0.12, tete: [mel(0, 0.24, k), mel(0.04, -0.2, k), 0.05 * dis] }), cl(fm(k > 0.4 ? "grand" : "normal", k > 0.4 ? "haut" : "doux", k > 0.4 ? (dis > 0.5 ? "doux" : "o") : "doux", oeil(k > 0.4 ? -0.8 : 0, k > 0.4 ? -0.2 : 0)), T, 0.2), 3, 0, 0, { plus: (L, sq) => vaisselle(L, tr(sq.torse, BASSINE), T > e.glisse) })];
    }
    case "plus": { const p: V3 = [ECOUTE[0] + 0.1, 0, ECOUTE[2] + 0.1]; return [marcV(p, -1.02, porteBassine(plante(p, -1.02, EM, { ...voute(T), tete: [0.24, -0.2, 0.05] })), fm("grand", "triste", "doux", oeil(-0.8, -0.2), 1), 3, 0, 0, { plus: (L, sq) => vaisselle(L, tr(sq.torse, BASSINE), true) })]; }
    case "enleve": {
      // il enlève ses lunettes : la monture suit sa main, jusque sur sa poitrine
      const p: V3 = [ECOUTE[0] + 0.1, 0, ECOUTE[2] + 0.1], ry = -0.86, a = k01(T, e.c(pl) - 0.12, e.ote + 0.12), b = k01(T, e.ote + 0.16, e.ote + 0.72), base = plante(p, ry, EM, { ...voute(T), tete: [mel(0.05, 0.2, b), mel(-0.14, 0.04, b), 0.04], bg: [-0.62, -0.12, -1.35], bd: [-0.4, 0, -0.9] });
      const v = G.jouer(base, [{ k: a * (1 - b), vise: [-0.46, 0.36, 0.42] }]).pose, pose: Pose = { ...v, bd: b > 0 ? melM(v.bd, [-0.78, -0.3, -1.45], b) : v.bd };
      return [marcV(p, ry, pose, fm(b > 0.4 ? "bas" : "normal", "triste", b > 0.5 ? "sourire" : "doux", oeil(-0.4, 0.1), 2), 3, b > 0.02 ? null : 0, 0, { plus: (L, sq) => { if (b > 0.02) { const m = pt(sq.coudeD, [0, -0.52, 0.16]), h = pt(sq.tete, [0, 0, 0]), w = lisse(b), M = tr(null, [mel(h[0], m[0], w), mel(h[1], m[1] - 0.36, w), mel(h[2], m[2], w)], [mel(0, 0.25, w), p[1] + ry + mel(0.05, 0.15, w), 0], EM); monture(L, M, ETES[3].r, ETES[3].lun, 0, true); } } })];
    }
    case "matin4": {
      // elle pousse le deuxième tabouret à côté du sien
      const s = tabouretDe(d, T), dx = T_PRES[0] - T_ALMA[0], dz = T_PRES[2] - T_ALMA[2], l = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), av = 0.86, p: V3 = [s[0] - (dx / l) * av, 0, s[2] - (dz / l) * av], pas = ((s[0] - T_ALMA[0]) / dx) * l * 3.4, pose = marchePoussee(p, ry, T, pas);
      const u = T - e.c(pl), tm = k01(u, 0.62, 0.95), j = assisSur(T, H_TAB, EM), pm: Pose = { ...j, torse: 0.1, tete: [mel(0.1, 0.18, tm), 0, 0], bd: [-0.7, 0.06, -0.8] }, bol = bolDe(u);
      return [marcV(T_MARC, 0.72, saisir(T_MARC, 0.72, EM, pm, { g: [bol.p[0] - 0.2, bol.p[1] + 0.12, bol.p[2] - 0.06] }, 1 - k01(u, 0.75, 1.1)), fm("grand", "haut", tm > 0.5 ? "sourire" : "doux", oeil(0.3)), 3, 0, 0, { posture: "assis", ouv: dit(d, T, 13, 0, 1), etat: { saisit: ["~bol"] } }),
        alma(p, ry, saisir(p, ry, EA, pose, { g: [s[0] + 0.2 * (dz / l), H_TAB + 0.1, s[2] - 0.2 * (dx / l)], d: [s[0] - 0.2 * (dz / l), H_TAB + 0.1, s[2] + 0.2 * (dx / l)] }, 1), fa("normal", "haut", "sourire", oeil(-0.2, 0)), { etat: { saisit: ["tabouret"], glisse: true } })];
    }
    case "midi": {
      const u = T - e.midi, r = Math.sin(u * 5.2), q = k01(u, 1.3, 1.7), bm = assisSur(T, H_TAB, EM), ba = assisSur(T, H_TAB, EA, 1), rit = 0.5 + 0.5 * Math.sin(T * 13);
      return [marcV(T_MARC, 0.62, { ...bm, torse: 0.06 - 0.1 * q + 0.02 * rit * q, tete: [0.32, -0.06 - 0.12 * q, 0.04 * r], bg: [-0.72, 0.06, -0.8], bd: [mel(-0.7, -0.95, q), 0.12, -0.8 - 0.25 * r * q] }, fm(q > 0.5 ? "joie" : "normal", "haut", q > 0.5 ? "rire" : "sourire", oeil(0.5)), 3, 0, 0, { posture: "assis", ouv: q > 0.5 ? (rit > 0.4 ? 2 : 1) : 0 }),
        alma(T_PRES, -0.42, { ...ba, torse: 0.02 + 0.05 * r, tete: [-0.42, -0.1, 0.06 * r], bg: [-1.35 - 0.45 * r, 0.45, -0.6], bd: [-1.2 + 0.45 * r, 0.42, -0.65] }, fa(q > 0.5 ? "joie" : "grand", "haut", "rire", oeil(-0.6)), { posture: "assis", ouv: bavarde(T, e.midi, e.fc(pl)) })];
    }
    case "question": case "check": {
      const pm: V3 = [-0.98, QUAI.y - 0.5, QUAI.z - 0.12], pa: V3 = [0.95, QUAI.y - 0.44, QUAI.z - 0.12], bal = Math.sin(T * 2.1), v = k01(T, e.checkQ + 0.62, e.checkQ + 1.0), h = 0.5, ha = 0.44, parle = dit(d, T, 14, 0, 11);
      const bm = assisSur(T, h, EM), ba = assisSur(T, ha, EA, 1);
      return [marcV(pm, 0.26, { ...bm, jg: [-1.5, 0.04, 1.35 + 0.12 * bal], jd: [-1.5, 0.04, 1.35 - 0.12 * bal], pg: 0.25, pd: 0.25, torse: 0.1, tete: [mel(0.28, 0.4, v), -0.04, 0.03 * bal], bg: [-0.55, 0.05, -0.75], bd: [-0.55, 0.05, -0.75] }, cl(fm(v > 0.5 ? "joie" : "normal", "doux", "sourire", oeil(mel(0.5, 0.8, v))), T, 0.6), 3, 0, 0, { posture: "assis" }),
        alma(pa, -0.22, { ...ba, jg: [-1.5, 0.04, 1.3 - 0.25 * bal], jd: [-1.5, 0.04, 1.3 + 0.25 * bal], pg: 0.25, pd: 0.25, torse: 0.05, tete: [mel(0.12, -0.3, v), -0.05 + 0.03 * Math.sin(T * 3), 0.05], bg: [mel(-0.6, -1.0, k01(T, e.toi, e.toi + 0.35) * (1 - k01(T, e.toi + 1.0, e.toi + 1.4))), 0.1, -0.8], bd: [-0.55, 0.05, -0.75] }, cl(fa(v > 0.5 ? "joie" : "normal", "haut", v > 0.5 ? "rire" : "sourire", oeil(v > 0.5 ? -0.6 : -0.1)), T, 0.2), { posture: "assis", ouv: v > 0.5 ? 0 : parle })];
    }
  }
  return [];
}
const melM = (a: Pose["bd"], b: Pose["bd"], k: number): Pose["bd"] => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
/** Petits pas derrière le tabouret : un pied fixe pendant que l'autre avance. */
function marchePoussee(p: V3, ry: number, T: number, ph: number): Pose { const s = Math.sin(ph), c = Math.cos(ph), q: Pose = { ...debout(T), torse: 0.5, tete: [0.22, -0.42, 0], y: -0.2, bg: [-0.9, 0, -0.4], bd: [-0.9, 0, -0.4] }, b = plante(p, ry, EA, q, 0.23); return { ...b, jg: [b.jg[0] - 0.3 * s, b.jg[1], (b.jg[2] ?? 0) + 0.32 * Math.max(0, c)], jd: [b.jd[0] + 0.3 * s, b.jd[1], (b.jd[2] ?? 0) + 0.32 * Math.max(0, -c)], pg: 0.12 * Math.max(0, c), pd: 0.12 * Math.max(0, -c) }; }

// ------------------------------------------------------------------ Objets tenus
export function torche(L: ListeO, M: M4, on = 1): void {
  L.c.push({ m: tr(M, [0, 0.06, 0], undefined, [0.15, 0.4, 0.15]), c: "#E8433A", k: "lisse", nom: false }, { m: tr(M, [0, 0.31, 0], undefined, [0.24, 0.14, 0.24]), c: "#2E3440", k: "metal", nom: false }, { m: tr(M, [0, 0.385, 0], undefined, [0.2, 0.02, 0.2]), c: on > 0.2 ? "#FFF2C0" : "#8A8A80", k: "lum", lum: 0.7 + 0.9 * on, nom: false }); bx(L, [0, 0.12, 0.08], [0.06, 0.1, 0.03], "#F6E7C8", "lisse", undefined, M, undefined, false);
}
const maillet = (L: ListeO, c: M4): void => { const M = tr(c, [0, -0.46, 0.06], [PI / 2, 0, 0]); bx(L, [0, 0.36, 0], [0.09, 0.86, 0.09], "#C89858", "bois", undefined, M, undefined, false); L.c.push({ m: tr(M, [0, 0.82, 0], [PI / 2, 0, 0], [0.32, 0.5, 0.32]), c: "#2E2E36", k: "mat", nom: false }); };
export function rouleau(L: ListeO, M: M4, c = "#8A4AC8"): void { L.c.push({ m: tr(M, [0, 0, 0], [0, 0, PI / 2], [0.5, 1.15, 0.5]), c, k: "tissu", nom: false }, { m: tr(M, [0.3, 0, 0], [0, 0, PI / 2], [0.53, 0.09, 0.53]), c: "#F2C84A", k: "tissu", nom: false }, { m: tr(M, [-0.3, 0, 0], [0, 0, PI / 2], [0.53, 0.09, 0.53]), c: "#F2C84A", k: "tissu", nom: false }); }

// ------------------------------------------------------------------ Les tentes de l'allée (places)
export type Voisine = "rouge" | "verte" | "violette" | "bleue" | "jaune";
export const VOISINES: Record<Voisine, { p: V3; ry: number; ech: number; c: string; clair: string; fonce: string }> = {
  rouge: { p: [-4.4, 0, 0], ry: 0.5, ech: 1, c: "#D8402E", clair: "#FFB08A", fonce: "#C22A20" },
  verte: { p: [4.5, 0, -6.2], ry: -0.5, ech: 1, c: "#4A9E3E", clair: "#E6F09A", fonce: "#4E9A34" },
  violette: { p: [-4.7, 0, -13.2], ry: 0.5, ech: 1, c: "#8A52C8", clair: "#F2C4FF", fonce: "#8A44C4" },
  bleue: { p: [4.8, 0, -19.4], ry: -0.46, ech: 1, c: "#2E7AC8", clair: "#B8E6FF", fonce: "#2A72C0" },
  jaune: { p: [-4.7, 0, -26], ry: 0.42, ech: 1, c: "#E0B02E", clair: "#FFF0A0", fonce: "#DCA41E" },
};
/** Point du repère d'une tente (x à droite, z devant) → monde, et son cap. */
export function locTente(id: Voisine, q: V3): { p: V3; ry: number } { const v = VOISINES[id], c = Math.cos(v.ry), s = Math.sin(v.ry); return { p: [v.p[0] + v.ech * (q[0] * c + q[2] * s), v.p[1] + v.ech * q[1], v.p[2] + v.ech * (-q[0] * s + q[2] * c)], ry: v.ry }; }

// ------------------------------------------------------------------ Miniatures
function miniActeurs(T: number): ActeurM[] {
  if (T < 201.5) { const p: V3 = [1.02, 0, 3.6], ry = 0.0; return [alma(p, ry, { ...debout(T), torse: -0.05, tete: [-0.3, -0.12, 0.05], bd: [-0.95, 0.42, -1.2], bg: [-0.45, 0.75, -1.5] }, fa("grand", "haut", "o", oeil(-0.9, -0.3)), { ouv: 2, plus: (L, sq) => torche(L, tr(null, pt(sq.coudeD, [0, -0.5, 0.1]), [0.45, 0, 0.75], 1.15), 1) })]; }
  const p: V3 = [0.12, -0.42, 3.7], b = assisSur(T, 0.03, EA, 0.7); return [alma(p, 0.12, { ...b, torse: 0.02, tete: [-0.3, -0.12, 0.08], bg: [-0.72, -0.42, -1.75], bd: [-0.72, -0.42, -1.75] }, fa("grand", "triste", "o", oeil(-0.7, -0.5), 1), { ouv: 0.6 })];
}
/** Tête d'un acteur réel (monde), ou null. */
export function teteDe(d: Donnees, id: string, T: number): V3 | null { const a = acteurs(d, T).find((q) => q.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : null; }
void sp; void regarde; void t; void fen;
