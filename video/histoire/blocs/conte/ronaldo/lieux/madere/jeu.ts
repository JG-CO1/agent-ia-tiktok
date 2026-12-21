/**
 * Lieu « madere » — chorégraphie (module PUR, sans React ; structure copiée et adaptée du lieu « rosario » de la vidéo Messi) : chaque
 * séquence liste ses rôles (personnage, tenue, taille, fenêtre de temps, piste datée, action) et la trajectoire du ballon. Le Decor en tire
 * les poses ; les plans en tirent les cadrages. Tout est fonction du temps. Dans le décor B (l'île), la hauteur des personnages et du ballon
 * suit le sol en pente (solB). Tenues des figurants : couleurs génériques unies, sans numéro ni inscription.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { E_CR, E_CR_ADO, E_CR_ENFANT, E_CR_MADERE_CLUB, E_PARENT, T_CR_ENFANT, T_CR_MADERE_CLUB, T_CR_PORTUGAL_CAPITAINE, T_CR_SPORTING, T_FRATRIE_1, T_FRATRIE_2, T_MERE, T_PERE } from "../../cast";
import { R_BALLON } from "../../commun/ballon";
import { CANAPE, CUISINIERE, TABLE_M } from "./monde";
import { CLOISON, CLUB, FEN, MAI, MAISON, PI, TERRE, VES, Y0, decorDe, solB } from "./histoire";
import { alea, arc, mel, surPiste, type Piste } from "./pure";

const R = R_BALLON;
type Ev = Record<string, number>;

// ------------------------------------------------------------------ Tenues des figurants (génériques)
const PEAUX = ["#E3B38C", "#C98F66", "#8A5A3C", "#F0C9A8", "#A87048", "#D9A57E"];
const CHEV = ["#2A1C12", "#3A2A1C", "#17120F", "#5A3A22", "#6B4A2A"];
const enfant = (haut: string, bas: string, i: number): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures: i % 2 ? "#F2F2F2" : "#2A2A2E", cheveux: CHEV[i % CHEV.length] });
export const T_FRERE3 = enfant("#5AA05A", "#3A3F4A", 1);
export const T_ADO: Tenue = { ...T_CR_SPORTING, haut: "#34557A", bas: "#3A3F4A", chaussures: "#F2F2F2", sac: "#7A5230" };
export const T_MERE_TABLIER: Tenue = { ...T_MERE, tablier: "#F2F0E8" };
export const T_PARRAIN: Tenue = { genre: "figurant", peau: "#C99A72", haut: "#7A7E86", bas: "#3A3F4A", chaussures: "#2A2420", cheveux: "#2A2A2A" };
const T_GRAND = (i: number) => enfant(["#E8E8E4", "#D9682E", "#8A4FA0", "#2E7A55", "#C8A040"][i % 5], ["#2A2A30", "#3A3F4A", "#46689E"][i % 3], i + 2);
const T_CLUB = (i: number): Tenue => ({ ...T_CR_MADERE_CLUB, peau: PEAUX[(i + 1) % PEAUX.length], cheveux: CHEV[(i + 2) % CHEV.length] });
const T_ADV = (i: number): Tenue => enfant("#5AA0D8", "#23304F", i + 3);
const T_GARDIEN = (i: number): Tenue => enfant("#E8782E", "#2A2A30", i);
const T_COACH: Tenue = { genre: "figurant", peau: "#C98F66", haut: "#2F3B52", bas: "#2F3B52", chaussures: "#F2F2F2", cheveux: "#2A2420" };
const T_PASSANT = (i: number): Tenue =>
  i % 3 === 1
    ? { genre: "dame", peau: PEAUX[i % 6], haut: ["#C0607A", "#E8B04A", "#6E86A6"][i % 3], bas: "#5A5A6A", bas2: "#5A5A6A", chaussures: "#3A3A3A", cheveux: CHEV[i % 5] }
    : { genre: "figurant", peau: PEAUX[(i + 2) % 6], haut: ["#F2F2EC", "#2E5A8A", "#8A3A2E", "#4A7A4A"][i % 4], bas: ["#3A3F4A", "#C9B48A", "#2A2A30"][i % 3], chaussures: "#2A2A2E", cheveux: CHEV[(i + 1) % 5] };

// ------------------------------------------------------------------ Types
export type Act =
  | "auto" | "debout" | "frappe" | "plonge" | "assis" | "assis_pointe" | "pointe" | "regarde_haut" | "joie" | "applaudit" | "bras_croises"
  | "tete_basse" | "jongle" | "cuisine" | "serpillere" | "salut" | "etend" | "tenu" | "porte";
export type Objet = "valise" | "serpillere" | "filet";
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
  /** décalage vertical supplémentaire (saut) */
  dy?: (T: number) => number;
  objet?: Objet | ((T: number) => Objet | null);
};
export type EtatPerso = { id: string; tenue: Tenue; e: number; g: number; p: V3; ry: number; act: Act; k: number; v: number; dist: number; h: number; op: number; objet: Objet | null };
export type EtatBallon = { p: V3; roule: number; lueur?: number };
type Fb = (T: number) => EtatBallon & { abs?: boolean };
type Seq = { roles: Role[]; ballon: Array<{ t0: number; t1: number; f: Fb }> };

