/** Lieu « paris » : les acteurs, seconde par seconde. PUR (fonctions de T). */
import type { Donnees } from "../../../atelier/temps";
import { bavarde } from "../../../atelier/temps";
import { suit, trajet } from "../../../physique/mouvement";
import { ECH, FOULE, GENS, MARIE, barbe } from "../../commun";
import { H, K, deb, type Seg } from "./coupe";
import { BUREAU, PLAQUE } from "./decor2";
import { LIGNE, MANS, TABLE_I } from "./decor";
import { EM, EP, F, G, PI, acteur, alea, assis, borne, bx, cligne, cy, fen, jupePlus, k01, m3, mel, pt, tient, tourne, tr, tube, type ActeurM, type Face, type M4, type Style, type V3 } from "./outils";

const oeil = (T: number, g: number, y: Face["yeux"]): Face["yeux"] => (cligne(T, g) && y !== "ferme" && y !== "joie" ? "ferme" : y);
const poilus = (c: string, g: "courte" | "longue" | "moustache" = "courte"): ActeurM["plus"] => (L, sq) => barbe(L, sq, c, g);
export const PIERRE = GENS.pierre, B_PIERRE = poilus(GENS.pierre.poil);

// ------------------------------------------------------------------ Figurants d'époque
const style = (g: number, chapeau = false): Style => ({ peau: FOULE.peau[Math.floor(alea(g) * 4)], poil: FOULE.poil[Math.floor(alea(g * 3) * 6)], coupe: alea(g * 5) < 0.5 ? "court" : "degrade", tenue: alea(g * 7) < 0.6 ? "costume" : "manteau", haut: FOULE.haut[Math.floor(alea(g * 11) * 7)], bas: "#3A3638", pied: "#1E1A18", c2: "#F2ECE0", c3: "#5A2A2A", acc: chapeau ? ["noeud", "chapeau"] : ["noeud"] });
const dame = (g: number): Style => ({ peau: FOULE.peau[Math.floor(alea(g) * 4)], poil: FOULE.poil[Math.floor(alea(g * 3) * 5)], coupe: "chignon", tenue: "chemise", haut: ["#8A5A7A", "#4A6E8E", "#B0743E", "#7A6AA0"][g % 4], bas: ["#7A4E6A", "#3E5E7A", "#98622E", "#6A5A8E"][g % 4], pied: "#2A201A", c2: "#F4ECDC", c3: "#4A3040" });
type Gens = { p: V3; ry: number; g: number; f?: boolean; ch?: boolean; clap?: boolean; ech?: number };
const foule = (T: number, L: Gens[]): ActeurM[] => L.map((q, i) => { const c = Math.abs(Math.sin(T * 9 + q.g * 1.7)), b = G.clap(c); return tient(T, `fig${i}`, q.f ? dame(q.g) : style(q.g, q.ch), F(oeil(T, q.g, q.clap ? "joie" : "normal"), "doux", q.clap ? "rire" : "sourire"), q.p, q.ry, { ech: q.ech ?? 0.97 + 0.08 * alea(q.g), figurant: true, femme: q.f, g: q.g, bg: q.clap ? b : [-0.12, 0.1, -0.4], bd: q.clap ? b : [-0.12, 0.1, -0.5], plus: !q.f && alea(q.g * 13) < 0.55 ? poilus(style(q.g).poil, alea(q.g * 17) < 0.5 ? "moustache" : "courte") : undefined, tete: [0.12 * Math.sin(T * 0.6 + q.g), 0.03, 0] }); });
const marcheurs = (T: number, t0: number, L: Array<{ a: [number, number]; b: [number, number]; g: number; f?: boolean; ch?: boolean; v?: number }>): ActeurM[] => L.map((q, i) => { const m = suit(trajet([q.a, q.b], t0, q.v ?? 1.5), T, 1, undefined, { g: q.g }), s = q.f ? dame(q.g) : style(q.g, q.ch); return acteur(`pas${i}`, m.p, m.ry, 1, m.pose, s, F(oeil(T, q.g, "normal"), "plat", "ferme"), { figurant: true, plus: q.f ? jupePlus(s.bas) : undefined }); });

