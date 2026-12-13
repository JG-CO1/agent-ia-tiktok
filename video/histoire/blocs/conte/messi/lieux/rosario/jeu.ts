/**
 * Lieu « rosario » — chorégraphie (module PUR, sans React) : chaque séquence liste ses rôles (personnage, tenue, taille, fenêtre de temps,
 * piste datée, action) et la trajectoire du ballon. Le Decor en tire les poses ; les plans en tirent les cadrages. Tout est fonction du temps.
 * Tenues des enfants et figurants : couleurs génériques unies, sans numéro ni inscription ; Messi enfant reconnaissable à sa PETITE taille.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { E_GRAND_MERE, E_LM, E_LM_ENFANT, E_LM_NEWELLS, E_PARENT, T_GRAND_MERE, T_LM_ARG_CAPITAINE, T_LM_ENFANT, T_LM_NEWELLS, T_MERE, T_PERE } from "../../cast";
import { R_BALLON } from "../../commun/ballon";
import { MAI, MED, NW, PI, POT } from "./histoire";
import { alea, arc, mel, surPiste, type Piste } from "./pure";

const R = R_BALLON;
type Ev = Record<string, number>;

// ------------------------------------------------------------------ Tenues des figurants (génériques)
const PE = ["#E3B38C", "#C98F66", "#8A5A3C", "#F0C9A8", "#A87048", "#D9A57E"];
const CH = ["#2A1C12", "#3A2A1C", "#17120F", "#5A3A22", "#6B4A2A"];
const enfant = (haut: string, bas: string, i: number): Tenue => ({ genre: "figurant", peau: PE[i % PE.length], haut, bas, chaussures: i % 2 ? "#F2F2F2" : "#2A2A2E", cheveux: CH[i % CH.length] });
export const T_FRERE1 = enfant("#2E7A55", "#3A3F4A", 1);
export const T_FRERE2 = enfant("#D9682E", "#46689E", 3);
export const T_AMI1 = enfant("#F2F2F2", "#2A2A30", 2);
export const T_AMI2 = enfant("#8A4FA0", "#3A3F4A", 4);
export const T_AMI3 = enfant("#3A6EC0", "#5A4A3A", 0);
const T_BLANC = (i: number) => enfant("#EEF0F2", "#23304F", i);
const T_ORANGE = (i: number) => enfant("#E8782E", "#2A2A30", i);
const T_NOB = (i: number): Tenue => ({ ...T_LM_NEWELLS, peau: PE[(i + 1) % PE.length], cheveux: CH[(i + 2) % CH.length] });
const T_PETIT = (i: number) => enfant(["#4A8AD0", "#E84A5A", "#5AB06A", "#F0A030"][i % 4], "#3A3F4A", i);
export const T_COACH: Tenue = { genre: "figurant", peau: "#C98F66", haut: "#2F3B52", bas: "#2F3B52", chaussures: "#F2F2F2", cheveux: "#2A2420" };
const T_DOC = (i: number): Tenue => ({ genre: i ? "dame" : "figurant", peau: PE[i + 2], haut: "#F3F5F7", bas: "#7C8AA0", bas2: "#7C8AA0", chaussures: "#E6E6E6", cheveux: i ? "#3A2A1E" : "#8A8A86" });

// ------------------------------------------------------------------ Types
export type Act = "auto" | "debout" | "frappe" | "parle" | "applaudit" | "pointe" | "assis" | "tete_basse" | "regarde_haut" | "injection" | "soucieux" | "bras_croises" | "joie" | "plonge";
export type Role = {
  id: string;
  tenue: Tenue;
  e: number;
  g: number;
  t0: number;
  t1: number;
  piste: Piste;
  ry?: number;
  regard?: V3 | ((T: number) => V3);
  act?: (T: number) => [Act, number] | null;
  /** hauteur du bassin (repère de l'avatar) pour « assis » */
  h?: number;
  op?: (T: number) => number;
};
export type EtatPerso = { id: string; tenue: Tenue; e: number; g: number; p: V3; ry: number; act: Act; k: number; v: number; dist: number; h: number; op: number };
export type EtatBallon = { p: V3; roule: number; lueur?: number };
type Seq = { roles: Role[]; ballon: Array<{ t0: number; t1: number; f: (T: number) => EtatBallon | null }> };

