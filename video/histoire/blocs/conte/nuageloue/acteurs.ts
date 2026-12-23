/** Qui est là, ce que chacun fait, à chaque instant : Lina, le loueur, LE NUAGE et ses humeurs, les six occupés qui réagissent chacun à leur tour. PUR. */
import * as THREE from "three";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, sursaut, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, melAngle, mixP, plante, regarde, respire, saisir, suit } from "../physique/mouvement";
import { ASSISE, carton } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face } from "../atelier/persos";
import { BANC, BILLES, DAME, E, ECH, FLEURISTE, H, J_FUITE, L0, LINA2, LINA3, LINA5, LIVREUR, LOUEUR, LOUEUR_FOND, LOUEUR_RUE, NOE, RY_BANC, ZOE, cap, dit, jLina, ralenti, type Donnees, type Ev, type Plan } from "./histoire";
import { REPOS, boitesNuage, collier, visage, type Appui, type EtatNuage } from "./nuage";
import { ST, TRAITS, mouille } from "./styles";
import { texJournal } from "./toile";
import { bouquet } from "./lieux";

export type SqP = ActeurM["sq"];
type Id = keyof typeof ECH;
type Ctx = { d: Donnees; T: number; e: Ev; p: Plan };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const main = (sq: SqP, c: "g" | "d"): V3 => pt(c === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0]);
const cligne = (T: number, g: number) => { const u = (T * 0.37 + g * 0.31) % 1; return u < 0.045; };
/** quatre doigts repliés au bout de la main : elle se lit toujours comme une main */
function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) bx(L, [-0.123 + i * 0.082, -0.525, 0.03], [0.07, 0.09, 0.27], peau, "peau", undefined, C, undefined, false); }
type O = Partial<ActeurM> & { fixe?: boolean; mains?: string; trempe?: boolean };
function gens(c: Ctx, id: Id, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { fixe, mains = o.figurant ? "" : "gd", trempe, ...r } = o, st = trempe ? mouille(ST[id]) : ST[id], f: Face = { ...face, traits: [...TRAITS[id], ...(face.traits ?? [])] };
  const y = !fixe && cligne(c.T, id.length * 2.3 + id.charCodeAt(1)) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur(id, p, ry, ECH[id], pose, st, y, { ...r, plus: (L, sq, t) => { if (mains.includes("g")) doigts(L, sq.coudeG, st.peau); if (mains.includes("d")) doigts(L, sq.coudeD, st.peau); if (id === "loueur") moustacheHelice(L, sq, t, trempe); r.plus?.(L, sq, t); } });
}
/** moustache en croc (petites boules qui remontent) et hélice de la casquette */
function moustacheHelice(L: ListeO, sq: SqP, T: number, mou?: boolean): void {
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const u = i / 7, x = s * (0.045 + 0.3 * u), y = 0.262 - 0.05 * Math.sin(u * PI * 0.8) + (mou ? -0.16 : 0.15) * u ** 3, r = mel(0.115, 0.045, u); sp(L, [x, y, 0.425 + 0.02 * u], [r, r * 0.95, 0.075], "#4A2616", "laine", undefined, sq.tete); }
  cy(L, [0, 1.13, -0.02], [0.05, 0.14, 0.05], "#FFD24A", "metal", undefined, sq.tete, undefined, false); const R = tr(sq.tete, [0, 1.2, -0.02], [0, T * 13, 0]); for (const s of [-1, 1]) bx(L, [s * 0.17, 0, 0], [0.3, 0.05, 0.12], s > 0 ? "#FFD24A" : "#6EC3F2", "lisse", [0.35 * s, 0, 0], R, undefined, false); sp(L, [0, 0.01, 0], [0.09, 0.09, 0.09], "#F2454A", "lisse", undefined, R);
}
/** le doudou : un lapin usé, une oreille pliée */
function doudou(L: ListeO, M: M4): void {
  const c = "#F0C9A8", d = "#FFF1DE"; sp(L, [0, -0.13, 0], [0.24, 0.3, 0.2], c, "laine", undefined, M); sp(L, [0, -0.12, 0.05], [0.16, 0.2, 0.14], d, "laine", undefined, M); sp(L, [0, 0.12, 0], [0.27, 0.25, 0.24], c, "laine", undefined, M);
  for (const s of [-1, 1]) { sp(L, [s * 0.075, 0.31, 0], [0.09, 0.26, 0.07], c, "laine", [0, 0, s * -0.18], M); sp(L, [s * 0.075, 0.31, 0.022], [0.05, 0.19, 0.05], "#FF9FB2", "laine", [0, 0, s * -0.18], M); sp(L, [s * 0.055, 0.14, 0.112], [0.036, 0.042, 0.03], "#2A1C24", "lisse", undefined, M); sp(L, [s * 0.13, -0.08, 0.05], [0.1, 0.16, 0.1], c, "laine", [0, 0, s * 0.7], M); sp(L, [s * 0.08, -0.27, 0.05], [0.12, 0.11, 0.15], c, "laine", undefined, M); }
  sp(L, [0, 0.09, 0.122], [0.045, 0.034, 0.03], "#E8607A", "lisse", undefined, M);
}

