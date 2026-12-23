/**
 * « Cabine » — qui est là, à chaque plan. PUR : tout est fonction de T.
 * Léo : bonnet VERT, parka bleue. Enzo : bonnet JAUNE, parka orange. Même visage, même taille, MÊMES baskets rouges à lacets jaunes.
 */
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import type { Donnees } from "../atelier/temps";
import { dit } from "../atelier/temps";
import { assisSur, bond, mainDe, mixP, plante, regarde, respire, saisir, suit, trajet, type squelette } from "../physique/mouvement";
import { CACHE, E, EJ, EM, EP, H, H_BANDE, L_BANDE, MONNAIE, PH, SIEGE, ecart, photoY } from "./histoire";
import { feuilleObjet, valise } from "./lieux";
import { passant, type Passant } from "./passants";
import { BANDES, COUL, texDeux, texDos, texPhoto, type Bande } from "./toile";

type Sq = ReturnType<typeof squelette>;
type O = Partial<ActeurM> & { rx?: number; /** bonnet de travers : [tangage, roulis, glisse en x] */ bonnet?: V3; non?: boolean };
const JUM: Style = { peau: COUL.peau, poil: COUL.poil, coupe: "chauve", iris: COUL.iris, tenue: "veste", mhaut: "tissu", haut: COUL.leoParka, c2: COUL.creme, bas: COUL.jean, mbas: "tissu", pied: COUL.basket, semelle: "#FFFFFF" };
const PAPA: Style = { peau: COUL.papaPeau, poil: COUL.papaPoil, coupe: "court", iris: "#5A4030", tenue: "manteau", mhaut: "tissu", haut: COUL.papaHaut, c2: "#3A5240", c3: COUL.papaEcharpe, bas: "#3A3E4C", pied: "#4A3222", acc: ["echarpe"] };
const MAMAN: Style = { peau: COUL.mamanPeau, poil: COUL.mamanPoil, coupe: "long", iris: "#4A6A8A", tenue: "manteau", mhaut: "tissu", haut: COUL.mamanHaut, c2: "#9E1C2C", bas: "#33364A", pied: "#3A2A2A" };
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);

/** Lacets JAUNES, boucles et bout blanc : la signature commune des deux frères. */
function lacets(L: ListeO, sq: Sq): void {
  for (const p of [sq.piedG, sq.piedD]) {
    for (let i = 0; i < 3; i++) bx(L, [0, 0.04 - i * 0.012, 0.075 + i * 0.08], [0.3, 0.042, 0.048], COUL.lacet, "mat", [0.1, i % 2 ? 0.14 : -0.14, 0], p, undefined, false);
    for (const s of [-1, 1]) { sp(L, [s * 0.1, 0.075, 0.03], [0.17, 0.05, 0.1], COUL.lacet, "mat", [0, s * 0.5, s * 0.25], p); bx(L, [s * 0.11, 0.02, 0.17], [0.035, 0.03, 0.16], COUL.lacet, "mat", [0.2, s * 0.6, 0], p, undefined, false); }
    bx(L, [0, -0.078, 0.36], [0.4, 0.06, 0.12], "#FFFFFF", "lisse", undefined, p, undefined, false);
    for (const s of [-1, 1]) bx(L, [s * 0.222, -0.03, 0.02], [0.012, 0.05, 0.3], "#FFFFFF", "lisse", [0.25, 0, 0], p, undefined, false);
  }
}
function bonnet(L: ListeO, sq: Sq, c: string, b: V3 = [0, 0, 0]): void {
  const M = tr(sq.tete, [b[2], 0.72, 0], [b[0], 0, b[1]]);
  // cheveux : nuque, tempes, et une frange courte SOUS le revers, 0,06 en retrait de lui (jamais dans la même épaisseur)
  const h = (p: V3, s: V3, k: string, r?: V3): void => bx(L, p, s, k, "mat", r, sq.tete, undefined, false);
  h([0, 0.6, -0.412], [0.84, 0.44, 0.05], COUL.poil); for (const s of [-1, 1]) h([s * 0.41, 0.66, -0.12], [0.04, 0.3, 0.56], COUL.poil);
  for (let i = 0; i < 5; i++) h([-0.3 + i * 0.15, 0.735 + 0.014 * alea(i * 5), 0.41], [0.162, 0.21, 0.05], ["#6E3F20", "#7C4826"][i % 2], [0, 0, 0.08 * (alea(i * 7) - 0.5)]);
  bx(L, [0, 0.25, -0.02], [0.96, 0.34, 0.96], c, "laine", undefined, M, undefined, false);
  bx(L, [0, 0.4, -0.02], [0.8, 0.18, 0.8], c, "laine", undefined, M, undefined, false);
  bx(L, [0, 0.085, -0.005], [1.03, 0.18, 1.05], COUL.creme, "laine", undefined, M, undefined, false);
  sp(L, [0, 0.59, -0.02], [0.33, 0.31, 0.33], COUL.creme, "laine", undefined, M);
}
function jumeau(q: "leo" | "enzo", p: V3, ry: number, pose: Pose, face: Face, T: number, o: O = {}): ActeurM {
  const { bonnet: b, non, plus, ...r } = o, st: Style = { ...JUM, haut: q === "leo" ? COUL.leoParka : COUL.enzoParka };
  return acteur(q, p, ry, EJ, pose, st, cligne(face, T, q === "leo" ? 0.1 : 0.55, non), { ...r, plus: (L, sq, t) => { lacets(L, sq); bonnet(L, sq, q === "leo" ? COUL.leoBonnet : COUL.enzoBonnet, b); plus?.(L, sq, t); } });
}
const leo = (p: V3, ry: number, pose: Pose, f: Face, T: number, o?: O) => jumeau("leo", p, ry, pose, f, T, o);
const enzo = (p: V3, ry: number, pose: Pose, f: Face, T: number, o?: O) => jumeau("enzo", p, ry, pose, f, T, o);
/** Barbe pleine de papa. */
const barbe = (L: ListeO, sq: Sq): void => {
  const c = COUL.papaPoil, B = (p: V3, s: V3, r?: V3) => bx(L, p, s, c, "laine", r, sq.tete, undefined, false);
  B([0, 0.03, 0.34], [0.8, 0.16, 0.24]); for (const s of [-1, 1]) B([s * 0.385, 0.2, 0.2], [0.09, 0.42, 0.44]); for (const s of [-1, 1]) B([s * 0.12, 0.245, 0.425], [0.24, 0.07, 0.06], [0, 0, -s * 0.18]);
};
const papa = (p: V3, ry: number, pose: Pose, f: Face, T: number, o: O = {}): ActeurM => { const { plus, non, ...r } = o; return acteur("papa", p, ry, EP, pose, PAPA, cligne(f, T, 0.3, non), { ...r, plus: (L, sq, t) => { barbe(L, sq); plus?.(L, sq, t); } }); };
const maman = (p: V3, ry: number, pose: Pose, f: Face, T: number, o: O = {}): ActeurM => { const { plus, non, ...r } = o; return acteur("maman", p, ry, EM, pose, MAMAN, cligne(f, T, 0.7, non), { ...r, plus: (L, sq, t) => {
  // petit sac en bandoulière, col clair
  bx(L, [0, 0.97, 0.02], [0.56, 0.12, 0.56], COUL.mamanCol, "laine", undefined, sq.torse, undefined, false);
  bx(L, [0.0, 0.5, 0.275], [0.07, 1.18, 0.02], "#6A3E26", "cuir", [0, 0, 0.72], sq.torse, undefined, false); bx(L, [0.56, 0.02, 0.06], [0.16, 0.36, 0.46], "#8A5230", "cuir", undefined, sq.torse, undefined, false);
  plus?.(L, sq, t);
} }); };

