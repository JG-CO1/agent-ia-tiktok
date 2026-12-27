/**
 * LE DERNIER PRÉNOM — ÉPISODE 1, L'OUVERTURE (17,2 s, docs/DERNIER-PRENOM-SCENARIO.md §5). PUR, en secondes depuis le début de l'épisode.
 *  0 → 6,1   la règle du monde, en action : un combat de rue, un prénom arraché, une ombre qui rétrécit
 *  6,1 → 12  Maël et Elma devant le mur : sa grande ombre à lui, l'oiseau d'Elma, puis *ting*
 *  12 → 17,2 Monsieur Minuit, sa file grise, rien au sol ; il attire le prénom d'Elma, et Elma avec
 */
import { liste, type ListeO } from "../atelier/dessin";
import { bavarde } from "../atelier/temps";
import type { Eclairage } from "../atelier/Scene";
import type { LieuAtelier } from "../atelier/longue";
import type { ActeurM } from "../atelier/persos";
import { cy } from "../atelier/dessin";
import { PI, alea, borne, k01, mel, pt, type Pose, type V3 } from "../fleurs/poses";
import { Q, add, anneau, av, choc, entre, etoile, joue, rayons, sub, tourne, trainee, type Cle } from "../niveau99/combat";
import { ou } from "../niveau99/persos";
import { M0, PE, w } from "./combat1";
import { eclabousse, matiere as rue } from "./combat1-decor";
import { BLEU_PRENOM, ORANGE_PRENOM, etincelles, lueur, prenom, type Cam3 } from "./neon";
import { ombre } from "./ombre";
import { ECH, FACE, perso, surTete } from "./persos";
import { rueFixe } from "./rue";
import { chemin, citoyen, eclaire, gens, oiseau, ombreMur, silhouetteDe, socle, sommet } from "./scene";
import { tr } from "../fleurs/poses";

const EST = PI / 2, OUEST = -PI / 2, EM = ECH.mael, EE = ECH.elma, EN = ECH.minuit;
/** Les instants ; v1… : le début des répliques. */
export const D = { v1: 0.12, hit: 0.34, genoux: 1.42, r2: 1.95, prend: 2.42, tire: 2.78, r3: 3.3, petite: 4.2, fort: 5.5, o1: 6.1, v2: 6.72, o2: 8.3, v3: 8.62, o3: 10.45, ting: 10.95, o4: 12.05, v4: 13.05, o5: 14.95, tire2: 15.5, fin: 17.2 };
type A2 = [number, number, number?]; const pds = (p: V3, ry: number, e: number, g: A2, d: A2, tg = 0, td = 0) => ({ g: w(p, ry, e, ...g), d: w(p, ry, e, ...d), tg, td });
const G2: Pose["jg"] = [0.06, 0.08, 1.95], KO = Q({ y: -0.47, torse: 0.35, tete: [0.35, 0, 0], jg: G2, jd: G2, bg: [0.1, 0.12, -0.2], bd: [0.1, 0.12, -0.2] });