// ------------------------------------------------------------------ La Sorbonne
/** La valise de Marie, pendue à sa main gauche. */
const valise = (ry: number): ActeurM["plus"] => (L, sq) => { const h = pt(sq.coudeG, [0.02, -0.52, 0]), M = tr(null, h, [0, ry, 0]); bx(L, [0.04, -0.33, 0], [0.24, 0.52, 0.86], "#8A5A34", "cuir", undefined, M, undefined, false); for (const z of [-0.26, 0.26]) bx(L, [0.04, -0.33, z], [0.26, 0.54, 0.07], "#5A3820", "cuir", undefined, M, undefined, false); for (const z of [-0.14, 0.14]) bx(L, [0.02, -0.03, z], [0.05, 0.12, 0.05], "#5A3820", "cuir", undefined, M, undefined, false); bx(L, [0.02, 0.02, 0], [0.05, 0.05, 0.32], "#5A3820", "cuir", undefined, M, undefined, false); };
const arrivee = (d: Donnees, T: number): ActeurM[] => {
  const D = deb(d, "SOR-01"), m = suit(trajet([[2.5, -2.2], [2.5, 6]], D - 0.7, 1.55), T, EM, undefined, { g: 1, haut: { bg: [0.02, 0.1, -0.04] } }), k = k01(T, D + 0.3, D + 0.9) * (1 - k01(T, D + 1.5, D + 2));
  const a = acteur("marie", m.p, m.ry, EM, m.pose, MARIE.manteau, F(k > 0.4 ? "grand" : oeil(T, 1, "normal"), "haut", k > 0.4 ? "o" : "sourire", [-0.6 * k, -0.5 * k]), { ouv: 0, plus: (L, sq, t) => { jupePlus(MARIE.manteau.bas)!(L, sq, t); valise(m.ry)!(L, sq, t); } });
  return [tourne(a, -0.34 * k, -0.2 * k), ...foule(T, [{ p: [-4.6, 0, -1.2], ry: 0.9, g: 3, ch: true }, { p: [-3.0, 0, -0.6], ry: -0.9, g: 8 }, { p: [-3.9, 0, 0.7], ry: 2.7, g: 5 }, { p: [5.9, 0, -4.2], ry: -0.6, g: 11 }, { p: [4.6, 0, -4.9], ry: 0.7, g: 14, ch: true }]), ...marcheurs(T, D - 2, [{ a: [-1.8, -9], b: [-0.6, 0], g: 21, ch: true }, { a: [7.5, -8], b: [-6, -6.8], g: 23 }, { a: [-7.4, -7.6], b: [6, -8.4], g: 26, ch: true }])];
};
const GREFFE: Style = { ...GENS.savant, haut: "#3E4A5E", poil: "#B8B2A8", acc: ["noeud", "lunettes"] };
const greffier = (T: number): ActeurM => tient(T, "greffier", GREFFE, F(oeil(T, 4, "normal"), "doux", "sourire", [0, 0.3]), [TABLE_I[0] + 1.13, 0, TABLE_I[2]], -PI / 2, { g: 4, torse: 0.1, mg: [7.42, 1.22, 1.5], md: [7.42, 1.22, 2.5], tete: [0, 0.18, 0], plus: poilus("#B8B2A8", "moustache") });
const registre = (T: number): ActeurM[] => { const e = 0.05 * Math.sin(T * 7), a = tient(T, "marie", MARIE.manteau, F(oeil(T, 1, "normal"), "haut", "sourire", [0.3, 0.4]), [5.84, 0, 1.95], PI / 2, { ech: EM, femme: true, torse: 0.2, md: [LIGNE[0] - 0.02, 1.36, LIGNE[2] - 0.02 + e], mg: [6.5, 1.3, 1.6], tete: [-0.42, 0.24, 0], plus: (L, sq) => { const M = tr(null, pt(sq.coudeD, [0, -0.5, 0.05]), [0.25, 0, -0.45]); cy(L, [0, 0.22, 0], [0.045, 0.62, 0.045], "#8A3A2E", "lisse", undefined, M, undefined, false); } }); return [a, greffier(T), ...foule(T, [{ p: [9.4, 0, -2.4], ry: -0.5, g: 9, ch: true }, { p: [8.0, 0, -3.2], ry: 0.5, g: 12 }])]; };

