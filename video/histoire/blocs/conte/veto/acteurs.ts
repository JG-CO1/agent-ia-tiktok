/** « Une vétérinaire prête une voix aux animaux » (veto-une-minute) — les gens, plan par plan : Nino (12 ans, puis 4), la docteure, papa, les voisins en bonnet de nuit. PUR. */
import { G, PI, borne, debout, fen, k01, lisse, mel, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type Trajet } from "../physique/mouvement";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../atelier/persos";
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { dit, f, t, type Donnees } from "../atelier/temps";
import { nuance } from "../atelier/decors";
import { ASSISE_N, BORD_LIT, CHAISE_N, CHIOT, COUSSIN, E, EA, EB, EC, EN, EP, EV, H, IMM, LIT_H, LIT_J, NINO_C, ORDRE, RN, SAB, SAB_H, TORTUE_AV, pieceDe, wouf, woufs, type Plan } from "./histoire";
import { FRONT_B, FRONT_R, biscotte, poseFront } from "./betes";
import { mondeD } from "./chien";
import { gant, sablier } from "./objets";

const RAY = "#BCD6F6", BLEU = "#3E66AE", ROUGE = "#DB3A2C";
const NINO: Style = { peau: "#F2C29A", poil: "#6B4226", coupe: "court", iris: "#4A2C18", tenue: "veste", haut: ROUGE, mhaut: "tissu", bas: RAY, pied: "#7A4A2A", c2: "#E8EFFB", semelle: "#3A2418" };
const NUIT: Style = { ...NINO, tenue: "pyjama", haut: RAY, c2: "#FFFFFF", pied: "#F0F0F4", semelle: "#D8DCE6" };
const JOUR: Style = { ...NINO, tenue: "hoodie", haut: "#F0A92E", bas: "#3E5A8E", pied: "#E8483A", c2: "#FFF3DC", c3: "#2E7A6A", semelle: "#FFFFFF", acc: ["sac"] };
const DOC: Style = { peau: "#B87A54", poil: "#2C1A14", coupe: "chignon", iris: "#3A2214", tenue: "blouse", haut: "#2C8A64", bas: "#3A4A5A", pied: "#F2EEE6", c2: "#F6E8C8", c3: "#F6E8C8", acc: ["boucles"] };
const PAPA: Style = { peau: "#EFBE96", poil: "#5A3A24", coupe: "petard", iris: "#4A2C18", tenue: "peignoir", haut: "#5A6EB4", bas: "#5A6EB4", pied: "#E8B04A", c2: "#F2D9A0", semelle: "#A87A3A" };
const VOIS: Style[] = [
  { peau: "#8A5636", poil: "#2A1C14", coupe: "court", tenue: "pyjama", haut: "#F2B83A", bas: "#F2B83A", pied: "#E8604A", c2: "#FFFFFF" },
  { peau: "#F2C8A6", poil: "#D8D4CC", coupe: "chignon", tenue: "robe", haut: "#B87AC8", bas: "#B87AC8", pied: "#FFFFFF", c2: "#FFE8F4" },
  { peau: "#E8B48A", poil: "#3A2418", coupe: "tonsure", tenue: "pyjama", haut: "#5AA886", bas: "#5AA886", pied: "#8A5630", c2: "#FFFFFF", carrure: 1.12 },
  { peau: "#D8A078", poil: "#B24E28", coupe: "carre", tenue: "pyjama", haut: "#E87A9A", bas: "#E87A9A", pied: "#FFFFFF", c2: "#FFFFFF" },
  { peau: "#6E4630", poil: "#1A1210", coupe: "afro", tenue: "pyjama", haut: "#5A9AD8", bas: "#5A9AD8", pied: "#F2C040", c2: "#FFFFFF" }];
const BONNETS = ["#E8483A", "#3A8AC8", "#F0B43C", "#8E5AC8", "#4EA878"];

type Sqt = ReturnType<typeof squelette>;
type C = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
type O = Partial<ActeurM> & { rx?: number };
const S = (T: number, w: number, g = 0) => Math.sin(T * w + g);
const mb = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const cligne = (fc: Face, T: number, g: number, non = false): Face => (!non && ["normal", "grand", "bas", "haut", "plisse"].includes(fc.yeux) && (T * 0.31 + g) % 1 < 0.034 ? { ...fc, yeux: "ferme" } : fc);
const deb = (p: V3, ry: number, e: number, T: number, g = 0, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, e, respire({ ...debout(T, g), y: -0.012, ...o }, T, g, fort));
/** À genoux, assis sur ses talons ou droit : bassin bas, tibias couchés derrière. */
const gen = (T: number, g = 0, o: Partial<Pose> = {}): Pose => respire({ ...debout(T, g), y: -0.275, jg: [0, 0.05, 1.5], jd: [0, 0.05, 1.5], torse: 0.06, ...o }, T, g);
const boit = (L: ListeO, M: M4, p: V3, s: V3, c: string, r?: V3, k: Parameters<typeof bx>[4] = "tissu") => bx(L, p, s, c, k, r, M, undefined, false);

