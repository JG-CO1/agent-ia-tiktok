/** Lieu « banc » — qui est là et ce qu'ils font, plan par plan ; où sont les ballons, les coupes, les objets tenus. PUR, tout est fonction de T. */
import type { Donnees } from "../../../atelier/temps";
import { COPAINS, ECH, EQ, GENS, R, ZZ, ballon, barbe3, coupe, eponge, frappe, joueur, maillot, plongeon, pointFrappe, saut, seau, tenueDe, vol, type Equipe } from "../../commun";
import { ballonFilet, type Choc } from "../stade98/stade";
import { H, K, deb, fin } from "./coupe";
import { BUREAU, CANAPE, GRADIN, HBUR, PLACES, PULTE, PUPITRE, SOULIERS } from "./decor";
import { B, BANC, F, HB, PI, RB, acteur, alea, assisA, avecPlus, borne, brasVers, bx, cligne, cy, debout, fen, jambeVers, joie, k01, lisse, loc, m3, mainDe, mainOuverte, mel, mixP, pivote, plante, pt, regarde, sp, squelette, suit, tient, tourne, tr, trajet, tube, va, vers, type ActeurM, type Face, type ListeO, type Pose, type Style, type V3 } from "./outils";

export const E = ECH.adulte, EK = ECH.enfant;
export const RB2 = 0.87; // le ballon du quartier, un peu plus petit
export type Jeu = { A: ActeurM[]; b?: V3; rot?: V3; e?: number; vieux?: boolean; choc?: Choc; zz?: ActeurM; pt?: ActeurM; front?: number; pied?: number; plus?: (L: ListeO) => void };

// ------------------------------------------------------------------ Tenues
/** L'été 2006 : la France jouait en blanc (bandes bleue et rouge inventées, numéro 10 bleu). */
const FR: Equipe = { haut: "#F8F8F4", bas: "#F4F4F0", bas2: "#F8F8F4", c2: "#2448B0", encre: "#2448B0" };
const FRS: Style = { ...ZZ.madrid, haut: "#F8F8F4", c2: "#2448B0" };
const bandes = (L: ListeO, sq: ActeurM["sq"]): void => { bx(L, [0, 0.3, 0], [0.955, 0.075, 0.535], "#2448B0", "tissu", undefined, sq.torse, undefined, false); bx(L, [0, 0.2, 0], [0.955, 0.075, 0.535], "#D8323A", "tissu", undefined, sq.torse, undefined, false); };
const COACH: Style = ZZ.coach;
const ADJOINT: Style = { ...ZZ.eleve, tenue: "hoodie", haut: "#2A3A5E", bas: "#26304A", pied: "#F2EEE4", c2: "#E8ECF2" };
const PULL: Style = ZZ.eleve;
const L2 = GENS.lacombe2;
const ELEVES: Style[] = [
  { peau: "#E8B890", iris: "#4A3626", poil: "#8A5E34", coupe: "carre", tenue: "chemise", haut: "#C8D8E8", bas: "#3A4458", pied: "#3A2A20", c2: "#FFFFFF" },
  { peau: "#A06A44", iris: "#3A2A20", poil: "#17110F", coupe: "degrade", tenue: "pull", haut: "#8A4A3E", bas: "#3A3E4A", pied: "#F2EEE4", c2: "#6E3A30" },
  { peau: "#F0C8A4", iris: "#5A7A8A", poil: "#C2934E", coupe: "court", tenue: "veste", haut: "#4A6A5A", bas: "#2E4468", pied: "#3A2A20", c2: "#6A8A7A", acc: ["lunettes"] },
  { peau: "#D8A070", iris: "#3A2A20", poil: "#2A1E18", coupe: "chignon", tenue: "hoodie", haut: "#B8862E", bas: "#2A3448", pied: "#F2EEE4", c2: "#E0B050" },
];
const PHOTOGRAPHES: Style[] = [0, 1, 2, 3, 4].map((i) => ({ peau: ["#F0C8A4", "#A06A44", "#E8B48C", "#7A5038", "#D8A070"][i], iris: "#3A2A20", poil: ["#2A1E18", "#17110F", "#8A5E34", "#17110F", "#C8C4BC"][i], coupe: (["court", "boucles", "queue", "degrade", "couronne"] as const)[i], tenue: (["veste", "chemise", "pull", "hoodie", "veste"] as const)[i], haut: ["#3A3E4A", "#5E6E7A", "#4A3E5A", "#2E4A44", "#5A4A3A"][i], bas: "#2A2E38", pied: "#22242C", c2: "#8A8E98" }));
export const BLEU = "#2448B0";
const copain = (i: number, bleu: number): Style => { const s = COPAINS[i % 8]; return bleu > 0.5 ? { ...s, haut: BLEU, bas: "#F6F4EE", c2: "#D8323A" } : s; };
export const ECHC = [0.7, 0.62, 0.74, 0.66, 0.6, 0.72, 0.64, 0.7];

const doux = (T: number, g = 1): Face => F(cligne(T, g) ? "ferme" : "normal", "doux", "sourire", [0, 0], []);
const calme = (T: number, r: [number, number] = [0, 0], g = 1): Face => F(cligne(T, g) ? "ferme" : "normal", "plat", "ferme", r);
const zz = (T: number, style: Style, face: Face, p: V3, ry: number, o: Parameters<typeof tient>[6] = {}): ActeurM => tient(T, "zz", style, face, p, ry, { ech: E, ...o });
const coach = (a: ActeurM): ActeurM => avecPlus(a, (L, sq) => barbe3(L, sq));

// ------------------------------------------------------------------ Les adieux : le but de la tête
const PT: V3 = [-0.6, 0, 33.2], HT = 1.15, DER = 1.1;
/** Saut de tête complet : élan pieds posés, appel, contact au sommet à `t0`, réception amortie. */
function monteTete(u: number, t0: number, P: V3, ry: number, h: number, ech: number, elan: [number, number], derive: number, v: number): { p: V3; ry: number; pose: Pose; front: V3; enLair: boolean } {
  const d = 2 * Math.sqrt((2 * h) / 26), a = t0 - d / 2, dir: V3 = [Math.sin(ry), 0, Math.cos(ry)], x = borne(u - t0, -d / 2, d / 2), k = (x > 0 ? 0.3 * x : x) * derive, s = saut(u, t0, P, ry, h, ech), p: V3 = [s.p[0] + dir[0] * k, s.p[1], s.p[2] + dir[2] * k];
  if (u < a - 0.24) {
    const but: [number, number] = [P[0] - (dir[0] * derive * d) / 2, P[2] - (dir[2] * derive * d) / 2], l = Math.hypot(but[0] - elan[0], but[1] - elan[1]), q = suit(trajet([elan, but], a - 0.8 - l / v, v, { ryFin: ry }), u, ech, () => 0, { amp: 1.25 });
    return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: [q.pose.tete?.[0] ?? 0, -0.28, 0] }, front: s.front, enLair: false };
  }
  return { p, ry, pose: s.enLair ? s.pose : plante(p, ry, ech, s.pose), front: s.front, enLair: s.enLair };
}
export const CHOC_T = (d: Donnees): Choc => ({ t: K(d).tete + 0.46, x: -1.6, y: 1.35, force: 1 });
function tete(d: Donnees, T: number, s: string): Jeu {
  const k = K(d), t0 = k.tete, q = monteTete(T, t0, PT, 0, HT, E, [-0.2, 26.6], DER, 4.6), c = CHOC_T(d), A: ActeurM[] = [];
  let z: ActeurM;
  if (s === "ADI-07") {
    const u = T - deb(d, "ADI-07"), g = k01(u, 0.05, 0.4); // « Évidemment » : regard vers nous, mains ouvertes, sourcils levés
    z = joueur("zz", q.p, 0, plante(q.p, 0, E, { ...debout(T), y: -0.03, bg: [mel(-0.1, -0.5, g), mel(0.1, 0.5, g), mel(-0.1, -1.35, g)], bd: [mel(-0.1, -0.5, g), mel(0.1, 0.5, g), mel(-0.1, -1.35, g)], tete: [0.05, 0.02 - 0.05 * g, 0.12 * g] }), EQ.madrid, { n: 5, style: ZZ.madrid, face: F("normal", "haut", "sourire", [0, 0.1], ["joues"]) });
    z = avecPlus(z, (L, sq) => { mainOuverte(L, sq.coudeG, ZZ.madrid.peau); mainOuverte(L, sq.coudeD, ZZ.madrid.peau); });
  } else z = joueur("zz", q.p, q.ry, q.pose, EQ.madrid, { n: 5, style: ZZ.madrid, face: T > t0 - 0.05 && T < t0 + 0.1 ? F("ferme", "colere", "pince") : F("grand", "haut", "ferme", [0, 0.5]), etat: { enLair: q.enLair } });
  A.push(z);
  const df = saut(T, t0 + 0.12, [-2.9, 0, 35.7], 1.9, 0.55, 1), g1 = plongeon(T, t0 + 0.12, [1.0, 0, 39.1], PI, -1, 2.6, 0.8, E);
  A.push(joueur("def1", df.p, 1.9, df.enLair ? df.pose : plante(df.p, 1.9, 1, df.pose), EQ.jaune, { g: 3, ech: 1, n: 4, face: F("grand", "inquiet", "o"), etat: { enLair: df.enLair } }));
  A.push(tient(T, "def2", tenueDe(EQ.jaune, 8), F("grand", "inquiet", "o"), [3.6, 0, 28.2], -0.5, { ech: 0.98, regard: q.front, plus: (L, sq) => maillot(L, sq, EQ.jaune, 6) }));
  A.push(joueur("gard", g1.p, g1.ry, g1.pose, EQ.gardienGris, { g: 5, rx: g1.rx, posture: g1.posture, face: F("grand", "inquiet", "o"), etat: { enLair: true } }));
  // l'ailier qui centre
  const ta = deb(d, "ADI-05") + 0.16, pa: V3 = [-20.4, 0, 29.6], ra = 1.35, pb = pointFrappe(pa, ra, "g", 1);
  A.push(joueur("ailier", pa, ra, frappe(T, ta, pa, ra, "g", 1, 1, plante(pa, ra, 1, debout(T))), EQ.madrid, { g: 12, ech: 1, figurant: true }));
  const but = ballonFilet(c.t, c).p;
  let b: V3, rot: V3;
  if (T < t0) { const v = vol(T, ta, t0, pb, q.front, 2.6); b = v.p; rot = v.rot; } else if (T < c.t) { const v = vol(T, t0, c.t, q.front, but, 0.12); b = v.p; rot = v.rot; } else { const v = ballonFilet(T, c); b = v.p; rot = v.rot; }
  return { A, b, rot, choc: c, zz: z, front: fen(T, t0 - 0.3, t0 - 0.02, t0 + 0.3, t0 + 0.7) };
}
function adieux(d: Donnees, T: number, s: string): Jeu {
  const a = deb(d, "ADI-01"), k = K(d), M = (L: ListeO, sq: ActeurM["sq"]) => maillot(L, sq, EQ.madrid, 5);
  if (s === "ADI-01") {
    const up = k01(T, a + 0.7, a + 1.25), r = 0.16 * Math.sin(T * 7);
    const z = va(T, "zz", ZZ.madrid, doux(T), [[10.4, -38.6], [8.2, -24]], a - 1.1, 1.9, { haut: { bd: [mel(-0.2, -2.55, up), mel(0.1, 0.42 + r, up), -0.35], tete: [0.06 * Math.sin(T), -0.08, 0] }, plus: (L, sq) => { M(L, sq); if (up > 0.6) mainOuverte(L, sq.coudeD, ZZ.madrid.peau); } });
    const A = [z]; for (const [i, x, q] of [[1, 2.6, 2.4], [2, -2.4, 3.4], [3, 0.7, 5.6]] as const) A.push(va(T, `eq${i}`, tenueDe(EQ.madrid, i * 5), doux(T, i), [[10.4 + x, -38.6 - q], [8.2 + x, -24 - q]], a - 1.1, 1.9, { figurant: true, g: i * 0.4, plus: (L, sq) => maillot(L, sq, EQ.madrid, [0, 7, 3, 9][i]) }));
    return { A, zz: z };
  }
  if (s === "ADI-02") {
    const p: V3 = [8.2, 0, -24], h = k01(T, deb(d, s) + 0.15, deb(d, s) + 0.75), z = zz(T, ZZ.madrid, F(cligne(T, 3) ? "ferme" : "normal", "triste", "sourire", [0.1, 0.3], [], 1), p, 0.1, { tete: [0.12, -0.13 + 0.03 * Math.sin(T * 2), 0.04], fort: 0.3, md: loc(p, 0.1, [0.16, 1.62, 0.42]), kd: h, plus: M });
    return { A: [z, ...[1, 2].map((i) => tient(T, `eq${i}`, tenueDe(EQ.madrid, i * 5), doux(T, i), [8.2 + (i === 1 ? 3.0 : -2.8), 0, -27 - i], 0, { figurant: true, bg: [-1.3, -0.3 + 0.2 * Math.sin(T * 14), -0.9], bd: [-1.3, -0.3 + 0.2 * Math.sin(T * 14), -0.9], plus: M }))], zz: z };
  }
  if (s === "ADI-03") { const z = zz(T, ZZ.madrid, doux(T), [0, 0, -30], PI, { bg: [-2.5, 0.55, -0.2], bd: [-2.5, 0.55 + 0.1 * Math.sin(T * 6), -0.2], plus: M }); return { A: [z], zz: z }; }
  if (s === "ADI-04") { const p: V3 = [2.25, 0, 19.5], h = k01(T, k.tifo + 0.9, k.tifo + 1.5), z = zz(T, ZZ.madrid, doux(T), p, 0.06, { tete: [-0.03, -0.3 * k01(T, k.tifo, k.tifo + 0.8), 0], md: loc(p, 0, [0.12, 1.64, 0.42]), kd: h, plus: M }); return { A: [z], zz: z }; }
  return tete(d, T, s);
}