// ------------------------------------------------------------------ La mansarde
const ETU = MARIE.etudiante, SM = MANS.siege;
export const TASSE_REPOS: V3 = [1.34, 1.36, -1.26], PAIN_REPOS: V3 = [0.62, 1.42, -1.3];
const sousou = (T: number, k: ReturnType<typeof K>): ActeurM => { const w = 0.035 * Math.sin(T * 17) * fen(T, k.piece + 0.25, k.piece + 0.4, k.piece + 1, k.piece + 1.2), y = 1.92 + Math.abs(w), a = k01(T, k.piece + 0.3, k.piece + 0.6); return assis(T, "marie", ETU, F(oeil(T, 2, a > 0.5 ? "bas" : "normal"), "inquiet", a > 0.5 ? "pince" : "ferme", [0, 0.5]), SM, 0, 0.46, { ech: EM, femme: true, mg: [1.06, y, -1.4], md: [0.74, y, -1.4], tete: [0.04, 0.26, 0.03 * Math.sin(T)], plus: (L) => { const M = tr(null, [0.9, y - 0.02, -1.37], [0, 0.1, 0.06 * Math.sin(T * 17) * a]); for (const [yy, l] of [[0, 0.2], [-0.12, 0.32], [-0.25, 0.27]]) bx(L, [0, yy, 0], [l, 0.14, 0.2], "#7A4A2E", "cuir", undefined, M, undefined, false); bx(L, [0, -0.33, 0], [0.24, 0.04, 0.17], "#C49A48", "metal", undefined, M, undefined, false); } }); };
const tartines = (T: number, k: ReturnType<typeof K>): ActeurM => {
  const m = fen(T, k.mord - 0.42, k.mord - 0.08, k.mord + 0.34, k.mord + 0.7), b = fen(T, k.boit - 0.45, k.boit - 0.1, k.boit + 0.75, k.boit + 1.1), mache = T > k.mord + 0.3 && T < k.boit - 0.3;
  return assis(T, "marie", ETU, F(b > 0.7 ? "ferme" : m > 0.6 ? "joie" : oeil(T, 2, "normal"), "doux", b > 0.6 ? "o" : m > 0.6 ? "rire" : mache ? (Math.sin(T * 14) > 0 ? "pince" : "doux") : "sourire", [0.1, 0.1]), SM, 0, 0.46, { ech: EM, femme: true, md: m3(PAIN_REPOS, [0.66, 1.66, -1.42], m), mg: m3(TASSE_REPOS, [1.09, 1.68, -1.42], b), tete: [0.05 * Math.sin(T), 0.05 + 0.12 * m - 0.1 * b, 0] });
};
/** Malade : assise au bord du lit, sous un châle et une couverture, elle frissonne. */
const malade = (T: number, k: ReturnType<typeof K>): ActeurM => {
  const r = Math.max(...k.frissons.map((t) => fen(T, t - 0.1, t + 0.1, t + 0.45, t + 0.7))), v = 0.022 * r * Math.sin(T * 46);
  return assis(T, "marie", ETU, F(r > 0.5 ? "ferme" : oeil(T, 2, "bas"), "triste", r > 0.5 ? "force" : "triste", [0, 0.3], ["cernes", "joues"]), [-2.12, 0, -0.45], 0.72, 0.5, { ech: EM, femme: true, bg: G.croise(), bd: G.croise(), torse: 0.16 + v, roulis: v, tete: [-0.1 + v, 0.2, 0.08], plus: (L, sq) => {
    const N = sq.torse, B = (p: V3, s: V3, c: string, q: V3 = [0, 0, 0]) => bx(L, p, s, c, "laine", q, N, undefined, false); B([0, 0.5, -0.32], [1.5, 1.2, 0.16], "#B0703E"); for (const s of [-1, 1]) { B([s * 0.72, 0.86, 0], [0.62, 0.22, 0.72], "#B0703E", [0, 0, -s * 0.3]); B([s * 0.92, 0.48, 0.02], [0.2, 0.82, 0.74], "#A46636", [0, 0, s * 0.1]); B([s * 0.36, 0.52, 0.47], [0.5, 0.86, 0.1], "#BC7A46", [0, 0, s * 0.42]); } B([0, 0.93, 0.05], [0.72, 0.16, 0.62], "#D8C8A8"); B([0.16, 0.7, 0.55], [0.2, 0.44, 0.09], "#D8C8A8", [0, 0, 0.1]);
    bx(L, [0, 0.03, 0.34], [1.26, 0.42, 0.92], "#6A7488", "laine", undefined, sq.bassin, undefined, false); bx(L, [0, -0.36, 0.8], [1.28, 0.74, 0.12], "#626C80", "laine", [0.06, 0, 0], sq.bassin, undefined, false);
  } });
};
const bosse = (d: Donnees, T: number, s: Seg, k: ReturnType<typeof K>): ActeurM => {
  if (s === "MAN-04") { const a = k01(T, k.allume - 0.5, k.allume - 0.1) * (1 - k01(T, k.allume + 0.2, k.allume + 0.55)); return assis(T, "marie", ETU, F(oeil(T, 5, T > k.allume ? "normal" : "bas"), "plat", T > k.allume + 0.25 ? "sourire" : "ferme", [-0.2, 0.1], ["cernes"]), SM, 0, 0.46, { ech: EM, femme: true, md: m3([0.62, 1.32, -1.36], [0.42, 1.8, -1.32], a), mg: [1.16, 1.3, -1.28], tete: [-0.08 * a, 0.08, 0], plus: (L, sq) => { if (T > k.allume + 0.35) return; const h = pt(sq.coudeD, [0, -0.5, 0.08]), b: V3 = [h[0] - 0.13, h[1] + 0.05, h[2] + 0.1]; tube(L, h, b, 0.025, "#D8B078", "bois"); } }); }
  const i = s === "MAN-05" ? 0 : s === "MAN-06" ? 1 : 2, e = Math.sin(T * 9), x = 0.72 + 0.05 * Math.sin(T * 9) + 0.06 * ((T * 1.3) % 1);
  return assis(T, "marie", ETU, F(oeil(T, i, ["normal", "plisse", "normal"][i] as Face["yeux"]), ["plat", "inquiet", "haut"][i] as Face["sourcils"], ["ferme", "pince", "sourire"][i] as Face["bouche"], [0, 0.5], i ? ["cernes"] : []), SM, 0, 0.46, { ech: EM, femme: true, md: [x, 1.33 + 0.012 * e, -1.24], mg: i === 1 ? [1.42, 1.78, -1.62] : [1.16, 1.3, -1.24], torse: 0.1 + 0.03 * i, tete: [i === 1 ? 0.14 : -0.05, 0.27, i === 1 ? -0.16 : 0], plus: (L) => { const M = tr(null, [x - 0.05, 1.27, -1.2], [-0.35, 0, -0.4]); cy(L, [0, 0.3, 0], [0.04, 0.58, 0.04], "#8A3A2E", "lisse", undefined, M, undefined, false); } });
};

