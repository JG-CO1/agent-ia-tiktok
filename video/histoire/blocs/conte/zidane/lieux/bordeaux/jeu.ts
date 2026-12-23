/** Lieu « bordeaux » — qui est là, où, dans quelle pose, à chaque instant ; où est le ballon. Toutes les heures viennent des mots (`cles`). PUR. */
import { bx, cy, tube, type ListeO } from "../../../atelier/dessin";
import { F, acteur, paume, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { bavarde, type Donnees } from "../../../atelier/temps";
import { G, PI, alea, borne, debout, k01, lisse, mel, mixP, pt, tr, type M4, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, bond, brasVers, jambeVers, mainDe, plante, regarde, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { ECH, EQ, GENS, R, ZZ, conduite, frappe, jongle, joueur, leveCoupe, plongeon, pointFrappe, roulette, victoire, vol, volee, type Equipe } from "../../commun";
import { K, dansFilet, fondNet, local, mel3, monteTete, pivote, pose0, sautille, type Choc } from "./outils";
import { BANC, TAB, place } from "./stade";
import { CABINE } from "./decor";
import { texFleche } from "./toile";
import { pq } from "../../../atelier/dessin";

export const E = ECH.adulte;
type O = Parameters<typeof joueur>[5];
export type Balle = { p: V3; rot: V3 };
const plat = () => 0;
export const zz = (p: V3, ry: number, pose: Pose, face: Face, o: O = {}, bleu = false): ActeurM => joueur("zidane", p, ry, pose, bleu ? EQ.bleus : EQ.bordeaux, { style: bleu ? ZZ.bleus94 : ZZ.bordeaux, face, ...o });
const fig = (id: string, p: V3, ry: number, pose: Pose, e: Equipe, o: O = {}): ActeurM => joueur(id, p, ry, pose, e, { figurant: true, ...o });
/** Course en ligne droite, pieds posés. */
const court = (T: number, x: number, z: number, ry: number, v: number, tRef: number, g = 0, haut?: Partial<Pose>) => { const s = Math.sin(ry), c = Math.cos(ry), a = 6 * v, b = 5 * v; return suit(trajet([[x - s * a, z - c * a], [x + s * b, z + c * b]], tRef - 6 - 0.18, v), T, E, plat, { amp: 1.3, g, haut }); };

// ================================================================== LES INSTANTS CLÉS
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
function calc(d: Donnees) {
  const { c, w, fin } = K(d);
  const ou: Array<[number, string]> = [[c(0) - 9, "jour"], [c(21), "presse"], [c(31), "vestiaire"], [c(60), "vestnuit"], [c(70), "bleus"], [c(141), "euro"], [c(176), "milan"], [c(192), "finale"], [c(211), "rue"], [c(221), "cabine"]];
  return { c, w, fin, ou, passe: c(5) + 0.92, roul: w(13) - 0.08, cf: w(15) + 0.02, cfN: w(15) + 0.78, vo: w(20) - 0.04, voN: w(20) + 0.25, deux: w(94) + 0.06, main: w(105) - 0.02, leve: w(107) - 0.08, egal: w(120) + 0.24, tete: w(129) + 0.06, teteN: w(129) + 0.36, gauche: w(135) - 0.02, gaucheN: w(135) + 0.46, lampes: w(144) - 0.12, tir: w(168) + 0.02, filet: w(168) + 2.78, milan2: w(181) + 0.32, trois: [w(189) + 0.02, w(189) + 0.2, w(189) + 0.38], trois3: w(190) + 0.12, vu: w(207) + 0.02, arret: w(213) + 0.62, prend: w(218) + 0.12, dos: w(229) - 0.05 };
}
export const cles = (d: Donnees) => { let r = memo.get(d); if (!r) memo.set(d, (r = calc(d))); return r; };
export const ouBx = (d: Donnees, T: number): string => { const o = cles(d).ou; let r = o[0][1]; for (const [t, n] of o) if (T >= t) r = n; return r; };

// ================================================================== LES TROIS SUPPORTERS (les mêmes, du premier match à la finale)
const PAPI: Style = { peau: "#EBC09A", iris: "#4A6A8A", poil: "#D8D4CC", coupe: "couronne", tenue: "veste", haut: "#7A6248", bas: "#4A4438", pied: "#3A2A20", c2: "#F2EEE2", c3: "#2A3A6E", acc: ["beret"] };
const GAMIN: Style = { peau: "#D8A070", iris: "#3A2A20", poil: "#2A1E18", coupe: "petard", tenue: "tshirt", haut: "#2A3A6E", bas: "#5A4634", pied: "#F2EEE4", c2: "#F6F4EE", court: true };
const DAME: Style = { peau: "#F0C8A4", iris: "#5E7A5A", poil: "#8A4A2A", coupe: "carre", tenue: "pull", haut: "#C85A4A", bas: "#3A4458", pied: "#3A2A20", c2: "#F2EEE2" };
export const JUMELLES = (L: ListeO, sq: ActeurM["sq"]): void => { const a = pt(mainDe(sq, "g"), [0, 0, 0]), b = pt(mainDe(sq, "d"), [0, 0, 0]), e = (sq.tete as M4).elements, m = tr(null, mel3(a, b, 0.5)), r = m.elements; for (let i = 0; i < 11; i++) if (i % 4 !== 3) r[i] = e[i]; for (const s of [-1, 1]) { cy(L, [s * 0.13, 0.05, 0.05], [0.2, 0.36, 0.2], "#22242C", "lisse", [PI / 2, 0, 0], m, undefined, false); cy(L, [s * 0.13, 0.05, 0.24], [0.17, 0.03, 0.17], "#7AA0C8", "lisse", [PI / 2, 0, 0], m, undefined, false); } bx(L, [0, 0.05, 0.02], [0.14, 0.1, 0.16], "#3A3E4A", "lisse", undefined, m, undefined, false); };
/** `k` : 0 = tranquilles, 1 = conquis. `cible` : ce qu'ils suivent des yeux. */
export function fans(T: number, cote: 1 | -1, zs: V3, k: number, cible: V3, salue = 0): ActeurM[] {
  const ry = cote > 0 ? -PI / 2 : PI / 2, P = zs.map((z) => place(cote, 0, z)), h = 0.05 * k * Math.max(0, Math.sin(T * 9));
  const tete = (p: V3, e: number): [number, number, number] => regarde(p, ry, e, cible, 1, 1.05), t = Math.sin(T * 8);
  const papi: Partial<Pose> = salue ? { bd: [-2.75, 0.3 + 0.25 * t, -0.25], bg: [-0.7, 0.1, -1.2] } : { bg: [mel(-0.6, -2.45, k), mel(0.15, 0.2, k), mel(-1.2, -2.0, k)], bd: [mel(-0.6, -2.45, k), mel(0.15, 0.2, k), mel(-1.2, -2.0, k)] };
  const gamin: Partial<Pose> = { bg: [mel(-0.8, -2.85, Math.max(k, salue)), 0.35, -0.3], bd: [mel(-0.8, -2.85, Math.max(k, salue)), 0.35, -0.3] };
  const q = P[2], base = pose0(T, q, ry, E, 4), sq = squelette(q, ry, { ...base, tete: tete(q, E) }, E), oeil = (s: number): V3 => pt(sq.tete, [s * 0.3, 0.44, 0.62]), bas = (s: number): V3 => pt(sq.torse, [s * 0.26, 0.55, 0.62]), km = k01(k, 0.05, 0.5);
  const dame = salue ? { ...base, bg: [-2.8, 0.35 - 0.2 * t, -0.2], bd: [-0.7, 0.1, -1.3], tete: tete(q, E) } as Pose : saisir(q, ry, E, { ...base, tete: tete(q, E) }, { g: mel3(oeil(1), bas(1), km), d: mel3(oeil(-1), bas(-1), km) });
  return [
    acteur("papi", P[0], ry, E * 0.97, { ...pose0(T, P[0], ry, E * 0.97, 1, papi), tete: tete(P[0], E) }, PAPI, k > 0.5 ? F("grand", "haut", salue ? "rire" : "o", [0, 0], ["moustache", "rides"]) : F("plisse", "plat", salue ? "sourire" : "ferme", [0, 0], ["moustache", "rides"]), { ouv: k > 0.5 ? 1 : 0 }),
    acteur("gamin", [P[1][0], P[1][1] + h, P[1][2]], ry, 0.74, { ...pose0(T, P[1], ry, 0.74, 2, gamin), tete: tete(P[1], 0.74) }, GAMIN, Math.max(k, salue) > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "haut", "ferme", [0, 0], ["joues"]), { ouv: 1.2, etat: { enLair: k > 0 }, plus: (L, s) => { const a = pt(mainDe(s, "g"), [0, -0.05, 0]), b = pt(mainDe(s, "d"), [0, -0.05, 0]); for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, c = (x: number) => -0.16 * 4 * x * (1 - x) + 0.03 * Math.sin(T * 7 + x * 6); const p1 = mel3(a, b, u), p2 = mel3(a, b, v), m: V3 = mel3(p1, p2, 0.5); bx(L, [m[0], m[1] + c(u + 0.08) - 0.1, m[2]], [0.06, 0.3, Math.hypot(p2[0] - p1[0], p2[2] - p1[2]) + 0.03], i % 2 ? "#F6F4EE" : "#1E2A52", "laine", undefined, null, undefined, false); } } }),
    acteur("dame", q, ry, E * 0.98, dame, DAME, k > 0.4 ? F("grand", "haut", salue ? "rire" : "o") : salue ? F("joie", "haut", "rire") : F("normal", "plat", "ferme"), { ouv: salue || k > 0.4 ? 0.9 : 0, plus: salue ? undefined : JUMELLES }),
  ];
}

