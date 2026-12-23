/** Lieu « kinshasa » — mise en scène : qui est là, à chaque instant, calé sur les mots. PUR. */
import { acteur, type ActeurM, type Face, type Style, F } from "../../../atelier/persos";
import { cut, t, type Donnees } from "../../../atelier/temps";
import { bx, cy, pq, type ListeO } from "../../../atelier/dessin";
import { PI, borne, debout, fen, k01, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, brasVers, mixP, plante, respire, squelette, suit, trajet, regarde } from "../../../physique/mouvement";
import { ALI, LUI } from "../../commun";
import { ceinture } from "./gants";
import { SOL, chuteLente, duo, mel3, seul, teteDe, temps, type Boxe, type Frappe } from "./boxe";
import { ALT, FRA } from "./decor";
import { texRound } from "./toile";

// ------------------------------------------------------------------ Instants
const m = new WeakMap<Donnees, ReturnType<typeof calc>>();
function calc(d: Donnees) {
  const c = (k: number) => cut(d, 5, k), o = (k: number) => cut(d, 0, k), w = (k: number) => t(d, 5, k) - d.dec, w0 = (k: number) => t(d, 0, k) - d.dec;
  return { c, o, w, w0 };
}
/** `c(k)` / `o(k)` : coupe sur le mot k du chapitre 5 / de l'ouverture ; `w(k)` / `w0(k)` : début du mot. */
export const K = (d: Donnees) => { let r = m.get(d); if (!r) m.set(d, (r = calc(d))); return r; };

// ------------------------------------------------------------------ Styles et visages
export const ST = {
  ali: { ...ALI.adulte, bas: "#D6D2C6", pied: "#D2CEC2", c3: "#9E1E26" } as Style,
  robe: { ...ALI.peignoir, haut: "#D8D4C8", bas: "#D6D2C6", pied: "#D2CEC2", c3: "#9E1E26" } as Style,
  foreman: { ...LUI.foreman, bas: "#A81C28", pied: "#CFCBC2", c3: "#B4202A" } as Style,
  frazier: { ...LUI.frazier, c2: "#D8B048" } as Style,
  spinks: { ...LUI.spinks, bas: "#D2CEC4", pied: "#D2CEC2" } as Style,
  arbitre: LUI.arbitre as Style,
  coin: { ...LUI.coin, haut: "#D8D2C2" } as Style,
  coach: { ...LUI.coin, peau: "#8A5A3C", poil: "#8E8A86", coupe: "couronne", haut: "#E4D8B8", c2: "#7A2A22", bas: "#3A3028", acc: ["lunettes"] } as Style,
};
/** Battement de paupières. */
const cil = (T: number, f: Face, g = 0): Face => ((T + g * 1.37) % 3.1 < 0.11 ? { ...f, yeux: "ferme" } : f);
const CALME = F("plisse", "plat", "ferme"), MALIN = F("plisse", "haut", "doux"), PIEGE = F("plisse", "haut", "sourire");
const FORCE = F("plisse", "colere", "pince"), CRI = F("plisse", "colere", "force");
export const E_ALI = 1.02, E_FOR = 1.1, E_FRA = 0.99;

// ------------------------------------------------------------------ L'homme adossé aux cordes
const CORDE_X = -3.4;
function aliCordes(T: number, face: Face, o: Partial<Boxe> = {}): Boxe {
  return { id: "ali", ech: E_ALI, style: ST.ali, face, pos: () => [CORDE_X, SOL, 0.03 * Math.sin(T * 0.9)], ry: () => PI / 2, rx: -0.27, torse: 0.07, roulis: 0.045 * Math.sin(T * 1.9), y: -0.17, regard: [-1.7, SOL + 2.75, 0], garde: 1, recul: 0.26, avance: 0.1, large: 0.3, cordes: true, souffle: 0.3, ...o };
}
/** Pour un direct il recule d'un demi-pas (bras tendu), pour un crochet il colle. */
const recule = (x: number, F1: Frappe[]) => F1.reduce((s, c) => Math.max(s, c.de === "foreman" && c.genre === "direct" ? fen(x, c.t - 0.55, c.t - 0.22, c.t + 0.12, c.t + 0.5) : 0), 0);
function foremanFrappe(T: number, face: Face, F1: Frappe[] = [], o: Partial<Boxe> = {}): Boxe {
  return { id: "foreman", ech: E_FOR, style: ST.foreman, face, pos: (x) => [-1.5 + 0.58 * recule(x, F1) + 0.05 * Math.sin(x * 1.3), SOL, 0.1 * Math.sin(x * 0.8)], ry: () => -PI / 2, torse: 0.2, y: -0.15, regard: [-3.6, SOL + 2.35, 0], garde: 0.45, avance: 0.28, souffle: 0.5, ...o };
}
type C = [number, "g" | "d", Frappe["genre"], Frappe["but"], number, number?];
const coups = (l: C[]): Frappe[] => l.map(([q, cote, genre, but, force, aller]) => ({ t: q, de: "foreman", cote, genre, but, force, aller: aller ?? (genre === "crochet" ? 0.19 : 0.16) }));
/** Ouverture : le premier coup part au ralenti. Temps du combat = temps de la vidéo après 1,35 s. */
export const OUV: Frappe[] = [
  { t: 0.95, de: "foreman", cote: "g", genre: "direct", but: "gants", force: 1.35, aller: 0.24, dec: [0, 0.02, 0.05], tient: 0.08 },
  ...coups([[1.72, "d", "crochet", "flanc", 1], [2.38, "g", "crochet", "gants", 1.25], [2.86, "d", "crochet", "flanc", 1.1], [3.2, "g", "direct", "gants", 0.8], [3.86, "d", "direct", "glisse", 0.7], [5.0, "g", "direct", "gants", 1.2, 0.2], [5.75, "g", "crochet", "gants", 1.1], [6.95, "g", "crochet", "flanc", 1.2], [7.5, "d", "crochet", "gants", 1.4, 0.22], [8.25, "g", "direct", "gants", 1], [8.75, "d", "crochet", "flanc", 1.1], [9.5, "g", "crochet", "gants", 1.2], [10.0, "d", "crochet", "flanc", 1.1], [10.55, "g", "direct", "gants", 1.1], [11.05, "d", "crochet", "gants", 1.2], [11.85, "g", "direct", "glisse", 0.8], [12.5, "d", "direct", "glisse", 0.7], [15.95, "g", "crochet", "gants", 1.1], [16.5, "d", "crochet", "flanc", 1.1]]),
];
export const tauOuv = (T: number): number => temps([[0, 0.70], [0.72, 0.84], [0.93, 0.945], [1.08, 1.0], [1.35, 1.35]], T);
function ouverture(d: Donnees, T: number): ActeurM[] {
  const { w0, o } = K(d), u = tauOuv(T);
  const visage = T < o(6) ? CALME : T < o(7) ? { ...MALIN, regard: [0.4, 0] as [number, number] } : T < o(28) ? CALME : T < w0(34) ? { ...CALME, bouche: "doux" as const } : T < o(41) ? PIEGE : CALME;
  const ouvre = fen(T, w0(33), w0(35), o(41), o(41) + 0.1);
  const a = aliCordes(u, cil(T + 0.7, visage), { garde: T < 1.5 ? 0.98 : mel(1.02, 0.72, ouvre), tete: [0.05 * Math.sin(u * 1.3), -0.04 * ouvre, 0.09 * ouvre] });
  // il souffle un instant, à deux pas, pendant qu'on dit le nom de son adversaire
  const f = foremanFrappe(u, FORCE, OUV), re = fen(T, w0(35), w0(36) + 0.2, w0(40), o(41) + 0.1), p0 = f.pos;
  f.pos = (x) => { const q = p0(x), k = fen(x, w0(35), w0(36) + 0.2, w0(40), o(41) + 0.1); return [q[0] + 1.05 * k, q[1], q[2] - 0.75 * k]; };
  f.souffle = mel(0.5, 0.95, re);
  return duo(u, a, f, OUV);
}

