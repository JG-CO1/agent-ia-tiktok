/**
 * « Règle n°19 : les rires » (rires) — l'histoire, image par image. Fichier PUR (aucun DOM, aucun tsx) : lu par les plans, le dessin et les sons.
 * Tout est calé sur les MOTS (`npx tsx scripts/mots.ts regle-rires`) : `t(d, s, k)` = début réel du mot k de la scène s (minutage + 0,13 s, cf.
 * `decalage_mots`), `cut(d, s, k)` = instant de la coupe d'un plan qui démarre sur ce mot. `DECOUPE` est la table unique des plans : la mise en
 * scène de chaque plan (`seg`) et les caméras (plans.ts) la partagent. Seules les durées internes d'une action sont en secondes.
 *
 * LA RÈGLE VISIBLE : aucune lampe ; `lux` d'un personnage = lumière qui sort de sa bouche quand il rit (faible et orangée si le rire est forcé,
 * or éclatant si le rire est vrai). OBJET CENTRAL : le LIVRE JAUNE « 100 BLAGUES » (S3), qui a disparu du fauteuil (S5) et revient avec Tom (S7).
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { BALCON, BOUL, BX, ESC, FAUTEUIL, FX, HX, H_ASSISE, H_CAISSE, H_FAUTEUIL, H_LIT, JX, LIT_N, LIT_P, MAISONS, MX, NOUS, TABLE, TOM, Y_CAVE, Y_ETAGE, al, h, pente, surMaison, yEsc, type V3 } from "./monde";
import { H, PI, aGenoux, acclame, bras, debout, descend, ecoute, ha, k01, marche, mel, mixP, parTerre, perche, pointe, pt, rireForce, rit, squelette, surChaise, tete, tientLivre, tr, vers, type M4, type Pose } from "./poses";

export type DonneesR = DonneesConte & { mots: Minutage["mots"]; dec: number; mw: Array<Array<[number, number]>> };
export const N = (c: { data: unknown }) => c.data as DonneesR;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesR {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesR["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  return { ...base, mots: m.mots, dec, mw };
}
export const t = (d: DonneesR, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesR, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
export const cut = (d: DonneesR, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
export function bavarde(T: number, a: number, b: number, g = 0): 0 | 1 | 2 {
  if (T < a || T > b) return 0;
  return ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 10 + g * 1.7) % 6];
}

// ------------------------------------------------------------------ Découpage : [plan, scène, mot]
export const DECOUPE = [
  ["s1p1", 0, 0], ["s1p2", 0, 6], ["s1p3", 0, 10],
  ["s2p1", 1, 0], ["s2p2", 1, 6], ["s2p3", 1, 10], ["s2p4", 1, 16], ["s2p5", 1, 20], ["s2p6", 1, 24],
  ["s3p1", 2, 0], ["s3p2", 2, 6], ["s3p3", 2, 13], ["s3p4", 2, 15], ["s3p5", 2, 20],
  ["s4p1", 3, 0], ["s4p2", 3, 5], ["s4p3", 3, 12],
  ["s5p1", 4, 0], ["s5p2", 4, 3], ["s5p3", 4, 7], ["s5p4", 4, 11],
  ["s6p1", 5, 0], ["s6p2", 5, 3], ["s6p3", 5, 9], ["s6p4", 5, 14], ["s6p5", 5, 17],
  ["s7p1", 6, 0], ["s7p2", 6, 2], ["s7p3", 6, 7], ["s7p4", 6, 16], ["s7p5", 6, 23], ["s7p6", 6, 29],
  ["s8p1", 7, 0], ["s8p2", 7, 3], ["s8p3", 7, 10],
  ["s9p1", 8, 0], ["s9p2", 8, 8], ["s9p3", 8, 15], ["s9p4", 8, 20], ["s9p5", 8, 26], ["s9p6", 8, 30], ["s9p7", 8, 33], ["s9p8", 8, 38],
  ["s10p1", 9, 0], ["s10p2", 9, 7], ["s10p3", 9, 10], ["s10p4", 9, 14],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export type Seg = (typeof DECOUPE)[number][0];
type Cl = Record<Seg, number>;
const memoCut = new WeakMap<DonneesR, Cl>();
/** Instants des coupes. */
export function coupes(d: DonneesR): Cl {
  let c = memoCut.get(d);
  if (!c) {
    c = Object.fromEntries(DECOUPE.map(([id, s, k]) => [id, cut(d, s, k)])) as Cl;
    memoCut.set(d, c);
  }
  return c;
}
export function seg(d: DonneesR, T: number): Seg {
  const c = coupes(d);
  let r: Seg = "s1p1";
  for (const [id] of DECOUPE) if (T >= c[id] - 1e-6) r = id; // même règle que planCourant : jamais une image de décalage entre plan et scène
  return r;
}
/** Début du plan courant et du suivant. */
export function bornes(d: DonneesR, s: Seg): [number, number] {
  const c = coupes(d);
  const i = DECOUPE.findIndex((x) => x[0] === s);
  return [Math.max(0, c[s]), i + 1 < DECOUPE.length ? c[DECOUPE[i + 1][0]] : d.fin];
}

// ------------------------------------------------------------------ Instants clés
export function ev(d: DonneesR) {
  const c = coupes(d);
  return {
    c,
    // 1 : la première maison éclate de rire dès l'image 0, puis les autres
    rire2: 1.0, rire3: 1.75, main: t(d, 0, 8), eclaire: t(d, 0, 14),
    // 2
    chatouille2: t(d, 1, 18) + 0.2, oreille: t(d, 1, 27) - 0.05,
    // 3
    explose3: t(d, 2, 16), rue3: t(d, 2, 21),
    // 4
    mort: t(d, 3, 4),
    // 6
    minuit: t(d, 5, 2), riait6: t(d, 5, 13), poignee: t(d, 5, 23),
    // 7
    ouvre: t(d, 6, 1) - 0.12, tom: t(d, 6, 3), dit0: t(d, 6, 23), dit1: f(d, 6, 28), arrete: t(d, 6, 31), noir: t(d, 6, 35), dit2: t(d, 6, 29), dit3: f(d, 6, 35),
    // 8
    dort: c.s8p2 + 0.75, secoue: t(d, 7, 8) - 0.05,
    // 9
    assise: t(d, 8, 4), lit0: t(d, 8, 8), lit1: f(d, 8, 13), lit2: t(d, 8, 15), lit3: f(d, 8, 19), pas0: t(d, 8, 20), pas1: f(d, 8, 22), moi0: t(d, 8, 23), moi1: f(d, 8, 25), pouffe: t(d, 8, 25) + 0.2, ri: t(d, 8, 29), monte: c.s9p6, papa: c.s9p6 + 0.5, ville: c.s9p7 + 0.05, savon: t(d, 8, 40),
    fin: d.fin,
  };
}
export type Ev = ReturnType<typeof ev>;
const memoEv = new WeakMap<DonneesR, Ev>();
export const E = (d: DonneesR): Ev => {
  let e = memoEv.get(d);
  if (!e) memoEv.set(d, (e = ev(d)));
  return e;
};

