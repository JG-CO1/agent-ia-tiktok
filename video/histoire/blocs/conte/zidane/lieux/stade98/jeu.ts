/** Lieu « stade98 » — le jeu : qui est là, où, dans quelle pose, à chaque instant ; où est le ballon, où sont les coupes. Deux corners écrits en TEMPS DE JEU `u` (tir u = 0, tête u = 1,5, filet u = 1,85). PUR. */
import { bx, cy, sp, type ListeO } from "../../../atelier/dessin";
import { F, acteur, type ActeurM, type Face } from "../../../atelier/persos";
import { bavarde, type Donnees } from "../../../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, mixP, pt, tr, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, brasVers, jambeVers, mainDe, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { COPAINS, ECH, EQ, GENS, R, TERRAIN, ZZ, conduite, coupe, ballonOr, frappe, jongle, joueur, leveCoupe, plongeon, pointFrappe, victoire, vol, type Equipe } from "../../commun";
import { K, monteTete, pivote, pose0, sautille, temps } from "./outils";
import { SCENE_Y, solCote } from "./decor";
import { ballonFilet, type Choc } from "./stade";

const E = ECH.adulte;
type J = Parameters<typeof joueur>[5];
export type Balle = { p: V3; rot: V3 };
/** Zidane en bleu, le 10. */
const zz = (p: V3, ry: number, pose: Pose, face: Face, o: J = {}, e: Equipe = EQ.bleus): ActeurM => joueur("zidane", p, ry, pose, e, { n: 10, style: e === EQ.turin ? ZZ.turin : ZZ.bleus, face, ...o });

// ================================================================== LES DEUX CORNERS
type Coin = { P: V3; ry: number; coin: V3; net: { x: number; y: number }; G: V3; pied: "g" | "d"; m: (x: number, z: number) => [number, number] };
export const C1: Coin = { P: [-1.4, 0, 34.6], ry: -0.6, coin: [-24.9, R, 38.9], net: { x: 2.6, y: 0.9 }, G: [-1.0, 0, 39.2], pied: "g", m: (x, z) => [x, z] };
export const C2: Coin = { P: [0.9, 0, 34.9], ry: 0.6, coin: [24.9, R, 38.9], net: { x: 1.6, y: 1.9 }, G: [-2.3, 0, 39.2], pied: "d", m: (x, z) => [-x - (x > 0 && x < 1 ? 1.75 : 0.5), z + 0.3] };
export const H98 = 1.7;
const tete = (C: Coin, u: number) => { const s = Math.sin(C.ry), c = Math.cos(C.ry); return monteTete(u, 1.5, C.P, C.ry, H98, E, [C.P[0] - s * 7, C.P[2] - c * 7]); };
const fondNet = (y: number) => TERRAIN.p + 2.4 * (1 - 0.35 * (y / TERRAIN.hBut)) - R;
export const chocDe = (C: Coin): Choc => ({ t: 1.85, x: C.net.x, y: C.net.y, force: 1 });
export function balleCoin(C: Coin, u: number): Balle {
  const f = tete(C, 1.5).front;
  if (u < 0) return { p: C.coin, rot: [0.3, 0.4, 0] };
  if (u < 1.5) { const v = vol(u, 0, 1.5, C.coin, f, 3.1); return { p: v.p, rot: v.rot }; }
  if (u < 1.85) { const k = (u - 1.5) / 0.35; return { p: [mel(f[0], C.net.x, k), mel(f[1], C.net.y, k) + 0.25 * k * (1 - k), mel(f[2], fondNet(C.net.y), k)], rot: [5 + k * 4, 1, 0] }; }
  return ballonFilet(u, chocDe(C));
}
const AUTRES: Array<{ e: "bresil" | "bleus"; x: number; z: number; h?: number; t?: number; g: number }> = [
  { e: "bresil", x: 0.5, z: 34.7, h: 0.75, t: 1.56, g: 3 }, { e: "bresil", x: -3.2, z: 33.5, h: 0.7, t: 1.5, g: 8 }, { e: "bresil", x: -0.9, z: 31.0, h: 0.5, t: 1.58, g: 12 }, { e: "bresil", x: 4.6, z: 33.8, g: 5 }, { e: "bresil", x: 3.7, z: 38.4, g: 21 }, { e: "bresil", x: 1.9, z: 37.0, g: 14 },
  { e: "bleus", x: 2.7, z: 32.6, h: 0.4, t: 1.6, g: 31 }, { e: "bleus", x: -5.4, z: 32.9, g: 35 }, { e: "bleus", x: 3.4, z: 35.6, g: 38 },
];
/** Toute la scène du corner à l'instant de jeu `u`. `zid` = visage de Zidane. */
export function gensCoin(C: Coin, u: number, sans: number[] = []): ActeurM[] {
  const b = balleCoin(C, u).p, A: ActeurM[] = [], t = tete(C, u), s = 1.5;
  const joie = k01(u, 2.15, 2.5), avant = u < s - 0.36;
  const face = (u < s - 0.12 ? F("normal", "colere", "ferme", [0, -0.5], ["sueur"]) : u < s + 0.12 ? F("plisse", "colere", "force", [0, -0.3], ["sueur"]) : u < 2.0 ? F("grand", "haut", "o", [0, 0], ["sueur"]) : F("normal", "haut", "rire", [0, 0], ["sueur"]));
  const vict = victoire(u, 1);
  A.push(zz(t.p, t.ry, joie > 0 ? { ...t.pose, ...mixBras(t.pose, vict, joie) } : t.pose, face, { ouv: u > 2.1 ? 1.3 : u > s - 0.05 && u < s + 0.2 ? 0.7 : 0, etat: { enLair: t.enLair } }));
  AUTRES.forEach((o, i) => {
    if (sans.includes(i)) return;
    const [x, z] = C.m(o.x, o.z), ry0 = C === C1 ? -1.0 : 1.0, q = o.h ? monteTete(u, o.t!, [x, 0, z], ry0, o.h, E, null, 0) : null, P: V3 = q ? q.p : [x, 0, z], but = u > 1.95;
    const bras: Partial<Pose> = o.e === "bleus" && but ? { bg: vict.bg, bd: vict.bd } : o.e === "bresil" && u > 2.05 && i % 2 ? { bg: [-2.3, 0.55, -1.9], bd: [-2.3, 0.55, -1.9] } : { bg: [-0.35, 0.6 + 0.1 * Math.sin(u * 2 + i), -0.6], bd: [-0.3, 0.55, -0.7] };
    const tete2 = regarde(P, ry0, E, but ? [C.net.x, 1, 42] : b, 1, 1.1), base = q && !avant && u < o.t! + 0.75 ? q.pose : { ...pose0(u, [x, 0, z], ry0, E, i, { y: -0.05, torse: 0.1, ...bras }) };
    A.push(joueur(`${o.e}${i}`, P, ry0, { ...base, tete: [tete2[0], q?.enLair ? -0.35 : tete2[1], 0] }, EQ[o.e], { g: o.g, n: o.e === "bleus" ? [6, 8, 19][i % 3] : [2, 3, 4, 5, 6, 8][i % 6], figurant: true, face: o.e === "bleus" ? (but ? F("joie", "haut", "rire") : F("normal", "plat", "ferme")) : but ? F("grand", "inquiet", "pince") : F("normal", "colere", "ferme"), ouv: o.e === "bleus" && but ? 1.2 : 0, etat: { enLair: q?.enLair } }));
  });
  if (sans.includes(-1)) return A;
  const g = plongeon(u, 1.7, [C.G[0], 0.05, C.G[2]], PI, -1, 3, 0.75, E);
  A.push(joueur("gardien", g.p, g.ry, g.pose, EQ.gardienVert, { n: 1, g: 17, rx: g.rx, posture: g.posture, figurant: true, face: u > 1.7 ? F("grand", "inquiet", "o") : F("normal", "colere", "ferme"), etat: { enLair: u > 1.7 } }));
  return A;
}
const mixBras = (a: Pose, b: Pose, k: number): Partial<Pose> => { const m = mixP(a, b, k); return { bg: m.bg, bd: m.bd, tete: m.tete }; };
/** Le tireur du corner. */
export function tireur(C: Coin, u: number): ActeurM {
  const ry = Math.atan2(C.P[0] - C.coin[0], C.P[2] - C.coin[2]), o = pointFrappe([0, 0, 0], ry, C.pied, E), p: V3 = [C.coin[0] - o[0], 0, C.coin[2] - o[2]], s = Math.sin(ry), c = Math.cos(ry);
  if (u < -0.42) {
    const j = trajet([[p[0] - s * 1.5, p[2] - c * 1.5], [p[0], p[2]]], -0.95, 3, { ry0: ry, ryFin: ry }), m = suit(j, u, E), main = k01(u, -2.2, -1.9) * (1 - k01(u, -1.1, -0.95));
    return joueur("tireur", m.p, m.ry, { ...m.pose, bg: main > 0 ? mixP(m.pose, { ...m.pose, bg: [-2.85, 0.12, -0.12] }, main).bg : m.pose.bg, tete: [C.pied === "g" ? 0.35 : -0.35, 0, 0] }, EQ.bleus, { n: C.pied === "g" ? 17 : 6, style: C.pied === "g" ? BLOND : BRUN, face: F("normal", "colere", "ferme") });
  }
  return joueur("tireur", p, ry, frappe(u, 0, p, ry, C.pied, 1.0, E, pose0(u, p, ry, E, 2)), EQ.bleus, { n: C.pied === "g" ? 17 : 6, style: C.pied === "g" ? BLOND : BRUN, face: F("normal", "colere", u > -0.1 && u < 0.3 ? "force" : "ferme") });
}
const bleu = { iris: "#4A6A8A", tenue: "tshirt" as const, haut: "#2448B0", bas: "#F6F4EE", pied: "#16161A", c2: "#D8323A", court: true };
export const BLOND = { ...bleu, peau: "#F0C8A4", poil: "#E0C070", coupe: "queue" as const, c3: "#C8A850" };
const BRUN = { ...bleu, peau: "#E0B088", poil: "#2A1E18", coupe: "boucles" as const };

