/**
 * « Règle n°22 » (fenetre) — CE QUE FAIT LA STATUE, plan par plan : l'œil à la fenêtre, le doigt devant la bouche, les pas délicats, la main sur les toits,
 * le regard qui suit les passants le jour, le sourire du soir. PUR (aucun dessin ici).
 */
import { PI, borne, fen, k01, lisse, mel, pt, type V3 } from "../fleurs/poses";
import { E, FAC, FEN_CH, FEN_MA, MAMIE, BOUL, DAME, PENTE, RENE, RUE_CH, seg, toitY, type Donnees } from "./histoire";
import { SOCLE, H_SOCLE, avenue } from "./decors";
import { appuis, brasOuverts, cligne, mainTorse, marcheS, mixS, regardeS, rig, surTete, type Appui, type MainS, type PoseS } from "./rig";

const REPOS: PoseS = { p: [0, 0, 0], ry: 0, ech: 1, b: [0, -0.12, 0], pg: [0.62, 0, 0.1], pd: [-0.62, 0, -0.15], paup: 0.12, mg: brasOuverts(1, 0.14), md: brasOuverts(-1, 0.14) };
const vie = (T: number, q: PoseS): PoseS => ({ ...q, lean: (q.lean ?? 0) + 0.008 * Math.sin(T * 1.3), tete: [(q.tete?.[0] ?? 0), (q.tete?.[1] ?? 0) + 0.01 * Math.sin(T * 1.1 + 1), (q.tete?.[2] ?? 0)] });
/** Place la statue pour que son œil (`c` = +1 gauche) ou le milieu de son visage (`c` = 0) soit exactement en `cible`. */
export function oeilEn(q: PoseS, cible: V3, c: 1 | -1 | 0): PoseS {
  const r = rig({ ...q, p: [0, 0, 0] }), e = c ? pt(c > 0 ? r.oeilG : r.oeilD, [0, 0, 0]) : surTete(r, [0, -0.1, 0.9]);
  return { ...q, p: [cible[0] - e[0], cible[1] - e[1], cible[2] - e[2]] };
}
const v = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const nor = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cx = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Poignet tel que le point `l` de la main (repère de la main) tombe sur `cible`. */
export function mainEn(cible: V3, dir: V3, paume: V3, l: V3, ech: number, doigts: number[], pole?: V3): MainS {
  const Y = nor([-dir[0], -dir[1], -dir[2]]), z0 = nor(paume), pr = z0[0] * Y[0] + z0[1] * Y[1] + z0[2] * Y[2], Z = nor([z0[0] - Y[0] * pr, z0[1] - Y[1] * pr, z0[2] - Y[2] * pr]), X = cx(Y, Z);
  return { p: [0, 1, 2].map((i) => cible[i] - ech * (X[i] * l[0] + Y[i] * l[1] + Z[i] * l[2])) as V3, dir, paume, doigts, monde: true, pole };
}
const mixMain = (a: MainS, b: MainS, k: number): MainS => ({ ...b, p: v(a.p, b.p, k), dir: v(a.dir, b.dir, k), paume: v(a.paume, b.paume, k), doigts: (a.doigts ?? [0.2, 0.2, 0.2, 0.2, 0.2]).map((q, i) => mel(q, (b.doigts ?? [])[i] ?? q, k)) });

// ------------------------------------------------------------------ L'œil dans la fenêtre (pièce en z > 0)
export function oeilFenetre(T: number, y: number, cible: V3, o: { ech?: number; z?: number; x?: number; paup?: number; grand?: number; sourire?: number; lueur?: number; flotte?: V3; regard?: [number, number] } = {}): PoseS {
  const e = o.ech ?? 1.95, q: PoseS = { ...REPOS, ech: e, buste: true, tete: [-0.42, 0.08, 0.05], paup: o.paup ?? 0.05, grand: o.grand ?? 0.4, sourire: o.sourire ?? 0.2, lueur: o.lueur ?? 0 };
  const fl = o.flotte ?? [0, 0, 0], p = oeilEn(q, [(o.x ?? 0.08) + fl[0] + 0.015 * Math.sin(T * 1.1), y + 0.02 + fl[1] + 0.02 * Math.sin(T * 0.9), (o.z ?? -1.5) + fl[2]], 1), r = rig(p), c = pt(r.tete.clone().invert(), cible), d: V3 = [c[0] - 0.53, c[1] - 0.12, c[2] - 0.8];
  const la = Math.atan2(d[0], d[2]), ta = Math.atan2(-d[1], Math.hypot(d[0], d[2]));
  return { ...p, oeil: [borne(la, -0.7, 0.7) + (o.regard?.[0] ?? 0), borne(ta, -0.5, 0.5) + (o.regard?.[1] ?? 0)] };
}

