/** « Compliments » — qui est là et ce qu'ils font, plan par plan : Lina, Dédé et son crâne, Mamie Rose, Kévin, la propriétaire, les clients. PUR. */
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mixP, parcouru, plante, regarde, respire, saisir, suit, trajet } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, sp, type ListeO } from "../atelier/dessin";
import { CARTON5, CLIENTS, D1, D2, D9, E, ECH, H, H_C, KEVIN5, LINA1, LINA10, LINA11, LINA2, LINA3, LINA6, LINA6A, PAYEUR, POTELET, PROPRIO6, ROSE11, ROSE4, ROSE4B, XFOUR, Y_TR, bavarde, cap, dit, jFour, jLimo, type Donnees, type Plan } from "./histoire";
import { ADO, CHAUFFEUR, DAME, DEDE, KEVIN, LINA, LIVREUR, MONSIEUR, PROPRIO, ROSE, TRAITS } from "./styles";
import { LIMO, baguette, compliment, compteDeux, crane, croissant, doigts, indexPointe, etole, note, papillon, piece, porteCompliments, sac, saliere, type SqP } from "./objets";
import { hautTas } from "./lieux";
import { planche, radeau } from "./vague";

type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
type Id = "lina" | "dede" | "rose" | "kevin" | "proprio" | "monsieur" | "ado" | "dame" | "livreur" | "chauffeur";
const ST: Record<Id, Style> = { lina: LINA, dede: DEDE, rose: ROSE, kevin: KEVIN, proprio: PROPRIO, monsieur: MONSIEUR, ado: ADO, dame: DAME, livreur: LIVREUR, chauffeur: CHAUFFEUR };
const EC: Record<Id, number> = { ...ECH, monsieur: 0.98, ado: 0.88, dame: 0.94, livreur: 1.0, chauffeur: 1.02 };
const cligne = (T: number, g: number) => { const c = T / (2.7 + alea(g)) + alea(g * 3); return (c - Math.floor(c)) * 2.7 < 0.12; };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const teteDe = (p: V3, ech = 1): V3 => [p[0], p[1] + 2.35 * ech, p[2]];
type O = Partial<ActeurM> & { /** mains qui reçoivent leurs quatre doigts (aucune quand la main montre ou compte) */ mains?: "gd" | "g" | "d" | ""; /** jamais de clignement (accroche, question finale, miniature) */ fixe?: boolean; rx?: number };
/** Un personnage : pieds plantés, traits propres, clignements ; Dédé garde son crâne, Rose son étole. */
function gens(c: Ctx, id: Id, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { fixe, mains = o.figurant ? "" : "gd", ...r } = o, T = c.T, g = id.length * 2.3 + id.charCodeAt(1), f: Face = { ...face, traits: [...TRAITS[id], ...(face.traits ?? [])] };
  const y = !fixe && cligne(T, g) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur(id, p, ry, EC[id], pose, ST[id], y, { ...r, plus: (L, sq, t) => { const pe = ST[id].peau; if (mains.includes("g")) doigts(L, sq.coudeG, pe); if (mains.includes("d")) doigts(L, sq.coudeD, pe); if (id === "dede") crane(L, sq); if (id === "rose") etole(L, sq, t); r.plus?.(L, sq, t); } });
}
const pied = (id: Id, p: V3, ry: number, pose: Pose, plie = 0): Pose => (plie ? flechit(p, ry, EC[id], pose, plie) : plante(p, ry, EC[id], pose));
/** la main montre `cible` : index au bord du poing, jamais dressé */
const montre = (L: ListeO, sq: SqP, cote: "g" | "d", cible: V3, peau: string, ech: number): void => { const p = main(sq, cote), x = cible[0] - p[0], y = cible[1] - p[1], z = cible[2] - p[2]; indexPointe(L, tr(null, p, [-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), 0], ech, "YXZ"), peau); };
const main = (sq: SqP, cote: "g" | "d"): V3 => pt(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0]);
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);

/** Les clients de la file : même place, une humeur chacun. */
function file(c: Ctx, places: V3[], cible: V3, humeur: (i: number) => { f: Face; ouv?: number; b?: Partial<Pose> }, ids: Id[] = ["dame", "monsieur", "ado", "livreur"], corps: V3 = cible): ActeurM[] {
  return places.map((q, i) => { const id = ids[i], ry = cap(q, corps), m = humeur(i), b = respire(debout(c.T, i), c.T, i); return gens(c, id, q, ry, pied(id, q, ry, { ...b, ...m.b, tete: regarde(q, ry, EC[id], cible, 1) }), m.f, { ouv: m.ouv, figurant: true }); });
}

/** La FOULE : chacun est occupé (`avant`), puis réagit à SON instant (`t0`) : la tête tourne vers `apres`, les bras suivent, petit saut éventuel. */
type Fig = { id: Id; p: V3; avant: V3; apres: V3; t0: number; b?: Partial<Pose>; b2?: Partial<Pose>; f: Face; f2: Face; saut?: number; corps?: V3; plus?: ActeurM["plus"] };
const HAUT = (T: number, i: number): Partial<Pose> => ({ bg: [-2.7 + 0.18 * h(T, 10, i), 0.35, -0.35], bd: [-2.7 + 0.18 * h(T, 10, i + 1.7), 0.35, -0.35] });
const BAT = (T: number, i: number): Partial<Pose> => { const a = 0.16 * h(T, 15, i); return { bg: [-1.3, -0.4 + a, -1.45], bd: [-1.3, -0.4 + a, -1.45] }; };
function foule(c: Ctx, F0: Fig[]): ActeurM[] {
  return F0.map((x, i) => {
    const { T } = c, k = k01(T, x.t0, x.t0 + 0.3), ry = cap(x.p, x.corps ?? x.apres), b = respire(debout(T, i), T, i), u = T - x.t0, s = x.saut && u > 0 ? x.saut * Math.abs(Math.sin(u * 7)) * Math.exp(-u * 0.9) : 0, p: V3 = [x.p[0], x.p[1] + s, x.p[2]];
    const A = { ...b, ...x.b }, B = { ...b, ...(x.b2 ?? x.b) }, tete = m3(regarde(p, ry, EC[x.id], x.avant, 1), regarde(p, ry, EC[x.id], x.apres, 1), k);
    const po: Pose = { ...b, bg: mixM(A.bg, B.bg, k), bd: mixM(A.bd, B.bd, k), torse: (b.torse ?? 0) - 0.07 * fen(T, x.t0, x.t0 + 0.12, x.t0 + 0.2, x.t0 + 0.6), tete: [tete[0], tete[1], 0.05 * h(T, 1.6, i * 2)] };
    return gens(c, x.id, p, ry, pied(x.id, p, ry, po), k > 0.5 ? x.f2 : x.f, { figurant: true, plus: x.plus, etat: { enLair: true, glisse: true } });
  });
}

