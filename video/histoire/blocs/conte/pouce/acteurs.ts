/** Humour-pouce — qui est là, à chaque plan : Ambre (et ses jambes, qui ont leur vie), Milan, le glacier, les gens du parc. Fonctions PURES du temps. */
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, debout, type M4, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, flechit, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../physique/mouvement";
import { pq, sp, type Fam, type ListeO } from "./outils";
import { AP, BANC, CAN, EA, EM, H_BANC, MP, PI, TAB, XC, XD, borne, fen, k01, lisse, mel, mixM, parle, pt, t, tr, type Donnees, type V3 } from "./histoire";
import { AMBRE, GENS, GLACIER, JAUNE, MILAN, PEAU, POIL, POIL2, POIS, mixC } from "./styles";
import { ctx, h, indexDe, jambesDe, m3, main9, nez, poseNez, pouceDe, telDe, type Ctx } from "./jeu";
import { bouche, brasGant, genou, poste, telephone, J0, Y0 } from "./petits";
import { texDino, texLisse, texLivre, texPhoto, texPoste } from "./toile";

type Sq = ReturnType<typeof squelette>;
const ROUGE = "#F0283C";
function cligne(y: Face["yeux"], T: number, g: number): Face["yeux"] { if (y !== "normal") return y; const u = (T + g) % 3.9; return u > 0.32 ? y : u < 0.09 || u > 0.23 ? "plisse" : "ferme"; }
const tient = (T: number, p: V3, ry: number, ech: number, haut: Partial<Pose> = {}, d = 0, g = 0): Pose => { const b: Pose = { ...debout(T, g), y: -0.015, ...haut }; return respire(d > 0.004 ? flechit(p, ry, ech, plante(p, ry, ech, b), d) : plante(p, ry, ech, b), T, g, 0); };
/** Elle regarde un petit sans plonger la tête : le visage reste lisible, les yeux font le reste. */
const vers = (q: V3, k = 0.6, p: V3 = AP, ry = 0): [number, number, number] => { const [a, b] = regarde(p, ry, EA, q, 1); return [a * 0.8, b * k, 0]; };
const sit = (T: number, o: Partial<Pose> = {}, g = 0): Pose => ({ ...respire(assisSur(T, CAN.h, EA, g), T, g, 0), ...o });