// ------------------------------------------------------------------ Kinshasa, chapitre 5
export const listeCorde = (d: Donnees): Frappe[] => { const { w } = K(d); return coups([
  [w(75) + 0.35, "g", "crochet", "flanc", 1], [w(78) + 0.08, "d", "crochet", "gants", 1.4, 0.22], [w(80) + 0.12, "g", "crochet", "gants", 1.2], [w(80) + 0.52, "d", "crochet", "flanc", 1.1], [w(82) + 0.1, "d", "crochet", "gants", 1.25], [w(83) + 0.14, "g", "direct", "gants", 1.2], [w(83) + 0.48, "d", "crochet", "flanc", 1],
  [w(86) + 0.06, "g", "crochet", "gants", 1.5, 0.24], [w(87) + 0.02, "d", "crochet", "flanc", 1.2], [w(90) - 0.02, "g", "direct", "glisse", 1], [w(90) + 0.5, "d", "direct", "glisse", 0.9],
  [w(92) - 0.2, "g", "crochet", "gants", 1.3], [w(92) + 0.18, "d", "crochet", "vide", 1.2], [w(95), "g", "crochet", "flanc", 1.2], [w(96) + 0.22, "d", "crochet", "gants", 1.4], [w(98) + 0.05, "g", "direct", "vide", 1.2], [w(100) + 0.02, "d", "direct", "gants", 1.2], [w(100) + 0.46, "g", "crochet", "flanc", 1.2],
  [w(102) + 0.25, "d", "direct", "glisse", 0.8], [w(105) + 0.2, "g", "direct", "gants", 0.7, 0.24], [w(110) + 0.18, "d", "crochet", "gants", 1, 0.26], [w(110) + 0.72, "g", "crochet", "flanc", 0.9, 0.26], [w(112) - 0.1, "d", "crochet", "gants", 0.8, 0.28],
  [w(113) + 0.32, "d", "crochet", "vide", 1.5, 0.3],
]); };
const sousCordes = (d: Donnees, T: number, F1 = listeCorde(d)): ActeurM[] => {
  const { c, w } = K(d);
  const visage = T < c(101) ? CALME : { ...(T > w(106) ? MALIN : CALME), regard: [0.5 * Math.sin(T * 3.4), 0] as [number, number] };
  const fat = k01(T, w(92), w(112));
  const a = aliCordes(T, cil(T, visage, 1), { garde: T < c(101) ? 1.12 : T < c(111) ? 0.86 : 1.05 });
  return duo(T, a, foremanFrappe(T, { ...(fat > 0.5 ? CRI : FORCE), traits: fat > 0.3 ? ["sueur"] : [] }, F1, { souffle: mel(0.4, 1, fat), torse: mel(0.2, 0.32, fat), garde: mel(0.48, 0.3, fat) }), F1);
};
/** Il danse, puis recule tout seul jusque dans les cordes. */
function reculade(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), t0 = c(59), tr0 = w(64), tb = w(69) - 0.05;
  const pa = (x: number): V3 => { const a = x - t0, k = k01(x, tr0, tb), dz = 1 - k01(x, tr0 - 0.3, tr0 + 0.5); return [mel(-0.95 + 0.3 * Math.sin(a * 2.1) * dz, CORDE_X, k), SOL, mel(0.75 * Math.sin(a * 2.6) * dz, 0, k)]; };
  const pf = (x: number): V3 => { const k = k01(x, tr0 + 0.35, w(71) + 0.2), a = x - t0; return [mel(1.45, -1.5, k), SOL, mel(0.3 * Math.sin(a * 1.6), 0, k)]; };
  const k = k01(T, tb - 0.12, tb + 0.28), z = T > tb ? Math.exp(-(T - tb) / 0.3) * Math.sin((T - tb) * 13) : 0, ferme = k01(T, w(71), w(73) + 0.1);
  const face = T < w(65) ? F("normal", "plat", "pince") : MALIN;
  const a: Boxe = { ...aliCordes(T, cil(T, face)), pos: pa, ry: (x) => PI / 2 + 0.25 * Math.sin((x - t0) * 2.6) * (1 - k01(x, tr0, tb)), rx: -0.27 * k - 0.07 * z, torse: mel(0.16, 0.07, k), regard: [pf(T)[0], SOL + 2.75, pf(T)[2]], garde: mel(0.45, 1.25, ferme), recul: 0.26 * k, avance: mel(0.24, 0.1, k), danse: 1 - k01(T, tr0, tb), cycle: mel(0.42, 0.42, k) };
  const f: Boxe = foremanFrappe(T, FORCE, [], { pos: pf, regard: teteDe(seul(T, a)), cycle: 0.5, garde: 0.7 });
  return duo(T, a, f, []);
}
// ---- Huitième round
const A8: V3 = [-1.78, SOL, 0.46], F8: V3 = [0.08, SOL, 0.08], RY8 = Math.atan2(F8[0] - A8[0], F8[2] - A8[2]);
export const FINAL = (d: Donnees): Frappe[] => { const { w } = K(d); return [
  { t: w(113) + 0.32, de: "foreman", cote: "d", genre: "crochet", but: "vide", force: 1.5, aller: 0.3, dec: [0, 0.35, 0] },
  { t: w(118) - 0.12, de: "ali", cote: "g", genre: "direct", but: "gants", force: 0.8, aller: 0.12 },
  { t: w(119) + 0.2, de: "ali", cote: "g", genre: "crochet", but: "tete", force: 1.05, aller: 0.15 },
  { t: w(121) + 0.18, de: "ali", cote: "d", genre: "direct", but: "tete", force: 1.6, aller: 0.17, tient: 0.09 },
]; };
export const tKO = (d: Donnees) => ({ droite: K(d).w(121) + 0.18, part: K(d).w(121) + 0.62, sol: K(d).w(127) + 0.04 });
/** Ralenti : le temps se fige presque au contact de la droite, puis reprend quand le dos touche le tapis. */
export const tauFin = (d: Donnees, T: number): number => { const { droite: a, sol: b } = tKO(d); return temps([[a - 0.02, a - 0.02], [a + 0.1, a + 0.045], [a + 0.45, a + 0.12], [b - 0.5, a + 0.42], [b, a + 0.75], [b + 0.4, a + 1.15]], T); };
function final(d: Donnees, T: number): ActeurM[] {
  const { w } = K(d), u = tauFin(d, T), k = tKO(d), F1 = FINAL(d), sort = w(115), fin = w(118) + 0.12;
  const pa = (x: number): V3 => mel3([CORDE_X, SOL, 0], A8, k01(x, sort, fin)), pf = (x: number): V3 => mel3([-1.5, SOL, 0], F8, k01(x, sort + 0.1, fin));
  const ryA = (x: number) => mel(PI / 2, RY8, k01(x, sort, fin)), z = k01(T, sort - 0.05, sort + 0.4), esq = fen(T, w(113) - 0.1, w(113) + 0.25, w(113) + 0.5, sort + 0.15);
  const arme = k01(T, k.droite + 0.7, k.droite + 1.3) * (1 - k01(T, k.sol + 0.2, k.sol + 1.2));
  const a: Boxe = { ...aliCordes(u, T < sort ? MALIN : F("normal", "colere", "pince")), pos: pa, ry: ryA, rx: -0.27 * (1 - z) - 0.06 * esq, torse: mel(0.07, 0.2, z), roulis: -0.3 * esq, regard: T < k.part ? [pf(u)[0], SOL + 2.7, pf(u)[2]] : [F8[0] + 1.4, SOL + mel(2.4, 0.7, k01(T, k.part, k.sol)), F8[2] - 0.3], garde: mel(1.05, 0.72, z), recul: 0.26 * (1 - z), avance: mel(0.1, 0.27, z), cycle: 0.4, danse: 0.6 * z * (1 - k01(T, k.droite, k.droite + 0.2)), gants: arme > 0 ? { d: [mel(-0.36, -0.62, arme), mel(-0.02, 0.12, arme), mel(0.6, 0.12, arme)] } : undefined };
  const f: Boxe = foremanFrappe(u, { ...(T > k.droite - 0.02 ? F("ferme", "haut", "o") : T > w(119) + 0.18 ? F("grand", "haut", "pince") : CRI), traits: ["sueur"] }, [], { pos: pf, ry: (x) => ryA(x) - PI, regard: undefined, torse: mel(0.32, 0.1, z), souffle: 0.9, garde: mel(0.5, 0.02, k01(T, w(119) + 0.15, w(121))), tete: [0, 0.12, 0], cycle: 0.44 });
  const [xa, xf] = duo(u, a, f, F1);
  if (T < k.part) return [xa, xf];
  // la chute : on repart exactement de la pose qu'il avait
  const u0 = tauFin(d, k.part), dep = duo(u0, { ...a, danse: 0 }, f, F1)[1], q = chuteLente(T, k.part, k.sol, [pf(u0)[0], SOL, pf(u0)[2]], RY8 - PI, E_FOR, dep.pose, ST.foreman.carrure);
  const face = T > k.sol - 0.1 ? F("ferme", "plat", "pince") : F("ferme", "haut", "o");
  return [xa, acteur("foreman", q.p, RY8 - PI, E_FOR, q.pose, ST.foreman, face, { rx: q.rx, posture: q.posture, etat: { enLair: !q.aTerre, glisse: true, recule: true, touche: ["ali"] } })];
}
/** Foreman couché, arbitre penché, Ali debout sous les lampes ; puis la couronne. */
function apres(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), couronne = T >= c(137), g: ActeurM[] = [];
  if (!couronne) {
    const q = chuteLente(T, c(129) - 3, c(129) - 1.5, [1.0, SOL, -1.5], -PI / 2 + 0.25, E_FOR, debout(T), ST.foreman.carrure);
    g.push(acteur("foreman", q.p, -PI / 2 + 0.25, E_FOR, q.pose, ST.foreman, F("ferme", "plat", "pince"), { rx: q.rx, posture: q.posture, etat: { glisse: true } }));
    const pa: V3 = [1.75, SOL, 0.55], b = Math.sin((T - c(129)) * 5.2), po = plante(pa, PI - 0.2, 1, { ...debout(T), torse: 0.62, y: -0.2, tete: [0, 0.1, 0], bd: [-1.9 - 0.75 * Math.max(0, b), 0.12, -0.15], bg: [-0.3, 0.35, -0.5] }, 0.3);
    g.push(acteur("arbitre", pa, PI - 0.2, 1, po, ST.arbitre, F("grand", "plat", "o"), { ouv: b > 0.2 ? 2 : 0, etat: { recule: true } }));
    const l = k01(T, w(131), w(136));
    g.push(seul(T, { id: "ali", ech: E_ALI, style: ST.ali, face: cil(T, l > 0.5 ? F("ferme", "doux", "doux") : F("plisse", "doux", "ferme")), pos: () => [-1.55, SOL, 0.35], ry: () => 0.35, torse: 0.06 - 0.12 * l, y: -0.04, tete: [0, -0.34 * l, 0], garde: mel(0.25, 0.0, l), souffle: 0.95, avance: 0.1, large: 0.27 }));
    return g;
  }
  // couronne : la ceinture passe au-dessus de la tête, bras tendus
  const k = k01(T, c(137) + 0.15, w(139) + 0.15), r = 0.05 * Math.sin(T * 5.5), pA: V3 = [-0.2, SOL, 0.5];
  const b: Boxe = { id: "ali", ech: E_ALI, style: ST.ali, face: k > 0.8 ? F("joie", "haut", "rire") : F("normal", "haut", "sourire"), pos: () => pA, ry: () => 0.15, torse: -0.03 * k, y: -0.03 + 0.03 * Math.abs(Math.sin(T * 5.5)) * k, tete: [0, -0.2 * k, 0], souffle: 0.6, avance: 0.06, large: 0.3, gants: { g: [mel(0.52, 0.56, k), mel(-0.35, 0.92 + r, k), mel(0.72, 0.18, k)], d: [mel(-0.52, -0.56, k), mel(-0.35, 0.92 + r, k), mel(0.72, 0.18, k)] },
    plus: (L, sq) => { const G = pt(sq.coudeG, [0, -0.52, 0.03]), D = pt(sq.coudeD, [0, -0.52, 0.03]), mi: V3 = [(G[0] + D[0]) / 2, (G[1] + D[1]) / 2 + 0.62 * k, (G[2] + D[2]) / 2 + 0.16 * (1 - k)]; ceinture(L, tr(null, mi, [-0.12, 0.15, Math.atan2(G[1] - D[1], G[0] - D[0])]), 1.15); } };
  g.push(seul(T, b));
  const hom = (id: string, p: V3, ry: number, st: Style, leve: number, ph: number, ech = 0.98): ActeurM => { const s = Math.sin(T * 6 + ph); return acteur(id, p, ry, ech, plante(p, ry, ech, { ...debout(T, ph), y: -0.03 - 0.02 * Math.abs(s), bg: mixM([-0.2, 0.1, -0.3], [-2.7 + 0.12 * s, 0.25, -0.3], leve), bd: mixM([-0.2, 0.1, -0.3], [-2.6 - 0.12 * s, 0.25, -0.3], leve), tete: [0, -0.12, 0] }), st, F("joie", "haut", "rire"), { ouv: s > 0 ? 2 : 1, etat: { recule: true } }); };
  g.push(hom("coin1", [-2.35, SOL, -0.25], 0.9, ST.coin, 1, 0), hom("coin2", [1.85, SOL, -0.5], -0.8, { ...ST.coin, peau: "#7A5038", haut: "#C8B890" }, 1, 2));
  // Foreman debout dans son coin, digne, qui regarde le vainqueur
  const pf: V3 = [2.75, SOL, -2.6], ry = Math.atan2(pA[0] - pf[0], pA[2] - pf[2]);
  g.push(acteur("foreman", pf, ry, E_FOR, plante(pf, ry, E_FOR, respire({ ...debout(T), torse: 0.06, tete: [0, 0.1, 0] }, T, 0, 0.5)), ST.foreman, F("bas", "plat", "pince"), {}));
  return g;
}