// ------------------------------------------------------------------ Les diplômes
export const DIP_L = 1.02;
const diplomee = (T: number, k: ReturnType<typeof K>): ActeurM => { const o = k01(T, k.deroule - 0.1, k.deroule + 0.35), e = mel(0.2, 0.52, o), y = 2.62; return tient(T, "marie", ETU, F(o > 0.7 ? oeil(T, 3, T > k.chapeaux ? "joie" : "normal") : oeil(T, 3, "normal"), "haut", o > 0.7 ? "rire" : "sourire"), [0, 1.1, -12.74], 0, { ech: EM, femme: true, mg: [e, y, -12.12], md: [-e, y, -12.12], tete: [0.04 * Math.sin(T * 1.2), 0.04, 0.03 * Math.sin(T * 2)] }); };
const promo = (T: number, k: ReturnType<typeof K>): ActeurM[] => foule(T, [{ p: [-2.5, 0.66, -11.36], ry: 0.7, g: 31, clap: T > k.deroule + 0.2 }, { p: [2.55, 0.66, -11.36], ry: -0.7, g: 34, clap: T > k.deroule + 0.3 }, { p: [-4.3, 0.44, -10.8], ry: 0.95, g: 36, clap: T > k.deroule + 0.25, ch: true }, { p: [4.4, 0.44, -10.8], ry: -0.95, g: 39, clap: T > k.deroule + 0.4 }, { p: [-6, 0.22, -10.26], ry: 1.15, g: 41, clap: true }, { p: [6.1, 0.22, -10.26], ry: -1.15, g: 44, clap: true, ch: true }]);
const tranquille = (T: number, k: ReturnType<typeof K>): ActeurM => { const q = fen(T, k.clin - 0.2, k.clin, k.clin + 0.45, k.clin + 0.7); return tient(T, "marie", ETU, F(T > k.clin && T < k.clin + 0.3 ? "joie" : "normal", q > 0.5 ? "haut" : "doux", "sourire", [0.1, 0]), [2.45, 0, 2.62], -1.42, { ech: EM, femme: true, bg: G.croise(), bd: G.croise(), torse: -0.03, tete: [-0.22 + 0.06 * q, 0.02, 0.09 * q] }); };

// ------------------------------------------------------------------ Pierre
const savant: Style = { ...GENS.savant, poil: "#8E8478", haut: "#4A3E52", bas: "#3A3242", acc: ["noeud", "lunettes"] };
const aimantTire = (T: number, k: ReturnType<typeof K>): ActeurM => { const c = k.bouilloire, a = k01(T, c - 0.08, c + 0.04), s = a * Math.exp(-Math.max(0, T - c) * 7) * 0.1; return assis(T, "marie", ETU, F(T > c - 0.05 ? "grand" : oeil(T, 6, "normal"), T > c ? "haut" : "plat", T > c ? "o" : "ferme", [T > c - 0.2 ? 0.7 : 0.2, 0.3]), SM, 0, 0.46, { ech: EM, femme: true, torse: 0.16, mg: [1.08 + s, 1.6, -1.36], md: [0.76 + s, 1.6, -1.36], tete: [0.12 + 0.22 * a, 0.16, 0] }); };
export const P_MARIE: V3 = [-1.8, 0, -0.1], P_PIERRE: V3 = [1.8, 0, -0.1];
const rencontre = (T: number, k: ReturnType<typeof K>): ActeurM[] => {
  const a = k01(T, k.presente - 0.75, k.presente - 0.4), b = k01(T, k.presente + 0.05, k.presente + 0.45);
  return [tient(T, "collegue", savant, F(oeil(T, 9, "normal"), "haut", bavarde(T, k.presente - 0.7, k.presente + 1.2, 3) ? "rire" : "sourire", [0.6 * b - 0.3, 0]), [0, 0, -0.95], 0, { g: 9, bd: [-0.25 - 0.8 * a * (1 - 0.4 * b), 0.12 + 0.3 * a, -0.35], bg: [-0.25 - 0.85 * b, 0.12 + 0.32 * b, -0.35], ouv: bavarde(T, k.presente - 0.7, k.presente + 1.2, 3), tete: [0.4 * b - 0.3 * a * (1 - b), 0.02, 0], plus: poilus("#8E8478", "longue") }),
    tient(T, "marie", ETU, F(oeil(T, 2, "normal"), "doux", b > 0.5 ? "sourire" : "ferme", [0.5, 0]), P_MARIE, 0.72, { ech: EM, femme: true, g: 2, bg: [-0.62, -0.32, -1.05], bd: [-0.62, -0.32, -1.05], tete: [0.12, 0.02 + 0.12 * fen(T, k.presente + 0.5, k.presente + 0.7, k.presente + 0.8, k.presente + 1), 0] }),
    tient(T, "pierre", PIERRE, F(oeil(T, 7, "normal"), b > 0.5 ? "haut" : "doux", b > 0.5 ? "sourire" : "doux", [-0.5, 0]), P_PIERRE, -0.72, { ech: EP, g: 7, bg: [-0.1, 0.1, -0.2], bd: [-0.1 - 0.5 * b, 0.08, -0.2 - 0.5 * b], tete: [-0.12, 0.02 + 0.2 * fen(T, k.presente + 0.35, k.presente + 0.6, k.presente + 0.75, k.presente + 1), 0], plus: B_PIERRE })];
};
const visagePierre = (T: number, k: ReturnType<typeof K>): ActeurM[] => { const s = k01(T, k.pierre, k.pierre + 0.4); return [tient(T, "pierre", PIERRE, F(oeil(T, 8, "normal"), "doux", s > 0.4 ? "sourire" : "doux", [-0.3 + 0.2 * s, 0]), P_PIERRE, -0.5, { ech: EP, g: 7, tete: [-0.1 + 0.16 * s, 0.03, -0.05 * s], plus: B_PIERRE })]; };
/** L'aimant posé sur le guéridon : les deux mains le tenaient, elles se retrouvent face à face. */
const aimantes = (T: number, k: ReturnType<typeof K>): ActeurM[] => { const c = k01(T, k.clac + 0.05, k.clac + 0.3), y = 1.5; return [
  tient(T, "marie", ETU, F(oeil(T, 2, c > 0.3 ? "grand" : "normal"), "doux", "sourire", [0.7 * c + 0.1, 0]), [-0.86, 0, -0.36], 0.86, { ech: EM, femme: true, g: 2, md: [-0.46, y, 0.36], bg: [-0.2, 0.05, -0.4], tete: [0.06 + 0.2 * c, 0.12 - 0.14 * c, 0.05 * c] }),
  tient(T, "pierre", PIERRE, F(oeil(T, 7, "normal"), "haut", c > 0.3 ? "sourire" : "doux", [-0.7 * c - 0.1, 0]), [0.88, 0, -0.36], -0.86, { ech: EP, g: 7, mg: [0.46, y, 0.36], bd: [-0.2, 0.05, -0.4], tete: [-0.06 - 0.2 * c, 0.16 - 0.14 * c, -0.05 * c], plus: B_PIERRE })]; };
