/**
 * « Le p'tit déj » (metro) — qui est là, ce qu'il fait, ce qu'il ressent. Le regard part AVANT le geste. Jade (manteau jaune, deux chignons, tasse à étoiles),
 * papa (gilet orange, casque à lampe, barbe de trois jours, bol bleu ébréché ; puis veste et casquette bleu nuit, sans insigne), huit passagers toujours les mêmes. PUR.
 */
import { ASSISE } from "../atelier/decors";
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { PI, borne, fen, k01, lisse, mel, pt, sursaut, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, jambeVers, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { BANQ, CAB_X, E, ECH, JADE_F, PAPA_D, TAB, dit, gare, horsGrille, rameX, seg, vitesse, type Donnees, type Plan } from "./histoire";
import { ETAGE, LIT_HA, LIT_J, LIT_P, MANETTE, PORTE_AP, PUPITRE_Z } from "./lieux";
import { N, add, al, base, loc, main, mv, nuance, pas, tient, type SqP } from "./outils";
import { SEATS, bol, gobelet, livre } from "./station";
import { texJournal } from "./toile";

type Haut = Partial<Pose>;
// ------------------------------------------------------------------ Apparences
export const JADE: Style = { peau: "#EDBE98", poil: "#3A231A", coupe: "court", tenue: "manteau", haut: "#FFC21A", bas: "#3E5288", pied: "#E8504A", c2: "#F4E2B0", c3: "#3E9AA8", iris: "#6A4326", mhaut: "tissu" };
const JADE_DODO: Style = { ...JADE, tenue: "pyjama", haut: "#8AC8D8", bas: "#8AC8D8", c2: "#FFFFFF", pied: "#F4EFE4" };
const JADE_PULL: Style = { ...JADE, tenue: "pull", haut: "#FFC21A", c2: "#F4E2B0" };
export const PAPA: Style = { peau: "#DDA679", poil: "#3A231A", coupe: "court", tenue: "pull", haut: "#3C4A66", bas: "#39455E", pied: "#4A3222", semelle: "#2A2622", c2: "#2C3850", iris: "#6A4326", carrure: 1.06 };
const PAPA_COND: Style = { ...PAPA, tenue: "costume", haut: "#22305E", bas: "#1E2A50", pied: "#22201E", acc: ["casquette", "cravate"], c3: "#22305E" };
const PAPA_MAISON: Style = { ...PAPA, haut: "#4A7A6A", c2: "#3A6456" };
export const MAMIE: Style = { peau: "#F2CDB0", poil: "#E4E0DC", coupe: "chignon", tenue: "manteau", haut: "#8E5AA0", bas: "#5A4A6A", pied: "#4A3A4A", c2: "#E8D4F0", c3: "#D8506A", iris: "#4A6A8A", acc: ["lunettes", "boucles"] };
export const MJOURNAL: Style = { peau: "#E8B890", poil: "#8A8078", coupe: "couronne", tenue: "costume", haut: "#6E5A48", bas: "#54463A", pied: "#3A2A20", c3: "#3E7A5A", c2: "#A8764A", acc: ["chapeau", "cravate"], iris: "#3A5A7A" };
export const LIVREUR: Style = { peau: "#8A5A3C", poil: "#1C1412", coupe: "degrade", tenue: "veste", haut: "#1FA88A", bas: "#2E3444", pied: "#F4EFE2", c2: "#F4EFE2", c3: "#F2703A", acc: ["casquette"], iris: "#3A2416", carrure: 1.05 };
export const ETUDIANTE: Style = { peau: "#F2D0AE", poil: "#1E1A24", coupe: "carre", tenue: "hoodie", haut: "#E87A9A", bas: "#3E4A7A", pied: "#F4EFE2", c2: "#FFFFFF", c3: "#5A3AA0", acc: ["casque"], iris: "#3A2A1E" };
export const MUSICIEN: Style = { peau: "#C48A60", poil: "#2A1A12", coupe: "boucles", tenue: "chemise", haut: "#D8552E", bas: "#3A4A5A", pied: "#6A4428", c2: "#FFE0A0", c3: "#2A6A5A", acc: ["beret"], iris: "#3A2416" };
export const COL1: Style = { peau: "#6E4630", poil: "#17110E", coupe: "tresses", tenue: "pull", haut: "#3E7CC8", bas: "#5A3E3A", pied: "#F4C83A", c2: "#FFFFFF", c3: "#F0614A", acc: ["sac"], iris: "#2A1A10" };
export const COL2: Style = { peau: "#F6D2B4", poil: "#C8702A", coupe: "petard", tenue: "hoodie", haut: "#6AB04A", bas: "#4A4E66", pied: "#F4EFE2", c2: "#FFFFFF", c3: "#3A4AA0", acc: ["sac"], iris: "#3A7A5A" };
export const BEBE: Style = { peau: "#F4CCAC", poil: "#8A5A34", coupe: "chauve", tenue: "pyjama", haut: "#FFE08A", bas: "#FFE08A", pied: "#FFFFFF", c2: "#FFFFFF", c3: "#7ACBE0", acc: ["bonnet"], iris: "#3A6A8A" };

// ------------------------------------------------------------------ Aides
const cligne = (T: number, g: number) => (T * 0.34 + g * 0.37) % 1 < 0.035;
const vis = (T: number, g: number, f: Face): Face => (cligne(T, g) && f.yeux !== "ferme" && f.yeux !== "joie" ? { ...f, yeux: "ferme" } : f);
/** Main posée en un point du repère du buste (x = sa gauche, y = 0 hanche … 1 cou, z = devant). */
export function bras(p: V3, ry: number, ech: number, pose: Pose, m: { g?: V3; d?: V3 }, k = 1, rx = 0): Pose {
  const q = squelette(p, ry, pose, ech, rx).torse; return saisir(p, ry, ech, pose, { g: m.g && pt(q, m.g), d: m.d && pt(q, m.d) }, k, rx);
}
const REPOS: V3 = [-0.26, 0.52, 0.56], HAUT: V3 = [-0.66, 1.42, 0.42], BOIT: V3 = [-0.06, 1.06, 0.62];
const sym = (q: V3): V3 => [-q[0], q[1], q[2]];
/** Objet droit tenu dans la main. */
export function dansMain(L: ListeO, sq: SqP, c: "g" | "d", ech: number, ry: number, f: (L: ListeO, M: M4) => void, o: { inc?: number; dy?: number; av?: number; rz?: number; e?: number } = {}): void {
  const m = main(sq, c, [0, -0.46, 0.02]), a = (o.av ?? 0.2) * ech; f(L, tr(null, [m[0] + Math.sin(ry) * a, m[1] + (o.dy ?? -0.12) * ech, m[2] + Math.cos(ry) * a], [o.inc ?? 0, ry, o.rz ?? 0], ech * (o.e ?? 1), "YXZ"));
}
function chignons(L: ListeO, H: M4): void {
  for (const s of [-1, 1]) { sp(L, [s * 0.34, 0.98, -0.06], [0.4, 0.38, 0.4], JADE.poil, "mat", undefined, H); sp(L, [s * 0.34, 1.05, -0.02], [0.26, 0.24, 0.3], nuance(JADE.poil, 1.3), "mat", undefined, H); cy(L, [s * 0.32, 0.84, -0.06], [0.3, 0.07, 0.3], "#E8504A", "tissu", [0, 0, -s * 0.2], H, undefined, N); }
}
type Opt = { style?: Style; ouv?: number; o?: Partial<ActeurM> & { rx?: number }; tenu?: (L: ListeO, sq: SqP, T: number) => void };
export const jade = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: Opt = {}): ActeurM => acteur("jade", p, ry, ECH.jade, pose, q.style ?? JADE, { ...vis(T, 0, face), traits: ["cils", "joues", ...(face.traits ?? [])] }, { ouv: q.ouv, ...q.o, plus: (L, sq, t0) => { chignons(L, sq.tete); q.tenu?.(L, sq, t0); } });
/** Casque de chantier à lampe frontale. */
function casque(L: ListeO, H: M4, on: number): void {
  const c = "#F4B62A", K = (y: number, d: number, h: number, k = c) => cy(L, [0, y, 0.0], [d, h, d * 1.06], k, "lisse", undefined, H, undefined, N);
  K(0.76, 1.14, 0.07, nuance(c, 0.82)); K(0.85, 1.02, 0.14); K(0.98, 0.94, 0.14); K(1.09, 0.76, 0.1); K(1.16, 0.5, 0.06); bx(L, [0, 1.02, 0], [0.16, 0.34, 0.98], nuance(c, 0.9), "lisse", undefined, H, undefined, N);
  bx(L, [0, 0.78, 0.6], [0.6, 0.05, 0.24], nuance(c, 0.82), "lisse", [0.12, 0, 0], H, undefined, N); cy(L, [0, 0.94, 0.54], [0.3, 0.16, 0.3], "#2A2E38", "lisse", [PI / 2, 0, 0], H, undefined, N); cy(L, [0, 0.94, 0.63], [0.24, 0.06, 0.24], "#FFF4D0", on > 0.05 ? "lum" : "lisse", [PI / 2, 0, 0], H, 0.6 + 1.4 * on, N);
}
/** Gilet orange à bandes réfléchissantes. */
function gilet(L: ListeO, T0: M4): void {
  const O = "#FF7A1E", B = (p: V3, s: V3, c: string, k: "tissu" | "lisse" = "tissu", r?: V3) => bx(L, p, s, c, k, r, T0, undefined, N);
  B([0, 0.47, -0.02], [1.06, 0.9, 0.6], O); for (const s of [-1, 1]) { B([s * 0.29, 0.47, 0.292], [0.42, 0.9, 0.05], O); B([s * 0.29, 0.52, 0.322], [0.13, 0.98, 0.03], "#F2EDBE", "lisse"); B([s * 0.29, 0.98, 0], [0.24, 0.06, 0.6], "#FF8A34"); B([s * 0.29, 0.52, -0.33], [0.13, 0.98, 0.03], "#F2EDBE", "lisse"); }
  B([0, 0.26, 0], [1.075, 0.13, 0.66], "#F2EDBE", "lisse"); B([0, 0.26, 0], [1.08, 0.035, 0.665], "#C8CCD0", "lisse"); B([0, 0.47, 0.3], [0.05, 0.9, 0.05], "#3A3E48", "lisse");
}
type OptP = Opt & { nu?: boolean; lampe?: number };
export const papa = (T: number, p: V3, ry: number, pose: Pose, face: Face, q: OptP = {}): ActeurM => acteur("papa", p, ry, ECH.papa, pose, q.style ?? PAPA, { ...vis(T, 5, face), traits: ["barbe", ...(face.traits ?? [])] }, { ouv: q.ouv, ...q.o, plus: (L, sq, t0) => { if (!q.style && !q.nu) { gilet(L, sq.torse); casque(L, sq.tete, q.lampe ?? 1); } q.tenu?.(L, sq, t0); } });
/** Papa assis sur son tabouret près de la table `c` ; `k` : bol levé 0..1. */
export const papaA = (c: V3): V3 => add(c, PAPA_D);
export const TABOURET = 0.46;
function papaTable(T: number, c: V3, k: number, face: Face, o: { tete?: [number, number, number?]; bol?: Haut; ry?: number; boit?: number; torse?: number; q?: OptP; danse?: number; haut?: V3 } = {}): ActeurM {
  const p = papaA(c), ry = o.ry ?? PI, w = o.danse ?? 0;
  let po = assisSur(T, TABOURET, ECH.papa, 2); po = { ...po, torse: (po.torse ?? 0) + (o.torse ?? 0) - 0.04 * k, roulis: 0.13 * w * Math.sin(T * 7.5), tete: o.tete ?? [0.08, -0.03, 0.03 * Math.sin(T * 1.2)] };
  const cible = mv(mv(REPOS, o.haut ?? HAUT, k), BOIT, o.boit ?? 0), g: V3 = mv([0.42, 0.24, 0.62], [0.95, 0.9 + 0.35 * Math.sin(T * 7.5), 0.35], w);
  po = bras(p, ry, ECH.papa, po, { d: cible, g });
  return papa(T, p, ry, po, face, { ...o.q, o: { posture: "assis", ...o.q?.o }, tenu: (L, sq, t0) => { dansMain(L, sq, "d", ECH.papa, ry, (l, M) => bol(l, M, { ebreche: true, plein: "#3A2014" }), { dy: -0.1, av: 0.24, inc: -0.7 * (o.boit ?? 0), e: 1.06 }); o.q?.tenu?.(L, sq, t0); } });
}
/** Jade debout à sa fenêtre ; `k` : tasse levée ; `front` : front contre la vitre. */
function jadeF(T: number, k: number, face: Face, o: { p?: V3; ry?: number; tete?: [number, number, number?]; boit?: number; main?: V3; torse?: number; roulis?: number; q?: Opt; inc?: number; haut?: V3 } = {}): ActeurM {
  const p = o.p ?? JADE_F, ry = o.ry ?? 0; let po = tient(T, p, ry, ECH.jade, { tete: o.tete ?? [0, 0, 0], torse: o.torse ?? 0.02, roulis: o.roulis ?? 0 }, 0);
  po = bras(p, ry, ECH.jade, po, { d: mv(mv(REPOS, o.haut ?? HAUT, k), BOIT, o.boit ?? 0), g: o.main });
  return jade(T, p, ry, po, face, { ...o.q, tenu: (L, sq, t0) => { dansMain(L, sq, "d", ECH.jade, ry, (l, M) => gobelet(l, M, "etoile"), { inc: (o.inc ?? 0) - 0.75 * (o.boit ?? 0), e: 1.12 }); o.q?.tenu?.(L, sq, t0); } });
}