// ------------------------------------------------------------------ 1. La règle : HUGO bat TOM
const EH = 1.1, XH = 21.1, ZH = -1, GARDE = Q({ y: -0.12, torse: 0.18, bg: [-1.35, 0.15, -1.25], bd: [-0.8, 0.35, -1.75] }), FRAPPE = Q({ y: -0.18, torse: 0.36, tete: [-0.2, 0, 0], bg: [0.55, 0.3, -1.5], bd: [-1.5, 0.02, -0.05] });
const KH: Cle[] = (() => { const a: V3 = [XH - 0.35, 0, ZH], b: V3 = [XH, 0, ZH], c: V3 = [XH + 0.95, 0, ZH - 0.05], m: V3 = [XH + 1.46, 1.8, ZH]; return [
  { t: -0.2, p: a, ry: EST - 0.5, q: Q({ y: -0.2, torse: 0.05, bg: [-1.1, 0.25, -1.2], bd: [1.0, 0.5, -1.9] }), pieds: pds(b, EST, EH, [0.3, 0.5], [-0.32, -0.7], 0, 0.5) }, { t: D.hit, p: b, ry: EST + 0.1, q: FRAPPE, e: "part", mains: { d: m }, pieds: pds(b, EST, EH, [0.3, 0.6], [-0.32, -0.75], 0, 0.6) },
  { t: D.hit + 0.12, p: b, ry: EST + 0.1, q: FRAPPE, mains: { d: add(m, [0.1, 0, 0]) }, pieds: pds(b, EST, EH, [0.3, 0.6], [-0.32, -0.75], 0, 0.6) }, { t: 0.95, p: b, ry: EST, q: GARDE, pieds: pds(b, EST, EH, [0.3, 0.45], [-0.32, -0.45], 0, 0.2) },
  { t: 1.75, p: c, ry: EST, q: Q({ torse: 0.06, tete: [0.2, 0, 0], bg: [0.1, 0.2, -0.4], bd: [0.1, 0.2, -0.4] }), arc: 0.05, pieds: pds(c, EST, EH, [0.28, 0.1], [-0.28, -0.25]) }, { t: D.prend, p: c, ry: EST, q: Q({ torse: 0.12, tete: [-0.1, 0, 0], bg: [0.1, 0.25, -0.5], bd: [-2.0, 0.1, -0.2] }), pieds: pds(c, EST, EH, [0.28, 0.1], [-0.28, -0.25]), mains: { d: [XH + 1.9, 2.7, ZH] } },
  { t: D.tire, p: c, ry: EST, q: Q({ torse: 0.14, tete: [-0.1, 0, 0], bg: [0.1, 0.25, -0.5], bd: [-2.0, 0.1, -0.2] }), pieds: pds(c, EST, EH, [0.28, 0.1], [-0.28, -0.25]), mains: { d: [XH + 1.9, 2.7, ZH] } }, { t: 3.2, p: c, ry: EST - 0.7, q: Q({ torse: -0.08, tete: [-0.2, 0, 0], bg: [0.1, 0.25, -0.5], bd: [-1.9, 0.35, -1.6] }), pieds: pds(c, EST - 0.4, EH, [0.28, 0.1], [-0.28, -0.25]), e: "part" },
  { t: 4.0, p: c, ry: -0.35, q: Q({ torse: -0.05, tete: [0.1, 0, 0], bg: [0.1, 0.25, -0.5], bd: [-1.5, 0.3, -1.9] }), pieds: pds(c, -0.35, EH, [0.34, 0.1], [-0.34, -0.1]) }, { t: 5.15, p: c, ry: -0.35, q: Q({ torse: 0.02, tete: [0.3, 0, 0], bg: [-1.1, 0.75, -1.4], bd: [-1.1, 0.75, -1.4] }), pieds: pds(c, -0.35, EH, [0.36, 0.1], [-0.36, -0.1]) },
  { t: D.fort, p: c, ry: -0.35, q: Q({ y: -0.16, torse: 0.22, tete: [-0.1, 0, 0], bg: [-1.05, -0.12, -1.35], bd: [-1.05, -0.12, -1.35] }), pieds: pds(c, -0.35, EH, [0.42, 0.1], [-0.42, -0.1]), e: "part" }, { t: 6.4, p: c, ry: -0.35, q: Q({ y: -0.1, torse: 0.1, tete: [-0.05, 0, 0], bg: [-1.05, -0.12, -1.35], bd: [-1.05, -0.12, -1.35] }), pieds: pds(c, -0.35, EH, [0.42, 0.1], [-0.42, -0.1]) }]; })();