// ------------------------------------------------------------------ Poses
const assis = (T: number, g: number, o: Partial<Pose> = {}): Pose => ({ ...assisSur(T, SIEGE, EJ, g), ...o });
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), y: -0.012, ...o }, T, g, fort));
/** Point du repère d'un personnage (pieds + lacet), en unités du monde. */
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const S0: V3 = [0, 0, 0];
/** Jambes ballantes qui battent. */
const ballants = (T: number, g: number, a = 0.3): Partial<Pose> => ({ jg: [-1.5, 0.05, 1.2 + a * Math.sin(T * 5.2 + g)], jd: [-1.5, 0.05, 1.2 + a * Math.sin(T * 5.2 + g + 2.4)], pg: undefined, pd: undefined });

// ------------------------------------------------------------------ La bande de photos (objet)
/** `M` : milieu du bord haut, face imprimée vers +z local. `n` : photos déjà sorties (de bas en haut) si elle sort de la fente. */
export function bande(L: ListeO, M: M4, k: Bande): void {
  bx(L, [0, -H_BANDE / 2, -0.006], [L_BANDE, H_BANDE, 0.011], "#FBF8F0", "papier", undefined, M, undefined, false);
  pq(L, [0, -H_BANDE / 2, -0.0135], [L_BANDE, H_BANDE], texDos(), { M, r: [0, PI, 0], rug: 0.7 });
  BANDES[k].forEach((p, i) => pq(L, [0, photoY(i), 0.0016], [PH, PH], texPhoto(p), { M, rug: 0.9 }));
}
export type Tenue = { M: M4; e: number; k: Bande; mains: { g?: V3; d?: V3 } };
const surBande = (M: M4, x: number, y: number, z: number): V3 => pt(M, [x, y, z]);
/** La bande dans la main de Léo : à côté de son visage, face imprimée tournée vers nous (`f` 0 = dos blanc, 1 = photos). */
export function tenueVisage(T: number, f: number, k: Bande, e = 0.74, y = 2.3): Tenue {
  const M = tr(null, [0.62 + 0.004 * Math.sin(T * 1.9), y + 0.006 * Math.sin(T * 2.3), 0.62], [-0.04, PI * (1 - lisse(f)) - 0.12, -0.05], e);
  return { M, e, k, mains: { g: surBande(M, 0.02, -H_BANDE - 0.13, -0.02) } };
}
/** La bande tenue devant lui, photos vers son visage. `h` : hauteur du bord haut. */
export function tenueLecture(T: number, h: number, k: Bande, pen = 0.42, z = 0.84, e = 0.66): Tenue {
  const M = tr(null, [0.02, h + 0.006 * Math.sin(T * 2.1), z], [0, PI, 0]).multiply(tr(null, [0, 0, 0], [pen, 0, 0.03], e));
  return { M, e, k, mains: { g: surBande(M, -L_BANDE / 2 - 0.03, -H_BANDE + 0.12, -0.03), d: surBande(M, L_BANDE / 2 + 0.03, -H_BANDE + 0.12, -0.03) } };
}
const tient = (q: Tenue) => (L: ListeO): void => bande(L, q.M, q.k);

/** Pièce de deux euros : couronne argentée, cœur doré. Face vers +y local. */
export function piece(L: ListeO, M: M4): void {
  cy(L, [0, 0, 0], [0.25, 0.034, 0.25], "#C6CCD6", "metal", undefined, M, undefined, false); cy(L, [0, 0.002, 0], [0.17, 0.038, 0.17], "#E8B838", "metal", undefined, M, undefined, false);
  pq(L, [0, 0.0235, 0], [0.15, 0.15], texDeux(), { M, r: [-PI / 2, 0, 0], rug: 0.5, alpha: true });
}
export function pieceA(d: Donnees, T: number): M4 | null {
  const e = E(d), pl = H.seg(d, T);
  if (pl === "euros") { const k = k01(T, e.piece, e.piece + 0.32); return k > 0.96 ? null : tr(null, [MONNAIE[0], mel(MONNAIE[1] + 0.2, MONNAIE[1] - 0.16, k * k) + 0.004 * Math.sin(T * 19) * (1 - k), MONNAIE[2]], [PI / 2, 0, 0.06 * Math.sin(T * 9) * (1 - k)], 1.15); }
  return null;
}

// ------------------------------------------------------------------ Duo sur le tabouret
type Duo = { fl?: Face; fe?: Face; tl?: V3; te?: V3; ol?: O; oe?: O; ry?: number; x?: number; serre?: number; g?: number; bat?: number; xe?: number };
/** Une fesse chacun : côte à côte, bras croisés dans le dos l'un de l'autre. `ryT` : tout le duo tourne (0 = vers la vitre). */
function duo(T: number, o: Duo): ActeurM[] {
  const x = o.x ?? 0.49, R = o.ry ?? 0, xe = o.xe ?? x, rl = R + 0.1, re = R - 0.1;
  const pl = loc(S0, R, [-x, 0, 0]), pe = loc(S0, R, [xe, 0, 0]), g = o.g ?? 0, s = o.serre ?? 1;
  const vie = (q: number): Partial<Pose> => ({ ...(o.bat ? ballants(T, q, o.bat) : {}), roulis: 0 });
  const po = saisir(pl, rl, EJ, assis(T, g, { ...vie(0), tete: o.tl ?? [0.1, 0, 0] }), { g: loc(S0, R, [-x + 0.13, 0.84, 0.36]) }, 1);
  const pz = saisir(pe, re, EJ, assis(T, g + 2, { ...vie(1.3), tete: o.te ?? [-0.1, 0, 0] }), { d: loc(S0, R, [mel(xe - 0.62, -x - 0.2, s), mel(1.0, 1.42, s), mel(0.3, -0.42, s)]) }, 1);
  return [
    leo(pl, rl, po, o.fl ?? F("normal", "doux", "sourire", [0, 0], ["joues"]), T, { posture: "assis", ...o.ol, etat: { touche: ["enzo"], saisit: ["tabouret"], ...o.ol?.etat } }),
    enzo(pe, re, pz, o.fe ?? F("normal", "doux", "sourire", [0, 0], ["joues"]), T, { posture: "assis", ...o.oe, etat: { touche: ["leo"], saisit: ["tabouret"], ...o.oe?.etat } }),
  ];
}
/** Le câlin, assis : ils se jettent dans les bras l'un de l'autre (`k` 0..1), bonnets de travers. */
function calin(T: number, k: number, fl: Face, fe: Face, recul = 0): ActeurM[] {
  const x = mel(0.5, 0.57, k) + 0.02 * recul + 0.06 * Math.sin(PI * k ** 0.8) * (1 - recul), s = 0.03 * Math.sin(T * 3), rl = mel(0.2, 0.82, k), re = mel(-0.2, -0.82, k), zz = mel(0.13, 0.17, k01(k, 0, 0.45)), pl: V3 = [-x, 0, zz], pe: V3 = [x, 0, -zz];
  let po = assis(T, 0, { torse: 0.04 + 0.1 * k, tete: [mel(0.5, -0.42, k), 0.05, 0.1 * k + s] }), pz = assis(T, 2, { torse: 0.04 + 0.1 * k, tete: [mel(-0.4, 0.42, k), 0.02, -0.1 * k + s] });
  po = saisir(pl, rl, EJ, po, { g: [0.5, 1.56, -0.34], d: [0.36, 1.1, 0.52] }, k); pz = saisir(pe, re, EJ, pz, { d: [-0.5, 1.06, -0.36], g: [-0.36, 1.4, 0.54] }, k);
  if (recul > 0) { po = { ...po, torse: mel(po.torse ?? 0, -0.12, recul), roulis: 0.14 * recul, tete: [mel(po.tete![0], -0.3, recul), -0.12 * recul, 0.05], bd: mixM(po.bd, [-2.2, -0.1, -1.5], recul) }; pz = { ...pz, torse: mel(pz.torse ?? 0, -0.12, recul), roulis: -0.14 * recul, tete: [mel(pz.tete![0], 0.3, recul), -0.12 * recul, -0.05], bg: mixM(pz.bg, [-2.15, -0.1, -1.5], recul) }; }
  return [leo(pl, rl, po, fl, T, { posture: "assis", bonnet: [0.05 * k, 0.16 * k, -0.05 * k], etat: { touche: ["enzo"], saisit: ["tabouret"] } }), enzo(pe, re, pz, fe, T, { posture: "assis", bonnet: [0.04 * k, -0.18 * k, 0.05 * k], etat: { touche: ["leo"], saisit: ["tabouret"] } })];
}
const RIT = (q = 0): Face => F(q ? "plisse" : "joie", "haut", "rire", [0, 0], ["joues"]);
const bou = (T: number, g: number): 0 | 1 | 2 => ([1, 2, 1, 2, 2, 1] as const)[Math.floor(T * 7 + g) % 6];