// ================================================================== 1992 : LES GENS COMMENCENT À COMPRENDRE
const V1 = 5.4, D1: V3 = [0.2, 0, -1.4], V2 = 6.2;
export const passeZ = (d: Donnees, T: number) => 0.3 + V2 * (T - cles(d).passe);
const R0: V3 = [0, 0, 8];
/** La roulette : arrive en conduite, tourne sur le ballon, repart. */
export function rouletteA(T: number, t0: number): { a: ActeurM; b: Balle } {
  const u = T - t0, face = F("normal", "colere", "ferme", [0, 0.2]);
  if (u <= 0 || u >= 0.7) { const z = u <= 0 ? R0[2] + 5 * u : R0[2] + 1.7 + 5 * (u - 0.7), p: V3 = [0, 0, z], q = conduite(T, p, 0, 5, 15 + (u <= 0 ? 5 * u : 5 * (u - 0.7)), E); return { a: zz(p, 0, q.pose, face, { etat: { glisse: true } }), b: { p: q.b, rot: q.rot } }; }
  const k = u / 0.7, r = roulette(T, t0), p: V3 = [0, 0, R0[2] + 1.7 * k];
  return { a: zz(p, r.ry, r.pose, face, { etat: { glisse: true, apparait: true } }), b: { p: [0.2 * Math.sin(2 * PI * k), R, p[2] + 0.62 * E * (1 - 0.4 * Math.sin(PI * k))], rot: [1.7 * k / R, 3 * k, 0] } };
}
/** Grande fente : une jambe jetée devant (tacle manqué). */
function fente(T: number, p: V3, ry: number, k: number, cible: V3, bras = 0.8): Pose {
  const W = local(p, ry), base: Pose = { ...debout(T), y: -0.13 * k, torse: 0.3 * k, bg: [-0.5, bras, -0.3], bd: [0.4, bras, -0.3], tete: regarde(p, ry, E, cible, 1, 1.15) }, sq = squelette(p, ry, base, E);
  return { ...base, jg: jambeVers(sq, "g", W(0.24, 0, 0.72 * k)), jd: jambeVers(sq, "d", W(-0.26, 0.09 * k, -0.5 * k)), pg: 0, pd: 0.4 * k };
}
export const CF: { b: V3; ry: number; net: { x: number; y: number } } = { b: [3.4, R, 20], ry: 0.3, net: { x: 3.98, y: 3.2 } };
const cfP: V3 = (() => { const o = pointFrappe([0, 0, 0], CF.ry, "d", E); return [CF.b[0] - o[0], 0, CF.b[2] - o[2]]; })();
export function balleCF(d: Donnees, T: number): Balle {
  const { cf, cfN } = cles(d), n = CF.net; if (T <= cf) return { p: CF.b, rot: [0.4, 0.2, 0] };
  if (T >= cfN) return dansFilet(T, { t: cfN, ...n, force: 0.9 });
  const k = (T - cf) / (cfN - cf); return { p: [mel(CF.b[0], n.x, k) + 4 * 2.05 * k * (1 - k), mel(R, n.y, k) + 4 * 1.25 * k * (1 - k), mel(CF.b[2], fondNet(n.y), k)], rot: [6 * k, 14 * k, 0] };
}
const VP: V3 = [-1.4, 0, 30.6], VR = 0.16;
const volA = volee(0, 0, VP, VR, E).ballonA;
export function balleVO(d: Donnees, T: number): Balle {
  const { vo, voN } = cles(d), n = { x: -0.2, y: 1.9 }; if (T >= voN) return dansFilet(T, { t: voN, ...n });
  if (T < vo) { const v = vol(T, vo - 0.75, vo, [-13, 3.4, 27], volA, 1.6); return { p: v.p, rot: v.rot }; }
  const k = (T - vo) / (voN - vo); return { p: [mel(volA[0], n.x, k), mel(volA[1], n.y, k) + 0.4 * k * (1 - k), mel(volA[2], fondNet(n.y), k)], rot: [8 * k, 0, 0] };
}
function gens92(d: Donnees, T: number): { A: ActeurM[]; b: Balle | null } {
  const q = cles(d), { c } = q, A: ActeurM[] = [], suivi = F("normal", "colere", "ferme", [0, 0.1]);
  if (T < c(5)) {
    const p: V3 = [D1[0], 0, D1[2] + V1 * (T - c(5))], m = conduite(T, p, 0, V1, 30 + V1 * (T - c(5)), E); A.push(zz(p, 0, { ...m.pose, tete: [0, -0.02, 0] }, F("normal", "plat", "sourire"), { etat: { glisse: true } }));
    [[-2.3, -3.0], [2.0, -4.2], [4.6, -6.4]].forEach(([x, z], i) => { const g = court(T, x, D1[2] + z, 0, V1, c(5), i); A.push(fig(`ch${i}`, g.p, g.ry, g.pose, EQ.jaune, { g: i * 3 + 2, n: 4 + i, face: F("normal", "colere", "force") })); });
    [[-9, 8, 1], [8, 12, 2], [-3, 18, 3]].forEach(([x, z, g]) => { const P: V3 = [x, 0, z], ry = Math.atan2(p[0] - x, p[2] - z); A.push(fig(`df${g}`, P, ry, pose0(T, P, ry, E, g, { y: -0.06, torse: 0.12, bg: [-0.4, 0.5, -0.6], bd: [-0.4, 0.5, -0.6] }), EQ.jaune, { g: g * 5, n: g + 1 })); });
    return { A, b: { p: m.b, rot: m.rot } };
  }
  if (T < c(12)) {
    const z = passeZ(d, T), p: V3 = [28.3, 0, z], m = conduite(T, p, 0, V2, 30 + V2 * (T - q.passe), E), k = k01(T, q.passe + 0.35, q.passe + 0.8);
    return { A: [zz(p, 0, m.pose, suivi, { etat: { glisse: true } }), ...fans(T, 1, [-1.45, 0.45, 2.35], k, [28.3, 2.2, z])], b: { p: m.b, rot: m.rot } };
  }
  if (T < c(14)) {
    const r = rouletteA(T, q.roul), k = k01(T, q.roul - 0.12, q.roul + 0.22), b = r.b.p, d1: V3 = [-2.15, 0, 9.7], d2: V3 = [1.85, 0, 11.5], k2 = k01(T, q.roul + 0.2, q.roul + 0.55), r1 = mel(2.75, 2.2, k), r2 = -2.7;
    A.push(r.a, fig("d1", d1, r1, fente(T, d1, r1, k, b, 0.5), EQ.jaune, { g: 2, n: 5, face: F("grand", "haut", "o") }), fig("d2", d2, r2, fente(T, d2, r2, k2, b), EQ.jaune, { g: 8, n: 3, face: F("grand", "haut", "o") }));
    return { A, b: r.b };
  }
  if (T < c(19)) {
    const b = balleCF(d, T), P = cfP; A.push(zz(P, CF.ry, { ...frappe(T, q.cf, P, CF.ry, "d", 0.8, E, pose0(T, P, CF.ry, E)) }, F("normal", "colere", "ferme")));
    [-1.32, 0.3, 1.92, 3.54].forEach((x, i) => { const p: V3 = [x, 0, 28.4], h = bond(T, q.cf + 0.16, 0.42), w = pose0(T, p, PI, E, i, { y: -0.03 - h.plie, torse: 0.08, bg: [-0.32, -0.3, -0.75], bd: [-0.32, -0.3, -0.75], tete: regarde(p, PI, E, b.p, 1) }); A.push(fig(`mur${i}`, [x, h.y, 28.4], PI, w, EQ.jaune, { g: i * 4 + 1, n: i + 2, face: F(T > q.cf + 0.2 ? "grand" : "plisse", "inquiet", "pince"), etat: { enLair: h.enLair, touche: [`mur${i - 1}`, `mur${i + 1}`] } })); });
    const g = plongeon(T, q.cf + 0.42, [0.3, 0.05, 39.1], PI, -1, 3.4, 1.0, E); A.push(fig("gardien", g.p, g.ry, g.pose, EQ.gardienVert, { n: 1, g: 17, rx: g.rx, posture: g.posture, face: F("grand", "inquiet", "o"), etat: { enLair: T > q.cf + 0.42 } }));
    return { A, b };
  }
  const b = balleVO(d, T), v = volee(T, q.vo, VP, VR, E), k = k01(T, q.voN + 0.06, q.voN + 0.32), vi = victoire(T, 1); A.push(zz(VP, v.ry, k > 0 ? mixP(v.pose, { ...pose0(T, VP, v.ry, E), bg: vi.bg, bd: vi.bd, tete: [0, -0.18, 0] }, k) : v.pose, T > q.voN ? F("joie", "haut", "rire") : F("normal", "colere", "force"), { ouv: 1.1 }));
  const g = plongeon(T, q.vo + 0.1, [1.9, 0.05, 39.0], PI, 1, 3, 0.7, E); A.push(fig("gardien", g.p, g.ry, g.pose, EQ.gardienVert, { n: 1, g: 17, rx: g.rx, posture: g.posture, face: F("grand", "inquiet", "o"), etat: { enLair: T > q.vo + 0.1 } }));
  [[-5.2, 33.5, 2.9], [3.8, 32.6, 3.5]].forEach(([x, z, ry], i) => { const P: V3 = [x, 0, z]; A.push(fig(`df${i}`, P, ry, pose0(T, P, ry, E, i, T > q.voN ? { bg: [-2.4, 0.3, -2.0], bd: [-2.4, 0.3, -2.0], y: -0.03 } : { bg: [-0.4, 0.6, -0.6], bd: [-0.4, 0.6, -0.6], y: -0.08, torse: 0.15 }), EQ.jaune, { g: i * 7 + 3, n: 3 + i, face: F("grand", "inquiet", "pince") })); });
  return { A, b };
}

