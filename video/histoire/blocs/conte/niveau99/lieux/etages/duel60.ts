/**
 * NIVEAU 99 (version 2) — « ELLE M'A MIS PAR TERRE TROIS FOIS » : Nino (41) contre Madame Silence (60), la technique (docs/NIVEAU-99-COMBATS.md, partie 4, E). PUR.
 * `duel60(d, T)` rend les deux acteurs pendant le combat, ou null : alors le jeu habituel (jeu.ts) reprend. Ce qui se casse : `duel60-decor.ts` ; caméras : `duel60-plans.ts` ; sons : `duel60-sons.ts`.
 * LA RÈGLE : elle ne le regarde jamais, elle ne se sert que d'UNE main, et le téléphone ne bouge pas. Il entre par la gauche ; il finit deux fois à droite (la rampe, l'escalier), une fois à gauche (le sol).
 */
import type { ActeurM } from "../../../atelier/persos";
import { HANCHE, PI, alea, borne, fen, k01, mel, pt, type Pose, type V3 } from "../../../fleurs/poses";
import { brasVers, plante, respire, squelette, suit, trajet } from "../../../physique/mouvement";
import { Q as P, add, arrets, av, bouge, depuis, etire, joue, nor, sprint, sub, vole, type Air, type Arret, type Cle } from "../../combat";
import { ECH, F, FACE, perso, type Donnees, type Face } from "../../commun";
import { dit, v2 } from "../../temps";
import { K, deb } from "./coupe";
import { ESC, Z_P } from "./decor";

const E = ECH.nino, E6 = ECH.g60, EST = PI / 2, H = HANCHE * E;
/** Sa place à elle, au milieu du tapis rond : la même avant et après. */
export const P60: V3 = [0, 0, -1.2];

// ------------------------------------------------------------------ Les instants (secondes du film, accrochées au mot « 60 » : « Niveau 60. »)
const REF = 444.1344;
function instants(d: Donnees) {
  const a = K(d).q60, s = (x: number) => a + x - REF;
  return {
    a, deb: s(442.38), arrive: s(443.7), nomme: s(445.12), reprise: s(446.4),
    // 1 — « Il fonce, elle s'écarte d'un pas, l'accompagne de la paume : il traverse la rampe. »
    appel: s(446.98), part: s(447.12), p1: s(447.86), rampe: s(448.4), mur1: s(448.56), marche: s(449.0), bas1: s(449.95), manche: s(449.35),
    // 2 — « Il revient avec une rafale, elle pare tout d'une seule main. Une paume : il passe à travers l'escalier. »
    leve1: s(450.15), saut2: s(450.72), a0: s(451.12), a1: s(452.25), b0: s(452.4), b1: s(453.45), c0: s(453.58), c1: s(454.62), paume: s(455.02), boum: s(455.4), esc: s(455.72), mur2: s(455.88), sort2: s(456.75), sol2: s(457.35),
    // « Reste par terre, petit. — J'peux pas. J'ai promis. — Promis à qui ? » … rien
    reste: s(458.5), coudes: s(459.9), genou: s(460.75), debout: s(462.0), qui: s(462.6), rien: s(463.72), serre: s(464.6),
    // 3 — « Il charge un coup qui fend le mur, elle le retourne contre lui : il s'écrase, le palier entier s'affaisse. »
    fonce: s(465.72), p3: s(466.12), lacher: s(466.46), choc3: s(466.64), tombe: s(466.84), pose3: s(467.2), fin: s(468.84),
  };
}
export type Duel60 = ReturnType<typeof instants>;
const MEMO = new WeakMap<object, Duel60>();
export function D(d: Donnees): Duel60 { let k = MEMO.get(d); if (!k) MEMO.set(d, (k = instants(d))); return k; }
export const enDuel = (d: Donnees, T: number): boolean => v2(d) && T >= D(d).deb - 1e-3 && T < D(d).fin;
/** Les arrêts sur l'impact ; sa paume, elle, se pose dans un vrai silence : tout s'arrête avant que le choc parte. */
export const ARRETS = (d: Donnees): Arret[] => { const t = D(d); return [[t.nomme, 1.18, 0.12], [t.p1, 0.12, 0.16], [t.rampe, 0.05, 0.08], [t.paume, 0.36, 0.02], [t.p3, 0.1, 0.12], [t.choc3, 0.2, 0.2]]; };
export const U = (d: Donnees, T: number): number => arrets(T, ARRETS(d));
/** Deux images de silhouettes, aux deux plus gros chocs seulement. */
export const CHOCS = (d: Donnees): number[] => { const t = D(d); return [t.boum, t.choc3]; };
export function flash(d: Donnees, T: number): number { if (!v2(d)) return 0; for (const [i, x] of CHOCS(d).entries()) if (T > x - 0.001 && T < x + 0.066) return i + 1; return 0; }
/** L'état du palier : entier, rampe cassée, escalier troué, pendant qu'il s'affaisse, affaissé. */
export type Etage = "palier" | "palier-rampe" | "palier-troue" | "palier-tombe" | "palier-casse";
export function etage(d: Donnees, T: number): Etage { if (!v2(d)) return "palier"; const t = D(d), u = U(d, T); return u < t.rampe ? "palier" : u < t.esc ? "palier-rampe" : u < t.choc3 ? "palier-troue" : T < t.pose3 + 0.05 ? "palier-tombe" : "palier-casse"; }
/** De combien le sol est descendu (les murs, eux, ne bougent pas : c'est le palier qui tombe, et tout le monde avec). */
export const CHUTE = 0.5;
export const affaisse = (d: Donnees, T: number): number => { const t = D(d); return !v2(d) ? 0 : CHUTE * av(T, t.tombe, t.pose3, "part"); };