// ------------------------------------------------------------------ Lina
/** le nuage tire par à-coups : un sanglot, un coup de laisse */
const secousses = (T: number): number => fen(T % 0.52, 0, 0.09, 0.14, 0.4);
/** Hauteur du centre de la tête de Lina. */
export const teteDe = (a: ActeurM): V3 => pt(a.sq.tete, [0, 0.4, 0]);
const HAUT = (T: number, i: number): Partial<Pose> => ({ bg: [-2.75 + 0.14 * h(T, 9, i), 0.32, -0.3], bd: [-2.75 + 0.14 * h(T, 9, i + 1.7), 0.32, -0.3] });
function lina(c: Ctx): ActeurM {
  const { d, T, e, p } = c, b = respire(debout(T, 1), T, 1), pl = (s: number, a = 0, z = 40) => dit(d, T, s, a, z);
  const S = (P: V3, ry: number, q: Pose, g?: V3, dr?: V3, plie = 0): Pose => { const po = plie ? flechit(P, ry, ECH.lina, q, plie) : plante(P, ry, ECH.lina, q); return g || dr ? saisir(P, ry, ECH.lina, po, { ...(g ? { g } : {}), ...(dr ? { d: dr } : {}) }, 1) : po; };
  if (p === "s1p1") { // tirée en avant par la laisse, elle court en se penchant en arrière
    const m = suit(J_FUITE, T, ECH.lina, () => 0, { amp: 1.25 }), k = secousses(T), g: V3 = [m.p[0] + 0.46, 1.4 + 0.04 * h(T, 12) + 0.06 * k, m.p[2] + 0.5 + 0.06 * k];
    return gens(c, "lina", m.p, m.ry, saisir(m.p, m.ry, ECH.lina, { ...m.pose, torse: -0.1 + 0.05 * k, tete: [0.02 + 0.05 * h(T, 9), 0.2, 0.05 * h(T, 6)] }, { g }, 1), F("grand", "inquiet", "force", [0.5, 0.1], ["sueur"]), { fixe: true, ouv: 0.12 + pl(0) * 0.9 });
  }
  if (p === "s1p2") {
    const tr2 = 0.006 * h(T, 31), ry = 0.2, un = false as boolean, q: Pose = { ...b, torse: 0.02, tete: [un ? 0.06 : 0.42, un ? 0.02 : 0.06, -0.1 + 0.01 * h(T, 5)] };
    const g: V3 = un ? [0.3 + tr2, 1.16, 0.6] : [0.84 + 0.012 * h(T, 13), 1.42 + 0.02 * h(T, 11), 0.62], dr: V3 = un ? [-0.34, 1.0, 0.5] : [0.0 + 0.02 * h(T, 7), 0.86 + 0.12 * k01(T, e.c("s1p2"), e.c("s1p2") + 0.3) + 0.03 * h(T, 9), 0.7];
    return gens(c, "lina", L0, ry, S(L0, ry, q, g, dr), un ? F("grand", "inquiet", "force", [0.62, 0.02], ["sueur"]) : F("grand", "inquiet", pl(0, 4, 6) > 0.1 ? "o" : "pince", [0.8, 0.1], ["sueur"]), { fixe: un, ouv: pl(0) * (un ? 0.7 : 1), plus: un ? undefined : (L, sq) => { const m = main(sq, "d"); doudou(L, tr(null, [m[0] + 0.02, m[1] + 0.2, m[2] + 0.08], [0.05, 0.25, 0.12 * h(T, 8)], 0.95)); } });
  }
  if (p === "s2p1") { const P: V3 = [-0.05, 0, -1.0], ry = 1.1; return gens(c, "lina", P, ry, S(P, ry, { ...b, tete: regarde(P, ry, ECH.lina, [2.1, 2.3, -1.2], 0.8) }), F("grand", "haut", "sourire", [0.4, 0.2])); } // hors champ : elle attend
  if (p === "s2p2") {
    const ry = cap(LINA2, LOUEUR) - 0.85, k = k01(T, e.laisse - 0.35, e.laisse), q: Pose = { ...b, tete: regarde(LINA2, ry, ECH.lina, T > e.c("s2p2") + 1.0 ? [1.42, 1.6, -0.3] : [2.1, 2.35, -0.6], 0.8) };
    q.tete![1] += 0.06 * h(T, 7) * fen(T, e.c("s2p2") + 0.3, e.c("s2p2") + 0.5, e.fc("s2p2") - 0.5, e.fc("s2p2")); // elle hoche la tête : facile
    const g: V3 = [mel(0.96, 1.3, k), mel(1.02, 1.3, k), mel(-0.86, -0.82, k)], ap = k01(T, e.laisse + 0.35, e.laisse + 0.8);
    return gens(c, "lina", LINA2, ry, S(LINA2, ry, q, [mel(g[0], 1.12, ap), mel(g[1], 1.1, ap), mel(g[2], -0.7, ap)]), F("grand", "haut", "sourire", [0.5, -0.1]));
  }
  if (p === "s3p1") {
    const m = suit(jLina(d), T, ECH.lina, () => 0, { amp: 1.15 }), g: V3 = [m.p[0] + 0.42 * Math.cos(m.ry) + 0.15, 1.28 + 0.05 * h(T, 11), m.p[2] + 0.28];
    return gens(c, "lina", m.p, m.ry, saisir(m.p, m.ry, ECH.lina, { ...m.pose, tete: [0.1 * h(T, 4), -0.12, 0.06 * h(T, 5.5)] }, { g }, 1), F("joie", "haut", "rire", [0, 0]), { ouv: 0.35 + pl(2) * 0.8 });
  }
  if (p === "s3p2" || p === "s4p1") {
    const ry = 0.42, dos = k01(T, e.fige, e.fige + 0.25), ho = 0.05 * Math.abs(h(T, 7)) * (1 - k01(T, e.ptit, e.fige)), q: Pose = { ...b, torse: mel(0.38, 0.08, dos), tete: [mel(0.3, 0.3, dos), mel(0.0, -0.05, dos), mel(0.14, 0, dos)] };
    const g: V3 = [mel(0.32, 0.02, dos), mel(1.66 - ho, 1.5, dos), mel(0.62, 0.86, dos)];
    const f = T < e.fige ? (T > e.c("s3p2") + 0.55 && T < e.ptit + 0.12 ? F("grand", "haut", "rire", [0.9, -0.1]) : F("joie", "haut", "rire", [0.5, -0.2])) : p === "s3p2" ? F("grand", "haut", "sourire", [0.7, 0]) : F("grand", "inquiet", "pince", [0.7, -0.1], ["sueur"]);
    return gens(c, "lina", LINA3, ry, S(LINA3, ry, q, g, [-0.74, 0.98, 0.8], 0.1 * (1 - dos)), f, { ouv: pl(2) * 1.1 + pl(3) * 0.5 });
  }
  if (p === "s5p1") {
    const n = fen(T, e.c("s5p1") + 1.45, e.c("s5p1") + 1.55, e.fc("s5p1"), e.fc("s5p1") + 1), q: Pose = { ...b, ...HAUT(T, 0), bg: [-2.72 + 0.1 * h(T, 12), 0.2, -0.42], bd: [-2.72 + 0.1 * h(T, 13, 1), 0.2, -0.42], torse: -0.04, tete: [0.2 * h(T, 17) * n + 0.1 * (1 - n) * h(T, 3), -0.02, 0.05 * h(T, 6)] };
    return gens(c, "lina", LINA5, 0.04, S(LINA5, 0.04, q), F("grand", "inquiet", n > 0.4 ? "rire" : "force", [0.4 * h(T, 5) * (1 - n), 0], ["sueur"]), { ouv: pl(4) * 0.9 });
  }
  if (p === "s5p2") {
    const k = k01(T, e.enorme - 0.1, e.enorme + 0.35), ry = -0.62, a = 0.1 * h(T, 6), q: Pose = { ...b, bg: mixM([-1.5, 0.3, -0.6], [-1.75 + a, 1.15, -0.15], k), bd: mixM([-1.5, 0.3, -0.6], [-1.75 - a, 1.15, -0.15], k), torse: -0.12 * k, tete: [-0.12, -0.3 * k, 0.05 * h(T, 7)] };
    return gens(c, "lina", LINA5, ry, S(LINA5, ry, q), T < e.vacille ? F("grand", "haut", "rire", [-0.3, 0.6], ["sueur"]) : F("grand", "inquiet", "force", [-0.3, 0.6], ["sueur"]), { ouv: 0.15 + pl(4, 0, 9) * 1.1 });
  }
  if (p === "s6p1") {
    const ry = mel(-0.5, 0.06, k01(T, e.deluge - 0.55, e.deluge - 0.2)), r = k01(T, e.deluge + 0.05, e.deluge + 0.28), av = 1 - r, t2 = k01(T, e.coup - 0.05, e.coup + 0.3), A = HAUT(T * 0.4, 2);
    const q: Pose = { ...b, bg: mixM([-0.3, 0.12, -0.5], mixM(A.bg!, [-1.95, 0.62, -1.75], t2), r), bd: mixM([-0.3, 0.12, -0.5], mixM(A.bd!, [-1.95, 0.62, -1.75], t2), r), torse: -0.06 * av + 0.1 * r, tete: [0, mel(-0.42, 0.02, k01(T, e.deluge - 0.55, e.deluge - 0.2)), 0.06 * r] };
    const f = T < e.deluge - 0.5 ? F("grand", "inquiet", "force", [-0.3, 0.7], ["sueur"]) : T < e.deluge + 0.12 ? F("normal", "triste", "force", [0, 0], ["sueur"]) : F("plisse", "triste", "force", [0, 0]);
    return gens(c, "lina", LINA5, ry, S(LINA5, ry, q, undefined, undefined, 0.16 * r), f, { ouv: 0.1 + pl(5) * 0.8, trempe: T > e.deluge + 0.3, fixe: true });
  }
  // trempée, une couette à l'horizontale ; le nuage tout petit contre sa joue, puis dans ses bras
  const un = p === "s7p1", f = sursaut(T, e.atchoum + 0.06, 12, 0.2), q: Pose = { ...b, torse: un ? 0.02 : 0.03 - 0.12 * f, tete: un ? [0.1, 0.02, -0.1 + 0.05 * h(T, 3.4)] : [0.03 * h(T, 1.4), 0.02 - 0.16 * f, 0.05 * h(T, 1.1)] };
  const g: V3 = un ? [LINA5[0] + 0.62, 1.44 + 0.02 * h(T, 3.4), 1.42] : [LINA5[0] + 0.3, 0.92, 1.3], dr: V3 | undefined = un ? undefined : [LINA5[0] - 0.28, 0.92, 1.3];
  const vis = un ? (T < e.c("s7p1") + 0.75 ? F("normal", "triste", "pince", [0, 0]) : F("normal", "inquiet", "sourire", [0.55, 0])) : T > e.atchoum + 0.08 ? F("plisse", "inquiet", "force", [0, 0]) : F("normal", "haut", "sourire", [0, 0]);
  return gens(c, "lina", LINA5, 0.02, S(LINA5, 0.02, q, g, dr), vis, { ouv: pl(6) * 0.85, trempe: true, style: { ...mouille(ST.lina), coupe: "court" }, plus: (L, sq) => couettes(L, sq.tete, T) } as O);
}
/** Couettes mouillées : une pend, dégoulinante ; l'autre est partie à l'horizontale et vibre encore. */
function couettes(L: ListeO, H0: M4, T: number): void {
  const c = "#2A1610"; for (const s of [-1, 1]) cy(L, [s * 0.5, 0.56, -0.12], [0.17, 0.09, 0.17], "#E3182B", "tissu", [0, 0, PI / 2 - s * 0.2], H0, undefined, false);
  for (let i = 0; i < 6; i++) { const r = 0.23 - 0.026 * i; sp(L, [0.56 + 0.012 * i, 0.44 - 0.1 * i, -0.13], [r * 0.8, 0.2, r * 0.85], c, "mat", undefined, H0); sp(L, [-0.58 - 0.098 * i, 0.58 + 0.012 * i + 0.02 * i * h(T, 5.5) * 0.4, -0.12], [0.2, r * 0.95, r * 0.9], c, "mat", undefined, H0); }
}

