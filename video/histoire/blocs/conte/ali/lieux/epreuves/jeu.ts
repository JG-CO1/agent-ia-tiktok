/** Lieu « epreuves » — qui joue, plan par plan. Tout est fonction de T ; les objets tenus (ceinture, gants, torche, médaille) sont calculés ici et dessinés dans `lieu.ts`. PUR. */
import { ASSISE } from "../../../atelier/decors";
import { bavarde, type Donnees } from "../../../atelier/temps";
import { fen } from "../../../fleurs/poses";
import { mainDe, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { ALI, ECH, boxeur, duel, ecartCombat, point, type Coup } from "../../commun";
import { H, K, deb, type Seg } from "./coupe";
import { BANCP, ENCREUR, CARTE, RINGC, RCHI, SACC, TRIB, VITRINE, COUR, marcheY } from "./decor-a";
import { CLOU, ECRIN, MECHE, NAPPE, TABOURET, stadeY } from "./decor-b";
import { ENFANTS, F, PI, QUI, acteur, alea, appele, assis, bandes, crie, ganter, k01, lisse, mel, pt, rubanPorte, tient, tr, voisin, type ActeurM, type Face, type M4, type Style, type V3 } from "./outils";

const E = ECH.adulte;
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const NU: Style = { ...ALI.peignoir, acc: [] };
const SPORT: Style = { ...ALI.entrainement, bras: false };
const CHANDAIL: Style = { ...ALI.entrainement, tenue: "tshirt", haut: "#C8CCD0", bas: "#6E7278", c2: "#A8ACB2" };
const CALME = F("normal", "plat", "ferme");
export type Jeu = { acts: ActeurM[]; coups: Coup[] };
/** Garde les pieds et le corps d'une pose, remplace les bras par des points du monde. */
const mains = (a: ActeurM, c: { g?: V3; d?: V3 }, k = 1): ActeurM => { const p = saisir(a.p, a.ry, a.ech, a.pose, c, k); return { ...a, pose: p, sq: squelette(a.p, a.ry, p, a.ech, 0) }; };

/** Mains posées sur les genoux (assis). */
const genoux = (a: ActeurM): ActeurM => mains(a, { g: pt(a.sq.genouG, [0.02, 0.24, 0.02]), d: pt(a.sq.genouD, [-0.02, 0.24, 0.02]) });
// ------------------------------------------------------------------ 1967
export const RANG = Array.from({ length: 9 }, (_, i) => -7.2 + i * 1.8);
export const FACE_ALI: V3 = [0, 0, 0];
function armee(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), A: ActeurM[] = [];
  if (s === "PER-01") {
    const choc = k.tombe.reduce((q, t0) => q + (T > t0 ? Math.exp(-(T - t0) / 0.16) : 0), 0), p: V3 = [0, 0, -1.0], ar = k01(T, k.arrete - 0.1, k.arrete + 0.25), haut = fen(T, k.tombe[0] - 0.55, k.tombe[0] - 0.1, k.tombe[2] + 0.2, k.arrete - 0.1);
    const a = tient("ali", p, 0, E, ALI.costume, F(haut > 0.4 ? "grand" : "normal", haut > 0.4 ? "inquiet" : "plat", "ferme", [0, haut > 0.4 ? -0.6 : 0]), T, { y: -0.05 * Math.min(1, choc), torse: 0.04 + 0.05 * choc, tete: [0.12 * Math.sin(T * 2), -0.34 * haut + 0.14 * choc, 0], etat: { touche: ["flicG", "flicD"] } });
    A.push(a);
    for (const c of [-1, 1] as const) {
      const id = c < 0 ? "flicG" : "flicD", j = trajet([[c * 7.6, -2.3], [c * 1.66, -1.05]], k.tombe[0] - 0.5, 3, { ryFin: -c * (PI / 2) + c * 0.55, arrivee: k.arrete + 0.02 }), m = suit(j, T, 1.02, undefined, { amp: 0.9, g: c });
      let q = acteur(id, m.p, m.ry, 1.02, m.pose, c < 0 ? QUI.policier : QUI.policier2, CALME, { etat: { touche: ["ali"] } });
      if (ar > 0) q = mains(q, c < 0 ? { g: [-0.86, 1.6, -0.78] } : { d: [0.86, 1.6, -0.78] }, ar);
      A.push(q);
    }
    return { acts: A, coups: [] };
  }
  if (s === "ARM-04") {
    const par = bavarde(T, k.explique[0], k.explique[1], 1), g = Math.sin(T * 2.4);
    let a = tient("ali", [7.15, 0, -1.75], PI / 2, E, ALI.costume, F("normal", "plat", par ? "doux" : "ferme"), T, { regard: [11.4, 2.05, -1.9], ouv: par, torse: 0.04 });
    const coeur = k01(T, k.explique[0] + 0.1, k.explique[0] + 0.6);
    a = mains(a, { d: pt(a.sq.torse, [0.06, 0.62, 0.42]), g: pt(a.sq.torse, [0.62, 0.42 + 0.07 * g, 0.72]) }, coeur);
    A.push(a, assis("officier", [11.4, 0, -2.5], -PI / 2, 1.02, ASSISE(1.02), QUI.officier, F("normal", "plat", "ferme"), T, { regard: [7.1, 2.4, -1.75], bg: [-1.15, -0.1, -0.7], bd: [-1.15, -0.1, -0.7] }));
    A.push(tient("sergent", [11.6, 0, 1.35], -PI / 2 - 0.35, 1.02, QUI.sergent, F("grand", "haut", "ferme"), T, { regard: [7.1, 2.4, -1.75], g: 2, bg: [-0.75, -0.25, -1.5], bd: [-0.7, -0.35, -1.45] }));
    return { acts: A, coups: [] };
  }
  RANG.forEach((x, i) => {
    if (i === 4) return;
    const j = trajet([[x, 0], [x, 2.05]], k.appel + 0.08 + 0.05 * Math.abs(i - 4) + 0.06 * alea(i * 3), 2.1, { ry0: 0, ryFin: 0 }), m = suit(j, T, 0.98 + 0.07 * alea(i * 7), undefined, { amp: 0.7, g: i });
    A.push(acteur(`appele${i}`, m.p, m.ry, 0.98 + 0.07 * alea(i * 7), { ...m.pose, tete: [0.12 * Math.sin(T * 0.9 + i * 2), 0.02 + (i % 3 === 1 ? 0.12 : 0), 0] }, appele(i), F(i % 3 ? "normal" : "bas", i % 2 ? "inquiet" : "plat", "ferme", [0, i % 3 ? 0 : 0.2])));
  });
  const par = bavarde(T, k.non - 0.05, k.non + 0.42), n = T > k.non - 0.3 ? Math.sin((T - k.non + 0.3) * 13) * 0.2 * Math.exp(-Math.max(0, T - k.non - 0.3) * 3) * k01(T, k.non - 0.3, k.non - 0.1) : 0;
  A.push(tient("ali", FACE_ALI, 0, E, ALI.costume, F("normal", T > k.non - 0.6 ? "colere" : "plat", par ? "o" : "ferme"), T, { g: 1, tete: [n, 0.02 - 0.05 * k01(T, k.non - 0.5, k.non), 0], ouv: par }));
  if (s === "ARM-01") { const j = trajet([[-10.5, 3.7], [7.6, 3.7]], deb(d, s) - 1.4, 2.5), m = suit(j, T, 1.02, undefined, { amp: 0.7, haut: { bg: [-0.75, -0.25, -1.5], bd: [-0.7, -0.35, -1.45] }, regard: [m0(j, T) + 1.6, 2.3, 0] }); A.push(acteur("sergent", m.p, m.ry, 1.02, m.pose, QUI.sergent, CALME)); }
  else A.push(tient("sergent", [-4.7, 0, 5.0], PI - 0.35, 1.02, QUI.sergent, F("normal", "plat", "ferme"), T, { bg: [-0.75, -0.25, -1.5], bd: [-0.7, -0.35, -1.45], regard: [-1, 2.4, 0.5] }));
  return { acts: A, coups: [] };
}
const m0 = (j: ReturnType<typeof trajet>, T: number): number => mel(j.pts[0][0], j.pts[j.pts.length - 1][0], Math.min(1, Math.max(0, (T - j.t0) / (j.t1 - j.t0))));