/** Fenêtres d'action : [début, fin, action] ; k = progression dans la fenêtre. */
const fen = (w: Array<[number, number, Act]>) => (T: number): [Act, number] | null => {
  for (const [a, b, x] of w) if (T >= a && T < b) return [x, (T - a) / (b - a)];
  return null;
};
/** Fenêtre de frappe centrée sur l'instant du contact (k = 0,55 au contact). */
const kick = (t: number, d = 0.42): [number, number, Act] => [t - 0.55 * d, t + 0.45 * d, "frappe"];
const fixe = (t0: number, t1: number, p: V3): Piste => [[t0, p[0], 0, p[2]], [t1, p[0], 0, p[2]]];
const P = (t: number, x: number, z: number): [number, number, number, number] => [t, x, 0, z];
const B = (t: number, x: number, z: number, y = R): [number, number, number, number] => [t, x, y, z];
const roule = (pi: Piste) => (T: number): EtatBallon => {
  const s = surPiste(pi, T);
  return { p: s.p, roule: s.v * 0.32 };
};
const off = (o: V3, x: number, z: number): V3 => [o[0] + x, 0, o[2] + z];

/** Ballon au pied d'un rôle (devant lui, petites touches). */
function auPied(r: Role, T: number, avance = 0.55): EtatBallon {
  const s = surPiste(r.piste, T);
  const a = avance + (s.v > 0.5 ? 0.22 * Math.abs(Math.sin(s.dist * 1.6)) : 0);
  return { p: [s.p[0] + Math.sin(s.cap) * a, R, s.p[2] + Math.cos(s.cap) * a], roule: s.v * 0.32 };
}
/** Tir : arc de `a` à `b` puis chute derrière la ligne. */
const tir = (t: number, a: V3, b: V3, d: number, h: number) => (T: number): EtatBallon => {
  const k = (T - t) / d;
  if (k <= 0) return { p: a, roule: 0 };
  if (k < 1) return { p: arc(a, b, h, k), roule: 3 };
  const k2 = Math.min(1, (k - 1) * d / 0.35);
  return { p: [b[0], mel(b[1], R, k2), b[2]], roule: 0.4 * (1 - k2) };
};