// ------------------------------------------------------------------ Les endroits
export const NA: V3 = [-5.3, 0, 1.7], C1: V3 = [-0.12, 1.2, -0.62], RAMPE: V3 = [7.35, 3.72, -3.65], MUR1: V3 = [8.05, 4.1, Z_P + 0.34], MARCHE: V3 = [7.3, ESC.h * 9 + 0.3, ESC.z], BAS1: V3 = [4.5, ESC.h * 4 + 0.26, ESC.z + 0.05];
export const TROU: V3 = [6.55, 1.3, -3.6], MUR2: V3 = [7.1, 1.35, Z_P + 0.4], N3: V3 = [4.75, 0, -2.35], IMPACT3: V3 = [-2.45, 0, 0.25];
export type Corps6 = { p?: V3; ry?: number; M?: ReturnType<typeof vole>["M"]; pose: Pose; face: Face; rx?: number; vent?: V3; charge?: number; ouv?: 0 | 1 | 2; etat?: ActeurM["etat"]; et?: [V3, number]; posture?: ActeurM["posture"] };

// ------------------------------------------------------------------ La rafale : chaque poing trouve la même main
export type Coup = { i: number; t: number; p: V3; s: 0 | 1 };
/** Ses trois places : à droite d'elle, devant, puis au-dessus. (bassin, regard) */
export const PLACES: Array<[V3, V3]> = [[[2.45, 1.02, -0.55], [-1, 0.12, -0.12]], [[1.05, 1.5, 0.85], [-0.42, 0.05, -0.9]], [[1.75, 2.55, 0.1], [-0.82, -0.28, -0.5]]];
const CIBLES: V3[] = [[1.72, 1.85, -0.62], [0.78, 2.15, 0.02], [1.22, 2.75, -0.42]];
const SERIES = (t: Duel60): Array<[number, number, number]> => [[t.a0, t.a1, 8.6], [t.b0, t.b1, 9.8], [t.c0, t.c1, 11.6]];
export function coups(d: Donnees, T: number): Coup[] { const R: Coup[] = []; SERIES(D(d)).forEach(([a, b, c], n) => { const m = Math.floor((Math.min(T, b) - a) * c + 1e-6); for (let i = 0; i <= m; i++) { const g = n * 40 + i, q = CIBLES[n]; R.push({ i: g, t: a + i / c, p: [q[0] + 0.34 * (alea(g * 3) - 0.5), q[1] + 0.62 * (alea(g * 7) - 0.5), q[2] + 0.4 * (alea(g * 5) - 0.5)], s: (i % 2) as 0 | 1 }); } }); return R; }
/** Où est sa main pendant la rafale : elle va d'un poing au suivant, et elle y est toujours avant lui. */
export function parade(d: Donnees, T: number): V3 { const C = coups(d, 1e9); let i = 0; while (i < C.length - 1 && T >= C[i].t + 0.02) i++; const b = C[i], a = C[Math.max(0, i - 1)], k = i === 0 ? 1 : av(T, a.t + 0.02, Math.min(b.t - 0.02, a.t + 0.085), "sec"); return [mel(a.p[0], b.p[0], k), mel(a.p[1], b.p[1], k), mel(a.p[2], b.p[2], k)]; }

