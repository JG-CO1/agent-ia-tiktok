/** « Règle n°26 » (combine) — qui est là, plan par plan : le jeu de Bilal, papa, tonton, des habitants. PUR : tout est fonction de T. */
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import type { ActeurM } from "../atelier/persos";
import { PI, borne, fen, k01, lisse, mel, pt, sursaut, tr, type M4, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, bond, mainDe, melAngle, plante, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { F as Fc, BOUL, FACTEUR, FEMME, MAMIE, MARI, POTE, TEL, autre, bebe, bilal, deb, frere, habitant, infirmiere, mainSur, type Hab } from "./gens";
import { E, ECH, H, PAPA_C, dit, seg, type Donnees } from "./histoire";
import { LOIN } from "./lieux";
import { aOreille, add, axes, melRep, surSocle } from "./objets";

const B = ECH.bilal, P = ECH.papa;
const S = (T: number, w: number, g = 0) => Math.sin(T * w + g);
/** Table de la cuisine et sièges (plans assis). */
export const TABLE: V3 = [0, 0, 0.95], T_H = 1.18, SIEGE_B = 0.62, SIEGE_P = 0.46, SIEGE_D = 0.95;
export const PLACES = { papa: [0.84, 0, -0.18] as V3, bilal: [-0.88, 0, -0.18] as V3 };
export const TROIS_P = { tonton: [-1.36, 0, -0.18] as V3, bilal: [0, 0, -0.18] as V3, papa: [1.36, 0, -0.18] as V3 };
/** Chaise où papa s'endort, la nuit. */
export const DORT: V3 = [-0.62, 0, -0.35], DORT2: V3 = [-0.98, 0, -1.15];
/** Devant la porte : les deux frères, la valise, les deux socles. */
export const FF_T: V3 = [-1.24, 0, 0.4], FF_P: V3 = [1.24, 0, 0.4], VALISE: V3 = [0, 0, 0.78];
export const socleM = (c: 1 | -1): M4 => tr(null, [VALISE[0] + c * 0.38, 0.9, VALISE[2] - 0.02], [0, c * 0.16, 0], 0.84);
const tourne = <M extends { ry: number }>(m: M, ry: number, k: number): M => ({ ...m, ry: melAngle(m.ry, ry, k) });
/** Scène du couple, devant la photo. */
export const COUPLE: V3 = [0, 0, -12];
export const BORNE_M: V3 = [1.62, 0, -11.75];
export const borneM = (): M4 => tr(null, [BORNE_M[0], 1.32, BORNE_M[2]], [0, -0.35, 0]);
/** Devant la boulangerie. */
export const BOUL_P: V3 = [3.35, 0, -8.75], POTE_P: V3 = [3.35, 0, -6.75], CAISSE: V3 = [2.95, 0, -9.85];
export const caisseM = (): M4 => tr(null, [CAISSE[0], 1.12, CAISSE[2]], [0, -PI / 2 + 0.2, 0]);
/** Fils tendus au ras du sol (plan « lever les pieds ») : ligne z, hauteur. */
export const BAS_FILS: Array<[number, string]> = [[-21.6, "#E8413A"], [-19.7, "#2F7FE0"], [-17.9, "#37B45A"], [-16.1, "#F06AA8"]];
export const H_FIL = 0.3;
const bosse = (z: number) => BAS_FILS.reduce((m, [q]) => Math.max(m, (H_FIL + 0.12) * Math.exp(-(((z - q) / 0.17) ** 2))), 0);
/** Poteau où s'emmêle le chien. */
export const CHIEN_P: V3 = [-1.3, 0, -28.6];
/** Mamie saute à la corde : cadence. */
export const CORDE = { p: [1.2, 0, -26.2] as V3, T: 0.62 };
export const phaseCorde = (T: number) => (T / CORDE.T) % 1;
export const chienA = (T: number, t0: number): { p: V3; ry: number } => { const a = (T - t0) * 3.6; return { p: [CHIEN_P[0] + 0.75 * Math.cos(a), 0, CHIEN_P[2] + 0.75 * Math.sin(a)], ry: -a }; };

const assis = (T: number, h: number, ech: number, g: number, o: Partial<Pose> = {}): Pose => ({ ...assisSur(T, h, ech, g), ...o });
const SA = ["table", "chaise", "~coussin", "pied de table", "dossier", "meuble", "plan", "baignoire", "lit", "tete de lit"];
/** Papa dort debout : il penche, le fil le retient, il revient. */
const penche = (T: number): number => 0.3 * Math.cos(T * 3.0) * (0.75 + 0.25 * Math.cos(T * 0.7));
const DODO = Fc("ferme", "doux", "o");

export const photoCal: V3 = [-3.12, 2.42, 0.5];
/** Le calendrier que Bilal décroche : repère (bord haut), avancement. */
export function calendrierM(d: Donnees, T: number): M4 {
  const e = E(d), k = seg(d, T) === "savais" ? k01(T, e.leve - 0.35, e.leve + 0.25) : 0; return tr(null, [photoCal[0] + 0.03 + 0.42 * k, photoCal[1] - 0.95 * k, photoCal[2] + 0.12 * k], [0, PI / 2 - 0.25 * k, 0.1 * k + (seg(d, T) === "savais" ? 0.05 * sursaut(T, e.photo, 20, 0.2) : 0)]);
}
/** Repère du combiné dans la main des deux frères, du « Un » au « Trois ». */
function raccroche(d: Donnees, T: number, c: 1 | -1, M0: M4, p: V3, ry: number): { M: M4; g: number; d: number } {
  const e = E(d), a = k01(T, e.un - 0.12, e.un + 0.32), b = k01(T, e.deux - 0.12, e.deux + 0.34), z = borne((T - e.trois + 0.13) / 0.13) ** 2, dv: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const M1 = axes(null, [p[0] + dv[0] * 0.62, 1.78, p[2] + dv[2] * 0.62], [c * 0.35, 1, 0.1], [-c * 0.8, 0.1, -0.6]), Mt = surSocle(socleM(c)), M2 = tr(null, [0, 0.36, 0.02]).multiply(Mt);
  return { M: melRep(melRep(melRep(M0, M1, a), M2, b), Mt, z), g: 1 - k01(T, e.deux - 0.18, e.deux + 0.02), d: k01(T, e.un + 0.25, e.deux - 0.15) };
}

function plan(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = seg(d, T), u = T - e.c[s], k = H.k(d, T), R: ActeurM[] = [], add_ = (...a: ActeurM[]) => void R.push(...a);
  const foule = (L: Array<Omit<Hab, "quand">>, quand?: number) => add_(...L.map((h, i) => habitant({ ...h, quand: quand === undefined ? undefined : quand + 0.07 * i }, T)));
  switch (s) {
    case "debout": case "oreille": {
      const r = penche(T), p = PAPA_C, ry = -0.06; add_(frere("papa", p, ry, deb(p, ry, P, T, 0, { roulis: r, torse: 0.1 + 0.05 * S(T, 3.0, 1), tete: [0.1, 0.16 + 0.05 * S(T, 2.2), r * 0.7], bg: [0.05 + 0.1 * r, 0.1 + Math.max(0, r) * 0.8, -0.1], bd: [0.05, 0.1 + Math.max(0, -r) * 0.8, -0.1] }), DODO, T, { ouv: s === "debout" && S(T, 4.4) > 0 ? 1 : 0 }));
      if (s === "debout") { const q: V3 = [-1.02, 0, 0.8], m = k01(T, -0.1, 0.42), h = Math.exp(-T / 0.5) * S(T, 11), z = k01(T, 1.15, 1.5); add_(bilal(q, 0.2, deb(q, 0.2, B, T, 1, { torse: -0.03, roulis: -0.05 - 0.04 * h, tete: [mel(0.75, -0.12, k01(T, 0.35, 0.75)) + 0.1 * S(T, 7) * fen(T, 0.8, 0.95, 1.4, 1.7), 0.02, 0.1 * z], bg: [mel(-0.4, -1.42, m) + 0.1 * h, mel(0.1, 0.95, m), mel(-0.9, -0.3, m)], bd: [mel(-0.1, -0.5, z), mel(0.1, 0.42, z), mel(-0.2, -1.5, z)] }), Fc("normal", "haut", z > 0.5 ? "pince" : "ferme", [0, 0]), T)); }
      return R;
    }
    case "douche": {
      const p: V3 = [0, 0.25, -0.6], fr = S(T, 13); add_(frere("papa", p, 0, deb(p, 0, P, T, 0, { roulis: 0.05 * S(T, 6.5), torse: 0.05, tete: [0.08 * S(T, 3), 0.02, 0.06 * S(T, 6.5)], bd: [-2.55 + 0.12 * fr, 0.32, -1.75 + 0.2 * fr], bg: [-0.85, -0.3, -1.5 + 0.12 * fr] }), Fc("bas", "plat", "ferme"), T, { bain: true, plante: 0, toile: false, etat: { saisit: SA }, plus: (L, sq) => {
        const m = mainDe(sq, "d"); cy(L, [0, 0.1, 0.12], [0.08, 0.5, 0.08], "#C08A52", "bois", [0.5, 0, 0], m, undefined, false); bx(L, [0, 0.36, 0.0], [0.24, 0.26, 0.16], "#FFE27A", "laine", [0.5, 0, 0], m, undefined, false);
        for (let i = 0; i < 14; i++) sp(L, [-0.42 + 0.065 * (i % 14), 0.5 + 0.42 * Math.abs(S(i, 2.7)), 0.29], [0.14, 0.13, 0.08], "#FFFFFF", "laine", undefined, sq.torse); for (let i = 0; i < 6; i++) sp(L, [-0.3 + 0.12 * i, 0.98 + 0.05 * S(i, 3), 0.05 * S(i, 5)], [0.24, 0.2, 0.24], "#FFFFFF", "laine", undefined, sq.tete);
      } })); return R;
    }
    case "mange": {
      const p: V3 = [0, 0, -0.64], z = k01(T, e.trempe - 0.42, e.trempe) * (1 - 0.35 * k01(T, e.trempe + 0.25, e.trempe + 0.6)), po = assis(T, SIEGE_P, P, 0, { torse: 0.1 + 0.32 * z, roulis: -0.16 * z, tete: [0.0, 0.04 - 0.22 * z, -0.26 * z] });
      const c: V3 = [-0.12 + 0.05 * S(T, 5), mel(1.52, 1.6, z), 0.18]; add_(frere("papa", p, -0.34, saisir(p, -0.34, P, po, { d: c, g: [0.98, 1.34, 0.5] }), Fc("normal", z > 0.5 ? "haut" : "plat", z > 0.7 ? "o" : "ferme", [0.3 * z, 0.3 * z]), T, { posture: "assis", plante: 0, toile: false, barbe: 0.45, etat: { saisit: SA }, plus: (L, sq) => { const m = mainDe(sq, "d"); bx(L, [0.06, 0.02, 0.22], [0.05, 0.05, 0.5], "#D8E0E4", "metal", [0.5, -0.5, 0], m, undefined, false); sp(L, [-0.06, -0.1, 0.42], [0.18, 0.07, 0.22], "#D8E0E4", "metal", [0.5, -0.5, 0], m); } })); return R;
    }
    case "dort": {
      const p: V3 = [-0.12, 1.12, 1.66], q = 0.05 * S(T, 2.4); add_(frere("papa", p, 0, { y: 0, torse: 0.0, tete: [0.3, 0.14 + 0.03 * S(T, 2.4), -0.06], jg: [0, 0.03, 0.02], jd: [0, 0.03, 0.02], bg: [-0.12 + q, 0.2, -0.25], bd: [-0.4 + q, 0.02, -1.45] }, Fc("ferme", "doux", "o"), T, { tel: axes(null, [0.62, 1.34, -0.8], [0.06, 0, -1], [-1, 0.25, 0]), rx: -PI / 2, posture: "couche", ouv: S(T, 4.8) > 0 ? 1 : 0, plante: 0, toile: false, barbe: 0.6, etat: { enLair: true, saisit: SA } })); return R;
    }
    case "ne": {
      const p: V3 = [0.2, 0, -0.1], w = S(T, 2.7), po = deb(p, -0.05, P, T, 0, { roulis: 0.07 * w, torse: 0.02, tete: [-0.42, 0.28, 0.1 + 0.04 * w] }), M0 = berceuse(T, p);
      const q = saisir(p, -0.05, P, po, { d: pt(M0, [0.12, -0.12, 0.2]) }); add_(frere("papa", p, -0.05, q, Fc("bas", "doux", "sourire", [-0.3, 0.5], ["joues"]), T, { tel: "main", jeune: true, barbe: 0.012, plante: 0, toile: false, plus: (L) => bebe(L, M0, T) }), infirmiere([1.95, 0, -0.75], -0.35, T)); return R;
    }
    case "regle": {
      const j = trajet([[-1.6, -7.6], [-0.95, -2.5]], e.c.regle - 1.1, 2.3, { ryFin: 0.35 }), m = suit(j, T, B, undefined, { g: 1 }), h = k01(T, j.t1 - 0.1, j.t1 + 0.3), po = h > 0 ? { ...m.pose, tete: [mel(0, 0.1, h), -0.1 * h, 0.06 * h] as V3, bg: [mel(m.pose.bg[0], -1.95, h), 0.35 * h, mel(m.pose.bg[2] ?? 0, -0.2, h)] as Pose["bg"] } : m.pose; add_(bilal(m.p, m.ry, po, Fc("normal", h > 0.5 ? "haut" : "doux", h > 0.5 ? "pince" : "ferme"), T));
      foule([{ i: 1, p: [-3.0, 0, -9.5], ry: 0.5 }, { i: 2, p: [3.2, 0, -11], ry: -0.4 }, { i: 5, p: [-2.2, 0, -14.5], ry: 0.2 }, { i: 6, p: [2.0, 0, -17], ry: -0.2 }, { i: 7, p: [0.2, 0, -21], ry: 0 }]); return R;
    }
    case "raccroche": case "oublie": {
      const [cx, , cz] = COUPLE, pf: V3 = [cx - 0.88, 0, cz], pm: V3 = [cx + 0.76, 0, cz], ou = s === "oublie", o = ou ? k01(T, e.oublie, e.oublie + 0.3) : 0, l = ou ? k01(T, e.lache - 0.05, e.lache + 0.3) : 0, rec = ou ? 0.17 * k01(T, e.lache + 0.1, e.lache + 0.8) : 0;
      const main: V3 = [cx - 0.05, 1.12, cz + 0.24], q: V3 = [pf[0] - rec, 0, pf[2] - 0.12 * rec];
      const face = o > 0.5 ? Fc("grand", "haut", l > 0.6 ? "pince" : "ferme", [0.5, 0]) : Fc("joie", "doux", "sourire", [0, 0], ["joues"]); let po = deb(q, 0.12, ECH.femme, T, 2, { tete: [mel(0.3, 0.75, o), 0.02 - 0.05 * o, mel(-0.12, 0.08, o)], torse: -0.05 * l }); po = saisir(q, 0.12, ECH.femme, po, { g: l > 0.02 ? [mel(main[0], q[0] + 0.42, l), mel(1.12, 1.5, l), mel(main[2], cz + 0.52, l)] : add(main, [-0.08, 0.03, 0.03]) });
      add_(autre("femme", FEMME, ECH.femme, q, 0.12, po, face, T, { g: 0.9, tel: { c: "#E8413A", cote: -1 }, etat: { touche: ["mari"], recule: true } }));
      const a = ou ? 1 : k01(T, e.raccroche - 0.32, e.raccroche), M0 = aOreille(squelette(pm, -0.08, deb(pm, -0.08, ECH.mari, T, 0, { tete: [0.1, 0, 0.05] }), ECH.mari).tete, 1), Mt = surSocle(borneM()), haut = tr(null, [0, 0.4 * Math.sin(PI * a), 0.05 * Math.sin(PI * a)]).multiply(melRep(M0, Mt, a)), lb = ou ? k01(T, e.c.oublie, e.c.oublie + 0.35) : k01(T, e.raccroche + 0.35, e.raccroche + 0.7);
      const tq = mainSur(haut), pg: V3 = [mel(tq[0], cx + 1.35, lb), mel(tq[1], 1.0, lb), mel(tq[2], cz + 0.2, lb)], cherche = ou ? k01(T, e.lache + 0.15, e.lache + 0.6) : 0; let pp = deb(pm, -0.08, ECH.mari, T, 0, { roulis: ou ? 0 : -0.1 * a * (1 - lb), tete: [ou ? mel(0, -0.8, k01(T, e.oublie + 0.25, e.oublie + 0.6)) : mel(0.1, 0.55, a * (1 - lb)), mel(0, 0.12, a * (1 - lb)), 0] });
      pp = saisir(pm, -0.08, ECH.mari, pp, { d: cherche > 0.02 ? [mel(main[0], cx - 0.12, cherche), mel(1.12, 1.55, cherche), mel(main[2], cz + 0.75, cherche)] : add(main, [0.08, -0.03, 0]), g: pg });
      add_(autre("mari", MARI, ECH.mari, pm, -0.08, pp, ou ? (T > e.lache ? Fc("grand", "inquiet", "o", [-0.5, 0], ["sueur"]) : Fc("normal", "doux", "sourire", [-0.4, 0])) : Fc("normal", "doux", a > 0.6 ? "sourire" : "doux", [0.3, 0.2]), T, { g: 0.2, tel: { c: "#E8413A", M: haut }, etat: { touche: ["femme"], saisit: ["borne"] } }));
      foule([{ i: 2, p: [3.1, 0, -17.5], ry: -0.4 }, { i: 5, p: [-3.0, 0, -18.5], ry: 0.4 }, { i: 7, p: [2.4, 0, -23], ry: -0.2 }]); return R;
    }
    case "nez": {
      const p = BOUL_P, q = POTE_P, a = k01(T, e.nez - 0.34, e.nez), im = T > e.nez ? sursaut(T, e.nez, 20, 0.16) : 0, ryb = -PI / 2 + 0.25, ryp = -PI / 2 - 0.35, crie = T < e.nez - 0.3 ? 1 : 0;
      const t0 = deb(p, ryb, 1, T, 0, { tete: [0.1, 0.05, 0.05], torse: 0.05 }), M0 = aOreille(squelette(p, ryb, t0, 1).tete, -1), Mt = surSocle(caisseM()), M = tr(null, [0, 0.35 * Math.sin(PI * a), 0]).multiply(melRep(M0, Mt, a)), lb = k01(T, e.nez + 0.35, e.nez + 0.75), m = mainSur(M);
      let po = deb(p, ryb, 1, T, 0, { tete: [mel(0.15, -0.6, a * (1 - lb)), mel(0.02, 0.22, a * (1 - lb)), 0.05], torse: 0.06 + 0.12 * a * (1 - lb) + 0.03 * im, bg: [mel(-1.3, 0.25, k01(T, e.nez + 0.1, e.nez + 0.5)) + 0.22 * S(T, 15) * crie, 0.3, mel(-1.0, -1.45, k01(T, e.nez + 0.1, e.nez + 0.5))] }); po = saisir(p, ryb, 1, po, { d: lb > 0 ? [mel(m[0], p[0] - 0.1, lb), mel(m[1], 1.0, lb), mel(m[2], p[2] - 0.75, lb)] : m });
      add_(autre("boulanger", BOUL, 1, p, ryb, po, crie ? Fc("plisse", "colere", "force") : Fc("plisse", "colere", "pince", [0.2, 0]), T, { ouv: crie ? (Math.floor(T * 9) % 2 ? 2 : 1) : 0, tel: { c: "#37B45A", M }, etat: { saisit: ["caisse"] }, plus: moustache }));
      const v = k01(T, e.vide, e.vide + 0.35), h = T > e.nez && T < e.vide ? 1 : 0; const pq2 = deb(q, ryp, ECH.pote, T, 1, { tete: [mel(-0.35, 0.25, v), mel(0, 0.06, v) - 0.08 * h, mel(0.06, 0, v)], torse: -0.06 * h, bg: [-0.7 * (1 - v), 0.1, -1.0 * (1 - v) - 0.1] });
      add_(autre("pote", POTE, ECH.pote, q, ryp, pq2, v > 0.5 ? Fc("grand", "plat", "ferme", [0, 0]) : h ? Fc("grand", "inquiet", "o", [-0.2, 0]) : Fc("normal", "inquiet", "triste", [-0.3, 0]), T, { g: 0.1, tel: { c: "#37B45A", cote: 1 } })); return R;
    }
    case "bonjour": {
      const p: V3 = [3.35, 0, -9.05], ryb = -0.95, q1: [number, number] = [2.72, -7.02], j = trajet([[1.6, -3.4], q1], e.c.bonjour - 0.75, 2.6, { arrivee: e.main - 0.05, ryFin: PI + 0.95 }), m = suit(j, T, ECH.pote, undefined, { g: 1 }), o = k01(T, e.bras - 0.45, e.bras - 0.05), sr = T > e.main ? 1 : 0, dc = k01(T, e.connait - 0.1, e.connait + 0.35), t = k01(T, e.main - 0.12, e.main + 0.22), sec = 0.07 * S(T, 17) * fen(T, e.main + 0.2, e.main + 0.3, e.main + 1.0, e.main + 1.3);
      const poig: V3 = [2.86, 1.62 + sec, -8.1]; let pb = deb(p, ryb, 1, T, 0, { torse: -0.06 * o + 0.08 * dc, tete: [0.0, 0.02 + 0.12 * dc, 0.12 * dc], bg: [-1.2 * o, mel(0.1, 0.92, o), -0.25], bd: [-1.2 * o, mel(0.1, 0.92, o), -0.25] }); pb = saisir(p, ryb, 1, pb, { d: poig }, t);
      add_(autre("boulanger", BOUL, 1, p, ryb, pb, dc > 0.4 ? Fc("normal", "triste", "triste", [0, 0]) : sr ? Fc("grand", "haut", "sourire") : Fc("joie", "doux", "rire", [0, 0], ["joues"]), T, { plus: moustache, etat: { touche: ["pote"] } }));
      const parle = dit(d, T, 3, 13, 17); let pp = t > 0 ? { ...m.pose, tete: [0.0, 0.03 + 0.05 * S(T, 4) * parle, mel(0, 0.14, dc)] as V3, torse: 0.1 * t - 0.12 * dc } : m.pose; pp = saisir(m.p, m.ry, ECH.pote, pp, { d: add(poig, [0, 0, 0.12]) }, t); add_(autre("pote", POTE, ECH.pote, m.p, m.ry, pp, dc > 0.4 ? Fc("normal", "haut", "pince", [0, 0]) : Fc("normal", "doux", "doux"), T, { ouv: parle, g: 0.1, etat: { touche: ["boulanger"] } })); return R;
    }
    case "coup": {
      const j = trajet([[-0.35, -6.0], [-0.15, 2.8]], e.c.coup - 0.8, 2.2), m = suit(j, T, B, undefined, { g: 1 }), v = S(T, 1.7); add_(bilal(m.p, m.ry, { ...m.pose, tete: [0.5 * v, -0.12, 0] }, Fc("normal", "doux", "ferme", [0.4 * v, -0.2]), T));
      foule([{ i: 0, p: [-2.0, 0, -0.9], ry: 0.7 }, { i: 1, p: [2.05, 0, -2.0], ry: -0.7 }, { i: 2, p: [-2.9, 0, -4.2], ry: 0.5 }, { i: 3, p: [2.3, 0, -5.4], ry: -0.4 }, { i: 4, p: [-1.9, 0, -9.6], ry: 0.3 }, { i: 5, p: [2.8, 0, -10.6], ry: -0.4 }, { i: 6, p: [-2.6, 0, -15], ry: 0.3 }, { i: 7, p: [1.6, 0, -17], ry: -0.1 }]); return R;
    }
    case "pieds": {
      const V = 2.25, t0 = e.c.pieds - 0.9, sol = (_x: number, z: number) => bosse(z), jb = trajet([[-0.15, -24.6], [-0.15, -10]], t0, V), jf = trajet([[-1.65, -25.9], [-1.65, -11]], t0, V * 1.02), mb = suit(jb, T, B, sol, { g: 1, amp: 1.2 }), mf = suit(jf, T, 1, sol, { g: 2 });
      add_(bilal([mb.p[0], 0, mb.p[2]], mb.ry, { ...mb.pose, y: (mb.pose.y ?? 0) + mb.p[1] / B, tete: [0.1 * S(T, 5), 0.24, 0], bg: [mb.pose.bg[0] - 0.4, 0.75, -0.5], bd: [mb.pose.bd[0] - 0.4, 0.75, -0.5] }, Fc("bas", "haut", "pince", [0, 0.5]), T));
      add_(autre("facteur", FACTEUR, 1, [mf.p[0], 0, mf.p[2]], mf.ry, { ...mf.pose, y: (mf.pose.y ?? 0) + mf.p[1], tete: [-0.1, 0.25, 0] }, Fc("bas", "inquiet", "o", [0, 0.5], ["sueur"]), T, { g: 0.6, plus: (L, sq) => { bx(L, [0.55, 0.05, 0.12], [0.24, 0.62, 0.72], "#8A5230", "cuir", undefined, sq.torse, undefined, false); for (let i = 0; i < 4; i++) bx(L, [0.55, 0.42, -0.1 + i * 0.14], [0.2, 0.24, 0.04], ["#FFFFFF", "#FFE9B0", "#D8ECFA", "#FFFFFF"][i], "papier", [0.1, 0, 0.1], sq.torse, undefined, false); bx(L, [0, 0.5, 0.29], [0.09, 1.2, 0.02], "#6A3E26", "cuir", [0, 0, -0.75], sq.torse, undefined, false); } }));
      const n = Math.floor(T / CORDE.T), b = bond(T, n * CORDE.T + 0.2, 0.36), p = CORDE.p; add_(autre("mamie", MAMIE, ECH.mamie, [p[0], b.y, p[2]], -0.25, plante([p[0], b.y, p[2]], -0.25, ECH.mamie, { ...deb(p, -0.25, ECH.mamie, T, 0), y: -0.05 - 0.4 * b.plie, torse: 0.05, tete: [0.1, -0.05, 0], bg: [-0.35, 0.5, -0.9], bd: [-0.35, 0.5, -0.9] }), Fc("joie", "haut", "rire", [0, 0], ["joues"]), T, { etat: { enLair: true } })); return R;
    }
    case "jamais": {
      const q = PLACES.bilal, p = PLACES.papa, oc = 0.02 * S(T, 1.8), z = k01(T, e.ecoute - 0.1, e.ecoute + 0.35); add_(frere("papa", p, -0.05, saisir(p, -0.05, P, assis(T, SIEGE_P, P, 0, { torse: 0.1, tete: [0.1, 0.14 + oc + 0.05 * z, 0.05 + 0.1 * z] }), { d: [p[0] - 0.42, 1.33, 0.72], g: mel(0, 1, z) > 0.02 ? pt(aOreille(squelette(p, -0.05, assis(T, SIEGE_P, P, 0, { torse: 0.1, tete: [0.1, 0.14 + oc + 0.05 * z, 0.05 + 0.1 * z] }), P).tete), [0, 0.1, -0.24]) : [p[0] + 0.42, 1.33, 0.72] }), Fc(z > 0.4 ? "ferme" : "bas", "triste", "ferme", [0, 0.4], ["cernes"]), T, { posture: "assis", etat: { saisit: SA } }));
      const po = assis(T, SIEGE_B, B, 1, { torse: 0.32, tete: [0.62 + 0.04 * S(T, 1.3), 0.0, 0.16] }), sq = squelette(q, 0.12, po, B); add_(bilal(q, 0.12, saisir(q, 0.12, B, po, { g: pt(sq.tete, [0.34, 0.0, 0.42]), d: pt(sq.tete, [-0.36, -0.02, 0.4]) }), Fc("normal", "inquiet", "ferme", [0.4, 0]), T, { ou: "maison", posture: "assis", etat: { saisit: SA } })); return R;
    }
    case "qui": {
      const q = PLACES.bilal, p = PLACES.papa, tt = k01(T, e.tourne, e.tourne + 0.4), pz = k01(T, e.pousse - 0.1, e.pousse + 0.3), a = dit(d, T, 5, 15, 16), b = dit(d, T, 5, 12, 14), av = k01(T, e.c.qui + 0.2, e.c.qui + 0.7) * (1 - k01(T, e.personne, e.personne + 0.4));
      add_(frere("papa", p, -0.12, saisir(p, -0.12, P, assis(T, SIEGE_P, P, 0, { torse: 0.1 + 0.1 * pz, tete: [mel(0.12, -0.72, tt) + 0.75 * k01(T, e.pousse + 0.45, e.pousse + 0.9), 0.06 + 0.1 * k01(T, e.pousse + 0.45, e.pousse + 0.9), 0.02] }), { d: assiette(d, T), g: [p[0] + 0.42, 1.33, 0.72] }), Fc(T > e.pousse + 0.5 ? "bas" : "normal", T > e.personne - 0.1 && T < e.pousse + 0.5 ? "plat" : "triste", a ? "o" : "ferme", [-0.3 * tt, 0], ["cernes"]), T, { ouv: a, posture: "assis", etat: { saisit: SA } }));
      const po = assis(T, SIEGE_B, B, 1, { torse: 0.16 + 0.2 * av - 0.12 * pz, tete: [mel(0.55, 0.72, av), mel(0.02, -0.08, av) + 0.22 * pz, 0.1 * av] }); add_(bilal(q, 0.16, saisir(q, 0.16, B, po, { g: [mel(-0.4, 0.06, av), mel(1.3, 1.62, av), 0.62], d: [q[0] - 0.38, 1.3, 0.62] }), Fc(pz > 0.6 ? "bas" : "grand", b ? "haut" : "inquiet", b ? "o" : pz > 0.6 ? "triste" : "ferme", [0.4, 0]), T, { ou: "maison", ouv: b, posture: "assis", etat: { saisit: SA } })); return R;
    }
    case "nuit": case "truc": {
      const p: V3 = s === "nuit" ? DORT : DORT2, pris = s === "truc" ? 1 : k01(T, e.pris - 0.05, e.pris + 0.6), po = assis(T, SIEGE_P, P, 0, { torse: 0.02, roulis: s === "nuit" ? -0.07 : 0.08, tete: [0.1, 0.24 + 0.03 * S(T, 2), s === "nuit" ? -0.24 : 0.2], bg: [-0.5, 0.05, -0.8], bd: [-0.5, 0.05, -0.8] }), sqp = squelette(p, 0.05, po, P), M0 = aOreille(sqp.tete, 1);
      if (s === "nuit") {
        const j = trajet([[2.0, 0.6], [1.35, -0.2], [0.79, -0.42]], e.c.nuit - 0.25, 1.4, { arrivee: e.decolle - 0.25, ryFin: -0.95 }), tn = k01(T, e.pris + 0.1, e.pris + 0.6), m = tourne(suit(j, T, B, undefined, { g: 1, amp: 0.4 }), 0.02, tn), av = k01(T, e.decolle - 0.35, e.decolle + 0.1), base = { ...m.pose, tete: [mel(0, 0.2, av) * (1 - tn), mel(0.05, -0.04, av), 0.05] as V3, bg: [mel(-0.9, -1.2, av), 0.1, -1.0] as Pose["bg"], bd: [mel(-0.9, -1.2, av), 0.1, -1.0] as Pose["bd"] }, Mb = aOreille(squelette(m.p, m.ry, base, B).tete, 1).multiply(tr(null, [0, 0, 0], [0, 0, 0], 1.12)), M = melRep(M0, Mb, pris), c = pt(M, [0, 0.14, -0.2]), c2 = pt(M, [0, -0.18, -0.2]);
        add_(frere("papa", p, 0.05, po, DODO, T, { posture: "assis", tel: M, plante: 1, toile: false, ouv: S(T, 3.4) > 0 ? 1 : 0, etat: { saisit: SA, touche: ["bilal"] } }), bilal(m.p, m.ry, saisir(m.p, m.ry, B, base, { d: c, g: c2 }, av * (1 - 0) ), Fc("grand", "haut", pris > 0.3 ? "o" : "pince", [-0.3, 0]), T, { ou: "nuit", etat: { touche: ["papa"], recule: true } })); return R;
      }
      const q: V3 = [0.62, 0, 0.75], ry = -0.28, tw = 0.5 * S(T, 2.6), b0 = deb(q, ry, B, T, 1, { torse: 0.03, tete: [0.12 + 0.06 * tw, 0.12 + 0.04 * S(T, 2.1), -0.08], roulis: 0.03 * tw }), Mq = aOreille(squelette(q, ry, b0, B).tete, 1).multiply(tr(null, [0, 0, 0], undefined, 1.15)); add_(frere("papa", p, 0.35, po, DODO, T, { posture: "assis", tel: null, creux: true, plante: 0, toile: false, etat: { saisit: SA } }), bilal(q, ry, saisir(q, ry, B, b0, { g: mainSur(Mq), d: doigt(T, q, ry) }), Fc("bas", "doux", "doux", [-0.2, 0.4]), T, { ou: "nuit", tel: Mq })); return R;
    }
    case "coupe": {
      const q: V3 = [-1.02, 0, 0.9], ry = 0.42, b = dit(d, T, 6, 15, 20), a = dit(d, T, 6, 11, 14), et = k01(T, e.toi - 0.1, e.toi + 0.3), r = k01(T, e.sursaut + 0.2, e.sursaut + 0.5), b0 = deb(q, ry, B, T, 1, { torse: 0.02 + 0.05 * et, tete: [0.18, -0.02 + 0.05 * S(T, 5) * b, 0.1 * et], bd: [mel(-0.2, -1.0, r), mel(0.1, 0.25, r), mel(-0.4, -1.3, r) + 0.15 * S(T, 6) * b] }), M = aOreille(squelette(q, ry, b0, B).tete, 1).multiply(tr(null, [0, 0, 0], undefined, 1.15));
      add_(bilal(q, ry, saisir(q, ry, B, b0, { g: mainSur(M) }), Fc("grand", et > 0.4 ? "haut" : "inquiet", b ? "o" : "ferme", [0.3, 0]), T, { ou: "nuit", ouv: b, tel: M }));
      const t: V3 = [LOIN[0] + 0.12, 0, LOIN[2] + 0.35], js = sursaut(T, e.sursaut, 15, 0.22), sa = k01(T, e.sursaut - 0.04, e.sursaut + 0.12), ec = k01(T, e.toi - 0.4, e.toi + 0.4); add_(frere("tonton", t, -0.3, deb(t, -0.3, P, T, 0, { torse: mel(0.16, -0.1, sa) - 0.08 * js, tete: [mel(0, -0.15, sa), mel(0.36, -0.08, sa) - 0.1 * js, 0.12 * ec], bg: [-1.3 * sa * (1 - 0.6 * ec), 0.4 * sa, -0.7 - 0.3 * ec], bd: [-0.3, 0.1, -0.4] }), sa > 0.5 ? Fc("grand", "haut", a ? "o" : "ferme") : Fc("ferme", "doux", "ferme"), T, { ouv: a, sansManteau: true, etat: { recule: true } })); return R;
    }
    case "frere": {
      const p = PAPA_C, a = dit(d, T, 6, 21, 22), b = k01(T, e.frere + 0.7, e.frere + 1.2); add_(frere("tonton", p, -0.04, deb(p, -0.04, P, T, 0, { torse: 0.04, tete: [0.0, mel(-0.03, 0.16, b), -0.04], bg: [-0.15, 0.08, -0.3], bd: [-0.1, 0.08, -0.25] }), Fc(b > 0.6 ? "bas" : "normal", "triste", a ? "o" : "ferme", [0, b > 0.6 ? 0.4 : 0], ["cernes"]), T, { ouv: a, sansManteau: true })); return R;
    }
    case "savais": {
      const q: V3 = [-2.05, 0, -0.5], C = calendrierM(d, T), v = k01(T, e.leve + 0.1, e.leve + 0.5), ry = 0.62, b0 = deb(q, ry, B, T, 1, { torse: 0.02, tete: [mel(-0.55, -0.85, k01(T, e.photo - 0.3, e.photo + 0.1)), -0.12, 0.08 * v] }), M = aOreille(squelette(q, ry, b0, B).tete, 1).multiply(tr(null, [0, 0, 0], undefined, 1.15)); add_(bilal(q, ry, saisir(q, ry, B, b0, { g: mainSur(M), d: pt(C, [0.36, -0.7, 0.05]) }), Fc("grand", v > 0.5 ? "haut" : "inquiet", v > 0.5 ? "o" : "ferme", [-0.4, -0.1]), T, { ou: "nuit", tel: M, etat: { saisit: SA } })); return R;
    }
    case "gueule": case "aucun": {
      const v = s === "gueule" ? lisse(borne((T - e.c.gueule) / (e.c.aucun - e.c.gueule))) : 1, w = k01(T, e.descend, e.hesite - 0.1) * (1 - k01(T, e.remonte, e.remonte + 0.5)), tr_ = w > 0.6 ? 0.012 * S(T, 31) : 0;
      for (const id of ["papa", "tonton"] as const) {
        const c = id === "papa" ? 1 : -1, p: V3 = [-c * 0.95, 0, 0.1], ry = -c * 0.6, base = deb(p, ry, P, T, 0, { torse: -0.05 + 0.08 * w, tete: [-c * 0.1, 0.1 + 0.08 * w + 0.03 * S(T, 1.7), c * 0.04], [c > 0 ? "bd" : "bg"]: [-0.42, -0.1, -1.25] }), M0 = aOreille(squelette(p, ry, base, P).tete, c);
        const Mt = surSocle(socleD(c)), M2 = tr(null, [0, 0.2 + tr_, 0]).multiply(Mt), M = melRep(M0, M2, w); const pose = saisir(p, ry, P, base, c > 0 ? { g: mainSur(M) } : { d: mainSur(M) });
        add_(frere(id, p, ry, pose, w > 0.3 ? Fc("bas", "triste", "pince", [-c * 0.3, 0.4], ["cernes"]) : Fc(v < 0.3 ? "plisse" : "bas", v < 0.3 ? "colere" : "triste", v < 0.3 ? "pince" : "ferme", [-c * 0.3, 0.2]), T, { tel: M, barbe: mel(0.03, id === "papa" ? 1 : 0.62, v), plante: 0, toile: false, jeune: v < 0.55, sansManteau: true, etat: { saisit: ["mur"] } }));
      } return R;
    }
    case "pates": {
      const q: V3 = [-1.0, 0, 0.8], ry = 0.34, h = k01(T, e.baisse, e.baisse + 0.7), po = deb(q, ry, P, T, 0, { torse: 0.03 + 0.1 * h, tete: [0.1, mel(-0.04, 0.36, h) + 0.03 * S(T, 7) * h, -0.05], bg: [-0.2, 0.08, -0.3], bd: [-0.15, 0.08, -0.3] }), sq = squelette(q, ry, po, P), z = k01(T, e.pates - 0.15, e.pates + 0.45);
      add_(frere("tonton", q, ry, saisir(q, ry, P, po, { g: pt(sq.tete, [0.12, -0.18, 0.62]) }, z), Fc(h > 0.5 ? "ferme" : "normal", "triste", z > 0.4 ? "sourire" : "ferme", [0.2, 0], [], z > 0.2 ? 1 : 0), T, { sansManteau: true }));
      const t: V3 = [LOIN[0] + 0.1, 0, LOIN[2] + 0.4], b = dit(d, T, 8, 7, 11), b0 = deb(t, -0.25, B, T, 1, { tete: [-0.05, 0.04 * S(T, 6) * b, 0.05], bd: [-0.8 + 0.2 * S(T, 5) * b, 0.2, -1.1] }), M = aOreille(squelette(t, -0.25, b0, B).tete, 1).multiply(tr(null, [0, 0, 0], undefined, 1.15)); add_(bilal(t, -0.25, saisir(t, -0.25, B, b0, { g: mainSur(M) }), Fc("normal", "doux", b ? "o" : "sourire", [0, 0], ["joues"]), T, { ou: "nuit", ouv: b, tel: M })); return R;
    }
    case "sonne": case "la": {
      const j = trajet([[2.0, 3.4], [1.28, -0.7]], e.c.sonne + 0.35, 3.6, { arrivee: e.c.la - 0.12, ryFin: -2.2 }), m = suit(j, T, B, undefined, { g: 1, amp: 1.3 }), la = s === "la", o = la ? k01(T, e.ouvre, e.ouvre + 0.42) : 0;
      if (!la) { const js = sursaut(T, e.sonne, 14, 0.2) * (T > e.sonne ? 1 : 0); add_(bilal(m.p, m.ry, { ...m.pose, tete: [m.enMarche ? 0 : -0.6, -0.12 - 0.08 * js, 0] }, Fc("grand", "haut", "o"), T, { ou: "maison" })); }
      else { const q: V3 = [1.28, 0, -0.7], ry = mel(-2.2, -0.68, o), po = deb(q, ry, B, T, 1, { tete: [mel(0, -0.3, k01(T, e.ouvert - 0.2, e.ouvert + 0.2)), -0.08, 0.06], torse: -0.04 }); add_(bilal(q, ry, saisir(q, ry, B, po, { d: [mel(0.62, 1.2, o), 1.3, mel(-1.2, 0.0, o)] }, 1 - k01(T, e.ouvre + 0.45, e.ouvre + 0.8)), Fc("grand", "haut", "sourire", [-0.3, 0], ["joues"]), T, { ou: "maison", etat: { recule: true, saisit: ["porte", "cadre"] } })); }
      const p: V3 = [-1.36, 0, 1.0], js = T > e.sonne ? sursaut(T, e.sonne, 13, 0.25) : 0, tt = k01(T, e.sonne, e.sonne + 0.35), ryp = la ? mel(0.55, 0.95, k01(T, e.ouvre, e.ouvre + 0.6)) : 0.55, cho = la ? k01(T, e.ouvert - 0.1, e.ouvert + 0.3) : 0; let pp = deb(p, ryp, P, T, 0, { torse: -0.04 * js - 0.06 * cho, tete: [la ? 0.2 : mel(-0.2, 0.62, tt), 0.02 - 0.06 * js, 0], bd: [-0.85, 0.05, -1.05], bg: [-0.25, 0.1, -0.4] });
      add_(frere("papa", p, ryp, pp, Fc(cho > 0.4 ? "grand" : "normal", "haut", cho > 0.4 ? "o" : "ferme", [0.3, 0]), T, { toile: false, plus: (L, sq) => { cuillere(L, mainDe(sq, "d")); tablier(L, sq); } }));
      if (la) { const t: V3 = [0.05, 0, -3.25], a = k01(T, e.tel - 0.1, e.tel + 0.3); add_(frere("tonton", t, -0.02, deb(t, -0.02, P, T, 0, { torse: 0.02, tete: [-0.12 * a, 0.04 + 0.04 * a, 0.06 * a], bg: [0.02, 0.1, -0.06], bd: [-0.1, 0.12, -0.25] }), Fc("normal", "triste", a > 0.5 ? "pince" : "ferme", [-0.2, 0], ["joues"]), T, { plus: (L, sq) => neigeEpaules(L, sq.torse, sq.tete) })); }
      return R;
    }
    case "bon": case "ensemble": case "trois": {
      const rac = s !== "bon", fini = T > e.trois, leve = k01(T, e.trois + 0.45, e.trois + 0.75), hoche = 0.12 * S(T, 9) * fen(T, e.un - 0.75, e.un - 0.6, e.un - 0.2, e.un - 0.05);
      for (const id of ["tonton", "papa"] as const) {
        const c = id === "papa" ? 1 : -1, p = c > 0 ? FF_P : FF_T, ry = -c * 0.7, dq = c > 0 ? dit(d, T, 9, 15, 16) : dit(d, T, 9, 11, 14), non = c > 0 ? 0.16 * S(T, 10) * fen(T, e.non, e.non + 0.12, e.non + 0.8, e.non + 1.0) : 0, base: Partial<Pose> = { torse: 0.03 + (rac ? 0.05 * k01(T, e.deux - 0.1, e.trois) * (1 - k01(T, e.trois + 0.35, e.trois + 0.7)) : 0) - 0.12 * leve, tete: [-c * (0.3 - 0.0) * (1 - leve) + non, 0.02 + hoche + (rac ? 0.07 * k01(T, e.deux, e.trois) * (1 - leve) : 0) - 0.5 * leve, 0], bg: [-0.15, 0.1, -0.3], bd: [-0.15, 0.1, -0.3] };
        const po = deb(p, ry, P, T, c, base), M0 = aOreille(squelette(p, ry, po, P).tete, c), r = rac ? raccroche(d, T, c, M0, p, ry) : null, h = rac && T > e.un - 0.15, lb = k01(T, e.trois + 0.3, e.trois + 0.65), near = c > 0 ? "g" : "d", far = c > 0 ? "d" : "g"; let pose = po;
        if (r && h) { const m1 = pt(r.M, [0, 0.14, -0.2]), m2 = pt(r.M, [0, -0.12, -0.2]); const kn = k01(T, e.un - 0.18, e.un - 0.02) * r.g, kf = r.d * (1 - lb); if (kn > 0.02) pose = saisir(p, ry, P, pose, { [near]: m1 }, kn); if (kf > 0.02) pose = saisir(p, ry, P, pose, { [far]: m2 }, kf); }
        const f = leve > 0.5 ? Fc("grand", "haut", "sourire", [0, -0.4], ["joues"]) : fini ? Fc("bas", "doux", "ferme") : dq ? Fc("normal", "triste", "o", [0, 0]) : Fc(rac && T > e.deux ? "bas" : "normal", rac ? "doux" : "triste", hoche ? "doux" : "ferme", [0, 0]);
        add_(frere(id, p, ry, pose, f, T, { tel: h && r ? r.M : "oreille", creux: h, toile: false, plante: c > 0 && !h ? 1 : 0, ouv: dq, etat: { saisit: ["~valise"] } }));
      }
      const q: V3 = [0, 0, -1.35], bo = dit(d, T, 10, 0, 5), tq = s === "bon" ? mel(-0.7, 0.7, k01(T, e.non - 0.25, e.non + 0.05)) : 0, n = T > e.deux ? 2 : T > e.un ? 1 : 0, cad = Math.max(sursaut(T, e.un, 11, 0.14), sursaut(T, e.deux, 11, 0.14), 0);
      const ha = rac ? k01(T, e.ben - 0.05, e.ben + 0.3) * (1 - k01(T, e.un - 0.3, e.un - 0.1)) : 0, bt = rac ? k01(T, e.un - 0.2, e.un) * (1 - leve) : 0; add_(bilal(q, 0, deb(q, 0, B, T, 1, { torse: -0.02 + 0.05 * cad, tete: [tq, -0.04 + 0.14 * cad - 0.4 * leve, 0], bg: [-0.95 * ha - 1.7 * bt + 0.5 * cad * bt - 2.4 * leve, 0.5 * ha + 0.35 * bt + 0.3 * leve, -0.9 * ha - 0.3 * bt - 0.3 * leve], bd: [-0.95 * ha - 1.7 * bt + 0.5 * cad * bt - 2.4 * leve, 0.5 * ha + 0.35 * bt + 0.3 * leve, -0.9 * ha - 0.3 * bt - 0.3 * leve] }), leve > 0.5 ? Fc("grand", "haut", "rire", [0, -0.3], ["joues"]) : Fc("normal", rac ? "haut" : "inquiet", bo ? "o" : n ? "pince" : "ferme", [s === "bon" ? tq * 0.6 : 0, 0]), T, { ou: "maison", ouv: leve > 0.5 ? 0 : bo }));
      foule(FOULE, e.trois + 0.75); return R;
    }
    case "temps": case "calin": {
      const w = 0.04 * S(T, 2.6), z = s === "calin" ? 1 : k01(T, e.c.temps, e.temps); for (const id of ["tonton", "papa"] as const) { const c = id === "papa" ? 1 : -1, p: V3 = [c * mel(0.78, 0.62, z), 0, 0.5 + c * 0.3 * z], ry = -c * mel(1.0, 1.1, z), pat = 0.09 * Math.max(0, S(T, 9)) * (c > 0 ? 1 : 0); add_(frere(id, p, ry, deb(p, ry, P, T, c, { torse: 0.06, roulis: w, tete: [c * 0.5, 0.02, 0], bg: [-1.33 - c * 0.22 + pat, c > 0 ? 0.16 : -0.3, -0.75], bd: [-1.33 - c * 0.22 + pat, c > 0 ? -0.3 : 0.16, -0.75] }), Fc("ferme", "doux", "sourire", [0, 0], ["joues"], 1), T, { tel: null, creux: true, toile: false, plante: 0, etat: { touche: ["papa", "tonton", "bilal"], recule: true } })); }
      const q: V3 = [-1.62, 0, 1.15], ha = 0.1 * Math.abs(S(T, 7)); add_(bilal(q, 0.5, deb(q, 0.5, B, T, 1, { torse: -0.03, tete: [mel(0.5, -0.25, k01(T, e.c.calin + 0.9, e.c.calin + 1.3)), -0.08, 0.1], bg: [-1.35 + ha, 0.05, -0.95], bd: [-1.35 + ha, 0.05, -0.95] }), Fc("joie", "haut", "rire", [0, 0], ["joues"]), T, { ou: "maison", ouv: 0 })); foule(s === "temps" ? FOULE_L : FOULE, e.trois + 0.75); return R;
    }
    case "abonne": case "question": {
      const Q = TROIS_P, m = (g: number, w = 2.4) => { const x = (T * w * 0.16 + g) % 1; return lisse(borne(x < 0.5 ? x * 2.6 : (1 - x) * 2.6)); }, rit = 0.03 * S(T, 14);
      const mangeur = (id: "papa" | "tonton", g: number): void => { const p = Q[id], c = id === "papa" ? 1 : -1, h = m(g), ry = -c * 0.22, reg = s === "question" ? 0.35 * S(T, 0.9, c) : -c * 0.45; const po = assis(T, SIEGE_P, P, g, { torse: 0.12 + 0.05 * h, tete: [reg, 0.1 + rit * 0.6, 0.04 * S(T, 2.2, g)] }), sq = squelette(p, ry, po, P), f: V3 = pt(sq.tete, [-0.02, -0.02, 0.72]), as: V3 = [p[0] - 0.12, 1.46, 0.74]; add_(frere(id, p, ry, saisir(p, ry, P, po, { d: [mel(as[0], f[0], h), mel(as[1], f[1], h), mel(as[2], f[2], h)], g: [p[0] + 0.42, 1.34, 0.62] }), h > 0.75 ? Fc("joie", "doux", "o", [0, 0], ["joues"]) : Fc("joie", "doux", "rire", [0, 0], ["joues"]), T, { tel: null, creux: true, toile: false, plante: 0, sansManteau: true, posture: "assis", ouv: 0, etat: { saisit: SA, touche: ["papa", "tonton", "bilal"] }, plus: (L, sq2) => fourchette(L, mainDe(sq2, "d"), h > 0.15 && h < 0.99) })); };
      mangeur("tonton", 0.15); mangeur("papa", 0.62);
      if (s === "abonne") { const p = Q.bilal, c = k01(T, e.demain - 0.1, e.demain + 0.25), po = assis(T, SIEGE_D, B, 1, { torse: 0.08, tete: [0.12 * S(T, 1.7), 0.02 + rit, 0.06 * c] }); add_(bilal(p, 0, saisir(p, 0, B, po, { d: [mel(-0.36, -0.62, c), mel(1.34, 1.78, c) + 0.05 * S(T, 9) * c, 0.6], g: [0.34, 1.34, 0.6] }), Fc("joie", "haut", "sourire", [0, 0], ["joues"]), T, { ou: "maison", posture: "assis", etat: { saisit: SA, touche: ["papa", "tonton", "bilal"] } })); }
      else { const p: V3 = [0, 0, 2.55], h = k01(T, e.tend - 0.35, e.tend + 0.15), M = offert(T, h), po = deb(p, 0, B, T, 1, { torse: 0.1 * h, tete: [0, 0.0 - 0.03 * h, 0.1 * h * (1 + 0.3 * S(T, 2))], bg: [-0.1, 0.12, -0.2] }); add_(bilal(p, 0, saisir(p, 0, B, po, { d: pt(M, [0, 0, -0.2]) }), Fc("normal", h > 0.5 ? "haut" : "doux", "doux", [0, 0], ["joues"]), T, { ou: "maison", tel: M, c: "#E8413A" })); }
      return R;
    }
  }
  return R;
}
/** Le combiné rouge que Bilal nous tend. */
export const offert = (T: number, h: number): M4 => axes(null, [mel(-0.5, -0.44, h), mel(1.0, 1.16, h) + 0.02 * S(T, 2.3), mel(2.95, 3.2, h)], [0.55, 0.85, 0.0], [0.15, -0.1, 1]);
/** Bébé bercé dans le bras droit. */
export const berceuse = (T: number, p: V3): M4 => tr(null, [p[0] - 0.2, 1.62 + 0.03 * S(T, 2.7), p[2] + 0.52], [-0.35, 0.12, PI - 0.0 + 0.2 + 0.05 * S(T, 2.7)], [1, -1, 1]);
/** Le doigt de Bilal, où s'enroule le fil. */
export const doigt = (T: number, q: V3, ry: number): V3 => { const v: V3 = [-0.12 + 0.05 * S(T, 2.6), 1.3 + 0.05 * S(T, 5.2), 0.5]; return [q[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), v[1], q[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)]; };
/** Socles posés sur un tabouret, devant chacun des deux frères (cuisines dos à dos). */
export const socleD = (c: 1 | -1): M4 => tr(null, [-c * 1.42, 0.92, 0.92], [0, -c * 0.35, 0]);
/** L'assiette que papa pousse vers Bilal (point où il la tient). */
export function assiette(d: Donnees, T: number): V3 { const e = E(d), k = k01(T, e.pousse - 0.02, e.pousse + 0.3); return [mel(0.38, -0.12, k), 1.33, 0.86]; }
const FOULE: Array<Omit<Hab, "quand">> = [{ i: 0, p: [-3.0, 0, -4.4], ry: 0.6, geste: "serre", vers: [-1.4, 1.8, -5.6] }, { i: 5, p: [-1.55, 0, -5.9], ry: -0.5, geste: "serre", vers: [-3, 1.8, -4.4] }, { i: 1, p: [2.9, 0, -4.9], ry: -0.5, geste: "leve", vers: [1.4, 5, -3] }, { i: 6, p: [1.7, 0, -8.4], ry: -0.1, geste: "leve", vers: [0, 6, -4] }, { i: 3, p: [-2.6, 0, -10.5], ry: 0.3, geste: "leve", vers: [0, 6, -6] }, { i: 2, p: [3.1, 0, -11.5], ry: -0.4, geste: "serre", vers: [1.7, 1.8, -8.4] }];
const FOULE_L: Array<Omit<Hab, "quand">> = [...FOULE, { i: 4, p: [-2.75, 0, -0.6], ry: 0.7, geste: "leve", vers: [0, 6, -4] }, { i: 7, p: [2.7, 0, -1.4], ry: -0.7, geste: "leve", vers: [0, 6, -4] }];

// ------------------------------------------------------------------ Petits accessoires portés
const N = false as const;
type Sq = ReturnType<typeof squelette>;
function moustache(L: ListeO, sq: Sq): void { for (const s of [-1, 1]) { bx(L, [s * 0.14, 0.225, 0.44], [0.28, 0.11, 0.08], "#A8602E", "laine", [0, 0, -s * 0.2], sq.tete, undefined, N); sp(L, [s * 0.29, 0.21, 0.43], [0.12, 0.12, 0.09], "#B8703A", "laine", undefined, sq.tete); } }
function tablier(L: ListeO, sq: Sq): void { bx(L, [0, 0.36, 0.28], [0.7, 0.72, 0.03], "#F6EFDC", "tissu", undefined, sq.torse, undefined, N); bx(L, [0, -0.28, 0.27], [0.8, 0.56, 0.04], "#F6EFDC", "tissu", undefined, sq.bassin, undefined, N); bx(L, [0, 0.12, 0], [0.97, 0.07, 0.56], "#D8443A", "tissu", undefined, sq.torse, undefined, N); sp(L, [0.16, 0.3, 0.3], [0.16, 0.13, 0.02], "#D8442A", "mat", undefined, sq.torse); }
function cuillere(L: ListeO, m: M4): void { bx(L, [0, 0.06, 0.3], [0.06, 0.06, 0.7], "#B8804A", "bois", [-0.35, 0, 0], m, undefined, N); sp(L, [0, 0.21, 0.68], [0.2, 0.08, 0.26], "#C89058", "bois", [-0.35, 0, 0], m); }
function fourchette(L: ListeO, m: M4, pleine: boolean): void { bx(L, [0, 0.02, 0.16], [0.04, 0.04, 0.42], "#D8E0E4", "metal", [-0.2, 0, 0], m, undefined, N); for (const x of [-0.05, 0, 0.05]) bx(L, [x, 0.08, 0.42], [0.022, 0.03, 0.16], "#D8E0E4", "metal", [-0.2, 0, 0], m, undefined, N); if (pleine) for (let i = 0; i < 3; i++) cy(L, [0, 0.09, 0.36 + i * 0.045], [0.13, 0.03, 0.13], i % 2 ? "#FFD24A" : "#F0B82E", "lisse", [PI / 2 + 0.3, 0, 0], m, undefined, N); }
function neigeEpaules(L: ListeO, torse: M4, tete: M4): void { for (const s of [-1, 1]) sp(L, [s * 0.66, 1.02, 0], [0.42, 0.12, 0.42], "#FFFFFF", "neige", undefined, torse); sp(L, [0, 0.95, 0], [0.8, 0.12, 0.8], "#FFFFFF", "neige", undefined, tete); }

const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
/** Acteurs à l'instant T (mémoire courte : plusieurs calculs demandent le même instant). */
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const q = m.get(T); if (q) return q; const r = plan(d, T); if (m.size > 24) m.clear(); m.set(T, r); return r;
}
export const sqDe = (d: Donnees, T: number, id: string): Sq | undefined => acteurs(d, T).find((a) => a.id === id)?.sq as Sq | undefined;
export const teteDe = (d: Donnees, T: number, id: string): V3 => { const q = sqDe(d, T, id); return q ? pt(q.tete, [0, 0.4, 0]) : [0, 2, 0]; };
export const telDe = (d: Donnees, T: number, id: string) => { const a = acteurs(d, T).find((q) => q.id === id); return a ? TEL.get(a) : undefined; };