// ------------------------------------------------------------------ AMBRE
type O = Partial<ActeurM> & { /** le pouce de la main droite : parti, remplacé par le petit panneau, ou revenu avec son casque */ main?: "vide" | "poste" | "pouce"; kp?: number; ryp?: number; pp?: number; rouge?: number; muette?: boolean; vent?: number };
/** Le rouge descend : visage, sweat, jambes, chaussettes (`r` 0..1). */
const styleA = (r: number): Style => { if (r <= 0) return AMBRE; const q = (a: number) => borne((r - a) / 0.34); return { ...AMBRE, peau: mixC(PEAU, "#FF5A50", q(0)), haut: mixC(AMBRE.haut, "#F2405A", q(0.24)), c2: mixC(AMBRE.c2!, "#FF9AA0", q(0.24)), bas: mixC(AMBRE.bas, "#C8203E", q(0.48)), pied: mixC(AMBRE.pied, ROUGE, q(0.66)), semelle: mixC(AMBRE.pied, ROUGE, q(0.66)) }; };
export function ambre(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM {
  const { main = "vide", kp = 1, ryp = 0, pp = 0, rouge = 0, muette, vent = 0, ...r } = o, st = styleA(rouge), T = c.T;
  return acteur("ambre", p, ry, EA, pose, st, { ...face, yeux: cligne(face.yeux, T, 0), traits: [...(muette ? [] : ["joues" as const]), "cils" as const, ...(face.traits ?? [])] }, { posture: p === AP || p === AB ? "assis" : "debout", ...r, ouv: muette ? 0 : r.ouv ?? parle(c.d, T, "ambre"), plus: (L, sq, T) => {
    // chaussettes à pois : pas de lacets ; plus de pouce à la main droite
    const cd = tr(sq.coudeD, [0.13, -0.4, 0.19], [0.3, 0, 0], [0.11, 0.13, 0.13]).elements; for (let i = L.b.length - 1, n = 0; i >= 0 && n < 7; i--) { const b = L.b[i], e = b.m.elements; if (b.c === "#F6F2EA" && b.k === "mat") { L.b.splice(i, 1); n++; } else if (Math.abs(e[12] - cd[12]) + Math.abs(e[13] - cd[13]) + Math.abs(e[14] - cd[14]) < 1e-5) { L.b.splice(i, 1); n++; } }
    for (const [g, q] of [[sq.genouG, sq.piedG], [sq.genouD, sq.piedD]] as Array<[M4, M4]>) { J0(L, [0, -0.245, 0], [0.425, 0.2, 0.43], st.pied, "laine", g); J0(L, [0, -0.155, 0], [0.445, 0.055, 0.45], POIS, "laine", g); for (let i = 0; i < 4; i++) sp(L, [-0.13 + 0.26 * (i % 2), -0.21 - 0.07 * Math.floor(i / 2), 0.215], [0.09, 0.09, 0.02], POIS, "laine", undefined, g); for (const [x, z] of [[-0.1, 0.05], [0.11, 0.12], [-0.05, 0.24], [0.1, -0.08]] as const) sp(L, [x, 0.03 - 0.1 * Math.max(0, z - 0.19), z], [0.1, 0.03, 0.1], POIS, "laine", undefined, q); for (const s of [-1, 1]) sp(L, [s * 0.222, -0.03, 0.05], [0.02, 0.09, 0.09], POIS, "laine", undefined, q); }
    // très longs cheveux, deux mèches devant, une barrette
    const H = sq.tete, w = vent; for (const s of [-1, 1]) { J0(L, [s * (0.43 + 0.1 * w), -0.12 + 0.05 * w, 0.2], [0.14, 0.62, 0.15], POIL, "mat", H, [-0.12, 0, s * (0.05 + 0.6 * w)]); J0(L, [s * (0.42 + 0.34 * w), -0.5 + 0.22 * w, 0.27], [0.12, 0.42, 0.12], POIL2, "mat", H, [-0.06, 0, s * (-0.06 + 1.0 * w)]); } J0(L, [0, -0.72 + 0.2 * w, -0.47 - 0.3 * w], [0.74, 0.5, 0.1], POIL, "mat", H, [0.1 + 0.8 * w, 0, 0.05 * h(T, 7) * w]);
    J0(L, [0.3, 0.72, 0.47], [0.2, 0.07, 0.05], JAUNE, "lisse", H, [0, 0, -0.4]);
    if (muette) pq(L, [0, 0.185, 0.404], [0.56, 0.24], texLisse(mixC(st.peau, "#E8A884", 0.17)), { M: H, rug: 0.62, alpha: true });
    const b = pt(sq.coudeD, [0.17, -0.42, 0.14]); if (main === "poste") poste(L, texPoste(), b, ryp, kp, 0.92, pp);
    if (main === "pouce") { const Q = tr(sq.coudeD, [0.16, -0.4, 0.17], [0.3, 0, -0.1]); J0(L, [0, -0.03, 0], [0.13, 0.2, 0.14], st.peau, "peau", Q); sp(L, [0, -0.135, 0], [0.2, 0.13, 0.2], JAUNE, "lisse", undefined, Q); Y0(L, [0, -0.1, 0], [0.24, 0.02, 0.24], JAUNE, "lisse", Q); }
    r.plus?.(L, sq, T);
    // ses genoux ont une figure, des bras, et des idées
    const j = jambesDe(c); if (j) for (const s of [1, -1] as const) genoux(L, sq, s, j, st, T, c);
  } });
}
function cadreGenou(sq: Sq, s: 1 | -1): { M: M4; k: V3; droite: V3; n: V3 } {
  const J = s > 0 ? sq.jambeG : sq.jambeD, K = s > 0 ? sq.genouG : sq.genouD, a = pt(J, [0, 0, 0]), k = pt(K, [0, 0, 0]), b = pt(K, [0, -0.34, 0]), av = pt(sq.bassin, [0, 0, 1]), ba = pt(sq.bassin, [0, 0, 0]), l = (v: V3): V3 => { const q = Math.hypot(...v) || 1; return [v[0] / q, v[1] / q, v[2] / q]; }, u = l([k[0] - a[0], k[1] - a[1], k[2] - a[2]]), d = l([b[0] - k[0], b[1] - k[1], b[2] - k[2]]), f = l([av[0] - ba[0], av[1] - ba[1], av[2] - ba[2]]);
  const n = l([u[0] - d[0] + 0.6 * f[0], u[1] - d[1] + 0.6 * f[1], u[2] - d[2] + 0.6 * f[2]]), ry = Math.atan2(n[0], n[2]), rx = -Math.asin(borne(n[1], -1, 1)), pli = Math.acos(borne(u[0] * d[0] + u[1] * d[1] + u[2] * d[2], -1, 1)), e = 0.215 * EA * (1 + 0.16 * Math.sin(Math.min(PI / 2, pli)));
  return { M: tr(null, [k[0] + n[0] * e, k[1] + n[1] * e, k[2] + n[2] * e], [rx, ry, 0], 0.345, "YXZ"), k, droite: [Math.cos(ry), 0, -Math.sin(ry)], n };
}
function genoux(L: ListeO, sq: Sq, s: 1 | -1, j: NonNullable<ReturnType<typeof jambesDe>>, st: Style, T: number, c: Ctx): void {
  const { M, k, droite: q, n } = cadreGenou(sq, s), lev = s > 0 ? j.g : j.dr; genou(L, M, st.bas, { ouv: s > 0 || j.ouv === 0 ? j.ouv : ((3 - j.ouv) as 1 | 2), yeux: j.yeux, regard: j.regard, sourcil: j.sourcil });
  const a: V3 = [k[0] + q[0] * s * 0.19, k[1] - 0.02, k[2] + q[2] * s * 0.19 + 0.02], bas: V3 = [k[0] + q[0] * s * 0.3 + n[0] * 0.06, k[1] - 0.24, k[2] + q[2] * s * 0.3 + n[2] * 0.1], haut: V3 = [k[0] + q[0] * s * (0.3 + 0.05 * j.salut * s) + n[0] * 0.05, k[1] + 0.52, k[2] + q[2] * s * 0.3 + n[2] * 0.12]; let b = m3(bas, haut, lisse(lev)), pli: V3 = [q[0] * s * 0.1 * (1 - 0.4 * lev), -0.02, 0.02], g: 0 | 1 | 2 = lev > 0.4 ? 1 : 0;
  // au tableau, le genou gauche tient la baguette
  if (c.p === "s6p2" && s > 0) { b = [k[0] + 0.36, k[1] + 0.2, k[2] + 0.12]; pli = [0.02, -0.08, 0.05]; g = 0; const y = mel(1.5, 1.95, k01(T, c.e.montre, c.e.montre + 0.25)); const v: V3 = [TAB[0] - 0.42 + 0.3 * k01(T, c.e.montre + 0.2, c.e.montre + 0.7), y, TAB[2] + 0.2]; tubeM(L, b, v); }
  brasGant(L, a, b, pli, st.bas, g, 0.17, [0, 0, -s * 0.15 + 0.2 * j.salut]);
}
const tubeM = (L: ListeO, a: V3, b: V3): void => { const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), ry = Math.atan2(d[0], d[2]), rx = -Math.asin(d[1] / l), M = tr(null, a, [rx, ry, 0], undefined, "YXZ"); J0(L, [0, 0, l / 2 - 0.05], [0.045, 0.045, l], "#8A4A1E", "bois", M); sp(L, [0, 0, l - 0.05], [0.09, 0.09, 0.09], "#E3202B", "lisse", undefined, M); };

