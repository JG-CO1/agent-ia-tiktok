/** « Le parking des derniers voyages » (parking-voiture) — QUI EST LÀ : Louane (13 ans, et 7 ans), papa (hier et aujourd'hui), maman, le petit frère (3 et 9 ans). Poses calées sur les mots. PUR. */
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { assisSur, brasVers, flechit, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import type { ListeO } from "../atelier/dessin";
import { CUI, E, E7, EF, EF9, EL, EM, EP, EP2, LOU_C, MINI, PAPA_C, PI, V, alea, borne, bavarde, chante, coup, dit, f, fen, k01, lieuDe, lisse, mel, planDe, pt, t, tr, trajets, type Donnees, type Evts, type M4, type Mb, type Note, type Pose, type V3 } from "./histoire";
import { bx, cy, pq, sp, tube } from "./outils";
import { RET, cRet, zRet } from "./lieux";
import { M_POISSON, portePivot, surPoisson } from "./voiture";
import { assiette, casqueJaune, chipsSac, cartePapier } from "./objets";

type Sq = ReturnType<typeof squelette>;
const CHATAIN = "#7C4A26", PEAU = "#F2C49E", TACHES = ["taches", "joues"] as Face["traits"];
export const LOUANE: Style = { peau: PEAU, poil: CHATAIN, coupe: "chignon", iris: "#4E8A5A", tenue: "veste", haut: "#3F74BC", bas: "#F0B23C", pied: "#E84A3C", c2: "#FFFFFF", c3: "#F04A5A", mhaut: "tissu" };
export const PETITE: Style = { peau: PEAU, poil: CHATAIN, coupe: "couettes", iris: "#4E8A5A", tenue: "tshirt", haut: "#FF6A5A", bas: "#3F74BC", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#FF6A5A", court: true, bras: true };
export const PAPA: Style = { peau: "#E8B084", poil: "#4A3020", coupe: "court", iris: "#4E7A4A", tenue: "chemise", haut: "#F06A3A", bas: "#E8DCC0", pied: "#8A5A34", c2: "#FFF3DC", bras: true };
export const PAPA2: Style = { ...PAPA, poil: "#6E5A4C", haut: "#4A7AB0", bas: "#3A4258", pied: "#5A4030", c2: "#F6F0E0", tenue: "tablier", bras: true };
export const MAMAN: Style = { peau: "#F0BE96", poil: "#A8502A", coupe: "carre", iris: "#3E6A9A", tenue: "tshirt", haut: "#22A8B8", bas: "#FFF3DC", pied: "#F0B23C", c2: "#FFFFFF", c3: "#F4D47A", acc: ["chapeau"] };
export const FRERE: Style = { peau: PEAU, poil: "#A8703A", coupe: "court", iris: "#5A3A26", tenue: "tshirt", haut: "#5AB8F0", bas: "#2E3A5A", pied: "#F0B23C", c2: "#FFFFFF", bras: true, court: true };
export const FRERE9: Style = { ...FRERE, haut: "#7ACB4A", coupe: "petard", tenue: "pyjama", bras: false, court: false, bas: "#7ACB4A" };

const B = (L: ListeO, M: M4, p: V3, s: V3, c: string, r?: V3, lum?: number): void => bx(L, p, s, c, lum ? "lum" : "tissu", r, M, lum, false);
/** Ceinture : bandoulière et sangle du ventre. `cote` = épaule. */
export function ceinture(L: ListeO, sq: Sq, cote: 1 | -1, w = 1): void { B(L, sq.torse, [0, 0.55, 0.285 * w], [0.12, 1.12, 0.03], "#3A3E48", [0, 0, -cote * 0.62]); B(L, sq.torse, [0, 0.1, 0.29 * w], [0.98 * w, 0.1, 0.03], "#3A3E48"); B(L, sq.torse, [-cote * 0.36, 0.12, 0.315 * w], [0.16, 0.15, 0.04], "#E0402E"); }
/** Fleurs de la chemise de papa. */
function fleursC(L: ListeO, sq: Sq): void {
  const f1 = (M: M4, x: number, y: number, z: number, i: number): void => { const c = ["#FFE27A", "#FFFFFF", "#7ADCE8"][i % 3]; for (let k = 0; k < 4; k++) { const a = k * 1.57 + i; B(L, M, [x + 0.055 * Math.cos(a), y + 0.055 * Math.sin(a), z], [0.07, 0.07, 0.02], c, [0, 0, a]); } B(L, M, [x, y, z + 0.008], [0.05, 0.05, 0.02], "#B8322A"); };
  for (const [i, [x, y]] of ([[-0.3, 0.78], [0.32, 0.4], [-0.22, 0.34], [0.3, 0.82], [-0.36, 0.56], [0.14, 0.18]] as const).entries()) f1(sq.torse, x, y, 0.272, i); for (const [i, M] of [sq.brasG, sq.brasD].entries()) { f1(M, 0, -0.05, 0.225, i); f1(M, 0.08, -0.24, 0.225, i + 1); }
}
/** Miettes de chips sur le pull du petit. */
function miettes(L: ListeO, sq: Sq, n = 9): void { for (let i = 0; i < n; i++) sp(L, [(alea(i * 3) - 0.5) * 0.76, 0.12 + 0.72 * alea(i * 5), 0.275], [0.16, 0.13, 0.03], ["#FFC83A", "#F2A82A"][i % 2], "mat", [0, 0, alea(i) * 3], sq.torse); sp(L, [0.16, 0.13, 0.43], [0.12, 0.1, 0.03], "#FFC83A", "mat", [0, 0, 0.5], sq.tete); }
/** Mèches défaites qui volent : `v` = direction du vent (monde), `k` = force 0..1. */
export function meches(L: ListeO, sq: Sq, T: number, v: V3, k: number, c = CHATAIN, n = 9): void {
  if (k < 0.03) return; const e = Math.hypot(sq.racine.elements[0], sq.racine.elements[1], sq.racine.elements[2]), cote = Math.sign(pt(sq.tete.clone().invert(), [sq.tete.elements[12] + v[0], sq.tete.elements[13] + v[1], sq.tete.elements[14] + v[2]])[0]) || 1;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1); let p = pt(sq.tete, [cote * (0.42 - 0.36 * (i % 3) * 0.5), 0.98 - 0.75 * u + 0.05 * (i % 2), -0.1 - 0.3 * alea(i * 3)]); const l = (0.17 + 0.09 * alea(i * 7)) * e * k;
    for (let s = 0; s < 5; s++) { const w = 0.55 * Math.sin(T * 17 + i * 1.7 - s * 1.15) * (0.35 + 0.2 * s), q: V3 = [p[0] + l * (v[0] + 0.25 * w * v[2]), p[1] + l * (v[1] + 0.7 * w - 0.05 * s), p[2] + l * (v[2] - 0.25 * w * v[0])]; tube(L, p, q, (0.1 - 0.013 * s) * e, i % 3 ? c : "#96602E", "mat"); p = q; }
  }
}
/** Pétales pris dans les cheveux. */
export function petalesCheveux(L: ListeO, sq: Sq, n = 1): void { for (let i = 0; i < n; i++) sp(L, [[0.3, 0.93, 0.36], [-0.34, 0.9, 0.2], [0.1, 1.0, 0.1]][i] as V3, [0.2, 0.07, 0.3], "#FFC21E", "mat", [0.5, 0.6 + i, 0.4], sq.tete); }
/** Les deux mains de la trompette : une au coin de la bouche, l'autre un peu devant, qui appuie sur les pistons (`k` = coup). */
function trompe(p: V3, ry: number, ech: number, q: Pose, T: number, k: number, u: number): Pose { if (u < 0.01) return q; const H = squelette(p, ry, q, ech).tete; return saisir(p, ry, ech, q, { d: pt(H, [-0.2, 0.06 + 0.015 * Math.sin(T * 14), 0.62]), g: pt(H, [0.14, 0.02 + 0.05 * k, 0.95]) }, u); }