// ================================================================== TEMPS DE JEU (vidéo → u)
/** Ouverture : tête suspendue, course, deux buts. */
export const uOuv = (d: Donnees, T: number): { C: Coin; u: number } | null => {
  const { o, w0 } = K(d);
  if (T < o(8)) return { C: C1, u: temps([[0, 1.466], [o(8), 1.489]], T) };
  if (T >= o(27) && T < o(30)) return { C: C1, u: temps([[o(27), 0.02], [o(30), 1.08]], T) };
  if (T >= o(30) && T < o(33)) return { C: C1, u: temps([[o(30), 1.24], [w0(32), 1.5], [w0(32) + 0.33, 1.85], [o(33), 2.3]], T) };
  if (T >= o(33) && T < o(49) - 1) return { C: C2, u: temps([[o(33), 1.41], [w0(33) + 0.04, 1.5], [w0(33) + 0.32, 1.85], [w0(33) + 0.8, 2.35]], T) };
  return null;
};
export const tir1 = (d: Donnees) => K(d).w(142) - 0.02;
export const uFin1 = (d: Donnees, T: number): number => { const { c, w } = K(d), t = tir1(d); return temps([[t, 0], [c(144) - 0.001, c(144) - t], [c(144), 1.02], [c(152), 1.415], [w(154) + 0.04, 1.5], [c(155), 1.74], [w(155) + 0.06, 1.85]], T); };
export const uFin2 = (d: Donnees, T: number): number => { const { w } = K(d), t = w(169) + 0.03; return temps([[t - 1.5, 0], [t - 0.42, 1.08], [t, 1.5], [w(170) + 0.02, 1.85]], T); };

// ================================================================== CENTRE DU TERRAIN (ouverture)
export const POSE_BALLE: V3 = [6, 0, 14];
/** Debout, la semelle gauche sur le ballon, qu'il roule sous le pied. */
function piedSurBalle(T: number, p: V3, ry: number, haut: Partial<Pose>): { pose: Pose; b: Balle } {
  const r = 0.07 * Math.sin(T * 2.6), s = Math.sin(ry), c = Math.cos(ry), W = (x: number, y: number, z: number): V3 => [p[0] + c * x + s * z, p[1] + y, p[2] - s * x + c * z], base = { ...pose0(T, p, ry, E), y: -0.035, ...haut }, sq = squelette(p, ry, base, E);
  return { pose: { ...base, jg: jambeVers(sq, "g", W(0.24, 0.6, 0.42 + r)), pg: 0.12 }, b: { p: W(0.24, R, 0.52 + r * 0.5), rot: [r / R, 0, 0] } };
}
function gensPied(d: Donnees, T: number): { A: ActeurM[]; b: Balle } {
  const { w0 } = K(d), p = POSE_BALLE, parle = T > w0(12) && T < w0(16) + 0.35, vous = k01(T, w0(17) - 0.15, w0(17) + 0.15);
  let q = piedSurBalle(T, p, 0, { bg: [-0.15, 0.32, -0.55], bd: [-0.1, 0.28, -0.4], tete: [mel(-0.3, 0, vous), mel(0.05, -0.02, vous), 0.1 * vous] });
  const m = k01(T, w0(12) - 0.35, w0(12) + 0.1) * (1 - k01(T, w0(17) - 0.2, w0(17) + 0.25)), sq = squelette(p, 0, q.pose, E);
  q = { ...q, pose: saisir(p, 0, E, q.pose, { d: pt(sq.torse, [-0.02, 0.66, 0.34]) }, m) };
  const face = T < w0(12) - 0.1 ? F("normal", "plat", "ferme") : parle ? F("normal", "haut", "sourire", [0, 0]) : F("normal", "haut", "sourire", [0, 0], ["rides"]);
  return { A: [zz(p, 0, q.pose, face, { ouv: parle ? bavarde(T, w0(12), w0(16) + 0.3, 1) : 0 })], b: q.b };
}
/** Les vingt-deux en place pour un coup d'envoi (vus d'en haut). */
const SYS: V3[] = [[0, 0, -38], [-15, 0, -26], [-5.4, 0, -29], [5.4, 0, -29], [15, 0, -26], [-9, 0, -15], [0, 0, -17], [9, 0, -14], [-4, 0, -7.6], [6, 0, -8.4], [1.6, 0, -1.2]];
export function vingtDeux(T: number, vs: "bresil" | "italie", sans = false): ActeurM[] {
  const A: ActeurM[] = [];
  for (const s of [-1, 1]) SYS.forEach((q, i) => { if (sans && i === 10 && s < 0) return; const e = s < 0 ? EQ.bleus : EQ[vs], ry = s < 0 ? 0 : PI, P: V3 = s < 0 ? [q[0], 0, q[2]] : [-q[0] + 0.4, 0, -q[2] + (i === 10 ? 1.4 : 0)]; A.push(joueur(`${s < 0 ? "bleu" : "adv"}-${i}`, P, ry, pose0(T, P, ry, E, i, { bg: [-0.2, 0.3, -0.4], bd: [-0.2, 0.3, -0.4] }), i ? e : s < 0 ? EQ.gardienGris : EQ.gardienVert, { n: i + 1, g: i + (s < 0 ? 30 : 0), figurant: true })); });
  return A;
}
/** « Ce mec » : de dos avec le 10, il se retourne. */
export const MEC: V3 = [0, 0, -2];
function gensMec(d: Donnees, T: number): ActeurM[] {
  const { w0 } = K(d), a = w0(52) - 0.05, q = pivote(T, a, a + 0.75, MEC, 0.08, -2.55, E, { ...pose0(T, MEC, 0.08, E), bg: [-0.25, 0.42, -0.95], bd: [-0.25, 0.42, -0.95], y: 0 }, 3), k = k01(T, a - 0.2, a + 0.25) * (1 - k01(T, a + 0.4, a + 0.8));
  return [zz(MEC, q.ry, { ...q.pose, tete: [-0.75 * k, -0.04, 0] }, T > a + 0.3 ? F("normal", "colere", "sourire") : F("normal", "plat", "ferme"))];
}