/** Repère de la ceinture : dans l'écrin, puis soulevée et emportée. */
export function ceintureM(d: Donnees, T: number): M4 {
  const k = K(d), a = k01(T, k.titre - 0.3, k.titre + 0.3), b = k01(T, k.titre + 0.25, k.monde + 0.25);
  const p = m3(m3([0, VITRINE.y, VITRINE.z], [0.12, VITRINE.y + 0.42, 0.42], a), [1.16, 1.98, 0.86], b);
  return tr(null, p, [mel(-0.32, 0.06, a), 0.12 * b, 0.05 * Math.sin(T * 3) * a - 0.12 * a * (1 - b)]);
}
function vitrine(d: Donnees, T: number): Jeu {
  const k = K(d), M = ceintureM(d, T), pr = k01(T, k.titre - 0.75, k.titre - 0.32), av = k01(T, k.titre - 0.1, k.monde + 0.2);
  const a = tient("ali", [-0.62, 0, -2.2], 0.08, E, ALI.costume, F("normal", "inquiet", "ferme", [0.35 * av, 0.25 * (1 - av)]), T, { regard: pt(M, [0, 0, 0]), g: 1 });
  let o = tient("agent", [1.92, 0, 1.28], -PI / 2 - 0.42, 1.0, QUI.agent, F("bas", "plat", "ferme", [0, 0.3]), T, { regard: pt(M, [0.4, 0, 0]), torse: 0.04 + 0.12 * pr * (1 - av), bg: [-0.8, 0.05, -1.0], bd: [-0.8, 0.05, -1.0] });
  o = mains(o, { d: pt(M, [0.36, -0.12, 0.16]), g: pt(M, [0.72, -0.1, 0.1]) }, pr);
  return { acts: [a, o], coups: [] };
}
/** Hauteur du tampon au-dessus de la licence, et position (vient de l'encreur). */
export function tamponP(d: Donnees, T: number): V3 {
  const t0 = K(d).tampon, a = k01(T, t0 - 0.75, t0 - 0.22), f = T < t0 ? k01(T, t0 - 0.12, t0) : 1 - k01(T, t0 + 0.16, t0 + 0.6), out = k01(T, t0 + 0.35, t0 + 1.0);
  const enc: V3 = [ENCREUR[0] + 0.95, ENCREUR[1] + 0.12, ENCREUR[2] + 0.2], haut: V3 = [CARTE[0] + 0.05, 2.1, CARTE[2] - 0.05], bas: V3 = [CARTE[0] + 0.02, CARTE[1] + 0.015, CARTE[2]];
  const p = m3(m3(enc, haut, a), bas, f); return [p[0] + 1.5 * out, p[1] + 0.45 * Math.sin(PI * a) * (1 - a) + 0.5 * out, p[2] - 0.7 * out];
}
/** Le juge, l'accusé, son avocat, un garde. */
function tribunal(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), A: ActeurM[] = [], u = T - k.marteau, lib = k01(T, k.libre - 0.45, k.libre);
  const f = T < k.marteau ? k01(T, k.marteau - 0.1, k.marteau) : 1 - k01(T, k.marteau + 0.12, k.marteau + 0.5);
  let j = assis("juge", [0.95, TRIB.y, -6.75], 0, 1.04, 1.05, QUI.juge, F("normal", "plat", "ferme"), T, { regard: [0, 2.4, 1.5], bg: [-1.1, 0.1, -0.7] });
  j = mains(j, { d: [0.22, TRIB.banc + mel(0.62, 0.26, f), -5.98] });
  const flex = u > 0 ? Math.exp(-u / 0.2) : 0;
  const a = tient("ali", [-0.35, 0, 1.5], PI, E, ALI.costume, s === "PER-04" ? F("normal", u > 0 ? "triste" : "plat", "ferme") : F("normal", lib > 0.4 ? "doux" : "plat", lib > 0.4 ? "doux" : "ferme", [0.3 * (1 - lib), 0]), T, { torse: 0.03 + 0.04 * flex, tete: s === "PER-04" ? [0, 0.06 + 0.12 * flex + 0.16 * k01(T, k.cinq, k.prison), 0] : [mel(-0.42, 0.12, lib), mel(0.1, -0.12, lib), 0], g: 1 });
  let v = tient("avocat", [1.45, 0, 1.55], PI + 0.12, 1.0, QUI.avocat, F("normal", "inquiet", "ferme"), T, { g: 3, regard: s === "PER-04" ? [0.9, 3.4, -6.5] : [0.5, 2.6, -5], bg: [-0.7, -0.1, -1.1], bd: [-0.7, -0.1, -1.1] });
  if (s === "PER-05") v = mains(v, { g: pt(feuilleM(d, T), [-0.42, -0.1, -0.06]), d: pt(feuilleM(d, T), [0.42, -0.1, -0.06]) }, 1);
  A.push(j, a, v, tient("garde", [-2.5, 0, 2.9], PI + 0.25, 1.02, QUI.policier, CALME, T, { g: 5, bg: [0.15, 0.3, -0.9], bd: [0.15, 0.3, -0.9] }));
  return { acts: A, coups: [] };
}
/** Feuille « APPEL » levée par l'avocat : face vers le juge (−z). */
export function feuilleM(d: Donnees, T: number): M4 { const k = K(d), a = k01(T, k.fait - 0.75, k.fait - 0.1); return tr(null, [1.5, mel(1.2, 1.5, a), 0.86], [mel(0.9, 0.16, a), PI + 0.1, 0.02 * Math.sin(T * 5)]); }

