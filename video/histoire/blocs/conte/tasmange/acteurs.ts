/** « T'as mangé ? » (humour-tas-mange) — qui est là, plan par plan. */
import { F, acteur, type ActeurM, type Face } from "../atelier/persos";
import type { Mb, Pose } from "../fleurs/poses";
import { debout } from "../fleurs/poses";
import { parTerre } from "../chaise/poses";
import { assisSur, mixP, plante, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { ASS_M, ARR, BOUL, CH_M, E, EB, EF, EL, EM, ES, FACT, FRIGO, HAUT, LS, M0, MB, PI, PORTE_X, RYB, RYF, RYLS, RYMB, RYS, SPORT, alea, borne, envol, k01, lisse, mel, parle, planDe, pt, tr, type Donnees, type Evts, type PlanM, type V3 } from "./histoire";
import { bx, carotte, cy, sp, tube, type ListeO } from "./briques";
import { DI } from "./lieux";
import { chat, ASSIS as CHAT_ASSIS } from "../cravate/chat";
import { S_BOUL, S_FACT, S_LEO, S_SPORT, echV, factPlus, finFrot, gonflable, goutte, joues, leoPlus, mamie, poseBallon, traine, voisin, type Frot, type O, type Sq } from "./persos";

type C = { d: Donnees; T: number; e: Evts; p: PlanM };
const DOUX = F("normal", "doux", "sourire"), PEUR = F("grand", "inquiet", "pince"), OH = F("grand", "haut", "o");
/** Debout, pieds plantés, qui respire. */
export const sta = (T: number, p: V3, ry: number, ech: number, h: Partial<Pose> = {}, g = 0): Pose => plante(p, ry, ech, { ...respire(debout(T, g), T, g), ...h });

// ------------------------------------------------------------------ Les glissades de chaussons (sons calés dessus)
export const F0 = (e: Evts): Frot => ({ t0: e.c("pieds") + 0.12, p0: M0, ry: 0.1, n: 2, pas: 0.42, per: 0.46 });
export const FB = (e: Evts): Frot => ({ t0: e.c("boulanger") + 0.1, p0: [MB[0] - 0.8 * Math.sin(RYMB), 0, MB[2] - 0.8 * Math.cos(RYMB)], ry: RYMB, n: 2, pas: 0.4, per: 0.46 });
export const F5 = (e: Evts): Frot => ({ t0: e.frot0, p0: [ARR[0] - 0.3, 0, ARR[2] - 3.3], ry: 0.09, n: 6, pas: 0.55, per: (e.stop5 - e.frot0) / 6 });
export const F7 = (e: Evts): Frot => ({ t0: e.entre7 - 0.45, p0: [PORTE_X + 0.14, 0, -6.4], ry: 0, n: 4, pas: 0.5, per: 0.42 });
/** Derrière la nappe : elle passe de gauche à droite, puis s'arrête net. */
export const F7b = (e: Evts): Frot => ({ t0: e.glisse7, p0: [-1.5, 0, -2.02], ry: PI / 2, n: 4, pas: 0.52, per: 0.4 });
export const F8 = (e: Evts): Frot => ({ t0: e.c("demitour") - 0.6, p0: [-0.42, 0, -2.02], ry: PI / 2, n: 2, pas: 0.5, per: 0.42 });
/** Où elle est après le premier pas. */
const M1 = finFrot(F0({ c: () => 0 } as unknown as Evts)), RY1 = 0.16;
export const YEUX_M1: V3 = [M1[0], 1.5, M1[2]];

const mamieA = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O & { panier?: boolean } = {}): ActeurM => mamie(p, ry, pose, face, { ouv: parle(c.d, c.T, "mamie"), panier: true, ...o });
const mamieFrot = (c: C, q: Frot, face = DOUX, haut: Partial<Pose> = {}): ActeurM => { const m = traine(q, c.T, EM, haut); return mamieA(c, m.p, m.ry, m.pose, face, { etat: { glisse: true } }); };
const mains = (T: number): Partial<Pose> => ({ bg: [-0.72, 0.02, -1.25], bd: [-0.62, -0.12, -1.35], torse: 0.1 + 0.01 * Math.sin(T * 2) });

const leo = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { plus, ...r } = o; return acteur("leo", p, ry, EL, pose, S_LEO, face, { ouv: parle(c.d, c.T, "leo"), ...r, plus: (L, sq, T) => { leoPlus(L, sq as Sq); plus?.(L, sq, T); } }); };
const leoRond = (c: C, p: V3, ry: number, k: number, face: Face, o: O & { pose?: Pose; roul?: number } = {}): ActeurM => { const { plus, ...r } = o; return gonflable("leo", p, ry, EL, S_LEO, face, k, c.T, { vol: true, ouv: parle(c.d, c.T, "leo"), ...r, plus: (L, sq, T) => { leoPlus(L, sq as Sq); plus?.(L, sq, T); } }); };

// ------------------------------------------------------------------ Le facteur
function facteurRond(c: C, tg: number, tp: number, v: number, vu: V3): ActeurM {
  const q = envol(c.T, tg, tp, v), ry = Math.atan2(vu[0] - FACT[0], vu[2] - FACT[2]) + q.tour, sol = q.y < 0.01, u = c.T - c.e.c("non"), face = q.k > 0.25 ? F("grand", "haut", q.y > 0.05 ? "o" : "pince", [0, q.y > 0.4 ? 0.6 : 0]) : c.T < c.e.c("non") ? F("grand", "haut", "o", [0, -0.7]) : F("grand", "inquiet", "triste", [0.2 * Math.sin(u * 5), 0]);
  const debout0 = sta(c.T, FACT, ry, EF, { tete: [0, c.T < c.e.c("non") ? -0.35 : 0.02, 0.04 * Math.sin(c.T * 21)], bg: [-0.9, 0.35, -1.5], bd: [-0.9, 0.35, -1.5], torse: -0.05 }, 2);
  return gonflable("facteur", [FACT[0], q.y, FACT[2]], ry, EF, S_FACT, face, q.k, c.T, { pose: mixP(debout0, poseBallon(1, c.T, 1), lisse(borne(q.k * 1.2))), vol: !sol, roul: q.roul, ouv: parle(c.d, c.T, "facteur"), plus: (L, sq) => factPlus(L, sq as Sq, q.k) });
}
const facteurFige = (c: C, gros = false): ActeurM => {
  const e = c.e, tr0 = 0.02 * Math.sin(c.T * 38), ga = c.T > e.c("frousse") + 0.3 ? 0.06 * Math.sin((c.T - e.c("frousse") - 0.3) * 9) : 0, p = FACT, ry = RYF;
  return acteur("facteur", p, ry, EF, sta(c.T, p, ry, EF, { torse: -0.04, roulis: tr0 * 0.6, tete: [-0.2 + 0.5 * tr0, 0.02 + ga * 0.5, tr0], bg: [-0.5, 0.12, -1.75], bd: gros ? [-0.42, -0.05, -0.75] : [-1.18, -0.05, -0.55] }, 4), S_FACT, F("grand", "inquiet", "pince", [-1, 0]), { plus: (L, sq) => { factPlus(L, sq as Sq); const u = ((c.T + 0.35) % 1.9) / 1.35; goutte(L, sq as Sq, gros ? borne((c.T - e.c("frousse") + 0.25) / 1.0) : borne(u), 0.3, gros ? 0.12 : 0.13); bx(L, [0, -0.55, 0.18], [0.5, 0.03, 0.36], "#FFFDF4", "papier", [0.1, 0, tr0 * 3], (sq as Sq).coudeD, undefined, false); bx(L, [0.12, -0.53, 0.25], [0.12, 0.012, 0.12], "#E8506A", "papier", [0.1, 0, tr0 * 3], (sq as Sq).coudeD, undefined, false); } });
};