// ================================================================== Séquences
function construire(ev: Ev): Seq {
  const roles: Role[] = [];
  const ballon: Seq["ballon"] = [];
  const add = (r: Role) => (roles.push(r), r);

  // ---------------------------------------------------------------- A : scène 0, la rue (le petit garçon court derrière le ballon)
  {
    const a = ev.r0_garcon;
    const b = ev.r0_ballon;
    const t1 = ev.r0_hormone;
    add({ id: "f1", tenue: T_FRERE1, e: 0.82, g: 1, t0: a - 0.6, t1, piste: [P(a - 1, 13.5, -2.6), P(a + 0.3, 13.5, -2.6), P(a + 1.8, 10, -1), P(b + 2.2, 15, 1.4)], ry: -PI / 2, regard: [3, 0, 2], act: fen([kick(a - 0.02)]) });
    add({ id: "a1", tenue: T_AMI1, e: 0.8, g: 2, t0: a - 0.6, t1, piste: [P(a - 1, 3.4, 3.6), P(a + 1.35, 3.4, 3.6), P(a + 2.6, 5.5, 4.8), P(b + 2.2, 10, 4)], regard: [-3, 0, 0], act: fen([kick(a + 1.05)]) });
    add({ id: "f2", tenue: T_FRERE2, e: 0.78, g: 3, t0: a - 0.6, t1, piste: [P(a - 1, -5.6, -2.2), P(a + 2.25, -5.6, -2.2), P(a + 3.2, -3, -0.6), P(b + 2.2, 8, -0.8)], regard: [2, 0, 2], act: fen([kick(a + 2.12)]) });
    add({ id: "a2", tenue: T_AMI2, e: 0.74, g: 4, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [17.5, 0, 0.6]), regard: (T) => [T, 0, 1] as V3 });
    const lm = add({ id: "lm", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.6, t1, piste: [P(a - 1, -9.5, 5), P(a + 0.5, -9.5, 5), P(a + 1.6, -3.2, 3.6), P(a + 2.5, -1.6, 2.0), P(b, 0.8, 1.2), P(b + 2.1, 12.5, 2.4)] });
    const pi: Piste = [B(a - 1, 12.9, -2.5), B(a, 12.9, -2.5), B(a + 0.7, 3.9, 3.4), B(a + 1.05, 3.7, 3.4), B(a + 1.75, -4.9, -1.9), B(a + 2.12, -5.0, -2.0), B(b - 0.25, 0.9, 1.1), B(b - 0.02, 1.35, 1.2)];
    ballon.push({ t0: a - 1, t1: b, f: roule(pi) });
    ballon.push({ t0: b, t1, f: (T) => auPied(lm, T, 0.55) });
  }
  // ---------------------------------------------------------------- S : scène 0, l'ombre plus courte (rang contre le mur du terrain vague)
  {
    const a = ev.r0_hormone;
    const t1 = ev.r0_nom;
    const z = POT.mur - 2.2;
    [["f1", T_FRERE1, 0.82, 41], ["a1", T_AMI1, 0.8, 43.6], ["lm", T_LM_ENFANT, E_LM_ENFANT, 46.0], ["f2", T_FRERE2, 0.78, 48.3], ["a2", T_AMI2, 0.74, 50.8]].forEach(([id, t, e, x], i) =>
      add({ id: id as string, tenue: t as Tenue, e: e as number, g: i + 1, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [x as number, 0, z]), ry: PI, act: id === "lm" ? fen([[a + 1.4, t1, "tete_basse"]]) : undefined }),
    );
  }
  // ---------------------------------------------------------------- Q : scène 1, ouverture (vie du quartier, enfants qui jouent au loin sur le terrain vague)
  {
    const a = ev.r1_debut - 0.6;
    const t1 = ev.r1_freres;
    const c = POT.c;
    [T_AMI1, T_AMI2, T_AMI3, T_FRERE2, T_FRERE1].forEach((t, i) => {
      const pi: Piste = [];
      for (let k = 0; k <= 8; k++) {
        const ang = i * 1.3 + k * 0.9 + alea(i * 7 + k) * 0.8;
        pi.push(P(a + k * ((t1 - a) / 8), c[0] + Math.cos(ang) * (6 + i * 1.6), c[2] + Math.sin(ang) * (5 + alea(i + k) * 4)));
      }
      add({ id: `q${i}`, tenue: t, e: 0.74 + i * 0.02, g: 10 + i, t0: a, t1, piste: pi });
    });
    const pb: Piste = [];
    for (let k = 0; k <= 10; k++) pb.push(B(a + k * ((t1 - a) / 10), c[0] + Math.cos(k * 1.7) * 7, c[2] + Math.sin(k * 2.3) * 6));
    ballon.push({ t0: a, t1, f: roule(pb) });
  }
  // ---------------------------------------------------------------- B2 : les grands frères jouent dans la rue, le petit Lionel les suit puis dribble
  {
    const a = ev.r1_freres;
    const p = ev.r1_petit;
    const t1 = ev.r1_selon;
    add({ id: "f1", tenue: T_FRERE1, e: 0.82, g: 1, t0: a - 0.1, t1, piste: [P(a - 1, -10, -2), P(p, -10, -2), P(t1, -19, -2.8)], ry: -PI / 2 - 0.3, regard: [-19, 0, 2], act: fen([kick(a + 0.3)]) });
    add({ id: "f2", tenue: T_FRERE2, e: 0.78, g: 3, t0: a - 0.1, t1, piste: [P(a - 1, -20, 2.6), P(p + 0.8, -20, 2.6), P(p + 1.5, -19.2, 1.0), P(t1, -22.5, 0.4)], regard: [-12, 0, 3], act: fen([kick(a + 1.6), [p + 1.35, p + 1.75, "plonge"]]) });
    add({ id: "a1", tenue: T_AMI1, e: 0.8, g: 2, t0: a - 0.1, t1, piste: [P(a - 1, -25.5, -2), P(p + 2.0, -25.5, -2), P(p + 2.7, -24, -0.2), P(t1, -26.5, -0.6)], regard: [-14, 0, 1], act: fen([[p + 2.55, p + 2.95, "plonge"]]) });
    add({ id: "a2", tenue: T_AMI2, e: 0.76, g: 4, t0: a - 0.1, t1, piste: [P(a - 1, -11, 4.4), P(p, -11, 4.4), P(t1, -19, 3.8)], regard: [-20, 0, 2], act: fen([kick(a + 2.8)]) });
    add({ id: "a3", tenue: T_AMI3, e: 0.74, g: 6, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-31, 0, 0.4]), regard: [-10, 0, 0] });
    const lm = add({ id: "lm", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.1, t1, piste: [P(a - 1, -3, 6), P(a + 1.5, -11.5, 5.2), P(a + 2.4, -15, 3.8), P(a + 3.0, -14, 2.2), P(p - 0.1, -13.7, 1.0), P(p + 1.4, -18.4, 0.0), P(p + 2.0, -20.6, 1.6), P(p + 2.8, -24.2, 0.6), P(t1, -29.5, -0.2)] });
    const pi: Piste = [B(a - 1, -10.6, -1.8), B(a + 0.3, -10.6, -1.8), B(a + 1.0, -19.4, 2.1), B(a + 1.6, -19.5, 2.2), B(a + 2.3, -11.6, 3.9), B(a + 2.8, -11.7, 3.9), B(p - 0.15, -14.1, 1.0)];
    ballon.push({ t0: a - 1, t1: p - 0.1, f: roule(pi) });
    ballon.push({ t0: p - 0.1, t1, f: (T) => auPied(lm, T, 0.5) });
  }
  // ---------------------------------------------------------------- B3 : club du quartier, slalom entre les plots (4 ans)
  {
    const a = ev.r1_selon;
    const t1 = ev.r1_jour;
    const pi: Piste = [P(a - 0.5, -116, 4)];
    for (let k = 0; k <= 6; k++) pi.push(P(a + 0.4 + k * 0.82, -112 + k * 4, 4 + (k % 2 ? 1.5 : -1.5)));
    pi.push(P(t1, -86, 4.5));
    const lm = add({ id: "lm", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.1, t1, piste: pi });
    ballon.push({ t0: a - 0.5, t1, f: (T) => auPied(lm, T, 0.5) });
    [0, 1, 2].forEach((i) => add({ id: `p${i}`, tenue: T_PETIT(i), e: 0.6 + i * 0.03, g: 20 + i, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-119 - i * 1.6, 0, 4.2 + (i % 2) * 0.4]), ry: PI / 2, regard: (T) => surPiste(pi, T).p }));
    add({ id: "p3", tenue: T_PETIT(3), e: 0.64, g: 24, t0: a - 0.1, t1, piste: [P(a - 1, -90, 9), P(t1, -116, 9)] });
    add({ id: "coach", tenue: T_COACH, e: 1.0, g: 30, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-103, 0, -3]), regard: (T) => surPiste(pi, T).p, act: fen([[a - 1, t1, "bras_croises"]]) });
  }
  // ---------------------------------------------------------------- B4 : l'équipe des plus âgés… il manque un joueur
  {
    const a = ev.r1_jour;
    const t1 = ev.r1_gm;
    const xs = [-110, -107, -104, -98, -95, -92, -89];
    xs.forEach((x, i) => add({ id: `o${i}`, tenue: T_BLANC(i), e: 0.72 + alea(i * 3) * 0.08, g: 40 + i, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [x, 0, -5]), ry: 0 }));
    add({ id: "coach", tenue: T_COACH, e: 1.0, g: 30, t0: a - 0.1, t1, piste: [P(a - 1, -106, 1.6), P(a + 0.4, -106, 1.6), P(a + 2.2, -100.5, 1.8), P(t1, -100.5, 1.8)], ry: PI, act: fen([[a + 2.2, t1, "pointe"]]) });
    ballon.push({ t0: a - 1, t1, f: () => ({ p: [-101, R, -5], roule: 0 }) });
  }
  // ---------------------------------------------------------------- B5 : la grand-mère parle à l'entraîneur, au portail
  {
    const a = ev.r1_gm;
    const t1 = ev.r1_joue;
    add({ id: "gm", tenue: T_GRAND_MERE, e: E_GRAND_MERE, g: 50, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-63.4, 0, 4.0]), ry: -PI / 2, act: fen([[a - 1, t1, "parle"]]) });
    add({ id: "coach", tenue: T_COACH, e: 1.0, g: 30, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-68.2, 0, 4.0]), ry: PI / 2, act: fen([[a + 1.4, t1, "bras_croises"]]) });
    add({ id: "lm", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-63.6, 0, 6.3]), ry: -PI / 2 - 0.35 });
    ballon.push({ t0: a - 1, t1, f: () => ({ p: [-64.3, R, 6.6], roule: 0 }) });
    [0, 1, 2].forEach((i) => add({ id: `o${i}`, tenue: T_BLANC(i), e: 0.74 + i * 0.02, g: 40 + i, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-80 - i * 3, 0, -2 + i * 2.5]), regard: [-64, 0, 4] }));
  }
  // ---------------------------------------------------------------- B6 : il joue bien (dribble au milieu des plus grands, but) ; la grand-mère applaudit
  {
    const a = ev.r1_joue;
    const t1 = ev.r1_huit;
    const ts = a + 3.0;
    const lm = add({ id: "lm", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.1, t1, piste: [P(a - 1, -104, -1), P(a + 0.9, -95, 1.6), P(a + 1.6, -90, -0.6), P(a + 2.3, -84, 1.2), P(ts - 0.05, -77.5, 0.2), P(ts + 0.6, -76.5, 0.1), P(t1, -76.5, 0.1)], act: fen([kick(ts), [ts + 0.5, t1, "joie"]]) });
    add({ id: "o0", tenue: T_BLANC(0), e: 0.78, g: 40, t0: a - 0.1, t1, piste: [P(a - 1, -96, -2), P(a + 0.7, -96, -2), P(a + 1.1, -95, 0.8), P(t1, -92, 1.6)], act: fen([[a + 0.75, a + 1.15, "plonge"]]) });
    add({ id: "o1", tenue: T_BLANC(1), e: 0.76, g: 41, t0: a - 0.1, t1, piste: [P(a - 1, -88, 3), P(a + 1.3, -88, 3), P(a + 1.75, -89.2, 0.6), P(t1, -86, 0)], act: fen([[a + 1.45, a + 1.85, "plonge"]]) });
    add({ id: "o2", tenue: T_BLANC(2), e: 0.8, g: 42, t0: a - 0.1, t1, piste: [P(a - 1, -81, -2.5), P(a + 2.0, -81, -2.5), P(a + 2.45, -83.2, 0.2), P(t1, -80, 1)], act: fen([[a + 2.15, a + 2.55, "plonge"]]) });
    add({ id: "o3", tenue: T_ORANGE(3), e: 0.76, g: 43, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-71.2, 0, 0]), regard: (T) => surPiste(lm.piste, T).p, act: fen([[ts + 0.05, ts + 0.6, "plonge"]]) });
    add({ id: "o4", tenue: T_ORANGE(4), e: 0.74, g: 44, t0: a - 0.1, t1, piste: [P(a - 1, -104, -10), P(t1, -86, -9)] });
    add({ id: "o5", tenue: T_ORANGE(5), e: 0.78, g: 45, t0: a - 0.1, t1, piste: [P(a - 1, -98, -13), P(t1, -84, -12)] });
    add({ id: "gm", tenue: T_GRAND_MERE, e: E_GRAND_MERE, g: 50, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [-80, 0, 23.2]), ry: PI, act: fen([[ts + 0.3, t1, "applaudit"]]) });
    ballon.push({ t0: a - 1, t1: ts, f: (T) => auPied(lm, T, 0.5) });
    ballon.push({ t0: ts, t1, f: tir(ts, [-77.0, R, 0.2], [-69.0, 1.1, -0.8], 0.45, 0.5) });
  }
  // ---------------------------------------------------------------- B7 : à huit ans, club de jeunes en rouge et noir (générique)
  {
    const a = ev.r1_huit;
    const t1 = ev.r1_chose;
    const o = NW;
    const ts = a + 3.65;
    const lm = add({ id: "lm8", tenue: T_LM_NEWELLS, e: E_LM_NEWELLS, g: 5, t0: a - 0.1, t1, piste: [P(a - 1, o[0] + 6, 6), P(a + 0.9, o[0] + 9, 4), P(a + 2.3, o[0] + 20, 1), P(ts - 0.05, o[0] + 26.6, -0.4), P(ts + 0.7, o[0] + 27.6, -0.6), P(t1, o[0] + 27.6, -0.6)], act: fen([kick(ts), [ts + 0.55, t1, "joie"]]) });
    add({ id: "n0", tenue: T_NOB(0), e: 0.72, g: 60, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + 2.4, 0, 0]), regard: (T) => surPiste(lm.piste, T).p, act: fen([kick(a + 0.25)]) });
    add({ id: "n1", tenue: T_NOB(1), e: 0.7, g: 61, t0: a - 0.1, t1, piste: [P(a - 1, o[0] + 15, -2.5), P(a + 1.6, o[0] + 15, -2.5), P(a + 2.0, o[0] + 16.2, 0.4), P(t1, o[0] + 14, 1.6)], act: fen([[a + 1.7, a + 2.1, "plonge"]]) });
    add({ id: "n2", tenue: T_NOB(2), e: 0.74, g: 62, t0: a - 0.1, t1, piste: [P(a - 1, o[0] + 23, 3.4), P(a + 2.6, o[0] + 23, 3.4), P(a + 3.0, o[0] + 24, 0.6), P(t1, o[0] + 22.5, 0.4)], act: fen([[a + 2.7, a + 3.1, "plonge"]]) });
    add({ id: "n3", tenue: enfant("#2A2A30", "#1C1C1E", 3), e: 0.74, g: 63, t0: a - 0.1, t1, piste: [P(a - 1, o[0] + 33, 0), P(ts + 0.1, o[0] + 33, 0), P(ts + 0.5, o[0] + 33, 1.8)], regard: (T) => surPiste(lm.piste, T).p, act: fen([[ts + 0.1, ts + 0.6, "plonge"]]) });
    add({ id: "n4", tenue: T_NOB(4), e: 0.71, g: 64, t0: a - 0.1, t1, piste: [P(a - 1, o[0] - 2, -9), P(t1, o[0] + 12, -7)] });
    add({ id: "n5", tenue: T_NOB(5), e: 0.73, g: 65, t0: a - 0.1, t1, piste: [P(a - 1, o[0] + 8, -11), P(t1, o[0] + 20, -9)] });
    add({ id: "coach", tenue: T_COACH, e: 1.0, g: 31, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + 12, 0, -24.5]), regard: (T) => surPiste(lm.piste, T).p, act: fen([[a - 1, t1, "bras_croises"]]) });
    ballon.push({ t0: a - 1, t1: a + 0.25, f: () => ({ p: [o[0] + 3.0, R, 0.3], roule: 0 }) });
    ballon.push({ t0: a + 0.25, t1: a + 0.9, f: roule([B(a + 0.25, o[0] + 3.0, 0.3), B(a + 0.9, o[0] + 9.4, 3.6)]) });
    ballon.push({ t0: a + 0.9, t1: ts, f: (T) => auPied(lm, T, 0.52) });
    ballon.push({ t0: ts, t1, f: tir(ts, [o[0] + 27.1, R, -0.45], [o[0] + 34.8, 1.7, 1.6], 0.5, 0.9) });
  }
  // ---------------------------------------------------------------- B8 : la rangée d'enfants, il est nettement plus petit
  {
    const a = ev.r1_chose;
    const t1 = ev.r1_medecins;
    const o = NW;
    const rang: Array<[string, Tenue, number, number]> = [["n0", T_NOB(0), 0.72, -7.6], ["n1", T_NOB(1), 0.7, -5.0], ["n2", T_NOB(2), 0.74, -2.4], ["n4", T_NOB(4), 0.71, 0.2], ["lm8", T_LM_NEWELLS, E_LM_NEWELLS, 2.8], ["n5", T_NOB(5), 0.73, 5.4], ["n3", T_NOB(3), 0.75, 8.0]];
    rang.forEach(([id, t, e, x], i) => add({ id, tenue: t, e, g: 60 + i, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + x, 0, 0]), ry: 0, act: id === "lm8" ? fen([[ev.r1_petit2 + 0.3, t1, "tete_basse"]]) : undefined }));
  }
  // ---------------------------------------------------------------- B9 : cabinet médical
  {
    const a = ev.r1_medecins;
    const t1 = ev.r1_parents;
    const o = MED;
    add({ id: "doc1", tenue: T_DOC(0), e: 1.0, g: 70, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] - 0.6, 0, -6.0]), ry: -2.4, act: fen([[ev.r1_cause - 0.3, t1, "pointe"]]) });
    add({ id: "doc2", tenue: T_DOC(1), e: 0.96, g: 71, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + 4.4, 0, -5.2]), regard: [o[0] + 6.4, 0, -7.6] });
    add({ id: "lmm", tenue: T_LM_ENFANT, e: E_LM_ENFANT + 0.03, g: 5, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + 6.4, 0, -7.7]), ry: -0.25 });
    add({ id: "mere", tenue: T_MERE, e: E_PARENT, g: 72, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + 1.6, 0, -1.6]), regard: [o[0] - 3, 0, -9] });
  }
  // ---------------------------------------------------------------- B10 : à la maison, le soir : traitement, injection
  {
    const a = ev.r1_parents;
    const t1 = ev.r1_cout;
    const o = MAI;
    const ti = ev.r1_injection;
    add({ id: "pere", tenue: T_PERE, e: E_PARENT, g: 80, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] - 0.6, 0, -4.3]), ry: 0, h: 1.15, act: fen([[a - 1, t1, "assis"]]) });
    add({ id: "mere", tenue: T_MERE, e: E_PARENT, g: 81, t0: a - 0.1, t1, piste: [P(a - 1, o[0] + 1.0, -6.4), P(ev.r1_soir + 0.2, o[0] + 1.0, -6.4), P(ti - 1.0, o[0] - 5.2, -5.4), P(ti - 0.3, o[0] - 5.2, -2.6), P(t1, o[0] - 5.2, -2.6)], ry: 0.93, act: fen([[ti - 0.2, ti + 1.6, "injection"]]) });
    add({ id: "lmh", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] - 3.6, 0, -1.4]), ry: PI / 2, h: 1.85, act: fen([[a - 1, t1, "assis"]]) });
  }
  // ---------------------------------------------------------------- B11 : le prix du médicament (pièces qui diminuent)
  {
    const a = ev.r1_cout;
    const t1 = ev.r1_continuer;
    const o = MAI;
    add({ id: "pere", tenue: T_PERE, e: E_PARENT, g: 80, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] - 1.4, 0, -4.3]), ry: 0, h: 1.15, act: fen([[a - 1, ev.r1_payer, "assis"], [ev.r1_payer, t1, "soucieux"]]) });
    add({ id: "mere", tenue: T_MERE, e: E_PARENT, g: 81, t0: a - 0.1, t1, piste: fixe(a - 1, t1, [o[0] + 1.6, 0, -4.3]), ry: -0.15, h: 1.15, act: fen([[a - 1, ev.r1_dollars, "assis"], [ev.r1_dollars, t1, "soucieux"]]) });
  }
  // ---------------------------------------------------------------- B12 : la berge, l'enfant regarde l'horizon ; le ballon roule vers l'eau
  {
    const a = ev.r1_continuer;
    const t1 = ev.r1_fin;
    add({ id: "lmf", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: a - 0.1, t1, piste: [P(a - 1, 144.8, -4.3), P(a + 0.2, 144.8, -4.3), P(a + 1.9, 147.6, -4.6), P(t1, 147.6, -4.6)], ry: PI / 2 });
    ballon.push({ t0: a - 1, t1, f: roule([B(a - 1, 143.4, -3.0), B(a + 0.2, 143.4, -3.0), B(a + 2.6, 147.6, -3.4), B(a + 3.4, 148.8, -3.6)]) });
  }
  // ---------------------------------------------------------------- Z : scène 6, le terrain vague au coucher du soleil
  {
    const c = POT.c;
    const a = ev.r6_fond;
    ballon.push({ t0: a - 1, t1: ev.r6_rues, f: () => ({ p: [c[0], R, c[2]], roule: 0 }) });
    // Z2 : l'enfant joue avec des garçons plus grands
    const b = ev.r6_rues;
    const tb = ev.r6_ocean;
    const ts = b + 4.4;
    const lm = add({ id: "lmz", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: b - 0.1, t1: tb, piste: [P(b - 1, c[0] + 0.6, c[2] + 0.4), P(b + 0.2, c[0] + 0.6, c[2] + 0.4), P(b + 1.3, c[0] - 4.5, c[2] + 2.2), P(b + 2.2, c[0] - 8.5, c[2] - 1.2), P(b + 3.2, c[0] - 12.5, c[2] + 1.0), P(ts - 0.05, c[0] - 14.4, c[2] + 0.1), P(ts + 0.5, c[0] - 14.8, c[2]), P(tb, c[0] - 14.8, c[2])], act: fen([kick(ts), [ts + 0.45, tb, "joie"]]) });
    add({ id: "f1", tenue: T_FRERE1, e: 0.82, g: 1, t0: b - 0.1, t1: tb, piste: [P(b - 1, c[0] - 4, c[2] + 3.6), P(b + 1.1, c[0] - 4, c[2] + 3.6), P(b + 1.5, c[0] - 4.6, c[2] + 2.0), P(tb, c[0] - 9, c[2] + 3)], act: fen([[b + 1.2, b + 1.6, "plonge"]]) });
    add({ id: "f2", tenue: T_FRERE2, e: 0.78, g: 3, t0: b - 0.1, t1: tb, piste: [P(b - 1, c[0] - 8.6, c[2] - 3.4), P(b + 1.9, c[0] - 8.6, c[2] - 3.4), P(b + 2.3, c[0] - 8.6, c[2] - 1.6), P(tb, c[0] - 11, c[2] - 2.4)], act: fen([[b + 2.0, b + 2.4, "plonge"]]) });
    add({ id: "a1", tenue: T_AMI1, e: 0.8, g: 2, t0: b - 0.1, t1: tb, piste: [P(b - 1, c[0] - 12, c[2] + 3.2), P(b + 2.9, c[0] - 12, c[2] + 3.2), P(b + 3.3, c[0] - 12.6, c[2] + 1.6), P(tb, c[0] - 13.5, c[2] + 2.4)], act: fen([[b + 3.0, b + 3.4, "plonge"]]) });
    add({ id: "a2", tenue: T_AMI2, e: 0.76, g: 4, t0: b - 0.1, t1: tb, piste: fixe(b - 1, tb, [c[0] - 17, 0, c[2]]), regard: (T) => surPiste(lm.piste, T).p, act: fen([[ts + 0.05, ts + 0.6, "plonge"]]) });
    add({ id: "a3", tenue: T_AMI3, e: 0.76, g: 6, t0: b - 0.1, t1: tb, piste: [P(b - 1, c[0] + 4, c[2] + 5), P(tb, c[0] - 6, c[2] + 6)] });
    ballon.push({ t0: b, t1: ts, f: (T) => (T < b + 0.2 ? { p: [c[0], R, c[2]], roule: 0 } : auPied(lm, T, 0.5)) });
    ballon.push({ t0: ts, t1: tb, f: tir(ts, [c[0] - 14.0, R, c[2] + 0.1], [c[0] - 16.9, 1.0, c[2] - 0.6], 0.4, 0.5) });
    // Z3-Z4 : l'avion passe, puis l'averse et la lumière dorée ; les enfants s'arrêtent
    const d = ev.r6_ocean;
    const g = ev.r6_garcon;
    const reg = (T: number) => (T < ev.r6_finales ? "regarde_haut" : "debout") as "regarde_haut" | "debout";
    const pos: Array<[string, Tenue, number, number, number]> = [["f1", T_FRERE1, 0.82, -8.4, 2.4], ["f2", T_FRERE2, 0.78, -9.5, -5.0], ["a1", T_AMI1, 0.8, -3.2, -6.2], ["a2", T_AMI2, 0.76, -13, -1.2], ["a3", T_AMI3, 0.76, 1.5, 1.6]];
    // pendant le passage de l'avion (au sud), tous lèvent la tête vers lui ; ensuite ils se tournent vers le centre
    const fi = ev.r6_finales;
    pos.forEach(([id, t, e, x, z], i) => add({ id, tenue: t, e, g: i + 1, t0: d - 0.1, t1: g, piste: fixe(d - 1, g, [c[0] + x, 0, c[2] + z]), regard: (T) => (T < fi ? [c[0] + x * 0.4, 0, c[2] - 80] : [c[0] - 2, 0, c[2]]) as V3, act: (T) => [reg(T), 0] }));
    const pz: Piste = [P(d - 1, c[0] - 5.5, c[2] + 0.4), P(fi, c[0] - 5.5, c[2] + 0.4), P(fi + 1.3, c[0] - 1.2, c[2] + 0.2), P(g, c[0] - 1.2, c[2] + 0.2)];
    add({ id: "lmz", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: d - 0.1, t1: g, piste: pz, regard: (T) => (T < fi ? [c[0] - 5, 0, c[2] - 80] : [c[0] - 20, 0, c[2]]) as V3, act: (T) => (T < fi ? ["regarde_haut", 0] : null) });
    ballon.push({ t0: d, t1: g, f: (T) => (T < fi ? { p: [c[0] - 6.3, R, c[2] + 0.5], roule: 0 } : T < fi + 1.3 ? auPied({ ...lm, piste: [P(fi, c[0] - 5.5, c[2] + 0.4), P(fi + 1.3, c[0] - 1.2, c[2] + 0.2)] } as Role, T, 0.5) : { p: [c[0] - 1.9 + 0.0, R, c[2] + 0.25], roule: 0 }) });
    // Z5-Z6 : l'enfant et la silhouette adulte côte à côte face au couchant, le ballon entre eux
    const z1 = ev.r6_garcon;
    const fin = ev.r6_football + 14;
    add({ id: "lmz", tenue: T_LM_ENFANT, e: E_LM_ENFANT, g: 5, t0: z1 - 0.1, t1: fin, piste: fixe(z1 - 1, fin, [c[0] - 1.6, 0, c[2] + 1.6]), ry: -PI / 2 - 0.12 });
    add({ id: "adulte", tenue: T_LM_ARG_CAPITAINE, e: E_LM, g: 9, t0: z1 - 0.1, t1: fin, piste: fixe(z1 - 1, fin, [c[0] - 1.6, 0, c[2] - 1.6]), ry: -PI / 2 + 0.12, op: (T) => Math.min(1, Math.max(0, (T - z1 + 0.1) / 0.8)) });
    ballon.push({ t0: z1, t1: fin, f: () => ({ p: [c[0] - 2.5, R, c[2] + 0.0], roule: 0 }) });
  }
  return { roles, ballon };
}