// ------------------------------------------------------------------ Les voyageurs (flous, au fond)
const VOY: Array<{ st: Style; ech: number; v: string }> = [
  { st: { peau: "#8A5A3C", poil: "#1E1A1C", coupe: "tresses", tenue: "manteau", haut: "#D89A2E", bas: "#2E3446", pied: "#4A3222", c2: "#B87A1E", c3: "#F2EAD8" }, ech: 0.98, v: "#7A4A8A" },
  { st: { peau: "#EDC29E", poil: "#C8C2B6", coupe: "tonsure", tenue: "manteau", haut: "#5A6478", bas: "#3A3A44", pied: "#2A2426", c2: "#454E60", c3: "#8A3A3A", acc: ["chapeau"] }, ech: 1.02, v: "#6A4A32" },
  { st: { peau: "#C68E66", poil: "#2A1E1A", coupe: "carre", tenue: "pull", haut: "#4C8A8A", c3: "#F2E2CC", bas: "#4A3A5A", pied: "#E8E4DA" }, ech: 0.94, v: "#D8843A" },
  { st: { peau: "#F2CBA8", poil: "#D8A050", coupe: "queue", tenue: "veste", mhaut: "tissu", haut: "#A85A9A", c2: "#F2E2F0", bas: "#33405A", pied: "#F2EEE6" }, ech: 0.92, v: "#3A6AA8" },
  { st: { peau: "#5E3C2A", poil: "#16121A", coupe: "chauve", tenue: "costume", haut: "#2E3A5A", bas: "#2E3A5A", pied: "#1E1A1A", c3: "#C8303C", acc: ["cravate"] }, ech: 1.04, v: "#22262E" },
];
/** Voyageur i qui traverse le hall sur le trajet donné, valise à la main. */
function voyageur(i: number, pts: Array<[number, number]>, t0: number, v: number, T: number, o: O = {}): ActeurM {
  const q = VOY[i % VOY.length], m = suit(trajet(pts, t0, v), T, q.ech, undefined, { g: i, haut: { bd: [0.32, 0.12, -0.1] } });
  return acteur(`voyageur${i}`, m.p, m.ry, q.ech, m.pose, q.st, F("normal", "doux", "doux"), { figurant: true, ...o, plus: (L, sq) => { const h = pt(mainDe(sq, "d"), [0, 0, 0]), b = loc(m.p, m.ry, [-0.86, 0, -0.95]); valise(L, tr(null, b, [0, m.ry, 0]), q.v); const a: V3 = [b[0], 1.2, b[2]]; bx(L, [(a[0] + h[0]) / 2, (a[1] + h[1]) / 2, (a[2] + h[2]) / 2], [0.05, Math.hypot(a[0] - h[0], a[1] - h[1], a[2] - h[2]), 0.05], "#8C96A2", "metal", [Math.atan2(Math.hypot(h[0] - a[0], h[2] - a[2]), h[1] - a[1]), Math.atan2(h[0] - a[0], h[2] - a[2]), 0], null, undefined, false); } });
}
const foule = (T: number, c: number): ActeurM[] => [
  voyageur(0, [[-17, -7.6], [6, -7.4]], c - 5, 1.7, T), voyageur(1, [[5, 7.4], [-18, 7.8]], c - 4.2, 1.5, T), voyageur(2, [[-18, 3.9], [-7.5, 4.2], [4.6, 7.0]], c - 1.5, 1.8, T), voyageur(4, [[-14.5, -9.4], [-15, 8]], c - 2.5, 1.9, T),
];

// ------------------------------------------------------------------ Les plans
/** Photos figées de Enzo à la feuille : numéro de la syllabe en cours, et instant figé. */
export const SYL = ["RE", "TOUR", "NE", "TOI"] as const;
export const nSyl = (d: Donnees, T: number): number => { const s = E(d).syl; let n = 0; for (let i = 0; i < 4; i++) if (T >= s[i]) n = i; return n; };
export const nFlash = (d: Donnees, T: number): number => { const s = E(d).quatre; let n = 0; for (let i = 0; i < 4; i++) if (T >= s[i] - 0.34) n = i; return n; };
/** Feuille tenue par Enzo sur la photo n. */
export const feuilleSyl = (n: number): { M: M4; l: number } => ({ M: tr(null, [[0.74, 1.44, -0.4], [0.62, 1.43, -0.24], [0.56, 1.44, -0.08], [0.56, 1.44, 0.08]][n] as V3, [-0.06, [-0.08, 0.06, -0.05, 0.03][n], [0.05, -0.06, 0.04, -0.03][n]]), l: 0.84 });
/** Léo entre dans la gare, son petit gâteau à la main. */
export const marcheAnniv = (d: Donnees, T: number) => suit(trajet([[-10.6, 0.3], [-5.2, 0.0]], E(d).c("anniv") - 0.35, 1.85), T, EJ, undefined, { haut: { bd: [-0.72, -0.12, -1.25] }, g: 1 });
export const PARENTS: [V3, V3] = [[-6.1, 0, 1.75], [-6.1, 0, -1.75]];