// ------------------------------------------------------------------ Le penalty : une louche
export const SPOT: V3 = [0, R, 31.2];
const PF: V3 = [0.204, 0, 31.2 - 0.78 * E], BARRE: V3 = [0.95, 3.66, 39.74], DERRIERE: V3 = [0.9, R, 40.85];
export function louche(d: Donnees, T: number): { b: V3; rot: V3 } {
  const k = K(d); if (T < k.louche) return { b: SPOT, rot: [0, 0, 0] };
  if (T < k.barre) { const v = vol(T, k.louche, k.barre, SPOT, BARRE, 2.1); return { b: v.p, rot: [-v.k * 5, 0, 0] }; }
  if (T < k.ligne) { const u = borne((T - k.barre) / (k.ligne - k.barre)); return { b: [mel(BARRE[0], DERRIERE[0], u), mel(BARRE[1], R, u ** 1.6), mel(BARRE[2], DERRIERE[2], u ** 0.8)], rot: [-5 + 3 * u, 0, 0] }; }
  const v = vol(T, k.ligne, k.ligne + 0.72, DERRIERE, [0.55, R, 38.6], 1.7); return { b: v.p, rot: [-2 + 4 * v.k, 0, 0] };
}
function penalty(d: Donnees, T: number, s: string): Jeu {
  const k = K(d), a = deb(d, "PEN-01"), A: ActeurM[] = [], P = (L: ListeO, sq: ActeurM["sq"]) => { maillot(L, sq, FR, 10); bandes(L, sq); }, { b, rot } = louche(d, T);
  let z: ActeurM;
  if (s === "PEN-01") {
    const l = k01(T, a + 1.75, a + 2.45), p: V3 = [0.02, 0, 30.28], y = mel(-0.52, 0, l), t = mel(0.62, 0.02, l); // il pose le ballon, puis se redresse et regarde le but
    z = zz(T, FRS, calme(T, [0, mel(-0.4, 0.1, l)]), p, 0, { y, torse: t, tete: [0, mel(-0.1, -0.06, l), 0], mg: [0.3, 0.34, 31.12], md: [-0.28, 0.34, 31.12], kg: 1 - k01(T, a + 1.65, a + 2.05), kd: 1 - k01(T, a + 1.65, a + 2.05), plus: P });
  } else {
    const arr = k.louche - 0.37, j = trajet([[-1.9, 26.9], [PF[0], PF[2]]], deb(d, "PEN-02") - 0.12, 4, { ryFin: 0, arrivee: arr }), q = suit(j, T, E, () => 0, { amp: 1.1 });
    const cad = T > arr ? frappe(T, k.louche, PF, 0, "d", 0.32, E, plante(PF, 0, E, { ...debout(T), y: -0.03 })) : q.pose, apres = k01(T, k.louche + 0.5, k.louche + 0.9);
    const pose: Pose = T > arr ? { ...cad, tete: [0, mel(cad.tete?.[1] ?? 0, -0.12, k01(T, k.louche, k.louche + 0.3)), 0], bd: apres > 0 ? [mel(cad.bd[0], -2.7, apres), mel(cad.bd[1] ?? 0, 0.2, apres), mel(cad.bd[2] ?? 0, -0.15, apres)] : cad.bd } : { ...cad, tete: [0, 0.12, 0] };
    z = joueur("zz", T > arr ? PF : q.p, T > arr ? 0 : q.ry, pose, FR, { n: 10, style: FRS, face: T > k.louche + 0.06 ? F("normal", "haut", "sourire", [0, 0.4]) : F("normal", "plat", "ferme", [0, -0.1]), plus: bandes });
  }
  A.push(z);
  const g = plongeon(T, k.louche - 0.1, [0.1, 0, 39.3], PI, 1, 4.0, 0.75, E);
  A.push(joueur("gard", g.p, g.ry, g.pose, EQ.gardienGris, { g: 21, rx: g.rx, posture: g.posture, face: F("grand", "haut", "o", [0, 0.6]), etat: { enLair: T > k.louche - 0.1 } }));
  // les deux équipes attendent à l'entrée de la surface
  for (let i = 0; i < 7; i++) { const it = i % 2 === 1, x = -9 + i * 3 + 0.6 * alea(i); if (Math.abs(x) < 2.4) continue; const e = it ? EQ.italie : FR; A.push(tient(T, `j${i}`, tenueDe(e, i * 3 + 1), F("normal", "inquiet", "pince"), [x, 0, 24.4 - 1.2 * alea(i * 5)], 0, { figurant: true, regard: b, g: i, plus: (L, sq) => { maillot(L, sq, e, [2, 4, 6, 7, 8, 9, 14][i]); if (!it) bandes(L, sq); } })); }
  return { A, b, rot, zz: z };
}
function rouge(d: Donnees, T: number, s: string): Jeu {
  const a = deb(d, s as "ROU-01"), k = K(d), P = (L: ListeO, sq: ActeurM["sq"]) => { maillot(L, sq, FR, 10); bandes(L, sq); };
  if (s === "ROU-01") { // il s'éloigne, s'arrête, baisse la tête : on n'en voit pas plus
    const b = k01(T, k.arret, k.arret + 0.8), q = va(T, "zz", FRS, calme(T), [[0.5, 9.4], [0.25, 5.2]], a - 0.9, 2.1, { ryFin: PI, plus: P }), z = acteur("zz", q.p, q.ry, E, { ...q.pose, tete: [0.1 * b, 0.05 + 0.5 * b, 0], torse: (q.pose.torse ?? 0) + 0.07 * b }, FRS, calme(T), { plus: P }); return { A: [z], zz: z };
  }
  if (s === "ROU-03") {
    const A: ActeurM[] = []; for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8, tend = i % 2 === 0, b = k01(T, k.baisse + 0.09 * i, k.baisse + 0.5 + 0.09 * i), id = `f${i}`; A.push(tient(T, id, tenueDe(FR, i * 7 + 2), F("ferme", "triste", "ferme"), [x, 0, 2 + 0.12 * Math.sin(i * 2)], 0, { ech: [1, 1.04, 0.97, 1.03, 0.98, 1.01][i], touche: [`f${i - 1}`, `f${i + 1}`], torse: 0.02 + 0.14 * b, tete: [0.1 * Math.sin(i * 3), mel(-0.05, 0.55, b), 0], bg: tend && i < 5 ? [0.15, 2.1, -0.5] : [-0.3, 0.02, -0.3], bd: tend && i > 0 ? [0.15, 2.1, -0.5] : [-0.3, 0.02, -0.3], plus: (L, sq) => { maillot(L, sq, FR); bandes(L, sq); } })); }
    return { A, b: [1.35, R, -2.5], rot: [0.4, 0.3, 0] };
  }
  if (s === "ROU-04") { const z = va(T, "zz", { ...FRS, pied: "#F4F0E8", semelle: "#D8D4CC" }, calme(T), [[0.3, -4.6], [0.1, -12.4]], a - 0.6, 2.3, { haut: { tete: [0, 0.42, 0], torse: 0.1, bg: [0.02, 0.06, -0.12] }, plus: (L, sq) => { P(L, sq); const h = mainDe(sq, "d"), m = h.elements; for (const x of [-1, 1]) { const P: V3 = [m[12] + 0.05 + 0.13 * x, m[13] - 0.36 - 0.05 * x, m[14] + 0.12 * x]; tube(L, [m[12], m[13] - 0.05, m[14]], P, 0.03, "#F6F4EE", "tissu"); soulier(L, tr(tr(null, P, [0, PI / 2 + 0.25 * x, 0]), [0, -0.34, 0], [1.25, 0, 0], 0.86)); } } }); return { A: [z], zz: z }; }
  return { A: [] };
}
/** Une chaussure à crampons, lacets défaits, aucun signe de marque. `M` : semelle posée à y = 0, pointe vers +z. */
export function soulier(L: ListeO, M: ReturnType<typeof tr>): void {
  const Bx = (p: V3, z: V3, c: string, k: Parameters<typeof bx>[4], r?: V3) => bx(L, p, z, c, k, r, M, undefined, false), OR = "#D8B45A", OM = "#B08E3E";
  Bx([0, 0.075, -0.04], [0.36, 0.05, 0.78], "#F2EEE4", "lisse"); Bx([0, 0.09, 0.4], [0.28, 0.045, 0.2], "#F2EEE4", "lisse", [-0.25, 0, 0]);
  for (const [x, z] of [[-0.11, 0.32], [0.11, 0.32], [-0.13, 0.1], [0.13, 0.1], [-0.1, -0.34], [0.1, -0.34]]) cy(L, [x, 0.027, z], [0.075, 0.055, 0.075], "#3A3630", "lisse", undefined, M, undefined, false);
  sp(L, [0, 0.13, 0.3], [0.35, 0.2, 0.5], OR, "cuir", undefined, M); Bx([0, 0.17, 0.02], [0.345, 0.15, 0.42], OR, "cuir", [0.12, 0, 0]); Bx([0, 0.2, -0.27], [0.35, 0.22, 0.32], OR, "cuir"); Bx([0, 0.35, -0.38], [0.29, 0.16, 0.1], OM, "cuir", [-0.12, 0, 0]);
  for (const m of [-1, 1]) Bx([m * 0.15, 0.335, -0.22], [0.045, 0.09, 0.3], OM, "cuir", [0.1, 0, 0]); Bx([0, 0.3, -0.22], [0.25, 0.02, 0.28], "#241E1A", "tissu"); Bx([0, 0.35, -0.03], [0.2, 0.2, 0.04], OM, "cuir", [0.5, 0, 0]);
  for (let i = 0; i < 4; i++) for (const m of [-1, 1]) Bx([m * 0.045, 0.285 - i * 0.02, 0.0 + i * 0.075], [0.17, 0.022, 0.03], "#F6F4EE", "tissu", [0.15, m * 0.45, 0]);
  const A = pt(M, [0.05, 0.31, 0.0]), Bb = pt(M, [0.23, 0.12, 0.05]), C = pt(M, [0.3, 0.03, 0.24]), D = pt(M, [-0.05, 0.31, 0.0]), E1 = pt(M, [-0.24, 0.1, 0.0]), F1 = pt(M, [-0.34, 0.03, -0.1]); for (const [p, q] of [[A, Bb], [Bb, C], [D, E1], [E1, F1]] as const) tube(L, p, q, 0.028, "#F6F4EE", "tissu");
}