const balade = (d: Donnees, T: number): ActeurM[] => { const D = deb(d, "PIE-06"), t0 = D - 1, un = (x: number, g: number) => suit(trajet([[x, -12], [x, 6]], t0, 1.55), T, 1, undefined, { g, amp: 0.7 }), a = un(-0.88, 1), b = un(0.88, 2.2);
  return [tourne(acteur("marie", a.p, a.ry, EM, a.pose, MARIE.manteau, F(oeil(T, 2, "joie"), "doux", "rire", [0.5, 0]), { plus: jupePlus(MARIE.manteau.bas) }), 0.42), tourne(acteur("pierre", b.p, b.ry, EP, b.pose, PIERRE, F(oeil(T, 7, "normal"), "haut", "sourire", [-0.5, 0]), { ouv: 0, plus: B_PIERRE }), -0.42), ...marcheurs(T, D - 3, [{ a: [-6.4, -8], b: [-6.4, -26], g: 51, ch: true }, { a: [6.4, -22], b: [6.4, -4], g: 53, f: true }, { a: [6.5, -9], b: [6.5, -28], g: 55, ch: true }])]; };

// ------------------------------------------------------------------ Le mariage, la naissance
const noces = (T: number): ActeurM[] => [
  tient(T, "marie", MARIE.mariage, F(oeil(T, 2, "joie"), "doux", "rire"), [-0.86, 0, 0], 0.16, { ech: EM, femme: true, g: 2, bord: "#DCE6F2", mg: [-0.02, 1.12, 0.12], md: [-1.02, 1.42, 0.56], tete: [0.08 + 0.05 * Math.sin(T * 1.4), 0.02, 0.07], plus: (L, sq) => { const c = pt(sq.coudeD, [0, -0.5, 0.12]); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = i ? 0.17 : 0; bx(L, [c[0] + Math.cos(a) * r, c[1] + 0.16 + 0.05 * alea(i), c[2] + Math.sin(a) * r * 0.8], [0.16, 0.15, 0.16], ["#F2D8DC", "#E8708A", "#F2C24E", "#F4ECDC"][i % 4], "laine", [i, a, 0], null, undefined, false); } for (let i = 0; i < 6; i++) bx(L, [c[0] + 0.2 * Math.cos(i), c[1] + 0.06, c[2] + 0.17 * Math.sin(i)], [0.13, 0.04, 0.2], "#5E8E46", "herbe", [0.4, i, 0], null, undefined, false); cy(L, [c[0], c[1] - 0.13, c[2]], [0.1, 0.26, 0.1], "#5E8E46", "herbe", undefined, null, undefined, false); } }),
  tient(T, "pierre", { ...PIERRE, haut: "#33343E", bas: "#2C2D36" }, F(oeil(T, 7, "joie"), "doux", "sourire"), [0.88, 0, 0], -0.16, { ech: EP, g: 7, md: [0.02, 1.12, 0.12], bg: [-0.05, 0.08, -0.15], tete: [-0.1, 0.03, -0.05], plus: B_PIERRE }),
  ...foule(T, [{ p: [-3.6, 0, -3.0], ry: 0.6, g: 61, f: true, clap: true }, { p: [-2.0, 0, -3.8], ry: 0.3, g: 64, clap: true, ch: true }, { p: [2.3, 0, -3.7], ry: -0.3, g: 66, f: true, clap: true }, { p: [3.9, 0, -2.9], ry: -0.6, g: 69, clap: true }, { p: [0.2, 0, -4.6], ry: 0, g: 62, f: true, clap: true }])];
