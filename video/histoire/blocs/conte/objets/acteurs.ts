/** « Les objets ont la rage » (humour-objets) — Nour, plan par plan : prise la cuillère dans la bouche, convoquée, trempée. PUR. */
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mixP, plante, regarde, respire, saisir, suit } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { CANAPE1, CANAPE2, CHAISE, E, EC2, EN, FRIGO1, FRIGO2, H, HS, J_COULOIR, J_RUE, LIT, PANIER, RC2, RF1, RF2, RN5, RN9, TABOURET, eau, parleN, type Donnees, type Plan } from "./histoire";

export const PEAU = "#C98E62", SWEAT = "#2FA874", CH1 = "#F6BE22", CH2 = "#E4508A";
const NOUR: Style = { peau: PEAU, poil: "#33201A", coupe: "boucles", iris: "#4A2C18", tenue: "hoodie", haut: SWEAT, bas: "#3C4A78", pied: CH1, c2: "#F2EAD8", semelle: CH1, carrure: 1.12, court: false };
type SqP = Parameters<NonNullable<ActeurM["plus"]>>[1];
type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const cligne = (T: number): boolean => { const c = T / 2.9 + 0.37; return (c - Math.floor(c)) * 2.9 < 0.12; };
const cap = (p: V3, q: V3): number => Math.atan2(q[0] - p[0], q[2] - p[2]);
/** Point du repère d'un objet posé (sol, tourné de ry). */
const loc = (p: V3, ry: number, q: V3, ech = 1): V3 => pt(tr(null, p, [0, ry, 0], ech), q);

/** Cuillère : `M` = le bout du manche, elle part vers +z. */
export function cuillere(L: ListeO, M: M4): void { bx(L, [0, 0, 0.17], [0.045, 0.022, 0.36], "#DCE4EA", "metal", undefined, M, undefined, false); sp(L, [0, -0.008, 0.41], [0.13, 0.05, 0.19], "#DCE4EA", "metal", undefined, M); }
/** Doigts, chaussettes dépareillées (par-dessus les pieds : elle vit en chaussettes), cordons, capuche. */
function details(L: ListeO, sq: SqP, T: number, o: { mains: string; capuche: number; chaussures?: boolean }): void {
  for (const [c, C] of [["g", sq.coudeG], ["d", sq.coudeD]] as const) if (o.mains.includes(c)) for (let i = 0; i < 4; i++) bx(L, [-0.123 + i * 0.082, -0.525, 0.03], [0.07, 0.09, 0.27], PEAU, "peau", undefined, C, undefined, false);
  for (const [P, G_, c, c2] of [[sq.piedG, sq.genouG, CH1, "#E8564A"], [sq.piedD, sq.genouD, CH2, "#7CD0C4"]] as Array<[M4, M4, string, string]>) {
    if (o.chaussures) { bx(L, [0, -0.02, 0.05], [0.47, 0.17, 0.64], "#F4F0E4", "cuir", undefined, P, undefined, false); bx(L, [0, -0.1, 0.06], [0.5, 0.05, 0.7], "#FFFFFF", "mat", undefined, P, undefined, false); bx(L, [0, 0.02, 0.2], [0.48, 0.03, 0.12], "#E8564A", "cuir", undefined, P, undefined, false); }
    else { bx(L, [0, -0.03, 0.04], [0.47, 0.17, 0.62], c, "laine", undefined, P, undefined, false); for (const z of [-0.12, 0.08, 0.28]) bx(L, [0, -0.025, z], [0.48, 0.175, 0.07], c2, "laine", undefined, P, undefined, false); }
    bx(L, [0, -0.29, 0], [0.42, 0.24, 0.43], c, "laine", undefined, G_, undefined, false); bx(L, [0, -0.25, 0], [0.43, 0.06, 0.44], c2, "laine", undefined, G_, undefined, false);
  }
  for (const s of [-1, 1]) { bx(L, [s * 0.12, 0.66, 0.36], [0.04, 0.36, 0.03], "#F2EAD8", "tissu", [0, 0, s * 0.05 + 0.03 * h(T, 3, s)], sq.torse, undefined, false); }
  // grande poche ventrale, une étoile brodée
  bx(L, [0, 0.27, 0.335], [0.66, 0.3, 0.05], "#24885C", "tissu", undefined, sq.torse, undefined, false); for (const r of [0, PI / 4]) bx(L, [0, 0.62, 0.36], [0.17, 0.17, 0.02], "#F6BE22", "tissu", [0, 0, r], sq.torse, undefined, false);
  if (o.capuche > 0.02) { const K = tr(sq.tete, [0, 0.0, -0.36], [-1.7 * (1 - o.capuche), 0, 0]); const c = SWEAT, c2 = "#268A5E"; bx(L, [0, 1.13, 0.34], [1.18, 0.13, 1.1], c, "tissu", undefined, K, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.56, 0.6, 0.3], [0.13, 1.06, 1.0], c, "tissu", undefined, K, undefined, false); bx(L, [0, 0.58, -0.18], [1.16, 1.1, 0.12], c2, "tissu", undefined, K, undefined, false); bx(L, [0, 1.07, 0.86], [1.12, 0.12, 0.12], c2, "tissu", undefined, K, undefined, false); }
}
type O = Partial<ActeurM> & { mains?: string; capuche?: number; fixe?: boolean; rx?: number; chaussures?: boolean };
function nour(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { mains = "gd", capuche = 0, fixe, chaussures, ...r } = o, ou = r.ouv ?? parleN(c.d, c.T), f: Face = { ...face, traits: ["cils", ...(face.traits ?? [])] };
  const y = !fixe && cligne(c.T) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur("nour", p, ry, EN, pose, NOUR, y, { ...r, ouv: ou, plus: (L, sq, t) => { details(L, sq, t, { mains, capuche, chaussures }); r.plus?.(L, sq, t); } });
}
const pieds = (p: V3, ry: number, pose: Pose, plie = 0): Pose => (plie > 0.001 ? flechit(p, ry, EN, pose, plie) : plante(p, ry, EN, pose));
/** La tête de Nour (monde), pour le regard des objets. */
export const teteN = (d: Donnees, T: number): V3 => { const a = acteurs(d, T)[0]; return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 2, 6]; };
/** Main de Nour (monde). */
export const mainN = (d: Donnees, T: number, cote: "g" | "d"): V3 => { const a = acteurs(d, T)[0]; return a ? pt(cote === "g" ? a.sq.coudeG : a.sq.coudeD, [0, -0.56, 0.05]) : [0, -9, 0]; };
/** Tremblement du frisson. */
const fris = (T: number, k: number): number => 0.03 * k * h(T, 58);

