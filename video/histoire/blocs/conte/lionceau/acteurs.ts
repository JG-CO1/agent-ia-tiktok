/** « Petit rugissement ? » (humour-lionceau) — qui est là, plan par plan. */
import { F, acteur, type ActeurM, type Face } from "../atelier/persos";
import { debout, type Pose } from "../fleurs/poses";
import { assisSur, mixP, plante, respire, saisir, squelette, suit, trajet, type Trajet } from "../physique/mouvement";
import { ARB, ARMO, BOITE, BOUL, CHAUVE, E, EF, EG, EL, FQ, G0, GD, GQ, GR, LD, LM, MINI1, MONS, PEIGNE, PH, PI, RYFQ, RYGD, RYGQ, RYLD, alea, borne, cri, k01, lisse, mel, parle, planDe, pt, souffle, tr, type Donnees, type Evts, type M4, type PlanM, type V3 } from "./histoire";
import { CRIN, S_BOUL, S_CHAUVE, S_FACT, S_LEO, S_MAIT, S_MONS, S_PHOTO, TIMIDE, banane, casqueVelo, decoiffe, echV, elan, factPlus, gaston, leoPlus, meche, moustacheArriere, nu, rafale, raie, sourcilsArriere, type Lion, type OG, type Sq } from "./persos";
import { RANGS } from "./lieux";
import { bx, nuance, pq, sp } from "./outils";
import { texTel } from "./toile";

export const sta = (T: number, p: V3, ry: number, ech: number, h: Partial<Pose> = {}, g = 0): Pose => plante(p, ry, ech, { ...respire(debout(T, g), T, g), ...h });
type C = { d: Donnees; T: number; e: Evts; p: PlanM };
const DOUX: Face = F("grand", "inquiet", "sourire", [0, 0], ["joues"]), PEUR: Face = F("grand", "inquiet", "force");
/** Où est la tête du bébé lion (repère du monde). */
export function lionP(p: V3, ry: number, ech = EG, h = 1.7): V3 { return pt(tr(null, p, [0, ry, 0], ech), [0.86, 0.95 + h, 0.05]); }

// ------------------------------------------------------------------ Les passants, figés, décoiffés pour toujours
export const GENS: Array<{ i: number; p: V3; ry: number; h?: Partial<Pose> }> = [
  { i: 2, p: [-1.75, 0, -5.0], ry: 0.35, h: { bg: [-1.1, 0.3, -1.2], jg: [-0.3, 0, 0.2], jd: [0.3, 0, 0.2] } }, { i: 7, p: [1.7, 0, -4.8], ry: -0.4, h: { bd: [-1.9, 0.4, -0.9] } }, { i: 11, p: [0.15, 0, -6.6], ry: 0.15 }, { i: 16, p: [2.7, 0, -7.6], ry: -0.3, h: { bg: [-0.9, 0.2, -1.4], bd: [-0.9, 0.2, -1.4] } },
  { i: 21, p: [-2.6, 0, -7.8], ry: 0.4 }, { i: 24, p: [-1.0, 0, -9.0], ry: 0.2, h: { bg: [-2.6, 0.3, -0.3] } }, { i: 5, p: [1.2, 0, -9.6], ry: -0.2 },
];
const gens = (T: number, o: { dy?: number; regard?: boolean } = {}): ActeurM[] => GENS.map(({ i, p, ry, h }) => { const e = echV(i); return decoiffe(`v${i}`, i, p, ry, e, plante(p, ry, e, { ...debout(3.3 * i, i), ...h, tete: [o.regard ? -0.5 * Math.sign(ry) * 0.6 : 0, 0, 0] }), F("grand", i % 2 ? "haut" : "inquiet", i % 3 ? "o" : "force"), { figurant: true, dir: [(p[0] < 0 ? -1 : 1) * 0.82, 0.42, -0.42], long: 1.15 }); });