// ------------------------------------------------------------------ La porte
/** Angle des battants (rad) : grand ouverts, puis ils claquent. */
export function angleP(d: Donnees, T: number): number { const k = K(d), u = Math.min(1, Math.max(0, (T - k.bouge) / (k.claque - k.bouge))); return 1.32 * (1 - u ** 2.1) + (T > k.claque ? 0.035 * Math.exp(-(T - k.claque) / 0.09) * Math.abs(Math.sin((T - k.claque) * 34)) : 0); }
/** Saison du banc : 0 automne, 1 hiver, 2 printemps (fondus rapides). */
export function saison(d: Donnees, T: number): number { const k = K(d); return k01(T, k.ans[1] - 0.12, k.ans[1] + 0.12) + k01(T, k.ans[2] - 0.12, k.ans[2] + 0.12); }
function laPorte(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d);
  if (s === "POR-03") {
    const h = ASSISE(1), v = saison(d, T);
    return { acts: [genoux(assis("ali", [BANCP[0] + 0.35, 0.03, BANCP[2] + 0.1], 0.1, E, h, SPORT, F(v > 1.5 ? "normal" : "bas", v > 1.5 ? "plat" : "triste", "ferme", [0, v > 1.5 ? 0 : 0.35]), T, { torse: 0.16, tete: [0.1 - 0.1 * v, 0.2 - 0.12 * v, 0.03] }))], coups: [] };
  }
  if (s === "POR-04") {
    const t0 = deb(d, s), C: Coup[] = ([[0.35, "g", "direct"], [0.62, "d", "direct"], [1.05, "g", "crochet"], [1.42, "g", "direct"], [1.66, "d", "uppercut"]] as const).map(([t, cote, genre]) => ({ t: t0 + t, de: "ali", vers: "vide", cote, genre, force: 1, rate: true }));
    const a = boxeur(T, { id: "ali", p: [8.4 + 0.25 * Math.sin((T - t0) * 1.3), 0.03, 2.5], ry: 0.95, ech: E, style: SPORT, face: F("normal", "colere", "pince"), garde: 0.75 }, C, { plus: bandes }); return { acts: [a], coups: C };
  }
  if (s === "POR-05" || s === "POR-06") {
    const r = k01(T, k.claque, k.claque + 0.12), b = s === "POR-05" ? k01(T, k.bouge - 0.1, k.bouge + 0.5) : 1;
    return { acts: [tient("ali", [0, 0.03, 3.35], s === "POR-05" ? PI : PI - 0.75, E, SPORT, s === "POR-05" ? F(b > 0.3 ? "grand" : "normal", b > 0.3 ? "inquiet" : "haut", b > 0.3 ? "o" : "sourire") : F("grand", "inquiet", "ferme"), T, { torse: 0.04 - 0.16 * r * Math.exp(-(T - k.claque) / 0.7), tete: [s === "POR-05" ? 0.35 * Math.sin((T - k.bouge) * 4) * b : -0.45, s === "POR-06" ? mel(-0.3, 0.16, k01(T, k.claque + 0.25, k.claque + 0.7)) : -0.1, 0], bg: s === "POR-06" ? [-0.3 - 0.5 * r, 0.12, -0.5] : undefined, bd: s === "POR-06" ? [-0.25 - 0.4 * r, 0.12, -0.5] : undefined })], coups: [] };
  }
  return { acts: [tient("ali", [2.35, 0.03, 3.9], PI + 1.15, E, SPORT, F("normal", "inquiet", "triste"), T, { regard: [-3.6, 2.6, -0.6], bg: [0.1, 0.1, -0.35], bd: [0.1, 0.1, -0.35] })], coups: [] };
}