// ------------------------------------------------------------------ Les passagers
type Nom = "mamie" | "journal" | "livreur" | "etudiante" | "musicien" | "col1" | "col2" | "bebe";
const ST: Record<Nom, Style> = { mamie: MAMIE, journal: MJOURNAL, livreur: LIVREUR, etudiante: ETUDIANTE, musicien: MUSICIEN, col1: COL1, col2: COL2, bebe: BEBE };
const TASSE: Record<Nom, Parameters<typeof gobelet>[2]> = { mamie: "fleur", journal: "vert", livreur: "alu", etudiante: "carton", musicien: "rouge", col1: "brique", col2: "brique", bebe: "biberon" };
const G0: Record<Nom, number> = { mamie: 1, journal: 2, livreur: 3, etudiante: 4, musicien: 6, col1: 7, col2: 8, bebe: 9 };
type Pl = { p: V3; ry: number; assis?: number; tasse?: number; boit?: number; face: Face; tete?: [number, number, number?]; tient?: V3; extra?: "tricot" | "journal" | "guitare" | "cube"; pose?: Haut; ouv?: number; de?: { p: V3; ry: number; t0: number; t1: number; n?: number }; roulis?: number; figurant?: boolean; sansTasse?: boolean; /** deux mains : repère du buste, dosage */ mains?: { g: V3; d: V3; k: number } };
export function passager(T: number, n: Nom, q: Pl): ActeurM {
  const ech = ECH[n], g = G0[n]; let p = q.p, ry = q.ry, po: Pose;
  const haut: Haut = { tete: q.tete ?? [0.05 * Math.sin(T * 0.8 + g), 0.02 * Math.sin(T * 1.1 + g), 0], roulis: q.roulis ?? 0, ...q.pose };
  if (q.assis !== undefined) po = { ...assisSur(T, q.assis, ech, g), ...haut };
  else if (q.de) { const m = pas(T, q.de.p, q.p, q.de.ry, q.ry, q.de.t0, q.de.t1, ech, haut, g, q.de.n ?? 2); p = m.p; ry = m.ry; po = m.pose; }
  else po = tient(T, p, ry, ech, haut, g);
  const c = q.tasse, B: V3 = [-0.02, 1.0, 0.66];
  if (q.extra === "tricot") po = bras(p, ry, ech, po, { d: [-0.2, 0.56 + 0.03 * Math.sin(T * 9), 0.58], g: [0.2, 0.56 - 0.03 * Math.sin(T * 9), 0.58] });
  else if (q.extra === "journal") po = bras(p, ry, ech, po, { d: [-0.42, 0.62, 0.72], g: [0.42, 0.62, 0.72] });
  else if (q.extra === "guitare" && c === undefined) po = bras(p, ry, ech, po, { d: [-0.28, 0.32 + 0.05 * Math.sin(T * 6), 0.46], g: [0.86, 0.62, 0.4] });
  else if (c !== undefined) po = bras(p, ry, ech, po, { d: mv(mv(REPOS, HAUT, c), B, q.boit ?? 0) });
  if (q.mains && q.mains.k > 0.01) po = bras(p, ry, ech, po, c !== undefined ? { g: q.mains.g } : { g: q.mains.g, d: q.mains.d }, q.mains.k);
  if (q.tient) po = saisir(p, ry, ech, po, { g: q.tient });
  return acteur(n, p, ry, ech, po, ST[n], vis(T, g, q.face), {
    ouv: q.ouv, figurant: q.figurant, posture: q.assis !== undefined ? "assis" : undefined, etat: { glisse: true },
    plus: (L, sq, t0) => {
      if (c !== undefined && !q.sansTasse) dansMain(L, sq, "d", ech, ry, (l, M) => gobelet(l, M, TASSE[n]), { inc: -0.7 * (q.boit ?? 0), e: n === "bebe" ? 1.6 : 1.05 });
      if (q.extra === "tricot") tricot(L, sq, t0); if (q.extra === "journal") journal(L, sq); if (q.extra === "guitare") guitare(L, sq); if (q.extra === "cube") cube(L, sq);
    },
  });
}
function tricot(L: ListeO, sq: SqP, T: number): void {
  const a = 0.12 * Math.sin(T * 9); for (const s of [-1, 1]) { const M = tr(sq.torse, [s * 0.16, 0.62, 0.72], [0.5, 0, s * (0.9 + a)]); cy(L, [0, 0.2, 0], [0.05, 0.62, 0.05], "#D8C08A", "bois", undefined, M, undefined, N); sp(L, [0, -0.12, 0], [0.09, 0.09, 0.09], "#E8504A", "lisse", undefined, M); }
  for (let i = 0; i < 4; i++) bx(L, [0, 0.5 - i * 0.13, 0.78 + 0.02 * i], [0.52, 0.135, 0.08], i % 2 ? "#F2B43C" : "#3E9AA8", "laine", [0.12, 0, 0], sq.torse, undefined, N);
}
function journal(L: ListeO, sq: SqP): void { for (const s of [-1, 1]) { const M = tr(sq.torse, [s * 0.3, 0.72, 0.84], [-0.25, -s * 0.3, 0]); pq(L, M); } }
function pq(L: ListeO, M: M4): void { for (const r of [0, PI]) L.p.push({ m: tr(M, [0, 0, r ? -0.012 : 0.012], [0, r, 0], [0.66, 0.86, 1]), tex: texJournal(r ? 1 : 0), rug: 0.95 }); }
function guitare(L: ListeO, sq: SqP): void {
  const M = tr(sq.torse, [0.02, 0.3, 0.42], [0, 0, 1.15]); const B = (p: V3, d: V3, c: string) => cy(L, p, [d[0], d[1], d[2]], c, "bois", [PI / 2, 0, 0], M, undefined, N);
  B([0, 0.2, 0], [0.62, 0.2, 0.62], "#D8893A"); B([0, -0.2, 0], [0.74, 0.2, 0.74], "#D8893A"); B([0, 0.06, 0.1], [0.22, 0.03, 0.22], "#3A2414"); bx(L, [0, -0.95, 0.04], [0.11, 1.0, 0.07], "#5A3820", "bois", undefined, M, undefined, N); bx(L, [0, -1.5, 0.03], [0.19, 0.24, 0.06], "#3A2414", "bois", undefined, M, undefined, N); bx(L, [0, 0.3, 0.115], [0.3, 0.06, 0.05], "#3A2414", "bois", undefined, M, undefined, N);
}
function cube(L: ListeO, sq: SqP): void { bx(L, [0, 0.52, -0.62], [0.98, 1.0, 0.72], "#F2703A", "cuir", undefined, sq.torse, undefined, N); bx(L, [0, 0.86, -0.62], [1.0, 0.1, 0.74], "#F4EFE2", "cuir", undefined, sq.torse, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.3, 0.62, 0.0], [0.12, 0.8, 0.62], "#3A2A26", "cuir", undefined, sq.torse, undefined, N); }
/** Réaction de joie ou de surprise, chacun la sienne : bras en l'air, mains aux joues, mains sur la tête. */
const REAC = (n: Nom, k: number): Pl["mains"] => { const i = G0[n] % 3; return { k, g: i === 0 ? [0.8, 1.6, 0.15] : i === 1 ? [0.36, 1.22, 0.5] : [0.5, 1.78, 0.1], d: i === 0 ? [-0.8, 1.55, 0.15] : i === 1 ? [-0.36, 1.22, 0.5] : [-0.5, 1.78, 0.1] }; };
/** Mélange de deux poses (même squelette). */
function melPose(a: Pose, b: Pose, u: number): Pose {
  const o: Record<string, unknown> = {}, A = a as unknown as Record<string, number | number[] | undefined>, B = b as unknown as Record<string, number | number[] | undefined>;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const x = A[k], y = B[k], v = Array.isArray(x) ? x : Array.isArray(y) ? y.map(() => 0) : (x ?? 0), w = Array.isArray(y) ? y : Array.isArray(x) ? x.map(() => 0) : (y ?? 0); o[k] = Array.isArray(v) && Array.isArray(w) ? Array.from({ length: Math.max(v.length, w.length) }, (_, i) => mel(v[i] ?? 0, w[i] ?? 0, u)) : mel(v as number, w as number, u); }
  return o as unknown as Pose;
}
const DORT = F("bas", "plat", "ferme"), CALME = F("normal", "plat", "ferme"), WAOU = F("grand", "haut", "o"), RAVI = F("joie", "haut", "rire", [0, 0], ["joues"]), DOUX = F("normal", "doux", "sourire", [0, 0], ["joues"]), TRISTE = F("bas", "triste", "triste");
/** Place de repos dans la voiture. */
const BANC_A: Record<Exclude<Nom, "bebe">, Pl> = {
  mamie: { p: [-1.22, 0, -1.66], ry: 0, assis: ASSISE(1), extra: "tricot", face: F("bas", "doux", "sourire") }, journal: { p: [1.22, 0, -1.66], ry: 0, assis: ASSISE(1), extra: "journal", face: DORT },
  etudiante: { p: [2.9, 0, -0.35], ry: 0.35, face: F("bas", "plat", "ferme") }, livreur: { p: [-2.75, 0, 0.35], ry: 0.25, extra: "cube", face: F("bas", "plat", "ferme") }, musicien: { p: [-7.2, 0, -1.66], ry: 0, assis: ASSISE(1), extra: "guitare", face: F("ferme", "doux", "sourire") },
  col1: { p: [-5.85, 0, 1.66], ry: PI, assis: ASSISE(1), face: F("joie", "haut", "sourire") }, col2: { p: [-7.32, 0, 1.66], ry: PI, assis: ASSISE(1), face: DORT, tete: [0.5, 0.3, 0.2] },
};
export const POUSSETTE: V3 = [-2.15, 0, -0.95];
/** Place debout contre la grande fenêtre et les portes. */
export const VITRE: Record<Nom, V3> = { mamie: [-1.42, 0, 1.25], journal: [1.32, 0, 1.22], etudiante: [-0.86, 0, 0.12], livreur: [0.86, 0, 0.0], musicien: [-3.6, 0, 1.45], col1: [3.28, 0, 1.55], col2: [3.98, 0, 1.45], bebe: POUSSETTE };
const tous: Nom[] = ["mamie", "journal", "etudiante", "livreur", "musicien", "col1", "col2"];
const bebeP = (T: number, face: Face, tasse?: number): ActeurM => passager(T, "bebe", { p: [POUSSETTE[0], 0.44, POUSSETTE[2]], ry: 0.35, assis: 0.16, face, tasse });