// ------------------------------------------------------------------ Madame Silence
/** Très droite, une main dans le dos, l'autre posée devant elle. */
const DROITE = (T: number): Pose => respire(P({ bg: [-0.62, -0.3, -0.86], bd: [0.42, -0.34, -1.05], tete: [0, -0.06, 0], torse: -0.03 }), T, 1);
const POLIE = (T: number): Pose => respire(P({ bg: [-0.62, -0.3, -0.86], bd: [-0.62, -0.3, -0.86], tete: [0, -0.04, 0], torse: -0.02 }), T, 1);
const COTE: V3 = [0.12, 0, -2.0];
function silence(d: Donnees, T0: number): Corps6 {
  const t = D(d), T = U(d, T0), pas = av(T, t.p1 - 0.3, t.p1 - 0.05, "arrive") * (1 - k01(T, t.manche + 0.75, t.manche + 1.35)), p = add([mel(P60[0], COTE[0], pas), 0, mel(P60[2], COTE[2], pas)], [0, 0, -0.42 * av(T, t.p3 - 0.22, t.p3 - 0.03, "arrive") * (1 - k01(T, t.pose3 + 0.5, t.pose3 + 1.3))]);
  const nom = av(T0, t.nomme - 0.42, t.nomme, "arrive") * (1 - k01(T, t.part - 0.1, t.part + 0.35));
  let ry = mel(0.05, -0.62, nom), q = P({ ...DROITE(T) }), face: Face = FACE.loin, vent: V3 = [0.05, 0, 0.12], ouv: 0 | 1 | 2 = 0; const v = (x: number, D0 = 0.6): number => (T > x ? Math.exp(-(T - x) / D0) : 0);
  if (T < t.nomme - 0.45) q = POLIE(T);
  // le carton : elle ouvre une main vers lui, sans hâte ; l'autre reste dans son dos
  if (nom > 0) { q = { ...q, bg: [mel(-0.62, -1.5, nom), mel(-0.3, 0.02, nom), mel(-0.86, -0.12, nom)], torse: mel(-0.03, 0.05, nom), tete: [0.25 * nom, mel(-0.06, 0.04, nom), 0.05 * nom] }; vent = [0.9 * nom, 0.3 * nom, 0.8 * nom]; face = F("bas", "plat", "ferme", [-0.1, 0.1]); }
  if (T >= t.part + 0.35 && T < t.leve1) { // un pas de côté ; sa paume accompagne le dos qui passe, comme on ferme un tiroir ; puis elle lisse sa manche
    const g = fen(T, t.p1 - 0.12, t.p1, t.p1 + 0.16, t.p1 + 0.5); ry = 0.1 + 0.34 * g; q = { ...q, torse: 0.12 * g, tete: [-0.3 * g, -0.04, 0.04] }; if (g > 0) q = tend(p, ry, q, T < t.p1 + 0.02 ? DOS1 : add(DOS1, [0.55 * k01(T, t.p1, t.p1 + 0.16), 0.12, -0.06]), g);
    const m = fen(T, t.manche, t.manche + 0.3, t.manche + 0.72, t.manche + 1.05); q = { ...q, bg: m3(q.bg, [-0.95, -0.55, -1.3], m), bd: m3(q.bd, [-0.95, -0.62, -1.35 + 0.12 * Math.sin(T * 13)], m), tete: [mel(q.tete![0], 0.05, m), mel(q.tete![1], 0.3, m), 0] }; vent = [1.4 * v(t.p1, 0.35), 0.5 * v(t.p1, 0.35), -0.3 * v(t.p1)]; face = F("bas", "plat", "ferme");
  }
  if (T >= t.leve1 && T < t.reste - 0.6) {
    const r = T < t.paume - 0.2 ? av(T, t.a0 - 0.22, t.a0 - 0.02, "arrive") : 0, fin = T >= t.paume - 0.2, pa = av(T, t.paume - 0.2, t.paume, "part"), ret = 1 - k01(T, t.boum + 0.55, t.boum + 1.1);
    ry = 0.05; q = { ...DROITE(T), tete: [-0.2 * (1 - pa * ret), -0.05, 0.04] };
    if (!fin) q = tend(p, ry, q, parade(d, T0), r); else { ry = 0.05 + 0.28 * pa * ret; q = tend(p, ry, q, T < t.boum ? TORSE2 : add(TORSE2, [0.22, 0.02, -0.08]), pa * ret); } // elle ne regarde pas : sa main sait
    vent = T < t.paume - 0.2 ? [-0.25 * r, 0.12 * r, 0.1] : [-2.6 * v(t.boum, 0.4), 0.7 * v(t.boum, 0.4), -0.5 * v(t.boum)]; face = fin ? F("ferme", "plat", "ferme") : FACE.loin;
  }
  if (T >= t.reste - 0.6 && T < t.p3 - 0.35) { // elle lui parle sans tourner la tête ; « Promis à qui ? » : le menton, un peu
    const r = k01(T, t.reste - 0.5, t.reste + 0.1), w = k01(T, t.qui - 0.25, t.qui + 0.35) * (1 - k01(T, t.serre, t.serre + 0.5)); ry = 0.05 + 0.22 * w; q = { ...POLIE(T), tete: [mel(-0.05, 0.06, r) + 0.5 * w, 0.02 + 0.1 * w, 0.05 * w] };
    ouv = (dit(d, T0, 5, 68, 71) || dit(d, T0, 5, 76, 79)) as 0 | 1 | 2; face = w > 0.4 ? F("normal", "doux", "ferme", [0.45, 0.35]) : F("normal", "plat", "ferme"); const c = T > t.serre ? k01(T, t.serre, t.fonce) : 0; vent = [0.1 - 0.7 * c, 0.2 * c, 0.1];
  }
  if (T >= t.p3 - 0.35) { // elle se penche d'un doigt, lui prend le poignet, et tourne : le coup repart avec lui
    const s = av(T, t.p3 - 0.3, t.p3 - 0.02, "arrive"), to = av(T, t.p3 + 0.02, t.lacher + 0.08, "arrive"), ret = k01(T, t.pose3 + 0.5, t.pose3 + 1.3); ry = mel(mel(0.05 + 0.25 * s, -1.05, to), 0.02, ret);
    q = { ...DROITE(T), torse: mel(-0.12 * s + 0.24 * to, -0.03, ret), tete: [mel(-0.1 * s, 0, ret), -0.05, 0] }; q = tend(p, ry, q, T < t.lacher ? poignet(d, T) : add(POSE_MAIN, [0, 0, 0]), s * (1 - k01(T, t.pose3 + 0.4, t.pose3 + 1.0))); if (ret > 0.02) { const o = POLIE(T); q = { ...q, bg: m3(q.bg, o.bg as number[], ret), bd: m3(q.bd, o.bd as number[], ret) }; }
    vent = [2.2 * v(t.p3, 0.3) - 1.6 * v(t.choc3, 0.5), 0.6 * v(t.p3, 0.3) + 0.9 * v(t.choc3, 0.6), 0.5 * v(t.p3)]; face = T < t.pose3 ? F("ferme", "plat", "ferme") : FACE.loin;
  }
  const pl = plante(p, ry, E6, q, 0.17); return { p, ry, pose: { ...pl, bg: q.bg, bd: q.bd }, face, vent, ouv, etat: { glisse: true, touche: ["nino"] } };
}
const m3 = (a: readonly (number | undefined)[], b: readonly (number | undefined)[], k: number): [number, number, number] => [mel(a[0] ?? 0, b[0] ?? 0, k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
/** Sa main gauche (la seule) va sur un point du monde. */
function tend(p: V3, ry: number, q: Pose, c: V3, k: number): Pose { if (k < 0.01) return q; const pl = plante(p, ry, E6, q, 0.17), m = brasVers(squelette(p, ry, pl, E6), "g", c).m; return { ...q, bg: m3(q.bg, m as number[], k) }; }

// ------------------------------------------------------------------ Nino
const GARDE = (T: number): Pose => P({ y: -0.1 + 0.015 * Math.sin(T * 6), torse: 0.24, tete: [0, -0.3, 0], bg: [-0.95, 0.12, -1.75], bd: [-0.85, 0.12, -1.85] });
const APPEL = P({ y: -0.4, torse: 0.66, tete: [0, -0.66, 0], bg: [-0.9, 0.4, -1.1], bd: [1.05, 0.45, -1.35] });
const DROIT = P({ torse: 0.36, tete: [0, -0.3, 0], bg: [0.75, 0.4, -1.3], bd: [-1.7, 0.02, 0], jg: [0.65, 0.1, 0.6], jd: [-0.45, 0.12, 1.3] });
const BOXE = P({ torse: 0.28, tete: [0, -0.22, 0], bg: [-1.05, 0.25, -1.7], bd: [-1.05, 0.25, -1.7], jg: [-0.45, 0.12, 1.15], jd: [0.45, 0.12, 0.95] });
const BATTANT = (T: number): Pose => P({ torse: 0.3, tete: [0, -0.35, 0], bg: [-2.2 + 0.5 * Math.sin(T * 27), 0.45, -0.3], bd: [-2.0 + 0.5 * Math.sin(T * 23 + 1), 0.4, -0.3], jg: [0.4 + 0.4 * Math.sin(T * 25), 0.16, 0.5], jd: [0.2 - 0.4 * Math.sin(T * 25), 0.16, 0.7] });
const ETALE = P({ torse: -0.05, tete: [0.3, 0.05, 0], bg: [-2.4, 0.7, -0.5], bd: [-2.3, 0.75, -0.6], jg: [-0.2, 0.5, 0.6], jd: [-0.3, 0.45, 0.8] });
const BOULE = P({ torse: 0.75, tete: [0, 0.45, 0], bg: [-1.5, -0.1, -1.7], bd: [-1.5, -0.1, -1.7], jg: [-1.8, 0.1, 2.1], jd: [-1.8, 0.1, 2.1] });
const PLIE = P({ torse: 0.85, tete: [0, 0.4, 0], bg: [-1.65, 0.2, -0.1], bd: [-1.6, 0.25, -0.15], jg: [-1.3, 0.12, 0.25], jd: [-1.1, 0.16, 0.2] });
const VENTRE = P({ torse: 0, tete: [0.5, 0.1, 0], bg: [-2.5, 0.35, -0.5], bd: [-0.3, 0.5, -0.7], jg: [0.05, 0.14, 0.15], jd: [-0.3, 0.2, 0.8] });
const COUDES = P({ torse: -0.35, tete: [0.1, -0.35, 0], bg: [-1.35, 0.25, -1.35], bd: [-1.2, 0.25, -1.45], jg: [0.05, 0.16, 0.2], jd: [-0.7, 0.3, 1.3] });
const DOS = P({ torse: 0.05, tete: [0.2, 0.15, 0], bg: [-0.5, 1.25, -0.3], bd: [-0.6, 1.2, -0.4], jg: [-0.35, 0.35, 0.6], jd: [-0.2, 0.3, 0.3] });
const hF: V3 = nor(sub(RAMPE, C1)), fF: V3 = nor([0.35, -0.9, -0.2]);
/** Le poing de Nino passe ici ; elle lui prend le poignet là. */
const H3: V3 = nor([-0.35, 1, 0.05]), F3: V3 = nor([-1, -0.02, -0.16]), PASSE: V3 = [0.02, 2.72, -0.62], BASSIN3 = depuis(PASSE, H3, F3, DROIT, E, "mainD"), POSE_MAIN: V3 = [-1.35, 1.75, -0.35];
const CP: V3 = add(C1, [0, 0, 0]), HP: V3 = nor([0.75, 1, -0.1]), FP: V3 = nor([1, -0.25, -0.1]);
/** Son dos quand il passe devant elle ; son torse quand elle pose la paume. */
export const DOS1: V3 = add(CP, [0.06, 0.62, -0.26]);
const TP: V3 = [2.15, 0.98, -0.62];
export const TORSE2: V3 = [1.78, 1.46, -0.6];
/** Pendant qu'elle le retourne : le poignet suit un arc, de sa joue jusqu'au sol, de l'autre côté. */
function volte(d: Donnees, T: number): { M: ReturnType<typeof vole>["M"]; pose: Pose; p: V3 } {
  const t = D(d), G = DROIT, C: Air[] = [{ t: t.p3, p: BASSIN3, h: H3, f: F3, q: G }, { t: mel(t.p3, t.lacher, 0.45), p: [0.0, 3.55, 0.05], h: [-1, 0.15, 0.1], f: [0.05, -1, -0.1], q: { ...ETALE, bd: [-2.7, 0.1, -0.1] }, e: "part" }, { t: t.lacher, p: [-1.75, 2.75, 0.2], h: [-0.35, -1, 0.05], f: [0.95, -0.35, 0], q: { ...ETALE, bd: [-2.6, 0.2, -0.2] }, e: "lin" }, { t: t.choc3, p: [IMPACT3[0], 0.3, IMPACT3[2]], h: [-0.1, -0.06, 1], f: [0.05, 1, 0.05], q: DOS, e: "part" }, { t: t.choc3 + 0.3, p: [IMPACT3[0], 0.5, IMPACT3[2]], h: [-0.12, 0.05, 1], f: [0.05, 1, 0], q: { ...DOS, bg: [-1.6, 1.0, -0.4], bd: [-1.7, 1.0, -0.4], jg: [-1.2, 0.3, 0.6], jd: [-1.0, 0.3, 0.5] }, e: "arrive" }, { t: t.pose3 + 0.12, p: [IMPACT3[0], 0.2, IMPACT3[2]], h: [-0.12, 0, 1], f: [0.05, 1, 0], q: DOS, e: "part" }];
  return vole(T, C, E);
}
function poignet(d: Donnees, T: number): V3 { const t = D(d), s = volte(d, Math.max(T, t.p3)), q = squelette([0, 0, 0], 0, s.pose, E); return pt(s.M, pt(q.coudeD, [0, -0.28, 0])); }
/** Ses poings suivent la série : l'un frappe, l'autre revient. */
function rafale(d: Donnees, T: number, s: { M: ReturnType<typeof vole>["M"]; pose: Pose }): void {
  const I = s.M.clone().invert(); for (const q of coups(d, 1e9)) { const u = (T - q.t) * 10, w = u < -0.55 || u > 1 ? 0 : u < 0 ? (u + 0.55) / 0.55 : 1 - u; if (w <= 0.02) continue; const g = q.s ? "bg" : "bd", m = brasVers(squelette([0, 0, 0], 0, s.pose, E), q.s ? "g" : "d", pt(I, add(q.p, [0.1, 0, 0.06]))).m; s.pose = { ...s.pose, [g]: m3(s.pose[g] as number[], m as number[], w) }; }
}
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
function nino(d: Donnees, T0: number): Corps6 {
  const t = D(d), T = U(d, T0), crie = F("plisse", "colere", "force"), dur = F("normal", "colere", "force"), mal = F("ferme", "inquiet", "force"), Y: V3 = [0, 1, 0];
  if (T < t.appel) { // il entre, il la voit, il se met en garde
    const j = trajet([[-9.0, 3.4], [-7.0, 2.4], [NA[0], NA[2]]], t.deb - 0.6, 2.4, { arrivee: t.arrive, ryFin: vers(NA, P60) }), q = suit(j, T, E), g = k01(T, t.arrive + 0.05, t.arrive + 0.5); if (g < 0.01) return { p: q.p, ry: q.ry, pose: { ...q.pose, tete: [0, -0.12, 0] }, face: FACE.decide };
    const ry = vers(NA, P60), C: Cle[] = [{ t: t.arrive, p: NA, ry, q: P({ tete: [0, -0.12, 0] }), pieds: pieds(ry, 0.2) }, { t: t.arrive + 0.5, p: NA, ry, q: GARDE(T), pieds: pieds(ry, 0.42) }, { t: t.reprise, p: NA, ry, q: GARDE(T), pieds: pieds(ry, 0.42) }, { t: t.appel, p: NA, ry, q: APPEL, pieds: pieds(ry, 0.6), e: "arrive" }], s = joue(T, C, E); return { p: s.p, ry: s.ry, pose: s.pose, face: T > t.reprise ? crie : FACE.decide, etat: { glisse: true } };
  }
  if (T < t.p1) { // il fonce, le poing en arrière, et il saute
    const k = av(T, t.part, t.p1, "lin"), b = av(T, t.p1 - 0.22, t.p1, "part"), A = add(NA, Y, H - 0.2), p: V3 = [mel(A[0], CP[0], k), mel(mel(A[1], 0.62, Math.min(1, k * 4)), CP[1], b), mel(A[2], CP[2], k)], s = Math.hypot(CP[0] - A[0], CP[2] - A[2]) * k, c = sprint(s, E, { torse: 0.6 }), f: V3 = nor([CP[0] - A[0], 0, CP[2] - A[2]]), C: Air[] = [{ t: t.part, p, h: Y, f, q: T < t.part ? APPEL : c }, { t: t.p1 - 0.2, p, h: [0.2, 1, -0.05], f, q: c }, { t: t.p1, p, h: HP, f: FP, q: DROIT, e: "part" }], w = vole(T, C, E); return { M: w.M, pose: w.pose, face: crie, vent: [0, 0.3, -2.4], et: k > 0.25 ? [f, 1 + 0.4 * k] : undefined };
  }
  if (T < t.leve1) { // la paume : toute sa vitesse, et il ne décide plus d'où il va
    const roule = (x: number): V3 => [mel(MARCHE[0], BAS1[0], x), mel(MARCHE[1], BAS1[1], x), ESC.z + 0.05], C: Air[] = [{ t: t.p1, p: CP, h: HP, f: FP, q: DROIT }, { t: t.p1 + 0.14, p: add(CP, [0.75, 0.3, -0.3]), h: hF, f: fF, q: BATTANT(T), e: "part" }, { t: t.rampe, p: RAMPE, h: hF, f: fF, q: BATTANT(T), e: "lin", arc: [0, 0.3, 0] }, { t: t.mur1, p: MUR1, h: nor([0.35, 1, 0]), f: [0.15, 0, -1], q: ETALE, e: "lin" }, { t: t.mur1 + 0.2, p: add(MUR1, [0.02, -0.08, 0.02]), h: nor([0.3, 1, 0]), f: [0.15, 0, -1], q: ETALE }, { t: t.marche, p: MARCHE, h: nor([0.9, 0.25, 0.1]), f: nor([-0.2, 0.9, -0.3]), q: BOULE, e: "part" },
      { t: mel(t.marche, t.bas1, 0.22), p: add(roule(0.22), [0, 0.3, 0]), h: nor([-0.2, 1, 0]), f: [-1, -0.1, 0], q: BOULE, e: "lin" }, { t: mel(t.marche, t.bas1, 0.42), p: roule(0.42), h: nor([-1, -0.1, 0]), f: nor([0, -1, 0.05]), q: BOULE, e: "lin" }, { t: mel(t.marche, t.bas1, 0.6), p: add(roule(0.62), [0, 0.22, 0]), h: nor([0.1, -1, 0]), f: [1, 0.1, 0], q: BOULE, e: "lin" }, { t: mel(t.marche, t.bas1, 0.78), p: roule(0.82), h: [1, 0.1, 0], f: nor([0, 1, 0]), q: BOULE, e: "lin" }, { t: t.bas1, p: BAS1, h: nor([0.45, 0.9, 0.05]), f: nor([-0.9, 0.3, 0.2]), q: P({ torse: 0.3, tete: [0.1, 0.1, 0], bg: [0.3, 0.5, -0.4], bd: [0.3, 0.5, -0.4], jg: [-1.45, 0.2, 0.7], jd: [-1.35, 0.2, 0.9] }), e: "arrive" }];
    const s = vole(T, C, E), z = T - t.bas1; return { M: s.M, pose: z > 0 ? { ...s.pose, tete: [0.35 * Math.sin(z * 14) * Math.exp(-z / 0.2), 0.1, 0] } : s.pose, face: T < t.rampe ? FACE.etonne : T < t.bas1 ? mal : F("plisse", "inquiet", "pince"), vent: T < t.mur1 ? [0, 0.4, -2.6] : [0, 0.6, 0.2], et: T > t.p1 + 0.12 && T < t.mur1 ? [sub(RAMPE, CP), 1.45] : undefined };
  }
  if (T < t.boum) { // il se relève dans les marches, il saute, il frappe de partout
    const X: V3 = add(BAS1, [-0.1, 0.12, 0.05]), pl = (n: number): Pick<Air, "p" | "h" | "f"> => ({ p: PLACES[n][0], h: nor([PLACES[n][1][0] * 0.25, 1, PLACES[n][1][2] * 0.25]), f: nor(PLACES[n][1]) }), vib = (n: number): V3 => add(PLACES[n][0], [-0.1, 0.12, -0.05]), fg = nor([-1, 0, 0.55]), C: Air[] = [{ t: t.leve1, p: BAS1, h: nor([0.45, 0.9, 0.05]), f: nor([-0.9, 0.3, 0.2]), q: P({ torse: 0.3, bg: [0.3, 0.5, -0.4], bd: [0.3, 0.5, -0.4], jg: [-1.45, 0.2, 0.7], jd: [-1.35, 0.2, 0.9] }) }, { t: t.saut2 - 0.14, p: X, h: nor([-0.35, 1, 0.2]), f: fg, q: { ...APPEL, y: 0, jg: [-1.5, 0.2, 2.0], jd: [-0.7, 0.2, 1.9] }, e: "arrive" }, { t: t.saut2, p: X, h: nor([-0.45, 1, 0.25]), f: fg, q: { ...APPEL, y: 0, jg: [-1.5, 0.2, 2.1], jd: [-0.7, 0.2, 2.0] } },
      { t: t.a0 - 0.06, ...pl(0), q: BOXE, e: "lin", arc: [0, 0.75, 0] }, { t: t.a1, ...pl(0), p: vib(0), q: BOXE }, { t: t.b0 - 0.05, ...pl(1), q: BOXE, e: "lin" }, { t: t.b1, ...pl(1), p: vib(1), q: BOXE }, { t: t.c0 - 0.05, ...pl(2), q: BOXE, e: "lin" }, { t: t.c1, ...pl(2), p: vib(2), q: BOXE }, { t: t.paume - 0.18, p: add(TP, [0.35, 0.35, 0.1]), h: nor([0.15, 1, 0]), f: nor([-1, 0.05, 0]), q: { ...DROIT, bd: [0.9, 0.5, -1.5], bg: [-1.1, 0.3, -1.2] }, e: "arrive" }, { t: t.paume, p: TP, h: nor([-0.1, 1, 0]), f: nor([-1, 0, 0]), q: { ...DROIT, torse: 0.18, bd: [-1.2, 0.35, -1.0], bg: [-1.0, 0.55, -1.0] }, e: "part" }];
    const s = vole(T, C, E); rafale(d, T, s); return { M: s.M, pose: s.pose, face: T < t.saut2 - 0.2 ? F("plisse", "inquiet", "pince") : T >= t.paume ? FACE.etonne : T > t.c0 ? crie : dur, vent: T > t.saut2 && T < t.a0 ? [0, 0.3, -2.2] : T < t.paume ? [0.3 * Math.sin(T * 30), 0.25, -0.5] : [0, 0, 0], et: T > t.saut2 && T < t.a0 - 0.04 ? [sub(PLACES[0][0], X), 1.5] : undefined };
  }
  if (T < t.coudes) { // à travers l'escalier ; puis il ressort du trou, sur le ventre
    const h2 = nor([0.42, 0.9, -0.12]), f2 = nor([-0.9, 0.42, 0.42]), hV = nor([-0.93, 0.02, 0.36]), fV = nor([0.02, -1, 0]), L3: V3 = add(N3, [0, 0.2, 0]), C: Air[] = [{ t: t.boum, p: TP, h: nor([-0.1, 1, 0]), f: [-1, 0, 0], q: PLIE }, { t: t.esc, p: TROU, h: h2, f: f2, q: PLIE, e: "lin", arc: [0, 0.15, 0] }, { t: t.mur2, p: MUR2, h: h2, f: f2, q: ETALE, e: "lin" }, { t: t.sort2 - 0.25, p: add(MUR2, [-0.1, -0.35, 0.1]), h: h2, f: nor([-0.6, 0.3, 0.8]), q: ETALE }, { t: t.sort2, p: [6.1, 0.95, -4.1], h: nor([-0.7, 0.7, 0.4]), f: nor([-0.55, -0.6, 0.6]), q: VENTRE, e: "part" }, { t: t.sol2, p: L3, h: hV, f: fV, q: VENTRE, e: "part" }, { t: t.sol2 + 0.12, p: add(L3, [-0.06, 0.07, 0.02]), h: hV, f: fV, q: VENTRE, e: "arrive" }, { t: t.sol2 + 0.26, p: add(L3, [-0.1, 0, 0.04]), h: hV, f: fV, q: VENTRE, e: "part" }, { t: t.coudes, p: add(L3, [-0.1, 0, 0.04]), h: hV, f: fV, q: VENTRE }];
    const s = vole(T, C, E), b = k01(T, t.reste + 0.6, t.coudes); return { M: s.M, pose: { ...s.pose, tete: b > 0 ? [mel(0.5, 0.15, b), mel(0.1, -0.2, b), 0] : s.pose.tete }, face: T < t.mur2 ? FACE.peur : b > 0.3 ? F("plisse", "inquiet", "pince") : mal, vent: T < t.mur2 ? [0, 0.3, 2.6] : [0, 0.05, 0], et: T < t.esc ? [sub(TROU, TP), 1.6] : undefined, posture: "allonge" as ActeurM["posture"] };
  }
  const ryN = vers(N3, P60);
  if (T < t.fonce) { // il se relève en tremblant ; il ouvre la bouche, et rien ne vient ; alors il serre le poing
    const tr0 = 0.03 * Math.sin(T * 41) * (1 - k01(T, t.rien, t.serre)), g = GENOU, C: Cle[] = [{ t: t.coudes, p: N3, ry: ryN, q: { ...g, torse: 1.15, tete: [0.1, -0.5, 0], bg: [-1.45, 0.2, -0.35], bd: [-1.4, 0.2, -0.4] } }, { t: t.genou - 0.1, p: N3, ry: ryN, q: { ...g, torse: 0.75, tete: [0, -0.35, 0], bg: [-1.1, 0.25, -0.5], bd: [-1.0, 0.25, -0.5] }, e: "doux" }, { t: t.genou + 0.35, p: N3, ry: ryN, q: UNGENOU }, { t: t.debout - 0.55, p: N3, ry: ryN, q: { ...UNGENOU, torse: 0.62 } }, { t: t.debout, p: N3, ry: ryN, q: P({ y: -0.13, torse: 0.42, tete: [0, -0.3, 0], bg: [-0.2, 0.25, -0.2], bd: [-0.25, 0.2, -0.25] }), pieds: pieds(ryN, 0.3, N3) }, { t: t.rien, p: N3, ry: ryN, q: P({ y: -0.06, torse: 0.18, tete: [0, -0.2, 0], bg: [0.0, 0.2, -0.25], bd: [0.0, 0.2, -0.25] }), pieds: pieds(ryN, 0.3, N3) }, { t: t.serre, p: N3, ry: ryN, q: P({ y: -0.05, torse: 0.12, tete: [0, 0.18, 0.04], bg: [0.05, 0.16, -0.25], bd: [0.05, 0.16, -0.3] }), pieds: pieds(ryN, 0.3, N3) }, { t: t.serre + 0.5, p: N3, ry: ryN - 0.35, q: { ...APPEL, bd: [1.2, 0.5, -1.75] }, pieds: pieds(ryN, 0.72, N3), e: "arrive" }, { t: t.fonce, p: N3, ry: ryN - 0.4, q: { ...APPEL, y: -0.46, torse: 0.72, bd: [1.35, 0.55, -1.85] }, pieds: pieds(ryN, 0.72, N3) }], s = joue(T, C, E);
    const o = fen(T0, t.rien + 0.12, t.rien + 0.34, t.rien + 0.72, t.rien + 0.9), parle = dit(d, T0, 5, 72, 75) as 0 | 1 | 2, ch = k01(T, t.serre + 0.1, t.fonce); return { p: s.p, ry: s.ry, pose: { ...s.pose, torse: (s.pose.torse ?? 0) + tr0, tete: [(s.pose.tete?.[0] ?? 0) + 0.6 * tr0, s.pose.tete?.[1] ?? 0, s.pose.tete?.[2] ?? 0] }, ouv: T < t.rien ? parle : 0, face: T < t.debout ? F("plisse", "inquiet", "pince") : T < t.rien ? F("normal", "inquiet", "ferme") : T < t.serre ? F("normal", "haut", o > 0.4 ? "o" : "ferme", [-0.2, 0]) : crie, charge: ch, vent: [0, 0.9 * ch, 0.6 * ch], posture: T < t.genou + 0.3 ? "genoux" : "debout", etat: { glisse: true, saisit: ["sol"] } };
  }
  if (T < t.p3) { const k = av(T, t.fonce, t.p3, "part"), b = av(T, t.p3 - 0.2, t.p3, "part"), A = add(N3, Y, H - 0.24), p: V3 = [mel(A[0], BASSIN3[0], k), mel(A[1], BASSIN3[1], b), mel(A[2], BASSIN3[2], k)], f = nor([BASSIN3[0] - A[0], 0, BASSIN3[2] - A[2]]), c = sprint(6 * k, E, { torse: 0.6 }), C: Air[] = [{ t: t.fonce, p, h: Y, f, q: { ...APPEL, y: 0, jg: [-1.3, 0.2, 1.7], jd: [0.4, 0.2, 1.5] } }, { t: t.fonce + 0.14, p, h: [-0.15, 1, 0], f, q: { ...c, bd: [1.35, 0.55, -1.85] } }, { t: t.p3 - 0.12, p, h: [-0.25, 1, 0], f, q: { ...c, bd: [1.35, 0.55, -1.85] } }, { t: t.p3, p, h: H3, f: F3, q: DROIT, e: "part" }], w = vole(T, C, E); return { M: w.M, pose: w.pose, face: crie, charge: 1, vent: [0, 0.4, -2.8], et: k > 0.15 ? [f, 1.45] : undefined }; }
  const s = volte(d, T), z = T - t.pose3; return { M: s.M, pose: z > 0 ? { ...s.pose, torse: 0.04 * Math.sin(z * 3.2), tete: [0.35, 0.12, 0] } : s.pose, face: T < t.choc3 ? FACE.etonne : T < t.pose3 ? F("grand", "inquiet", "o") : mal, charge: 1 - k01(T, t.p3, t.lacher), vent: T < t.choc3 ? [0, 0.4, 2.2] : [0, 0.05, 0], et: T > t.p3 + 0.03 && T < t.choc3 ? [T < t.lacher ? [-1, 0.2, 0] : [-0.3, -1, 0], 1.25] : undefined, posture: "allonge" as ActeurM["posture"] };
}
const GENOU = P({ y: 0.63 - 0.95, jg: [-0.04, 0.1, 1.56], jd: [-0.04, 0.1, 1.56], pg: 1.35, pd: 1.35 }), UNGENOU = P({ y: -0.42, torse: 0.5, tete: [0, -0.35, 0], bg: [-0.9, 0.2, -0.9], bd: [-0.35, 0.3, -0.5], jg: [-1.42, 0.08, 1.45], jd: [0.18, 0.1, 1.42], pd: 1.1 });
/** Deux pieds plantés, l'un devant l'autre. */
function pieds(ry: number, e: number, p: V3 = NA): { g: V3; d: V3; td?: number } { const f: V3 = [Math.sin(ry), 0, Math.cos(ry)], x: V3 = [Math.cos(ry), 0, -Math.sin(ry)]; return { g: add(add(p, f, 0.62 * e), x, 0.17), d: add(add(p, f, -0.62 * e), x, -0.17), td: e > 0.5 ? 0.6 : 0 }; }

// ------------------------------------------------------------------ Les deux acteurs
function acteurDe(nom: "nino" | "g60", c: Corps6): ActeurM {
  let a = perso(nom, c.M ? [0, 0, 0] : c.p!, c.M ? 0 : c.ry!, c.pose, c.face, { n: nom === "nino" ? 41 : 60, ouv: c.ouv ?? 0, posture: c.posture, etat: c.etat, habit: { vent: c.vent ?? [0.05, 0, 0.15], charge: c.charge ?? 0, sol: c.M ? -400 : 0 } });
  if (c.M) a = bouge(a, c.M); if (c.et) a = etire(a, c.et[0], c.et[1]); return a;
}
export const ninoD = (d: Donnees, T: number): ActeurM => acteurDe("nino", nino(d, T));
export const silenceD = (d: Donnees, T: number): ActeurM => acteurDe("g60", silence(d, T));
export function duel60(d: Donnees, T: number): { nino: ActeurM; g60: ActeurM } | null { return enDuel(d, T) ? { nino: ninoD(d, T), g60: silenceD(d, T) } : null; }
void EST; void borne;
// ------------------------------------------------------------------ Après : « Il rampe, et il décroche. »
/** De la dernière image du combat jusqu'à « tout le temps » : à plat ventre dans la poussière, un coude, l'autre coude, puis un genou, la main levée vers le téléphone. */
export function rampe60(d: Donnees, T: number): ActeurM | null {
  const t = D(d), k = K(d), a = k.sonne - 0.06, z = deb(d, "SOI-7"); if (!v2(d) || T < t.fin || T >= z) return null;
  const A: V3 = [-3.35, 0.2, 1.75], B: V3 = [-2.35, 0.2, 0.3], h = nor([1.0, 0.1, -1.45]), f: V3 = [0.03, -1, -0.06], g = a + 1.32, ry = Math.atan2(1.0, -1.0), L = (x: number): V3 => [mel(A[0], B[0], x), 0.2, mel(A[2], B[2], x)];
  const G = P({ torse: -0.4, tete: [-0.1, -0.35, 0], bg: [-2.5, 0.2, -0.45], bd: [-1.0, 0.35, -1.6], jg: [0.05, 0.14, 0.2], jd: [-0.9, 0.4, 1.5] }), H = P({ torse: -0.4, tete: [-0.1, -0.35, 0], bg: [-1.0, 0.35, -1.6], bd: [-2.5, 0.2, -0.45], jg: [-0.9, 0.4, 1.5], jd: [0.05, 0.14, 0.2] });
  if (T < g) { // il relève la tête, puis il tire sur ses coudes
    const w = vole(T, [{ t: t.fin, p: L(0), h, f, q: { ...VENTRE, tete: [0.2, 0.1, 0] } }, { t: t.fin + 0.9, p: L(0), h, f, q: COUDES }, { t: a - 0.5, p: L(0.05), h, f, q: G }, { t: a + 0.02, p: L(0.3), h, f, q: H }, { t: a + 0.48, p: L(0.55), h, f, q: G }, { t: a + 0.92, p: L(0.82), h, f, q: H }, { t: g, p: L(1), h, f, q: G }], E);
    return acteurDe("nino", { M: w.M, pose: w.pose, face: F("plisse", "inquiet", "pince"), vent: [0, 0.05, 0], posture: "allonge" as ActeurM["posture"], etat: { glisse: true, saisit: ["sol"] } });
  }
  const p: V3 = [-2.2, 0, 0.1], q = joue(T, [{ t: g, p, ry, q: { ...GENOU, torse: 0.95, tete: [0, -0.5, 0], bg: [-1.5, 0.2, -0.3], bd: [-1.35, 0.2, -0.4] } }, { t: g + 0.45, p, ry, q: { ...UNGENOU, torse: 0.3 } }, { t: z - 0.15, p, ry, q: { ...UNGENOU, torse: 0.18, tete: [0, -0.3, 0], bd: [-1.75, 0.05, -0.25] } }], E);
  return acteurDe("nino", { p: q.p, ry: q.ry, pose: q.pose, face: F("grand", "inquiet", "o"), vent: [0, 0.05, 0], posture: "genoux", etat: { glisse: true, saisit: ["sol"] } });
}