// ================================================================== TURIN
function gensCote(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), A: ActeurM[] = [];
  if (T < c(7)) {
    const t0 = c(0) - 1.5;
    [[-2.7, -13.5, 3.9], [-1.4, -14.6, 3.8], [-3.3, -16.2, 3.8], [-1.9, -17.4, 3.75]].forEach(([x, z, v], i) => { const m = suit(trajet([[x, z], [x - 0.8, 7]], t0, v), T, E, solCote, { amp: 1.3, g: i }); A.push(joueur(`t${i}`, m.p, m.ry, { ...m.pose, torse: 0.26 }, EQ.turin, { g: i * 3 + 2, figurant: true, face: F("normal", "colere", "force") })); });
    const m = suit(trajet([[0.9, -13.6], [0.7, -1]], t0, 2.35), T, E, solCote, { amp: 1.1 }), h = Math.sin(T * 7) * 0.05;
    A.push(zz(m.p, m.ry, { ...m.pose, torse: 0.34 + h, roulis: 0.07 * Math.sin(T * 4), tete: [0.12, -0.16 - h, 0.1 * Math.sin(T * 3.7)] }, F("plisse", "inquiet", "o", [0, 0.2], ["sueur", "rides"]), { n: undefined, ouv: 0.9 + 0.5 * Math.sin(T * 7) }, EQ.turin));
    return A;
  }
  // à genoux, les mains dans l'herbe ; puis il se relève sur un genou
  const p: V3 = [0.2, 0, 3.4], ry = 0.25, up = k01(T, w(13) - 0.75, w(13) - 0.1), h = 0.06 * Math.sin(T * 6.5);
  const bas: Pose = { y: -0.27, torse: 1.28 + h, tete: [0.05, -0.78 - 0.5 * h + 0.35 * k01(T, w(9), w(9) + 0.2) * (1 - k01(T, w(11), w(12))), 0.04], bg: [0], bd: [0], jg: [0.02, 0.12, 1.55], jd: [0.02, 0.12, 1.55], pg: 1.3, pd: 1.3 }, sq = squelette(p, ry, bas, E), so = pt(sq.torse, [0, 0.9, 0]), s = Math.sin(ry), co = Math.cos(ry), M = (x: number): V3 => [so[0] + co * x + s * 0.18, 0.1, so[2] - s * x + co * 0.18];
  const A1: Pose = { ...bas, bg: brasVers(sq, "g", M(0.6)).m, bd: brasVers(sq, "d", M(-0.6)).m };
  const droit: Pose = { ...bas, torse: 0.42 + h, tete: [0.1, -0.3, 0], bg: [-0.75, 0.1, -0.5], bd: [-0.75, 0.1, -0.5] };
  A.push(zz(p, ry, mixP(A1, droit, up), up > 0.6 ? F("normal", "colere", "force", [0, -0.1], ["sueur"]) : F(T > w(9) && T < w(11) ? "ferme" : "plisse", "inquiet", "o", [0, 0.3], ["sueur", "cernes"]), { n: undefined, ouv: 0.8 + 0.4 * Math.sin(T * 6.5), posture: "genoux" }, EQ.turin));
    return A;
}
const FANS: Array<[number, number, number]> = [[-4.75, -3.5, 0.62], [-0.92, -3.6, -0.1], [0.92, -3.55, 0.12], [4.75, -3.5, -0.62]];
function gensAffiches(_d: Donnees, T: number): ActeurM[] {
  return FANS.map(([x, z, ry], i) => {
    const p: V3 = [x, 0, z], st = [GENS.varraud, { ...GENS.papa, haut: "#2A2A30" }, { ...GENS.accueil, haut: "#8A3A4A", tenue: "pull" as const }, { ...GENS.courbis, coupe: "boucles" as const }][i], cote = i === 1 ? -1 : 1, montre = i === 1 || i === 2, va = Math.sin(T * 4.4 + i * 1.7) > 0 ? 1 : -1;
    let pose = pose0(T, p, ry, 1, i, { tete: [montre ? cote * 0.42 + 0.1 * va : (i ? -1 : 1) * (0.1 + 0.18 * va), montre ? -0.05 : -0.16, 0.05 * va], bg: montre ? [-0.12, 0.1, -0.35] : [-0.5, 0.25, -1.2], bd: montre ? [-0.12, 0.1, -0.35] : [-0.45, 0.2, -1.1] });
    if (montre) pose = saisir(p, ry, 1, pose, cote < 0 ? { d: [x - 1.15, 2.05 + 0.05 * va, z + 0.1] } : { g: [x + 1.15, 2.05 + 0.05 * va, z + 0.1] }, 1);
    return acteur(`fan${i}`, p, ry, 1, pose, st, montre ? F("normal", "haut", "sourire", [cote * 0.4, 0]) : F("normal", i ? "plat" : "haut", "pince", [i ? -0.4 : 0.4, -0.3]), { ouv: montre ? bavarde(T, 0, 9999, i) : 0, figurant: i === 0 || i === 3 });
  });
}
export const DUO = { z: [10.75, 0, 12] as V3, l: [9.1, 0, 11.62] as V3 };
function gensLippi(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), a = c(21), po = k01(T, a + 0.5, a + 1.0), leve = k01(T, w(25), w(28)), calme = k01(T, w(29) + 0.2, w(31));
  const zp = respire(pose0(T, DUO.z, -0.32, E, 1, { torse: 0.12 * (1 - leve), tete: [mel(0.1, -0.42, leve) * (1 - 0.75 * calme), mel(0.42, -0.05, leve), 0], bg: [-0.12, 0.14, -0.2], bd: [-0.1, 0.12, -0.2] }), T, 0, 0.25 * (1 - calme));
  const sz = squelette(DUO.z, -0.32, zp, E), ep = pt(sz.torse, [-0.46, 1.14, 0.0]), lr = 0.62;
  const lp = saisir(DUO.l, lr, 1.04, pose0(T, DUO.l, lr, 1.04, 2, { tete: [0.42, 0.08, 0.03 * Math.sin(T * 3)], bd: [-0.55 - 0.12 * Math.sin(T * 4), 0.15, -1.0] }), { g: [ep[0], ep[1] + 0.05, ep[2]] }, po), parle = T > w(26) && T < w(36) + 0.2;
  return [
    zz(DUO.z, -0.32, zp, calme > 0.5 ? F("normal", "doux", "sourire") : leve > 0.5 ? F("normal", "inquiet", "ferme", [-0.3, 0]) : F("bas", "triste", "ferme"), { n: undefined, etat: { touche: ["lippi"] } }, EQ.turin),
    acteur("lippi", DUO.l, lr, 1.04, lp, GENS.lippi, F("normal", "doux", "sourire", [0.3, 0], ["rides"]), { ouv: parle ? bavarde(T, w(26), w(36) + 0.2, 3) : 0, etat: { touche: ["zidane"] } }),
  ];
}
// ------------------------------------------------------------------ « Alors il joue »
export const TOUCHES: V3 = [0, 0, 4];
export const jongleur = (d: Donnees, T: number) => { const per = 0.38, t0 = K(d).c(37); return jongle(T - t0 + 0.12, TOUCHES, 0.1, "pied", per, 0.62, E); };
/** Deux coupes d'argent, une dans chaque main. */
export function deuxCoupes(d: Donnees, T: number): { a: ActeurM; M: M4[] } {
  const { w } = K(d), p: V3 = [0, 0, -6], ka = k01(T, w(40) - 0.25, w(40) + 0.15), kb = k01(T, w(41) - 0.12, w(41) + 0.25), y = (k: number) => 1.45 + 0.75 * k + 0.05 * Math.sin(T * 5) * k, base = pose0(T, p, 0, E, 0, { tete: [0.06 * Math.sin(T * 3), -0.08, 0] });
  const g: V3 = [p[0] + 0.98, y(ka), p[2] + 0.42], dr: V3 = [p[0] - 0.98, y(kb), p[2] + 0.42], pose = saisir(p, 0, E, base, { g, d: dr }, 1);
  const a = zz(p, 0, pose, F("normal", "haut", "rire", [0, 0], ["joues"]), { ouv: 1.1, n: undefined }, EQ.turin), s = a.sq as ReturnType<typeof squelette>, H = (c: "g" | "d"): M4 => { const m = pt(mainDe(s, c), [0, 0, 0]); return tr(null, [m[0], m[1] + 0.02, m[2]], [0, 0, 0]); };
  return { a, M: [H("g"), H("d")] };
}