// ------------------------------------------------------------------ Ambiances
export type Periode = "crep" | "bleu" | "nuit" | "or";
export function periode(d: DonneesR, T: number): Periode {
  const s = seg(d, T);
  if (s.startsWith("s4")) return "bleu";
  if (/^s[5678]p/.test(s)) return "nuit";
  if (s.startsWith("s9")) return T >= E(d).ri - 0.1 ? "or" : "nuit";
  if (s.startsWith("s10")) return "or";
  return "crep";
}
/** Tremblement de la lumière d'un rire. */
export const vib = (T: number, g = 0) => 0.84 + 0.16 * Math.sin(T * 17 + g) * Math.sin(T * 11.3 + g * 2);
/** Tremblement chétif (rire forcé). */
export const chetif = (T: number) => 0.62 + 0.24 * Math.sin(T * 9.1) * Math.sin(T * 5.7 + 1) + 0.14 * Math.sin(T * 23);

/** Lumière de Tom (0..1 : forcée ; > 1 : vrai rire). */
export function luxTom(d: DonneesR, T: number): number {
  const e = E(d);
  if (T >= e.ri - 0.35) return mel(0.5, 1.7, k01(T, e.ri - 0.2, e.ri + 0.35)) * vib(T);
  if (T >= e.pouffe - 0.4) return mel(0.34, 0.75, k01(T, e.pouffe - 0.4, e.ri - 0.3)) * (0.7 + 0.3 * ha(T, 0, 2.6));
  const s = seg(d, T);
  if (s === "s7p6") return mel(0.6, 0.1, k01(T, e.arrete - 0.1, e.noir + 0.1)) * chetif(T);
  if (s === "s8p2") {
    const dort = k01(T, e.dort - 0.35, e.dort + 0.35) * (1 - k01(T, e.secoue, e.secoue + 0.12));
    return mel(0.6, 0.05, dort) * chetif(T);
  }
  if (s.startsWith("s9")) return mel(0.5, 0.34, k01(T, e.c.s9p2, e.c.s9p3)) * chetif(T);
  return 0.6 * chetif(T);
}
/** S9 : montée de l'or dans la maison (0..1 par étage). */
export function monteeOr(d: DonneesR, T: number): { cave: number; esc: number; salon: number; chambres: number; dehors: number } {
  const e = E(d);
  const s = seg(d, T);
  if (s.startsWith("s10") || s === "s9p7" || s === "s9p8") return { cave: 1, esc: 1, salon: 1, chambres: 1, dehors: 1 };
  const a = e.monte;
  return { cave: k01(T, e.ri - 0.2, e.ri + 0.3), esc: k01(T, a + 0.02, a + 0.22), salon: k01(T, a + 0.18, a + 0.42), chambres: k01(T, a + 0.4, a + 0.66), dehors: k01(T, a + 0.62, a + 0.95) };
}
/** Fenêtres d'une maison de la ruelle (0 = éteinte, 1 = or). La maison de Nina (NOUS) reste la seule éteinte jusqu'à S9. */
export function luxMaison(d: DonneesR, T: number, i: number): number {
  const e = E(d);
  const s = seg(d, T);
  const v = vib(T, i * 1.7);
  if (s === "s1p1") return [mel(0.5, 1, k01(T, 0, 0.25)), 0, k01(T, e.rire2, e.rire2 + 0.18), k01(T, e.rire3, e.rire3 + 0.18), k01(T, 2.2, 2.35), 0, 0][i] * v;
  if (s === "s1p3") {
    const q = e.c.s1p3;
    const deb = [q - 1, 1e9, q + 0.25, q + 0.7, q + 1.1, q + 1.45, q + 1.8][i];
    return k01(T, deb, deb + 0.16) * v;
  }
  if (s === "s2p2") return (i === NOUS ? 0 : i === BOUL ? 1 : 0.8) * v;
  if (s === "s3p5") return (i === NOUS ? mel(0.75, 1.25, k01(T, e.c.s3p5, e.rue3 + 0.2)) : 0.7) * v;
  if (s === "s4p3") return i === NOUS ? 0 : v;
  if (s === "s9p7") {
    const deb = i === NOUS ? e.ville - 1 : e.ville + [0.12, 0, 0.3, 0.2, 0.45, 0.4, 0.6][i];
    return k01(T, deb, deb + 0.12) * v;
  }
  if (s.startsWith("s10")) return v;
  return 0;
}
/** Petites maisons de la colline. */
export function luxColline(d: DonneesR, T: number, g: number, rang: number): number {
  const e = E(d);
  const s = seg(d, T);
  const a = al(g * 13.7);
  const v = 0.9 + 0.1 * Math.sin(T * 13 + g);
  if (s === "s1p1") return a < 0.12 ? v * 0.8 : 0;
  if (s === "s1p3") return a < 0.75 ? k01(T, e.c.s1p3 + 0.5 + a * 2.3, e.c.s1p3 + 0.66 + a * 2.3) * v : 0;
  if (s === "s4p3" || s === "s3p5" || s === "s2p2") return a < 0.7 ? 0.9 * v : 0;
  if (s === "s9p7") {
    const deb = e.ville + 0.45 + rang * 0.1 + a * 0.16;
    return k01(T, deb, deb + 0.1) * v;
  }
  if (s.startsWith("s10")) return v;
  return s === "s1p2" ? (a < 0.3 ? 0.7 * v : 0) : 0;
}
/** Lumière d'ensemble des trois pièces. */
export function luxPiece(d: DonneesR, T: number, quoi: "boul" | "jum" | "fern"): number {
  const e = E(d);
  if (quoi === "boul") return 1.15 * vib(T, 1);
  if (quoi === "fern") return seg(d, T) === "s9p8" ? k01(T, e.c.s9p8 - 0.05, e.c.s9p8 + 0.12) * vib(T) : 0;
  if (T < e.c.s2p4 - 1e-6) return 1.05 * vib(T, 2);
  // la lumière baisse dès qu'ils se taisent ; un coup de plume la rallume
  const k = 1 - k01(T, e.c.s2p4 + 0.15, e.c.s2p4 + 0.75);
  return Math.max(0.22 + 0.75 * k, 1.1 * k01(T, e.chatouille2, e.chatouille2 + 0.12)) * vib(T, 2);
}

