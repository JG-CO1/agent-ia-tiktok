/** Lieu « stade98 » : ouverture à froid et chapitre 4 (Turin, l'été 98, la finale, les copains, le Ballon d'or, 2000). Décors : `stade` `jour` `vide` `euro` (même cuvette), `turin` `centre` `ruelle` `rue98` `rue98nuit` `tunnel` `scene`. PUR. */
import { bx, liste, sp, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, fen, k01, mel, tr, type V3 } from "../../../fleurs/poses";
import { texScore } from "../../toile";
import { ballon, but, photos } from "../../commun";
import { fixe, halo, vie } from "./decor";
import { C1, C2, TROIS, balle98, coupeReve, coupes98, choc3, mainCarton, microTendu, filet98, gens98, ou98, podium, uFin1, uFin2, uOuv, balleCoin } from "./jeu";
import { K, dist3 } from "./outils";
import { ballonFilet, confettis, ecranGeant, gerbe, haloFront, haloPied, public98, rampes, vague, type SpecPublic, type Vue } from "./stade";
import { texGrandEcran } from "./toile";

const STADES = new Set(["stade", "jour", "vide", "euro"]);

// ------------------------------------------------------------------ Lumière
const SOIR: Eclairage = { ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#16245C", mil: "#4A5CAE", hor: "#E89A7A", nuit: 0.35, nuages: 0.35, halo: 0.3 }, envI: 0.36, hemi: ["#A8BCF4", "#5A7A58", 0.78], soleil: { dir: [0.35, 0.85, 0.6], c: "#FFF2DC", i: 2.35, ombre: 0.6 }, appoint: ["#FFF0E0", 0.16] };
const NUIT: Eclairage = { ...SOIR, ciel: { ...SOIR.ciel, zen: "#080E2C", mil: "#18245A", hor: "#3E4A86", nuit: 1 }, envI: 0.32, hemi: ["#93A8EC", "#4E6E50", 0.7] };
const avec = (e: Eclairage, dir: V3, o: Partial<Eclairage> & { i?: number } = {}): Eclairage => { const { i, ...r } = o; return { ...e, soleil: { ...e.soleil, dir, i: i ?? e.soleil.i }, ...r }; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { c, o } = K(d);
  if (ou === "turin") return { ...ECLAIRAGES.gris, soleil: { ...ECLAIRAGES.gris.soleil, dir: [0.4, 0.8, 0.7], i: 1.5 }, appoint: ["#F4F6FF", 0.22] };
  if (ou === "centre") return avec(ECLAIRAGES.jour, [0.55, 0.75, 0.8], { i: 2.3 });
  if (ou === "ruelle") return { ...ECLAIRAGES.nuit, envI: 0.3, hemi: ["#7A88C8", "#5A4638", 0.72], soleil: { dir: [0.45, 0.8, 0.75], c: "#C8D0FF", i: 0.95, ombre: 0.55 }, appoint: ["#FFD9B0", 0.2], lampes: [{ p: [1, 5.0, -4.2], c: "#FFC878", i: 34, dd: 18 }, { p: [9.2, 5.0, 5.4], c: "#FFC878", i: 30, dd: 16 }, { p: [-5, 2.6, -6.0], c: "#FFB868", i: 9, dd: 9 }, { p: [2.2, 4.6, 6.4], c: "#FFE0B8", i: 16, dd: 14 }] };
  if (ou === "rue98") return avec(ECLAIRAGES.jour, [0.45, 0.85, 0.7], { i: 2.4 });
  if (ou === "rue98nuit") return { ...ECLAIRAGES.nuit, envI: 0.3, hemi: ["#8498E0", "#6A5648", 0.85], soleil: { dir: [0.3, 0.8, 0.8], c: "#D0DCFF", i: 1.1, ombre: 0.5 }, appoint: ["#FFE0C0", 0.2], lampes: [{ p: [4, 5, -9], c: "#FFC878", i: 34, dd: 20 }, { p: [-4, 5, 3], c: "#FFC878", i: 34, dd: 20 }, { p: [0, 5, -3], c: "#8AB8FF", i: 24, dd: 18 }] };
  if (ou === "tunnel") return { ...(T > c(172) ? NUIT : SOIR), envI: 0.34, hemi: ["#C0D0FF", "#6A7288", 0.85], soleil: { dir: [0.35, 0.6, 0.9], c: "#FFF4E2", i: T < c(105) ? 1.4 : 1.55, ombre: 0.5 }, lampes: [{ p: [0, 3.6, -5.2], c: "#E8F0FF", i: 5, dd: 12 }, { p: [0, 3.6, -9.6], c: "#D8E6FF", i: 8, dd: 12 }], appoint: ["#FFF2E4", 0.2] };
  if (ou === "scene") return { ...ECLAIRAGES.interieurNuit, envI: 0.3, hemi: ["#A8A0E0", "#5A3A3A", 0.7], soleil: { dir: [0.3, 0.8, 0.75], c: "#FFF0D8", i: 1.7, ombre: 0.6 }, appoint: ["#FFE8D0", 0.18], lampes: [{ p: [-2.2, 5.4, -2.6], c: "#FFD890", i: 22, dd: 12 }] };
  if (ou === "jour") return avec(ECLAIRAGES.jour, T < c(87) ? [0.4, 0.85, 0.7] : [-0.4, 0.7, 0.75], { i: 2.4 });
  if (ou === "euro") return avec(SOIR, [0.35, 0.85, 0.65]);
  if (ou === "vide") return { ...SOIR, ciel: { ...SOIR.ciel, zen: "#2E3C80", mil: "#8A86C8", hor: "#FFC08A", nuit: 0.1 }, envI: 0.42, hemi: ["#C8C8F4", "#7A7A68", 0.85], soleil: { dir: [0.45, 0.6, 0.75], c: "#FFDCB0", i: 2.1, ombre: 0.55 }, appoint: ["#FFEBD8", 0.18] };
  const E = T > c(194) ? NUIT : SOIR;
  if (T < 100) {
    if (T < o(8)) return avec(E, [-0.1, 0.8, 0.75], { lampes: [{ p: [1.6, 5.6, 32.4], c: "#9AC0FF", i: 16, dd: 9 }] });
    if (T >= o(33) && T < o(49) - 1) return avec(E, [0.35, 0.85, 0.65]);
    if (T >= o(49)) return avec(E, [0.25, 0.8, -0.7]);
    return avec(E, T >= o(27) ? [-0.35, 0.85, 0.6] : [0.4, 0.85, 0.65]);
  }
  if (T >= c(116) && T < c(126)) return avec(E, [0.5, 0.8, -0.6]);
  // sur le podium, la coupe d'or doit briller : plus de reflets, une lampe chaude devant
  if (T >= c(204) && T < c(234)) return avec(E, [0.3, 0.7, 0.8], { envI: 0.55, lampes: [{ p: [-0.6, 4.6, -3.6], c: "#FFE6B8", i: 8, dd: 10 }] });
  if (T >= c(187) && T < c(194)) return avec(E, [0.3, 0.8, -0.75]);
  if (T >= c(126) && T < c(129)) return avec(E, [0.8, 0.75, 0.25]);
  if (T >= c(138) && T < c(157)) return avec(E, [-0.4, 0.85, 0.55]);
  return avec(E, [0.35, 0.85, 0.65]);
}

// ------------------------------------------------------------------ Ferveur du public
function ferveur(d: Donnees, T: number): SpecPublic["energie"] {
  const { c, o, w, w0 } = K(d);
  if (T < 100) {
    if (T < o(20)) return 0.4; if (T < o(30)) return 0.62; if (T < o(33)) return vague(T, w0(32) + 0.33, 2, 48, 0.5, 1.2, 1.0); if (T < o(49) - 1) return vague(T, w0(33) + 0.32, 2, 48, 0.7, 1.2, 1.0); return 1.0;
  }
  if (T < c(44)) return T < c(40) ? 0.45 : 0.95;
  if (T < c(116)) return 0.4; if (T < c(126)) return 0.7; if (T < c(129)) return 0.95; if (T < c(138)) return 0.6; if (T < c(144)) return 0.5;
  if (T < c(157)) return vague(T, w(155) + 0.1, 2.6, 48, mel(0.45, 0.12, k01(T, c(144), c(152))), 1.2, 1.05, 40);
  if (T < c(161)) return 1.0; if (T < c(172)) return vague(T, w(170) + 0.05, 1.6, 48, 0.5, 1.2, 1.05); if (T < c(194)) return 0.9; if (T < c(201)) return vague(T, choc3(d).t, 3, 48, 0.55, 1.2, 1.1);
  if (T < c(224)) return 1.15; if (T < c(234)) return mel(1.0, 0.08, k01(T, c(224) + 0.3, c(224) + 1.9)); if (T < c(268)) return 0.75;
  return 1.1;
}
function ecran(d: Donnees, T: number, ou: string) {
  const { c, w, o } = K(d), S = (a: number, b: number, m: string) => texScore("FRANCE", a, "BRÉSIL", b, m);
  if (ou === "vide") return null;
  if (ou === "jour") return T < c(87) ? texGrandEcran(["1997", "1998"], "#FFD84A", "#16161A") : null;
  if (ou === "euro") return texScore("FRANCE", 2, "ITALIE", 1, "");
  if (T < 100) return T < o(33) ? S(0, 0, "") : T < o(49) - 1 ? S(1, 0, "") : S(2, 0, "");
  if (T < c(138)) return S(0, 0, ""); if (T < w(155) + 0.75) return S(0, 0, "27'"); if (T < c(157)) return S(1, 0, "27'"); if (T < w(170) + 0.4) return S(1, 0, "45'"); if (T < c(201)) return S(2, 0, "");
  return S(3, 0, "");
}

// ------------------------------------------------------------------ Effets
/** Gouttes de sueur suspendues autour d'une tête (extrême ralenti). `v` = dérive lente. */
function suspendues(L: ListeO, tete: Parameters<typeof tr>[0], v: number, cam: Vue): void {
  for (let i = 0; i < 46; i++) {
    const a = alea(i * 3) * 2 * PI, r = 0.62 + 0.75 * alea(i * 5), x = Math.cos(a) * r, y = 0.62 + Math.sin(a) * r * 0.75, z = 0.25 + 0.75 * alea(i * 7), e = 0.016 + 0.03 * alea(i * 11) ** 2, m = tr(tete, [x * (1 + 0.25 * v), y + 0.12 * v, z + 0.1 * v]).elements, p: V3 = [m[12], m[13], m[14]];
    if (dist3(p, cam.pos) < 1.2) continue;
    sp(L, p, [e, e * 1.25, e], "#EAF4FF", "lum", undefined, null, i % 3 ? 0.75 : 1.25);
  }
}
/** Souffle court au point d'impact. */
const souffle = (L: ListeO, u: number, p: V3, cam: Vue, e = 1.6): void => { if (u >= 0 && u < 0.2) halo(L, p, cam, e * (0.5 + 4 * u), 0.7 * (1 - u / 0.2), false); };
function impactsCoin(L: ListeO, C: typeof C1, u: number, cam: Vue): void {
  const f = balleCoin(C, 1.4999).p, s = Math.sin(C.ry), k = Math.cos(C.ry), p: V3 = [f[0] - s * 0.3, f[1], f[2] - k * 0.3];
  gerbe(L, u - 1.5, p, [s * 0.7, 0.25, k * 0.7], 1.15, 70, 80, 1.25); souffle(L, (u - 1.5) * 1.4, p, cam, 1.6);
  if (u > 1.85) { const q = ballonFilet(1.9, { t: 1.85, ...C.net }).p; gerbe(L, (u - 1.85) * 0.9, q, [0, 0.15, -0.35], 1.2, 400, 70, 1.0); souffle(L, u - 1.85, q, cam, 2.4); }
}

function effets(d: Donnees, T: number, cam: Vue, ou: string): ListeO {
  const L = liste(), { c, o, w, w0 } = K(d), z = STADES.has(ou) || ou === "tunnel" ? gens98(d, T).find((a) => a.id === "zidane") : undefined;
  if (!STADES.has(ou)) {
    vie(L, T, cam, ou);
    if (ou === "tunnel" && z && T >= c(179)) haloFront(L, z.sq, k01(T, w(180) - 0.15, w(180) + 0.25));
    if (ou === "tunnel" && T >= c(172) && T < c(179)) { const o1 = 0.02 * Math.sin(T * 3); microTendu(L, [-1.9, 1.15, -4.5], [-0.66, 1.66 + o1, -6.05], "#3E5A5A", "#E4B48E", "#E8B83A"); microTendu(L, [1.9, 1.05, -4.55], [0.68, 1.6 - o1, -6.0], "#5A4A3A", "#A06A44", "#D8323A"); microTendu(L, [0.35, 0.35, -4.5], [0.06, 1.36 + o1, -5.95], "#2E3A5A", "#F0C8A4", "#2E6AC8"); }
    if (ou === "scene") photos(L, T, { c: [0, 1.6, 8], s: [18, 1.4, 3] }, 7);
    if (ou === "rue98nuit") confettis(L, T, c(216) - 4, [0, 4.5, -2], [12, 9, 14], 170);
  } else {
    const nuit = ou === "stade" && T > c(194), lum = ou === "jour" ? 1.0 : ou === "vide" ? 0.95 : 0.88, tri = ou === "jour" && T < c(87);
    public98(L, T, cam, { gens: ou === "vide" ? "vide" : ou === "euro" ? "euro" : tri ? "turin" : "france", energie: ferveur(d, T), lum: T >= c(224) && T < c(234) ? mel(lum, 0.55, k01(T, c(224) + 0.3, c(224) + 1.9)) : lum, visiteurs: ou === "stade" });
    if (ou !== "jour") rampes(L, cam, ou === "vide" ? 0.25 : nuit ? 1 : 0.8);
    const t = ecran(d, T, ou); if (t) { ecranGeant(L, 1, t); ecranGeant(L, -1, t); }
    if (ou !== "vide" && !(T < o(8))) photos(L, T, { c: [0, 11, -56], s: [60, 12, 14] }, 7);
    // signe : le front, le pied gauche
    if (z) {
      const front = T < o(8) ? k01(T, w0(6) - 0.1, w0(6) + 0.35) : T < o(27) ? 0 : T < o(33) ? k01(T, w0(32) - 0.3, w0(32)) : T < 100 && T < o(49) - 1 ? 1 : T >= c(144) && T < c(155) ? k01(T, w(152), w(154)) : T >= c(164) && T < c(172) ? fen(T, w(167), w(169), w(170) + 0.1, w(170) + 0.5) : 0;
      haloFront(L, z.sq, front);
      if (T >= o(8) && T < o(12)) haloPied(L, z.sq, cam, k01(T, w0(10) - 0.2, w0(10) + 0.15));
    }
    const q = uOuv(d, T);
    if (q && z) { if (T < o(8)) suspendues(L, z.sq.tete, (q.u - 1.466) / 0.023, cam); impactsCoin(L, q.C, q.u, cam); }
    if (T >= c(144) && T < c(157)) impactsCoin(L, C1, uFin1(d, T), cam); if (T >= c(164) && T < c(172)) impactsCoin(L, C2, uFin2(d, T), cam);
    if (T >= c(194) && T < c(204)) { const h = choc3(d); if (T > h.t) gerbe(L, T - h.t, [TROIS.net.x, TROIS.net.y, 41.9], [0, 0.4, -0.3], 1.1, 90, 50); }
    // l'herbe qui vole sous la frappe du corner
    if (T >= c(140) && T < c(144)) { const u = uFin1(d, T); if (u > 0 && u < 0.6) for (let i = 0; i < 14; i++) { const v = 1 + 2 * alea(i * 3), y = 0.05 + v * u - 5 * u * u; if (y > 0) bx(L, [C1.coin[0] + (0.4 + alea(i)) * v * u, y, C1.coin[2] + (alea(i * 5) - 0.6) * v * u], [0.05, 0.05, 0.1], i % 2 ? "#5EA84E" : "#6E4A30", "sans", [u * 8 + i, i, 0], null, undefined, false); } }
    if (T >= c(105) && T < c(113)) mainCarton(L, d, T);
    if (tri && T >= c(40)) confettis(L, T, c(40) - 3, [0, 4.5, -7], [15, 9, 7], 150, ["#16161A", "#F6F4EE"]);
    if (ou === "stade" && T >= c(201)) confettis(L, T, T < c(204) ? c(201) : c(204) - 5, T < c(204) ? [0, 14, -30] : [0, 5, -6], T < c(204) ? [40, 22, 40] : [17, 11, 11], T < c(204) ? 220 : 210);
    if (ou === "euro" && T >= c(268)) confettis(L, T, c(268) - 5, [0, 5, -6], [17, 11, 11], 200, ["#2448B0", "#F6F4EE", "#D8323A", "#E8ECF2"]);
    if (ou === "vide") {
      const g = coupeReve(d, T), m = g.M.elements, t0 = w(235) + 0.12;
      if (T < c(238)) for (let i = 0; i < 70; i++) { const u = (T - t0 + 0.35 + 0.25 * alea(i * 3)) / 1.0; if (u < 0 || u > 1) continue; const a = i * 2.4 + 6 * u, r = 0.25 + 0.9 * u * alea(i * 5); sp(L, [m[12] + Math.cos(a) * r, m[13] + 0.95 * alea(i * 7) + 0.5 * u, m[14] + Math.sin(a) * r], [0.035, 0.035, 0.035], i % 3 ? "#FFD86A" : "#FFFFFF", "lum", undefined, null, 2.2 * Math.sin(PI * u)); }
      halo(L, [m[12], m[13] + 0.45, m[14] - 0.2], cam, 2.6, T < c(238) ? 0.55 * Math.exp(-(((T - t0) / 0.35) ** 2)) : 0.18);
      for (let i = 0; i < 40; i++) { const y = 0.05 + ((alea(i * 3) * 7 + 70 - T * 0.25 * (0.6 + alea(i))) % 7); sp(L, [(alea(i * 5) - 0.5) * 12, y, -9 + (alea(i * 7) - 0.5) * 8], [0.03, 0.03, 0.03], "#FFE8B0", "lum", undefined, null, 0.9); }
    }
  }
  coupes98(L, d, T);
  const b = balle98(d, T); if (b && dist3(b.p, cam.pos) > 0.5) ballon(L, b.p, b.rot);
  // rien de minuscule collé à l'objectif
  L.s = L.s.filter((x) => { const m = x.m.elements, e = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])); if (e > 0.3 || x.k === "laine") return true; const l = Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]); return l > 1.1 && e / l < 0.03; });
  L.b = L.b.filter((x) => { const m = x.m.elements; if (Math.hypot(m[0], m[1], m[2]) > 0.3) return true; return Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]) > (x.k === "sans" ? 2.4 : 0.9); });
  return L;
}

export const LIEU: LieuAtelier = {
  id: "stade98", ou: ou98, acteurs: gens98, fixe, lumiere, effets,
  mobile: (d, T, ou) => {
    const L = liste(); if (!STADES.has(ou)) return L;
    const { c } = K(d), f = filet98(d, T); but(L, f.t, 40, 1, f.choc);
    if (T > 100 && ((ou === "stade" && T >= c(204)) || (ou === "euro" && T >= c(268)))) podium(L);
    return L;
  },
};