// ------------------------------------------------------------------ La suite : couloir, salon, classe
export const levee = (d: Donnees, T: number) => k01(T, K(d).chaussures + 0.12, K(d).chaussures + 0.7);
function reprise(d: Donnees, T: number): Jeu {
  const k = K(d), a = deb(d, "COU-01"), P1: V3 = [0.02, 0, -12.15], t1 = a + 0.92, m = va(T, "zz", PULL, doux(T), [[0.05, -17.0], [0.02, -12.15]], a - 0.36, 3.7, { ryFin: 0.55, arrivee: t1, haut: { bg: [-0.4, -0.12, -0.8], bd: [-0.4, -0.12, -0.8] } });
  if (T < t1) return { A: [m], zz: m };
  const c = k01(T, t1 - 0.02, t1 + 0.4), l = levee(d, T), y = -0.55 * c * (1 - 0.6 * l), ch: V3 = [mel(SOULIERS[0] - 0.02, 0.72, l), mel(0.42, 1.35, l), mel(SOULIERS[2], -11.75, l)];
  const z = zz(T, PULL, F("normal", "doux", l > 0.4 ? "sourire" : "ferme", [0.3, -0.4 + 0.4 * l]), P1, 0.55, { y, torse: 0.62 * c * (1 - 0.7 * l), tete: [0.1, 0.18 - 0.2 * l, 0], mg: ch, kg: k01(T, t1 + 0.05, k.chaussures) });
  return { A: [z], zz: z };
}
/** Le petit ballon qui roule sous le pied, au pied du canapé. */
const ROULE = (T: number): number => 0.17 * Math.sin(T * 3.4);
function canapeJeu(_d: Donnees, T: number): Jeu {
  const p: V3 = [-0.5, 0, CANAPE[2] - 0.13], r = ROULE(T), b: V3 = [p[0] + 0.3, R * 0.62, p[2] + 0.92 + r], a0 = assisA(T, "zz", { ...PULL, pied: "#8A5E3A" }, F(cligne(T, 2) ? "ferme" : "plisse", "plat", "pince", [0.5, -0.5], []), p, 0, HB + 0.01, { ech: E, torse: -0.1, roulis: 0.04, tete: [0.12, 0.3 + 0.04 * Math.sin(T * 2), 0.14], bg: [-0.3, 0.55, -0.55], bd: [-0.62, 0.08, -1.05] });
  const J = jambeVers(a0.sq, "g", [b[0], b[1] + R * 0.62 - 0.01, b[2]]), z = acteur("zz", a0.p, a0.ry, E, { ...a0.pose, jg: J, pg: 0.06 * Math.sin(T * 3.4) }, a0.style, a0.face, { posture: "assis", plus: (L, sq) => { const h = mainDe(sq, "d"); bx(L, [0, 0.02, 0.12], [0.13, 0.08, 0.42], "#2A2E38", "lisse", undefined, h, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, 0.065, 0.02 + i * 0.09], [0.07, 0.02, 0.05], i ? "#8A92A2" : "#D8323A", "lisse", undefined, h, undefined, false); } });
  return { A: [z], zz: z, b, rot: [r / (R * 0.62), 0.3, 0], e: 0.62 };
}
/** Hauteur et bascule de la petite table, soulevée par ses genoux. */
export const tableHaut = (d: Donnees, T: number): { y: number; rz: number } => { const u = T - deb(d, "COU-04"), k = Math.exp(-Math.max(0, u) / 0.75); return { y: 0.09 + 0.07 * k * Math.abs(Math.sin(u * 8)), rz: 0.05 * k * Math.sin(u * 8) + 0.012 * Math.sin(T * 1.7) }; };
const HP = 0.9; // dessus de la petite table (posée sur ses genoux)
function eleves(T: number, ou: 0 | 1 | 2): ActeurM[] { // ou : 0 = écoutent, 1 = regardent le grand élève, 2 = regardent la porte
  return PLACES.map(([x, z], i) => assisA(T, `el${i}`, ELEVES[i], F(cligne(T, i + 4) ? "ferme" : "normal", ou ? "haut" : "plat", ou === 1 ? "sourire" : "ferme"), [x, 0, z + 0.03], 0, HB, { ech: [0.98, 1.03, 1, 0.96][i], g: i * 2, figurant: true, regard: ou === 1 ? [0, 2.0, 0.4] : ou === 2 ? [3.3, 2.2, -4.8] : [0, 2.8, 6], md: [x - 0.32, 1.2, z + 0.82], mg: [x + 0.34, 1.18, z + 0.8], plus: (L, sq) => { const h = mainDe(sq, "d"); cy(L, [0.02, -0.06, 0.1], [0.04, 0.34, 0.04], "#E8B83A", "bois", [0.9, 0, 0.2 * Math.sin(T * 9 + i)], h, undefined, false); } }));
}
function eleve(d: Donnees, T: number, o: { face: Face; tete?: [number, number, number?]; regard?: V3; torse?: number; bd?: Pose["bd"]; ouverte?: boolean; mains?: 0 | 1 | 2; mg?: V3; md?: V3; touche?: string[]; ry?: number }): ActeurM {
  const h = tableHaut(d, T), y = HP - 0.09 + h.y + 0.09, m = o.mains ?? 2;
  return assisA(T, "zz", PULL, o.face, [0, 0, 0.2], o.ry ?? 0, 0.3, { ech: E, torse: o.torse ?? 0.1, tete: o.tete, regard: o.regard, bd: o.bd, mg: o.mg ?? (m > 0 ? [0.4, y + 0.02, 0.98] : undefined), md: o.md ?? (m > 1 ? [-0.4, y + 0.02, 0.98] : undefined), touche: o.touche, plus: (L, sq) => { if (o.ouverte) mainOuverte(L, sq.coudeD, PULL.peau); } });
}
function cours(d: Donnees, T: number, s: string): Jeu {
  const k = K(d), a = deb(d, s as "COU-04");
  if (s === "COU-04") { const u = T - a, z = eleve(d, T, { face: F(u < 0.9 ? "grand" : cligne(T) ? "ferme" : "normal", u < 0.9 ? "haut" : "doux", u < 0.9 ? "pince" : "sourire", [u < 0.9 ? 0 : 0.3, u < 0.9 ? -0.5 : 0.1], ["joues"]), tete: [0.18 * Math.sin(u * 2.2), u < 0.9 ? 0.26 : 0.02, 0], torse: 0.1 + 0.05 * Math.exp(-u) * Math.sin(u * 9) }); return { A: [z, ...eleves(T, 1)], zz: z }; }
  if (s === "COU-05") { const l = k01(T, k.leve - 0.12, k.leve + 0.22), w = 0.1 * Math.sin((T - k.leve) * 10) * l, z = eleve(d, T, { face: F(cligne(T, 5) ? "ferme" : "grand", "haut", "sourire", [0, 0.25], ["joues"]), tete: [0.05, mel(0.3, -0.1, l), 0.05], mains: 1, bd: [mel(-0.8, -2.72, l), 0.2 + w, mel(-1.2, -0.42, l)], ouverte: l > 0.35, torse: 0.06 - 0.06 * l }); return { A: [z, ...eleves(T, 0)], zz: z }; }
  if (s === "COU-06") { const z = eleve(d, T, { face: F("joie", "haut", "rire", [0, 0], ["joues"]), tete: [0.12 * Math.sin((T - a) * 5), -0.12, 0.05], torse: -0.12, mg: [0.78, 0.98, 0.62], md: [-0.78, 0.98, 0.62] }); return { A: [z], zz: z }; }
  // ---- Guy Lacombe
  const seauMain = (L: ListeO, sq: ActeurM["sq"], T2: number, c: "g" | "d") => { const m = mainDe(sq, c).elements; seau(L, [m[12], m[13] - 0.83, m[14]], T2, 0.88); };
  if (s === "LAC-01") {
    const n = k01(T, k.ouvre + 0.25, k.ouvre + 0.75), z = eleve(d, T, { face: F(T > k.ouvre + 0.3 ? "grand" : "normal", T > k.ouvre + 0.3 ? "haut" : "plat", T > k.ouvre + 0.6 ? "o" : "ferme", [0.7 * n, 0.1]), tete: [mel(0.0, 0.42, n), mel(0.34, 0.02, n), 0], torse: 0.12 });
    const l = va(T, "lacombe", L2, F("normal", "doux", "sourire"), [[3.36, -7.8], [3.36, -5.4], [3.25, -4.0]], k.ouvre + 0.42, 2.2, { ech: 1, haut: { bd: [0.02, 0.0, -0.08], bg: [0.15, 0.0, -0.3] }, plus: (L, sq, T2) => { seauMain(L, sq, T2, "d"); eponge(L, mainDe(sq, "g")); } }); return { A: [z, l, ...eleves(T, 2)], zz: z };
  }
  if (s === "LAC-02") { const l = va(T, "lacombe", L2, F(cligne(T, 6) ? "ferme" : "normal", "haut", "sourire", [-0.2, 0], ["joues"]), [[3.0, -4.6], [2.0, 0.4]], a - 0.9, 1.7, { ech: 1, haut: { bd: [-0.25, 0.14, -1.25], bg: [-0.5, 0.1, -1.5], tete: [-0.12, 0.0, 0.05] }, plus: (L, sq, T2) => { seauMain(L, sq, T2, "d"); eponge(L, mainDe(sq, "g")); } }); return { A: [l, ...eleves(T, 2)], zz: l }; }
  if (s === "LAC-03") {
    const o = objets(d, T), z = eleve(d, T, { face: F("grand", "haut", T > k.eponge ? "rire" : "o"), tete: [0.05, -0.05, 0], mains: 2 }), e = k01(T, k.eponge + 0.3, k.eponge + 0.7);
    const l = tient(T, "lacombe", L2, F(cligne(T, 6) ? "ferme" : e > 0.5 ? "joie" : "normal", "haut", "sourire", [0, -0.2], ["joues"]), [0.78, 0, 4.98], PI, { ech: 1, torse: 0.14 - 0.08 * e, tete: [mel(0.5, 0.08, e), mel(0.16, -0.06, e), mel(0, 0.05, e)], mg: [o.seau[0], o.seau[1] + 0.8, o.seau[2]], md: [o.ep[0], o.ep[1] + 0.12, o.ep[2]], kg: 1 - k01(T, k.seau + 0.55, k.seau + 0.95) * 0.0, kd: 1 });
    return { A: [z, l], zz: l };
  }
  const h = k01(T, a + 0.1, a + 0.5), l = tient(T, "lacombe", L2, F(cligne(T, 6) ? "ferme" : "normal", "haut", "sourire", [-0.35, -0.2], ["joues"]), [1.5, 0, -0.2], -0.12, { ech: 1, tete: [-0.34 + 0.05 * Math.sin(T * 2), 0.12, 0.05], torse: 0.2, md: [0.66, 1.66, 0.12], kd: h, touche: ["zz"], bg: [-0.1, 0.1, -0.3] });
  const z = eleve(d, T, { face: F(cligne(T, 9) ? "ferme" : "normal", "haut", "rire", [0.35, 0.25], ["joues"]), tete: [0.34 + 0.05 * Math.sin(T * 1.8), -0.16, -0.06], torse: 0.0, touche: ["lacombe"], ry: 0.06 }); return { A: [z, l, ...eleves(T, 1)], zz: z };
}
/** Seau et éponge que Lacombe pose sur le bureau. */
export const SEAU: V3 = [-0.12, HBUR, BUREAU[2] + 0.12], EPONGE: V3 = [1.32, HBUR + 0.08, BUREAU[2] + 0.12];
export function objets(d: Donnees, T: number): { seau: V3; ep: V3; e: number } {
  const k = K(d), u = k01(T, k.seau - 0.42, k.seau), v = k01(T, k.eponge - 0.26, k.eponge), s = T > k.eponge ? Math.exp(-(T - k.eponge) / 0.13) * Math.cos((T - k.eponge) * 22) : 0, chute = u * u;
  return { seau: [SEAU[0], SEAU[1] + 0.34 * (1 - chute), SEAU[2] + 0.12 * (1 - chute)], ep: [EPONGE[0], EPONGE[1] + 0.52 * (1 - v * v), EPONGE[2] + 0.1 * (1 - v)], e: 1 - 0.45 * s };
}