/** Sol sous un point, selon le décor (B : relief de Funchal ; intérieurs et survol : 0). */
export function sol(x: number, z: number): number {
  return decorDe(x) === "B" ? solB(x, z) : 0;
}
const fen = (w: Array<[number, number, Act]>) => (T: number): [Act, number] | null => {
  for (const [a, b, x] of w) if (T >= a && T < b) return [x, (T - a) / (b - a)];
  return null;
};
const kick = (t: number, d = 0.42): [number, number, Act] => [t - 0.55 * d, t + 0.45 * d, "frappe"];
const fixe = (t0: number, t1: number, p: V3): Piste => [[t0, p[0], 0, p[2]], [t1, p[0], 0, p[2]]];
const P = (t: number, x: number, z: number): [number, number, number, number] => [t, x, 0, z];
const B = (t: number, x: number, z: number): [number, number, number, number] => [t, x, 0, z];
const roule = (pi: Piste): Fb => (T) => {
  const s = surPiste(pi, T);
  return { p: [s.p[0], R, s.p[2]], roule: s.v * 0.32 };
};
/** Phase de jonglage (0 → 1 : le ballon monte puis redescend sur le pied). */
export const phaseJongle = (T: number, g: number) => (((T * 1.35 + g * 0.37) % 1) + 1) % 1;
function auPied(r: Role, T: number, avance = 0.55): EtatBallon {
  const s = surPiste(r.piste, T);
  const a = (avance + (s.v > 0.5 ? 0.22 * Math.abs(Math.sin(s.dist * 1.6)) : 0)) * Math.max(0.7, r.e / 0.8);
  return { p: [s.p[0] + Math.sin(s.cap) * a, R, s.p[2] + Math.cos(s.cap) * a], roule: s.v * 0.32 };
}
/** Ballon jonglé devant le pied droit d'un rôle immobile tourné vers ry. */
function jongle(r: Role, T: number, ry: number): EtatBallon {
  const s = surPiste(r.piste, T);
  const f = phaseJongle(T, r.g);
  const lx = -0.23 * r.e;
  const lz = 0.5 * r.e;
  const y = R + 0.42 * r.e + (0.95 + 0.6 * r.e) * 4 * f * (1 - f);
  return { p: [s.p[0] + lx * Math.cos(ry) + lz * Math.sin(ry), y, s.p[2] - lx * Math.sin(ry) + lz * Math.cos(ry)], roule: 2.2 };
}
/** Ballon tenu à deux mains devant la poitrine. */
function tenu(r: Role, T: number, ry: number, haut = 1.35): EtatBallon {
  const s = surPiste(r.piste, T);
  const a = 0.62 * r.e;
  return { p: [s.p[0] + Math.sin(ry) * a, haut * r.e, s.p[2] + Math.cos(ry) * a], roule: 0 };
}
const tir = (t: number, a: V3, b: V3, d: number, h: number): Fb => (T) => {
  const k = (T - t) / d;
  if (k <= 0) return { p: a, roule: 0 };
  if (k < 1) return { p: arc(a, b, h, k), roule: 3 };
  const k2 = Math.min(1, ((k - 1) * d) / 0.35);
  return { p: [b[0], mel(b[1], R, k2), b[2]], roule: 0.4 * (1 - k2) };
};