const assisV = (T: number, p: V3, h: number, e: number, g: number, b?: { bg?: Mb; bd?: Mb }): { p: V3; pose: Pose } => ({ p: [p[0], V.sol, p[2]], pose: assisSur(T, h - V.sol, e, g, b) });
// ------------------------------------------------------------------ LA FAMILLE DANS LA VOITURE
export type Fam = { /** notes chantées (vide : ils se taisent) */ N: Note[]; /** 0 muet .. 1 à fond */ joie: number; carte?: number; sansCarte?: boolean; dort?: number; regardRetro?: number; ennui?: number; trompe?: number };
function papaV(T: number, F1: Fam, o: { regard?: [number, number]; bouche?: Face["bouche"]; yeux?: Face["yeux"]; tete?: [number, number, number] } = {}): ActeurM {
  const { p, pose } = assisV(T, V.papa, V.hAv, EP, 0), c = coup(T, F1.N), ouv = chante(T, F1.N), W: V3 = V.volant, tb = F1.joie * Math.abs(Math.sin(T * 8.7)), a = 0.05 * Math.sin(T * 2.1);
  const q0: Pose = { ...pose, torse: (pose.torse ?? 0) + 0.03 * c, roulis: 0.05 * F1.joie * Math.sin(T * 4.35), tete: o.tete ?? [0.1 * Math.sin(T * 1.3) * (1 - F1.joie), -0.04 - 0.12 * c + 0.1 * (F1.ennui ?? 0), 0.12 * F1.joie * Math.sin(T * 4.35)] };
  const q = saisir(p, 0, EP, q0, { g: [W[0] + 0.24 * Math.cos(a), W[1] + 0.12 + 0.09 * tb * (Math.sin(T * 8.7) > 0 ? 1 : 0), W[2] + 0.02], d: [W[0] - 0.24 * Math.cos(a), W[1] + 0.12 + 0.09 * tb * (Math.sin(T * 8.7) < 0 ? 1 : 0), W[2] + 0.02] });
  return acteur("papa", p, 0, EP, q, PAPA, F(o.yeux ?? (ouv === 2 && c > 0.6 ? "joie" : "normal"), F1.ennui ? "plat" : "doux", o.bouche ?? (F1.ennui ? "ferme" : "sourire"), o.regard, ["moustache"]), { ouv, etat: { touche: ["maman", "volant"], saisit: ["volant"] }, plus: (L, sq) => { fleursC(L, sq); ceinture(L, sq, 1); } });
}
function mamanV(T: number, F1: Fam, o: { yeux?: Face["yeux"]; bouche?: Face["bouche"]; tete?: [number, number, number]; regard?: [number, number] } = {}): ActeurM {
  const { p, pose } = assisV(T, V.maman, V.hAv, EM, 1), c = coup(T, F1.N), tp = F1.trompe ?? 0, ouv = tp > 0.5 ? 0 : chante(T, F1.N), C0: V3 = [V.maman[0], 1.35, 0.84];
  let q: Pose = { ...pose, roulis: -0.06 * F1.joie * Math.sin(T * 4.35), tete: o.tete ?? [0.12 * Math.sin(T * 0.9), 0.1 - 0.12 * c, -0.12 * F1.joie * Math.sin(T * 4.35)] };
  if (F1.sansCarte) q = { ...q, bg: [-1.2 - 0.25 * c, -0.3 + 0.2 * c, -1.2], bd: [-1.2 - 0.25 * c, -0.3 + 0.2 * c, -1.2] }; else q = saisir(p, 0, EM, q, { g: [C0[0] + 0.47, C0[1] - 0.02, C0[2] - 0.03], d: [C0[0] - 0.47, C0[1] - 0.02, C0[2] - 0.03] });
  q = trompe(p, 0, EM, q, T, c, tp);
  return acteur("maman", p, 0, EM, q, MAMAN, F(o.yeux ?? (tp > 0.5 || (ouv === 2 && c > 0.5) ? "joie" : "normal"), F1.ennui ? "plat" : "haut", o.bouche ?? (tp > 0.5 ? "o" : F1.ennui ? "ferme" : "sourire"), o.regard, tp > 0.5 ? ["joues"] : []), { ouv, etat: { touche: ["papa"] }, plus: (L, sq) => { ceinture(L, sq, -1); if (tp > 0.5) joues(L, sq, MAMAN.peau, 0.6 + 0.4 * c); if (!F1.sansCarte && tp < 0.5) cartePapier(L, tr(null, C0, [-0.32, 0, 0])); } });
}
/** Joues gonflées de trompettiste. */
export function joues(L: ListeO, sq: Sq, peau: string, k: number): void { for (const s of [-1, 1]) sp(L, [s * 0.27, 0.22, 0.36], [0.24 + 0.08 * k, 0.2 + 0.06 * k, 0.14 + 0.08 * k], peau, "peau", undefined, sq.tete); }
function frereV(T: number, F1: Fam): ActeurM {
  const { p, pose } = assisV(T, V.frere, V.hAr + 0.12, EF, 2, { bg: [-0.5, 0.05, -1.1], bd: [-0.72, -0.12, -1.3] }), c = coup(T, F1.N), r = Math.sin(T * 1.9), ch = F1.joie > 0.3 ? chante(T, F1.N) : 0;
  const q: Pose = { ...pose, torse: 0.02 + 0.03 * r, tete: [-0.28, 0.1 - 0.05 * r - 0.14 * c * F1.joie, 0.34 - 0.02 * r] };
  return acteur("frere", p, 0, EF, q, FRERE, F("ferme", "doux", ch ? "o" : "doux", undefined, ["joues"]), { ouv: ch || (r > 0.55 ? 1 : 0), etat: { touche: ["louane", "siege enfant", "chips"] }, plus: (L, sq) => { miettes(L, sq); ceinture(L, sq, 1); chipsSac(L, tr(sq.torse, [-0.06, 0.12, 0.46], [-0.5, 0.2, 0.1], 1 / EF * 0.62)); } });
}
export type Pet = { casque: number; /** le casque suit ce repère au lieu de sa tête */ yeux: Face["yeux"]; sourcils: Face["sourcils"]; bouche: Face["bouche"]; regard?: [number, number]; tete: [number, number, number]; ouv?: 0 | 1 | 2; ry?: number; bras?: { bg?: Mb; bd?: Mb }; torse?: number; dent?: boolean; dz?: number; roulis?: number };
function petiteV(T: number, o: Pet): ActeurM {
  const { p, pose } = assisV(T, V.petite, V.hAr, E7, 3, o.bras ?? { bg: [-0.95, -0.35, -1.55], bd: [-0.95, -0.35, -1.55] }), P: V3 = [p[0], p[1], p[2] + (o.dz ?? 0)];
  const q: Pose = { ...pose, torse: (pose.torse ?? 0) + (o.torse ?? 0), roulis: o.roulis ?? 0, tete: o.tete };
  return acteur("petite", P, o.ry ?? 0, E7, q, PETITE, F(o.yeux, o.sourcils, o.bouche, o.regard, [...(TACHES ?? []), ...(o.dent ? (["trou"] as const) : [])]), { ouv: o.ouv ?? 0, etat: { touche: ["louane", "flanc"] }, plus: (L, sq) => { ceinture(L, sq, -1); if (o.casque > 0.5) casqueJaune(L, sq.tete); } });
}
/** Elle boude contre la vitre. */
const BOUDE = (T: number): Pet => ({ casque: 1, yeux: "bas", sourcils: "colere", bouche: "ferme", regard: [-0.6, 0.1], ry: -0.42, tete: [-0.34, 0.04 + 0.015 * Math.sin(T * 1.4), 0.16] });
/** La grande, assise au milieu : personne ne la voit. */
type Gr = { yeux: Face["yeux"]; sourcils: Face["sourcils"]; bouche: Face["bouche"]; regard?: [number, number]; larmes?: 0 | 1 | 2; tete: [number, number, number]; ry?: number; av?: number; torse?: number; bg?: Mb; bd?: Mb; mains?: { g?: V3; d?: V3 }; km?: number; ouv?: 0 | 1 | 2; roulis?: number; vent?: number };
function grandeV(T: number, o: Gr): ActeurM {
  const { p, pose } = assisV(T, V.grande, V.hAr, EL, 4, { bg: o.bg ?? [-0.62, 0.0, -0.95], bd: o.bd ?? [-0.62, 0.0, -0.95] }), P: V3 = [p[0], p[1], p[2] + (o.av ?? 0)], ry = o.ry ?? 0;
  let q: Pose = { ...pose, torse: (pose.torse ?? 0) + (o.torse ?? 0), roulis: o.roulis ?? 0, tete: o.tete }; if (o.mains) q = saisir(P, ry, EL, q, o.mains, o.km ?? 1);
  return acteur("louane", P, ry, EL, q, LOUANE, F(o.yeux, o.sourcils, o.bouche, o.regard, TACHES, o.larmes ?? 0), { ouv: o.ouv ?? 0, etat: { touche: ["petite", "frere", "papa", "maman", "assise", "dossier siege", "siege enfant"] }, plus: (L, sq, T2) => { ceinture(L, sq, 1); petalesCheveux(L, sq, 1); meches(L, sq, T2, [0.25, 0.2, -0.9], 0.55 * (o.vent ?? 1), CHATAIN, 7); } });
}
export { papaV, mamanV, frereV, petiteV, grandeV };