/** L'épi : trois mèches dressées à l'arrière du crâne, il ne se couche jamais (à 4 ans comme à 12). */
function epi(L: ListeO, sq: Sqt, T: number, k = 1): void { for (const [x, a, l] of [[-0.08, -0.32, 0.26], [0.04, 0.02, 0.36], [0.16, 0.36, 0.27]] as const) boit(L, sq.tete, [x, 0.93 + l * 0.42 * k, -0.16], [0.125, l * k, 0.13], l > 0.3 ? "#8A5A36" : "#6B4226", [-0.22 + 0.03 * S(T, 2.1), 0, -a], "mat"); }
/** Rayures du pantalon (et du haut) de pyjama. */
function rayures(L: ListeO, sq: Sqt, haut: boolean, c = BLEU): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as const) for (const x of [-0.12, 0.0, 0.12]) { boit(L, j, [x, -0.225, 0], [0.045, 0.47, 0.436], c); boit(L, g, [x, -0.14, 0], [0.045, 0.32, 0.418], c); }
  if (!haut) return; for (const x of [-0.36, -0.21, 0.21, 0.36]) boit(L, sq.torse, [x, 0.5, 0], [0.05, 0.985, 0.527], c); for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as const) for (const x of [-0.1, 0.1]) { boit(L, b, [x, -0.14, 0], [0.045, 0.5, 0.447], c); boit(L, k, [x, -0.13, 0], [0.045, 0.3, 0.417], c); }
}
/** La doudoune rouge : boudins matelassés sur le buste et les manches, col de pyjama. */
function doudoune(L: ListeO, sq: Sqt): void {
  for (const y of [0.14, 0.37, 0.6, 0.83]) { for (const s of [-1, 1]) boit(L, sq.torse, [s * 0.285, y, 0.02], [0.4, 0.2, 0.6], nuance(ROUGE, y > 0.5 ? 1.1 : 1.02)); boit(L, sq.torse, [0, y, -0.2], [0.94, 0.2, 0.2], ROUGE); }
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as const) { for (const y of [0.0, -0.21]) boit(L, b, [0, y, 0], [0.475, 0.19, 0.49], nuance(ROUGE, 1.06)); boit(L, k, [0, -0.1, 0], [0.45, 0.18, 0.46], nuance(ROUGE, 1.06)); }
  boit(L, sq.torse, [0, 0.98, 0.0], [0.62, 0.16, 0.56], nuance(ROUGE, 0.9)); for (const g of [sq.genouG, sq.genouD]) { boit(L, g, [0, -0.25, 0.0], [0.47, 0.26, 0.48], "#7A4A2A", undefined, "cuir"); boit(L, g, [0, -0.11, 0], [0.49, 0.06, 0.5], "#F2E2C2", undefined, "laine"); }
}
type ON = O & { habit?: "doudoune" | "nuit" | "jour"; /** gant bleu retombé sur la tête : hauteur de chute 0 = posé */ coiffe?: number; larmes?: boolean };
function nino(c: C, p: V3, ry: number, pose: Pose, face: Face, o: ON = {}): ActeurM {
  const { habit = "doudoune", coiffe, ...r } = o, st = habit === "nuit" ? NUIT : habit === "jour" ? JOUR : NINO;
  return acteur("nino", p, ry, EN, pose, st, cligne({ ...face, traits: ["joues", ...(face.traits ?? [])] }, c.T, 0.35, c.p === "s14p1"), { ...r, plus: (L, sq, T) => {
    epi(L, sq, T); if (habit === "doudoune") { doudoune(L, sq); rayures(L, sq, false); } if (habit === "nuit") rayures(L, sq, true);
    if (coiffe !== undefined) gant(L, tr(sq.tete, [0.06, 0.96 + coiffe, 0.16], [-1.35 + coiffe, 0.3, 0.2 * coiffe], 1.9), 0.7);
    r.plus?.(L, sq, T); } });
}
function petit(c: C, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  return acteur("petit", p, ry, EP, pose, { ...NUIT, haut: "#FFE2A0", bas: "#FFE2A0" }, cligne({ ...face, traits: ["joues"] }, c.T, 0.7), { ...o, plus: (L, sq, T) => { epi(L, sq, T, 1.35); rayures(L, sq, true, "#E8843A"); o.plus?.(L, sq, T); } });
}
function docteure(c: C, p: V3, ry: number, pose: Pose, face: Face, o: O & { allumee?: number } = {}): ActeurM {
  const { allumee = 1, ...r } = o;
  return acteur("docteure", p, ry, EV, pose, DOC, cligne({ ...face, traits: ["cils", ...(face.traits ?? [])] }, c.T, 0.12), { ...r, plus: (L, sq, T) => {
    const H_ = sq.tete; boit(L, H_, [0, 0.72, 0], [0.92, 0.1, 0.92], "#F6E8C8"); cy(L, [0, 0.74, 0.49], [0.24, 0.1, 0.24], "#D6DEEA", "metal", [PI / 2, 0, 0], H_, undefined, false); cy(L, [0, 0.74, 0.545], [0.175, 0.02, 0.175], "#FFF6DC", "lum", [PI / 2, 0, 0], H_, 0.5 + 0.7 * allumee, false); // lampe frontale
    // poche au petit os, écharpe-stéthoscope en laine : rien de menaçant
    boit(L, sq.torse, [-0.24, 0.3, 0.275], [0.3, 0.26, 0.04], nuance("#2C8A64", 0.86)); boit(L, sq.torse, [-0.24, 0.46, 0.29], [0.06, 0.18, 0.05], "#FFF3DC", [0, 0, 0.2], "mat"); for (const x of [-0.045, 0.045]) sp(L, [-0.26 + x, 0.55, 0.29], [0.09, 0.09, 0.06], "#FFF3DC", "mat", undefined, sq.torse);
    boit(L, sq.torse, [0, 0.12, 0], [0.965, 0.1, 0.545], "#F6E8C8"); r.plus?.(L, sq, T); } });
}
/** Bonnet de nuit : revers clair, pointe qui retombe sur le côté, pompon. */
function bonnetNuit(L: ListeO, sq: Sqt, c: string, T: number, g: number): void {
  const H_ = sq.tete; boit(L, H_, [0, 0.93, -0.01], [0.94, 0.26, 0.94], c, undefined, "laine"); boit(L, H_, [0, 0.8, -0.01], [0.99, 0.13, 0.99], "#FFF3DC", undefined, "laine");
  let q: V3 = [0.02, 1.05, -0.05]; const b = 0.06 * S(T, 2.3, g); for (let i = 0; i < 5; i++) { const s = 0.66 - i * 0.11, a = 0.3 + i * 0.42 + b * i; q = [q[0] + Math.sin(a) * 0.17, q[1] + Math.cos(a) * 0.17, q[2] - 0.02]; sp(L, q, [s, s * 0.82, s], c, "laine", undefined, H_); } sp(L, [q[0] + 0.08, q[1] - 0.17, q[2]], [0.24, 0.24, 0.24], "#FFF3DC", "laine", undefined, H_);
}
const voisin = (c: C, i: number, p: V3, ry: number, e: number, pose: Pose, face: Face, o: O = {}): ActeurM => acteur(`voisin${i}`, p, ry, e, pose, VOIS[i % 5], cligne(face, c.T, 0.23 * i), { ...o, plus: (L, sq, T) => bonnetNuit(L, sq, BONNETS[(i * 3 + 1) % 5], T, i) });

// ------------------------------------------------------------------ Le regard vers Biscotte
const teteChien = (c: C): V3 => { const b = biscotte(c.d, c.T); return b ? mondeD(b.p, b.ry, b.e, b.pose.tete) : [1, 1.5, 0]; };
const milieu = (c: C): V3 => { const s = c.p === "s1p1" ? 0 : 0; return [SAB[0] + s, SAB[1] + SAB_H * 0.6, SAB[2]]; };