// ================================================================== DEVANT LES CAMÉRAS : PERSONNE
const reporter = (haut: string, poil: string, coupe: Style["coupe"], peau: string, o: Partial<Style> = {}): Style => ({ peau, iris: "#3A3A44", poil, coupe, tenue: "veste", haut, bas: "#3A3E4A", pied: "#2A2420", c2: "#F2EEE2", ...o });
export const CAMS: Array<[V3, number]> = [[[-2.7, 0, 1.6], PI - 0.42], [[0.2, 0, 2.3], PI], [[3.0, 0, 1.5], PI + 0.45]];
function gensPresse(d: Donnees, T: number): ActeurM[] {
  const { c, w } = cles(d), A: ActeurM[] = [], b = k01(T, w(25) + 0.1, w(26) + 0.2);
  CAMS.forEach(([p, ry], i) => {
    const s = Math.sin(ry), k = Math.cos(ry), q: V3 = [p[0] - s * 1.02 - k * 0.14, 0, p[2] - k * 1.02 + s * 0.14], leve = i === 1 ? k01(T, c(28) - 0.6, c(28) - 0.2) : i === 2 ? k01(T, c(28) + 0.15, c(28) + 0.4) : 0, base = pose0(T, q, ry, E, i * 2, { y: -0.03, torse: 0.1 - 0.08 * leve, tete: [mel(0.05, i === 1 ? 0.3 : -0.45, leve), mel(0.16, -0.12, leve), 0] });
    const pose = saisir(q, ry, E, base, { d: [p[0] - s * 0.44 - k * 0.24, 1.86, p[2] - k * 0.44 + s * 0.24], ...(i === 2 && leve > 0.02 ? {} : { g: [p[0] + s * 0.1 + k * 0.25, 1.72, p[2] + k * 0.1 - s * 0.25] }) });
    const fatigue = i === 0 ? k01(T, c(28) + 0.1, c(28) + 0.5) : 0;
    A.push(acteur(`cam${i}`, q, ry, E, { ...pose, ...(i === 2 && leve > 0.02 ? { bg: [mel(-0.6, -2.5, leve), 0.25, mel(-0.8, -2.0, leve)] as [number, number, number] } : {}) }, [reporter("#5A6A4A", "#3A2A20", "court", "#EBC09A", { acc: ["casquette"], c3: "#3A4A3A" }), reporter("#3E5A7A", "#8A5E34", "queue", "#F0C8A4", { tenue: "hoodie" }), reporter("#8A4A3A", "#17110F", "afro", "#8A5A3E", { tenue: "chemise" })][i], fatigue > 0.4 ? F("ferme", "triste", "o") : leve > 0.5 ? F("normal", "haut", "pince") : F("normal", "plat", "ferme"), { ouv: fatigue * 1.5 }));
  });
  // la journaliste au carnet regarde sa montre ; le photographe soulève la nappe : personne dessous non plus ; puis il file chercher ailleurs
  const j: V3 = [-4.9, 0, 0.4], jr = 2.5, m = k01(T, c(21) + 0.35, c(21) + 0.8), bj = pose0(T, j, jr, E, 3, { tete: [mel(-0.1, 0.2, m), mel(0, 0.42, m), 0], bg: [mel(-0.5, -1.15, m), mel(0.05, -0.55, m), mel(-0.9, -1.5, m)], bd: [-0.45, 0.05, -1.3] });
  A.push(acteur("journaliste", j, jr, E * 0.96, bj, reporter("#C89A3A", "#2A1E18", "chignon", "#D8A070", { acc: ["lunettes", "montre"], bas: "#2A2E3A" }), F("normal", m > 0.5 ? "haut" : "plat", "pince"), { plus: (L, sq) => { const M = paume(sq, "d", [0, -0.04, 0.12], [0.5, 0, 0]); bx(L, [0, 0, 0], [0.42, 0.04, 0.56], "#F2EEE2", "papier", undefined, M, undefined, false); bx(L, [0, 0.03, -0.24], [0.42, 0.05, 0.08], "#C8323A", "lisse", undefined, M, undefined, false); } }));
  const ph: V3 = [3.35, 0, -0.75], pr = -2.2, bp: Pose = { ...debout(T), y: -0.27 * b, torse: 0.46 * b, tete: [-0.1, 0.35 * b, 0.25 * b], jg: [0], jd: [0], bg: [-0.5, 0.1, -0.6], bd: [-0.5, 0.1, -0.6] }, W = local(ph, pr), sp0 = squelette(ph, pr, bp, E), bp2: Pose = { ...bp, jg: jambeVers(sp0, "g", W(0.25, 0, 0.25 * b)), jd: jambeVers(sp0, "d", W(-0.25, 0.09 * b, -0.35 * b)), pg: 0, pd: 0.4 * b };
  if (T < c(28)) A.push(acteur("photographe", ph, pr, E, saisir(ph, pr, E, bp2, { d: [2.36, mel(1.3, 0.75, b), -1.36] }, k01(T, w(24), w(25))), reporter("#6A5A8A", "#6E4A2C", "boucles", "#F0C8A4", { tenue: "pull" }), F("grand", "haut", "pince"), { plus: (L, sq) => { const M = tr(sq.torse, [0, 0.35, 0.36]); bx(L, [0, 0, 0], [0.42, 0.28, 0.2], "#22242C", "lisse", undefined, M, undefined, false); cy(L, [0, 0, 0.16], [0.24, 0.2, 0.24], "#3A3E4A", "lisse", [PI / 2, 0, 0], M, undefined, false); } }));
  return A;
}

// ================================================================== LE VESTIAIRE
/** Style débraillé d'après-match : maillot marine, tee-shirt blanc ou torse nu. */
const coeq = (g: number, h: number): Style => ({ peau: ["#F0C8A4", "#D8A070", "#7A5038", "#E8B48C", "#A06A44", "#5E3C2A"][g % 6], iris: "#3A3A44", poil: ["#17110F", "#8A5E34", "#120E0C", "#C2934E", "#2A1E18", "#17110F"][g % 6], coupe: (["court", "carre", "afro", "degrade", "boucles", "court"] as const)[g % 6], tenue: "tshirt", haut: ["#1E2A52", "#F6F4EE", "#D8A070"][h], bas: h === 1 ? "#1E2A52" : "#F6F4EE", pied: "#F2EEE4", c2: h ? "#D8D4C8" : "#F6F4EE", court: true });
const TOUR = (() => { const P: Array<[number, number]> = []; for (let i = 0; i < 24 * 5; i++) { const a = (i / 24) * 2 * PI + 0.9; P.push([3.5 * Math.sin(a), -0.15 + 2.95 * Math.cos(a)]); } return P; })();
const T0V = 168.0, tour1 = trajet(TOUR, T0V, 4.6), tour2 = trajet(TOUR, T0V + 0.82, 4.6);
export const PER = 0.62;
/** Serviette tendue d'un point à l'autre, qui pend. */
export function serviette(L: ListeO, a: V3, b: V3, l: number, c: string, T: number, g = 0, creux = 0.25): void {
  const n = 5; for (let i = 0; i < n; i++) { const f = (x: number): V3 => { const p = mel3(a, b, x); return [p[0], p[1] - creux * 4 * x * (1 - x) + 0.05 * Math.sin(T * 11 + x * 5 + g), p[2]]; }, p = f(i / n), q = f((i + 1) / n), m = mel3(p, q, 0.5), d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[2]) || 1e-3, lo = Math.hypot(...d); bx(L, m, [l, 0.06, lo + 0.03], i === 0 || i === n - 1 ? "#7AA0C8" : c, "laine", [-Math.atan2(d[1], h), 0, 0], tr(tr(null, [0, 0, 0]), [0, 0, 0]), undefined, false); const B = L.b[L.b.length - 1]; B.m = tr(tr(null, m, [0, Math.atan2(d[0], d[2]), 0]), [0, 0, 0], [-Math.atan2(d[1], h), 0, 0.25 * Math.sin(T * 6 + i + g)], [l, 0.06, lo + 0.03]); }
}
export const COACH: V3 = [6.75, 0, 1.55];
function gensVestiaire(d: Donnees, T: number): ActeurM[] {
  const q = cles(d), { c, w } = q, A: ActeurM[] = [], O: V3 = [0, 0, 0], j = jongle(T, O, 0, "talon", PER, 1.05, E);
  const talon = T >= c(52) && T < c(56), haut = T >= c(49) && T < c(52);
  A.push(zz(O, 0, { ...j.pose, torse: 0.14, tete: [haut ? -0.42 + 0.04 * Math.sin(T * 2) : talon ? 0.2 : -0.3, 0.02, 0], bg: [-0.12, 0.42 + 0.05 * Math.sin(T * 5), -0.35], bd: [-0.2, 0.5 - 0.05 * Math.sin(T * 5), -0.4] }, F("normal", "plat", "doux"), {}));
  // la poursuite : deux tours par ici, deux tours par là
  const r1 = suit(tour1, T, E, plat, { amp: 1.5, haut: undefined }), r2 = suit(tour2, T, E, plat, { amp: 1.2, g: 2 });
  A.push(acteur("fuit", r1.p, r1.ry, E, { ...r1.pose, bg: [-2.8, 0.35, -0.3], tete: [-0.5, -0.1, 0] }, coeq(2, 1), F("joie", "haut", "rire"), { ouv: 1.4, figurant: true, plus: (L, sq, t) => { const a = pt(mainDe(sq, "g"), [0, -0.05, 0]), s = Math.sin(r1.ry), k = Math.cos(r1.ry); serviette(L, a, [a[0] - s * 1.5, a[1] - 0.1 + 0.15 * Math.sin(t * 9), a[2] - k * 1.5], 0.62, "#F6F4EE", t, 0, 0.05); } }));
  A.push(acteur("poursuit", r2.p, r2.ry, E, { ...r2.pose, bg: [-1.5, 0.1, -0.3], bd: [-1.5, 0.1, -0.3], torse: 0.3 }, coeq(1, 0), F("normal", "haut", "rire"), { ouv: 1.2, figurant: true }));
  // la serviette que deux joueurs se disputent
  const tire = 0.16 * Math.sin(T * 7), s1: V3 = [-5.55, 0, -4.35], s2: V3 = [-3.05, 0, -4.35];
  const pt1 = (t: number): V3 => [-4.75 + t, 1.62, -4.3], pt2 = (t: number): V3 => [-3.85 + t, 1.62, -4.4];
  A.push(acteur("tire1", s1, PI / 2, E, saisir(s1, PI / 2, E, pose0(T, s1, PI / 2, E, 1, { y: -0.1, torse: -0.2 - tire }), { g: [pt1(tire)[0], 1.62, -4.5], d: [pt1(tire)[0], 1.62, -4.1] }), coeq(4, 0), F("plisse", "colere", "force"), { figurant: true, ouv: 0.8 }));
  A.push(acteur("tire2", s2, -PI / 2, E, saisir(s2, -PI / 2, E, pose0(T, s2, -PI / 2, E, 2, { y: -0.1, torse: -0.2 + tire }), { g: [pt2(tire)[0], 1.62, -4.1], d: [pt2(tire)[0], 1.62, -4.5] }), coeq(3, 1), F("joie", "colere", "force"), { figurant: true, ouv: 0.9, plus: (L, _s, t) => serviette(L, pt1(tire), pt2(tire), 0.7, "#F6F4EE", t, 3, 0.06) }));
  // debout sur le banc, il fait tourner sa serviette ; à côté, un autre tape la mesure
  const h = sautille(T, 0, 0.16, 0.5), da: V3 = [-1.5, 0.5 + h.y, -6.05], tq = T * 9; A.push(acteur("danse", da, 0.15, E, pose0(T, da, 0.15, E, 3, { y: -0.02 - h.plie * 0.5, bd: [-2.95, 0.1 + 0.2 * Math.sin(tq), -0.12], bg: [-1.3, 0.6, -0.8 + 0.4 * Math.sin(T * 12)], roulis: 0.1 * Math.sin(T * 6.3) }), coeq(5, 0), F("joie", "haut", "rire"), { figurant: true, ouv: 1.3, etat: { enLair: true }, plus: (L, sq, t) => { const a = pt(mainDe(sq, "d"), [0, -0.05, 0]); serviette(L, a, [a[0] + 1.15 * Math.cos(t * 9), a[1] + 0.5 + 0.12 * Math.sin(t * 18), a[2] + 1.0 * Math.sin(t * 9)], 0.5, "#F2C832", t, 5, -0.05); } }));
  const cl = Math.abs(Math.sin(T * 6.28)); for (const [i, p, ry, g, hh] of [[0, [3.1, 0, -6.05], 0, 0, 1], [1, [7.15, 0, -2.6], -PI / 2, 1, 0], [2, [-7.15, 0, 1.3], PI / 2, 4, 1]] as Array<[number, V3, number, number, number]>) A.push(acteur(`assis${i}`, p, ry, E, { ...assisSur(T, 0.5, E, i, { bg: G.clap(cl), bd: G.clap(cl) }), tete: [0.2 * Math.sin(T * 3 + i), -0.08, 0.1 * Math.sin(T * 6.28)] }, coeq(g, hh), F("joie", "haut", "rire"), { figurant: true, posture: "assis", ouv: 1.1 }));
  // à cloche-pied, une chaussure à la main
  const hc = sautille(T, 0.2, 0.22, 0.46), pc: V3 = [5.1, hc.y, -4.6], bc: Pose = { ...debout(T), y: -0.04 - hc.plie * 0.5, torse: 0.35, tete: [0.2, 0.2, 0.15], jg: [0, 0.02, 0.05], jd: [-1.25, 0.05, 1.55], bg: [-1.1, 0.1, -0.7], bd: [-1.1, 0.0, -0.7] }; A.push(acteur("cloche", pc, -0.7, E, bc, coeq(0, 0), F("grand", "inquiet", "o"), { figurant: true, ouv: 0.8, etat: { enLair: true } }));
  // deux qui se poussent pour passer
  const px = 0.1 * Math.sin(T * 4.4); A.push(acteur("pousse1", [-4.5 + px, 0, 5.2], 0.9, E, pose0(T, [-4.5 + px, 0, 5.2], 0.9, E, 1, { y: -0.06, torse: 0.22, roulis: -0.12, bg: [-0.9, 0.3, -0.9], bd: [-1.35, -0.05, -0.4] }), coeq(1, 0), F("normal", "colere", "rire"), { figurant: true, ouv: 1, etat: { touche: ["pousse2"], glisse: true } }));
  A.push(acteur("pousse2", [-3.05 + px, 0, 6.05], -1.9, E, pose0(T, [-3.05 + px, 0, 6.05], -1.9, E, 2, { y: -0.06, torse: 0.2, roulis: 0.12, bg: [-1.35, -0.05, -0.4], bd: [-0.9, 0.3, -0.9] }), coeq(3, 0), F("plisse", "colere", "rire"), { figurant: true, ouv: 1, etat: { touche: ["pousse1"], glisse: true } }));
  // Rolland Courbis, bras croisés dans l'encadrement ; la serviette lui tombe sur l'épaule, il ne la sent même pas
  const by = j.b[1], ferme = T > w(59) + 0.35; const WC = local(COACH, -PI / 2); A.push(acteur("courbis", COACH, -PI / 2, E * 1.02, saisir(COACH, -PI / 2, E * 1.02, pose0(T, COACH, -PI / 2, E * 1.02, 5, { tete: [0.1, 0.18 - 0.12 * (by - 1.1), 0] }), { g: WC(-0.26, 1.5, 0.6), d: WC(0.26, 1.38, 0.5) }), GENS.courbis, ferme ? F("grand", "haut", "doux", [0, 0.25 - 0.3 * (by - 1.1)], ["rides"]) : F("normal", "haut", "ferme", [0, 0.25 - 0.3 * (by - 1.1)], ["rides"])));
  return A;
}
/** Cap de Zidane la nuit : de trois quarts, pour qu'on voie le ballon passer dans son dos. */
export const RYN = -0.55;
export const jongleBalle = (T: number, ry = 0, h = 1.05): Balle => { const j = jongle(T, [0, 0, 0], ry, "talon", PER, h, E); return { p: j.b, rot: j.rot }; };
export const COACH2: V3 = [7.15, 0, 4.3];
function gensNuit(d: Donnees, T: number): ActeurM[] {
  const O: V3 = [0, 0, 0], j = jongle(T, O, RYN, "talon", PER, 1.05, E), ry = -PI / 2 - 0.12, base: Pose = { ...assisSur(T, 0.5, E, 2), torse: 0.42, tete: [-0.62, 0.02, 0.12] }, sq = squelette(COACH2, ry, base, E), g = pt(sq.tete, [0.2, -0.06, 0.34]), dd = pt(sq.tete, [-0.2, -0.06, 0.34]), by = j.b[1];
  void d;
  return [zz(O, RYN, { ...j.pose, torse: 0.14, tete: [-0.3, 0.02, 0], bg: [-0.12, 0.42, -0.35], bd: [-0.2, 0.5, -0.4] }, F("normal", "plat", "doux")),
    acteur("courbis", COACH2, ry, E, saisir(COACH2, ry, E, base, { g, d: dd }), GENS.courbis, F("grand", "haut", "doux", [0, 0.15 - 0.3 * (by - 1.1)], ["rides"]), { posture: "assis" })];
}