const PT0: V3 = [XH + 1.82, 0, ZH], PT1: V3 = [XH + 2.4, 0, ZH];
const KT: Cle[] = [{ t: -0.2, p: PT0, ry: OUEST, q: GARDE, pieds: pds(PT0, OUEST, 1, [0.3, 0.4], [-0.32, -0.5], 0, 0.3) }, { t: D.hit, p: PT0, ry: OUEST, q: { ...GARDE, bg: [-0.9, 0.3, -1.2] }, pieds: pds(PT0, OUEST, 1, [0.3, 0.4], [-0.32, -0.5], 0, 0.3) }, { t: D.hit + 0.16, p: add(PT0, [0.3, 0, 0]), ry: OUEST - 0.5, q: Q({ y: -0.1, torse: -0.45, tete: [-0.6, -0.5, 0], bg: [-0.9, 0.9, -0.4], bd: [-0.5, 1.0, -0.5] }), e: "sec", pieds: pds(PT0, OUEST, 1, [0.3, 0.4], [-0.32, -0.7], -0.3, 0.5) },
  { t: 0.95, p: PT1, ry: OUEST - 0.15, q: Q({ y: -0.2, torse: 0.1, tete: [0.3, 0.2, 0], bg: [-0.3, 0.5, -0.4], bd: [-0.2, 0.4, -0.4], jg: [-0.2, 0.1, 0.7], jd: [0, 0.1, 0.8] }), arc: 0.08 }, { t: D.genoux, p: PT1, ry: OUEST + 0.55, q: KO, e: "lin" }, { t: 2.5, p: PT1, ry: OUEST + 0.55, q: { ...KO, torse: 0.2, tete: [-0.35, 0, 0] } }, { t: D.tire, p: PT1, ry: OUEST + 0.55, q: { ...KO, torse: 0.02, tete: [-0.6, 0, 0], bg: [-0.6, 0.5, -0.5], bd: [-0.6, 0.5, -0.5] }, e: "part" }, { t: 3.5, p: PT1, ry: OUEST + 0.55, q: { ...KO, torse: 0.5, tete: [0.6, 0, 0] } }, { t: 7, p: PT1, ry: OUEST + 0.55, q: { ...KO, torse: 0.5, tete: [0.6, 0, 0] } }];
const hugo = (T: number): ActeurM => { const e = joue(T, KH, EH); return citoyen("hugo", 6, e.p, e.ry, e.pose, T < 0.9 ? FACE.force : T < D.r3 ? FACE.dedain : FACE.ruse, 0, { ech: EH }); };
const tom = (T: number): ActeurM => { const e = joue(T, KT, 1); return citoyen("tom", 3, e.p, e.ry, e.pose, T < D.hit ? FACE.decide : T < 2.3 ? FACE.sonne : T < 3.1 ? FACE.peur : FACE.vide, k01(T, D.tire, 3.25)); };

