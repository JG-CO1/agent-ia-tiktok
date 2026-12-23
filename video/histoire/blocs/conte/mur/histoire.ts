/**
 * « Le mur » (mur) — un garçon tape son ballon contre un mur immense, et quelqu'un le lui renvoie. LE TEMPS et LES PLACES : table des plans, instants calés
 * sur les mots réels, trajets d'Adam, état du ballon et du fauteuil. PUR (aucun DOM). La rue est du côté z > 0, le jardin du côté z < 0, le mur en z = 0.
 */
import { devant } from "../atelier/decors";
import { cut, dit, horloge, t, type Donnees } from "../atelier/temps";
import { PI, borne, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { trajet, type Trajet } from "../physique/mouvement";

export { cut, dit, t };
export type { Donnees };
export const DECOUPE = [
  ["crete", 0, 0], ["personne", 0, 3], ["renvoie", 0, 6], ["seul", 1, 0], ["pote", 1, 5], ["tape", 1, 11], ["haut", 1, 17],
  ["compte", 2, 0], ["revenu", 2, 5], ["vide", 3, 3], ["herbe", 3, 10], ["retire", 3, 12], ["lobe", 3, 14], ["propre", 3, 19],
  ["soirs", 4, 0], ["pluie", 4, 5], ["neige", 4, 8], ["creve", 4, 11], ["rustine", 4, 18],
  ["tire", 5, 0], ["trois", 5, 5], ["rien", 5, 8], ["normal", 6, 0], ["grimpe", 6, 3], ["fauteuil", 7, 0], ["traces", 7, 6],
  ["terre", 8, 0], ["oeil", 8, 8], ["gaucher", 8, 11], ["rosa", 9, 0], ["gardienne", 9, 4], ["vu", 9, 9], ["moi", 9, 15], ["pas", 9, 17],
  ["boum", 10, 0], ["allez", 10, 4], ["chat", 10, 7], ["arrete", 10, 15], ["question", 11, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
/** « affiche1 / affiche2 » : deux scènes posées pour les miniatures, hors du film (T = 200 et T = 300). */
export type Plan = (typeof DECOUPE)[number][0] | "affiche1" | "affiche2";
export const seg = (d: Donnees, T: number): Plan => (T >= 300 ? "affiche2" : T >= 200 ? "affiche1" : (H.seg(d, T) as Plan));

// ------------------------------------------------------------------ Mesures
/** échelles : Adam, madame Rosa */ export const EA = 0.78, ER = 0.94;
/** mur : hauteur, demi-épaisseur ; ballon */ export const HM = 6, EP = 0.35, R = 0.3;
/** l'endroit d'où il tire, et la fente au ras du sol */ export const TIR: V3 = [0, 0, 5.6], FENTE: V3 = [1.4, 1.1, EP];
/** but rouillé : ligne, demi-largeur, hauteur */ export const BUT = { z: -8.2, l: 2.35, h: 2.95 };
/** lampadaire de la rue : pied, tête */ export const LAMPE: V3 = [-3.1, 0, 2.3], TETE_LAMPE: V3 = [-2.05, 5.25, 2.3];
export const CAM0 = { pos: [-3.7, 8.3, 0.05] as V3, look: [3.1, 1.3, 0.02] as V3, fov: 62 };
/** les deux gants de l'image 0, de l'autre côté du mur */ export const GANTS0: V3 = [2.5, 3.9, -1.28];
/** madame Rosa couchée : pieds et cap ; le ballon jamais renvoyé ; le fauteuil renversé */
export const ROSA_L: V3 = [-0.75, 0.27, -4.1], RY_L = 0.3, BALLE_L: V3 = [0.55, R, -4.7], CHAISE_L: V3 = [1.75, 0, -6.1];
export const ADAM_L: V3 = [-2.95, 0, -5.95], RY_AL = 1.05;
/** quand elle est assise dans l'herbe, contre le poteau */ export const ROSA_A: V3 = [-1.15, 0, -7.45], ADAM_A: V3 = [0.95, 0, -7.3];
/** Adam devant le mur qui explose */ export const ADAM_B: V3 = [-0.7, 0, 6.6];
/** le banc de briques qui reste du mur (fin) */ export const BANC = { x: -0.85, z: 0, l: 1.7, h: 0.52 };

// ------------------------------------------------------------------ Les instants
type Ev = ReturnType<typeof calc>;
const memo = new WeakMap<object, Ev>();
function calc(d: Donnees) {
  const c = { ...Object.fromEntries(DECOUPE.map(([n, s, k]) => [n, cut(d, s, k)])), affiche1: 200, affiche2: 300 } as Record<Plan, number>;
  const w = (s: number, k: number) => t(d, s, k);
  const boum = w(10, 2);
  return {
    c,
    renvoie: c.renvoie + 0.26, recu: w(0, 9) + 0.16,
    passe: c.seul + 0.26, clap: w(1, 4) + 0.04,
    tape1: c.tape + 0.42, tape2: c.tape + 1.32, soir: w(1, 15) + 0.1, tape3: c.haut - 0.24,
    un: w(2, 2), deux: w(2, 3), trois: w(2, 4), recu2: w(2, 8) + 0.08, oeil: w(2, 8) + 0.42,
    saut: c.vide + 1.05, jusque: w(3, 11), retire: w(3, 13) + 0.03, ding: w(3, 16) + 0.52, pied: c.propre - 0.2, propre: w(3, 21),
    soir1: c.soirs + 0.42, soir1b: c.pluie - 0.24, pluie1: c.pluie + 0.24, neige1: c.neige + 0.5,
    creve: w(4, 15) - 0.05, jette: c.rustine - 0.22, bond1: c.rustine + 0.62, rustine: w(4, 23),
    tire: w(5, 4), un2: w(5, 5), deux2: w(5, 6), trois2: w(5, 7), rien: w(5, 8), attend: w(5, 9), toujours: w(5, 10),
    crete: c.fauteuil - 0.62, renverse: w(7, 5), saute: w(7, 5) + 0.1,
    genou: c.terre + 0.95, oeilR: w(8, 10) - 0.05, cest: w(8, 11), gaucher: w(8, 14),
    couleur: w(9, 7) - 0.12, plonge: w(9, 5) + 0.05,
    tirBoum: boum - 0.3, boum, allez: w(10, 4), tireRosa: w(10, 5), chat: w(10, 9), patte: w(10, 12),
    tirFin: c.arrete + 0.1, arret: w(10, 17) + 0.08, tourne: w(11, 1) + 0.1,
  };
}
export function E(d: Donnees): Ev { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; }

// ------------------------------------------------------------------ Trajets d'Adam
const tj = new WeakMap<object, Record<string, Trajet>>();
export function J(d: Donnees): Record<string, Trajet> {
  let r = tj.get(d);
  if (!r) {
    const e = E(d);
    tj.set(d, (r = {
      compte: trajet([[0, 5.2], [0.05, 7.4]], e.c.compte - 0.1, 2.0, { ry0: 0, ryFin: 0 }),
      traces: trajet([[-0.2, -1.5], [0.7, -2.6], [2.5, -3.2], [2.3, -4.6]], e.c.traces - 0.4, 1.5, { ry0: PI }),
      terre: trajet([[1.0, -3.2], [-0.2, -2.9], [-2.6, -3.7], [ADAM_L[0], ADAM_L[2]]], e.c.terre - 1.15, 4.6, { ry0: PI, ryFin: RY_AL }),
      jogger: trajet([[4.4, 1.35], [-7, 1.35]], e.c.vu - 0.55, 3.4),
      dame: trajet([[-2.4, 3.05], [6, 3.05]], e.c.vu - 0.7, 1.5),
      voisin: trajet([[2.6, 4.3], [-6, 4.3]], e.c.vu - 0.7, 1.3),
    }));
  }
  return r;
}
/** Point devant Adam (u du personnage) → monde. */
export const devantA = (p: V3, ry: number, x: number, y: number, z: number, ech = EA): V3 => [p[0] + (x * Math.cos(ry) + z * Math.sin(ry)) * ech, p[1] + y * ech, p[2] + (-x * Math.sin(ry) + z * Math.cos(ry)) * ech];
/** Ballon au pied gauche, à l'instant de la frappe (même calcul que `pointFrappe`). */
export const auPied = (p: V3, ry: number): V3 => { const q = devantA(p, ry, 0.2, 0, 0.78); return [q[0], R, q[2]]; };
/** Ballon tenu devant le ventre. */
export const auVentre = (p: V3, ry: number): V3 => devantA(p, ry, 0, 1.24, 0.68);

// ------------------------------------------------------------------ Le ballon
export type Balle = { p: V3; rot: V3; /** étoile de tissu bleu (après la crevaison) */ etoile?: boolean; /** crevé : 0 rond, 1 crêpe */ plat?: number; neige?: boolean };
/** Vol en cloche : de a (t0) à b (t1), flèche h ; `ral` < 1 : freine en haut. */
export function vol(T: number, t0: number, t1: number, a: V3, b: V3, h = 0): V3 {
  const k = borne((T - t0) / Math.max(1e-3, t1 - t0));
  return [mel(a[0], b[0], k), mel(a[1], b[1], k) + 4 * h * k * (1 - k), mel(a[2], b[2], k)];
}
const tourne = (T: number, v = 7, g = 0): V3 => [-v * T + g, 0.35, 0.2];
/** place d'Adam pour chaque plan où le ballon dépend de lui */
export const PL = {
  crete: [2.75, 0, 1.75] as V3, ryCrete: -2.05, personne: [0.95, 0, 3.7] as V3, seul: [-0.25, 0, 4.75] as V3, rySeul: PI - 0.28,
  revenu: [0.05, 0, 7.4] as V3, herbe: [0.35, 0, 5.2] as V3, retire: [0, 0, 5.4] as V3, propre: [0, 0, 5.9] as V3, soirs: [-0.35, 0, 5.4] as V3, ryPropre: PI,
  creve: [-0.1, 0, 6.2] as V3, rustine: [-0.75, 0, 6.0] as V3,
};
/** La caméra de l'image 0 : elle recule et s'élève devant le ballon qui arrive. */
export const camCrete = (T: number) => { const k = 1 - (1 - borne(T / 0.75)) ** 2; return { pos: [CAM0.pos[0] - 1.25 * k, CAM0.pos[1] + 0.95 * k, CAM0.pos[2] + 0.1 * k] as V3, look: [CAM0.look[0] - 0.9 * k, CAM0.look[1] + 0.5 * k, CAM0.look[2] + 0.2 * k] as V3, fov: CAM0.fov }; };
export function balle(d: Donnees, T: number): Balle | null {
  const e = E(d), s = seg(d, T), u = T - e.c[s];
  const pied = auPied(TIR, PI);
  switch (s) {
    case "crete": { // en plein vol vers nous, puis il frôle l'objectif et tombe du côté de la rue
      const k = borne(T / 0.5) ** 1.35, q = lisse(borne((T - 0.46) / 0.4)), a = devant(camCrete(T), mel(-0.18, 0.04, k) + 3.8 * q, mel(0.02, 0.02, k) - 0.6 * q, mel(2.15, 0.72, k));
      return { p: a, rot: tourne(T, 10) };
    }
    case "personne": { const a: V3 = [0.6, 9.2, -0.9], b: V3 = [0.8, R, 2.6], t1 = e.c.personne + 0.62; if (T < t1) return { p: vol(T, e.c.personne - 0.25, t1, a, b, 1.3), rot: tourne(T) }; const m = auVentre(PL.personne, PI); return { p: vol(T, t1, t1 + 0.42, b, m, 0.45), rot: tourne(T, 5) }; }
    case "renvoie": {
      const cr: V3 = [0.7, 8.4, -0.6];
      if (T < e.renvoie) return { p: pied, rot: [0, 0, 0] };
      if (T < e.renvoie + 0.42) return { p: vol(T, e.renvoie, e.renvoie + 0.42, pied, cr, 0.5), rot: tourne(T, 11) };
      const m = auVentre(TIR, PI);
      return { p: vol(T, e.recu - 0.42, e.recu, cr, m, 0.9), rot: T < e.recu ? tourne(T, 9) : [0.4, 0.3, 0] };
    }
    case "seul": {
      const a = auPied(PL.seul, PL.rySeul), m: V3 = [a[0] - 0.75, 0.55, EP + R], t1 = e.passe + 0.3;
      if (T < e.passe) return { p: a, rot: [0, 0, 0] };
      if (T < t1) return { p: vol(T, e.passe, t1, a, m, 0.05), rot: tourne(T, 12) };
      return { p: vol(T, t1, t1 + 0.42, m, [a[0], R, a[2] - 0.1], 0.12), rot: tourne(Math.min(T, t1 + 0.42), -8) };
    }
    case "tape": {
      for (const [t0, x, y] of [[e.tape1, 0.75, 1.75], [e.tape2, -0.7, 2.3]] as const) {
        const m: V3 = [x, y, EP + R];
        if (T < t0) return { p: pied, rot: [0, 0, 0] };
        if (T < t0 + 0.24) return { p: vol(T, t0, t0 + 0.24, pied, m, 0.1), rot: tourne(T, 14) };
        if (T < t0 + 0.7) return { p: vol(T, t0 + 0.24, t0 + 0.7, m, pied, 0.35), rot: tourne(T, -9) };
      }
      if (T < e.tape3) return { p: pied, rot: [0, 0, 0] };
      return { p: vol(T, e.tape3, e.tape3 + 0.6, pied, [0.3, 9.4, 0.4], 0.6), rot: tourne(T, 14) };
    }
    case "haut": return { p: vol(T, e.c.haut - 0.12, e.c.haut + 1.0, [0.1, 5.2, 3.9], [0.55, 2.6, -4.6], 2.2), rot: tourne(T, 9) };
    case "affiche1": return { p: [1.0, 3.0, 9.0], rot: [0.5, 0.4, 0.2] };
    case "affiche2": return { p: [0.75, R, 1.5], rot: [-0.3, -0.12, 0.16], etoile: true };
    case "compte": case "trois": return null;
    case "revenu": { const m = auVentre(PL.revenu, 0); return { p: vol(T, e.recu2 - 0.95, e.recu2, [0.9, 5.0, -3.4], m, 4.6), rot: T < e.recu2 ? tourne(T, 8) : [0.3, 0.5, 0] }; }
    case "vide": return null;
    case "herbe": return { p: auPied(PL.herbe, 0), rot: [0.3, 0.4, 0] };
    case "retire": {
      const a = auPied(PL.retire, PI);
      if (T < e.retire) return { p: a, rot: [0, 0, 0] };
      return { p: vol(T, e.retire, e.retire + 0.5, a, [0.75, 8.6, -0.2], 0.2), rot: tourne(T, 13) };
    }
    case "lobe": {
      const a: V3 = [-3.6, 7.4, -2.4], l: V3 = [TETE_LAMPE[0] - 0.1, TETE_LAMPE[1] + 0.63, TETE_LAMPE[2]], b = auPied(PL.propre, PI);
      if (T < e.ding) { const k = borne((T - (e.c.lobe - 0.1)) / (e.ding - e.c.lobe + 0.1)); return { p: vol(k, 0, 1, a, l, 1.0), rot: tourne(T, 4) }; }
      const k = borne((T - e.ding) / (e.pied - e.ding)); return { p: vol(k, 0, 1, l, [b[0], 0.52, b[2]], 0.75), rot: tourne(Math.min(T, e.pied), 4) };
    }
    case "propre": { const b = auPied(PL.propre, PI); return { p: [b[0], mel(0.52, R, k01(T, e.propre - 0.5, e.propre - 0.25)), b[2]], rot: tourne(e.pied, 4) }; }
    case "soirs": {
      const a = auPied(PL.soirs, PI), h: V3 = [-0.75, 8.3, 0.4];
      if (T < e.soir1) return { p: a, rot: [0, 0, 0] };
      if (T < e.soir1 + 0.45) return { p: vol(T, e.soir1, e.soir1 + 0.45, a, h, 0.5), rot: tourne(T, 12) };
      return { p: vol(T, e.soir1b - 0.6, e.soir1b, h, auVentre(PL.soirs, PI), 0.5), rot: tourne(Math.min(T, e.soir1b), 6) };
    }
    case "pluie": { const a = auPied(PL.soirs, PI); return { p: vol(T, e.pluie1, e.pluie1 + 0.5, a, [-0.75, 8.6, 0.2], 0.4), rot: T < e.pluie1 ? [0, 0, 0] : tourne(T, 12) }; }
    case "neige": return { p: vol(T, e.neige1 - 0.62, e.neige1, [-0.75, 8.2, -0.2], auVentre(PL.soirs, PI), 0.6), rot: tourne(Math.min(T, e.neige1), 6), neige: true };
    case "creve": {
      const b: V3 = [0.05, R, 7.25], k = k01(T, e.creve - 0.02, e.creve + 0.42), p: V3 = [b[0], mel(R, 0.11, k), b[2]];
      if (T > e.jette - 0.3) { const m = devantA(PL.creve, 0, 0, 1.3, 0.62); if (T < e.jette) return { p: vol(T, e.jette - 0.3, e.jette, p, [m[0], 2.55, PL.creve[2] + 0.1], 0), rot: [1.2 * k01(T, e.jette - 0.3, e.jette), 0, 0], plat: 1 }; return { p: vol(T, e.jette, e.jette + 0.6, [m[0], 2.55, PL.creve[2] + 0.1], [0.4, 8, -1], 0.6), rot: [1.2 - 6 * (T - e.jette), 0, 0.4], plat: 1 }; }
      return { p, rot: [0, 0, 0], plat: k };
    }
    case "rustine": {
      const a: V3 = [0.9, 8.6, -1.2], b: V3 = [0.35, R, 7.5], m: V3 = [0.12, R, 9.2], z: V3 = [0.02, R, 9.75];
      if (T < e.bond1) return { p: vol(T, e.c.rustine - 0.2, e.bond1, a, b, 1.6), rot: tourne(T, 8), etoile: true };
      const k = k01(T, e.bond1, e.bond1 + 0.5), q = 1 - (1 - borne((T - e.bond1 - 0.5) / 0.7)) ** 2, p: V3 = T < e.bond1 + 0.5 ? vol(T, e.bond1, e.bond1 + 0.5, b, m, 1.0) : [mel(m[0], z[0], q), R, mel(m[2], z[2], q)];
      const reste = (1 - k) * 5.5 + (1 - q) * 1.9; // l'étoile finit face à nous
      return { p, rot: [-reste, 0.12 * (1 - q), 0.18], etoile: true };
    }
    case "tire": {
      if (T < e.tire) return { p: pied, rot: [0.2, PI + 0.4, 0], etoile: true };
      return { p: vol(T, e.tire, e.tire + 0.78, pied, [0.7, 6.2, -2.6], 4.0), rot: [-6 * (T - e.tire) + 0.2, PI + 0.4, 0], etoile: true };
    }
    case "fauteuil": case "traces": case "terre": case "oeil": case "gaucher": return { p: BALLE_L, rot: [-0.35, 0.25, 0.2], etoile: true };
    case "rosa": case "vu": return s === "vu" ? { p: BALLE_L, rot: [-0.35, 0.25, 0.2], etoile: true } : { p: [0.35, R, -6.0], rot: [-0.3, 0.2, 0.15], etoile: true };
    case "moi": case "pas": return { p: [-0.1, R, -6.1], rot: [-0.3, 0.08, 0.15], etoile: true };
    case "boum": {
      const a = auPied(ADAM_B, PI);
      if (T < e.tirBoum) return { p: a, rot: [0.2, PI, 0], etoile: true };
      return T < e.boum ? { p: vol(T, e.tirBoum, e.boum, a, [0.25, 2.5, EP + R], 0.25), rot: tourne(T, 14), etoile: true } : { p: vol(T, e.boum, e.boum + 1.3, [0.25, 2.5, 0], [0.35, 1.9, -5.4], 1.1), rot: tourne(T, 6), etoile: true };
    }
    case "question": return { p: [0.06, BANC.h + R, 0.02], rot: [-0.25, 0.25, 0.1], etoile: true };
    default: return u < 0 ? null : null;
  }
}

// ------------------------------------------------------------------ Le fauteuil
export type Chaise = { p: V3; ry: number; /** bascule sur une roue (rad, > 0 : vers +x local) */ pen: number; roue: number; renverse?: boolean };
export const DEMI = 0.62;
/** L'arrêt : le fauteuil dérape vers la lucarne, puis bascule sur une roue. */
function derape(d: Donnees, T: number): Chaise {
  const e = E(d), a = e.tirFin + 0.12, k = k01(T, a, e.arret + 0.06), pen = 0.46 * k01(T, a + 0.12, e.arret) * (1 - k01(T, e.arret + 0.5, e.arret + 0.95));
  return { p: [mel(-1.15, 0.3, k), 0, -7.25], ry: mel(0.55, 0.0, k01(T, a, e.arret - 0.1)), pen, roue: 1.6 * k / DEMI };
}
export function chaise(d: Donnees, T: number): Chaise | null {
  const s = seg(d, T), e = E(d);
  if (["fauteuil", "traces", "terre", "oeil", "gaucher", "vu"].includes(s)) return { p: CHAISE_L, ry: 0.5, pen: 0, roue: 3.2 * (1 - Math.exp(-(T - e.c.fauteuil) / 9)) * 9 / 2.4, renverse: true };
  if (["rosa", "moi", "pas"].includes(s)) return { p: [2.5, 0, -6.3], ry: 0.35, pen: 0, roue: 0 };
  if (s === "boum" || s === "allez" || s === "chat") return { p: [0, 0, -6.2], ry: 0.06 * Math.sin(T * 1.7), pen: 0, roue: 0.2 * Math.sin(T * 1.7) };
  if (s === "arrete") return derape(d, T);
  if (s === "question") { const v = k01(T, e.tourne + 0.7, e.tourne + 1.3); return { p: [1.25, 0, 0.05], ry: PI + 0.1 + 0.72 * v, pen: 0, roue: 0.5 * v }; }
  return null;
}
/** Repère du fauteuil (sol, entre les roues ; +z = devant), bascule comprise. */
export function matChaise(c: Chaise): M4 {
  const B = tr(null, c.p, [0, c.ry, 0]);
  if (c.renverse) return tr(tr(B, [0, 0.66, 0]), [0, 0, 0], [0, 0, 1.52]);
  if (!c.pen) return B;
  const s = Math.sign(c.pen);
  return tr(tr(B, [s * DEMI, 0, 0], [0, 0, -c.pen]), [-s * DEMI, 0, 0]);
}

// ------------------------------------------------------------------ Lumières qui vivent
/** Lampadaire : s'allume un soir, clignote deux fois quand personne ne répond (jamais plus de 2 fois par seconde). */
export function lampe(d: Donnees, T: number): number {
  const e = E(d), s = seg(d, T);
  if (["crete", "personne", "renvoie", "seul", "pote"].includes(s)) return 0;
  if (s === "tape") return k01(T, e.soir, e.soir + 0.12) * (1 - 0.7 * k01(T, e.soir + 0.14, e.soir + 0.2) * (1 - k01(T, e.soir + 0.3, e.soir + 0.38)));
  if (s === "rien") { const b = (a: number) => k01(T, a, a + 0.08) * (1 - k01(T, a + 0.24, a + 0.36)); return 1 - 0.75 * b(e.toujours - 0.75) - 0.75 * b(e.toujours + 0.1); }
  if (s === "affiche1") return 0;
  return 1;
}
/** Lumière bleue des secours, au loin : une pulsation douce toutes les 0,9 s. */
export const bleu = (T: number): number => Math.pow(Math.max(0, Math.sin((T * 2 * PI) / 0.9)), 2);