// ------------------------------------------------------------------ Chicago
export const FCORDE = 2.35;
export const phaseCorde = (d: Donnees, T: number): number => 2 * PI * FCORDE * (T - deb(d, "CHI-02"));
export const balSac = (d: Donnees, T: number): number => { let v = 0; for (const t0 of K(d).frappe) if (T > t0) v += 0.2 * Math.exp(-(T - t0) / 0.75) * Math.sin((T - t0) * 5.2); return v; };
/** Adversaires de Chicago : l'un après l'autre. */
export function coupsChi(d: Donnees, s: Seg): Coup[] {
  const a = deb(d, s);
  const C: Array<[number, string, string, "g" | "d", Coup["genre"], boolean, number]> = s === "CHI-03" ? [[a + 0.34, "ali", "adv", "g", "direct", false, 0.6], [a + 0.78, "adv", "ali", "d", "crochet", true, 0.8]] : [[a + 0.3, "ali", "adv", "g", "direct", false, 0.6], [a + 0.66, "ali", "adv", "g", "direct", false, 0.9], [a + 1.12, "adv", "ali", "g", "crochet", true, 0.8]];
  return C.map(([t, de, vers, cote, genre, rate, force]) => ({ t, de, vers, cote, genre, rate, force }));
}
function chicago(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d);
  if (s === "POR-02") return { acts: [], coups: [] };
  if (s === "CHI-01") {
    const C: Coup[] = k.frappe.map((t, i) => ({ t, de: "ali", vers: "sac", cote: i % 2 ? "d" : "g", genre: i === 2 ? "crochet" : "direct", force: 1, rate: true })), a = boxeur(T, { id: "ali", p: [SACC[0], 0, SACC[2] + 1.62], ry: PI, ech: E, style: CHANDAIL, face: F("normal", "colere", "pince", [0, 0], ["sueur"]), garde: 0.7 }, C, { plus: bandes });
    return { acts: [{ ...a, etat: { ...a.etat, touche: ["sac"] } }], coups: C };
  }
  if (s === "CHI-02") {
    const ph = phaseCorde(d, T), y = Math.max(0, Math.cos(ph)) ** 1.4 * 0.17, r = 0.06 * Math.sin(ph), a = tient("ali", [-1.35, y, 1.7], 0.3, E, CHANDAIL, F("normal", "plat", "o", [0, 0], ["sueur"]), T, { bg: [-0.32 + r, 0.42, -0.75], bd: [-0.32 - r, 0.42, -0.75], y: -0.05 * (1 - y / 0.17), tete: [0.05 * Math.sin(T * 2), -0.02, 0], etat: { enLair: true }, plus: bandes });
    return { acts: [a, ...file(d, T, 2).slice(0, 2)], coups: [] };
  }
  const C = coupsChi(d, s), adv = s === "CHI-03" ? 0 : 1, id = "adv", u = T - deb(d, s);
  const a0 = s === "CHI-03" ? -1.15 - 0.3 * u : -1.42 - 0.12 * u, D = duel([RINGC[0], RCHI.h, RINGC[2]], a0, ecartCombat(T, C) * 1.04), st = voisin(adv);
  const ali = ganter(boxeur(T, { id: "ali", p: D.p1, ry: D.ry1, ech: E, style: { ...CHANDAIL, acc: ["gants"], c3: "#A82028" }, face: F("normal", "colere", "pince", [0, 0], ["sueur"]), garde: s === "CHI-04" ? 0.2 : 0.38 }, C));
  const v = ganter(boxeur(T, { id, p: D.p2, ry: D.ry2, ech: 1.0, style: st, face: F("normal", "colere", "pince", [0, 0], ["sueur"]), jeu: "danse", garde: s === "CHI-04" ? 0.15 : 0.7 }, C));
  return { acts: [ali, v, ...file(d, T, adv + 1)], coups: C };
}
/** Ceux qui attendent leur tour, le long du ring. */
function file(_d: Donnees, T: number, debut: number): ActeurM[] {
  return [0, 1, 2, 3].map((i) => { const g = debut + i, r = Math.abs(Math.sin(T * 5 + i * 1.7)) * 0.05; return ganter(tient(`file${i}`, [0.95, 0, -4.5 + i * 1.72], PI / 2 + 0.12, 0.98 + 0.05 * alea(g), voisin(g), F("normal", "plat", "ferme"), T, { g, y: -0.06 + r, regard: [RINGC[0], 2.5, RINGC[2]], bg: [-0.75 + r, -0.15, -1.5], bd: [-0.7 - r, -0.15, -1.55] })); });
}