// ------------------------------------------------------------------ Les bottes de Gaston (sons calés dessus)
export const JB = (e: Evts): Trajet => trajet([[-0.35, -2.2], [0.1, 2.6]], e.c("bottes") - 0.35, 1.25, { ry0: 0.08 });
export const JV = (e: Evts): Trajet => trajet([[0.75, -10.4], [0.7, -8.75]], e.c("vide") + 0.2, 1.15, { ry0: 0 });
export const JM = (e: Evts): Trajet => trajet([[1.0, -5.2], [0.95, -4.05]], e.c("monsieur") + 0.75, 1.1, { ry0: 0 });
export const JA = (e: Evts): Trajet => trajet([[1.35, 2.35], [0.25, 2.05]], e.c("arret") + 0.08, 1.1, { ry0: -1.3, ryFin: -1.45 });
const memoPas = new Map<string, number[]>();
/** Instants où une botte touche le sol. */
export function pas(j: Trajet): number[] {
  const cle = `${j.t0}|${j.pts.join()}`; let r = memoPas.get(cle); if (r) return r; r = []; const y = (T: number) => { const m = suit(j, T, EG, undefined, { amp: 0.5 }), s = squelette(m.p, m.ry, m.pose, EG); return [s.piedG.elements[13], s.piedD.elements[13]]; }, bas = 0.135 * EG + 0.03, haut = [false, false];
  for (let T = j.t0 - 0.05; T < j.t1 + 0.35; T += 1 / 60) y(T).forEach((h, k) => { if (h > bas + 0.02) haut[k] = true; else if (haut[k] && h < bas) { haut[k] = false; if (!r!.length || T - r![r!.length - 1] > 0.12) r!.push(T); } });
  memoPas.set(cle, r); return r;
}
const marcheur = (j: Trajet, T: number, l: Lion): ActeurM => { const m = suit(j, T, EG, undefined, { amp: 0.4 }); return gaston(m.p, m.ry, { ...m.pose, ...TIMIDE }, DOUX, { lion: { blase: 0.7, ...l } }, { etat: { glisse: false } }); };