// ------------------------------------------------------------------ La consultation : Nino debout, puis à genoux
/** Mi-chemin vers le sol : il plie, pose les genoux, puis se redresse à hauteur de chien. */
function descend(p: V3, ry: number, T: number, a: number, base: Pose, bas: Pose): { pose: Pose; genoux: boolean } {
  const k = borne((T - a) / 0.62); if (k <= 0) return { pose: base, genoux: false }; if (k >= 1) return { pose: bas, genoux: true };
  if (k < 0.45) { const u = lisse(k / 0.45); return { pose: flechit(p, ry, EN, { ...base, torse: (base.torse ?? 0) + 0.12 * u }, 0.2 * u), genoux: false }; }
  const u = lisse((k - 0.45) / 0.55), mi = flechit(p, ry, EN, { ...base, torse: (base.torse ?? 0) + 0.12 }, 0.2); return { pose: mixP(mi, bas, u), genoux: true };
}
/** Un visage de trois quarts : la tête tourne peu, elle baisse peu. */
const trois = (r: readonly number[]): [number, number, number] => [r[0] * 0.4, Math.min(r[1], 0.2), r[2] ?? 0];
const FACE_ = F;
function ninoCabinet(c: C): ActeurM {
  const { d, T, e, p } = c, tc = teteChien(c);
  // Le corps et le visage restent de trois quarts vers nous ; ce sont les yeux qui vont chercher le chien.
  const F = (y: Face["yeux"], so: Face["sourcils"], bo: Face["bouche"], re: [number, number] = [0.5, 0], tr?: Face["traits"], la?: 0 | 1 | 2): Face => FACE_(y, so, bo, re, tr, la);
  if (p === "s1p1") { // il caressait son chien ; la voix sort : bond en arrière, le bras part et fauche la boîte
    const b = bond(T, e.bond, 0.3), u = lisse(borne((T - e.bond) / 0.36)), q: V3 = [mel(NINO_C[0] + 0.16, -1.52, u), b.y, mel(0.12, 0.2, u)], a = lisse(borne((T - 0.02) / 0.2)), ret = k01(T, 0.62, 1.05), r = trois(regarde(q, RN, EN, tc, 0.9));
    const bras = { bg: mb(mb([-1.35, -0.1, -0.35], [0.95, 0.62, -0.35], a), [-0.5, 0.55, -1.0], ret), bd: mb(mb([-0.5, 0.05, -0.8], [-2.35, 0.75, -0.55], a), [-1.0, 0.45, -1.2], ret) } as { bg: Mb; bd: Mb };
    const pose: Pose = { ...debout(T), y: -0.012 - 0.6 * b.plie, torse: mel(0.16, -0.26, a) + 0.12 * ret, tete: [r[0], r[1] - 0.05 + 0.16 * a, 0.05 * a], ...bras };
    return nino(c, q, RN, b.enLair ? { ...pose, jg: [mel(-0.1, -0.7, a), 0.12, 0.75], jd: [mel(0.1, 0.25, a), 0.16, 0.55] } : b.plie > 0.004 ? flechit(q, RN, EN, { ...pose, y: -0.012 }, b.plie) : plante(q, RN, EN, pose), F("grand", "haut", "o"), { etat: { enLair: b.enLair, glisse: true, saisit: ["desserte"] } });
  }
  if (p === "s1p2") { const a = e.c("s1p2"), u = k01(T, a, a + 0.45), q: V3 = [-1.52, 0, 0.18], r = trois(regarde(q, RN, EN, tc, 0.75)), z = sursaut(T, a + 0.42, 16, 0.12); return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: mel(-0.2, -0.05, u) + 0.05 * z, tete: [r[0], r[1] + 0.09 * z, mel(0.12, -0.05, u)], bg: mb([-0.6, 0.6, -0.9], [-0.4, 0.5, -1.35], u), bd: mb([-1.3, 0.5, -1.0], [-0.55, 0.46, -1.3], u) }, 0.4), F("grand", "haut", "o"), { coiffe: Math.max(0, 1.5 * (1 - (T - a) / 0.42)) }); }
  if (p === "s1p3") { const a = e.c("s1p3"), u = k01(T, a, a + 0.4), q: V3 = [mel(-1.46, -1.16, u), 0, 0.14], r = trois(regarde(q, RN, EN, m3(tc, milieu(c), fen(T, a + 0.15, a + 0.4, a + 0.8, a + 1.1)), 0.9)); return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: mel(-0.05, 0.12, u), tete: [r[0], r[1], 0.06], bg: [-0.5, 0.2, -0.9], bd: [-0.45, 0.2, -0.95] }, 0.5), F("grand", "inquiet", T > a + 0.7 ? "pince" : "o"), { coiffe: 0, etat: { glisse: true } }); }
  const q = NINO_C, r = trois(regarde(q, RN, EN, tc, 0.95)), rv = trois(regarde(q, RN, EN, milieu(c), 0.95));
  if (p === "s6p1") { const u = fen(T, e.retourne - 0.05, e.retourne + 0.25, e.pose6, e.pose6 + 0.35); return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: 0.05 + 0.05 * u, tete: [mel(r[0], rv[0], u), mel(r[1], rv[1], u), 0.03], bg: [-0.62, -0.12, -1.35], bd: [-0.62, -0.12, -1.3] }, 0.3), F(u > 0.5 ? "bas" : "grand", "inquiet", "pince")); }
  if (p === "s7p1") { const a = e.c("s7p1"), u = k01(T, a + 0.05, a + 0.5), w = S(T, 5) * 0.05; return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: 0.1 + 0.14 * u, tete: [r[0], r[1] - 0.06, 0.1 * u], bg: [mel(-0.4, -0.95, u) + w, 0.18, -0.7], bd: [mel(-0.4, -0.7, u) - w, 0.32, -0.9] }), F("normal", "inquiet", "doux"), { ouv: dit(d, T, 6, 0, 4) }); }
  if (p === "s7p2") { const z = k01(T, t(d, 6, 8), t(d, 6, 8) + 0.35); return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: mel(0.2, 0.05, z), tete: [r[0], r[1] - 0.03, mel(0.14, -0.05, z)], bg: mb([-0.8, 0.1, -0.7], [-0.3, 0.2, -0.6], z), bd: mb([-0.65, 0.1, -0.7], [-0.3, 0.2, -0.6], z) }), F(z > 0.5 ? "grand" : "normal", z > 0.5 ? "haut" : "inquiet", z > 0.5 ? "o" : "ferme")); }
  if (p === "s9p1") { const a = t(d, 8, 0), u = k01(T, a, a + 0.4), v = k01(T, t(d, 8, 2), t(d, 8, 3)); return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: 0.06 + 0.05 * u, tete: [r[0] * mel(1, 0.8, v), r[1], 0.12 * S(T, 2.2) * v], bg: mb([-0.3, 0.1, -0.4], [-0.72, 0.42, -1.05], v), bd: mb([-0.4, -0.05, -1.5], [-0.72, 0.42, -1.05], v) }), F("grand", "triste", "doux"), { ouv: dit(d, T, 8, 0, 5) }); }
  if (p === "s9p2") { const a = t(d, 8, 6), u = k01(T, a - 0.1, a + 0.2), w = fen(T, a - 0.1, a + 0.15, a + 0.9, a + 1.3); return nino(c, q, RN, deb(q, RN, EN, T, 0, { torse: mel(0.1, 0.16, u), tete: [r[0] * 0.9, r[1] - 0.05, -0.08 * w], bg: mb([-0.72, 0.42, -1.05], [-0.95, 0.72, -0.4], w), bd: mb([-0.72, 0.42, -1.05], [-0.95, 0.72, -0.4], w) }, 0.5), F("grand", "triste", "doux"), { ouv: dit(d, T, 8, 6, 9) }); }
  if (p === "s9p3") { // « De rien. » Silence. Il se met à sa hauteur.
    const base = deb(q, RN, EN, T, 0, { torse: 0.1, tete: [r[0], r[1], 0.04], bg: [-0.25, 0.1, -0.4], bd: [-0.25, 0.1, -0.4] }), bas = gen(T, 0, { torse: 0.12, tete: [r[0], r[1] - 0.18, 0.04], bg: [-0.35, 0.1, -0.7], bd: [-0.35, 0.1, -0.7] }), s = descend(q, RN, T, e.genou, base, bas);
    return nino(c, q, RN, s.pose, F(T > e.genou ? "normal" : "grand", "triste", T > e.genou + 0.5 ? "doux" : "ferme", [0.5, 0], undefined, T > e.genou ? 1 : 0), { posture: s.genoux ? "genoux" : undefined, etat: { glisse: true } });
  }
  const rk: [number, number, number] = [r[0], -0.02, 0];
  if (p === "s10p1") { const u = k01(T, e.ouvre, e.ouvre + 0.25), v = k01(T, e.c("s10p1") + 0.2, e.c("s10p1") + 0.6) * (1 - k01(T, e.ouvre - 0.35, e.ouvre)); return nino(c, q, RN, gen(T, 0, { torse: mel(0.08, 0.2, u), tete: [mel(rk[0], rv[0], v), mel(rk[1], 0.22, v), 0.05 * S(T, 3)], bg: mb([-0.1, 0.02, -0.55], [-0.2, 0.04, -0.8], u), bd: mb([-0.4, 0.1, -0.8], [-0.95, 0.3, -1.1], u) }), F(v > 0.5 ? "bas" : "grand", "inquiet", u > 0.5 ? "o" : "pince"), { posture: "genoux" }); }
  if (p === "s10p2") { const u = k01(T, e.une - 0.1, e.une + 0.3); return nino(c, q, RN, gen(T, 0, { torse: mel(0.2, 0.12, u), tete: [rk[0], rk[1], mel(0, 0.12, u)], bg: mb([-0.2, 0.04, -0.8], [-0.12, 0.02, -0.6], u), bd: mb([-0.95, 0.3, -1.1], [-0.45, 0.1, -0.8], u) }), F("grand", u > 0.5 ? "triste" : "inquiet", u > 0.5 ? "ferme" : "o"), { posture: "genoux" }); }
  if (p === "s11p3") { // « Toujours. » Front contre front
    const a = e.c("s11p3"), u = lisse(borne((T - a + 0.25) / 0.5)), qf: V3 = FRONT_N, rf = PI / 2, po = poseFront(T), base = gen(T, 0, { y: -0.275, torse: mel(0.18, 0.36, u), tete: [-0.3 * u, mel(-0.05, 0.14, u), 0] });
    const m = (x: number): V3 => mondeD(FRONT_B, FRONT_R, EB, [x, po.C[1] + 0.28, po.C[2] + 0.12]);
    return nino(c, qf, rf, saisir(qf, rf, EN, base, { g: m(-0.4), d: mondeD(FRONT_B, FRONT_R, EB, [0.36, po.C[1] - 0.22, po.C[2] + 0.24]) }, 0.9 * u), F(T > e.front + 0.15 ? "ferme" : "normal", "doux", "sourire"), { posture: "genoux", ouv: dit(d, T, 10, 9, 9) });
  }
  if (p === "s12p1") { const u = k01(T, e.vide, e.vide + 0.4); return nino(c, q, RN, gen(T, 0, { torse: 0.14, tete: [r[0], mel(rk[1], 0.12, u), 0.04], bg: [-0.45, 0.1, -0.8], bd: [-0.45, 0.1, -0.8] }), F(u > 0.5 ? "bas" : "grand", "triste", "doux"), { posture: "genoux" }); }
  { const u = k01(T, e.wouf12 + 0.12, e.wouf12 + 0.4), z = k01(T, e.queue, e.queue + 0.3), ha = 0.03 * S(T, 13) * z; return nino(c, q, RN, gen(T, 0, { torse: mel(0.14, 0.0, u) + ha, tete: [r[0], rk[1] - 0.05 * z + ha, 0.1 * z], bg: mb([-0.45, 0.1, -0.8], [-1.0, 0.45, -1.0], z), bd: mb([-0.45, 0.1, -0.8], [-1.0, 0.45, -1.0], z) }), F(z > 0.4 ? "joie" : "grand", z > 0.4 ? "doux" : "haut", z > 0.4 ? "rire" : "o"), { posture: "genoux" }); }
}
/** Place de Nino, front contre front. */
export const FRONT_N: V3 = [-0.86, 0, 0.55];

