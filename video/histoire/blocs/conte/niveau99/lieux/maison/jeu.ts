/**
 * Lieu « maison » : les personnages. PUR. Chacun est une fonction de (d, T) ; `T` est déjà l'instant JOUÉ (voir `eclair` dans coupe.ts).
 * L'histoire se tient d'un bout à l'autre : pâtes → toc → sous la table → le manteau → quatre secondes → la main qui s'arrête → la porte ouverte sur la nuit.
 */
import { PI, borne, debout, fen, k01, lisse, mel, mixM, pt, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { bx, sp } from "../../../atelier/dessin";
import { assisSur, bond, flechit, mixP, plante, respire, saisir, suit, trajet, type Marche } from "../../../physique/mouvement";
import { F, FACE, apres, dit, m3, ou, perso, photo, plus3, tenu, type ActeurM, type Donnees, type Face } from "../../commun";
import { K, bouche, phase, type Phase } from "./coupe";
import { CACHE, CACHE_B, CH_ELIO, CH_NINO, COFFRE, DEDANS, ELIO_0, ELIO_1, GENOUX, LIT, MAIN_ARRET, PHOTO, POING, POING_BILLE, PRES, RY_GENOUX, RY_U, SEUIL, TABLE, U } from "./geo";
import { accroupi, auSol, cap, garde, leverSur, plie, raide, vise } from "./poses";
import { douxListe } from "../../doux";
import { D as D2, POIGNET, duel, enDuel, glisse, tientPoignet } from "./duel";
import { assise } from "./mesures";
import { trou } from "../../temps";
import { colElio, enPromesse, ninoPromesse } from "./promesse";

export const E = 1.02, N = 0.72, G = 1.75, FEM = 0.98;
void dit; void sp;
const RY_IN = cap(DEDANS, ELIO_0), RY_IN1 = cap(DEDANS, ELIO_1), RY_E0 = cap(ELIO_0, SEUIL), RY_E1 = cap(ELIO_1, DEDANS);
/** Tête de Nino caché (monde, à peu près) et point de l'impact, à un doigt du manteau. */
export const TETE_N: V3 = [TABLE.c[0] + 1.765 * U[0], 0.92, TABLE.c[2] + 1.765 * U[2]];
export const IMPACT: V3 = [mel(ELIO_1[0], DEDANS[0], 0.62), 2.2, mel(ELIO_1[2], DEDANS[2], 0.62)];
const tremble = (T: number, a: number): number => a * (0.6 * Math.sin(T * 23.1) + 0.4 * Math.sin(T * 37.3 + 1));

// ------------------------------------------------------------------ Le 99
export type Geant = { p: V3; ry: number; pose: Pose; face: Face; ouv: 0 | 1 | 2; dehors: boolean; enLair?: boolean };
/** Plié selon sa place : il ne se redresse qu'une fois la porte passée. */
const porteZ = (z: number): number => k01(z, -8.4, -7.5) * (1 - k01(z, -5.3, -3.7));
export function geant(d: Donnees, T: number, ph: Phase): Geant | null {
  if (ph === "pleure" && enPromesse(d, T)) return null; // il est loin
  const k = K(d), ouv = bouche(d, T, "n99");
  if (ph === "zero") return { p: SEUIL, ry: 0, pose: plante(SEUIL, 0, G, plie(raide(T), 1)), face: FACE.vide, ouv: 0, dehors: false };
  if (ph === "ouv") {
    const j = trajet([[SEUIL[0], SEUIL[2]], [DEDANS[0], DEDANS[2]]], k.ouv.entre, 0.85, { ry0: 0, ryFin: RY_IN }), f = 1 - k01(T, k.ouv.entre + 1.7, k.ouv.haut + 0.1), q = plie(raide(T), f), m = suit(j, T, G, () => 0, { haut: { torse: q.torse, tete: q.tete, bg: q.bg, bd: q.bd } });
    return { p: m.p, ry: m.ry, pose: m.pose, face: FACE.vide, ouv: 0, dehors: false };
  }
  if (ph === "manteau") {
    const a = k.manteau.entre, arr = k.manteau.echarpe + (k.F ? 1.0 : 1.35), j = trajet([[0, -8.5], [0, -6], [DEDANS[0], DEDANS[2]]], a, 5.0 / Math.max(1, arr - a - 0.35), { ry0: 0, ryFin: RY_IN1 }), m0 = suit(j, T, G), f = porteZ(m0.p[2]), pen = tenu(T, k.manteau.dit - 0.35, k.manteau.refuse, 0.7), q0 = plie(raide(T), f), q = { ...q0, torse: (q0.torse ?? 0) + 0.3 * pen };
    const m = suit(j, T, G, () => 0, { haut: { torse: q.torse, tete: q.tete, bg: q.bg, bd: q.bd } }), pose = { ...m.pose }; if (pen > 0.01) pose.tete = vise(m.p, m.ry, G, pose, [ELIO_0[0], 1.6, ELIO_0[2]], pen);
    return { p: m.p, ry: m.ry, pose, face: pen > 0.2 ? F("normal", "plat", "ferme", [0, 0.2]) : FACE.vide, ouv, dehors: m.p[2] < -6.4 };
  }
  if (ph === "quatre") {
    const q = k.quatre, prend = tenu(T, q.trois + 0.1, q.referme + 6, 0.9), P = DEDANS, ry = RY_IN1; let pose = plante(P, ry, G, { ...raide(T), torse: 0.05 - 0.025 * fen(T, q.frappe, q.frappe + 0.08, q.frappe + 0.2, q.frappe + 0.7) });
    pose = saisir(P, ry, G, pose, { g: MAIN_G }, prend); pose.tete = vise(P, ry, G, pose, T < q.sort ? [ELIO_1[0], 1.9, ELIO_1[2]] : T < q.debout + 0.3 ? MAIN_G : TETE_N, 0.85 * k01(T, q.un, q.un + 0.6)); const tp = tientPoignet(d, T); if (tp > 0) pose = { ...saisir(P, ry, G, pose, { d: plus3(POIGNET, [0.02, -0.1, 0]) }, tp), tete: pose.tete };
    return { p: P, ry, pose, face: T > q.sort && T < q.debout ? F("normal", "plat", "ferme", [0, 0.3]) : FACE.vide, ouv: 0, dehors: false };
  }
  if (ph === "pleure") {
    const q = k.pleure;
    if (T >= q.leve) { // il se relève, recule, se cogne au linteau, sort à reculons, et s'éloigne dans la rue sans quitter l'enfant des yeux
      const deb = k01(T, q.leve, q.leve + 0.75);
      if (T < q.part) return { p: m3(GENOUX, RELEVE, deb), ry: mel(RY_GENOUX, 1.0, deb), pose: releve(d, T, deb), face: FACE.pleure, ouv: 0, dehors: false };
      const { R, tc } = sortie(d), u = T - q.part, tb = q.part + R.t1 + STOP, Tb = R.t1 + 0.2 * (1 - k01(u, 0, 0.4)) - (u < tc ? u : u < tc + STOP + 0.05 ? tc + (0.05 * (u - tc)) / (STOP + 0.05) : u - STOP);
      if (T < tb) {
        const z = suit(R, Tb, G).p[2], cogne = q.part + tc, choc = Math.exp(-Math.max(0, T - cogne - 0.1) / 0.16) * k01(T, cogne - 0.02, cogne + 0.1), f = 0.12 + 0.88 * k01(T, cogne + 0.06, cogne + 0.42) * k01(z, -8.4, -7.6), q0 = plie(raide(T), f), P0 = releve(d, q.part, 1), dep = 1 - k01(T, q.part, q.part + 0.55), m = suit(R, Tb, G, (_x, z2) => 0.05 * Math.max(0, -8 - z2), { haut: { torse: mel((q0.torse ?? 0) + 0.16 * choc, P0.torse ?? 0, dep), tete: mixT([0, (q0.tete?.[1] ?? 0) + 0.35 * choc, 0], P0.tete ?? [0, 0, 0], dep), bg: mixM(mixM(q0.bg, [-0.9, -0.2, -1.6], 0.8), P0.bg, dep), bd: [-0.45, -0.08, -2.15] } });
        return { p: m.p, ry: m.ry, pose: m.pose, face: FACE.pleure, ouv: 0, dehors: z < -6.4 };
      }
      const A: V3 = [-0.4, 0.5, -18]; return { p: A, ry: 0, pose: plante(A, 0, G, { ...raide(T), torse: 0.2, bg: [-0.9, -0.2, -1.6], bd: [-0.7, -0.25, -1.9] }), face: FACE.pleure, ouv: 0, dehors: true };
    }
    const pose = solPose(d, T), mu = T > q.larme, tou = T > q.joue - 0.3;
    return { p: GENOUX, ry: RY_GENOUX, pose, face: tou ? F("normal", "inquiet", ouv ? "triste" : "ferme", T > q.regarde ? [0.3, 0.6] : [0, 0.2], [], 1) : mu ? F("normal", "triste", "ferme", [0, 0.1], [], 1) : T > q.vu ? F("normal", "plat", "ferme") : FACE.vide, ouv, dehors: false };
  }
  return null;
}
/** Il se relève (`deb` 0..1), le poing contre la poitrine, sans quitter l'enfant des yeux. */
function releve(d: Donnees, T: number, deb: number): Pose {
  const H = m3(GENOUX, RELEVE, deb), ry = mel(RY_GENOUX, 1.0, deb); let pose = auSol(H, ry, G, mixP(solPose(d, T), plante(H, ry, G, { ...raide(T), torse: 0.22 }), deb));
  pose = saisir(H, ry, G, pose, { g: poingContre(H, ry) }, deb); pose.bd = mixM(pose.bd, [-0.45, -0.08, -2.15], deb); pose.tete = vise(H, ry, G, pose, TETE_N, 0.8); return pose;
}
/** Son départ à reculons (trajet joué à l'envers), et l'instant (après `part`) où sa tête touche le linteau. */
const STOP = 0.42, sorties = new WeakMap<Donnees, { R: ReturnType<typeof trajet>; tc: number }>();
function sortie(d: Donnees): { R: ReturnType<typeof trajet>; tc: number } {
  const m = sorties.get(d); if (m) return m; const q = K(d).pleure, v = 3.1 / Math.max(0.6, q.dehors - q.part - 0.1), R = trajet([[-0.4, -18], [0, -8.6], [0, -5.8], [1.45, -4.0], [RELEVE[0], RELEVE[2]]], 0, v * 2.35, { ry0: 0, ryFin: 1.0 }), x = { R, tc: R.t1 - tempsA(R, -5.12) }; sorties.set(d, x); return x;
}
export const cogneA = (d: Donnees): number => K(d).pleure.part + sortie(d).tc;
/** Il se relève un peu plus loin d'Elio, pour ne pas le frôler. */
const RELEVE: V3 = [1.2, 0, -2.86];
/** Instant du trajet où il passe à l'abscisse z (il recule : le trajet est joué à l'envers). */
function tempsA(R: ReturnType<typeof trajet>, z: number): number { let a = 0, b = R.t1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (suit(R, m, 1).p[2] < z) a = m; else b = m; } return a; }
const poingContre = (p: V3, ry: number, c = 0.55): V3 => [p[0] + 1.1 * Math.sin(ry) + c * Math.cos(ry), c > 0 ? 2.35 : 2.55, p[2] + 1.1 * Math.cos(ry) - c * Math.sin(ry)];
/** Sa paume ouverte, à hauteur de poitrine d'Elio : la bille y vient toute seule. */
export const MAIN_G: V3 = (() => { const r = RY_IN1; return [DEDANS[0] + 1.05 * Math.sin(r) + 0.95 * Math.cos(r), 2.45, DEDANS[2] + 1.05 * Math.cos(r) - 0.95 * Math.sin(r)] as V3; })();
/** Au sol, le buste couché, la main qui avance vers l'enfant, puis qui touche sa propre joue. */
function solPose(d: Donnees, T: number): Pose {
  const q = K(d).pleure, bas = k01(T, q.baisse + 0.75, q.sol), rel = k01(T, q.quoi - 0.2, q.joue - 0.15), kk = mel(0.25, 1, bas) * (1 - 0.52 * rel);
  let p = auSol(GENOUX, RY_GENOUX, G, mixP(plante(GENOUX, RY_GENOUX, G, { ...raide(T), torse: 0.3 }), accroupi(T, kk), k01(T, q.baisse + 0.05, q.baisse + 1.35)));
  p = saisir(GENOUX, RY_GENOUX, G, p, { g: m3(poingContre(GENOUX, RY_GENOUX), m3(POING_BILLE, [POING_BILLE[0] - 0.5, 1.15, POING_BILLE[2] - 0.25], rel), bas) }, 1);
  const av = k01(T, q.tend, q.stop), tr = apres(T, q.stop - 0.1, 0.5), M: V3 = [mel(MAIN_ARRET[0] - 1.0, MAIN_ARRET[0], av), mel(0.68, MAIN_ARRET[1], av) + tremble(T, 0.03 * tr), mel(MAIN_ARRET[2] - 0.75, MAIN_ARRET[2], av) + tremble(T + 3, 0.022 * tr)];
  const avant = saisir(GENOUX, RY_GENOUX, G, p, { d: M }, bas); avant.tete = vise(GENOUX, RY_GENOUX, G, avant, m3(TETE_N, [4.7, 1.5, -0.35], 0.75 * tenu(T, q.larme - 0.1, q.quoi - 0.1, 0.5)), 1, 0.06 * (1 - rel)); if (rel <= 0) return avant;
  const jo = joueCible(avant, p), r = k01(T, q.regarde, q.regarde + 0.55), C = m3(jo, devantLui(), r), monte = k01(T, q.quoi + 0.05, q.joue); const fini = saisir(GENOUX, RY_GENOUX, G, { ...p, tete: avant.tete }, { d: m3(M, C, monte) }, 1);
  fini.tete = vise(GENOUX, RY_GENOUX, G, fini, m3(m3(TETE_N, [4.6, 2.3, -0.6], 0.8 * rel), [4.4, 2.35, -1.2], r), 1, 0.1 + 0.12 * r); return fini;
}
const devantLui = (): V3 => [GENOUX[0] + 1.95 * Math.sin(RY_GENOUX - 0.1), 1.75, GENOUX[2] + 1.95 * Math.cos(RY_GENOUX - 0.1)];
function joueCible(a: Pose, _p: Pose): V3 { const A = perso("n99", GENOUX, RY_GENOUX, a, FACE.vide); return pt(A.sq.tete, [-0.3, 0.2, 0.52]); }