// ------------------------------------------------------------------ MILAN
/** Le livre, tenu à deux mains ; `k` 1 = devant la poitrine, 0 = posé sur les genoux. */
function milan(c: Ctx, o: Partial<ActeurM> & { lit?: number; tete?: [number, number, number]; droite?: Mb; gauche?: Mb; yeux?: Face["yeux"]; regard?: [number, number]; sourcils?: Face["sourcils"]; bouche?: Face["bouche"] } = {}): ActeurM {
  const { lit = 1, tete, droite, gauche, yeux, regard, sourcils, bouche: bo, ...r } = o, { T, d } = c, liv: V3 = [MP[0], mel(0.7, 0.84, lit), MP[2] + mel(0.56, 0.62, lit)], base: Pose = { ...respire(assisSur(T, CAN.h, EM, 2), T, 2, 0), torse: 0.05, tete: tete ?? [0, 0.36, 0] };
  let pose = saisir(MP, 0, EM, base, { g: [liv[0] + 0.26, liv[1] - 0.12, liv[2] - 0.05], d: [liv[0] - 0.26, liv[1] - 0.12, liv[2] - 0.05] }); if (droite) pose = { ...pose, bd: droite }; if (gauche) pose = { ...pose, bg: gauche };
  return acteur("milan", MP, 0, EM, pose, { ...MILAN, acc: ["lunettes"] }, { yeux: cligne(yeux ?? "normal", T, 1.7), sourcils: sourcils ?? "plat", bouche: bo ?? "ferme", regard: regard ?? [0, 0.7], traits: ["joues", "taches"] }, { posture: "assis", ouv: parle(d, T, "milan"), ...r, plus: (L, sq, T) => {
    const B = sq.torse; J0(L, [0, 0.42, 0.268], [0.56, 0.7, 0.03], "#FFF4C8", "tissu", B); for (const [x, y] of [[-0.12, 0.62], [0.14, 0.34]] as const) pq(L, [x, y, 0.288], [0.24, 0.24], texDino("#3E9E3A"), { M: B, alpha: true, rug: 0.9 });
    for (const j of [sq.jambeG, sq.jambeD]) for (const [x, y] of [[0.02, -0.12], [-0.05, -0.36]] as const) pq(L, [x, y, 0.219], [0.22, 0.22], texDino("#2F8A3A"), { M: j, alpha: true, rug: 0.9, r: [0, 0, PI] });
    for (let i = 0; i < 4; i++) J0(L, [0, 0.2 + 0.24 * i, -0.3], [0.1, 0.2, 0.2], "#FFC81E", "tissu", B, [PI / 4, 0, 0]);
    const M = tr(null, liv, [mel(-1.05, -0.72, lit), 0, 0]); for (const s of [-1, 1]) { J0(L, [s * 0.2, 0, -0.02], [0.4, 0.54, 0.035], "#2F6FE0", "papier", M, [0, -s * 0.2, 0]); J0(L, [s * 0.195, 0, -0.05], [0.36, 0.5, 0.05], "#FFFDF4", "papier", M, [0, -s * 0.2, 0]); } pq(L, [0.2, 0, 0.002], [0.38, 0.5], texLivre(), { M, r: [0, -0.2, 0], rug: 0.7 });
    r.plus?.(L, sq, T);
  } });
}