export function acteurs(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), coupe = (t0: number) => Math.abs(T - t0) < 0.05;
  switch (pl) {
    case "fente": case "deux": {
      const f = F("grand", "haut", "o", [-0.6, 0.2]);
      // image 0 : il est déjà en train de sursauter (les mains montent, le buste recule), puis il se penche vers la bande
      const u = 1 - (1 - borne((T + 0.12) / 0.55)) ** 2.4, v = k01(T, 0.55, 1.15), h = 0.03 * Math.sin(T * 19);
      return [leo(S0, -0.06, assis(T, 0, { torse: mel(0.24, -0.1, u) + 0.24 * v, tete: [mel(0.1, -0.2, u) - 0.04 * v, mel(0.2, -0.02, u) + 0.05 * v, 0.05 + h * 0.5], bg: [mel(-0.6, -1.0, u) + 0.12 * v, 0.2, mel(-0.9, -1.75, u) + h], bd: [mel(-0.6, -1.05, u) + 0.12 * v, -0.2, mel(-0.9, -1.7, u) - h] }), f, T, { posture: "assis", non: true, etat: { saisit: ["tabouret"] } })];
    }
    case "jure": {
      const f = k01(T, e.montre, e.montre + 0.32), q = tenueVisage(T, f, "deux"), voit = T > e.approche;
      const ps = saisir(S0, 0, EJ, assis(T, 0, { torse: 0.12, tete: [voit ? 0.22 : 0.02, 0.04, -0.06] }), q.mains);
      return [leo(S0, 0, ps, F("grand", "inquiet", voit ? "pince" : "force", voit ? [0.7, 0.2] : [0, 0], ["sueur"]), T, { posture: "assis", non: true, plus: tient(q), etat: { saisit: ["tabouret"] } })];
    }
    case "enzo": {
      const s = k01(T, c + 0.95, c + 1.2) * (1 - 0), pen = 0.14 * fen(T, c + 0.55, c + 0.75, c + 1.1, c + 1.3), y = 0.02 * Math.abs(Math.sin(T * 6));
      const a: V3 = [-4.4, 0, -0.73], b: V3 = [-4.4, 0, 0.73], r = -PI / 2;
      const pa = deb(a, r, EJ, T, 0, { tete: [0, 0, pen + y], bg: [0.05, 0.12, -0.25], bd: [0.05, 0.12, -0.25] }), pb = deb(b, r, EJ, T, 0, { tete: [0, 0, pen + y], bg: [0.05, 0.12, -0.25], bd: [0.05, 0.12, -0.25] });
      // devant nous, sa main gauche (+x local) est du côté −… : il lève la main du dehors
      const main = add(b, [-0.12, 2.12 + 0.02 * Math.sin(T * 9), 0.72 + 0.1 * Math.sin(T * 13)]);
      return [leo(a, r, pa, F("normal", "doux", "sourire", [0, 0], ["joues"]), T, { non: true, etat: { touche: ["enzo"] } }), enzo(b, r, saisir(b, r, EJ, pb, { g: main }, s), s > 0.5 ? F("normal", "haut", "rire", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [0, 0], ["joues"]), T, { non: true, ouv: s > 0.5 ? 1 : 0, etat: { touche: ["leo"] } }), ...foule(T, c)];
    }
    case "bornes": {
      const p: V3 = [-0.78, 0, 0.1], pe: V3 = [0.75, 0, -13.1], g = Math.sin(T * 8.5);
      const ps = saisir(p, 0.36, EJ, deb(p, 0.36, EJ, T, 0, { tete: [0.12, 0.08, -0.08] }), { g: loc(p, 0.36, [0.66, 1.42 + 0.03 * g, 0.42]) }, k01(T, c + 0.1, c + 0.5) * (1 - k01(T, e.panneau, e.panneau + 0.5)));
      return [leo(p, 0.36, ps, F("normal", "triste", "ferme", [T > e.panneau ? 0.1 : 0.8, T > e.panneau ? 0.2 : 0]), T, { non: true }),
        enzo(pe, 0.05, saisir(pe, 0.05, EJ, deb(pe, 0.05, EJ, T, 1), { g: add(pe, [0.55 + 0.18 * g, 2.35, 0.1]), d: add(pe, [-0.55 + 0.18 * g, 2.35, 0.1]) }), F("grand", "haut", "rire"), T, { non: true, ouv: 1 })];
    }
    case "separes": case "canape": case "tele": return maison(d, T, pl);
    case "anniv": {
      const m = marcheAnniv(d, T);
      return [leo(m.p, m.ry, { ...m.pose, tete: [0, 0.02, 0] }, F("normal", "inquiet", "doux", [0, 0.1]), T, { non: true, plus: (L, sq) => gateau(L, pt(mainDe(sq, "d"), [0, 0, 0.03]), T) }), ...foule(T, c)];
    }
    case "avant": {
      const A = duo(T, { ry: -PI / 2, x: 0.47, bat: 0.42, fl: RIT(), fe: RIT(), ol: { ouv: bou(T, 0) }, oe: { ouv: bou(T, 2) } });
      const G: Passant[] = [{ i: 0, p: [-2.6, 0, -1.62], ry: -0.5, occ: "cafe" }, { i: 1, p: [-4.9, 0, -1.7], ry: 0.7, occ: "journal" }, { i: 3, p: [-2.6, 0, 1.62], ry: PI - 0.4, occ: "tel" }, { i: 4, p: [-5.0, 0, 2.0], ry: PI + 0.5, occ: "montre" }];
      return [...A, ...G.map((g, k) => passant({ ...g, quand: e.doux[0] - 0.25 + 0.11 * k, vers: [-1.4, 1.2, 0], geste: "rit" }, T)), ...foule(T, c)];
    }
    case "fesse": { const p = 0.05 * Math.sin((T - c) * 15) * Math.exp(-(T - c) * 1.6); return duo(T, { x: 0.49, tl: [0.3, 0, 0.05 + p], te: [-0.3, 0, -0.05 + p], bat: 0.2, fl: RIT(), fe: RIT() }); }
    case "chacun": {
      const r = k01(T, e.rire - 0.35, e.rire), h = 0.05 * Math.sin(T * 17) * r;
      return duo(T, { x: 0.5, tl: [mel(0.3, 0.06, r), -0.1 * r + h, 0], te: [mel(-0.3, -0.06, r), -0.12 * r - h, 0], bat: 0.15, fl: r > 0.4 ? RIT() : F("normal", "haut", "pince", [0.7, 0], ["joues"]), fe: r > 0.4 ? RIT() : F("normal", "haut", "pince", [-0.7, 0], ["joues"]), ol: { ouv: r > 0.4 ? bou(T, 0) : 0, non: true, bonnet: [0, 0.06, 0] }, oe: { ouv: r > 0.4 ? bou(T, 3) : 0, non: true, bonnet: [0, -0.06, 0] } });
    }
    case "euros": {
      // vu depuis la machine : la pièce, le monnayeur, et son visage derrière
      const k = k01(T, e.piece, e.piece + 0.32), re = k01(T, e.piece + 0.42, e.piece + 0.75), M = MONNAIE;
      const cible: V3 = [M[0] - 0.03, mel(M[1] + 0.27 - 0.03 * k, M[1] + 0.42, re), M[2] - 0.2 - 0.02 * re];
      return [leo(S0, 0, saisir(S0, 0, EJ, assis(T, 0, { torse: 0.1, tete: [mel(-0.3, 0.02, re), 0.06 - 0.06 * re, 0.05] }), { d: cible, g: [0.3, 0.95, 0.4] }), F("normal", re > 0.5 ? "haut" : "doux", re > 0.5 ? "sourire" : "pince", [mel(-0.8, 0, re), mel(0.3, 0, re)], ["joues"]), T, { posture: "assis", non: true, etat: { saisit: ["monnayeur", "tabouret"] } })];
    }
    case "flash1": case "coucou": {
      // il lève la bande près de son visage, la lit… puis la retourne vers nous : « il a bougé »
      const k = k01(T, e.prend, e.prend + 0.45), vu = pl === "coucou" ? 1 : k01(T, e.bouge - 0.16, e.bouge + 0.14), q = tenueVisage(T, vu, "coucou"), bas = 0.95 * (1 - k);
      q.M.premultiply(tr(null, [0, -bas, 0])); q.mains.g = [q.mains.g![0], q.mains.g![1] - bas, q.mains.g![2]];
      const pose = saisir(S0, 0, EJ, assis(T, 0, { torse: 0.06, tete: [mel(0, 0.34, k) * (1 - 0.9 * vu), 0.02 - 0.08 * vu, -0.04] }), q.mains, k);
      const av = T < e.flash1 - 0.02, f: Face = av ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : T < e.prend ? F("ferme", "haut", "force", [0, 0], ["joues"]) : vu > 0.5 ? F("grand", "haut", "o", pl === "coucou" ? [0.7, 0.1] : [0, 0]) : F(T > e.bouge - 0.5 ? "grand" : "normal", T > e.bouge - 0.5 ? "inquiet" : "doux", "ferme", [0.85, 0.1]);
      return [leo(S0, 0, pose, f, T, { posture: "assis", non: true, plus: k > 0.02 ? tient(q) : undefined, etat: { saisit: ["tabouret"] } })];
    }
    case "piece": {
      const f = k01(T, e.serre, e.serre + 0.25), der = T > e.derniere, tb = 0.012 * Math.sin(T * 23) * (1 - f);
      const ps = saisir(S0, 0, EJ, assis(T, 0, { torse: 0.12, tete: [0, mel(0.3, 0.02, f), 0.04] }), { d: [-0.06 + tb, 1.3 + 0.06 * f, 0.74], g: [0.3, 1.0, 0.56] });
      return [leo(S0, 0, ps, f > 0.5 ? F("normal", "colere", "pince") : der ? F("ferme", "inquiet", "pince") : F("bas", "inquiet", "ferme", [0, 0.5]), T, { posture: "assis", non: true, etat: { saisit: ["tabouret"] }, plus: (L, sq) => { const m = tr(sq.coudeD, [0, -0.43, 0.01]), h = pt(m, [0, 0, 0]); if (f < 0.55) piece(L, tr(null, [h[0], h[1] + 0.165, h[2] + 0.02], [0.32, 0.15, 0.02], 1.05)); } })];
    }
    case "flashs": {
      const n = nFlash(d, T), fl = e.quatre[n], ap = T > fl - 0.02, u = Math.max(0, T - fl), s = ap ? Math.exp(-u * 7) : 0;
      const Fs: Face[] = [ap ? F("grand", "haut", "force") : F("normal", "inquiet", "ferme"), ap ? F("ferme", "inquiet", "force") : F("grand", "inquiet", "pince"), ap ? F("grand", "inquiet", "o", [0.5, 0]) : F("plisse", "inquiet", "ferme", [0.6, 0]), ap ? F("grand", "haut", "o", [0.9, 0]) : F("grand", "inquiet", "ferme", [0.9, 0], ["sueur"])];
      const lac = [0, -0.1, 0.16, 0.34][n];
      return [leo(S0, 0, assis(T, 0, { torse: 0.05 - 0.12 * s, tete: [lac, -0.08 * s, [0, 0.08, -0.08, 0.04][n]], ...(n === 1 && ap ? { bg: [-2.0, -0.1, -1.4] as [number, number, number] } : {}) }), Fs[n], T, { posture: "assis", non: true, etat: { saisit: ["tabouret"], apparait: coupe(fl - 0.34) } })];
    }
    case "bande": {
      const lit = T >= e.attrape, k = lit ? 1 : 0, q = tenueLecture(T, 1.58, "retourne", 0.66, 0.8), u = borne((T - e.attrape - 0.25) / 1.4), peur = k01(T, e.attrape + 1.0, e.attrape + 1.3);
      if (!lit) return [leo(S0, 0, assis(T, 0, { torse: 0.12, tete: [-0.14, 0.02, 0.04] }), F("grand", "inquiet", "ferme", [-0.6, 0.3 * k01(T, c, c + 0.9) - 0.1]), T, { posture: "assis", non: true, etat: { saisit: ["tabouret"] } })];
      return [leo(S0, 0, saisir(S0, 0, EJ, assis(T, 0, { torse: 0.1 - 0.1 * peur, tete: [0, mel(0.12, 0.26, u) - 0.14 * peur, 0] }), q.mains, k), F("grand", peur > 0.5 ? "haut" : "inquiet", peur > 0.5 ? "o" : "ferme", [0, mel(0.3, 0.8, u)], peur > 0.5 ? ["sueur"] : []), T, { posture: "assis", non: true, plus: tient(q), etat: { saisit: ["tabouret"], apparait: coupe(e.attrape) } })];
    }
    case "syllabes": {
      const n = nSyl(d, T), Tf = 40 + n, q = feuilleSyl(n), ap = coupe(e.syl[n]);
      const pe: V3 = [[0.76, 0, -1.02], [0.66, 0, -0.92], [0.62, 0, -0.84], [0.62, 0, -0.78]][n] as V3, tz = [0.1, 0.2, 0.32, 0.46][n];
      const bord = (s: number): V3 => pt(q.M, [s * (q.l / 2 + 0.03), -0.05, -0.05]);
      const pz = saisir(pe, -0.1, EJ, deb(pe, -0.1, EJ, Tf, 0, { torse: tz, tete: [-0.02, -tz * 0.9, [0.08, -0.08, 0.06, 0][n]] }), { g: bord(1), d: bord(-1) });
      const fe = [F("normal", "haut", "pince"), F("grand", "haut", "ferme"), F("grand", "inquiet", "o"), F("grand", "haut", "force")][n], fl = [F("normal", "doux", "doux"), F("ferme", "inquiet", "force"), F("plisse", "inquiet", "ferme", [0.4, 0]), F("grand", "inquiet", "ferme", [0.9, 0], ["sueur"])][n];
      return [leo([-0.52, 0, 0], 0.05, assis(Tf, 0, { tete: [[0, -0.1, 0.1, 0.2][n], 0, [0, 0.08, -0.08, 0.04][n]], bg: [-0.2, 0.02, -0.55], bd: [-0.2, -0.02, -0.55] }), fl, Tf, { posture: "assis", non: true, etat: { apparait: ap, saisit: ["tabouret"], touche: ["enzo"] } }),
        enzo(pe, -0.1, pz, fe, Tf, { non: true, plus: (L) => feuilleObjet(L, q.M, SYL[n], q.l), etat: { apparait: ap, saisit: ["tabouret"], touche: ["leo"] } })];
    }
    case "retourne": {
      const q = tenueVisage(T, 1, "retourne", 0.78, 2.44), g = k01(T, e.ose + 0.25, e.ose + 0.75);
      return [leo(S0, 0, saisir(S0, 0, EJ, assis(T, 0, { torse: 0.08, tete: [0.0 - 0.05 * g, 0.02, -0.03 + 0.006 * Math.sin(T * 31)] }), q.mains), F("grand", "inquiet", "force", [-0.9 * g, 0], ["sueur"]), T, { posture: "assis", non: true, plus: tient(q), etat: { saisit: ["tabouret"] } })];
    }
    case "rideau": {
      const k = k01(T, e.tourne, e.tourne + 0.75), ry = mel(1.9, 2.98, k);
      return [leo(S0, ry, assis(T, 0, { torse: 0.1, tete: [mel(0.5, 0.02, k), 0.03, 0.05], bg: [-0.9, 0.05, -0.9], bd: [-0.9, 0.05, -0.9] }), F("grand", "inquiet", "ferme", [k < 0.7 ? 0.5 : 0.1 * Math.sin(T * 2), k01(T, e.tourne + 1.3, e.tourne + 1.6) * 0.5], ["sueur"]), T, { posture: "assis", non: true, etat: { saisit: ["tabouret"] } })];
    }
    case "sous": {
      const or = k01(T, e.chaussures + 0.05, e.chaussures + 0.4) * (0.5 + 0.5 * Math.sin((T - e.chaussures) * 9)) * (1 - k01(T, e.chaussures + 1.1, e.chaussures + 1.5));
      const pz = deb(CACHE, 0, EJ, T, 0, { bg: [-0.1, 0.02, -0.2], bd: [-0.1, 0.02, -0.2] }); pz.pd = -0.36 * or; // un bout de pied qui se lève : il est vraiment là
      return [leo(S0, 2.72, assis(T, 0, { torse: 0.2, tete: [0, 0.4, 0], jg: [-1.5, 0.05, 1.28 + 0.03 * Math.sin(T * 9)], jd: [-1.5, 0.05, 1.28 - 0.03 * Math.sin(T * 9)] }), F("grand", "inquiet", "ferme", [0, 0.6]), T, { posture: "assis", etat: { saisit: ["tabouret"] } }), enzo(CACHE, 0, pz, F("joie", "haut", "pince"), T)];
    }
    case "pousse": {
      if (T < e.fesse) {
        const k = k01(T, e.ouvre, e.ouvre + 0.2), p: V3 = [0.3, 0, -1.16], pz = saisir(p, 0, EJ, deb(p, 0, EJ, T, 0, { torse: 0.1 + 0.26 * k, tete: [0, -0.22 * k, 0.07 * Math.sin(T * 6)] }), { g: [0.86, 1.62, -0.96], d: [-0.28, 1.56, -0.96] });
        return [enzo(p, 0, pz, F("normal", "haut", "sourire", [0, 0], ["joues"]), T, { non: true, ouv: dit(d, T, 9, 0, 0) })];
      }
      const k = k01(T, e.calin, e.calin + 0.3), ap = coupe(e.fesse), n = 0.05 * Math.sin((T - e.fesse) * 14) * Math.exp(-(T - e.fesse) * 2.2);
      if (k <= 0) {
        const pl0: V3 = [-0.5 - n * 0.3, 0, 0.13], pe: V3 = [0.5 - n * 0.3, 0, -0.13], parle = dit(d, T, 9, 1, 4);
        const po = assis(T, 0, { torse: 0.02, tete: [0.46, 0.02, 0.02 + n], bg: [0.05, -0.12, -0.3] }), pz = assis(T, 1, { torse: 0.06, roulis: 0.02, tete: [-0.3, 0.0, 0.0 - n], bd: [0.05, 0.12, -0.3] });
        return [leo(pl0, 0.12, po, F("grand", "haut", "o", [0.8, 0]), T, { posture: "assis", non: true, etat: { touche: ["enzo"], saisit: ["tabouret"], apparait: ap } }), enzo(pe, -0.16, pz, F("normal", "haut", "sourire", [-0.5, 0], ["joues"]), T, { posture: "assis", non: true, ouv: parle, etat: { touche: ["leo"], saisit: ["tabouret"], apparait: ap } })];
      }
      return calin(T, k, F(k > 0.5 ? "ferme" : "grand", "triste", k > 0.5 ? "doux" : "o", [0.6, 0], ["joues"], 1), F(k > 0.5 ? "joie" : "normal", "doux", "sourire", [-0.4, 0], ["joues"]));
    }
    case "depuis": { const r = fen(T, e.boum + 0.08, e.boum + 0.26, e.boum + 2, e.boum + 3); return calin(T, 1 - 0.55 * r, F("grand", "haut", "o", [0, -0.3]), F("grand", "haut", "rire", [0, -0.3], ["joues"]), r).map((a, i) => ({ ...a, ouv: i ? 1 : 0 })); }
    case "fou": {
      // six passants occupés ; à l'emballement, chacun lève la tête et les bras avec son petit décalage
      const G: Passant[] = [
        { i: 3, p: [-5.4, 0, -1.3], ry: 0.9, occ: "tel" }, { i: 2, p: [-3.3, 0, -1.5], ry: 0.3, occ: "balai" }, { i: 0, p: [-5.5, 0, 1.95], ry: 2.3, occ: "cafe" },
        { i: 1, p: [-2.7, 0, 1.75], ry: 2.9, occ: "journal" }, { i: 4, p: [-1.2, 0, 3.2], ry: -1.9, occ: "tel" }, { i: 6, p: [-1.6, 0, -3.3], ry: -0.9, occ: "montre" },
      ];
      return [...duo(T, { ry: -PI / 2, x: 0.47, bat: 0.4, fl: RIT(), fe: RIT(), ol: { ouv: bou(T, 0) }, oe: { ouv: bou(T, 2) } }), ...G.map((g, k) => passant({ ...g, quand: c + 0.1 + [0.0, 0.16, 0.07, 0.24, 0.31, 0.2][k], vers: [-1.4, 5.2, 0], geste: "leve" }, T))];
    }
    case "cache": {
      const k = k01(T, e.cacheFlash - 0.3, e.cacheFlash - 0.06) * (1 - k01(T, e.cacheFlash + 0.38, e.cacheFlash + 0.58)), p: V3 = [0.74, 0, -1.5];
      let pz = deb(p, 0, EJ, T, 0, { torse: 0.06 + 0.24 * k, tete: [mel(-0.1, 0.12, k), 0.02 - 0.2 * k, 0.08 + 0.04 * Math.sin(T * 11)] });
      pz = saisir(p, 0, EJ, pz, { d: k > 0.02 ? [mel(0.62, 0.36, k), mel(1.55, 2.35, k), mel(-1.06, -0.86, k)] : [0.62, 1.55, -1.06], g: [1.08, 1.4, -1.02] });
      return [leo([-0.05, 0, 0], 0.12, assis(T, 0, { tete: [0.16, 0, 0] }), F(T > e.cacheFlash && T < e.cacheFlash + 0.35 ? "ferme" : "normal", "doux", "sourire", [0, 0], ["joues"]), T, { posture: "assis", non: true, etat: { saisit: ["tabouret"], touche: ["enzo"] } }), enzo(p, 0, pz, k > 0.4 ? F("normal", "haut", "langue", [0, 0], ["joues"]) : F("joie", "haut", "pince", [0, 0], ["joues"]), T, { non: true, etat: { touche: ["leo"] } })];
    }
    case "train": {
      const p: V3 = [-0.12, 0, -0.02], ry = PI / 2 - 0.12, u = T - c, sec = 0.012 * Math.sin(T * 21), k = k01(T, c + 0.75, c + 1.05);
      const ps = saisir(p, ry, EJ, { ...assisSur(T, 0.47, EJ, 0), torse: 0.2 - 0.08 * k, tete: [mel(0.1, 0.24, k), mel(0.34, 0.02, k), 0.05 + sec] }, { d: [0.74 + 0.035 * Math.sin(u * 17), 1.12 + sec, 0.1 + 0.05 * Math.cos(u * 13)], g: [0.74, 1.08 + sec, -0.42] });
      return [enzo(p, ry, ps, k > 0.5 ? F("normal", "haut", "sourire", [0.3, 0], ["joues"]) : F("bas", "doux", "langue", [0.1, 0.5], ["joues"]), T, { posture: "assis", non: true, etat: { saisit: ["banquette", "tablette", "dossier"] }, plus: (L, sq) => { const h = pt(mainDe(sq, "d"), [0, 0.02, 0.02]); cy(L, [h[0] + 0.05, h[1] + 0.06, h[2] + 0.02], [0.07, 0.34, 0.07], "#D8303A", "lisse", [0.1, 0, -0.75], null, undefined, false); } })];
    }
    case "tabouret": {
      const n = 0.04 * Math.sin((T - c) * 8) * Math.exp(-(T - c) * 0.9);
      return duo(T, { x: 0.49, tl: [0.12, -0.02, 0.02 + n], te: [-0.12, -0.02, -0.02 - n], bat: 0.14, fl: RIT(), fe: F("normal", "haut", "rire", [-0.2, 0], ["joues"]), ol: { ouv: 1, bonnet: [0.05, 0.26, -0.05] }, oe: { ouv: bou(T, 2) > 1 ? 1 : 0, bonnet: [0.04, -0.3, 0.05], non: true } });
    }
    case "dehors": case "memeGare": {
      // au loin, la gare continue ; quand la famille se retrouve, ils se tournent vers elle, sans s'approcher
      const G: Passant[] = [
        { i: 1, p: [-11.4, 0, -1.25], ry: 0.6, occ: "journal" }, { i: 5, p: [-12.6, 0, 1.3], ry: 1.1, occ: "balai" }, { i: 6, p: [-13.8, 0, -0.1], ry: 2.2, occ: "tel" },
{ i: 0, p: [-10.3, 0, 0.45], ry: 1.2, occ: "cafe" },
      ], t0 = e.c("memeGare");
      return [...parents(d, T, pl), ...G.map((g, k) => passant({ ...g, quand: t0 + 0.25 + 0.17 * k, vers: [-5, 1.8, 0], geste: k % 2 ? "rit" : "tendre" }, T))];
    }
    case "quatre": {
      const s = k01(T, c, c + 0.45), g = T > e.flash4 - 0.35, h = 0.03 * Math.sin(T * 13) * (g ? 1 : 0.3), G = (f: Face, q: Face) => (g ? f : q);
      // les parents, debout sur une valise couchée derrière le tabouret, se penchent entre les têtes
      const pp: V3 = [-0.86, 0.36, mel(-0.84, -0.74, s)], pm: V3 = [0.86, 0.36, mel(-0.84, -0.74, s)];
      const po = saisir(pp, 0.85, EP, deb(pp, 0.85, EP, T, 0, { torse: 0.1, tete: [-0.78, 0.02, -0.12 + h] }), { d: [-0.8, 1.46, 0.02] });
      const pq0 = saisir(pm, -0.85, EM, deb(pm, -0.85, EM, T, 1, { torse: 0.1, tete: [0.78, 0.02, 0.12 - h] }), { g: [0.8, 1.42, 0.02] });
      const J = duo(T, { x: 0.48, tl: [0.05, -0.04, 0.03 - h], te: [-0.05, -0.04, -0.03 + h], fl: G(F("grand", "haut", "langue", [0, 0], ["joues"]), F("normal", "haut", "sourire", [-0.3, -0.4], ["joues"])), fe: G(F("plisse", "haut", "rire", [0, 0], ["joues"]), F("normal", "haut", "sourire", [0.3, -0.4], ["joues"])), ol: { bonnet: [0.05, 0.2, -0.04], non: true, etat: { touche: ["enzo", "papa", "maman"], saisit: ["tabouret"] } }, oe: { ouv: T < e.sort4 - 0.3 ? 1 : 0, bonnet: [0.04, -0.2, 0.04], non: true, etat: { touche: ["leo", "papa", "maman"], saisit: ["tabouret"] } } });
      const et = { touche: ["leo", "enzo", "papa", "maman"], saisit: ["tabouret"] };
      return [papa(pp, 0.85, po, G(F("joie", "haut", "rire", [0, 0], ["joues"]), F("normal", "haut", "sourire", [0.5, 0])), T, { non: true, ouv: g && T < e.sort4 - 0.3 ? 1 : 0, etat: et }), maman(pm, -0.85, pq0, G(F("normal", "haut", "force", [0, 0], ["cils", "joues"]), F("normal", "doux", "sourire", [-0.5, 0], ["cils"])), T, { non: true, etat: et }), ...J];
    }
    case "question": {
      const k = k01(T, e.regard - 0.2, e.regard + 0.15);
      return [...duo(T, { ry: -PI / 2, x: 0.5, tl: [mel(0.3, 0.02, k), 0, 0], te: [mel(-0.3, -0.02, k), 0, 0], bat: 0.1, fl: F("normal", "doux", k > 0.5 ? "doux" : "sourire", [k > 0.5 ? 0 : 0.6, 0], ["joues"]), fe: F("normal", "doux", "sourire", [k > 0.5 ? 0 : -0.6, 0], ["joues"]), ol: { bonnet: [0.05, 0.2, -0.04], non: true }, oe: { bonnet: [0.04, -0.24, 0.05], non: true } })];
    }
  }
}