// ------------------------------------------------------------------ Types
export type Yeux = "normal" | "grand" | "plisse" | "ferme" | "joie" | "bas" | "haut";
export type Sourcils = "plat" | "inquiet" | "colere" | "haut" | "triste" | "doux";
export type Bouche = "ferme" | "sourire" | "rire" | "force" | "triste" | "o" | "pince" | "doux" | "langue";
export type Trait = "joues" | "rides" | "moustache" | "tombante" | "cils" | "taches" | "cernes" | "sueur" | "lunettes" | "noires" | "barbe" | "trou" | "bulles";
/** `larmes` : 0 aucune, 1 yeux embués et une larme, 2 joues trempées (les larmes coulent). */
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; regard?: [number, number]; traits?: Trait[]; larmes?: 0 | 1 | 2 };
export const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0, 0], traits: Trait[] = [], larmes: 0 | 1 | 2 = 0): Face => ({ yeux, sourcils, bouche, regard, traits, larmes });
export type Role = "nina" | "tom" | "papi" | "papa" | "boul" | "mari" | "jum" | "fernand" | "hab" | "habF" | "enfant";
export type Objet = "baguette" | "cuillere" | "crayon" | "plume" | "savon" | "moustacheBaguette";
export type Act = { id: string; role: Role; v: number; p: V3; ry: number; rx: number; ech: number; pose: Pose; face: Face; ouv: number; nuit?: boolean; mainD?: Objet; mainG?: Objet; /** lumière du rire qui sort de la bouche */ lux: number; /** rire forcé : lueur orangée */ pale?: boolean };
export type Livre = { M: M4; ouvert: number; s: number };
export type Scene = { acts: Act[]; livre: Livre | null; petit?: boolean };

export const ECH = { nina: 0.86, tom: 0.5, papi: 1.0, papa: 1.04, boul: 0.96, mari: 1.02, jum: 0.74, fernand: 1.02, enfant: 0.62 };
export const sqDe = (a: Act) => squelette(a.p, a.ry, a.pose, a.ech, a.rx);
export const teteDe = (a: Act): V3 => pt(sqDe(a).tete, [0, 0.4, 0]);
export const boucheDe = (a: Act, z = 0.5): V3 => pt(sqDe(a).tete, [0, 0.2, z]);
const act = (id: string, role: Role, p: V3, ry: number, ech: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({ id, role, v: 0, p, ry, rx: 0, ech, pose, face, ouv: 0, lux: 0, ...o });
/** Bouche d'un vrai rire : s'ouvre et se ferme avec les « ha ». */
const RIRE = (T: number, g = 0, traits: Trait[] = ["joues"]): Face => F("joie", "haut", ha(T, g) > 0.25 ? "rire" : "sourire", [0, 0], traits);

const nina = (p: V3, ry: number, pose: Pose, face: Face, nuit: boolean, o: Partial<Act> = {}) => act("nina", "nina", p, ry, ECH.nina, pose, face, { nuit, ...o });
const tom = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}) => act("tom", "tom", p, ry, ECH.tom, pose, { ...face, traits: [...(face.traits ?? []), "trou"] }, o);
const papa = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}) => act("papa", "papa", p, ry, ECH.papa, pose, { ...face, traits: [...(face.traits ?? []), "barbe"] }, o);
const papi = (p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}) => act("papi", "papi", p, ry, ECH.papi, pose, { ...face, traits: [...(face.traits ?? []), "rides", "lunettes", "moustache"] }, o);
/** Le livre tenu ouvert par un personnage assis (couvertures vers nous, penché). */
function livreTenu(a: Act, y = 0.3, z = 0.82, incl = -0.45): Livre {
  const M = tr(sqDe(a).torse, [0, y, z], [incl, 0, 0]);
  return { M, ouvert: 1, s: 1 / a.ech };
}
/** Le livre fermé, posé ou tenu, couverture vers +z du repère. */
const livrePose = (p: V3, r: V3): Livre => ({ M: tr(null, p, r), ouvert: 0, s: 1 });

function promeneur(id: string, role: Role, v: number, a: [number, number], b: [number, number], T: number, vit: number, u0: number, ech: number, face?: Face): Act {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = Math.min(1, Math.max(0, u0 + (T * vit) / l));
  const z = mel(a[1], b[1], u);
  return act(id, role, [mel(a[0], b[0], u), pente(z), z], Math.atan2(b[0] - a[0], b[1] - a[1]), ech, marche(u * l * 2.5, 0.75), face ?? F("normal", "doux", "sourire"), { v });
}

// ------------------------------------------------------------------ Tom dans la cave
export const TOM_RY = 0.42;
const TOM_P: V3 = [HX + TOM[0], TOM[1], TOM[2]];
function tomCave(d: DonneesR, T: number, o: { regarde?: number; face?: Face; ouv?: number; pose?: Pose } = {}): Act {
  const l = luxTom(d, T);
  const p = perche(T, H_CAISSE, ECH.tom);
  const base = { ...p, tete: [o.regarde ?? 0, -0.02, 0] as [number, number, number] };
  const s = ha(T, 0, 3.4);
  return tom(TOM_P, TOM_RY, o.pose ?? rireForce(base, T), o.face ?? F("grand", "triste", s > 0.22 ? "force" : "triste", [0, 0.1], [], 2), { lux: l, pale: true, ouv: o.ouv ?? 0 });
}
const PORTE_N: V3 = [HX + 0.35, Y_CAVE, -2.65];
const PLACE_N: V3 = [HX - 1.95, Y_CAVE, -4.15];
const FN = (yeux: Yeux, s: Sourcils, b: Bouche, r: [number, number] = [0, 0], l: 0 | 1 | 2 = 0) => F(yeux, s, b, r, ["cils"], l);
/** Papa endormi (ou réveillé, qui rit). */
function papaLit(T: number, reveil: number): Act {
  if (reveil > 0.02) {
    const p = parTerre(T, 3);
    return papa([LIT_P[0] + HX + 0.5, LIT_P[1] + H_LIT - 0.05, LIT_P[2] + 0.25], -PI / 2 + 0.85, rit(p, T, 2, reveil), reveil > 0.5 ? RIRE(T, 2) : F("grand", "haut", "o"), { lux: reveil });
  }
  return papa([LIT_P[0] + HX - 1.3, LIT_P[1] + H_LIT + 0.24, LIT_P[2] + 0.1], -PI / 2, { ...debout(T * 0.4), tete: [0.35, -0.05, 0] }, F("ferme", "doux", "ferme"), { rx: -PI / 2 });
}
/** Nina dans son lit, assise contre l'oreiller, sous la couverture. */
const ninaLit = (T: number, face: Face, lac = 0, baisse = 0.15): Act => nina([HX + LIT_N[0] - 0.55, LIT_N[1] + H_LIT - 0.05, LIT_N[2] + 0.1], 1.1, { ...parTerre(T, 2), tete: [lac - 0.55, baisse, 0], bg: [-0.95, -0.15, -1.1], bd: [-0.95, -0.15, -1.1] }, face, true);
const ninaDort = (T: number): Act => nina([HX + LIT_N[0] + 1.15, LIT_N[1] + H_LIT + 0.22, LIT_N[2] + 0.1], PI / 2, { ...debout(T * 0.4), tete: [-0.35, -0.05, 0] }, FN("ferme", "doux", "ferme"), true, { rx: -PI / 2 });