// ------------------------------------------------------------------ Elio
export function elio(d: Donnees, T: number, ph: Phase): ActeurM | null {
  const k = K(d), ouv = bouche(d, T, "elio"), D = (p: V3, ry: number, pose: Pose, face: Face, o: Parameters<typeof perso>[5] = {}) => perso("elio", p, ry, pose, face, { ouv, ...o });
  if (ph === "ouv" || ph === "zero") { const vent = 1 - 0.6 * k01(T, 0.6, 2.2), p = { ...garde(T) }; p.torse = 0.12 - 0.1 * vent * (0.6 + 0.4 * Math.sin(T * 9)); const q = plante(ELIO_0, RY_E0, E, p, 0.3); const h = geant(d, T, ph); q.tete = h ? vise(ELIO_0, RY_E0, E, q, [h.p[0] + 0.6, 3.4 + 0.8 * k01(T, k.ouv.entre + 1.5, k.ouv.haut), h.p[2] + 1], 0.8) : q.tete; const [ta, tb] = trou(d, "tonnerre"), f = ph === "ouv" ? tenu(T, ta + 0.12, tb - 0.3, 0.35, 0.4) : 0; if (f > 0) { // « On l'appelait Tonnerre » : le poing se ferme devant lui, les lignes de lumière s'allument
      const s = Math.sin(RY_E0), c = Math.cos(RY_E0), w = saisir(ELIO_0, RY_E0, E, q, { d: [ELIO_0[0] + 0.72 * s - 0.2 * c, 2.0 + 0.02 * Math.sin(T * 31) * f, ELIO_0[2] + 0.72 * c + 0.2 * s] }, f); w.tete = q.tete; return D(ELIO_0, RY_E0, w, FACE.decide, { habit: { charge: f * (0.85 + 0.15 * Math.sin(T * 17)), vent: [0.35 * f, 0, 0.6 * f] } }); } return D(ELIO_0, RY_E0, q, T > 1.4 && T < 3.4 && ph === "ouv" ? FACE.decide : F("normal", "inquiet", "ferme", [0, -0.3])); }
  if (ph === "poing") {
    const p: V3 = [LIT.x, 0, -2.35], a = assisSur(T, 0.7, E, 1, { bg: [-0.6, 0.12, -0.55], bd: [-0.35, 0.05, -0.8] }), kt = k01(T, k.poing.tend - 0.55, k.poing.tend + 0.15), tape = bond(T, k.poing.saut - 0.18, 0.5); void tape;
    const rec = 0.1 * Math.exp(-Math.max(0, T - k.poing.saut) / 0.12) * (T > k.poing.saut ? 1 : 0), M: V3 = [POING[0], POING[1] + 0.015 * Math.sin(T * 2.2), POING[2] - 0.05 - rec], q = saisir(p, 0, E, { ...a, torse: 0.1 + 0.06 * kt }, { d: M }, kt); q.tete = vise(p, 0, E, q, ninoTete(d, T, ph), 0.9);
    const ri = T > k.poing.saut + 0.1; return D(p, 0, q, ri ? FACE.sourit : T > k.poing.tend - 0.3 ? FACE.doux : FACE.calme, { style: { pied: "#E9EEF4", semelle: "#D5DEE8" }, posture: "assis", etat: { saisit: ["lit", "~couette", "~matelas"] } });
  }
  if (ph === "doree") {
    const p: V3 = [-16.78, 0, -4.45], ry = 1.95, o = k.doree, kt = k01(T, o.ouvre - 0.75, o.ouvre + 0.05), ref = k01(T, o.bats - 0.1, o.bats + 0.5) , B = MAIN_BILLE; let q = saisir(p, ry, E, plante(p, ry, E, { ...debout(T, 1), torse: 0.1 }), { g: m3([B[0], B[1] - 0.12, B[2]], [p[0] + 0.62, 1.55, p[2] - 0.62], ref) }, kt);
    q = { ...q, bd: mixM(q.bd, [-0.95 - 0.1 * Math.sin((T - o.bats) * 2.4), -0.3, -1.95], tenu(T, o.bats + 0.35, o.regarde - 0.1, 0.4)) }; q.tete = vise(p, ry, E, q, m3(m3(B, ninoTete(d, T, ph), k01(T, o.dit - 0.2, o.dit + 0.3)), [-15.4, 7.5, -30], k01(T, o.regarde + 0.2, o.regarde + 1.0)), 0.9);
    return D(p, ry, q, T > o.bats ? F("normal", "doux", "doux", [0.2, 0]) : FACE.doux);
  }
  if (ph === "pates") {
    const o = k.pates, r = CH_ELIO.ry, rec = 0.5 * k01(T, o.leve - 0.65, o.leve - 0.15), P0 = CH_ELIO.p, A: V3 = [P0[0] - rec * Math.sin(r), 0, P0[2] - rec * Math.cos(r)], fige = k01(T, o.fige, o.fige + 0.18), leve = borne((T - o.leve - 0.08) / 0.62);
    if (leve < 1) {
      const u = mange(T, 0.35), bol: V3 = surTable(CH_ELIO.p, 0.62, 0.5), M: V3 = m3([bol[0], 1.72, bol[2]], [A[0] + 0.34 * Math.sin(r), 2.12, A[2] + 0.34 * Math.cos(r)], u * (1 - fige)), g: V3 = surTable(CH_ELIO.p, 0.62, -0.5);
      const s = saisir(A, r, E, { ...assisSur(T, assise.elio, E, 1), torse: 0.12 + 0.05 * u * (1 - fige) }, { d: M, g }, 1 - lisse(leve)), S: V3 = [mel(A[0], P0[0], lisse(leve)), 0, mel(A[2], P0[2], lisse(leve))], q = leverSur(S, P0, r, E, s, T, leve), por = k01(T, o.toc[0] + 0.12, o.toc[0] + 0.5);
      q.tete = vise(S, r, E, q, m3(m3([bol[0], 1.6, bol[2]], ninoTete(d, T, ph), 0.5 + 0.5 * Math.sin(T * 0.9)), T > o.toc[2] + 1.2 ? [4.6, 2.4, -9] : [0.2, 2.4, -6], por), 0.9);
      return D(S, r, q, T > o.eteint + 1.6 ? F("grand", "inquiet", "ferme", [0.2, 0]) : fige > 0.3 ? F("normal", "plat", "ferme", [0.4, 0]) : FACE.doux, { posture: leve < 0.4 ? "assis" : "debout", etat: { saisit: ["chaise", "~coussin", "dossier", "table"] } });
    }
    const j1 = trajet([[P0[0], P0[2]], [1.62, -0.05], [PRES[0], PRES[2]]], o.vers - 0.05 - (k.F ? 0.35 : 0.3), 2.6, { ry0: r, ryFin: 1.39 });
    if (T < o.va) { const m = suit(j1, T, E), ar = k01(T, o.pousse - 0.45, o.pousse - 0.05), q = saisir(m.p, m.ry, E, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.2 * ar }, { d: mainEpaule(d, T, ph) }, ar); q.tete = vise(m.p, m.ry, E, q, T < o.vers ? [4.6, 2.4, -9] : ninoTete(d, T, ph), 0.9); return D(m.p, m.ry, q, T < o.vers + 0.1 ? F("grand", "inquiet", "ferme", [0.3, 0]) : F("normal", "inquiet", "ferme"), { etat: { touche: ["nino"] } }); }
    // « Et tu sors pas. » : penché vers lui, le doigt vers le sol ; puis il se redresse et regarde la porte
    const P8: V3 = [2.2, 0, -1.3], ry = cap(P8, TETE_N), dr = k01(T, o.va + 0.95, o.va + 1.4); let q = plante(P8, ry, E, { ...debout(T, 1), torse: 0.2 * (1 - dr) + 0.03 }); q = saisir(P8, ry, E, q, { d: [TETE_N[0] - 0.42, 1.35 + 0.06 * Math.sin(T * 9), TETE_N[2] - 0.62] }, 1 - dr); q.tete = vise(P8, ry, E, q, m3(TETE_N, [0.4, 2.6, -8], dr), 0.95); return D(P8, ry, q, dr > 0.3 ? FACE.decide : F("normal", "inquiet", "doux"), { etat: { touche: ["nino"] } });
  }
  if (ph === "manteau") { const o = k.manteau, ref = k01(T, o.refuse - 0.2, o.refuse + 0.15), pd = m3([0, 0, 0], [0.12, 0, -0.16], ref), p: V3 = [ELIO_0[0] + pd[0], 0, ELIO_0[2] + pd[2]], j = trajet([[ELIO_0[0], ELIO_0[2]], [ELIO_0[0] + 0.22, ELIO_0[2] - 0.3]], o.refuse - 0.25, 1.2, { ry0: RY_E0, ryFin: RY_E0 }), m = suit(j, T, E); void p; const h = geant(d, T, ph)!, q = mixP(m.pose, plante(m.p, m.ry, E, garde(T), 0.28), T < o.refuse - 0.3 ? 1 : 0); q.tete = vise(m.p, m.ry, E, q, [h.p[0], Math.min(4.2, 3.0 + 0.3 * (h.p[2] + 7)), h.p[2]], 0.9); return D(m.p, m.ry, q, ref > 0.3 ? FACE.decide : F("normal", "inquiet", "ferme", [0, -0.3])); }
  if (ph === "quatre" || ph === "pleure" || ph === "photo" || ph === "mere") {
    const o = k.quatre, s0: V3 = [ELIO_0[0] + 0.22, 0, ELIO_0[2] - 0.3]; if (ph !== "quatre") return fige(d, T, ph);
    const j = trajet([[s0[0], s0[2]], [ELIO_1[0], ELIO_1[2]]], o.frappe - (k.F ? 0.95 : 0.9), 2.7, { ry0: RY_E0, ryFin: RY_E1 }), m = suit(j, T, E), arme = fen(T, o.un - 0.1, o.frappe - 0.3, o.frappe - 0.1, o.frappe), cp = k01(T, o.frappe - 0.1, o.frappe + 0.03), av = k01(T, o.frappe - 0.16, o.frappe + 0.04);
    let q: Pose = av > 0 || !m.enMarche ? plante(m.p, m.ry, E, { ...garde(T), torse: mel(0.12, 0.27, av), y: mel(-0.07, -0.1, av), roulis: 0 }, 0.34) : { ...m.pose, ...{ bg: garde(T).bg, bd: garde(T).bd } };
    q = { ...q, bd: mixM(q.bd, [0.75, 0.3, -1.75], arme), torse: (q.torse ?? 0) - 0.1 * arme }; q = saisir(m.p, m.ry, E, q, { d: IMPACT }, cp); const table = k01(T, o.referme + 0.35, o.referme + (k.F ? 2.0 : 0.9)), et = eteintA(d, T); q.tete = vise(m.p, m.ry, E, q, m3(m3([DEDANS[0], 4.0, DEDANS[2]], MAIN_G, k01(T, o.sort + 0.3, o.sort + 0.8)), TETE_N, table), 0.95);
    return D(m.p, m.ry, q, et > 0.5 ? F("normal", "doux", "ferme", [0.5, 0.1]) : table > 0.3 ? F("normal", "doux", "doux", [0.5, 0.1]) : T > o.sort ? F("grand", "inquiet", "o") : T > o.frappe + 0.5 ? F("grand", "inquiet", "ferme") : FACE.force, { eteint: et });
  }
  return null;
}
/** La couleur quitte Elio, du haut vers le bas, après le troisième battement de son chiffre. */
export const eteintA = (d: Donnees, T: number): number => { const o = K(d).quatre; return apres(T, o.mort - 0.35, K(d).F ? 1.9 : 1.1); };
/** Éteint : debout, le poing encore tendu, les yeux vers la table. `photo`, `mere` : quelqu'un a posé une couverture sur ses épaules. */
export function fige(d: Donnees, T: number, ph: Phase): ActeurM {
  let q = plante(ELIO_1, RY_E1, E, { ...debout(0), torse: 0.27, y: -0.1 }, 0.34); q = saisir(ELIO_1, RY_E1, E, q, { d: IMPACT }, 1); q.tete = vise(ELIO_1, RY_E1, E, q, TETE_N, 0.95); const couv = ph === "photo" || ph === "mere"; void d; void T;
  return perso("elio", ELIO_1, RY_E1, q, F("normal", "doux", "ferme", [0.5, 0.1]), { eteint: 1, habit: { col: ph === "pleure" ? colElio(d, T) : 1 }, plus: couv ? (L, sq) => { const c = "#9DB6C9", c2 = "#C9D8E2"; bx(L, [0, 0.62, -0.32], [1.5, 0.95, 0.1], c, "laine", [0.04, 0, 0], sq.torse, undefined, false); bx(L, [0, 0.98, -0.12], [1.62, 0.12, 0.5], c, "laine", undefined, sq.torse, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.86, 0.66, -0.12], [0.08, 0.72, 0.46], c, "laine", [0, 0, s * 0.1], sq.torse, undefined, false); bx(L, [s * 0.36, 0.72, 0.31], [0.34, 0.6, 0.06], c, "laine", [0, 0, -s * 0.16], sq.torse, undefined, false); } for (const y of [0.3, 0.75]) bx(L, [0, y, -0.375], [1.46, 0.08, 0.02], c2, "laine", [0.04, 0, 0], sq.torse, undefined, false); } : undefined });
}