// ------------------------------------------------------------------ 1. La cuisine
export const NOUR1: V3 = [0.62, 0, 0.42], NOUR1B: V3 = [0.86, 0, 0.62];
function cuisine(c: Ctx): ActeurM[] {
  const { T, e, p } = c, b = respire(debout(T, 1), T, 1);
  if (p === "s1p1" || p === "s1p2") {
    // prise sur le fait : la main au fond du frigo, la cuillère dans la bouche ; elle lâche tout et recule d'un pas
    const k = k01(T, e.lache, e.lache + 0.34), P = m3(NOUR1, NOUR1B, k), ry = mel(-0.42, -0.62, k), pris = loc(FRIGO1, RF1, [0.34, 1.16, 0.5]), sur = fen(T, e.lache - 0.05, e.lache + 0.06, e.lache + 0.14, e.lache + 0.55), co = k01(T, e.baton, e.baton + 0.3);
    let q: Pose = { ...b, torse: mel(0.06, -0.12, k) + 0.02 * h(T, 23) * (1 - k), roulis: mel(0.12, 0, k), tete: [mel(-0.34, -0.6, k), mel(-0.26, -0.3, k), 0.04 * h(T, 9)], bg: [mel(-0.9, -1.7, k) - 0.5 * sur, mel(0.35, 0.5, k), mel(-1.5, -1.3, k)], bd: [-1.7 - 0.5 * sur, 0.5, -1.3] };
    if (co > 0) q = { ...q, bg: [mel(q.bg[0], -2.0, co), mel(q.bg[1] ?? 0, -0.1, co), mel(q.bg[2] ?? 0, -2.2, co)], torse: mel(q.torse ?? 0, 0.14, co), y: -0.05 * co };
    q = pieds(P, ry, q, 0.05 * sur); if (k < 1) q = saisir(P, ry, EN, q, { d: pris }, 1 - k);
    const f = T < e.lache ? F("grand", "haut", "pince", [-0.5, -0.8], ["joues"]) : co > 0.4 ? F("bas", "triste", "pince", [0.3, 0.6], ["joues", "sueur"]) : F("grand", "haut", "o", [-0.6, -0.8], ["sueur"]);
    return [nour(c, P, ry, q, f, { fixe: true, etat: { glisse: true, touche: ["frigo"] }, plus: (L, sq) => { if (T < e.lache) cuillere(L, tr(sq.tete, [0.02, 0.2, 0.86], [0.18 + 0.12 * h(T, 11), PI + 0.35, 0])); } })];
  }
  if (p === "s2p1") {
    // elle nous prend à témoin, la main devant la bouche, sans quitter le frigo des yeux
    const P: V3 = [0.64, 0, 1.55], ry = -0.08, k = k01(T, 3.72, 3.95), mot = k01(T, 4.5, 4.72), co = fen(T, 3.0, 3.12, 3.5, 3.75);
    const q = pieds(P, ry, { ...b, torse: 0.1 * mot, tete: [mel(0, 0.08, k) - 0.55 * co, 0.02 - 0.1 * co, 0.09 * h(T, 5) * mot], bd: [mel(-0.1, -1.35, k) + 0.14 * h(T, 9) * k, mel(0.1, 0.55, k), mel(-0.3, -1.05, k)], bg: [mel(-0.2, -1.72, mot), mel(0.08, -0.32, mot), mel(-0.4, -2.2, mot)] });
    return [nour(c, P, ry, q, F(co > 0.5 ? "grand" : mot > 0.5 ? "grand" : "normal", mot > 0.5 ? "haut" : "inquiet", "o", [co > 0.5 ? -0.8 : 0, 0], ["sueur"]), { fixe: true })];
  }
  if (p === "s2p2") {
    // elle se penche pour regarder dedans
    const P: V3 = [1.02, 0, -0.02], ry = -0.72, k = k01(T, e.ouvre + 0.12, e.ouvre + 0.5);
    const q = pieds(P, ry, { ...b, torse: mel(-0.08, 0.3, k), tete: [mel(-0.5, -0.62, k), mel(-0.28, 0.02, k), 0], bg: [-0.5, 0.2, -1.3], bd: [-0.5, 0.2, -1.3] }, 0.05 * k);
    return [nour(c, P, ry, saisir(P, ry, EN, q, { g: pt(tr(null, P, [0, ry, 0], EN), [0.24, 0.78, 0.36]), d: pt(tr(null, P, [0, ry, 0], EN), [-0.24, 0.78, 0.36]) }, k), F("grand", "haut", k > 0.6 ? "o" : "pince", [0, -0.2]))];
  }
  // vue du fond du frigo : elle regarde le citron, qui lui tourne le dos
  const P = loc(FRIGO1, RF1, [-0.3, 0, 2.35]), ry = RF1 + PI, k = k01(T, e.tourne + 0.12, e.tourne + 0.4);
  const q = pieds(P, ry, { ...b, torse: mel(0.32, 0.12, k), tete: [0.05 * h(T, 3), mel(0.12, 0.04, k), mel(0.1, -0.14, k)], bg: [mel(-0.6, -2.0, k), mel(0.1, -0.14, k), mel(-1.0, -2.1, k)], bd: [-0.35, 0.1, -0.7] }, mel(0.09, 0, k));
  return [nour(c, P, ry, q, k < 0.4 ? F("grand", "haut", "o", [0, 0.2]) : F("grand", "triste", "triste", [0, 0.3], ["joues"]), { fixe: true })];
}