// ------------------------------------------------------------------ Toute la scène à l'instant T
export const MINI_P: V3 = [HX - 2.4, 0, -2.6];
export function scene(d: DonneesR, T: number, mini = false): Scene {
  if (mini) {
    const p: Pose = { ...debout(0), torse: 0.3, tete: [0.12, 0.2, 0.06], bg: [-1.25, 0.2, -1.55], bd: [-1.35, 0.12, -1.65] };
    return { acts: [nina(MINI_P, 0.05, p, FN("grand", "inquiet", "o", [0.0, 1.5]), true)], livre: null };
  }
  const e = E(d);
  const s = seg(d, T);
  const [a0, a1] = bornes(d, s);
  const u = Math.min(1, Math.max(0, (T - a0) / Math.max(0.1, a1 - a0)));
  const v = T - a0;
  const A: Act[] = [];
  let livre: Livre | null = null;
  const chaise = (h0: number, ech: number, g = 0) => surChaise(T, h0, ech, g);
  const balcon = () => A.push(act("bal", "boul", surMaison(BOUL, BALCON), MAISONS[BOUL].ry - 0.1, ECH.boul, rit(debout(T), T, 0, 1, 0.12), RIRE(T, 0), { lux: 1 }));
  switch (s) {
    // ---------------------------------------------------------------- 1 La règle
    case "s1p1":
      balcon();
      A.push(promeneur("pr1", "hab", 3, [1.6, -5.5], [0.9, -14], T, 1.0, 0.0, 0.98));
      A.push(act("chat", "enfant", [2.3, pente(-9), -9], -2.3, ECH.enfant, tete(bras(debout(T, 2), H.pointeHaut()), 0, -0.3), F("joie", "haut", "rire", [0, 0], ["joues"]), { v: 2 }));
      if (T > e.rire2 - 0.1) A.push(act("m2", "habF", surMaison(2, [1.5, 0, 1.4]), 0.3, 0.96, rit(debout(T), T, 1, 1), RIRE(T, 1), { v: 5, lux: 0.8 }));
      break;
    case "s1p2": {
      const m = k01(T, a0 + 0.35, e.main + 0.1);
      const recule = k01(T, e.main + 0.35, e.main + 0.6);
      A.push(act("homme", "hab", [MX - 0.55 + 0.25 * m - 0.2 * recule, 0, 1.0], PI / 2 - 0.45, 1.0, { ...debout(T), torse: 0.08 * m, tete: [mel(-0.35, 0.05, recule), 0.05, 0], bd: [mel(-0.1, -1.35, m) + 0.03 * Math.sin(T * 14), -0.15, mel(-0.2, -0.25, m)], bg: [-0.2, 0.15, -0.5] }, recule > 0.5 ? F("grand", "haut", "o", [0.4, 0], ["sueur"]) : F("normal", "haut", "pince", [mel(-0.8, 0.6, m), 0], ["sueur"]), { v: 1 }));
      A.push(act("mamie", "habF", [MX + 2.05, 0, 0.9], -0.75, 0.9, bras(debout(T, 3), H.hanche(), [-1.35 + 0.0, 0.0, -1.2 + 0.35 * Math.sin(T * 13)]), F("plisse", "colere", "pince", [-0.6, 0]), { v: 6 }));
      break;
    }
    case "s1p3":
      balcon();
      ([[2, "habF", 5, a0 + 0.25], [3, "hab", 7, a0 + 0.7], [4, "enfant", 4, a0 + 1.1], [5, "habF", 8, a0 + 1.45]] as Array<[number, Role, number, number]>).forEach(([i, r, vv, t0]) => {
        const k = k01(T, t0 - 0.1, t0 + 0.1);
        A.push(act(`m${i}`, r, surMaison(i, [i % 2 ? -1.7 : 1.7, 0, 1.5]), MAISONS[i].ry * 0.4, r === "enfant" ? ECH.enfant : 0.97, rit(debout(T, i), T, i, k), k > 0.5 ? RIRE(T, i) : F("normal", "doux", "sourire"), { v: vv, lux: k }));
      });
      A.push(promeneur("pr1", "hab", 3, [1.2, -12], [0.4, -20], v, 1.0, 0.0, 0.98));
      break;
    // ---------------------------------------------------------------- 2 Les gags
    case "s2p1": {
      const w = Math.sin(T * 7);
      A.push(act("mari", "mari", [BX - 1.0, 0, -2.5], 0.2 + 0.15 * w, ECH.mari, { ...debout(T), y: 0.05 * Math.abs(w), roulis: 0.12 * w, tete: [0, -0.05, -0.12 * w], bg: [-1.7, -0.02, -1.5], bd: [-1.7, -0.02, -1.5], jg: [-0.12 * w, 0.08, 0.1], jd: [0.12 * w, 0.08, 0.1] }, F("plisse", "haut", "sourire", [0.2 * w, 0], ["joues"]), { mainD: "moustacheBaguette" }));
      A.push(act("boul", "boul", [BX + 1.05, 0, -2.7], -0.35, ECH.boul, rit(debout(T), T, 0, 1, 0.35 + 0.25 * Math.sin(T * 1.6)), RIRE(T, 0), { lux: 1.2 }));
      A.push(act("cli", "enfant", [BX + 0.15, 0, -1.3], -0.3, ECH.enfant, rit(debout(T), T, 2, 0.8), RIRE(T, 2), { v: 3, lux: 0.5 }));
      break;
    }
    case "s2p2":
      A.push(act("lun", "hab", surMaison(BOUL, [mel(2.2, 0.4, u), 0, 2.7]), 0.35 - PI / 2 + 0.7, 1.0, { ...marche(v * 5.2, 0.7), tete: [0.25, -0.05, 0], bd: [-2.2, -0.25, -1.75] }, F("normal", "haut", "pince", [0, 0], ["noires"]), { v: 2 }));
      A.push(act("ombrelle", "habF", surMaison(BOUL, [-1.0, 0, 2.3]), 0.9, 0.96, tete(bras(debout(T), [-1.9, -0.2, -1.4]), 0.1, 0.1), F("plisse", "haut", "sourire", [0, 0], ["noires"]), { v: 5 }));
      break;
    case "s2p3":
    case "s2p4": {
      const L1 = luxPiece(d, T, "jum");
      const ecrit = s === "s2p4";
      const w = Math.sin(T * 16);
      const pj = chaise(H_ASSISE, ECH.jum, 1);
      const rieur = ecrit && T < e.chatouille2 ? 0 : 1;
      // celui de gauche (jaune) ; celui de droite (turquoise)
      A.push(act("j0", "jum", [JX - 0.72, 0, -3.3], 0.2, ECH.jum, ecrit ? { ...pj, torse: 0.28, tete: [0.1, 0.25, 0.06 * w * rieur], bg: [-0.95, -0.1, -0.6], bd: [-1.0 + 0.05 * w, -0.2 + 0.08 * w, -0.6] } : { ...rit(pj, T, 0, 0.7), bg: [-1.15, 0.45 + 0.1 * w, -0.35 + 0.2 * w] }, ecrit ? (rieur ? RIRE(T, 0, ["joues", "taches"]) : F("bas", "inquiet", "langue", [0, 0], ["taches", "sueur"])) : RIRE(T, 0, ["joues", "taches"]), { v: 0, lux: ecrit ? L1 * 0.9 * rieur : L1 * 0.9, mainD: "crayon" }));
      A.push(act("j1", "jum", [JX + 0.72, 0, -3.3], -0.25, ECH.jum, ecrit ? { ...pj, torse: 0.1, tete: [-0.4, 0.05, 0], bd: [-1.35, 0.55 + 0.12 * w * rieur, -0.3 + 0.25 * w * rieur], bg: [-0.9, -0.1, -0.7] } : { ...rit(pj, T, 1.3, 0.7), bd: [-1.15, 0.45 - 0.1 * w, -0.35 - 0.2 * w] }, ecrit && !rieur ? F("plisse", "haut", "sourire", [-0.7, 0], ["taches"]) : RIRE(T, 1.3, ["joues", "taches"]), { v: 1, lux: ecrit ? L1 * 0.5 * rieur : L1 * 0.9, mainD: ecrit ? "plume" : undefined }));
      break;
    }
    case "s2p5":
    case "s2p6": {
      const k = s === "s2p6" ? k01(T, e.oreille - 0.35, e.oreille) : 0;
      const cherche = Math.sin(T * 3.1);
      const p = chaise(H_ASSISE, ECH.fernand, 1);
      A.push(act("fernand", "fernand", [FX, 0, -3.5], 0, ECH.fernand, { ...p, torse: 0.1, tete: [0.12 * cherche * (1 - k) - 0.1 * k, 0.04, 0.12 * k], bg: [-1.05 + 0.1 * cherche, 0.12 + 0.14 * cherche, -0.45], bd: mixP({ ...p, bd: [-1.25 + 0.2 * cherche, 0.12, -0.85 - 0.25 * cherche] }, { ...p, bd: [-2.15, 0.42, -2.0] }, k).bd }, k > 0.6 ? F("grand", "plat", "pince", [-0.9, 0], ["tombante", "cernes"]) : F("normal", "plat", "triste", [0.5 * cherche, 0], ["tombante", "cernes"]), { mainD: "cuillere" }));
      break;
    }
    // ---------------------------------------------------------------- 3 Papi
    case "s3p1":
    case "s3p2":
    case "s3p3":
    case "s3p4": {
      const k = s === "s3p4" ? k01(T, a0 - 0.1, e.explose3) : s === "s3p1" ? 0.45 : 0.15;
      const pp = chaise(H_FAUTEUIL, ECH.papi, 0);
      const lit = tientLivre(pp, 0.03 * Math.sin(T * 2));
      const parle = s === "s3p3" ? bavarde(T, a0, a1) : 0;
      const aPapi = papi([HX + FAUTEUIL.x, 0, FAUTEUIL.z], FAUTEUIL.ry, s === "s3p4" ? { ...rit(lit, T, 0, 1), bg: lit.bg, bd: [-0.55 - 0.3 * ha(T), 0.1, -1.3] } : { ...tete(lit, s === "s3p3" ? 0.25 : 0.05, s === "s3p2" ? 0 : 0.1), torse: 0.04 }, s === "s3p4" || s === "s3p1" || s === "s3p2" ? RIRE(T, 0) : F("joie", "haut", "sourire", [0, 0], ["joues"]), { lux: mel(0.35, 1.7, k), ouv: parle });
      A.push(aPapi);
      livre = s === "s3p4" ? { ...livreTenu(aPapi, 0.3, 0.72, -0.3) } : livreTenu(aPapi, 0.34, 0.8, -0.3);
      if (s === "s3p2") livre = { ...livreTenu(aPapi, 0.42, 0.86, 0.02), ouvert: 0 };
      const nul = s === "s3p3";
      const pn = chaise(H_ASSISE, ECH.nina, 1);
      A.push(nina([HX - 2.0, 0, -3.7], -0.45, nul ? { ...tete(pn, 0, 0.15), bd: H.bouche(), tete: [0.12 * Math.sin(T * 9), 0.22, 0.1] } : rit(tete(pn, -0.35, 0), T, 1, mel(0.5, 1, k)), nul ? FN("ferme", "inquiet", "pince") : RIRE(T, 1, ["joues", "cils"]), false, { lux: nul ? 0 : mel(0.2, 1, k) }));
      const pt2 = parTerre(T, 2);
      A.push(tom([HX - 4.95, 0.05, -2.9], 0.35, nul ? { ...tete(pt2, 0.5, -0.1), bd: [-0.9, 0.3, -1.4], bg: [-0.9, 0.3, -1.4] } : rit(tete(pt2, 0.2, 0), T, 2, mel(0.5, 1, k), 0.2 * k), nul ? F("grand", "haut", "o", [0.4, -0.2]) : RIRE(T, 2), { lux: nul ? 0 : mel(0.2, 1, k) }));
      A.push(papa([HX - 2.45, 0, -5.45], -0.1, nul ? tete(bras(debout(T), H.hanche(), H.meche()), -0.2, 0.15) : rit(debout(T), T, 3, mel(0.4, 1, k)), nul ? F("ferme", "haut", "sourire") : RIRE(T, 3), { lux: nul ? 0 : mel(0.15, 0.9, k) }));
      break;
    }
    case "s3p5":
      A.push(act("e1", "enfant", surMaison(NOUS, [-1.5, 0, 3.4]), -0.6 - 2.3, ECH.enfant, bras(debout(T), H.pointeHaut(), H.pointeHaut(0.2)), F("joie", "haut", "rire", [0, 0], ["joues"]), { v: 6 }));
      A.push(act("e2", "habF", surMaison(NOUS, [2.0, 0, 3.0]), -0.6 - 0.9, 0.96, { ...marche(v * 4.5, 0.6), tete: [-0.6, -0.1, 0] }, F("joie", "haut", "sourire", [0, 0], ["joues"]), { v: 4 }));
      break;
    // ---------------------------------------------------------------- 4 Le printemps
    case "s4p1":
      livre = livrePose([HX + FAUTEUIL.x + 0.02, H_FAUTEUIL + 0.42, FAUTEUIL.z - 0.02], [-0.42, FAUTEUIL.ry, 0.03]);
      break;
    case "s4p2": {
      livre = livrePose([HX + FAUTEUIL.x + 0.02, H_FAUTEUIL + 0.42, FAUTEUIL.z - 0.02], [-0.42, FAUTEUIL.ry, 0.03]);
      const m = Math.sin(T * 1.4);
      A.push(papa([HX + TABLE[0], 0, TABLE[2] - 1.0], 0, { ...chaise(H_ASSISE, ECH.papa, 1), torse: 0.22, tete: [0, 0.32, 0], bg: [-0.95, -0.25, -0.9], bd: [-0.95 + 0.03 * m, -0.25, -0.9] }, F("bas", "triste", "triste")));
      A.push(nina([HX + TABLE[0] - 1.55, 0, TABLE[2] + 0.1], PI / 2 - 0.55, { ...chaise(H_ASSISE, ECH.nina, 2), torse: 0.12, tete: [0.1, 0.24 + 0.02 * m, 0], bg: [-0.85, -0.1, -0.8], bd: [-0.85, -0.1, -0.8] }, FN("bas", "triste", "ferme"), false));
      A.push(tom([HX + TABLE[0] + 1.5, 0.28, TABLE[2] + 0.1], -PI / 2 + 0.6, { ...chaise(H_ASSISE + 0.1, ECH.tom, 0), tete: [mel(-0.2, 0.3, k01(T, a0 + 0.8, a0 + 1.6)), 0.05, 0] }, F("grand", "triste", "ferme", [mel(-0.4, 0.4, u), 0])));
      break;
    }
    case "s4p3":
      A.push(promeneur("pr3", "hab", 2, [0.2, -11], [1.4, -4], v, 1.1, 0, 0.98, F("normal", "triste", "ferme", [0.7, 0])));
      A.push(act("m2", "habF", surMaison(2, [1.7, 0, 1.5]), 0.3, 0.96, rit(debout(T), T, 1, 0.8), RIRE(T, 1), { v: 5, lux: 0.6 }));
      break;
    // ---------------------------------------------------------------- 5 La lumière sous le plancher
    case "s5p1": {
      const vu = k01(T, a0 + 0.55, a0 + 0.95);
      A.push(ninaLit(T, vu > 0.5 ? FN("grand", "inquiet", "o", [0.3, 0.7]) : FN("bas", "triste", "ferme"), mel(0, 0.25, vu), mel(0.1, 0.32, vu)));
      break;
    }
    case "s5p2":
      A.push(ninaLit(T, FN("grand", "inquiet", "o", [0.3, 0.7]), 0.2, 0.35));
      A.push(papaLit(T, 0));
      break;
    case "s5p3": {
      const ph = Math.min(1, v / 0.75);
      const w = marche(ph * 4.4, 0.55);
      A.push(nina([HX - 1.5 - 0.35 * (1 - ph) + 0.2, 0, -2.5], -0.25, { ...(ph < 1 ? w : debout(T)), torse: 0.16, tete: [-0.1, 0.42, 0], bg: [-0.5, 0.45, -0.6], bd: [-0.5, 0.45, -0.6] }, FN("grand", "inquiet", "o", [0, 0.7]), true));
      break;
    }
    case "s5p4":
      A.push(nina([HX - 1.9, 0, -2.7], 0.25, { ...aGenoux(T, 0, 0.5), tete: [0.05, 0.12, 0.08], bg: [-1.35, 0.05, -0.35], bd: [-1.35, 0.05, -0.35] }, FN("grand", "inquiet", "ferme", [0, 0.8]), true));
      break;
    // ---------------------------------------------------------------- 6 La cave
    case "s6p1": {
      const x = mel(0.35, 1.65, u);
      A.push(nina([HX + x, 0, -1.0], PI / 2 - 0.65, tete(pointe(u * 6.2, 0.6), -0.55, 0.08), FN("grand", "inquiet", "pince", [0.6, 0.3]), true));
      break;
    }
    case "s6p2": {
      const x = mel(4.7, 2.7, u);
      A.push(nina([HX + x, yEsc(x) + 0.05, ESC.z], -PI / 2 + 0.25, descend(u * 13), FN("grand", "inquiet", "pince", [0.2, 0.5]), true));
      break;
    }
    case "s6p3": {
      const x = mel(2.2, 1.85, k01(T, a0, a0 + 0.7));
      const k = k01(T, a0 + 0.6, a0 + 1.2);
      A.push(nina([HX + x, Y_CAVE, -2.55], -0.95, mixP({ ...marche(v * 4, 0.4 * (1 - k)), tete: [-0.3, 0.1, 0] }, ecoute(T), k), FN("grand", "inquiet", T > e.riait6 ? "o" : "pince", [-0.6, 0]), true));
      break;
    }
    case "s6p4":
      A.push(nina([HX + 1.8, Y_CAVE, -2.5], -1.1, ecoute(T), FN("grand", "inquiet", "o", [-0.6, 0]), true));
      break;
    case "s6p5": {
      const k = k01(T, e.poignee - 0.5, e.poignee + 0.35);
      A.push(nina([HX + 1.8, Y_CAVE, -2.6], -0.98, mixP(ecoute(T), { ...debout(T), torse: 0.08, tete: [0.12, 0.08, 0], bd: [-1.0, -0.35, -0.45], bg: [-0.35, 0.1, -1.0] }, k), k > 0.5 ? FN("grand", "triste", "pince", [-0.6, 0.2]) : FN("plisse", "inquiet", "o", [-0.5, 0]), true));
      break;
    }
    // ---------------------------------------------------------------- 7 Tom
    case "s7p1": {
      const k = k01(T, e.ouvre + 0.05, e.ouvre + 0.5);
      A.push(tomCave(d, T, { regarde: 0 }));
      A.push(nina([mel(HX + 1.35, PORTE_N[0], k), Y_CAVE, -2.6], -PI / 2 + 0.25, { ...marche(k * 3, 0.4 * (1 - k)), torse: 0.05, tete: [-0.1, 0.18, 0], bd: [mel(-1.0, -0.4, k), 0.1, -0.6], bg: [-0.3, 0.1, -0.9] }, k > 0.6 ? FN("grand", "haut", "o", [0, 0.4]) : FN("grand", "inquiet", "pince", [0, 0.2]), true));
      break;
    }
    case "s7p2":
    case "s7p3":
    case "s7p4": {
      const at = tomCave(d, T, { regarde: 0 });
      A.push(at);
      if (s !== "s7p4") A.push(nina(PORTE_N, -PI / 2 + 0.05, tete(debout(T), 0, 0.2), FN("grand", "triste", "o", [0, 0.4], 1), true));
      break;
    }
    case "s7p5":
    case "s7p6": {
      const p2 = s === "s7p6";
      const parle = p2 ? bavarde(T, e.dit2, e.dit3, 1) : bavarde(T, e.dit0, e.dit1);
      const noir = p2 ? k01(T, e.arrete, e.noir) : 0;
      const base = perche(T, H_CAISSE, ECH.tom);
      const pose: Pose = { ...base, torse: 0.05 + 0.02 * Math.sin(T * 5), tete: [mel(0.22, 0.3, noir), mel(-0.12, -0.2, noir) + 0.03 * Math.sin(T * 6), 0.08 * Math.sin(T * 2.2)] };
      A.push(tomCave(d, T, { pose, face: F("grand", noir > 0.4 ? "inquiet" : "triste", "triste", [0.25, -0.1], [], 2), ouv: parle }));
      A.push(nina(p2 ? [HX - 0.85, Y_CAVE, -3.3] : PORTE_N, p2 ? -PI / 2 + 0.55 : -PI / 2 + 0.2, tete(bras(debout(T), undefined, p2 ? H.bouche() : H.coeur()), -0.1, 0.22), FN("grand", "triste", "ferme", [0, 0.4], 2), true));
      break;
    }
    // ---------------------------------------------------------------- 8 Toutes les nuits
    case "s8p1": {
      const x = mel(4.4, 2.7, u);
      const at = tom([HX + x, yEsc(x) + 0.05, ESC.z], -PI / 2 + 0.5, { ...descend(u * 11), tete: [0.15, 0.1, 0], bg: [-0.6, -0.4, -1.1], bd: [-0.6, -0.4, -1.1] }, F("grand", "inquiet", "pince", [0, 0.3]));
      A.push(at);
      livre = { M: tr(sqDe(at).torse, [0, 0.22, 0.46], [0, 0, 0.12]), ouvert: 0, s: 0.85 / at.ech };
      break;
    }
    case "s8p2": {
      const dort = k01(T, e.dort - 0.4, e.dort + 0.3) * (1 - k01(T, e.secoue - 0.03, e.secoue + 0.1));
      const sec = T > e.secoue - 0.03 && T < e.secoue + 0.4 ? Math.sin(T * 45) * 0.22 : 0;
      const p = rireForce({ ...perche(T, H_CAISSE, ECH.tom), tete: [0, 0, 0] }, T, 1 - dort);
      A.push(tomCave(d, T, { pose: { ...p, torse: mel(p.torse ?? 0, 0.3, dort), tete: [sec, mel(p.tete?.[1] ?? 0, 0.42, dort), 0.16 * dort] }, face: dort > 0.45 ? F("ferme", "triste", "ferme", [0, 0], ["cernes"], 1) : F(sec ? "grand" : "grand", "triste", ha(T, 0, 3.4) > 0.22 ? "force" : "triste", [0, 0.1], ["cernes"], 2) }));
      break;
    }
    case "s8p3":
      A.push(tomCave(d, T), ninaDort(T), papaLit(T, 0));
      break;
    // ---------------------------------------------------------------- 9 La blague
    case "s9p1": {
      const k = k01(T, e.assise - 0.45, e.assise + 0.2);
      const ph = Math.min(1, v / Math.max(0.3, e.assise - 0.45 - a0));
      const p0: V3 = [mel(HX - 0.85, PLACE_N[0], ph), Y_CAVE, mel(-3.1, PLACE_N[2], ph)];
      const prend = k01(T, t(d, 8, 6) - 0.1, t(d, 8, 7) + 0.2);
      A.push(nina(p0, mel(-1.9, -0.05, k), mixP(marche(ph * 5, 0.5 * (1 - k)), { ...surChaise(T, 0.5, ECH.nina, 1), tete: [-0.3, 0.2, 0], bd: [mel(-0.6, -0.85, prend), mel(0.05, 0.12, prend), -0.8], bg: [mel(-0.6, -0.75, prend), -0.1, -0.9] }, k), FN("normal", "triste", "doux", [-0.5, 0.3], 1), true));
      A.push(tomCave(d, T, { pose: { ...perche(T, H_CAISSE, ECH.tom), tete: [mel(0.55, 0.7, k), mel(-0.35, -0.25, k), 0] }, face: F("grand", "triste", "ferme", [0.4, -0.2], [], 2) }));
      break;
    }
    case "s9p2":
    case "s9p3":
    case "s9p4": {
      const lit = bavarde(T, e.lit0, e.lit1) || bavarde(T, e.lit2, e.lit3, 2) || bavarde(T, e.moi0, e.moi1, 1);
      const parle = bavarde(T, e.pas0, e.pas1, 1);
      const fini = T > e.lit3 - 0.1;
      const regard = k01(T, e.lit3 - 0.1, e.lit3 + 0.3);
      const pf = k01(T, e.pouffe - 0.25, e.pouffe + 0.25);
      const pn = surChaise(T, 0.5, ECH.nina, 1);
      A.push(nina(PLACE_N, mel(-0.05, -0.3, regard), { ...pn, torse: 0.1 + 0.06 * pf * ha(T), tete: [mel(-0.05, -0.42, regard), mel(0.26, 0.12, regard), 0.08 * Math.sin(T * 1.4)], bg: [-0.8, -0.12, -0.8], bd: [-0.8, 0.02, -0.75] }, pf > 0.4 ? FN("joie", "haut", "pince", [0, 0], 0) : fini ? FN("normal", "haut", "pince", [-0.6, 0.2]) : FN("bas", "doux", "doux", [0, 0.4]), true, { ouv: pf > 0.6 ? 0 : lit, lux: 0.35 * pf, pale: pf < 0.7 }));
      const pose: Pose = { ...perche(T, H_CAISSE, ECH.tom), torse: 0.04 + 0.05 * pf * ha(T, 1), tete: [mel(0.35, 0.55, regard), mel(0.1, -0.28, regard), mel(0, 0.14, regard)], bg: [-0.7, 0.1, -0.7], bd: [-0.75, 0.0, -0.95] };
      A.push(tomCave(d, T, { pose, face: pf > 0.4 ? F("joie", "haut", "sourire", [0, 0], ["joues"], 1) : fini ? F("grand", "inquiet", "ferme", [0.4, -0.2], [], 1) : F("grand", "doux", "ferme", [0.5, 0.4], [], 1), ouv: parle }));
      break;
    }
    case "s9p5":
    case "s9p6":
    case "s9p7": {
      const k = s === "s9p5" ? k01(T, e.ri - 0.35, e.ri + 0.15) : 1;
      A.push(nina(PLACE_N, -0.25, rit({ ...surChaise(T, 0.5, ECH.nina, 1), tete: [-0.35, 0, 0] }, T, 1, k, 0.15), RIRE(T, 1, ["joues", "cils"]), true, { lux: 1.6 * k }));
      const pt3 = rit({ ...perche(T, H_CAISSE, ECH.tom), tete: [0.3, 0, 0] }, T, 0, k);
      A.push(tom(TOM_P, TOM_RY, { ...pt3, jg: [-1.35 + 0.3 * Math.sin(T * 14) * k, 0.05, 1.0], jd: [-1.35 - 0.3 * Math.sin(T * 14) * k, 0.05, 1.0] }, { ...RIRE(T, 0), larmes: 1 }, { lux: luxTom(d, T) }));
      A.push(papaLit(T, s === "s9p5" ? 0 : k01(T, e.papa, e.papa + 0.25)));
      break;
    }
    case "s9p8": {
      const k = k01(T, e.savon - 0.45, e.savon - 0.1);
      const p = chaise(H_ASSISE, ECH.fernand, 1);
      A.push(act("fernand", "fernand", [FX, 0, -3.5], 0, ECH.fernand, { ...p, torse: 0.05, tete: [mel(0, 0.25, k), mel(0.0, 0.22, k), 0], bg: [mel(-1.5, -1.35, k), -0.2, mel(-1.9, -0.95, k)], bd: [-0.95, 0.1, -0.6] }, k > 0.5 ? F("grand", "haut", "o", [0.5, 0.5], ["tombante", "bulles"]) : F("normal", "plat", "pince", [0, 0], ["tombante", "bulles"]), { mainG: "savon", mainD: "cuillere" }));
      break;
    }
    // ---------------------------------------------------------------- 10 L'appel, la fin
    case "s10p1": {
      const w = Math.sin(T * 9);
      const S = (k: number) => H.salue(k);
      A.push(tom([-0.05, 0, 0.6], 0.0, { ...bras(debout(T), S(w), H.leve(0.2)), y: 0.09 * Math.abs(w) }, RIRE(T, 0), { lux: 0.5 }));
      A.push(nina([-1.15, 0, 0.1], 0.12, bras(debout(T, 1), undefined, S(-w)), RIRE(T, 1, ["joues", "cils"]), true, { lux: 0.5 }));
      A.push(papa([1.2, 0, -0.2], -0.15, bras(debout(T, 2), S(w)), F("joie", "doux", "rire", [0, 0], ["joues"]), { lux: 0.4 }));
      A.push(act("boul", "boul", [-2.35, 0, -2.6], 0.25, ECH.boul, bras(debout(T, 3), H.leve(0.1 * w)), RIRE(T, 3), { lux: 0.4 }));
      A.push(act("mari", "mari", [-0.75, 0, -3.6], 0.1, ECH.mari, bras(debout(T, 4), [-2.8, 0.3, -0.2 + 0.2 * w]), RIRE(T, 4), { mainG: "baguette", lux: 0.3 }));
      A.push(act("fernand", "fernand", [2.45, 0, -3.0], -0.2, ECH.fernand, bras(debout(T, 5), undefined, [-2.4, 0.35, -0.5]), F("joie", "haut", "sourire", [0, 0], ["tombante", "joues"]), { lux: 0.3 }));
      A.push(act("j0", "jum", [0.75, 0, -4.4], -0.05, ECH.jum, { ...acclame(T, 0), y: 0.1 * Math.abs(w) }, RIRE(T, 0, ["joues", "taches"]), { v: 0, lux: 0.3 }));
      break;
    }
    case "s10p2":
      A.push(act("e1", "enfant", [MX - 1.45, 0, 1.3], 2.6, ECH.enfant, tete(bras(debout(T), H.pointeHaut()), 0.2, -0.3), F("joie", "haut", "rire"), { v: 2 }));
      A.push(act("p", "habF", [MX + 1.65, 0, 1.2], -0.6, 0.95, tete(bras(debout(T, 2), H.hanche(), H.meche()), 0.1, 0), F("normal", "haut", "o", [-0.6, -0.4]), { v: 5 }));
      break;
    case "s10p3": {
      const an = nina([HX + FAUTEUIL.x + 0.22, 0.02, FAUTEUIL.z + 0.02], FAUTEUIL.ry - 0.05, { ...tientLivre(chaise(H_FAUTEUIL, ECH.nina, 1), 0.02 * Math.sin(T * 2)), tete: [-0.1, 0.12, 0.05 * Math.sin(T * 3)] }, RIRE(T, 1, ["joues", "cils"]), true, { lux: 0.7 });
      A.push(an);
      livre = livreTenu(an, 0.28, 0.78, -0.35);
      A.push(tom([HX - 4.75, 0.05, -2.95], 0.55, rit(tete(parTerre(T, 2), 0.2, 0), T, 0, 1), RIRE(T, 0), { lux: 0.9 }));
      A.push(papa([HX - 1.95, 0, -3.9], -0.5, rit(chaise(H_ASSISE, ECH.papa, 1), T, 3, 1), RIRE(T, 3), { lux: 0.8 }));
      break;
    }
    case "s10p4":
      A.push(tom([0.2, 0, -5.2], 0, acclame(T, 0), RIRE(T, 0), { lux: 0.5 }));
      A.push(nina([-0.9, pente(-5.6), -5.6], 0.1, acclame(T, 1), RIRE(T, 1), true, { lux: 0.5 }));
      A.push(papa([1.4, pente(-6), -6], -0.1, acclame(T, 2), RIRE(T, 2), { lux: 0.4 }));
      A.push(act("m2", "habF", surMaison(2, [1.7, 0, 1.5]), 0.3, 0.96, rit(debout(T), T, 1), RIRE(T, 1), { v: 5, lux: 0.6 }));
      balcon();
      break;
  }
  // le livre sur les genoux de Tom, puis entre les mains de Nina
  if (/^s7|^s8p[23]|^s9p[1-7]/.test(s)) {
    const at = A.find((x) => x.id === "tom");
    const an = A.find((x) => x.id === "nina");
    if (at) {
      const chezTom = { M: tr(sqDe(at).bassin, [0, 0.6, 0.98], [-0.8, 0, 0]), ouvert: 1, s: 0.82 / at.ech };
      const pris = s === "s9p1" ? k01(T, t(d, 8, 6), t(d, 8, 7) + 0.3) : s > "s9p1" && s.startsWith("s9") ? 1 : 0;
      if (pris > 0.5 && an) {
        // posé entre eux deux, sur les genoux de Nina, tourné vers Tom
        livre = { M: tr(sqDe(an).bassin, [-0.3, 0.42, 0.92], [-0.55, -0.12, 0]), ouvert: 1, s: 1 / an.ech };
      } else livre = chezTom;
    }
  }
  return { acts: A, livre };
}
void Y_ETAGE;
void vers;
