/** Lieu « kinshasa » : ouverture à froid et chapitre 5. Décors : `base` (stade de Kinshasa, nuit), `manille`, `spinks` (1978), `ceintures` (estrade). PUR. */
import { bx, liste, sp, type ListeO } from "../../../atelier/dessin";
import type { LieuAtelier } from "../../../atelier/longue";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import { eclats } from "../../../atelier/decors";
import { texHalo } from "../../../atelier/toile";
import { cut, type Donnees } from "../../../atelier/temps";
import { PI, alea, borne, fen, k01, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { photos } from "../../commun";
import { bornes, passage } from "../../temps";
import { poseVelo, velo } from "./velo";
import { ganter } from "./gants";
import { SOL, cordesSouples, gantDe, pliDos, type Frappe } from "./boxe";
import { CORDES, LAMPES, LAMPES_USA, RANGS, TRIB, banderole, ceintureSur, decor, fumee, moucherons, poussiere, proches, projo, tableau, tribunes, ventilos, type Vue } from "./decor";
import { FINAL, K, OUV, coupsManille, gensBase, gensManille, gensSpinks, listeCorde, souvenir, tKO, tauFin, tauOuv } from "./scene";

const ouA = (d: Donnees, T: number): string => {
  const p = passage(d, T);
  if (p === "manille") return "manille";
  if (p !== "spinks") return "base";
  const { c } = K(d);
  return T < c(212) || (T >= c(226) && T < c(236)) ? "ceintures" : "spinks";
};
const gens = (d: Donnees, T: number) => { const o = ouA(d, T); return o === "manille" ? gensManille(d, T) : o === "spinks" ? gensSpinks(d, T) : o === "ceintures" ? [] : gensBase(d, T); };

// ------------------------------------------------------------------ Lumière de la nuit : les projecteurs s'éteignent un à un avant le vélo
const eteint = (d: Donnees, T: number): number[] => { const { o } = K(d), a = o(41) + 0.25; return LAMPES.map((_, i) => (T > 100 ? 1 : 1 - k01(T, a + i * 0.17, a + i * 0.17 + 0.07))); };
export const nuit = (d: Donnees, T: number): number => eteint(d, T).reduce((s, x) => s + x, 0) / 6;
/** Ferveur du public 0..1,2. */
function ferveur(d: Donnees, T: number): number {
  const { c, o } = K(d), k = tKO(d), p = passage(d, T);
  if (T < 100) return 0.55 * nuit(d, T) + 0.15 * fen(T, 1, 1.4, 3, 4) * nuit(d, T) * (T < o(41) ? 1 : 1);
  if (p === "manille") return T < c(170) ? 0.6 : T < c(187) ? 0.15 : T < c(190) ? 0.7 : 0.12;
  if (p === "spinks") return T < c(219) ? 0.45 : 0.95;
  if (T < c(24)) return 0.9;
  if (T < c(111)) return 0.6;
  return mel(0.65, 1.15, k01(T, k.sol - 1.1, k.sol + 0.1));
}
/** Vibration des cordes après les coups. */
const vibre = (T: number, F: Frappe[], de = "foreman") => F.reduce((s, c) => Math.max(s, c.de === de && c.but !== "vide" && T > c.t ? (c.force ?? 1) * Math.exp(-(T - c.t) / 0.22) : 0), 0);

// ------------------------------------------------------------------ Effets de combat
/** Gouttes de sueur au contact : éventail balistique, `v` = vitesse, dans la direction `n`. */
function sueur(L: ListeO, u: number, p: V3, n: V3, force: number, g: number, nb = 26, e0 = 1): void {
  if (u < 0 || u > 0.95) return;
  for (let i = 0; i < nb * force; i++) {
    const a = alea(g + i * 3) * 2 * PI, b = alea(g + i * 7), v = (1.4 + 3.8 * b) * force, o = 0.35 + 0.9 * alea(g + i * 5), e = (0.018 + 0.036 * alea(g + i * 11)) * e0 * (1 - 0.6 * u);
    const x = p[0] + (n[0] * 1.1 + Math.cos(a) * o * 0.7) * v * u, y = p[1] + (0.35 + n[1] + Math.sin(a) * o * 0.8) * v * u - 5.5 * u * u, z = p[2] + (n[2] * 1.1 + Math.sin(a * 1.7) * o * 0.7) * v * u;
    if (y > SOL + 0.02) sp(L, [x, y, z], [e, e * 1.35, e], "#EAF4FF", "lum", undefined, null, i % 3 ? 0.62 : 1);
  }
}
/** Souffle court autour du point d'impact (anneau pâle). */
function onde(L: ListeO, u: number, p: V3, cam: Vue, r = 1.1, force = 0.5): void {
  if (u < 0 || u > 0.22) return;
  const k = u / 0.22, e = r * (0.5 + 1.4 * k);
  L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [e, e, 1]), tex: texHalo(), additif: true, alpha: true, opac: Math.round(force * (1 - k) * 20) / 20, brut: 0.9 });
}
function coupsVisibles(L: ListeO, T: number, F: Frappe[], qui: (t: number) => ReturnType<typeof gens>, cam: Vue): void {
  F.forEach((c, i) => {
    if (c.but === "vide" || T < c.t - 0.01 || T > c.t + 0.95) return;
    const a = qui(c.t), de = a.find((x) => x.id === c.de), cib = a.find((x) => x.id !== c.de && x.id !== "arbitre");
    if (!de || !cib) return;
    const p = gantDe(de, c.cote), dx = cib.p[0] - de.p[0], dz = cib.p[2] - de.p[2], l = Math.hypot(dx, dz) || 1;
    sueur(L, T - c.t, p, [dx / l, 0.1, dz / l], (c.force ?? 0.8) * (c.but === "tete" ? 1 : 0.55), i * 50);
    onde(L, T - c.t, p, cam, 1.2, 0.35);
  });
}
/** Le tapis encaisse la chute : onde de blocs qui court dans la toile, poussière et sueur soulevées. */
function choc(L: ListeO, T: number, t0: number, c: V3, ax: V3, cam: Vue): void {
  const u = T - t0;
  if (u < -0.01) return;
  if (u < 1.1) {
    const n = 30, e = 7.4 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = -3.7 + e * (i + 0.5), z = -3.7 + e * (j + 0.5), dx = x - c[0], dz = z - c[2], s = borne(dx * ax[0] + dz * ax[2], -1.3, 1.3), r = Math.hypot(dx - s * ax[0], dz - s * ax[2]);
      if (r < 0.62) continue;
      const w = r - 0.62 - u * 6.5, y = 0.2 * Math.exp(-u / 0.42) * Math.exp(-r * 0.22) * Math.exp(-w * w * 3.2);
      if (y > 0.012) bx(L, [x, SOL + y / 2, z], [e * 1.01, y + 0.02, e * 1.01], (i + j) % 2 ? "#B4AF9E" : "#BDB8A7", "tissu", undefined, null, undefined, false);
    }
  }
  for (let i = 0; i < 90; i++) {
    const a = alea(i * 3) * 2 * PI, s = (alea(i * 5) - 0.5) * 2.6, v = 1.2 + 3.6 * alea(i * 7), h = 2 + 3.4 * alea(i * 11), y = SOL + 0.05 + h * u - 7 * u * u, e = 0.03 + 0.045 * alea(i * 13);
    if (y > SOL) sp(L, [c[0] + ax[0] * s + Math.cos(a) * (0.3 + v * u), y, c[2] + ax[2] * s + Math.sin(a) * (0.3 + v * u)], [e, e, e], "#F4F0E2", i % 2 ? "lum" : "lisse", undefined, null, 0.8);
  }
  if (u < 1.8) for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 2 * PI, s = (alea(i * 5) - 0.5) * 2.4, r = 0.5 + 2.3 * (1 - Math.exp(-u * 2.6)), p: V3 = [c[0] + ax[0] * s + Math.cos(a) * r, SOL + 0.28 + 0.3 * u, c[2] + ax[2] * s + Math.sin(a) * r], e = 1.1 + 1.5 * u;
    L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [e * 1.5, e, 1]), tex: texHalo(), alpha: true, opac: Math.round(0.34 * borne(u * 12) * (1 - u / 1.8) * 20) / 20, brut: 0.75 });
  }
}