// ------------------------------------------------------------------ La Cour suprême
export const PERRON: V3 = [-1.1, COUR.y, 1.9];
/** Face à la feuille géante, de côté : on voit son visage et ce qu'il regarde. */
export const COTE: V3 = [-2.7, COUR.y, 2.0];
function cour(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d);
  if (s === "COU-01" || s === "COU-02") {
    const t0 = deb(d, "COU-02") - 1.9, j = trajet([[-0.7, 13.6], [-0.7, 1.9]], t0, 2.15), m = suit(j, T, E, (_x, z) => marcheY(z), { amp: 0.8 }), l = k01(T, k.leve - 0.3, k.leve + 0.3);
    return { acts: [acteur("ali", m.p, m.ry, E, { ...m.pose, tete: [0.03, mel(0.14, -0.22, l), 0] }, ALI.costume, F("normal", l > 0.5 ? "haut" : "plat", l > 0.5 ? "doux" : "ferme"))], coups: [] };
  }
  if (s === "COU-05") {
    const t0 = k.boxer, C: Coup[] = ([[t0 + 0.1, "g", "direct"], [t0 + 0.42, "g", "direct"], [k.partout + 0.05, "d", "direct"], [k.partout + 0.55, "g", "crochet"], [k.partout + 0.9, "d", "uppercut"]] as const).map(([t, cote, genre]) => ({ t, de: "ali", vers: "vide", cote, genre, force: 1, rate: true })), b = k01(T, t0 - 0.35, t0 - 0.02), fini = k01(T, k.fini - 0.15, k.fini + 0.12);
    const calme = tient("ali", PERRON, 0.12, E, ALI.costume, F(fini < 0.5 ? "ferme" : "normal", "doux", "sourire"), T, { torse: 0.05 - 0.07 * fini, tete: [0, mel(0.2, -0.12, fini), 0], y: -0.05 * (1 - fini) });
    if (b <= 0) return { acts: [calme], coups: C };
    const a = boxeur(T, { id: "ali", p: PERRON, ry: 0.12, ech: E, style: ALI.costume, face: F("joie", "haut", T > k.partout ? "rire" : "sourire"), garde: mel(0.05, 0.15, b), ouv: T > k.partout ? 1 : 0 }, C);
    return { acts: [a], coups: C };
  }
  const f = k01(T, k.annule - 0.05, k.annule + 0.25);
  return { acts: [tient("ali", COTE, 1.95, E, ALI.costume, F(f > 0.4 ? "grand" : "normal", f > 0.4 ? "haut" : "inquiet", f > 0.4 ? "o" : "ferme"), T, { tete: [0.3 - 0.35 * f, -0.38, 0], torse: 0.02 - 0.05 * f, bg: [-0.1 - 0.4 * f, 0.12 + 0.2 * f, -0.3], bd: [-0.1 - 0.4 * f, 0.12 + 0.2 * f, -0.3] })], coups: [] };
}

// ------------------------------------------------------------------ 1981 : les gants au clou
export const PCLOU: V3 = [CLOU[0] + 0.12, CLOU[1], CLOU[2]];
/** Point d'accroche des gants (main, puis clou) et balancement. */
export function gantsEtat(d: Donnees, T: number): { p: V3; bal: number; k: number } {
  const t0 = K(d).raccroche, k = k01(T, t0 - 0.95, t0 - 0.05), p = m3([-0.78, 1.72, -0.72], [PCLOU[0] + 0.02, PCLOU[1] + 0.1 * Math.sin(PI * Math.min(1, k * 1.05)), PCLOU[2]], k), u = Math.max(0, T - t0);
  return { p, bal: 0.05 * Math.sin(T * 3) * (1 - k) + (u > 0 ? 0.24 * Math.exp(-u / 1.7) * Math.sin(u * 4.4) : 0) + 0.02 * Math.sin(T * 1.3), k };
}
function vestiaire(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), g = gantsEtat(d, T);
  if (s === "VES-02") return { acts: [genoux(assis("ali", [3.75, 0, -2.12], -0.55, E, ASSISE(1.02), NU, F("normal", "doux", "doux"), T, { regard: [-0.6, 2.3, 0.4], torse: 0.1 }))], coups: [] };
  const lache = 1 - k01(T, k.raccroche + 0.22, k.raccroche + 0.95);
  let a = tient("ali", [-0.22, 0, -0.72], -0.86, E, NU, F("normal", T > k.raccroche + 0.3 ? "doux" : "plat", T > k.raccroche + 0.5 ? "doux" : "ferme"), T, { tete: [mel(-0.5, -0.12, 1 - lache) , mel(-0.16, 0.04, 1 - lache), 0], torse: 0.03, bg: [-0.12, 0.08, -0.35] });
  a = mains(a, { d: m3([-0.62, 1.0, -0.98], [g.p[0] + 0.07, g.p[1] - 0.02, g.p[2] + 0.02], T < k.raccroche ? 1 : lache) });
  if (T < k.raccroche - 0.55) a = mains(a, { g: [g.p[0] + 0.1, g.p[1] - 0.5, g.p[2] + 0.46] }, 1 - k01(T, k.raccroche - 1.0, k.raccroche - 0.55));
  return { acts: [a], coups: [] };
}