// ------------------------------------------------------------------ De zéro : plots, ballons, réserve
const MARCHE_P = (d: Donnees, T: number) => va(T, "zz", ADJOINT, F(cligne(T, 2) ? "ferme" : "normal", "doux", "sourire", [0, -0.3], ["joues"]), [[1.5, -3.4], [-0.5, 2.6]], deb(d, "ZER-01") - 0.7, 2.3, { haut: { bg: [-0.5, 0.12, -1.45], bd: [-0.55, 0.3, -0.5], tete: [-0.1, 0.24, 0] }, plus: (L, sq) => { chasuble(L, sq); const m = mainDe(sq, "g"), n = 5 - K(d).plots.filter((t) => T > t).length; for (let i = 0; i < n; i++) plot(L, tr(null, pt(m, [0, 0.1, 0.12]).map((v, j) => (j === 1 ? v + 0.1 + i * 0.13 : v)) as V3)); } });
export const plot = (L: ListeO, M: ReturnType<typeof tr>, c = "#F28A2A"): void => { cy(L, [0, 0.04, 0], [0.56, 0.08, 0.56], c, "lisse", undefined, M, undefined, false); cy(L, [0, 0.2, 0], [0.34, 0.3, 0.34], c, "lisse", undefined, M, undefined, false); cy(L, [0, 0.24, 0], [0.352, 0.09, 0.352], "#F6F4EE", "lisse", undefined, M, undefined, false); cy(L, [0, 0.38, 0], [0.2, 0.1, 0.2], c, "lisse", undefined, M, undefined, false); };
const chasuble = (L: ListeO, sq: ActeurM["sq"], c = "#E8F03A"): void => { for (const s of [-1, 1]) { bx(L, [0, 0.52, s * 0.275], [0.8, 0.86, 0.05], c, "tissu", undefined, sq.torse, undefined, false); bx(L, [s * 0.3, 0.985, 0], [0.16, 0.05, 0.6], c, "tissu", undefined, sq.torse, undefined, false); } };
export function plots(d: Donnees, T: number): Array<{ p: V3; u: number }> { return K(d).plots.flatMap((t) => { if (T < t) return []; const a = MARCHE_P(d, t), m = pt(mainDe(a.sq, "d"), [0, -0.1, 0.1]), u = Math.min(1, (T - t) / 0.24); return [{ p: [m[0], Math.max(0, m[1] * (1 - u * u)), m[2]] as V3, u: T - t - 0.24 }]; }); }
function zero(d: Donnees, T: number, s: string): Jeu {
  const a = deb(d, s as "ZER-01");
  if (s === "ZER-01") { const z = MARCHE_P(d, T); return { A: [z], zz: z }; }
  if (s === "ZER-02") {
    const z = va(T, "zz", ADJOINT, F("normal", "haut", "pince", [0.2, 0], ["joues", "sueur"]), [[-4.6, 0.6], [1.6, 0.6]], a - 0.6, 2.5, { haut: { torse: 0.34, tete: [0.5, -0.22, 0], bg: [-0.75, 0.1, -2.25], bd: [-0.75, 0.1, -2.25] }, plus: (L, sq) => { chasuble(L, sq); filetBallons(L, sq, T); } });
    const c = va(T, "chef", { ...ELEVES[1], coupe: "couronne", tenue: "hoodie", haut: "#8A93A4", bas: "#3A4458", c2: "#F2F0EA" }, calme(T, [0, 0], 8), [[-2.3, -1.5], [3.9, -1.5]], a - 0.6, 2.5, { figurant: true, g: 0.4, haut: { bd: [-0.7, 0.1, -1.5] }, plus: (L, sq) => { const h = mainDe(sq, "d"); bx(L, [0, 0, 0.16], [0.44, 0.04, 0.56], "#F6F2E6", "papier", [0.3, 0, 0], h, undefined, false); } });
    return { A: [z, c], zz: z };
  }
  // la réserve, sous la pluie : douze spectateurs
  const g = k01(T, a + 0.25, a + 0.7) * (1 - k01(T, a + 1.25, a + 1.6)), z = zz(T, { ...ADJOINT, haut: "#22304E" }, F(cligne(T, 4) ? "ferme" : "normal", "colere", "pince", [0.3, 0], ["sueur"]), [-0.3, 0, 0.6], 0.12, { torse: 0.08, tete: [mel(-0.1, 0.42, g), 0.02, 0], bd: [-0.55, 0.5, -1.5], bg: [mel(-0.2, -1.45, g), mel(0.1, 0.35, g), mel(-0.1, -0.15, g)], plus: (L, sq) => { if (g > 0.4) mainOuverte(L, sq.coudeG, ADJOINT.peau); } });
  const A: ActeurM[] = [z];
  for (let i = 0; i < 12; i++) { const r = Math.floor(i / 4), x = GRADIN[0] - 2.9 + (i % 4) * 1.82 + 0.3 * (r % 2) + 0.08 * (alea(i * 3) - 0.5); A.push(tient(T, `sp${i}`, { ...ELEVES[i % 4], tenue: "manteau", haut: ["#C8923A", "#3A6A9A", "#8A3E4E", "#4E7A5E", "#6A5A8A", "#B85A3A"][i % 6], c2: "#E8E0D0", poil: i % 5 === 2 ? "#C8C4BC" : ELEVES[i % 4].poil }, F("normal", "doux", i % 3 ? "ferme" : "sourire"), [x, 0.6 + 0.54 * r, GRADIN[2] - r * 1.0 + 0.05], 0, { ech: 0.96 + 0.08 * alea(i), figurant: true, g: i, regard: [2, 1, 3], bd: i % 2 ? [-0.5, 0.05, -2.0] : [-0.62, -0.34 + 0.1 * Math.sin(T * 9 + i), -1.95], bg: i % 2 ? undefined : [-0.62, -0.34 + 0.1 * Math.sin(T * 9 + i), -1.95], plus: i % 2 ? (L, sq) => parapluie(L, pt(mainDe(sq, "d"), [0, 0, 0.05]), ["#D8323A", "#F2C83A", "#3A7AA8", "#3E8A5A", "#7A4A9A", "#E87A3A"][(i >> 1) % 6]) : undefined })); }
  for (const [i, x0, z0] of [[0, -9, -2.6], [1, -11.4, -1.9]] as const) A.push(va(T, `res${i}`, tenueDe(EQ.madrid, i * 9 + 4), F("normal", "colere", "o"), [[x0, z0], [x0 + 24, z0]], a - 0.8, 5.6, { figurant: true, g: i, plus: (L, sq) => maillot(L, sq, EQ.madrid, 14 + i * 3) }));
  return { A, zz: z };
}
const parapluie = (L: ListeO, h: V3, c: string): void => { tube(L, [h[0], h[1] - 0.2, h[2]], [h[0], h[1] + 1.55, h[2]], 0.05, "#2A2420", "metal"); sp(L, [h[0], h[1] + 1.42, h[2]], [1.62, 0.62, 1.62], c, "tissu"); sp(L, [h[0], h[1] + 1.36, h[2]], [1.56, 0.54, 1.56], "#2A2E38", "sans"); };
/** Énorme filet de ballons sur le dos de l'adjoint. */
function filetBallons(L: ListeO, sq: ActeurM["sq"], T: number): void {
  const C: Array<[number, number, number]> = []; for (let i = 0; i < 15; i++) { const y = 1 - (2 * (i + 0.5)) / 15, r = Math.sqrt(1 - y * y), a = i * 2.4; C.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const o = 0.05 * Math.sin(T * 9), M = tr(sq.torse, [0, 0.72, -1.16], [0.1 + o, 0, 0.6 * o]);
  for (const [i, q] of C.entries()) sp(L, [q[0] * 0.62, q[1] * 0.66, q[2] * 0.62], [0.54, 0.54, 0.54], i % 4 === 1 ? "#F0C83A" : i % 4 === 3 ? "#C8D4E4" : "#F6F4EE", "lisse", undefined, M);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, P = (u: number): V3 => pt(M, [0.93 * Math.sin(u) * Math.cos(a), 0.96 * Math.cos(u), 0.93 * Math.sin(u) * Math.sin(a)]); for (let j = 0; j < 6; j++) tube(L, P((j / 6) * PI), P(((j + 1) / 6) * PI), 0.035, "#2A5A3E", "tissu"); }
  for (const y of [-0.45, 0, 0.45]) { const r = 0.94 * Math.sqrt(1 - y * y); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, b = ((i + 1) / 14) * 2 * PI; tube(L, pt(M, [r * Math.cos(a), y * 0.96, r * Math.sin(a)]), pt(M, [r * Math.cos(b), y * 0.96, r * Math.sin(b)]), 0.035, "#2A5A3E", "tissu"); } }
  const h1 = pt(mainDe(sq as never, "g"), [0, 0, 0]), h2 = pt(mainDe(sq as never, "d"), [0, 0, 0]), top = pt(M, [0, 0.96, 0]); tube(L, top, h1, 0.05, "#2A5A3E", "tissu"); tube(L, top, h2, 0.05, "#2A5A3E", "tissu");
}