// ================================================================== 1994 : LE PETIT NOUVEAU
export const ZB: V3 = [BANC.x + 0.02, 0, 6.1];
/** Assis sur le banc des Bleus. */
function zBanc(d: Donnees, T: number): ActeurM {
  const { c, leve } = cles(d), W = local(ZB, PI / 2), lacet = T < c(73) ? 1 - k01(T, c(73) - 0.7, c(73) - 0.15) : 0, genou = 0.07 * Math.max(0, Math.sin(T * 17)) * (T >= c(73) && T < c(80) ? 1 : 0.35);
  let ry = PI / 2, p: V3 = ZB, tete: [number, number, number] = [0.12, 0.05, 0], face = F("normal", "inquiet", "ferme", [0, -0.1]), posture: "assis" | undefined = "assis";
  let pose: Pose = assisSur(T, BANC.h, E, 1);
  if (T < c(73)) tete = [-0.1 * lacet, mel(-0.05, 0.1, lacet), 0];
  else if (T < c(80)) { tete = [0.55 * Math.sin((T - c(73)) * 1.7 + 0.2) - 0.1, -0.12, 0]; face = F("grand", "haut", "pince", [0, -0.2], ["sueur"]); }
  else if (T < c(97)) { const k = k01(T, c(88) - 0.95, c(88) - 0.5); ry = PI / 2 + 0.55 * (1 - k); tete = [mel(1.12, 0.05, k), -0.12, 0]; face = F("grand", "haut", "sourire", [0, 0], ["joues"]); }
  else if (T < c(104)) tete = [0, -0.1, 0]; else { face = T > leve ? F("grand", "haut", "sourire") : F("grand", "haut", "o", [0, -0.3]); tete = [0, mel(-0.42, -0.02, k01(T, leve, leve + 0.45)), 0]; }
  const sq0 = squelette(p, ry, { ...pose, torse: 0.05 + 0.85 * lacet }, E), pied = W(0.24, 0, 0.62);
  pose = { ...pose, torse: 0.05 + 0.85 * lacet, tete: [tete[0], tete[1] - 0.75 * lacet, 0], jg: jambeVers(sq0, "g", [pied[0], genou, pied[2]]), pg: genou * 4 };
  if (lacet > 0.02) { const f = W(0.3, 0.42 + 0.05 * Math.sin(T * 9), 0.86); pose = saisir(p, ry, E, pose, { g: [f[0], f[1], f[2] - 0.1], d: [f[0], f[1] - 0.05 * Math.sin(T * 9), f[2] + 0.2] }, lacet); }
  if (T > leve) { const k = k01(T, leve, leve + 0.5); p = [mel(ZB[0], ZB[0] + 0.5, k), 0, ZB[2]]; const deb = pose0(T, p, ry, E, 1), m = mixP(pose, deb, k), G2 = local([ZB[0] + 0.5, 0, ZB[2]], ry), s2 = squelette(p, ry, { ...m, torse: 0.05 + 0.45 * Math.sin(PI * k) }, E); pose = { ...m, tete: [0, mel(tete[1], -0.02, k), 0], torse: 0.05 + 0.45 * Math.sin(PI * k), jg: jambeVers(s2, "g", G2(0.23, 0, 0.06)), jd: jambeVers(s2, "d", G2(-0.23, 0, 0.06)), pg: 0, pd: 0 }; posture = k > 0.5 ? undefined : "assis"; }
  return zz(p, ry, pose, face, { posture, etat: { touche: ["jacquet"], saisit: ["banc"] } }, true);
}
const REMPL: Array<[number, number]> = [[2.9, 3], [8.6, 9]];
function banquette(d: Donnees, T: number, avecZ = true): ActeurM[] {
  const { c } = cles(d), A: ActeurM[] = []; REMPL.forEach(([z, g], i) => { const p: V3 = [BANC.x + 0.02, 0, z]; A.push(fig(`rempl${i}`, p, PI / 2, { ...assisSur(T, BANC.h, E, g, i ? { bg: [-1.35, -0.1, -1.7], bd: [-1.35, -0.1, -1.7] } : undefined), torse: 0.18, tete: [i ? 0.2 : -0.2, T > c(88) && T < c(116) ? 0.2 : 0, 0] }, EQ.bleus, { g, n: undefined, posture: "assis", face: T > c(88) && T < c(116) ? F("normal", "inquiet", "pince") : F("normal", "plat", "ferme") })); });
  if (avecZ) A.push(zBanc(d, T)); return A;
}
const JX = -25.7;
function jacquet(d: Donnees, T: number): ActeurM {
  const { c, main, leve } = cles(d);
  if (T < c(104)) { const m = suit(trajet([[JX, 1.4], [JX, 6.2]], c(97) - 1.2, 2.1, { ry0: 0, ryFin: -PI / 2 }), T, E, plat, { amp: 0.6, haut: { bg: [0.5, -0.22, -0.5], bd: [0.5, -0.22, -0.5], torse: 0.12 } }), k = k01(T, c(104) - 0.95, c(104) - 0.55); return acteur("jacquet", m.p, m.ry, E, { ...m.pose, bg: mixP(m.pose, { ...m.pose, bg: [-0.2, 0.1, -0.2] }, k).bg, bd: mixP(m.pose, { ...m.pose, bd: [-1.2, 0.05, -0.35] }, k).bd, tete: [0, mel(0.12, 0.06, k), 0] }, GENS.jacquet, k > 0.5 ? F("normal", "colere", "ferme", [0, 0.15], ["sueur", "rides"]) : F("plisse", "inquiet", "pince", [0, 0.1], ["sueur", "rides"])); }
  const p: V3 = [ZB[0] + 1.3, 0, ZB[2] - 1.35], ry = -0.75, z = zBanc(d, T).sq, ep = pt(z.torse, [0.42, 1.06, 0.12]), k = k01(T, main - 0.3, main) * (1 - k01(T, leve + 0.62, leve + 0.9)), tape = 0.12 * Math.max(0, Math.sin((T - main) * 14)) * (T > main && T < main + 0.45 ? 1 : 0);
  return acteur("jacquet", p, ry, E, saisir(p, ry, E, pose0(T, p, ry, E, 2, { torse: mel(0.16, 0.02, k01(T, leve - 0.1, leve + 0.3)), tete: [0, mel(0.3, 0.05, k01(T, leve, leve + 0.45)), 0] }), { d: [ep[0], ep[1] + 0.1 + tape, ep[2]] }, k), GENS.jacquet, F("normal", "haut", "sourire", [0, 0.1], ["rides"]), { etat: { touche: ["zidane"] } });
}
export const T94: { P: V3; ry: number; net: { x: number; y: number } } = { P: [0.3, 0, 33.8], ry: 0.32, net: { x: 2.7, y: 1.3 } };
export const F94: { P: V3; ry: number; net: { x: number; y: number } } = { P: [3.0, 0, 21.5], ry: -0.2, net: { x: -3.2, y: 2.4 } };
export const FACE94: V3 = [2, 0, 20], ASSIS94: V3 = [0, 0, 26];
const tete94 = (d: Donnees, T: number) => { const { tete } = cles(d); return monteTete(T, tete, T94.P, T94.ry, 1.5, E, [T94.P[0] - Math.sin(T94.ry) * 6, T94.P[2] - Math.cos(T94.ry) * 6]); };
export function balle94(d: Donnees, T: number): Balle | null {
  const { c, tete, teteN, gauche, gaucheN } = cles(d);
  if (T >= c(126) && T < c(130)) {
    if (T >= teteN) return dansFilet(T, { t: teteN, ...T94.net }); const f = tete94(d, tete).front; if (T < tete) { const v = vol(T, tete - 1.35, tete, [-24, R, 36], f, 2.6); return { p: v.p, rot: v.rot }; }
    const k = (T - tete) / (teteN - tete); return { p: [mel(f[0], T94.net.x, k), mel(f[1], T94.net.y, k), mel(f[2], fondNet(T94.net.y), k)], rot: [7 * k, 0, 0] };
  }
  if (T >= c(130) && T < c(136)) {
    const f = pointFrappe(F94.P, F94.ry, "g", E); if (T >= gaucheN) return dansFilet(T, { t: gaucheN, ...F94.net }); if (T <= gauche) { const u = k01(T, gauche - 0.95, gauche - 0.5); return { p: [f[0] + mel(-0.9, 0, u), R, f[2] - mel(0.1, 0, u)], rot: [0, 0, 2.4 * u] }; }
    const k = (T - gauche) / (gaucheN - gauche); return { p: [mel(f[0], F94.net.x, k), mel(R, F94.net.y, k) + 0.9 * k * (1 - k), mel(f[2], fondNet(F94.net.y), k)], rot: [12 * k, 0, 0] };
  }
  if (T >= c(136) && T < c(141)) { const p = ASSIS94; return { p: [p[0] - 1.55, R, p[2] + 0.9], rot: [0.5, 0.8, 0] }; }
  return null;
}
/** Assis dans l'herbe, jambe gauche tendue vers nous, appuyé sur les mains. */
function assisHerbe(T: number): ActeurM {
  const p = ASSIS94, ry = 0.3, r = Math.sin(T * 2) * 0.02, W = local(p, ry), base: Pose = { y: -0.735, torse: -0.3 + r, tete: [-0.14, 0.24 - r, 0.08], jg: [-1.5, 0.08, 0.06], jd: [-2.1, 0.12, 1.95], pg: -1.15 + 0.1 * Math.sin(T * 5), pd: 0, bg: [0.95, 0.3, -0.05], bd: [0.95, 0.3, -0.05] }, sq = squelette(p, ry, base, E);
  return zz(p, ry, { ...base, bg: brasVers(sq, "g", W(0.75, 0.12, -0.72)).m, bd: brasVers(sq, "d", W(-0.75, 0.12, -0.72)).m }, F("joie", "haut", "rire", [0, 0], ["joues", "sueur"]), { ouv: 0.9 + 0.3 * Math.sin(T * 9), posture: "assis", etat: { saisit: ["sol"] } }, true);
}
const FLECHE = (L: ListeO, sq: ActeurM["sq"]): void => { const a = pt(mainDe(sq, "g"), [0, 0, 0]), b = pt(mainDe(sq, "d"), [0, 0, 0]), m = mel3(a, b, 0.5), M = tr(null, [m[0], m[1] + 0.5, m[2]], [0, Math.atan2(a[2] - b[2], -(a[0] - b[0])) + PI / 2 + PI / 2, 0]); void M; const N = tr(null, [m[0], m[1] + 0.42, m[2]], [0, PI / 2, 0]); bx(L, [0, 0, 0], [1.16, 1.46, 0.12], "#F2C832", "lisse", undefined, N, undefined, false); for (const s of [1, -1]) pq(L, [0, 0, s * 0.066], [1.06, 1.36], texFleche(), { M: N, r: s < 0 ? [0, PI, 0] : undefined, brut: 1.2 }); };
function gens94(d: Donnees, T: number): ActeurM[] {
  const q = cles(d), { c, w } = q, A: ActeurM[] = [];
  if (T < c(88)) { A.push(...banquette(d, T)); A.push(...fans(T, -1, [4.2, 6.2, 8.2], T < c(80) ? 0.1 : 0, T < c(80) ? [0, 1, 14] : [ZB[0], 2.4, ZB[2]], T < c(80) ? 0 : 1)); return A; }
  if (T < c(97)) return [bonhomme(d, T)];
  if (T < c(109)) {
    A.push(...banquette(d, T), jacquet(d, T)); if (T < c(104)) [[-14, 3.5, 0.6], [-13, 5.4, -1.8], [-15.4, 7.4, 2.4]].forEach(([x, z, ry], i) => { const h = sautille(T, i * 0.2, 0.35), p: V3 = [x, h.y, z]; A.push(fig(`tch${i}`, p, ry, pose0(T, p, ry, E, i, { y: -h.plie * 0.5, bg: G.victoire(0.1 * Math.sin(T * 6)), bd: G.victoire() }), EQ.tcheques, { g: i * 3 + 1, n: i + 7, face: F("joie", "haut", "rire"), ouv: 1.2, etat: { enLair: true } })); }); else A.push(...fans(T, -1, [4.2, 6.2, 8.2], 0, [ZB[0], 2, ZB[2]], T > q.leve ? 1 : 0)); return A;
  }
  if (T < c(116)) {
    const m = court(T, -16.6, 0.4, PI / 2, 6.0, c(109) + 1.0, 0); A.push(zz(m.p, m.ry, { ...m.pose, tete: [0, -0.02, 0] }, F("normal", "colere", "ferme", [0, 0]), {}, true), ...banquette(d, T, false));
    const a: V3 = [-26.4, 0, 2.4], h = brasLeves(T, a, PI / 2); A.push(acteur("arbitre", a, PI / 2, E, h, GENS.arbitre, F("normal", "plat", "ferme"), { plus: FLECHE })); const j: V3 = [JX - 1, 0, 6.4]; A.push(acteur("jacquet", j, PI / 2, E, pose0(T, j, PI / 2, E, 1, { bg: G.croise(), bd: [-1.5, -0.5, -2.1] }), GENS.jacquet, F("normal", "haut", "ferme", [0, 0], ["rides"]))); return A;
  }
  if (T >= c(120) && T < c(126)) return [bonhomme(d, T)];
  if (T < c(120)) {
    const pf = T < c(120) ? null : FACE94; if (pf) { const k = k01(T, c(123) + 0.25, c(123) + 0.6); A.push(zz(pf, 0.15, pose0(T, pf, 0.15, E, 1, { bg: [-0.75 * k, 0.12 + 0.42 * k, -0.2 - 1.0 * k], bd: [-0.75 * k, 0.12 + 0.42 * k, -0.2 - 1.0 * k], tete: [-0.16, 0.02 - 0.06 * k, 0.12 * k], y: 0.0 }), F("normal", k > 0.4 ? "haut" : "plat", "sourire", [0, 0], ["sueur"]), {}, true)); }
    const O: V3 = T < c(120) ? [-19, 0, -1.5] : [-1.6, 0, 13], pl = T < c(120) ? [[-3.5, 0], [3.4, 0.2], [-2.3, 2.6], [2.4, 2.9], [5.6, 2.2]] : [[0, 0], [1.6, 0.9], [-1.5, 1.2], [0.4, 2.3], [3.2, 2.2]]; pl.forEach(([x, z], i) => { const h = sautille(T, i * 0.17, 0.5, 0.56), P: V3 = [O[0] + x * 1.1, h.y, O[2] - z], ry = T < c(120) ? -0.1 * x : 0.4 - 0.35 * x; A.push(fig(`joie${i}`, P, ry, pose0(T, P, ry, E, i, { y: -h.plie * 0.5, bg: G.victoire(0.15 * Math.sin(T * 7 + i)), bd: G.victoire(-0.1) }), EQ.bleus, { g: i * 5 + 3, n: [4, 8, 11, 6, 9][i], face: F("joie", "haut", "rire"), ouv: 1.3, etat: { enLair: true } })); }); return A;
  }
  if (T < c(130)) {
    const t = tete94(d, T), b = balle94(d, T)!.p, ap = T > q.tete + 0.1; A.push(zz(t.p, t.ry, t.pose, ap ? F("grand", "haut", "o", [0, 0], ["sueur"]) : F("plisse", "colere", "force", [0, -0.3], ["sueur"]), { ouv: 0.6, etat: { enLair: t.enLair || T > q.tete } }, true));
    [[3.0, 33.0, 0.62, 0.06], [-2.0, 32.6, 0.5, -0.05]].forEach(([x, z, h, dt], i) => { const m = monteTete(T, q.tete + dt, [x, 0, z], -0.9 + i * 0.5, h, E, null, 0); A.push(fig(`tch${i}`, m.p, m.ry, { ...m.pose, tete: regarde(m.p, m.ry, E, b, 1) }, EQ.tcheques, { g: i * 5 + 2, n: 3 + i, face: F("grand", "inquiet", "force"), etat: { enLair: m.enLair } })); });
    const g = plongeon(T, q.tete + 0.16, [-0.9, 0.05, 39.1], PI, -1, 3, 0.7, E); A.push(fig("gardien", g.p, g.ry, g.pose, EQ.gardienGris, { n: 1, g: 11, rx: g.rx, posture: g.posture, face: F("grand", "inquiet", "o"), etat: { enLair: T > q.tete + 0.16 } })); return A;
  }
  if (T < c(136)) {
    const P = F94.P, ry = F94.ry, fe = k01(T, q.gauche - 0.85, q.gauche - 0.6) * (1 - k01(T, q.gauche - 0.55, q.gauche - 0.36)), po = frappe(T, q.gauche, P, ry, "g", 1.15, E, pose0(T, P, ry, E, 0, { y: -0.08, torse: 0.18, roulis: 0.2 * fe, bg: [-0.4, 0.55, -0.6], bd: [-0.3, 0.6, -0.6], tete: [0, 0.22, 0] }));
    A.push(zz(P, ry, po, T > q.gauche - 0.05 && T < q.gauche + 0.25 ? F("normal", "colere", "force", [0, 0.1], ["sueur"]) : F("normal", "colere", "ferme", [0, 0.15], ["sueur"]), { ouv: 0.7 }, true));
    const x = mel(-0.2, 0.55, k01(T, q.gauche - 1.0, q.gauche - 0.5)), dp: V3 = [x - 0.6, 0, 24.4], k = k01(T, q.gauche - 0.95, q.gauche - 0.6); A.push(fig("tch0", dp, 2.4, fente(T, dp, 2.4, k, P), EQ.tcheques, { g: 4, n: 5, face: F("grand", "haut", "o"), etat: { glisse: true } }));
    const g = plongeon(T, q.gauche + 0.12, [0.4, 0.05, 39.1], PI, 1, 3.4, 1, E); A.push(fig("gardien", g.p, g.ry, g.pose, EQ.gardienGris, { n: 1, g: 11, rx: g.rx, posture: g.posture, face: F("grand", "inquiet", "o"), etat: { enLair: T > q.gauche + 0.12 } })); return A;
  }
  A.push(assisHerbe(T)); [[-3.6, 20.5, 0.5], [3.4, 19.6, -0.3], [5.4, 21.4, -0.7]].forEach(([x, z, ry], i) => { const h = sautille(T, i * 0.2, 0.4), P: V3 = [x, h.y, z]; A.push(fig(`joie${i}`, P, ry, pose0(T, P, ry, E, i, { y: -h.plie * 0.5, bg: G.victoire(), bd: G.victoire(0.1 * Math.sin(T * 7)) }), EQ.bleus, { g: i * 5 + 3, n: [4, 8, 11][i], face: F("joie", "haut", "rire"), ouv: 1.2, etat: { enLair: true } })); }); void w; return A;
}
const brasLeves = (T: number, p: V3, ry: number): Pose => { const W = local(p, ry), b = pose0(T, p, ry, E, 1), sq = squelette(p, ry, b, E); return { ...b, bg: brasVers(sq, "g", W(0.5, 2.62, 0.42)).m, bd: brasVers(sq, "d", W(-0.5, 2.62, 0.42)).m }; };

