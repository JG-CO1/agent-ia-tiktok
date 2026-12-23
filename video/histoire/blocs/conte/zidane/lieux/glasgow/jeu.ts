/** Lieu « glasgow » — le jeu : décor du moment, qui est là, dans quelle pose, où est le ballon, où sont les coupes. PUR. */
import { bx, cy, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../../../atelier/persos";
import { type Donnees } from "../../../atelier/temps";
import { assisSur, bond, flechit, jambeVers, mainDe, mixP, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { ECH, EQ, GENS, R, ZZ, conduite, frappe, glissade, joueur, plongeon, pointFrappe, roule, victoire } from "../../commun";
import { AN98, CAFE, CUP, MEUBLE, NICHE, SCENE, VIT } from "./decor";
import { K, PI, alea, borne, debout, fen, foulee, k01, lisse, mel, mel3, plus, pose0, pt, temps, tr, type M4, type Pose, type V3 } from "./outils";
import { texMontre } from "./toile";
import { CONTACT, ballonVolee, corpsVolee, versTete } from "./volee";

export const E = ECH.adulte;
type J = Parameters<typeof joueur>[5];
export type Balle = { p: V3; rot: V3; ecrase?: number; axe?: V3 };
const N = false as const;
/** Zidane à Madrid : blanc, le 5. */
const zz = (p: V3, ry: number, pose: Pose, face: Face, o: J = {}): ActeurM => joueur("zidane", p, ry, pose, EQ.madrid, { n: 5, style: ZZ.madrid, face, ...o });
const COSTUME: Style = { ...ZZ.soir, tenue: "costume", haut: "#2A3450", bas: "#2A3450", pied: "#16161A", c2: "#FFFFFF", c3: "#7A1E2A", acc: ["cravate"] };
const RC: Style = { peau: "#A8714A", iris: "#3A2A20", poil: "#17110F", coupe: "chauve", tenue: "tshirt", haut: "#FBFBF8", bas: "#F4F4F0", pied: "#E8B83A", c2: "#C8CCD4", court: true };
const IKER: Style = { peau: "#E8B890", iris: "#4A3A2A", poil: "#2A1E18", coupe: "meche", tenue: "tshirt", haut: "#3E9A6A", bas: "#1E1E24", pied: "#16161A", c2: "#1E1E24", bras: false, court: true };
/** Gros gants de gardien, blancs et jaunes. */
const gants = (L: ListeO, sq: ActeurM["sq"]): void => { for (const g of [sq.coudeG, sq.coudeD]) { bx(L, [0, -0.46, 0.02], [0.42, 0.34, 0.36], "#F6F4EE", "laine", undefined, g, undefined, N); bx(L, [0, -0.5, 0.2], [0.36, 0.2, 0.05], "#F2C23A", "lisse", undefined, g, undefined, N); bx(L, [0, -0.28, 0], [0.43, 0.09, 0.42], "#F2C23A", "lisse", undefined, g, undefined, N); } };

// ================================================================== DÉCOR DU MOMENT
export function ouG(d: Donnees, T: number): string {
  const { c } = K(d); if (T < 100) return "hampden";
  if (T < c(28)) return "vitrine"; if (T < c(34)) return "bureau"; if (T < c(63)) return "madrid"; if (T < c(77)) return "tresor"; if (T < c(83)) return "ville";
  if (T < c(119)) return "hampden"; if (T < c(125)) return "ville"; if (T < c(133)) return "hampden"; if (T < c(135)) return "oeil";
  if (T < c(190)) return "hampden"; if (T < c(214)) return "cafe"; if (T < c(220)) return "statue"; if (T < c(223)) return "hampden"; if (T < c(233)) return "scene"; return "etagere";
}
export const PELOUSES = new Set(["hampden", "ville", "madrid"]);

// ================================================================== TEMPS DE JEU DE LA VOLÉE
export function uVol(d: Donnees, T: number): number {
  const { c, o, w, w0 } = K(d);
  if (T < 100) { const h = w0(48) + 0.03; return temps([[o(35), -0.27], [o(43), -0.155], [o(46), -0.065], [h, 0], [h + 0.35, 0.05], [o(49), 0.22]], T); }
  if (T < c(135)) return -0.62 + (T - c(135)) * 0.9;
  return temps([[c(135), -0.62], [c(139), -0.17], [c(143), -0.06], [c(145), -0.011], [w(145) + 0.07, 0], [w(145) + 0.32, 0.016], [c(146), 0.06], [w(148) + 0.08, 0.5], [c(150), 1.02]], T);
}
/** La volée est-elle à l'image ? */
export const enVolee = (d: Donnees, T: number): boolean => { const { c } = K(d); return T < 100 || (T >= c(116) && T < c(133)) || (T >= c(135) && T < c(150)); };

// ================================================================== LA VITRINE QUI RECULE (1997, 1998)
export function vitre(d: Donnees, T: number): { z: number; dx: number; tremble: number } {
  const { c, w } = K(d), a = w(15) - 0.1, b = w(20) - 0.12;
  if (T < c(9)) return { z: 0, dx: 0.42 * k01(T, w(5) - 0.05, w(5) + 0.16) - 0.84 * k01(T, w(7) - 0.02, w(7) + 0.2), tremble: 0.012 * Math.sin(T * 60) * Math.exp(-Math.max(0, (T - c(0)) % 0.42) / 0.07) * (T < w(5) ? 1 : 0) };
  if (T < c(18)) return { z: -10 * k01(T, a, a + 1.25), dx: 0, tremble: 0.012 * Math.sin(T * 44) * fen(T, a, a + 0.1, a + 0.9, a + 1.25) };
  const u = Math.max(0, T - b); return { z: T < c(23) ? -10 - 18 * (u < 0.35 ? (u * u) / 0.7 : u - 0.175) / 1.05 : -40, dx: 0, tremble: 0.012 * Math.sin(T * 44) * k01(u, 0, 0.15) };
}
const turin = (p: V3, ry: number, pose: Pose, face: Face, o: J = {}): ActeurM => joueur("zidane", p, ry, pose, EQ.turin, { style: ZZ.turin, face, ...o });
/** Course droite vers −z : départ à l'arrêt en t0, vitesse v, puis arrêt en t1 (facultatif). Renvoie la distance. */
const elan = (T: number, t0: number, v: number, t1 = 1e9): number => { const u = Math.max(0, Math.min(T, t1) - t0), a = 0.35, d = u < a ? (v * u * u) / (2 * a) : v * (u - a / 2); const q = Math.max(0, T - t1); return d + v * 0.22 * (1 - Math.exp(-q / 0.22)); };
function gensVitrine(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), V = vitre(d, T), G = VIT.l / 2 + 0.02;
  if (T < c(9)) { // il toque à la vitre ; la coupe se pousse
    const p: V3 = [0, 0, 1.86], cote = k01(T, w(6), w(7)), toc = Math.max(0, Math.sin(((T - c(0)) / 0.42) * 2 * PI)) * (T < w(5) ? 1 : 0), base = pose0(T, p, PI, E, 0, { torse: 0.12, tete: [mel(0, 0.0, cote), 0.16, 0] });
    const g: V3 = [mel(-0.42, -0.5, cote), mel(1.75, 2.0, cote), G + 0.02], dr: V3 = [mel(0.42, 0.42, k01(T, w(5), w(5) + 0.2)), 2.0 + 0.05 * toc, G + 0.05 + 0.2 * toc];
    const pose = saisir(p, PI, E, base, { g, d: dr }), sq = squelette(p, PI, pose, E), tx = versTete(sq, [V.dx, 1.7, 0]);
    return [turin(p, PI, { ...pose, tete: [tx[0] * 0.8, 0.2, 0.06 * Math.sin(T * 2)] }, T < w(5) ? F("normal", "haut", "sourire", [0, 0.2]) : F("grand", "inquiet", T < w(7) ? "o" : "pince", [V.dx > 0 ? -0.4 : 0.4, 0.3]))];
  }
  if (T < c(13)) { const p: V3 = [1.62, 0, -1.35], ry = -0.86, b = pose0(T, p, ry, E, 1, { torse: 0.2, tete: [0, 0.1, 0] }); return [turin(p, ry, saisir(p, ry, E, b, { g: [G + 0.03, 1.8, -0.5] }), F("normal", "doux", "sourire", [0, 0.1]))]; }
  if (T < c(18)) { // 1997
    const a = w(15) - 0.1, s = elan(T, a + 0.12, 5.2, a + 1.25), p: V3 = [0, 0, 1.62 - s], tend = k01(T, a - 0.5, a), stop = k01(T, a + 1.35, a + 1.8);
    if (s < 0.01) { const b = pose0(T, p, PI, E, 0, { torse: 0.12, tete: [0, 0.05, 0] }); return [turin(p, PI, saisir(p, PI, E, b, { g: [-0.42, 1.85, G + 0.03], d: [0.42, 1.85, G + 0.03] }, tend), F("normal", "haut", "sourire"))]; }
    const q = foulee(5.2, s), arret = pose0(T, p, PI, E, 0, { torse: 0.1, tete: [0, 0.1 + 0.25 * stop, 0], bd: [-1.35 + 0.9 * stop, 0.15, -0.25], bg: [-0.1, 0.1, -0.1] }); return [turin(p, PI, mixP({ ...q, bd: [-1.35, 0.15, -0.25] }, arret, k01(T, a + 1.1, a + 1.45)), F("grand", "inquiet", "o"), { ouv: 0.6, etat: { glisse: true } })];
  }
  if (T < c(23)) { // 1998
    const b = w(20) - 0.12, s = elan(T, b + 0.1, 6.2), p: V3 = [0, 0, -10 + 1.62 - s], h = 0.04 * Math.sin(T * 3);
    if (s < 0.01) { const q = pose0(T, p, PI, E, 0, { torse: 0.14, tete: [0.05, 0.02 + h, 0] }); return [turin(p, PI, saisir(p, PI, E, q, { g: [-0.44, 2.0, -10 + G + 0.03], d: [0.44, 2.0, -10 + G + 0.03] }), F("normal", "haut", "sourire", [0, 0]))]; }
    const q = foulee(6.2, s), m = k01(T, b + 0.1, b + 0.3); return [turin(p, PI, { ...q, torse: 0.2, tete: [0, -0.12, 0], bd: [mel(q.bd[0], -1.5, 0.75 * m), 0.12, -0.3], bg: [mel(q.bg[0], -1.4, 0.6 * m), 0.12, -0.35] }, F("grand", "inquiet", "o", [0, 0]), { ouv: 1.1, etat: { glisse: true } })];
  }
  const p: V3 = [0, 0, AN98 + 3.6], h = Math.sin(T * 5.2) * 0.04, k = k01(T, c(23) + 0.45, c(23) + 1.0), b = pose0(T, p, PI, E, 0, { torse: 0.18 + h + 0.1 * k, tete: [0.12 * k, 0.02 + 0.2 * k, 0.05 * k], bg: [-0.1, 0.1, -0.1], bd: [-0.1, 0.1, -0.1] });
  return [turin(p, PI, b, F(k > 0.55 ? "bas" : "normal", "triste", k > 0.4 ? "triste" : "o", [0, 0.1], ["sueur"]), { ouv: k > 0.4 ? 0 : 0.7 })];
}

// ================================================================== MADRID, 2001
/** Le contrat : assis derrière le bureau, il signe. Renvoie aussi la pointe du stylo. */
export function signe(d: Donnees, T: number): { a: ActeurM; pointe: V3; k: number } {
  const { c, w } = K(d), a = c(28) - 0.1, b = w(33) + 0.15, k = borne((T - a) / (b - a)), leve = k01(T, b, b + 0.3), u = 330 / 700 + (300 / 700) * k, y = 780 / 900 + (46 / 900) * Math.sin(k * 17) * (1 - 0.6 * k);
  // feuille : centre CONTRAT, tournée vers lui (haut de page vers +z)
  const q: V3 = [CONTRAT.p[0] - (u - 0.5) * CONTRAT.l, CONTRAT.p[1] + 0.02 + 0.16 * leve, CONTRAT.p[2] - (y - 0.5) * CONTRAT.h], p: V3 = [0.0, 0, -1.02], base = assisSur(T, 0.48, E, 0), P: Pose = { ...base, torse: 0.24, tete: [0.02, mel(0.42, 0.0, leve), 0] };
  const m: V3 = [q[0] - 0.05, q[1] + 0.24, q[2] - 0.12], pose = saisir(p, 0, E, P, { d: m, g: [0.7, 1.56, -0.42] });
  return { a: acteur("zidane", p, 0, E, pose, COSTUME, leve > 0.5 ? F("normal", "haut", "sourire") : F("bas", "plat", "sourire"), { posture: "assis", plus: (L, sq) => { const h = pt(sq.coudeD, [0, -0.43, 0.14]), e = plus(q, [h[0] - q[0], h[1] - q[1], h[2] - q[2]], 1.9); tube(L, plus(q, [0, 0.05, 0]), e, 0.075, "#1E2A6A", "lisse"); tube(L, q, plus(q, [h[0] - q[0], h[1] - q[1], h[2] - q[2]], 0.16), 0.05, "#E8B84A", "metal"); } }), pointe: q, k };
}
export const CONTRAT = { p: [-0.16, 1.358, 0.06] as V3, l: 1.0, h: 1.28 };
/** Photographe : appareil à l'œil. */
function photographe(id: string, p: V3, ry: number, T: number, g: number, accroupi = false): ActeurM {
  const st: Style = { peau: ["#E8B48C", "#A06A44", "#F0C8A4", "#7A5038", "#D8A070"][g % 5], poil: ["#2A1E18", "#8E8A86", "#6E4A2C", "#17110F"][g % 4], coupe: (["court", "queue", "boucles", "degrade", "carre"] as const)[g % 5], tenue: (["veste", "chemise", "pull", "tshirt"] as const)[g % 4], haut: ["#6E6A4A", "#3E5A8A", "#A8483A", "#4A4E5A", "#D8C8A0"][g % 5], bas: ["#3E4450", "#5A4A3A", "#2A3448"][g % 3], pied: "#3A2A20", c2: "#E8E4DA" };
  const s = Math.sin(ry), c = Math.cos(ry), h = accroupi ? 1.76 : 2.32, z: V3 = [p[0] + s * 0.72, h + 0.02 * Math.sin(T * 3 + g), p[2] + c * 0.72], base = pose0(T, p, ry, E, g, { torse: 0.08 }), q = accroupi ? flechit(p, ry, E, base, 0.5) : base;
  return acteur(id, p, ry, E, saisir(p, ry, E, q, { g: [z[0] + c * 0.26, z[1] - 0.12, z[2] - s * 0.26], d: [z[0] - c * 0.26, z[1] - 0.06, z[2] + s * 0.26] }), st, F("plisse", "plat", "sourire"), { figurant: true, plus: (L) => { const M = tr(null, z, [0, ry, 0]); bx(L, [0, 0, 0], [0.5, 0.34, 0.26], "#22242C", "lisse", undefined, M, undefined, N); cy(L, [0, -0.01, 0.24], [0.26, 0.26, 0.26], "#2E3038", "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, -0.01, 0.38], [0.2, 0.02, 0.2], "#7A9AC8", "lisse", [PI / 2, 0, 0], M, undefined, N); bx(L, [0, 0.24, 0], [0.24, 0.16, 0.16], "#2E3038", "lisse", undefined, M, undefined, N); bx(L, [0, 0.24, 0.09], [0.2, 0.11, 0.03], "#FFFFFF", "lum", undefined, M, 1.2, N); } });
}
/** Appareils (pour les éclairs) : positions des photographes de chaque plan. */
export const PHOTOS: Record<"cinq" | "arrive", Array<[V3, number, boolean]>> = {
  cinq: [[[-3.2, 0, 6.4], 2.68, true], [[-1.5, 0, 7.0], 2.9, false], [[0.2, 0, 6.5], PI, true], [[1.9, 0, 7.0], -2.88, false], [[3.6, 0, 6.3], -2.62, true], [[-4.8, 0, 6.8], 2.5, false], [[5.2, 0, 6.8], -2.5, false]],
  arrive: [[[-2.1, 0, -5.6], 1.5, false], [[2.2, 0, -5.2], -1.45, false], [[-2.3, 0, -3.4], 1.6, true], [[2.35, 0, -3.0], -1.6, true], [[-2.1, 0, -1.4], 1.75, false], [[2.2, 0, -1.0], -1.75, false], [[-2.3, 0, 0.8], 1.85, true], [[2.4, 0, 1.2], -1.85, true]],
};
export const PILE: V3 = [1.42, 0, -0.1];
/** Nombre de liasses déjà posées (fractionnaire : la dernière tombe). */
export const liasses = (d: Donnees, T: number): number => { const { c } = K(d), k = Math.max(0, T - c(36)); return 2.4 + 2.2 * k + 5.2 * k * k; };
/** Le billet qui voltige et se pose sur sa tête. */
export const billet = (d: Donnees, T: number, tete: V3): { p: V3; r: V3; pose: boolean } | null => { const { w } = K(d), a = w(45) - 0.1, b = w(49) + 0.25; if (T < a) return null; const k = borne((T - a) / (b - a)), s = 1 - k; return { p: [tete[0] + 0.95 * s * Math.sin(k * 11) + 0.6 * s, tete[1] + 0.49 + 4.6 * s, tete[2] + 0.35 * s * Math.cos(k * 9)], r: [0.5 * s * Math.sin(k * 13), 0.5 + 2.4 * s, 0.7 * s * Math.sin(k * 11 + 1.4)], pose: k >= 1 }; };
function gensMadrid(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d);
  if (T < c(36)) { const p: V3 = [0, 0, 2.2], k = k01(T, c(34) + 0.3, c(34) + 0.75), b = pose0(T, p, 0, E, 0, { torse: -0.04, bg: [mel(-0.2, -2.55, k), mel(0.12, 0.42, k), -0.25], bd: [-0.2, 0.12, -0.15], tete: [-0.7 * k, -0.05, 0] }); return [zz(p, 0, b, F("joie", "haut", "sourire")), ...PHOTOS.cinq.map(([q, r, a], i) => photographe(`photo${i}`, q, r, T, i, a))]; }
  if (T < c(51)) { // le gag de la pile
    const p: V3 = [-1.25, 0, 0.35], ry = 0.62, h = Math.min(30, liasses(d, T) * 0.34), yeux = Math.atan2(h - 2.3, 2.6), haut = borne(yeux, -0.6, 1.0), q = w(49) + 0.25, sur = k01(T, q, q + 0.12), loucher = k01(T, q + 0.05, q + 0.25), arr = k01(T, c(36) + 1.2, c(36) + 2.4) * (1 - 0.6 * loucher);
    const b = pose0(T, p, ry, E, 0, { torse: -0.16 * arr, y: -0.02 - 0.05 * fen(T, q, q + 0.06, q + 0.08, q + 0.25), tete: [mel(0.42, 0.0, loucher), mel(-0.72 * haut, 0.02, loucher), 0.05 * sur], bg: [mel(-0.15, -0.5, arr), 0.3 + 0.25 * arr, -0.5], bd: [mel(-0.15, -0.4, arr), 0.25 + 0.25 * arr, -0.5] });
    const ph: V3 = [3.75, 0, -1.6], hb = pose0(T, ph, -0.75, E, 5, { torse: -0.14 * arr, tete: [-0.35, -0.7 * haut, 0], bg: [-0.5, 0.3, -1.0], bd: [-0.5, 0.3, -1.0] });
    return [zz(p, ry, b, loucher > 0.5 ? F("haut", "haut", "pince", [0, -0.6]) : arr > 0.4 ? F("grand", "haut", "o", [0.2, -0.5 * haut]) : F("normal", "haut", "ferme", [0.3, -0.3 * haut]), { ouv: arr > 0.4 && loucher < 0.5 ? 0.8 : 0 }), acteur("tresorier", ph, -0.75, E, hb, { peau: "#EBC09A", iris: "#4A3626", poil: "#8E8A86", coupe: "couronne", tenue: "costume", haut: "#4A3A5E", bas: "#4A3A5E", pied: "#16161A", c2: "#FFFFFF", c3: "#E8B84A", acc: ["cravate", "lunettes"] }, F(arr > 0.4 ? "grand" : "normal", "haut", arr > 0.4 ? "o" : "sourire"), { ouv: arr > 0.4 ? 1.1 : 0, plus: (L, sq) => { const M = tr(mainDe(sq, "g"), [-0.3, 0.08, 0.16], [0.3, 0, 0]); bx(L, [0, 0, 0], [0.62, 0.05, 0.8], "#8A5A34", "bois", undefined, M, undefined, N); bx(L, [0, 0.035, 0], [0.54, 0.02, 0.7], "#F8F4E8", "papier", undefined, M, undefined, N); } })];
  }
  if (T < c(57)) { const m = suit(trajet([[0, -7.4], [0, 9]], c(51) - 1.2, 2.35, { ryFin: 0 }), T, E, undefined, { amp: 0.9 }), k = fen(T, c(51) + 0.55, c(51) + 0.95, c(51) + 1.6, c(51) + 2); return [zz(m.p, m.ry, { ...m.pose, bd: mixP(m.pose, { ...m.pose, bd: [-2.4, 0.42, -0.35] }, k).bd, tete: [0.18 * Math.sin(T * 2.1), 0.04, 0] }, F("normal", "haut", "sourire")), ...PHOTOS.arrive.map(([q, r, a], i) => photographe(`photo${i}`, q, r, T, i + 3, a))]; }
  // au micro
  const p: V3 = [0, 0, 0], y = 0.02 * Math.sin(T * 2.4), b = pose0(T, p, 0, E, 0, { torse: 0.1 + y, tete: [0.06 * Math.sin(T * 1.7), 0.02, 0.05], bg: [-0.2, 0.1, -0.3], bd: [-0.2, 0.1, -0.3] }), parle = T > w(59) + 0.35;
  return [zz(p, 0, b, F("normal", "plat", parle ? "sourire" : "ferme", [0, 0]), { ouv: parle ? [0.7, 0.2, 0.9, 0.4][Math.floor(T * 9) % 4] : 0 }), ...([[-2.5, 0, -2.6], [-1.0, 0, -3.4], [1.3, 0, -3.2], [2.8, 0, -2.4]] as V3[]).map((q, i) => photographe(`photo${i}`, q, i < 2 ? 0.4 : -0.4, T, i + 1))];
}
/** Trois micros sans marque, sur pieds, devant lui. */
export function micros(L: ListeO): void { for (const [x, z, y, c] of [[-0.42, 1.02, 1.86, "#C8323A"], [0.02, 1.14, 1.78, "#2E5AA8"], [0.46, 1.0, 1.84, "#E8B84A"]] as const) { cy(L, [x, 0.03, z + 0.3], [0.5, 0.06, 0.5], "#22242C", "metal", undefined, null, undefined, N); tube(L, [x, 0.03, z + 0.3], [x, y - 0.42, z + 0.24], 0.05, "#3A3E48", "metal"); tube(L, [x, y - 0.42, z + 0.24], [x, y, z], 0.07, "#22242C", "lisse"); bx(L, [x, y - 0.16, z + 0.09], [0.2, 0.15, 0.2], c, "lisse", [0.5, 0, 0], null, undefined, N); sp(L, [x, y + 0.03, z - 0.02], [0.2, 0.24, 0.2], "#3A3E48", "laine"); } }
/** Salle des trophées : il s'approche de la place vide, et y pose la main sur « ici ». */
function gensTresor(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d);
  if (T < c(71)) { const p: V3 = [1.25, 0, 1.55], ry = PI + 0.42, b = pose0(T, p, ry, E, 0, { torse: 0.02, tete: [0.1, 0.05, 0], bg: [0.3, 0.12, -0.55], bd: [0.3, 0.12, -0.55] }); return [zz(p, ry, b, F("normal", "plat", "ferme"))]; }
  const p: V3 = [0, 0, 0.92], h = w(76) + 0.03, k = k01(T, h - 0.42, h), tape = fen(T, h, h + 0.03, h + 0.05, h + 0.3), base = pose0(T, p, PI, E, 0, { torse: 0.24 + 0.08 * k, tete: [0, mel(0.14, 0.0, k01(T, h + 0.2, h + 0.5)), 0], bg: [-0.2, 0.14, -0.3] });
  const m: V3 = [mel(0.8, 0.6, k), NICHE.y + 0.1 + 0.55 * (1 - k) - 0.012 * tape, mel(0.62, 0.12, k)];
  return [zz(p, PI, saisir(p, PI, E, base, { d: m }, k01(T, c(71) - 0.2, c(71) + 0.1)), T < h + 0.2 ? F("normal", "plat", "ferme", [0, 0.35]) : F("normal", "colere", "sourire", [0, 0]))];
}

// ================================================================== GLASGOW, AVANT LE COUP
export const FLAQUE: V3 = [0.6, 0, 3.1];
const marcheur = (d: Donnees) => trajet([[0.38, -5.91], [0.38, 12]], K(d).c(83) - 2.97, 2.8, { ryFin: 0 });
/** Instant où le pied tombe dans la flaque. */
export const plouf = (d: Donnees): number => K(d).c(83) + 0.215;
function gensAvant(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d);
  if (T < c(83)) return vingtDeux(T);
  if (T < c(86)) { const m = suit(marcheur(d), T, E, undefined, { amp: 1 }); return [zz(m.p, m.ry, m.pose, F("normal", "plat", "ferme")), joueur("rouge", [m.p[0] + 2.6, 0, m.p[2] - 1.6], 0, suit(trajet([[2.98, -5.8], [2.98, 12]], c(83) - 2.6, 2.8, { ryFin: 0 }), T, E).pose, EQ.leverkusen, { n: 13, g: 4, figurant: true })]; }
  if (T < c(88)) { const A: ActeurM[] = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const m = suit(trajet([[s * 1.8, -15.6 - 1.75 * i], [s * 1.8, 6]], c(86) - 3.0, 2.1), T, E, undefined, { g: i + s }); const z = s < 0 && i === 0; A.push(joueur(z ? "zidane" : `${s < 0 ? "blanc" : "rouge"}${i}`, m.p, m.ry, { ...m.pose, tete: [z ? 0.7 * fen(T, c(86) + 0.15, c(86) + 0.45, c(86) + 0.95, c(86) + 1.3) : 0, 0.02, 0] }, s < 0 ? EQ.madrid : EQ.leverkusen, { n: z ? 5 : [7, 10, 3, 4, 2][i], g: i * 3 + (s < 0 ? 20 : 2), style: z ? ZZ.madrid : undefined, figurant: !z, face: F("normal", "plat", "ferme", [z ? 0.3 : 0, 0], ["sueur"]) })); } return A; }
  if (T < c(92)) return rang(T);
  if (T < c(94)) return vingtDeux(T);
  if (T < c(104)) return montre(d, T).A;
  return [];
}
const SYS: V3[] = [[0, 0, -38], [-15, 0, -26], [-5.4, 0, -29], [5.4, 0, -29], [15, 0, -26], [-9, 0, -15], [0, 0, -17], [9, 0, -14], [-4, 0, -7.6], [6, 0, -8.4], [1.6, 0, -1.2]];
function vingtDeux(T: number): ActeurM[] { const A: ActeurM[] = []; for (const s of [-1, 1]) SYS.forEach((q, i) => { const ry = s < 0 ? 0 : PI, P: V3 = s < 0 ? [q[0], 0, q[2]] : [-q[0] + 0.4, 0, -q[2] + (i === 10 ? 1.4 : 0)]; A.push(joueur(`${s < 0 ? "blanc" : "rouge"}-${i}`, P, ry, pose0(T, P, ry, E, i, { bg: [-0.2, 0.3, -0.4], bd: [-0.2, 0.3, -0.4] }), i ? (s < 0 ? EQ.madrid : EQ.leverkusen) : s < 0 ? EQ.gardienVert : EQ.gardienGris, { n: i + 1, g: i + (s < 0 ? 30 : 0), figurant: true })); }); return A; }
/** Les deux équipes alignées sous la pluie, blancs à gauche, rouges à droite. */
export const RANG = { z: -1, pas: 1.84 };
function rang(T: number): ActeurM[] {
  const A: ActeurM[] = [], num = [[8, 5, 3, 7, 10, 4], [13, 10, 6, 19, 4, 5]];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const p: V3 = [s * (1.0 + RANG.pas * i), 0, RANG.z + 0.1 * (alea(i * 7 + s) - 0.5)], z = s < 0 && i === 1, r = s < 0 && i === 2, h = 0.02 * Math.sin(T * 2.3 + i * 2 + s), b = pose0(T, p, 0, E, i + s, { torse: h, bg: [0.32, 0.03, -0.42], bd: [0.32, 0.03, -0.42], tete: [z ? 0 : 0.12 * Math.sin(T * 0.8 + i * 3), z ? -0.02 : 0.03 * Math.sin(T + i), 0] });
    A.push(joueur(z ? "zidane" : r ? "carlos" : `${s < 0 ? "blanc" : "rouge"}${i}`, p, 0, b, s < 0 ? EQ.madrid : EQ.leverkusen, { n: num[s < 0 ? 0 : 1][i], g: i * 5 + (s < 0 ? 11 : 3), style: z ? ZZ.madrid : r ? RC : undefined, face: F(z ? "plisse" : "normal", i % 3 === 1 ? "colere" : "plat", "ferme", [0, 0], ["sueur"]) }));
  }
  return A;
}
/** L'arbitre regarde sa montre ; derrière, le jeu continue. */
export const ARB: V3 = [-3.2, 0, 8];
export function montre(d: Donnees, T: number): { A: ActeurM[]; W: V3 } {
  const { c } = K(d), k = k01(T, c(94) - 0.1, c(94) + 0.4), base = pose0(T, ARB, 0, E, 0, { torse: 0.08, tete: [0.22, 0.42 * k, 0], bd: [-0.7, 0.2, -1.7] }), cible: V3 = [ARB[0] + 0.42, mel(1.3, 1.74, k), ARB[2] + 0.84], pose = saisir(ARB, 0, E, base, { g: cible }), sq = squelette(ARB, 0, pose, E), W = pt(sq.coudeG, [0, -0.3, 0]);
  const A: ActeurM[] = [acteur("arbitre", ARB, 0, E, pose, GENS.arbitre, F("bas", "plat", "ferme", [0.1, 0.4], ["sueur"]), { plus: (L, q) => { const m = mainDe(q, "d"); bx(L, [0, -0.02, 0.2], [0.1, 0.12, 0.2], "#E8B84A", "metal", undefined, m, undefined, N); } })];
  [[-7.4, -1.5, 5.8, 0], [-5.2, -2.9, 5.6, 1], [-3.4, -0.6, 5.2, 0], [-10.4, -5.5, 4.6, 1], [-0.6, -6.4, 4.4, 0]].forEach(([x, z, v, e], i) => { const s = v * (T - c(94)); const p: V3 = [x - 4 + s * 0.9, 0, z + 0.3 * s]; A.push(joueur(`j${i}`, p, 1.25, foulee(v, s + i), e ? EQ.leverkusen : EQ.madrid, { n: [7, 6, 10, 19, 8][i], g: i * 3, figurant: true, etat: { glisse: true } })); });
  return { A, W };
}
/** Cadran tourné vers l'œil, posé sur le poignet. */
export function cadran(L: ListeO, W: V3, cam: V3, T: number): void { const v: V3 = [cam[0] - W[0], cam[1] - W[1], cam[2] - W[2]], l = Math.hypot(...v), M = tr(null, plus(W, v, 0.235 / l), [-Math.atan2(v[1], Math.hypot(v[0], v[2])), Math.atan2(v[0], v[2]), 0], 1, "YXZ"); cy(L, [0, 0, 0], [0.42, 0.1, 0.42], "#C8CCD4", "metal", [PI / 2, 0, 0], M, undefined, N); pq(L, [0, 0, 0.055], [0.37, 0.37], texMontre(-1.57 + Math.floor(T * 5) * 0.105), { M, alpha: true, brut: 1.0 }); }