// ------------------------------------------------------------------ Madrid : le tunnel, puis trois coupes tombées du ciel
export const LC: V3 = [-0.4, 0, 2.7]; // sa place devant le banc (repère du banc)
const EC = 0.86;
export type CoupeVol = { M: ReturnType<typeof tr>; p: V3; vole: boolean };
/** Où sont les coupes : chacune tombe droit dans ses bras, puis y reste. */
export function coupes(d: Donnees, T: number, sq: ActeurM["sq"] | null): CoupeVol[] {
  const k = K(d), s = H.seg(d, T), n = s === "REA-03" ? 1 : s === "REA-04" ? 2 : 3, t = [k.c1, k.c2, k.c3], O: CoupeVol[] = [], p0 = B(...LC);
  // repos : la première et la deuxième au creux des bras, la dernière entre les mains (repère du buste)
  const repos = (i: number): V3 => (s === "REA-03" ? [0, 0.04, 0.9] : i === 0 ? [0.68, 0.3, 0.5] : i === 1 ? [-0.68, 0.3, 0.5] : [0, 0.2, 0.92]), pen: V3[] = [[0.06, 0, -0.16], [0.06, 0, 0.16], [0.1, 0.2, 0]];
  for (let i = 0; i < n; i++) {
    const u = t[i] - T;
    if (u > 0) { if (u > 1.5) continue; const r = repos(i), y = 0.95 * E + r[1] * E, q = loc(p0, RB, [r[0] * E, y + u * (7.5 + 4 * u), r[2] * E]); O.push({ M: tr(null, q, [0.5 * u * 3, RB + u * 5, 0.8 * u]), p: q, vole: true }); }
    else if (sq) { const c = Math.exp(-(T - t[i]) / 0.12) * Math.cos((T - t[i]) * 20), M = tr(sq.torse, repos(i), s === "REA-03" ? [0, 0, 0] : pen[i], [1, 1 - 0.1 * c, 1]); O.push({ M, p: pt(M, [0, 0.45, 0]), vole: false }); }
  }
  return O;
}
function madrid(d: Donnees, T: number, s: string): Jeu {
  const k = K(d), a = deb(d, s as "REA-01");
  if (s === "REA-01") { const z = coach(va(T, "zz", COACH, calme(T), [[0, 3.0], [0, -9]], a - 1.2, 2.1, { ryFin: PI })); return { A: [z], zz: z }; }
  if (s === "REA-02") { const l = k01(T, a + 0.7, a + 1.3), z = coach(va(T, "zz", COACH, F(cligne(T, 3) ? "ferme" : "normal", mel(0, 1, l) > 0.5 ? "haut" : "plat", l > 0.6 ? "sourire" : "ferme", [0, 0.3 * l]), [[0, -26], [0, -36]], a - 0.8, 1.7, { haut: { tete: [0.1 * Math.sin(T * 0.8), -0.16 * l, 0] } })); return { A: [z], zz: z }; }
  const p = B(...LC), W = (x: number, y: number, z: number): V3 => loc(p, RB, [x * E, y * E, z * E]);
  const plie = (t: number, f: number) => (T < t ? 0 : f * Math.exp(-(T - t) / 0.16) * Math.sin(Math.min(PI / 2, (T - t) * 26)));
  if (s === "REA-03") {
    const arr = a + 0.46, tour = a + 0.86; // il fait les cent pas, s'arrête, lève les yeux
    if (T < arr) { const z = coach(va(T, "zz", COACH, calme(T, [0, -0.2]), [[p[0], -3.0], [p[0], p[2]]], a - 0.75, 2.2, { arrivee: arr, haut: { bd: [-0.7, -0.3, -1.95], bg: [0.1, 0.1, -0.5], tete: [0, 0.25, 0] } })); return { A: [z], zz: z }; }
    if (T < tour) { const v = pivote(T, arr, tour, p, 0, RB, E, { ...debout(T, 2), y: -0.02, bd: [mel(-0.7, 0, k01(T, arr, tour)), mel(-0.3, 0.08, k01(T, arr, tour)), mel(-1.95, -0.1, k01(T, arr, tour))], tete: [0, mel(0.25, 0, k01(T, arr, tour)), 0] }), z = coach(acteur("zz", p, v.ry, E, v.pose, COACH, F("normal", "haut", "ferme"))); return { A: [z], zz: z }; }
    const l = k01(T, tour, tour + 0.2), h = k01(T, tour + 0.05, k.c1), z = coach(zz(T, COACH, T < k.c1 ? F("grand", "haut", "o", [0, 0.7]) : F(T > k.c1 + 0.5 ? "joie" : "grand", "haut", "sourire", [0, -0.3], ["joues"]), p, RB, { y: -plie(k.c1, 0.3), torse: 0.02 - 0.08 * l * (T < k.c1 ? 1 : 0), tete: [0, T < k.c1 ? -0.5 * l : mel(-0.5, 0.16, k01(T, k.c1, k.c1 + 0.2)), 0], mg: W(0.33, mel(1.72, 1.42, k01(T, k.c1, k.c1 + 0.12)) - plie(k.c1, 0.3), 0.86), md: W(-0.33, mel(1.72, 1.42, k01(T, k.c1, k.c1 + 0.12)) - plie(k.c1, 0.3), 0.86), kg: h, kd: h })); return { A: [z], zz: z };
  }
  // deux, puis trois coupes au creux des bras
  const n = s === "REA-04" ? k.c2 : k.c3, av = T < n && s !== "REA-06" && s !== "REA-07", ch = s === "REA-04" ? plie(k.c2, 0.32) : s === "REA-05" ? plie(k.c3, 0.42) : 0, tq = s === "REA-05" ? k01(T, k.c3 - 0.55, k.c3 - 0.05) : s === "REA-04" ? 0 : 1, leve = k01(T, a + 0.1, a + 0.4);
  const creux = { bg: [-0.35, 0.18, -1.5] as [number, number, number], bd: (s === "REA-04" && T < k.c2 ? [mel(-0.2, -0.75, k01(T, a + 0.25, k.c2 - 0.1)), 0.3, mel(-0.3, -1.25, k01(T, a + 0.25, k.c2 - 0.1))] : [-0.35, 0.18, -1.5]) as [number, number, number] };
  let face: Face = av ? F("grand", "haut", s === "REA-05" ? "o" : "sourire", [s === "REA-04" ? -0.3 : 0, 0.8]) : F(s === "REA-05" ? "grand" : cligne(T, 2) ? "ferme" : "normal", "haut", s === "REA-05" ? "pince" : "sourire", [0, -0.1], ["joues"]), tete: [number, number, number] = av ? [s === "REA-04" ? -0.28 * leve : 0, -0.45 * leve, 0] : [0, 0.0, 0], jg: Pose["jg"] | undefined, pg = 0;
  if (s === "REA-06") { face = F(cligne(T, 2) ? "ferme" : "joie", "haut", "rire", [0, 0], ["joues"]); tete = [0.25 * Math.sin((T - a) * 2.4), 0.04, 0.06]; }
  let base = zz(T, COACH, face, p, RB, { y: -ch, tete, bg: creux.bg, bd: creux.bd, mg: W(0.3, 1.5 - ch, 0.95), md: W(-0.3, 1.5 - ch, 0.95), kg: tq, kd: tq });
  if (s === "REA-07") { // plus de mains : il reste le pied gauche
    const u = T - k.pied, up = k01(T, k.pied - 0.6, k.pied - 0.2), dn = k01(T, k.pied, k.pied + 0.3), pb = balleCiel(d, T), but: V3 = [pb.b[0], (T < k.pied ? contactPied(d)[1] : pb.b[1]) + mel(-R - 0.02, R - 0.02, k01(T, k.pied + 0.34, k.pied + 0.6)), pb.b[2]];
    const cible: V3 = T < k.pied + 0.34 ? [contactPied(d)[0], mel(mel(0, contactPied(d)[1] - R - 0.1, up), 0.0, dn), contactPied(d)[2]] : [contactPied(d)[0], but[1], contactPied(d)[2]];
    const J = jambeVers(base.sq, "g", up < 1 && T < k.pied ? m3(W(0.23, 0, 0), cible, up) : cible); jg = J; pg = T < k.pied + 0.34 ? 0.25 * up * (1 - dn) : -0.1; void u;
    face = T < k.pied - 0.15 ? F("grand", "haut", "o", [0, 0.6]) : T < k.pied + 0.5 ? F("normal", "doux", "pince", [0.2, -0.7]) : F("joie", "haut", "sourire", [0, 0], ["joues"]); const tt: [number, number, number] = T < k.pied - 0.4 ? [0, -0.4, 0] : [0.05, mel(-0.3, 0.4, k01(T, k.pied - 0.4, k.pied)) * (1 - 0.9 * k01(T, k.pied + 0.45, k.pied + 0.7)), 0];
    const pose: Pose = { ...base.pose, jg, pg, tete: tt }; base = acteur("zz", p, RB, E, pose, COACH, face);
  }
  const z = coach(base); return { A: [z], zz: z, ...(s === "REA-07" ? (() => { const q = balleCiel(d, T); return { b: q.b, rot: q.rot }; })() : {}) };
}
/** Le ballon qui tombe à son tour : amorti sur le pied gauche, posé sous la semelle. */
export const contactPied = (_d: Donnees): V3 => { const q = loc(B(...LC), RB, [0.3 * E, 0.86, 0.98 * E]); return q; };
export function balleCiel(d: Donnees, T: number): { b: V3; rot: V3 } { const k = K(d), c = contactPied(d), u = k.pied - T; if (u > 0) return { b: [c[0], c[1] + u * (7 + 6 * u), c[2]], rot: [u * 6, 0, 0] }; const q = k01(T, k.pied, k.pied + 0.3); return { b: [c[0], mel(c[1], R, q), c[2]], rot: [0.4 * q, 0, 0] }; }

// ------------------------------------------------------------------ Sélectionneur
const appareil = (L: ListeO, sq: ActeurM["sq"], T: number, g: number): void => { const M = tr(sq.tete, [0, 0.42, 0.56]); bx(L, [0, 0, 0], [0.52, 0.36, 0.2], "#1E2028", "lisse", undefined, M, undefined, false); cy(L, [0, 0, 0.24], [0.28, 0.34, 0.28], "#2A2E38", "lisse", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.42], [0.2, 0.02, 0.2], "#7AA8D8", "lisse", [PI / 2, 0, 0], M, undefined, false); const f = eclair(T, g); bx(L, [0.1, 0.27, 0.04], [0.24, 0.16, 0.14], f > 0 ? "#FFFFFF" : "#C8CCD4", f > 0 ? "lum" : "lisse", undefined, M, 1 + 5 * f, false); };
/**
 * Flashs des photographes : UN SEUL à la fois, toutes les 0,72 s (1,4 par seconde : jamais plus de deux, sécurité des personnes photosensibles),
 * qui montent et retombent en douceur. `eclair` : 0..1 pour le photographe `g` ; `flashs` : instants entre `a` et `b` (les bruitages s'y calent).
 */