// ------------------------------------------------------------------ Le boulanger
function boulanger(c: C): ActeurM {
  const { T, e, p } = c, q = envol(T, e.gonfle2, e.pop2, 1.9), fier = p === "boulanger", dit = p === "mange", y = q.y, ry = RYB - 0.3 * k01(T, e.c("mange"), e.c("mange") + 0.3), croise: Partial<Pose> = { bg: [-0.62, -0.42, -1.75], bd: [-0.52, -0.36, -1.85], torse: -0.1, tete: [0.1 * Math.sin(T * 2.2), -0.08, 0.05] }, pouce: Partial<Pose> = { bg: [0.2, 0.5, -1.5], bd: [-1.5, 0.05, -0.9 + 0.12 * Math.sin(T * 14) * k01(T, e.c("mange"), e.c("mange") + 0.2)], torse: -0.12, tete: [0.0, -0.06, 0.1 * Math.sin(T * 9)] };
  const base = sta(T, BOUL, ry, EB, dit ? pouce : p === "queca" ? { ...pouce, bd: [-1.2, 0.1, -1.0] } : croise, 3), face = q.k > 0.2 ? OH : fier ? F("normal", "haut", "sourire", [0.2, -0.3]) : dit ? F("joie", "haut", "rire") : F("grand", "inquiet", "force");
  return gonflable("boulanger", [BOUL[0] - 0.12 * k01(T, e.gonfle2, e.pop2), y, BOUL[2]], ry, EB, S_BOUL, { ...face, traits: ["moustache", "joues"] }, q.k, T, { pose: mixP(base, poseBallon(1, T, 2), lisse(borne(q.k * 1.3))), vol: y > 0.01, roul: q.roul, ouv: parle(c.d, T, "boulanger"), etat: { saisit: ["~auvent"] }, plus: (L, sq) => { if (dit) bx(L, [0.13, -0.62, 0.0], [0.12, 0.26, 0.12], S_BOUL.peau, "peau", [0, 0, 0.1], (sq as Sq).coudeD, undefined, false); } });
}

// ------------------------------------------------------------------ Le quartier dans le ciel
export type Vois = { i: number; p: V3; ry: number };
/** Trente ballons au-dessus des toits (cinq de front, six rangs), et leur cheminée. */
export const VOISINS: Vois[] = Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 5), q = i % 5; return { i, p: [(q - 2) * 2.4 + 0.9 * (alea(i * 3) - 0.5) + (r % 2 ? 0.5 : -0.4), 9.6 + 1.05 * r + 2.6 * alea(i * 7) + 0.6 * Math.abs(q - 2), 1.6 - 3.1 * r + 1.4 * (alea(i * 11) - 0.5)] as V3, ry: 0.9 * (alea(i * 13) - 0.5) }; });
export const flotte = (v: Vois, T: number): V3 => [v.p[0] + 0.22 * Math.sin(T * 0.9 + v.i), v.p[1] + 0.26 * Math.sin(T * 1.3 + v.i * 2.1), v.p[2] + 0.12 * Math.cos(T * 0.8 + v.i)];
const HUM: Face[] = [F("joie", "haut", "sourire"), F("normal", "plat", "ferme", [0.6, 0.3]), F("grand", "haut", "o"), F("bas", "doux", "doux"), F("ferme", "doux", "ferme"), F("normal", "haut", "rire")];
function voisinRond(T: number, v: Vois, p = flotte(v, T), k = 1, o: O & { pose?: Pose } = {}): ActeurM {
  const st = voisin(v.i), gestes: Array<Partial<Pose>> = [{ bg: [-0.2, 2.5 + 0.3 * Math.sin(T * 6 + v.i), -0.2] }, {}, { bd: [-1.2, 0.5, -1.3], bg: [-1.2, 0.5, -1.3] }, {}, { tete: [0.1, 0.25, 0.2] }];
  return gonflable(`voisin${v.i}`, p, v.ry + 0.25 * Math.sin(T * 0.5 + v.i), echV(v.i), st, HUM[v.i % 6], k, T, { pose: poseBallon(k, T, v.i, gestes[v.i % 5]), vol: true, rx: 0.62, roul: 0.12 * Math.sin(T * 0.9 + v.i * 1.7), figurant: true, etat: { touche: [`voisin${v.i - 1}`, `voisin${v.i + 1}`] }, ...o, plus: (L, sq, t) => { const m = pt((sq as Sq).coudeG, [0, -0.5, 0.1]); if (v.i % 5 === 2) { bx(L, [m[0], m[1], m[2] + 0.2], [0.9, 0.62, 0.03], "#F4F0E4", "papier", [-0.3, v.ry, 0]); for (let j = 0; j < 4; j++) bx(L, [m[0], m[1] - 0.2 + j * 0.12, m[2] + 0.225], [0.7, 0.03, 0.02], "#6A6A72", "papier", [-0.3, v.ry, 0]); } o.plus?.(L, sq, t); } });
}
/** Le voisin qui arrose ses fleurs d'en haut. */
export const ARROSE: Vois = { i: 34, p: [-3.3, 6.0, -4.9], ry: -0.35 }, FLEURS: V3 = [-4.66, 4.62, -5.37];
function arroseur(T: number): ActeurM {
  const v = ARROSE, p: V3 = [v.p[0] + 0.07 * Math.sin(T * 1.1), v.p[1] + 0.12 * Math.sin(T * 1.5), v.p[2]];
  return gonflable("arroseur", p, v.ry, 1.0, { ...voisin(3), coupe: "couronne", poil: "#E4E4EA", tenue: "chemise", haut: "#6AA8D8", bas: "#8A6A4A", acc: ["lunettes"] }, F("joie", "doux", "sourire", [0, 0.6]), 1, T, { pose: poseBallon(1, T, 1, { bd: [-1.15, 0.35, -0.45], tete: [-0.2, 0.34, 0] }), vol: true, roul: -0.1, plus: (L, sq) => { const M = tr(null, pt((sq as Sq).coudeD, [0, -0.52, 0.05]), [0, v.ry - 0.35, 0]), N = tr(M, [0, -0.2, 0.25], [0.62, 0, 0]); cy(L, [0, 0, 0], [0.5, 0.52, 0.5], "#4AA88A", "tole", undefined, N, undefined, false); tube(L, pt(N, [0, -0.12, 0.2]), pt(N, [0, 0.2, 0.72]), 0.1, "#4AA88A", "tole"); cy(L, [0, 0.24, 0.76], [0.24, 0.06, 0.24], "#3E8E74", "tole", [0.9, 0, 0], N, undefined, false); const s = pt(N, [0, 0.24, 0.8]); for (let i = 0; i < 30; i++) { const u = (T * 2.1 + alea(i)) % 1, w = 0.32 * (alea(i * 3) - 0.5) * u; sp(L, [mel(s[0], FLEURS[0] + 0.12, u) + w, mel(s[1], FLEURS[1], u * u), mel(s[2], FLEURS[2], u) + w], [0.08, 0.2, 0.08], "#CFEBFF", "lisse"); } for (let i = 0; i < 5; i++) { const a = (i * PI) / 5, b = ((i + 1) * PI) / 5; tube(L, pt(N, [0, 0.2 + 0.24 * Math.sin(a), 0.2 * Math.cos(a)]), pt(N, [0, 0.2 + 0.24 * Math.sin(b), 0.2 * Math.cos(b)]), 0.05, "#3E8E74", "tole"); } } });
}