// ================================================================== LA CLOCHE
export const PRC: V3 = [18.4, 0, 26.2], RYC = 0.06;
/** Instant où Roberto Carlos accroche le ballon. */
export const tCloche = (d: Donnees): number => K(d).w(111) - 0.04;
const BC = pointFrappe(PRC, RYC, "g", E);
function carlos(d: Donnees, T: number): { a: ActeurM; b: Balle } {
  const t0 = tCloche(d), ts = t0 - 0.36, v = 7.2, u = ts - T, s = u > 0.3 ? v * (u - 0.15) : u > 0 ? (v * u * u) / 0.6 : 0, p: V3 = [PRC[0] - Math.sin(RYC) * s, 0, PRC[2] - Math.cos(RYC) * s];
  if (T < ts) { const q0 = conduite(T, p, RYC, v, 60 - s, E), q = { ...q0, pose: { ...foulee(v, 60 - s), tete: [0, 0.22, 0] as [number, number, number] } }, k = k01(T, ts - 0.35, ts); return { a: joueur("carlos", p, RYC, mixP({ ...q.pose, torse: 0.34 }, frappe(T, t0, PRC, RYC, "g", 1.1, E, pose0(T, PRC, RYC, E, 1)), k * k), EQ.madrid, { n: 3, style: RC, face: F("normal", "colere", "force", [0, 0.2], ["sueur"]), etat: { glisse: true } }), b: { p: mel3(q.b, BC, k01(T, ts - 0.35, t0)), rot: q.rot } }; }
  const q = frappe(T, t0, PRC, RYC, "g", 1.1, E, pose0(T, PRC, RYC, E, 1)), b = cloche(d, T), sq = squelette(PRC, RYC, q, E), t = versTete(sq, b.p), k = k01(T, t0 + 0.12, t0 + 0.4), h = k01(T, t0 + 0.75, t0 + 1.15);
  return { a: joueur("carlos", PRC, RYC, { ...q, tete: [mel(q.tete?.[0] ?? 0, t[0], k), mel(q.tete?.[1] ?? 0, t[1], k), 0], bg: mixP(q, { ...q, bg: [-0.6, 0.75, -0.5] }, h).bg, bd: mixP(q, { ...q, bd: [-0.6, 0.75, -0.5] }, h).bd }, EQ.madrid, { n: 3, style: RC, etat: { glisse: T < t0 + 0.15 }, face: T < t0 + 0.15 ? F("normal", "colere", "force", [0, 0.2], ["sueur"]) : F("grand", "haut", "o", [0, -0.4], ["sueur"]), ouv: T < t0 + 0.15 ? 0.3 : 0.9 }), b };
}
/** Le ballon qui monte (bizarre : il tourne et il flotte). */
export function cloche(d: Donnees, T: number): Balle {
  const { c } = K(d), t0 = tCloche(d), w = Math.max(0, T - t0), f = 0.16 * Math.sin(w * 8.5) * borne(w * 3);
  if (T < c(116)) return { p: [BC[0] - 1.9 * w + f, BC[1] + 8 * w - 0.4 * w * w, BC[2] + 0.2 * w], rot: [w * 13, w * 5, f * 4] };
  if (T < c(119)) { const k = (T - c(116)) / (c(119) - c(116)); return { p: [mel(13.2, 11.4, k) + f, mel(8.6, 17.4, k), 27.2], rot: [w * 11, w * 5, f * 4] }; }
  const k = (T - c(119)) / (c(122) - c(119)); return { p: [mel(9.6, 7.6, k) + f, mel(18.4, 45, k), 27], rot: [w * 9, w * 4, f * 4] };
}
function gensCloche(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d);
  if (T < c(114)) {
    const r = carlos(d, T), t0 = tCloche(d), v = 6.6, st = t0 - 0.05, u = st - T, s = u > 0 ? v * u : 0, q: V3 = [15.7 - 0.02 * s, 0, 25.4 - s - 0.4], k = k01(T, st - 0.2, st + 0.12), b = pose0(T, q, 0.5, E, 3, { y: -0.12, torse: 0.2, tete: [0.3, -0.5 * k01(T, t0 + 0.2, t0 + 0.5), 0], bg: [-0.7, 0.8, -0.3], bd: [-0.3, 0.9, -0.3] });
    return [r.a, joueur("defenseur", q, mel(0.08, 0.5, k), mixP(foulee(v, 60 - s), b, k), EQ.leverkusen, { n: 2, g: 9, face: T < t0 + 0.2 ? F("normal", "colere", "force", [0, 0], ["sueur"]) : F("grand", "haut", "o", [0, -0.4], ["sueur"]), ouv: T < t0 + 0.2 ? 0.4 : 0.8, etat: { glisse: true } }), joueur("blanc8", [12.4, 0, 21 + 0.5 * (T - c(104))], 0.5, foulee(3, 0.5 * (T - c(104)) * 2), EQ.madrid, { n: 8, g: 6, figurant: true, etat: { glisse: true } }), joueur("rouge6", [13.6, 0, 32.4], -2.6, pose0(T, [13.6, 0, 32.4], -2.6, E, 6, { y: -0.1, torse: 0.16, bg: [-0.4, 0.7, -0.4], bd: [-0.4, 0.7, -0.4] }), EQ.leverkusen, { n: 6, g: 14, figurant: true })];
  }
  // « Une cloche. » : cinq têtes se lèvent l'une après l'autre
  return NEZ.map(([x, z, e, n, g], i) => { const p: V3 = [x, 0, z], ry = 0.06 * (2 - i), h = k01(T, c(114) + 0.1 + 0.12 * i, c(114) + 0.26 + 0.12 * i), b = pose0(T, p, ry, E, i, { torse: mel(0.12, -0.12, h), tete: [0.14 * h, mel(0.12, -0.62, h), 0], bg: [-0.25, mel(0.2, 0.5, h), -0.5], bd: [-0.25, mel(0.2, 0.5, h), -0.5] }); return joueur(`nez${i}`, p, ry, b, e ? EQ.leverkusen : EQ.madrid, { n, g, face: h > 0.5 ? F("grand", "haut", "o", [0, -0.5], ["sueur"]) : F("normal", "colere", "ferme", [0, 0], ["sueur"]), ouv: h > 0.5 ? 0.6 + 0.12 * i : 0 }); });
}
const NEZ: Array<[number, number, number, number, number]> = [[-3.0, 17.2, 0, 7, 12], [-1.5, 16.2, 1, 6, 5], [0, 17.0, 0, 10, 22], [1.5, 16.1, 1, 19, 8], [3.0, 17.1, 1, 13, 3]];