/** La docteure pendant la consultation : elle laisse la minute aux deux autres, au fond, près de ses étagères. */
function docCabinet(c: C): ActeurM {
  const { d, T, e, p } = c, au: V3 = [-0.45, 0, -2.18], tc = teteChien(c);
  if (p === "s1p1" || p === "s1p2" || p === "s1p3") { const a = e.c(p), u = k01(T, 0.15, 0.5), cible: V3 = p === "s1p2" ? [-1.6, 1.8, 0.2] : tc, r = regarde(au, 0, EV, cible, 0.8); void a; return docteure(c, au, 0, deb(au, 0, EV, T, 1, { tete: [r[0], r[1], 0.05], bg: mb([-0.3, 0.1, -0.5], [-1.0, 0.35, -0.9], u), bd: mb([-0.3, 0.1, -0.5], [-1.0, 0.35, -0.9], u) }), F("normal", p === "s1p1" ? "haut" : "doux", "sourire")); }
  if (p === "s6p1") { // elle retourne le sablier entre eux
    const ry = 0.02, sol: V3 = [-0.12, 0, -1.72], k = fen(T, e.retourne - 0.4, e.retourne - 0.02, e.pose6 + 0.12, e.pose6 + 0.5), pr: V3 = levee(d, T), r1 = regarde(sol, ry, EV, pr, 0.9), nn: V3 = [-1.0, 1.9, 0.2], r2 = regarde(sol, ry, EV, nn, 0.8), v = k01(T, e.pose6 + 0.1, e.pose6 + 0.45);
    const base = deb(sol, ry, EV, T, 1, { torse: 0.06 + 0.2 * k, tete: [mel(r1[0], r2[0], v), mel(Math.min(0.12, r1[1]) - 0.16 * k, r2[1], v), 0.04], bg: mb([-0.4, 0.1, -0.7], [-0.95, 0.4, -0.85], v), bd: mb([-0.4, 0.1, -0.7], [-0.6, 0.2, -1.1], v) });
    const po = k > 0.01 ? saisir(sol, ry, EV, base, { g: [pr[0] + 0.3, pr[1] + 0.02, pr[2] - 0.1], d: [pr[0] - 0.3, pr[1] + 0.02, pr[2] - 0.1] }, k) : base;
    return docteure(c, sol, ry, po, F(v > 0.5 ? "normal" : "bas", "doux", "sourire"), { ouv: dit(d, T, 5, 0, 3), etat: { touche: ["nino"], saisit: ["sablier"] } });
  }
  const sil = p === "s9p3" || p.startsWith("s10") || p.startsWith("s11") || p.startsWith("s12"), au2: V3 = [0.62, 0, -2.2], r = regarde(au2, -0.1, EV, sil ? tc : [2.2, 1.7, -1.0], 0.8), u = p === "s12p2" ? k01(T, e.queue, e.queue + 0.4) : 0;
  return docteure(c, au2, -0.1, deb(au2, -0.1, EV, T, 1, { tete: [r[0], r[1], 0.08 * S(T, 0.9)], torse: 0.03, bg: sil ? [-0.55, -0.2, -1.35] : [-0.55 + 0.1 * S(T, 3.1), -0.1, -1.2], bd: sil ? [-0.6, -0.25, -1.45] : [-0.6 - 0.1 * S(T, 3.1), -0.1, -1.25] }), F(sil ? "normal" : "bas", sil ? "triste" : "doux", u > 0.5 ? "sourire" : "doux"), { allumee: 0.4 });
}
/** Milieu du sablier posé pendant qu'on le retourne : levé, tourné, reposé. */
export const levee = (d: Donnees, T: number): V3 => { const e = E(d), h = fen(T, e.retourne - 0.04, e.retourne + 0.16, e.pose6 - 0.2, e.pose6); return [SAB[0], SAB[1] + SAB_H / 2 + 0.42 * h, SAB[2]]; };