// ------------------------------------------------------------------ Le loueur
function loueur(c: Ctx): ActeurM {
  const { d, T, e, p } = c, b = respire(debout(T, 5), T, 5), ry0 = cap(LOUEUR, LINA2), pl = dit(d, T, 1, 0, 40);
  if (p === "s2p1") {
    const ry = -0.36, a = pl * h(T, 7), q: Pose = { ...b, torse: 0.04, bd: [-0.95 - 0.14 * a, 0.42, -1.15], tete: [-0.1 + 0.08 * h(T, 2.6), -0.02 + 0.04 * a, 0.05 * h(T, 3.3)] };
    return gens(c, "loueur", LOUEUR, ry, saisir(LOUEUR, ry, 1, plante(LOUEUR, ry, 1, q), { g: [2.74, 1.52 + 0.02 * h(T, 4), -0.72] }, 1), F("normal", "haut", "rire", [-0.35, -0.2]), { ouv: 0.1 + pl });
  }
  if (p === "s2p2") {
    const ry = ry0 + 0.62, a = 0.12 * h(T, 6.5) * pl, k = k01(T, e.c("s2p2") + 0.02, e.laisse - 0.08) * (1 - k01(T, e.laisse + 0.12, e.laisse + 0.45)), q: Pose = { ...b, torse: 0.1 + 0.03 * h(T, 3), bg: [-1.05 + a, 0.35, -0.75], bd: [-1.0 - a, 0.3, -0.8], tete: [...(regarde(LOUEUR, ry, 1, [0.75, 1.88, -0.3], 0.95).slice(0, 2) as [number, number]), 0.06 * h(T, 4)] };
    return gens(c, "loueur", LOUEUR, ry, saisir(LOUEUR, ry, 1, plante(LOUEUR, ry, 1, q), { d: [1.4, 1.36, -0.8] }, k), F("grand", "haut", "ferme", [-0.45, -0.3]), { ouv: 0.1 + pl * 1.1, etat: { touche: ["lina"] } });
  }
  // ensuite il reste devant son étal, et prend sa douche comme tout le monde
  const w = p === "s7p2" || p === "s7p1", r = pluie(c, 0.05), ry = -0.3, q: Pose = { ...b, ...bras(c, 7, r, { bg: [-0.1, 0.4, -1.3], bd: [-0.1, 0.4, -1.3] }), tete: regarde(p < "s4p2" ? LOUEUR_FOND : LOUEUR_RUE, ry, 1, w ? [0.2, 1.9, 5] : T > e.tourne + 0.25 ? viseNuage(c) : [0, 1.8, 3], 0.9) };
  const P = p < "s4p2" ? LOUEUR_FOND : LOUEUR_RUE; return gens(c, "loueur", P, ry, plante(P, ry, 1, q), w ? F("normal", "triste", "ferme", [0, 0]) : T > e.tourne + 0.3 ? F("grand", "inquiet", "o") : F("normal", "haut", "sourire"), { figurant: true, trempe: T > e.deluge + 0.3 });
}

