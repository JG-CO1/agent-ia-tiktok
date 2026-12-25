/** « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve) — les gens, plan par plan. Yanis qui n'en peut plus, sa mère d'un calme ABSOLU, et LE GESTE, une seule fonction pour les quatre. PUR. */
import { G, PI, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ALIEN, ARM, BOITE, CAMPEUR, COFFRE, CRIEUR, E, EAL, EC, EM, EMO, EMP, EPI, EY, GESTE, G_COURSES, G_MAMAN, G_PIRATE, G_YANIS, H, H_BOITE, H_COFFRE, J_COURSES, J_MAMIE, J_MERE, J_VOISIN, MERE_G, alea, borne, descente, lieuDe, parle, type Donnees, type Lieu4, type Moment, type Plan } from "./histoire";
import { FEN, OEIL, OEIL_RY, fenetreP, pieceP } from "./lieux";
import { BLEU, ECLAIR, OR, ROUGE, barbe, baudrier, cape, carte, casque, chaussette, corde, indexPointe, lovee, lunettes, pois, pull, ticket, torchon, tricorne, tricot, vers } from "./objets";
import { texMotif } from "./toile";

const N = false as const;
export const YANIS: Style = { peau: "#C98F62", poil: "#22140F", coupe: "boucles", iris: "#3A2214", tenue: "tshirt", haut: "#FFF6E6", bas: "#2E4E9A", pied: "#E8283C", c2: "#F2A52E", semelle: "#FFFFFF" };
const YPULL: Style = { ...YANIS, tenue: "pull", haut: BLEU, c2: "#0E5E92", bas: "#3A3F5E" };
export const MAMAN: Style = { peau: "#C08458", poil: "#2A1812", coupe: "chignon", iris: "#4A2C18", tenue: "robe", haut: ROUGE, bas: "#8A1420", pied: "#F2C84A", c2: "#FFFFFF", c3: "#FFFFFF", bras: true, acc: ["boucles"], semelle: "#FFF3DC" };
const MONSIEUR: Style = { peau: "#E8B48A", poil: "#D8D4CC", coupe: "long", iris: "#4A7A9A", tenue: "chemise", haut: "#5A8AC0", bas: "#8A6A4A", pied: "#E8B48A", c2: "#E8F0F8", court: true, semelle: "#E0A87E" };
const PIRATE: Style = { peau: "#D8A078", poil: "#20161A", coupe: "long", iris: "#3A6A4A", tenue: "manteau", haut: "#7A2348", bas: "#E8DCC0", pied: "#3A2A24", c2: "#FFF3DC", mhaut: "tissu", semelle: "#1E1614" };
const MAMIE: Style = { peau: "#E0AC84", poil: "#ECE8E0", coupe: "chignon", iris: "#3A6A4A", tenue: "robe", haut: "#6A3A9A", bas: "#4A2A6A", pied: "#3A2A24", c2: "#F2C84A", c3: "#F2C84A", semelle: "#1E1614" };
const DAME: Style = { peau: "#8A5636", poil: "#1E1210", coupe: "afro", iris: "#2E1A10", tenue: "manteau", haut: "#F2B02E", bas: "#2E5E5A", pied: "#D8483A", c2: "#FFF3DC", mhaut: "tissu", acc: ["boucles"], semelle: "#FFFFFF" };
const VERT: Style = { peau: "#8FE3BE", poil: "#5AC49A", coupe: "chauve", iris: "#14202A", tenue: "chemise", haut: "#FFFFFF", bas: "#3A3F6E", pied: "#2A2E48", c2: "#F2F6FF", c3: "#E8483A", acc: ["cravate"], semelle: "#FFFFFF" };
const SAVANTS: Style[] = [
  { peau: "#F2C8A6", poil: "#F2EEE6", coupe: "petard", tenue: "blouse", haut: "#FFFFFF", bas: "#5A5E7A", pied: "#6A4A32", c2: "#D8E4F0", iris: "#3A6A9A" },
  { peau: "#6A4028", poil: "#17100C", coupe: "carre", tenue: "blouse", haut: "#F6FAFF", bas: "#7A3A5A", pied: "#2E8E8A", c2: "#D8E4F0" },
  { peau: "#E0AC84", poil: "#B8642E", coupe: "couronne", tenue: "blouse", haut: "#FFFFFF", bas: "#3E6A5A", pied: "#3A3A44", c2: "#D8E4F0" }];