// ------------------------------------------------------------------ On se cache
/** Quatre qui bavardent : Léo, une voisine, un petit, le sportif. Puis chacun file dans son coin. */
const GR: Array<{ id: string; p: V3; ry: number; vers: Array<[number, number]>; v: number }> = [
  { id: "leo", p: [-0.55, 0, -1.7], ry: 0.75, vers: [[-2.4, -0.9], [-4.2, 1.6]], v: 6.6 }, { id: "voisine", p: [0.75, 0, -2.2], ry: -0.55, vers: [[2.4, -2.2], [4.4, -4.6]], v: 6.4 },
  { id: "petit", p: [0.45, 0, -0.6], ry: -2.4, vers: [[1.3, -0.35], [1.9, -0.1]], v: 5.4 }, { id: "sportif", p: [-1.6, 0, -2.6], ry: 1.1, vers: [[-1.75, -1.0], [-1.4, 0.8]], v: 6.6 }];
function groupe(c: C): ActeurM[] {
  const { T, e } = c, a = k01(T, e.tend5, e.tend5 + 0.12);
  return GR.map((g, i) => {
    const fuit = T > e.fuit, st = g.id === "leo" ? S_LEO : g.id === "sportif" ? S_SPORT : g.id === "petit" ? { ...voisin(14), coupe: "petard" as const, haut: "#4AA87A", tenue: "tshirt" as const } : { ...voisin(9), coupe: "carre" as const, poil: "#7A3E20", tenue: "robe" as const, haut: "#E0506A" }, ech = g.id === "leo" ? EL : g.id === "petit" ? 0.6 : g.id === "sportif" ? ES : 0.92, m = fuit ? suit(trajet([[g.p[0], g.p[2]], ...g.vers], e.fuit + [0, 0.05, 0.02, 0.26][i], g.v, { ry0: g.ry }), T, ech, undefined, { amp: 1.5 }) : null;
    const ry = m ? m.ry : g.ry, tete: [number, number, number] = [mel(0.1 * Math.sin(T * 2 + i), borne(Math.atan2(Math.sin(-g.ry), Math.cos(-g.ry)), -1.2, 1.2), a), mel(0.05, -0.08, a), 0], par = (1 - a) * Math.sin(T * 7 + i * 2);
    const pose = m ? { ...m.pose, tete: [0, -0.1, 0] as [number, number, number], bg: [m.pose.bg[0] * 1.2, 0.3, -1.5] as Mb, bd: [m.pose.bd[0] * 1.2, 0.3, -1.5] as Mb } : sta(T, g.p, ry, ech, { tete, bg: [mel(-0.7 + 0.25 * par, -0.25, a), 0.2, mel(-1.2, -0.5, a)], bd: [mel(-0.5 - 0.2 * par, -0.25, a), 0.2, mel(-1.1, -0.5, a)] }, i);
    return acteur(g.id, m ? m.p : g.p, ry, ech, pose, st, m ? F("grand", "inquiet", "force") : a > 0.5 ? F("grand", "haut", "pince") : F(i % 2 ? "joie" : "normal", "haut", i % 2 ? "rire" : "sourire"), { plus: (L, sq) => { if (g.id === "leo") leoPlus(L, sq as Sq); }, etat: { touche: GR.map((x) => x.id), fond: true, saisit: g.id === "petit" ? ["poubelle"] : [] } });
  });
}
/** Le sportif derrière le réverbère beaucoup trop fin. */
function sportif(c: C): ActeurM {
  const { T, e } = c, g = T - e.gloups, b = g > 0 ? Math.exp(-g * 3.4) * Math.sin(Math.min(g, 0.5) * 6.28 * 2) : 0, rentre = 1 - 0.5 * k01(T, e.gloups, e.gloups + 0.05);
  return acteur("sportif", SPORT, RYS, ES, sta(T, SPORT, RYS, ES, { torse: -0.03, tete: [g > 0.15 ? 0.0 : 0.12, g > 0.12 ? 0.42 * k01(g, 0.1, 0.3) * (1 - k01(g, 0.55, 0.75)) : -0.04, 0.02 * Math.sin(T * 31)], bg: [0.02, -0.06, -0.02], bd: [0.02, -0.06, -0.02], y: 0.02 * rentre }, 1), S_SPORT, g > 0.55 ? F("grand", "triste", "pince", [0.9, 0]) : g > 0.1 ? F("grand", "haut", "o", [0, 0.9]) : F("grand", "inquiet", "pince", [0.95, 0]), { plus: (L, sq) => { const q = sq as Sq; goutte(L, q, borne((T - e.c("poteau")) / 1.0), -0.2, 0.1); joues(L, q, S_SPORT, 0.35); if (g > 0) sp(L, [0.12 * b, 0.32 + 0.1 * Math.sin(g * 17) * Math.exp(-g * 3), 0.24], [0.62 + 0.3 * Math.abs(b), 0.42 + 0.26 * Math.abs(b), 0.3 + 0.3 * Math.abs(b)], S_SPORT.haut, "tissu", undefined, q.torse); } });
}