/** 1897 : elle porte un corsage bleu ardoise, lui son gilet du dimanche. */
export const MAMAN: Style = { ...ETU, haut: "#5A6C9A", bas: "#4A5A86", c3: "#2E3A5E" };
const parents = (d: Donnees, T: number): ActeurM[] => { const D = deb(d, "IRE-01"), b = 0.5 + 0.5 * Math.sin((T - D) * 2.4); return [
  tient(T, "marie", MAMAN, F(oeil(T, 2, "bas"), "doux", "sourire", [0.3, 0.6]), [-1.2, 0, -0.02], 0.74, { ech: EM, femme: true, g: 2, torse: 0.2, mg: [-0.58, 1.24, 0.42], bd: [-0.5, -0.1, -1.0], tete: [0.02, 0.24, 0.06] }),
  tient(T, "pierre", PIERRE, F(oeil(T, 7, "joie"), "doux", "rire", [-0.3, 0.6]), [1.22, 0, -0.02], -0.74, { ech: EP, g: 7, torse: 0.22, md: [0.6, 1.24, 0.42], bg: [-0.4, 0.1, -0.9 - 0.1 * b], tete: [-0.02, 0.26, -0.06], plus: B_PIERRE })]; };

// ------------------------------------------------------------------ Henri Becquerel
const BEC = GENS.becquerel, B_BEC = poilus(BEC.poil, "longue");
/** Le caillou : dans sa main, puis posé sur la plaque. */
export const CAILLOU_B = (T: number, k: ReturnType<typeof K>): V3 => m3([-0.34, 1.86, -0.34], [PLAQUE[0], PLAQUE[1] + 0.2, PLAQUE[2]], k01(T, k.pose - 0.75, k.pose));
const becquerel = (T: number, s: Seg, k: ReturnType<typeof K>): ActeurM[] => {
  if (s === "RAY-01") { const c = CAILLOU_B(T, k), l = k01(T, k.pose + 0.12, k.pose + 0.6), md: V3 = m3([c[0] - 0.02, c[1] + 0.17, c[2] - 0.06], [-0.42, 1.34, -0.42], l); return [tient(T, "becquerel", BEC, F(oeil(T, 3, "normal"), "plat", l > 0.6 ? "doux" : "ferme", [-0.4, 0.5]), [0.42, 0, -1.12], -0.12, { g: 3, torse: 0.2, md, mg: [0.98, 1.3, -0.5], tete: [-0.2, 0.2 + 0.05 * l, 0], plus: B_BEC })]; }
  const v = k01(T, k.bizarre - 0.12, k.bizarre + 0.15); return [tient(T, "becquerel", BEC, F(v > 0.4 ? "grand" : oeil(T, 3, "plisse"), v > 0.4 ? "haut" : "inquiet", v > 0.4 ? "o" : "pince", [-0.6, 0.2]), [0.42, 0, -1.12], -0.05, { g: 3, torse: 0.06 - 0.06 * v, md: [-0.5, 1.92, -0.6], mg: [0.95, 1.3, -0.5], tete: [-0.42 + 0.05 * v, 0.06 - 0.08 * v, 0.06 * v], plus: B_BEC })];
};