// ------------------------------------------------------------------ Les six occupés
/** 0 → 1 : la pluie géante arrive sur la personne `i` */
const pluie = (c: Ctx, dt: number) => (c.p === "s6p1" ? k01(c.T, c.e.deluge + dt, c.e.deluge + dt + 0.22) : 0);
const bras = (c: Ctx, i: number, r: number, m: { bg: [number, number, number]; bd: [number, number, number] }): Partial<Pose> => { const A = HAUT(c.T * 0.45, i); return { bg: mixM(m.bg, A.bg!, r), bd: mixM(m.bd, A.bd!, r) }; };
const viseNuage = (c: Ctx): V3 => (c.p === "s5p1" ? [LINA5[0], 1.85, 1.2] : [nuageA(c.d, c.T).c[0], Math.min(3.4, nuageA(c.d, c.T).c[1]), nuageA(c.d, c.T).c[2] + 1.6]);
/** tourne la tête à SON instant ; petit temps d'arrêt, puis la tête file et dépasse un peu */
const tour = (c: Ctx, i: number): number => { const t0 = c.e.tourne + 0.1 * i; return c.p < "s5p1" ? 0 : c.p === "s5p1" ? k01(c.T, t0, t0 + 0.2) + 0.12 * sursaut(c.T, t0 + 0.2, 13, 0.12) * (c.T > t0 + 0.2 ? 1 : 0) : 1; };
function teteT(c: Ctx, p: V3, ry: number, ech: number, avant: V3, i: number): [number, number, number] {
  const k = tour(c, i), but: V3 = c.p[1] === "7" ? [0.2, 1.9, 5.2] : viseNuage(c), a = regarde(p, ry, ech, avant, 1), b = regarde(p, ry, ech, but, 1);
  return [mel(a[0], b[0], k), mel(a[1], b[1], k), 0.05 * h(c.T, 1.5, i * 2)];
}
const visageF = (c: Ctx, i: number, occ: Face): Face => { const { T, e, p } = c; if (p[1] === "7") return p === "s7p2" ? F(i % 3 === 1 ? "plisse" : "normal", i % 2 ? "plat" : "triste", i % 2 ? "pince" : "ferme") : F("normal", "triste", "ferme"); if (tour(c, i) < 0.5) return occ; if (p === "s6p1" && T > e.deluge + 0.1) return F(i % 2 ? "plisse" : "grand", "inquiet", i % 2 ? "force" : "o"); return F("grand", p === "s5p1" ? "haut" : "inquiet", p === "s5p1" ? (i % 2 ? "ferme" : "o") : "o"); };
export const PILE = 2;
function figurants(c: Ctx): ActeurM[] {
  const { T, e, p } = c, A: ActeurM[] = [], w = p[1] === "7", mo = w || (p === "s6p1" && T > e.deluge + 0.3), base = { figurant: true, trempe: mo } as O;
  // 0. le papi au journal (sur son banc)
  { const k = tour(c, 0), r = pluie(c, 0.0), he = ASSISE(), po = assisSur(T, he, ECH.papi, 1), lire = { bg: [-1.02 + 0.02 * h(T, 1.3), -0.22, -0.78], bd: [-1.02 + 0.02 * h(T, 1.3), -0.22, -0.78] } as const, bas = [-0.72, -0.18, -0.72] as [number, number, number];
    const q: Pose = { ...po, bg: mixM(mixM([...lire.bg], bas, k), [-2.5, 0.1, -1.0], r), bd: mixM(mixM([...lire.bd], bas, k), [-2.5, 0.1, -1.0], r), tete: teteT(c, BANC, RY_BANC, ECH.papi, [BANC[0] + 0.25, 1.25, BANC[2] + 0.7], 0) };
    const a = Math.sin(RY_BANC) * 0.02, P: V3 = [BANC[0] + a, 0, BANC[2] + 0.05];
    A.push(gens(c, "papi", P, RY_BANC, q, visageF(c, 0, F("bas", "plat", "ferme", [0, -0.5])), { ...base, posture: "assis", plus: (L, sq) => { const g = main(sq, "g"), m = main(sq, "d"), ce: V3 = [(g[0] + m[0]) / 2, (g[1] + m[1]) / 2, (g[2] + m[2]) / 2], M = tr(null, [ce[0], ce[1] + (r > 0.5 ? 0.05 : 0.1), ce[2] + 0.04], [mel(mel(-0.35, -0.95, k), -1.5, r), RY_BANC, 0], 1, "YXZ"); for (const s of [-1, 1]) { const D = tr(M, [s * 0.235, 0, 0.03], [0, s * (w ? 0.75 : 0.22), 0]); bx(L, [0, 0, 0], [0.47, 0.6, 0.02], w ? "#C8C2B4" : "#F4EFE2", "papier", undefined, D, undefined, false); if (s > 0) { pq(L, [-0.235, 0, 0.013], [0.94, 0.6], texJournal(), { M: tr(M, [0.235, 0, 0.035]) }); } } } })); }
  // 1 et 2. les enfants aux billes, accroupis
  ([["noe", NOE, 0.45, 1], ["zoe", ZOE, -0.35, 2]] as const).forEach(([id, P, ry, i]) => { const k = tour(c, i), r = pluie(c, 0.05 * i), lev = Math.max(r, w ? 1 : 0, (i === 2 ? 0.85 : 0.2) * k01(T, e.tourne + 0.1 * i, e.tourne + 0.1 * i + 0.35)), lance = 0.25 * h(T, 4.6, i * 2) * (1 - k);
    const q: Pose = { ...respire(debout(T, i), T, i), ...bras(c, i, r, { bg: [i === 1 ? -0.55 : -0.7, 0.02, -0.7], bd: [-1.2 + lance, -0.1, -0.5] }), tete: teteT(c, P, ry, ECH[id], [BILLES[0], 0.05, BILLES[2]], i), torse: 0.24 * (1 - lev) };
    A.push(gens(c, id, P, ry, flechit(P, ry, ECH[id], w ? { ...q, bg: [-0.05, 0.12, -0.1], bd: [-0.05, 0.12, -0.1] } : q, mel(0.46, 0.0, lev)), visageF(c, i, F("normal", "colere", "langue", [0, -0.5])), base)); });
  // 3. la dame et son cabas ; son parapluie s'ouvre, puis se retourne
  { const k = tour(c, 3), r = pluie(c, -0.02), ry = -0.12, q: Pose = { ...respire(debout(T, 3), T, 3), bg: [-0.75 + 0.04 * h(T, 3), 0.05, -1.0], bd: mixM(mixM([-0.95 + 0.14 * h(T, 4.4), -0.35, -0.9], [-0.9, -0.1, -0.9], k), [-1.75, 0.0, -0.85], w ? 0.55 : r), tete: teteT(c, DAME, ry, ECH.dame, [DAME[0] + 0.2, 1.4, DAME[2] + 1.5], 3) };
    A.push(gens(c, "dame", DAME, ry, plante(DAME, ry, ECH.dame, q), visageF(c, 3, F("bas", "plat", "pince", [0, -0.5])), { ...base, plus: (L, sq) => { cabas(L, main(sq, "g"), ry, T); if (r > 0.02 || w) parapluie(L, main(sq, "d"), k01(T, e.deluge, e.deluge + 0.16), w ? 1 : k01(T, e.deluge + 0.42, e.deluge + 0.62), T, w); else { const m = main(sq, "d"); if (k < 0.5) poireau(L, m, T); } } })); }
  // 4. le livreur et sa pile de cartons (elle penche quand il tourne la tête ; elle s'envole sous l'averse)
  { const r = pluie(c, 0.08), ry = 0.3, q: Pose = { ...respire(debout(T, 4), T, 4), ...bras(c, 4, r, { bg: [-1.0, 0.04, -0.72], bd: [-1.0, 0.04, -0.72] }), torse: -0.07, tete: teteT(c, LIVREUR, ry, 1, [LIVREUR[0] + 0.1, 1.6, LIVREUR[2] + 2], 4) };
    A.push(gens(c, "livreur", LIVREUR, ry, plante(LIVREUR, ry, 1, w ? { ...q, bg: [-0.04, 0.08, -0.1], bd: [-0.04, 0.08, -0.1] } : q), visageF(c, 4, F("plisse", "inquiet", "langue", [0.3, 0])), { ...base, plus: (L, sq) => { if (!w) pile(L, c, sq); } })); }
  // 5. la fleuriste derrière ses bouquets
  { const r = pluie(c, 0.12), k = tour(c, 5), ry = -0.25, a = 0.12 * h(T, 5.2), q: Pose = { ...respire(debout(T, 6), T, 6), ...bras(c, 6, r, { bg: [-1.35 + a, -0.2, -0.75], bd: [-1.35 - a * (1 - k), -0.2, -0.75] }), tete: teteT(c, FLEURISTE, ry, ECH.fleuriste, [FLEURISTE[0], 1.7, FLEURISTE[2] + 0.9], 5) };
    A.push(gens(c, "fleuriste", FLEURISTE, ry, plante(FLEURISTE, ry, ECH.fleuriste, q), visageF(c, 5, F("joie", "haut", "sourire")), { ...base, plus: (L, sq) => { if (r < 0.3 && !w) { const g = main(sq, "g"), m = main(sq, "d"); bouquet(L, tr(null, [(g[0] + m[0]) / 2, (g[1] + m[1]) / 2 - 0.12, (g[2] + m[2]) / 2 + 0.08], undefined, 0.95), "#FF5A7A", 3, false); } } })); }
  return A;
}
function poireau(L: ListeO, m: V3, T: number): void { const M = tr(null, [m[0], m[1] + 0.12, m[2] + 0.05], [0.3, 0, 0.25 + 0.1 * h(T, 4)]); cy(L, [0, 0, 0], [0.07, 0.36, 0.07], "#F4F6E0", "lisse", undefined, M, undefined, false); for (const s of [-1, 0, 1]) bx(L, [0.05 * s, 0.32, 0], [0.09, 0.34, 0.05], "#4E9A4A", "herbe", [0, 0, -0.25 * s], M, undefined, false); }
function cabas(L: ListeO, m: V3, ry: number, T: number): void {
  const M = tr(null, [m[0], m[1] - 0.06, m[2]], [0, ry, 0.06 * h(T, 2.2)]); bx(L, [0, -0.36, 0], [0.5, 0.42, 0.24], "#E8963A", "tissu", undefined, M, undefined, false); bx(L, [0, -0.36, 0.125], [0.5, 0.1, 0.012], "#FFF0D0", "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.16, -0.16, 0]), pt(M, [s * 0.05, 0.05, 0]), 0.045, "#B8642A", "cuir");
  for (let i = 0; i < 3; i++) cy(L, [-0.14 + i * 0.09, -0.06, 0.02], [0.06, 0.34, 0.06], "#F0F4DC", "lisse", [0, 0, 0.12 * (i - 1)], M, undefined, false); for (let i = 0; i < 4; i++) sp(L, [-0.16 + i * 0.09, 0.14, 0.02], [0.13, 0.22, 0.08], "#58A850", "herbe", undefined, M); sp(L, [0.15, -0.12, 0.03], [0.16, 0.16, 0.16], "#D8232E", "lisse", undefined, M);
}
/** Parapluie : `o` ouverture, `r` retournement (les baleines passent par-dessus). */
function parapluie(L: ListeO, m: V3, o: number, r: number, T: number, triste?: boolean): void {
  const M = tr(null, m, [0.12 + 0.05 * h(T, 7), 0.2, (triste ? -0.5 : -0.12) + 0.05 * h(T, 6)]), a = mel(0.42, -0.72, r) + 0.06 * h(T, 21) * r * (1 - (triste ? 0.8 : 0)), l = 0.78; cy(L, [0, 0.42, 0], [0.055, 1.15, 0.055], "#6A4A3A", "bois", undefined, M, undefined, false); sp(L, [0, 1.02, 0], [0.08, 0.1, 0.08], "#FFD24A", "metal", undefined, M);
  const f = mel(1.35, a, o); for (let i = 0; i < 10; i++) { const D = tr(M, [0, 0.98, 0], [0, (i / 10) * 2 * PI, 0]); bx(L, [0, -Math.sin(f) * l * 0.5, Math.cos(f) * l * 0.5], [0.47 * mel(0.35, 1, o) * 0.62, 0.05, l], i % 2 ? "#F2454A" : "#FFF0D8", "tissu", [f, 0, 0], D, undefined, false); bx(L, [0, -Math.sin(f) * l * 0.76, Math.cos(f) * l * 0.76], [0.47 * mel(0.35, 1, o), 0.045, l * 0.48], i % 2 ? "#F2454A" : "#FFF0D8", "tissu", [f, 0, 0], D, undefined, false); }
}
/** Les quatre cartons : en pile sur les bras ; penchent ; s'envolent au ralenti. */
function pile(L: ListeO, c: Ctx, sq: SqP): void {
  const { d, T, e } = c, g = main(sq, "g"), m = main(sq, "d"), k = tour(c, 4), pen = 0.05 * h(T, 2.6) + 0.15 * k + 0.05 * h(T, 9) * k, s = Math.max(0, ralenti(d, T) - 0.03), vole = c.p === "s6p1" && T > e.deluge + 0.03, B: V3 = vole ? [LIVREUR[0] + 0.16, 1.28, LIVREUR[2] + 0.62] : [(g[0] + m[0]) / 2 - 0.02, (g[1] + m[1]) / 2 + 0.06, (g[2] + m[2]) / 2 + 0.04];
  let x = 0, y = 0; for (let i = 0; i < PILE; i++) { const hh = 0.24, a = pen * (i + 0.5) * 0.55; x += Math.sin(a) * hh; const q: V3 = [B[0] - x - 0.1, B[1] + y + 0.02, B[2]]; y += hh * Math.cos(a);
    if (vole) { q[0] += (alea(i * 3 + 1) - 0.42) * 3.4 * s; q[1] += (3.6 + 1.1 * i) * s - 4.4 * s * s; q[2] += (0.5 + 1.3 * alea(i + 9)) * s; if (q[1] < 0.02) q[1] = 0.02; }
    const M = tr(null, q, vole ? [s * (2 + 3 * alea(i)), s * 3 * (alea(i + 4) - 0.5), a + s * (3 * alea(i + 2) - 1)] : [0, 0.3 + 0.12 * (alea(i) - 0.5), a]); const S = liste1(); carton(S, [0, 0, 0], [0.56 - 0.05 * (i % 2), hh, 0.46], 0, false); for (const b of S.b) L.b.push({ ...b, m: M.clone().multiply(b.m), nom: false }); for (const b of S.p) L.p.push({ ...b, m: M.clone().multiply(b.m) }); }
}
const liste1 = (): ListeO => ({ b: [], c: [], s: [], p: [] });

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const c: Ctx = { d, T, e: E(d), p: H.seg(d, T) as Plan }, m = memo.get(d); if (m && m.T === T) return m.A;
  const A = [lina(c), loueur(c), ...figurants(c)].map((a) => { const s = Object.values(a.sq).every((x) => !x || x.elements.every(Number.isFinite)); if (!s) throw new Error(`pose invalide : ${a.id} à ${T}`); return a; });
  memo.set(d, { T, A }); return A;
}
const memo = new WeakMap<Donnees, { T: number; A: ActeurM[] }>();