/** Les autres mères de la ville. */
const MERES: Style[] = [
  { peau: "#F2C8A6", poil: "#D8983A", coupe: "carre", tenue: "tablier", haut: "#5AA8B8", bas: "#3A4A6A", pied: "#FFFFFF", c2: "#FFF3DC" },
  { peau: "#6A4028", poil: "#17100C", coupe: "tresses", tenue: "robe", haut: "#F29A2E", bas: "#6A4028", pied: "#8A2E3E", c2: "#2E7A5A", c3: "#2E7A5A", bras: true, acc: ["boucles"] },
  { peau: "#E8B48A", poil: "#8A3A22", coupe: "queue", tenue: "hoodie", haut: "#8A5AC8", bas: "#4A4A5A", pied: "#F2C84A", c2: "#FFFFFF", c3: "#F2C84A" },
  { peau: "#D8A078", poil: "#1E1614", coupe: "long", tenue: "chemise", haut: "#3E9A6A", bas: "#2E3A5A", pied: "#E8653A", c2: "#FFFFFF" },
  { peau: "#F2D0B0", poil: "#C8C4BC", coupe: "boucles", tenue: "pull", haut: "#D8485A", bas: "#5A4A6A", pied: "#3A3A44", c2: "#FFF3DC", c3: "#FFF3DC" },
  { peau: "#A86A44", poil: "#22140F", coupe: "chignon", tenue: "blouse", haut: "#8AD0E0", bas: "#FFFFFF", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#F27FA0" }];
const PETITS: Style[] = [
  { peau: "#F2C8A6", poil: "#D8983A", coupe: "meche", tenue: "pyjama", haut: "#F2E2B8", bas: "#F2E2B8", pied: "#E8483A", c2: "#E8483A" },
  { peau: "#6A4028", poil: "#17100C", coupe: "couettes", tenue: "robe", haut: "#5AC8B8", bas: "#6A4028", pied: "#F2C84A", c2: "#FFFFFF", c3: "#F2C84A" },
  { peau: "#E8B48A", poil: "#8A3A22", coupe: "petard", tenue: "tshirt", haut: "#F2C84A", bas: "#3A4A8A", pied: "#FFFFFF", c2: "#E8483A" },
  { peau: "#D8A078", poil: "#1E1614", coupe: "degrade", tenue: "maillot", haut: "#E8483A", bas: "#FFFFFF", pied: "#22242C", c2: "#FFFFFF" },
  { peau: "#F2D0B0", poil: "#B8642E", coupe: "tresses", tenue: "salopette", haut: "#FFFFFF", bas: "#3A6AA8", pied: "#E8653A", c2: "#F2C84A", c3: "#5AC8B8" },
  { peau: "#A86A44", poil: "#22140F", coupe: "afro", tenue: "hoodie", haut: "#E8653A", bas: "#2E3A5A", pied: "#FFFFFF", c2: "#FFFFFF" }];
export type Sqt = ReturnType<typeof squelette>;
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mb = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const cligne = (T: number, g = 0): boolean => { const c = T / 3.3 + g; return (c - Math.floor(c)) * 3.3 < 0.11; };
const yeux = (T: number, f: Face, g: number): Face => (cligne(T, g) && ["normal", "grand", "bas", "haut"].includes(f.yeux) ? { ...f, yeux: "ferme" } : f);
const pieds = (p: V3, ry: number, e: number, q: Pose, plie = 0): Pose => (plie > 0.004 ? flechit(p, ry, e, q, plie) : plante(p, ry, e, q));

// ------------------------------------------------------------------ Les personnages
type OY = Partial<ActeurM> & { rx?: number; lampe?: number; baud?: boolean; lov?: boolean; pull?: boolean; vent?: number };
/** Yanis : baskets dépareillées, casque à lampe et baudrier tant qu'il « explore » ; ensuite, LE pull. */
function yanis(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OY = {}): ActeurM {
  const { lampe, baud, lov, pull: pl, vent, ...r } = o, st: Style = pl ? YPULL : lampe !== undefined ? { ...YANIS, coupe: "court" } : YANIS;
  return acteur(r.id ?? "yanis", p, ry, EY, pose, st, yeux(c.T, face, 0.37), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "yanis"), plus: (L, sq, T) => {
    bx(L, [0, -0.035, 0], [0.456, 0.14, 0.556], "#2E8AD8", "cuir", undefined, sq.piedD, undefined, N); bx(L, [0, -0.055, 0.29], [0.436, 0.1, 0.212], "#2E8AD8", "cuir", [0.12, 0, 0], sq.piedD, undefined, N);
    if (pl) pq(L, [0, 0.48, 0.264], [0.66, 0.66], texMotif("eclair", ECLAIR, "#FFFFFF"), { M: sq.torse, alpha: true, rug: 0.9 }); if (lampe !== undefined) { casque(L, sq.tete, lampe); for (let i = 0; i < 9; i++) { const a = -0.45 + (i / 8) * (PI + 0.9); sp(L, [0.44 * Math.cos(a), 0.62 - 0.05 * (i % 2), -0.06 - 0.42 * Math.sin(a) * (a > 0 && a < PI ? 1 : 0.1)], [0.24, 0.24, 0.24], YANIS.poil, "mat", undefined, sq.tete); } } if (baud) baudrier(L, sq); if (lov) lovee(L, sq.torse); if (vent !== undefined) cape(L, sq.torse, T, vent); r.plus?.(L, sq, T); } });
}
type OM = Partial<ActeurM> & { rx?: number; /** 0 = sur la tête, 1 = sur le nez ; absent = pas de lunettes */ lun?: number; jet?: number };
/** Sa mère : robe rouge à pois, chignon, torchon sur l'épaule. Ne crie jamais, ne grimace jamais. */
function maman(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OM = {}): ActeurM {
  const { lun, jet, ...r } = o;
  return acteur(r.id ?? "maman", p, ry, r.ech ?? EM, pose, MAMAN, yeux(c.T, { ...face, traits: ["cils", ...(face.traits ?? [])] }, 0.83), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "maman"), plus: (L, sq, T) => {
    pois(L, sq.torse, sq.bassin, !(pose.jg[0] < -0.9 && pose.jd[0] < -0.9)); torchon(L, sq.torse, jet ?? 1); if (lun !== undefined) { const k = lisse(lun); lunettes(L, tr(sq.tete, [0, mel(0.985, 0.42, k), mel(0.33, 0.45, k) + 0.12 * Math.sin(PI * k)], [mel(-0.62, 0, k), 0, 0])); } r.plus?.(L, sq, T); } });
}
/** Le monsieur aux chaussettes : barbe jusqu'aux genoux, UNE chaussette. */
function monsieur(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { deux?: number } = {}): ActeurM {
  const { deux, ...r } = o; void deux;
  return acteur("chaussettes", p, ry, EMO, pose, MONSIEUR, yeux(c.T, { ...face, traits: ["rides", ...(face.traits ?? [])] }, 0.12), { ...r, ouv: r.ouv ?? parle(c.d, c.T, "chaussettes"), plus: (L, sq, T) => {
    for (const [q, j, on] of [[sq.piedG, sq.genouG, true], [sq.piedD, sq.genouD, false]] as Array<[M4, M4, boolean]>) if (on) { bx(L, [0, -0.045, 0.06], [0.49, 0.19, 0.72], "#F2C84A", "laine", undefined, q, undefined, N); bx(L, [0, -0.045, 0.36], [0.5, 0.2, 0.14], "#D8263C", "laine", undefined, q, undefined, N); bx(L, [0, -0.17, 0], [0.42, 0.32, 0.42], "#F2C84A", "laine", undefined, j, undefined, N); for (const y of [-0.08, -0.2]) bx(L, [0, y, 0], [0.435, 0.06, 0.435], "#D8263C", "laine", undefined, j, undefined, N); } else { bx(L, [0, -0.045, 0.02], [0.46, 0.17, 0.62], MONSIEUR.peau, "peau", undefined, q, undefined, N); for (let i = 0; i < 4; i++) bx(L, [-0.16 + i * 0.105, -0.06, 0.37], [0.095, 0.12, 0.13], MONSIEUR.peau, "peau", undefined, q, undefined, N); bx(L, [0, -0.28, 0], [0.38, 0.14, 0.38], MONSIEUR.peau, "peau", undefined, j, undefined, N); }
    barbe(L, sq.tete, T); r.plus?.(L, sq, T); } });
}
const pirate = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur("pirate", p, ry, EPI, pose, PIRATE, yeux(c.T, { ...face, traits: ["barbe", ...(face.traits ?? [])] }, 0.55), { ...o, ouv: o.ouv ?? 0, plus: (L, sq, T) => { tricorne(L, sq.tete); bx(L, [0, 0.12, 0], [1.0, 0.2, 0.58], "#2A1810", "cuir", undefined, sq.torse, undefined, N); bx(L, [0, 0.12, 0.31], [0.28, 0.26, 0.06], OR, "metal", undefined, sq.torse, undefined, N); sp(L, [0.47, 0.24, 0.04], [0.13, 0.16, 0.08], OR, "metal", undefined, sq.tete); o.plus?.(L, sq, T); } });
const mamie = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur("mamiepirate", p, ry, EMP, pose, MAMIE, yeux(c.T, { ...face, traits: ["rides", "cils", ...(face.traits ?? [])] }, 0.71), { ...o, ouv: o.ouv ?? parle(c.d, c.T, "mamiepirate"), plus: (L, sq, T) => { tricorne(L, sq.tete); bx(L, [0, 0.98, 0], [0.98, 0.2, 0.62], "#F2C84A", "laine", undefined, sq.torse, undefined, N); o.plus?.(L, sq, T); } });
const dame = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur("courses", p, ry, EC, pose, DAME, yeux(c.T, { ...face, traits: ["cils", ...(face.traits ?? [])] }, 0.27), { ...o, ouv: o.ouv ?? parle(c.d, c.T, "courses"), plus: (L, sq, T) => { bx(L, [0, 0.98, 0], [0.7, 0.18, 0.62], "#D8483A", "tissu", undefined, sq.torse, undefined, N); bx(L, [0.16, 0.8, 0.31], [0.2, 0.34, 0.07], "#D8483A", "tissu", [0, 0, 0.2], sq.torse, undefined, N); o.plus?.(L, sq, T); } });
/** L'extraterrestre : vert menthe, cravate, très poli ; son numéro de file à la main. */
const alien = (c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur("alien", p, ry, EAL, pose, VERT, yeux(c.T, face, 0.44), { ...o, ouv: o.ouv ?? parle(c.d, c.T, "alien"), plus: (L, sq, T) => {
  const Q = sq.tete; sp(L, [0, 0.76, -0.02], [0.86, 0.46, 0.86], VERT.peau, "peau", undefined, Q); for (const s of [-1, 1]) { const b = 0.08 * h(T, 3.2, s); cy(L, [s * 0.25, 1.2, 0], [0.06, 0.52, 0.06], VERT.peau, "peau", [0, 0, -s * 0.34 + b], Q, undefined, N); sp(L, [s * 0.35 - b * 0.3, 1.48, 0], [0.22, 0.22, 0.22], "#FFD93A", "lum", undefined, Q, 1.15); }
  const M = paume(sq, "d", [0, -0.02, 0.2], [1.35, 0, 0]); ticket(L, tr(M, [0, 0.12, 0.06], [0.1, 0, 0]), "42"); o.plus?.(L, sq, T); } });

// ------------------------------------------------------------------ LE GESTE
/** Une seule fonction, quatre fois : le poing droit sur la hanche, le doigt qui se lève, l'index vers la chose, le regard tranquille vers nous. `vise` = la chose (monde). */
export function geste(T: number, m: Moment, g: Lieu4, vise: V3, peau: string, base: Partial<Pose> = {}): { p: V3; ry: number; pose: Pose; k: number; plus: (L: ListeO, sq: Sqt) => void } {
  const k = k01(T, m.et - 0.14, m.la + 0.12), u = Math.max(0, T - m.la - 0.12), reb = T > m.la + 0.12 ? 0.035 * Math.exp(-u * 9) * Math.sin(u * 32) : 0;
  const b: Pose = plante(g.p, GESTE.ry, g.e, { ...debout(T, 0), torse: 0.015 - 0.03 * k, bg: [0.02, 0.08, -0.12], bd: G.hanche(), tete: [mel(-0.1, -0.36, k), mel(0.02, 0.05, k) + reb, mel(0, 0.07, k)], ...base });
  const sq = squelette(g.p, GESTE.ry, b, g.e), s = pt(sq.torse, [0.68, 0.9, 0]), v: V3 = [vise[0] - s[0], vise[1] - s[1], vise[2] - s[2]], l = Math.hypot(...v), a = 0.85 * g.e, mn: V3 = [s[0] + (v[0] / l) * a, s[1] + (v[1] / l) * a + reb * g.e, s[2] + (v[2] / l) * a];
  return { p: g.p, ry: GESTE.ry, pose: saisir(g.p, GESTE.ry, g.e, b, { g: mn }, k), k, plus: (L, q) => { const M = pt(mainDe(q, "g"), [0, 0, 0]), lv: V3 = [M[0] + 0.3 * g.e, M[1] - 1.0 * (1 - k) * g.e, M[2] + 0.4 * g.e]; indexPointe(L, vers(M, m3(lv, vise, k), g.e), peau); } };
}
/** Le visage du geste : un œil plissé, un sourcil haut, jamais une grimace. */
const FGESTE = (k: number): Face => F(k > 0.6 ? "plisse" : "normal", k > 0.6 ? "haut" : "plat", "ferme", [0, 0]);

// ------------------------------------------------------------------ 1. Le canyon
/** Suspendu dans son baudrier : une main sur la corde, l'autre qui freine, les jambes qui pédalent. */
function suspendu(c: Ctx): { p: V3; pose: Pose; k: number } {
  const { T, e } = c, y = descente(c.d, T), v = (descente(c.d, T - 0.03) - descente(c.d, T + 0.03)) / 0.06, k = borne(v / 9);
  const P: V3 = [-0.56 + 0.05 * h(T, 2.3) * (1 - k), y, 0], q: Pose = { y: -0.1, torse: -0.1 - 0.12 * k + 0.04 * h(T, 3), roulis: 0.07 * h(T, 2.6), tete: [0.12 * h(T, 2.2), -0.1, 0.05 * h(T, 3)], bg: [-2.4, 0.16, -0.75], bd: [-0.35 + 0.2 * h(T, 11), 1.15 + 0.2 * h(T, 8), -0.5], jg: [-1.0 + 0.3 * h(T, 7.5), 0.18, 0.95 + 0.25 * h(T, 6)], jd: [-0.75 - 0.3 * h(T, 7.5), 0.2, 1.1 - 0.25 * h(T, 6)], ...(T < e.c("s1p2") ? { tete: [0.1, -0.42, 0.04 * h(T, 20)] as [number, number, number] } : {}) }; return { p: P, k, pose: saisir(P, 0, EY, q, { g: [0, y + 2.02 + 0.06 * h(T, 9), 0.2] }, 1) };
}
function canyon(c: Ctx): ActeurM[] {
  const { T, e, p } = c, s = suspendu(c), et = { enLair: true };
  const cordeP = (L: ListeO, sq: Sqt): void => { const B = pt(sq.torse, [0.1, 0.06, 0.36]), y = s.p[1]; corde(L, 0, 0.2, y + 0.7, 36); corde(L, 0, 0.2, y - 9, y + 0.7, 1); tube(L, B, [0, y + 1.05, 0.22], 0.07, "#F2C84A", "tissu"); cy(L, [0, y + 1.02, 0.22], [0.16, 0.26, 0.12], "#C8CCD4", "metal", undefined, null, undefined, N); };
  if (p === "s1p1") return [yanis(c, s.p, 0.06 * h(T, 4), s.pose, F("grand", "haut", "o", [0, -0.6]), { lampe: 1, baud: true, ouv: 2, etat: et, plus: cordeP })];
  if (p === "s1p2") {
    const q = k01(T, e.sort - 0.06, e.sort + 0.12), a = 0.22 * h(T, 11); void q; // la tête a traversé le col ; il s'agite dans un pull dix fois trop grand
    return [yanis(c, s.p, 0.1 * h(T, 5), { ...s.pose, torse: 0, tete: [0.3 * h(T, 6.5), 0.02, 0.1 * h(T, 5)], bg: [0.05, 0.05, 0], bd: [0.05, 0.05, 0], jg: [-0.12 + a, 0.06, 0.2], jd: [-0.12 - a, 0.06, 0.2] }, F("grand", "colere", "o", [0.3 * h(T, 5), 0], ["joues"]), { lampe: 1, etat: et, plus: (L, sq) => { cordeP(L, sq); pull(L, tr(sq.torse, [0, 1.07, 0], [0.03 * h(T, 7), 0, 0.04 * h(T, 6)], [1.72, 1.36, 2.1]), "#8A4AB0", "#F2C84A", { bras: 0.55 + 0.2 * h(T, 11), vol: 0.35 * h(T, 9), creux: true }); } })];
  }
  const k = k01(T, e.c("s1p3") + 0.5, e.c("s1p3") + 0.8); return [yanis(c, s.p, 0.35 * h(T, 1.4), { ...s.pose, bd: mb(s.pose.bd, [-1.15, 0.75, -0.35], k), tete: [-0.4 * h(T, 1.4), 0.08, 0.05] }, F("normal", "inquiet", "pince", [0, 0.2], ["joues"]), { lampe: 1, baud: true, etat: et, plus: cordeP })];
}
// ------------------------------------------------------------------ 2. Le camp, au fond du canyon
/** Le monsieur assis sur sa boîte (`main` = point que touche sa main gauche). */
function campeur(c: Ctx, face: Face, o: { tete?: Pose["tete"]; mainG?: V3; kg?: number; leve?: number; plus?: ActeurM["plus"]; ry?: number } = {}): ActeurM {
  const { T } = c, P: V3 = [BOITE[0], 0, BOITE[2] + 0.22], ry = o.ry ?? 0.3, a = assisSur(T, H_BOITE, EMO, 1), lv = o.leve ?? 0, b: Pose = { ...a, torse: 0.08, tete: o.tete ?? [0, 0.05, 0], bg: mb([-0.6, 0.12, -0.95], [-1.75, 0.1, -0.95], lv), bd: [-0.75, 0.05, -1.0], jg: [(a.jg[0] ?? 0) - 0.02, 0.1, a.jg[2]] };
  return monsieur(c, P, ry, o.mainG ? saisir(P, ry, EMO, b, { g: o.mainG }, o.kg ?? 1) : b, face, { posture: "assis", plus: o.plus });
}
function camp(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s2p1") {
    // il se reçoit, montre la corde, tape son casque : clic, la lampe
    const j = bond(T, e.c("s2p1") - 0.32, 0.7), k1 = fen(T, e.corde - 0.25, e.corde, e.clic - 0.2, e.clic - 0.05), k2 = fen(T, e.clic - 0.22, e.clic - 0.03, e.clic + 0.12, e.clic + 0.35), P: V3 = [CRIEUR[0], j.y, CRIEUR[2]];
    let q = pieds(P, 0, EY, { ...respire(debout(T), T, 0, 0.6), tete: [0.05 * h(T, 3), -0.03 - 0.06 * k2, 0.08 * k2], bg: mb([-0.5, 0.1, -0.9], [-1.15, 0.25, -1.0], k1), bd: [-0.2, 0.15, -0.4] }, j.plie + 0.03 * k2); q = saisir(P, 0, EY, q, { d: [P[0] - 0.42, P[1] + 2.42, P[2] + 0.28] }, k2);
    return [yanis(c, P, 0, q, k2 > 0.4 ? F("normal", "haut", "sourire") : F("normal", "plat", "sourire", [0, 0], ["joues"]), { lampe: T > e.clic ? 1 : 0, baud: true, lov: k1 < 0.05, etat: { enLair: j.enLair }, plus: (L, sq) => { if (k1 >= 0.05) { const M = tr(mainDe(sq, "g"), [0, -0.1, 0.02]); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; bx(L, [0.42 * Math.cos(a), -0.42 + 0.42 * Math.sin(a), 0.02 * (i % 3)], [0.12, 0.25, 0.12], i % 2 ? "#FF6A2A" : "#FFF3D8", "tissu", [0, 0, a], tr(null, pt(M, [0, 0, 0]), [0, 0, 0], EY), undefined, N); } } } })];
  }
  if (p === "s2p2" || p === "s2p3") {
    const j = J_VOISIN(c.d), m = suit(j, T, EY), arr = T > j.t1, P: V3 = m.p, mt = fen(T, e.montre - 0.1, e.montre + 0.2, e.fc("s2p2") - 0.2, e.fc("s2p2")), co = p === "s2p3" ? k01(T, e.courage - 0.1, e.courage + 0.2) : 0, tp = co * 0.05 * Math.max(0, h(T - e.courage, 13)) * (T < e.courage + 0.75 ? 1 : 0);
    const ya = yanis(c, P, m.ry, arr ? { ...m.pose, torse: 0.03 + 0.05 * co, tete: [-0.42, 0.06 + 0.06 * co, 0.05 * h(T, 1.8)] } : m.pose, p === "s2p3" ? F(T > e.trait ? "grand" : "normal", "inquiet", co > 0.5 ? "pince" : "ferme", [-0.6, 0.1]) : F("normal", "haut", "ferme", [-0.6, 0.2]), { lampe: 1, baud: true, lov: true, ouv: 0, etat: { touche: ["chaussettes"] } });
    const ep = pt(ya.sq.torse, [-0.56, 1.06, 0.12]);
    return [ya, campeur(c, p === "s2p3" ? F(T < e.courage ? "haut" : "normal", T < e.courage ? "triste" : "doux", "ferme", [co > 0.5 ? 0.6 : 0, T < e.courage ? -0.4 : 0]) : F(mt > 0.4 ? "bas" : "normal", mt > 0.4 ? "triste" : "haut", "ferme", [0.5, mt > 0.4 ? 0.4 : 0]), { tete: [p === "s2p3" ? mel(-0.15, 0.55, co) : 0.62 * k01(T, e.voit, e.voit + 0.25) - 0.35 * mt, -0.02 + 0.12 * mt, 0], leve: mt, mainG: [ep[0], ep[1] + tp, ep[2]], kg: co, plus: (L, sq) => { if (p === "s2p2" && mt > 0.02) { const M = pt(mainDe(sq, "g"), [0, 0, 0.05]); chaussette(L, tr(null, [M[0], M[1] + 0.02, M[2] + 0.12], [0.1 * h(T, 4), -0.5, 0.12 * h(T, 3)], 0.9), "#8A8E98", "#5A5E68"); } } })];
  }
  if (p === "s3p1") {
    const k = k01(T, e.pasla - 0.16, e.pasla + 0.06), cri = fen(T, e.maman - 0.04, e.maman + 0.06, e.maman + 0.5, e.maman + 0.7), tr_ = 0.03 * h(T, 34) * (cri + 0.6 * k), P: V3 = CRIEUR, b = pieds(P, 0, EY, { ...respire(debout(T), T, 0, 0.8), torse: -0.16 * cri + 0.06 * k, tete: [0.1 * tr_ + 0.35 * k * h(T, 9), mel(-0.36, -0.05, k), tr_], bg: mb([-1.95, -0.02, -1.55], [-0.95, 0.85, -0.45], k), bd: mb([-1.95, -0.02, -1.55], [-0.95, 0.85, -0.45], k) }, 0.1 * k);
    return [yanis(c, P, 0, b, k > 0.5 ? F("grand", "colere", "force", [0, 0], ["joues"]) : F("ferme", "inquiet", "force", [0, 0], ["joues"]), { lampe: 1, baud: true, lov: true }), campeur(c, F(cri > 0.3 ? "ferme" : "grand", "inquiet", "pince", [0.6, 0]), { tete: [0.5, 0.12, -0.1 * cri] })];
  }
  if (p === "s3p3") {
    const k = k01(T, e.oui - 0.1, e.oui + 0.05), P: V3 = CRIEUR, b = pieds(P, 0, EY, { ...respire(debout(T), T, 0, 0.8), torse: mel(-0.05, 0.26, k), tete: [0, mel(0, -0.2, k) + 0.02 * h(T, 40) * k, 0], bg: mb([-0.5, 0.2, -1.2], [0.55, 0.3, -0.7], k), bd: mb([-0.5, 0.2, -1.2], [0.55, 0.3, -0.7], k) }, 0.12 * k);
    return [yanis(c, P, 0, b, F(k > 0.5 ? "grand" : "normal", "colere", "force", [0, 0], ["joues"]), { lampe: 1, baud: true, lov: true, ouv: k > 0.3 ? 2 : 0 })];
  }
  if (p === "s3p5") {
    // la voix vient du ciel : tout s'assombrit, il avale sa salive, le monsieur se fait tout petit
    const k = k01(T, e.eclair, e.eclair + 0.1), P: V3 = CRIEUR, b = pieds(P, -0.1, EY, { ...respire(debout(T), T, 0, 0.3), torse: -0.08 * k, tete: [0.12 * h(T, 1.6), mel(-0.05, -0.4, k), 0.02 * h(T, 31) * k], bg: mb([0, 0.08, -0.1], [-1.15, -0.2, -1.6], k), bd: mb([0, 0.08, -0.1], [-1.15, -0.2, -1.6], k) }, 0.06 * k);
    return [yanis(c, P, -0.1, b, F("grand", "inquiet", k > 0.5 ? "pince" : "o", [0, -0.7], ["sueur"]), { lampe: 1, baud: true, lov: true, ouv: 0 }), campeur(c, F("grand", "inquiet", "o", [0.2, -0.7]), { tete: [0.25, -0.38, 0], ry: 0.15 })];
  }
  // s5p1 : les portes du ciel s'ouvrent ; ELLE, immense, à contre-jour
  const k = k01(T, e.ouvre, e.ouvre + 0.25), P: V3 = CRIEUR, b = pieds(P, 0.2, EY, { ...respire(debout(T), T, 0, 0.4), tete: [mel(0.05, 0.62, k), mel(-0.05, -0.28, k), 0], bg: mb([0, 0.08, -0.1], [-0.6, 0.55, -0.5], k), bd: mb([0, 0.08, -0.1], [-0.6, 0.55, -0.5], k), torse: -0.06 * k }), G0: V3 = [1.15, -1.75 + 0.2 * k, -10.9], EG = 3.75;
  return [yanis(c, P, 0.2, b, F("grand", "haut", "o", [0.5, -0.4]), { lampe: 1, baud: true, lov: true, ouv: k > 0.5 ? 2 : 0 }), acteur("geante", G0, -0.04, EG, pieds(G0, -0.04, EG, { ...debout(T), bg: G.hanche(), bd: G.hanche(), tete: [0, 0.12, 0] }), { ...MAMAN, peau: "#7A4A34", haut: "#A81A26" }, F("plisse", "plat", "ferme"), { ouv: 0, figurant: true, plus: (L, sq) => torchon(L, sq.torse) })];
}
// ------------------------------------------------------------------ 3. La mère, dans sa cuisine
function cuisine(c: Ctx): ActeurM[] {
  const { T, e, p } = c, P: V3 = [-0.15, 0, 0.2];
  if (p === "s3p2") {
    // elle essuie une assiette, bien ronde, bien lente ; un sourcil se lève
    const a = T * 3.4, k = k01(T, e.c("s3p2") + 0.1, e.c("s3p2") + 0.4), b = pieds(P, 0.1, EM, { ...respire(debout(T), T), tete: [mel(0.35, -0.1, k), mel(0.12, -0.03, k), 0.08 * k], bg: [-0.92, -0.12, -1.35], bd: [-0.92 + 0.05 * h(a, 1), -0.16, -1.3] }), C: V3 = [P[0] + 0.02, 1.62, P[2] + 0.66], q = saisir(P, 0.1, EM, b, { g: [C[0] + 0.3, C[1] - 0.12, C[2] - 0.02], d: [C[0] + 0.1 * Math.cos(a), C[1] + 0.03 + 0.1 * Math.sin(a), C[2] + 0.1] });
    return [maman(c, P, 0.1, q, F("normal", k > 0.5 ? "haut" : "plat", "ferme"), { plus: (L) => { cy(L, C, [0.78, 0.06, 0.78], "#FFFFFF", "lisse", [PI / 2 - 0.35, 0, 0], null, undefined, N); cy(L, [C[0], C[1], C[2] + 0.02], [0.52, 0.07, 0.52], "#CFE4F2", "lisse", [PI / 2 - 0.35, 0, 0], null, undefined, N); bx(L, [C[0] + 0.1 * Math.cos(a), C[1] + 0.03 + 0.1 * Math.sin(a), C[2] + 0.1], [0.36, 0.3, 0.07], "#F2C84A", "tissu", [-0.35, 0, a * 0.2], null, undefined, N); } })];
  }
  // « Si je viens… » : elle se tourne vers nous, les mains sur les hanches, comme au duel
  const k = k01(T, e.c("s3p4") + 0.04, e.c("s3p4") + 0.36), b = pieds(P, mel(0.5, 0, k), EM, { ...debout(T), torse: 0.02, tete: [0, mel(0.1, 0.06, k), 0], bg: mb([-0.6, 0, -1.0], G.hanche(), k), bd: mb([-0.6, 0, -1.0], G.hanche(), k) }); return [maman(c, P, mel(0.5, 0, k), b, F(T > e.viens - 0.05 ? "plisse" : "normal", "plat", "ferme"), { jet: 1 + 3 * fen(T, e.c("s3p4"), e.c("s3p4") + 0.3, e.fc("s3p4"), e.fc("s3p4") + 1) * h(T, 5) })];
}
// ------------------------------------------------------------------ 4. La ville se fige
export const VELO0: V3 = [-1.55, 0, 0.7], VELO_RY = 0.5;
/** Horloge de la rue : elle s'arrête pile sur « ça ». */
export const Tg = (c: { T: number; e: ReturnType<typeof E> }): number => Math.min(c.T, c.e.gel);
export const cabre = (T: number, e: ReturnType<typeof E>): number => k01(T, e.gel - 0.3, e.gel) * 0.42;
export const veloP = (T: number, e: ReturnType<typeof E>): V3 => { const s = -2.6 * (e.gel - T); return [VELO0[0] + Math.sin(VELO_RY) * s, 0, VELO0[2] + Math.cos(VELO_RY) * s]; };
function rue(c: Ctx): ActeurM[] {
  const { e, p } = c, T = Tg(c), fig = c.T >= e.gel, r: ActeurM[] = [], V = veloP(T, e), cb = cabre(T, e);
  // le cycliste : en équilibre sur la roue arrière, plus rien ne tombe
  const M = tr(null, V, [-cb, VELO_RY, 0], 1, "YXZ"), S = pt(M, [0, 1.36, -0.42]), w = T * 9, cy_: Style = { ...PETITS[2], tenue: "veste", haut: "#3E8E6A", bas: "#3A3F5E", c2: "#FFF3DC", mhaut: "tissu", poil: "#8A3A22", coupe: "queue" }, ec = 0.84, pc: V3 = [S[0], S[1] - 0.95 * ec + 0.2, S[2]];
  let qc: Pose = { ...debout(T), torse: 0.34 - cb, tete: [-0.2, -0.24 + (fig ? 0.05 : 0), 0], bg: [-1.2, 0, -0.3], bd: [-1.2, 0, -0.3], jg: [-1.0 + 0.35 * Math.sin(w), 0.02, 0.9 + 0.3 * Math.cos(w)], jd: [-1.0 - 0.35 * Math.sin(w), 0.02, 0.9 - 0.3 * Math.cos(w)] }; qc = saisir(pc, VELO_RY, ec, qc, { g: pt(M, [0.4, 1.7, 0.4]), d: pt(M, [-0.4, 1.7, 0.4]) });
  r.push(acteur("cycliste", pc, VELO_RY, ec, qc, cy_, F("grand", "haut", fig ? "o" : "sourire", fig ? [0.3, -0.4] : [0, 0]), { figurant: true, ouv: 0, etat: { enLair: true } }));
  // le marchand de crêpes, la crêpe en l'air ; une petite qui saute à la corde
  const C: V3 = [2.13, 0, -1.2]; r.push(acteur("crepier", C, -0.35, 0.95, pieds(C, -0.35, 0.95, { ...debout(T), tete: [0.05, -0.36, 0], bg: [-1.25 - 0.25 * k01(T, e.gel - 0.6, e.gel - 0.3), 0.1, -0.5], bd: [-0.8, 0.15, -0.7] }), { peau: "#F2C8A6", poil: "#C8742A", coupe: "degrade", tenue: "tablier", haut: "#FFFFFF", bas: "#3A4A6A", pied: "#3A2A24", c2: "#E8483A", acc: ["toque"] }, F("grand", "haut", "o", [0, -0.7], ["moustache"]), { figurant: true, ouv: 0, plus: (L, sq) => { const q = pt(mainDe(sq, "g"), [0, 0, 0]); cy(L, [q[0] - 0.12, q[1] + 0.02, q[2] + 0.42], [0.62, 0.06, 0.62], "#2A2E38", "metal", [0, 0, 0.1], null, undefined, N); bx(L, [q[0], q[1], q[2] + 0.1], [0.08, 0.06, 0.4], "#8A5A34", "bois", undefined, null, undefined, N); } }));
  const u = (T - e.gel) * 1.75 + 0.25, f = u - Math.floor(u), y = 0.62 * 4 * f * (1 - f), Q: V3 = [-2.3, y, -1.6], a = 2 * PI * f; r.push(acteur("sauteuse", Q, 0.35, 0.66, { ...pieds([Q[0], 0, Q[2]], 0.35, 0.66, { ...debout(T), tete: [0, -0.1, 0], bg: [-0.5, 0.62, -0.7], bd: [-0.5, 0.62, -0.7] }), jg: [-0.4, 0, 0.9], jd: [-0.4, 0, 0.9], pg: undefined, pd: undefined }, PETITS[1], F("grand", "haut", "sourire", [0.3, -0.2]), { figurant: true, ouv: 0, etat: { enLair: true }, plus: (L, sq) => { const g = pt(mainDe(sq, "g"), [0, 0, 0]), d_ = pt(mainDe(sq, "d"), [0, 0, 0]), m: V3 = [(g[0] + d_[0]) / 2, (g[1] + d_[1]) / 2, (g[2] + d_[2]) / 2]; let v: V3 = g; for (let i = 1; i <= 12; i++) { const s = i / 12, l = Math.sin(PI * s), w_: V3 = [mel(g[0], d_[0], s), mel(g[1], d_[1], s) - 1.35 * l * Math.cos(a), mel(g[2], d_[2], s) + 1.1 * l * Math.sin(a)]; bx(L, [(v[0] + w_[0]) / 2, (v[1] + w_[1]) / 2, (v[2] + w_[2]) / 2], [0.07, 0.07, Math.hypot(v[0] - w_[0], v[1] - w_[1], v[2] - w_[2]) + 0.03], "#F2C84A", "tissu", [-Math.atan2(w_[1] - v[1], Math.hypot(w_[0] - v[0], w_[2] - v[2])), Math.atan2(w_[0] - v[0], w_[2] - v[2]), 0], null, undefined, N); v = w_; } void m; } }));
  // un facteur au fond, les lettres suspendues
  const X: V3 = [-1.35, 0, -4.6]; r.push(acteur("facteur", X, 0.2, 0.96, pieds(X, 0.2, 0.96, { ...debout(T), tete: [0.2, -0.2, 0], bg: [-1.0, 0.7, -0.4], bd: [-1.2, 0.5, -0.4] }), { peau: "#6A4028", poil: "#17100C", coupe: "court", tenue: "veste", haut: "#2E5EA8", bas: "#2A3450", pied: "#2A2024", c2: "#F2C84A", mhaut: "tissu", c3: "#2E5EA8", acc: ["casquette"] }, F("grand", "haut", "o", [0, -0.5]), { figurant: true, ouv: 0 }));
  void p; return r;
}
// ------------------------------------------------------------------ 5. La chambre : une seconde
const PULL_V: V3 = [ARM[0], 1.95, ARM[2] - 0.32];
/** Assis par terre, au pied de l'armoire. */
const parTerre = (T: number, x: number, z: number, o: Partial<Pose> = {}): { p: V3; pose: Pose } => ({ p: [x, 0, z], pose: { ...assisSur(T, 0.13, EY, 0), ...o } });
function chambre(c: Ctx): ActeurM[] {
  const { T, e, p } = c, m = e.G1;
  if (p === "s5p2") {
    const j = J_MERE(c.d), w = suit(j, T, EM, undefined, { amp: 0.6 }), q = parTerre(T, 0.14, 1.35, { tete: [-0.62, -0.42, 0], bg: [0.5, 0.35, -0.3], bd: [0.5, 0.35, -0.3], torse: -0.42 });
    return [maman(c, w.p, w.ry, w.pose, F("normal", "plat", "ferme", [0.3, 0])), yanis(c, q.p, 0.1, q.pose, F("grand", "haut", "o", [-0.6, -0.5]), { lampe: 1, baud: true, ouv: 0, posture: "assis" })];
  }
  if (p === "s5p3") {
    const g = geste(T, m, G_MAMAN, PULL_V, MAMAN.peau), b = k01(T, m.quoi, m.quoi + 0.18), q = parTerre(T, 0.14, 1.35, { tete: [mel(-0.6, 0.72, b), mel(-0.35, -0.4, b), 0], bg: [0.5, 0.35, -0.3], bd: [0.5, 0.35, -0.3], torse: -0.42 });
    return [maman(c, g.p, g.ry, g.pose, FGESTE(g.k), { plus: g.plus }), yanis(c, q.p, 0.1, q.pose, F("grand", "haut", "o", [b > 0.5 ? 0.6 : -0.6, -0.5]), { lampe: 1, baud: true, ouv: b > 0.5 ? 2 : 0, posture: "assis" })];
  }
  const P: V3 = [-0.3, 0, 0.75];
  if (p === "s6p1") {
    // son visage se vide
    const v = k01(T, e.plie - 0.1, e.plie + 0.3), w = k01(T, e.repasse, e.repasse + 0.3), b = pieds(P, 0.12, EY, { ...respire(debout(T), T, 0, 0.1), torse: 0.05 + 0.06 * w, tete: [mel(0.55, -0.02, v), mel(-0.12, 0.05, v) + 0.1 * w, 0.06 * w], bg: [0.02, 0.05, -0.04], bd: [0.02, 0.05, -0.04] });
    return [yanis(c, P, 0.12, b, v < 0.5 ? F("grand", "haut", "o", [0.6, 0]) : F("bas", "triste", w > 0.5 ? "triste" : "ferme", [0, 0]), { lampe: w > 0.5 ? 0 : 1, baud: true, ouv: 0 })];
  }
  const t1 = k01(T, e.tente - 0.25, e.tente), g = k01(T, e.tente + 0.12, e.tente + 0.42), P2: V3 = [-0.1, 0, 1.0], b = pieds(P2, 0.2, EY, { ...respire(debout(T), T, 0, 0.5), torse: 0.1 + 0.1 * g, tete: [mel(0, 0.6, t1) - 0.55 * g, 0.12 * t1 - 0.1 * g, 0.03 * h(T, 24) * g], bg: mb([-0.4, 0.2, -0.6], [-1.0, 0.45, -0.25], t1), bd: mb([-0.4, 0.2, -0.6], mb([-1.05, -0.3, -0.35], [-0.95, 0.35, -0.45], g), t1) }, 0.1 * g), Mm: V3 = [-1.4, 0, -0.45];
  return [yanis(c, P2, 0.2, b, F("grand", g > 0.5 ? "colere" : "inquiet", "force", [g > 0.5 ? 0 : 0.6, 0.2], ["joues"]), { lampe: 0, baud: true }), maman(c, Mm, 0.45, pieds(Mm, 0.45, EM, { ...respire(debout(T), T), bg: G.hanche(), bd: G.hanche(), tete: [0.15, 0.1, 0.03] }), F("normal", "plat", "sourire", [0.4, 0.2]), { ouv: 0 })];
}
// ------------------------------------------------------------------ 6. Toutes les mères ; le pirate et la sienne
export const petitP = (i: number): V3 => { const q = pieceP(i); return [q[0] + 0.78, q[1], -0.15]; };
function coupe(c: Ctx): ActeurM[] {
  const { T, e } = c, r: ActeurM[] = [];
  for (let i = 0; i < 6; i++) { const q = pieceP(i), t0 = e.coupe[i], m: Moment = { et: t0 - 0.26, la: t0 - 0.12, quoi: t0, fin: 0 }, ge: Lieu4 = { p: [q[0] - 0.86, q[1], -0.1], e: 0.8 }, P = petitP(i), dit_ = T > t0, vise: V3 = [P[0], q[1] + [2.0, 1.95, 1.05, 1.9, 1.3, 2.1][i], P[2] + 0.1], g = geste(T, m, ge, vise, MERES[i].peau), ec = 0.62;
    r.push(acteur(`mere${i}`, g.p, g.ry, ge.e, g.pose, MERES[i], FGESTE(g.k), { figurant: true, ouv: 0, plus: g.plus }));
    const b = pieds(P, -0.1, ec, { ...respire(debout(T, i), T, i), tete: [dit_ ? 0 : 0.5 * h(T, 6, i), dit_ ? -0.32 : 0.16, 0], bg: i === 2 ? [-1.35, 0, -0.6] : i === 5 ? [-2.0, -0.1, -0.7] : dit_ ? [-0.6, 0.6, -0.9] : [-0.75, 0.3, -0.7], bd: dit_ ? [-0.6, 0.6, -0.9] : [-0.75, 0.3, -0.7] });
    r.push(acteur(`petit${i}`, P, -0.1, ec, b, PETITS[i], dit_ ? F("grand", "haut", "o", [0, -0.5]) : F("normal", "inquiet", "pince", [0.4 * h(T, 6, i), 0.3]), { figurant: true, ouv: dit_ ? 2 : 0, plus: (L, sq) => {
      const Q = sq.tete; if (i === 0) { sp(L, [0, 1.13, 0], [0.46, 0.42, 0.4], "#C8945A", "laine", undefined, Q); sp(L, [0, 1.48, 0.04], [0.38, 0.36, 0.36], "#C8945A", "laine", undefined, Q); for (const s of [-1, 1]) { sp(L, [s * 0.16, 1.66, 0.02], [0.14, 0.14, 0.1], "#A8743E", "laine", undefined, Q); sp(L, [s * 0.07, 1.52, 0.21], [0.05, 0.06, 0.03], "#1A1216", "lisse", undefined, Q); } }
      if (i === 1) { bx(L, [0, 1.0, 0], [0.9, 0.3, 0.9], "#F27FA0", "laine", undefined, Q, undefined, N); sp(L, [0, 1.28, 0], [0.32, 0.32, 0.32], "#FFFFFF", "laine", undefined, Q); }
      if (i === 2) { const M = paume(sq, "g", [0, -0.06, 0.1]); bx(L, [0, 0, 0.06], [0.2, 0.14, 0.66], "#22242C", "lisse", undefined, M, undefined, N); for (let k = 0; k < 4; k++) sp(L, [0, 0.08, -0.12 + 0.12 * k], [0.09, 0.05, 0.08], k ? "#D8DCE4" : "#E8283C", "lisse", undefined, M); }
      if (i === 3) { sp(L, [0, 1.36, 0], [0.8, 0.8, 0.8], "#FFFFFF", "cuir", undefined, Q); for (let k = 0; k < 5; k++) sp(L, [0.33 * Math.cos(k * 1.257), 1.36 + 0.3 * Math.sin(k * 1.257), 0.22], [0.2, 0.2, 0.14], "#22242C", "cuir", undefined, Q); }
      if (i === 4) { bx(L, [0, 0.42, -0.42], [0.86, 0.9, 0.34], "#E8283C", "tissu", undefined, sq.torse, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.3, 0.55, 0.02], [0.13, 0.8, 0.6], "#B81E2E", "tissu", undefined, sq.torse, undefined, N); }
      if (i === 5) { const M = pt(mainDe(sq, "g"), [0, 0, 0]); cy(L, [M[0] - 0.02, M[1] + 0.3, M[2]], [0.05, 1.1, 0.05], "#8A5A34", "bois", undefined, null, undefined, N); for (let k = 0; k < 8; k++) bx(L, [M[0] - 0.02 + 0.32 * Math.cos(k * 0.785), M[1] + 0.82, M[2] + 0.32 * Math.sin(k * 0.785)], [0.5, 0.05, 0.38], k % 2 ? "#E8483A" : "#FFF3DC", "tissu", [0, -k * 0.785, -0.42], null, undefined, N); } } })); }
  return r;
}
const FESSES: V3 = [COFFRE[0], COFFRE[1], COFFRE[2] + 0.3];
function assisPirate(c: Ctx, o: { tete?: Pose["tete"]; bas?: number; ry?: number; torse?: number } = {}): { p: V3; ry: number; pose: Pose } {
  const a = assisSur(c.T, H_COFFRE, EPI, 2), ry = o.ry ?? -0.12; return { p: FESSES, ry, pose: { ...a, torse: o.torse ?? 0.06, tete: o.tete ?? [0, 0.22, 0], bg: [-0.85, -0.1, -1.0], bd: [-0.85, -0.1, -1.0], jg: [a.jg[0], 0.16, (a.jg[2] ?? 0) + 0.12 * h(c.T, 2.4)], jd: [a.jd[0], 0.16, (a.jd[2] ?? 0) - 0.12 * h(c.T, 2.4)] } };
}
function ile(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s7p2" || p === "s7p3") {
    // la carte à l'envers : il la retourne d'un tour complet… toujours à l'envers
    const venu = p === "s7p3" ? k01(T, e.rame + 0.15, e.rame + 0.45) : 0, q = assisPirate(c, { tete: [mel(0.05 * h(T, 2), -0.55, venu), mel(0.3, 0.12, venu), 0.07 * h(T, 1.5)] }), tour = 2 * PI * k01(T, e.carte - 0.15, e.carte + 0.5), sq0 = squelette(q.p, q.ry, q.pose, EPI), C = pt(sq0.torse, [0, 0.34 - 0.14 * venu, 0.84]);
    const M = tr(null, C, [-0.35, q.ry, 0.06 * h(T, 2.2) + tour]), pose = saisir(q.p, q.ry, EPI, q.pose, { g: pt(tr(null, C, [-0.35, q.ry, 0]), [0.44, 0.02, -0.05]), d: pt(tr(null, C, [-0.35, q.ry, 0]), [-0.44, 0.02, -0.05]) });
    const pi = pirate(c, q.p, q.ry, pose, venu > 0.5 ? F("grand", "inquiet", "pince", [-0.6, 0]) : F("bas", "colere", "pince", [0, 0.4]), { posture: "assis", plus: (L) => carte(L, M) }); if (p === "s7p2") return [pi];
    const w = suit(J_MAMIE(c.d), T, EMP, undefined, { amp: 0.4, haut: { bg: [-0.85, -0.14, -1.25], bd: [-0.85, -0.14, -1.25] } }); return [pi, mamie(c, w.p, w.ry, w.pose, F("normal", "plat", "ferme"), { plus: (L, sq) => tricot(L, tr(sq.torse, [0, 0.42, 0.62], [0.3, 0, 0]), T) })];
  }
  if (p === "s7p4") {
    const m = e.G2, vise: V3 = [COFFRE[0] - 0.1, COFFRE[1] + H_COFFRE - 0.12, COFFRE[2] + 0.4], g = geste(T, m, G_PIRATE, vise, MAMIE.peau), b = k01(T, m.quoi, m.quoi + 0.2), q = assisPirate(c, { tete: [mel(-0.7, 0.05, b), mel(0.18, 0.62, b), 0], torse: mel(0.02, 0.16, b) });
    return [mamie(c, g.p, g.ry, g.pose, FGESTE(g.k), { plus: (L, sq) => { g.plus(L, sq); tricot(L, tr(sq.bassin, [-0.62, 0.1, 0.32], [0.3, 0.2, 0.5], 0.8), 0); } }), pirate(c, q.p, q.ry, { ...q.pose, bg: mb(q.pose.bg, [-0.55, 0.7, -0.4], b), bd: mb(q.pose.bd, [-0.55, 0.7, -0.4], b) }, F("grand", b > 0.5 ? "haut" : "inquiet", b > 0.5 ? "o" : "pince", [b > 0.5 ? 0 : -0.6, b > 0.5 ? 0.7 : 0]), { ouv: b > 0.5 ? 2 : 0, posture: "assis" })];
  }
  // il se soulève d'une fesse, regarde dessous… et nous regarde
  const k = fen(T, e.c("s7p5") + 0.12, e.c("s7p5") + 0.4, e.dessus - 0.1, e.dessus + 0.2), r = k01(T, e.dessus, e.dessus + 0.3), q = assisPirate(c, { tete: [mel(0.6 * k, 0, r), mel(0.6, 0.06, r), 0.18 * k], torse: mel(0.22, 0.02, r) }), po: Pose = { ...q.pose, roulis: -0.16 * k, bg: mb([-0.4, 0.6, -0.6], [-0.75, 0.25, -1.2], r), bd: mb([-0.4, 0.6, -0.6], [-0.75, 0.25, -1.2], r) }, P: V3 = [G_PIRATE.p[0], 0, G_PIRATE.p[2]];
  return [pirate(c, q.p, q.ry, po, r > 0.5 ? F("normal", "triste", "pince", [0, 0], ["joues", "sueur"]) : F("grand", "haut", "o", [0.2, 0.7]), { posture: "assis" }), mamie(c, P, 0.45, pieds(P, 0.45, EMP, { ...respire(debout(T), T), tete: [-0.1, 0.12, 0.03 * h(T, 2)], bg: [-0.85, -0.14, -1.25], bd: [-0.85, -0.14, -1.25] }), F("normal", "plat", "sourire", [0, 0.3]), { ouv: 0, plus: (L, sq) => tricot(L, tr(sq.torse, [0, 0.42, 0.62], [0.3, 0, 0]), T) })];
}
// ------------------------------------------------------------------ 7. Les savants, la dame, et celui qui attend
function savants(c: Ctx): ActeurM[] {
  const { T } = c, ES = 0.95; return OEIL.map((o, i) => { const ry = OEIL_RY[i], dec = i === 1 ? 0.17 : -0.17 * (i ? -1 : 1), P: V3 = [o[0] - 0.5 * ES * Math.sin(ry) - dec * ES * Math.cos(ry), 0, o[2] - 0.5 * ES * Math.cos(ry) + dec * ES * Math.sin(ry)], fe = 0.02 + 0.02 * h(T, 1.6, i * 2), b = pieds(P, ry, ES, { ...debout(T, i), torse: 0.0, roulis: 0.02 * h(T, 1.2, i), tete: [0, 0, 0], bg: i === 1 ? [0.5, -0.12, -1.0] : [-0.8, 0.1, -1.0 + 0.1 * h(T, 5, i)], bd: i === 1 ? [0.5, -0.12, -1.0] : [-0.8, 0.05, -1.1 + 0.08 * h(T, 7, i)] }, fe);
    return acteur(`savant${i}`, P, ry, ES, b, SAVANTS[i], F("plisse", "haut", "o", [0, 0], i === 2 ? ["moustache"] : []), { figurant: true, ouv: 0, plus: (L, sq) => { if (i !== 1) { const M = tr(sq.torse, [0, 0.46, 0.6], [-0.5, 0, 0]); bx(L, [0, 0, 0], [0.5, 0.06, 0.4], "#E8483A", "papier", undefined, M, undefined, N); bx(L, [0, 0.04, 0], [0.46, 0.04, 0.36], "#FFFDF4", "papier", undefined, M, undefined, N); } } }); });
}
function invite(c: Ctx, o: { lev?: number; salut?: number; face?: Face; tete?: Pose["tete"]; tend?: V3 } = {}): ActeurM {
  const { T } = c, l = o.lev ?? 0, s = o.salut ?? 0, ry = -0.18, b = pieds(ALIEN, ry, EAL, { ...respire(debout(T, 3), T, 3), torse: 0.2 * s, tete: o.tete ?? [0.16 * h(T, 0.9), 0.02, 0], bd: mb([-0.62, 0.02, -1.0], [-0.95, 0.05, -1.25], l), bg: mb([0.02, 0.06, -0.08], [-2.5 + 0.16 * h(T, 13), 0.5, -0.5], l) });
  return alien(c, ALIEN, ry, o.tend ? saisir(ALIEN, ry, EAL, b, { g: o.tend }, 1) : b, o.face ?? F("grand", "plat", "ferme", [0.3 * h(T, 0.9), 0]));
}
export function cabasP(d: Donnees, T: number): { p: V3; ry: number; pen: number } { const e = E(d), j = J_COURSES(d), w = suit(j, T, EC), k = k01(T, j.t1 - 0.45, j.t1 + 0.1), F0: V3 = [-1.72, 0, 1.45]; void e; return { p: [mel(w.p[0] - 0.95 * Math.sin(w.ry) - 0.1, F0[0], k), 0, mel(w.p[2] - 0.95 * Math.cos(w.ry) + 0.35, F0[2], k)], ry: mel(w.ry, 0.25, k), pen: mel(-0.42, 0, k) }; }
function dome(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s8p1" || p === "s8p2") return [...savants(c), invite(c, { tete: p === "s8p1" ? [mel(-0.35, 0.1, k01(T, e.c("s8p1") + 0.9, e.c("s8p1") + 1.3)), 0.24 * fen(T, e.c("s8p1") + 1.2, e.c("s8p1") + 1.5, e.c("s8p1") + 2.0, e.c("s8p1") + 2.3), 0] : [-0.3, -0.3, 0], face: F("grand", p === "s8p2" ? "haut" : "plat", "ferme", p === "s8p2" ? [-0.3, -0.5] : [0, 0]) })];
  if (p === "s8p3") { const w = suit(J_COURSES(c.d), T, EC, undefined, { amp: 0.7, haut: undefined }); return [...savants(c), invite(c, { tete: [-0.55, 0, 0], face: F("grand", "haut", "ferme", [-0.6, 0]) }), dame(c, w.p, w.ry, w.enMarche ? { ...w.pose, bd: [0.6, 0.12, -0.25] } : w.pose, F("normal", "plat", "ferme", [0.2, 0]))]; }
  if (p === "s8p4") { const m = e.G3, vise: V3 = [ALIEN[0] - 0.3, 1.86, ALIEN[2] + 0.15], g = geste(T, m, G_COURSES, vise, DAME.peau), s = k01(T, e.salue - 0.16, e.salue + 0.1); return [...savants(c), dame(c, g.p, g.ry, g.pose, FGESTE(g.k), { plus: g.plus }), invite(c, { lev: s, salut: fen(T, e.salue - 0.05, e.salue + 0.1, e.salue + 0.25, e.salue + 0.5), tete: [T > m.quoi ? 0.05 : -0.4, 0.04, 0.05 * s], face: s > 0.4 ? F("joie", "haut", "sourire") : F("grand", "haut", "ferme", [T > m.quoi ? 0 : -0.5, 0]) })]; }
  // « BONJOUR ?! » : Yanis, la mâchoire par terre ; l'autre lui tend la main ; les savants n'ont RIEN vu
  const k = k01(T, e.crie - 0.06, e.crie + 0.06), P: V3 = [-0.85, 0, 0.95], y = bond(T, e.crie - 0.06, 0.35), P2: V3 = [P[0], y.y, P[2]], b = pieds(P2, 0.35, EY, { ...respire(debout(T), T, 0, 0.6), torse: -0.16 * k, tete: [0.12, -0.08, 0.03 * h(T, 34) * k], bg: mb([-0.3, 0.1, -0.5], [-0.75, 0.95, -0.7], k), bd: mb([-0.3, 0.1, -0.5], [-0.75, 0.95, -0.7], k) }, y.plie * 0.5);
  return [...savants(c), yanis(c, P2, 0.35, b, F("grand", "haut", "force", [0.5, 0]), { pull: true, etat: { enLair: y.enLair } }), invite(c, { salut: 0.35, tete: [-0.35, 0.05, 0.08], face: F("joie", "haut", "sourire", [-0.4, 0]), tend: [ALIEN[0] - 0.95, 1.5, ALIEN[2] + 0.55] })];
}
// ------------------------------------------------------------------ 8. Toutes les mères de la ville
const RANG: Array<{ q: number | "maman" | "mamie" | "dame"; p: V3; ry: number }> = [{ q: "maman", p: [-1.35, 0, -1.35], ry: 0.18 }, { q: "dame", p: [1.35, 0, -1.35], ry: -0.18 }, { q: "mamie", p: [2.05, 0, 0.0], ry: -0.4 }, { q: 1, p: [-2.1, 0, -0.1], ry: 0.4 }, { q: 0, p: [-2.1, 1.02, -3.75], ry: 0.12 }, { q: 3, p: [0, 1.02, -3.75], ry: 0 }, { q: 5, p: [2.1, 1.02, -3.75], ry: -0.12 }];
function place(c: Ctx): ActeurM[] {
  const { T, e, p } = c, a = e.c("s9p1"), tour = p === "s9p1" ? 2 * PI * lisse((T - a) / Math.max(0.4, e.faites - 0.05 - a)) : 0, k = p === "s9p1" ? k01(T, e.faites - 0.12, e.faites + 0.05) : 0, hs = k01(T, e.hausse, e.hausse + 0.16) * (1 - 0.55 * k01(T, e.hausse + 0.75, e.hausse + 1.1)), P: V3 = [0, 0, 0.75];
  const b = p === "s9p1" ? pieds(P, tour, EY, { ...respire(debout(T), T, 0, 0.8), torse: -0.12 * k, tete: [0.2 * h(T, 8) * (1 - k), -0.08 - 0.12 * k, 0.03 * h(T, 34) * k], bg: mb([-0.8, 0.9, -0.5], [-1.35, 0.75, -0.6], k), bd: mb([-0.8, 0.9, -0.5], [-1.35, 0.75, -0.6], k) }, 0.05 * Math.abs(h(T, 9)) * (1 - k)) : pieds(P, 0, EY, { ...respire(debout(T), T, 0, 0.3), torse: 0.07, tete: [0, 0.1 + 0.06 * hs, 0.05], bg: [0, 0.05, -0.05], bd: [0, 0.05, -0.05] });
  const r: ActeurM[] = [yanis(c, P, tour, b, p === "s9p1" ? F("grand", "colere", "force", [0, 0], ["joues"]) : F(T > e.hausse + 0.7 ? "plisse" : "grand", "triste", "pince", [0, 0]), { pull: true, etat: { glisse: true } })];
  for (const [i, m] of RANG.entries()) { const ec = m.q === "mamie" ? EMP : typeof m.q === "number" ? 0.94 : EM, q = pieds(m.p, m.ry, ec, { ...respire(debout(T, i), T, i), y: 0, tete: [0.05 * h(T, 1.1, i) - m.ry * 0.4, 0.03 - 0.05 * hs, 0.13 * hs * (i % 2 ? 1 : -1)], bg: mb([0.02, 0.07, -0.1], [-0.42, 0.62, -1.25], hs), bd: mb([0.02, 0.07, -0.1], [-0.42, 0.62, -1.25], hs) }), f = F("normal", hs > 0.4 ? "haut" : "plat", hs > 0.4 ? "pince" : "ferme", [0, 0]);
    if (m.q === "maman") r.push(maman(c, m.p, m.ry, q, f)); else if (m.q === "mamie") r.push(mamie(c, m.p, m.ry, q, f)); else if (m.q === "dame") r.push(dame(c, m.p, m.ry, q, f)); else r.push(acteur(`mere${m.q}`, m.p, m.ry, ec, q, MERES[m.q], yeux(T, f, i * 0.17), { figurant: true, ouv: parle(c.d, T, "maman") })); }
  return r;
}
// ------------------------------------------------------------------ 9. Les lunettes, et L'EFFET
/** La mère à genoux devant le canapé, les lunettes SUR la tête ; `lev` = elle relève le visage. */
function genoux(c: Ctx, lev: number, o: { main?: number; face?: Face } = {}): ActeurM {
  const { T } = c, P: V3 = MERE_G, ry = -0.42, b: Pose = { y: -0.47, torse: mel(0.5, 0.2, lev), roulis: 0.03 * h(T, 2), tete: [mel(0.3 * h(T, 1.7), 0.1, lev), mel(0.05, -0.1, lev), 0], bg: [-0.95 + 0.14 * h(T, 4) * (o.main ?? 1), 0.12, -0.4], bd: [-1.0 - 0.14 * h(T, 4) * (o.main ?? 1), 0.12, -0.4], jg: [-0.25, 0.06, 1.72], jd: [-0.25, 0.06, 1.72] };
  return maman(c, P, ry, b, o.face ?? F("normal", "plat", "ferme", [0.3 * h(T, 1.7), 0.4]), { lun: 0, ouv: 0, posture: "genoux", etat: { touche: ["yanis"] } });
}
/** Les lunettes sur la tête de la mère à genoux (monde). */
export const lunettesP = (d: Donnees, T: number): V3 => { const a = acteurs(d, T).find((x) => x.id === "maman"); return a ? pt(a.sq.tete, [0, 0.99, 0.36]) : [0.9, 2, 0.6]; };
export const TABOURET: V3 = [-1.2, 0, 0.1], H_TAB = 0.46;
const bol = (L: ListeO, p: V3): void => { cy(L, p, [0.42, 0.22, 0.42], "#5AB8C8", "lisse", undefined, null, undefined, N); cy(L, [p[0], p[1] + 0.115, p[2]], [0.36, 0.02, 0.36], "#FFF6E0", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) sp(L, [p[0] + 0.12 * Math.cos(i), p[1] + 0.13, p[2] + 0.12 * Math.sin(i * 1.7)], [0.08, 0.05, 0.08], "#E8A04A", "mat"); };
function salon(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s10p1" || p === "s10p2") {
    const fg = k01(T, e.fige, e.fige + 0.15), mange = p === "s10p1" ? 0.5 + 0.5 * h(T, 7) : 0, a = assisSur(T, H_TAB, EY, 0), Y: V3 = TABOURET, B: V3 = [Y[0] + 0.1, 1.1, Y[2] + 0.62], q = saisir(Y, 0.3, EY, { ...a, torse: 0.08 + 0.06 * mange * (1 - fg), tete: p === "s10p2" ? [0.62 * h(T - e.c("s10p2"), 3.2), -0.05, 0] : [mel(0, 0.6, fg), mel(0.12, -0.06, fg), 0] }, { g: [B[0] + 0.24, B[1], B[2] - 0.05], d: [B[0] - 0.2, mel(B[1] + 0.12, B[1] + 0.26, mange * (1 - fg)), B[2] - 0.02] });
    const ya = yanis(c, Y, 0.3, q, F(fg > 0.5 ? "grand" : "normal", fg > 0.5 ? "haut" : "plat", fg > 0.5 ? "o" : "pince", [0.6, 0.1]), { pull: true, ouv: 0, posture: "assis", plus: (L, sq) => { bol(L, B); const D = pt(mainDe(sq, "d"), [0, 0, 0.05]); bx(L, [D[0] + 0.05, D[1] + 0.06, D[2] + 0.1], [0.05, 0.05, 0.42], "#D8DCE4", "metal", [-0.5, 0.4, 0], null, undefined, N); } });
    if (p === "s10p1") {
      // elle soulève un coussin, regarde dessous, le repose
      const k = k01(T, e.souleve - 0.1, e.souleve + 0.25), P: V3 = [1.05, 0, 0.35], b = pieds(P, -0.2, EM, { ...respire(debout(T), T), torse: mel(0.05, 0.2, k), tete: [0.3 * h(T, 2.2), 0.16, 0], bg: [-0.8, 0.02, -0.6], bd: [-0.8, 0.02, -0.6] }, 0.06 * k), C: V3 = [P[0] - 0.12, mel(1.2, 1.72, k), P[2] + 0.82], w = saisir(P, -0.2, EM, b, { g: [C[0] + 0.36, C[1], C[2] - 0.05], d: [C[0] - 0.36, C[1], C[2] - 0.05] }); return [ya, maman(c, P, -0.2, w, F("normal", "plat", "ferme", [0.3 * h(T, 2.2), 0.5]), { lun: 0, ouv: 0, plus: (L) => bx(L, C, [0.72, 0.24, 0.62], "#F2C84A", "laine", [0.35 * k, 0, 0.1 * h(T, 6) * k], null, undefined, N) })];
    }
    // toute la maison : tout vole derrière elle, elle reste parfaitement calme
    const P: V3 = [0.95, 0, 0.3], s = h(T, 11), b = pieds(P, -0.15, EM, { ...respire(debout(T), T), torse: 0.08, roulis: 0.03 * s, tete: [0.25 * h(T, 4), 0.1, 0], bg: [-1.3 + 0.9 * Math.max(0, s), 0.35, -0.9 + 0.5 * Math.max(0, s)], bd: [-1.3 + 0.9 * Math.max(0, -s), 0.35, -0.9 + 0.5 * Math.max(0, -s)] }); return [ya, maman(c, P, -0.15, b, F("normal", "plat", "ferme", [0.5 * h(T, 4), 0.3]), { lun: 0, ouv: 0 })];
  }
  const g0 = G_YANIS;
  if (p === "s10p3") { const k = k01(T, e.saTete - 0.1, e.saTete + 0.15), b = pieds(g0.p, 0.45, EY, { ...respire(debout(T), T), torse: 0.05 - 0.09 * k, tete: [0.2, mel(0.12, 0.04, k), 0], bg: mb([-0.95, -0.2, -1.2], [-0.4, 0.35, -0.5], k), bd: mb([-0.95, -0.2, -1.2], [-0.4, 0.35, -0.5], k) }); return [yanis(c, g0.p, 0.45, b, F("grand", k > 0.5 ? "haut" : "plat", k > 0.5 ? "o" : "ferme", [0.6, 0.1]), { pull: true, ouv: k > 0.5 ? 1 : 0 }), genoux(c, 0)]; }
  if (p === "s11p1") {
    // il se redresse au ralenti ; la nappe devient une cape
    const k = lisse((T - e.leve) / 0.75), v = k01(T, e.cape - 0.15, e.cape + 0.35), b = pieds(g0.p, mel(0.5, 0.12, k), EY, { ...respire(debout(T), T, 0, 0.2), torse: mel(0.34, -0.1, k), tete: [0, mel(0.5, -0.04, k), 0], bg: mb([-0.5, 0.05, -0.6], [0.22, 0.5, -0.5], k), bd: mb([-0.5, 0.05, -0.6], [0.22, 0.5, -0.5], k) }, 0.3 * (1 - k)); return [yanis(c, g0.p, mel(0.5, 0.12, k), b, k > 0.6 ? F("plisse", "colere", "ferme", [0, 0]) : F("bas", "colere", "ferme"), { pull: true, vent: v, ouv: 0 })];
  }
  if (p === "s11p3") { const m = e.G4, L0 = (() => { const a = genoux(c, k01(T, m.quoi, m.quoi + 0.3), { main: 1 - k01(T, m.la, m.la + 0.1), face: T > m.quoi + 0.1 ? F("haut", "haut", "ferme", [-0.2, -0.7]) : undefined }); return a; })(), vise = pt(L0.sq.tete, [0, 1.0, 0.36]), g = geste(T, m, g0, vise, YANIS.peau); return [yanis(c, g.p, g.ry, g.pose, FGESTE(g.k), { pull: true, vent: 0.92 * (1 - 0.6 * k01(T, m.quoi + 0.2, m.quoi + 0.9)), plus: g.plus }), L0]; }
  if (p === "s12p1") {
    // elle baisse ses lunettes, lui tapote la joue ; le projecteur s'éteint
    const Y: V3 = [-0.82, 0, 0.55], P: V3 = [0.72, 0, 0.35], ry = -0.62, bs = k01(T, e.baisse, e.baisse + 0.22), tp = fen(T, e.tapote - 0.16, e.tapote, e.tapote + 0.75, e.tapote + 1.0), tap = Math.max(0, h(T - e.tapote, 15)) * 0.09 * tp, de = k01(T, e.eteint, e.eteint + 0.3);
    const ya = yanis(c, Y, 0.55, pieds(Y, 0.55, EY, { ...respire(debout(T), T), torse: mel(-0.06, 0.1, de), tete: [mel(0.15, -0.15, de), mel(-0.16, 0.16, de), -0.05 * tp - 0.03 * tap * 10], bg: [0.05, 0.12, -0.15], bd: [0.05, 0.12, -0.15] }), de > 0.4 ? F("bas", "triste", "triste", [0, 0]) : F("grand", bs > 0.5 ? "inquiet" : "haut", bs > 0.5 ? "pince" : "o", [0.5, -0.2]), { pull: true, vent: 0.1 * (1 - de), ouv: 0, etat: { touche: ["maman"] } });
    const jo = pt(ya.sq.tete, [0.52, 0.3, 0.12]), b = pieds(P, ry, EM, { ...respire(debout(T), T), torse: 0.08, tete: [0.1, 0.16, 0.04], bg: [0.02, 0.08, -0.12], bd: [-0.3, 0.06, -0.5] }), sq0 = squelette(P, ry, b, EM), lu = pt(sq0.tete, [0.46, mel(0.98, 0.44, bs), mel(0.34, 0.42, bs)]), k0 = fen(T, e.c("s12p1") - 0.2, e.c("s12p1") + 0.05, e.baisse + 0.28, e.baisse + 0.5); let w = saisir(P, ry, EM, b, { g: lu }, k0); w = saisir(P, ry, EM, w, { d: [jo[0] + 0.1 + tap, jo[1], jo[2]] }, tp); return [ya, maman(c, P, ry, w, F("normal", "doux", "sourire", [-0.4, 0.2]), { lun: bs, etat: { touche: ["yanis"] } })];
  }
  // s12p2 : la cape retombée ; un bras entre par le bord du cadre et lui rend sa chaussette
  const k = k01(T, e.rend, e.rend + 0.3), Y: V3 = [0.12, 0, 0.6], b = pieds(Y, -0.08, EY, { ...respire(debout(T), T, 0, 0.1), torse: 0.05, tete: [mel(0, -0.3, fen(T, e.rend - 0.2, e.rend + 0.1, e.rend + 0.5, e.rend + 0.8)), 0.06, 0.05], bg: [0.02, 0.05, -0.05], bd: mb([0.02, 0.05, -0.05], [-1.05, 0.3, -0.6], k) }); return [yanis(c, Y, -0.08, b, F("normal", "triste", "ferme", [T > e.rend && T < e.rend + 0.5 ? -0.6 : 0, 0], ["joues"]), { pull: true, vent: 0.02 })];
}
/** Main droite de Yanis (monde) : la chaussette y arrive. */
export const mainY = (d: Donnees, T: number): V3 => { const a = acteurs(d, T).find((x) => x.id === "yanis"); return a ? pt(mainDe(a.sq as Sqt, "d"), [0, 0, 0.05]) : [0, 1.5, 1]; };
/** Les voisins aux fenêtres, jumelles, pop-corn, bigoudis. */
function facade(c: Ctx): ActeurM[] {
  const { T, e } = c, V = [...MERES, ...PETITS, SAVANTS[0], DAME, SAVANTS[2]]; const r: ActeurM[] = [];
  for (let i = 0; i < FEN.nx * FEN.ny; i++) { const q = fenetreP(i), t0 = e.volets - 0.1 + 0.4 * alea(i * 3 + 1), k = k01(T, t0 + 0.05, t0 + 0.32), st = V[(i * 4 + 2) % V.length], ec = 0.74, P: V3 = [q[0], q[1] - 0.52 - 1.33 * ec - 0.5 * (1 - k), q[2] - 0.62 + 0.36 * k], b: Pose = { ...debout(T, i), torse: 0.16 * k, tete: [-q[0] * 0.06 + 0.04 * h(T, 2, i), 0.05 + 0.02 * (q[1] - 5), 0.05 * h(T, 1.7, i)], bg: i % 3 === 1 ? [-1.95, -0.2, -1.55] : [-0.95, 0.12, -0.85], bd: i % 3 === 1 ? [-1.95, -0.2, -1.55] : [-0.95, 0.12, -0.85] };
    r.push(acteur(`voisin${i}`, P, 0, ec, b, { ...st, jupe: undefined }, F("grand", "haut", i % 3 === 0 ? "o" : i % 3 === 1 ? "pince" : "sourire", [0, 0.3]), { figurant: true, ouv: 0, etat: { fond: true, enLair: true }, plus: (L, sq) => { if (i % 4 === 2) { const M = tr(sq.torse, [0.02, 0.36, 0.62]); bx(L, [0, 0, 0], [0.42, 0.46, 0.34], "#E8283C", "papier", undefined, M, undefined, N); for (let j = 0; j < 9; j++) sp(L, [-0.15 + 0.15 * (j % 3), 0.26 + 0.05 * (j % 2), -0.1 + 0.1 * Math.floor(j / 3)], [0.15, 0.13, 0.15], "#FFF3C8", "mat", undefined, M); } } })); }
  return r;
}
// ------------------------------------------------------------------ 10. La question
export const CHAT_P: V3 = [0.24, 0.62, 0.5], MONSIEUR_F: V3 = [1.42, 0, 0.1];
/** L'oreille du chat (monde), là où est la chaussette. */
const OREILLE: V3 = [CHAT_P[0] + 0.2, CHAT_P[1] + 1.55, CHAT_P[2] + 0.02];
function question(c: Ctx): ActeurM[] {
  const { T, e } = c, P: V3 = [-1.0, 0, 1.0], q = k01(T, e.c("s13p1") + 0.05, e.c("s13p1") + 0.3), t2 = k01(T, t0q(c) - 0.1, t0q(c) + 0.15), b = pieds(P, 0.06, EY, { ...respire(debout(T), T, 0, 0.1), torse: 0.06 * q, tete: [0.05 * h(T, 1.9), -0.02, 0.07 * t2], bg: mb([0.02, 0.05, -0.05], [-0.55, 0.12, -1.25], t2), bd: mb([0.02, 0.05, -0.05], [-1.2, 0.06, -0.55], q * (1 - 0.6 * t2)) });
  const v = k01(T, e.trouveCh, e.trouveCh + 0.25), pr = k01(T, e.prend, e.prend + 0.3), M = MONSIEUR_F, ry = mel(-0.35, -0.6, v), w = pieds(M, ry, EMO, { ...respire(debout(T, 2), T, 2), torse: 0.1 + 0.08 * v, tete: [mel(0.35 * h(T, 2.6), -0.3, v), mel(0.3, 0.1, v), 0], bg: [-0.5, 0.2, -0.6], bd: mb([-0.8, 0.1, -0.7], [-0.9, 0.5, -0.8], v) }), s = saisir(M, ry, EMO, w, { d: [OREILLE[0] + 0.16, OREILLE[1] + 0.05, OREILLE[2]] }, pr);
  return [yanis(c, P, 0.06, b, F("normal", "haut", "sourire", [0, 0], ["joues"]), { pull: true }), monsieur(c, M, ry, s, v > 0.5 ? F("grand", "haut", "rire", [-0.6, 0]) : F("bas", "triste", "ferme", [0.4 * h(T, 2.6), 0.5]), { ouv: v > 0.5 ? 1 : 0 })];
}
const t0q = (c: Ctx): number => c.e.trouveCh;

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const c: Ctx = { d, T, e: E(d), p: H.seg(d, T) }, ou = lieuDe(d, T);
  if (ou === "canyon") return canyon(c); if (ou === "camp") return camp(c); if (ou === "cuisine") return cuisine(c); if (ou === "rue") return rue(c); if (ou === "chambre") return chambre(c); if (ou === "coupe") return coupe(c);
  if (ou === "ile") return ile(c); if (ou === "dome") return dome(c); if (ou === "place") return place(c); if (ou === "salon") return salon(c); if (ou === "facade") return facade(c); return question(c);
}
export const teteDe = (d: Donnees, T: number, id: string): V3 => { const a = acteurs(d, T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 2, 0]; };
export { PULL_V };