// ------------------------------------------------------------------ 2. La rue, le couloir
function dehors(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, couloir = p === "s3p3", j = couloir ? J_COULOIR(d) : J_RUE(d), par = parleN(d, T) > 0 ? 1 : 0, tour = p === "s3p2" ? fen(T, e.cancan + 0.45, e.cancan + 0.65, e.cancan + 1.15, e.cancan + 1.35) : 0; void par;
  const m = suit(j, T, EN, undefined, { g: 1, haut: couloir ? { bd: [-1.0 + 0.12 * h(T, 8), 0.42, -1.25], tete: [0.32 * h(T, 4.6), 0.03, 0] } : { bd: [-1.05 + 0.2 * h(T, 7), 0.45, -1.1], tete: [mel(0.1 * h(T, 3), 0.95, tour), 0.02, 0.07 * h(T, 5)] } });
  const f = couloir ? F(T > e.c("s3p3") + 1.1 ? "grand" : "normal", "inquiet", "pince", [0.8 * h(T, 4.6), 0], ["sueur"]) : tour > 0.4 ? F("grand", "inquiet", "pince", [0.6, 0]) : F("normal", "haut", "doux", [0, 0]);
  return [nour(c, m.p, m.ry, m.pose, f, { chaussures: !couloir })];
}