// ================================================================== AUTOUR DE LA VOLÉE
const AUTOUR: Array<{ e: 0 | 1; x: number; z: number; v?: [number, number]; n: number; g: number }> = [
  { e: 1, x: 6.4, z: 33.6, v: [4.9, 31.4], n: 6, g: 5 }, { e: 1, x: -4.4, z: 31.2, n: 4, g: 9 }, { e: 1, x: 8.2, z: 28.6, n: 19, g: 14 }, { e: 1, x: -7.6, z: 28.4, n: 13, g: 3 }, { e: 1, x: -1.6, z: 35.0, n: 2, g: 17 },
  { e: 0, x: -3.4, z: 33.4, n: 7, g: 21 }, { e: 0, x: -6.2, z: 24.4, n: 10, g: 26 }, { e: 0, x: 6.6, z: 23.2, n: 8, g: 31 }, { e: 0, x: 3.6, z: 36.6, n: 9, g: 38 },
];
export function gensVolee(d: Donnees, T: number, o: { seul?: boolean; sans?: number[] } = {}): ActeurM[] {
  const u = uVol(d, T), { c } = K(d), b = u < -1.05 ? ([6, 30, 27] as V3) : ballonVolee(u).p, C = corpsVolee(u, { cible: b, T });
  const joie = k01(u, 0.62, 0.85), pose = joie > 0 ? { ...C.pose, bg: mixP(C.pose, victoire(T, 1), joie).bg, bd: mixP(C.pose, victoire(T, 1), joie).bd } : C.pose, regard: [number, number] = u < -0.1 ? [0, -0.6] : [0.2, 0.3];
  const face = u < -0.13 ? F("normal", u < -0.6 ? "plat" : "colere", "ferme", regard, ["sueur"]) : u < 0.12 ? F("plisse", "colere", "force", regard, ["sueur"]) : u < 0.5 ? F("grand", "colere", "ferme", [0, 0], ["sueur"]) : F("grand", "haut", "rire", [0, 0], ["sueur"]);
  const z = zz(C.p, C.ry, pose, face, { ouv: u > 0.55 ? 1.4 : u > -0.1 && u < 0.12 ? 0.5 : 0 }); z.sq = joie > 0 ? { ...squelette(C.p, C.ry, pose, E), piedG: C.sq.piedG, piedD: C.sq.piedD } : C.sq;
  if (o.seul) return [z];
  const A = [z];
  AUTOUR.forEach((q, i) => {
    if (o.sans?.includes(i)) return;
    const k = q.v ? lisse((u + 1.1) / 1.5) : 0, p: V3 = q.v ? [mel(q.x, q.v[0], k), 0, mel(q.z, q.v[1], k)] : [q.x, 0, q.z], ry = Math.atan2(C.p[0] - p[0], C.p[2] - p[2]) * (q.e ? 1 : 0.6), but = u > 0.6;
    const base = pose0(T, p, ry, E, i, { y: -0.05, torse: u < -0.5 ? -0.05 : 0.08, ...(but ? (q.e ? { bg: [-2.3, 0.55, -1.9], bd: [-2.3, 0.55, -1.9] } : { bg: victoire(T, i).bg, bd: victoire(T, i).bd }) : { bg: [-0.3, 0.5 + 0.1 * Math.sin(u * 3 + i), -0.6], bd: [-0.3, 0.5, -0.6] }) }), t = versTete(squelette(p, ry, base, E), b, 1.1, -0.7);
    A.push(joueur(`${q.e ? "rouge" : "blanc"}${i}`, p, ry, { ...base, tete: [t[0], t[1], 0] }, q.e ? EQ.leverkusen : EQ.madrid, { n: q.n, g: q.g, figurant: true, face: but ? (q.e ? F("grand", "inquiet", "pince") : F("joie", "haut", "rire")) : F("grand", "haut", "o", [0, u < -0.3 ? -0.4 : 0], ["sueur"]), ouv: but && !q.e ? 1.2 : 0.4 }));
  });
  const g = plongeon(u, 0.2, [-0.5, 0.05, 39.0], PI, -1, 3.0, 0.95, E);
  A.push(joueur("gardien", g.p, g.ry, g.pose, EQ.gardienGris, { n: 1, g: 17, rx: g.rx, posture: g.posture, figurant: true, face: u > 0.18 ? F("grand", "inquiet", "o") : F("normal", "colere", "ferme"), ouv: u > 0.18 ? 1 : 0, etat: { enLair: u > 0.2 }, plus: gants }));
  if (T > 100 && T < c(133)) A.push(joueur("carlos", PRC, RYC, pose0(T, PRC, RYC, E, 2, { torse: -0.08, tete: [-0.7, -0.6, 0], bg: [-0.6, 0.75, -0.5], bd: [-0.6, 0.75, -0.5] }), EQ.madrid, { n: 3, style: RC, figurant: true, face: F("grand", "haut", "o", [0, -0.4]) }));
  return A;
}
// ================================================================== OH LÀ LÀ
/** Trois visages, l'un après l'autre : le défenseur, un supporter rouge et sa casquette, celui qui a lancé la cloche. */
export const OH: Array<{ id: string; p: V3; ry: number }> = [{ id: "oh0", p: [6.0, 0, 30], ry: -2.6 }, { id: "oh1", p: [-6, 0, 24], ry: 0.3 }, { id: "carlos", p: [18.4, 0, 26], ry: -0.7 }];
/** Un seul plan, trois visages : instants des deux coupes internes. */
export const ohT = (d: Donnees): [number, number, number] => { const a = K(d).c(150); return [a, a + 0.36, a + 0.7]; };
export const ohI = (d: Donnees, T: number): 0 | 1 | 2 => { const q = ohT(d); return T < q[1] ? 0 : T < q[2] ? 1 : 2; };
function gensOh(d: Donnees, T: number): ActeurM[] {
  const i = ohI(d, T), q = OH[i], t0 = ohT(d)[i], k = k01(T, t0 - 0.05, t0 + 0.2), tr0 = 0.015 * Math.sin(T * 24) * (1 - k), tete: Partial<Pose> = { bg: [mel(-1.9, -2.35, k), 0.62, -2.0], bd: [mel(-1.9, -2.35, k), 0.62, -2.0], torse: -0.06, tete: [0, -0.06 + tr0, 0] };
  const b = pose0(T, q.p, q.ry, E, i, i === 1 ? { torse: 0.04, tete: [0, 0.02, 0.1 * k], bg: [-0.3, 0.3, -0.5], bd: [-0.3, 0.3, -0.5] } : tete);
  return [i === 2 ? joueur("carlos", q.p, q.ry, b, EQ.madrid, { n: 3, style: RC, face: F("grand", "haut", "o", [0, 0], ["sueur"]), ouv: 1 + 0.7 * k }) : joueur(q.id, q.p, q.ry, b, EQ.leverkusen, { n: i ? 13 : 6, g: i ? 3 : 5, face: F("grand", i ? "inquiet" : "haut", "o", [0, 0], ["sueur"]), ouv: 0.9 + 0.7 * k })];
}
// ================================================================== DEUX À UN
export function joie21(d: Donnees, T: number): ActeurM {
  const { c } = K(d), v = 7.2, s = v * (T - c(153)), ry = 0.32, p: V3 = [1.4 + Math.sin(ry) * s, 0, 22 + Math.cos(ry) * s], q = foulee(v, s + 0.6);
  return zz(p, ry, { ...q, torse: 0.06, tete: [-0.12, -0.12, 0.06 * Math.sin(T * 9)], bg: [q.bg[0], 0.3, -1.2], bd: [-2.75, 0.32, -0.25] }, F("grand", "colere", "rire", [0, 0], ["sueur"]), { ouv: 1.9, etat: { glisse: true } });
}