function rameA(T: number, o: Partial<Record<Nom, Partial<Pl>>> = {}, sauf: Nom[] = []): ActeurM[] {
  return [...tous.filter((n) => !sauf.includes(n)).map((n) => passager(T, n, { ...BANC_A[n as Exclude<Nom, "bebe">], ...o[n] })), ...(sauf.includes("bebe") ? [] : [bebeP(T, o.bebe?.face ?? F("ferme", "doux", "ferme"), o.bebe?.tasse)])];
}
/** Tout le monde contre la vitre ; `k(i)` tasse levée. */
function rameB(T: number, k: (i: number) => number, face: (i: number, n: Nom) => Face, o: Partial<Record<Nom, Partial<Pl>>> = {}, sauf: Nom[] = []): ActeurM[] {
  return [...tous.filter((n) => !sauf.includes(n)).map((n, i) => passager(T, n, { p: VITRE[n], ry: 0, tasse: k(i), face: face(i, n), ...o[n] })), ...(sauf.includes("bebe") ? [] : [bebeP(T, face(7, "bebe"), k(7))])];
}

// ------------------------------------------------------------------ Le quai réveillé : où chacun se tient
const QUAI_G: Record<Nom, Pl> = {
  mamie: { p: [-5.95, 0, 3.7], ry: 0.5, tasse: 0, face: RAVI }, journal: { p: [-2.35, 0, 3.6], ry: 0.2, tasse: 0, face: WAOU }, etudiante: { p: [1.75, 0, 3.6], ry: -0.2, tasse: 0, face: RAVI }, livreur: { p: [5.0, 0, 3.55], ry: -0.3, extra: "cube", face: WAOU },
  musicien: { p: [-7.6, 0, 3.6], ry: 0.4, extra: "guitare", face: RAVI }, col1: { p: [-4.15, 0, 3.65], ry: 0.15, face: RAVI }, col2: { p: [3.25, 0, 3.6], ry: -0.1, face: WAOU }, bebe: { p: [0, 0, 0], ry: 0, face: RAVI },
};
export const PAPA_Q: V3 = [9.75, 0, 3.95];