// ------------------------------------------------------------------ Les scènes
function seuil({ T, e, p, d }: C): ActeurM[] {
  const u = p === "disnon" ? pose(T, e.c("disnon"), 0.7) : 0, w = Math.sin(T * 2.2), h: Partial<Pose> = { ...TIMIDE, torse: 0.02 + 0.16 * u, roulis: 0.035 * w * (1 - u), tete: [0.1 * Math.sin(T * 1.1), -0.02 + 0.06 * u, 0.08 * w + 0.16 * u] };
  if (p === "gens") return gens(T);
  return [gaston(G0, 0.06, sta(T, G0, 0.06, EG, h), p === "disnon" ? F("grand", "inquiet", T > e.c("disnon") + 0.55 ? "o" : "sourire", [0, 0], ["joues"]) : F("grand", "inquiet", "sourire", [0.25 * Math.sin(T * 1.3), 0], ["joues"]), { lion: { blase: 0.75 * (1 - u), oreilles: p === "disnon" ? k01(T, e.c("disnon") + 0.1, e.c("disnon") + 0.4) : 0, tete: [0, p === "epaule" ? mel(0.5, -0.05, pose(T, e.c("epaule"), 0.5)) : 0.2 * w, 0.05 * w], yeux: Math.abs(T - 2.0) < 0.07 ? 0 : 1 } }), ...gens(T)];
  void d;
}
const pose = (T: number, t0: number, s: number): number => 1 - (1 - borne((T - t0) / s)) ** 3;
function dialogue({ T, e, p, d }: C): ActeurM[] {
  const air = souffle(T, e.insp1, 0.86, e.cri1), k = cri(T, e.cri1, 1.18), ap = T > e.cri1 + 1.4, toux = T > e.gorge - 0.12 && T < e.gorge + 0.5, q = p === "question" ? pose(T, e.c("question"), 0.5) : 1;
  const hg: Partial<Pose> = toux ? { ...TIMIDE, bd: [-1.55, -0.15, -1.75], tete: [0, 0.08, 0.05], torse: 0.05 } : T > e.insp1 - 0.02 && !ap ? elan(air, k, T) : { ...TIMIDE, torse: 0.06 * q, roulis: 0.03 * Math.sin(T * 2), tete: [0, 0.02, 0.17 * q] };
  const fg: Face = toux ? F("ferme", "doux", "pince") : air > 0.3 && k < 0.1 ? F("ferme", "inquiet", "o") : ap ? F("grand", "inquiet", "doux", [0, 0], ["joues"]) : DOUX;
  const sg = sta(T, GQ, RYGQ, EG, hg), G = gaston(GQ, RYGQ, sg, fg, { cri: k, air, lion: { oreilles: k01(T, e.sig1, e.sig1 + 0.24) * (1 - k01(T, e.cri1 + 1.75, e.cri1 + 2.05)), blase: 0.55, yeux: T > e.sig1 + 0.24 && T < e.cri1 + 1.6 ? 0 : 1, tete: [0, 0.12, 0.05 * Math.sin(T * 2)] } }, { ouv: parle(d, T, "gaston") });
  // le facteur : souriant, pouce levé, puis plaqué par le cri ; il reste debout
  const u = T - e.cri1, souf = u > 0 ? 1 - 0.55 * k01(T, e.cri1 + 1.2, e.cri1 + 1.7) : 0, vas = k01(T, e.c("signal") - 0.75, e.c("signal") - 0.5), st = u > 0.02 ? nu(S_FACT) : S_FACT;
  const hf: Partial<Pose> = u > 0 ? { torse: -0.34 * souf + 0.02 * Math.sin(T * 60) * k, tete: [0, -0.1 * souf, 0.03 * Math.sin(T * 50) * k], bg: [0.75 * souf, 0.7 * souf + 0.1, -0.3], bd: [0.75 * souf, 0.7 * souf + 0.1, -0.3] } : { torse: 0.02, tete: [0, 0, p === "facteur" ? 0.1 * Math.sin(T * 5) : 0], bg: mixP(debout(T), { ...debout(T), bg: [-0.5, 0.1, -0.7] }, 1).bg, bd: [mel(-0.4, -1.35, vas), mel(0.1, 0.12, vas), mel(-0.6, -1.0, vas)] };
  const ff: Face = u > 0 ? F(k > 0.3 ? "ferme" : "grand", "haut", k > 0.3 ? "force" : "o") : T > e.sig1 + 0.35 ? F("grand", "haut", "sourire", [-0.3, 0.1]) : F(p === "facteur" ? "joie" : "normal", "doux", "rire");
  if (p === "signal" || p === "question") return [G];
  return [G, acteur("facteur", FQ, RYFQ, EF, sta(T, FQ, RYFQ, EF, hf), st, ff, { ouv: parle(d, T, "facteur"), plus: (L, sq, t) => { factPlus(L, sq as Sq, 0); if (u > 0.02) rafale(L, sq as Sq, S_FACT, borne(u / 0.12), t, { dir: [0, 0.16, -1], long: 1.35, vent: 0.4 + 1.6 * k }); } })];
}
function defile({ T, e, p }: C): ActeurM[] {
  if (p === "boulanger") return [acteur("boulanger", BOUL, -PI / 2 + 0.5, 1, sta(T, BOUL, -PI / 2 + 0.5, 1, { tete: [0.35 * Math.sin((T - e.c("boulanger")) * 2.4), 0, 0], bg: [-1.0, 0.1, -1.2], bd: [-1.0, 0.1, -1.2] }), nu(S_BOUL), F("grand", "haut", "pince"), { plus: (L, sq, t) => { rafale(L, sq as Sq, S_BOUL, 0.7, t, { long: 0.7 }); moustacheArriere(L, sq.tete, S_BOUL.poil, t); const a = pt(sq.coudeG, [0, -0.5, 0.05]), b = pt(sq.coudeD, [0, -0.5, 0.05]); for (const [q, s] of [[a, -1], [b, 1]] as Array<[V3, number]>) { let o: V3 = [q[0], q[1] - 0.45, q[2]]; for (let i = 0; i < 7; i++) { const v = i / 6, n: V3 = [q[0] + 0.95 * v * v, q[1] - 0.45 + 1.15 * v - 0.12 * v * v, q[2] + s * 0.02]; if (i) meche(L, null, o, n, 0.17, 0.15, i % 2 ? "#D8944A" : "#E8B066"); o = n; } } } })];
  if (p === "chauve") return [acteur("chauve", CHAUVE, -0.75, 1, sta(T, CHAUVE, -0.75, 1, { tete: [0.3 * lisse(borne((T - e.c("chauve")) / 0.6)) - 0.15, 0, 0], bg: [-0.2, 0.3, -1.6], bd: [-0.2, 0.3, -1.6] }), S_CHAUVE, { ...F("normal", "plat", "pince", [0, 0]), sourcils: "haut" }, { plus: (L, sq, t) => sourcilsArriere(L, sq.tete, S_CHAUVE.poil, t) })];
  // le peigne : la mèche descend… et repart d'un coup
  const v = k01(T, e.peigne, e.boing - 0.04), u = T - e.boing, a = u < 0 ? 1.25 * lisse(v) : 1.25 * Math.exp(-u * 4.5) * Math.cos(u * 26), dir: V3 = [0, 0.16 + 0.95 * Math.sin(a), -Math.cos(a)], ry = 1.05, h: Partial<Pose> = { torse: u > 0 ? -0.1 * Math.exp(-u * 4) : 0.03, tete: [0, 0.05, 0] };
  let ps = sta(T, PEIGNE, ry, EF, h); const sq = squelette(PEIGNE, ry, ps, EF), but = pt(sq.tete, [-0.5, 1.02 + 0.5 * Math.sin(a), 0.12 - 0.75 * Math.cos(a) * (u < 0 ? 1 : 0.6)]); ps = saisir(PEIGNE, ry, EF, ps, { d: but }, u < 0 ? k01(T, e.c("peigne"), e.peigne) : 1 - k01(T, e.boing + 0.25, e.boing + 0.7));
  return [acteur("facteur", PEIGNE, ry, EF, ps, nu(S_FACT), u < 0 ? F("normal", "plat", "pince", [0, -0.5]) : F("bas", "triste", "triste"), { plus: (L, q, t) => { factPlus(L, q as Sq, 0); rafale(L, q as Sq, S_FACT, 1, t, { dir, long: 1.35 }); const m = tr(q.coudeD, [-0.05, -0.72, 0.12], [0.3, 0, 0], 1.7); bx(L, [0, 0, 0.1], [0.08, 0.1, 0.62], "#2E3A4A", "lisse", undefined, m, undefined, false); for (let i = 0; i < 9; i++) bx(L, [0, -0.1, -0.14 + 0.06 * i], [0.05, 0.14, 0.025], "#2E3A4A", "lisse", undefined, m, undefined, false); } })];
}
const FUITE: Array<{ i: number; a: [number, number]; b: [number, number]; dt: number; v: number }> = [{ i: 7, a: [-0.9, 0.6], b: [-1.3, 16], dt: 0, v: 6.4 }, { i: 2, a: [0.9, 1.6], b: [1.5, 16], dt: 0.05, v: 6.0 }, { i: 16, a: [0.0, -1.6], b: [0.1, 16], dt: 0.1, v: 6.8 }, { i: 11, a: [-1.9, -3.4], b: [-0.7, 16], dt: 0.02, v: 6.6 }, { i: 21, a: [1.8, -4.0], b: [0.8, 16], dt: 0.0, v: 7.0 }, { i: 24, a: [-0.4, -6.4], b: [-1.6, 16], dt: 0.05, v: 7.2 }];
function cachette({ T, e, p }: C): ActeurM[] {
  if (p === "bottes") return [marcheur(JB(e), T, {}), ];
  if (p === "course") return FUITE.map((q) => { const ech = echV(q.i), m = suit(trajet([q.a, q.b], e.c("course") - 0.25 + q.dt, q.v, { ry0: 0 }), T, ech, undefined, { amp: 1.6 }); return decoiffe(`v${q.i}`, q.i, m.p, m.ry, ech, q.i === 16 ? { ...m.pose, bg: [-2.9, 0.4, -0.2], bd: [-2.9, 0.4, -0.2] } : m.pose, F("grand", "inquiet", "force"), { figurant: true, ouv: 2 }); });
  const A: ActeurM[] = [], tel = p === "tel", vib = tel && ((T - e.vibre) % 1.05 + 1.05) % 1.05 < 0.88 && (((T - e.vibre) % 0.52) + 0.52) % 0.52 < 0.36 && T > e.vibre ? 1 : 0, tr_ = 0.012 * vib * Math.sin(T * 190);
  if (p === "vide") A.push(marcheur(JV(e), T, {})); if (p === "monsieur") A.push(marcheur(JM(e), T, {}));
  if (p === "arret") A.push(marcheur(JA(e), T, {}));
  const reveil = tel ? k01(T, e.vibre + 0.05, e.vibre + 0.2) : p === "arret" ? 1 : 0, P: V3 = [MONS[0] + tr_, 0, MONS[2]], cache: Partial<Pose> = { torse: 0, tete: tel ? [0, mel(-0.05, 0.34, reveil), 0] : [0, -0.05, 0], bg: tel ? [-1.15, -0.05, -1.35] : [0.05, -0.02, -0.02], bd: tel ? [-0.25, -0.02, -0.5] : [0.05, -0.02, -0.02] };
  A.push(acteur("monsieur", P, 0, 1, sta(p === "monsieur" ? T : T, P, 0, 1, cache), S_MONS, reveil > 0.5 ? F("grand", "haut", "pince", tel ? [0, 0.6] : [0.6, 0]) : F("ferme", "inquiet", "pince"), { plus: (L, sq) => {
    for (const s of [-1, 1]) sp(L, [s * 0.09, 0.24, 0.42], [0.24, 0.1, 0.08], S_MONS.poil, "mat", [0, 0, -s * 0.25], sq.tete); sp(L, [0, 0.36, 0.12], [1.15, 0.86, 0.86], S_MONS.haut, "tissu", undefined, sq.torse);
    if (tel || p === "arret") { const M = tr(sq.coudeG, [-0.04, -0.52, 0.16], [-1.35, 0, 0]); bx(L, [0, 0, 0], [0.34, 0.62, 0.05], "#1E2230", "lisse", undefined, M, undefined, false); if (T > e.vibre || p === "arret") pq(L, [0, 0, 0.03], [0.3, 0.56], texTel(), { M, brut: 1.25 }); }
  } }));
  return A;
}
function cri2({ T, e, p }: C): ActeurM[] {
  if (p === "tourne") { const u = lisse(k01(T, e.c("tourne") + 0.55, e.c("tourne") + 1.35)); return [acteur("monsieur", MONS, 0, 1, sta(T, MONS, 0, 1, { tete: [mel(0, 0.75, u), 0, 0], bg: [-0.9, -0.1, -1.5], bd: [0.05, 0, 0] }), S_MONS, F("grand", "haut", u > 0.6 ? "force" : "pince", [mel(0, 0.7, borne(u * 1.6)), 0]), { plus: (L, sq) => { for (const s of [-1, 1]) sp(L, [s * 0.09, 0.24, 0.42], [0.24, 0.1, 0.08], S_MONS.poil, "mat", [0, 0, -s * 0.25], sq.tete); sp(L, [0, 0.36, 0.12], [1.15, 0.86, 0.86], S_MONS.haut, "tissu", undefined, sq.torse); } })]; }
  const u = T - e.vol; if (u < 0 || u > 1.6) return [];
  const P: V3 = [-2.7, 1.35 + 0.3 * Math.sin(u * 3), 11.6 - 8.2 * u], w = Math.sin(T * 17);
  return [acteur("monsieur", P, 0, 1, { ...debout(T), bg: [0.35 + 0.35 * w, 0.9, -0.3], bd: [-0.9 - 0.35 * w, 0.9, -0.3], jg: [-0.35 + 0.2 * w, 0.2, 0.3], jd: [-0.35 - 0.2 * w, 0.2, 0.3], tete: [1.3, 0, 0] }, { ...nu(S_MONS), pied: "#4A2E22" }, F("grand", "haut", "force"), { rx: -1.25, ouv: 2, etat: { enLair: true }, plus: (L, sq, t) => { rafale(L, sq as Sq, S_MONS, 1, t, { dir: [0, 1, -0.2], long: 0.7 }); for (const s of [-1, 1]) meche(L, sq.tete, [s * 0.04, 0.27, 0.45], [s * 0.42, 0.36, 0.42], 0.08, 0.11, S_MONS.poil); sp(L, [0, 0.36, 0.12], [1.15, 0.86, 0.86], S_MONS.haut, "tissu", undefined, sq.torse); } })];
}
// ------------------------------------------------------------------ Léo, la nuit
const leoTete = { ...nu(S_LEO) };
const leoN = (p: V3, ry: number, ps: Pose, f: Face, c: { casque?: number; brille?: number; ouv?: 0 | 1 | 2; id?: string; fig?: boolean; regle?: boolean } = {}): ActeurM => acteur(c.id ?? "leo", p, ry, EL, ps, leoTete, f, { ouv: c.ouv, figurant: c.fig, plus: (L, sq) => { leoPlus(L, sq as Sq); if ((c.casque ?? 0) > 0.98) casqueVelo(L, sq.tete); else { raie(L, sq as Sq, S_LEO.poil, c.brille); if (c.casque !== undefined) casqueVelo(L, tr(sq.tete, [0, 1.25 * (1 - c.casque), 0])); } if (c.regle) { const M = tr(sq.tete, [-0.19, 1.04, 0.1]); bx(L, [0, 0, 0.1], [0.12, 0.03, 1.1], "#FFD84A", "lisse", undefined, M, undefined, false); for (let i = 0; i < 9; i++) bx(L, [0.03, 0.018, -0.36 + 0.12 * i], [0.05, 0.005, 0.014], "#6A4A12", "mat", undefined, M, undefined, false); } } });
function chambre({ T, e, p }: C): ActeurM[] {
  if (p === "armoire") { const u = T - e.c("armoire"), P: V3 = [ARMO.x, 0.14, -1.2], f = k01(T, e.ferme - 0.1, e.ferme + 0.7), g = u < 0.3 ? Math.sin(u * 20) * 0.5 : 0; return [leoN(P, 0, sta(T, P, 0, EL, { tete: [g, 0, 0], bg: [-1.35 + 0.3 * f, mel(0.75, 0.05, f), -0.25 - 0.8 * f], bd: [-1.35 + 0.3 * f, mel(0.75, 0.05, f), -0.25 - 0.8 * f] }), F("grand", "inquiet", "pince", [Math.sign(g) * 0.5, 0]), { casque: 1 })]; }
  if (p === "miroir") { const v = Math.sin((T - e.c("miroir")) * 4.4), w = 0.5 + 0.5 * v, h: Partial<Pose> = { torse: 0.05, tete: [0.08 * v, 0.03, 0.05 * v], bg: [-0.2, 0.05, -0.3] }, but = (ry: number, P: V3, c: "g" | "d"): Pose => { const ps = sta(T, P, ry, EL, h), sq = squelette(P, ry, ps, EL), s = c === "g" ? 1 : -1; return saisir(P, ry, EL, ps, { [c]: pt(sq.tete, [s * 0.42, 0.98, 0.3 - 0.5 * w]) }); }, R: V3 = [LM[0], 0, -4 - LM[2]]; return [leoN(LM, PI, but(PI, LM, "d"), F("normal", "doux", "doux")), leoN(R, 0, but(0, R, "g"), F("normal", "doux", "doux", [0, -0.2]), { id: "reflet", fig: true })]; }
  if (p === "raie") { const u = k01(T, e.c("raie") + 0.1, e.c("raie") + 0.5); return [leoN(LM, PI, sta(T, LM, PI, EL, { tete: [0.1 * Math.sin(T * 1.6), 0.18, 0.03], bg: [-1.2 * u, 0.1, -1.4], bd: [-0.2, 0.05, -0.3] }), F(T > e.c("raie") + 0.55 ? "joie" : "normal", "haut", "sourire", [0, -0.5]), { brille: Math.max(0, Math.sin(PI * borne((T - e.c("raie") - 0.6) / 0.7))), regle: T < e.c("raie") + 0.6 })]; }
  const k = lisse(k01(T, e.casque - 0.3, e.casque)), r = k01(T, e.casque + 0.25, e.casque + 0.5), a = mel(-2.75, -2.2, k), tap = Math.exp(-Math.max(0, T - e.casque) * 9) * (T > e.casque ? 1 : 0); return [leoN(LM, PI, { ...sta(T, LM, PI, EL, { torse: 0, tete: [0, 0.1 * tap, 0], bg: [mel(a, -0.1, r), mel(0.42, 0.08, r), mel(-0.5, -0.1, r)], bd: [mel(a, -0.1, r), mel(0.42, 0.08, r), mel(-0.5, -0.1, r)] }) }, T > e.casque ? F("normal", "plat", "pince") : F("normal", "inquiet", "pince", [0, -0.4]), { casque: k })];
}
function armoire({ T, e, p, d }: C): ActeurM[] {
  const vu = T > e.ecarte, air = souffle(T, e.insp3, 2.1, e.miaou), mi = T > e.miaou && T < e.miaou + 0.45, tris = p === "larme" ? lisse(k01(T, e.c("larme") + 0.05, e.c("larme") + 0.5)) : p === "bon" ? 1 - k01(T, e.c("bon") + 1.0, e.c("bon") + 1.4) : 0, sig = ["inspire", "miaou"].includes(p) ? k01(T, e.sig3, e.sig3 + 0.3) * (p === "miaou" ? 1 - k01(T, e.miaou + 0.5, e.miaou + 0.8) : 1) : 0;
  const hl: Partial<Pose> = p === "non" ? { tete: [0.42 * Math.sin((T - e.c("non")) * 11) * k01(T, e.c("non"), e.c("non") + 0.15), 0, 0], torse: 0.04 } : p === "dedans" ? { tete: [vu ? -0.75 * lisse(k01(T, e.ecarte + 0.35, e.ecarte + 0.7)) : 0, 0, 0] } : p === "bon" ? { tete: [mel(-0.85, 0, k01(T, e.c("bon") + 0.05, e.c("bon") + 0.5)), 0.05, 0.08] } : p === "inspire" ? { tete: [-0.85, -0.04, 0], torse: 0.1 * air, roulis: -0.16 * air } : { tete: [p === "cesttout" ? mel(-0.8, 0.05, k01(T, e.c("cesttout") + 0.55, e.c("cesttout") + 0.8)) : -0.8, 0, 0] };
  const fl: Face = p === "dedans" ? (vu ? F("grand", "haut", "pince", [-0.5, 0]) : F("ferme", "doux", "sourire")) : p === "non" ? F("normal", "plat", "o") : p === "larme" ? F("normal", "triste", "triste", [-0.6, 0]) : p === "bon" ? F(T > e.c("bon") + 0.7 ? "grand" : "bas", "triste", "doux", [T > e.c("bon") + 0.7 ? 0.3 : -0.5, 0]) : p === "cesttout" ? F("normal", T > e.c("cesttout") + 0.4 ? "plat" : "haut", "pince", [T > e.c("cesttout") + 0.6 ? 0 : -0.5, 0]) : F("grand", "inquiet", "pince", [-0.6, 0]);
  const bras = p === "non" ? { bg: [-1.5 + 0.0, 0.1, -1.2] as [number, number, number], bd: [-0.5, 0.05, -0.6] as [number, number, number] } : { bg: [-0.55, 0.05, -0.5] as [number, number, number], bd: [-0.55, 0.05, -0.5] as [number, number, number] };
  const ps = { ...assisSur(T, BOITE, EL, 0, bras), ...hl }, A = [leoN(LD, RYLD, ps, fl, { casque: 1, ouv: parle(d, T, "leo") })]; if (p === "non") A[0].pose.bg[1] = 0.1 + 0.35 * Math.sin((T - e.c("non")) * 11);
  if (vu) {
    const cal = p === "miaou" ? lisse(k01(T, e.miaou + 0.12, e.miaou + 0.85)) : 0, bz = mel(-1.2, -1.35, cal); // il se calme : la tête penche peu à peu
    const h: Partial<Pose> = p === "miaou" || p === "inspire" ? { ...elan(air, 0, T), torse: -0.2 * air + 0.08 * cal, tete: [0.1 * cal, -0.24 * air + 0.04 * cal, 0.14 * cal], bg: [mel(-0.62, 0.1, air), mel(-0.2, 0.3, air), bz], bd: [mel(-0.62, 0.1, air), mel(-0.2, 0.3, air), bz] } : { ...TIMIDE, torse: 0.08 + 0.12 * tris, tete: [0.1 * (1 - tris), 0.04 + 0.2 * tris, 0.14 * (1 - tris)] };
    const fg: Face = mi ? F("grand", "inquiet", "o") : air > 0.15 ? F("ferme", "inquiet", "o") : tris > 0.4 ? F("grand", "triste", "triste", [0, 0.4]) : p === "miaou" || p === "cesttout" ? F("joie", "inquiet", "sourire", [0, 0], ["joues"]) : DOUX;
    A.push(gaston(GD, RYGD, sta(T, GD, RYGD, EG, h), fg, { air: 1.35 * air, larme: p === "larme" ? borne((T - e.larme) / 0.6) + borne((T - e.larme - 0.95) / 0.7) : 0, lion: { oreilles: sig, triste: tris, blase: tris > 0.2 ? 0 : 0.5 * (1 - borne(sig * 1.4)), yeux: sig > 0.8 ? 0 : 1, tete: [0, -0.1, 0] } }, { ouv: mi ? 1 : parle(d, T, "gaston") }));
  }
  return A;
}
// ------------------------------------------------------------------ La photo de classe : trente élèves et la maîtresse
const COTE: V3 = [1, 0.1, -0.06];
export const PLACE = (r: number, c: number): V3 => [(c - (RANGS.c - 1) / 2) * RANGS.dx + (r % 2 ? 0.16 : -0.16) + 0.1, r * RANGS.dy, -r * RANGS.dz + (c % 2 ? -0.18 : 0.18)]; // en quinconce : les bras voisins ne se rentrent pas dedans
function photo({ T, e }: C): ActeurM[] {
  const A: ActeurM[] = [], fl = Math.abs(T - e.flash - 0.05) < 0.08;
  for (let r = 0; r < RANGS.n; r++) for (let c = 0; c < RANGS.c; c++) {
    const P = PLACE(r, c), i = r * RANGS.c + c, leo = r === 0 && c === 2, ech = leo ? EL * 0.92 : 0.62 + 0.09 * alea(i * 3), f = fl ? F("ferme", "doux", "rire") : F(i % 4 === 1 ? "joie" : "normal", i % 3 ? "doux" : "haut", i % 5 === 2 ? "sourire" : "rire"), h: Partial<Pose> = { tete: [0.06 * Math.sin(T + i), 0, 0.08 * (alea(i) - 0.5)] };
    if (leo) A.push(acteur("leo", P, 0, ech, sta(T, P, 0, ech, { ...h, bg: [-0.1, 0.1, -0.15], bd: [-0.1, 0.1, -0.15] }), leoTete, fl ? F("ferme", "doux", "rire") : F("joie", "haut", "rire"), { plus: (L, sq, t) => { leoPlus(L, sq as Sq); rafale(L, sq as Sq, S_LEO, 1, t, { dir: COTE, long: 1.15, vent: 0.5 }); } }));
    else A.push(decoiffe(`e${i}`, i + 40, P, 0, ech, sta(T, P, 0, ech, h, i), f, { figurant: true, dir: COTE, long: 1.05 }));
  }
  const M: V3 = [-2.86, 0, -0.2]; A.push(acteur("maitresse", M, 0.12, 1.0, sta(T, M, 0.12, 1.0, { bg: [-0.12, 0, -0.1], bd: [-0.12, 0, -0.1] }), nu(S_MAIT), fl ? F("ferme", "doux", "rire") : F("joie", "haut", "rire"), { plus: (L, sq, t) => rafale(L, sq as Sq, S_MAIT, 1, t, { dir: COTE, long: 1.7, vent: 0.5 }) })); return A;
}
function studio({ T, e, p, d }: C): ActeurM[] {
  const v = lisse(k01(T, e.ouvre + 0.45, e.ouvre + 0.8)), fin = p === "fin", A: ActeurM[] = [], ry = mel(0.1, 0.42, v), pp = sta(T, PH, ry, 1.02, { torse: fin ? -0.06 : 0.03, tete: [mel(0, 0.45, v), 0, p === "photographe" ? 0.12 * Math.sin(T * 4) : 0], bg: p === "photographe" ? [-1.25, 0.25, -0.8] : [-0.3, 0.1, -0.5], bd: [-0.9, 0.2, -0.7] });
  A.push(acteur("photographe", PH, ry, 1.02, pp, S_PHOTO, fin ? F("grand", "haut", T > e.c("fin") + 0.5 ? "force" : "pince", [0.7, 0]) : v > 0.4 ? F("normal", "doux", "sourire", [0.6, 0]) : F("normal", "haut", "doux"), { ouv: parle(d, T, "photographe"), plus: (L, sq) => banane(L, sq.tete, S_PHOTO.poil) }));
  if (p !== "photographe") { const air = souffle(T, e.inspF, 1.35, 1e9), s = lisse(k01(T, e.ouvre, e.ouvre + 0.4)), P: V3 = [GR[0], 0, mel(-1.35, GR[2], s)], g = -0.35; A.push(gaston(P, g, sta(T, P, g, EG, air > 0.02 ? elan(air, 0, T) : { ...TIMIDE, torse: 0.08, tete: [0, 0.02, 0.18] }), air > 0.2 ? F("ferme", "inquiet", "o") : DOUX, { air: 1.2 * air, lion: { oreilles: fin ? k01(T, e.sigFin, e.sigFin + 0.24) : 0, blase: 0.6, yeux: fin && T > e.sigFin + 0.24 ? 0 : 1 } }, { ouv: parle(d, T, "gaston"), etat: { glisse: true } })); }
  return A;
}
/** Miniatures. */
export const MG: V3 = [0.12, 0, 3.0];
function mini(T: number): ActeurM[] {
  const un = T < MINI1 + 5, g: OG = un ? { cri: 1, lion: { oreilles: 1, yeux: 0, tete: [0, 0.1, 0] } } : { lion: { oreilles: 1, blase: 0.5, tete: [0, 0.05, 0] } }, A = [gaston(MG, un ? 0.1 : 0.04, sta(1, MG, 0, EG, un ? { torse: 0.1, tete: [0, -0.08, 0.04], bg: [0.2, 0.6, -0.8], bd: [0.2, 0.6, -0.8] } : { ...TIMIDE, torse: 0.06, tete: [0, 0.02, 0.14] }), DOUX, g)], PL: V3 = [-1.34, 0, 1.6];
  A.push(acteur("leo", PL, un ? 0.5 : 0.35, 0.92, sta(1, PL, 0.4, 0.92, { torse: -0.1, bg: [0.3, 0.5, -0.3], bd: [0.3, 0.5, -0.3] }), leoTete, F("grand", "haut", "force"), { ouv: 2, plus: (L, sq, t) => { leoPlus(L, sq as Sq); rafale(L, sq as Sq, S_LEO, 1, t, { dir: [-0.8, 0.62, -0.3], long: 1.2 }); } }));
  if (!un) for (const q of [{ i: 7, p: [1.5, 0, 0.2] as V3, ry: -0.7 }, { i: 24, p: [0.3, 0, -2.0] as V3, ry: -1.2 }]) A.push(decoiffe(`v${q.i}`, q.i, q.p, q.ry, 1, sta(1, q.p, q.ry, 1), PEUR, { figurant: true, dir: [0.9, 0.25, -0.4] })); return A;
}
function scene(d: Donnees, T: number): ActeurM[] {
  const p = planDe(d, T), c: C = { d, T, e: E(d), p }; if (p === "mini1" || p === "mini2") return mini(T);
  if (["seuil", "epaule", "gens", "disnon"].includes(p)) return seuil(c); if (["question", "facteur", "signal", "cri1"].includes(p)) return dialogue(c); if (["boulanger", "chauve", "peigne"].includes(p)) return defile(c); if (["chien", "arbre", "clocher", "maison"].includes(p)) return [];
  if (["bottes", "course", "vide", "monsieur", "tel", "arret"].includes(p)) return cachette(c); if (p === "tourne" || p === "passe") return cri2(c); if (["miroir", "raie", "casque", "armoire"].includes(p)) return chambre(c); if (p === "photo") return photo(c); if (["photographe", "rideau", "fin"].includes(p)) return studio(c); return armoire(c);
}
const memo = new WeakMap<Donnees, { T: number; a: ActeurM[] }>();
export function acteurs(d: Donnees, T: number): ActeurM[] { const m = memo.get(d); if (m && m.T === T) return m.a; const a = scene(d, T); memo.set(d, { T, a }); return a; }
export { pose as elastique }; export type { M4 }; void ARB; void CRIN; void nuance;