// ------------------------------------------------------------------ Nino
const mange = (T: number, g: number): number => { const u = (T * 0.42 + g) % 1; return lisse(borne(u / 0.22)) * (1 - lisse(borne((u - 0.42) / 0.2))); };
/** Un point sur la nappe, vu d'une chaise : `av` devant, `c` de côté (+ = à droite du convive). */
export function surTable(ch: V3, av: number, c: number): V3 { const r = cap(ch, TABLE.c); return [ch[0] + av * Math.sin(r) - 0.62 * c * Math.cos(r), 1.5, ch[2] + av * Math.cos(r) + 0.62 * c * Math.sin(r)]; }
/** Le point où se tient la bille dorée, à la fenêtre. */
export const MAIN_BILLE: V3 = [-15.9, 1.86, -5.0];
const NINO_FEN: V3 = [-15.15, 0, -4.3];
const ninoTete = (d: Donnees, T: number, ph: Phase): V3 => ph === "poing" ? [LIT.x, 1.75 + bond(T, K(d).poing.saut - 0.2, 0.55).y, mel(1.2, -0.75, k01(T, K(d).poing.court, K(d).poing.tend + 0.6))] : ph === "doree" ? [NINO_FEN[0], 1.75, NINO_FEN[2] - 0.1] : ph === "pates" && T < K(d).pates.pousse + 0.15 ? [CH_NINO.p[0], 2.1, CH_NINO.p[2]] : TETE_N;
const mainEpaule = (d: Donnees, T: number, ph: Phase): V3 => { const h = ninoTete(d, T, ph), b = k01(T, K(d).pates.pousse, K(d).pates.pousse + 0.35); return [CH_NINO.p[0] - 0.5, 1.95 - 0.22 * b, h[2] - 0.08]; };
/** Caché : assis sur ses talons, penché, la tête juste au bord de la nappe. `B` = de l'autre côté, dos à la porte. */
function cache(T: number, B = false, rentre = 0): { p: V3; ry: number; pose: Pose } {
  const s = B ? -1 : 1, c = B ? CACHE_B : CACHE, p: V3 = [c[0] - 0.3 * rentre * s * U[0], 0, c[2] - 0.3 * rentre * s * U[2]], ry = B ? RY_U + PI : RY_U, q = accroupi(T, 0.62); q.torse = 1.12 + 0.012 * Math.sin(T * 2.1); q.tete = [0, -0.92, 0];
  const o = (a: number, b: number, y: number): V3 => [p[0] + a * Math.sin(ry) + b * Math.cos(ry), y, p[2] + a * Math.cos(ry) - b * Math.sin(ry)]; return { p, ry, pose: saisir(p, ry, N, q, { g: o(0.78, 0.36, 0.1), d: o(0.78, -0.36, 0.1) }, 1) };
}
const mixT = (a: Pose["tete"], b: Pose["tete"], k: number): [number, number, number] => [0, 1, 2].map((i) => mel(a?.[i] ?? 0, b?.[i] ?? 0, k)) as [number, number, number];
export function nino(d: Donnees, T: number, ph: Phase): ActeurM | null {
  const k = K(d), ouv = bouche(d, T, "nino"), sousT = ph === "zero" || ph === "manteau" || ph === "quatre" || ph === "pleure" || (ph === "pates" && T >= k.pates.cache), D = (p: V3, ry: number, pose: Pose, face: Face, o: Parameters<typeof perso>[5] = {}) => perso("nino", p, ry, pose, face, { ouv, ...(sousT ? { posture: "genoux" as const } : {}), ...o });
  if (ph === "zero") { const c = cache(T, true), q = { ...c.pose }; q.tete = [0.1 * Math.sin(T * 0.8), -0.98, 0.05]; return D(c.p, c.ry, q, T > k.ouv.zero + 1.6 ? F("grand", "inquiet", "ferme", [0, -0.1]) : FACE.peur); }
  if (ph === "ouv") return null; // on ne sait pas encore qu'il est là
  if (ph === "poing") {
    const o = k.poing, x = LIT.x, fin: V3 = [x, 0, -0.78], j = trajet([[-10.0, 3.2], [-10.7, 1.4], [fin[0], fin[2]]], o.court, 3.7, { ry0: PI, ryFin: PI }), m = suit(j, T, N, () => 0, { amp: 1.3 }), b = bond(T, o.saut - 0.2, 0.55), p: V3 = [m.p[0], b.y, m.p[2]]; let q = m.pose;
    if (!m.enMarche && T > o.court) { q = plante([p[0], 0, p[2]], m.ry, N, respire(debout(T, 2), T, 0, 0.35)); if (b.plie > 0.004) q = flechit([p[0], 0, p[2]], m.ry, N, q, b.plie); if (b.enLair) q = { ...q, jg: [-0.35, 0.05, 0.75], jd: [0.1, 0.05, 0.9], pg: 0.5, pd: 0.5 }; const mo = k01(T, o.saut - 0.22, o.saut - 0.02), re = k01(T, o.saut + 0.14, o.saut + 0.4); q = saisir(p, m.ry, N, q, { g: [POING[0], POING[1], POING[2] + 0.06] }, mo * (1 - re)); q.bg = mixM(q.bg, [-2.7, 0.3, -0.3], re * (1 - k01(T, o.saut + 0.8, o.saut + 1.3))); q.tete = vise(p, m.ry, N, q, [LIT.x, 2.35, -2.3], 0.8); }
    return D(p, m.ry, q, T > o.saut - 0.2 ? (ouv ? F("joie", "haut", "sourire") : FACE.rit) : FACE.sourit, { etat: { enLair: b.enLair } });
  }
  if (ph === "doree") { const o = k.doree, ry = 3.35, pen = k01(T, o.penche - 0.1, o.penche + 0.7) * (1 - k01(T, o.dit - 0.3, o.dit + 0.3)), q0 = plante(NINO_FEN, ry, N, { ...debout(T, 2), torse: 0.12 + 0.3 * pen, bg: [-0.5, 0.1, -0.9], bd: [-0.6, 0.12, -1.0] }), q = { ...q0 }; q.tete = vise(NINO_FEN, ry, N, q, m3(m3(MAIN_BILLE, [-16.55, 2.45, -4.4], k01(T, o.dit, o.dit + 0.3)), [-15.3, 6.5, -30], k01(T, o.regarde + 0.4, o.regarde + 1.2)), 0.95); return D(NINO_FEN, ry, q, T < o.dit ? (T > o.ouvre ? FACE.etonne : FACE.doux) : F("normal", "haut", "doux")); }
  if (ph === "pates") {
    const o = k.pates, r = CH_NINO.ry, P = CH_NINO.p; if (T >= o.cache) { const c = cache(T, false, 0.5 * (1 - k01(T, o.cache + 0.5, o.cache + 1.2))), q = { ...c.pose }; return D(c.p, c.ry, q, FACE.peur); }
    const f = k01(T, o.fige, o.fige + 0.2), u = mange(T, 0.0) * (1 - f), bol = surTable(P, 0.62, 0.5), M: V3 = m3([bol[0], 1.72, bol[2]], [P[0] + 0.36 * Math.sin(r), 1.88, P[2] + 0.36 * Math.cos(r)], u), de = k01(T, o.pousse + 0.05, o.cache), p: V3 = [P[0] + 0.1 * de * Math.sin(r), 0, P[2] + 0.1 * de * Math.cos(r)], a = assisSur(T, assise.nino * (1 - 0.35 * de), N, 2), q = saisir(p, r, N, { ...a, torse: 0.1 + 0.06 * de }, { d: M, g: surTable(P, 0.55, -0.5) }, 1);
    const vE: V3 = T > o.leve ? [mel(1.9, PRES[0], k01(T, o.vers - 0.3, o.vers + 0.5)), 2.5, mel(1.2, PRES[2], k01(T, o.vers - 0.3, o.vers + 0.5))] : [CH_ELIO.p[0], 2.3, CH_ELIO.p[2]]; q.tete = vise(p, r, N, q, T < o.fige ? m3([bol[0], 1.5, bol[2]], vE, 0.5 - 0.5 * Math.sin(T * 0.9)) : m3(vE, [5.0, 2.6, -8], tenu(T, o.eteint - 0.2, o.eteint + 2.0, 0.4)), 0.9);
    return D(p, r, q, T < o.fige ? F("joie", "doux", "doux") : T > o.eteint ? FACE.inquiet : F("normal", "haut", "ferme"), { posture: "assis", etat: { saisit: ["chaise", "~coussin", "dossier", "table"], touche: ["elio"] } });
  }
  if (ph === "pleure" && enPromesse(d, T)) return ninoPromesse(d, T, fige(d, T, ph));
  if (ph === "manteau" || ph === "quatre" || ph === "pleure") {
    const o = k.pleure, peur = ph === "pleure" ? fen(T, o.vu + 0.2, o.vu + 0.7, o.rouvert < Infinity ? o.rouvert + 0.2 : o.larme, (o.rouvert < Infinity ? o.rouvert : o.larme) + 1.0) : 0.25, c = cache(T, false, 0.35 * peur), q = { ...c.pose }, h = geant(d, T, ph); if (h) { const A = perso("n99", h.p, h.ry, h.pose, FACE.vide), t = ou(A, "tete"); q.tete = vise(c.p, c.ry, N, q, (ph === "quatre" && T > k.quatre.clig) || (ph === "pleure" && T > o.seul) ? [ELIO_1[0], 2.2, ELIO_1[2]] : t, 0.75, 0, [0.9, 1.35]); }
    const clos = ph === "pleure" && T > o.ferme + 0.1 && T < o.rouvert, cote = ph === "pleure" && o.ferme < Infinity ? tenu(T, o.ferme - 0.15, o.rouvert - 0.25, 0.45) : 0; if (cote > 0.01) q.tete = mixT(q.tete, vise(c.p, c.ry, N, q, [TETE_N[0] + 2.0, 0.95, TETE_N[2] - 2.6], 1, 0, [1.15, 1.35]), cote); return D(c.p, c.ry, q, clos ? F("ferme", "inquiet", "pince") : ph === "pleure" && T > o.part + 0.6 ? FACE.triste : ph === "pleure" && T > (o.rouvert < Infinity ? o.rouvert : o.larme) ? F("grand", "haut", "o") : FACE.peur);
  }
  if (ph === "photo") return ninoPhoto(d, T, ouv);
  if (ph === "mere") { const o = k.mere, j = trajet([[-9.6, -2.15], [-7.6, -2.3], [-5.9, -3.2], [-3.4, -3.9], [-1.2, -4.5], [0, -5.4], [0, -9.5]], o.a - 0.15, 1.95, { ry0: PI / 2 }), m = suit(j, T, N), q = { ...m.pose }; q.tete = vise(m.p, m.ry, N, q, [MERE[0], 2.2, MERE[2]], 0.85 * tenu(T, o.lache + 0.1, o.fin - 1.0, 0.35, 0.8)); return D(m.p, m.ry, q, F("normal", "plat", "ferme"), { n: 41 }); }
  return ninoToi(d, T);
}
/** « Toi, t'étais là » : le poing de la photo retombe ; il nous le tend, à nous ; puis la main monte à côté de son visage et s'ouvre sur la bille. Dans le silence, il ne bouge presque plus. */
function ninoToi(d: Donnees, T: number): ActeurM {
  const o = K(d).toi, p: V3 = [-15.6, 0, -3.2], t = Math.min(T, o.sauvegarde + 0.7) + 0.2 * Math.max(0, T - o.sauvegarde - 0.7), at = (x: number, y: number, z: number): V3 => [p[0] + x, y + 0.012 * Math.sin(t * 2.1), p[2] + z];
  const reste = 1 - k01(T, o.a + 0.1, o.a + 0.95), nous = k01(T, o.a + 0.45, o.a + 1.05), tend = k01(T, o.ecris - 0.2, o.ecris + 0.45), bas = k01(T, o.descend, o.sauvegarde + 0.05);
  let q = plante(p, 0, N, { ...debout(t, 2), torse: 0.03 + 0.05 * tend }); if (reste > 0) q = saisir(p, 0, N, q, { g: at(0.62, 1.2, 0.5) }, reste); if (tend > 0) q = saisir(p, 0, N, q, { g: m3(at(0.27, 1.06, 0.64), at(0.6, 1.5, 0.46), bas) }, tend);
  q.tete = mixT([0.42, 0.3, 0.04], [mel(mel(0.14, -0.06, k01(T, o.vingt - 0.75, o.vingt - 0.2)), 0.02, bas), -0.03 + 0.02 * bas, 0.03 * tend], nous);
  return perso("nino", p, 0, q, T > o.sauvegarde - 0.1 ? F("normal", "doux", "doux") : T > o.a + 0.75 ? F("normal", "doux", "ferme") : FACE.triste, { n: 1 });
}
/** La bille « SAUVEGARDE » au creux de sa main : où, et combien elle est là (0..1). */
export function billeToi(d: Donnees, T: number, n: ActeurM): { p: V3; k: number } { const k = k01(T, K(d).toi.sauvegarde - 0.02, K(d).toi.sauvegarde + 0.33), h = ou(n, "mainG"); return { p: [h[0], h[1] + 0.06 + 0.25 * k, h[2] + 0.1 + 0.1 * k], k }; }
/** Il monte sur le coffre, décroche la photo, puis il refait le geste, seul. */
function ninoPhoto(d: Donnees, T: number, ouv: 0 | 1 | 2): ActeurM {
  const o = K(d).photo; const face = T > o.comment - 0.2 ? F("bas", "triste", ouv ? "triste" : "ferme", [0.1, 0.3]) : T > o.pret1 + 0.6 ? F("normal", "triste", "ferme", [0, 0]) : FACE.triste;
  if (T < o.cVoulu) { const y = COFFRE.s[1], p: V3 = [-8.86, y, PHOTO[2]], ry = PI / 2, dec = k01(T, o.tient - 0.45, o.tient + 0.35), P0: V3 = PHOTO, P1: V3 = [p[0] + 0.5, y + 1.25, p[2]], c = m3([P0[0] - 0.02, P0[1], P0[2]], P1, dec), kk = k01(T, o.prend - 0.75, o.prend - 0.1); let q = plante(p, ry, N, { ...debout(T, 2), torse: 0.06 * kk }); q = saisir(p, ry, N, q, { g: [c[0] - 0.05, c[1] - 0.3, c[2] - 0.52], d: [c[0] - 0.05, c[1] - 0.3, c[2] + 0.52] }, kk); q.tete = vise(p, ry, N, q, c, 0.95, 0, [1.1, 0.9]); return perso("nino", p, ry, q, face, { n: 1, ouv, etat: { saisit: ["coffre"] } }); }
  // la photo est posée debout au bord du lit, à la place où Elio s'asseyait ; il se recule, et il tend son poing
  const j = trajet([[LIT.x, -0.62], [LIT.x, -1.25]], 0, 1.1, { ry0: PI, ryFin: PI }), rec = suit(j, Math.max(0, j.t1 - (T - o.voulu - 0.35)), T < 0 ? N : N), p: V3 = [LIT.x, 0, rec.p[2]], ry = PI, kt = k01(T, o.tend - 0.55, o.tend + 0.1), las = 0.12 * k01(T, o.pret2 - 0.6, o.pret2) + 0.5 * k01(T, o.comment - 0.3, o.comment + 0.9), M: V3 = [POING[0] + 0.1, POING[1] - 0.68 - 0.3 * las, POING[2] + 0.1], pose = 1 - k01(T, o.voulu + 0.1, o.voulu + 0.6);
  let q: Pose = rec.enMarche && T > o.voulu + 0.35 ? { ...rec.pose } : plante(p, ry, N, { ...debout(T, 2), torse: 0.05 + 0.1 * las + 0.25 * pose }); if (pose > 0) q = saisir(p, ry, N, q, { g: [PHOTO_LIT[0] - 0.42, PHOTO_LIT[1] - 0.05, PHOTO_LIT[2] + 0.1], d: [PHOTO_LIT[0] + 0.42, PHOTO_LIT[1] - 0.05, PHOTO_LIT[2] + 0.1] }, pose); if (kt > 0) q = saisir(p, ry, N, q, { g: M }, kt);
  q.tete = vise(p, ry, N, q, m3(m3(PHOTO_LIT, [LIT.x, 1.75, -2.4], k01(T, o.pret2 - 0.3, o.pret2 + 0.3)), [p[0], 0.9, p[2] - 1.1], k01(T, o.comment - 0.2, o.comment + 0.7)), 0.92); return perso("nino", p, ry, q, face, { n: 1, ouv });
}
/** La photo au bord du lit. */
export const PHOTO_LIT: V3 = [LIT.x, 1.22, -2.42];
/** Où est la photo, et ce qu'elle dit encore : au mur, dans ses mains, puis contre lui. */
export function photoA(d: Donnees, T: number, ph: Phase): { p: V3; ry: number; rx: number; noms: number } {
  const o = K(d).photo; if (ph !== "photo" && ph !== "toi" && ph !== "mere") return { p: PHOTO, ry: -PI / 2, rx: 0, noms: 2 }; if (ph !== "photo") return { p: PHOTO, ry: -PI / 2, rx: 0, noms: 1 };
  if (T < o.cVoulu) { const y = COFFRE.s[1], dec = k01(T, o.tient - 0.45, o.tient + 0.35); return { p: m3(PHOTO, [-8.36, y + 1.25, PHOTO[2]], dec), ry: -PI / 2, rx: -0.5 * dec, noms: 1 }; }
  return { p: PHOTO_LIT, ry: 0, rx: -0.2, noms: 1 + 0.9 * (1 - k01(T, o.voulu + 0.25, o.voulu + 1.5)) };
}