const PAS_FLASH = 0.72, QUI = [1, 3, 0, 2];
export const eclair = (T: number, g: number): number => { const i = Math.floor(T / PAS_FLASH), u = T - i * PAS_FLASH; return QUI[i % 4] !== g || u > 0.34 ? 0 : lisse(borne(u / 0.07)) * (1 - lisse(borne((u - 0.07) / 0.27))); };
export const flashs = (a: number, b: number): number[] => { const O: number[] = []; for (let i = Math.ceil(a / PAS_FLASH); i * PAS_FLASH < b; i++) O.push(i * PAS_FLASH); return O; };
export const RANGS: V3[] = [[-4.6, 0, 2.3], [-3.0, 0, 1.9], [-1.55, 0, 2.5], [1.75, 0, 2.3], [3.3, 0, 1.9], [4.9, 0, 2.4], [-3.7, 0, 4.0], [2.5, 0, 4.1], [4.1, 0, 4.3]];
const photographes = (T: number, n = 9): ActeurM[] => RANGS.slice(0, n).map((p, i) => tient(T, `ph${i}`, PHOTOGRAPHES[i % 5], F("normal", "plat", "ferme"), p, PI, { ech: 0.94 + 0.1 * alea(i * 3), figurant: true, g: i, y: i % 3 === 1 ? -0.3 : 0, tete: [0, 0.0, 0], bg: [-1.62, -0.24, -1.42], bd: [-1.62, -0.24, -1.42], plus: (L, sq, T2) => appareil(L, sq, T2, i) }));
export const VEST: V3 = [0, 0.24, -2.25];
function presse(d: Donnees, T: number, s: string): Jeu {
  const a = deb(d, s as "SEL-01"), P = VEST;
  if (s === "SEL-01") {
    const j = trajet([[-4.6, -2.9], [-1.0, -2.8], [P[0], P[2]]], a - 0.45, 2.6, { ryFin: 0 }), q = suit(j, T, E, () => 0.24, {}), z = coach(acteur("zz", q.p, q.ry, E, { ...q.pose, tete: [-0.55 * (1 - k01(T, j.t1 - 0.4, j.t1)), 0.02, 0], bd: [0.05, 0.03, -0.3], bg: [0.05, 0.03, -0.3] }, COACH, doux(T))); return { A: [z, ...photographes(T)], zz: z };
  }
  const m = (x: number): V3 => [P[0] + x, 1.82, PULTE[2] - 0.2];
  if (s === "SEL-03") { const z = coach(zz(T, COACH, F(cligne(T, 7) ? "ferme" : "normal", "doux", "sourire", [0.1, 0], [], 0), P, 0, { tete: [0.1 * Math.sin((T - a) * 1.4), -0.03, 0.02], mg: m(0.5), md: m(-0.5), fort: 0.2 })); return { A: [z, ...photographes(T, 6)], zz: z }; }
  // devant la scène, il présente un maillot bleu, sans rien dessus ; les flashs explosent
  const p: V3 = [2.0, 0, 0.0], u = k01(T, a + 0.02, a + 0.5), o = 0.05 * Math.sin(T * 5), y = mel(1.05, 1.98, u), z0 = p[2] + mel(0.8, 0.72, u), z = coach(zz(T, COACH, F(cligne(T, 7) ? "ferme" : u > 0.6 ? "joie" : "normal", "haut", "sourire", [0, 0], ["joues"]), p, 0, { tete: [-0.08 + 0.1 * Math.sin((T - a) * 1.6), -0.06, 0.03], mg: [p[0] + 0.5, y + o, z0], md: [p[0] - 0.5, y - o, z0], plus: (L) => maillotLeve(L, [p[0], y - 0.04, z0 + 0.1], T, o) }));
  return { A: [z, ...PH4.map((q, i) => tient(T, `ph${i}`, PHOTOGRAPHES[(i + 1) % 5], F("normal", "plat", "ferme"), q, vers(q, p), { ech: 0.98, figurant: true, g: i, y: i > 1 ? 0 : -0.35, tete: [0, 0, 0], bg: [-1.62, -0.24, -1.42], bd: [-1.62, -0.24, -1.42], plus: (L, sq, T2) => appareil(L, sq, T2, i) }))], zz: z };
}
export const PH4: V3[] = [[0.45, 0, 2.2], [3.85, 0, 1.9], [-1.5, 0, 2.6], [5.4, 0, 2.6]];
function maillotLeve(L: ListeO, p: V3, T: number, inc: number): void { const o = 0.05 * Math.sin(T * 7), M = tr(null, p, [o, 0, inc * 0.9], 1.08); bx(L, [0, -0.52, 0], [0.92, 1.12, 0.09], BLEU, "tissu", undefined, M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.56, -0.2, 0], [0.32, 0.42, 0.08], BLEU, "tissu", [0, 0, s * 0.35], M, undefined, false); bx(L, [s * 0.63, -0.39, 0], [0.32, 0.07, 0.09], "#D8323A", "tissu", [0, 0, s * 0.35], M, undefined, false); } bx(L, [0, 0.02, 0], [0.34, 0.07, 0.11], "#F6F4EE", "tissu", undefined, M, undefined, false); }

/** Les propositions : trois enveloppes repoussées main ouverte, la bleue gardée. Position au plateau (x, z). */
export const TAB: V3 = [0, 0, 1.75], HTAB = 1.2;
export const ENV = ["#C8323A", "#E8E0CC", "#3E8A5A", BLEU];
export function enveloppe(d: Donnees, T: number, i: number): { p: V3; ry: number } | null {
  const k = K(d), y = HTAB + 0.03, a = deb(d, "SEL-05"), C: V3 = [0, y, 1.55], D: V3[] = [[-2.6, y, 1.7], [2.6, y, 1.75], [-1.5, y, 3.6]], S: V3[] = [[-2.9, y, 2.1], [2.9, y, 2.15], [-0.2, y, 4.0]];
  if (i === 3) { const u = k01(T, k.bleue - 0.35, k.bleue + 0.12); return u <= 0 ? null : { p: m3([1.3, y, 3.9], [0, y, 1.6], u), ry: 0.5 * (1 - u) }; }
  const t0 = k.lettres[i], e = k01(T, i ? t0 - 0.4 : a - 0.3, t0 - 0.06), r = k01(T, t0 + 0.04, t0 + 0.36); return e <= 0 || r >= 1 ? null : { p: r > 0 ? m3(C, S[i], r) : m3(D[i], C, e), ry: [0.3, -0.3, 0.1][i] * (1 - e) + [0.5, -0.5, 0.2][i] * r };
}
function lettres(d: Donnees, T: number): Jeu {
  const k = K(d), y = HTAB + 0.15, n = k.lettres.findIndex((t) => T < t + 0.4), i = n < 0 ? 3 : n, q = i < 3 ? enveloppe(d, T, i) : null, main = i === 1 ? "g" : "d", t0 = i < 3 ? k.lettres[i] : 0, app = i < 3 ? k01(T, t0 - 0.14, t0 + 0.02) * (1 - k01(T, t0 + 0.26, t0 + 0.4)) : 0, fini = k01(T, k.bleue - 0.05, k.bleue + 0.3);
  const cx = q ? borne(q.p[0], -0.95, 0.95) : 0, cz = q ? Math.min(q.p[2], 1.86) - 0.16 : 1.4, RG: V3 = [0.62, y, 1.3], RD: V3 = [-0.62, y, 1.3], but: V3 = [cx, y + 0.02, cz];
  const z = coach(assisA(T, "zz", { ...COACH, acc: [], haut: "#3A4660", bas: "#2A3448" }, fini > 0.5 ? F(cligne(T, 4) ? "ferme" : "normal", "doux", "sourire", [0, -0.3], ["joues"]) : F("normal", "haut", "pince", [q ? borne(q.p[0] * 0.5, -0.6, 0.6) : 0, -0.5]), [0, 0, 0.58], 0, HB, { ech: E, torse: 0.08, tete: [fini > 0.5 ? 0 : (q ? borne(q.p[0] * 0.22, -0.4, 0.4) : 0) + 0.12 * Math.sin((T - t0) * 11) * app, 0.16, 0], mg: fini > 0 ? m3(RG, [0.26, y, 1.42], fini) : main === "g" ? m3(RG, but, app) : RG, md: fini > 0 ? m3(RD, [-0.26, y, 1.42], fini) : main === "d" ? m3(RD, but, app) : RD, plus: (L, sq) => { if (app > 0.4 && fini <= 0) mainOuverte(L, main === "g" ? sq.coudeG : sq.coudeD, COACH.peau); } }));
  return { A: [z], zz: z };
}