// ------------------------------------------------------------------ Scène 1 : le faux compliment
const CRANE1: V3 = [-0.62, 3.3, -0.85];
function s1(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, pl = dit(d, T, 0, 0, 4), pl2 = dit(d, T, 0, 5, 8), A: ActeurM[] = [];
  const rd = -0.28, b = respire(debout(T, 3), T, 3); let po: Pose = { ...b, torse: 0.13, tete: [0.14, 0.2, 0.02 * h(T, 2)] };
  if (p === "s1p2") po = { ...po, tete: [0.12 + 0.05 * h(T, 6), 0.12, 0.06 * h(T, 4.2)] };
  po = saisir(D1, rd, ECH.dede, plante(D1, rd, ECH.dede, po), { g: [0.0, 1.26, -0.52], d: [-1.08, 1.26, -0.52] }, 1);
  const a = T * 7.5, fd = p === "s1p1" ? F("grand", "haut", "pince", [-0.4, -0.7]) : F(T > e.tombe ? "plisse" : "haut", T > e.tombe ? "colere" : "inquiet", T > e.tombe ? "triste" : "ferme", [0.7 * Math.sin(a * 0.7), -0.9]);
  A.push(gens(c, "dede", D1, rd, po, fd, { fixe: true }));
  // Lina, au bout du comptoir, penchée au-dessus, doigt tendu vers des cheveux qui n'existent pas
  const rl = 0.98, H1: V3 = [-1.36 + 0.03 * h(T, 7), 2.66 + 0.03 * h(T, 9), -0.86]; let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.24, roulis: -0.05, tete: [p === "s1p2" && T > e.c("s1p2") + 0.3 ? -0.5 : -0.22, -0.16, 0.08] };
  q = saisir(LINA1, rl, ECH.lina, plante(LINA1, rl, ECH.lina, q), { g: H1, d: [-1.55, 1.27, 0.12] }, 1);
  A.push(gens(c, "lina", LINA1, rl, q, p === "s1p1" ? F("grand", "haut", "force", [0.6, -0.5]) : F("plisse", "plat", "pince", [-0.3, 0]), { ouv: pl || pl2, fixe: true, mains: "d", plus: (L, sq) => montre(L, sq, "g", CRANE1, LINA.peau, ECH.lina) }));
  return A;
}
// ------------------------------------------------------------------ Scène 2 : FAUX ! puis la règle du monde
/** Position du porte-compliments. */
const BOURSE: V3 = [0.02, 1.3, 0.8];
function s2(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  if (p === "s2p1") {
    const pa = dit(d, T, 1, 0, 6), v = k01(T, e.faux + 0.25, e.faux + 0.6), s = h(T, 27) * 0.02 * fen(T, e.faux, e.faux + 0.1, e.faux + 0.5, e.faux + 0.9); let po: Pose = { ...respire(debout(T, 3), T, 3, 0.7), torse: 0.02 + 0.08 * v, tete: [mel(0, 0.32, v), -0.05 + 0.08 * v, 0.06 * h(T, 11) + s] };
    const bg: V3 = m3([0.95, 2.95 + 0.06 * h(T, 13), -0.85], [0.86, 3.0 + 0.04 * h(T, 12), -0.55], v), bd: V3 = m3([-1.15, 2.95 + 0.06 * h(T, 13, 1), -0.85], [-1.02, 1.5, -0.62], v);
    po = saisir(D2, 0.06, ECH.dede, plante(D2, 0.06, ECH.dede, po), { g: bg, d: bd }, 1);
    A.push(gens(c, "dede", D2, 0.06, po, F("grand", "colere", "force"), { ouv: pa, fixe: true, mains: v > 0.5 ? "d" : "gd", plus: (L, sq) => { if (v > 0.5) montre(L, sq, "g", [1.12, 2.3, 0.0], DEDE.peau, ECH.dede); } }));
    A.push(gens(c, "lina", [-1.95, 0, 1.3], 2.3, pied("lina", [-1.95, 0, 1.3], 2.3, { ...debout(T, 1), bg: G.bouche(), bd: G.bouche() }), F("grand", "inquiet", "o")));
    return A;
  }
  if (p === "s2p2") {
    const pl = dit(d, T, 1, 7, 12), g = fen(T, e.c("s2p2") + 0.15, e.c("s2p2") + 0.4, 9, 9.3);
    let po: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.06, tete: [-0.08 + 0.05 * h(T, 3), -0.1, 0.09 * h(T, 2.6)] }; po.bg = mixM(po.bg, G.quoi(0.08 * h(T, 6)), g); po.bd = mixM(po.bd, G.quoi(0.08 * h(T, 6, 1)), g);
    A.push(gens(c, "lina", LINA2, PI, pied("lina", LINA2, PI, po), F("normal", "inquiet", "pince"), { ouv: pl }));
    const t0 = e.c("s2p2") + 0.12, av: V3[] = [[2.6, 2.3, 3.2], [-0.9, 1.4, 2.6], [1.4, 3.6, 0], [3.4, 2, 7]]; A.push(...foule(c, CLIENTS.map((q, i): Fig => ({ id: (["dame", "monsieur", "ado", "livreur"] as Id[])[i], p: q, avant: av[i], apres: teteDe(LINA2, 0.75), corps: LINA2, t0: t0 + 0.14 * i, f: F("normal", "doux", "ferme"), f2: F("grand", i % 2 ? "colere" : "haut", i === 1 ? "force" : "o"), b2: [{ bg: G.bouche() }, { bd: G.tend(0.05 * h(T, 9)) }, { bg: G.croise(), bd: G.croise() }, { bg: G.hanche(), bd: G.hanche() }][i] }))));
    return A;
  }
  if (p === "s2p3") {
    const t0 = e.paye, parle = k01(T, t0 - 0.35, t0 - 0.1) * (1 - k01(T, e.vrai - 0.1, e.vrai + 0.1)), recu = k01(T, e.donne - 0.3, e.donne), ravi = k01(T, e.vrai, e.vrai + 0.15);
    let po: Pose = { ...respire(debout(T, 4), T, 4), torse: 0.1 + 0.06 * parle, tete: [mel(0.1, -0.02, ravi), 0.12 - 0.12 * ravi, 0.12 * h(T, 3.4)] };
    po = saisir(PAYEUR, PI, EC.monsieur, plante(PAYEUR, PI, EC.monsieur, po), { g: m3([PAYEUR[0] - 0.09, 1.55, 0.98], [PAYEUR[0] - 0.4, 1.68, 0.94], recu), d: m3([PAYEUR[0] + 0.09, 1.55, 0.98], [PAYEUR[0] + 0.4, 1.68, 0.94], recu) }, 1);
    A.push(gens(c, "monsieur", PAYEUR, PI, po, ravi > 0.5 ? F("joie", "haut", "rire") : F("normal", "doux", "doux"), { ouv: 0, plus: (L, sq) => { if (T >= e.donne) { const a = main(sq, "g"), b = main(sq, "d"); baguette(L, tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.16, (a[2] + b[2]) / 2 - 0.12], [0, PI / 2, 0.1]), 3); } } }));
    A.push(...foule(c, ([[-0.75, 0, 3.6], [1.35, 0, 3.7], [0.2, 0, 5.2]] as V3[]).map((q, i): Fig => ({ id: (["dame", "ado", "livreur"] as Id[])[i], p: q, avant: [[2.2, 2.2, 5], [1.3, 1.2, 2.6], [-1.6, 2.4, 3]][i] as V3, apres: [1.12, 2.0, 0], corps: [1.12, 2.0, 0], t0: e.vrai + 0.08 + 0.13 * i, f: F("normal", "doux", "ferme"), f2: F("joie", "haut", "rire"), b2: i === 1 ? BAT(T, i) : HAUT(T, i), saut: 0.14 }))));
    return A;
  }
  const pl = dit(d, T, 1, 18, 22), ouvre = k01(T, e.mite - 0.12, e.mite + 0.12), reg = k01(T, e.mite - 0.45, e.mite - 0.2) * (1 - k01(T, e.mite + 0.32, e.mite + 0.55));
  let po: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.07, tete: [0.05 * h(T, 2), mel(-0.06, 0.16, reg), 0.1 * (1 - reg)] };
  po = saisir(LINA2, PI, ECH.lina, plante(LINA2, PI, ECH.lina, po), { g: [BOURSE[0] - 0.2 - 0.02 * ouvre, BOURSE[1] - 0.02, BOURSE[2] + 0.06], d: [BOURSE[0] + 0.2 + 0.02 * ouvre, BOURSE[1] - 0.02, BOURSE[2] + 0.06] }, 1);
  A.push(gens(c, "lina", LINA2, PI, po, reg > 0.5 ? F("bas", "inquiet", "pince") : T > e.mite ? F("normal", "triste", "triste") : F("normal", "inquiet", "pince"), { ouv: pl, plus: (L) => porteCompliments(L, tr(null, BOURSE, [0.12, 0, 0], 0.8), ouvre) }));
  A.push(...file(c, [[-1.35, 0, 3.5], [1.35, 0, 3.7], [0.3, 0, 5.3]], [0.5, 2.0, 0], (i) => ({ f: F("joie", "haut", "sourire"), b: i === 1 ? { bg: G.hanche() } : {} }), ["ado", "dame", "monsieur"]));
  return A;
}
// ------------------------------------------------------------------ Scène 3 : deux compliments, des vrais
/** La piécette : tombe de la goulotte, roule, roule, roule, tombe au bout du comptoir. */
export function pieceA(d: Donnees, T: number): { p: V3; tour: number } {
  const e = E(d), u = T - e.piece, r = 0.08; if (u < 0) return { p: [0.76, H_C + 0.2, 0.36], tour: 0 };
  if (u < 0.14) return { p: [0.76 - 0.4 * u, H_C + r + 0.16 * (1 - (u / 0.14) ** 2), 0.38], tour: u * 4 };
  const k = borne((T - e.piece - 0.14) / (e.bord - e.piece - 0.14)), s = 1 - (1 - k) ** 1.35, x = mel(0.7, -0.78, s), z = 0.36 - 0.2 * Math.sin(PI * s) + 0.18 * s ** 4, v = T - e.bord;
  return { p: v > 0 ? [x - 0.4 * v, H_C + r - 6 * v * v, z + 0.4 * v] : [x, H_C + r, z], tour: (0.7 - x) / r };
}
function s3(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  if (p === "s3p1") {
    const pa = dit(d, T, 2, 0, 6), v = k01(T, e.vrais - 0.25, e.vrais), w = fen(T, e.vrais, e.vrais + 0.1, e.vrais + 0.55, e.vrais + 0.7); let po: Pose = { ...respire(debout(T, 3), T, 3), torse: -0.02 + 0.07 * v, tete: [0.03 + 0.08 * h(T, 1.7), 0.1, 0.05 * h(T, 2.2)] };
    const bg: V3 = m3(m3([0.95, 1.75, -0.62], [0.88, 2.72, -0.66], k01(T, t3(d) - 0.25, t3(d))), [0.62 + 0.16 * w * h(T, 19), 2.55, -0.4], v);
    po = saisir(D2, 0.05, ECH.dede, plante(D2, 0.05, ECH.dede, po), { g: bg, d: [-0.9, 1.72 + 0.03 * h(T, 3), -0.6] }, 1);
    A.push(gens(c, "dede", D2, 0.05, po, F(v > 0.5 ? "grand" : "plisse", v > 0.5 ? "colere" : "haut", "ferme"), { ouv: pa, mains: "d", plus: (L, sq) => { if (v > 0.5) montre(L, sq, "g", [1.5, 1.75, 1.7], DEDE.peau, ECH.dede); else compteDeux(L, tr(null, main(sq, "g"), [0, -0.12, 0.04 * h(T, 4)], ECH.dede), DEDE.peau, -1); const m = main(sq, "d"); baguette(L, tr(null, [m[0], m[1] + 0.42, m[2] + 0.1], [PI / 2 - 0.1, 0, 0.04 * h(T, 3)], 1.35), 2); } }));
    A.push(gens(c, "lina", [1.55, 0, 1.65], cap([1.55, 0, 1.65], D2), pied("lina", [1.55, 0, 1.65], cap([1.55, 0, 1.65], D2), debout(T, 1)), F("grand", "inquiet", "pince")));
    return A;
  }
  if (p === "s3p2") {
    const pl = dit(d, T, 2, 7, 12), m = k01(T, e.montre, e.montre + 0.2), hes = 1 - m; let po: Pose = { ...respire(debout(T, 1), T, 1, 0.5 * hes), torse: 0.05, tete: [0.06 + 0.32 * hes * h(T, 3.1) + 0.12 * m, -0.1, 0.12 * m - 0.05 * hes * h(T, 2)] };
    po.bg = mixM(G.croise(), G.tete(0.05 * h(T, 8)), 1 - 0.0); po = saisir(LINA3, PI, ECH.lina, plante(LINA3, PI, ECH.lina, po), { d: m3([-0.3, 1.4 + 0.04 * h(T, 9), 0.98], [0.32, 1.86 + 0.03 * h(T, 10), 1.78], m) }, 1);
    A.push(gens(c, "lina", LINA3, PI, po, m > 0.5 ? F("grand", "haut", "force", [0.1, 0], ["sueur"]) : F("grand", "inquiet", "pince", [0.8 * Math.sin(T * 5.2), -0.4], ["sueur"]), { ouv: pl, mains: m > 0.6 ? "g" : "gd", plus: (L, sq) => { if (m > 0.6) montre(L, sq, "d", [3.45, 2.1, 8], LINA.peau, ECH.lina); } }));
    A.push(...foule(c, ([[-2.6, 0, 5.6], [3.15, 0, 5.9]] as V3[]).map((q, i): Fig => ({ id: (["ado", "dame"] as Id[])[i], p: q, avant: teteDe(LINA3, 0.75), apres: [3.45, 2, 8], corps: LINA3, t0: e.montre + 0.12 + 0.17 * i, f: F("normal", "doux", "ferme"), f2: F("grand", "haut", "o"), b2: i ? { bg: G.bouche() } : {} }))));
    return A;
  }
  const pa = dit(d, T, 2, 13, 16), q = pieceA(d, T).p; let po: Pose = { ...respire(debout(T, 3), T, 3), bg: G.croise(), bd: G.croise(), torse: 0.05 };
  po.tete = regarde(D2, 0, ECH.dede, [q[0], q[1], q[2] + 0.4], 0.85); po.tete[1] = Math.min(0.3, po.tete[1]);
  po = saisir(D2, 0, ECH.dede, plante(D2, 0, ECH.dede, po), { g: [-0.42, 1.72, -0.62], d: [0.16, 1.62, -0.66] }, 1);
  A.push(gens(c, "dede", D2, 0, po, F("bas", "colere", "triste"), { ouv: pa }));
  return A;
}
const t3 = (d: Donnees): number => d.mw[2]?.[3]?.[0] ?? 0;
// ------------------------------------------------------------------ Scène 4 : Mamie Rose, milliardaire
const tientSac = (L: ListeO, sq: SqP, T: number, cote: "g" | "d", dx = 0): void => { const m = main(sq, cote); sac(L, tr(sq.racine, [cote === "g" ? 0.98 + dx : -0.98 - dx, 0, 0.12], [0, cote === "g" ? 0.25 : -0.25, 0.03 * h(T, 6)], [0.86, Math.max(0.5, (m[1] - pt(sq.racine, [0, 0, 0])[1]) / 0.9 / 1.2), 0.86]), T); };
/** position de la limousine (milieu) et de ses occupants */
export const limoA = (d: Donnees, T: number): { p: V3; s: number } => { const j = jLimo(d), s = parcouru(j, T); return { p: [j.pts[0][0], 0, j.pts[0][1] + s], s }; };
function s4(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [], pr = dit(d, T, 3, 0, 10), pd = dit(d, T, 3, 11, 20);
  if (p === "s4p1") {
    const j = trajet([[2.75, 5.75], [1.2, 3.6], [ROSE4[0], ROSE4[2]]], e.c("s4p1") - 0.35, 3.0, { ryFin: -PI + 0.02, ry0: -2.5 }), m = suit(j, T, ECH.rose, undefined, { amp: 1.3, g: 2 }), k = k01(T, j.t1 + 0.0, j.t1 + 0.4);
    let po: Pose = { ...m.pose, roulis: (m.pose.roulis ?? 0) * 2.4, tete: [0.1 * h(T, 4) * (1 - k) - 0.1 * k, -0.12 - 0.04 * h(T, 2.3), 0.14 * h(T, 2.1)] };
    po = saisir(m.p, m.ry, ECH.rose, po, { d: [m.p[0] + 0.42, 1.66, m.p[2] - 0.5] }, k); po.bg = mixM([-0.2, 0.42, -0.6], [-0.15, 0.4, -0.55], k);
    A.push(gens(c, "rose", m.p, m.ry, po, F(k > 0.5 && T < e.accoude + 1.0 ? "plisse" : "normal", "doux", "sourire", [0, 0], ["joues"]), { ouv: pr, plus: (L, sq) => { papillon(L, sq, false); tientSac(L, sq, T, "g"); } }));
    A.push(gens(c, "lina", [-1.45, 0, 1.75], 2.5, pied("lina", [-1.45, 0, 1.75], 2.5, { ...respire(debout(T, 1), T, 1), bg: G.croise(), bd: G.croise(), tete: regarde([-1.45, 0, 1.75], 2.5, ECH.lina, teteDe(m.p, 0.9), 0.8) }), F("plisse", "plat", "pince")));
    A.push(...foule(c, ([[-1.3, 0, 3.6], [2.6, 0, 2.3], [-0.6, 0, 5.1]] as V3[]).map((q, i): Fig => ({ id: (["monsieur", "ado", "dame"] as Id[])[i], p: q, avant: [1.12, 2.0, 0], apres: teteDe(m.p, 0.9), t0: e.c("s4p1") + 0.5 + 0.2 * i, f: F("normal", "doux", "ferme"), f2: F("joie", "haut", "rire"), b2: BAT(T, i * 2) }))));
    return A;
  }
  if (p === "s4p2") {
    const v = k01(T, t4(d, 13) - 0.1, t4(d, 13) + 0.15); let po: Pose = { ...respire(debout(T, 3), T, 3, 0.6), torse: -0.06, tete: [0.04 * h(T, 9), -0.12, 0.07 * h(T, 5)] };
    po = saisir(D2, 0.04, ECH.dede, plante(D2, 0.04, ECH.dede, po), { g: m3([0.12, 1.75, -0.55], [1.05, 2.35, -0.62], v), d: m3([-0.36, 1.75, -0.55], [-1.28, 2.35, -0.62], v) }, 1);
    A.push(gens(c, "dede", D2, 0.04, po, F("ferme", "triste", "rire"), { ouv: pd || 1, fixe: true }));
    return A;
  }
  if (p === "s4p3") {
    const j = jFour(d), m = suit(j, T, ECH.dede, undefined, { g: 3 }), zf = m.p[2] + 1.25; let po: Pose = { ...m.pose, torse: (m.pose.torse ?? 0) + 0.12, tete: [0.12, -0.1, 0.08 * h(T, 6)] };
    po = saisir(m.p, 0, ECH.dede, po, { g: [XFOUR + 0.42, 2.02, zf - 0.5], d: [XFOUR - 0.42, 2.02, zf - 0.5] }, 1);
    A.push(gens(c, "dede", m.p, 0, po, F("ferme", "triste", "rire"), { ouv: pd || 1, etat: { saisit: ["four"] }, fixe: true }));
    const l = k01(T, e.lunettes, e.lunettes + 0.22), ry = -0.3, r0: V3 = ROSE4B, te = teteDe(r0, 0.9); let q: Pose = { ...respire(debout(T, 2), T, 2), torse: -0.03, tete: [0.16, -0.1 - 0.05 * l, -0.08] }; q.bd = [0.1, 0.42, -1.2];
    q = saisir(r0, ry, ECH.rose, plante(r0, ry, ECH.rose, q), { g: m3([te[0] + 0.52, te[1] + 0.32, te[2] + 0.36], [te[0] + 0.5, te[1] + 0.04, te[2] + 0.34], l) }, 1 - k01(T, e.lunettes + 0.5, e.lunettes + 0.8));
    A.push(gens(c, "rose", r0, ry, q, F("normal", "haut", "sourire"), { fixe: true, plus: (L, sq) => { papillon(L, sq, true, 0.3 * (1 - l), 0.03 * (1 - l)); tientSac(L, sq, T, "d", 0.0); } }));
    return A;
  }
  // la limousine-caddie : Rose trône sur les croissants, le chauffeur pousse, Lina prend le public à témoin
  const m = limoA(d, T), pl = dit(d, T, 3, 21, 29), z1 = m.p[2] + LIMO.l / 2, rp: V3 = [m.p[0], 1.2 + 0.02 * h(T, 7), z1 - 1.25];
  let r: Pose = assisSur(T, 0.46 * ECH.rose, ECH.rose, 2); r = { ...r, torse: -0.08, tete: [-0.12 + 0.2 * h(T, 1.3), -0.12, 0.08 * h(T, 1.9)], bg: [-2.5, 0.35, -0.55 + 0.35 * h(T, 5.5)], bd: [-0.5, 0.5, -0.9] };
  A.push(gens(c, "rose", rp, -0.12, r, F("normal", "haut", "sourire"), { posture: "assis", etat: { enLair: true, glisse: true }, fixe: true, plus: (L, sq) => papillon(L, sq, true) }));
  { const jl = jLimo(d), jc = trajet([[jl.pts[0][0], jl.pts[0][1] - LIMO.l / 2 - 1.15], [jl.pts[0][0], jl.pts[jl.pts.length - 1][1] - LIMO.l / 2 - 1.15]], jl.t0, 0.85, { ryFin: 0 }), q = suit(jc, T, EC.chauffeur, undefined, { g: 6 }), zb = m.p[2] - LIMO.l / 2 - 0.46; A.push(gens(c, "chauffeur", q.p, 0, saisir(q.p, 0, EC.chauffeur, q.pose, { g: [q.p[0] + 0.45, 1.62, zb], d: [q.p[0] - 0.45, 1.62, zb] }, 1), F("normal", "plat", "ferme"), { figurant: true })); }
  A.push(...foule(c, ([[-2.5, 1.05, -10.5], [3.0, Y_TR, -3.4], [-1.55, 0.95, -8.2], [3.5, Y_TR, -8.2]] as V3[]).map((q, i): Fig => ({ id: (["monsieur", "ado", "dame", "livreur"] as Id[])[i], p: q, plus: i % 2 ? undefined : (L) => bx(L, [q[0], q[1] / 2, q[2]], [1.0, q[1], 0.8], "#B07840", "bois", undefined, null, undefined, false), avant: [[-6, 2, -2], [6, 2.4, -3], [-6, 3, -9], [4, 1.2, -5]][i] as V3, apres: [m.p[0], 3.4, m.p[2]], corps: [1.2, 2, q[2] + 3.2], t0: e.c("s4p4") + 0.35 + 0.22 * i, f: F("normal", "doux", "ferme"), f2: F(T > e.milliard + 0.09 * i ? "joie" : "grand", "haut", T > e.milliard + 0.09 * i ? "rire" : "o"), b: i % 2 ? { bg: G.hanche() } : {}, b2: T > e.milliard - 0.1 + 0.09 * i ? HAUT(T, i) : BAT(T, i), saut: 0.12 }))));
  const lp: V3 = [-0.78, 0, 3.05], w = k01(T, e.c("s4p4") + 0.05, e.c("s4p4") + 0.3), mi = k01(T, e.milliard - 0.1, e.milliard + 0.12); let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.03 + 0.03 * mi, tete: [0.02 - 0.3 * fen(T, e.milliard - 0.5, e.milliard - 0.3, e.milliard - 0.15, e.milliard), -0.1, 0.1 * h(T, 2.2)] };
  q.bg = mixM(q.bg, [-0.35, 0.95, -1.75], w * (1 - mi)); q.bg = mixM(q.bg, G.quoi(0.1 * h(T, 8)), mi); q.bd = mixM(q.bd, G.quoi(0.1 * h(T, 8, 1)), mi);
  A.push(gens(c, "lina", lp, 0.12, pied("lina", lp, 0.12, q), F(mi > 0.5 ? "grand" : "plisse", mi > 0.5 ? "haut" : "plat", "pince"), { ouv: pl, fixe: true }));
  return A;
}
const t4 = (d: Donnees, k: number): number => d.mw[3]?.[k]?.[0] ?? 0;
// ------------------------------------------------------------------ Scène 5 : Kévin critique tout
/** repère de Kévin assis dans son carton */
const RY_C = 0.62;
const dansCarton = (x: number, y: number, z: number): V3 => pt(tr(null, CARTON5, [0, RY_C, 0]), [x, y, z]);
/** bras croisés : avant-bras l'un sur l'autre devant la poitrine (dy : hauteur des mains au-dessus des pieds) */
const croise = (p: V3, ry: number, ech: number, po: Pose, y: number, T: number): Pose => { const M = tr(null, p, [0, ry, 0], ech), r = 0.012 * h(T, 1.7); return saisir(p, ry, ech, po, { g: pt(M, [-0.12, y + r, 0.62]), d: pt(M, [0.12, y - 0.13 + r, 0.56]) }, 1); };
function s5(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  if (p === "s5p1") {
    const ry = 0.72, k = fen(T, e.colle1 - 0.35, e.colle1 - 0.02, e.colle1 + 0.35, e.colle1 + 0.7), cib: V3 = [POTELET[0] - 0.02, Y_TR + 1.24 + 0.4, POTELET[2] + 0.42]; let po: Pose = { ...respire(debout(T, 5), T, 5), torse: 0.02, tete: [-0.22 + 0.16 * k, 0.02, -0.07] };
    po = saisir(KEVIN5, ry, ECH.kevin, croise(KEVIN5, ry, ECH.kevin, plante(KEVIN5, ry, ECH.kevin, po), 1.62, T), { g: cib }, k);
    A.push(gens(c, "kevin", KEVIN5, ry, po, F("plisse", k > 0.5 ? "colere" : "plat", "triste", [k > 0.3 ? 0.7 : 0, 0.1]), { etat: { saisit: ["potelet"] }, fixe: true, plus: (L, sq) => { if (k > 0.1 && T < e.colle1) { const m = main(sq, "g"); note(L, tr(null, [m[0], m[1] + 0.02, m[2] + 0.14], [0, 0.5, 0.1]), "1/10", 0.62); } } }));
    const j = trajet([[-3.35, -2.6], [-3.05, -7.2]], e.c("s5p1") - 0.4, 0.8, { ryFin: PI }), m = suit(j, T, EC.monsieur, undefined, { amp: 0.7, g: 3 }), q: V3 = [m.p[0], Y_TR, m.p[2]]; A.push(gens(c, "monsieur", q, m.ry, { ...m.pose, tete: [0.34, 0.1 * h(T, 2), 0] }, F("normal", "triste", "triste"), { figurant: true, plus: (L) => note(L, tr(null, [q[0], q[1] + 2.42, q[2]], [0, m.ry, 0]).multiply(tr(null, [0, 0, -0.5], [0, PI, 0.08])), "0/10", 1.2) }));
    return A;
  }
  const sp0 = dansCarton(0, 0, 0.16), dort = p === "s5p2" ? k01(T, e.dort - 0.1, e.dort + 0.25) : 0, pk = dit(d, T, 4, 14, 18), assis = assisSur(T, 0.2, ECH.kevin, 1), P5: V3 = [sp0[0], Y_TR + 0.07, sp0[2]];
  let po: Pose = croise(P5, RY_C, ECH.kevin, { ...assis, torse: 0.03 + 0.03 * dort * h(T, 1.9), tete: p === "s5p2" ? [-0.12, 0.2 * dort + 0.03 * h(T, 1.9) * dort, 0.24 * dort] : [-0.16, 0.0, 0.06 * h(T, 2)] }, 0.95, T);
  if (p === "s5p3") { const k = k01(T, e.colle2 - 0.1, e.colle2 + 0.25) * (1 - k01(T, e.colle2 + 1.0, e.colle2 + 1.35)); po = saisir(P5, RY_C, ECH.kevin, po, { d: dansCarton(-0.6, 1.72, 0.78) }, k); }
  A.push(gens(c, "kevin", P5, RY_C, po, dort > 0.5 ? F("ferme", "colere", "triste") : F("plisse", "plat", "triste", p === "s5p3" ? [0.0, 0] : [0, 0]), { ouv: pk, posture: "assis", etat: { saisit: ["carton"] }, fixe: true, plus: (L, sq) => { if (p === "s5p3" && T > e.colle2 - 0.12 && T < e.colle2 + 0.24) { const m = main(sq, "d"); note(L, tr(null, [m[0], m[1], m[2] + 0.16], [0, RY_C, 0]), "2/10", 0.85); } } }));
  return A;
}
export { dansCarton, RY_C };
// ------------------------------------------------------------------ Scène 6 : le loyer
const PAPIER: V3 = [-1.3, 1.95, 1.42];
export const papierM = (T: number) => tr(null, [PAPIER[0], PAPIER[1] + 0.012 * h(T, 5), PAPIER[2]], [-0.1, 0.12, 0.03 * h(T, 3.1)], 0.82);
function s6(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  const pp = p === "s6p2" ? dit(d, T, 5, 8, 8) : p === "s6p5" ? dit(d, T, 5, 15, 17) : 0, pl = dit(d, T, 5, 0, 7) || dit(d, T, 5, 9, 14);
  if (p === "s6p1") {
    const r = 0.14, k = k01(T, e.ouvre + 0.02, e.ouvre + 0.2), tr1 = h(T, 31) * 0.012 * k; let po: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.05 + tr1, tete: [mel(0.06, 0.62, k), mel(0.0, -0.1, k), 0.06 * h(T, 2.1)] };
    po = saisir(LINA6A, r, ECH.lina, plante(LINA6A, r, ECH.lina, po), { d: pt(papierM(T), [0.1, -0.47, -0.03]), g: [LINA6A[0] + 0.3, 1.2 + 0.03 * h(T, 6), LINA6A[2] + 0.48] }, 1);
    A.push(gens(c, "lina", LINA6A, r, po, k > 0.5 ? F("grand", "haut", "force", [0.8, 0], ["sueur"]) : F("normal", "inquiet", "triste", [0, 0], ["sueur"]), { ouv: pl }));
    A.push(gens(c, "proprio", [0.12, 0, -2.75], 0, pied("proprio", [0.12, 0, -2.75], 0, { ...respire(debout(T, 6), T, 6), bg: G.hanche(), bd: G.hanche(), tete: [0, -0.2, 0] }), F("plisse", "haut", "ferme")));
    return A;
  }
  const mir = p === "s6p5" ? 1 : 0, zP = p === "s6p3" ? -2.0 : PROPRIO6[2], P: V3 = [PROPRIO6[0], 0, zP];
  const o1 = p === "s6p4" ? k01(T, e.oreille1, e.oreille1 + 0.45) : mir, o2 = p === "s6p4" ? k01(T, e.oreille2, e.oreille2 + 0.45) : 0, fl = p === "s6p4" ? k01(T, e.oreille2 + 0.5, e.oreille2 + 1.0) : mir;
  const te = teteDe(P, ECH.proprio), tape = 0.02 * h(T, 13); let po: Pose = { ...respire(debout(T, 6), T, 6), bg: G.hanche(), bd: G.hanche(), torse: -0.05 + 0.03 * o1, tete: [mir ? 0.34 : 0.06 * h(T, 1.4) * (1 - o1) - 0.16 * o1 * (1 - o2) + 0.0, mel(-0.24, 0.02, Math.max(o1, o2)), 0.13 * o1 * (1 - o2) - 0.05 * o2 + 0.07 * fl * h(T, 2.4)] };
  po = saisir(P, 0, ECH.proprio, plante(P, 0, ECH.proprio, po), mir ? { d: [te[0] - 0.6, te[1] + tape, te[2] + 0.1] } : { d: [te[0] - 0.6, te[1] + 0.02 + tape, te[2] + 0.12] }, o1);
  po = saisir(P, 0, ECH.proprio, po, mir ? { g: [te[0] + 0.72, te[1] - 0.18, te[2] + 0.62] } : { g: [te[0] + 0.6, te[1] + 0.02 - tape, te[2] + 0.12] }, mir ? 1 : o2);
  const fp = p === "s6p4" ? (fl > 0.5 ? F("haut", "doux", "sourire", [0.2, -0.4], ["joues"]) : o2 > 0.5 ? F("normal", "haut", "pince", [0.6, 0]) : o1 > 0.4 ? F("grand", "haut", "ferme", [-0.7, 0]) : F("plisse", "haut", "ferme")) : mir ? F("normal", "doux", "sourire", [0.8, 0], ["joues"]) : F("plisse", "haut", "ferme");
  A.push(gens(c, "proprio", P, 0, po, fp, { ouv: pp, plus: (L, sq) => { if (mir) { const m = main(sq, "g"), M = tr(null, [m[0] + 0.02, m[1] + 0.33, m[2] + 0.02], [0.05, -2.3, 0]); sp(L, [0, 0, 0], [0.42, 0.5, 0.06], "#F2C84A", "metal", undefined, M); sp(L, [0, 0, 0.02], [0.34, 0.42, 0.05], "#D8F0FA", "lisse", undefined, M); bx(L, [0, -0.32, 0], [0.07, 0.24, 0.05], "#F2C84A", "metal", undefined, M, undefined, false); } } }));
  if (p === "s6p3") {
    const hes = k01(T, e.c("s6p3") + 0.45, e.c("s6p3") + 0.7), q0 = LINA6; let q: Pose = { ...respire(debout(T, 1), T, 1, 0.4), torse: 0.05, tete: [0.05 + 0.14 * hes * Math.sin(T * 6.5), -0.2, 0.06 * h(T, 3)] };
    q = saisir(q0, PI, ECH.lina, plante(q0, PI, ECH.lina, q), { g: [q0[0] - 0.09, 1.42 + 0.02 * h(T, 12), 0.78], d: [q0[0] + 0.13, 1.38 + 0.02 * h(T, 12, 1), 0.76] }, 1);
    A.push(gens(c, "lina", q0, PI, q, F("grand", "inquiet", "pince", [Math.sin(T * 6.5), -0.5], ["sueur"]), { ouv: pl }));
  } else if (p === "s6p5") {
    const q0: V3 = [-0.8, 0, 1.75], s = k01(T, e.c("s6p5") + 0.2, e.c("s6p5") + 0.5), te2 = teteDe(q0, 0.8); let q: Pose = { ...respire(debout(T, 1), T, 1, 0.5), torse: 0.03, tete: [0.12, -0.02 - 0.08 * s, 0.1] };
    q = saisir(q0, 0.12, ECH.lina, plante(q0, 0.12, ECH.lina, q), { d: [te2[0] - 0.36, te2[1] + 0.3, te2[2] + 0.4] }, s * (1 - k01(T, e.c("s6p5") + 0.95, e.c("s6p5") + 1.3)));
    A.push(gens(c, "lina", q0, 0.12, q, F("grand", "haut", "force", [0, 0], ["sueur"]), { fixe: true }));
  }
  return A;
}
// ------------------------------------------------------------------ Scène 7 : un truc vrai
function dedeEcoute(c: Ctx, o: { leve?: number; pleure?: number; frotte?: number } = {}): ActeurM {
  const { T } = c, l = o.leve ?? 1, fr = o.frotte ?? 0; let po: Pose = { ...respire(debout(0, 3), T * 0.6, 3), torse: 0.05 + 0.08 * (1 - l), tete: [0.04, mel(0.34, 0.03, l), 0.0] };
  po = saisir(D2, 0.02, ECH.dede, plante(D2, 0.02, ECH.dede, po), { g: [0.42 + 0.14 * fr * h(T, 5), 1.27, -0.5], d: [-0.62, 1.27, -0.5] }, 1);
  return gens(c, "dede", D2, 0.02, po, l < 0.5 ? F("bas", "plat", "ferme") : F("normal", o.pleure ? "triste" : "inquiet", o.pleure ? "doux" : "ferme"), { fixe: true, plus: (L, sq) => { if (fr > 0.05) { const m = main(sq, "g"); bx(L, [m[0], H_C + 0.03, m[2] + 0.06], [0.42, 0.05, 0.3], "#F6E8E0", "tissu", [0, 0.2 * h(T, 5), 0], null, undefined, false); } } });
}
function s7(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  if (p === "s7p1") {
    const j = trajet([[3.45, 7.05], [1.9, 4.3], [LINA2[0], LINA2[2]]], e.entre, 2.7, { ryFin: PI, ry0: -2.6 }), m = suit(j, T, ECH.lina, undefined, { amp: 0.6, g: 1 }), k = k01(T, e.pose - 0.35, e.pose), l = k01(T, e.pose + 0.15, e.pose + 0.5);
    let po: Pose = { ...m.pose, torse: (m.pose.torse ?? 0) + 0.07, tete: [0, mel(0.24, -0.06, l), 0.04 * h(T, 1.7)] }; po = saisir(m.p, m.ry, ECH.lina, po, { d: [LINA2[0] + 0.24, H_C + 0.34, 0.36], g: [LINA2[0] - 0.36, H_C + 0.14, 0.5] }, m.enMarche ? 0 : k);
    A.push(gens(c, "lina", m.p, m.ry, po, l > 0.5 ? F("normal", "inquiet", "ferme") : F("bas", "triste", "ferme")));
    A.push(...file(c, [[-1.9, 0, 4.6]], [0, 2, 0], () => ({ f: F("normal", "doux", "ferme") }), ["dame"]));
    return A;
  }
  const pl = dit(d, T, 6, 14, 30), lina = (face: Face, tete: [number, number, number], ouv = 0): void => { let q: Pose = { ...respire(debout(0, 1), T * 0.8, 1), torse: 0.05, tete }; q = saisir(LINA2, PI, ECH.lina, plante(LINA2, PI, ECH.lina, q), { g: [LINA2[0] - 0.34, H_C + 0.13, 0.52], d: [LINA2[0] + 0.34, H_C + 0.13, 0.52] }, 1); A.push(gens(c, "lina", LINA2, PI, q, face, { ouv, fixe: true })); };
  if (p === "s7p2") { const l = k01(T, e.c("s7p2") + 0.6, e.c("s7p2") + 0.95); A.push(dedeEcoute(c, { leve: l, frotte: 1 - l })); lina(F("normal", "inquiet", "ferme"), [0, -0.12, 0]); return A; }
  if (p === "s7p5") { A.push(dedeEcoute(c, { pleure: 1 })); return A; }
  lina(p === "s7p4" ? F("normal", "triste", "doux", [0.2, -0.2]) : F("normal", "doux", "doux", [0.2, -0.2]), p === "s7p4" ? [-0.04, -0.14, 0.03] : [-0.05, -0.12, 0.02], pl);
  A.push(...file(c, [[1.65, 0, 4.6]], [0, 2, 0], () => ({ f: F("normal", "doux", "ferme") }), ["dame"]));
  return A;
}
// ------------------------------------------------------------------ Scènes 8 et 9 : l'avalanche
const PONT = -1.3; // place de Lina sur le comptoir (x local)
function s8(c: Ctx): ActeurM[] {
  const { d, T, e } = c, A: ActeurM[] = [], pa = dit(d, T, 7, 0, 3), a = k01(T, e.tremble, e.boum), b = k01(T, e.vague - 0.1, e.vague + 0.1);
  let po: Pose = { ...respire(debout(T, 3), T, 3, 0.4 + 0.5 * a), torse: 0.02, tete: [0.3 * a * (1 - b), -0.02, 0.03 * a * h(T, 33)] };
  po = saisir(D2, 0.02, ECH.dede, plante(D2, 0.02, ECH.dede, po), { g: m3(m3([0.42, 1.27, -0.5], [0.3, 2.05, -0.45], a), [0.95, 3.0, -0.8], b), d: m3(m3([-0.62, 1.27, -0.5], [-0.52, 2.05, -0.45], a), [-1.2, 3.0, -0.8], b) }, 1);
  A.push(gens(c, "dede", D2, 0.02, po, b > 0.5 ? F("grand", "haut", "rire") : F("grand", "triste", "triste", [0.6 * a, 0]), { ouv: b > 0.5 ? 2 : pa, fixe: true }));
  // Lina : elle recule d'un pas de tête, puis saute sur le comptoir qui décolle
  const q0: V3 = [-1.3, 0, 1.5], u = borne((T - e.saut) / 0.42), k = lisse(u);
  if (T < e.saut) A.push(gens(c, "lina", q0, 2.6, pied("lina", q0, 2.6, { ...debout(T, 1), bg: G.bouche(), bd: G.bouche(), tete: [-0.3, -0.1, 0] }), F("grand", "haut", "o"), { fixe: true }));
  else { const M = planche(d, T), q1 = pt(M, [PONT, H_C + 0.01, 0]), q: V3 = [mel(q0[0], q1[0], k), mel(q0[1], q1[1], k) + 1.0 * 4 * u * (1 - u), mel(q0[2], q1[2], k)]; A.push(surfe(c, q, mel(2.6, 1.0, k), u)); }
  return A;
}
/** Lina en équilibre, bras écartés, genoux pliés. */
function surfe(c: Ctx, p: V3, ry: number, k = 1): ActeurM {
  const { T } = c, r = h(T, 4.4); let po: Pose = { ...debout(T, 1), torse: 0.12 + 0.05 * r, roulis: 0.1 * r, tete: [-0.45, -0.1, -0.08 * r], bg: [-0.35 + 0.15 * r, 1.42 + 0.16 * r, -0.25], bd: [-0.35 - 0.15 * r, 1.42 - 0.16 * r, -0.25] };
  po = flechit(p, ry, ECH.lina, po, 0.16 + 0.05 * h(T, 6.2)); po = plante(p, ry, ECH.lina, po, mel(0.23, 0.42, k));
  return gens(c, "lina", p, ry, po, F("grand", "haut", "rire"), { ouv: 2, fixe: true, etat: { enLair: true, glisse: true, saisit: ["comptoir"] } });
}
function s9(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, A: ActeurM[] = [];
  if (p === "s9p1") {
    const pa = dit(d, T, 8, 0, 3) as number, M = planche(d, T); A.push(surfe(c, pt(M, [PONT, H_C + 0.01, 0]), 0.75));
    // Dédé, à mi-corps dans la vague, derrière : « Attends ! »
    const dp: V3 = [0.8, 1.3, -0.95]; let po: Pose = { ...debout(T, 3), tete: [0.12, -0.1, 0.12 * h(T, 6)], bg: [-2.75 + 0.2 * h(T, 11), 0.35, -0.3], bd: [-2.75 + 0.2 * h(T, 11, 2), 0.35, -0.3] }; A.push(gens(c, "dede", dp, -0.12, po, F("grand", "haut", "rire"), { ouv: pa, fixe: true, etat: { enLair: true, glisse: true } }));
    // les clients, emportés aussi, bras en l'air, chacun à son rythme
    A.push(...foule(c, ([[-1.8, 0.45, -1.5], [0.42, 1.35, -3.0]] as V3[]).map((q, i): Fig => ({ id: (["ado", "dame"] as Id[])[i], p: [q[0] + 0.1 * h(T, 2.3, i), q[1] + 0.16 * h(T, 5, i * 2), q[2]], avant: [0, 3, 5], apres: [0, 3, 6], t0: e.surf - 0.2 + 0.16 * i, f: F("grand", "haut", "o"), f2: F("grand", "haut", "rire"), b: HAUT(T, i), b2: HAUT(T, i) }))));
    // Kévin, dans son carton : ça manque de sel
    const r = radeau(d, T), N = tr(null, r.p, [0, r.ry, r.rz]), kp = pt(N, [0, 0.07, 0.0]), pose = assisSur(T, 0.2, ECH.kevin, 1), secoue = 0.09 * h(T, 26); let k: Pose = { ...pose, tete: [-r.ry * 0.7 - 0.1, 0.02, 0.06], torse: 0.02 };
    k = saisir(kp, r.ry, ECH.kevin, k, { g: pt(N, [0.3, 1.02, 0.5]), d: pt(N, [-1.12, 1.62 + secoue, 0.42]) }, 1);
    A.push(gens(c, "kevin", kp, r.ry, k, F("plisse", "plat", "triste"), { posture: "assis", fixe: true, etat: { enLair: true, glisse: true, saisit: ["carton"] }, plus: (L, sq) => { const q = main(sq, "d"); saliere(L, tr(null, [q[0] - 0.06, q[1] - 0.02, q[2] + 0.14], [0.2, 0, 2.5], 1.35)); for (let i = 0; i < 18; i++) { const u = (i / 18 + T * 2.4) % 1; bx(L, [q[0] - 0.22 - 0.12 * u + 0.09 * (alea(i) - 0.5), q[1] - 0.2 - 0.55 * u, q[2] + 0.14 + 0.06 * (alea(i * 3) - 0.5)], [0.03, 0.03, 0.03], "#FFFFFF", "mat", [i, i, 0], null, undefined, false); } } }));
    return A;
  }
  // seule la tête dépasse ; une main rend la monnaie
  const pa = dit(d, T, 8, 4, 11), s = p === "s9p2" ? k01(T, e.tete - 0.04, e.tete + 0.3) : 1, m = p === "s9p2" ? k01(T, e.tete + 0.12, e.tete + 0.5) : 0;
  let po: Pose = { ...respire(debout(0, 3), T, 3), torse: 0.02, tete: p === "s9p2" ? [0.05 * h(T, 14) * (1 - s), mel(0.3, -0.04, s), 0.1 * h(T, 16) * (1 - s)] : [0.02, 0.02, 0.05 + 0.02 * h(T, 1.4)] };
  po = flechit(D9, 0.03, ECH.dede, po, 0.42); po = saisir(D9, 0.03, ECH.dede, po, { d: [D9[0] - 0.8, 2.28 + 0.03 * h(T, 5), D9[2] + 0.62] }, m);
  A.push(gens(c, "dede", D9, 0.03, po, p === "s9p2" ? F("grand", "haut", "doux") : F("normal", "doux", "doux", [0, 0.1]), { ouv: pa, fixe: true, plus: (L, sq) => { if (m > 0.05) { const q = main(sq, "d"); piece(L, tr(null, [q[0], q[1] + 0.2, q[2] + 0.1], [0, 0.2, 0]), 0.12); } } }));
  return A;
}
// ------------------------------------------------------------------ Scènes 10 et 11
/** le compliment qui brille entre ses mains */
export const COEUR: V3 = [LINA10[0], 1.46, LINA10[2] - 0.66];
const coiffe = (L: ListeO, sq: SqP, q: V3, r: V3, e = 1.0): void => croissant(L, tr(sq.tete, q, r, e), 4);
function s10(c: Ctx): ActeurM[] {
  const { d, T, e } = c, pl = dit(d, T, 9, 0, 5), k = k01(T, e.serre - 0.1, e.serre + 0.4), r = k01(T, e.grande + 0.2, e.grande + 0.5), w = 0.02 * h(T, 4); let po: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.03 - 0.04 * k, tete: [0.1 * h(T, 1.8), mel(0.12, -0.08, k), 0.12 * h(T, 1.8)] };
  po = saisir(LINA10, PI, ECH.lina, plante(LINA10, PI, ECH.lina, po), { g: m3([-0.36, 1.45, 0.9], [COEUR[0] - 0.2, COEUR[1] - 0.3 + w, COEUR[2] + 0.08], k), d: m3([0.36, 1.45, 0.9], [COEUR[0] + 0.2, COEUR[1] - 0.3 + w, COEUR[2] + 0.08], k) }, 1);
  return [gens(c, "lina", LINA10, PI, po, r > 0.5 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "haut", "sourire", [0, 0], ["joues"]), { ouv: pl, fixe: true, plus: (L, sq) => coiffe(L, sq, [0.24, 0.99, 0.06], [0.2, 0.5, -0.25]) })];
}
function s11(c: Ctx): ActeurM[] {
  const { d, T, e } = c, pl = dit(d, T, 10, 0, 10), k = fen(T, e.toi - 0.15, e.toi + 0.08, e.toi + 0.7, e.toi + 1.05), fin = k01(T, e.fin - 1.55, e.fin - 1.25), A: ActeurM[] = [];
  let po: Pose = { ...respire(debout(T, 3), T, 3), torse: 0.12, tete: [0.03 * h(T, 1.3), 0.06, 0.05 * h(T, 1.7)] }; const tb = e.pluie, u = T - tb, cho = u > 0 ? Math.exp(-u * 5) * Math.abs(Math.sin(u * 13)) : 0; po.tete = [(po.tete?.[0] ?? 0) + 0.16 * cho, po.tete?.[1] ?? 0, po.tete?.[2] ?? 0]; A.push(gens(c, "dede", D9, 0, pied("dede", D9, 0, po), F(u > 0 && u < 0.5 ? "grand" : "normal", u > 0 && u < 0.5 ? "haut" : "doux", "sourire", [0, 0]), { fixe: true, plus: (L, sq) => { const y = u > 0 ? 0 : 5.2 * u * u; if (u > -0.75) coiffe(L, sq, [-0.16, 1.53 + y + 0.12 * cho, 0.1], [0.12 + 2.5 * Math.min(0, u), -0.4, 0.18], 1.15); } }));
  let q: Pose = { ...respire(debout(T, 1), T, 1), torse: 0.06 + 0.03 * fin, tete: [0.03, -0.05, 0.08 * h(T, 1.9)] }; q = saisir(LINA11, 0.16, ECH.lina, plante(LINA11, 0.16, ECH.lina, q), { d: m3([LINA11[0] - 0.5, 1.45, LINA11[2] + 0.35], [LINA11[0] - 0.3, 1.46, LINA11[2] + 0.66], k), g: [LINA11[0] + 0.24, 1.42, LINA11[2] + 0.42] }, 1);
  A.push(gens(c, "lina", LINA11, 0.16, q, F("grand", "haut", "sourire", [0, 0], ["joues"]), { ouv: pl, fixe: true, plus: (L, sq) => { coiffe(L, sq, [0.24, 0.99, 0.06], [0.2, 0.5, -0.25]); if (k > 0.5) montre(L, sq, "d", [0.2, 2.25, 5.4], LINA.peau, ECH.lina); }, mains: k > 0.5 ? "g" : "gd" }));
  A.push(...foule(c, ([[-1.1, 0.25, -2.6], [1.95, 1.1, -3.0], [1.1, 1.05, -2.7]] as V3[]).map((q, i): Fig => ({ id: (["monsieur", "dame", "ado"] as Id[])[i], p: q, avant: [i ? 3.6 : -3.6, 2, 0], apres: [D9[0], 3.6, D9[2]], corps: [0, 2, 3], t0: e.pluie + 0.08 + 0.15 * i, f: F("normal", "doux", "doux"), f2: F("joie", "haut", "rire"), b2: i === 1 ? { bg: G.bouche() } : BAT(T, i), saut: 0.08 }))));
  let r: Pose = { ...respire(debout(T, 2), T, 2), torse: 0.04, tete: [0.02, -0.05, -0.1 + 0.05 * h(T, 1.5)] }; r = saisir(ROSE11, -0.18, ECH.rose, plante(ROSE11, -0.18, ECH.rose, r), { d: [ROSE11[0] - 0.22, 1.55, ROSE11[2] + 0.44], g: [ROSE11[0] + 0.46, 1.5, ROSE11[2] + 0.4] }, 1);
  A.push(gens(c, "rose", ROSE11, -0.18, r, F(fin > 0.5 ? "normal" : "plisse", "haut", "sourire"), { fixe: true, plus: (L, sq) => { papillon(L, sq, false, -0.17 * fen(T, e.pluie + 0.25, e.pluie + 0.45, e.pluie + 1.1, e.pluie + 1.35), 0.02); coiffe(L, sq, [-0.2, 1.1, 0.12], [0.25, -0.5, 0.2]); } }));
  return A;
}

const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const cle = Math.round(T * 1e4); let A = m.get(cle); if (A) return A;
  const p = H.seg(d, T), c: Ctx = { d, T, e: E(d), p }, n = p.slice(0, p.indexOf("p")), f: Record<string, (c: Ctx) => ActeurM[]> = { s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11 };
  A = f[n](c); if (m.size > 400) m.clear(); m.set(cle, A); return A;
}
export { Y_TR, bavarde, compliment, hautTas, mixP };