// ------------------------------------------------------------------ Le parc
const marcheur = (id: string, i: number, pts: P2[], t0: number, v: number, T: number, o: { amp?: number; haut?: Partial<Pose> } = {}): ActeurM => { const m = suit(trajet(pts, t0, v), T, 1, () => 0.05, { g: i, amp: o.amp, haut: o.haut }); return acteur(id, m.p, m.ry, 0.95, m.pose, GENS[i], F("joie", "haut", "sourire"), { figurant: true }); };
function promeneurs(c: Ctx): ActeurM[] {
  const { T, e } = c, t0 = c.p.startsWith("s7") ? e.effet : e.c("s8p1") - 0.2, r = c.p.startsWith("s7") ? fen(T, e.vent, e.vent + 0.25, e.vent + 0.9, e.vent + 1.3) : 0, G0: ActeurM[] = [];
  // les bras se lèvent quand les feuilles passent
  const fige = (id: string, i: number, p: V3, ry: number, bd: Mb, bg: Mb, leve = 1): void => { const w = 0.14 * h(T, 5 + i, i); G0.push(acteur(id, p, ry, 0.95, tient(T, p, ry, 0.95, { bd: mixM(bd, [-2.7 + w, 0.3, -0.2], r * leve), bg: mixM(bg, [-2.7 - w, 0.3, -0.2], r * leve), tete: [0.2 * h(T, 0.9, i), -0.1 - 0.3 * r, 0] }, 0, i), GENS[i], F(r > 0.3 ? "grand" : "joie", "haut", "rire"), { figurant: true })); };
  if (c.p === "s7p1" || c.p === "s7p2") {
    G0.push(marcheur("coureur", 0, [[3.2, -5.5], [4.0, -9], [3.4, -14], [2.6, -21]], t0 - 1.2, 3.0, T, { amp: 1.4 }), marcheur("flaneuse", 5, [[-12, -15], [-6, -17], [-0.5, -14.5], [2.8, -10], [2.4, -5.5]], t0 - 2, 1.7, T), marcheur("flaneur", 6, [[-13, -15.6], [-7, -17.6], [-1.5, -15.5], [1.6, -10.6]], t0 - 2, 1.62, T));
    fige("frisbee1", 1, [-7.6, 0.05, -9.6], 1.9, [-1.4 + 0.5 * h(T, 4), 0.2, -0.4], [0.2, 0.3, -0.4]); fige("frisbee2", 7, [-3.2, 0.05, -12.6], -1.2, [-1.6, 0.2, -0.3], [-1.6, 0.2, -0.3]); fige("cerf-volant", 4, [6.4, 0.05, -6.2], 0.5, [-2.5, 0.1, -0.5], [-2.3, -0.1, -0.7], 0.2); fige("danseur", 3, [8.8, 0.05, -9.8], -0.6, [-2.2 + 0.5 * h(T, 6), 0.5, -0.4], [-2.2 - 0.5 * h(T, 6), 0.5, -0.4], 0);
  }
  { const p: V3 = [-4.2, 0.05, 0.4], ry = 0.5; G0.push(acteur("mamie", p, ry, 0.95, { ...assisSur(T, H_BANC, 0.95, 1), bd: mixM([-1.0, 0.05, -0.9], [-2.6, 0.3, -0.2], r), tete: [0.3 * h(T, 0.8), -0.1, 0] }, GENS[2], F("joie", "haut", "sourire"), { figurant: true, posture: "assis" })); }
  { const Q = tr(null, [7.4, 0, -1.6], [0, -0.45, 0]), p = pt(Q, [0, 0.05, -1.15]); G0.push(acteur("glacier", [p[0], 0.05, p[2]], -0.45, 0.98, tient(T, [p[0], 0.05, p[2]], -0.45, 0.98, { bd: [-1.6 + 0.2 * h(T, 4), 0.1, -0.5], bg: [-0.9, 0.1, -0.9] }), GLACIER, F("joie", "haut", "rire"), { figurant: true })); }
  if (/^s[89]/.test(c.p) || c.p === "m2" || c.p === "s7p3") { fige("frisbee1", 1, [-3.4, 0.05, -6.6], 1.4, [-1.4 + 0.5 * h(T, 4), 0.2, -0.4], [0.2, 0.3, -0.4]); G0.push(marcheur("coureur", 0, [[2.6, -7.5], [2.8, -10], [-0.5, -14.5], [-6, -17]], t0 - 0.6, 1.9, T)); }
  return G0;
}