// ------------------------------------------------------------------ La main sur les toits
export type Cible = "rene" | "dame" | "boul" | "mamie";
const POSTE: Record<Cible, { p: V3; ry: number; s: 1 | -1; c: 1 | -1; lean: number; pt: V3; n: V3; dir: V3 }> = (() => {
  const S = Math.sin(PENTE), C = Math.cos(PENTE), devant = (s: 1 | -1, h: number, u: number, z: number): V3 => [s * (FAC + u), toitY(h, u), z], n = (s: 1 | -1): V3 => [-s * S, C, 0], mont = (s: 1 | -1, z: number): V3 => nor([s * C, S, z]);
  const a = MAMIE.l / 2 + 0.5, dz = 1.75;
  return {
    rene: { p: [-5.2, 0, RENE.z - 3.6], ry: -0.2, s: -1, c: -1, lean: 0.34, pt: devant(-1, RENE.h, 0.9, RENE.z - 0.4), n: n(-1), dir: mont(-1, -0.25) },
    dame: { p: [5.3, 0, DAME.z - 3.2], ry: 0.2, s: 1, c: 1, lean: -0.02, pt: devant(1, DAME.h, 0.15, DAME.z - 0.4), n: n(1), dir: mont(1, 0.12) },
    boul: { p: [-5.1, 0, BOUL.z - 3.8], ry: -0.15, s: -1, c: -1, lean: 0.26, pt: devant(-1, BOUL.h, 0.9, BOUL.z - 0.4), n: n(-1), dir: mont(-1, 0.3) },
    mamie: { p: [4.4, 0, MAMIE.z - 1.8], ry: 0.25, s: 1, c: 1, lean: 0.22, pt: [FAC + 0.8, MAMIE.h + 0.32 + (a - dz) * Math.tan(PENTE), MAMIE.z + dz], n: [0, C, S], dir: nor([0.8, 0.36, -0.5]) },
  };
})();
export const POINT = (q: Cible): V3 => POSTE[q].pt;
/** Elle est devant la maison ; la main descend et se pose à `t0`, tout doucement. `leve` = hauteur de départ. */
export function surToit(q: Cible, T: number, t0: number, o: { d?: number; leve?: number; sourire?: number; or?: number } = {}): PoseS {
  const P = POSTE[q], k = lisse(borne((T - t0 + (o.d ?? 1.1)) / (o.d ?? 1.1))) , pousse = fen(T, t0, t0 + 0.25, t0 + 0.4, t0 + 1.1), H = (1 - k) * (o.leve ?? 2.4) - 0.05 * pousse;
  const base: PoseS = { ...REPOS, p: P.p, ry: P.ry, lean: P.lean * (0.75 + 0.25 * k), b: [0, -0.15 - 0.5 * Math.max(0, P.lean), 0], paup: 0.3, sourire: (o.sourire ?? 0.25) * k + 0.15, lueur: (o.or ?? 1) * k01(T, t0 + 0.1, t0 + 0.7) };
  const but: V3 = [P.pt[0] + P.n[0] * (H + 0.17), P.pt[1] + P.n[1] * (H + 0.17), P.pt[2] + P.n[2] * (H + 0.17)], plis = [0.05, 0.03, 0.02, 0.03, 0.05].map((x, i) => x + (1 - k) * (0.28 + 0.05 * i));
  const m = mainEn(but, P.dir, [-P.n[0], -P.n[1] - 0.25 * (1 - k), -P.n[2]], [0, -0.75, 0], 1, plis, [P.c * 0.8, -0.4, -0.6]);
  const autre = brasOuverts((-P.c) as 1 | -1, 0.2), cc: MainS = { ...autre, p: [autre.p[0], autre.p[1], autre.p[2] + 0.5 * Math.max(0, P.lean)] };
  const g: PoseS = { ...base, mg: P.c > 0 ? m : cc, md: P.c < 0 ? m : cc };
  return vie(T, regardeS(g, [P.pt[0], P.pt[1] - 0.6, P.pt[2]], 0.42));
}