/** Où est le casque jaune pendant qu'on l'enlève : 0 = sur la tête, 1 = levé dans la main de la grande. */
export function casqueOte(d: Donnees, T: number): { k: number; M: M4 } {
  const e = E(d), k = k01(T, e.leve, e.ote), a = petiteV(T, petiteDe(d, T)), sq = a.sq as Sq, M0 = sq.tete; const d1 = lisse(k);
  const base = pt(M0, [0, 0.42, 0]), M = tr(null, [base[0] + 0.16 * d1, base[1] + 0.86 * E7 * Math.sin((d1 * PI) / 2) + 0.06 * Math.sin(T * 2) * d1, base[2] + 0.34 * d1], [(a.pose.tete?.[1] ?? 0) * (1 - d1) - 0.12 * d1, (a.ry + (a.pose.tete?.[0] ?? 0)) * (1 - d1) + 0.1 * d1, (a.pose.tete?.[2] ?? 0) * (1 - d1) - 0.18 * d1], E7, "YXZ");
  return { k: d1, M: tr(M, [0, -0.42, 0]) };
}
export function petiteDe(d: Donnees, T: number): Pet {
  const e = E(d), p = planDe(d, T);
  if (p === "moi") { const s = fen(T, e.soupir, e.soupir + 0.25, e.soupir + 0.3, e.soupir + 0.7); return { ...BOUDE(T), torse: -0.04 * s, tete: [-0.5, 0.02 - 0.12 * s, 0.14] }; }
  if (p === "casque") return { ...BOUDE(T), ry: -0.1, yeux: "normal", regard: [-0.7, 0], tete: [-0.24, 0.04, 0.07] };
  if (p === "nul") return { ...BOUDE(T), ry: -0.55, yeux: "ferme", bouche: "ferme", tete: [-0.42, 0.1 + 0.03 * Math.sin(T * 1.6), 0.18] };
  if (p === "main" || p === "enleve") {
    const k = k01(T, e.touche - 0.1, e.touche + 0.35), o = k01(T, e.ote + 0.12, e.ote + 0.3), cli = fen(T, e.ote + 0.24, e.ote + 0.3, e.ote + 0.34, e.ote + 0.4) + fen(T, e.ote + 0.52, e.ote + 0.58, e.ote + 0.62, e.ote + 0.68);
    return { casque: T < e.leve ? 1 : 0, yeux: cli > 0.5 ? "ferme" : o > 0.4 ? "grand" : k > 0.5 ? "bas" : "normal", sourcils: o > 0.4 ? "haut" : k > 0.5 ? "inquiet" : "plat", bouche: o > 0.4 ? "o" : "ferme", regard: o > 0.4 ? [0.2, 0.2] : [-0.5, 0], ry: mel(-0.32, -0.05, o), tete: [mel(-0.22, 0.12, o), mel(0.05, -0.05, o), mel(0.1, 0, o)] };
  }
  if (p === "riais") { const r = k01(T, e.rire, e.rire + 0.16), s = r * Math.sin((T - e.rire) * 17); return { casque: 0, yeux: r > 0.4 ? "joie" : "grand", sourcils: "haut", bouche: r > 0.4 ? "rire" : "sourire", dent: true, ouv: 0, ry: 0.08, torse: -0.05 * r + 0.045 * s, roulis: -0.05 * r, tete: [0.12, -0.12 * r + 0.07 * s, -0.12 * r], bras: r > 0.4 ? { bg: [-1.25 + 0.12 * s, -0.42, -1.35], bd: [-1.05 - 0.12 * s, 0.1, -1.3] } : undefined }; }
  return BOUDE(T);
}
/** Ce que chantent, font et regardent les autres, plan par plan. */
export function famille(d: Donnees, T: number): Fam {
  const e = E(d), p = planDe(d, T);
  if (p === "coton" || p === "entendu") return { N: e.sourde, joie: 1, sansCarte: true };
  if (["chantent", "faux", "fort", "bruits", "retro", "effet", "main", "enleve"].includes(p)) return { N: e.voiture, joie: T < e.voiture[e.voiture.length - 1].t + 0.5 ? 1 : 0, sansCarte: true, trompe: p === "bruits" ? k01(T, e.c("bruits") - 0.02, e.c("bruits") + 0.12) : 0 };
  if (p === "question" || p === "chanson") return { N: e.dernier, joie: 1, sansCarte: true };
  return { N: [], joie: 0 };
}