// ------------------------------------------------------------------ L'aube : l'homme et l'enfant
const COSTUME = COACH, PETIT = ZZ.enfant;
const XH = -0.62; // sa place sur le banc
export const CUP0: V3 = [0.42, HB + 0.01, 0.02];
const EA = 0.8;
export type Pose3 = { M: ReturnType<typeof tr>; p: V3 };
/** S'asseoir pieds plantés : debout devant le banc (k = 0) → assis (k = 1). */
function sassoit(T: number, x: number, k: number, face: Face, o: { torse?: number; tete?: [number, number, number?]; regard?: V3; mg?: V3; md?: V3; kg?: number; kd?: number; bg?: Pose["bg"]; bd?: Pose["bd"]; plus?: ActeurM["plus"]; touche?: string[] } = {}): ActeurM {
  const zp = 0.74, zs = 0.12, p = B(x, 0, mel(zp, zs, k)), hip = HB / E + 0.21 - 0.95, sit = assisA(T, "zz", COSTUME, face, p, RB, HB, { ech: E }), b = 0.5 * Math.sin(PI * k);
  let q: Pose = { ...debout(T, 2), y: mel(-0.012, hip, k), torse: 0.02 + b + (o.torse ?? 0) * k, tete: o.tete ?? [0, 0.04 - 0.3 * b, 0], bg: o.bg ?? (mixP(debout(T, 2), sit.pose, k).bg), bd: o.bd ?? (mixP(debout(T, 2), sit.pose, k).bd) };
  const sq = squelette(p, RB, q, E); q = { ...q, jg: jambeVers(sq, "g", B(x + 0.23, 0, zp + 0.02)), jd: jambeVers(sq, "d", B(x - 0.23, 0, zp + 0.02)), pg: 0, pd: 0 };
  if (o.regard) q.tete = regarde([p[0], (q.y ?? 0) * E, p[2]], RB, E, o.regard).map((v, i) => (i === 1 ? v - (q.torse ?? 0) * 0.8 : v)) as [number, number, number];
  const a = tient(T, "zz", COSTUME, face, p, RB, { ech: E }); void a;
  const m = (c: "g" | "d", v: V3 | undefined, kk = 1) => { if (v) q = { ...q, ...(c === "g" ? { bg: mixP(q, { ...q, bg: brasDe(p, q, "g", v) }, kk).bg } : { bd: mixP(q, { ...q, bd: brasDe(p, q, "d", v) }, kk).bd }) }; };
  m("g", o.mg, o.kg); m("d", o.md, o.kd);
  return coach(acteur("zz", p, RB, E, q, COSTUME, face, { posture: k > 0.9 ? "assis" : undefined, plus: o.plus, etat: { touche: o.touche } }));
}
const brasDe = (p: V3, q: Pose, c: "g" | "d", v: V3): Pose["bg"] => brasVers(squelette(p, RB, q, E), c, v).m;
/** L'enfant assis au bout du banc, jambes qui se balancent. */
const petitAssis = (T: number, x: number, face: Face, o: Parameters<typeof assisA>[7] = {}): ActeurM => assisA(T, "petit", PETIT, face, B(x, 0, 0.02), RB, HB, { ech: EK, ballant: Math.sin(T * 3.6), ...o });
const BAL = (L: ListeO, p: V3, rot: V3) => ballon(L, p, rot, RB2, "#E8DCC0", "#6A5038");
const SURC = (x: number, y: number, z: number, ry = 0, rx = 0): Pose3 => { const p = B(x, y, z); return { M: tr(null, p, [rx, RB + ry, 0]), p }; };
/** LA coupe en papier d'aluminium : posée sur le banc, prise, gardée. */
export function cupA(d: Donnees, T: number): Pose3 | null {
  const k = K(d), s = H.seg(d, T);
  if (s === "SEL-06") return SURC(...CUP0, 0.2);
  if (s === "GAM-01") { const u = k01(T, k.prend + 0.12, k.prend + 0.75); return SURC(mel(CUP0[0], XH + 0.02, u), mel(CUP0[1], 0.88, u) + 0.1 * Math.sin(PI * u), mel(CUP0[2], 0.72, u), 0.2 - 0.2 * u); }
  if (s === "GAM-02") return SURC(XH + 0.02, 0.88, 0.72);
  if (s === "GAM-03") return SURC(XH - 0.1, 0.86, 0.72);
  if (s === "QUE-01") return SURC(0.75, 0, 1.5, 0.3);
  if (s === "QUE-02") return T < k.q2 ? SURC(-1.75, 0, 2.75, 0.25) : T < k.q3 ? SURC(0.02, 0.74, 0.62, 0.1) : SURC(0.02, 0.74, 0.62, 0.1);
  return null;
}
const TXT = (v: V3, dx: number, dy: number, dz: number): V3 => [v[0] - dz, v[1] + dy, v[2] + dx]; // décalage dans le repère du banc
export const NC = 7;
export const CX = [-6.0, -4.7, -1.0, 0.35, 1.7, 3.0, 4.4], CZ = [7.6, 7.0, 7.3, 6.7, 7.2, 6.8, 7.5];
/** Bleu du maillot du copain `i` : 0 → 1. */
export const bleuDe = (d: Donnees, T: number, i: number): number => k01(T, K(d).choisit - 0.25 + i * 0.11, K(d).choisit - 0.1 + i * 0.11);
const HP2: V3 = [-1.35, 0, 2.7], KP: V3 = [2.55, 0, 2.3], RH = 0.62, RK = -1.22; // l'échange pied gauche → tête
const ET = 0.82;
function echange(d: Donnees, T: number): Jeu {
  const k = K(d), pk = B(...KP), ph = B(...HP2), ryk = RB + RK, ryh = RB + RH;
  const poseH = (t: number): Pose => { const ar = k01(t, k.front - 0.5, k.front - 0.14) * (1 - k01(t, k.front - 0.12, k.front)), co = k01(t, k.front - 0.12, k.front) * (1 - k01(t, k.front + 0.12, k.front + 0.5)); return plante(ph, ryh, E, { ...debout(t, 2), y: -0.03 - 0.1 * ar, torse: 0.02 - 0.2 * ar + 0.24 * co, tete: [0.12, -0.12 - 0.2 * ar + 0.16 * co, 0], bg: [-0.4 - 0.2 * co, 0.5, -0.9], bd: [-0.4 - 0.2 * co, 0.5, -0.9] }); };
  const sqF = squelette(ph, ryh, poseH(k.front), E), front = pt(sqF.tete, [0.1, 0.62, 0.4 + (R * RB2) / E]), kb0 = pointFrappe(pk, ryk, "g", EK), kb: V3 = [kb0[0], R * RB2, kb0[2]], fin2: V3 = loc(pk, ryk, [0.16, R * RB2, 0.5]);
  const contact = k01(T, k.pied2 - 0.4, k.pied2) , rf = fen(T, k.retour + 0.0, k.retour + 0.22, d.fin, d.fin + 1);
  let pose = frappe(T, k.pied2, pk, ryk, "g", 0.6, EK, plante(pk, ryk, EK, debout(T, 1))); void contact;
  const aRec = k01(T, k.retour - 0.35, k.retour - 0.02); if (T > k.front) { const b0 = plante(pk, ryk, EK, { ...debout(T, 1), y: -0.04, bg: [-0.3, 0.5, -0.6], bd: [-0.3, 0.5, -0.6] }), sq = squelette(pk, ryk, b0, EK); pose = { ...b0, jg: mixP({ ...b0 }, { ...b0, jg: jambeVers(sq, "g", [fin2[0], fin2[1] + R * RB2 + 0.02 + 0.14 * (1 - rf), fin2[2]]) }, aRec).jg, pg: -0.1 * aRec }; }
  const bl = T < k.pied2 ? kb : T < k.front ? vol(T, k.pied2, k.front, kb, front, 1.5).p : vol(T, k.front, k.retour, front, fin2, 0.55).p, regardB: V3 = bl, cam = B(0.4, 1.5, 8);
  const tK = regarde(pk, ryk, EK, m3(regardB, cam, 0.35)), kid = acteur("petit", pk, ryk, EK, { ...pose, tete: [borne(tK[0], -0.2, 1.1), borne(tK[1], -0.45, 0.4), 0] }, PETIT, T > k.front ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("grand", "haut", "sourire", [0, 0.3], ["joues"]), { ouv: 1 });
  const ph2 = poseH(T), h = coach(acteur("zz", ph, ryh, E, ph2, COSTUME, T > k.front - 0.1 && T < k.front + 0.08 ? F("ferme", "colere", "pince") : T > k.front ? F("joie", "haut", "sourire", [0.3, 0], ["joues"]) : F("normal", "haut", "sourire", [0.4, 0.5]), {}));
  const A = [h, kid]; for (let i = 0; i < 5; i++) { const x = [-2.95, -0.72, 0.46, 1.64, 2.85][i], y = T > k.retour - 0.1 || (T > k.front && i % 2 === 0); A.push(assisA(T, `co${i}`, copain(i + 1, 1), F(y ? "joie" : "grand", "haut", y ? "rire" : "sourire", [0, 0], ["joues"]), B(x, 0, 0.0), RB, HB, { ech: ECHC[i], figurant: true, g: i * 2, regard: bl, ouv: y ? 1 : 0, bg: y ? [-2.6 + 0.2 * Math.sin(T * 12 + i), 0.06, -0.2] : [-0.8, 0.05, -0.8], bd: y ? [-2.6 - 0.2 * Math.sin(T * 12 + i), 0.06, -0.2] : [-0.8, 0.05, -0.8] })); }
  return { A, b: bl, rot: [(T - k.pied2) * 5, 0.3, 0], e: RB2, vieux: true, zz: h, pt: kid, front: fen(T, m2(d) - 0.1, m2(d) + 0.3, k.front + 0.4, k.front + 0.9), pied: fen(T, k.pied2 - 0.32, k.pied2 - 0.05, k.pied2 + 0.6, k.pied2 + 1.0) };
}
const m2 = (d: Donnees): number => K(d).pied2 + 0.35;
/** Ballon qui roule vers nous et s'arrête devant l'objectif. */
export const ROUL0: V3 = [0.98, R * RB2, 3.12], ROUL1: V3 = [0.86, R * RB2, 6.35];
export function balleVers(d: Donnees, T: number): { b: V3; rot: V3 } { const k = K(d), u = borne((T - k.roule) / (k.arrive - k.roule)), q = 1 - (1 - u) ** 2, p = m3(ROUL0, ROUL1, q), l = q * Math.hypot(ROUL1[0] - ROUL0[0], ROUL1[2] - ROUL0[2]); return { b: B(...p), rot: [0, 0, l / (R * RB2)] }; }
function question(d: Donnees, T: number): Jeu {
  const k = K(d), cam = B(0.1, 0.75, 8.2);
  if (T < k.q2) { // tous les deux nous regardent
    const pk = B(0.82, 0, 2.62), ph = B(-0.55, 0, 2.5), q1 = T >= k.q1, t1 = k01(T, k.q1 + 0.7, k.q1 + 1.2) * (1 - k01(T, k.q1 + 2.5, k.q1 + 3)), pousse = fen(T, k.roule - 0.2, k.roule + 0.02, k.roule + 0.14, k.roule + 0.5), { b, rot } = balleVers(d, T);
    const b0 = plante(pk, RB, EK, { ...debout(T, 1), y: -0.02, torse: 0.02, tete: [0.02, 0.0, 0.02 + 0.2 * t1], bg: [mel(0.02, -0.6, t1), mel(0.08, 0.55, t1), mel(-0.05, -1.5, t1)], bd: [0, 0.08, -0.1] }), sq = squelette(pk, RB, b0, EK), avant = 1 - k01(T, k.roule - 0.25, k.roule - 0.05);
    const pied: V3 = pousse > 0 ? B(0.98, 0.1, 2.75 + 0.42 * pousse) : B(0.98, 2 * R * RB2 + 0.0, 3.08), jg = avant > 0 ? jambeVers(sq, "g", B(0.98, 2 * R * RB2, 3.06)) : pousse > 0.02 ? jambeVers(sq, "g", pied) : b0.jg, fd = k01(T, k.roule + 0.3, k.roule + 0.5);
    const kid = acteur("petit", pk, RB, EK, { ...b0, jg: avant > 0 && avant < 1 ? jambeVers(sq, "g", m3(B(0.98, 0.12, 2.7), B(0.98, 2 * R * RB2, 3.06), avant)) : jg, pg: avant > 0 ? -0.08 : b0.pg }, PETIT, F(cligne(T, 3) ? "ferme" : "normal", q1 ? "haut" : "doux", "sourire", [0, 0], ["joues"]), { etat: { touche: ["zz"] }, plus: (L, s2) => { if (t1 > 0.5) mainOuverte(L, s2.coudeG, PETIT.peau); } }); void fd;
    const h = coach(tient(T, "zz", COSTUME, F(cligne(T, 8) ? "ferme" : "normal", "doux", "sourire", [0, 0], []), ph, RB, { ech: E, y: -0.5, torse: 0.22, ecart: 0.3, regard: cam, mg: B(0.5, 1.33, 2.6), bd: [-0.75, 0.12, -0.9], md: B(-0.86, 0.94, 3.05), touche: ["petit"], posture: "genoux" })); return { A: [h, kid, ...toro(d, T, true)], b, rot, e: RB2, vieux: true, zz: h, pt: kid };
  }
  const ap = T < k.q2 + 0.05 || (T >= k.q3 && T < k.q3 + 0.05), u = T - k.q2, g3 = T >= k.q3, x0 = -0.64, x1 = 0.8;
  if (!g3) { // de nouveau sur le banc, l'un à côté de l'autre, le même geste
    const penche = (t: number) => k01(t, k.q2 + 0.15, k.q2 + 0.75) * (1 - k01(t, k.q2 + 1.95, k.q2 + 2.5)), pH = penche(T), pK = penche(T - 0.42), rg = k01(T, k.q2 + 2.3, k.q2 + 2.8), bras = k01(T, k.q2 + 2.75, k.q2 + 3.35), rt = Math.sin(T * 0.5) * 0.04; void u;
    const G = (x: number): V3 => B(x + 0.26, 0.98, 0.66), h = sassoit(T, x0, 1, F(cligne(T, 8) ? "ferme" : rg > 0.5 ? "joie" : "normal", "doux", "sourire", [0.5 * rg, -0.2 * rg], []), { torse: 0.3 * pH, tete: [mel(rt, 0.72, rg), mel(-0.06 - 0.24 * pH, 0.2, rg), 0], bg: undefined, mg: bras > 0 ? m3(G(x0), B(0.24, 1.3, -0.12), bras) : G(x0), md: B(x0 - 0.26, 0.98, 0.66), touche: ["petit"] });
    const kid = petitAssis(T, x1, F(cligne(T, 3) ? "ferme" : rg > 0.6 ? "joie" : "normal", "doux", "sourire", [-0.5 * rg, 0.3 * rg], ["joues"]), { torse: 0.3 * pK, tete: [mel(rt, -0.72, rg), mel(-0.06 - 0.22 * pK, -0.24, rg), 0], mg: B(x1 + 0.2, 0.84, 0.42), md: B(x1 - 0.2, 0.84, 0.42), touche: ["zz"], apparait: ap }); return { A: [{ ...h, etat: { ...h.etat, apparait: ap } }, kid], zz: h, pt: kid };
  }
  const r2 = k01(T, k.q3 + 1.9, k.q3 + 2.5) * (1 - k01(T, k.q3 + 3.4, k.q3 + 3.9)), h = sassoit(T, x0, 1, doux(T), { tete: [0.7 * r2, mel(-0.04, 0.2, r2), 0], mg: B(0.24, 1.3, -0.12), md: B(x0 - 0.26, 0.98, 0.66), touche: ["petit"] }), kid = petitAssis(T, x1, doux(T, 3), { tete: [-0.7 * r2, mel(-0.05, -0.24, r2), 0.1 * r2], mg: B(x1 + 0.2, 0.84, 0.42), md: B(x1 - 0.2, 0.84, 0.42), touche: ["zz"], apparait: ap });
  return { A: [{ ...h, etat: { ...h.etat, apparait: ap } }, kid, ...toro(d, T, false)], zz: h, pt: kid, plus: (L) => { const q = toroBalle(d, T); BAL(L, q.b, q.rot); } };
}
// les copains en bleu, qui se passent le ballon sur la pelouse
const TO: Array<[number, number]> = [[-6.4, 12.4], [-5.0, 16.8], [0.1, 17.6], [4.6, 16.6], [6.2, 12.4], [0.7, 10.6]], ORD = [0, 1, 2, 3, 4, 5], PER = 0.86;
const toroPt = (i: number): V3 => B(TO[i][0], 0, TO[i][1]);
const toroRy = (i: number): number => vers(toroPt(i), B(-0.2, 0, 14.2));
const toroBalle = (_d: Donnees, T: number): { b: V3; rot: V3; de: number; vers: number; t0: number } => { const n = Math.floor(T / PER), i = ORD[n % 6], j = ORD[(n + 1) % 6], t0 = n * PER, a = pointFrappe(toroPt(i), toroRy(i), "d", ECHC[i]), b = pointFrappe(toroPt(j), toroRy(j), "d", ECHC[j]); a[1] = b[1] = R * RB2; const v = vol(T, t0, t0 + PER * 0.86, a, b, 0.5); return { b: v.p, rot: v.rot, de: i, vers: j, t0 }; };
const toro = (d: Donnees, T: number, fige: boolean): ActeurM[] => TO.map((_, i) => { const p = toroPt(i), ry = toroRy(i), e = ECHC[i], n = Math.round(T / PER), t0 = n * PER, q = toroBalle(d, T), base = plante(p, ry, e, { ...debout(T, i), y: -0.04 }), po = ORD[((n % 6) + 6) % 6] === i ? frappe(T, t0, p, ry, "d", 0.6, e, base) : base, tete = regarde(p, ry, e, fige ? B(0.3, 1, 3) : q.b); return acteur(`co${i}`, p, ry, e, { ...po, tete }, copain(i + 1, 1), F("joie", "haut", "rire", [0, 0], ["joues"]), { figurant: true, ouv: 1 }); });
function aube(d: Donnees, T: number, s: string): Jeu {
  const k = K(d);
  if (s === "SEL-06") { // il arrive seul, s'assoit
    const a = deb(d, s), t1 = k.assis - 0.62, t2 = k.assis - 0.05, p0 = B(XH, 0, 0.74), marche = { tete: [-0.3, 0.02, 0] as [number, number, number] };
    if (T < t1) { const z = coach(va(T, "zz", COSTUME, calme(T, [0.2, 0]), [[B(0, 0, 2.2)[0], -5.4], [B(0, 0, 1.2)[0], XH - 1.6], [p0[0], p0[2]]], a - 0.75, 2.4, { ryFin: 0.0, arrivee: t1, haut: marche })); return { A: [z], zz: z }; }
    if (T < t2) { const v = pivote(T, t1, t2, p0, 0, RB, E, { ...debout(T, 2), y: -0.012, tete: [mel(-0.3, 0, k01(T, t1, t2)), 0.02, 0] }), z = coach(acteur("zz", p0, v.ry, E, v.pose, COSTUME, calme(T))); return { A: [z], zz: z }; }
    const q = k01(T, k.assis, k.assis + 0.62), z = sassoit(T, XH, q, F(cligne(T, 2) ? "ferme" : "normal", "doux", q > 0.9 ? "sourire" : "ferme", [0, 0.1]), { tete: q > 0.95 ? [0.02, -0.04, 0] : undefined }); return { A: [z], zz: z };
  }
  if (s === "GAM-01") { const c = cupA(d, T)!, r = k01(T, k.prend - 0.35, k.prend + 0.05), u = k01(T, k.prend + 0.3, k.prend + 0.75), z = sassoit(T, XH, 1, F("normal", "doux", u > 0.5 ? "sourire" : "ferme", [0.5 * (1 - u), -0.6], [], 1), { torse: 0.1, tete: [mel(0.75, 0.05, u), mel(0.42, 0.34, u), 0], mg: TXT(c.p, 0.2, 0.34, 0.02), kg: r, md: m3(B(XH - 0.26, 0.98, 0.62), TXT(c.p, -0.2, 0.34, 0.02), u) }); return { A: [z], zz: z }; }
  if (s === "GAM-02") {
    const c = cupA(d, T)!, r = k01(T, k.regard - 0.55, k.regard - 0.05), rk = k01(T, k.regard - 0.15, k.regard + 0.25), z = sassoit(T, XH, 1, F(cligne(T, 2) && r < 0.2 ? "ferme" : r > 0.6 ? "grand" : "normal", "doux", rk > 0.7 ? "sourire" : "ferme", [0.5 * r, -0.4 * (1 - r)], [], 1), { torse: 0.04, tete: [mel(0.05, 0.86, r), mel(0.32, 0.18, r), 0], mg: TXT(c.p, 0.2, 0.34, 0.02), md: TXT(c.p, -0.2, 0.34, 0.02) });
    const kid = petitAssis(T, 2.3, F(cligne(T, 3) ? "ferme" : "normal", "haut", "sourire", [-0.5 * rk, 0.2 * rk], ["joues"]), { tete: [mel(0.1, -0.84, rk), mel(-0.05, -0.16, rk), 0], mg: B(2.52, 0.76, 0.42), md: B(2.06, 0.76, 0.42) }); return { A: [z, kid], zz: z, pt: kid };
  }
  if (s === "GAM-03") { // les copains entrent, leurs maillots deviennent bleus l'un après l'autre
    const a = deb(d, s), l = k01(T, k.choisit - 0.7, k.choisit - 0.2), z = sassoit(T, XH, 1, doux(T), { torse: 0.02, tete: [0.12, -0.02, 0], md: TXT(cupA(d, T)!.p, -0.2, 0.34, 0.02), bg: [mel(-0.7, -1.5, l), mel(0.05, -0.25 + 0.65 * k01(T, k.choisit - 0.25, k.choisit + 0.6), l), mel(-0.9, -0.1, l)], plus: (L, sq) => { if (l > 0.4) mainOuverte(L, sq.coudeG, COSTUME.peau); } });
    const kid = petitAssis(T, 2.1, F("joie", "haut", "rire", [0, 0], ["joues"]), { tete: [-0.1, -0.04, 0], bg: [-2.4 + 0.25 * Math.sin(T * 9), 0.35, -0.2], mg: undefined, bd: [-0.8, 0.05, -0.8] }), A = [z, kid]; void a;
    for (let i = 0; i < NC; i++) { const x0 = CX[i] * 1.35 + (i - 3) * 0.35, arr = k.entre + 1.5 + 0.09 * ((i * 3) % 7), p1 = B(CX[i], 0, CZ[i]), p00 = B(x0, 0, CZ[i] + 12), b = bleuDe(d, T, i), st = copain(i, b), e = ECHC[i]; if (T < arr) A.push(va(T, `co${i}`, st, F("joie", "haut", "rire", [0, 0], ["joues"]), [[p00[0], p00[2]], [p1[0], p1[2]]], k.entre - 0.55, 6, { ech: e, ryFin: PI / 2, arrivee: arr, ouv: 1, amp: 1.2, g: i * 0.3 })); else A.push(b > 0.3 ? joie(T, `co${i}`, st, p1, PI / 2, e, i * 3 + 1, { h: 0.35 }) : tient(T, `co${i}`, st, F("joie", "haut", "sourire", [0, 0], ["joues"]), p1, PI / 2, { ech: e, g: i, fort: 0.5 })); }
    return { A, zz: z, pt: kid };
  }
  return s === "QUE-01" ? echange(d, T) : question(d, T);
}