/** Petit gâteau d'anniversaire et sa bougie (dans la main). */
function gateau(L: ListeO, h: V3, T: number): void {
  const y = h[1] + 0.13;
  cy(L, [h[0], y, h[2]], [0.24, 0.17, 0.24], "#E8483C", "papier", undefined, null, undefined, false); sp(L, [h[0], y + 0.12, h[2]], [0.29, 0.2, 0.29], "#FFF0DA", "lisse");
  for (let i = 0; i < 5; i++) sp(L, [h[0] + 0.1 * Math.sin(i * 1.3), y + 0.19, h[2] + 0.1 * Math.cos(i * 1.3)], [0.04, 0.04, 0.04], ["#2FAE50", "#FFCB1A", "#2E6FD6"][i % 3], "lisse");
  cy(L, [h[0], y + 0.29, h[2]], [0.045, 0.2, 0.045], "#5AA8E8", "mat", undefined, null, undefined, false); sp(L, [h[0], y + 0.44, h[2]], [0.07, 0.13 + 0.02 * Math.sin(T * 17), 0.07], "#FFC860", "lum", [0, 0, 0.12 * Math.sin(T * 11)], null, 1.7);
}

/** La maison coupée en deux : chacun sur sa moitié. */
function maison(d: Donnees, T: number, pl: "separes" | "canape" | "tele"): ActeurM[] {
  const e = E(d), k = ecart(d, T), et = { glisse: true }, choc = 0.12 * fen(T, e.fend, e.fend + 0.08, e.fend + 0.2, e.fend + 0.5);
  const xe = -0.66 - k.g, xl = 0.66 + k.d, z = 0.25, m: V3 = [(xe + xl) / 2, 1.0 + 0.02 * Math.sin(T * 5), z + 0.3], tenu = 1 - k01(T, e.lache, e.lache + 0.12), tend = pl === "separes" ? 0 : k01(T, e.lache, e.lache + 0.15) * (1 - k01(T, pl === "canape" ? e.lache + 1.1 : e.loin + 0.1, pl === "canape" ? e.lache + 1.5 : e.loin + 0.5));
  const pe: V3 = [xe, 0, z], p0: V3 = [xl, 0, z];
  const baisse = T > e.fend, dl = pl === "separes" ? 0 : 0.55;
  let ze = deb(pe, 0.12 + dl, EJ, T, 1, { torse: 0.03 - choc, tete: [baisse ? 0.42 - dl * 0.4 : 0.05, baisse ? 0.02 : 0, 0.05] }), zl = deb(p0, -0.12 - dl, EJ, T, 0, { torse: 0.03 - choc, tete: [baisse ? -0.42 + dl * 0.4 : -0.05, baisse ? 0.02 : 0, -0.05] });
  ze = saisir(pe, 0.12 + dl, EJ, ze, { g: tenu > 0 ? [m[0] - 0.03, m[1], m[2]] : [xe + 0.95, 1.32, z + 0.42] }, tenu > 0 ? 1 : tend);
  zl = saisir(p0, -0.12 - dl, EJ, zl, { d: tenu > 0 ? [m[0] + 0.03, m[1], m[2]] : [xl - 0.95, 1.32, z + 0.42] }, tenu > 0 ? 1 : tend);
  const triste = (rx: number): Face => F(baisse ? "normal" : "grand", "triste", tend > 0.2 ? "o" : "triste", [rx, 0], [], T > e.lache ? 1 : 0);
  const nous = pl === "tele" && T > e.loin + 0.25;
  const A = [enzo(pe, 0.12 + dl, ze, triste(0.7), T, { non: true, etat: { ...et, touche: ["leo"] } }), leo(p0, -0.12 - dl, nous ? { ...zl, tete: [0.62, 0.06, -0.06] } : zl, nous ? F("normal", "triste", "ferme", [0, 0], [], 1) : triste(-0.7), T, { non: true, etat: { ...et, touche: ["enzo"] } })];
  // les parents : dos tournés, puis chacun chez soi
  if (pl === "separes") {
    const pp: V3 = [-1.56 - k.g, 0, -0.8], pm: V3 = [1.56 + k.d, 0, -0.8], g = 0.5 + 0.5 * Math.sin(T * 7);
    return [...A, papa(pp, -0.36, deb(pp, -0.36, EP, T, 2, { torse: 0.02 - choc, tete: [-0.2, 0.08, 0], bg: [-0.9, -0.62, -1.5], bd: [-0.95, -0.56, -1.5] }), F(baisse ? "grand" : "plisse", "colere", "ferme", [0.5, 0]), T, { non: true, etat: et }), maman(pm, 0.36, deb(pm, 0.36, EM, T, 3, { torse: 0.02 - choc, tete: [0.2, 0.05, 0], bg: [-0.4 - 0.5 * g * (baisse ? 0 : 1), 0.3, -1.5], bd: [-0.95, -0.56, -1.5] }), F(baisse ? "grand" : "plisse", "colere", "ferme", [-0.5, 0], ["cils"]), T, { non: true, etat: et })];
  }
  if (pl === "canape") { const pp: V3 = [-2.36 - k.g, 0, -1.62]; return [...A, papa(pp, 0.1, { ...assisSur(T, 0.5, EP, 0), tete: [0.16, 0.12, 0], bg: [-0.9, -0.62, -1.5], bd: [-0.95, -0.56, -1.5] }, F("normal", "triste", "ferme", [0.5, 0.2]), T, { posture: "assis", non: true, etat: { ...et, saisit: ["canapé", "coussin", "~coussin", "~canapé"] } })]; }
  const pm: V3 = [1.62 + k.d, 0, -1.0];
  return [...A, maman(pm, -0.05, saisir(pm, -0.05, EM, deb(pm, -0.05, EM, T, 3, { tete: [-0.1, 0.1, 0.03] }), { g: [2.18 + k.d, 1.98, -1.42] }), F("normal", "triste", "ferme", [-0.4, 0.3], ["cils"]), T, { non: true, etat: { ...et, saisit: ["télé"] } })];
}