// ------------------------------------------------------------------ Chez Léo
const tapi = (c: C, face: Face, h: Partial<Pose> = {}, o: O = {}, p = LS, ry = RYLS): ActeurM => leo(c, p, ry, { ...parTerre(c.T, 1), torse: 0.72, tete: [0, -0.5, 0], bg: [-0.95, -0.34, -1.55], bd: [-0.95, -0.34, -1.55], jg: [-2.05, 0.16, 2.1], jd: [-2.05, 0.16, 2.1], y: -0.74, ...h }, face, { posture: "assis", etat: { saisit: ["table"] }, ...o });
/** Son ventre qui gargouille : une bosse qui roule sous le sweat. */
const ventre = (L: ListeO, sq: Sq, T: number, g: number): void => { const u = T - g; if (u < 0 || u > 1.1) return; const a = Math.exp(-u * 2.2) * (u < 0.06 ? u / 0.06 : 1); sp(L, [0.17 * Math.sin(u * 19) * a, 0.33 + 0.07 * Math.cos(u * 23) * a, 0.27], [0.62 + 0.2 * a * Math.sin(u * 31), 0.4 + 0.16 * a, 0.24 + 0.34 * a], S_LEO.haut, "tissu", undefined, sq.torse); };
function sousLaTable(c: C): ActeurM[] {
  const { T, e, p } = c, L: ActeurM[] = [], g = p === "ventre" ? e.grogne[0] : p === "coussin" ? e.grogne[1] : p === "chat" ? e.grogne[2] : p === "mains" ? e.grogne[3] : e.grrr, u = T - g, sec = u > 0 && u < 1 ? 0.03 * Math.sin(u * 70) * Math.exp(-u * 2.6) : 0;
  if (p === "dessous") { L.push(mamieFrot(c, F7b(e))); L.push(tapi(c, F("grand", "inquiet", "pince", [Math.sin((T - e.c("dessous")) * 1.5) * 0.9, -0.2]), { tete: [0.12 * Math.sin(T * 2), -0.5, 0], bg: [0.4, 0.14, -0.25], bd: [-1.5, -0.1, -1.7] }, { plus: (B, sq) => carotte(B, (sq as Sq).coudeD) })); }
  else if (p === "ventre") L.push(tapi(c, u > 0 ? F("grand", "triste", "pince", [0, 0.9]) : F("grand", "inquiet", "ferme", [0.4, -0.3]), { tete: [0, u > 0 ? -0.2 : -0.5, sec], bg: [-0.62, 0.2, -1.1], bd: [-0.62, 0.2, -1.1] }, { plus: (B, sq) => ventre(B, sq as Sq, T, g) }));
  else if (p === "coussin") L.push(tapi(c, F("grand", "inquiet", "pince", [0, 0.5]), { tete: [0, -0.35, sec * 2], bg: [-1.02, -0.3, -1.45 + sec], bd: [-1.02, -0.3, -1.45 - sec] }, { plus: (B, sq) => { const q = sq as Sq, a = u > 0 ? Math.exp(-u * 3) * 0.12 * Math.sin(u * 40) : 0; bx(B, [0, 0.36, 0.44 + a], [1.0, 0.72, 0.34], "#E8A04A", "laine", [0.1, 0, sec * 3], q.torse, undefined, false); bx(B, [0, 0.36, 0.62 + a], [0.56, 0.36, 0.05], "#FFF4DC", "laine", [0.1, 0, sec * 3], q.torse, undefined, false); } }));
  else if (p === "chat") L.push(tapi(c, F("grand", "triste", "pince", [0.3, 0.6]), { tete: [0.1, -0.3, sec * 2], bg: [-1.2, -0.2, -1.2 + sec], bd: [-1.2, -0.2, -1.2 - sec] }, { plus: (B, sq) => { const m = pt((sq as Sq).torse, [0, -0.1, 0.62]); chat(B, [m[0] + sec, m[1] - 0.42, m[2] + 0.1], RYLS, 0.72, { ...CHAT_ASSIS, g: [[0.42, 0.62, 0.32], [-0.42, 0.62, 0.32], [0.3, 0.05, 0.42], [-0.3, 0.05, 0.42]] }, { pup: 1, sour: -0.8, or: 0.7, reg: [0, 0], c: "#9AA0B0" } as never, T); } }));
  else if (p === "mains") L.push(tapi(c, F("ferme", "inquiet", "pince"), { torse: 0.85, tete: [0, -0.35, 0.05 + sec * 2], bg: [-0.72, -0.42, -1.75 + sec], bd: [-0.72, -0.42, -1.75 - sec] }, { plus: (B, sq) => { ventre(B, sq as Sq, T, g); joues(B, sq as Sq, S_LEO, 0.5); } }));
  else if (p === "grrr") L.push(tapi(c, u > 0 ? F("grand", "triste", "pince", [0, 0.9]) : F("grand", "inquiet", "ferme", [0, -0.4]), { tete: [sec * 3, u > 0 ? -0.15 : -0.5, 0], bg: [-0.62, 0.1, -1.35 + 2 * sec], bd: [-0.62, 0.1, -1.35 - 2 * sec] }, { plus: (B, sq) => ventre(B, sq as Sq, T, g) }));
  else if (p === "demitour") { const m = traine(F8(e), T, EM), k = k01(T, e.tourne8, e.tourne8 + 0.75), n = 3, uu = k * n, ry = m.ry - (Math.floor(uu) + lisse(borne((uu % 1) * 1.5))) * (PI / 2 / n) * 1.0; L.push(mamieA(c, m.p, k > 0 ? ry : m.ry, k > 0 ? sta(T, m.p, ry, EM, mains(T)) : m.pose, DOUX, { etat: { glisse: true } })); }
  else if (p === "nappe") { const k = k01(T, e.leve8 + 0.2, e.leve8 + 1.3), q: V3 = [0.42, 0, -2.0]; L.push(mamieA(c, q, 0, sta(T, q, 0, EM, { torse: 0.1, bg: [-1.1, 0.1, -0.5], bd: [-1.1, 0.1, -0.5] }), DOUX, { panier: false, etat: { saisit: ["table", "~nappe"] } })); L.push(tapi(c, F("grand", "inquiet", "pince", [0.95 * k, -0.1]), { torse: 0.7, tete: [0.34 * k, -0.45, 0.015 * Math.sin(T * 40)], bg: [0.4, 0.14, -0.25], bd: [-0.7, -0.4, -1.7] })); }
  else if (p === "envers") { const k = k01(T, e.c("envers") - 0.1, e.c("envers") + 0.28), y = 0.86 - 0.1 * k; L.push(mamieA(c, [0.12, y + 1.457, -1.86], PI, { ...debout(T), torse: 0, tete: [0.06 * Math.sin(T * 1.3), 0, 0.1 * Math.sin(T * 0.9)], bg: [0.2, 0.3, -0.3], bd: [0.2, 0.3, -0.3] }, DOUX, { rx: PI, panier: false, etat: { enLair: true, saisit: ["table", "tapis"] } })); }
  return L;
}
/** Il gonfle, il décolle, il flotte au-dessus de la table (il ne touche plus terre jusqu'au dimanche). */
export function posLeo(c: C): { p: V3; ry: number; k: number; roul: number } {
  const { T, e, p } = c, S: V3 = [-0.25, 0, 2.05], q = envol(T, e.gonfle4, e.pop4, 0.8), b = 0.07 * Math.sin(T * 1.7);
  if (p === "plats" || p === "decolle") return { p: [S[0], q.y, S[2]], ry: 0.15 + q.tour, k: q.k, roul: q.roul };
  if (p === "soupe") return { p: [1.62, 0.5 + 0.4 * b, 1.62], ry: PI + 0.3, k: 0.85, roul: 0.05 * Math.sin(T * 1.4) };
  if (p === "personne") { const u = k01(T, e.c("personne"), e.c("soupe") + 0.4); return { p: [mel(HAUT[0] + 0.7, 0.62, u), mel(HAUT[1], 1.1, u) + b, mel(HAUT[2], 1.6, u)], ry: PI - 0.95, k: 0.95, roul: 0.06 * Math.sin(T * 1.4) }; }
  return { p: [HAUT[0], HAUT[1] + b, HAUT[2]], ry: PI / 2 + 0.22, k: 1, roul: 0.07 * Math.sin(T * 1.4) };
}
const ASSISE_M = 0.8;
function mamieAssise(c: C, face: Face, h: Partial<Pose> = {}, o: O = {}): ActeurM { const p: V3 = [CH_M[0] - 0.12, 0, CH_M[2]], ry = -PI / 2; return mamieA(c, p, ry, { ...assisSur(c.T, ASSISE_M, EM, 1), ...h }, face, { panier: false, posture: "assis", etat: { saisit: ["chaise", "~coussin", "table"] }, ...o }); }
function cuisine(c: C): ActeurM[] {
  const { T, e, p } = c;
  if (p === "porte") return [mamieFrot(c, F7(e), DOUX)];
  if (p === "frigo") { // il jaillit du frigo, une carotte à la main, et file sur la pointe des pieds
    const D: V3 = [FRIGO[0] - 0.1, 0.24, FRIGO[2] + 0.05], S: V3 = [FRIGO[0] - 1.0, 0, FRIGO[2] + 1.45], u = k01(T, e.sort7, e.sort7 + 0.34), h = 0.32 * Math.sin(PI * u), j = trajet([[S[0], S[2]], [0.9, -2.1], [-0.6, -2.0]], e.sort7 + 0.4, 3.2, { ry0: -0.6 }), m = suit(j, T, EL), saute = T < e.sort7 + 0.4, pl: V3 = [mel(D[0], S[0], u), mel(D[1], 0, u) + h, mel(D[2], S[2], u)];
    const acc: Pose = { ...debout(T), y: -0.36, torse: 0.5, tete: [0.1, -0.35, 0], bg: [-1.2, 0.0, -1.3], bd: [-1.35, 0.0, -1.5], jg: [-1.5, 0.05, 1.75], jd: [-1.5, 0.05, 1.75] }, pose = saute ? mixP(acc, { ...debout(T), torse: 0.2, tete: [0, -0.1, 0], bg: [-0.9, 0.5, -0.6], bd: [-1.2, 0.6, -0.8], jg: [-0.6, 0.12, 0.7], jd: [0.1, 0.12, 0.7] }, u) : { ...m.pose, torse: 0.3, tete: [0.5, -0.12, 0] as [number, number, number], bg: [-1.0, 0.1, -1.7] as Mb, bd: [-1.2, 0.1, -1.6] as Mb };
    return [leo(c, saute ? pl : m.p, saute ? mel(-0.35, -0.6, u) : m.ry, pose, saute ? F("grand", "haut", u > 0.1 ? "force" : "pince", [0.3, 0]) : F("grand", "inquiet", "pince", [0.8, 0]), { etat: { enLair: saute, glisse: T < e.sort7 + 0.8, apparait: true, saisit: ["frigo", "~porte du frigo"] }, plus: (L, sq) => carotte(L, (sq as Sq).coudeD) })];
  }
  if (p === "dedans") { const u = T - e.c("dedans"), P: V3 = [FRIGO[0] - 0.32, 0, FRIGO[2] + 1.42]; return [mamieA(c, P, PI, sta(T, P, PI, EM, { torse: 0.22, tete: [0.34 * Math.sin(u * 4.2), 0.02, 0.1 * Math.sin(u * 4.2 + 1)], bd: [-1.3, 0.35, -0.7] }), F("normal", "haut", "sourire", [0.8 * Math.sin(u * 4.2 + 0.4), 0]), { panier: false, etat: { saisit: ["~porte du frigo", "frigo"] } })]; }
  const l = posLeo(c), mp: V3 = [1.25, 0, -2.25], R: ActeurM[] = [];
  if (p === "plats" || p === "decolle") { const x = p === "decolle"; R.push(leoRond(c, l.p, l.ry, l.k, F("grand", "haut", x ? "o" : "pince", [0, x ? 0.6 : 0]), { roul: l.roul, etat: { enLair: true } }), mamieA(c, mp, -0.35, sta(T, mp, -0.35, EM, { tete: [-0.1, -0.25 - 0.15 * k01(T, e.pop4, e.pop4 + 1), 0.06] }), DOUX, { panier: false })); }
  else if (p === "dehaut" || p === "assvide") { R.push(leoRond(c, l.p, l.ry, l.k, F("grand", "haut", "o", [0, 0.8]), { roul: l.roul, pose: poseBallon(l.k, T, 0, { tete: [0, 0.45, 0] }) })); R.push(mamieAssise(c, DOUX, { tete: [-0.45, -0.32, 0.08], bg: [-0.95, 0.0, -0.95], bd: [-0.95, 0.0, -0.95] })); }
  else if (p === "ettoi") R.push(leoRond(c, l.p, l.ry, l.k, F("normal", "inquiet", "doux", [0.15, 0.35]), { roul: l.roul, pose: poseBallon(l.k, T, 0, { tete: [0.08 * Math.sin(T * 1.2), 0.16, 0.1], bd: [-0.9, 0.9, -0.4] }) }));
  else if (p === "arret") R.push(mamieAssise(c, F("grand", "triste", "ferme"), { bd: [-0.75, 0.35, -0.5] }));
  else if (p === "yeux") { const b = k01(T, e.brille, e.brille + 0.5); R.push(mamieAssise(c, F("grand", "triste", "ferme", [-0.1, -0.45], [], b > 0.35 ? 1 : 0), { tete: [-0.25, -0.18 + 0.015 * Math.sin(T * 7), 0.05] })); }
  else if (p === "personne") { R.push(leoRond(c, l.p, l.ry, l.k, F("normal", "inquiet", "doux", [0.2, 0.3]), { roul: l.roul })); R.push(mamieAssise(c, F("bas", "triste", "ferme", [0, 0.6], [], 1), { torse: 0.16, tete: [0.0, 0.2, 0.04], bg: [-0.75, -0.2, -0.8], bd: [-0.75, -0.2, -0.8] }));
    // par la fenêtre : le quartier redescend doucement
    for (let i = 0; i < 5; i++) { const u = T - e.c("personne"), y = 3.2 + 0.9 * i - 0.95 * u; R.push(voisinRond(T, { i: [6, 9, 13, 16, 3][i], p: [0, 0, 0], ry: 0.3 * (alea(i) - 0.5) }, [[0.2, 2.0, -0.7, 1.1, 2.6][i] + 0.12 * Math.sin(T + i), y, -9.4 - 0.8 * (i % 3)], 1, { rx: 0 })); } }
  else if (p === "soupe") { // il lui sert la soupe, les pieds encore à trente centimètres du sol
    const v = k01(T, e.verse - 0.1, e.verse + 0.35), loucheP: V3 = [ASS_M[0] - 0.12, ASS_M[1] + mel(0.7, 0.48, v), ASS_M[2] + 0.95], base = poseBallon(l.k, T, 0, { tete: [0.6, 0.2, 0.05], torse: 0.12 });
    R.push(leoRond(c, l.p, l.ry, l.k, F("normal", "doux", "sourire", [0.1, 0.5]), { roul: l.roul, pose: saisir(l.p, l.ry, EL, base, { g: loucheP }), plus: (L, sq) => { const m = pt((sq as Sq).coudeG, [0, -0.5, 0]); const b: V3 = [ASS_M[0], ASS_M[1] + mel(0.36, 0.18, v), ASS_M[2] + 0.12]; tube(L, m, b, 0.06, "#C8CCD4", "metal"); sp(L, b, [0.34, 0.24, 0.34], "#C8CCD4", "metal"); } }));
    R.push(mamieAssise(c, F("grand", "triste", "doux", [-0.2, 0.2], [], 1), { tete: [0.05, -0.12, 0.08], bg: [-0.95, -0.25, -1.2], bd: [-0.95, -0.25, -1.2] }));
  }
  return R;
}
/** À l'aube, le quartier se repose tout doucement au milieu de la rue. */
export function redescend(c: C): ActeurM[] {
  const { T, e } = c, R: ActeurM[] = [];
  for (let i = 0; i < 11; i++) {
    const tt = e.touche - 0.55 + 0.14 * ((i * 5) % 11), haut = Math.max(0, tt - T), y = 1.55 * haut + 0.35 * haut * haut, k = 1 - 0.9 * k01(T, tt - 0.15, tt + 0.7), x = [-1.45, 1.4, -0.55, 1.0, -2.5, 0.35, 2.6, -1.4, 0.9, -2.9, 2.1][i], z = [2.2, 1.0, -0.9, -2.6, -2.2, -4.4, -3.6, -5.6, -7.0, -6.6, -8.2][i], p: V3 = [x, y, z], ry = 0.5 * (alea(i * 7) - 0.5), ech = echV(i), sol = y < 0.02, ab = sol ? 0.12 * Math.exp(-(T - tt) * 7) : 0;
    const st = i === 0 ? S_FACT : i === 3 ? S_BOUL : i === 7 ? S_SPORT : voisin(i), pose = mixP(poseBallon(1, T, i), sta(T, [x, 0, z], ry, ech, { y: -ab, tete: [0.2 * Math.sin(T + i), 0.12, 0] }, i), sol ? lisse(borne((T - tt) / 0.35)) : 0);
    R.push(gonflable(`voisin${i}`, p, ry, ech, st, sol ? F("joie", "haut", "sourire") : F("normal", "doux", "doux", [0, 0.6]), k, T, { pose, vol: !sol || T < tt + 0.36, figurant: i > 3, roul: sol ? 0 : 0.08 * Math.sin(T * 1.5 + i) }));
  }
  return R;
}

