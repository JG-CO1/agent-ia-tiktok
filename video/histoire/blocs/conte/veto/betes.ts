/** « Veto » — où est Biscotte (et le chiot qu'il a été), dans quelle pose, à chaque instant. PUR : lu par le dessin, les mains de Nino, la caméra et les contrôles. */
import { PI, borne, fen, k01, lisse, mel, sursaut, type V3 } from "../fleurs/poses";
import { ASSIS, COUCHE, DORT, QUATRE, aboieD, avec, bouge, boitesD, collierD, marcheChien, mixD, mondeD, souffleD, trembleD, versD, type PoseD, type VieD } from "./chien";
import { trajet, type Trajet } from "../physique/mouvement";
import { BIS_C, CHIOT, COUSSIN, E, EB, EC, H, IMM, RB, RC, SAB, SAB_H, TABLE, VALISE_P, ZC, gueule, lueur, niveau, pieceDe, wouf, woufs } from "./histoire";
import type { Donnees } from "../atelier/temps";
import { t } from "../atelier/temps";

export type Bete = { id: "biscotte" | "chiot"; p: V3; ry: number; e: number; pose: PoseD; v: VieD; bebe?: boolean; parle?: boolean; /** hors champ des contrôles (minuscule, au loin) */ loin?: boolean };
const cligne = (T: number, g = 0): number => { const u = (T * 0.27 + g) % 1; return u < 0.05 ? Math.sin((PI * u) / 0.05) : 0; };
const paup = (base: number, T: number, g = 0): number => Math.max(base, cligne(T, g));
/** Tourné vers un point, avec un mélange. */
const vers = (p: V3, ry: number, e: number, q: PoseD, c: V3, k = 1, roul = 0): PoseD => { const r = versD(p, ry, e, q, c); return { ...q, rt: [mel(q.rt[0], r[0], k), mel(q.rt[1], r[1], k), q.rt[2] + roul] }; };
/** Tête de Nino pendant la consultation (debout, puis à genoux). */
export const TETE_N: V3 = [-1.0, 1.9, 0.14], TETE_NG: V3 = [-0.86, 1.62, 0.12];
/** Front contre front : Biscotte s'avance au bord de la table. */
export const FRONT_B: V3 = [0.92, TABLE.h, 0.55], FRONT_R = -PI / 2;
export const poseFront = (T: number): PoseD => { const q = souffleD(ASSIS, T, 0.7); return { ...q, C: [0, 0.92, 0.12], tete: [0, 1.46, 0.5], rt: [0.3, 0.98, 0.0], q: { ...q.q, A: 0.16 } }; };