// ================================================================== Séquences
function construire(ev: Ev): Seq {
  const roles: Role[] = [];
  const ballon: Seq["ballon"] = [];
  const add = (r: Role) => (roles.push(r), r);
  const { x0, x1, y: yM, zt } = MAISON;

  // ---------------------------------------------------------------- passants sur la promenade (vie de la ville), scènes 1 et 6
  for (const [a, b] of [[ev.md1_debut - 0.5, ev.md1_fin + 0.5], [ev.md6_ile - 0.5, ev.md6_queue + 14]] as Array<[number, number]>) {
    for (let i = 0; i < 9; i++) {
      const pi: Piste = [];
      const x0p = -60 + alea(i * 3.1 + a) * 130;
      const s6 = a > ev.md6_ile - 1;
      const z = s6 ? 19.6 + alea(i * 5.3) * 1.0 : 19.6 + alea(i * 5.3) * 3.4;
      const dir = i % 2 ? 1 : -1;
      const v = 0.9 + alea(i) * 0.5;
      pi.push(P(a, x0p, z));
      pi.push(P(b, x0p + dir * v * (b - a), s6 ? z : z + (alea(i + 9) - 0.5) * 2));
      add({ id: `pass${i}`, tenue: T_PASSANT(i), e: 0.92 + alea(i * 2) * 0.12, g: 90 + i, t0: a, t1: b, piste: pi });
    }
  }

  // ---------------------------------------------------------------- scène 0 : l'enfant jongle dans la ruelle à l'aube (le ballon tombe du ciel)
  {
    const a = ev.md0_enfant;
    const t1 = ev.md0_nom + 0.2;
    const pos: V3 = [0.25, 0, 10.2];
    const tj = a + 1.75;
    const cr = add({ id: "cr", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 5, t0: a - 0.6, t1, piste: fixe(a - 1, t1, pos), ry: 0, act: fen([[a - 1, tj - 0.3, "regarde_haut"], [tj - 0.05, t1, "jongle"]]) });
    const bas: V3 = [pos[0] - 0.23 * cr.e, solB(pos[0], pos[2] + 0.4) + R + 0.42 * cr.e, pos[2] + 0.5 * cr.e];
    const haut: V3 = [-6, 46, 70];
    ballon.push({ t0: a - 1, t1: tj, f: (T) => {
      const k = Math.min(1, Math.max(0, (T - (a - 0.4)) / (tj - (a - 0.4))));
      return { p: [mel(haut[0], bas[0], k), mel(haut[1], bas[1], k * k), mel(haut[2], bas[2], Math.pow(k, 0.8))], roule: 4, abs: true, lueur: 0.5 * (1 - k) };
    } });
    ballon.push({ t0: tj, t1, f: (T) => ({ ...jongle(cr, T, 0), p: ((q) => [q[0], q[1] + solB(pos[0], pos[2] + 0.4), q[2]] as V3)(jongle(cr, T, 0).p), abs: true }) });
  }
  // ---------------------------------------------------------------- scène 0 : la valise sur la jetée, au petit matin
  {
    const a = ev.md0_depart;
    const t1 = ev.md0_travail + 0.3;
    add({ id: "ado", tenue: T_ADO, e: E_CR_ADO, g: 6, t0: a - 0.6, t1, piste: [P(a - 1, 72.2, 33.2), P(a + 0.2, 72.2, 34.0), P(t1, 73.4, 42.5)], objet: "valise" });
    add({ id: "mere", tenue: T_MERE, e: E_PARENT, g: 7, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [69.4, 0, 31.4]), regard: [73, 0, 44], act: fen([[a + 0.6, t1, "salut"]]) });
    add({ id: "f2", tenue: T_FRATRIE_2, e: 0.8, g: 8, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [68.2, 0, 32.4]), regard: [73, 0, 44] });
  }

  // ---------------------------------------------------------------- scène 1, Q2 : les quatre enfants sur la terrasse (le plus jeune est le plus petit)
  {
    const a = ev.md1_funchal;
    const r0 = ev.md1_jeune - 0.5;
    const t1 = ev.md1_prenom + 0.2;
    const ZR = zt - 1.25;
    const rang: Array<[string, Tenue, number, number]> = [["f1", T_FRATRIE_1, 0.86, 5.6], ["f2", T_FRATRIE_2, 0.8, 7.5], ["f3", T_FRERE3, 0.74, 9.3], ["cr", T_CR_ENFANT, 0.56, 10.9]];
    const jeu: Record<string, Array<[number, number, number, number]>> = {
      f1: [P(a - 1, 11.4, -4.6), P(a + 1.0, 11.4, -4.6), P(a + 1.6, 11.0, -5.2), P(r0, 11.0, -5.2)],
      f2: [P(a - 1, 5.2, -4.0), P(a + 0.4, 5.2, -4.0), P(a + 1.8, 5.6, -4.6), P(r0, 5.6, -4.6)],
      f3: [P(a - 1, 8.0, -6.2), P(a + 2.1, 8.0, -6.2), P(r0, 8.6, -5.6)],
      cr: [P(a - 1, 7.0, -4.5), P(a + 0.6, 8.6, -4.8), P(a + 1.3, 10.2, -5.0), P(a + 2.0, 6.4, -4.6), P(r0, 7.4, -5.2)],
    };
    rang.forEach(([id, t, e, x], i) => {
      const pi = [...jeu[id], P(r0 + 0.7, x, ZR), P(t1, x, ZR)];
      add({ id, tenue: t, e, g: 10 + i, t0: a - 0.6, t1, piste: pi, ry: 0, act: id === "cr" ? fen([[r0 + 0.9, t1, "joie"]]) : id === "f1" ? fen([kick(a + 1.0)]) : id === "f2" ? fen([kick(a + 1.8)]) : undefined });
    });
    const pb: Piste = [B(a - 1, 11.0, -4.1), B(a + 1.0, 11.0, -4.1), B(a + 1.75, 5.7, -4.1), B(a + 1.85, 5.7, -4.1), B(a + 2.5, 7.6, -4.9), B(r0 + 0.7, 10.9, ZR + 0.6), B(t1, 10.9, ZR + 0.6)];
    ballon.push({ t0: a - 1, t1, f: roule(pb) });
  }
  // ---------------------------------------------------------------- Q3 : le père devant la télévision, l'enfant à côté
  {
    const a = ev.md1_prenom;
    const t1 = ev.md1_famille + 0.2;
    const o = MAI;
    add({ id: "pere", tenue: T_PERE, e: E_PARENT, g: 20, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [o[0] + CANAPE.x + 0.25, 0, CANAPE.z + 0.9]), ry: -PI / 2, h: CANAPE.h, act: fen([[a - 1, a + 1.6, "assis"], [a + 1.6, a + 3.6, "assis_pointe"], [a + 3.6, t1, "assis"]]) });
    add({ id: "crm", tenue: T_CR_ENFANT, e: 0.58, g: 21, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [o[0] + CANAPE.x + 0.25, 0, CANAPE.z - 1.0]), ry: -PI / 2 + 0.15, h: CANAPE.h / 0.58, act: fen([[a - 1, t1, "assis"]]) });
    ballon.push({ t0: a - 1, t1, f: () => ({ p: [o[0] + CANAPE.x - 0.9, R, CANAPE.z - 1.9], roule: 0, abs: true }) });
  }
  // ---------------------------------------------------------------- Q4 : vue sur le toit de tôle ; la mère étend le linge, l'enfant jongle dans la ruelle
  {
    const a = ev.md1_famille;
    const t1 = ev.md1_argent + 0.2;
    add({ id: "mere", tenue: T_MERE, e: E_PARENT, g: 30, t0: a - 0.6, t1, piste: [P(a - 1, x1 - 3.4, zt - 1.8), P(a + 2.4, x1 - 3.4, zt - 1.8), P(a + 3.0, x1 - 1.8, zt - 1.8), P(t1, x1 - 1.8, zt - 1.8)], ry: 0, act: fen([[a - 1, a + 2.4, "etend"], [a + 3.0, t1, "etend"]]) });
    const cr = add({ id: "cr", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 31, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [0.2, 0, -1.5]), ry: 0, act: fen([[a - 1, t1, "jongle"]]) });
    ballon.push({ t0: a - 1, t1, f: (T) => { const j = jongle(cr, T, 0); return { ...j, p: [j.p[0], j.p[1] + solB(0.2, -1.1), j.p[2]], abs: true }; } });
  }
  // ---------------------------------------------------------------- Q5 : la cuisine ; la mère cuisine, puis nettoie le sol
  {
    const a = ev.md1_argent;
    const tm = ev.md1_menage;
    const t1 = ev.md1_pere + 0.2;
    const o = MAI;
    add({ id: "mere", tenue: T_MERE_TABLIER, e: E_PARENT, g: 40, t0: a - 0.6, t1, piste: [P(a - 1, o[0] + CUISINIERE.x - 1.05, CUISINIERE.z), P(tm - 0.4, o[0] + CUISINIERE.x - 1.05, CUISINIERE.z), P(tm + 0.5, o[0] + 4.4, -2.6), P(t1, o[0] + 3.4, -1.6)], ry: PI / 2, act: fen([[a - 1, tm - 0.4, "cuisine"], [tm + 0.5, t1, "serpillere"]]), objet: (T) => (T > tm + 0.2 ? "serpillere" : null) });
  }
  // ---------------------------------------------------------------- Q6 : le local du matériel ; le père porte un filet de ballons, l'enfant le suit
  {
    const a = ev.md1_pere;
    const t1 = ev.md1_vite + 0.2;
    const o = VES;
    const tp = a + 2.4;
    add({ id: "pere", tenue: T_PERE, e: E_PARENT, g: 50, t0: a - 0.6, t1, piste: [P(a - 1, o[0] + 11, -0.2), P(a + 0.1, o[0] + 8.0, -0.2), P(tp, o[0] - 2.6, -4.6), P(t1, o[0] - 2.6, -4.6)], regard: (T) => (T < a + 4.0 ? [o[0] - 2.6, 0, -8] : [o[0] + 1, 0, -2.2]) as V3, objet: (T) => (T < tp + 0.2 ? "filet" : null), act: fen([[tp + 0.3, a + 4.0, "porte"]]) });
    const crv = add({ id: "crv", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 51, t0: a - 0.6, t1, piste: [P(a - 1, o[0] + 12, 0.6), P(a + 0.9, o[0] + 8.2, 0.6), P(tp + 0.4, o[0] + 0.6, -2.6), P(t1, o[0] + 0.6, -2.6)], regard: [o[0] - 2.6, 0, -4.8], act: fen([[tp + 0.9, t1, "tenu"]]) });
    ballon.push({ t0: tp + 0.9, t1, f: (T) => ({ ...tenu(crv, T, Math.atan2(-2.0, -2.2), mel(1.0, 1.55, Math.min(1, (T - tp - 0.9) / 0.5))), abs: true }) });
  }
  // ---------------------------------------------------------------- Q7 : l'enfant jongle partout (la ruelle)
  {
    const a = ev.md1_vite;
    const t1 = ev.md1_parrain + 0.2;
    const cr = add({ id: "cr", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 60, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [0.1, 0, 7.2]), ry: 0.3, act: fen([[a - 1, t1, "jongle"]]) });
    add({ id: "voisine", tenue: { genre: "dame", peau: "#D9A57E", haut: "#2A2A30", bas: "#2A2A30", bas2: "#2A2A30", chaussures: "#2A2A2A", cheveux: "#B8B8B4" }, e: 0.96, g: 61, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [-4.4, 0, 8.6]), regard: [0, 0, 7.4], h: 1.0, act: fen([[a - 1, t1, "assis"]]) });
    ballon.push({ t0: a - 1, t1, f: (T) => { const j = jongle(cr, T, 0.3); return { ...j, p: [j.p[0], j.p[1] + solB(0.1, 7.6), j.p[2]], abs: true }; } });
  }
  // ---------------------------------------------------------------- Q8 : l'assiette laissée ; le parrain à la porte
  {
    const a = ev.md1_parrain;
    const t1 = ev.md1_ou + 0.2;
    const o = MAI;
    const tl = ev.md1_repas + 0.15;
    const cx = o[0] + TABLE_M.x - 1.2;
    const cz = TABLE_M.z - 2.0;
    add({ id: "parrain", tenue: T_PARRAIN, e: 1.0, g: 70, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [o[0] + 6.9, 0, -6.6]), regard: (T) => (T < tl ? [cx, 0, cz] : [o[0] + 4.7, 0, -8]) as V3, act: fen([[a - 1, tl + 0.3, "bras_croises"]]) });
    const crm = add({ id: "crm", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 71, t0: a - 0.6, t1, piste: [P(a - 1, cx, cz), P(tl, cx, cz), P(tl + 0.5, cx + 0.6, cz - 1.6), P(t1, o[0] + 4.7, -9.2)], ry: 0, h: 1.02 / E_CR_ENFANT, act: fen([[a - 1, tl, "assis"]]) });
    ballon.push({ t0: a - 1, t1: tl + 0.5, f: () => ({ p: [cx - 0.8, R, cz - 0.3], roule: 0, abs: true }) });
    ballon.push({ t0: tl + 0.5, t1, f: (T) => ({ ...auPied(crm, T, 0.5), abs: true }) });
  }
  // ---------------------------------------------------------------- Q9 : l'évasion par la fenêtre de la chambre (côté océan), puis la ruelle
  {
    const a = ev.md1_ou;
    const t1 = ev.md1_dix + 0.2;
    const tf = ev.md1_fenetre - 0.2;
    const ts = tf + 0.35;
    const tsaut = ts + 0.7;
    const tsol = tsaut + 0.35;
    const zi = MAISON.z1 - 0.6;
    const cr = add({
      id: "cr", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 80, t0: a - 0.6, t1,
      piste: [P(a - 1, x0 + 2.05, -10.55), P(a + 0.4, x0 + 2.05, -10.55), P(ts - 0.1, FEN.x, zi), P(ts, FEN.x, MAISON.z1 - 0.15), P(tsaut, FEN.x, MAISON.z1 - 0.15), P(tsol, FEN.x, MAISON.z1 + 0.9), P(tsol + 0.25, FEN.x - 0.6, MAISON.z1 + 1.4), P(tsol + 0.9, 0.8, -5.4), P(t1, 0.4, 6.5)],
      ry: -PI / 2,
      h: 1.0 / E_CR_ENFANT,
      act: (T) => (T < a + 0.4 ? ["assis", 0] : T >= ts && T < tsaut ? ["assis", 0] : T >= a + 0.4 && T < tsol ? ["tenu", 0] : null),
      regard: (T) => (T < a + 0.4 ? [x0, 0, -10.55] : [FEN.x, 0, 40]) as V3,
      dy: (T) => (T >= ts && T < tsaut ? FEN.y0 + 0.05 - MAISON.y - 1.0 : T >= tsaut && T < tsol ? (FEN.y0 + 0.05 - MAISON.y - 1.0) * (1 - (T - tsaut) / 0.35) + 0.5 * Math.sin((PI * (T - tsaut)) / 0.35) : 0),
    });
    ballon.push({ t0: a - 1, t1: a + 0.6, f: () => ({ p: [x0 + 1.2, yM + 1.6 + R, -10.2], roule: 0, abs: true }) });
    ballon.push({ t0: a + 0.6, t1: tsol, f: (T) => {
      const s = surPiste(cr.piste, T);
      const dy = cr.dy ? cr.dy(T) : 0;
      const ry = s.v > 0.3 ? s.cap : 0;
      return { p: [s.p[0] + Math.sin(ry) * 0.62 * cr.e, yM + dy + 1.3 * cr.e, s.p[2] + Math.cos(ry) * 0.62 * cr.e], roule: 0, abs: true };
    } });
    ballon.push({ t0: tsol, t1, f: (T) => auPied(cr, T, 0.5) });
  }
  // ---------------------------------------------------------------- Q10-Q11 : le terrain de terre rouge ; il dribble les plus grands, tire (ralenti), recommence
  {
    const a = ev.md1_dix;
    const t1 = ev.md1_nacional + 0.2;
    const c = TERRE.c;
    const ts = ev.md1_tire;
    const ts2 = ts + 2.3;
    const cr = add({ id: "crt", tenue: T_CR_ENFANT, e: 0.66, g: 100, t0: a - 0.6, t1, piste: [P(a - 1, c[0] - 14, c[2] - 2), P(a + 1.0, c[0] - 6.5, c[2] - 2.4), P(a + 2.0, c[0] + 0.5, c[2] - 0.5), P(a + 3.0, c[0] + 6.8, c[2] - 1.4), P(ts - 0.35, c[0] + 11.8, c[2] - 0.3), P(ts + 0.05, c[0] + 12.2, c[2] - 0.2), P(ts + 1.3, c[0] + 12.2, c[2] - 0.2), P(ts2 - 0.25, c[0] + 11.0, c[2] - 1.0), P(ts2 + 0.2, c[0] + 11.3, c[2] - 1.0), P(t1, c[0] + 11.3, c[2] - 1.0)], act: fen([kick(ts, 1.1), [ts + 0.85, ts + 1.6, "joie"], kick(ts2, 0.42), [ts2 + 0.4, t1, "joie"]]) });
    const gr: Array<[number, number, number, number]> = [[c[0] - 6.0, c[2] - 0.3, a + 0.85, 0], [c[0] + 0.8, c[2] + 1.8, a + 1.85, 1], [c[0] + 7.0, c[2] - 3.6, a + 2.85, 2]];
    gr.forEach(([x, z, tp, i]) => add({ id: `g${i}`, tenue: T_GRAND(i), e: 0.82 + i * 0.03, g: 101 + i, t0: a - 0.6, t1, piste: [P(a - 1, x + 1.5, z), P(tp - 0.3, x, z), P(tp + 0.4, x - 0.8, z - 1.4), P(t1, x - 2.5, z - 1.4)], regard: (T) => surPiste(cr.piste, T).p, act: fen([[tp - 0.2, tp + 0.3, "plonge"]]) }));
    add({ id: "gk", tenue: T_GARDIEN(4), e: 0.84, g: 104, t0: a - 0.6, t1, piste: [P(a - 1, c[0] + TERRE.X - 0.8, c[2]), P(ts + 0.4, c[0] + TERRE.X - 0.8, c[2]), P(ts + 0.9, c[0] + TERRE.X - 0.8, c[2] + 1.4), P(t1, c[0] + TERRE.X - 0.8, c[2] + 0.4)], regard: (T) => surPiste(cr.piste, T).p, act: fen([[ts + 0.45, ts + 1.1, "plonge"], [ts2 + 0.05, ts2 + 0.5, "plonge"]]) });
    // deux adultes sur le banc : « un phénomène »
    [[c[0] - 10, 0], [c[0] - 8.6, 1]].forEach(([x, i]) => add({ id: `sp${i}`, tenue: T_PASSANT(i + 4), e: 1.0, g: 106 + i, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [x, 0, c[2] - TERRE.Z - 1.5]), regard: (T) => surPiste(cr.piste, T).p, h: 0.92, act: fen([[a - 1, ev.md1_phenomene - 0.3, "assis"], [ev.md1_phenomene - 0.3, ts + 0.6, i ? "pointe" : "debout"], [ts + 0.6, t1, "applaudit"]]) }));
    const recup = ts + 1.35;
    ballon.push({ t0: a - 1, t1: ts, f: (T) => auPied(cr, T, 0.5) });
    ballon.push({ t0: ts, t1: recup, f: tir(ts, [c[0] + 12.7, R, c[2] - 0.15], [c[0] + TERRE.X + 0.6, 1.3, c[2] + 0.9], 1.0, 0.8) });
    ballon.push({ t0: recup, t1: ts2, f: roule([B(recup, c[0] + TERRE.X + 0.6, c[2] + 0.9), B(recup + 0.3, c[0] + TERRE.X - 0.6, c[2] + 0.6), B(ts2 - 0.05, c[0] + 11.8, c[2] - 0.95)]) });
    ballon.push({ t0: ts2, t1, f: tir(ts2, [c[0] + 11.8, R, c[2] - 0.95], [c[0] + TERRE.X + 0.6, 1.6, c[2] - 1.5], 0.42, 0.6) });
  }
  // ---------------------------------------------------------------- Q12 : le petit club de Madère (noir et blanc générique), la mer derrière
  {
    const a = ev.md1_nacional;
    const t1 = ev.md1_2001 + 0.2;
    const c = CLUB.c;
    const ts = a + 2.9;
    const cr = add({ id: "crc", tenue: T_CR_MADERE_CLUB, e: E_CR_MADERE_CLUB, g: 110, t0: a - 0.6, t1, piste: [P(a - 1, c[0] - 4, c[2] - 3), P(a + 0.55, c[0] - 1.6, c[2] - 2.2), P(a + 1.5, c[0] + 6.5, c[2] - 0.6), P(a + 2.3, c[0] + 13, c[2] - 1.8), P(ts - 0.05, c[0] + 17.2, c[2] - 0.6), P(ts + 0.6, c[0] + 17.8, c[2] - 0.5), P(t1, c[0] + 15.5, c[2] - 3)], act: fen([kick(ts), [ts + 0.5, t1, "joie"]]) });
    add({ id: "c1", tenue: T_CLUB(1), e: 0.74, g: 111, t0: a - 0.6, t1, piste: [P(a - 1, c[0] - 9, c[2] + 3), P(a + 0.1, c[0] - 8, c[2] + 2.6), P(t1, c[0] + 4, c[2] + 4)], act: fen([kick(a + 0.1)]) });
    add({ id: "c2", tenue: T_CLUB(2), e: 0.76, g: 112, t0: a - 0.6, t1, piste: [P(a - 1, c[0] - 2, c[2] + 6), P(t1, c[0] + 10, c[2] + 5)] });
    [[c[0] + 6.2, c[2] - 2.4, a + 1.35], [c[0] + 12.6, c[2] - 0.2, a + 2.15]].forEach(([x, z, tp], i) => add({ id: `ad${i}`, tenue: T_ADV(i), e: 0.76, g: 113 + i, t0: a - 0.6, t1, piste: [P(a - 1, x + 1.2, z + 1), P(tp - 0.3, x, z), P(tp + 0.4, x - 0.5, z + 1.4), P(t1, x - 2, z + 2)], regard: (T) => surPiste(cr.piste, T).p, act: fen([[tp - 0.2, tp + 0.3, "plonge"]]) }));
    add({ id: "gkc", tenue: T_GARDIEN(1), e: 0.78, g: 115, t0: a - 0.6, t1, piste: [P(a - 1, c[0] + CLUB.X - 0.8, c[2]), P(ts + 0.05, c[0] + CLUB.X - 0.8, c[2]), P(ts + 0.45, c[0] + CLUB.X - 0.8, c[2] - 1.6)], regard: (T) => surPiste(cr.piste, T).p, act: fen([[ts + 0.05, ts + 0.6, "plonge"]]) });
    add({ id: "coach", tenue: T_COACH, e: 1.0, g: 116, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [c[0] + 4, 0, c[2] - CLUB.Z - 2.2]), regard: (T) => surPiste(cr.piste, T).p, act: fen([[a - 1, ts + 0.3, "bras_croises"], [ts + 0.3, t1, "applaudit"]]) });
    ballon.push({ t0: a - 1, t1: a + 0.1, f: () => ({ p: [c[0] - 7.6, R, c[2] + 2.4], roule: 0 }) });
    ballon.push({ t0: a + 0.1, t1: a + 0.6, f: roule([B(a + 0.1, c[0] - 7.6, c[2] + 2.4), B(a + 0.6, c[0] - 1.2, c[2] - 1.9)]) });
    ballon.push({ t0: a + 0.6, t1: ts, f: (T) => auPied(cr, T, 0.5) });
    ballon.push({ t0: ts, t1, f: tir(ts, [c[0] + 17.6, R, c[2] - 0.55], [c[0] + CLUB.X + 0.8, 1.7, c[2] + 1.6], 0.45, 0.7) });
  }
  // ---------------------------------------------------------------- Q13 : l'adolescent face à la mer, à l'heure dorée (2001, Lisbonne)
  {
    const a = ev.md1_2001;
    const t1 = ev.md1_reve + 0.2;
    add({ id: "ado2001", tenue: T_ADO, e: E_CR_ADO, g: 120, t0: a - 0.6, t1, piste: [P(a - 1, -17.0, 26.4), P(a + 0.9, -17.6, 28.4), P(t1, -17.6, 28.4)], ry: 0.1 });
    ballon.push({ t0: a - 1, t1, f: () => ({ p: [-16.7, R, 28.7], roule: 0 }) });
  }
  // ---------------------------------------------------------------- Q14-Q15 : le départ ; la famille fait signe sur la jetée, l'adolescent monte dans le ferry
  {
    const a = ev.md1_reve;
    const t1 = ev.md1_fin + 0.3;
    const tg = a + 2.4;
    const tr = a + 3.6;
    const fam: Array<[string, Tenue, number, number, number]> = [["mere", T_MERE, E_PARENT, 71.0, 51.0], ["f1", T_FRATRIE_1, 0.92, 72.4, 49.6], ["f2", T_FRATRIE_2, 0.86, 69.8, 49.9], ["f3", T_FRERE3, 0.8, 68.8, 51.4]];
    fam.forEach(([id, t, e, x, z], i) => add({ id, tenue: t, e, g: 130 + i, t0: a - 0.6, t1, piste: fixe(a - 1, t1, [x, 0, z]), regard: (T) => (T < tr + 1.6 ? [77, 0, 60] : [84, 0, 70]) as V3, act: fen([[a + 1.6 + i * 0.12, t1, "salut"]]) }));
    add({ id: "ado", tenue: T_ADO, e: E_CR_ADO, g: 121, t0: a - 0.6, t1: tr + 2.6, piste: [P(a - 1, 72.6, 52.0), P(a + 0.2, 72.6, 52.0), P(tg, 77.0, 60.2), P(tr, 77.0, 60.2), P(tr + 0.2, 77.4, 60.2), P(tr + 1.8, 80.6, 60.2), P(tr + 2.6, 81.6, 60.2)], regard: [70.5, 0, 50.5], act: fen([[tg + 0.1, tr, "salut"]]), objet: "valise", op: (T) => 1 - Math.min(1, Math.max(0, (T - (tr + 1.9)) / 0.4)) });
  }

  // ================================================================ scène 6 : la conclusion au coucher du soleil
  {
    // ruelle : le ballon seul
    ballon.push({ t0: ev.md6_fond - 1, t1: ev.md6_celui, f: () => ({ p: [0, R, 8.4], roule: 0 }) });
    // la fenêtre (rappel) : le ballon sur le rebord ; l'enfant entre, le prend et s'échappe
    const a = ev.md6_celui;
    const t1 = ev.md6_mer + 0.2;
    const tp = a + 1.75;
    const ts = tp + 0.45;
    const tsaut = ts + 0.65;
    const tsol = tsaut + 0.35;
    const cr = add({
      id: "cr", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 140, t0: a - 0.6, t1,
      piste: [P(a - 1, CLOISON + 1.2, -10.7), P(a + 0.3, CLOISON + 1.2, -10.7), P(a + 0.9, CLOISON - 0.6, -10.7), P(tp, FEN.x, MAISON.z1 - 0.7), P(ts, FEN.x, MAISON.z1 - 0.15), P(tsaut, FEN.x, MAISON.z1 - 0.15), P(tsol, FEN.x, MAISON.z1 + 0.9), P(tsol + 0.25, FEN.x - 0.6, MAISON.z1 + 1.4), P(tsol + 0.9, 0.8, -5.4), P(t1, 0.4, 5.0)],
      ry: 0,
      h: (FEN.y0 - MAISON.y + 0.05) / E_CR_ENFANT,
      act: (T) => (T >= ts && T < tsaut ? ["assis", 0] : T >= tp && T < tsol ? ["tenu", 0] : null),
      dy: (T) => (T >= tsaut && T < tsol ? 0.5 * Math.sin((PI * (T - tsaut)) / 0.35) : 0),
    });
    ballon.push({ t0: a - 1, t1: tp, f: () => ({ p: [FEN.x, FEN.y0 + R + 0.02, MAISON.z1 - 0.12], roule: 0, abs: true }) });
    ballon.push({ t0: tp, t1: tsol, f: (T) => {
      const s = surPiste(cr.piste, T);
      const assis = T >= ts && T < tsaut;
      const dy = cr.dy ? cr.dy(T) : 0;
      const yb = assis ? FEN.y0 + 0.75 : yM + dy + 1.3 * cr.e;
      return { p: [s.p[0], yb, s.p[2] + 0.62 * cr.e], roule: 0, abs: true };
    } });
    ballon.push({ t0: tsol, t1, f: (T) => auPied(cr, T, 0.5) });
    // la promenade : l'enfant regarde le ferry, au loin
    const m = ev.md6_mer;
    const m1 = ev.md6_celui3 + 0.2;
    add({ id: "crp", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 141, t0: m - 0.6, t1: m1, piste: [P(m - 1, 7.3, 26.6), P(m + 0.6, 8.5, 28.4), P(m1, 8.5, 28.4)], regard: [30, 0, 240] });
    ballon.push({ t0: m - 1, t1: m1, f: (T) => (T < m + 0.6 ? roule([B(m - 1, 7.0, 27.2), B(m + 0.6, 7.6, 28.9)])(T) : { p: [7.6, R, 28.9], roule: 0 }) });
    // le terrain de terre : il marque, la pluie, puis la lumière dorée
    const f = ev.md6_celui3;
    const f1 = ev.md6_enfant + 0.2;
    const c = TERRE.c;
    const tf = ev.md6_finales + 0.35;
    const crt = add({ id: "crt", tenue: T_CR_ENFANT, e: 0.66, g: 142, t0: f - 0.6, t1: f1, piste: [P(f - 1, c[0] + 4, c[2] - 1), P(f + 0.2, c[0] + 5, c[2] - 1), P(tf - 0.05, c[0] + 12.2, c[2] - 0.2), P(tf + 0.5, c[0] + 12.6, c[2] - 0.2), P(f1, c[0] + 12.6, c[2] - 0.2)], act: fen([kick(tf), [tf + 0.4, ev.md6_blessures - 0.1, "joie"], [ev.md6_blessures - 0.1, ev.md6_departs - 0.2, "tete_basse"], [ev.md6_departs - 0.2, f1, "regarde_haut"]]) });
    [[c[0] + 6, c[2] + 3, 0], [c[0] + 9.5, c[2] - 4, 1], [c[0] + 2, c[2] - 5, 2]].forEach(([x, z, i]) => add({ id: `g${i}`, tenue: T_GRAND(i), e: 0.82 + i * 0.03, g: 143 + i, t0: f - 0.6, t1: f1, piste: [P(f - 1, x, z), P(f1, x + 2.5, z * 0.96)], regard: (T) => surPiste(crt.piste, T).p }));
    add({ id: "gk", tenue: T_GARDIEN(4), e: 0.84, g: 147, t0: f - 0.6, t1: f1, piste: [P(f - 1, c[0] + TERRE.X - 0.8, c[2]), P(tf + 0.05, c[0] + TERRE.X - 0.8, c[2]), P(tf + 0.45, c[0] + TERRE.X - 0.8, c[2] - 1.4)], regard: (T) => surPiste(crt.piste, T).p, act: fen([[tf + 0.05, tf + 0.6, "plonge"]]) });
    ballon.push({ t0: f - 1, t1: tf, f: (T) => auPied(crt, T, 0.5) });
    ballon.push({ t0: tf, t1: f1, f: tir(tf, [c[0] + 12.7, R, c[2] - 0.15], [c[0] + TERRE.X + 0.6, 1.5, c[2] + 1.0], 0.45, 0.6) });
    // l'enfant et la silhouette adulte, côte à côte face à l'océan ; le ballon entre eux
    const z1 = ev.md6_enfant;
    const fin = ev.md6_queue + 14;
    add({ id: "crf", tenue: T_CR_ENFANT, e: E_CR_ENFANT, g: 150, t0: z1 - 0.6, t1: fin, piste: fixe(z1 - 1, fin, [6.25, 0, 28.3]), ry: 0.08 });
    add({ id: "adulte", tenue: T_CR_PORTUGAL_CAPITAINE, e: E_CR, g: 151, t0: z1 - 0.6, t1: fin, piste: fixe(z1 - 1, fin, [8.95, 0, 28.3]), ry: -0.08, op: (T) => Math.min(1, Math.max(0, (T - z1 - 0.25) / 1.0)) });
    ballon.push({ t0: z1 - 1, t1: fin, f: () => ({ p: [7.6, R, 28.75], roule: 0 }) });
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
  const actifs = new Map<string, Role>();
  for (const r of seq(ev).roles) if (T >= r.t0 && T < r.t1 && (!actifs.has(r.id) || actifs.get(r.id)!.t0 < r.t0)) actifs.set(r.id, r);
  for (const r of actifs.values()) {
    const s = surPiste(r.piste, T);
    const ac = r.act?.(T) ?? null;
    let act: Act = ac ? ac[0] : "auto";
    const k = ac ? ac[1] : 0;
    let ry = s.cap;
    const bouge = s.v > 0.35;
    if (!bouge || (ac && act !== "auto" && act !== "frappe" && act !== "tenu" && act !== "salut")) {
      if (r.regard) {
        const g = typeof r.regard === "function" ? r.regard(T) : r.regard;
        ry = Math.atan2(g[0] - s.p[0], g[2] - s.p[2]);
      } else if (r.ry !== undefined) ry = r.ry;
      if (act === "auto") act = "debout";
    }
    if (act === "tenu" && bouge) ry = s.cap;
    const y = sol(s.p[0], s.p[2]) + (r.dy ? r.dy(T) : 0);
    const objet = typeof r.objet === "function" ? r.objet(T) : r.objet ?? null;
    out.push({ id: `madere.${r.id}`, tenue: r.tenue, e: r.e, g: r.g, p: [s.p[0], y, s.p[2]], ry, act, k, v: bouge ? s.v : 0, dist: s.dist, h: r.h ?? 1.2, op: r.op ? r.op(T) : 1, objet });
  }
  return out;
}
/** Le ballon du lieu à l'instant T (null : aucun), à sa hauteur réelle (sol en pente compris). */
export function ballonR(T: number, ev: Ev): EtatBallon | null {
  for (const b of seq(ev).ballon)
    if (T >= b.t0 && T < b.t1) {
      const r = b.f(T);
      if (r.abs) return { p: r.p, roule: r.roule, lueur: r.lueur };
      return { p: [r.p[0], r.p[1] + sol(r.p[0], r.p[2]), r.p[2]], roule: r.roule, lueur: r.lueur };
    }
  return null;
}
/** Position d'un personnage (pour les cadrages) ; repli fourni. */
export function ou(T: number, ev: Ev, id: string, repli: V3): V3 {
  const p = persos(T, ev).find((x) => x.id === `madere.${id}`);
  return p ? p.p : repli;
}
/** Décalage du ferry (départ en scène 1 ; au large en scène 6) : position du centre et cap. */
export function ferryPos(T: number, ev: Ev): { p: V3; ry: number } {
  const x = 86;
  const z = 66;
  if (T > 400) {
    const k = (T - ev.md6_mer) / 10;
    return { p: [mel(-70, 30, k), 0, 255], ry: PI / 2 };
  }
  const t0 = ev.md1_traverser + 0.6;
  if (T < t0) return { p: [x, 0, z], ry: 0 };
  const d = T - t0;
  return { p: [x + 0.15 * d * d, 0, z + 0.75 * d * d], ry: 0.02 * d * d };
}