// ================================================================== LE BONHOMME DU TABLEAU (seul là-haut, il accroche les buts un par un)
const TABLO: Style = { peau: "#E8B48C", iris: "#4A6A8A", poil: "#B8B2A8", coupe: "court", tenue: "salopette", haut: "#C8854A", bas: "#3A5A8A", pied: "#3A2A20", c2: "#F2EEE2", c3: "#8A3E3A", acc: ["casquette"] };
export type Score = { a: string; b: string; na: number; nb: number; /** plaque en main */ porte?: { n: number; cote: "a" | "b"; t: number }; chute?: number };
export function score(d: Donnees, T: number): Score {
  const q = cles(d);
  if (T < q.c(97)) return { a: "FRANCE", b: "RÉP. TCHÈQUE", na: 0, nb: T < q.deux ? 1 : 2, porte: { n: 2, cote: "b", t: q.deux } };
  if (T < q.c(141)) return { a: "FRANCE", b: "RÉP. TCHÈQUE", na: T < q.egal ? 1 : 2, nb: 2, porte: { n: 2, cote: "a", t: q.egal } };
  if (T < q.c(186)) return { a: "BORDEAUX", b: "MILAN", na: 0, nb: T < q.milan2 ? 1 : 2, porte: { n: 2, cote: "b", t: q.milan2 } };
  return { a: "BORDEAUX", b: "MILAN", na: T < q.trois3 ? 2 : 3, nb: 0, porte: { n: 3, cote: "a", t: q.trois3 } };
}
/** Où est la plaque portée : dans ses mains, puis au crochet. */
export function plaqueEnMain(d: Donnees, T: number): { n: number; M: M4 } | null {
  const s = score(d, T), p = s.porte!; if (T >= p.t) return null; const cote = p.cote === "a" ? -1 : 1, but: V3 = [cote * 2.2, TAB.y + TAB.yc, TAB.z - 0.76], k = k01(T, p.t - 0.55, p.t - 0.04), dep: V3 = [cote * 1.5, TAB.y + 1.35, TAB.z + 0.62];
  const m = mel3(dep, but, k); return { n: p.n, M: tr(null, [m[0], m[1] + 0.12 * Math.sin(PI * k), m[2]], [0, cote * 0.35 * (1 - k), 0.05 * Math.sin(T * 6) * (1 - k)]) };
}
const q0 = cles;
export function bonhomme(d: Donnees, T: number): ActeurM {
  const s = score(d, T), p = s.porte!, cote = p.cote === "a" ? -1 : 1, joie = (p.cote === "a") as boolean, ap = k01(T, p.t + 0.02, p.t + 0.3), h = joie && T > p.t + 0.12 && T < p.t + 0.12 + 0.55 ? sautille(T - p.t - 0.12, 0, 0.5, 0.55) : { y: 0, plie: 0, enLair: false }, P: V3 = [cote * 0.5, TAB.y + h.y, TAB.z + 0.12], tenu = plaqueEnMain(d, T), ry = cote * mel(0.95, 0.25, ap);
  let pose = pose0(T, P, ry, E, 2, { y: -0.02 - h.plie * 0.5 });
  if (tenu) { const a = pt(tenu.M, [-cote * 0.95, 0.1, 0.06]), b = pt(tenu.M, [-cote * 0.2, -0.95, 0.08]); pose = saisir(P, ry, E, pose, cote > 0 ? { g: b, d: a } : { g: a, d: b }); } else pose = mixP(pose, joie ? { ...pose, bg: G.victoire(0.1 * Math.sin(T * 8)), bd: G.victoire(-0.1 * Math.sin(T * 8)) } : { ...pose, bg: [-2.35, 0.2, -2.1], bd: [-0.1, 0.12, -0.2], torse: 0.12 }, ap);
  // « et devine comment » : il se tourne vers nous, paumes ouvertes, l'air de dire « alors ? »
  const dv = joie ? k01(T, q0(d).c(123) + 0.12, q0(d).c(123) + 0.45) : 0; if (dv > 0) pose = mixP(pose, { ...pose, bg: [-0.8, 0.62, -1.25], bd: [-0.8, 0.62, -1.25] }, dv);
  return acteur("bonhomme", P, mel(ry, 0.06, dv), E, { ...pose, tete: dv > 0 ? [mel(-0.1 * cote, 0, dv), mel(-0.15, 0.04, dv), 0.16 * dv] : joie ? [-0.1 * cote, -0.15 * ap, 0] : [0, 0.12 * ap, 0.1 * ap] }, TABLO, joie ? F(dv > 0.4 ? "grand" : "joie", "haut", dv > 0.4 ? "sourire" : ap > 0.4 ? "rire" : "sourire", [0, 0], ["moustache", "joues"]) : F("normal", "triste", ap > 0.4 ? "triste" : "pince", [0, 0], ["moustache", "rides"]), { ouv: joie ? 1.2 * ap * (1 - dv) : 0, etat: { enLair: h.enLair, saisit: ["tableau"] } });
}