/** Papa à gauche, maman à droite, chacun sa valise, à trois mètres l'un de l'autre. */
/** « Au même endroit » : papa et maman, enfin côte à côte. */
const ENSEMBLE: V3[] = [[-6.1, 0, 0.76], [-6.1, 0, -0.76]];
function parents(d: Donnees, T: number, pl: "dehors" | "memeGare"): ActeurM[] {
  const e = E(d), r = PI / 2, g = pl === "memeGare" ? 1 : 0, pres = g && T >= e.endroit - 0.08, [P, M] = g ? ENSEMBLE : PARENTS;
  const vP = k01(T, e.papa - 0.25, e.papa + 0.1), vM = k01(T, e.maman - 0.1, e.maman + 0.2), sou = pl === "memeGare" ? k01(T, e.endroit - 0.45, e.endroit) : 0, cou = fen(T, e.endroit - 0.1, e.endroit + 0.2, e.endroit + 0.9, e.endroit + 1.3) * g;
  // corps tournés vers la cabine, un peu l'un vers l'autre
  const rp = r + 0.34 * (0.4 + 0.6 * g), rm = r - 0.34 * (0.4 + 0.6 * g);
  const pp = saisir(P, rp, EP, deb(P, rp, EP, T, 0, { tete: [g ? mel(0.62, 0.7, sou) : mel(0.1, -0.3, vP), 0.02 - 0.05 * sou, 0.03] }), { g: loc(P, rp, g ? [0.44, 1.12, 0.28] : [0.92, 1.24, -0.42]), ...(g ? { d: loc(P, rp, [-0.42, mel(1.2, 2.75, cou), mel(0.5, 0.2, cou)]) } : {}) }, 1);
  const pm = saisir(M, rm, EM, deb(M, rm, EM, T, 2, { tete: [g ? mel(-0.62, -0.7, sou) : mel(-0.1, 0.3, vM), 0.02 - 0.03 * sou, -0.03] }), { d: loc(M, rm, g ? [-0.42, 1.12, 0.28] : [-0.92, 1.24, -0.42]), ...(g ? { g: loc(M, rm, [0.36, mel(1.1, 1.62, sou), 0.5]) } : {}) }, 1);
  const fp = g ? F("normal", sou > 0.5 ? "inquiet" : "haut", sou > 0.5 ? "sourire" : "o", [0.8, 0], sou > 0.5 ? ["joues"] : []) : F("grand", "haut", "o", [0, 0]);
  const fm = g ? F("normal", sou > 0.5 ? "doux" : "haut", sou > 0.5 ? "sourire" : "o", [-0.8, 0], sou > 0.5 ? ["joues", "cils"] : ["cils"]) : F("grand", "haut", "o", [0, 0], ["cils"]);
  const va = (p: V3, ry: number, c: string, s: number) => (L: ListeO): void => { const b = g ? ([p[0] - 1.05, 0, p[2] * 0.42] as V3) : loc(p, ry, [s * 0.98, 0, -0.5]); valise(L, tr(null, b, [0, ry, 0]), c, "#F2E2CC", 1.0); for (const x of [-0.14, 0.14]) { const q = loc(b, ry, [x, 1.16, -0.1]); bx(L, q, [0.035, 0.3, 0.035], "#B9C2CC", "metal", undefined, null, undefined, false); } const h = loc(b, ry, [0, 1.3, -0.1]); bx(L, h, [0.34, 0.05, 0.05], "#2A2E38", "mat", [0, ry, 0], null, undefined, false); };
  const A = [papa(P, rp, pp, fp, T, { non: true, plus: va(P, rp, "#2F6F7E", 1) }), maman(M, rm, pm, fm, T, { non: true, plus: va(M, rm, "#D89A2E", -1) })];
  if (g && !pres) {
    const a: V3 = [-4.1, 0, 1.28], b: V3 = [-4.1, 0, -1.28], q = -PI / 2; // de dos, chacun d'un côté : papa et maman au milieu
    A.push(leo(a, q, deb(a, q, EJ, T, 0, { tete: [0.2 * Math.sin(T * 1.4), -0.1, 0.02], bd: [0.1, 0.02, -0.12] }), F("grand", "haut", "sourire"), T, { bonnet: [0, 0.2, 0], etat: { touche: ["enzo"] } }), enzo(b, q, deb(b, q, EJ, T, 1, { tete: [0.2 * Math.sin(T * 1.4 + 2), -0.1, -0.02], bg: [0.1, -0.02, -0.12] }), F("grand", "haut", "sourire"), T, { bonnet: [0, -0.24, 0], etat: { touche: ["leo"] } }));
  }
  return A;
}
export { alea, bond, regarde };