// ---- Avant le combat
/** Ceinture autour de la taille (short) d'un boxeur. */
const ceintureTaille = (e = 0.86, y = 0.12, z = 0.36) => (L: ListeO, sq: ReturnType<typeof squelette>) => ceinture(L, tr(sq.torse, [0, y, z]), e);
function foremanPose(d: Donnees, T: number): ActeurM {
  const { c, w } = K(d), claque = w(41) + 0.1, p: V3 = [1.1, SOL, -0.9], ry = -0.72;
  const poings = T >= c(37), a = poings ? fen(T, claque - 0.75, claque - 0.28, claque - 0.12, claque) : 0, k = poings ? k01(T, claque - 0.12, claque) : 0, v = T - claque, re = v > 0 ? 0.13 * Math.exp(-v / 0.12) * Math.abs(Math.cos(v * 16)) * Math.min(1, v * 20) : 0;
  const w0 = mel(0.44, 0.92, a), x = mel(w0, 0.27 + re, k), haut = poings ? 0.0 : -0.42, dev = poings ? 0.74 : 0.62;
  const b: Boxe = { id: "foreman", ech: E_FOR, style: ST.foreman, face: cil(T, poings ? FORCE : F("plisse", "colere", "pince"), 2), pos: () => p, ry: () => ry, torse: 0.05 + 0.06 * k, y: -0.05 - 0.05 * k, souffle: 0.35, avance: 0.12, large: 0.33, tete: [0, poings ? 0.12 : 0.02, 0], gants: { g: [x, haut, dev], d: [-x, haut, dev] }, plus: T >= c(30) && T < c(37) ? ceintureTaille(0.95, 0.12, 0.4) : undefined };
  if (T < c(30)) b.gants = { g: [0.86, -0.92, 0.22], d: [-0.86, -0.92, 0.22] };
  if (T >= c(30) && T < c(37)) b.gants = { g: [0.9, -0.95, 0.1], d: [-0.9, -0.95, 0.1] };
  return seul(T, b);
}
const arbitreA = (T: number, p: V3, ry: number, o: { regard?: V3; bg?: Mb; bd?: Mb; ouv?: number } = {}): ActeurM => { const q = plante(p, ry, 1, { ...debout(T, 3), ...(o.bg ? { bg: o.bg } : {}), ...(o.bd ? { bd: o.bd } : {}) }); if (o.regard) q.tete = regarde(p, ry, 1, o.regard); return acteur("arbitre", p, ry, 1, q, ST.arbitre, cil(T, F("normal", "plat", "pince"), 4), { ouv: o.ouv ?? 0, etat: { recule: true } }); };
/** Entrée d'Ali dans l'allée, peignoir blanc, un soigneur devant. */
function entree(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d), t0 = c(10) - 1.5, j = trajet([[3.15, 16.4], [3.2, 6.6]], t0, 2.05), j2 = trajet([[2.6, 14.2], [2.7, 5.2]], t0 - 0.1, 2.05);
  const a = suit(j, T, E_ALI, () => 0, { haut: { bg: [-0.75, 0.2, -1.3], bd: [-0.7, 0.2, -1.35] }, regard: [2, 3, 0] }), b = suit(j2, T, 0.98, () => 0, { amp: 0.8 });
  return [acteur("ali", a.p, a.ry, E_ALI, a.pose, ST.robe, F("normal", "plat", "pince")), acteur("coin1", b.p, b.ry, 0.98, b.pose, ST.coin, F("normal", "plat", "pince"))];
}
/** Danseurs et tambours au pied des tribunes (figurants). */
function fete(T: number): ActeurM[] {
  const P: Array<[number, number, string, string, Style["tenue"], Style["coupe"], string]> = [[-9.9, 10.0, "#E8A83A", "#C83A4A", "robe", "afro", "#F0E4C8"], [-8.5, 11.1, "#3E8E6A", "#2A2A30", "chemise", "court", "#F0D890"], [-7.1, 10.0, "#D8583A", "#E8A83A", "robe", "tresses", "#3E6AA0"], [-5.9, 11.2, "#F0E4C8", "#4A3A2E", "tshirt", "court", "#D8583A"]];
  const r = P.map(([x, z, haut, bas, tenue, coupe, c2], i): ActeurM => {
    const p: V3 = [x, 0, z], ry = PI - 0.1 - 0.12 * (i - 1.5) + 0.22 * Math.sin(T * 3 + i), s = Math.sin(T * 6.4 + i * 1.6), h = Math.abs(Math.sin(T * 3.2 + i * 0.8));
    const pose: Pose = { ...debout(T, i), y: -0.05 - 0.1 * h, roulis: 0.1 * s, torse: 0.08, bg: i % 2 ? [-2.6 + 0.3 * s, 0.35, -0.5] : [-1.2, 0.7 + 0.2 * s, -1.2], bd: i % 2 ? [-2.5 - 0.3 * s, 0.35, -0.5] : [-2.5 + 0.3 * s, 0.3, -0.4], tete: [0.15 * s, -0.12, 0.1 * s] };
    const e = 0.9 + 0.04 * (i % 3);
    return acteur(`danse${i}`, p, ry, e, plante(p, ry, e, pose, 0.27), { peau: ["#6A4430", "#7E5236", "#5E3C2A", "#8A5C3C"][i], poil: "#15100E", coupe, tenue, haut, bas, pied: "#5A3A26", c2, c3: c2, jupe: tenue === "robe" ? bas : undefined, court: tenue === "robe" } as Style, F("joie", "haut", "rire"), { figurant: true, ouv: s > 0 ? 2 : 1 });
  });
  for (let i = 0; i < 2; i++) { // joueurs de tambour
    const p: V3 = [-11.2 + i * 5.5, 0, 9.0], ry = PI + 0.5 - 1.0 * i, s = Math.sin(T * 13 + i * 2), z = Math.sin(T * 13 + i * 2 + PI);
    const pose = plante(p, ry, 0.95, { ...debout(T, i), torse: 0.2, y: -0.1, bg: [-1.05 - 0.28 * Math.max(0, s), 0.05, -0.75], bd: [-1.05 - 0.28 * Math.max(0, z), 0.05, -0.75], tete: [0.12 * Math.sin(T * 3.2), 0.05 * s, 0] }, 0.42);
    r.push(acteur(`tambour${i}`, p, ry, 0.95, pose, { peau: i ? "#6A4430" : "#7E5236", poil: "#15100E", coupe: "court", tenue: "tshirt", haut: i ? "#C83A4A" : "#E8D8A8", bas: "#4A3A2E", pied: "#5A3A26", c2: "#E8A83A" } as Style, F("joie", "haut", "sourire"), { figurant: true, plus: (L) => { const M = tr(null, p, [0, ry, 0]); cy(L, [0, 0.62, 0.92], [0.78, 1.2, 0.78], "#7A4A26", "bois", undefined, M, undefined, false); cy(L, [0, 1.23, 0.92], [0.82, 0.05, 0.82], "#E8DCC0", "cuir", undefined, M, undefined, false); for (const y of [0.3, 0.95]) cy(L, [0, y, 0.92], [0.82, 0.08, 0.82], "#D8A83A", "tissu", undefined, M, undefined, false); } }));
  }
  return r;
}
function faceAFace(T: number): ActeurM[] {
  const a: Boxe = { id: "ali", ech: E_ALI, style: ST.ali, face: cil(T, F("normal", "plat", "pince"), 1), pos: () => [-0.86, SOL, 0], ry: () => PI / 2, torse: 0.03, y: -0.02, regard: [0.8, SOL + 2.9, 0], garde: 0.12, avance: 0.08, souffle: 0.3 };
  const f: Boxe = { id: "foreman", ech: E_FOR, style: ST.foreman, face: cil(T, FORCE, 2), pos: () => [0.86, SOL, 0], ry: () => -PI / 2, torse: 0.09, y: -0.02, regard: [-0.8, SOL + 2.3, 0], garde: 0.12, avance: 0.08, large: 0.33, souffle: 0.4 };
  return [...duo(T, a, f, []), arbitreA(T, [0, SOL, -1.75], 0, { regard: [0.9 * Math.sin(T * 1.6), SOL + 2.6, 0], bg: [-0.7, 0.35, -0.9], bd: [-0.7, 0.35, -0.9], ouv: Math.floor(T * 7) % 3 ? 1 : 0 })];
}
/** Porteur du carton « 8 » au bord du ring. */
export const PORTEUR: V3 = [2.35, 0, 5.75];
function porteur(T: number, n: string): ActeurM {
  const ry = 0.32, b = 0.05 * Math.sin(T * 3), sq = squelette(PORTEUR, ry, { ...debout(T), y: 0 }, 0.96), mi: V3 = pt(sq.torse, [0, 1.86, 0.34]);
  const pose = plante(PORTEUR, ry, 0.96, debout(T)), M = tr(null, [mi[0], mi[1] + 0.68, mi[2]], [0.02, ry + 0.06 * Math.sin(T * 2.2), b]);
  pose.bg = brasVers(sq, "g", pt(M, [0.6, -0.62, -0.02])).m; pose.bd = brasVers(sq, "d", pt(M, [-0.6, -0.62, -0.02])).m;
  return acteur("porteur", PORTEUR, ry, 0.96, pose, { peau: "#6A4430", poil: "#15100E", coupe: "court", tenue: "chemise", haut: "#E4DCC8", bas: "#2E3440", pied: "#1A1A1E", c2: "#FFFFFF", c3: "#B8242C", acc: ["noeud"] } as Style, F("normal", "haut", "pince"), { figurant: true, plus: (L) => { bx(L, [0, 0, -0.03], [1.5, 1.25, 0.05], "#D8D0BC", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.003], [1.46, 1.217], texRound(n), { M, rug: 0.95 }); } });
}