function effets(d: Donnees, T1: number, cam: Vue, ou: string): ListeO {
    const T = souvenir(d, T1), L = liste(), { c, o, w } = K(d), en = ferveur(d, T);
    if (ou === "ceintures") {
      const n = T < c(226) ? 2 : 3, t3 = w(234) - 0.1;
      for (let i = 0; i < n; i++) { const k = i < 2 ? 1 : k01(T, t3 - 0.55, t3 + 0.35); ceintureSur(L, i, k, T); projo(L, [CX[i], 7.2, 0.9], T < c(226) ? 1 : [k01(T, w(226), w(226) + 0.1), k01(T, w(230), w(230) + 0.1), k01(T, t3 - 0.6, t3 - 0.4)][i], cam, { l: 3.2, h: 6.4, force: 0.6, e: 0.9, c: "#FFE9C0" }); }
      poussiere(L, T, { c: [0, 2.6, 0.6], s: [10, 4.5, 3] }, 60, "#FFE8B8", 1.2);
      if (T > t3 + 0.3 && T < t3 + 1.3) for (let i = 0; i < 26; i++) { const a = alea(i * 3) * 2 * PI, u = T - t3 - 0.3, r = 0.5 + u * (1.4 + 2 * alea(i)); sp(L, [3.3 + Math.cos(a) * r, 1.8 + Math.sin(a) * r * 0.8 - u * u, 0.5], [0.05, 0.05, 0.05], "#FFE08A", "lum", undefined, null, 2.4 * (1 - u)); }
      return L;
    }
    if (ou === "manille") {
      const lum = T > c(190) ? mel(0.5, 0.22, k01(T, w(192), w(203))) : 0.52;
      tribunes(L, T, TRIB.man, en, lum); proches(L, T, "man", RANGS.man, en, cam, { eventail: true, lum: lum * 1.7 }); ventilos(L, T);
      for (const p of LAMPES) projo(L, [p[0], 9.6, p[2]], 0.9, cam, { c: "#FFD27A", l: 3.4, h: 8, force: 0.22 });
      fumee(L, T, [0, 6, -4], [30, 6, 16], 12, cam, 0.42, 0.5); fumee(L, T, [0, 5, 10], [30, 5, 6], 5, cam, 0.3, 0.5);
      poussiere(L, T, { c: [0, 4, 0], s: [9, 5, 9] }, 50, "#FFD890", 1.1);
      if (T >= c(161) && T < c(163)) tableau(L, [0, 6.05, -7.4], 0, 6.6, "14"); else tableau(L, [0, 8.6, -7.4], 0, 4.6, T < c(161) ? (T < c(148) ? "1" : "6") : "14");
      coupsVisibles(L, T, coupsManille(d), (t) => gensManille(d, t), cam);
      return L;
    }
    if (ou === "spinks") {
      const froid = T < c(219), on = froid ? 0.75 : 1;
      tribunes(L, T, TRIB.usa, en, froid ? 0.3 : 0.5); proches(L, T, "usa", RANGS.usa, en, cam, { lum: froid ? 0.6 : 0.95 });
      for (const p of LAMPES_USA) projo(L, p, on, cam, { c: froid ? "#CFE2FF" : "#FFE2A0", l: 3, h: 8.6, force: 0.24 });
      fumee(L, T, [0, 7, -8], [34, 6, 14], 8, cam, 0.25, froid ? 0.4 : 0.55);
      photos(L, T, { c: [0, 4, -14], s: [26, 7, 6] }, froid ? 3 : 7);
      if (!froid) for (let i = 0; i < 70; i++) { const v = 0.55 + 0.5 * alea(i), y = SOL + 0.05 + ((alea(i * 3) * 9 + 100 - (T - c(219)) * v * 1.4) % 9); bx(L, [(alea(i * 5) - 0.5) * 11 + 0.3 * Math.sin(T * 2 + i), y, (alea(i * 7) - 0.5) * 9 - 0.5], [0.13, 0.09, 0.012], ["#F2C040", "#F4EEDC", "#C0242C", "#2B4AA0"][i % 4], "sans", [T * 3 + i, T * 2 + i * 2, i], null, undefined, false); }
      return L;
    }
    // ---------------------------------------------------------------- stade de Kinshasa
    const lamp = eteint(d, T), n = nuit(d, T), bike = T < 100 && T >= o(45);
    tribunes(L, T, TRIB.kin, en, mel(0.05, T < c(13) && T > 100 ? 0.62 : 0.46, n));
    if (!bike) proches(L, T, "kin", RANGS.kin, en, cam, { lum: mel(0.12, 1, n), vide: T > c(6) && T < c(10) ? (x, z) => x < -4.4 && x > -12.8 && z > 1.5 && z < 11.7 : undefined });
    LAMPES.forEach((p, i) => { projo(L, p, lamp[i], cam, { l: 3.1, h: 7.6, force: 0.2 }); if (lamp[i] > 0.1) moucherons(L, T, [p[0], p[1] - 0.6, p[2]], 9, 0.9, i * 40, cam); });
    // la lune
    const lu: V3 = [-46, 47, -100]; sp(L, lu, [9, 9, 9], "#FFF3D8", "lum", undefined, null, 1.25); L.p.push({ m: tr(null, lu, [0, Math.atan2(cam.pos[0] - lu[0], cam.pos[2] - lu[2]), 0], [38, 38, 1]), tex: texHalo(), additif: true, alpha: true, opac: 0.35, brut: 0.8 });
    if (!bike) photos(L, T, { c: [0, 5, -20], s: [40, 9, 8] }, 6);
    if (!bike) fumee(L, T, [0, 8, -11], [34, 5, 8], 6, cam, 0.2, 0.42);
    if (bike) {
      // le vélo rouge, seul sous un projecteur, au milieu du ring
      const k = k01(T, w0v(d) - 0.12, w0v(d) + 0.05);
      velo(L, poseVelo([0.1, SOL + 0.012, 0.1], 0.95, 0.05), { guidon: 0.32, bequille: true, T, roue: 0.5 + 2.2 * (1 - Math.exp(-(T - o(45)) * 0.7)) });
      projo(L, [0.2, 8.6, 0.2], k, cam, { l: 4.2, h: 7.6, force: 0.55, e: 1.2, c: "#FFF4DC" });
      if (k > 0.1) { moucherons(L, T, [0.2, 7.2, 0.2], 12, 1.0, 7, cam); poussiere(L, T, { c: [0.2, 4.2, 0.2], s: [3, 5.5, 3] }, 46, "#FFF0D0", 1.3); }
      return L;
    }
    if (T > 100 && T < c(13)) banderole(L, T, [0, 8.75, 7.35], 0, 9.6, ["KINSHASA", "30 OCTOBRE 1974"]);
    if (T > 100 && T < c(6)) poussiere(L, T, { c: [0, 5, 2], s: [16, 8, 12] }, 40, "#FFE8C0", 1);
    if (T < o(41) + 1) coupsVisibles(L, tauOuv(T), OUV, (t) => gensBase(d, t < 1.3 ? 0.94 : t), cam);
    else if (T >= c(37) && T < c(45)) { // les poings qui s'écrasent
      const t0 = w(41) + 0.1, f = gensBase(d, t0)[0], g = gantDe(f, "g"), h = gantDe(f, "d"), p: V3 = [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2, (g[2] + h[2]) / 2];
      const bas: V3 = [p[0], p[1] - 0.12, p[2]];
      onde(L, T - t0, bas, cam, 0.9, 0.6); for (const s of [-1, 1]) sueur(L, (T - t0) * 0.8, bas, [s * 0.9, -0.1, 0.4], 0.8, 900 + s * 60, 8, 0.5);
      // la vapeur reste SOUS les gants, jamais devant les yeux
      if (T > t0) for (let i = 0; i < 9; i++) { const u = T - t0, a = PI + (i / 8) * PI, r = 0.3 + 0.75 * (1 - Math.exp(-u * 3)), q: V3 = [p[0] + Math.cos(a) * r * 0.8, p[1] - 0.38 + Math.sin(a) * r * 0.55, p[2] + Math.cos(a) * r * 0.6], e = 0.5 + 0.35 * u; if (u < 1.1) L.p.push({ m: tr(null, q, [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), 0], [e, e, 1]), tex: texHalo(), alpha: true, opac: Math.round(0.14 * (1 - u / 1.1) * 20) / 20, brut: 0.6 }); }
    } else if (T >= c(74) && T < c(113)) coupsVisibles(L, T, listeCorde(d), (t) => gensBase(d, Math.min(t, c(111) - 0.02)), cam);
    else if (T >= c(113) && T < c(129)) {
      const k = tKO(d), u = tauFin(d, T), F1 = FINAL(d);
      coupsVisibles(L, Math.min(u, k.droite - 0.02), F1.slice(0, 3), (t) => gensBase(d, t), cam);
      // sueur en suspension : la gerbe de la droite reste accrochée dans la lumière
      const X = gensBase(d, k.droite), p = gantDe(X[0], "d"), n1: V3 = [0.93, 0.35, -0.2], v = (u - k.droite) * 0.62;
      if (T > k.droite - 0.01 && T < k.sol + 0.5) { sueur(L, v, p, n1, 1.35, 4000, 110, 1.15); onde(L, (u - k.droite) * 1.5, p, cam, 1.9, 0.8); }
      const f = X[1], ax: V3 = [-Math.sin(f.ry), 0, -Math.cos(f.ry)], l = Math.hypot(ax[0], ax[2]) || 1, a2: V3 = [ax[0] / l, 0, ax[2] / l];
      choc(L, T, k.sol, [f.p[0] + a2[0] * 1.75, SOL, f.p[2] + a2[2] * 1.75], a2, cam);
    } else if (T >= c(137)) {
      const P = ["#F2C040", "#F4EEDC", "#D8583A", "#3E8E6A"];
      for (let i = 0; i < 90; i++) { const v = 0.6 + 0.6 * alea(i), y = SOL + 0.04 + ((alea(i * 3) * 8 + 80 - (T - c(137)) * v * 1.7) % 8); bx(L, [(alea(i * 5) - 0.5) * 10 + 0.35 * Math.sin(T * 2.2 + i), y, (alea(i * 7) - 0.5) * 8 - 0.3], [0.14, 0.1, 0.012], P[i % 4], "sans", [T * 3.3 + i, T * 2.1 + i * 2, i], null, undefined, false); }
    }
    return L;
  }