// ------------------------------------------------------------------ 3. Le canapé
export const NOUR4: V3 = [-0.12, 0, CANAPE1[2] + 0.46], NOUR4B: V3 = [-1.32, 0, 0.75];
function canape1(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s4p1" || p === "s4p2") {
    const pris = k01(T, e.c("s4p1") + 0.22, e.c("s4p1") + 0.42), res = p === "s4p2" ? k01(T, e.ressort, e.ressort + 0.12) : 0, saut = fen(T, e.ressort, e.ressort + 0.12, e.ressort + 0.22, e.ressort + 0.5), P: V3 = [NOUR4[0] - 0.5 * res, NOUR4[1] + 0.3 * saut, NOUR4[2] + 0.02 * res];
    const a = assisSur(T, HS, EN, 1), q: Pose = { ...a, torse: mel(-0.52, 0.1, pris) - 0.1 * saut, roulis: 0.14 * res, tete: [mel(0.1, 0, pris) + 0.7 * h(T, 6.2) * pris * (1 - res) * (p === "s4p1" ? 1 : 0.2) + 1.05 * res, mel(0.4, 0.28, pris) - 0.1 * res, 0.05 * h(T, 3)], bg: mixB([-0.55, -0.12, -1.15], [-0.5 - 1.9 * res, 0.08 + 0.3 * res, -0.7], pris), bd: mixB([-0.55, -0.12, -1.15], [-0.45 - 1.4 * res, 0.08 + 0.3 * res, -0.7], pris) };
    return [nour(c, P, 0, q, pris < 0.5 ? F("bas", "plat", "langue", [0, 0.6], ["cernes"]) : res > 0.4 ? F("grand", "haut", "o", [0.8, 0.2], ["sueur"]) : F("grand", "inquiet", "pince", [0.6 * h(T, 6.2), 0.8], ["joues"]), { posture: "assis", etat: { enLair: res > 0 && T < e.ressort + 0.55, touche: ["canape"] } })];
  }
  // debout, au garde-à-vous, toute confuse : elle s'incline
  const k = k01(T, e.leve - 0.06, e.leve + 0.3), P = NOUR4B, cib = loc(CANAPE1, 0, [0, 1.2, -0.5]), ry = 0.62, inc = fen(T, e.leve + 0.78, e.leve + 0.98, e.leve + 1.14, e.leve + 1.34), b = respire(debout(T, 1), T, 1);
  const q = pieds(P, ry, { ...b, torse: mel(-0.1, 0.06, k) + 0.3 * inc, tete: [...regarde(P, ry, EN, cib, 0.5)] as [number, number, number], bg: [-0.85, -0.5, -1.35], bd: [-0.85, -0.5, -1.35] }, 0.03 * inc); q.tete = [q.tete![0], q.tete![1] - 0.2 * inc, 0];
  return [nour(c, P, ry, q, F(inc > 0.5 ? "ferme" : "normal", "triste", "pince", [0.4, 0], ["joues", "sueur"]))];
}
const mixB = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];