/** « Tu te souviens du tout début ? » : on revoit le premier coup de la vidéo. Rend le temps de l'ouverture pendant ces mots, sinon T. */
export const souvenir = (d: Donnees, T: number): number => { const { c } = K(d); return T >= c(13) && T < c(20) ? T - c(13) + 0.12 : T; };
export function gensBase(d: Donnees, T0: number): ActeurM[] {
  const { c, o } = K(d), T = souvenir(d, T0);
  if (T < 100) return T < o(45) ? ouverture(d, T) : [];
  if (T < c(6)) return [foremanPose(d, T), arbitreA(T, [-0.9, SOL, 0.6], PI / 2)];
  if (T < c(10)) return fete(T);
  if (T < c(13)) return [...entree(d, T), foremanPose(d, T), arbitreA(T, [-1.2, SOL, -0.4], 0.6)];
  const robe = (): ActeurM => seul(T, { id: "ali", ech: E_ALI, style: ST.robe, face: cil(T + 0.9, F("plisse", "plat", "ferme", [0.35, 0])), pos: () => [-2.3, SOL, 1.4], ry: () => 0.75, torse: 0.05, y: -0.03, tete: [0.12 * Math.sin(T * 1.6), 0.03, 0.03 * Math.sin(T * 2.2)], garde: 0.35, souffle: 0.35, avance: 0.1 });
  if (T < c(24)) return [robe(), foremanPose(d, T), arbitreA(T, [-0.9, SOL, -2.4], 0.3, { regard: [1.1, SOL + 2.8, -0.9] })];
  if (T < c(45)) return [foremanPose(d, T)];
  if (T < c(50)) return [robe(), foremanPose(d, c(24) + 0.2)];
  if (T < c(59)) return faceAFace(T);
  if (T < c(74)) return reculade(d, T);
  if (T < c(111)) return sousCordes(d, T);
  if (T < c(113)) return [...sousCordes(d, T), porteur(T, "8")];
  if (T < c(129)) return final(d, T);
  return apres(d, T);
}