// ------------------------------------------------------------------ Le dimanche
export const TM: V3 = [0, 0, DI.tz - DI.tl / 2 - 0.72], AM = 0.98;
export type Conv = { id: string; s: -1 | 1; z: number; ech: number; sortie: "fg" | "fd" | "porte" | "chem" | "table"; dt: number };
export const CONV: Conv[] = [{ id: "leo", s: -1, z: 0, ech: EL, sortie: "fg", dt: 0.1 }, { id: "boulanger", s: -1, z: 1, ech: EB, sortie: "fg", dt: 0.0 }, { id: "v9", s: -1, z: 2, ech: 0.92, sortie: "fg", dt: 0.06 }, { id: "v4", s: -1, z: 3, ech: 0.95, sortie: "porte", dt: 0.02 }, { id: "facteur", s: 1, z: 0, ech: EF, sortie: "fd", dt: 0.04 }, { id: "sportif", s: 1, z: 1, ech: ES, sortie: "fd", dt: 0.12 }, { id: "v14", s: 1, z: 2, ech: 0.62, sortie: "fd", dt: 0.0 }, { id: "v20", s: 1, z: 3, ech: 0.95, sortie: "chem", dt: 0.05 }];
export const siegeDe = (q: Conv): V3 => [q.s * (DI.tw / 2 + 0.62), 0, DI.sieges[q.z]];
const cible = (q: Conv): V3 => (q.sortie === "porte" ? [DI.porte, 0.3, DI.z0 - 1.6] : q.sortie === "chem" ? [DI.foyer[0], 0.5, DI.foyer[2] + 0.4] : [q.s * (DI.x + 2.4), 1.5, DI.fz[q.z < 2 ? 0 : 1] + 0.25 * (q.z % 2 ? -1 : 1)]);
/** Fourchette au poing, une bouchée au bout. */
const fourchette = (L: ListeO, sq: Sq, i: number): void => { const K = sq.coudeD; cy(L, [0, -0.52, 0.22], [0.045, 0.62, 0.045], "#D8DCE4", "metal", [PI / 2, 0, 0], K, undefined, false); bx(L, [0, -0.52, 0.56], [0.17, 0.03, 0.2], "#D8DCE4", "metal", undefined, K, undefined, false); sp(L, [0, -0.5, 0.68], [0.22, 0.17, 0.2], ["#D8402E", "#E8B04A", "#6AB04A", "#C8502E"][i % 4], "lisse", undefined, K); };
function convives(c: C): ActeurM[] {
  const { T, e, p } = c, fige = p === "fige" || p === "fuite2", vu = p === "nouvelle" ? k01(T, e.c("nouvelle") + 0.2, e.c("nouvelle") + 0.9) : fige ? 1 : 0;
  const R: ActeurM[] = CONV.map((q, i) => {
    const s = siegeDe(q), ry = (-q.s * PI) / 2, st = q.id === "leo" ? S_LEO : q.id === "boulanger" ? S_BOUL : q.id === "facteur" ? S_FACT : q.id === "sportif" ? S_SPORT : q.id === "v14" ? { ...voisin(14), coupe: "petard" as const, haut: "#4AA87A", tenue: "tshirt" as const } : q.id === "v9" ? { ...voisin(9), coupe: "carre" as const, poil: "#7A3E20", tenue: "robe" as const, haut: "#E0506A" } : voisin(Number(q.id.slice(1))), traits: Face["traits"] = q.id === "boulanger" ? ["moustache", "joues"] : [];
    const TT = fige ? e.c("fige") : T, r = Math.max(0, Math.sin(TT * 8.5 + i * 1.3)), versM = borne(-q.s * -0.0 + (q.s > 0 ? -1 : 1) * -0.95, -1.1, 1.1), nous = q.s > 0 ? 0.62 : -0.62, h = q.ech < 0.7 ? 0.86 : 0.62, tete: [number, number, number] = [mel(nous + 0.18 * Math.sin(TT * 2 + i), fige ? nous * 0.9 : -versM * (q.s > 0 ? 1 : 1) * 0.0 + (q.s > 0 ? -0.8 : 0.8), vu), mel(-0.16 * r, 0, vu), 0.05 * Math.sin(TT * 3 + i) * (1 - vu)];
    const pose: Pose = { ...assisSur(TT, h, q.ech, i), torse: mel(-0.1 - 0.05 * r, 0.02, vu), tete, bg: [-0.95, 0.05, -0.85], bd: [mel(-1.25 + 0.2 * Math.sin(TT * 4 + i * 2), -1.6, fige ? 1 : 0.5 * vu), 0.12, mel(-1.2, -1.15, vu)] }, face = fige ? F("grand", i % 2 ? "inquiet" : "haut", i % 3 === 0 ? "o" : "pince", [0, 0], traits) : vu > 0.6 ? F("normal", "haut", "sourire", [0, 0], traits) : F("joie", "haut", r > 0.35 ? "rire" : "sourire", [0, 0], traits);
    const plus = (L: ListeO, sq: unknown): void => { if (q.id === "leo") leoPlus(L, sq as Sq); if (p !== "fuite2" || T < e.fuite14 + q.dt + 0.1) fourchette(L, sq as Sq, i); }, etat = { saisit: ["chaise", "~coussin", "table"], enLair: false };
    if (p !== "fuite2" || T < e.fuite14 + q.dt) return acteur(q.id, s, ry, q.ech, pose, st, face, { posture: "assis", etat, plus });
    // tout le monde fuit : un plongeon chacun
    const w = (T - e.fuite14 - q.dt) / 0.62, u = borne(w), g = cible(q), k = u ** 1.25, P: V3 = [mel(s[0], g[0], k), mel(0, g[1], lisse(borne(u * 1.5))) + 1.1 * Math.sin(PI * u) * (q.sortie === "chem" ? 0.3 : 0.8), mel(s[2], g[2], lisse(u))], dir = Math.atan2(g[0] - s[0], g[2] - s[2]), loin = Math.max(0, w - 1) * 5, haut = q.sortie === "chem" ? 6 * Math.max(0, w - 0.62) : 0, plonge = q.sortie === "chem" || q.sortie === "porte" ? 0.35 : 1.15 * lisse(borne(u * 1.8));
    return acteur(q.id, [P[0] + (q.sortie === "porte" ? -loin : q.s * (q.sortie === "chem" ? 0 : loin)), P[1] + haut, P[2]], q.sortie === "porte" && loin > 0 ? -PI / 2 : ry + Math.atan2(Math.sin(dir - ry), Math.cos(dir - ry)) * lisse(borne(u * 3)), q.ech, { ...debout(T), torse: 0.1, tete: [0, -0.4, 0], bg: [-2.6 + 0.3 * Math.sin(T * 30), 0.3, -0.2], bd: [-2.6 - 0.3 * Math.sin(T * 30), 0.3, -0.2], jg: [0.7 * Math.sin(T * 28), 0.1, 0.6], jd: [-0.7 * Math.sin(T * 28), 0.1, 0.6] }, st, F("grand", "inquiet", "force", [0, 0], traits), { rx: plonge, etat: { enLair: true, fond: true, saisit: ["mur", "cadre", "appui", "cheminee", "table", "chaise", "~coussin", "dossier"], touche: CONV.map((x) => x.id) }, plus });
  });
  const pres = p === "amours" ? 1 : p === "nouvelle" ? k01(T, e.c("nouvelle") + 0.6, e.c("nouvelle") + 1.5) : fige ? 1 : 0, rit = Math.max(0, Math.sin(T * 7));
  R.push(mamieA(c, TM, 0, { ...assisSur(T, AM, EM, 2), torse: mel(0.02, 0.2, pres), tete: [0.06 * Math.sin(T * 1.4), mel(-0.06 * rit, 0.0, pres), mel(0, 0.13, pres)], bg: [-1.5, -0.22, -1.72], bd: [-1.5, -0.22, -1.72] }, p === "fuite2" ? F("normal", "haut", "doux", [0.4 * Math.sin((T - e.fuite14) * 6), 0]) : pres > 0.5 ? F("normal", "doux", "sourire") : F("joie", "doux", rit > 0.4 ? "rire" : "sourire"), { panier: false, posture: "assis", etat: { saisit: ["chaise", "~coussin", "table"] } }));
  return R;
}