// ------------------------------------------------------------------ 4. L'interrogatoire ; 5. le concert
export const H_TAB = 0.5, SCENE6: V3 = [0, 0, 0.55], NOUR6: V3 = [0.95, 0, 0.35];
function bain(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "s6p1") {
    // elle chante à pleins poumons (aucun son : c'est la brosse qui parle), les yeux fermés, le micro au bec
    const P = SCENE6, ry = -0.14, b = 0.5 + 0.5 * h(T, 11), q = pieds(P, ry, { ...debout(T, 1), torse: -0.16 + 0.05 * h(T, 11), roulis: 0.06 * h(T, 5.5), tete: [0.12, -0.3 - 0.06 * h(T, 11), 0.08 * h(T, 5.5)], bg: [-2.75 + 0.14 * h(T, 11), 0.42, -0.18], bd: [-1.32, 0.1, -1.72] }, 0.05 * b), q2 = saisir(P, ry, EN, q, { d: pt(tr(null, P, [0, ry, 0], EN), [-0.62, 1.42 + 0.04 * h(T, 11), 0.66]) }, 1);
    return [nour(c, P, ry, q2, F("ferme", "haut", "force", [0, 0], ["joues"]), { ouv: 0, fixe: true, mains: "gd" })];
  }
  if (p === "s6p2") {
    // la brosse est reposée ; elle cache ses mains, gênée
    const P = NOUR6, ry = -0.75, k = k01(T, e.c("s6p2") + 0.3, e.c("s6p2") + 0.55), q = pieds(P, ry, { ...respire(debout(T, 1), T, 1), torse: 0.04 - 0.06 * k, tete: [mel(-0.62, 0.35, k), mel(0.02, 0.2, k), 0.1 * k], bg: [0.55, 0.1, -0.5], bd: [0.55, 0.1, -0.5], y: -0.02 });
    return [nour(c, P, ry, q, k < 0.5 ? F("grand", "haut", "o", [-0.6, -0.1], ["joues"]) : F("bas", "triste", "pince", [0.6, 0.6], ["joues", "sueur"]))];
  }
  const P = TABOURET, ry = RN5, sock: V3 = [PANIER[0], 2.05, PANIER[2] + 0.2], a = assisSur(T, H_TAB, EN, 1), rec = p === "s5p2" ? k01(T, e.etire, e.etire + 0.16) : 0, cap_ = p === "s5p4" ? 1 - k01(T, e.capuche + 0.12, e.capuche + 0.55) : 1, mach = p === "s5p3" ? 1 : 0;
  const tr0 = regarde(P, ry, EN, sock, 0.55), g = p === "s5p3" ? k01(T, e.c("s5p3") + 0.02, e.c("s5p3") + 0.3) : 0;
  let q: Pose = { ...a, torse: 0.1 - 0.42 * rec, tete: [mel(tr0[0], 0.32, mach), mel(tr0[1], 0.04, mach) - 0.02 * rec, 0.02 * h(T, 30) * (p === "s5p1" ? 1 : 0)], bg: [-0.8, 0.0, -0.85], bd: [-0.8, 0.0, -0.85] };
  if (g) q = { ...q, bg: [mel(-0.8, 0.45, g), mel(0, 0.7, g), mel(-0.85, -0.7, g)] };
  if (p === "s5p4") { const t = tr(null, P, [0, ry, 0], EN); const hq = k01(T, e.capuche - 0.05, e.capuche + 0.12), pos = k01(T, e.capuche + 0.62, e.capuche + 0.95); q = { ...q, torse: 0.08 + 0.12 * pos, tete: [tr0[0] * 0.8, 0.34 * pos, 0] }; q = saisir(P, ry, EN, q, { g: pt(t, [0.5, mel(2.05, 1.5, 1 - cap_), 0.1]) }, hq * (1 - pos)); q = saisir(P, ry, EN, q, { d: pt(t, [0.12, 1.3, 0.5]) }, pos); if (pos > 0) q = saisir(P, ry, EN, q, { g: pt(t, [0.05, 1.12, 0.52]) }, pos); }
  if (rec > 0) q = { ...q, bg: [mel(-0.8, -0.35, rec), 0.55 * rec, -0.4], bd: [mel(-0.8, -0.35, rec), 0.55 * rec, -0.4] };
  const f = p === "s5p1" ? F("grand", "inquiet", "pince", [-0.7, -0.2], ["sueur"]) : p === "s5p2" ? F("grand", rec > 0.5 ? "haut" : "inquiet", rec > 0.5 ? "force" : "pince", [-0.6, -0.4], ["sueur"]) : p === "s5p3" ? F("normal", "inquiet", "pince", [0.7, 0.1], ["sueur"]) : F(T > e.capuche + 0.9 ? "ferme" : "bas", "triste", "triste", [-0.4, 0.5]);
  return [nour(c, P, ry, q, f, { posture: "assis", capuche: cap_, fixe: p === "s5p2", etat: { touche: ["~tabouret"] } })];
}

// ------------------------------------------------------------------ 6. Le lit
export const NOUR7: V3 = [LIT[0] - 0.05, 0, LIT[2] - 0.62];
function chambre(c: Ctx): ActeurM[] {
  const { T, e, p } = c, H_ = 0.72, P = NOUR7, deb = k01(T, e.sonne + 0.12, e.sonne + 0.34), tape = k01(T, e.tape - 0.16, e.tape), rec = k01(T, e.tape + 0.42, e.tape + 0.85), dort = p === "s7p2" ? 1 : rec, l = 1 - deb * (1 - dort);
  const a = assisSur(T, H_ + 0.02, EN, 1); let q: Pose = { ...a, jg: [-1.5, 0.03, 0.04], jd: [-1.5, 0.03, 0.04], pg: -1.1, pd: -1.1, torse: mel(0.12, -0.78, l), tete: [mel(0.35, 0.5, l), mel(-0.05, 0.42, l), mel(0, 0.12, l)], bg: mixB([-1.0, 0.4, -1.1], [-0.5, 0.35, -0.7], l), bd: mixB([-1.2, 0.3, -1.6], [-0.5, 0.35, -0.7], l) };
  const cib: V3 = [1.04, 0.86 + mel(1.55, 0.82, tape), -1.42]; const bras = p === "s7p1" ? k01(T, e.tape - 0.42, e.tape - 0.14) * (1 - 0.0) : 0; if (bras > 0) { q = { ...q, roulis: -0.3 * bras, torse: mel(q.torse ?? 0, -0.12, bras) }; q = saisir(P, 0, EN, q, { g: cib }, bras); }
  const f = p === "s7p2" ? F(T > e.c("s7p2") + 0.9 ? "plisse" : "ferme", "triste", "pince", [0.8, 0.2], ["cernes"]) : deb < 0.3 ? F("ferme", "doux", "o", [0, 0], ["cernes"]) : T < e.tape - 0.05 ? F("grand", "haut", "force", [0.7, 0], ["cernes"]) : F("plisse", "triste", "doux", [0, 0], ["cernes"]);
  return [nour(c, P, 0, q, f, { posture: "assis", etat: { enLair: true, touche: ["lit", "~matelas", "~couette", "~drap", "~oreiller", "table de nuit", "~reveil"] }, fixe: p === "s7p1" })];
}