// ------------------------------------------------------------------ Marches
/** Bras de marche : un peu écartés, doigts légers, elle fait attention à tout. */
const delicat = (T: number, a: 1 | -1, k = 0): MainS => { const q = brasOuverts(a, 0.3 + 0.05 * Math.sin(T * 2 + a)); return { ...q, p: [q.p[0], q.p[1] + k, q.p[2] + 0.35 * Math.sin(T * 2.1 + (a > 0 ? 0 : PI))] }; };
export const PAS: Record<"boum" | "suit" | "maisons" | "repart", (d: Donnees) => Appui[]> = {
  boum: (d) => { const b = E(d).boums, A = appuis([0.5, -7.4], [0.5, 2.2], b[0], (b[2] - b[0]) / 2, 3, -1); return A.map((q) => (q.t < 0 ? q : { ...q, vol: 0.52 })); },
  suit: (d) => { const e = E(d); return appuis([1.2, -3.6], [1.2, 7.0], e.pied - 0.72, 0.72, 3, -1); },
  maisons: (d) => { const e = E(d); return appuis([0.4, -33], [0.4, -17.4], e.c.maisons + 0.25, 0.68, 5, 1); },
  repart: (d) => { const e = E(d); return appuis([-0.4, -6.2], [2.8, -11.5], e.repart + 0.45, 0.7, 2, -1); },
};
export const CABLE = { z: -23.6, y: 10.4, bas: 9.5, haut: 14.75 };
/** Hauteur du milieu de la guirlande : soulevée à deux doigts, puis reposée. */
export const leveCable = (d: Donnees, T: number) => { const e = E(d); return fen(T, e.souleve, e.souleve + 0.75, e.souleve + 1.75, e.souleve + 2.7); };