const memo = new WeakMap<Ev, Seq>();
const seq = (ev: Ev) => {
  let s = memo.get(ev);
  if (!s) {
    s = construire(ev);
    memo.set(ev, s);
  }
  return s;
};

/** Personnages animés présents à l'instant T. */
export function persos(T: number, ev: Ev): EtatPerso[] {
  const out: EtatPerso[] = [];
  // un même personnage peut figurer dans deux séquences qui se recouvrent de quelques dixièmes : on garde la plus récente
  const actifs = new Map<string, Role>();
  for (const r of seq(ev).roles) if (T >= r.t0 && T < r.t1 && (!actifs.has(r.id) || actifs.get(r.id)!.t0 < r.t0)) actifs.set(r.id, r);
  for (const r of actifs.values()) {
    const s = surPiste(r.piste, T);
    const ac = r.act?.(T) ?? null;
    let act: Act = ac ? ac[0] : "auto";
    const k = ac ? ac[1] : 0;
    let ry = s.cap;
    const bouge = s.v > 0.35;
    if (!bouge) {
      if (r.regard) {
        const g = typeof r.regard === "function" ? r.regard(T) : r.regard;
        ry = Math.atan2(g[0] - s.p[0], g[2] - s.p[2]);
      } else if (r.ry !== undefined) ry = r.ry;
      if (act === "auto") act = "debout";
    }
    out.push({ id: `rosario.${r.id}`, tenue: r.tenue, e: r.e, g: r.g, p: [s.p[0], 0, s.p[2]], ry, act, k, v: s.v, dist: s.dist, h: r.h ?? 1.2, op: r.op ? r.op(T) : 1 });
  }
  return out;
}
/** Le ballon du lieu à l'instant T (null : aucun). */
export function ballonR(T: number, ev: Ev): EtatBallon | null {
  for (const b of seq(ev).ballon) if (T >= b.t0 && T < b.t1) return b.f(T);
  return null;
}
/** Position d'un personnage (pour les cadrages) ; repli fourni. */
export function ou(T: number, ev: Ev, id: string, repli: V3): V3 {
  const p = persos(T, ev).find((x) => x.id === `rosario.${id}`);
  return p ? p.p : repli;
}
export { off };