// ================================================================== LA PLACETTE, 23 HEURES
/** Zidane (0) et cinq amis ; le jeu tourne : passes au sol, tout le monde touche le ballon. */
const PLACES: Array<[number, number]> = [[3.5, -1.6], [0.8, -0.9], [6.7, -0.9], [-1.0, 2.6], [9.0, 1.5], [0.9, 5.7]];
const SUITE = [0, 2, 1, 0, 3, 2, 0, 1, 4, 0, 2, 3, 0, 4, 1, 0, 5, 2, 0];
const PAS = 0.74;
const cap = (i: number) => Math.atan2(3.6 - PLACES[i][0], 1.9 - PLACES[i][1]) * (i ? 1 : 0);
const T0N = (d: Donnees) => K(d).c(44) + 0.15;
const etape = (d: Donnees, T: number) => { const x = Math.max(0, (T - T0N(d)) / PAS), i = Math.floor(x); return { i, k: x - i, qui: SUITE[i % SUITE.length], vers: SUITE[(i + 1) % SUITE.length] }; };
const pointDe = (i: number): V3 => pointFrappe([PLACES[i][0], 0, PLACES[i][1]], cap(i), "d", E);
export function balleNuit(d: Donnees, T: number): Balle {
  const e = etape(d, T), a = pointDe(e.qui), b = pointDe(e.vers), k = lisse(borne(e.k / 0.62)) * 0.35 + 0.65 * borne(e.k / 0.62), l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return { p: [mel(a[0], b[0], k), R + 0.25 * k * (1 - k), mel(a[2], b[2], k)], rot: [(l * k) / R, Math.atan2(b[0] - a[0], b[2] - a[2]), 0] };
}
function gensNuit(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), A: ActeurM[] = [], b = balleNuit(d, T).p, e = etape(d, T), gros = T >= c(79);
  PLACES.forEach(([x, z], i) => {
    if (gros && i > 2) return;
    const p: V3 = [x, 0, z], ry = cap(i), g = regarde(p, ry, E, [b[0], 0.6, b[2]], 0.85, 0.9); let q = pose0(T, p, ry, E, i, { y: -0.06, torse: 0.1, bg: [-0.35, 0.5, -0.6], bd: [-0.35, 0.5, -0.6] });
    const tk = T0N(d) + (e.k > 0.45 ? e.i + 1 : e.i) * PAS, qui = SUITE[(e.k > 0.45 ? e.i + 1 : e.i) % SUITE.length]; if (qui === i && !gros) q = frappe(T, tk, p, ry, "d", 0.4, E, q);
    if (gros && i === 0) { const h = k01(T, w(85) - 0.18, w(85) + 0.22), r = 0.06 * Math.sin(T * 5) * (1 - h); q = { ...q, bg: [mel(-0.45, -0.75, h) + r, 0.5, mel(-0.75, -1.15, h)], bd: [mel(-0.45, -0.75, h) - r, 0.5, mel(-0.75, -1.15, h)] }; } // gros plan : il rit, puis hausse les épaules sur « C'est tout »
    const rit = i === 0 || (i + Math.floor(T * 0.8)) % 3 === 0;
    if (i === 0) A.push(acteur("zidane", p, ry, E, { ...q, tete: gros ? [0.12 * Math.sin(T * 1.3), mel(0.1, -0.03, k01(T, w(85) - 0.3, w(85))), 0.07 * Math.sin(T * 1.9)] : [g[0] * 0.8, g[1] * 0.6, 0] }, ZZ.soir, gros ? F("normal", "haut", "rire", [0, 0], ["joues", "rides"]) : F("normal", "haut", "sourire", [0, 0.25], ["joues"]), { ouv: gros ? 0.9 + 0.3 * Math.sin(T * 5) : 0 }));
    else A.push(acteur(`ami${i}`, p, ry, [1, 0.98, 1.0, 1.03, 0.97, 1][i], { ...q, tete: g }, { ...COPAINS[(i * 3) % 8], tenue: i % 2 ? "hoodie" : "tshirt", court: false }, rit ? F("joie", "haut", "rire") : F("normal", "haut", "sourire"), { ouv: rit ? 1 : 0, figurant: i > 2 }));
  });
  if (T > c(52) - 0.4 && !gros) {
    const j = trajet([[-4.95, -8.9], [-4.95, -6.2], [-4.6, -4.2]], c(52) - 0.55, 2.3, { ryFin: 0.92 }), m = suit(j, T, 1.04, () => 0, { amp: 0.8 }), arr = k01(T, w(57) - 0.2, w(57) + 0.15), hausse = k01(T, w(77) - 0.15, w(77) + 0.15) * (1 - k01(T, w(78) + 0.1, w(78) + 0.6)), g = regarde(m.p, m.ry, 1.04, [3.5, 1.4, -0.5], arr, 0.8);
    let pose: Pose = { ...m.pose, tete: arr > 0 ? g : m.pose.tete };
    if (hausse > 0) pose = mixP(pose, { ...pose, bg: [-0.75, 0.55, -1.0], bd: [-0.75, 0.55, -1.0], tete: [g[0], -0.1, 0.18] }, hausse);
    A.push(acteur("lippi", m.p, m.ry, 1.04, pose, GENS.lippi, T > w(62) - 0.1 && T < c(65) + 1 ? F("grand", "haut", "o", [0, 0], ["rides"]) : arr > 0.5 ? F("grand", "haut", hausse > 0.3 ? "sourire" : "ferme", [0, 0], ["rides"]) : F("normal", "plat", "sourire", [0, 0], ["rides"]), { ouv: T > w(62) - 0.1 && T < c(65) + 1 ? 0.8 : 0, plus: (L, sq) => { bx(L, [0, 0.72, 0.33], [0.5, 0.62, 0.05], "#FBF8F0", "tissu", [-0.08, 0, 0.04], sq.torse, undefined, false); bx(L, [0, 0.98, 0.28], [0.36, 0.14, 0.14], "#F2EEE4", "tissu", undefined, sq.torse, undefined, false); bx(L, [0.05, 0.5, 0.36], [0.09, 0.07, 0.03], "#C8423A", "tissu", undefined, sq.torse, undefined, false); } }));
  }
  return A;
}