// ================================================================== LE LOB DE QUARANTE MÈTRES
export const LP: V3 = [-3.2, 0, -16], LRY = 0.03, LOB = { h: 18.5, x: 0.7, y: 0.62 };
const lobA = pointFrappe(LP, LRY, "g", E);
/** Le ballon : au pied, puis quarante mètres de vol, puis le filet. */
export function balleLob(d: Donnees, T: number): Balle {
  const { tir, filet } = cles(d), ta = tir - 0.4;
  if (T < tir) { const p = zLob(d, T), q = conduite(T, p, LRY, 2.4, 30 + 2.4 * (Math.min(T, ta) - ta), E), k = k01(T, ta - 0.45, ta + 0.05); return { p: mel3(q.b, lobA, k), rot: [Math.min(0, (T - ta) * 2.4) / R, 0, 0] }; }
  if (T >= filet) return dansFilet(T, { t: filet, x: LOB.x, y: LOB.y, force: 0.95 });
  const k = (T - tir) / (filet - tir); return { p: [mel(lobA[0], LOB.x, k), mel(R, LOB.y, k) + 4 * LOB.h * k * (1 - k), mel(lobA[2], fondNet(LOB.y), k)], rot: [-9 * k, 0.6 * k, 0] };
}
const zLob = (d: Donnees, T: number): V3 => { const ta = cles(d).tir - 0.4; return [LP[0], 0, LP[2] - 2.4 * Math.max(0, ta - T)]; };
export const KP: V3 = [0.8, 0, 32.6];
function gardienLob(d: Donnees, T: number): ActeurM {
  const { c, tir } = cles(d), u = T - tir;
  if (T < c(164)) { const p = KP, k = k01(T, c(160) + 0.2, c(160) + 0.55); return joueur("gardien", p, PI, pose0(T, p, PI, E, 3, { bd: [mel(-0.1, -2.25, k), mel(0.1, -0.05, k), mel(-0.1, -1.95, k)], bg: G.hanche(), torse: 0.1 * k, tete: [0.05, 0.02, 0.06], y: -0.01 }), EQ.gardienVert, { g: 6, n: 1, face: F("plisse", "haut", "pince") }); }
  const m = suit(trajet([[KP[0], 38.0], [KP[0], KP[2]]], 0, 3.0, { ry0: PI, ryFin: PI }), 2.38 - u, E, plat, { amp: 0.7 }), leve = k01(u, 1.7, 2.35), s = bond(u, 2.4, 0.75), b = balleLob(d, T).p, bas = k01(u, 3.0, 3.3), p: V3 = [m.p[0], m.p[1] + s.y, m.p[2]];
  const pose: Pose = { ...m.pose, y: m.pose.y ?? 0, bg: [mel(-0.5, -2.95, leve * (1 - bas)), mel(0.5, 0.12, leve), mel(-0.6, -0.08, leve)], bd: [mel(-0.5, -2.95, leve * (1 - bas)), mel(0.5, 0.12, leve), mel(-0.6, -0.08, leve)], torse: -0.12 * leve, tete: u < 2.6 ? regarde(m.p, PI, E, b, 1) : [0.6 * k01(u, 2.7, 3.0), 0.1, 0] };
  return joueur("gardien", p, PI, pose, EQ.gardienVert, { g: 6, n: 1, face: F("grand", "haut", "o", [0, -0.4]), ouv: 1.0, etat: { recule: true, enLair: s.enLair || u > 2.3 } });
}
export const RANG: V3 = [-3.8, 0, 9.5];
function gensEuro(d: Donnees, T: number): { A: ActeurM[]; b: Balle | null } {
  const q = cles(d), { c } = q, A: ActeurM[] = [];
  if (T < c(145)) return { A, b: null };
  if (T < c(149)) {
    const p: V3 = [1.5, 0, -4 + 4.6 * (T - c(145))], m = conduite(T, p, 0, 4.6, 30 + 4.6 * (T - c(145)), E); A.push(zz(p, 0, { ...m.pose, tete: [0, 0.02, 0] }, F("normal", "colere", "ferme", [0, 0]), { etat: { glisse: true } }));
    [[-1.9, -2.4], [3.9, -3.6], [-0.4, -5.4]].forEach(([x, z], i) => { const g = court(T, 1.5 + x, -4 + z + 4.6 * 1.0, 0, 4.6, c(145) + 1.0, i); A.push(fig(`be${i}`, g.p, g.ry, g.pose, i === 2 ? EQ.bordeaux : EQ.betis, { g: i * 3 + 4, n: 6 + i, face: F("normal", "colere", "force") })); }); return { A, b: { p: m.b, rot: m.rot } };
  }
  if (T < c(153)) {
    for (let i = 0; i < 6; i++) { const m = suit(trajet([[RANG[0] + i * 1.86, RANG[2] + 4 + (i % 2) * 0.6], [RANG[0] + i * 1.86, RANG[2] - 8 + (i % 2) * 0.6]], c(149) - 2.4, 1.5), T, E, plat, { amp: 0.7, g: i }); A.push(joueur(`be${i}`, m.p, m.ry, { ...m.pose, tete: [0.06 * Math.sin(i), 0, 0] }, EQ.betis, { g: i * 3 + 4, n: i + 2, face: F("normal", i % 2 ? "colere" : "plat", "ferme") })); } return { A, b: null };
  }
  const p = zLob(d, T), ta = q.tir - 0.4, av = T < ta, m = conduite(T, p, LRY, 2.4, 30 + 2.4 * (Math.min(T, ta) - ta), E), vise = k01(T, ta - 0.9, ta - 0.6) * (1 - k01(T, ta - 0.15, ta + 0.1)), k = k01(T, ta - 0.12, ta + 0.08), base = pose0(T, p, LRY, E, 0, { y: -0.04 });
  let pose: Pose = av ? mixP(m.pose, base, k) : frappe(T, q.tir, LP, LRY, "g", 1.2, E, base); pose = { ...pose, tete: T < c(160) ? [0, mel(0.3, -0.06, k01(T, c(153) + 0.1, c(153) + 0.4)), 0] : [0, mel(pose.tete?.[1] ?? 0, -0.12, vise), 0] };
  A.push(zz(p, LRY, pose, T > q.tir - 0.1 && T < q.tir + 0.3 ? F("normal", "colere", "force") : F("plisse", "haut", "ferme", [0, 0]), { etat: { glisse: T < q.tir + 0.1 } }), gardienLob(d, T));
  [[4.6, -6, 2.9, 1], [-9.0, -3.5, 2.2, 1], [1.2, 6.5, 2.7, 1], [8.5, 14, 3.6, 0], [-6.4, 17, 2.6, 1], [3.4, 24.5, 3.0, 1], [-3.6, 25.5, 2.9, 0]].forEach(([x, z, ry, be], i) => { const P: V3 = [x, 0, z], b = balleLob(d, T).p, pas = T > q.tir + 0.12 ? 1 : 0; A.push(fig(`lo${i}`, P, ry, pose0(T, P, ry, E, i, { y: -0.03, torse: 0.08 - 0.14 * pas, bg: [-0.3, 0.45, -0.5], bd: [-0.3, 0.45, -0.5], tete: regarde(P, ry, E, b, 1, 1.15) }), be ? EQ.betis : EQ.bordeaux, { g: i * 3 + 4, n: i + 3, face: pas ? F("grand", "haut", "o", [0, -0.4]) : F("normal", "colere", "ferme"), ouv: 0.8 * pas })); });
  return { A, b: balleLob(d, T) };
}