// ------------------------------------------------------------------ 1984 : la main posée
/** Tremblement fin de la main droite : il s'apaise quand l'autre main se pose dessus. */
export const tremble = (d: Donnees, T: number): number => 1 - 0.8 * k01(T, K(d).pose - 0.05, K(d).pose + 0.5);
export const MAIN_D: V3 = [0.08, NAPPE.y + 0.14, NAPPE.z - 0.74];
function tableAnnonce(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), par = s === "VES-03" ? bavarde(T, k.annonce[0] - 0.05, k.annonce[1], 1) : 0, q = tremble(d, T), po = k01(T, k.pose - 0.45, k.pose + 0.08);
  const leve = k01(T, k.cacher - 0.1, k.cacher + 0.55), bas = s === "VES-04" ? fen(T, k.baisse - 0.35, k.baisse + 0.05, k.baisse + 0.75, k.baisse + 1.25) : s === "VES-05" ? 1 : s === "VES-06" ? 1 - leve : 0;
  const face: Face = s === "VES-06" && leve > 0.5 ? F("normal", "doux", T > k.non2 - 0.1 ? "sourire" : "doux") : bas > 0.5 ? F("bas", "doux", "ferme", [0, 0.4]) : F("normal", "plat", par ? "doux" : "ferme");
  let a = assis("ali", [0, 0, -0.78], 0, E, ASSISE(1.02), ALI.age, face, T, { ouv: par, torse: s === "VES-05" ? -0.03 : 0.08 - 0.05 * leve, tete: [0.03 * Math.sin(T * 0.9), mel(0.0, s === "VES-05" ? 0.12 : 0.34, bas) - 0.06 * (s === "VES-06" ? leve : 0), 0] });
  const dr: V3 = [MAIN_D[0] + 0.016 * q * Math.sin(T * 29), MAIN_D[1] + 0.012 * q * Math.sin(T * 31 + 1), MAIN_D[2] + 0.01 * q * Math.cos(T * 27)], ga = m3([0.6, NAPPE.y + 0.14, NAPPE.z - 0.55], [MAIN_D[0] - 0.14, MAIN_D[1] + 0.25, MAIN_D[2] + 0.03], s === "VES-06" ? 1 : s === "VES-05" ? po : 0);
  ga[1] += 0.16 * Math.sin(PI * (s === "VES-05" ? po : 0));
  a = mains(a, { d: dr, g: ga }); return { acts: [a], coups: [] };
}

// ------------------------------------------------------------------ Les enfants
export const frappes = (d: Donnees): number[] => { const a = deb(d, "ENF-02"), L: number[] = []; for (let i = 0; i < 7; i++) L.push(a + 0.32 + i * 0.38); return L; };
function hopital(d: Donnees, T: number): Jeu {
  const C: Coup[] = frappes(d).map((t, i) => ({ t, de: "petit", vers: "ali", cote: i % 2 ? "d" : "g", genre: "direct", force: 0.5, rate: true })), rec = C.reduce((q, c) => q + (T > c.t ? Math.exp(-(T - c.t) / 0.1) : 0), 0);
  const kp: V3 = [0.98, 0, 0.04], kr = -PI / 2 + 0.32, e = 0.6;
  const petit = ganter(boxeur(T, { id: "petit", p: kp, ry: kr, ech: e, style: ENFANTS[0], face: F("joie", "haut", "rire", [0, 0], ["joues"]), ouv: 2, garde: 0.5 }, C.map((c) => ({ ...c }))));
  let a = assis("ali", [TABOURET[0], 0, TABOURET[2]], 1.12, E, 0.5, ALI.age, F(rec > 0.35 ? "joie" : "grand", "haut", rec > 0.35 ? "rire" : "o", [0.2, 0.2], ["joues"]), T, { ouv: rec > 0.35 ? 2 : 1, torse: 0.1 - 0.12 * Math.min(1, rec), tete: [0.12, 0.2 - 0.18 * Math.min(1, rec), 0.06 * Math.sin(T * 5)], etat: { touche: ["petit"] } });
  a = mains(a, { g: [0.16 - 0.05 * rec, 1.3, -0.02], d: [0.12 - 0.05 * rec, 1.3, 0.52] });
  const saut = (g: number) => Math.max(0, Math.sin(T * 7 + g)) * 0.1, cl = (g: number) => 0.5 + 0.5 * Math.sin(T * 13 + g), JOIE = F("joie", "haut", "rire", [0, 0], ["joues"]);
  const enfant = (i: number, p: V3, ry: number, ech: number, clap: boolean): ActeurM => { const y = clap ? 0 : saut(i * 2), b = clap ? { bg: [-1.35, -0.5 + 0.28 * cl(i), -0.9] as [number, number, number], bd: [-1.35, -0.5 + 0.28 * cl(i), -0.9] as [number, number, number] } : { bg: [-2.8, 0.3, -0.3] as [number, number, number], bd: [-2.75, 0.3, -0.3] as [number, number, number] }; return tient(`enfant${i}`, [p[0], y, p[2]], ry, ech, ENFANTS[i], JOIE, T, { ...b, regard: [0.4, 1.3, 0.2], ouv: crie(T, i), etat: { enLair: y > 0.01 }, g: i }); };
  return { acts: [a, petit, enfant(1, [2.75, 0, -0.75], -0.9, 0.62, true), enfant(2, [-2.75, 0, -1.15], 0.85, 0.56, false), enfant(3, [3.75, 0, 0.65], -1.2, 0.54, false), enfant(4, [-3.3, 0, 0.75], 1.25, 0.6, true), tient("infirmiere", [1.55, 0, -2.75], -0.3, 0.97, QUI.infirmiere, F("normal", "doux", "sourire", [0, 0.2]), T, { regard: [0.2, 1.5, 0], bg: [-0.62, -0.42, -1.75], bd: [-0.66, -0.42, -1.7], g: 4 })], coups: C };
}