// ------------------------------------------------------------------ Toute la scène
const memo = new WeakMap<Donnees, { T: number; a: ActeurM[] }>();
export function acteurs(d: Donnees, T: number): ActeurM[] { const m = memo.get(d); if (m && m.T === T) return m.a; const a = scene(d, T); memo.set(d, { T, a }); return a; }
function scene(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p = planDe(d, T), c: C = { d, T, e, p };
  switch (p) {
    case "face": return [mamieA(c, M0, 0.1, sta(T, M0, 0.1, EM, mains(T)), DOUX), facteurFige(c)];
    case "pieds": return [mamieFrot(c, F0(e)), facteurFige(c)];
    case "frousse": return [mamieA(c, M1, RY1, sta(T, M1, RY1, EM, mains(T)), DOUX), facteurFige(c, true)];
    case "question": return [mamieA(c, M1, RY1, sta(T, M1, RY1, EM, { ...mains(T), torse: 0.14, tete: [0.02 * Math.sin(T * 2), 0.02 - 0.05 * k01(T, e.c("question"), e.gong1), 0.1 * k01(T, e.c("question") + 0.1, e.gong1)] }), DOUX)];
    case "assiettes": case "non": case "gonfle": case "envole": return [facteurRond(c, e.gonfle1, e.pop1, 1, M1), ...(p === "envole" ? [mamieA(c, M1, RY1, sta(T, M1, RY1, EM, { ...mains(T), tete: [0, -0.5, 0] }), DOUX)] : [])];
    case "boulanger": case "mange": case "queca": case "auvent": {
      const R = [boulanger(c)], m = p === "boulanger" ? mamieFrot(c, FB(e)) : mamieA(c, MB, RYMB, sta(T, MB, RYMB, EM, { ...mains(T), tete: [0.02, p === "auvent" ? -0.2 - 0.35 * k01(T, e.pop2, e.pop2 + 0.4) : -0.12, p === "queca" ? 0.12 : 0.04] }), p === "queca" ? F("normal", "haut", "doux") : DOUX); R.push(m);
      if (p === "boulanger") { const u = T - e.c("boulanger"); R.push(gonflable("facteur", [0.6 + 0.35 * u, 4.6 + 1.6 * u, 3.4], 2.4 + 0.5 * u, EF, S_FACT, F("grand", "haut", "o", [0, 0.6]), 1, T, { vol: true, roul: 0.2 * Math.sin(T * 3) })); }
      return R;
    }
    case "ciel": return VOISINS.map((v) => voisinRond(T, v));
    case "arrosoir": return [arroseur(T), ...VOISINS.filter((v) => v.i % 2 === 0).map((v) => voisinRond(T, v))];
    case "oreilles": case "fuite": return groupe(c);
    case "vide": case "chaussons": return [mamieFrot(c, F5(e)), sportif(c)];
    case "penche": { const P = finFrot(F5(e)), k = k01(T, e.stop5 + 0.15, e.stop5 + 0.5); const ps = sta(T, P, 0.09, EM, { ...mains(T), roulis: -0.06 * k, tete: [0.2 * k, 0, -0.42 * k] }), o = pt(squelette(P, 0.09, ps, EM).tete, [-0.66, 0.3, 0.2]); return [mamieA(c, P, 0.09, saisir(P, 0.09, EM, ps, { d: o }, k), F("normal", k > 0.5 ? "haut" : "doux", "doux", [-0.6 * k, 0]))]; }
    case "poteau": { const P = finFrot(F5(e)), k = k01(T, e.entend, e.entend + 0.3), ry = 0.09 - 0.55 * k; return [sportif(c), mamieA(c, P, ry, sta(T, P, ry, EM, { ...mains(T), tete: [-0.3 * k, 0, 0.12 * k] }), k > 0.4 ? DOUX : F("normal", "haut", "doux"))]; }
    case "ombre": return [];
    case "porte": case "frigo": case "dedans": case "plats": case "decolle": case "dehaut": case "assvide": case "ettoi": case "arret": case "yeux": case "personne": case "soupe": return cuisine(c);
    case "dessous": case "ventre": case "coussin": case "chat": case "mains": case "grrr": case "demitour": case "nappe": case "envers": return sousLaTable(c);
    case "redescend": return redescend(c);
    case "tablee": case "nouvelle": case "amours": case "fige": case "fuite2": return convives(c);
    case "mini1": case "mini2": { // miniature : elle au premier plan, le facteur rond qui s'envole derrière
      const P: V3 = [0.1, 0, 3.2], q = p === "mini1" ? ([1.55, 5.65, -7] as V3) : ([-2.85, 5.75, -5] as V3); return [mamieA(c, P, 0.02, sta(1, P, 0.02, EM, { ...mains(1), tete: [0, -0.02, 0.07] }), DOUX), gonflable("facteur", q, p === "mini1" ? -0.3 : 0.35, EF, S_FACT, F("grand", "haut", "o", [0, 0.5]), 1, 1.3, { vol: true, roul: p === "mini1" ? -0.28 : 0.26 }), ...VOISINS.filter((v) => v.i % 5 !== 2).map((v) => voisinRond(1, v))];
    }
  }
  return [];
}