// ================================================================== CASILLAS
export type Arret = { t: number; H: V3 };
const iker = (p: V3, ry: number, pose: Pose, face: Face, o: J = {}): ActeurM => joueur("casillas", p, ry, pose, EQ.gardienVert, { n: 1, style: IKER, face, plus: gants, ...o });
const PLO = { a: { p: [-0.3, 0.05, 38.7] as V3, c: 1 as const, h: 0.85 }, b: { p: [0.2, 0.05, 38.8] as V3, c: -1 as const, h: 1.2 } };
export const arrets = (d: Donnees) => { const { c } = K(d); return { s1: c(162) + 0.4, s2: c(164) + 0.3, s3: c(166) + 0.4 }; };
const RET = 0.27;
const plonge = (q: (typeof PLO)["a" | "b"], T: number, s: number) => plongeon(T, s - RET, q.p, PI, q.c, 3.1, q.h, E);
const mains = (q: (typeof PLO)["a" | "b"]): V3 => { const g = plonge(q, 0, 0), sq = squelette(g.p, g.ry, g.pose, E, g.rx), a = pt(sq.coudeG, [0, -0.62, 0]), b = pt(sq.coudeD, [0, -0.62, 0]), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; return [m[0] - q.c * 0.16, m[1], m[2] - R * 0.7]; };
export const MAINS = { a: mains(PLO.a), b: mains(PLO.b) };
const PSAUT: V3 = [0.3, 0, 37.6];
/** Troisième arrêt : il saute, prend le ballon au-dessus de la tête, retombe et le serre. */
function capte(d: Donnees, T: number): { a: ActeurM; b: Balle } {
  const s = arrets(d).s3, h = 1.15, t0 = s - Math.sqrt((2 * h) / 26), j = bond(T, t0, h), p: V3 = [PSAUT[0], j.y * E, PSAUT[2]], serre = k01(T, s + 0.3, s + 0.62), leve = k01(T, t0 - 0.1, s - 0.08), ry = PI;
  const loc = (y: number, z: number): V3 => [p[0], p[1] + E * y, p[2] - E * z], bh = loc(mel(2.62, 1.42, serre), mel(0.5, 0.56, serre)), libre: V3 = mel3([-3.2, 6.2, 24], [PSAUT[0], 0, 0], 0);
  const base0 = pose0(T, PSAUT, ry, E, 0, { torse: 0.02, bg: [-0.5, 0.5, -0.6], bd: [-0.5, 0.5, -0.6], tete: [0, mel(-0.45, 0.02, serre), 0] }), air: Pose = { ...base0, jg: [-0.9, 0.08, 1.2], jd: [0.12, 0.06, 0.35], pg: 0.5, pd: 0.7 }, k = k01(T, t0 - 0.02, t0 + 0.1) * (1 - k01(T, j.t1 - 0.12, j.t1)), sol = flechit(PSAUT, ry, E, base0, Math.max(0.001, j.plie)), P = mixP(sol, air, k);
  const pose = saisir(p, ry, E, P, { g: [bh[0] - 0.3, bh[1] - 0.02, bh[2] + 0.04], d: [bh[0] + 0.3, bh[1] - 0.02, bh[2] + 0.04] }, leve), v = borne((T - (s - 0.55)) / 0.55), dep: V3 = libre, arr = (() => { const y = h * E; return [PSAUT[0], y + E * 2.62, PSAUT[2] - E * 0.5] as V3; })();
  return { a: iker(p, ry, pose, serre > 0.6 ? F("normal", "colere", "ferme", [0, 0], ["sueur"]) : F("grand", "colere", "force", [0, -0.4], ["sueur"]), { ouv: serre > 0.6 ? 0 : 0.4, etat: { enLair: j.enLair, apparait: T < K(d).c(166) + 0.07, glisse: T < K(d).c(166) + 0.55 } }), b: T < s ? { p: [mel(dep[0], arr[0], v), mel(dep[1], arr[1], v) + 0.8 * v * (1 - v), mel(dep[2], arr[2], v)], rot: [v * 9, 0.4, 0] } : { p: bh, rot: [9, 0.4, 0] } };
}
function gensCasillas(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d), S = arrets(d);
  if (T < c(162)) {
    const p: V3 = [0.9, 0, 36.6], x = 0.22 * Math.sin(T * 5.5), A = [iker([p[0] + x, 0, p[2]], PI, pose0(T, [p[0] + x, 0, p[2]], PI, E, 0, { y: -0.16, torse: 0.3, tete: [0, -0.2, 0], bg: [-0.6, 0.62, -0.7], bd: [-0.6, 0.62, -0.7] }), F("normal", "colere", "ferme", [0, 0], ["sueur"]), { etat: { glisse: true } })];
    VAGUE.forEach(([X, z, v, n], i) => { const s = v * (T - c(156)), p1: V3 = [X, 0, z + s]; A.push(joueur(`rouge${i}`, p1, 0, foulee(v, s + i), EQ.leverkusen, { n, g: i * 4 + 1, figurant: true, face: F("normal", "colere", "force", [0, 0], ["sueur"]), ouv: 0.5, etat: { glisse: true } })); });
    return A;
  }
  const tir = (p: V3, s: number, n: number, ry: number): ActeurM => joueur("tireur", p, ry, frappe(T, s - RET - 0.08, p, ry, "d", 1.0, E, pose0(T, p, ry, E, 2)), EQ.leverkusen, { n, g: n, figurant: true, face: F("normal", "colere", "force") });
  if (T < c(164)) { const g = plonge(PLO.a, T, S.s1); return [iker(g.p, g.ry, g.pose, F("grand", "colere", "force", [0, 0], ["sueur"]), { rx: g.rx, posture: g.posture, ouv: 0.5, etat: { enLair: T > S.s1 - RET } }), tir(TIRS.a, S.s1, 9, 0.12)]; }
  if (T < c(166)) { const g = plonge(PLO.b, T, S.s2); return [iker(g.p, g.ry, g.pose, F("grand", "colere", "force", [0, 0], ["sueur"]), { rx: g.rx, posture: g.posture, ouv: 0.5, etat: { enLair: T > S.s2 - RET } }), tir(TIRS.b, S.s2, 13, -0.1)]; }
  if (T < c(169)) { const r = capte(d, T), s = S.s3; return [r.a, ...([[-1.6, 36.2, 0.55, 6], [2.5, 35.9, 0.5, 19]] as const).map(([x, z, h, n], i) => { const j = bond(T, s - 0.2, h), P: V3 = [x, j.y, z]; return joueur(`rouge${i}`, P, 0.1 - 0.2 * i, { ...(j.enLair ? pose0(T, [x, 0, z], 0, E, i) : flechit([x, 0, z], 0.1 - 0.2 * i, E, pose0(T, [x, 0, z], 0.1 - 0.2 * i, E, i), Math.max(0.001, j.plie))), bg: [-0.6, 0.8, -0.6], bd: [-0.6, 0.8, -0.6], tete: [0, -0.35, 0] }, EQ.leverkusen, { n, g: n, figurant: true, face: F("grand", "inquiet", "o"), etat: { enLair: j.enLair } }); })]; }
  return fini(d, T);
}
const VAGUE: Array<[number, number, number, number]> = [[-8.6, 21, 5.8, 6], [-5.0, 23.5, 5.4, 13], [-1.6, 20.0, 6.2, 10], [1.9, 23.0, 5.8, 9], [5.4, 21.0, 6.0, 19], [8.8, 23.4, 5.2, 4], [-3.2, 16.0, 6.2, 8], [3.8, 16.4, 6.2, 2]];
export const TIRS: { a: V3; b: V3 } = { a: [-2.0, 0, 30.6], b: [3.4, 0, 31.2] };
/** Ballon des trois arrêts et de la vague. */
export function balleArret(d: Donnees, T: number): Balle | null {
  const { c } = K(d), S = arrets(d);
  if (T < c(156) || T >= c(169)) return null;
  if (T < c(162)) { const [X, z, v] = VAGUE[2], s = v * (T - c(156)); const q = conduite(T, [X, 0, z + s], 0, v, s + 2, E); return { p: q.b, rot: q.rot }; }
  if (T < c(166)) {
    const A = T < c(164), s = A ? S.s1 : S.s2, H = A ? MAINS.a : MAINS.b, P = pointFrappe(A ? TIRS.a : TIRS.b, A ? 0.12 : -0.1, "d", E), t0 = s - RET - 0.08, u = T - s;
    if (T < t0) return { p: P, rot: [0.4, 0.3, 0] };
    if (u < 0) { const k = (T - t0) / (s - t0); return { p: mel3(P, H, k), rot: [k * 6, 0.3, 0] }; }
    const f: V3 = A ? [-6.5, 3.4, -3.2] : [3.6, 6.4, -0.8]; return { p: [H[0] + f[0] * u, Math.max(R, H[1] + f[1] * u - 5 * u * u), H[2] + f[2] * u], rot: [6 - u * 9, u * 7, 0] };
  }
  return capte(d, T).b;
}
/** « C'est fini ! » : à genoux, bras au ciel ; les copains arrivent. */
export const FINI: V3 = [0, 0, 20];
function fini(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d), t = T - c(169), A = [zz(FINI, 0, glissade(T, 0), F("ferme", "haut", "rire", [0, 0], ["sueur"]), { ouv: 1.6, posture: "genoux" })];
  [[-2.7, 12.2, 4.6, 0], [2.6, 13.0, 4.4, 1], [0.4, 9.6, 4.6, 2], [-5.2, 11.0, 4.2, 3]].forEach(([x, z, v, i]) => { const s = v * t, ry = Math.atan2(-x * 0.5, 8), p: V3 = [x + Math.sin(ry) * s, 0, z + Math.cos(ry) * s], q = foulee(v, s + i); A.push(joueur(i === 0 ? "carlos" : `blanc${i}`, p, ry, { ...q, torse: 0.04, bg: [-2.6, 0.4, -0.3], bd: [-2.6, 0.4, -0.3] }, EQ.madrid, { n: [3, 7, 10, 8][i], g: 20 + i * 4, style: i === 0 ? RC : undefined, figurant: true, face: F("joie", "haut", "rire"), ouv: 1.4, etat: { glisse: true } })); });
  return A;
}