export function gens(d: Donnees, T: number): ActeurM[] {
  const s: Plan = seg(d, T), e = E(d), v = vitesse(d, T), vib = 0.012 * Math.sin(T * 11) * Math.min(1, v / 6);
  const A: ActeurM[] = [], roule = { glisse: true }, gx = gare(d, T) ?? 0, G = (c: V3): V3 => add(c, [gx, 0, 0]), QG: { q: OptP } = { q: { o: { etat: roule } } };
  switch (s) {
    case "trinque": {
      const k = 0.94 + 0.06 * Math.sin(T * 3), file = Math.max(0, T - e.file);
      A.push(jadeF(T, k, F("grand", "haut", "rire", [0, -0.1]), { p: [rameX(d, T), 0, 1.5], haut: [-0.7, 1.66, 0.42], tete: [0.12 - 0.5 * borne(file), 0.02, 0.05], q: { ouv: 1, o: { etat: roule } } }));
      A.push(papaTable(T, TAB.pres, 1, F("joie", "doux", "sourire"), { haut: [-0.34, 1.06 + 0.05 * sursaut(T, e.tinte, 9, 0.2), 0.68], tete: [0.2 + 0.5 * k01(T, e.file, e.file + 0.4), -0.12, 0] }));
      A.push(passager(T, "mamie", { ...BANC_A.mamie, p: [-1.22 + rameX(d, T), 0, -1.66], face: DOUX }), passager(T, "journal", { ...BANC_A.journal, p: [1.22 + rameX(d, T), 0, -1.66] }));
      break;
    }
    case "vitre": { // de dedans : elle de dos, lui en face, tout près ; puis la rame repart et l'arrache
      const u = k01(T, e.file - 0.05, e.file + 0.3), r = Math.sin(T * 9) * (1 - u);
      A.push(jadeF(T, 0.94, F("joie", "haut", "rire", [0, 0], ["joues"]), { p: [0, 0, 1.5], haut: [-0.7, 1.66, 0.42], tete: [mel(0.06, -0.62, u), 0.02 + 0.03 * r, 0.05 * r], torse: 0.05 + 0.04 * u, main: [0.42, 1.02, 0.7], q: { ouv: 1, o: { etat: roule } } }));
      A.push(papaTable(T, G(TAB.pres), 1, F("joie", "haut", "rire", [0, 0], ["joues"]), { ...QG, haut: [-0.34, 1.06, 0.68], tete: [mel(0.02, 0.4, u), -0.06 + 0.03 * r, 0.06 * r] }));
      break;
    }
    case "part": {
      const u = k01(T, e.seul - 0.15, e.seul + 0.55);
      A.push(papaTable(T, TAB.pres, mel(0.92, 0.1, u), u < 0.45 ? F("joie", "doux", "rire") : F(T > e.seul + 0.55 ? "bas" : "normal", "triste", u > 0.85 ? "ferme" : "sourire", [0.2, 0]), { tete: [mel(-0.35, -0.02, k01(T, e.c.part, e.seul)), mel(-0.1, 0.12, u), 0] }));
      break;
    }
    case "nuit": {
      const c = e.cle.reduce((a, t0) => a + k01(T, t0, t0 + 0.22) - 0.75 * k01(T, t0 + 0.34, t0 + 0.7), 0), p: V3 = [0.15, -0.1, 0.35], ry = 0.55, ech = ECH.papa;
      let po = tient(T, p, ry, ech, { y: -0.42, torse: 0.62 + 0.1 * c, tete: [0.12, -0.28, 0] }, 2);
      const M = cleM(c), a = pt(M, [0, 1.3, 0]), b = pt(M, [0, 0.95, 0]); po = saisir(p, ry, ech, po, { g: a, d: b });
      A.push(papa(T, p, ry, po, F(c > 0.5 ? "plisse" : "normal", c > 0.5 ? "colere" : "plat", c > 0.5 ? "pince" : "ferme", [0.2, 0.3], ["sueur", "cernes"]), {}));
      const q: V3 = [-0.6, -0.1, -9.5 + 0.7 * (T - e.c.nuit)], w = tient(T, q, 0, 1, { tete: [0.3, 0.1, 0] }, 7);
      A.push(acteur("collegue", q, 0, 1.0, bras(q, 0, 1, w, { d: [-0.35, 0.3, 0.6], g: [0.35, 0.3, 0.6] }), { ...PAPA, peau: "#8A5A3C", poil: "#1A1412", haut: "#5A5E68", tenue: "pull" }, F("normal", "plat", "ferme"), { figurant: true, etat: { glisse: true }, plus: (L, sq) => { gilet(L, sq.torse); casque(L, sq.tete, 1); } }));
      break;
    }
    case "leve": {
      if (T < e.soir + 0.2) { // elle se redresse, s'étire, regarde le lit vide en bas, et file à l'école
        const h = LIT_HA + 0.12, u = k01(T, e.debout, e.debout + 0.5), v = k01(T, e.sort + 0.08, e.sort + 0.3), et = fen(T, e.debout + 0.3, e.debout + 0.55, e.debout + 0.7, e.debout + 0.95), reg = fen(T, e.sort - 0.2, e.sort, e.sort + 0.1, e.sort + 0.3);
        const pS: V3 = [LIT_J[0] - 0.2, ETAGE, LIT_J[2] + 0.55], tr1 = trajet([[pS[0] - 0.05, LIT_J[2] + 1.05], [-0.8, -0.25], [PORTE_AP + 0.18, -1.5], [PORTE_AP + 0.12, -3.6]], e.sort + 0.12, 5.2, { ry0: -0.25 }), m = suit(tr1, T, ECH.jade, () => ETAGE);
        const couche: Pose = { ...tient(T, [0, 0, 0], 0, 1), tete: [0.2, -0.05, 0] }, ry0 = -0.25; let ass = { ...assisSur(T, h, ECH.jade, 0), torse: mel(-0.2, 0.1, u), tete: [-0.5 * reg, mel(0, -0.25, et) + 0.55 * reg, 0.1 * et] } as Pose;
        ass = bras([0, 0, 0], ry0, ECH.jade, ass, { g: mv([0.35, 0.3, 0.5], [0.85, 1.6, 0.1], et), d: mv([-0.35, 0.3, 0.5], [-0.85, 1.6, 0.1], et) });
        const face = u < 0.5 ? F("ferme", "doux", "ferme") : et > 0.4 ? F("ferme", "haut", "rire") : F("normal", "triste", "ferme", [-0.2 * reg, 0.4 * reg]);
        if (u < 1) { // du lit au bord du lit : on suit la hanche, sans saut
          const po = melPose(couche, ass, u), ry = mel(-PI / 2, ry0, u), rx = (-PI / 2) * (1 - u), o = { rx, posture: u < 0.5 ? ("couche" as const) : ("assis" as const) }, hanche = (p: V3, r: number, q: Pose, ox: number): V3 => pt(jade(T, p, r, q, face, { style: JADE_DODO, o: { rx: ox } }).sq.torse, [0, 0, 0]);
          const cible = mv(hanche([LIT_J[0] - 1.2, ETAGE + LIT_HA + 0.19, LIT_J[2]], -PI / 2, couche, -PI / 2), hanche(pS, ry0, ass, 0), u), ici = hanche([0, 0, 0], ry, po, rx); A.push(jade(T, [cible[0] - ici[0], cible[1] - ici[1], cible[2] - ici[2]], ry, po, face, { style: JADE_DODO, o }));
        } else if (v < 1) A.push(jade(T, mv(pS, m.p, v), mel(ry0, m.ry, v), melPose(ass, m.pose, v), face, { style: JADE_DODO, o: { posture: v < 0.5 ? "assis" : undefined, etat: v > 0 ? { glisse: true } : undefined } }));
        else A.push(jade(T, m.p, m.ry, m.pose, F("normal", "triste", "ferme"), { style: JADE_DODO }));
      }
      if (T >= e.soir) {
        const p0: V3 = [LIT_P[0] - 1.62, LIT_HA + 0.26, LIT_P[2]]; A.push(papa(T, p0, -PI / 2, { ...tient(T * 0.6, [0, 0, 0], 0, 1), tete: [-0.55, 0, 0] }, F("ferme", "doux", "o", [0, 0], ["cernes"]), { nu: true, o: { rx: -PI / 2, posture: "couche" } }));
        if (T > e.soir + 0.3) { const j = trajet([[PORTE_AP + 0.1, -3.4], [PORTE_AP + 0.14, -0.75]], e.soir + 0.3, 2.9, { ryFin: 0.75, arrivee: 0.3 }), m = suit(j, T, ECH.jade), r = k01(T, e.dort - 0.35, e.dort + 0.1);
        const po = bras(m.p, m.ry, ECH.jade, { ...m.pose, tete: [mel(0, 0.6, r), mel(0, 0.1, r), 0] }, { d: [-0.3, 0.75, 0.45] }, r); A.push(jade(T, m.p, m.ry, po, F(r > 0.6 ? "bas" : "normal", "triste", "ferme", [0.3, 0.1]), { style: { ...JADE, acc: ["sac"] } })); }
      }
      break;
    }
    case "croise": {
      // lui sort par la porte du bas, elle rentre par la porte du haut : les deux claquent ensemble
      const jp = trajet([[0.2, 0.55], [PORTE_AP + 0.06, -1.0], [PORTE_AP + 0.02, -4.3]], e.clac - 1.86, 3.9, { ry0: -0.6 }), jj = trajet([[PORTE_AP + 0.12, -3.55], [PORTE_AP + 0.14, -1.5], [-0.55, 0.05]], e.clac - 1.0, 3.2, { ryFin: 0.35, arrivee: 0.3 });
      if (T < e.clac - 0.16) { const m = suit(jp, T, ECH.papa); A.push(papa(T, m.p, m.ry, m.pose, F("normal", "plat", "ferme", [0, 0], ["cernes"]), T < e.clac - 1.25 ? { o: { etat: { glisse: true } } } : {})); }
      if (T > e.clac - 1.02) { const m = suit(jj, T, ECH.jade, () => ETAGE), r = k01(T, e.clac + 0.15, e.clac + 0.5); A.push(jade(T, m.p, m.ry, { ...m.pose, tete: [0.1, 0.3 * r, 0] }, F(r > 0.5 ? "bas" : "normal", r > 0.5 ? "triste" : "plat", "ferme", [0, 0.4 * r]), { style: { ...JADE, acc: ["sac"] } })); }
      break;
    }
    case "mot": {
      const p: V3 = [0.42, 0, -0.42], ry = 2.35, r = fen(T, e.c.mot + 0.2, e.c.mot + 0.55, e.aimant - 1.0, e.aimant - 0.6), arme = fen(T, e.aimant - 0.55, e.aimant - 0.22, e.aimant - 0.14, e.aimant), fin = k01(T, e.aimant + 0.12, e.aimant + 0.42);
      let po = tient(T, p, ry, ECH.jade, { tete: [mel(-0.75, -1.12, r), mel(-0.12, 0.02, r), 0], torse: 0.05 }, 0);
      po = saisir(p, ry, ECH.jade, po, { g: mv([1.36, 1.62, -1.14], [1.0, 1.2, -0.85], fin), d: mv(mv([1.2, 2.02, -1.06], [0.95, 1.9, -0.62], arme), [0.75, 1.35, -0.75], fin) });
      A.push(jade(T, p, ry, po, F("normal", "triste", r > 0.5 ? "ferme" : "doux", [0.1, 0]), { style: JADE_PULL }));
      break;
    }
    case "lit": {
      const p: V3 = [1.25, 0, 2.55], ry = PI, u = k01(T, e.arret - 0.5, e.arret), v = k01(T, e.visage - 0.1, e.visage + 0.45), w = k01(T, e.visage + 0.3, e.visage + 0.7); const po = tient(T, p, ry, ECH.papa, { tete: [mel(0.35, 0, u) + 0.42 * v, mel(0.26, 0.04, u) + 0.05 * w, 0.06 * w], torse: 0.03 }, 2);
      A.push(papa(T, p, ry, w > 0 ? bras(p, ry, ECH.papa, po, { d: [-0.08, 0.62, 0.52] }, w) : po, F(w > 0.6 ? "bas" : "normal", "triste", "doux", [0, 0.1], ["cernes"], w > 0.3 ? 1 : 0)));
      break;
    }
    case "rame": A.push(jadeF(T, 0, F("bas", "plat", "ferme", [0, 0.2]), { ry: -0.1 + 1.35 * (1 - k01(T, e.c.rame + 0.4, e.c.rame + 1.0)), tete: [0.1, 0.1, 0.04], q: { o: { etat: roule } } }), ...rameA(T, { mamie: { roulis: vib }, journal: { p: [-5.62, 0, -1.66], roulis: -vib }, musicien: { p: [-7.75, 0, -1.66] }, etudiante: { p: [-1.05, 0, -0.42], ry: 0.9, roulis: -0.8 * vib }, livreur: { p: [-3.0, 0, 0.5], roulis: vib } })); break;
    case "noire": {
      const w = k01(T, e.voit - 0.1, e.voit + 0.2), l = k01(T, e.lueur, e.lueur + 0.4);
      A.push(jadeF(T, 0, w > 0.4 ? F("grand", "haut", "o", [0.1, 0]) : F("normal", l > 0.5 ? "inquiet" : "triste", "ferme", [0.2 * l, 0.1 * (1 - l)]), { tete: [mel(0.05, 0.16, l), mel(0.08, -0.02, l), 0.05 * (1 - w)], torse: 0.04 + 0.08 * w, q: { o: { etat: roule } } }));
      break;
    }
    case "lampe": case "pere": {
      const u = s === "pere" ? k01(T, e.leve, e.leve + 0.4) : 0, san = sursaut(T, e.sante, 9, 0.2);
      if (s === "pere") A.push(papaTable(T, G(TAB.loin), u, u > 0.5 ? F("joie", "haut", "rire") : F("normal", "doux", "sourire", [0, 0]), { ...QG, tete: [0.04, -0.06 * u, 0.05 * san] }));
      if (s === "pere" && horsGrille(T)) { // miniature 1 : elle se retourne vers nous, tasse levée ; lui, lumineux, juste derrière la vitre
        A.push(jadeF(T, 1, F("joie", "haut", "rire", [0, 0], ["joues"]), { p: [-1.44, 0, 1.2], ry: PI - 0.12, tete: [0.08, -0.16, 0.08], haut: [-0.78, 1.5, 0.5] })); break;
      }
      if (s === "pere") A.push(jadeF(T, k01(T, e.sante + 0.05, e.sante + 0.4) * 0.8, F("grand", "haut", "o"), { p: [-0.62, 0, 1.42], tete: [0.12, -0.02, 0], main: [0.45, 1.0, 0.7], q: { o: { etat: roule } } }));
      break;
    }
    case "pfiou": {
      const u = k01(T, e.fini - 0.1, e.fini + 0.25), c = F("grand", "haut", "o", [mel(0.4, 0, u), 0]);
      A.push(jadeF(T, 0.55 * (1 - u), c, { tete: [mel(0.5, 0.02, u), 0, 0], main: [0.42, 1.0, 0.72], q: { ouv: 1, o: { etat: roule } } }));
      A.push(passager(T, "journal", { p: [1.0, 0, 0.62], ry: -0.08, face: F("grand", "haut", "o", [mel(0.4, -0.1, u), 0]), extra: "journal", tete: [mel(0.45, 0, u), 0.02, 0], ouv: 1 }), ...rameA(T, {}, ["journal", "col1", "col2", "musicien", "bebe"]));
      break;
    }
    case "matins": {
      const c0 = e.c.matins; A.push(papaTable(T, add(G(TAB.mid), [-0.16, 0, 0]), 0.9, F("joie", "haut", "rire", [0, 0], ["joues"]), { ...QG, danse: 1, tete: [0.25 * Math.sin(T * 7.5), -0.05, 0.16 * Math.sin(T * 7.5 + 0.6)] }));
      A.push(jadeF(T, 0.5 + 0.4 * k01(T, c0 + 0.6, c0 + 0.9), F("joie", "haut", "rire"), { p: [-0.66, 0, 1.45], tete: [0.02, 0, 0.1 * Math.sin(T * 7.5)], q: { o: { etat: roule } } }));
      A.push(passager(T, "mamie", { p: [-1.55, 0, 0.8], ry: 0.25, tasse: k01(T, c0 + 0.9, c0 + 1.3), face: RAVI, de: { p: [-1.6, 0, -0.35], ry: 0.7, t0: c0 + 0.15, t1: c0 + 0.95, n: 3 } }), passager(T, "journal", { p: [1.32, 0, 0.85], ry: -0.25, tasse: k01(T, c0 + 1.3, c0 + 1.7), face: RAVI, de: { p: [1.5, 0, -0.5], ry: 0.5, t0: c0 + 0.45, t1: c0 + 1.3, n: 3 } }), passager(T, "etudiante", { p: [2.62, 0, 1.0], ry: -0.45, tasse: k01(T, c0 + 1.8, c0 + 2.2), face: RAVI, de: { p: [3.0, 0, -0.35], ry: 0.2, t0: c0 + 0.95, t1: c0 + 1.8, n: 3 } }));
      break;
    }
    case "duo": { const u = fen(T, e.c.duo + 0.2, e.c.duo + 0.55, e.c.cafe - 0.5, e.c.cafe - 0.18); A.push(jadeF(T, 0, u > 0.5 ? F("joie", "doux", "ferme") : F("normal", "doux", "sourire"), { boit: u, tete: [0, 0.02 + 0.06 * u, 0], main: [0.12, 0.85, 0.6], q: { o: { etat: roule } } }), ...rameA(T, {}, ["col1", "col2", "musicien"])); break; }
    case "cafe": { const u = fen(T, e.c.cafe + 0.1, e.c.cafe + 0.4, e.c.nappe - 0.4, e.c.nappe - 0.1); A.push(papaTable(T, TAB.mid, 0, u > 0.5 ? F("joie", "doux", "ferme") : F("normal", "doux", "sourire"), { boit: u, tete: [0.02, 0.05 * u, 0] })); break; }
    case "nappe": {
      const c = TAB.mid, p: V3 = [c[0] - 0.05, 0, c[2] + 1.12], ry = PI, u = k01(T, e.nappe, e.posee), y = 1.12 + 0.9 * (1 - u), z = c[2] + 0.62 - 0.15 * (1 - u); let po = tient(T, p, ry, ECH.papa, { torse: mel(-0.05, 0.3, u), tete: [0, mel(-0.1, 0.05, u), 0] }, 2);
      po = saisir(p, ry, ECH.papa, po, { g: [c[0] - 0.68, y, z], d: [c[0] + 0.6, y, z] }); A.push(papa(T, p, ry, po, u > 0.7 ? F("joie", "haut", "rire") : F("normal", "haut", "sourire"), {}));
      break;
    }
    case "moustache": {
      const b = 1 - k01(T, e.moust - 0.15, e.moust + 0.15), r = k01(T, e.moust + 0.45, e.moust + 0.6);
      A.push(papaTable(T, TAB.mid, 0, b > 0.5 ? F("joie", "doux", "ferme") : r > 0.5 ? F("joie", "haut", "ferme", [0, 0], ["joues"]) : F("grand", "haut", "ferme"), { boit: b, tete: [0.05 + 0.12 * Math.sin(T * 6) * r, 0.02, 0.12 * r], q: { tenu: (L, sq) => { if (b < 0.6) lait(L, sq.tete); } } }));
      break;
    }
    case "wagon": case "lundi": {
      if (s === "wagon") {
        const k = (i: number) => 0.15 + 0.85 * k01(T, e.tous + 0.09 * i - 0.25, e.tous + 0.09 * i + 0.15), h = 0.1 * sursaut(T, e.hourra, 9, 0.3);
        A.push(papaTable(T, G(TAB.wag), k(0), F("joie", "haut", "rire"), { ...QG, haut: [-0.86, 1.72 + 0.6 * h, 0.3] }), jadeF(T, k(0), F("joie", "haut", "rire"), { torse: 0.08 + h, tete: [0.05, -0.05, 0.05 * Math.sin(T * 5)], q: { ouv: 1.2, o: { etat: roule } } }));
        A.push(...rameB(T, (i) => k(i + 1), (i) => (i % 3 === 1 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : RAVI), Object.fromEntries(tous.map((n, i) => [n, { pose: { torse: 0.09 + h * (1 + 0.2 * i) }, roulis: 0.05 * Math.sin(T * 5 + i) }]))));
      } else {
        const b = (i: number) => 1 - k01(T, e.baisse + 0.05 + i * 0.12, e.baisse + 0.4 + i * 0.12), n0 = k01(T, e.rien, e.rien + 0.4), ch = Math.sin(T * 1.7) * n0;
        A.push(jadeF(T, b(6.6), b(6.6) < 0.5 ? F("bas", "triste", "triste") : n0 > 0.5 ? F("normal", "inquiet", "ferme", [0.2 * ch, 0]) : F("joie", "haut", "sourire"), { torse: 0.08, tete: [0.25 * ch, 0.02 + 0.22 * (1 - b(6.6)), 0], q: { o: { etat: roule } } }));
        A.push(...rameB(T, (i) => b(i), (i) => (b(i) < 0.5 ? TRISTE : n0 > 0.5 ? F("normal", "inquiet", "ferme", [0.3 * Math.sin(T * 1.3 + i), 0]) : DOUX), Object.fromEntries(tous.map((n, i) => [n, { pose: { torse: 0.06 }, tete: [0.3 * Math.sin(T * 1.3 + i) * n0 * b(i), mel(0, 0.32, 1 - b(i)), 0] as [number, number, number] }]))));
      }
      break;
    }
    case "front": {
      const u = k01(T, e.front, e.front + 0.35); A.push(jadeF(T, 0.05, u > 0.7 && T > e.front + 0.75 ? F("ferme", "triste", "triste", [0, 0], [], 1) : F("bas", "triste", "ferme", [0, 0.2], [], T > e.front + 0.4 ? 1 : 0), { p: [0, 0, mel(1.4, 1.52, u)], torse: 0.05 + 0.13 * u, tete: [0, 0.1 + 0.1 * u, 0.06 * u], main: mv([0.4, 0.5, 0.45], [0.5, 1.08, 0.6], u), q: { o: { etat: roule } } }));
      A.push(...rameB(T, () => 0, () => TRISTE, Object.fromEntries(tous.map((n) => [n, { tete: [0, 0.3, 0] as [number, number, number] }])), ["mamie", "journal", "bebe"]));
      break;
    }
    case "mercredi": {
      const w = T > e.secoue, L1 = w ? F("grand", "inquiet", "o") : TRISTE, ret = (i: number) => k01(T, e.secoue + 0.05 * i, e.secoue + 0.05 * i + 0.3); // chacun part vers l'avant avec un petit retard
      A.push(jadeF(T, 0, w ? F("grand", "haut", "o") : F("bas", "triste", "ferme"), { p: [-0.62, 0, 0.45], ry: 1.2, roulis: -0.17 * ret(1), torse: 0.12 * ret(1), main: mv([0.4, 0.4, 0.4], [0.75, 0.95, 0.5], ret(0)), tete: [mel(0.25, 0.05, ret(0)), mel(0.22, -0.05, ret(0)), 0.1 * ret(1)], q: { o: { etat: roule } } }));
      const p = (n: Nom, i: number, o: Partial<Pl> = {}): Partial<Pl> => ({ roulis: -0.2 * ret(i), face: L1, tete: [0.3 * ret(i), 0.1, 0.1 * ret(i)], ...o });
      A.push(...rameA(T, { journal: p("journal", 3, { p: [-5.62, 0, -1.66] }), etudiante: p("etudiante", 1, { p: [-1.75, 0, -0.22], ry: 0.95 }), livreur: p("livreur", 4, { p: [-3.35, 0, 0.75] }), musicien: p("musicien", 5, { p: [-7.75, 0, -1.66] }), col1: p("col1", 4), col2: p("col2", 6), bebe: { face: L1 } }, ["mamie"]));
      break;
    }
    case "arret": case "voix": {
      const u = s === "voix" ? k01(T, e.reconnait, e.reconnait + 0.25) : 0, lv = s === "voix" ? k01(T, e.c.voix + 0.12, e.c.voix + 0.45) : 0, sec = (i: number) => (s === "arret" ? (T < e.stop ? 1 : Math.exp(-(T - e.stop) / 0.32) * Math.cos((T - e.stop) * 8 - 0.35 * i)) : 0);
      A.push(jadeF(T, 0, s === "arret" ? F("grand", "inquiet", "ferme") : u > 0.5 ? F("grand", "haut", T > e.reconnait + 0.7 ? "sourire" : "o", [0, -0.3], [], 1) : F("normal", "inquiet", "ferme", [0, -0.3]), { p: s === "arret" ? [2.95, 0, 1.1] : [3.6, 0, 1.75], ry: 0, roulis: 0.13 * sec(0), tete: [0, mel(0.02, -0.34, lv) + 0.16 * u, 0.06 * u - 0.08 * sec(0)], main: s === "voix" ? mv([0.35, 0.45, 0.45], [0.12, 0.72, 0.45], u) : undefined, q: { o: { etat: roule } } }));
      const V = (n: Nom, i: number, p: V3, ry: number, o: Partial<Pl> = {}) => { const l = s === "voix" ? k01(T, e.c.voix + 0.15 + 0.13 * i, e.c.voix + 0.5 + 0.13 * i) : k01(T, e.ouvre + 0.1 * i, e.ouvre + 0.3 + 0.1 * i); return passager(T, n, { p, ry, tasse: n === "livreur" ? undefined : 0, roulis: 0.15 * sec(i), face: s === "arret" ? F("grand", l > 0.5 ? "haut" : "inquiet", l > 0.5 ? "o" : "ferme") : F("grand", "haut", l > 0.5 ? "o" : "ferme", [0, -0.3 * l]), tete: [s === "arret" ? 0.35 * Math.sin(T * 1.9 + i) * (1 - l) : 0, s === "arret" ? 0.05 : -0.3 * l, -0.08 * sec(i)], ...o }); };
      A.push(V("mamie", 1, s === "arret" ? [4.42, 0, 1.0] : [1.15, 0, 0.4], s === "arret" ? -0.4 : 0.3), V("journal", 2, s === "arret" ? [1.72, 0, 0.98] : [7.35, 0, 0.3], s === "arret" ? 0.3 : -0.4), V("etudiante", 3, s === "arret" ? [0.6, 0, 1.2] : [2.72, 0, -0.85], 0.3), V("livreur", 4, s === "arret" ? [6.15, 0, 1.2] : [6.0, 0, -0.45], s === "arret" ? -0.6 : -0.15), V("col1", 5, s === "arret" ? [-0.75, 0, 1.3] : [4.5, 0, -1.0], s === "arret" ? 0.7 : 0), V("musicien", 6, [8.75, 0, 0.9], -0.9, { extra: "guitare", tasse: undefined }));
      break;
    }
    case "reveil": {
      const vx = (x: number) => k01(T, e.reveil + (x + 11) / 17 - 0.05, e.reveil + (x + 11) / 17 + 0.25);
      A.push(jadeF(T, 0, vx(0) > 0.5 ? F("grand", "haut", "rire") : F("grand", "inquiet", "ferme"), { p: [0.3, 0, 3.9], ry: 0.1, tete: [0.5 * Math.sin(T * 1.6), -0.2 * vx(0), 0], q: { ouv: 1 } }));
      A.push(...tous.map((n, i) => { const q = QUAI_G[n], k = vx(q.p[0]), r = k01(T, e.reveil + (q.p[0] + 11) / 17 + 0.22 + 0.07 * i, e.reveil + (q.p[0] + 11) / 17 + 0.6 + 0.07 * i), libre = q.extra === undefined || q.extra === "cube"; return passager(T, n, { ...q, ry: q.ry - 0.25, face: k > 0.5 ? q.face : F("grand", "inquiet", "ferme"), tete: [0.35 * Math.sin(T * 1.5 + G0[n]), -0.24 * k, 0], mains: libre ? REAC(n, r) : undefined, tasse: libre && q.tasse !== undefined && G0[n] % 3 === 1 ? q.tasse : undefined, pose: { y: -0.05 * Math.abs(Math.sin(T * 6 + i)) * r } }); }));
      break;
    }
    case "lui": {
      const fan: Array<[Nom, V3, number]> = [["etudiante", [11.7, 0, 5.0], -1.25], ["mamie", [12.9, 0, 4.35], -1.4], ["livreur", [14.6, 0, 5.7], -1.4], ["journal", [14.3, 0, 3.15], -1.5], ["col1", [12.6, 0, 5.9], -1.2], ["musicien", [15.7, 0, 4.3], -1.5]];
      A.push(...fan.map(([n, p, ry], i) => { const r = k01(T, e.saute + 0.12 + 0.11 * i, e.saute + 0.45 + 0.11 * i); return passager(T, n, { p, ry, face: r > 0.4 ? RAVI : WAOU, mains: REAC(n, r), pose: { y: -0.05 * Math.abs(Math.sin(T * 7 + i)) * r } }); }));
      if (T >= e.saute) { A.push(...calin(d, T)); break; }
      const { m, q, o } = elan(d, T);
      A.push(jade(T, m.p, m.ry, m.pose, F("joie", "haut", "rire", [0, 0], [], 1), { ouv: 1.4 }));
      A.push(papa(T, q.p, q.ry, q.pose, o > 0.3 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("normal", "doux", "sourire"), { style: PAPA_COND, ouv: o > 0.3 ? 1.1 : 0 }));
      break;
    }
    case "cabine": case "rails": {
      const dd = s === "rails", j = k01(T, e.jour - 0.15, e.jour + 0.35), k = dd ? 1 : k01(T, e.c.cabine + 0.3, e.c.cabine + 0.9), p: V3 = [-0.72, 0, 0.35], ry = PI;
      let po: Pose = { ...assisSur(T, ASSISE(1.04), ECH.papa, 2), tete: dd ? [-0.55 * k01(T, e.jour + 0.5, e.jour + 0.85), 0, 0] : [-0.5 * fen(T, e.c.cabine + 0.45, e.c.cabine + 0.75, e.c.rails - 0.4, e.c.rails - 0.1), 0.02, 0] };
      po = saisir(p, ry, ECH.papa, po, { g: add(MANETTE(k), [0, 0.02, 0]), d: [-0.1, 1.32, PUPITRE_Z + 0.3] });
      A.push(papa(T, p, ry, po, F("normal", "doux", "sourire", [dd ? 0 : -0.2, 0], ["joues"]), { style: PAPA_COND, o: { posture: "assis" } }));
      const q: V3 = [0.8, 0, -0.35]; let pj = tient(T, q, ry, ECH.jade, { torse: 0.06, tete: dd ? [0.05, -0.12 * j, 0] : [0.45 * fen(T, e.c.cabine + 0.7, e.c.cabine + 1.0, e.c.rails - 0.4, e.c.rails - 0.1), 0, 0] }, 0);
      pj = dd && j > 0.3 ? bras(q, ry, ECH.jade, pj, { g: [0.5, 1.72, 0.25], d: [-0.5, 1.72, 0.25] }, k01(T, e.jour + 0.05, e.jour + 0.45)) : saisir(q, ry, ECH.jade, pj, { g: [0.62, 1.34, PUPITRE_Z + 0.28], d: [1.12, 1.34, PUPITRE_Z + 0.28] });
      A.push(jade(T, q, ry, pj, F("joie", "haut", "rire"), { style: { ...JADE, acc: ["sac"] }, ouv: 1 }));
      break;
    }
    case "bols": {
      const ry = PI, pp: V3 = [-1.84, 0, -0.5], pj: V3 = [-0.33, 0, -0.5], r = k01(T, e.la - 0.25, e.la + 0.45); let a: Pose = { ...assisSur(T, ASSISE(1), ECH.papa, 2), roulis: 0.02 * r, tete: [-0.05, 0.1, -0.05 + 0.17 * r] }, b: Pose = { ...assisSur(T, ASSISE(1), ECH.jade, 0), roulis: -0.1 * r, tete: [0, 0.08, -0.08 - 0.2 * r] };
      a = bras(pp, ry, ECH.papa, saisir(pp, ry, ECH.papa, a, { g: [-1.76, 1.28, -1.12] }), { d: [-0.42, 0.42, 0.42] }); b = saisir(pj, ry, ECH.jade, b, { d: [-0.2, 1.24, -1.05], g: [-0.6, 1.27, -1.06] });
      A.push(papa(T, pp, ry, a, F("normal", "doux", "sourire"), { style: PAPA_MAISON, o: { posture: "assis" } }), jade(T, pj, ry, b, F("normal", "doux", "sourire"), { style: JADE_PULL, o: { posture: "assis" } }));
      break;
    }
    case "question": { // au bout de la table : la chaise vide, Jade nous tend un bol ; papa et les autres se tournent vers nous, tasse levée, l'un après l'autre
      const k = k01(T, e.tend, e.tend + 0.55), p: V3 = [8.78, 0, 7.1], ry = PI / 2 + 0.12; let po = tient(T, p, ry, ECH.jade, { torse: 0.04 + 0.12 * k, tete: [0.02, 0.02, 0.06 * Math.sin(T * 1.6)] }, 0);
      po = bras(p, ry, ECH.jade, po, { g: mv([0.22, 0.42, 0.56], [0.22, 0.66, 0.84], k), d: mv([-0.22, 0.42, 0.56], [-0.14, 0.66, 0.84], k) });
      A.push(jade(T, p, ry, po, F(k > 0.5 ? "joie" : "normal", "haut", "sourire", [0, 0]), { ouv: dit(d, T, 12, 0, 10), o: {}, tenu: (L, sq) => { const a = main(sq, "g"), b = main(sq, "d"), m = mv(a, b, 0.5); bol(L, tr(null, [m[0] + 0.2, m[1] - 0.12, m[2]], [0, ry, 0], 0.95), { c: "#F0614A", plein: "#6A3A20" }); } }));
      const z = BANQ.z, H = ASSISE(), lv = (i: number) => k01(T, e.tend + 0.25 + 0.16 * i, e.tend + 0.65 + 0.16 * i), tourn = 0.42, q: V3 = [SEATS[5], 0, z - 1.5];
      const po0 = { ...assisSur(T, ASSISE(ECH.papa), ECH.papa, 2), tete: [0.62 + 0.05 * Math.sin(T * 1.3), -0.04, 0.05] as [number, number, number] }, pp = bras(q, tourn, ECH.papa, po0, { d: mv([-0.4, 0.62, 0.62], [-0.3, 1.5, 0.75], lv(0)), g: [0.4, 0.5, 0.6] });
      A.push(papa(T, q, tourn, pp, F("joie", "haut", lv(0) > 0.5 ? "rire" : "sourire", [0, 0], ["joues"]), { style: PAPA_COND, o: { posture: "assis" }, tenu: (L, sq) => dansMain(L, sq, "d", ECH.papa, tourn, (l, M) => bol(l, M, { ebreche: true }), { av: 0.24, dy: -0.1 }) }));
      const S = (n: Nom, x: number, c: 1 | -1, i: number) => A.push(passager(T, n, { p: [x, 0, z + c * 1.5], ry: c > 0 ? PI - tourn : tourn, assis: H, tasse: 0.25 + 0.75 * lv(i), face: RAVI, tete: [-c * 0.6 + 0.06 * Math.sin(T * 1.5 + i), 0, 0] }));
      S("mamie", SEATS[4], -1, 1); S("etudiante", SEATS[3], -1, 2); S("journal", SEATS[4], 1, 2); S("livreur", SEATS[5], 1, 1);
      const D = (n: Nom, x: number, zz: number, i: number) => A.push(passager(T, n, { p: [x, 0, zz], ry: PI / 2 - 0.1, tasse: 0.2 + 0.8 * lv(i), face: RAVI, roulis: 0.05 * Math.sin(T * 2.4 + i) }));
      D("musicien", 4.9, 3.6, 3); D("col1", 1.9, 3.5, 4); D("col2", 0.2, 3.7, 5);
      break;
    }
    default: break;
  }
  return A;
}
/** Moustache de lait. */
function lait(L: ListeO, H: M4): void { for (const s of [-1, 1]) { sp(L, [s * 0.12, 0.225, 0.42], [0.27, 0.12, 0.09], "#FFFDF4", "lisse", [0, 0, -s * 0.22], H); sp(L, [s * 0.25, 0.19, 0.41], [0.14, 0.08, 0.07], "#FFFDF4", "lisse", [0, 0, -s * 0.5], H); } sp(L, [0.1, 0.14, 0.425], [0.07, 0.1, 0.05], "#FFFDF4", "lisse", undefined, H); }
/** Elle a sauté dans ses bras : il tourne sur place, elle décolle. */
/** Juste avant l'étreinte : elle court bras tendus, il ouvre les siens. */
function elan(d: Donnees, T: number) {
  const e = E(d), j = trajet([[5.7, 3.98], [PAPA_Q[0] - 1.35, 3.95]], e.court - 0.25, 3.7, { ry0: PI / 2, ryFin: PI / 2, arrivee: 0.12 }), m = suit(j, T, ECH.jade, () => 0, { amp: 1.35 }), pr = k01(T, e.saute - 0.4, e.saute);
  const q = suit(trajet([[CAB_X, 1.4], [CAB_X - 0.05, 2.95], [PAPA_Q[0], PAPA_Q[2]]], e.porteC + 0.2, 3.5, { ry0: 0, ryFin: -PI / 2, arrivee: 0.2 }), T, ECH.papa), o = k01(T, e.porteC + 0.9, e.porteC + 1.25);
  return { o, m: { p: m.p, ry: m.ry, pose: bras(m.p, m.ry, ECH.jade, m.pose, { g: [0.6, 1.0, 0.72], d: [-0.6, 1.0, 0.72] }, pr) },
    q: { p: q.p, ry: q.ry, pose: bras(q.p, q.ry, ECH.papa, { ...q.pose, tete: [mel(-0.7, 0, k01(T, e.porteC + 0.5, e.porteC + 0.95)), 0.05, 0] }, { g: mv([0.3, 0.6, 0.6], [0.95, 0.72, 0.5], o), d: mv([-0.3, 0.6, 0.6], [-0.95, 0.72, 0.5], o) }, 1) } };
}
function calin(d: Donnees, T: number): ActeurM[] { // il la soulève à bout de bras, fait un tour complet, et la garde sur son bras : les DEUX visages vers nous
  const e = E(d), u = T - e.saute, k = k01(T, e.saute, e.saute + 0.32), f = k01(T, e.saute + 0.82, e.saute + 1.4), a = -PI / 2 + (2 * PI + 0.1) * lisse(borne((u - 0.1) / 1.32)), ech = ECH.papa, p = PAPA_Q, h = mel(mel(0.35, 1.08, k), 0.92, f) + 0.2 * Math.sin(PI * f) + 0.03 * Math.sin(T * 5);
  const L3 = (x: number, y: number, z: number): V3 => loc(p, a, ech, [x, y, z]); let po = tient(T, p, a, ech, { torse: mel(-0.12, 0, f), roulis: 0.05 * f, tete: [mel(0, 0.12, f), mel(-0.22, -0.02, f), -0.1 * f] }, 2);
  const q = L3(mel(0.05, 0.94, f), 0, mel(mel(1.0, 0.8, k), 0.46, f)), pj: V3 = [q[0], h, q[2]], rj = a + PI * (1 - f) - 0.22 * f, v = 0.35 + 0.25 * Math.sin(u * 5);
  po = saisir(p, a, ech, po, { g: add(mv(L3(0.42, 1.36, 0.78), L3(1.02, 1.08, 0.66), f), [0, -0.42 * Math.sin(PI * f), 0]), d: mv(L3(-0.32, 1.36, 0.78), L3(0.38, 1.2, 0.6), f) });
  let pg: Pose = { y: 0, torse: 0.04, tete: [0.1 * f, mel(0.12, -0.02, f), 0.08 * f], bg: [-1.6, 0, -0.4], bd: [-1.6, 0, -0.4], jg: [mel(0.35, -0.5, f) + 0.15 * v, 0.08, 0.7 + v], jd: [mel(0.25, -0.4, f), 0.08, 0.5 + 0.8 * v] };
  pg = saisir(pj, rj, ECH.jade, pg, { d: mv(L3(0.46, 1.74, 0.24), L3(0.42, 1.72, -0.34), f), g: mv(L3(-0.46, 1.74, 0.24), L3(1.62, 2.72 + 0.1 * Math.sin(T * 9), 0.3), f) });
  // les huit premières images : on glisse de l'élan à l'étreinte, sans saut de pose
  const w = k01(T, e.saute - 0.03, e.saute + 0.24); let pp: V3 = p, ap = a, pf: V3 = pj, af = rj;
  if (w < 1) { const { m, q: q0 } = elan(d, e.saute); pp = mv(q0.p, p, w); ap = mel(q0.ry, a, w); po = melPose(q0.pose, po, w); pf = mv(m.p, pj, w); af = mel(m.ry, rj, w); pg = melPose(m.pose, pg, w); }
  return [papa(T, pp, ap, po, F("joie", "haut", "rire", [0, 0], ["joues"], 1), { style: PAPA_COND, o: { etat: { glisse: true, touche: ["jade"] } } }), jade(T, pf, af, pg, F("joie", "haut", "rire", [0, 0], ["joues"], 1), { ouv: 1.1, o: { etat: { enLair: true, touche: ["papa"] } } })];
}
/** Repère de la grande clé de papa : tête sur l'écrou du rail (−1,25 ; 0,2), manche qui descend vers nous. */
export function cleM(c: number): M4 { return tr(null, [1.25, 0.2, 1.05], [0, 0, 0.62 - 0.42 * c]); }
export const sqDe = (d: Donnees, T: number, id: string): SqP | undefined => gens(d, T).find((a) => a.id === id)?.sq as SqP | undefined;
void jambeVers; void regarde; void respire; void al; void base; void livre;