// ------------------------------------------------------------------ Les mesures
const LAB = MARIE.labo;
export const P_LAB: V3 = [1.55, 0, -0.62];
export const MAIN_MES: V3 = [1.02, 1.5, 0.1];
const mesures = (d: Donnees, T: number, s: Seg, k: ReturnType<typeof K>): ActeurM[] => {
  if (s === "MES-01") { const v = k01(T, k.dingue - 0.15, k.dingue + 0.15); return [tient(T, "marie", LAB, F(v > 0.4 && T < k.dingue + 1 ? "grand" : oeil(T, 2, "plisse"), v > 0.4 ? "haut" : "inquiet", v > 0.4 ? "sourire" : "pince", [-0.5, 0.2]), P_LAB, -0.12, { ech: EM, femme: true, g: 2, md: [1.0, 1.98, -0.1], bg: [-0.4, 0.1, -0.9], tete: [-0.24, 0.05 - 0.05 * v, 0.07 * Math.sin((T - deb(d, s)) * 1.5)] })]; }
  if (s === "MES-02") { let b = 0, i = 0; k.mesure.forEach((t, j) => { b = Math.max(b, fen(T, t - 0.32, t - 0.1, t + 0.12, t + 0.34)); if (T > t - 0.4) i = j; }); return [tient(T, "marie", LAB, F(oeil(T, 2, "normal"), i === 1 ? "inquiet" : "plat", i === 2 ? "sourire" : "ferme", [-0.7, 0.3], i === 1 ? ["cernes"] : []), P_LAB, -0.3, { ech: EM, femme: true, g: 2, torse: 0.08 + 0.05 * b, md: m3([1.16, 1.62, -0.02], MAIN_MES, b), mg: [2.02, 1.68, -0.1], tete: [-0.24, 0.1 + 0.04 * b, 0] })]; }
  if (s === "MES-04") { const tp = Math.max(fen(T, k.tape - 0.12, k.tape, k.tape + 0.02, k.tape + 0.12), fen(T, k.tape + 0.2, k.tape + 0.3, k.tape + 0.32, k.tape + 0.45)); return [tient(T, "marie", LAB, F("grand", "haut", T > k.tape + 0.5 ? "o" : "ferme", [-0.5, 0.35]), [1.5, 0, -0.62], -0.16, { ech: EM, femme: true, g: 2, torse: 0.1, md: [0.84, 2.52 - 0.05 * tp, 0.02], bg: [-0.3, 0.1, -0.8], tete: [-0.12, 0.1, 0.05] })]; }
  const o = k01(T, k.idee - 0.2, k.idee + 0.3); return [tient(T, "marie", LAB, F(o > 0.4 ? "grand" : oeil(T, 2, "plisse"), o > 0.4 ? "haut" : "inquiet", o > 0.4 ? "sourire" : "ferme", [-0.2, 0.4]), P_LAB, -0.05, { ech: EM, femme: true, g: 2, torse: 0.2, md: [0.98, 1.27, 0.06], mg: [2.1, 1.27, 0.06], tete: [-0.08, 0.16 - 0.06 * o, 0] })];
};
const geante = (T: number, k: ReturnType<typeof K>): ActeurM[] => { const o = k01(T, k.enorme - 0.1, k.enorme + 0.3); return [tient(T, "marie", LAB, F("grand", "haut", "o", [0.6, -0.4]), [-3.3, 0, 1.4], 1.0, { ech: EM, femme: true, g: 2, torse: -0.06 * o, bg: [-0.2 - 0.3 * o, 0.12 + 0.25 * o, -0.5], bd: [-0.2 - 0.3 * o, 0.12 + 0.25 * o, -0.5], tete: [-0.12, -0.22, 0] })]; };