// ================================================================== L'ÉTÉ 98
const ASSIS: Array<[number, number]> = [[-2.8, -10.62], [-0.98, -10.62], [0.4, -11.22], [1.9, -11.22]];
export function gensRue(T: number, soir: boolean): ActeurM[] {
  const A: ActeurM[] = [];
  if (!soir) {
    ASSIS.forEach(([x, z], i) => { const p: V3 = [x, 0, z], ry = Math.atan2(-1.9 - x, 3.2) * 0.8, v = 0.5 + 0.5 * Math.sin(T * 3 + i * 2); A.push(acteur(`assis${i}`, p, ry, 0.98, { ...assisSur(T, 0.48, 0.98, i, i % 2 ? { bg: [-1.5 - 0.3 * v, 0.04, -1.5], bd: [-1.5 - 0.3 * v, 0.04, -1.5] } : undefined), torse: 0.12, tete: [0.05 * Math.sin(T + i), -0.05, 0] }, [GENS.papa, GENS.accueil, { ...COPAINS[1], haut: "#2448B0" }, { ...COPAINS[5], haut: "#F6F4EE" }][i], i % 2 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire"), { ouv: i % 2 ? 1.1 : 0, posture: "assis", figurant: i > 1 })); });
    [[-3.4, -12.6, 0.3], [-0.6, -12.7, 0], [2.4, -12.8, -0.3]].forEach(([x, z, ry], i) => { const p: V3 = [x, 0, z]; A.push(acteur(`debout${i}`, p, ry, 1, pose0(T, p, ry, 1, i, i === 1 ? { bg: victoire(T).bg, bd: victoire(T).bd } : { bg: [-0.5, 0.2, -1.4], bd: [-0.5, 0.2, -1.4] }), [{ ...COPAINS[0], haut: "#D8323A" }, { ...COPAINS[2], haut: "#2448B0" }, { ...COPAINS[4], haut: "#F6F4EE" }][i], i === 1 ? F("joie", "haut", "rire") : F("normal", "haut", "sourire"), { ouv: i === 1 ? 1.2 : 0, figurant: true })); });
    const m = suit(trajet([[3.6, -14], [2.7, 12]], K0 - 1, 3.6), T, 0.72, () => 0, { amp: 1.4 }); A.push(acteur("gamin", m.p, m.ry, 0.72, m.pose, { ...COPAINS[3], haut: "#F6F4EE" }, F("joie", "haut", "rire"), { ouv: 1, figurant: true, plus: (L, sq) => bx(L, [0, 0.2, -0.36 - 0.06 * Math.sin(T * 9)], [1.0, 1.3, 0.05], "#2448B0", "tissu", [0.25 + 0.12 * Math.sin(T * 9), 0, 0], sq.torse, undefined, false) }));
    return A;
  }
  for (let i = 0; i < 16; i++) { const x = -4.4 + (i % 5) * 2.1 + 0.4 * alea(i * 3), z = -1.6 - Math.floor(i / 5) * 2.0 - 0.5 * alea(i * 5), ry = (alea(i * 7) - 0.5) * 0.8, s = sautille(T, alea(i * 9), 0.42, 0.6 + 0.08 * alea(i)), p: V3 = [x, s.y, z], v = victoire(T, i); if (Math.hypot(x + 1.9, z + 7.2) < 1.8 || Math.abs(x) > 4.6) continue; const sol: V3 = [x, 0, z]; A.push(acteur(`fete${i}`, p, ry, 0.92 + 0.12 * alea(i * 11), s.enLair ? { ...v, jg: [0.1, 0.05, 0.4], jd: [-0.1, 0.05, 0.3], pg: 0.5, pd: 0.5 } : pose0(T, sol, ry, 0.92 + 0.12 * alea(i * 11), i, { y: -0.02 - s.plie, bg: v.bg, bd: v.bd, tete: v.tete }), { ...COPAINS[i % 8], haut: ["#2448B0", "#F6F4EE", "#D8323A"][i % 3] }, F("joie", "haut", "rire"), { ouv: 1.2, figurant: true, etat: { enLair: s.enLair } })); }
  return A;
}
let K0 = 262;
function gensTunnel(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d);
  if (T < c(105)) { // il marche vers la lumière, le 10 dans le dos, puis se retourne
    const tA = w(103) - 0.35, p: V3 = [-0.1, 0, -4.2];
    if (T < tA) { const m = suit(trajet([[0, -10], [p[0], p[2]]], tA - 0.1 - 0.32 - 5.8 / 2.6, 2.6, { ryFin: 0 }), T, E, () => 0, { amp: 1.1 }); return [zz(m.p, m.ry, m.pose, F("normal", "colere", "ferme"))]; }
    const q = pivote(T, tA, tA + 0.6, p, 0, 2.62, E, { ...pose0(T, p, 0, E), y: 0, bg: [-0.15, 0.25, -0.5], bd: [-0.15, 0.25, -0.5] }, 3); return [zz(p, q.ry, { ...q.pose, tete: [0.6 * k01(T, tA - 0.05, tA + 0.25) * (1 - k01(T, tA + 0.35, tA + 0.65)), -0.03, 0] }, F("normal", "colere", "sourire"))];
  }
  if (T < c(116)) { // il revient
    const m = suit(trajet([[0.1, -7.6], [0, 6]], c(113) - 0.5, 3.4), T, E, () => 0, { amp: 1.25 }); return [zz(m.p, m.ry, { ...m.pose, tete: [0, 0.02, 0] }, F("normal", "colere", "ferme", [0, 0], ["sueur"])), ...[-1, 1].map((s, i) => { const n = suit(trajet([[s * 1.5, -9.6], [s * 1.5, 6]], c(113) - 0.5, 3.4), T, E, () => 0, { amp: 1.2, g: i + 1 }); return joueur(`b${i}`, n.p, n.ry, n.pose, EQ.bleus, { n: [8, 15][i], g: 31 + i * 4, figurant: true, face: F("normal", "colere", "ferme") }); })];
  }
  // après le match, devant les micros (les bras de la presse : `microTendu`, dans les effets)
  const p: V3 = [0, 0, -7], tou = k01(T, w(177) - 0.05, w(180)), parle = T > w(172) + 0.4 && T < w(178), rit = T > w(186), b0 = pose0(T, p, 0, E, 0, { tete: [0.1 * Math.sin(T * 2.2) * (1 - tou), mel(0.02, -0.1, tou), 0.05 * Math.sin(T * 1.7)] }), sq = squelette(p, 0, b0, E);
  const pose = saisir(p, 0, E, b0, { d: pt(sq.tete, [-0.47, 0.84, 0.4]) }, tou);
  return [zz(p, 0, pose, tou > 0.5 ? (rit ? F("normal", "haut", "sourire", [0, 0], ["sueur"]) : F("grand", "haut", "o", [-0.3, -0.5], ["sueur"])) : F("normal", "haut", "sourire", [0, 0], ["sueur"]), { ouv: parle ? bavarde(T, w(172) + 0.4, w(178), 2) : tou > 0.5 && !rit ? 0.7 : 0 })];
}
/** Micro à bonnette, cube de couleur unie (jamais de logo). `M` = main. */
export function micro98(L: ListeO, M: M4, c: string): void { const q = pt(M, [0, 0, 0]), R0 = tr(null, q, [-0.5, 0, 0]); cy(L, [0, 0.1, 0], [0.09, 0.5, 0.09], "#22242C", "lisse", undefined, R0, undefined, false); bx(L, [0, 0.28, 0], [0.24, 0.2, 0.24], c, "lisse", undefined, R0, undefined, false); sp(L, [0, 0.46, 0], [0.22, 0.26, 0.22], "#2E3038", "laine", undefined, R0); }
/** Un bras tendu depuis le bord du cadre : manche, main, micro. `a` = épaule (hors champ), `b` = main. */
export function microTendu(L: ListeO, a: V3, b: V3, manche: string, peau: string, c: string): void {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), ry = Math.atan2(b[0] - a[0], b[2] - a[2]), rx = -Math.asin((b[1] - a[1]) / d), M = tr(null, a, [0, ry, 0]), N = tr(M, [0, 0, 0], [rx, 0, 0]);
  bx(L, [0, 0, d * 0.4], [0.3, 0.3, d * 0.8], manche, "tissu", undefined, N, undefined, false); bx(L, [0, 0, d * 0.86], [0.24, 0.24, 0.16], "#F6F4EE", "tissu", undefined, N, undefined, false); bx(L, [0, 0, d], [0.27, 0.27, 0.27], peau, "peau", undefined, N, undefined, false); for (let i = 0; i < 4; i++) bx(L, [0.14, -0.09 + i * 0.062, d + 0.02], [0.06, 0.056, 0.22], peau, "peau", undefined, N, undefined, false);
  micro98(L, tr(null, [b[0], b[1] - 0.02, b[2]]), c);
}
export const CARTE: V3 = [0, 4.6, 8];
/** La main de l'arbitre, seule sur le ciel : manche sombre, avant-bras, poing fermé (quatre doigts, pouce) qui serre le carton. */
export function mainCarton(L: ListeO, d: Donnees, T: number): void {
  const { c, w } = K(d), k = k01(T, c(105) + 0.05, w(109) - 0.75), M = tr(null, [CARTE[0], mel(CARTE[1] - 1.7, CARTE[1], k), CARTE[2]], [-0.06, 0.12, -0.1 + 0.04 * Math.sin(T * 2.2)], 1.05), peau = GENS.arbitre.peau, B = (p: V3, s: V3, c0: string, r?: V3, k0: "peau" | "tissu" = "peau") => bx(L, p, s, c0, k0, r, M, undefined, false);
  B([0, -1.35, 0], [0.4, 1.1, 0.4], "#2A2A30", undefined, "tissu"); B([0, -0.8, 0], [0.44, 0.1, 0.44], "#E8E060", undefined, "tissu"); B([0, -0.48, 0], [0.3, 0.6, 0.3], peau);
  B([0, 0, 0], [0.38, 0.34, 0.36], peau); for (let i = 0; i < 4; i++) B([-0.14 + i * 0.094, 0.0, 0.2], [0.085, 0.27, 0.1], ["#D8A680", "#E2B08A", "#D8A680", "#E2B08A"][i]); B([0.21, 0.09, 0.08], [0.1, 0.28, 0.13], "#D8A680", [0.1, 0, 0.3]);
  bx(L, [0.01, 0.5, 0.06], [0.52, 0.76, 0.05], "#D8222A", "papier", [0, 0, 0.03], M, undefined, false);
}

// ================================================================== LA FINALE
export const LIGNE: Array<[number, number]> = [[1.6, -18], [3.36, -18.1], [5.12, -18], [6.88, -18.1], [8.64, -18], [10.4, -18.1], [12.16, -18]];
const gensBresil = (T: number): ActeurM[] => LIGNE.map(([x, z], i) => { const p: V3 = [x, 0, z]; return joueur(`bresil${i}`, p, 0, pose0(T, p, 0, E, i, { tete: [0.06 * Math.sin(T * 0.8 + i), -0.03, 0], bg: [0.18, 0.06, -0.5], bd: [0.18, 0.06, -0.5] }), i ? EQ.bresil : EQ.gardienVert, { n: undefined, g: [17, 3, 8, 12, 5, 21, 14][i], face: F("normal", i % 3 === 1 ? "colere" : "plat", "ferme"), figurant: i > 4 }); });
/** Petit et le troisième but : il glisse le ballon croisé, au ras du poteau. */
export const TROIS = { balle: [-3.4, R, 33.2] as V3, net: { x: 3.3, y: 0.8 } };
const ry3 = 0.46, o3 = pointFrappe([0, 0, 0], ry3, "g", E), P3: V3 = [TROIS.balle[0] - o3[0], 0, TROIS.balle[2] - o3[2]];
export const tir3 = (d: Donnees) => K(d).w(198) + 0.12;
export const choc3 = (d: Donnees): Choc => ({ t: tir3(d) + 0.5, x: TROIS.net.x, y: TROIS.net.y, force: 0.8 });
const course3 = (d: Donnees) => { const l = 8, t = tir3(d) - 0.4, v = 5.2; return trajet([[P3[0] - Math.sin(ry3) * l, P3[2] - Math.cos(ry3) * l], [P3[0], P3[2]]], t - 0.3 - l / v, v, { ryFin: ry3 }); };
export function balle3(d: Donnees, T: number): Balle {
  const t = tir3(d), ch = choc3(d);
  if (T < t) { const m = suit(course3(d), T, E), k = 0.78 * E + 0.25 * Math.abs(Math.sin(T * 7)) * borne((t - 0.35 - T) * 3), s = Math.sin(ry3), c = Math.cos(ry3), x = m.p[0] + s * k + c * 0.2, z = m.p[2] + c * k - s * 0.2; return { p: T > t - 0.4 ? TROIS.balle : [x, R, z], rot: [z / R, ry3, 0] }; }
  if (T < ch.t) { const k = (T - t) / (ch.t - t); return { p: [mel(TROIS.balle[0], ch.x, k), R + 0.35 * k * (1 - k) + (ch.y - R) * k, mel(TROIS.balle[2], fondNet(ch.y), k)], rot: [k * 26, 0.6, 0] }; }
  return ballonFilet(T, ch);
}
function gensPetit(d: Donnees, T: number): ActeurM[] {
  const t = tir3(d), joie = k01(T, t + 0.65, t + 0.9), m = suit(course3(d), T, E, () => 0, { amp: 1.3 }), v = victoire(T);
  const po = T < t - 0.38 ? m.pose : mixP(frappe(T, t, P3, ry3, "g", 0.9, E, pose0(T, P3, ry3, E)), { ...pose0(T, P3, ry3, E), bg: v.bg, bd: v.bd, tete: v.tete }, joie), g = plongeon(T, t + 0.16, [0.8, 0.05, 38.9], PI + 0.15, -1, 1.6, 0.4, E);
  const A = [joueur("petit", T < t - 0.38 ? m.p : P3, T < t - 0.38 ? m.ry : ry3, po, EQ.bleus, { n: 17, style: BLOND, face: joie > 0.3 ? F("joie", "haut", "rire") : F("normal", "colere", "force"), ouv: joie > 0.3 ? 1.4 : 0 }), joueur("gardien", g.p, g.ry, g.pose, EQ.gardienVert, { n: 1, g: 17, rx: g.rx, posture: g.posture, figurant: true, face: F("grand", "inquiet", "o"), etat: { enLair: T > t + 0.16 } })];
  const s = suit(trajet([[-9.6, 21], [-7.2, 31.5]], t - 2.4, 4.6), T, E, () => 0, { amp: 1.25 }); A.push(joueur("b7", s.p, s.ry, joie > 0.5 && !s.enMarche ? { ...s.pose, bg: v.bg, bd: v.bd } : s.pose, EQ.bleus, { n: 4, g: 34, figurant: true, face: F("joie", "haut", "rire") }));
  const q = suit(trajet([[-1.2, 21.5], [0.2, 31.2]], t - 2.2, 4.3), T, E, () => 0, { amp: 1.2 }); A.push(joueur("d7", q.p, q.ry, q.pose, EQ.bresil, { n: 3, g: 8, figurant: true, face: F("normal", "inquiet", "force") }));
  return A;
}
/** Coupe tenue contre l'épaule gauche, à côté du visage : on voit les deux, à la même taille. */
export function coupeCote(p: V3, ry: number, base: Pose, e: number, T = 0): { pose: Pose; M: M4 } {
  const s = Math.sin(ry), c = Math.cos(ry), W = (x: number, y: number, z: number): V3 => [p[0] + (c * x + s * z) * E, p[1] + y * E, p[2] + (-s * x + c * z) * E], y = 1.86 + 0.03 * Math.sin(T * 4), pose = saisir(p, ry, E, base, { g: W(1.02, y - 0.02, 0.5), d: W(0.5, y - 0.06, 0.62) }, 1);
  return { pose, M: tr(null, W(0.76, y, 0.52), [0, ry - 0.25, 0]) };
}
/** Podium : la France championne. */
export const PODIUM: V3 = [0, 1.35, -7.1];
export function podium(L: ListeO): void {
  bx(L, [0, 0.45, -7.2], [11, 0.9, 1.7], "#F2F0EA", "sans", undefined, null, undefined, "podium"); bx(L, [0, 0.8, -8.9], [11, 1.6, 1.7], "#E4E2DC", "sans", undefined, null, undefined, "podium");
  bx(L, [0, 1.125, -7.15], [1.3, 0.45, 1.3], "#E8C878", "sans", undefined, null, undefined, "marche");
  for (let i = 0; i < 3; i++) bx(L, [-3.45 + i * 3.45, 0.45, -6.33], [3.4, 0.7, 0.06], ["#2448B0", "#FBFBF8", "#D8323A"][i], "lisse", undefined, null, undefined, false);
}
const EQUIPE: Array<[number, number, number]> = [[-4.9, 0, 11], [-3.42, 0, 5], [-1.92, 0, 31], [1.92, 0, 35], [3.42, 0, 38], [4.9, 0, 8], [-4.15, 1, 14], [-2.66, 1, 21], [2.66, 1, 26], [4.15, 1, 17]];
export function coupeOr(d: Donnees, T: number): { p: V3; ry: number; pose: Pose; M: M4; e: number } {
  const { c, w } = K(d), p = PODIUM, e = 0.85;
  if (T >= c(211) && T < c(216)) { const q = coupeCote(p, 0, pose0(T, p, 0, E, 0, { tete: [0.16 + 0.05 * Math.sin(T * 2.4), -0.06, 0.06 * Math.sin(T * 3)] }), e, T); return { p, ry: 0, pose: q.pose, M: q.M, e }; }
  const k = T < c(224) ? 1 : 1 - k01(T, c(224) + 0.1, c(224) + 0.95), mo = T < c(211) ? k01(T, c(204) + 0.05, w(207)) : 1, l = mo * k, q = leveCoupe(p, 0, E, pose0(T, p, 0, E, 0, { tete: [0, mel(T >= c(224) ? 0.32 : 0.02, -0.22, l), 0] }), (T >= c(224) ? mel(-0.24, 1, l) : l) + 0.015 * Math.sin(T * 6) * l, e);
  return { p, ry: 0, pose: q.pose, M: q.M, e };
}
function gensPodium(d: Donnees, T: number, argent = false): ActeurM[] {
  const { c } = K(d), bas = !argent && T >= c(224), A: ActeurM[] = [];
  if (argent) { const t0 = c(268), l = k01(T, t0 + 0.05, t0 + 0.45), p = PODIUM, q = leveCoupe(p, 0, E, pose0(T, p, 0, E, 0, { tete: [0.05 * Math.sin(T * 3), -0.16 * l, 0] }), l, 0.95); A.push(zz(p, 0, q.pose, F("normal", "haut", "rire", [0, 0], ["sueur"]), { ouv: 1.3 })); }
  else { const q = coupeOr(d, T); A.push(zz(q.p, 0, q.pose, bas ? F("normal", "doux", "sourire", [0, 0.75], ["sueur"]) : F("normal", "haut", "rire", [0, 0], ["sueur"]), { ouv: bas ? 0 : 1.3 })); }
  EQUIPE.forEach(([x, r, g], i) => { if (bas && !r && Math.abs(x) < 2) return; const y = r ? 1.6 : 0.9, z = r ? -8.95 : Math.abs(x) < 2 ? -7.66 : -7.3, s = sautille(T, alea(i * 9), 0.3, 0.66), p: V3 = [x, y, z], o1 = 0.1 * Math.sin(T * 5 + i), w1 = { ...pose0(T, p, 0, E, i), bg: [-2.9 + o1, 0.08, -0.12], bd: [-2.9 - o1, 0.08, -0.12] } as Pose, h = bas ? 0 : 1; A.push(joueur(`eq${i}`, [x, y + (h ? s.y : 0), z], 0, h && s.enLair ? { ...w1, jg: [0.1, 0.05, 0.35], jd: [-0.1, 0.05, 0.3], pg: 0.4, pd: 0.4 } : pose0(T, p, 0, E, i, { y: -0.02 - (h ? s.plie : 0), bg: w1.bg, bd: w1.bd, tete: [x > 0 ? -0.25 : 0.25, -0.1, 0] }), EQ.bleus, { g, n: undefined, figurant: true, face: F(i % 3 ? "normal" : "joie", "haut", "rire"), ouv: 1.2, etat: { enLair: h > 0 && s.enLair } })); });
  return A;
}
/** « Là, il l'a réussie » : avec trois coéquipiers, le tableau 2-0 derrière. */
export const ACCOLADE: V3 = [0, 0, -14];
function gensAccolade(d: Donnees, T: number): ActeurM[] {
  const { w } = K(d), A: ActeurM[] = [], rit = 1.1 + 0.3 * Math.sin(T * 6), p = ACCOLADE, hoche = 0.08 * Math.sin(T * 5);
  const deux = k01(T, w(192) - 0.2, w(192) + 0.15), z0 = pose0(T, p, PI, E, 0, { tete: [0.06, hoche, 0.05], bg: [-0.3, 0.3, -0.6], bd: [-0.3, 0.3, -0.6] }); A.push(zz(p, PI, mixP(z0, { ...z0, bg: [-2.98, 0.03, -0.12], bd: [-2.98, 0.03, -0.12] }, deux), F("normal", "haut", "rire", [0, 0], ["sueur", "joues"]), { ouv: rit, etat: { touche: ["b1", "b2"] } }));
  const ep = (x: number): V3 => [p[0] + x, 2.0 * E, p[2]];
  ([["b1", 1.42, PI + 0.22, "d", 31], ["b2", -1.42, PI - 0.22, "g", 35]] as const).forEach(([id, x, ry, m, g]) => { const q: V3 = [x, 0, p[2] + 0.18], b0 = pose0(T, q, ry, E, g, { tete: [x > 0 ? 0.3 : -0.3, 0, 0.05 * Math.sin(T * 4 + g)] }); A.push(joueur(id, q, ry, saisir(q, ry, E, b0, m === "d" ? { d: ep(0.52), g: [x + 0.75, 2.9, q[2] - 0.5] } : { g: ep(-0.52), d: [x - 0.75, 2.9, q[2] - 0.5] }, 1), EQ.bleus, { g, n: g === 31 ? 8 : 15, face: F(g === 31 ? "normal" : "joie", "haut", "rire"), ouv: 1.2, etat: { touche: ["zidane"] } })); });
  return A;
}

// ================================================================== LES COPAINS (stade vide)
export const REVE: V3 = [0, 0, -7.2];
const GOSSES: Array<[number, number]> = [[-1.4, -6.75], [1.4, -6.8], [-2.55, -7.3], [2.6, -7.35], [-1.0, -8.5], [1.05, -8.55]];
const OR_HERBE: V3 = [1.0, 0, -5.75];
export function coupeReve(d: Donnees, T: number): { p: V3; pose: Pose; M: M4; ang: number; alu: boolean; e: number; genou: number; or: V3 } {
  const { c, w } = K(d), p = REVE, e = 0.85, tM = w(235) + 0.12, g = k01(T, c(245) - 0.02, c(245) + 0.01), alu = T >= tM;
  const u = borne((T - (tM - 0.55)) / 1.1), ang = 4 * PI * lisse(u);
  if (g > 0.5) {
    const sB: Pose = { y: -0.27, torse: 0.1, tete: [0.28 * Math.sin((T - c(245)) * 1.1), 0.1, 0], bg: [0], bd: [0], jg: [-1.4, 0.05, 1.4], jd: [0.04, 0.1, 1.57], pg: 0, pd: 1.3 }, sq = squelette(p, 0, sB, E), y = 0.86, b: V3 = [p[0], y, p[2] + 0.82], q: Pose = { ...sB, jg: jambeVers(sq, "g", [p[0] + 0.28, 0, p[2] + 0.62]), bg: brasVers(sq, "g", [b[0] + 0.3, y + 0.05, b[2]]).m, bd: brasVers(sq, "d", [b[0] - 0.3, y + 0.05, b[2]]).m };
    return { p, pose: q, M: tr(null, b, [0, 0.1, 0]), ang: 0, alu: true, e, genou: 1, or: OR_HERBE };
  }
  const q = leveCoupe(p, 0, E, pose0(T, p, 0, E, 0, { tete: [0, 0.32, 0] }), -0.24 + 0.05 * Math.sin(PI * u), e);
  return { p, pose: q.pose, M: q.M, ang, alu, e, genou: 0, or: OR_HERBE };
}
function gensReve(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), q = coupeReve(d, T), A = [zz(q.p, 0, q.pose, q.genou ? F("normal", "doux", "sourire", [0, 0.1], ["joues"]) : T < w(235) ? F("normal", "doux", "sourire", [0, 0.75]) : F("normal", "haut", "sourire", [0, 0.6], ["joues"]), { posture: q.genou ? "genoux" : undefined, etat: { touche: GOSSES.map((_, i) => `gosse${i}`) } })];
  if (T < c(238) - 0.01) return A;
  GOSSES.forEach(([x, z], i) => {
    const g = q.genou && i < 2, X = g ? x * 0.86 : x, Z = g ? z + 0.1 : z, p: V3 = [X, 0, Z], e = ECH.enfant + 0.06 * (i % 3), ry = -Math.sign(x) * (g ? 0.42 : i < 2 ? 0.5 : 0.35), t = pt(q.M, [0, 0.5, 0]), l = regarde(p, ry, e, t, 0.55, 0.5);
    let po = pose0(T, p, ry, e, i, { tete: [l[0], l[1] + 0.03 * Math.sin(T * 3 + i), 0] });
    if (g) po = saisir(p, ry, e, po, x < 0 ? { g: pt(q.M, [-0.27, 0.42, 0.05]) } : { d: pt(q.M, [0.27, 0.42, 0.05]) }, k01(T, w(247), w(248)));
    else if (i > 1) { const v = victoire(T, i); if (i > 3) po = { ...po, bg: v.bg, bd: v.bd }; else po = { ...po, bg: [-0.9, 0.25, -1.3], bd: [-0.9, 0.25, -1.3] }; }
    A.push(acteur(`gosse${i}`, p, ry, e, po, COPAINS[i], i % 2 ? F(i === 3 ? "joie" : "normal", "haut", "rire") : F("grand", "haut", "sourire"), { ouv: i % 2 ? 1 : 0, etat: { touche: ["zidane"] } }));
  });
  return A;
}

// ================================================================== BALLON D'OR, EURO 2000
export const OR_P: V3 = [0, SCENE_Y, -0.6];
export function ballonDor(d: Donnees, T: number): { pose: Pose; M: M4 } {
  const { c } = K(d), p = OR_P, k = k01(T, c(253) + 0.35, c(253) + 1.0), q = leveCoupe(p, 0.12, E, pose0(T, p, 0.12, E, 0, { tete: [-0.1 + 0.05 * Math.sin(T * 2), mel(0.18, -0.06, k), 0] }), -0.3 + 0.08 * k, 1.05);
  return { pose: q.pose, M: q.M };
}
const trajetEuro = (d: Donnees) => trajet([[-3.5, -8], [-1.2, 0], [1.4, 6], [1.0, 15]], K(d).c(260) - 0.3, 4.7);
export function balleEuro(d: Donnees, T: number): Balle { const j = trajetEuro(d), m = suit(j, T, E), q = conduite(T, m.p, m.ry, 4.7, m.s, E); return { p: q.b, rot: q.rot }; }
function gensEuro(d: Donnees, T: number): ActeurM[] {
  const m = suit(trajetEuro(d), T, E, () => 0, { amp: 1.3 }), A = [zz(m.p, m.ry, { ...m.pose, bg: [m.pose.bg[0], 0.5, -0.9], bd: [m.pose.bd[0], 0.5, -0.9], tete: [0, 0.1, 0] }, F("normal", "colere", "ferme", [0, 0.1], ["sueur"]))], t0 = K(d).c(260) - 0.3;
  [[[-1.1, -9.8], [1.2, -0.8], [3.8, 6.2], [3.5, 16], 4.6, 3], [[-5.6, -10], [-3.9, -1], [-1.2, 5], [-1.3, 15], 4.55, 12]].forEach((q, i) => { const n = suit(trajet(q.slice(0, 4) as Array<[number, number]>, t0 - 0.05, q[4] as number), T, E, () => 0, { amp: 1.35, g: i + 1 }); A.push(joueur(`ita${i}`, n.p, n.ry, n.pose, EQ.italie, { n: [5, 8][i], g: q[5] as number, face: F("normal", "colere", "force"), figurant: true })); });
  [[-10, 6, 0.5], [9, 9, -0.4], [6, -6, 0]].forEach(([x, z, ry], i) => { const p: V3 = [x, 0, z]; A.push(joueur(`loin${i}`, p, ry, pose0(T, p, ry, E, i), i === 1 ? EQ.italie : EQ.bleus, { n: 7 + i, g: 31 + i, figurant: true })); });
  return A;
}

// ================================================================== QUI EST LÀ
export function ou98(d: Donnees, T: number): string {
  const { c } = K(d);
  if (T < 100) return "stade";
  if (T < c(13)) return "turin"; if (T < c(37)) return "centre"; if (T < c(44)) return "jour"; if (T < c(87)) return "ruelle"; if (T < c(99)) return "rue98"; if (T < c(105)) return "tunnel"; if (T < c(113)) return "jour"; if (T < c(116)) return "tunnel";
  if (T >= c(172) && T < c(187)) return "tunnel"; if (T >= c(216) && T < c(224)) return "rue98nuit"; if (T >= c(234) && T < c(253)) return "vide"; if (T >= c(253) && T < c(260)) return "scene"; if (T >= c(260)) return "euro";
  return "stade";
}
export function gens98(d: Donnees, T: number): ActeurM[] {
  const { c, o } = K(d); K0 = c(87);
  if (T < 100) {
    const q = uOuv(d, T); if (q) return gensCoin(q.C, q.u, T < o(8) ? [1] : T < o(30) ? [0, 1, 5, 8] : []);
    if (T < o(20)) return gensPied(d, T).A; if (T < o(27)) return vingtDeux(T, "bresil"); return gensMec(d, T);
  }
  if (T < c(13)) return gensCote(d, T); if (T < c(21)) return gensAffiches(d, T); if (T < c(37)) return gensLippi(d, T);
  if (T < c(40)) { const j = jongleur(d, T); return [zz(TOUCHES, 0.1, { ...j.pose, tete: [0, 0.26, 0] }, F("normal", "doux", "sourire", [0, 0.4]), { n: undefined }, EQ.turin)]; }
  if (T < c(44)) return [deuxCoupes(d, T).a];
  if (T < c(87)) return gensNuit(d, T); if (T < c(99)) return gensRue(T, false); if (T < c(105)) return gensTunnel(d, T); if (T < c(113)) return []; if (T < c(116)) return gensTunnel(d, T);
  if (T < c(126)) return vingtDeux(T, "bresil"); if (T < c(129)) return []; if (T < c(138)) return gensBresil(T); if (T < c(140)) return [];
  if (T < c(161)) { const u = uFin1(d, T); return [...gensCoin(C1, u, T < c(152) && T >= c(144) ? [4, 5, 8, -1] : T >= c(155) ? [4, 5, 8] : []), ...(T < c(144) ? [tireur(C1, u)] : [])]; }
  if (T < c(172)) { const u = uFin2(d, T); return [...gensCoin(C2, u, [2, 4]), ...(T < c(164) ? [tireur(C2, u)] : [])]; }
  if (T < c(187)) return gensTunnel(d, T); if (T < c(194)) return gensAccolade(d, T); if (T < c(204)) return gensPetit(d, T); if (T < c(216)) return gensPodium(d, T); if (T < c(224)) return gensRue(T, true); if (T < c(234)) return gensPodium(d, T);
  if (T < c(253)) return gensReve(d, T);
  if (T < c(260)) { const q = ballonDor(d, T); return [acteur("zidane", OR_P, 0.12, E, q.pose, { ...ZZ.coach, coupe: "tonsure" }, F("normal", "haut", "sourire", [0, 0], ["joues"]))]; }
  if (T < c(268)) return gensEuro(d, T);
  return gensPodium(d, T, true);
}
/** Le ballon à l'instant T (null : pas de ballon dans le plan). */
export function balle98(d: Donnees, T: number): Balle | null {
  const { c, o } = K(d);
  if (T < 100) { const q = uOuv(d, T); return q ? balleCoin(q.C, q.u) : T < o(20) ? gensPied(d, T).b : T < o(27) ? { p: [0.4, R, 0], rot: [0, 0, 0] } : null; }
  if (T >= c(37) && T < c(40)) { const j = jongleur(d, T); return { p: j.b, rot: j.rot }; }
  if (T >= c(44) && T < c(87)) return balleNuit(d, T);
  if (T >= c(116) && T < c(126)) return { p: [-25.7, R, 39.7], rot: [0.3, 0.4, 0] };
  if (T >= c(140) && T < c(161)) return balleCoin(C1, uFin1(d, T)); if (T >= c(161) && T < c(172)) return balleCoin(C2, uFin2(d, T)); if (T >= c(194) && T < c(204)) return balle3(d, T); if (T >= c(260) && T < c(268)) return balleEuro(d, T);
  return null;
}
/** Le filet du but +z : instant local et choc. */
export function filet98(d: Donnees, T: number): { t: number; choc?: Choc } {
  const { c } = K(d);
  if (T < 100) { const q = uOuv(d, T); return q ? { t: q.u, choc: chocDe(q.C) } : { t: T }; }
  if (T >= c(140) && T < c(161)) return { t: uFin1(d, T), choc: chocDe(C1) }; if (T >= c(161) && T < c(172)) return { t: uFin2(d, T), choc: chocDe(C2) }; if (T >= c(194) && T < c(204)) return { t: T, choc: choc3(d) };
  return { t: T };
}
/** Trophées dessinés à l'instant T. */
export function coupes98(L: ListeO, d: Donnees, T: number): void {
  const { c } = K(d);
  if (T < 100) return;
  if (T >= c(40) && T < c(44)) deuxCoupes(d, T).M.forEach((M) => coupe(L, M, "argent", 0.8));
  else if ((T >= c(204) && T < c(216)) || (T >= c(224) && T < c(234))) { const q = coupeOr(d, T); coupe(L, q.M, "or", q.e); }
  else if (T >= c(234) && T < c(253)) { const q = coupeReve(d, T); coupe(L, tr(q.M, [0, 0, 0], [0, q.ang, 0]), q.alu ? "carton" : "or", q.e); if (q.genou) { coupe(L, tr(null, [q.or[0], 0.01, q.or[2]], [0, -0.3, 0]), "or", q.e); } }
  else if (T >= c(253) && T < c(260)) ballonOr(L, ballonDor(d, T).M, 1.05);
  else if (T >= c(268)) { const l = k01(T, c(268) + 0.05, c(268) + 0.45), q = leveCoupe(PODIUM, 0, E, pose0(T, PODIUM, 0, E, 0, { tete: [0.05 * Math.sin(T * 3), -0.16 * l, 0] }), l, 0.95); coupe(L, q.M, "argent", 0.95); }
}