// ------------------------------------------------------------------ 2. Devant le mur : Maël et Elma
export const PM: V3 = [-15.5, 0, -6.3], PEL: V3 = [-13.2, 0, -6.0], MUR = -9.45;
const P0 = pds(PM, 0.35, EM, [0.34, 0.25], [-0.36, -0.25], 0, 0.15), DIRECT = (s: 1 | -1): Pose => { const f: Pose["bg"] = [-1.55, 0.02, -0.05], r: Pose["bg"] = [-1.0, 0.3, -1.9]; return Q({ y: -0.14, torse: 0.2, tete: [-0.1, 0, 0], bg: s > 0 ? r : f, bd: s > 0 ? f : r }); };
const FIER = Q({ y: 0, torse: -0.14, tete: [-0.12, 0.25, 0], bg: [-1.15, 1.2, -2.0], bd: [-1.15, 1.2, -2.0] }), POUCE = Q({ y: -0.02, torse: -0.08, tete: [-0.05, 0.55, 0], bg: [0.15, 0.3, -0.9], bd: [-0.5, 1.1, -2.2] }), BAS = Q({ torse: 0.1, tete: [0.2, 0.4, 0], bg: [0.05, 0.16, -0.25], bd: [0.05, 0.16, -0.25] });
const KM2: Cle[] = [{ t: 5.9, p: PM, ry: 0.9, q: DIRECT(-1), pieds: P0 }, { t: 6.16, p: PM, ry: 0.1, q: DIRECT(1), pieds: P0, e: "part" }, { t: 6.38, p: PM, ry: 0.8, q: DIRECT(-1), pieds: P0, e: "part" }, { t: 6.6, p: PM, ry: -0.1, q: DIRECT(1), pieds: P0, e: "part" }, { t: 6.95, p: PM, ry: 0.45, q: FIER, pieds: P0, e: "arrive" }, { t: 7.5, p: PM, ry: 0.45, q: FIER, pieds: P0 }, { t: 7.8, p: PM, ry: 0.55, q: POUCE, pieds: P0, e: "arrive" }, { t: 9.1, p: PM, ry: 0.55, q: POUCE, pieds: P0 }, { t: 9.6, p: PM, ry: 0.55, q: BAS, pieds: P0 }, { t: D.ting + 0.15, p: PM, ry: 0.55, q: BAS, pieds: P0 }, { t: D.ting + 0.5, p: PM, ry: 0.75, q: { ...BAS, y: -0.06, tete: [0, 0.95, 0], bg: [0.0, 0.25, -0.8], bd: [0.0, 0.25, -0.8] }, pieds: P0, e: "part" }, { t: 13, p: PM, ry: 0.75, q: { ...BAS, y: -0.06, tete: [0, 0.95, 0], bg: [0.0, 0.25, -0.8], bd: [0.0, 0.25, -0.8] }, pieds: P0 }];
const mael1 = (T: number): ActeurM => { const e = joue(T, KM2, EM); return perso("mael", e.p, e.ry, e.pose, T < 6.75 ? FACE.force : T < 9.1 ? FACE.rit : T < D.ting + 0.1 ? FACE.etonne : FACE.decide, { braises: 0, ouv: bavarde(T, D.v2, D.v2 + 1.2), habit: { vent: [-0.3, 0, 0.12] } }); };
const mainsE = (p: V3, ry: number): { g: V3; d: V3; c: V3 } => { const c = w(p, ry, EE, 0, 0.78, 1.62); return { c, g: w(p, ry, EE, 0.1, 0.74, 1.56), d: w(p, ry, EE, -0.1, 0.74, 1.56) }; };
const elma1 = (T: number): ActeurM => { const ry = T < D.ting + 0.1 ? -0.25 : mel(-0.25, 0.85, k01(T, D.ting + 0.1, D.ting + 0.45)), h = mainsE(PEL, ry), P = pds(PEL, ry, EE, [0.26, 0.08], [-0.26, -0.05]), tete: Pose["tete"] = T < D.o2 ? [-0.12, -0.55, 0.06] : T < 9.5 ? [-0.1, mel(-0.55, 0.25, k01(T, 8.4, 8.7)), 0.1] : T < D.ting ? [-0.25, -0.75, 0] : [-0.05, 0.7, 0], e = joue(T, [{ t: 0, p: PEL, ry, q: Q({ torse: 0.02, tete, bg: [-1, 0.1, -1], bd: [-1, 0.1, -1] }), pieds: P, mains: { g: h.g, d: h.d } }], EE); return perso("elma", e.p, e.ry, e.pose, T < 8.5 ? FACE.sourit : T < 9.9 ? FACE.dedain : T < D.ting + 0.1 ? FACE.doux : FACE.etonne, { ouv: bavarde(T, D.v3, D.v3 + 1.3, 2) }); };