// ------------------------------------------------------------------ 7. La réunion
export const NOUR8: V3 = [-0.98, 0, -4.35], NOUR10B: V3 = [0.1, 0, 0.3], NOUR11: V3 = [-0.22, 0, 0.7], NOUR12: V3 = [-0.98, 0, 0.85], NOUR10D: V3 = [0.25, 0, 1.5];
const CNOUR = loc(CANAPE2, RC2, [0.05, 0, 0.42], EC2);
function reunion(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, b = respire(debout(T, 1), T, 1), tf: V3 = loc(FRIGO2, RF2, [0, 2.7, 0.7]);
  if (p === "s8p1") {
    const P = NOUR8, ry = 0.3, k = k01(T, e.c("s8p1") + 0.75, e.c("s8p1") + 1.0), q = pieds(P, ry, { ...b, torse: 0.16, tete: [mel(-0.1, 0.12, k) + 0.5 * fen(T, e.c("s8p1") + 0.45, e.c("s8p1") + 0.6, e.c("s8p1") + 0.75, e.c("s8p1") + 0.9), 0.02, 0.04 * h(T, 4)], bd: [-1.75, -0.12, -2.05], bg: [mel(-0.4, -0.7, k), mel(0.1, 0.95, k), mel(-0.5, -0.5, k)] }, 0.05);
    return [nour(c, P, ry, q, F(k > 0.5 ? "grand" : "plisse", "inquiet", "doux", [0, 0], ["sueur"]))];
  }
  if (p === "s8p2") return [];
  if (p === "s8p3") {
    const P: V3 = [0, 0, 5.05], k = k01(T, e.moi - 0.05, e.moi + 0.18), q = pieds(P, PI, { ...b, torse: -0.06, tete: [0.1 * h(T, 7), -0.02, 0.05], bg: [mel(-0.3, -1.15, k), mel(0.2, -0.3, k), mel(-0.4, -2.1, k)], bd: [mel(-0.2, -1.15, k), mel(0.2, -0.3, k), mel(-0.4, -2.1, k)] });
    return [nour(c, P, PI, q, F("grand", "haut", "o", [0, 0], ["sueur"]))];
  }
  if (p === "s8p4") {
    // elle s'assoit… et se fige à dix centimètres du coussin
    const k = k01(T, e.assied, e.fige - 0.1), g = T > e.fige ? 1 : 0, sorti = k01(T, e.saute, e.saute + 0.2), P = m3(loc(CANAPE2, RC2, [-0.08, 0, 0.92]), loc(CANAPE2, RC2, [-0.08, 0, 0.42]), k), a = assisSur(T, HS * EC2 + 0.17 + 0.07 * sorti, EN, 1), r = fris(T, g * 0.8);
    // les pieds restent au sol, le bassin recule au-dessus du coussin… et n'y arrive jamais
    const q0 = mixP(plante(P, RC2, EN, b), { ...a, torse: 0.3, bg: [-0.75, 0.02 + 0.06 * g, -1.0], bd: [-0.75, 0.02 + 0.06 * g, -1.0] }, k), q: Pose = { ...q0, roulis: r, tete: [mel(0, 0.62, g), mel(0.05, -0.32, g), 0] };
    return [nour(c, P, RC2, q, g ? F("grand", "haut", sorti > 0.5 ? "force" : "pince", [0.7, -0.3], ["sueur"]) : F("normal", "inquiet", "pince", [0.3, 0.2]), { posture: "assis", fixe: true, etat: { enLair: true, glisse: true, touche: ["canape"] } })];
  }
  if (p === "s9p1" || p === "s9p2" || p === "s10p1") {
    // sur la chaise, toute petite
    const a = assisSur(T, 0.5, EN, 1), hon = p === "s9p2" ? k01(T, e.pieds - 0.2, e.pieds + 0.35) : 0, dit_ = p === "s10p1", l = regarde(CHAISE, RN9, EN, tf, 0.5), k = dit_ ? k01(T, e.c("s10p1") + 0.1, e.c("s10p1") + 0.5) : 0, g = dit_ ? k01(T, e.c("s10p1") + 1.0, e.c("s10p1") + 1.25) : 0;
    const q: Pose = { ...a, torse: 0.08 + 0.18 * hon, tete: dit_ ? [mel(0.15, -RN9 * 0.85, k), mel(0.35, 0.02, k), 0.05 * h(T, 3)] : [mel(l[0], 0.02, hon), mel(l[1], 0.5, hon), 0], bg: [mel(-0.85, -0.9, g), 0.02 + 0.4 * g, mel(-0.75, -1.15, g)], bd: [mel(-0.85, -0.9, g), 0.02 + 0.4 * g, mel(-0.75, -1.15, g)] };
    return [nour(c, CHAISE, RN9, q, dit_ ? F("normal", g > 0.5 ? "haut" : "triste", "doux", [0, 0], ["joues"]) : hon > 0.5 ? F("bas", "triste", "triste", [0, 0.7], ["joues"]) : F("grand", "inquiet", "pince", [0.6, -0.5]), { posture: "assis", etat: { touche: ["chaise"] } })];
  }
  if (p === "s10p2") {
    const P = NOUR10B, ry = 0.5, k = k01(T, e.c("s10p2") + 0.05, e.c("s10p2") + 0.35), q = pieds(P, ry, { ...b, torse: 0.08, tete: [0.1, -0.26, 0.14 * k], bg: [-0.4, 0.2, -0.8], bd: [-0.9, -0.3, -1.6] });
    return [nour(c, P, ry, saisir(P, ry, EN, q, { g: loc(FRIGO2, RF2, [-0.45, 1.62, 1.12]) }, k), F("joie", "doux", "doux", [0, -0.3], ["joues"]))];
  }
  if (p === "s10p3") {
    const a = assisSur(T, HS * EC2, EN, 1), t = tr(null, CNOUR, [0, RC2, 0], EN), pat = Math.abs(h(T, 9)), q: Pose = { ...a, torse: -0.16, tete: [0.25 * h(T, 2.4), 0.04, 0.16], bg: [-0.5, 0.5, -0.7], bd: [-0.5, 0.5, -0.7] };
    return [nour(c, CNOUR, RC2, saisir(CNOUR, RC2, EN, q, { g: pt(t, [0.92, 0.72 + 0.1 * pat, 0.1]), d: pt(t, [-0.92, 0.72 + 0.1 * pat, 0.1]) }, 1), F("joie", "doux", "doux", [0, 0], ["joues"]), { posture: "assis", etat: { touche: ["canape", "~assise"] } })];
  }
  if (p === "s10p4") {
    const P = NOUR10D, ry = -0.12, t = tr(null, P, [0, ry, 0], EN), k = k01(T, e.micro - 0.12, e.micro + 0.15), q = pieds(P, ry, { ...b, torse: -0.04, tete: [mel(-0.28, -0.16, k), mel(0.02, 0.03, k), 0.1], bg: [-0.5, 0.35 + 0.1 * k, -1.2], bd: [-1.2, 0, -1.4] });
    return [nour(c, P, ry, saisir(P, ry, EN, q, { d: pt(t, [-0.86, mel(1.25, 1.4, k), 0.62]) }, 1), F(k > 0.5 ? "joie" : "normal", "doux", "doux", [-0.5, 0], ["joues"]))];
  }
  if (p === "s11p1" || p === "s11p2") {
    const P = NOUR11, l0 = regarde(P, 0.2, EN, tf, 0.7), k = p === "s11p2" ? 1 : k01(T, e.goutte + 0.35, e.goutte + 0.75), ry = 0.2, ec = fen(T, e.goutte, e.goutte + 0.06, e.goutte + 0.2, e.goutte + 0.45), f0 = p === "s11p1" ? 1 : 1;
    const q = pieds(P, ry, { ...b, torse: mel(0.02, 0.06, k) + 0.06 * ec, tete: [mel(0, l0[0], k), mel(-0.1, l0[1], k) + 0.12 * ec, 0.08 * k], bg: p === "s11p2" ? [-0.2, 0.08, -0.3] : [mel(-0.3, -1.0, k), mel(0.1, 0.35, k), mel(-0.4, -0.75, k)], bd: [-0.35, 0.1, -0.4] }); void f0;
    return [nour(c, P, ry, saisir(P, ry, EN, q, { d: pt(tr(null, P, [0, ry, 0], EN), [-0.12, 2.12, 0.62]) }, fen(T, e.goutte + 0.1, e.goutte + 0.3, e.goutte + 0.7, e.goutte + 0.95)), ec > 0.3 ? F("ferme", "haut", "pince") : k > 0.4 ? F("grand", "triste", "doux", [0.6, -0.6]) : F("normal", "inquiet", "pince", [0, -0.7]))];
  }
  if (p === "s11p3") {
    const k = k01(T, e.craque + 0.02, e.craque + 0.7), P = m3([-0.62, 0, 1.0], [-1.0, 0, 1.05], k), ry = 0.42, q = pieds(P, ry, { ...debout(T, 1), torse: -0.2 - 0.05 * h(T, 13), roulis: 0.08 * h(T, 7), tete: [0.35, -0.12, 0.1 * h(T, 9)], bg: [-2.5 + 0.3 * h(T, 14), 0.5, -0.5], bd: [-2.3 + 0.3 * h(T, 14, 2), 0.6, -0.5] }, 0.12);
    return [nour(c, P, ry, q, F(h(T, 9) > 0.6 ? "ferme" : "grand", "haut", "force", [0.6, -0.4]), { etat: { glisse: true }, fixe: true })];
  }
  // le dernier yaourt : trempée, la cuillère sort de la poche… et reste en l'air
  const P = NOUR12, ry = p === "s13p1" ? 0.16 : 0.4, t = tr(null, P, [0, ry, 0], EN), cu = p === "s12p1" ? k01(T, e.cuillere, e.cuillere + 0.25) : 1, stop = k01(T, e.pardon, e.pardon + 0.12), bas = p === "s13p1" ? k01(T, e.regard, e.regard + 0.9) : 0, ca = p === "s13p1" ? k01(T, e.regard - 0.1, e.regard + 0.35) : 0, yao: V3 = [0.2, 1.75, 0.25];
  const l = regarde(P, ry, EN, p === "s12p1" && T < e.tend ? tf : yao, 0.62), q0 = pieds(P, ry, { ...b, torse: 0.03 - 0.1 * stop * (p === "s12p2" ? 1 : 0), roulis: fris(T, 0.35), tete: [mel(l[0], 0, ca), mel(l[1], 0.0, ca), 0.06 * ca], bg: [-0.25, 0.22, -0.5], bd: [-0.25, 0.22, -0.4] });
  const main: V3 = pt(t, [mel(-0.32, -0.62, stop), mel(mel(1.0, 1.95, cu), 1.12, bas), mel(0.45, 0.66, cu)]), q = saisir(P, ry, EN, q0, { d: main }, cu);
  const f = p === "s13p1" ? F(T > e.regard + 1.5 ? "normal" : "grand", T > e.regard + 1.5 ? "haut" : "inquiet", T > e.regard + 1.9 && parleN(d, T) === 0 ? "pince" : "doux", [0, 0], ["joues"]) : p === "s12p2" ? F("grand", "haut", "o", [0.7, 0.3]) : cu > 0.4 ? F("joie", "haut", "sourire", [0.5, 0], ["joues"]) : F("plisse", "triste", "pince", [0.5, -0.3]);
  return [nour(c, P, ry, q, f, { fixe: p === "s13p1", plus: (L, sq) => { if (cu > 0.05) cuillere(L, tr(sq.coudeD, [0, -0.52, 0.12], [-0.5 - 0.5 * bas, 0, 0])); goutte(L, sq, T); }, etat: { glisse: true } })];
}
/** Trempée : gouttes au bout des boucles et des manches. */
function goutte(L: ListeO, sq: SqP, T: number): void {
  for (let i = 0; i < 7; i++) { const u = (T * 0.9 + alea(i)) % 1, a = i * 0.9 - 2.7; sp(L, [0.46 * Math.sin(a), 0.72 - 1.5 * u * u, 0.46 * Math.cos(a)], [0.07, 0.1, 0.07], "#9ADCF8", "lisse", undefined, sq.tete); }
  for (let i = 0; i < 3; i++) sp(L, [-0.3 + 0.3 * i, 1.02 + 0.03 * i, 0.12 - 0.1 * i], [0.13, 0.12, 0.13], "#8CCB4E", "lisse", undefined, sq.tete); void cy; void borne; void lisse; void eau; void mixP; void G; void cap;
}
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const deja = m.get(T); if (deja) return deja; if (m.size > 60) m.clear();
  const p = H.seg(d, T), c: Ctx = { d, T, e: E(d), p }, s = Number(/^s(\d+)/.exec(p)![1]);
  const r = s <= 2 ? cuisine(c) : s === 3 ? dehors(c) : s === 4 ? canape1(c) : s <= 6 ? bain(c) : s === 7 ? chambre(c) : reunion(c); m.set(T, r); return r;
}