// ------------------------------------------------------------------ La mère (film)
export const MERE: V3 = [-3.3, 0, -1.7];
export function mere(d: Donnees, T: number, ph: Phase): ActeurM | null {
  if (ph !== "mere") return null; const o = K(d).mere, n = nino(d, T, ph)!, ry0 = -PI / 2 - 0.2, ry = mel(ry0, cap(MERE, [-2.6, 0, -4.6]) - 2 * PI * (cap(MERE, [-2.6, 0, -4.6]) > 0 ? 1 : 0), k01(T, o.ouvre + 0.6, o.fin - 0.4)), ouvre = k01(T, o.ouvre - 0.1, o.ouvre + 0.6), tient = 1 - k01(T, o.lache - 0.05, o.lache + 0.1), bou = k01(T, o.lache, o.lache + 0.2) * (1 - k01(T, o.pleure + 0.1, o.ouvre)); let q = plante(MERE, ry, FEM, respire({ ...debout(T, 4), torse: 0.05 + 0.05 * ouvre }, T, 3));
  q = { ...q, bg: mixM(mixM(q.bg, [-0.95, -0.12, -1.05], tient), [-1.55, -0.45, -1.95], bou), bd: mixM(mixM(q.bd, [-0.95, -0.12, -1.05], tient), [-1.55, -0.45, -1.95], bou) }; q = { ...q, bg: mixM(q.bg, [-1.15, 0.62, -0.35], ouvre), bd: mixM(q.bd, [-1.15, 0.62, -0.35], ouvre) }; q.tete = vise(MERE, ry, FEM, q, ou(n, "tete"), 0.95);
  return perso("mere", MERE, ry, q, T < o.lache ? F("normal", "haut", "ferme") : T < o.pleure ? F("grand", "haut", "o") : F("normal", "triste", ouvre > 0.4 ? "triste" : "ferme", [0, 0], [], T > o.pleure + 0.2 ? 2 : 1), {});
}