export const LIEU: LieuAtelier = {
  id: "kinshasa",
  ou: ouA,
  acteurs: (d, T) => gens(d, T).map(ganter),
  fixe: (ou) => decor(ou),
  mobile: (d, T1, ou) => {
    const L = liste(), T = souvenir(d, T1);
    if (ou === "ceintures") return L;
    if (ou !== "base") { cordesSouples(L, T, [], ou === "manille" ? CORDES.man : CORDES.usa, 0.05); return L; }
    const { c, o } = K(d), ali = gensBase(d, T).find((a) => a.id === "ali"), corde = (T < o(45) || (T > c(59) && T < c(119))) && ali;
    cordesSouples(L, T, corde ? [pliDos(ali!)] : [], CORDES.kin, T < o(45) ? vibre(tauOuv(T), OUV) : vibre(T, listeCorde(d)) + (T > tKO(d).sol ? 1.6 * Math.exp(-(T - tKO(d).sol) / 0.4) : 0));
    return L;
  },
  effets: (d, T1, cam0, ou) => {
    const L = effets(d, T1, cam0 as Vue, ou), p = cam0.pos;
    // rien de minuscule collé à l'objectif : une goutte ou une poussière trop près deviendrait une boule
    L.s = L.s.filter((x) => { const m = x.m.elements; const e = Math.hypot(m[0], m[1], m[2]), l = Math.hypot(m[12] - p[0], m[13] - p[1], m[14] - p[2]); return e > 0.3 || (l > 1.5 && e / l < 0.02); });
    return L;
  },
  lumiere: (d, T1, ou): Eclairage => {
    const T = souvenir(d, T1), { c, w } = K(d), N = ECLAIRAGES.nuit;
    if (ou === "ceintures") {
      const t3 = w(234) - 0.1, q = T < c(226) ? [1, 1, 0.05] : [k01(T, w(226), w(226) + 0.12), k01(T, w(230), w(230) + 0.12), k01(T, t3 - 0.6, t3 - 0.3)];
      return { ...N, envI: 0.35, hemi: ["#7A6A8A", "#3A2430", 0.5], soleil: { dir: [0.2, 0.7, 0.8], c: "#FFE8C0", i: 0.35, ombre: 0.7, zone: 8 }, appoint: ["#FFE0C0", 0.05], lampes: q.map((k, i) => ({ p: [CX[i], 4.9, 2.7] as V3, c: "#FFE6B4", i: 62 * k, dd: 14 })) };
    }
    if (ou === "manille") {
      const s = T > c(190) ? k01(T, w(192), w(203)) : 0;
      return { ciel: { ...N.ciel, zen: "#3A2A14", mil: "#6A4E22", hor: "#8A6A30", nuit: 0, nuages: 0 }, envI: 0.25, hemi: ["#E8B868", "#6A4A26", mel(0.62, 0.34, s)], soleil: { dir: [0.25, 1, 0.45], c: "#FFD48A", i: mel(1.75, 1.2, s), ombre: 0.75, zone: 11 }, appoint: ["#FFDCA0", mel(0.24, 0.26, s)], lampes: [{ p: [0, 7.4, 2.4], c: "#FFC868", i: mel(22, 10, s), dd: 18 }, { p: [0, 7.4, -2.6], c: "#FFB850", i: 20, dd: 18 }, { p: [-6, 4.6, -5], c: "#FF9A40", i: 16, dd: 14 },
        // lampe douce à 2 u du visage, côté caméra : l'entraîneur vu par son boxeur, puis les yeux fermés d'Ali
        T >= c(180) && T < c(187) ? { p: [2.9, 3.3, 2.7], c: "#FFD0A0", i: 8, dd: 7 } : { p: [-0.95, 2.35, -1.0], c: "#FFC48C", i: 7 * k01(T, w(197), w(202)), dd: 6 }] };
    }
    if (ou === "spinks") {
      const f = T < c(219);
      return { ciel: { ...N.ciel, zen: "#04050C", mil: "#0A0C1A", hor: "#14162A", nuit: 0, nuages: 0 }, envI: 0.25, hemi: f ? ["#8AA8E0", "#2A3048", 0.5] : ["#F0D8B0", "#5A3E2A", 0.6], soleil: { dir: [f ? -0.35 : 0.3, 1, 0.5], c: f ? "#C4DAFF" : "#FFE0A8", i: f ? 1.45 : 2.05, ombre: 0.78, zone: 11 }, appoint: f ? ["#C8DCFF", 0.13] : ["#FFE8C8", 0.2], lampes: f ? [{ p: [-1.15, 2.95, 2.1], c: "#FFCFA0", i: 7.5, dd: 6 }, { p: [2.6, 7, 2], c: "#E8F0FF", i: 20, dd: 14 }, { p: [-5, 5, -4], c: "#5A88E8", i: 26, dd: 14 }] : [{ p: [-1.6, 7, 2.6], c: "#FFDC98", i: 24, dd: 16 }, { p: [5, 5, -5], c: "#FFA84A", i: 34, dd: 16 }, { p: [-6, 5, -4], c: "#FFC070", i: 26, dd: 14 }] };
    }
    const n = nuit(d, T), v = T < 100 && T > K(d).o(45) - 0.2 ? k01(T, w0v(d) - 0.12, w0v(d) + 0.05) : 0;
    return {
      ciel: { ...N.ciel, zen: "#05071A", mil: "#12163A", hor: "#3A2C44", nuages: 0.25, sol: [-0.42, 0.42, -0.9], solC: "#C8C4E8", halo: 0.12, nuit: 0.8 }, envI: T >= c(30) && T < c(37) ? 0.6 : 0.3,
      hemi: ["#8C90C4", "#6A4E34", mel(0.1, 0.62, n)],
      soleil: { dir: [0.28, 1, 0.42], c: v ? "#FFF2D8" : "#FFE8C6", i: mel(0.12 + 2.3 * v, 1.95, n), ombre: 0.78, zone: 10 },
      appoint: ["#FFE4C6", mel(0.03 + 0.05 * v, 0.3, n)],
      lampes: [{ p: [0, 7.6, 2.4], c: "#FFE2B4", i: (T >= c(137) && T < 361.5 ? 9 : 18) * n, dd: 18 }, v ? { p: [1.1, 7, 1.9], c: "#FFF0D0", i: 90 * v, dd: 14 }
        : T < 100 && T < K(d).o(4) ? { p: [-0.5, 3.4, 3.6], c: "#FFDDB4", i: 9, dd: 7 } // éclaire l'avant-bras de Foreman, tout près de l'objectif
        : T < 100 && T >= K(d).o(7) && T < K(d).o(15) ? { p: [-3.3, 3.7, -2.3], c: "#FFD9B0", i: 9, dd: 6 } /* et son visage */ : T >= c(6) && T < c(10) ? { p: [-8.6, 5.6, 5.4], c: "#FFD9A0", i: 46, dd: 14 } : T >= c(30) && T < c(37) ? { p: [-1.2, 3.9, 1.6], c: "#FFEBC4", i: 12, dd: 9 } : { p: [0, 9, 0], c: "#FFFFFF", i: 0, dd: 1 }, { p: [-5.0, 6.6, -4.1], c: "#8FB4FF", i: 34 * n, dd: 17 }, { p: [5.0, 6.2, -4.3], c: "#FFA858", i: 28 * n, dd: 16 }],
    };
  },
};
const CX = [-3.3, 0, 3.3];
/** Instant où la lumière tombe sur le vélo (« vélo »). */
const w0v = (d: Donnees) => cut(d, 0, 45) + 0.18;
void [bornes, eclats, pt];