// ------------------------------------------------------------------ Le tour du sablier : la docteure pressée
/** Son trajet devant les étagères (le son lit le même). */
export const jDoc = (d: Donnees): Trajet => trajet([[2.9, -2.14], [0.86, -2.12]], E(d).c("s2p1") - 0.45, 2.1, { ry0: -PI / 2, ryFin: -0.06 });
function docVille(c: C): ActeurM {
  const { d, T, e, p } = c;
  if (p === "s2p1") { const j = jDoc(d), m = suit(j, T, EV, () => 0, { amp: 1 }), k = k01(T, e.prend - 0.1, e.prend + 0.2), v = k01(T, e.prend + 0.25, e.prend + 0.65), sh: V3 = [m.p[0] - 0.92, 2.62, m.p[2] - 0.36], po: V3 = [m.p[0] - 0.5, 1.28, m.p[2] + 0.8], cb = m3(sh, po, v), r = regarde(m.p, m.ry, EV, cb, 0.8);
    const base: Pose = { ...m.pose, tete: [mel(m.pose.tete?.[0] ?? 0, r[0] * mel(0.8, 0.3, v), Math.max(k, 0.3)), mel(0, r[1] * 0.7, k), 0.05], bg: m.enMarche ? m.pose.bg : mb([-0.3, 0.1, -0.5], [-1.0, 0.3, -1.0], v) }; const pose = k > 0.01 ? saisir(m.p, m.ry, EV, base, { d: cb }, k) : base;
    return docteure(c, m.p, m.ry, pose, F(v > 0.6 ? "normal" : "haut", "doux", v > 0.6 ? "sourire" : "doux"), { etat: { saisit: ["etagere"] }, plus: (L, sq) => { if (T > e.prend + 0.18) { const q = pt(mainDe(sq, "d"), [0, -0.02, 0.04]), g = lisse(borne((T - e.prend - 0.55) / 0.4)); sablier(L, tr(null, [q[0], q[1] - 0.02, q[2] + 0.12]), { h: 0.62, r: 0.2, niv: g > 0 ? 1 - 0.12 * borne((T - e.prend - 0.95) / 2) : 0, ang: PI * g, lueur: g, coule: g >= 1, T, monture: "#F2D070" }); } } }); }
  // s2p2 : la manivelle du grand sablier « TORTUE »
  const q: V3 = [-1.98, 0, -0.42], ry = PI / 2 - 0.95, k = fen(T, e.tourne - 0.3, e.tourne - 0.02, e.tourne + 0.72, e.tourne + 1.0), an = 2 * PI * lisse(borne((T - e.tourne) / 0.7)), mv = manivelle(an), r = regarde(q, ry, EV, m3(mv, [1.0, 1.1, 0.4], k01(T, e.tourne + 0.75, e.tourne + 1.05)), 0.9), fin = k01(T, e.eteint - 0.05, e.eteint + 0.25);
  const base = deb(q, ry, EV, T, 1, { torse: 0.08 + 0.1 * k, tete: [r[0], r[1] * 0.8, 0.12 * fin], bg: mb([-0.4, 0.1, -0.6], [-1.0, 0.5, -0.9], fin), bd: mb([-0.4, 0.1, -0.6], [-1.0, 0.5, -0.9], fin) });
  return docteure(c, q, ry, k > 0.01 ? saisir(q, ry, EV, base, { g: mv }, k) : base, F("normal", fin > 0.5 ? "triste" : "haut", fin > 0.5 ? "pince" : "sourire"), { etat: { saisit: ["grand sablier"] } });
}
/** Poignée de la manivelle (tour `a`), à gauche du grand sablier. */
export const manivelle = (a: number): V3 => [TORTUE_AV[0] - 1.0, 1.5 + 0.3 * Math.cos(a), TORTUE_AV[2] + 0.12 + 0.3 * Math.sin(a)];