// ------------------------------------------------------------------ Atlanta 1996
export const POSTE: V3 = [0, 0, -0.35];
const COURSE = (d: Donnees) => trajet([[-0.55, 25.5], [-0.55, 5.2], [-2.35, 0.9]] as P2[], deb(d, "VAS-02") - 0.5, 3.9, { ryFin: 1.75, arrivee: deb(d, "VAS-04") + 0.35 });
/** Torche dans le repère du monde : tenue par la main, penchée vers l'avant. */
export function torcheM(a: ActeurM, main: "g" | "d", r: V3): M4 { const p = pt(mainDe(a.sq as never, main), [0, 0.04, 0.03]); return tr(null, p, r, undefined, "YXZ"); }
export const inclinaison = (d: Donnees, T: number, s: Seg): V3 => { const k = K(d); return s === "VAS-04" ? [0.35, 0.1, 0.12] : s === "VAS-05" || s === "VAS-06" ? [0.1, 0, 0.1] : [mel(0.12, 0.16, k01(T, k.leve2, k.torche)), 0, mel(0.1, 0.09, k01(T, k.leve2, k.torche))]; };
function stade(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), A: ActeurM[] = [];
  const cours = s === "VAS-02" || s === "VAS-03", J = COURSE(d);
  if (s !== "VAS-01") {
    const m = suit(J, T, 0.97, stadeY, { amp: cours ? 1.25 : 0.6, haut: cours ? { bd: [-2.55, 0.12, -0.35] } : undefined }), app = !cours && s !== "VAS-04";
    if (cours || s === "VAS-04") A.push(acteur("relais", m.p, m.ry, 0.97, { ...m.pose, ...(cours || T < J.t1 + 0.1 ? { bd: [-2.55, 0.12, -0.35] as [number, number, number] } : {}), tete: [0, -0.05, 0] }, QUI.relais, F("normal", "haut", "sourire", [0, 0], ["joues"]), { etat: { glisse: true } }));
    else if (app && s !== "VAS-07" && s !== "VAS-05") { const c = 0.5 + 0.5 * Math.sin(T * 12); A.push(tient("relais", [-2.35, 0, 0.9], 1.75, 0.97, QUI.relais, F("joie", "haut", "rire", [0, 0], ["joues"]), T, { bg: [-1.35, -0.5 + 0.28 * c, -0.9], bd: [-1.35, -0.5 + 0.28 * c, -0.9], regard: [POSTE[0], 2.4, POSTE[2]], ouv: 1 })); }
  }
  if (s === "VAS-01" || cours) return { acts: A, coups: [] };
  // le bras gauche tremble un peu ; il se tient droit
  const tr0 = 0.045 * Math.sin(T * 28) + 0.02 * Math.sin(T * 41), bg: [number, number, number] = [-0.38 + tr0, 0.1, -0.55 + 0.8 * tr0];
  if (s === "VAS-04") {
    const j = trajet([[0.5, -5.1], [POSTE[0], POSTE[2]]] as P2[], deb(d, s) - 0.9, 1.7, { ryFin: 0, arrivee: deb(d, "VAS-05") - 0.12 }), m = suit(j, T, E, undefined, { amp: 0.35 });
    A.push(acteur("ali", m.p, m.ry, E, { ...m.pose, bg, bd: [-0.85, 0.02, -1.15], tete: [0, 0.03, 0] }, ALI.flamme, F("normal", "plat", "ferme"))); return { acts: A, coups: [] };
  }
  const up = s === "VAS-07" ? k01(T, k.leve2 - 0.05, k.torche + 0.35) : s === "VAS-08" ? 1 - k01(T, k.flamme + 0.15, k.flamme + 0.9) : 0, feu = T >= k.flamme;
  const face = s === "VAS-05" ? F("normal", T > k.ali + 1.5 ? "plat" : "doux", "ferme") : s === "VAS-09" ? F("normal", "doux", T > k.or ? "sourire" : "doux") : feu ? F("normal", "haut", "doux") : F("normal", "plat", "ferme");
  let a = tient("ali", POSTE, s === "VAS-08" && feu ? mel(0, -0.5, k01(T, k.flamme + 0.05, k.flamme + 0.5)) : 0, E, ALI.flamme, face, T, { bg, bd: [-1.0, 0.05, -1.35], tete: s === "VAS-07" ? [-0.35 * up, -0.4 * up, 0] : s === "VAS-08" ? [-0.35, -0.42, 0] : s === "VAS-09" ? [mel(-0.3, 0.02, k01(T, k.or - 0.5, k.or)), -0.06, 0] : [0.02 * Math.sin(T * 1.1), 0.0, 0], torse: 0.03, g: 1 });
  const bas: V3 = [-0.62, 1.86, 0.32], haut: V3 = [MECHE[0] + 0.1, 2.78, 0.06]; a = mains(a, { d: m3(bas, haut, up) }, 1);
  A.push(a); return { acts: A, coups: [] };
}