// ================================================================== MILAN
const V3P: V3[] = [[-4.6, 0, 29.2], [0.1, 0, 29.6], [4.7, 0, 29.0]], N3: Array<{ x: number; y: number }> = [{ x: -3.1, y: 1.3 }, { x: 0.3, y: 2.7 }, { x: 3.2, y: 1.2 }];
const COTE3: Array<"g" | "d"> = ["d", "g", "d"], RY3 = [0.13, 0.02, -0.12];
export const balles3 = (d: Donnees, T: number): Balle[] => cles(d).trois.map((t1, i) => { const t0 = t1 - 0.42, f = pointFrappe(V3P[i], RY3[i], COTE3[i], E), n = N3[i]; if (T >= t1) return dansFilet(T, { t: t1, ...n }); if (T <= t0) return { p: f, rot: [0.3, i, 0] as V3 }; const k = (T - t0) / 0.42; return { p: [mel(f[0], n.x, k), mel(R, n.y, k) + 1.0 * k * (1 - k), mel(f[2], fondNet(n.y), k)] as V3, rot: [9 * k, 0, 0] as V3 }; });
export const chocs = (d: Donnees, T: number): Choc[] => {
  const q = cles(d), { c } = q; if (T < c(12)) return []; if (T < c(19)) return [{ t: q.cfN, ...CF.net, force: 0.9 }]; if (T < c(21)) return [{ t: q.voN, x: -0.2, y: 1.9 }]; if (T >= c(126) && T < c(130)) return [{ t: q.teteN, ...T94.net }]; if (T >= c(130) && T < c(136)) return [{ t: q.gaucheN, ...F94.net }];
  if (T >= c(153) && T < c(176)) return [{ t: q.filet, x: LOB.x, y: LOB.y, force: 0.95 }]; if (T >= c(186) && T < c(192)) return q.trois.map((t, i) => ({ t, ...N3[i] })); return [];
};
export const MX: V3 = [0, 0, 6];
function gensMilan(d: Donnees, T: number): ActeurM[] {
  const q = cles(d), { c } = q, A: ActeurM[] = [];
  if (T < c(181)) { [[-3.0, 1.1], [-1.05, 0], [1.05, 0.4], [3.0, 1.4], [-4.9, 2.6], [5.0, 2.9]].forEach(([x, z], i) => { const m = suit(trajet([[x, MX[2] + z + 6], [x, MX[2] + z - 9]], c(176) - 3.4, 2.0), T, E * (i === 1 ? 1.08 : 1.04), plat, { amp: 0.8, g: i }); A.push(joueur(`mi${i}`, m.p, m.ry, { ...m.pose, tete: [0.05 * Math.sin(i * 2), 0.05, 0] }, EQ.milan, { g: i * 3 + 1, n: [3, 6, 5, 8, 4, 9][i], ech: E * (i === 1 ? 1.08 : 1.04), figurant: i > 3, face: F("normal", "colere", "ferme") })); }); return A; }
  if (T < c(186)) return [bonhomme(d, T)];
  V3P.forEach((p, i) => { const t0 = q.trois[i] - 0.42, joie = k01(T, q.trois[i] + 0.05, q.trois[i] + 0.3), v = victoire(T, i), base = frappe(T, t0, p, RY3[i], COTE3[i], 1.05, E, pose0(T, p, RY3[i], E, i, { y: 0 })), pose = joie > 0 ? mixP(base, { ...pose0(T, p, RY3[i], E, i), bg: v.bg, bd: v.bd, tete: [0, -0.15, 0] }, joie) : base, face = joie > 0.4 ? F("joie", "haut", "rire") : F("normal", "colere", "ferme"); A.push(fig(`bx${i}`, p, RY3[i], pose, EQ.bordeaux, { g: i * 4 + 2, n: 8 + i, face, ouv: 1.2 * joie })); });
  { const pz: V3 = [2.3, 0, 27.2], j = k01(T, q.trois[2] + 0.02, q.trois[2] + 0.3), v = victoire(T, 1), b0 = pose0(T, pz, 0.05, E, 4, { torse: 0.1 }); A.push(zz(pz, 0.05, { ...mixP(b0, { ...b0, bg: v.bg, bd: v.bd }, j), tete: [0, -0.06, 0] }, j > 0.4 ? F("grand", "haut", "rire") : F("normal", "haut", "ferme"), { ouv: 1.2 * j })); }
  const g: V3 = [-1.5, 0, 38.6], vire = T < q.trois[0] ? 0 : T < q.trois[1] ? 1 : T < q.trois[2] ? 0.2 : -1; A.push(fig("gardien", g, PI, pose0(T, g, PI, E, 2, { y: -0.14, torse: 0.22, bg: [-1.6, 0.9, -0.2], bd: [-1.6, 0.9, -0.2], tete: [vire * 0.9, 0, 0] }), EQ.gardienGris, { g: 9, n: 1, face: F("grand", "inquiet", "o"), ouv: 1 })); return A;
}