// ------------------------------------------------------------------ Manille
const G14 = (d: Donnees): Frappe[] => { const { w } = K(d), l: Array<[number, "ali" | "frazier", "g" | "d", Frappe["genre"], Frappe["but"], number]> = [
  [w(142) + 0.7, "ali", "g", "direct", "gants", 0.8], [w(145) + 0.1, "frazier", "g", "crochet", "flanc", 1],
  [w(157) - 0.12, "ali", "d", "direct", "tete", 0.9], [w(158) + 0.06, "frazier", "g", "crochet", "tete", 1.1], [w(160) - 0.05, "ali", "g", "crochet", "tete", 1], [w(160) + 0.32, "frazier", "d", "crochet", "flanc", 1.1],
  [w(164) - 0.05, "frazier", "g", "crochet", "tete", 1], [w(165) + 0.2, "ali", "d", "crochet", "tete", 1], [w(167) - 0.1, "frazier", "d", "crochet", "flanc", 1], [w(167) + 0.28, "ali", "g", "direct", "tete", 0.9],
]; return l.map(([q, de, cote, genre, but, force]) => ({ t: q, de, cote, genre, but, force, aller: genre === "crochet" ? 0.18 : 0.14 })); };
export const coupsManille = G14;
const EPUISE = F("plisse", "triste", "o", [0, 0], ["sueur"]), DUR = F("plisse", "colere", "pince", [0, 0], ["sueur"]);
const serviette = (L: ListeO, sq: ReturnType<typeof squelette>, cote: "g" | "d", T: number, h = 1) => { const K0 = cote === "g" ? sq.coudeG : sq.coudeD, q = pt(K0, [0, -0.5, 0.1]); for (let i = 0; i < 5; i++) bx(L, [q[0] + 0.07 * Math.sin(T * 7 - i * 0.8) * i, q[1] - 0.12 - i * 0.21 * h, q[2] + 0.05 * Math.cos(T * 6 - i) * i], [0.44, 0.23 * h, 0.045], i === 3 ? "#B83A2A" : "#EFE8D8", "laine", [0.12 * Math.sin(T * 7 - i), 0.5, 0.1 * Math.sin(T * 5 - i)], null, undefined, false); };
export const COIN_F = { ry: -PI * 0.75, coach: [1.4, SOL, 2.72] as V3, arbitre: [-0.7, SOL, 2.2] as V3 };
export function gensManille(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d);
  const A = (o: Partial<Boxe>): Boxe => ({ id: "ali", ech: E_ALI, style: ST.ali, face: DUR, pos: () => [-0.95, SOL, 0], ry: () => PI / 2, torse: 0.2, y: -0.14, garde: 0.7, regard: [0.95, SOL + 2.5, 0], souffle: 0.8, ...o });
  const Z = (o: Partial<Boxe>): Boxe => ({ id: "frazier", ech: E_FRA, style: ST.frazier, face: DUR, pos: () => [0.95, SOL, 0], ry: () => -PI / 2, torse: 0.3, y: -0.2, garde: 0.9, regard: [-0.95, SOL + 2.6, 0], souffle: 0.8, ...o });
  const ph = 0.16 * Math.sin(T * 1.1);
  if (T < c(148)) return [...duo(T, A({ pos: (x) => [-1.05, SOL, 0.25 * Math.sin(x * 1.5)], danse: 0.5, face: F("normal", "colere", "pince") }), Z({ pos: (x) => [0.9, SOL, 0.2 * Math.sin(x * 1.5 + 0.6)] }), G14(d)), arbitreA(T, [0.4, SOL, -2.5], 0.1, { regard: [0, SOL + 2, 0] })];
  if (T < c(156)) return duo(T, A({ pos: () => [-0.84, SOL, 0], torse: 0.06, garde: 0.1, y: -0.03, avance: 0.08, face: cil(T, F("normal", "colere", "pince"), 1), souffle: 0.3 }), Z({ pos: () => [0.84, SOL, 0], torse: 0.1, y: -0.05, garde: 0.1, avance: 0.08, face: cil(T, F("plisse", "colere", "pince"), 2), souffle: 0.3 }), []);
  if (T < c(168)) { const an = 0.5 * (T - c(156)), ro = (x: number, s: number): V3 => { const a = 0.35 * Math.sin((x - c(156)) * 0.7) + PI / 2; return [s * 0.95 * Math.sin(a), SOL, s * 0.95 * Math.cos(a)]; }; void an; const ry = (x: number) => 0.35 * Math.sin((x - c(156)) * 0.7) + PI / 2; return duo(T, A({ pos: (x) => ro(x, -1), ry, regard: [ro(T, 1)[0], SOL + 2.4, ro(T, 1)[2]] }), Z({ pos: (x) => ro(x, 1), ry: (x) => ry(x) - PI, regard: [ro(T, -1)[0], SOL + 2.5, ro(T, -1)[2]] }), G14(d)); }
  // vidés, front contre front
  if (T < c(170)) return duo(T, A({ pos: () => [-1.0 - 0.03 * ph, SOL, 0], face: EPUISE, torse: 0.33, garde: 0.1, y: -0.16, souffle: 1, regard: undefined, tete: [-0.6, 0.26, 0.12], avance: 0.12 }), Z({ pos: () => [1.0 + 0.03 * ph, SOL, 0], face: EPUISE, torse: 0.34, garde: 0.15, y: -0.2, souffle: 1, regard: undefined, tete: [0.6, 0.26, -0.12], avance: 0.12 }), []);
  if (T < c(187)) {
    const stop = w(179), g: ActeurM[] = [], s = k01(T, stop - 0.45, stop + 0.05), pf: V3 = [FRA[0], SOL, FRA[2]], pov = T >= c(180);
    const as = respire(assisSur(T, 0.52, E_FRA, 0, { bg: [-0.5, 0.14, -0.42], bd: [-0.5, 0.14, -0.42] }), T, 0, 0.9);
    if (!pov) { as.tete = [0.5 * k01(T, w(175), w(177)), 0.32 - 0.3 * k01(T, w(175), w(177)) + 0.18 * s, 0]; g.push(acteur("frazier", pf, COIN_F.ry, E_FRA, as, ST.frazier, T > stop ? F("bas", "triste", "pince", [0, 0], ["sueur"]) : F("plisse", "plat", "o", [0, 0], ["sueur"]), { posture: "assis", etat: { saisit: ["tabouret"] } })); }
    const pc = COIN_F.coach, vers = mel(Math.atan2(pf[0] - pc[0], pf[2] - pc[2]), Math.atan2(COIN_F.arbitre[0] - pc[0], COIN_F.arbitre[2] - pc[2]) - 0.35, s), ep = pt(squelette(pf, COIN_F.ry, as, E_FRA).torse, [-0.62, 1.2, 0.12]);
    let q: Pose = plante(pc, vers, 0.97, { ...debout(T, 2), torse: 0.1 * (1 - s), y: -0.03, bd: [-0.25, 0.15, -0.6], bg: [-0.2, 0.1, -0.3], tete: [0, 0.05, 0] });
    if (s < 0.05) { const cq = squelette(pc, vers, q, 0.97); q = { ...q, bg: mixM(brasVers(cq, "g", ep).m, [-0.5, 0.12, -0.9], k01(T, stop - 0.85, stop - 0.5)) }; } else q.bg = mixM([-0.5, 0.12, -0.9], [-2.55 + 0.22 * Math.sin(T * 9), 0.18, -0.2], s); // « stop » : le bras du côté de l'arbitre, jamais devant Frazier
    const non = T > stop ? 0.28 * Math.sin((T - stop) * 11) * Math.exp(-(T - stop) / 0.9) : 0;
    q.tete = s > 0.5 ? [non, 0, 0] : regarde(pc, vers, 0.97, [pf[0], SOL + 1.9, pf[2]]);
    if (pov) { // il se penche vers son boxeur : on le voit par ses yeux
      const p2: V3 = [1.2, SOL, 1.2], r2 = Math.atan2(pf[0] - p2[0], pf[2] - p2[2]);
      q = plante(p2, r2, 0.97, { ...debout(T, 2), torse: 0.34, y: -0.12, bg: [-0.95, 0.25, -0.9], bd: [-1.55 + 0.05 * Math.sin(T * 3), 0.02 + 0.1 * Math.sin(T * 2.3), -0.75], tete: [0.1 * Math.sin(T * 1.7), -0.12, 0.05] });
      g.push(acteur("coach", p2, r2, 0.97, q, ST.coach, F("normal", "triste", "o"), { ouv: Math.floor(T * 6) % 3 ? 1 : 0 }));
    } else g.push(acteur("coach", pc, vers, 0.97, q, ST.coach, s > 0.5 ? F("normal", "triste", "pince") : F("normal", "inquiet", "pince"), { plus: (L, sq) => serviette(L, sq, "d", T, 1), etat: { touche: ["frazier"], recule: true } }));
    const pa = COIN_F.arbitre, st2 = k01(T, stop + 0.1, stop + 0.45), cr = Math.sin(T * 8);
    g.push(arbitreA(T, pov ? [0.1, SOL, -0.4] : pa, Math.atan2(pc[0] - pa[0], pc[2] - pa[2]), { bg: mixM([-0.2, 0.1, -0.3], [-2.2, 0.35 * cr, -0.4], pov ? 0 : st2), bd: mixM([-0.2, 0.1, -0.3], [-2.2, 0.35 * cr, -0.4], pov ? 0 : st2) }));
    return g;
  }
  // Ali se relève, un bras à moitié levé, puis se rassoit, vidé
  const pA: V3 = [ALT[0], SOL, ALT[2]], ry = PI * 0.25, up = k01(T, c(187) + 0.05, w(189) + 0.1) * (1 - k01(T, w(192), w(195) + 0.35)), le = fen(T, w(188), w(189) + 0.15, w(190), w(191) + 0.2);
  const as = respire(assisSur(T, 0.52, E_ALI, 0, { bg: [-0.5, 0.14, -0.35], bd: [-0.5, 0.14, -0.35] }), T, 0, 1), bas = k01(T, w(196), w(203)), pos0: V3 = pA;
  as.torse = mel(0.12, 0.3, bas); as.tete = [0, mel(0.05, 0.42, bas), 0.05 * bas];
  const dv: V3 = [pos0[0] + 0.42 * Math.sin(ry) * up, SOL, pos0[2] + 0.42 * Math.cos(ry) * up];
  let de: Pose = respire({ ...debout(T), torse: 0.12, y: -0.06, tete: [0, 0.12, 0.05], bg: [-0.2, 0.12, -0.4], bd: mixM([-0.2, 0.12, -0.4], [-2.35, 0.25, -0.55], le) }, T, 0, 1);
  de = plante(dv, ry, E_ALI, de);
  const pose = mixP(as, de, up), pieds = { ...pose };
  if (up > 0.02 && up < 0.99) { const sq = squelette(dv, ry, pose, E_ALI), pl = (s: 1 | -1): V3 => [pos0[0] + 0.52 * Math.sin(ry) + Math.cos(ry) * 0.25 * s, SOL, pos0[2] + 0.52 * Math.cos(ry) - Math.sin(ry) * 0.25 * s]; const J = (x: "g" | "d", s: 1 | -1) => brasJambe(sq, x, pl(s)); pieds.jg = J("g", 1); pieds.jd = J("d", -1); pieds.pg = 0; pieds.pd = 0; }
  const f = bas > 0.75 ? F("ferme", "triste", "pince", [0, 0], ["sueur"]) : up > 0.5 ? F("bas", "plat", "o", [0, 0], ["sueur"]) : F("bas", "triste", "o", [0, 0], ["sueur"]);
  const g: ActeurM[] = [acteur("ali", dv, ry, E_ALI, pieds, ST.ali, f, { posture: up < 0.45 ? "assis" : up < 0.8 ? "genoux" : "debout", etat: { saisit: ["tabouret"], glisse: true, recule: true } })];
  const pc: V3 = [ALT[0] + 2.05, SOL, ALT[2] - 0.5], rc = Math.atan2(pA[0] - pc[0], pA[2] - pc[2]), q = plante(pc, rc, 0.98, { ...debout(T, 1), torse: 0.12, bg: [-0.7, 0.1, -0.7], bd: [-0.5, 0.1, -0.6] });
  q.tete = regarde(pc, rc, 0.98, [pA[0], SOL + 1.9, pA[2]]);
  g.push(acteur("coin1", pc, rc, 0.98, q, ST.coin, F("normal", "inquiet", "pince"), { plus: (L, sq) => serviette(L, sq, "d", T * 0.4, 1) }));
  if (T < c(190)) { const pf: V3 = [1.9, SOL, 1.7], rf = -PI * 0.75; g.push(acteur("frazier", pf, rf, E_FRA, plante(pf, rf, E_FRA, respire({ ...debout(T), torse: 0.12, tete: [0, 0.2, 0] }, T, 1, 0.9)), ST.frazier, F("bas", "plat", "pince", [0, 0], ["sueur"]))); }
  return g;
}
import { jambeVers } from "../../../physique/mouvement";
const brasJambe = (sq: ReturnType<typeof squelette>, c: "g" | "d", p: V3): Mb => jambeVers(sq, c, p);