// ------------------------------------------------------------------ La médaille rendue
/** Descente du ruban : 0 = tenu au-dessus de la tête, 1 = posé sur la poitrine. */
export const pose3 = (d: Donnees, T: number): number => k01(T, K(d).medaille + 0.55, K(d).une - 0.25);
function remise(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d);
  if (s === "VAS-10") return { acts: [tient("ali", [ECRIN[0] + 2.45, 0, -1.5], -0.62, E, ALI.age, F("bas", "doux", "ferme", [-0.1, 0.45]), T, { tete: [-0.12, 0.42, 0], torse: 0.08 })], coups: [] };
  const q = pose3(d, T), p: V3 = [-0.5, 0.29, -0.8], inc = fen(T, k.medaille + 0.1, k.medaille + 0.5, k.une - 0.45, k.une);
  const a = tient("ali", p, 0.22, E, ALI.flamme, q > 0.8 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : F("bas", "doux", "doux", [0, 0.2]), T, { tete: [0.06, 0.3 * inc - 0.06 * q, 0], torse: 0.04 + 0.14 * inc, etat: { touche: ["officiel"] }, bg: [-0.3 + 0.03 * Math.sin(T * 28), 0.08, -0.5], plus: q > 0.86 ? (L, sq) => rubanPorte(L, sq.torse, 1.08) : undefined });
  const R = rubanM(a, q); let o = tient("officiel", [1.16, 0.29, -0.72], -PI / 2 + 0.42, 1.02, QUI.officiel, F("normal", "doux", "sourire", [0, -0.1], ["joues"]), T, { regard: [p[0], 2.6, p[2]], etat: { touche: ["ali"] }, bg: [-0.5, 0.05, -0.6], bd: [-0.5, 0.05, -0.6] });
  const rel = k01(T, k.une - 0.42, k.une + 0.12), arc = 0.34 * Math.sin(PI * rel), hd = m3(pt(R, [0.36, 0.02, -0.04]), [0.8, 1.5, -0.68], rel), hg = m3(pt(R, [0.36, 0.02, 0.4]), [0.84, 1.5, -0.28], rel); hd[1] += arc; hg[1] += arc; o = mains(o, { d: hd, g: hg });
  return { acts: [a, o], coups: [] };
}
/** Repère du ruban en train de passer : suit la tête puis se pose sur les épaules. */
export function rubanM(a: ActeurM, q: number): M4 { const t = point(a, "tete"), h = mel(0.86, -0.46, lisse(q)); return tr(null, [t[0], t[1] + h, t[2] + 0.02], [0, a.ry, 0]); }

// ------------------------------------------------------------------ 1998
export const PUPITRE: V3 = [-1.15, 0.25, -0.9];
function paix(d: Donnees, T: number, s: Seg): Jeu {
  const k = K(d), up = s === "PAI-01" ? k01(T, k.nations - 0.4, k.nations + 0.3) : 1, sou = s === "PAI-02";
  let a = tient("ali", PUPITRE, 0.18, E, ALI.age, sou ? F("normal", "doux", "sourire", [0, -0.2], ["joues"]) : F("normal", "doux", "doux"), T, { regard: sou ? [PUPITRE[0] - 0.75, 2.5 + 1.3 * k01(T, k.messager, k.messager + 0.9), 1.4] : [0, 3.3, 3], bg: [-0.25 + 0.025 * Math.sin(T * 28), 0.08, -0.5] });
  a = mains(a, { d: [PUPITRE[0] - 0.62, 2.05, PUPITRE[2] + 0.72] }, up); return { acts: [a], coups: [] };
}
/** Colombe : posée sur la main, puis elle s'envole. */
export function colombeEtat(d: Donnees, T: number): { p: V3; ry: number; ph: number; ouv: number; pen: number } {
  const t0 = K(d).messager - 0.05, u = Math.max(0, T - t0), k = lisse(Math.min(1, u / 0.2)), b: V3 = [PUPITRE[0] - 0.64, 2.38, PUPITRE[2] + 0.78];
  return { p: [b[0] - 0.5 * u - 0.35 * u * u, b[1] + 0.75 * u + 0.8 * u * u + 0.05 * Math.sin(u * 40) * k, b[2] + 0.35 * u], ry: mel(-0.2, -0.75, k), ph: u * 34, ouv: k, pen: -0.45 * k };
}

let cle = "", dernier: Jeu = { acts: [], coups: [] };
/** La distribution à l'instant T (gardée en mémoire pour l'image courante). */
export function jeu(d: Donnees, T: number): Jeu {
  const c = `${T}`; if (c === cle) return dernier;
  const s = H.seg(d, T);
  const r = s === "PER-01" || s.startsWith("ARM") ? armee(d, T, s) : s === "PER-02" ? vitrine(d, T) : s === "PER-03" ? { acts: [], coups: [] } : s.startsWith("PER") ? tribunal(d, T, s) : s === "POR-02" ? chicago(d, T, s) : s.startsWith("POR") ? laPorte(d, T, s) : s.startsWith("CHI") ? chicago(d, T, s) : s.startsWith("COU") ? cour(d, T, s)
    : s === "VES-01" || s === "VES-02" ? vestiaire(d, T, s) : s.startsWith("VES") ? tableAnnonce(d, T, s) : s === "ENF-01" ? { acts: [assis("ali", [0.05, -2.02, -1.12], 0.3, E, ASSISE(1.02), ALI.age, F("normal", "doux", "sourire", [0.3, 0.2]), T, { tete: [0.25 * Math.sin(T * 1.4), 0.08, 0], etat: { enLair: true, fond: true } })], coups: [] } : s.startsWith("ENF") ? hopital(d, T) : s === "VAS-10" || s === "VAS-11" ? remise(d, T, s) : s.startsWith("VAS") ? stade(d, T, s) : paix(d, T, s);
  cle = c; dernier = r; return r;
}
export const qui = (j: Jeu, id: string): ActeurM => j.acts.find((a) => a.id === id) ?? j.acts[0];