// ------------------------------------------------------------------ Plan par plan
export function statueA(d: Donnees, T: number): PoseS | null {
  const e = E(d), s = seg(d, T);
  switch (s) {
    case "oeil": case "pupille": {
      const k = k01(T, 0.12, e.trouve), nino: V3 = [-0.6, 2.42, 1.7];
      return oeilFenetre(T, FEN_CH, s === "oeil" ? nino : v(nino, [0.4, 2.8, 4.2], k01(T, e.c.pupille + 0.5, e.c.pupille + 0.85)), { regard: [0.34 * (1 - k), -0.2 * (1 - k)], grand: 0.45 + 0.4 * k01(T, e.c.pupille + 0.2, e.c.pupille + 0.5), paup: 0.04 + 0.75 * cligne(T, e.c.pupille + 1.15, 0.45), z: -1.5 + 0.12 * k01(T, 0, 3), flotte: [0.95 * (1 - k01(T, -0.12, 0.55)), -0.55 * (1 - k01(T, -0.12, 0.55)), 0] }); // image 0 : l'œil est déjà là, il finit de glisser dans la fenêtre
    }
    case "leve": { const k = k01(T, e.ombre, e.ombre + 0.9); return oeilFenetre(T, FEN_CH, [-0.5, 2.1, 1.7], { flotte: [1.6 * (1 - k), -1.9 * (1 - k), 0], grand: 0.35 }); }
    case "elle": {
      const k = k01(T, e.c.elle - 0.1, e.c.elle + 0.75), q: PoseS = { ...REPOS, ech: 1.3, lean: 0.3, sourire: 0.3, paup: 0.1, grand: 0.25, p: [0, 0, 0] };
      return vie(T, regardeS(oeilEn(q, [0.05, FEN_CH - 0.12, mel(-1.9, -3.4, k)], 0), [-0.4, 2.2, 1.7], 0.8));
    }
    case "chut": {
      const ech = 1.3, k = k01(T, e.doigt, e.doigt + 0.42), q0: PoseS = { ...REPOS, ech, lean: 0.24, sourire: 0.35, moue: 0.75 * k * (1 - k01(T, e.repart, e.repart + 0.3)), paup: 0.12 + 0.8 * cligne(T, e.chut + 0.42, 0.4), grand: 0.15, md: { ...brasOuverts(-1, 0.1), p: [-1.9, 1.4, 1.6] } };
      const q1 = regardeS(oeilEn(q0, [0.02, FEN_CH + 0.2, -4.0], 0), [0.75, 2.6, 1.0], 0.85), bas = surTete(rig(q1), [0, -0.55, 1.62]);
      const M1 = mainTorse(q1, mainEn(bas, [0.1, 1, 0.03], [0.86, 0, -0.5], [-0.36, -1.85, 0], ech, [0.75, 0.02, 0.95, 1, 1], [-0.7, -0.8, 0.2])), pose = { ...q1, md: mixMain(q0.md!, M1, k) };
      const part = k01(T, e.repart, e.repart + 1.0), va = k01(T, e.repart + 0.15, e.repart + 1.6);
      if (part <= 0) return vie(T, pose);
      const q2: PoseS = { ...pose, p: [pose.p[0] + 2.6 * va, pose.p[1] + 0.35 * Math.sin(PI * va), pose.p[2] - 5.4 * va], ry: 1.5 * part, tete: [mel(pose.tete![0], 0.35, part), mel(pose.tete![1], 0.05, part), 0], lean: mel(0.24, 0.05, part), md: mixMain(pose.md!, brasOuverts(-1, 0.25), part) };
      return q2;
    }
    case "place": {
      const passe = T - e.c.place, q: PoseS = { ...REPOS, p: [SOCLE[0], H_SOCLE, SOCLE[2] + 0.1], b: [0, -0.05, 0], mg: brasOuverts(1, 0.86), md: brasOuverts(-1, 0.86), paup: 0.16 + 0.35 * k01(passe, 1.5, 2.3) + 0.6 * cligne(passe, 0.5, 0.4), sourire: 0.25 * (1 - k01(passe, 1.4, 2.2)) };
      return vie(T, regardeS(q, [mel(-4.6, 4.2, k01(passe, 0.1, 2.0)), 1.6, 3.2], 0.35, 0.95));
    }
    case "boum": return { ...vie(T, marcheS(PAS.boum(d), T, 0) as PoseS), mg: delicat(T, 1), md: delicat(T, -1), paup: 0.2, sourire: 0.2 };
    case "suit": return { ...marcheS(PAS.suit(d), T, 0), mg: delicat(T, 1), md: delicat(T, -1), paup: 0.2, tete: [0, 0.2, 0] };
    case "maisons": {
      const q: PoseS = { ...marcheS(PAS.maisons(d), T, 0), mg: delicat(T, 1), paup: 0.2, sourire: 0.25, tete: [0.0, 0.12, 0] }, k = leveCable(d, T), y = mel(CABLE.bas, CABLE.haut, k);
      const tient = fen(T, e.souleve - 0.35, e.souleve, e.souleve + 2.7, e.souleve + 3.1), M: MainS = mainTorse(q, mainEn([q.p[0] - 1.5, y, CABLE.z], [0.15, 0.95, 0.5], [0.2, -0.1, 1], [-0.3, -1.6, 0.25], 1, [0.45, 0.4, 0.5, 0.25, 0.1], [-1, -0.2, -0.2]));
      const w: PoseS = { ...q, md: mixMain(delicat(T, -1), M, tient) };
      return regardeS({ ...w, tete: [0, 0, 0] }, k > 0.05 && T < e.passe ? [q.p[0] - 1.2, y, q.p[2] + 3] : [5, 6, q.p[2] + 9], 0.7, 0.8);
    }
    case "rene": return surToit("rene", T, e.mR, { d: 0.75, leve: 2.0 });
    case "dame": return surToit("dame", T, e.mD, { d: 0.85, leve: 1.4 });
    case "boulanger": return surToit("boul", T, e.mB, { d: 0.75, leve: 2.6 });
    case "main": return surToit("rene", T, e.pose, { d: 1.35, leve: 2.3 });
    case "effet": {
      const s0 = 0.7 + 0.035 * k01(T, e.c.effet, e.c.effet + 2.6) * 2.4, q = avenue(s0), A = appuis(avenue(0.66).p, avenue(0.86).p, e.c.effet - 0.4, 0.78, 6, 1);
      return { ...marcheS(A, T, q.ry), mg: delicat(T, 1), md: delicat(T, -1), paup: 0.2, sourire: 0.4, lueur: 0.6 };
    }
    case "chez": return surToit("mamie", T, e.c.chez - 0.5, { d: 0.4, sourire: 0.1 });
    case "part": { const k = k01(T, e.statue - 0.75, e.statue + 0.35); return k <= 0 ? null : oeilFenetre(T, FEN_MA, [0.1, 1.9, 2.6], { flotte: [-1.7 * (1 - k), 0.5 * (1 - k), 0], grand: 0.1, sourire: 0.8, paup: 0.16 + 0.12 * k01(T, e.statue + 0.2, e.statue + 0.8), lueur: 0.6 }); }
    case "regarde": {
      const k = k01(T, e.sourit, e.sourit + 0.8), q: PoseS = { ...REPOS, p: [1.7, -2.6, MAMIE.z + 0.2], ry: PI / 2 - 0.75, lean: 0.5, tete: [0, 0, 0.06 * k], paup: 0.2 + 0.12 * k + 0.7 * cligne(T, e.dedans + 0.25, 0.45), sourire: 0.15 + 0.85 * k, lueur: 0.45 + 0.3 * k, mg: { ...brasOuverts(1, 0.1), p: [1.5, 0.9, 2.0] }, md: { ...brasOuverts(-1, 0.1), p: [-1.5, 0.9, 2.0] } };
      return vie(T, regardeS(q, [FAC - 0.4, 2.4, MAMIE.z + 0.6], 0.3, 1));
    }
    case "abonne": { const u = T - e.c.abonne, q: PoseS = { ...REPOS, p: [SOCLE[0], H_SOCLE, SOCLE[2] + 0.1], mg: brasOuverts(1, mel(0.5, 0.95, k01(u, 0, 1.4))), md: brasOuverts(-1, mel(0.5, 0.95, k01(u, 0, 1.4))), paup: 0.14 + 0.7 * cligne(u, 1.9, 0.45), sourire: 0.95, lueur: 0.9 }; return vie(T, regardeS(q, [0.4, 1.8, 7], 0.6)); }
    default: return null;
  }
}