// ================================================================== LA COUPE DANS SES MAINS
export const POD: V3 = [0, 0, -4];
/** Éclat de la vitre. */
export const tBris = (d: Donnees): number => K(d).w(175) + 0.02;
/** Inclinaison de la tête vers la coupe. */
const ROUL = 0.2;
export function coupeMains(d: Donnees, T: number): { a: ActeurM; M: M4 } {
  const { c } = K(d);
  if (T < c(179)) { // derrière la vitrine, les mains viennent sur les anses
    const p: V3 = [0, 0, POD[2] - 1.36], k = k01(T, tBris(d) + 0.12, tBris(d) + 0.62), M = tr(null, [0, VIT.base + 0.1, POD[2]]), y = VIT.base + 0.1 + 0.66 * CUP, z = POD[2] - 0.06, b = pose0(T, p, 0, E, 0, { torse: mel(0.02, 0.13, k), tete: [0, mel(0.12, 0.06, k), 0], bg: [-0.15, 0.12, -0.2], bd: [-0.15, 0.12, -0.2] }), pose = saisir(p, 0, E, b, { g: [0.46 * CUP, y, z], d: [-0.46 * CUP, y, z] }, k);
    return { a: zz(p, 0, pose, F("grand", "inquiet", k > 0.7 ? "sourire" : "o", [0, 0.3], ["sueur"]), { ouv: k > 0.7 ? 0 : 0.35 }), M };
  }
  const p: V3 = [0, 0, -5], ry = -0.5, r = 0.025 * Math.sin(T * 1.5), e = 1.06, b = pose0(T, p, ry, E, 0, { torse: 0.08 + r * 0.6, roulis: r, tete: [0.2, 0.2 + 0.015 * Math.sin(T * 1.5 + 1), ROUL + r] }), sq = squelette(p, ry, b, E), f = pt(sq.tete, [-0.3, 0.66, 0.4]), u: V3 = [-0.62, 0, 0.785], M = tr(null, [f[0] + u[0] * 0.27 * e, f[1] - 0.84 * e, f[2] + u[2] * 0.27 * e], [0, -0.67, r]);
  return { a: zz(p, ry, saisir(p, ry, E, b, { g: pt(M, [0.12 * e, 0.2 * e, -0.22 * e]), d: pt(M, [-0.2 * e, 0.1 * e, -0.2]) }), F("ferme", "doux", "sourire", [0, 0], ["sueur"], 1)), M };
}
function gensCoupe(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d), A = [coupeMains(d, T).a]; if (T < c(179)) return A;
  ([[-2.4, -8.0, 7, 21], [2.6, -8.2, 10, 26], [-0.7, -9.2, 8, 31], [4.6, -7.4, 4, 35], [-4.8, -7.6, 3, 2]] as const).forEach(([x, z, n, g], i) => { const u = ((((T + i * 0.17) / 0.6) % 1) + 1) % 1, h = u < 0.62 ? 4 * 0.4 * (u / 0.62) * (1 - u / 0.62) : 0, P: V3 = [x, h, z]; A.push(joueur(n === 3 ? "carlos" : `blanc${i}`, P, 0.04 * i, { ...(h > 0.01 ? pose0(T, [x, 0, z], 0, E, i) : flechit([x, 0, z], 0.04 * i, E, pose0(T, [x, 0, z], 0.04 * i, E, i), 0.16 * Math.sin((PI * (u - 0.62)) / 0.38) + 0.001)), bg: victoire(T, i).bg, bd: victoire(T, i).bd }, EQ.madrid, { n, g, style: n === 3 ? RC : undefined, figurant: true, face: F("joie", "haut", "rire"), ouv: 1.4, etat: { enLair: h > 0.01 } })); });
  return A;
}
// ================================================================== 2020
const LECTEUR: Style = { peau: "#E8B890", iris: "#4A6A8A", poil: "#8E8A86", coupe: "degrade", tenue: "pull", haut: "#C8863A", bas: "#3E4450", pied: "#3A2A20", c2: "#A86A2A", acc: ["lunettes"] };
export const MAG: V3 = [-0.12, CAFE + 0.005, 0.92];
/** Le magazine : hauteur de chute, ouverture. */
export const mag = (d: Donnees, T: number): { y: number; k: number } => { const { c, w } = K(d), t0 = c(190) + 0.22, u = t0 - T; return { y: u > 0 ? 7 * u * u + 0.6 * u : 0.05 * Math.abs(Math.sin((T - t0) * 22)) * Math.exp(-(T - t0) / 0.07), k: k01(T, w(196) + 0.05, w(199) + 0.35) }; };
export function gensCafe(d: Donnees, T: number): ActeurM[] {
  const { c, w } = K(d), p: V3 = [0, 0, 2.98], base = assisSur(T, 0.48, E, 0), m = mag(d, T), a = PI * m.k, lache = k01(m.k, 0.62, 0.8), regard = k01(T, c(208) + 0.05, c(208) + 0.35);
  const bord: V3 = [MAG[0] - 0.75 * (1 - m.k) + 1.42 * Math.cos(Math.min(a, 2.0)), MAG[1] + 0.12 + 1.42 * Math.max(0, Math.sin(a)), MAG[2] + 0.55], repos: V3 = [0.78, CAFE + 0.12, 1.75], dr = mel3(mel3(repos, bord, k01(T, w(194), w(196))), repos, lache), P: Pose = { ...base, torse: mel(0.2, 0.12, regard), tete: [0.16 * regard, mel(0.5, 0.0, regard), 0.14 * regard] };
  return [acteur("lecteur", p, PI, E, saisir(p, PI, E, P, { d: dr, g: [-0.78, CAFE + 0.12, 1.75] }), LECTEUR, regard > 0.5 ? F("normal", "haut", "sourire", [0, 0], ["moustache"]) : F("bas", "plat", "ferme", [0, 0.4], ["moustache"]), { posture: "assis" })];
}
// ================================================================== LE PIED, APRÈS LE MATCH
export const PIED: V3 = [0, 0, 2];
function piedSurBalle(T: number): { a: ActeurM; b: Balle } {
  const p = PIED, r = 0.06 * Math.sin(T * 2.6), W = (x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], base: Pose = { ...pose0(T, p, 0, E), y: -0.035, bg: [-0.15, 0.3, -0.5], bd: [-0.15, 0.3, -0.4], tete: [0, 0.02, 0] }, sq = squelette(p, 0, base, E);
  return { a: zz(p, 0, { ...base, jg: jambeVers(sq, "g", W(0.24, 0.6, 0.42 + r)), pg: 0.12 }, F("normal", "haut", "sourire", [0, 0], ["sueur"])), b: { p: W(0.24, R, 0.52 + r * 0.5), rot: [r / R, 0, 0] } };
}
// ================================================================== 2003
export function gensScene(d: Donnees, T: number): { A: ActeurM[]; M: M4 } {
  const { c, w } = K(d), pz: V3 = [-1.0, SCENE, -2.4], pr: V3 = [1.26, SCENE, -2.6], rz = 0.98, rr = -1.05, donne = k01(T, w(226) - 0.35, w(226) + 0.2), leve = k01(T, w(230) - 0.2, w(230) + 0.4), tourne = T >= c(228);
  if (!tourne) {
    const s = (p: V3, ry: number, f: number, y: number, x: number): V3 => [p[0] + Math.sin(ry) * f + Math.cos(ry) * x, p[1] + y, p[2] + Math.cos(ry) * f - Math.sin(ry) * x], a = s(pr, rr, 0.8, 0.98, 0), b = s(pz, rz, 0.8, 1.04, 0), q = mel3(a, b, donne), bz = pose0(T, pz, rz, E, 0, { torse: 0.06, tete: [-0.5 + 0.2 * donne, 0.1, 0] }), bp = pose0(T, pr, rr, E, 2, { torse: 0.12 - 0.08 * donne, tete: [0.45, 0.04, 0] }), M = tr(null, q, [0, 0.1, 0]);
    const pres: Style = { peau: "#A06A44", iris: "#3A2A20", poil: "#17110F", coupe: "chignon", tenue: "robe", haut: "#1E7A6A", bas: "#1E7A6A", pied: "#C8963E", c2: "#E8C878", c3: "#E8B84A" };
    return { M, A: [acteur("zidane", pz, rz, E, saisir(pz, rz, E, bz, { g: [q[0] - 0.16, q[1] + 0.12, q[2] - 0.3], d: [q[0] - 0.24, q[1] + 0.12, q[2] + 0.24] }, k01(T, w(226) - 0.5, w(226) - 0.15)), COSTUME, F("joie", "haut", "sourire")), acteur("hote", pr, rr, E, saisir(pr, rr, E, bp, { d: [q[0] + 0.22, q[1] + 0.1, q[2] - 0.28], g: [q[0] + 0.16, q[1] + 0.1, q[2] + 0.28] }, 1 - k01(T, w(226) + 0.2, w(226) + 0.45)), pres, F("joie", "haut", "rire"), { ouv: 0.5 })] };
  }
  const p: V3 = [0, SCENE, -2.2], q: V3 = mel3([0, SCENE + E * 1.0, p[2] + E * 0.86], [-0.86, SCENE + E * 2.32, p[2] + E * 0.24], leve).map((x, i) => x + [-0.3, -0.1, 0.42][i] * Math.sin(PI * leve)) as V3, b = pose0(T, p, 0, E, 0, { torse: 0.03 - 0.06 * leve, tete: [0.1 * leve, 0.02 - 0.08 * leve, 0.05 * Math.sin(T * 2)] }), M = tr(null, q, [0, 0.2 * Math.sin(T * 0.9), 0]), poing: V3 = [0.95, SCENE + E * 2.1 + 0.1 * Math.sin(T * 9), p[2] + 0.3];
  return { M, A: [acteur("zidane", p, 0, E, saisir(p, 0, E, b, { g: mel3([0.3, q[1] + 0.12, q[2] - 0.08], poing, k01(leve, 0.1, 0.9)), d: [q[0] - mel(0.3, 0.02, leve), q[1] + mel(0.12, -0.08, leve), q[2] - mel(0.08, 0.02, leve)] }), COSTUME, F("joie", "haut", leve > 0.6 ? "rire" : "sourire"), { ouv: leve > 0.6 ? 0.8 : 0 })] };
}
// ================================================================== CHEZ LUI
export const TROIS_X = [0.1, 1.0, 1.9], TROIS_Z = -0.28, OR3 = 0.86, SEAU: V3 = [-1.15, MEUBLE, -0.2];
export function chezLui(d: Donnees, T: number): { a: ActeurM; M3: M4; eponge: V3 | null; frotte: number } {
  const { c } = K(d), a = c(233), pose1 = k01(T, a + 0.05, a + 0.5), lache = k01(T, a + 0.55, a + 0.8), vaSeau = k01(T, a + 0.75, a + 1.1), plonge0 = fen(T, a + 1.1, a + 1.2, a + 1.28, a + 1.4), va = k01(T, a + 1.4, a + 1.85), fr = k01(T, a + 1.85, a + 2.0), x = mel(mel(0.95, 0.15, vaSeau), 0.72, va), p: V3 = [x, 0, -1.32];
  const m3: V3 = [TROIS_X[2], MEUBLE + 0.34 * (1 - pose1), TROIS_Z - 0.16 * (1 - pose1)], base = pose0(T, p, 0, E, 0, { torse: 0.26 + 0.02 * Math.sin(T * 2), tete: [mel(mel(0.6, -0.55, vaSeau), 0.05, va), mel(0.24, 0.12, k01(T, a + 2.0, a + 2.4)), 0.06 * va] }), W: V3 = [TROIS_X[1], MEUBLE + 0.97 * OR3, TROIS_Z - 0.16], cercle = T * 9, haut: V3 = [SEAU[0] + 0.12, MEUBLE + 0.98, SEAU[2] - 0.12], bas: V3 = [SEAU[0] + 0.12, MEUBLE + 0.72, SEAU[2] - 0.12];
  const mainD: V3 = va > 0 ? mel3(haut, [W[0] - 0.24 * Math.cos(cercle) * fr, W[1] + 0.1, W[2] + 0.16 * Math.sin(cercle) * fr], va) : mel3([x - 0.5, 1.5, -0.7], mel3(haut, bas, plonge0), vaSeau), mainG: V3 = mel3([m3[0] - 0.02, m3[1] + 0.2, m3[2] - 0.34], [TROIS_X[2] - 0.45, MEUBLE + 0.19, -0.56], lache), pose = saisir(p, 0, E, base, { d: mainD, g: mainG }), vu = T > a + 1.95;
  const pas = Math.max(fen(T, a + 0.75, a + 0.85, a + 1.0, a + 1.1), fen(T, a + 1.4, a + 1.5, a + 1.7, a + 1.85));
  return { a: acteur("zidane", p, 0, E, { ...pose, y: (pose.y ?? 0) - 0.02 * pas }, { ...ZZ.madrid, tenue: "chemise", haut: "#5A82A8", bas: "#3E4450", c2: "#E8E4DA", court: false, coupe: "tonsure" }, vu ? F("joie", "doux", "sourire", [0, 0.1]) : F("normal", "plat", "sourire", [vaSeau > 0.3 && va < 0.5 ? -0.3 : 0.2, 0.3]), { etat: { glisse: true } }), M3: tr(null, m3, [0, 0.2, 0]), eponge: T > a + 1.0 ? [mainD[0], mainD[1] - 0.1, mainD[2] + 0.02] : null, frotte: fr };
}