// ------------------------------------------------------------------ Plan par plan
/** Tête d'un petit (pour le regarder). */
const teteP = (c: Ctx): V3 => { const q = pouceDe(c) ?? indexDe(c); return q ? [q.p[0], q.p[1] + q.s * 0.6, q.p[2]] : [XC, 1, 0]; };
/** Le banc du parc : Ambre assise à gauche du pouce. */
export const AB: V3 = [BANC[0] - 0.66, 0, BANC[2] + 0.1], RYB = 0.12;
/** Ses gestes d'une très longue phrase, sans un mot. */
const PHRASE: Array<[Mb, Mb]> = [[[-1.5, -0.3, -0.4], [0.2, 0.5, -1.4]], [[-2.6, 0.3, -0.3], [-2.6, 0.3, -0.3]], [[-1.3, -0.45, -1.3], [-1.3, -0.45, -1.3]], [[-0.75, 0.6, -1.0], [-0.75, 0.6, -1.0]], [[0.2, 0.5, -1.4], [-1.7, 0.2, -0.3]], [[-2.4, 0.7, -1.2], [-1.0, 0.4, -0.9]], [[-1.45, 0.7, -0.1], [-1.45, 0.7, -0.1]], [[-1.35, -0.2, -1.6], [-2.8, 0.1, -0.1]]];
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const c = ctx(d, T), { p, e } = c, sf = (s: string) => p.startsWith(s);
  switch (p) {
    case "s1p1": case "s1p2": case "m1": {
      const coin = telDe(c)!.M, q = teteP(c), su = k01(T, 0.02, 0.2), po0 = sit(T, { torse: 0.24, tete: vers(q, 0.55), bd: mixM([-0.95, -0.1, -0.7], [-1.55, 0.42, -1.05], su) }), po = saisir(AP, 0, EA, po0, { g: pt(coin, p === "m1" ? [0.24, -0.42, -0.06] : [0.27, 0.46, -0.05]) });
      if (p === "m1") return [ambre(c, AP, 0, { ...po, tete: [0.12, 0.16, 0.06], bd: [-1.75, 0.5, -1.05] }, F("grand", "haut", "o", [0.4, 0.5]), { ouv: 0 })];
      return [ambre(c, AP, 0, { ...po, roulis: 0.03 * h(T, 5) }, F("grand", "haut", "o", [0.4, 0.7]), { ouv: 0 })];
    }
    case "s2p1": case "s2p2": case "s2p3": {
      // elle regarde sa main, puis nous
      const n = p === "s2p1" ? k01(T, e.nous - 0.12, e.nous + 0.1) : 1, pop = p === "s2p1" ? k01(T, e.c("s2p1") + 0.06, e.c("s2p1") + 0.2) : 1, base = sit(T, { torse: 0.05, bd: [-1.62, 0.55, -1.05], bg: [-0.85, 0.04, -0.75] });
      const tete: [number, number, number] = p === "s2p1" ? [mel(-0.62, 0, n), mel(0.02, -0.03, n), mel(0.05, 0, n)] : p === "s2p2" ? [0.7 * h(T - e.c("s2p2"), 4.2), -0.3, 0] : vers(teteP(c), 0.3);
      return [ambre(c, AP, 0, { ...base, tete }, p === "s2p1" ? F(n < 0.5 ? "grand" : "normal", n < 0.5 ? "haut" : "inquiet", n < 0.5 ? "o" : "force", n < 0.5 ? [-0.8, 0.1] : [0, 0]) : F(p === "s2p2" ? "grand" : "normal", "haut", p === "s2p2" ? "o" : "pince", p === "s2p3" ? [0.1, 0.8] : [0, -0.4]), { ouv: 0, main: "poste", kp: pop * (1 + 0.2 * fen(T, e.c("s2p1") + 0.14, e.c("s2p1") + 0.2, e.c("s2p1") + 0.22, e.c("s2p1") + 0.36)) })];
    }
    case "s3p1": { const q = teteP(c), sa = fen(T, e.bord + 0.1, e.bord + 0.24, e.bord + 0.5, e.bord + 0.7); return [ambre(c, AP, 0, sit(T, { torse: 0.08, tete: vers(q), bd: [-1.55 - 0.3 * sa, 0.42, -1.1], bg: mixM([-0.85, 0.04, -0.75], [-1.5, 0.2, -0.5], sa) }), F("grand", "triste", sa > 0.4 ? "o" : "triste", [0.4, 0.6]), { ouv: 0, main: "poste" })]; }
    case "s3p2": { const u = k01(T, e.demande - 0.25, e.demande + 0.05), q = teteP(c); return [ambre(c, AP, 0, sit(T, { torse: 0.08 + 0.14 * u, tete: vers(q), bg: [-1.05, 0.3, -1.0 + 0.1 * h(T, 7)], bd: [-1.5, 0.42, -1.1] }), F("grand", "haut", "sourire", [0.5, 0.7]), { main: "poste" })]; }
    case "s3p3": return [ambre(c, AP, 0, sit(T, { torse: 0.14, tete: vers([XC + 0.9, 1.2, 0.4], 0.5), bg: G.quoi(), bd: [-1.5, 0.42, -1.1] }), F(T > e.ligne ? "plisse" : "grand", "inquiet", T > e.ligne ? "triste" : "o", [0.5, 0.6]), { ouv: 0, main: "poste" })];
    case "s4p1": case "s4p2": case "s4p3": {
      const b = nez(c), M = telDe(c)!.M, k = p === "s4p1" ? b.k : 0, r = p === "s4p1" ? 0 : k01(T, e.rouge0, e.rouge1), sur = p === "s4p2" ? k01(T, e.coeur, e.coeur + 0.14) : p === "s4p3" ? 1 : 0, base = poseNez(T, k), tete: [number, number, number] = p === "s4p1" ? [0, mel(-0.08, 0.4, k), 0.05 * h(T, 8) * (1 - k)] : p === "s4p2" ? [0, mel(0.3, -0.34, sur), 0.05 * h(T, 20) * sur] : [0.1, 0.02, -0.06];
      const po = saisir(AP, 0, EA, { ...base, tete, torse: p === "s4p1" ? base.torse : mel(0.14, -0.06, sur), bd: mixM([-1.35, 0.72, -1.15], p === "s4p2" ? [-2.0, 0.6, -0.9] : [-1.9, -0.25, -2.0], sur) }, { g: pt(M, p === "s4p3" ? [-0.2, -0.44, -0.05] : [0.3, 0.0, -0.05]) });
      const fa: Face = p === "s4p1" ? F(b.k > 0.75 ? "ferme" : "normal", "haut", b.k > 0.6 ? "pince" : "sourire", [0, 0.8]) : p === "s4p2" ? F("grand", sur > 0.5 ? "triste" : "haut", sur > 0.5 ? "force" : "sourire", [0, sur > 0.5 ? -0.6 : 0.6]) : F("plisse", "triste", "force", [0, 0], ["sueur"]);
      return [ambre(c, AP, 0, po, fa, { ouv: 0, rouge: r, main: p === "s4p3" ? "vide" : "poste", ryp: 0 })];
    }
    case "s4p4": {
      const u = T - e.lance, arme = k01(T, e.c("s4p4") - 0.02, e.lance - 0.06), jet = k01(T, e.lance - 0.06, e.lance + 0.08), fin = k01(T, e.lance + 0.25, e.lance + 0.55), bg = mixM(mixM(mixM([-1.3, -0.1, -0.6], [-2.9, 0.35, -1.5], arme), [-1.5, -0.45, -0.1], jet), [-1.6, 0.4, -0.7], fin), j = T >= e.plante ? k01(T, e.plante + 0.05, e.plante + 0.25) : 0;
      const pose = sit(T, { torse: mel(mel(0.05, -0.1, arme), 0.3, jet) - 0.24 * fin, roulis: 0.12 * jet * (1 - fin), tete: [mel(0, -1.05, k01(T, e.lance - 0.2, e.lance + 0.2)), -0.1, 0], bg, bd: mixM([-0.85, 0.3, -0.9], [-1.6, 0.4, -0.7], fin) });
      return [ambre(c, AP, 0, pose, F(j > 0.5 ? "normal" : "grand", u < 0 ? "colere" : "haut", u < 0 ? "force" : j > 0.5 ? "sourire" : "o", [u < 0 ? 0 : -0.7, 0]), { ouv: 0, rouge: 1 - k01(T, e.lance, e.plante + 0.5), plus: (L, sq) => { if (u < 0) telephone(L, tr(mainDe(sq, "g"), [-0.02, -0.3, 0.05], [0.1, 0, 0], 1 / EA), { tex: texPhoto() }); } })];
    }
    case "s5p1": case "s5p2": case "s5p3": {
      const k = k01(T, e.leve + 0.1, e.leve + 0.32), v = p === "s5p1" ? k : 1, a = p === "s5p3" ? k01(T, e.c("s5p3"), e.c("s5p3") + 0.25) : 0;
      const tete = p === "s5p3" ? [-0.85 * a, -0.16 * a, -0.05] as [number, number, number] : [0, mel(-0.05, 0.5, v), 0.04 * h(T, 6) * v] as [number, number, number];
      return [ambre(c, AP, 0, sit(T, { torse: mel(0.05, p === "s5p3" ? 0 : -0.04, v), tete, bg: mixM([-0.75, 0.2, -0.9], [-1.0, 0.75, -1.5], v), bd: mixM([-0.75, 0.2, -0.9], [-1.0, 0.75, -1.5], v) }), F(v > 0.4 ? "grand" : "normal", v > 0.4 ? "haut" : "plat", v > 0.4 ? "o" : "ferme", [p === "s5p3" ? -0.6 : 0, p === "s5p3" ? -0.4 : 0.8]), { ouv: 0 })];
    }
    case "s6p1": {
      // les jambes se lèvent ; le haut du corps suit comme il peut
      const k = k01(T, e.debout, e.debout + 0.42), z = mel(AP[2], -1.06, k), q: V3 = [XC, 0, z], u = Math.max(0, T - e.debout - 0.42), w = h(u, 11) * Math.min(1, u * 4), haut: Partial<Pose> = { torse: mel(0.05, -0.3, k) + 0.12 * fen(T, e.debout + 0.4, e.debout + 0.6, e.debout + 0.8, e.debout + 1.1), roulis: 0.1 * w, tete: [0.2 * w, mel(0.4, 0.22, k), 0.12 * w], bg: mixM([-1.0, 0.75, -1.5], [0.5 + 0.5 * w, 0.9, -0.4], k), bd: mixM([-1.0, 0.75, -1.5], [0.5 - 0.5 * w, 0.9, -0.4], k) };
      if (k < 1) { const a = assisSur(T, CAN.h, EA), b = tient(T, q, 0, EA, haut); return [ambre(c, q, 0, { ...mixP({ ...a, ...haut }, b, k) }, F("grand", "haut", "o", [0, 0.7]), { ouv: 0, etat: { glisse: true, touche: ["ambre"] } })]; }
      return [ambre(c, q, 0, tient(T, q, 0, EA, haut, 0.07 * Math.abs(h(u, 8)) * Math.min(1, u * 4)), F("grand", "haut", "o", [0.2, 0.6]), { ouv: 0 })];
    }
    case "s6p2": { const q: V3 = [-0.12, 0, -0.95], ry = 0.32, k = k01(T, e.tourne, e.tourne + 0.3); return [ambre(c, q, ry, tient(T, q, ry, EA, { torse: -0.12, tete: [0.55 + 0.1 * h(T, 3), -0.04, 0], bg: [-0.15 + 0.1 * h(T, 7), 0.35, -0.5], bd: mixM([-0.5, 0.75, -1.3], G.quoi(-0.05 * h(T, 6)), k) }, 0.02 + 0.02 * h(T, 9)), F("grand", k > 0.5 ? "inquiet" : "haut", "o", [0.5, 0]), { ouv: 0 })]; }
    case "s6p3": { const j = trajet([[1.7, -0.5], [2.3, -1.9], [XD, -3.0], [XD, -5.6]], e.c("s6p3") - 0.3, 2.6), m = suit(j, T, EA, () => 0, { amp: 0.4, haut: { torse: -0.3, tete: [0.5 * h(T, 7), 0.1, 0], bg: [0.6 + 0.4 * h(T, 12), 0.9, -0.5], bd: [0.6 - 0.4 * h(T, 12), 0.9, -0.5] } }); return [ambre(c, m.p, m.ry, m.pose, F("grand", "haut", "o"), { ouv: 0, vent: 0.4 * k01(T, e.porte + 0.2, e.porte + 0.7) })]; }
    case "s7p1": case "s7p2": {
      const q: V3 = [0.5, 0.055, 1.2], v = p === "s7p1" ? fen(T, e.vent, e.vent + 0.3, e.vent + 1.4, e.vent + 2.2) : 0, gens = promeneurs(c);
      if (p === "s7p1") { const s = k01(T, e.arbre, e.arbre + 0.4), w = k01(T, e.vent, e.vent + 0.4); return [ambre(c, q, PI - 0.35, tient(T, q, PI - 0.35, EA, { torse: -0.06 * s, tete: [0.25 * s * (1 - w), -0.3 * s - 0.25 * w, 0], bg: mixM([-0.1, 0.15, -0.2], [-1.0, 1.1, -0.2], w), bd: mixM([-0.1, 0.15, -0.2], [-1.0, 1.1, -0.2], w) }), F("grand", "haut", "rire"), { ouv: 0, vent: 0.75 * v }), ...gens]; }
      // elle passe la main dans l'air : ce n'est pas un écran
      const u = T - e.c("s7p2"), x = h(u, 6.5); return [ambre(c, q, 0.05, tient(T, q, 0.05, EA, { torse: 0.06, tete: [0.2 * x, -0.02, 0.05 * x], bg: [-1.42, 0.12 + 0.45 * x, -0.12], bd: [-0.6, 0.3, -1.3] }), F("plisse", "inquiet", "pince", [0.6 * x, 0]), {}), ...gens];
    }
    case "s7p3": return promeneurs(c);
    case "s8p1": { const j = trajet([[0.1, 4.2], [1.66, 3.5]], e.c("s8p1") - 1.35, 2.4, { arrivee: e.banc + 0.1, ryFin: 1.55 }), g = k01(T, e.banc + 0.12, e.banc + 0.3), m = suit(j, T, EA, () => 0.0, { haut: g > 0 ? { torse: 0.1 * g, tete: [0.1 * g, 0.3 * g, 0], bg: mixM([0, 0.06, -0.2], [-1.2, 0.6, -1.4], g), bd: mixM([0, 0.06, -0.2], [-1.2, 0.6, -1.4], g) } : {} }); return [ambre(c, m.p, m.ry, m.pose, F(g > 0.4 ? "grand" : "joie", "haut", g > 0.4 ? "o" : "sourire", [0.3, 0.5]), { ouv: 0 }), ...promeneurs(c)]; }
    case "s8p2": case "s8p3": case "m2": return promeneurs(c);
    case "s8p4": { const k = k01(T, e.metier, e.metier + 0.2); return [ambre(c, AB, RYB, { ...respire(assisSur(T, H_BANC, EA), T), torse: 0.05, tete: [mel(0.75, 0.62, k), mel(0.2, 0.3, k), 0], bg: [-0.7, 0.1, -0.9], bd: mixM([-0.7, 0.1, -0.9], [-1.25, 0.1, -1.5], k) }, F("grand", "haut", k > 0.4 ? "o" : "pince", [0.6, 0.6]), { ouv: 0 }), ...promeneurs(c)]; }
    case "s9p1": {
      const q = pouceDe(c)!, k = main9(c), cible: V3 = pt(tr(null, q.p, [0, q.ry, 0], q.s), [-0.46 - 0.06 * k.x, 0.42 + k.y, 0.26]), p0: Pose = { ...respire(assisSur(T, H_BANC, EA), T), torse: 0.06, tete: [0.6, 0.2, 0.04 * h(T, 5)], bd: [-0.7, 0.1, -0.9] };
      return [ambre(c, AB, RYB, saisir(AB, RYB, EA, p0, { g: cible }), F(k.choc > 0.3 ? "joie" : "normal", "haut", "sourire", [0.6, 0.6]), { ouv: 0 }), ...promeneurs(c)];
    }
    case "s9p2": { const coin = telDe(c)!.M, so = k01(T, e.sonne, e.sonne + 0.15), po = saisir(AP, 0, EA, sit(T, { torse: 0.2, tete: vers(teteP(c), 0.4), bd: mixM([-0.95, 0.2, -1.1], [-2.7, 0.35, -0.2], so) }), { g: pt(coin, [0.27, 0.46, -0.05]) }); return [ambre(c, AP, 0, po, F(so > 0.5 ? "joie" : "normal", "haut", so > 0.5 ? "rire" : "sourire", [0.1, 0.8]), { ouv: 0 })]; }
    case "s9p3": return [];
    case "s10p1": case "s10p2": case "s10p3": case "s11p1": {
      const b: V3 = [1.86, 0, -1.1], ryF = -0.35, j = trajet([[XD, -4.7], [XD, -2.6], [b[0], b[2]]], e.rentre - 0.9, 2.3, { arrivee: t(d, 9, 3), ryFin: ryF }), leve = p === "s10p1" ? k01(T, t(d, 9, 1), t(d, 9, 1) + 0.25) * (1 - 0.7 * k01(T, e.regarde, e.regarde + 0.4)) : 0, mu = p === "s10p3", re = k01(T, e.regarde, e.regarde + 0.2);
      if (p === "s11p1") return [milan(c, { sourcils: "haut", bouche: "ferme", tete: [0.55, 0.1, 0], regard: [0.8, 0], ouv: parle(d, T, "milan") })];
      if (mu) { const u = k01(T, e.muette + 0.12, e.muette + 0.34), z = 0.08 * h(T, 13); return [ambre(c, b, ryF, tient(T, b, ryF, EA, { torse: 0.03, tete: [0.2 * h(T, 3), 0.02, 0.04 * h(T, 9)], bg: mixM([-0.3, 0.1, -0.4], [-2.05 + z, 0.62, -1.75], u), bd: mixM([-0.3, 0.1, -0.4], [-2.05 - z, 0.62, -1.75], u) }), F("grand", "haut", "ferme", [0.4 * h(T, 6), 0.4]), { muette: true, main: "pouce" }), milan(c, { sourcils: "plat" })]; }
      const m = suit(j, T, EA, () => 0, { haut: { bd: mixM([0.1 + 0.3 * h(T, 7) * (T < j.t1 ? 1 : 0), 0.08, -0.4], [-2.2 + 0.15 * h(T, 9), 0.3, -0.9], leve) }, ...(re > 0 ? {} : {}) }); if (T > j.t1) m.pose = { ...m.pose, tete: [mel(0, -0.4, re), mel(0, 0.18, re), 0] };
      const lit = milan(c, p === "s10p1" ? { regard: [mel(0, 0.9, re), mel(0.7, -0.5, re)], sourcils: re > 0.5 ? "haut" : "plat" } : { regard: [0, 0.8], sourcils: "plat" });
      return [ambre(c, m.p, m.ry, m.pose, p === "s10p1" ? F(re > 0.5 ? "normal" : "joie", "haut", re > 0.5 ? "sourire" : "rire", [-0.4 * re, 0.3 * re]) : F("plisse", "inquiet", "pince", [-0.5, 0.4]), { ouv: 0, main: "pouce" }), lit];
    }
    case "s11p2": {
      const b: V3 = [1.72, 0, -1.05], ry = -0.6, k = k01(T, e.stylo - 0.05, e.stylo + 0.22);
      return [ambre(c, b, ry, tient(T, b, ry, EA, { torse: 0.04, tete: [mel(0.8, -0.2, k), 0.2, 0], bg: [-0.75, 0.55, -1.2], bd: mixM([-0.75, 0.55, -1.2], [-1.15, 0.0, -0.6], 0.6 * k) }), F("grand", "triste", "ferme", [-0.3, 0.5]), { muette: true, main: "pouce" }), milan(c, { gauche: mixM([-0.9, 0.05, -1.3], [-1.35, 0.75, -0.12], k), sourcils: "plat", plus: (L, sq) => { const M = tr(mainDe(sq, "g"), [0, -0.12, 0.05], [0.25, 0, 0.1], 1 / EM); Y0(L, [0, -0.02, 0], [0.075, 0.42, 0.075], "#E3202B", "lisse", M); Y0(L, [0, -0.27, 0], [0.045, 0.1, 0.045], "#FFE9A8", "metal", M); Y0(L, [0, 0.21, 0], [0.08, 0.06, 0.08], "#FFC81E", "lisse", M); } })];
    }
    case "s12p1": {
      const u = Math.max(0, T - e.question), i = Math.floor(u / 0.46), k = lisse(borne((u - i * 0.46) / 0.26)), [a, b] = [PHRASE[i % 8], PHRASE[(i + 1) % 8]], q: V3 = [XC - 0.12, 0, -3.2], le = k01(T, e.question - 0.1, e.question + 0.3), w = 0.12 * h(T, 11);
      return [milan(c, { lit: 1 - le, tete: [0, mel(0.36, -0.02, le), 0], regard: [0, 0], sourcils: "plat", bouche: "ferme" }), ambre(c, q, 0.12, tient(T, q, 0.12, EA, { torse: 0.04, roulis: 0.05 * h(T, 4), tete: [0.25 * h(T, 3.1), 0.05 * h(T, 7), 0.08 * h(T, 5)], bg: mixM([a[0][0] + w, a[0][1] ?? 0, a[0][2] ?? 0], [b[0][0] - w, b[0][1] ?? 0, b[0][2] ?? 0], k), bd: mixM([a[1][0] - w, a[1][1] ?? 0, a[1][2] ?? 0], [b[1][0] + w, b[1][1] ?? 0, b[1][2] ?? 0], k) }), F("grand", i % 3 === 0 ? "haut" : i % 3 === 1 ? "colere" : "triste", "ferme", [0.2 * h(T, 4), 0]), { muette: true, main: "pouce" })];
    }
  }
  return [];
}
export type { Fam };