// ------------------------------------------------------------------ La salle d'attente
function attente(c: C): ActeurM[] {
  const { d, T, e, p } = c, q: V3 = [CHAISE_N[0], 0, CHAISE_N[2] + 0.04], A: ActeurM[] = [], b = biscotte(d, T), tc = teteChien(c);
  if (p === "s4p1") { const a = e.c(p), u = k01(T, a + 0.2, a + 0.7), r = regarde(q, 0.1, EN, tc, 0.75), base: Pose = { ...assisSur(T, ASSISE_N, EN, 0), torse: 0.14, tete: [r[0] * 0.8, r[1] + 0.1, 0.1] }, main = b ? mondeD(b.p, b.ry, b.e, [b.pose.tete[0] - 0.1, b.pose.tete[1] + 0.42, b.pose.tete[2] - 0.18 + 0.1 * S(T, 3.2)]) : q; A.push(nino(c, q, 0.1, b ? saisir(q, 0.1, EN, base, { g: main }, u) : base, F("bas", "triste", "doux"), { posture: "assis", etat: { saisit: ["chaise", "dossier", "~coussin"] } })); }
  else if (p !== "s3p3") { const vu: V3 = p === "s3p1" ? [-2.3, 1.2, -0.6] : p === "s3p2" ? [-1.3, 1.4, 0.1] : [1.62, 2.3, -0.9], r = regarde(q, 0, EN, vu, 0.8), z = p === "s3p3" ? k01(T, e.aile + 0.1, e.aile + 0.4) : 0; A.push(nino(c, q, 0, { ...assisSur(T, ASSISE_N, EN, 0), torse: 0.08 - 0.05 * z, tete: [r[0], r[1], 0.05] }, F(z > 0.5 ? "grand" : "normal", z > 0.5 ? "haut" : "doux", p === "s3p1" ? "o" : "ferme"), { posture: "assis", etat: { saisit: ["chaise", "dossier", "~coussin"] } })); }
  if (p === "s3p3" || p === "s4p1") { const u = p === "s3p3" ? k01(T, e.cava - 0.25, e.cava + 0.15) : 1, v: V3 = [2.72, 0, -2.42], ry = -0.42, r = regarde(v, ry, EV, p === "s3p3" ? [1.62, 2.2, -0.95] : [0, 1.6, -1.5], 0.8), main: V3 = [v[0] - 0.52, mel(1.46, 1.22, u), v[2] + 0.84];
    A.push(docteure(c, v, ry, saisir(v, ry, EV, deb(v, ry, EV, T, 1, { tete: [r[0], r[1], 0.12 * u], bg: mb([-0.4, 0.1, -0.6], [-0.7, 0.5, -1.2], u) }), { d: main }, 1), F("normal", u > 0.5 ? "haut" : "doux", u > 0.5 ? "pince" : "sourire"), { plus: (L, sq) => { const m = pt(mainDe(sq, "d"), [0, 0, 0.06]); sablier(L, tr(null, [m[0], m[1] - 0.02, m[2] + 0.12]), { h: 0.56, r: 0.18, niv: 0, lueur: 0.3, monture: "#F2D070" }); } })); }
  return A;
}