// ------------------------------------------------------------------ 1978
export function gensSpinks(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d);
  if (T < c(219)) { // février : le bras de Spinks se lève
    const k = k01(T, w(213) - 0.1, w(214) + 0.25), h = 0.04 * Math.sin(T * 5), bas = k01(T, w(215), w(217));
    const s = seul(T, { id: "spinks", ech: 1.0, style: ST.spinks, face: F("joie", "haut", "rire"), pos: () => [1.72, SOL, 0], ry: () => 0.12, torse: 0.02, y: -0.03, avance: 0.06, souffle: 0.7, gants: { d: [mel(-0.6, -0.5, k), mel(-0.7, 1.02 + h, k), 0.12], g: [mel(0.6, 0.62, k), mel(-0.7, 0.75 + h, k), 0.2] }, plus: T > w(215) ? ceintureTaille(0.86, 0.12, 0.36) : undefined });
    const g0 = pt(s.sq.coudeD, [0, -0.3, 0]), g: V3 = [g0[0] - 0.3, g0[1], g0[2] - 0.05], pr: V3 = [0.0, SOL, -0.12], qr = plante(pr, 0.05, 1, debout(T, 3)), sq = squelette(pr, 0.05, qr, 1);
    qr.bg = mixM([-0.1, 0.12, -0.2], brasVers(sq, "g", g).m, k01(T, w(214) + 0.14, w(214) + 0.6)); qr.tete = [0.1, 0, 0];
    const a = seul(T, { id: "ali", ech: E_ALI, style: ST.ali, face: bas > 0.5 ? F("bas", "triste", "pince", [0, 0], ["sueur"]) : F("normal", "plat", "pince", [0, 0], ["sueur"]), pos: () => [-1.78, SOL, 0.15], ry: () => 0.28, torse: 0.06 + 0.1 * bas, y: -0.05, tete: [-0.1, 0.36 * bas, 0], garde: 0, souffle: 0.9, avance: 0.06, gants: { g: [0.72, -0.85, 0.25], d: [-0.72, -0.85, 0.25] } });
    return [a, s, acteur("arbitre", pr, 0.05, 1, qr, ST.arbitre, F("normal", "plat", "pince"), { etat: { touche: ["spinks"] } })];
  }
  if (T < c(226)) { // septembre : celui d'Ali
    const k = k01(T, w(220) - 0.1, w(222) + 0.1), h = 0.05 * Math.sin(T * 6);
    const a = seul(T, { id: "ali", ech: E_ALI, style: ST.ali, face: k > 0.6 ? F("joie", "haut", "rire") : F("normal", "plat", "pince", [0, 0], ["sueur"]), pos: () => [-1.55, SOL, 0.1], ry: () => 0.1, torse: -0.02, y: -0.03 + 0.03 * Math.abs(Math.sin(T * 6)) * k, avance: 0.06, souffle: 0.8, tete: [0, -0.1 * k, 0], gants: { g: [mel(0.6, 0.5, k), mel(-0.7, 1.02 + h, k), 0.12], d: [mel(-0.6, -0.62, k), mel(-0.7, 0.9 - h, k), 0.2] } });
    const g0 = pt(a.sq.coudeG, [0, -0.3, 0]), g: V3 = [g0[0] + 0.3, g0[1], g0[2] - 0.05], pr: V3 = [0.3, SOL, -0.12], qr = plante(pr, -0.05, 1, debout(T, 3)), sq = squelette(pr, -0.05, qr, 1);
    qr.bd = mixM([-0.1, 0.12, -0.2], brasVers(sq, "d", g).m, k01(T, w(221) + 0.14, w(222) + 0.45)); qr.tete = [-0.1, 0, 0];
    const ap = Math.abs(Math.sin(T * 9)) * 0.22, s = seul(T, { id: "spinks", ech: 1.0, style: ST.spinks, face: F("normal", "doux", "doux", [0, 0], ["sueur"]), pos: () => [1.95, SOL, -0.2], ry: () => -0.75, torse: 0.08, y: -0.05, avance: 0.06, souffle: 0.8, regard: [-1.2, SOL + 2.4, 0.1], gants: { g: [0.24 + ap, -0.3, 0.72], d: [-0.24 - ap, -0.3, 0.72] } });
    return [a, s, acteur("arbitre", pr, -0.05, 1, qr, ST.arbitre, F("normal", "haut", "sourire"), { etat: { touche: ["ali"] } })];
  }
  // champion pour la troisième fois : une ceinture à la taille, une brandie dans chaque poing
  const k = k01(T, c(236) + 0.2, w(239)), r = 0.05 * Math.sin(T * 4.4), l = k01(T, w(240) + 0.4, w(240) + 1.6);
  return [seul(T, { id: "ali", ech: E_ALI, style: ST.ali, face: l > 0.5 ? F("ferme", "doux", "sourire") : cil(T, F("normal", "haut", "sourire")), pos: () => [0, SOL, 0.2], ry: () => 0, torse: -0.03, y: -0.02, avance: 0.08, large: 0.3, souffle: 0.5, tete: [0, mel(0.02, -0.16, l), 0], gants: { g: [mel(0.82, 1.02, k), mel(-0.72, 0.72 + r, k), mel(0.4, 0.16, k)], d: [mel(-0.82, -1.02, k), mel(-0.72, 0.72 + r, k), mel(0.4, 0.16, k)] },
    plus: (L, sq) => { ceinture(L, tr(sq.torse, [0, 0.12, 0.37]), 0.95); for (const [q, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as const) { const G = pt(q, [0, -0.52, 0.03]); ceinture(L, tr(null, [G[0] + s * 0.04, G[1] + 0.04, G[2] + 0.36], [-0.1, s * 0.12, s * (0.16 + 0.05 * Math.sin(T * 4.4 + s))]), 0.86); } } })];
}
/** Instants utiles aux effets et aux sons. */
export { borne, plante, regarde };