// ================================================================== LA FINALE
export const FA: V3 = [20, 0, 0], FB: V3 = [20, 0, 5], FC = { x: 26.4, v: 1.5 }, SACRE: V3 = [20.2, 0, -5.6];
/** La coupe portée par les vainqueurs : elle passe devant lui, de gauche à droite. */
export const coupePasse = (d: Donnees, T: number): V3 => { const { c } = cles(d); return [22.9, 1.62 + 0.03 * Math.sin(T * 7), mel(3.0, -2.7, k01(T, c(192) - 0.5, c(197) + 0.5))]; };
export const zFin = (d: Donnees, T: number): number => FC.v * (T - cles(d).vu) + 1.0;
export function sacre(T: number): { a: ActeurM; M: M4 } { const p = SACRE, ry = 0.0, q = leveCoupe(p, ry, E, pose0(T, p, ry, E, 1, { tete: [0, -0.15, 0] }), 0.92 + 0.08 * Math.sin(T * 5), 1); return { a: fig("capitaine", p, ry, q.pose, EQ.rouge, { g: 3, n: 8, face: F("joie", "haut", "rire"), ouv: 1.3 }), M: q.M }; }
function gensFinale(d: Donnees, T: number): ActeurM[] {
  const q = cles(d), { c } = q, A: ActeurM[] = [];
  if (T < c(197)) {
    const u = coupePasse(d, T); A.push(zz(FA, PI / 2, pose0(T, FA, PI / 2, E, 1, { torse: 0.06, bg: [0.02, 0.1, -0.12], bd: [0.0, 0.1, -0.12], tete: regarde(FA, PI / 2, E, [u[0], 1.9, u[2]], 0.85, 0.75), y: -0.02 }), F("normal", "triste", "ferme", [0, 0.1], ["sueur"])));
    [[16.6, 3.2, 1], [15.4, -3.6, 1], [17.4, -5.6, 0], [14.6, 6.2, 0]].forEach(([x, z, as], i) => { const p: V3 = [x, 0, z]; A.push(as ? fig(`bx${i}`, p, PI / 2 - 0.3 * Math.sign(z), { ...assisSur(T, 0.0, E, i), torse: 0.5, tete: [0, 0.4, 0], y: -0.735, jg: [-2.05, 0.14, 1.95], jd: [-2.05, 0.14, 1.95], pg: 0, pd: 0, bg: [-1.15, 0.05, -0.5], bd: [-1.15, 0.05, -0.5] }, EQ.bordeaux, { g: i * 3 + 2, n: 5 + i, posture: "assis", face: F("bas", "triste", "ferme"), etat: { saisit: ["sol"] } }) : fig(`bx${i}`, p, PI / 2, pose0(T, p, PI / 2, E, i, { bg: G.hanche(), bd: G.hanche(), tete: [0, 0.35, 0], torse: 0.1 }), EQ.bordeaux, { g: i * 3 + 2, n: 5 + i, face: F("bas", "triste", "ferme") })); }); return A;
  }
  if (T < c(201)) {
    A.push(zz(FB, PI - 0.1, pose0(T, FB, PI - 0.1, E, 1, { bg: G.hanche(), bd: [0.02, 0.1, -0.12], tete: [0, 0.03, 0] }), F("normal", "triste", "ferme"))); A.push(sacre(T).a);
    [[-2.15, 0.3], [2.2, 0.5], [-4.2, 1.2], [4.9, 1.5], [-1.3, -1.8], [1.35, -1.7]].forEach(([x, z], i) => { const h = sautille(T, i * 0.19, 0.45, 0.58), p: V3 = [SACRE[0] + x, h.y, SACRE[2] + z], ry = -0.25 * Math.sign(x); A.push(fig(`ro${i}`, p, ry, pose0(T, p, ry, E, i, { y: -h.plie * 0.5, bg: G.victoire(0.1 * Math.sin(T * 7 + i)), bd: G.victoire() }), EQ.rouge, { g: i * 5 + 1, n: i + 2, face: F("joie", "haut", "rire"), ouv: 1.2, etat: { enLair: true } })); }); return A;
  }
  const z0 = zFin(d, c(201)) - 3, m = suit(trajet([[FC.x, z0], [FC.x, z0 + 14]], q.vu - (1.0 - z0) / FC.v - 0.12, FC.v), T, E, plat, { amp: 0.5 }), k = k01(T, q.vu + 0.02, q.vu + 0.42), z = m.p[2];
  A.push(zz(m.p, m.ry, { ...m.pose, torse: mel(0.12, 0.02, k), tete: [mel(-0.12, 0.35, k), mel(0.4, -0.06, k), 0] }, k > 0.5 ? F("grand", "haut", "doux", [0, -0.05]) : F("bas", "triste", "ferme"))); A.push(...fans(T, 1, [zFin(d, q.vu) - 4.8, zFin(d, q.vu) - 2.85, zFin(d, q.vu) - 0.9], k, [FC.x, 2.4, z], k > 0.3 ? 1 : 0)); return A;
}

// ================================================================== 1996 : TURIN VIENT LE CHERCHER
const COSTUME = (haut: string, poil: string, peau: string, coupe: Style["coupe"], acc: Style["acc"] = ["cravate"]): Style => ({ peau, iris: "#3A3A44", poil, coupe, tenue: "costume", haut, bas: haut, pied: "#16161A", c2: "#FFFFFF", c3: "#2A2A30", acc });
/** 1996 : la même veste de ville, mais il a encore ses cheveux. */
const Z96: Style = { ...ZZ.soir, coupe: ZZ.bordeaux.coupe };
export const ZR: V3 = [0, 0.09, -0.35];
export const EMI: [V3, V3] = [[-1.72, 0.09, 0.42], [1.72, 0.09, 0.42]];
/** Le maillot rayé, tendu entre les deux envoyés, tourné vers lui (−z). `k` 0 = plié bas, 1 = tendu haut. */
export function maillotTendu(d: Donnees, T: number): { p: V3; k: number } { const q = cles(d), k = k01(T, q.c(214) + 0.05, q.c(214) + 0.5); return { p: [0, mel(1.0, 1.42, k) + 0.02 * Math.sin(T * 4), 1.12], k }; }
export function dessineMaillot(L: ListeO, o: { p: V3; k: number }): void {
  const h = 1.25 * mel(0.35, 1, o.k), y0 = o.p[1] + 0.62; for (let i = 0; i < 7; i++) bx(L, [o.p[0] - 0.54 + i * 0.18, y0 - h / 2, o.p[2]], [0.182, h, 0.09], i % 2 ? "#F6F4EE" : "#16161A", "tissu", undefined, null, undefined, false);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) bx(L, [o.p[0] + s * (0.74 + i * 0.16), y0 - 0.2 - i * 0.1, o.p[2]], [0.2, 0.42, 0.1], i ? "#16161A" : "#F6F4EE", "tissu", [0, 0, s * -0.5], null, undefined, false); bx(L, [o.p[0], y0 + 0.01, o.p[2]], [0.42, 0.08, 0.13], "#16161A", "tissu", undefined, null, undefined, false);
}
export const voitureX = (d: Donnees, T: number): number => { const q = cles(d), u = borne((T - (q.arret - 1.5)) / 1.5); return mel(-19, -3.4, 1 - (1 - u) ** 2.2); };
function gensRue(d: Donnees, T: number): ActeurM[] {
  const q = cles(d), { c } = q, A: ActeurM[] = [], sac = (L: ListeO, sq: ActeurM["sq"]) => { const m = mainDe(sq, "g").elements, x = m[12], y = m[13] - 0.52, z = m[14]; bx(L, [x, y, z], [0.5, 0.56, 1.15], "#1E2A52", "tissu", undefined, null, undefined, false); bx(L, [x, y + 0.29, z], [0.4, 0.05, 0.9], "#F2EEE2", "sans", undefined, null, undefined, false); for (const s of [-0.22, 0.22]) tube(L, [x, y + 0.28, z + s], [x, y + 0.5, z + s * 0.35], 0.06, "#F2EEE2", "tissu"); };
  if (T < c(214)) { const k = k01(T, q.arret - 0.75, q.arret - 0.35); A.push(acteur("zidane", ZR, 0.05, E, pose0(T, ZR, 0.05, E, 1, { bg: [0.02, 0.2, -0.1], tete: [mel(0.2, -0.62, k), mel(-0.02, 0.12, k), 0] }), Z96, F("normal", k > 0.5 ? "haut" : "plat", k > 0.5 ? "pince" : "ferme"), { plus: sac })); return A; }
  const o = maillotTendu(d, T), pr = k01(T, q.prend, q.prend + 0.35), base = pose0(T, ZR, 0, E, 1, { bg: [0.02, 0.2, -0.1], tete: [0, mel(0.3, 0.02, pr), 0], torse: 0.04 + 0.1 * pr });
  A.push(acteur("zidane", ZR, 0, E, saisir(ZR, 0, E, base, { d: [-0.3, o.p[1] + 0.56, o.p[2] - 0.2] }, pr), Z96, pr > 0.4 ? F("normal", "haut", "sourire", [0, 0], ["joues"]) : F("grand", "haut", "o", [0, 0.25]), { plus: sac }));
  EMI.forEach((p, i) => { const s = i ? -1 : 1, ry = s * 1.05, pose = saisir(p, ry, E, pose0(T, p, ry, E, i, { torse: 0.04, tete: [-s * 0.42, 0.02, 0] }), i ? { d: [0.78, o.p[1] + 0.5, o.p[2] - 0.12], g: [0.86, o.p[1] + 0.02, o.p[2] - 0.04] } : { g: [-0.78, o.p[1] + 0.5, o.p[2] - 0.12], d: [-0.86, o.p[1] + 0.02, o.p[2] - 0.04] }); A.push(acteur(`envoye${i}`, p, ry, E, pose, i ? COSTUME("#2A2E3A", "#17110F", "#D8A070", "degrade") : COSTUME("#3E4450", "#C8C4BC", "#EBC09A", "court", ["cravate", "lunettes"]), F("normal", "haut", "sourire"))); });
  return A;
}
function gensCabine(d: Donnees, T: number): ActeurM[] {
  const q = cles(d), { w, c } = q, p: V3 = [CABINE[0] - 0.05, 0.1, CABINE[2] + 0.12], v = pivote(T, q.dos - 0.18, q.dos + 0.5, p, PI + 0.75, 0.18, E, pose0(T, p, 0, E, 1), 2), parle = T < w(228) + 0.3, sq0 = squelette(p, v.ry, v.pose, E), ore = pt(sq0.tete, [-0.5, 0.26, 0.12]), bouche = pt(sq0.tete, [0.3, 0.12, 0.62]), k = 1 - k01(T, q.dos - 0.2, q.dos + 0.25);
  const pose = saisir(p, v.ry, E, { ...v.pose, tete: [mel(-0.05, 0.1, k), 0.05 * k, -0.06] }, { d: ore }), pose2 = k > 0.02 ? saisir(p, v.ry, E, pose, { g: bouche }, k) : pose; void c;
  return [acteur("platini", p, v.ry, E, { ...pose2, ...(k < 0.02 ? { bg: [-0.15, 0.12, -0.35] as [number, number, number] } : {}) }, GENS.platini, parle ? F("normal", "haut", "sourire") : F(T > q.dos + 1.25 && T < q.dos + 1.5 ? "joie" : "normal", "haut", "sourire", [0, 0], ["joues"]), { ouv: parle ? bavarde(T, w(223) - 0.1, w(228) + 0.3, 1) : 0, etat: { saisit: ["cabine", "téléphone"] } })];
}

// ================================================================== TOUT LE MONDE
export function gensBx(d: Donnees, T: number): ActeurM[] {
  const { c } = cles(d);
  if (T < c(21)) return gens92(d, T).A; if (T < c(31)) return gensPresse(d, T); if (T < c(60)) return gensVestiaire(d, T); if (T < c(70)) return gensNuit(d, T); if (T < c(141)) return gens94(d, T); if (T < c(176)) return gensEuro(d, T).A; if (T < c(192)) return gensMilan(d, T); if (T < c(211)) return gensFinale(d, T); if (T < c(221)) return gensRue(d, T); return gensCabine(d, T);
}
export function ballesBx(d: Donnees, T: number): Balle[] {
  const { c } = cles(d), un = (b: Balle | null) => (b ? [b] : []);
  if (T < c(21)) return un(gens92(d, T).b); if (T < c(31)) return []; if (T < c(70)) return [jongleBalle(T, T < c(60) ? 0 : RYN, T < c(52) || T >= c(60) ? 1.05 : 0.8)]; if (T < c(141)) return un(balle94(d, T)); if (T < c(176)) return un(gensEuro(d, T).b); if (T >= c(186) && T < c(192)) return balles3(d, T); return [];
}
void acteur; void plante; void alea; void lisse;