// ------------------------------------------------------------------ La nuit, la chambre
function lit(c: C): ActeurM {
  const { T, e, p } = c, q: V3 = [BORD_LIT[0], LIT_H + 0.1, -1.55], ry = p === "s13p1" ? 0.22 : 0.05, base: Pose = { ...assisSur(T, 0.06, EN, 0), jg: [-1.5, 0.14, 0.12], jd: [-1.46, 0.16, 0.14], pg: 0.05, pd: 0.05 };
  if (p === "s4p3") { const a = e.c(p), z = sursaut(T, e.clac, 12, 0.22), w = woufs(T, [e.sursaut, e.sursaut + 0.62]), u = k01(T, e.clac + 0.05, e.clac + 0.3); void a; return nino(c, q, ry, { ...base, torse: 0.14 + 0.1 * u - 0.12 * w - 0.08 * z, tete: [0.1 * S(T, 1.4), 0.1 + 0.1 * w, 0.07 * S(T, 2.1)], bg: mb([-0.6, 0.1, -0.8], [-2.28, 0.42, -2.3], u), bd: mb([-0.6, 0.1, -0.8], [-2.28, 0.42, -2.3], u) }, F(w > 0.2 ? "ferme" : "plisse", "triste", "force"), { habit: "nuit", posture: "assis", etat: { saisit: ["lit", "~matelas", "~couette", "~drap"] }, plus: (L, sq) => { const y = 0.55 * (1 - u); boit(L, sq.tete, [0, 0.99 + y, -0.08], [1.3, 0.3, 0.72], "#FFFFFF"); for (const s of [-1, 1]) boit(L, sq.tete, [s * 0.6, 0.6 + y, -0.08], [0.24, 0.72, 0.66], "#F2F4FA", [0, 0, s * 0.08]); } }); } // l'oreiller plié sur les oreilles
  const u = k01(T, e.clac13 + 0.15, e.clac13 + 0.55), v = woufs(T, [e.wouf13[0], e.wouf13[1]]); return nino(c, q, ry, { ...base, torse: 0.05 - 0.04 * u, tete: [mel(-0.45, 0.7, u), mel(0.1, -0.06, u) - 0.05 * v, 0.14 * u], bg: [-0.72, 0.18, -0.7], bd: [-0.72, 0.18, -0.7], pg: 0.05 + 0.25 * S(T, 5) * u, pd: 0.05 - 0.25 * S(T, 5) * u }, F(u > 0.5 ? "joie" : "grand", "doux", "sourire"), { habit: "nuit", posture: "assis", etat: { saisit: ["lit", "~matelas", "~couette", "~drap"] } });
}
/** Les voisins, dans l'immeuble en coupe : chacun se dresse quand sa fenêtre s'allume. */
function voisins(c: C): ActeurM[] {
  const { T, e } = c, A: ActeurM[] = [];
  ORDRE.forEach((n, i) => { if (n === 4) return; const t0 = e.allume[i], q0 = pieceDe(n), k = n % 5, u = lisse(borne((T - t0) / 0.22)), b = T > t0 ? 0.13 * Math.max(0, S(T - t0, 9)) * Math.exp(-(T - t0) * 2.2) : 0, p: V3 = [q0.x + 0.12, q0.y + 0.1 + b, -IMM.p + 1.55], ry = (q0.col - 1) * -0.22, g = n * 1.7, poing = n % 3 === 0, oreilles = n % 3 === 1;
    const br: [Mb, Mb] = poing ? [[-2.5 + 0.3 * S(T, 8, g), 0.2, -0.5], [-0.3, 0.4, -1.4]] : oreilles ? [G.oreille(), G.oreille()] : [[-0.9, 0.5, -1.1], [-0.9, 0.5, -1.1]];
    A.push(voisin(c, n, p, ry, 0.72, { ...deb([p[0], q0.y + 0.1, p[2]], ry, 0.72, T, g, { torse: mel(0.3, 0, u), tete: [0.2 * S(T, 2.1, g), 0.05, 0.1 * S(T, 2.8, g)], bg: mb([-0.2, 0.1, -0.3], br[0], u), bd: mb([-0.2, 0.1, -0.3], br[1], u) }) }, F(u < 0.5 ? "ferme" : poing ? "grand" : "plisse", poing ? "colere" : "triste", poing ? "force" : "triste"), { figurant: true, etat: { fond: true, enLair: b > 0.01 } })); });
  return A;
}
function entree(c: C): ActeurM[] {
  const { d, T, e, p } = c;
  if (p === "s5p1") { const a = e.c(p), A: ActeurM[] = []; [[-1.66, -1.5], [-0.06, -1.9], [1.52, -1.5]].forEach(([x, z], i) => { const q: V3 = [x, 0, z], ry = -x * 0.14, r = regarde(q, ry, EA, [0, 1.3, 0.4], 0.7), tape = 0.05 * Math.max(0, S(T, 7, i * 2)), so = k01(T, t(d, 4, 3) - 0.2 + i * 0.12, t(d, 4, 3) + 0.1 + i * 0.12);
      A.push(voisin(c, i, q, ry, i === 1 ? 0.98 : 0.88, deb(q, ry, i === 1 ? 0.98 : 0.88, T, i * 2, { torse: 0.04 - 0.05 * so, tete: [r[0] + 0.1 * S(T, 1.6, i), r[1] + tape - 0.12 * so, 0.08 * S(T, 1.1, i)], bg: mb([-0.55, 0.1, -1.0], [-0.92, -0.5, -1.72], k01(T, a - 0.3, a + 0.2)), bd: mb([-0.55, 0.1, -1.0], [-0.84, -0.42, -1.6], k01(T, a - 0.3, a + 0.2)) }), F(i === 1 ? "plisse" : "bas", "colere", i === 1 ? "triste" : "force", undefined, ["cernes"]))); });
    const q: V3 = [-0.86, 0, 0.32], ry = 0.3, b = biscotte(d, T), v = k01(T, t(d, 4, 5), t(d, 4, 6)), r = regarde(q, ry, EN, teteChien(c), 0.8), dos = b ? mondeD(b.p, b.ry, b.e, [-0.1, 1.24, -0.12]) : q; A.push(nino(c, q, ry, b ? saisir(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.12, tete: [mel(0.05, r[0], v), mel(0.24, r[1] * 0.6, v), 0.05], bd: [-0.25, 0.1, -0.4] }), { g: dos }, 0.92) : deb(q, ry, EN, T), F(v > 0.5 ? "bas" : "normal", "triste", "triste"), { habit: "nuit" })); return A; }
  if (p === "s11p1") { // sur le palier, cartable au dos : un signe de la main, un demi-tour, et la porte se ferme
    const a = e.c(p), q: V3 = [0.02, 0, -3.35], w = S(T, 13) * 0.2, u = k01(T, a - 0.2, a + 0.12), dt = k01(T, e.ferme - 0.38, e.ferme - 0.02), ry = PI * dt;
    return [nino(c, q, ry, deb(q, ry, EN, T, 0, { torse: 0.12 * u * (1 - dt), tete: [0.1 * (1 - dt), 0.2 * (1 - dt), 0.1 * u * (1 - dt)], bd: mb([-0.4, 0.1, -0.6], [-2.45, 0.4 + w, -0.55], u * (1 - dt)) }), F("normal", "doux", "sourire"), { habit: "jour", etat: { glisse: true, saisit: ["porte"] } })]; }
  if (p === "s11p2" && T > e.ferme) { const u = k01(T, e.ouvre2 + 0.05, e.ouvre2 + 0.45), q: V3 = [0.02, 0, -3.3]; return [nino(c, q, 0, deb(q, 0, EN, T, 0, { torse: 0.16 * u, tete: [0.1, 0.24 * u, 0.06], bg: mb([-0.3, 0.1, -0.4], [-1.3, 0.16, -0.35], u), bd: mb([-0.3, 0.1, -0.4], [-1.3, 0.16, -0.35], u) }), F("joie", "doux", "rire"), { habit: "jour" })]; }
  return [];
}
// ------------------------------------------------------------------ Il y a huit ans
/** Dessus du matelas à barreaux. */
const LJ_H = 0.75;
function jadis(c: C): ActeurM {
  const { T, e, p } = c, m: V3 = [LIT_J[0] + 0.05, LJ_H, LIT_J[2] + 0.62], etat = { saisit: ["lit", "~matelas", "~montant", "~oreiller"] };
  if (p === "s8p1") { const a = e.c(p), z = k01(T, a + 0.15, a + 0.5), w = 0.12 * S(T, 17); return petit(c, m, 0.7, deb(m, 0.7, EP, T, 0, { torse: mel(0.1, -0.14, z), tete: [0.45, -0.24 * z, 0.05], bg: mb([-0.6, 0.2, -1.0], [-2.2 + w, 0.5, -0.8], z), bd: mb([-0.6, 0.2, -1.0], [-2.2 - w, 0.5, -0.8], z) }, 0.7), F("grand", "triste", "rire"), { etat, ouv: 2 }); }
  if (p === "s8p2") { const u = k01(T, e.penche, e.penche + 0.7); return petit(c, m, 0.75, flechit(m, 0.75, EP, { ...debout(T), y: -0.012, torse: mel(0, 0.1, u) + 0.02 * S(T, 40), tete: [0.35, -0.34, 0.03 * S(T, 37)], bg: [-0.75, -0.35, -1.75], bd: [-0.75, -0.35, -1.75] }, 0.16 * u), F("grand", "triste", "o", [0.4, -0.6]), { etat }); }
  if (p === "s8p3") { const u = fen(T, e.wouf8 + 0.05, e.eclate, e.eclate + 0.5, e.eclate + 0.95), v = k01(T, e.eclate + 0.5, e.eclate + 1.0); return petit(c, m, mel(0.75, 1.7, v), flechit(m, mel(0.75, 1.7, v), EP, { ...debout(T), y: -0.012, torse: mel(-0.18 * u, 0.08, v), tete: [mel(0.2, 0.75, v), -0.3, 0], bg: mb([-1.45, 0.35, -1.5], [-0.9, 0.3, -0.9], v), bd: mb([-1.45, 0.35, -1.5], [-0.9, 0.3, -0.9], v) }, 0.14 * u + 0.01), F("grand", "haut", v > 0.5 ? "rire" : "o"), { etat }); }
  if (p === "s8p4") { const u = 0.5 + 0.5 * S(T, 1.2); return petit(c, [m[0] - 0.1, LJ_H, m[2] - 0.7], 0.5, deb([m[0] - 0.1, LJ_H, m[2] - 0.7], 0.5, EP, T, 0, { tete: [0.2, 0.1 * u, 0.1], bg: [-0.5, 0.1, -0.9], bd: [-0.5, 0.1, -0.9] }), F("normal", "doux", "sourire"), { etat }); }
  // s8p5 : descendu de son lit, à genoux sur le tapis, la main sur le dos du chiot
  const q: V3 = [CHIOT[0] - 0.72 - 0.5 * (1 - k01(T, e.caresse - 0.45, e.caresse + 0.1)), 0, CHIOT[2] - 0.08], ry = 0.95, b = biscotte(c.d, T), k = k01(T, e.caresse - 0.1, e.caresse + 0.3), r = b ? regarde(q, ry, EP, mondeD(b.p, b.ry, b.e, [0, 1.3, 0.5]), 0.9) : [0, 0, 0] as [number, number, number], base = gen(T, 0, { torse: 0.22, tete: [r[0], r[1] * 0.6, 0.06], bd: [-0.5, 0.1, -0.8] }), dos = b ? mondeD(b.p, b.ry, b.e, [-0.05, 1.3, mel(-0.3, -0.06, 0.5 + 0.5 * S(T, 5))]) : q;
  return petit(c, q, ry, saisir(q, ry, EP, base, { g: m3([dos[0], dos[1] + 0.35, dos[2]], dos, k) }, 1), F(k > 0.6 ? "joie" : "normal", "doux", "sourire"), { posture: "genoux" }); void EC;
}
// ------------------------------------------------------------------ La dernière nuit, devant la porte
/** Nino sort de sa chambre et va s'asseoir. */
export const jSeuil = (d: Donnees): Trajet => trajet([[-0.24, -1.95], [-0.2, -1.2], [0.42, -0.6]], E(d).c("s13p5") - 0.12, 2.3, { ryFin: 0.5 });
function couloir(c: C): ActeurM[] {
  const { d, T, e, p } = c;
  if (p === "s13p4") { // papa pose un coussin devant la porte, puis invite d'une tape
    const q: V3 = [1.62, 0, -0.2], ry = -PI / 2 + 0.7, a = e.posecou, u = k01(T, a - 0.35, a + 0.05), v = k01(T, a + 0.1, a + 0.35), w = Math.max(0, S(T - a, 11)) * fen(T, a + 0.3, a + 0.4, a + 1.0, a + 1.2), cs = poseCoussin(d, T), pos = k01(T, e.monte + 0.3, e.monte + 0.8), b = biscotte(d, T);
    const g: V3 = m3([cs[0] + 0.86, cs[1] + 0.12, cs[2] + 0.46], [q[0] - 0.5, 0.62, q[2] + 0.62], v), dr: V3 = m3([cs[0] + 0.86, cs[1] + 0.12, cs[2] - 0.42], [COUSSIN[0] + 0.8, 0.42 + 0.2 * w, COUSSIN[2] - 0.1], v), r = regarde(q, ry, EA, b && T > a ? mondeD(b.p, b.ry, b.e, b.pose.tete) : cs, 0.85);
    const base = gen(T, 0, { torse: mel(0.16, 0.36, u) - 0.2 * pos, tete: [r[0] * 0.6, mel(r[1] - 0.35, -0.16, v), 0.08 * pos] });
    return [acteur("papa", q, ry, EA, saisir(q, ry, EA, base, { g, d: dr }, 1), PAPA, cligne(F("bas", "doux", v > 0.5 ? "sourire" : "doux", undefined, ["barbe", "cernes"]), T, 0.5), { posture: "genoux", etat: { saisit: ["~coussin"] } })];
  }
  // Nino ouvre sa porte et s'assoit à côté de lui
  const s5 = p === "s13p5", siege: V3 = s5 ? [0.42, 0, -0.6] : [COUSSIN[0] + 0.52, 0, COUSSIN[2] - 0.08], rs = s5 ? 0.5 : 0.04, hs = 0.22, pa = (o: Partial<Pose>): Pose => ({ ...assisSur(T, hs, EN, 0), jg: [-1.35, 0.1, 0.63], jd: [-1.3, 0.12, 0.56], pg: 0.1, pd: 0.1, ...o });
  if (p === "s13p5") { const j = jSeuil(d), m = suit(j, T, EN), k = lisse(borne((T - j.t1 + 0.08) / 0.4)), ch = k01(T, e.merci - 0.1, e.merci + 0.2);
    const haut = 0.2 * k01(m.p[2], -1.62, -1.24); // il marche SUR le coussin avant de s'y asseoir
    if (k < 0.001) return [nino(c, [m.p[0], haut, m.p[2]], m.ry, m.pose, F("normal", "doux", "sourire"), { habit: "nuit", etat: { saisit: ["porte", "~coussin"], enLair: haut > 0.004 && haut < 0.196 } })];
    const as = pa({ torse: 0.04, tete: [0.12 - 0.3 * ch, 0.05, 0.2 * ch], bg: [-0.6, 0.16, -0.7], bd: [-0.7, 0.24, -0.5] }), dos: V3 = [-0.42, 1.1, -0.42], k2 = Math.min(1, k * 1.7), jb = mixP(m.pose, as, k2), pose: Pose = { ...mixP(m.pose, as, k), jg: jb.jg, jd: jb.jd, pg: jb.pg, pd: jb.pd }; // les jambes se plient avant que le corps descende
    return [nino(c, [siege[0], haut * (1 - k), siege[2]], mel(m.ry, rs, k), ch > 0.01 ? saisir(siege, rs, EN, pose, { d: dos }, ch) : pose, F(ch > 0.5 ? "joie" : "grand", "doux", "sourire"), { habit: "nuit", posture: "assis", ouv: dit(d, T, 12, 23, 23), etat: { saisit: ["~coussin"], enLair: k < 1, glisse: true } })]; }
  { const k = k01(T, t(d, 13, 2), t(d, 13, 4)), bz = 0.02 * S(T, 2.0); return [nino(c, siege, 0.04, saisir(siege, 0.04, EN, pa({ torse: 0.03 + bz, tete: [-0.04, 0.0, mel(-0.02, 0.12, k)], bg: mb([-0.6, 0.16, -0.7], [-0.95, 0.42, -0.95], k) }), { d: [-0.32, 1.12, -0.62] }, 1), F("normal", "doux", "sourire"), { habit: "nuit", posture: "assis", ouv: dit(d, T, 13, 0, 7), etat: { saisit: ["~coussin"] } })]; }
}
/** Le coussin entre les mains de papa, puis au sol (milieu du dessous). */
export const poseCoussin = (d: Donnees, T: number): V3 => { const e = E(d); if (H.seg(d, T) !== "s13p4") return COUSSIN; const u = k01(T, e.posecou - 0.35, e.posecou + 0.05); return [mel(0.5, COUSSIN[0], u), mel(0.72, 0, u), mel(-0.1, COUSSIN[2], u)]; };