// ================================================================== TOUT LE MONDE
const memoA = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function gensG(d: Donnees, T: number): ActeurM[] {
  let m = memoA.get(d); if (!m) memoA.set(d, (m = new Map()));
  let r = m.get(T); if (!r) { r = calcule(d, T); if (m.size > 40) m.clear(); m.set(T, r); } return r;
}
function calcule(d: Donnees, T: number): ActeurM[] {
  const { c } = K(d); if (T < 100) return gensVolee(d, T);
  if (T < c(28)) return gensVitrine(d, T); if (T < c(34)) return [signe(d, T).a]; if (T < c(63)) return gensMadrid(d, T); if (T < c(77)) return gensTresor(d, T); if (T < c(104)) return gensAvant(d, T);
  if (T < c(116)) return gensCloche(d, T); if (T < c(122)) return gensVolee(d, T); if (T < c(125)) return []; if (T < c(133)) return gensVolee(d, T, { seul: T >= c(130) }); if (T < c(135)) return [];
  if (T < c(150)) return gensVolee(d, T, { sans: T >= c(139) && T < c(146) ? [2] : T >= c(146) ? [6, 8] : [] }); if (T < c(153)) return gensOh(d, T); if (T < c(156)) return [joie21(d, T)]; if (T < c(172)) return gensCasillas(d, T); if (T < c(190)) return gensCoupe(d, T);
  if (T < c(214)) return gensCafe(d, T); if (T < c(220)) return []; if (T < c(223)) return [piedSurBalle(T).a]; if (T < c(233)) return gensScene(d, T).A; return [chezLui(d, T).a];
}
/** Où est le ballon de match ? (null = pas de ballon à dessiner ici) */
export function balleG(d: Donnees, T: number): Balle | null {
  const { c } = K(d); if (T < 100) return ballonVolee(uVol(d, T));
  if (T >= c(104) && T < c(114)) return carlos(d, T).b; if (T >= c(116) && T < c(122)) return cloche(d, T); if (T >= c(122) && T < c(125)) { const k = (T - c(122)) / (c(125) - c(122)), q = 1 - (1 - k) ** 2; return { p: [mel(-0.5, 0, q), 250 + mel(-2.3, 0.62, q), 367.3], rot: [T * 5, T * 2, 0.3] }; } if (T >= c(135) && T < c(150)) return ballonVolee(uVol(d, T));
  if (T >= c(156) && T < c(169)) return balleArret(d, T); if (T >= c(220) && T < c(223)) return piedSurBalle(T).b;
  return null;
}
void roule; void debout; void CONTACT;