// ------------------------------------------------------------------ 3. Monsieur Minuit
const FILE = Array.from({ length: 10 }, (_, n) => chemin([[15, n % 2 ? 3.6 : 5.0], [2 + 1.2 * n, n % 2 ? 3.6 : 5.0]], 10.4, 2.6, n, 0)), RANG = (n: number): V3 => [-3.5 + 1.75 * n, 0, 7.4 + 0.5 * (n % 2)];
export const RY_E = Math.atan2(PE[0] - M0[0], PE[2] - M0[2]);
const DEB = Q({ torse: 0.02, tete: [0.06, 0, 0], bg: [0.06, 0.18, -0.22], bd: [0.06, 0.18, -0.22] });
const KN2: Cle[] = [{ t: 11.6, p: [12.6, 0, -1], ry: OUEST, q: DEB }, { t: 14.6, p: [3.4, 0, -1], ry: OUEST, q: DEB, e: "lin" }, { t: 15.0, p: M0, ry: RY_E, q: { ...DEB, tete: [0.3, 0, 0] } }, { t: 15.6, p: M0, ry: RY_E, q: Q({ torse: 0.1, tete: [0.3, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-1.02, 0.1, -0.2] }), e: "arrive" }, { t: 18, p: M0, ry: RY_E, q: Q({ torse: 0.16, tete: [0.34, 0, 0], bg: [0.06, 0.18, -0.22], bd: [-1.1, 0.1, -0.1] }) }];
const minuit1 = (T: number): ActeurM => { const e = joue(T, KN2, EN); return perso("minuit", e.p, e.ry, e.pose, FACE.froid, { chapeau: true, habit: { vent: T < 14.7 ? [0.5, 0.05, 0.1] : [0.2, 0.05, 0.1] }, tinte: k01(T, 14.62, 14.66) * (1 - k01(T, 14.9, 15.1)) }); };
/** Elma tirée par son propre prénom : elle freine des deux bottes. */
export const elma2 = (T: number): ActeurM => { const k = av(T, D.tire2, D.fin + 0.05, "part"), x = mel(-5.6, PE[0], k), p: V3 = [x, 0, PE[2]], ry = 0.95, tir = k01(T, D.tire2, D.tire2 + 0.25), v = tir * (0.7 + 0.1 * Math.sin(T * 21)), h = mainsE(p, ry), q = Q({ y: -0.12 * v, torse: mel(0.02, -0.42, v), tete: [mel(-0.05, 0.3, v), 0, 0.12 * Math.sin(T * 13) * tir], bg: [mel(-1, -1.9, v), 0.35 * v, -0.5], bd: [mel(-1, -2.2, v), 0.35 * v, -0.4] }), P = pds(p, ry, EE, [0.28, 0.1 + 0.42 * v], [-0.28, 0.3 * v], -0.4 * v, -0.3 * v), e = joue(T, [{ t: 0, p: add(p, [-0.18 * v, 0, -0.1 * v]), ry, q, pieds: P, mains: tir < 0.05 ? { g: h.g, d: h.d } : undefined }], EE); return perso("elma", e.p, e.ry, e.pose, T < D.tire2 ? FACE.etonne : FACE.peur, { ouv: T > D.tire2 + 0.2 ? 2 : 0 }); };

export const presents = (T: number): ActeurM[] => T < D.o1 ? [hugo(T), tom(T)] : T < D.o4 ? [mael1(T), elma1(T)] : T < D.o5 ? [minuit1(T), ...gens(T, FILE)] : [minuit1(T), elma2(T), ...Array.from({ length: 9 }, (_, n) => citoyen(`gris${n}`, n * 5 + 1, RANG(n), PI + 0.12 * (n - 4), Q({ torse: 0.06, tete: [0.24, 0, 0], bg: [0.04, 0.12, -0.1], bd: [0.04, 0.12, -0.1] }), FACE.vide, 1, { figurant: true, ech: 0.92 + 0.14 * alea(n * 7 + 3) }))];