// ------------------------------------------------------------------ Le mot, puis l'aide de Pierre
export const P_TAB: V3 = [2.78, 0, -3.14], NOM: { c: V3; l: number } = { c: [0.94, 2.3, -3.755], l: 1.36 };
const leMot = (T: number, s: Seg, k: ReturnType<typeof K>): ActeurM[] => {
  if (s === "MOT-01") { const o = k01(T, k.trouve - 0.12, k.trouve + 0.15); return [tient(T, "marie", LAB, F(o > 0.5 ? "grand" : oeil(T, 2, "haut"), o > 0.5 ? "haut" : "inquiet", o > 0.5 ? "sourire" : "pince", [-0.4, -0.4]), [2.7, 0, -2.9], -0.34, { ech: EM, femme: true, g: 2, md: m3([2.22, 1.92, -2.3], [1.98, 2.3, -2.36], o), bg: [-0.62, -0.42, -1.2], tete: [-0.22 + 0.1 * o, -0.1, 0.09 - 0.12 * o], plus: (L, sq) => bx(L, pt(sq.coudeD, [0, -0.56, 0.12]), [0.05, 0.2, 0.05], "#F6F2E8", "platre", [0.3, 0, 0.3], null, undefined, false) })]; }
  const a = k01(T, k.etiquette - 0.55, k.etiquette), r = k01(T, k.etiquette + 0.45, k.etiquette + 0.95); return [tient(T, "marie", LAB, F(oeil(T, 2, a > 0.9 ? "joie" : "normal"), "doux", a > 0.8 ? "rire" : "sourire", [-0.1, 0]), P_TAB, -0.12, { ech: EM, femme: true, g: 2, md: m3(m3([2.0, 1.5, -2.7], [NOM.c[0] + NOM.l / 2 + 0.02, NOM.c[1], -3.68], a), [1.95, 1.5, -2.72], r), bg: [-0.05, 0.08, -0.15], tete: [-0.3 + 0.2 * k01(T, k.etiquette, k.etiquette + 0.3), 0.02, 0.05] })];
};
export const CAHIER: V3 = [BUREAU[0], 1.185, BUREAU[2] - 0.22];
/** Étiquette du cahier de Pierre : position du dos, ouverture 0..1. */
export const etatCahier = (T: number, k: ReturnType<typeof K>): { p: V3; o: number } => { const q = k01(T, k.pousse - 0.1, k.pousse + 0.45); return { p: [CAHIER[0] - 0.62 * q, CAHIER[1], CAHIER[2] + 0.02 * q], o: 1 - k01(T, k.ferme - 0.3, k.ferme + 0.08) }; };
const aide = (d: Donnees, T: number, s: Seg, k: ReturnType<typeof K>): ActeurM[] => {
  if (s === "AID-03") {
    const D = deb(d, s), m = suit(trajet([[-1.5, -2.0], [1.3, -2.05], [2.72, -0.72]], D - 1.25, 2.3, { ryFin: -0.5 }), T, EP, undefined, { g: 7 }), v = k01(T, m.v > 0.05 ? 1e9 : k.elle - 0.2, k.elle + 0.2), a = acteur("pierre", m.p, m.ry, EP, m.pose, PIERRE, F(oeil(T, 7, "normal"), "doux", "sourire", [-0.4, 0.1]), { plus: B_PIERRE });
    return [tient(T, "marie", LAB, F(oeil(T, 2, T > k.elle - 0.25 ? "joie" : "normal"), "doux", T > k.elle - 0.25 ? "rire" : "sourire", [0.5 * k01(T, k.assoit - 0.2, k.assoit + 0.3), 0.1]), [1.06, 0, -0.62], 0.1, { ech: EM, femme: true, g: 2, md: [0.78, 1.28, 0.06], mg: [1.6, 1.28, 0.1], tete: [0.42 * k01(T, k.assoit - 0.1, k.assoit + 0.5), 0.05, 0.05] }), v > 0 ? a : a];
  }
  const o = k01(T, k.voit - 0.2, k.voit + 0.25), h = etatCahier(T, k), P: V3 = [BUREAU[0], 0, BUREAU[2] - 1.02];
  const marie = tient(T, "marie", LAB, F(oeil(T, 2, "normal"), "plat", "ferme", [-0.6, 0.4]), P_LAB, -0.28, { ech: EM, femme: true, g: 2, torse: 0.1, md: m3([1.16, 1.62, -0.02], MAIN_MES, 0.5 + 0.5 * Math.sin(T * 2.6)), mg: [2.02, 1.68, -0.1], tete: [-0.24, 0.12, 0] });
  if (s === "AID-01") { const e = (1 - o) * 0.04 * Math.sin(T * 9); return [assis(T, "pierre", PIERRE, F(o > 0.5 ? "grand" : "bas", o > 0.5 ? "haut" : "plat", o > 0.5 ? "sourire" : "ferme", [0.7 * o, 0.5 * (1 - o)]), P, 0.1 * o, 0.46, { ech: EP, g: 7, md: [BUREAU[0] - 0.3 + e, 1.32, CAHIER[2] - 0.02], mg: [BUREAU[0] + 0.45, 1.3, CAHIER[2] - 0.05], tete: [0.72 * o, 0.3 * (1 - o), 0], plus: B_PIERRE }), marie]; }
  const f = k01(T, k.ferme - 0.35, k.ferme + 0.05), q = k01(T, k.pousse - 0.12, k.pousse + 0.45), l = k01(T, k.pousse + 0.5, k.pousse + 0.8);
  // la main gauche rabat la couverture, puis les deux poussent le cahier de côté (vers sa droite)
  const an = PI * h.o, mg: V3 = [h.p[0] + Math.cos(an) * -0.5 * -1 - (h.o < 0.02 ? 0.0 : 0), h.p[1] + 0.16 + 0.5 * Math.sin(an), h.p[2] + 0.1];
  return [assis(T, "pierre", PIERRE, F(oeil(T, 7, q > 0.5 ? "joie" : "normal"), "doux", "sourire", [0.3, 0.4 * (1 - l)]), P, 0.06, 0.46, { ech: EP, g: 7, mg: m3(mg, [BUREAU[0] + 0.5, 1.28, CAHIER[2] - 0.05], l), md: m3([BUREAU[0] - 0.42, 1.3, CAHIER[2] - 0.08], [h.p[0] - 0.1, 1.32, h.p[2] - 0.2], Math.max(0, q)), tete: [0.25 + 0.3 * l, 0.22 * (1 - l) * (1 - 0.3 * f), 0], plus: B_PIERRE }), marie];
};

export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = H.seg(d, T), k = K(d);
  switch (s) {
    case "SOR-01": return arrivee(d, T);
    case "SOR-02": return registre(T);
    case "SOR-03": return [greffier(T)];
    case "MAN-01": return [sousou(T, k)];
    case "MAN-02": return [tartines(T, k)];
    case "MAN-03": return [malade(T, k)];
    case "MAN-04": case "MAN-05": case "MAN-06": case "MAN-07": return [bosse(d, T, s, k)];
    case "DIP-01": return [diplomee(T, k), ...promo(T, k)];
    case "DIP-03": return [tranquille(T, k)];
    case "PIE-02": return [aimantTire(T, k)];
    case "PIE-03": return rencontre(T, k);
    case "PIE-04": return visagePierre(T, k);
    case "PIE-05": return aimantes(T, k);
    case "PIE-06": return balade(d, T);
    case "MAR-02": return noces(T);
    case "IRE-01": return parents(d, T);
    case "RAY-01": case "RAY-02": return becquerel(T, s, k);
    case "MES-01": case "MES-02": case "MES-04": case "ATO-01": return mesures(d, T, s, k);
    case "ATO-04": return geante(T, k);
    case "MOT-01": case "MOT-03": return leMot(T, s, k);
    case "AID-01": case "AID-02": case "AID-03": return aide(d, T, s, k);
    default: return [];
  }
}
export const M_AIMANT = (p: V3, r: V3 = [0, 0, 0]): M4 => tr(null, p, r);
void ECH; void borne;