// ------------------------------------------------------------------ Aiguillage
function calc(d: Donnees, T: number): Jeu {
  const s = H.seg(d, T);
  if (s.startsWith("ADI")) return adieux(d, T, s);
  if (s.startsWith("PEN")) return penalty(d, T, s);
  if (s.startsWith("ROU")) return rouge(d, T, s);
  if (s === "COU-01") return reprise(d, T);
  if (s === "COU-02") return canapeJeu(d, T);
  if (s === "COU-03") return { A: [] };
  if (s.startsWith("COU") || s.startsWith("LAC")) return cours(d, T, s);
  if (s.startsWith("ZER")) return zero(d, T, s);
  if (s.startsWith("REA")) return madrid(d, T, s);
  if (s === "SEL-02") return { A: [va(T, "passant", ELEVES[2], calme(T), [[-7, -1.9], [6, -1.9]], deb(d, s) - 1.4, 2.4, { figurant: true })] };
  if (s === "SEL-05") return lettres(d, T);
  if (s.startsWith("SEL") && s !== "SEL-06") return presse(d, T, s);
  return aube(d, T, s);
}
let der: { d: Donnees; T: number; j: Jeu } | null = null;
export function jeu(d: Donnees, T: number): Jeu { if (der && der.d === d && der.T === T) return der.j; const j = calc(d, T); der = { d, T, j }; return j; }
void fin; void lisse; void coupe; void tourne; void PUPITRE; void EA; void ET;
export { EC };