// ------------------------------------------------------------------ LE NUAGE : où il est, ce qu'il ressent
/** la joue de Lina : tout ce qui dépasse s'écrase dessus */
const joue = (a: ActeurM, s: 1 | -1): Appui => { const p = pt(a.sq.tete, [s * 0.415, 0.4, 0]), q = pt(a.sq.tete, [s * 0.315, 0.4, 0]), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); return { p, n: [(q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l], mou: 0.035 }; };
const memoN = new WeakMap<Donnees, { T: number; E: EtatNuage }>();
export function nuageA(d: Donnees, T: number): EtatNuage {
  const m = memoN.get(d); if (m && m.T === T) return m.E; const x = calculNuage(d, T); memoN.set(d, { T, E: x }); return x;
}
function calculNuage(d: Donnees, T: number): EtatNuage {
  const e = E(d), p = H.seg(d, T) as Plan, N = (o: Partial<EtatNuage> & { c: V3 }): EtatNuage => ({ ...REPOS, T, ...o }), fl = 0.025 * h(T, 2.1), c: Ctx = { d, T, e, p };
  const cl = cligne(T, 3.1) ? 0.08 : 1;
  if (p === "s1p1") { // devant, au bout de la laisse tendue : il file vers nous en retenant ses larmes
    const m = suit(J_FUITE, T, ECH.lina), k = secousses(T);
    return N({ c: [m.p[0] + 1.04 + 0.04 * h(T, 7), 2.06 + 0.08 * h(T, 6.2) + 0.05 * k, m.p[2] + 0.92 + 0.14 * k], e: 0.43 * (1 + 0.04 * k), et: [1 - 0.04 * k, 1 + 0.07 * k, 1 + 0.05 * k], r: [-0.24 + 0.08 * h(T, 5), 0.04 - 0.1 * k, 0.1 * h(T, 6.2, 1)], teinte: 0.12, yeux: 1.03, regard: [-0.2 + 0.25 * h(T, 4), -0.05], pup: 1.16, sour: [0.95, 0.5 + 0.1 * k], bouche: { l: 0.13, c: -0.95, o: 0.05, lev: 0.6 + 0.3 * k, tr: 0.8 }, fronce: 0.4, mouille: 0.68 + 0.05 * h(T, 6), larme: mel(0.55, 0.85, k01(T, 0, 1.5)) * (1 + 0.06 * h(T, 12)), joues: 1, remue: 0.2 + 0.25 * k });
  }
  if (p === "s1p2") {
    const un = false as boolean, j = un ? joue(lina(c), 1) : null, fr = 0.012 * h(T, 5.2), so = fen(T % 0.9, 0, 0.12, 0.2, 0.45); // petits sanglots
    return N({ c: j ? [j.p[0] + 0.375 + 0.012 * so, 1.9 + fr + 0.02 * so, 0.16] : [0.84, 1.9 + fr + 0.02 * so, 0.34], r: [un ? -0.36 : -0.34, -0.06 + 0.03 * so, 0.1 + 0.03 * h(T, 2.6)], e: 0.43 * (1 + 0.025 * so), et: [1 - 0.02 * so, 1 + 0.045 * so, 1], teinte: un ? 0.12 : 0.12 + 0.3 * k01(T, e.c("s1p2") + 0.2, e.fc("s1p2")), yeux: 1.02, regard: [un ? -0.95 : -0.55, un ? 0.05 : 0.0], pup: 1.16, sour: [0.85, 0.45 + 0.1 * so], bouche: { l: 0.11, c: -0.9, o: 0, lev: 0.42 + 0.2 * so, tr: 0.6 }, mouille: 0.62 + 0.05 * h(T, 3), larme: mel(0.72, 1.12, k01(T, 0.1, 2.7)) * (1 + 0.03 * h(T, 9)), joues: 1, remue: 0.08 + 0.2 * so, appuis: j ? [j] : [] });
  }
  if (p === "s2p1") return N({ c: [2.92, 2.06 + fl * 2, -0.72], e: 0.35, r: [-0.35 + 0.18 * h(T, 1.9), 0.12, 0.08 * h(T, 2.3)], yeux: cl, regard: [-0.3, 0.1], joie: 0.25, bouche: { l: 0.15, c: 1, o: 0.35 + 0.15 * h(T, 6), lev: 0, tr: 0 }, joues: 1 });
  if (p === "s2p2") { const i = k01(T, e.c("s2p2") + 1.15, e.c("s2p2") + 1.35); return N({ c: [1.44, 1.5 + fl * 2, -0.12], e: 0.36, r: [-0.05 + 0.2 * h(T, 1.7) * (1 - i), -0.1, 0.05 * h(T, 2.4)], yeux: cl, regard: [mel(0.5 * h(T, 2.1), -0.5, i), mel(0.4, 0.6, i)], sour: [0.5 * i, 0.4 * i], joie: 0.25 * (1 - i), bouche: { l: mel(0.15, 0.08, i), c: mel(1, 0.1, i), o: 0.3 * (1 - i), lev: 0, tr: 0 }, joues: 1 }); }
  if (p === "s3p1") { // il trotte derrière, comme un chiot
    const m = suit(jLina(d), T - 0.22, ECH.lina), q = T * 9.2, b = Math.abs(Math.sin(q)), s = 1 - b; return N({ c: [m.p[0] + 0.98, 1.22 + 0.34 * b, m.p[2] + 0.1], e: 0.38, et: [1 + 0.13 * s - 0.05 * b, 1 - 0.17 * s + 0.08 * b, 1 + 0.08 * s], r: [-0.16 + 0.1 * h(T, 4.6), 0.02 - 0.12 * Math.cos(q), 0.1 * Math.sin(q)], joie: 0.32, regard: [-0.4, 0.3], bouche: { l: 0.18, c: 1, o: 0.75, lev: 0, tr: 0 }, joues: 1 });
  }
  if (p === "s3p2" || p === "s4p1") {
    const f = k01(T, e.fige, e.fige + 0.07), le = k01(T, e.levre, e.levre + 0.7), gr = k01(T, e.gris - 0.3, e.gris + 0.8), ca = 0.13 * Math.abs(h(T, 7)) * (1 - k01(T, e.ptit, e.fige)), so = p === "s4p1" ? 0.35 * Math.max(0, h(T, 13)) * le : 0, x = p === "s4p1" ? 1 : 0;
    const c1: V3 = [0.6, 1.36 - ca * 0.18 + fl * (1 - f), 0.66];
    return N({ c: c1, e: 0.42, et: [1 + 0.1 * ca, 1 - 0.5 * ca + 0.06 * sursaut(T, e.fige, 24, 0.12), 1 + 0.06 * ca], r: [mel(-0.45 + 0.1 * h(T, 3) * (1 - f), x ? 0.0 : -0.1, x || f), mel(-0.15, 0.02, x), 0.07 * h(T, 3) * (1 - f)], teinte: 0.05 * x + 0.95 * gr, yeux: f > 0.5 ? mel(1, 1.05, f) : cl, joie: 0.45 * (1 - f), regard: [mel(-0.5, 0, x || f), mel(0.35, 0, f)], pup: mel(1, 0.62, f) + 0.55 * le, sour: [0.9 * le, 0.5 * f + 0.1 * le], bouche: f < 0.5 ? { l: 0.17, c: 1, o: 0.6, lev: 0, tr: 0 } : { l: mel(0.09, 0.175, le), c: mel(0.05, -1, le), o: 0.06 * le, lev: le, tr: le }, fronce: k01(T, e.levre + 0.25, e.levre + 0.9), mouille: 0.6 * k01(T, e.levre + 0.4, e.levre + 1.6), joues: 1, remue: 0.12 * le + so * 0.3 });
  }
  if (p === "s5p1") return N({ c: [LINA5[0] + 0.62, 1.22 + fl, 1.34], e: 0.33 * (1 + 0.02 * h(T, 13)), r: [-0.2, -0.08, 0.05 * h(T, 3)], teinte: 1.0, yeux: 1.03, regard: [-0.45, 0.35], pup: 1.15, sour: [1, 0.5], bouche: { l: 0.17, c: -1, o: 0.08, lev: 1, tr: 1 }, fronce: 1, mouille: 0.65, larme: 0.6, remue: 0.25 });
  const gros = 1.72;
  if (p === "s5p2") { // il gonfle, par à-coups, tout fier… puis comprend qu'il ne peut plus rien retenir
    const u = T - e.enorme, k = borne(0.5 * k01(T, e.enorme - 0.05, e.enorme + 0.22) + 0.3 * k01(T, e.enorme + 0.24, e.enorme + 0.5) + 0.2 * k01(T, e.enorme + 0.52, e.enorme + 0.85)) + 0.05 * sursaut(T, e.enorme + 0.85, 11, 0.25), va = k01(T, e.vacille, e.vacille + 0.45), x = mel(0.42, gros, k), t = 1 - k;
    return N({ c: [mel(-0.75, -0.5, k), mel(1.85, 3.85, k) + 0.04 * h(T, 2.2), mel(0.2, -1.5, k)], e: x, et: [1 + 0.05 * h(T, 9) * t + 0.03, 1 + 0.04 * h(T, 8, 1), 1], r: [0.12 * h(T, 1.1), mel(-0.05, 0.3, k), 0.05 * h(T, 1.6)], teinte: mel(mel(0.8, 0.15, k01(T, e.enorme, e.enorme + 0.4)), 1.55, va), yeux: 1.03, joie: 0.3 * (1 - va) * k01(T, e.enorme, e.enorme + 0.2), regard: [0.35, -0.55], pup: mel(1, 1.12, va), sour: [mel(-0.1, 1, va), 0.5], bouche: va < 0.4 ? { l: 0.2, c: 1, o: 0.5 * (1 - va) * borne(u * 4), lev: 0, tr: 0 } : { l: 0.2, c: -1, o: 0.1, lev: k01(va, 0.4, 1), tr: 1 }, fronce: va, mouille: 0.75 * va, joues: 1, remue: 0.12 + 0.35 * va });
  }
  if (p === "s6p1") { // immense, bleu orage : il retient… puis tout lâche
    const u = T - e.deluge, r = k01(T, e.deluge - 0.03, e.deluge + 0.12), se = fen(T, e.deluge - 0.4, e.deluge - 0.06, e.deluge - 0.03, e.deluge + 0.06), vide = borne(Math.max(0, u) / 2.4), pl = 0.05 * h(T, 17) * r * (1 - vide);
    return N({ c: [-0.45 + 0.02 * h(T, 40) * se, 3.85 + 0.1 * se + 0.55 * k01(T, e.deluge, e.deluge + 0.3) + 0.35 * vide, -1.5], e: gros * (1 + 0.03 * h(T, 26) * (1 - r)) * mel(1, 0.8, vide), et: [1 + 0.06 * se + pl, 1 - 0.1 * se - pl, 1], r: [0.05, 0.3 - 0.1 * r, 0.03 * h(T, 23) * (1 - r)], teinte: mel(1.75, 2, r) - 0.3 * vide, yeux: mel(1.03, 0.1, r), regard: [0.1, -0.35], pup: 1.2, sour: [1.1, 0.4 + 0.5 * r], bouche: { l: mel(0.2, 0.27, r), c: -1, o: mel(0.1, 1.05, r), lev: 1, tr: 1 }, fronce: 1, mouille: 0.95, larme: mel(k01(T, e.c("s6p1") - 0.2, e.deluge) * 1.25, 1.1, r), joues: 1, remue: mel(0.5, 0.8, r) });
  }
  const L = lina(c), un = p === "s7p1";
  if (un) { const f = h(T, 3.4), j = joue(L, 1); return N({ c: [j.p[0] + 0.23 - 0.02 * Math.abs(f), 1.84 + 0.05 * f, LINA5[2] + 0.38], e: 0.29, et: [1, 1 + 0.04 * f, 1], r: [-0.34, -0.05, 0.16 + 0.1 * f], teinte: 0, yeux: 0.95, joie: 0.42, regard: [-0.5, 0.3], bouche: { l: 0.14, c: 1, o: 0.15, lev: 0, tr: 0 }, mouille: 0.15, joues: 1.15, appuis: [j] }); }
  const a = fen(T, e.atchoum - 0.5, e.atchoum - 0.12, e.atchoum - 0.02, e.atchoum + 0.05), b = fen(T, e.atchoum, e.atchoum + 0.05, e.atchoum + 0.1, e.atchoum + 0.4), z = sursaut(T, e.atchoum + 0.05, 15, 0.22);
  return N({ c: [LINA5[0] + 0.01, 1.14 + 0.012 * h(T, 2.2) + 0.04 * a - 0.04 * b, 1.36 + 0.06 * b], e: 0.33 * (1 + 0.12 * a - 0.1 * b), et: [1 - 0.06 * a + 0.14 * z, 1 + 0.1 * a - 0.14 * z, 1], r: [0.03 * h(T, 1.3), -0.02 - 0.3 * a + 0.25 * b, 0.04 * h(T, 1.7)], teinte: 0.02, yeux: b > 0.3 || a > 0.75 ? 0.12 : cligne(T, 8.4) ? 0.1 : 1.02, joie: 0.12, regard: [0, 0.02], pup: 1.12, sour: [0.35 + 0.5 * a, 0.35], bouche: a > 0.2 ? { l: 0.1, c: -0.3, o: 0.5 * a, lev: 0.2, tr: 0.5 } : b > 0.2 ? { l: 0.13, c: -0.2, o: 0.9, lev: 0.2, tr: 0 } : { l: 0.14, c: 0.85, o: 0.0, lev: 0, tr: 0 }, mouille: 0.22, joues: 1.1 });
}
/** Le nuage est un héros : le contrôle de cadrage le garde entier dans l'image. */
export const sujets = (d: Donnees, T: number) => [{ id: "nuage", boites: boitesNuage(nuageA(d, T)) }];
/** La laisse : du collier à la main (corde souple), 24 points. */
export function laisseA(d: Donnees, T: number): V3[] {
  const e = E(d), p = H.seg(d, T) as Plan, N = nuageA(d, T), V = visage(N), K = collier(N, V), i0 = p === "s5p2" || p === "s6p1" || p === "s7p1" ? 5 : 43, a: V3 = [0, 1, 2].map((q) => K.P[i0][q] + 0.035 * N.e * K.N[i0][q]) as V3, /* accrochée sur le côté du collier : elle ne barre pas l'étiquette */ A = acteurs(d, T), L = A.find((x) => x.id === "lina")!, R = A.find((x) => x.id === "loueur")!;
  const mL = main(L.sq, p === "s7p2" || p === "s1p2" ? "d" : "g"), mR = main(R.sq, p === "s2p1" ? "g" : "d"), k = p === "s2p1" ? 0 : p === "s2p2" ? k01(T, e.laisse - 0.12, e.laisse) : 1, b: V3 = [mel(mR[0], mL[0], k), mel(mR[1], mL[1], k) + 0.02, mel(mR[2], mL[2], k) + 0.06];
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), creux = p === "s1p1" ? 0.05 : p === "s5p2" || p === "s6p1" ? 0.1 : borne(0.32 - 0.1 * dist, 0.08, 0.3), P: V3[] = [], n = 24;
  for (let i = 0; i <= n; i++) { const u = i / n, s = 4 * u * (1 - u) * creux; P.push([mel(a[0], b[0], u) + 0.02 * h(T, 3, u * 5) * s, mel(a[1], b[1], u) - s, mel(a[2], b[2], u) + (p[1] === "1" || p[1] === "7" ? 0.12 * 4 * u * (1 - u) : 0)]); }
  P.push([b[0], b[1] - 0.12, b[2] + 0.02], [b[0] + 0.02, b[1] - 0.24 + 0.01 * h(T, 4), b[2] + 0.03]); return P;
}
void lisse; void melAngle; void mixP;