// ------------------------------------------------------------------ Tous ensemble
export type Gens = { liste: ActeurM[]; nino?: ActeurM; elio?: ActeurM; n99?: ActeurM; mere?: ActeurM; h: Geant | null };
/** Qui est là, sans à-coup (`saut` : les éclairs de l'ouverture, coupés net exprès). */
export function gens(d: Donnees, T: number, ph: Phase = phase(d, T), saut = false): Gens {
  const G = monde(d, T, ph, saut); return saut || (ph === "quatre" && enDuel(d, T)) ? G : range(douxListe(d, T, "maison", (t) => (t === T ? G : monde(d, t, phase(d, t), false)).liste), G.h);
}
function monde(d: Donnees, T: number, ph: Phase, saut: boolean): Gens {
  if (!saut && ph === "quatre" && enDuel(d, T)) { const D = duel(d, T)!, g = glisse(d, T), c = cache(T, false, 0.12), n = perso("nino", plus3(c.p, g), c.ry, { ...c.pose, tete: vise(plus3(c.p, g), c.ry, N, c.pose, [0.05, 3.6, -3.2], 0.75, 0, [0.9, 1.35]) }, T > D2(d).charge ? F("grand", "haut", "o") : FACE.peur, { posture: "genoux", etat: { glisse: true } }); return { ...range([D.elio, n, D.n99].filter((x): x is ActeurM => !!x), null), h: null }; }
  const h = geant(d, T, ph), q = K(d).quatre, meche = 0.5 * Math.exp(-Math.max(0, T - q.frappe - 0.1) / 0.5) * (T > q.frappe + 0.1 ? 1 : 0) * Math.sin((T - q.frappe) * 11);
  const g = h ? perso("n99", h.p, h.ry, h.pose, h.face, { ouv: h.ouv, posture: ph === "pleure" && T > K(d).pleure.baisse + 0.35 && T < K(d).pleure.part ? "genoux" : "debout", etat: saut ? { apparait: true, glisse: true } : ph === "pleure" ? { touche: ["elio"] } : {}, plus: (L, sq) => { for (let i = 0; i < 3; i++) bx(L, [-0.16 + 0.12 * i, 0.84 - 0.03 * i, 0.47], [0.1, 0.3, 0.05], i % 2 ? "#D8D6D2" : "#C4C2BE", "mat", [0.1 + 0.5 * Math.abs(meche), 0, -0.25 + meche * (0.6 + 0.2 * i)], sq.tete, undefined, false); } }) : undefined;
  const e = ph === "toi" ? null : elio(d, T, ph), n = saut ? null : nino(d, T, ph), m = mere(d, T, ph); // dans les éclairs de l'ouverture, on ne sait pas encore que Nino est là
  if (saut) for (const a of [e, n]) if (a) a.etat = { ...a.etat, apparait: true, glisse: true }; // quatre images coupées net dans le même plan : le pas lui-même est contrôlé dans « quatre »
  return range([e, n, g, m].filter((x): x is ActeurM => !!x), h);
}
const range = (liste: ActeurM[], h: Gens["h"]): Gens => { const q = (id: string) => liste.find((a) => a.id === id); return { liste, nino: q("nino"), elio: q("elio"), n99: q("n99"), mere: q("mere"), h }; };
export { photo, type M4, type Marche };