function consult(d: Donnees, T: number): { q: PoseD; v: VieD } {
  const e = E(d), pl = H.seg(d, T), g = e.genou, k = k01(T, g, g + 0.9), but: V3 = [mel(TETE_N[0], TETE_NG[0], k), mel(TETE_N[1], TETE_NG[1], k), mel(TETE_N[2], TETE_NG[2], k)];
  let q = vers(BIS_C, RB, EB, souffleD(ASSIS, T), but, 0.85), or = 0.15, sour = -0.15, pa = 0.18, reg: [number, number] = [0, 0], joie = 0, A = 0.1, bat = 0.12 * Math.sin(T * 1.3);
  const parle = gueule(d, T);
  if (pl === "s6p1") { const u = k01(T, e.retourne, e.retourne + 0.4); q = mixD(q, vers(BIS_C, RB, EB, souffleD(ASSIS, T), [SAB[0], SAB[1] + SAB_H * 0.6, SAB[2]], 1), u * (1 - 0.6 * k01(T, e.pose6, e.pose6 + 0.4))); or = mel(0.1, 0.8, k01(T, e.pose6 - 0.1, e.pose6 + 0.15)); pa = 0.05; reg = [-0.3 * u, 0.3 * u]; q = bouge(q, [0, 0.05 * k01(T, e.pose6, e.pose6 + 0.2), 0], [0, 0, 0.12 * k01(T, e.pose6 + 0.1, e.pose6 + 0.5)]); }
  if (pl === "s7p1") { const u = k01(T, e.c("s7p1") + 0.3, e.c("s7p1") + 0.9); q = bouge(q, [0.02, 0, 0], [0.02, 0.02, 0.3 * u]); or = mel(0.7, 0.35, u); }
  if (pl === "s7p2") { // « Ben… » : il cherche, regarde ailleurs, puis revient
    const a = e.c("s7p2"), w = fen(T, a - 0.1, a + 0.15, t(d, 6, 6) - 0.1, t(d, 6, 6) + 0.3); q = bouge(q, [0, -0.02 * w, 0], [0.55 * w, -0.12 * w, 0.1 * w - 0.16 * k01(T, t(d, 6, 7), t(d, 6, 8))]); reg = [0.5 * w, -0.6 * w]; or = 0.1 + 0.5 * w; sour = -0.35; A = 0.14;
  }
  if (pl === "s9p1") { const c = e.c("s9p1"); q = bouge(q, [0, 0, 0], [0, 0.03, 0.05]); pa = 0.28; joie = 0.25; or = 0.05; A = 0.1 + 0.05 * k01(T, c, c + 1); }
  if (pl === "s9p2") { q = bouge(q, [0, 0, 0], [-0.05, 0.02, -0.14]); pa = 0.34; joie = 0.35; A = 0.16; }
  if (pl === "s9p3") { // il hausse une épaule : ce n'est rien
    const w = fen(T, e.hausse - 0.06, e.hausse + 0.16, e.hausse + 0.42, e.hausse + 0.8); q = { ...bouge(q, [0.05 * w, 0.02 * w, 0], [0.12 * w, -0.08 * w, 0.24 * w]), ep: [1.0 * w, 0.1 * w] }; const f0 = q.g[0]; q = { ...q, g: [[f0[0] + 0.05 * w, f0[1] + 0.13 * w, f0[2] + 0.06 * w], q.g[1], q.g[2], q.g[3]] }; pa = mel(0.3, 0.42, w); joie = 0.45; or = 0; A = 0.1 + 0.12 * k01(T, e.genou, e.genou + 0.8); sour = 0.1; // haussement
  }
  if (pl === "s10p1") { q = bouge(q, [0, -0.03, 0.02], [0.05, 0.05, 0.04]); reg = [0, 0.1]; or = 0.35; pa = 0.14; sour = -0.3; }
  if (pl === "s10p2") { const u = k01(T, e.une - 0.35, e.une + 0.15); q = bouge(q, [0, 0.03 * u, 0.09 * u], [0, -0.03 * u, 0.2 * u]); or = mel(0.3, 0.85, u); pa = 0.02; sour = mel(-0.3, -0.75, u); A = 0.08; }
  if (pl === "s11p3") { const u = lisse(borne((T - e.c("s11p3") + 0.25) / 0.5)); q = mixD(bouge(poseFront(T), [0, 0.09, -0.12], [0, -0.35, 0]), poseFront(T), u); pa = mel(0.3, 1, k01(T, e.front + 0.05, e.front + 0.3)); joie = 1; or = -0.25; A = 0.3; }
  if (pl === "s12p1") { const u = k01(T, e.vide + 0.05, e.vide + 0.4); q = mixD(q, vers(BIS_C, RB, EB, souffleD(ASSIS, T), collierD(BIS_C, RB, EB, ASSIS), 0.0), 0); q = bouge(q, [0, -0.02 * u, 0.03 * u], [0.25 * u, 0.42 * u, 0]); reg = [0, 0.8 * u]; or = mel(0.3, 0.75, u); pa = 0.08; sour = -0.3; }
  if (pl === "s12p2") { // un vrai aboiement, puis la queue
    const w = wouf(T, e.wouf12), u = k01(T, e.queue - 0.1, e.queue + 0.35); q = aboieD(bouge(q, [0, 0.03 * u, 0], [0, 0, 0.16 * Math.sin((T - e.queue) * 5) * u]), w); joie = mel(0.2, 0.9, u); pa = mel(0.1, 0.32, u); or = mel(0.5, 0.2, u) + 0.4 * w; A = mel(0.1, 0.62, u); return { q: { ...q, q: { ...q.q, a0: mel(-0.28, 0.35, u), y0: mel(0.5, 0, u), dy: mel(0.16, 0, u), A } }, v: { or, sour: 0.1, joie, paup: paup(pa, T, 0.3), mus: 0.75 * w + 0.35 * u, langue: u > 0.4, ph: T * 17, bat: 0.5 * Math.sin(T * 9) * u } };
  }
  q = { ...q, q: { ...q.q, A } };
  return { q, v: { or, sour, joie, paup: paup(pa, T, 0.3), reg, mus: parle, bat, ph: T * (A > 0.2 ? 7 : 3) } };
}
/** Le chiot : planté devant le cauchemar. */
function chiot(d: Donnees, T: number): Bete {
  const e = E(d), pl = H.seg(d, T), base: PoseD = { ...QUATRE, g: [[0.24, 0, 0.44], [-0.24, 0, 0.44], [0.25, 0, -0.58], [-0.25, 0, -0.58]], tete: [0, 1.32, 0.68], q: { a0: -0.75, da: 0.1, y0: 0, dy: 0, A: 0.04 } };
  let p = CHIOT, ry = RC, q = base, v: VieD = { or: -0.6, sour: -0.8, paup: 0.02, reg: [0, -0.3] };
  const haut: V3 = [0.2, 3.0, -0.8];
  if (pl === "s8p1") { // il arrive en courant de dessous le lit
    const a = e.c("s8p1"), z = e.z("s8p1"), j = trajet([[-2.0, 1.55], [-1.3, 1.25], [CHIOT[0], CHIOT[2]]], a + 0.25 * (z - a), 2.6, { ryFin: RC }), m = marcheChien(j, T, EC); p = m.p; ry = m.ry; q = { ...m.pose, q: base.q }; v = { ...v, or: 0.3 * Math.sin(T * 14), sour: -0.4 };
    if (T < j.t0 + 0.05) q = { ...q, tete: base.tete };
    q = vers(p, ry, EC, q, haut, 0.6 * k01(T, j.t0 + 0.3, j.t1));
  } else if (pl === "s8p2") { const a = e.c("s8p2"), u = k01(T, a + 0.1, a + 0.5), g = k01(T, a + 0.38, a + 0.68), b0 = { ...base, B: [0, 0.76, -0.54] as V3, C: [0, 0.78, 0.32] as V3 }; q = trembleD(mixD(vers(p, ry, EC, b0, [0.5, 0.75, 4.6], 0.95, 0.14), vers(p, ry, EC, b0, haut, 0.95), g), T, mel(0.6, 1.25, u)); v = { ...v, reg: [0, mel(0.1, -0.3, g)], paup: mel(0.02, 0.0, u), // un coup d'œil vers nous, puis il lève la tête
      bat: 0.4 * Math.sin(T * 43) }; }
  else if (pl === "s8p3") { // il ferme les yeux… et il aboie de toutes ses forces
    const w = wouf(T, e.wouf8), f = k01(T, e.wouf8 - 0.2, e.wouf8 - 0.06), ap = k01(T, e.eclate + 0.25, e.eclate + 0.6); q = trembleD(vers(p, ry, EC, base, ap > 0.02 ? [0, mel(3.0, 3.1, ap), mel(-0.8, -3.6, ap)] : haut, 0.9), T, mel(1.1, 0.5, ap)); q = aboieD(q, 1.25 * w); q = { ...q, B: [q.B[0], q.B[1] - 0.05 * w, q.B[2] - 0.05 * w] }; v = { or: mel(-0.7, 0.8, Math.max(w, ap)), sour: mel(0.9, -0.3, ap), paup: Math.max(0, f * (1 - k01(T, e.eclate + 0.15, e.eclate + 0.35))), reg: [0, -0.4], mus: 0.95 * w + 0.15 * ap, bat: w };
  } else if (pl === "s8p4") { // il a gagné ; il regarde ses pattes trembler
    const a = e.c("s8p4"), u = k01(T, a + 0.35, a + 0.85); ry = 0.42; q = trembleD(mixD(base, { ...base, B: [0, 0.74, -0.5] }, u), T, 1.35); q = bouge(q, [0, -0.12 * u, 0.02], [0.02, mel(-0.3, 0.62, u), 0.08 * u]); v = { or: mel(0.3, -0.5, u), sour: -0.9, paup: paup(0.05, T, 0.1), reg: [0, mel(-0.4, 0.6, u)], mus: 0, humide: true, bat: 0.5 * Math.sin(T * 41) };
  } else { const a = e.c("s8p5"), u = k01(T, a + 0.15, a + 0.55); ry = 0.3; q = trembleD(bouge(base, [0, 0.05 * u, 0.02], [mel(0.0, -0.12, u), mel(0.45, -0.12, u), 0]), T, mel(1.3, 0.75, u)); q = { ...q, q: { ...q.q, a0: mel(-0.75, 0.7, u), A: 0.25 * u } }; v = { or: mel(-0.5, 0.7, u), sour: mel(-0.9, 0.5, u), paup: 0.02, reg: [0, mel(0.6, -0.1, u)], mus: 0, humide: true, bat: 0.25 * Math.sin(T * 41), ph: T * 12 }; }
  return { id: "chiot", p, ry, e: EC, pose: q, v: { ...v, sansSablier: true, T }, bebe: true };
}
/** Salle d'attente : assis contre la chaise de Nino. */
export const BIS_CH: V3 = [0.7, 0, -1.82];
/** Coussin devant la porte : place de Biscotte. */
export const SUR_COUSSIN: V3 = [-0.6, 0.2, -0.52];
/** Il monte sur le coussin (le son lit le même trajet). */
export const jCoussin = (d: Donnees): Trajet => trajet([[-1.68, -0.3], [SUR_COUSSIN[0], -0.52]], E(d).monte, 1.9, { ry0: PI / 2, ryFin: 0.1 });
export function biscotte(d: Donnees, T: number): Bete | null {
  const e = E(d), pl = H.seg(d, T), B = (p: V3, ry: number, pose: PoseD, v: VieD, o: Partial<Bete> = {}): Bete => ({ id: "biscotte", p, ry, e: EB, pose, v: { T, sansSablier: true, ...v }, ...o });
  if (pl.startsWith("s8")) return chiot(d, T);
  if (pl === "s2p1" || pl === "s2p2" || pl === "s4p3" || pl === "s13p1" || pl === "s13p3") return null;
  if (pl === "s1p1" || pl === "s1p2" || pl === "s1p3") {
    const L = { lueur: lueur(d, T), niv: niveau(d, T), sansSablier: false };
    if (pl === "s1p1") { // le sablier se retourne, la lumière jaillit, il sursaute de sa propre voix
      const u = (T - 0.02) / 0.42, y = u > 0 && u < 1 ? 4 * 0.52 * u * (1 - u) : 0, sa = k01(T, 0.02, 0.18), ret = k01(T, 0.62, 0.95);
      let q = mixD(ASSIS, { ...QUATRE, g: [[0.34, 0, 0.56], [-0.34, 0, 0.56], [0.36, 0, -0.62], [-0.36, 0, -0.62]], C: [0, 0.88, 0.3], tete: [0, 1.5, 0.6], q: { a0: 1.25, da: 0.02, y0: 0, dy: 0, A: 0.1 } }, sa); q = bouge(q, [0, 0.1 * sursaut(T, 0.5), 0], [mel(0.25, 0, sa), mel(0.1, 0.5, ret), 0.12 * Math.sin(T * 13) * (1 - ret)]);
      if (y > 0) q = { ...q, g: q.g.map((g, i) => [g[0], g[1] + (i % 2 ? 0.06 : 0.1) * Math.sin(PI * u), g[2]]) as PoseD["g"] };
      return B([BIS_C[0] + 0.12 * k01(T, 0.02, 0.42), BIS_C[1] + y, BIS_C[2]], RB, q, { ...L, ang: PI * (1 - (1 - borne((T + 0.09) / 0.36)) ** 2.2), bal: [0.5 * sursaut(T, 0.12, 9, 0.35), 0.45 * sursaut(T, 0.05, 11, 0.3)], or: mel(0.2, 1, sa), sour: -0.5, paup: 0, reg: [0, mel(0, 0.75, ret)], mus: 0.3 * fen(T, 0, 0.06, 0.24, 0.4), bat: Math.sin(T * 17) * (1 - ret) });
    }
    const c = e.c(pl), u = k01(T, c, c + 0.5), q0 = pl === "s1p2" ? QUATRE : ASSIS, p: V3 = [BIS_C[0] + (pl === "s1p2" ? 0.12 : 0), BIS_C[1], BIS_C[2]];
    let q = souffleD(pl === "s1p2" ? bouge(QUATRE, [0, 0, 0], [0.12, mel(0.5, 0.1, u), 0.1]) : ASSIS, T, 1.2); if (pl === "s1p3") q = vers(p, RB, EB, q, [-1.3, 1.9, 0.1], 0.9, 0.24 * k01(T, c + 0.2, c + 0.7)); void q0;
    return B(p, RB, q, { ...L, or: 0.8, sour: -0.4, paup: paup(0.03, T, 0.5), reg: [0, pl === "s1p2" ? 0.5 : 0], mus: 0.08, bal: [0.06 * Math.sin(T * 5), 0.08 * Math.sin(T * 4)], ph: T * 6 });
  }
  if (H.seg(d, T) === "s3p1" || pl === "s3p2" || pl === "s3p3") { const p: V3 = [pl === "s3p2" ? 1.6 : 0.72, 0, -1.62]; const q = vers(p, 0.12, EB, souffleD(ASSIS, T), pl === "s3p3" ? [1.6, 2.4, -0.9] : [-1.3, 1.4, -0.2], 0.8); return B(p, 0.12, q, { or: 0.4, paup: paup(0.2, T), ph: T * 3 }); }
  if (pl === "s4p1") { // la tête posée sur le genou de Nino, il lève les yeux vers lui
    const p = BIS_CH, a = e.c("s4p1"), u = k01(T, a + 0.25, a + 0.9), q = vers(p, -0.35, EB, souffleD(ASSIS, T, 0.9), [-0.42, 1.55, -1.6], 0.7, -0.2 * u); return B(p, -0.35, bouge(q, [-0.04 * u, -0.05 * u, 0.03 * u]), { or: mel(0.4, -0.1, u), sour: -0.35, paup: paup(mel(0.12, 0.35, u), T), reg: [-0.4, -0.5], joie: 0.3 * u, ph: T * 5 });
  }
  if (pl === "s4p2") { // trois heures : il fait face au bout du couloir, pas à la porte
    const p: V3 = [0.35, 0, -0.42], ry = -PI / 2 + 0.42, w = woufs(T, e.wouf4); let q = vers(p, ry, EB, souffleD(QUATRE, T, 1.2), [-8, 1.0, 0], 0.5); q = aboieD(q, w); return B([p[0] + 0.05 * w, p[1], p[2]], ry, { ...q, q: { ...q.q, a0: 1.05, A: 0.05 } }, { or: 0.75 + 0.25 * w, sour: 0.7, paup: 0.06 + 0.2 * w, mus: 0.9 * w, bat: 0.7 * w });
  }
  if (pl === "s4p4") { const q0 = pieceDe(4), w = wouf(((T - e.allume[0]) % 0.42) + 0, 0.0); return B([q0.x + 0.55, q0.y + 0.1, -IMM.p + 1.35], -PI / 2 + 0.7, aboieD(QUATRE, w), { or: 0.8, sour: 0.5, mus: 0.9 * w }, { e: 0.62, loin: true }); }
  if (pl === "s5p1") { const p: V3 = [0.28, 0, 0.42], q = bouge(vers(p, 0.0, EB, souffleD(ASSIS, T), [-0.6, 1.2, 2.5], 0.5), [0, -0.12, 0.05], [0, 0.3, 0.06]); return B(p, -0.12, q, { or: -0.9, sour: -0.9, paup: paup(0.28, T, 0.2), reg: [-0.2 + 0.5 * Math.sin(T * 0.9), -0.4], bat: 0 }); }
  if (pl === "s5p2") { const p: V3 = [0.22, 0, -1.62], q = vers(p, 0.3, EB, souffleD({ ...COUCHE, tete: [0, 0.76, 0.66] }, T, 0.8), [VALISE_P[0], 0.45, VALISE_P[2] + 0.5], 0.62); return B(p, 0.3, q, { or: -0.7, sour: -0.95, paup: paup(0.25, T, 0.4), reg: [0.2, -0.1] }); }
  if (pl === "s11p1") { const p: V3 = [1.2, 0, 0.75], ry = -PI + 0.34, u = k01(T, e.ferme, e.ferme + 0.5); let q = souffleD(ASSIS, T); q = { ...vers(p, ry, EB, q, [0, 1.6, -3.2], 0.9, 0.16 * u) }; return B(p, ry, { ...q, q: { ...q.q, A: mel(0.4, 0.06, u) } }, { or: mel(0.7, 0.2, u), sour: -0.6, paup: paup(0.12, T), ph: T * 9, bat: 0.1 }); }
  if (pl === "s11p2") { // il attend toute la journée, puis la porte s'ouvre
    const p: V3 = [1.42, 0.04, 0.02], ry = -PI / 2 + 0.16, a = e.c("s11p2"), u = k01(T, e.ouvre2 - 0.18, e.ouvre2 + 0.12), s = k01(T, a, a + 0.3); let q = mixD(souffleD(DORT, T, 0.8), souffleD(COUCHE, T), u); const but = vers(p, ry, EB, souffleD({ ...COUCHE, tete: [0, 1.0, 0.56] }, T), [0, 1.7, -2.9], 1); q = mixD(q, but, u * k01(T, e.ouvre2 - 0.05, e.ouvre2 + 0.3)); void s;
    return B(p, ry, { ...q, q: { ...q.q, A: mel(0.03, 0.6, u), a0: mel(-0.24, 0.3, u), y0: mel(0.6, 0, u), dy: mel(0.17, 0, u) } }, { or: mel(-0.15, 1, u), sour: mel(-0.7, 0.1, u), paup: mel(0.55, 0.0, u), joie: 0.8 * k01(T, e.ouvre2 + 0.15, e.ouvre2 + 0.5), mus: 0.3 * u, langue: T > e.ouvre2 + 0.4, ph: T * 17, bat: 0.4 * Math.sin(T * 8) * u });
  }
  if (pl === "s13p2") { const p: V3 = [0.5, 0, -0.38], ry = -PI / 2 + 0.55, w = woufs(T, e.wouf13); let q = vers(p, ry, EB, souffleD(QUATRE, T, 1.2), [-8, 1.0, 0], 0.4); q = aboieD(q, w); return B(p, ry, { ...q, q: { ...q.q, a0: 1.05, A: 0.3 } }, { or: 0.75 + 0.25 * w, sour: 0.45, joie: 0.3, paup: 0.06 + 0.2 * w, mus: 0.9 * w, bat: 0.7 * w, ph: T * 13 }); }
  if (pl === "s13p4") { // il regarde papa poser le coussin… puis il monte dessus
    const j = jCoussin(d), m = marcheChien(j, T, EB), av = k01(T, j.t0 - 0.35, j.t0), y = SUR_COUSSIN[1] * k01(m.p[0], -1.35, -0.95), as = k01(T, j.t1 - 0.1, j.t1 + 0.4), as0 = souffleD(ASSIS, T);
    const attend = vers([-1.68, 0, -0.3], 0.75, EB, as0, [0.3, 0.9, -0.2], 0.95, -0.18), p: V3 = [m.p[0], y, m.p[2]]; const ry = T < j.t0 ? mel(0.75, PI / 2, av) : m.ry; const q = T < j.t0 ? mixD(attend, QUATRE, av) : mixD(m.pose, vers(p, ry, EB, as0, [1.2, 1.5, 0.6], 0.6), as);
    return B(p, ry, { ...q, q: { ...q.q, A: 0.35 } }, { or: 0.5, sour: -0.2, joie: 0.5 * as, paup: paup(0.12, T, 0.2), ph: T * 11 });
  }
  if (pl === "s13p5" || pl === "s14p1") {
    const fin = pl === "s14p1", p: V3 = fin ? SUR_COUSSIN : [-0.66, 0.2, -0.24], ry = fin ? 0.0 : 0.5, u = k01(T, e.demi - 0.6, e.demi - 0.2), vu = 1 - k01(T, e.merci - 0.05, e.merci + 0.35); let q = souffleD(ASSIS, T);
    if (!fin) { q = mixD(q, vers(p, ry, EB, q, [-8, 0.8, -0.4], 1), u * vu); q = bouge(q, [0.06 * (1 - vu), -0.05 * (1 - vu), 0], [0.4 * (1 - vu), 0.05 * (1 - vu), -0.2 * (1 - vu)]); return B(p, ry, { ...q, q: { ...q.q, A: 0.3 } }, { or: mel(0.3, 0.9, u * vu), sour: mel(0, 0.4, u * vu), joie: 0.8 * (1 - vu), paup: paup(mel(0.1, 0.5, 1 - vu), T, 0.2), ph: T * 10 }); }
    const k = k01(T, t(d, 13, 3), t(d, 13, 5)); q = bouge(q, [0, 0.02, 0.02], [0, 0.02, 0.24 * k + 0.02 * Math.sin(T * 1.3)]); return B(p, ry, { ...q, q: { ...q.q, A: 0.34 } }, { or: mel(0.3, 0.8, k), sour: -0.2, joie: 0.35, paup: 0.1, ph: T * 10, bat: 0.15 * Math.sin(T * 2.2) });
  }
  const { q, v } = consult(d, T), front = pl === "s11p3", vide = T > e.vide;
  return B(front ? FRONT_B : BIS_C, front ? FRONT_R : RB, q, { ...v, T, sansSablier: false, lueur: lueur(d, T), niv: vide ? 0 : niveau(d, T) * 0.94 + 0.05 * k01(e.vide - T, 0, 1.5), bal: [0.03 * Math.sin(T * 2.2), 0.05 * Math.sin(T * 1.7)] }, { parle: gueule(d, T) > 0 });
}
export const sujetsDe = (b: Bete): Array<{ c: V3; h: V3 }> => boitesD(b.p, b.ry, b.e, b.pose, b.bebe);
export const museau = (b: Bete): V3 => { const q = b.pose, l = 0.62; return mondeD(b.p, b.ry, b.e, [q.tete[0] + l * Math.sin(q.rt[0]) * Math.cos(q.rt[1]), q.tete[1] - 0.12 - l * Math.sin(q.rt[1]), q.tete[2] + l * Math.cos(q.rt[0]) * Math.cos(q.rt[1])]); };
export { collierD, ZC, COUSSIN };