// ------------------------------------------------------------------ Le dessin
export const NOMT = "TOM";
export function effets(T: number, cam: Cam3): ListeO {
  const L = liste(), P = presents(T); socle(L, P, T, cam, { pluie: T >= D.o1 && T < D.o4 ? 0.8 : 1 });
  if (T < D.o1) {
    const [h, t] = P, k = av(T, D.tire, 3.22, "part"), hd = ou(h, "mainD"), sm = add(sommet(t), [0, 0.35, 0]);
    prenom(L, h, "HUGO", T, cam, { c: BLEU_PRENOM, dx: -0.75 * (1 - k01(T, 3.0, 3.6)), k: T >= D.r2 && T < D.r3 ? 0 : 1 }); if (T < D.prend) prenom(L, t, "TOM", T, cam, { c: BLEU_PRENOM, dx: 0.45 * (1 - k01(T, 1.6, 1.95)), etat: (i) => ({ k: T > D.hit && T < D.hit + 0.5 ? (alea(Math.floor(T * 20) + i) > 0.4 ? 1 : 0.2) : 1 }) });
    else if (k < 1) { const p = entre(add(sm, [0, 0.0, 0]), hd, k); prenom(L, p, "TOM", T, cam, { c: BLEU_PRENOM, taille: mel(0.42, 0.13, k), fixe: true, pen: 0.35 * Math.sin(T * 40) * (1 - k) - 0.6 * k, halo: 0.9 }); }
    if (T > D.prend) { lueur(L, hd, cam.pos, 1.1 + 0.8 * k01(T, D.tire, D.tire + 0.1), 0.75 * (1 - k01(T, 3.5, 4.2)), "#58B4FF"); etincelles(L, hd, T, D.tire, "#BFE0FF", 26, 1.8); }
    const m = mel(6, 2.6, av(T, D.petite, D.petite + 0.42, "part")); ombre(L, h, T, m, { c: BLEU_PRENOM }); ombre(L, t, T, 7, { c: T < D.tire ? BLEU_PRENOM : "#6A7088" });
    for (const [t0, p, r, c] of [[D.hit, [XH + 1.3, 1.8, ZH], 1.2, "#FFFFFF"], [D.fort, add(ou(h, "torse"), [-0.3, 0, 0.8]), 1.0, "#9AD0FF"]] as Array<[number, V3, number, string]>) { const v = T - t0; if (v < 0 || v > 0.6) continue; if (v < 0.1) rayons(L, cam, p, { n: 26, g: Math.round(t0 * 30), r: 0.16, l: 0.55, e: 0.014, c: "#FFFFFF", lum: 1.3 }); lueur(L, p, cam.pos, 1.7 * r, Math.exp(-v * 9), c); anneau(L, p, sub(cam.pos, p), v, { r: 1.7 * r, d: 0.42, e: 0.08, c }); etincelles(L, p, T, t0, "#BFE0FF", 20, 2.2); }
    eclabousse(L, [PT1[0], 0, ZH], T - D.genoux, 20, 3.4, 81); const u = T - D.petite; if (u > 0 && u < 0.5) anneau(L, [h.p[0], 0.05, h.p[2]], [0, 1, 0], u, { r: 2.6, d: 0.45, e: 0.07, c: "#58B4FF" }); return L;
  }
  if (T < D.o4) {
    const [m, e] = P, c = mainsE(PEL, e.ry).c, bat = T < D.ting ? 1 : 1 - k01(T, D.ting, D.ting + 0.25), g = T > D.ting ? (alea(Math.floor((T - D.ting) * 18)) > 0.45 * k01(T, D.ting, D.ting + 0.8) ? 1 : 0.25) : 1; prenom(L, m, "MAËL", T, cam, { c: ORANGE_PRENOM, dy: surTete("mael") }); prenom(L, e, "ELMA", T, cam, { c: BLEU_PRENOM }); oiseau(L, c, e.ry, EE, T, 0, bat);
    if (g > 0.5) { ombreMur(L, silhouetteDe(m, T), [PM[0], 0], [PM[0] + 0.9, 0.1], 2.55, MUR, ORANGE_PRENOM); const G = liste(); oiseau(G, c, 0, EE, T, 0, bat, "#000000"); ombreMur(L, G, [c[0], c[1]], [PEL[0] + 2.3 + 0.25 * Math.sin(T * 1.3), 4.1 + 0.3 * Math.sin(T * 2.1)], 4.2, MUR + 0.05, BLEU_PRENOM, 0.03); } ombre(L, m, T, 9, { c: ORANGE_PRENOM, dir: [0.2, 0, -1] }); ombre(L, e, T, 1.6, { c: BLEU_PRENOM, dir: [0.2, 0, -1] }); return L;
  }
  cy(L, [M0[0], 0.006, M0[2]], [5.2, 0.008, 3.8], "#4A5FD0", "beton", undefined, null, undefined, false); // la lumière au sol : rien dedans, jamais
  for (const a of P) if (a.id.startsWith("gris")) ombre(L, a, T, 2.4, { c: "#6A7088" });
  if (T >= D.o5) { const e = P[1], n = P[0], hd = ou(n, "mainD"), s = k01(T, D.tire2 - 0.15, D.tire2 + 0.35), a = add(sommet(e), [0, 0.3, 0]), v = sub(hd, a), q = 0.5; ombre(L, e, T, 1.6, { c: BLEU_PRENOM }); prenom(L, e, "ELMA", T, cam, { c: BLEU_PRENOM, halo: 0.5 + 0.5 * s, etat: (i) => ({ k: 1 - s * 0.3 * alea(Math.floor(T * 18) * 3 + i), d: [-s * (0.35 * (3 - i) + 0.3) + 0.05 * s * Math.sin(T * 50 + i), s * 0.12 * (3 - i), 0], r: [0, 0, s * 0.12 * Math.sin(T * 38 + i * 2)] }) });
    if (s > 0.05) { lueur(L, hd, cam.pos, 1.3 * s, 0.7 * s, "#9A5CFF"); for (let i = 0; i < 26; i++) { const u = (T * 1.6 + alea(i * 3)) % 1, p = add(add(a, v, 0.1 + 0.88 * u * u), [q * (alea(i * 5) - 0.5) * (1 - u), q * (alea(i * 7) - 0.5) * (1 - u), q * (alea(i * 9) - 0.5) * (1 - u)]); L.s.push({ m: tr(null, p, undefined, 0.055 * s * (1 - 0.5 * u)), c: i % 3 ? "#8FCBFF" : "#C9A8FF", k: "lum", lum: 1.6, nom: false } as never); } for (const f of [e.sq.piedG, e.sq.piedD]) eclabousse(L, pt(f!, [0, -0.1, 0.3]), ((T * 2.4) % 1) * 0.5, 7, 1.7, Math.floor(T * 2.4) * 31); } }
  return L;
}
export function matiere(T: number): ListeO { const L = liste(), F = rue(0); for (const k of ["b", "c", "s"] as const) L[k].push(...F[k]); if (T < D.o1 && T > D.fort) etoile(L, tr(null, [XH + 1.15, 0.016, ZH], [-PI / 2, 0, 0]), 1.3, borne((T - D.fort) / 0.07), 77, { n: 9, e: 0.06 }); return L; }
export function tremble(T: number): V3 { let r: V3 = [0, 0, 0]; for (const [t, a, d] of [[D.hit, 0.3, 0.3], [D.genoux, 0.12, 0.2], [D.tire, 0.12, 0.2], [D.petite, 0.12, 0.2], [D.fort, 0.3, 0.35], [6.16, 0.05, 0.1], [6.38, 0.05, 0.1], [6.6, 0.07, 0.12]] as const) r = add(r, choc(T, t, a, d)); return r; }
export function lumieres(T: number): Eclairage { if (T < D.o1) return eclaire(XH + 1, 0, 1, T > D.prend && T < 3.6 ? [{ p: [XH + 1.8, 2.6, 0.8], c: "#58B4FF", i: 30, dd: 9 }] : []); if (T < D.o4) { const g = T > D.ting ? 1 - 0.55 * k01(T, D.ting, D.ting + 0.9) : 1; return eclaire(-14.4, -1.4, g, [{ p: [-14.4, 3.2, 1.5], c: "#FFE2B8", i: 60 * g, dd: 16 }]); } return eclaire(T < D.o5 ? 3 : 0, 0, 0.72, [{ p: [M0[0], 6.0, -0.2], c: "#DCE6FF", i: 90, dd: 12 }, ...(T >= D.o5 ? [{ p: [1.6, 2.8, -8.6] as V3, c: "#FFF0DC", i: 70, dd: 14 }] : [])], 58); }
export const DEB0 = 300;
export const DEBUT1: LieuAtelier = { id: "ep1a", ou: () => "avant-casse", acteurs: (_d, T) => presents(T - DEB0), fixe: (r) => rueFixe(r), mobile: (_d, T) => matiere(T - DEB0), effets: (_d, T, cam) => effets(T - DEB0, cam), lumiere: (_d, T) => lumieres(T - DEB0) };
void tourne; void trainee;