const CAB = new Set<Plan>(["s1p1", "s1p2", "s1p3", "s6p1", "s7p1", "s7p2", "s9p1", "s9p2", "s9p3", "s10p1", "s10p2", "s11p3", "s12p1", "s12p2"]);
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const c: C = { d, T, e: E(d), p: H.seg(d, T) }, p = c.p;
  if (CAB.has(p)) return p.startsWith("s1p") || p === "s6p1" ? [ninoCabinet(c), docCabinet(c)] : [ninoCabinet(c)]; // la minute n'appartient qu'à eux deux
  if (p === "s2p1" || p === "s2p2") return [docVille(c)];
  if (p === "s3p1" || p === "s3p2" || p === "s3p3" || p === "s4p1") return attente(c);
  if (p === "s4p3" || p === "s13p1") return [lit(c)];
  if (p === "s4p4") return voisins(c);
  if (p.startsWith("s8")) return [jadis(c)];
  if (p === "s5p1" || p === "s11p1" || p === "s11p2") return entree(c);
  if (p === "s13p4" || p === "s13p5" || p === "s14p1") return couloir(c);
  return [];
}
export const teteDe = (d: Donnees, T: number, id: string): V3 => { const a = acteurs(d, T).find((x) => x.id === id); return a ? pt(a.sq.tete, [0, 0.4, 0]) : [0, 1.9, 0]; };
export { f, paume, wouf };