export function acteurs(d: Donnees, T0: number): ActeurM[] {
  const T = Math.round(T0 * 30) / 30, e = E(d), p = planDe(d, T), J = trajets(d), A: ActeurM[] = [];
  const lou = (P: V3, ry: number, pose: Pose, face: Face, o: Parameters<typeof acteur>[7] = {}, vent: [V3, number] = [[0.8, 0.2, -0.5], 1], pet = 0): void => { A.push(acteur("louane", P, ry, EL, pose, LOUANE, face, { ...o, plus: (L, sq, t2) => { meches(L, sq, t2, vent[0], vent[1]); if (pet) petalesCheveux(L, sq, pet); o.plus?.(L, sq, t2); } })); };
  switch (p) {
    // ---------------------------------------------------------------- 0. ELLE ROULE
    case "ouverture": case "roue": {
      const P: V3 = [2.86, 0, 0.55], ry = -0.42, k = 0.03 * Math.sin(T * 9);
      lou(P, ry, plante(P, ry, EL, { torse: -0.1 + k * 0.6, roulis: -0.03, tete: [-0.34, 0.06, -0.05 + k], bg: [-0.35 + k * 2, 0.62, -0.75], bd: [-0.55 - k * 2, 0.42, -0.95], jg: [0], jd: [0] }, 0.3), F("grand", "haut", "o", [-0.6, 0], TACHES), { ouv: 1 }); return A;
    }
    case "petale": {
      const P: V3 = [2.86, 0, 0.55], ry = -0.24, k = k01(T, e.c("petale") - 0.1, e.pose0 - 0.1), v = k01(T, e.pose0, e.pose0 + 0.25);
      lou(P, ry, plante(P, ry, EL, mixP({ torse: -0.04, tete: [-0.3, 0, 0], bg: [-0.35, 0.4, -0.75], bd: [-0.5, 0.3, -0.95], jg: [0], jd: [0] }, { torse: 0.03, tete: [-0.12, 0.02 + 0.2 * v, 0.05], bg: [-0.1, 0.16, -0.5], bd: [-0.98, -0.06, -0.62], jg: [0], jd: [0] }, k), 0.26), F(v > 0.5 ? "normal" : "grand", "haut", v > 0.5 ? "doux" : "o", v > 0.5 ? [0, 0.8] : [-0.5, 0.3], TACHES), { ouv: v > 0.5 ? 0 : 1 }, [[0.8, 0.16, -0.5], 0.85]); return A;
    }
    // ---------------------------------------------------------------- 1. MOINS SEPT
    case "ascenseur": { const P: V3 = [0, 0, 3.45], k = k01(T, e.portes, e.portes + 0.6), y = 0.012 * Math.sin(T * 23) * (1 - k01(T, e.ding - 0.05, e.ding)); lou([P[0], y > 0 ? 0 : 0, P[2]], PI, plante(P, PI, EL, respire({ torse: 0.02 + y, tete: [0, mel(-0.14, 0.02, k), 0], bg: [0.02, 0.07, -0.15], bd: [0.0, 0.07, -0.15], jg: [0], jd: [0] }, T)), F(k > 0.4 ? "grand" : "normal", k > 0.4 ? "haut" : "plat", k > 0.4 ? "o" : "ferme", [0, k > 0.4 ? 0 : -0.7], TACHES), { ouv: k > 0.6 ? 1 : 0 }, [[0.2, 0.3, 0.8], 0.75 * k01(T, e.portes + 0.2, e.portes + 0.7)]); return A; }
    case "allee": { const m = suit(J.sort, T, EL, undefined, { regard: [2.2 * Math.sin(T * 1.7), 1.7, -9] }); lou(m.p, m.ry, m.pose, F("grand", "haut", "o", undefined, TACHES), {}, [[0.3, 0.2, 0.8], 0.45]); return A; }
    case "vendues": { const m = suit(J.marche, T, EL, undefined, { regard: [1.2 - 3 * k01(T, e.c("vendues"), e.fc("vendues")), 1.8, -24] }); lou(m.p, m.ry, m.pose, F("grand", "haut", "sourire", [0.5 * Math.sin((T - e.c("vendues")) * 2.6), 0], TACHES), {}, [[0.3, 0.2, 0.8], 0.6]); return A; }
    case "voyages": { const m = suit(J.longe, T, EL, undefined, { regard: [mel(2.6, -1, k01(T, e.c("voyages"), e.c("voyages") + 0.9)), 1.8, -24] }); lou(m.p, m.ry, m.pose, F("grand", "haut", "sourire", [0.6, 0], TACHES), {}, [[0.5, 0.2, 0.7], 0.6]); return A; }
    // ---------------------------------------------------------------- 2. LA VERTE
    case "notre": { const m = suit(J.arrive, T, EL, undefined, { regard: [0.4, 1.4, 1.6] }), k = k01(T, e.touche2 - 0.1, e.touche2 + 0.3); lou(m.p, m.ry, k > 0 ? { ...m.pose, bg: [mel(m.pose.bg[0], -1.35, k), -0.3 * k, mel(m.pose.bg[2] ?? 0, -1.9, k)] } : m.pose, F("grand", k > 0.5 ? "triste" : "haut", k > 0.5 ? "doux" : "o", [-0.5, 0], TACHES), {}, [[0.7, 0.2, -0.6], 0.9]); return A; }
    case "verte": {
      const P: V3 = [2.4, 0, -1.5], ry = -0.35, u = borne((T - e.doigt) / Math.max(0.3, e.doigtF - e.doigt)), M = M_POISSON(tr(null, [0, 0, 0])), c = surPoisson(tr(M, [0, 0.0, 0.01]), 0.0 + 0.2 * lisse(u), 1.32);
      const q = saisir(P, ry, EL, plante(P, ry, EL, { torse: 0.12, tete: [-0.3, 0.26, 0], bg: [0, 0.1, -0.2], bd: [-0.6, 0, -0.4], jg: [0], jd: [0], y: -0.03 }), { d: [c[0] + 0.02, c[1] + 0.02, c[2]] }); lou(P, ry, q, F("normal", "triste", "doux", [0.1, 0.7], TACHES), { etat: { touche: ["portiere"] } }, [[0.6, 0.2, -0.7], 0.9]); return A;
    }
    // ---------------------------------------------------------------- 3. L'ÉTÉ
    case "ouvre": {
      const m = suit(J.recule, T, EL, undefined, {}), an = anglePorte(d, T), h = pt(portePivot(tr(null, [0, 0, 0]), an), [0.1, 1.06, V.pz1 - V.pz0 - 0.24]), k = k01(T, e.poignee - 0.3, e.poignee) * (1 - k01(T, e.tire + 0.35, e.tire + 0.6)), g = k01(T, e.tire + 0.1, e.tire + 0.55);
      const ry = mel(-2.3, -0.85, k01(T, e.tire - 0.1, e.tire + 0.5)), q0 = plante(m.p, ry, EL, { torse: 0.12 - 0.2 * g, tete: [mel(0.55, 0.15, g), 0.05, 0], bg: [mel(-0.2, -0.9, g), 0.35, -0.8], bd: [-0.4, 0.2, -0.6], jg: [0], jd: [0] }), q = m.enMarche ? { ...m.pose, tete: q0.tete, bg: q0.bg, bd: q0.bd, torse: q0.torse } : q0;
      const ryy = m.enMarche ? m.ry : ry; void ryy; lou(m.p, ry, saisir(m.p, ry, EL, plante(m.p, ry, EL, q), { d: h }, k), F(g > 0.3 ? "grand" : "normal", "haut", g > 0.3 ? "o" : "ferme", [-0.3, 0], TACHES), { ouv: g > 0.3 ? 1 : 0, etat: { recule: true, touche: ["portiere", "flanc"] } }, [[0.85, 0.22, -0.2], mel(0.8, 1.15, g)], 0); return A;
    }
    case "dehors": case "dedans": {
      const P: V3 = p === "dehors" ? [2.78, 0, -0.42] : [3.42, 0, 0.2], ry = p === "dehors" ? -PI / 2 + 0.12 : -1.2, k = p === "dehors" ? k01(T, t(d, 3, 6), t(d, 3, 7) + 0.2) : 0; // elle se retourne une seconde vers le parking gris, puis replonge
      lou(P, ry, plante(P, ry, EL, respire({ torse: 0.06 - 0.03 * k, tete: [0.0 + 0.75 * fen(T, t(d, 3, 5) - 0.1, t(d, 3, 5) + 0.25, t(d, 3, 7), t(d, 3, 7) + 0.3), 0.03, 0], bg: [-0.5, 0.36, -0.85], bd: [-0.42, 0.3, -0.7], jg: [0], jd: [0] }, T, 0, 0.3)), F("grand", "haut", "sourire", [0, 0], TACHES), {}, [[0.95, 0.2, 0.1], 1.1], 1);
      if (p === "dedans") { const f0 = famille(d, T); A.push(frereV(T, f0), petiteV(T, BOUDE(T))); } return A;
    }
    // ---------------------------------------------------------------- 4. TOUS LÀ
    case "tousla": case "papa": case "maman": case "frere": case "moi": case "casque": {
      const F1 = famille(d, T), kp = p === "papa" ? k01(T, e.volant - 0.1, e.volant + 0.3) : 0;
      if (p !== "casque") A.push(papaV(T, F1, { regard: kp ? [0.3 * Math.sin(T * 3), 0] : [0, 0], bouche: "sourire" }), mamanV(T, F1, p === "maman" ? { yeux: "plisse", bouche: "o", regard: [0.4 * Math.sin(T * 2.4), 0.5], tete: [0.16 * Math.sin(T * 2.0), 0.24, 0.24 * k01(T, e.carte - 0.1, e.carte + 0.3)] } : { regard: [0, 0.5] }), { ...frereV(T, F1) }); A.push(petiteV(T, petiteDe(d, T))); if (p === "casque") A.push(frereV(T, F1)); return A;
    }
    // ---------------------------------------------------------------- 5. SIX HEURES DE BOUCHONS
    case "souvenais": {
      const F1 = famille(d, T); A.push(petiteV(T, petiteDe(d, T)), frereV(T, F1), grandeV(T, { yeux: "normal", sourcils: "triste", bouche: "doux", regard: [-0.6, 0.3], tete: [mel(0.25, -0.62, k01(T, e.c("souvenais") + 0.3, e.c("souvenais") + 0.75)), 0.1, 0.04], ry: -0.12 })); return A;
    }
    case "bouchons": case "nul": {
      const F1: Fam = { N: [], joie: 0, ennui: 1, sansCarte: true }, s = k01(T, e.klax, e.klax + 0.5); A.push(papaV(T, F1, { yeux: "bas", bouche: "ferme", tete: [0, 0.16 + 0.05 * s, 0.05] }), mamanV(T, F1, { yeux: "plisse", bouche: "ferme", tete: [-0.2, 0.05, -0.2] }), petiteV(T, petiteDe(d, T)), frereV(T, F1)); return A;
    }
    // ---------------------------------------------------------------- 6. SANS LE CASQUE
    case "coton": case "entendu": case "chantent": case "faux": case "fort": case "bruits": {
      const F1 = famille(d, T), pe = p === "coton" ? 0.25 * k01(T, t(d, 6, 4), t(d, 6, 6) + 0.2) : 1, r = k01(T, e.son, e.son + 0.25), s = p === "coton" || p === "entendu";
      A.push(papaV(T, F1), mamanV(T, F1), frereV(T, F1), petiteV(T, petiteDe(d, T)));
      const av = p === "entendu" ? lisse((T - e.c("entendu")) / 1.0) : pe;
      A.push(grandeV(T, { yeux: r > 0.5 ? "joie" : s && p === "coton" ? "normal" : "grand", sourcils: r > 0.5 ? "haut" : s && p === "coton" ? "inquiet" : "haut", bouche: r > 0.5 ? "rire" : p === "coton" ? "ferme" : "o", regard: p === "coton" ? [0.6 * Math.sin(T * 2.6), 0] : [0, 0], tete: [p === "coton" ? 0.45 * Math.sin((T - e.c("coton")) * 2.2) : 0.18 * Math.sin(T * 3), -0.06 - 0.24 * av, 0.05], av: 0.4 * av, torse: 0.3 * av, bg: [-1.3, -0.1, -0.5], bd: [-1.3, -0.1, -0.5], vent: 1 })); return A;
    }
    // ---------------------------------------------------------------- 7. LE RÉTRO
    case "retro": { const F1 = famille(d, T); A.push(papaV(T, F1, { yeux: "normal", regard: [-0.6, -0.5], tete: [-0.3, -0.06, 0] }), mamanV(T, F1), petiteV(T, BOUDE(T)), frereV(T, F1)); return A; }
    case "effet": {
      for (let i = 1; i <= RET.n; i++) { const q = papaRet(i), dz = q.p[2] - camRet(d, T)[2]; if (dz > -0.4 || dz < -17) continue; const pose = assisSur(T, 0.62, 1.0, i, { bg: [-1.05 + 0.08 * Math.sin(T * 9 + i), -0.16, -0.75], bd: [-1.05 - 0.08 * Math.sin(T * 9 + i), -0.16, -0.75] }), last = i === RET.n, k = coup(T, e.voiture);
        const c = camRet(d, T), a = regarde(q.p, 0, 1, [c[0], c[1], c[2]], 0.85); A.push(acteur(`papa${i}`, q.p, 0, 1.0, { ...pose, tete: [borne(a[0], -0.5, 0.5), borne(a[1], -0.3, 0.3) - 0.05 * k, 0.05 * Math.sin(T * 4 + i)] }, PAPA, F("normal", last ? "triste" : "doux", last ? "doux" : "sourire", [borne(a[0], -0.5, 0.5) * 0.4, -0.15], ["moustache"]), { ouv: last ? 0 : chante(T, e.voiture), etat: { fond: true }, plus: (L, sq) => { fleursC(L, sq); ceinture(L, sq, 1); volantLibre(L, tr(null, [q.p[0], q.p[1] + 1.5, q.p[2] + 0.72], [-0.42, 0, 0]), T); fauteuil(L, q.p); } })); }
      return A;
    }
    // ---------------------------------------------------------------- 8. LE CASQUE / 9. JE RIAIS
    case "main": case "enleve": case "riais": {
      const F1 = famille(d, T), rire = p === "riais" ? k01(T, e.rire + 0.12, e.rire + 0.35) : 0, s = rire * Math.sin((T - e.rire) * 16 + 0.6); A.push(petiteV(T, petiteDe(d, T)), frereV(T, { ...F1, N: [] }));
      if (p === "riais") { A.push(grandeV(T, { yeux: rire > 0.5 ? "joie" : "grand", sourcils: "triste", bouche: rire > 0.5 ? "rire" : "doux", larmes: 1, regard: [-0.5, 0.2], ry: -0.12, torse: -0.03 * rire + 0.045 * s, tete: [-0.34 + 0.1 * rire, 0.02 - 0.1 * rire + 0.07 * s, 0.12 * rire], bd: [-0.7, 0.05, -1.0], bg: [-0.95, -0.12, -1.3] })); return A; }
      const { M } = casqueOte(d, T), pr = pt(M, [0.6, 0.44, 0.06]), pl = pt(M, [0.12, 1.12, 0.12]), k = k01(T, e.tend, e.touche); void pl;
      A.push(grandeV(T, { yeux: "normal", sourcils: "triste", bouche: "doux", larmes: T > e.ote - 0.1 ? 1 : 0, regard: [-0.6, 0.3], ry: -0.5, av: 0.1, torse: 0.1 * k, roulis: 0.0, tete: [-0.18, 0.16 - 0.1 * k01(T, e.leve, e.ote), 0.05], bg: [-0.62, 0.02, -1.0], bd: [-0.55, 0.05, -0.8], mains: { d: pr }, km: k })); return A;
    }
    // ---------------------------------------------------------------- 10. LA VAISSELLE
    case "remonte": { const m = suit(J.remonte, T, EL, undefined, { amp: 1.35 }); lou(m.p, m.ry, m.pose, F("grand", "haut", "rire", [0, 0], TACHES, 1), {}, [[0.1, 0.22, -0.95], 1.05], 2); return A; }
    case "vaisselle": case "chantait": case "fin": {
      const c = coup(T, e.papaC), fr = Math.sin(T * 7.5), en = p === "vaisselle" ? 0 : 1, P = PAPA_C, q0: Pose = plante(P, PI, EP2, { torse: 0.12 + 0.015 * fr, roulis: 0.05 * c * Math.sin(T * 4), tete: [0.14 * Math.sin(T * 1.2) - 0.1 * c, 0.2 - 0.1 * c, 0.1 * c], bg: [-0.95, 0.0, -0.8], bd: [-0.95, 0.0, -0.8], jg: [0], jd: [0] });
      const ev: V3 = [CUI.evX - 0.1, CUI.evH + 0.2, CUI.mur + 0.78]; A.push(acteur("papa", P, PI, EP2, saisir(P, PI, EP2, q0, { g: [ev[0] - 0.22 + 0.05 * fr, ev[1], ev[2]], d: [ev[0] + 0.24, ev[1] + 0.05 * Math.cos(T * 7.5), ev[2]] }), PAPA2, F("ferme", "doux", "o", undefined, ["moustache"]), { ouv: chante(T, e.papaC), etat: { touche: ["meuble", "plan"] }, plus: (L, sq) => { gris(L, sq); if (Math.floor(T) >= 0) assiette(L, tr(null, [ev[0], ev[1] + 0.1, ev[2] - 0.02], [1.0, 0, 0.1 * fr]), 1); } }));
      if (en) { const m = p === "fin" ? suit(J.avance, T, EL, undefined, { regard: [P[0], 2.0, P[2]] }) : { p: [LOU_C[0], 0, LOU_C[2]] as V3, ry: -0.55, pose: plante(LOU_C, -0.55, EL, respire({ torse: 0.06, tete: [-0.3, 0.02, 0.03], bg: [-0.2, 0.1, -0.35], bd: [-1.0, 0.1, -1.6], jg: [0], jd: [0] }, T, 0, 0.9)) }, ch = chante(T, e.louC), cc = coup(T, e.louC); lou(m.p, m.ry, p === "fin" ? { ...m.pose, tete: [-0.12, -0.12 * cc - 0.02, 0.06 * Math.sin(T * 3.5)], bd: [-0.75 - 0.2 * cc, 0.05, -1.35], bg: [-0.6 - 0.2 * cc, 0.05, -1.2] } : m.pose, F(ch === 2 && cc > 0.4 ? "joie" : p === "fin" ? "normal" : "grand", "haut", ch ? "o" : p === "fin" ? "sourire" : "o", [-0.4, 0], TACHES), { ouv: p === "fin" ? ch : T % 0.62 < 0.3 ? 1 : 0, etat: { touche: ["cadre"] } }, [[0, 0, 0], 0], 1); }
      return A;
    }
    // ---------------------------------------------------------------- 11. COMMENT
    case "comment": case "toujours": case "rien": case "trompette": {
      const kt = k01(T, e.tourne, e.tourne + 0.5), P = PAPA_C, ry = mel(PI, 0.95, kt), parle = dit(d, T, 11, 0, 8), gp = k01(T, e.gonfleP, e.gonfleP + 0.2), Lx: V3 = [1.22, 0, -1.35], cp = coup(T, e.trompP), cl = coup(T, e.trompL);
      const q0 = plante(P, ry, EP2, respire({ torse: 0.03, tete: [mel(0, 0.12, kt), 0.02 + (parle ? 0.04 * Math.sin(T * 9) : 0), 0.06 * kt], bg: [-0.62, 0.12, -1.0], bd: [-0.62, 0.05, -1.05], jg: [0], jd: [0] }, T)), qt: Pose = { ...q0, tete: [0.1, -0.08 - 0.12 * cp, 0.08 * Math.sin(T * 5)] }, q = gp > 0 ? mixP(q0, saisir(P, ry, EP2, qt, { g: pt(squelette(P, ry, qt, EP2).tete, [0.2, 0.06, 0.6]) }), gp) : q0;
      A.push(acteur("papa", P, ry, EP2, q, PAPA2, F(gp > 0.5 ? "joie" : p === "rien" ? "grand" : parle ? "normal" : "grand", gp > 0.5 ? "haut" : p === "toujours" || p === "rien" ? "triste" : "haut", gp > 0.5 ? "o" : "o", [0.3, 0.1], ["moustache"], p === "trompette" || p === "rien" ? 1 : 0), { ouv: gp > 0.5 ? 0 : parle, etat: { touche: ["meuble", "plan"] }, plus: (L, sq) => { gris(L, sq); assiette(L, tr(mainDe(sq, "d"), [0, -0.05, 0.28], [0.5, 0, 0.1]), 1); if (gp > 0.5) joues(L, sq, PAPA2.peau, 0.5 + 0.5 * cp); } }));
      const gl = k01(T, e.gonfle, e.gonfle + 0.35), tr0 = T > e.tr - 0.12 ? 1 : 0, l0 = plante(Lx, -0.72, EL, respire({ torse: 0.0, tete: [-0.1, -0.02 - 0.1 * cl, 0.05 * Math.sin(T * 5) * tr0], bg: [-0.25, 0.1, -0.5], bd: [-0.25, 0.1, -0.5], jg: [0], jd: [0] }, T, 1)), lq = trompe(Lx, -0.72, EL, l0, T, cl, gl);
      lou(Lx, -0.72, lq, F(tr0 ? "joie" : gl > 0.5 ? "grand" : "normal", gl > 0.5 ? "haut" : "triste", gl > 0.5 ? "o" : "doux", [-0.2, 0], TACHES, p === "rien" || p === "trompette" ? 1 : 0), { plus: (L, sq) => { if (gl > 0.4) joues(L, sq, PEAU, lisse(gl) * (tr0 ? 0.55 + 0.45 * cl : 0.9)); } }, [[0, 0, 0], 0], 1);
      if (T > e.frere11 - 0.4) { const u = k01(T, e.frere11 - 0.4, e.frere11), Pf: V3 = [mel(2.75, 2.02, u), 0, -2.85], qf = plante(Pf, -0.3, EF9, { torse: 0.1, roulis: 0.12, tete: [-0.1, -0.1 * cp, 0.12], bg: [-0.3, 0.1, -0.5], bd: [-0.3, 0.1, -0.5], jg: [0], jd: [0] }); A.push(acteur("frere", Pf, -0.3, EF9, trompe(Pf, -0.3, EF9, qf, T, cp, 1), FRERE9, F("joie", "haut", "o", undefined, ["joues"]), { etat: { glisse: true, touche: ["cadre", "mur", "louane"] }, plus: (L, sq) => joues(L, sq, PEAU, 0.5 + 0.5 * cp) })); }
      return A;
    }
    // ---------------------------------------------------------------- 12. ET TOI ?
    case "question": case "chanson": {
      const F1 = famille(d, T), c = coup(T, F1.N), ch = chante(T, F1.N), v = p === "chanson" ? 0.05 : 0; A.push(papaV(T, F1, { tete: [0.1, -0.06 - 0.1 * c, 0.08 * Math.sin(T * 4.35)] }), mamanV(T, F1));
      // cette fois la petite est du côté de la fenêtre baissée, sans casque ; le petit dort de l'autre côté
      const Pp: V3 = [1.0 + v, V.sol, -1.5], ry = 0.62; const qs = assisSur(T, V.hAr - V.sol, E7, 3, { bg: [-1.45 - 0.2 * c, 0.05, -0.7], bd: [-0.9, -0.2, -1.3] });
      A.push(acteur("petite", Pp, ry, E7, { ...qs, roulis: -0.06, torse: 0.08 + 0.04 * c, tete: [0.12 * Math.sin(T * 3), -0.14 * c - 0.02, 0.12 * Math.sin(T * 4.35)] }, PETITE, F(c > 0.5 ? "joie" : "normal", "haut", ch ? "o" : "rire", [0, 0], [...(TACHES ?? []), "trou"]), { ouv: ch, etat: { touche: ["flanc", "portiere"] }, plus: (L, sq, t2) => { ceinture(L, sq, 1); meches(L, sq, t2, [0.3, 0.25, -0.85], 0.7, CHATAIN, 6); } }));
      const fv = frereV(T, F1); A.push(acteur("frere", [-1.1, fv.p[1], fv.p[2]], 0, EF, { ...fv.pose, tete: [0.2, 0.1 - 0.12 * c, -0.3] }, FRERE, fv.face, { ouv: fv.ouv, etat: fv.etat, plus: (L, sq) => { miettes(L, sq); ceinture(L, sq, -1); } })); return A;
    }
    // ---------------------------------------------------------------- MINIATURES
    case "mini1": { const P: V3 = [2.95, 0, 0.35], ry = -0.3; lou(P, ry, plante(P, ry, EL, { torse: -0.04, tete: [0.06, -0.04, -0.06], bg: [-0.35, 0.5, -0.75], bd: [-0.6, 0.4, -0.9], jg: [0], jd: [0] }), F("grand", "haut", "rire", [-0.4, 0], TACHES), {}, [[0.72, 0.34, -0.5], 1.35], 1); return A; }
    case "mini2": return A;
  }
  void MINI; void lieuDe; void f; void bavarde; void flechit; void brasVers; void cy; void pq; void zRet; return A;
}
/** Tempes grises de papa, aujourd'hui. */
function gris(L: ListeO, sq: Sq): void { for (const s of [-1, 1]) B(L, sq.tete, [s * 0.445, 0.6, -0.02], [0.085, 0.26, 0.46], "#B8B2AA"); for (const x of [-0.22, 0.12]) B(L, sq.tete, [x, 0.95, 0.12], [0.08, 0.03, 0.6], "#A8A098"); }
function volantLibre(L: ListeO, W: M4, T: number): void { const a = 0.08 * Math.sin(T * 2.6); for (let i = 0; i < 14; i++) { const q = a + (i * PI) / 7; bx(L, [Math.sin(q) * 0.36, Math.cos(q) * 0.36, 0], [0.175, 0.06, 0.06], "#3A2A20", "cuir", [0, 0, -q], W, undefined, false); } for (const q of [a + 1.57, a - 1.57, a + 3.14]) bx(L, [Math.sin(q) * 0.18, Math.cos(q) * 0.18, 0.01], [0.055, 0.33, 0.03], "#DCE4EC", "metal", [0, 0, -q], W, undefined, false); }
function fauteuil(L: ListeO, p: V3): void { bx(L, [p[0], p[1] + 0.5, p[2] + 0.14], [1.36, 0.24, 1.0], "#C8784A", "tissu", undefined, null, undefined, false); bx(L, [p[0], p[1] + 1.15, p[2] - 0.38], [1.36, 1.3, 0.2], "#C8784A", "tissu", undefined, null, undefined, false); }
/** Papa dans le i-ième rétroviseur (assis, en face de nous), et la caméra qui passe à côté de lui. */
export const papaRet = (i: number): { p: V3; cote: 1 | -1 } => { const cote = (i % 2 ? 1 : -1) as 1 | -1, a = cRet(i - 1), b = cRet(i); return { p: [i === RET.n ? b[0] : (a[0] + b[0]) / 2 + cote * 0.78, 0.02, zRet(i - 1) - (i === RET.n ? 4.6 : 3.1)], cote }; };
export function camRet(d: Donnees, T: number): V3 {
  const e = E(d), u = borne((T - e.entre7) / Math.max(0.5, e.sort7 - e.entre7)), k = u < 0.12 ? (u * u) / 0.24 * 0.9 : u > 0.8 ? 1 - ((1 - u) * (1 - u)) / 0.4 * 0.9 : 0, z0 = 5.7, z1 = zRet(RET.n - 1) - 0.5; const v = 1 / (1 - 0.06 - 0.1), kk = u < 0.12 ? (v * u * u) / 0.24 : u > 0.8 ? 1 - (v * (1 - u) * (1 - u)) / 0.4 : v * (u - 0.06); void k;
  const z = mel(z0, z1, borne(kk)); const P: V3[] = [[cRet(0)[0], cRet(0)[1], z0]]; for (let i = 0; i < RET.n; i++) { P.push(cRet(i)); if (i + 1 < RET.n) { const q = papaRet(i + 1); P.push([q.p[0] - q.cote * 1.72, 2.4, q.p[2]]); } } P.push([cRet(RET.n)[0], 2.3, z1]);
  let i = 0; while (i < P.length - 2 && z < P[i + 1][2]) i++; const a = P[i], b = P[i + 1], w = lisse((z - a[2]) / (b[2] - a[2] || 1)); return [mel(a[0], b[0], w), mel(a[1], b[1], w), z];
}
/** Angle de la portière arrière. */
export const anglePorte = (d: Donnees, T: number): number => { const e = E(d), p = planDe(d, T); if (p === "mini1") return 1.05; if (p === "dehors" || p === "dedans") return 1.2 + 0.02 * Math.sin(T * 9); if (p !== "ouvre") return 0; const k = k01(T, e.tire, e.tire + 0.75); return 1.2 * k + 0.09 * Math.sin(k * PI) * k; };
