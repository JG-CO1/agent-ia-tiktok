/** « Marché » — définition du monde : lieux, gens, et tout ce qui bouge : les pommes, l'ardoise qui se réécrit, le basset, le marché en laisse, l'avalanche de cadeaux. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { eclats, poussiere, tasse, vapeur } from "../atelier/decors";
import { cy, liste, pq, tube, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { texHalo } from "../atelier/toile";
import { PIGEONS, POUSSIN, envol, oiseau, vers, vie, type StyleOiseau } from "../atelier/oiseaux";
import { HAUT_P, acteurs, tasseAt } from "./acteurs";
import { ARD, ARD10, CHIEN, E, ECH, E_CH, GUER, H, H9, H_CAISSE, M6, M7, PEND, PYR, RY_CH, S_ARD, X9, Y10, Z9, Z_BEB, Z_MAR, Z_PIG, corvees, craie, croquettes, jCave, jMamie1, jMamie3, lieuDe, noteInes, prixDe, scene, type Craie, type Donnees } from "./histoire";
import { suit } from "../physique/mouvement";
import { ardoise, aspirateur, basset, bn, bolide, caisse, cageot, camion, cn, croquette, chute, etal, etiquette, explosion, ficelle, m3, manege, pendule, plateau, pomme, pyramide, repereChien, sacRoulettes, so, vache, type Cam, type EtatChien } from "./objets";
import { TAB, decor, lumiere, mobile } from "./lieux";
import { texTableau } from "./toile";

const face = (p: V3, cam: Cam): M4 => { const dx = cam.pos[0] - p[0], dy = cam.pos[1] - p[1], dz = cam.pos[2] - p[2]; return tr(null, p, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], 1, "YXZ"); };
const halo = (L: ListeO, p: V3, cam: Cam, r: number, opac: number): void => { if (opac > 0.04) pq(L, [0, 0, 0], [2 * r, 2 * r], texHalo(), { M: face(p, cam), alpha: true, additif: true, brut: 1, opac: Math.round(opac * 20) / 20 }); };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const MOINEAU: StyleOiseau = { ...POUSSIN, corps: "#A8693A", aile: "#7A4A28", barre: "#F2E0C0", cou: "#8A5230", poitrine: "#F0DCC0", iris: "#1E1410", bec: "#3A2A20", patte: "#C88A5A", t: 0.72 };

// ------------------------------------------------------------------ Le basset
const ASSIS_CH: V3 = CHIEN;
function chien(d: Donnees, T: number): { p: V3; ry: number; e: number; o: EtatChien } | null {
  const s = scene(H.seg(d, T)), e = E(d);
  if (s === "s4") { const as = k01(T, e.assis, e.assis + 1.0), vu = H.seg(d, T) === "s4p2" ? fen(T, e.c("s4p2") + 0.25, e.c("s4p2") + 0.6, e.c("s4p3") - 0.1, e.c("s4p3") + 0.2) : 0, n = croquettes(d, T), hoche = 0.12 * [e.cr1, e.cr2, e.cr3].reduce((q, t0) => q + fen(T, t0 + 0.06, t0 + 0.14, t0 + 0.16, t0 + 0.26), 0); return { p: ASSIS_CH, ry: RY_CH, e: E_CH, o: { assis: as, tete: [0.1 * h(T, 0.9) + 0.42 * vu, -0.04 + hoche - 0.05 * as, 0.04 * h(T, 1.2)], queue: n >= 3 ? 0.6 * h(T, 9) : 0.06 * h(T, 2), paup: mel(0.62, 0.38, vu) + 0.1 * h(T, 0.8) + 0.3 * as, regard: [vu ? 0.9 : n < 3 && H.seg(d, T) === "s4p3" ? 0.5 : 0.1, H.seg(d, T) === "s4p3" && as < 0.3 ? -0.6 : 0] } }; }
  if (s === "s9" && H.seg(d, T) !== "s9p3") { const z = Z9(d, T); return { p: [X9, 0, z + 2.9], ry: 0.05 * h(T, 3), e: 0.95, o: { course: T * 15, tete: [0.12 * h(T, 2.3), -0.08, 0.05 * h(T, 7)], queue: h(T, 14), paup: 0.55, oreilles: 0.35 + 0.35 * h(T, 15), ouv: 0.5 } }; }
  return null;
}
/** Pommes de la pyramide de Bruno, bien rangées. */
function tas(L: ListeO, saut?: (i: number) => number): void { pyramide(L, [PYR[0], H_CAISSE + 0.03, PYR[2]], 5, 0.29, () => null, saut); }

// ------------------------------------------------------------------ Le marché en laisse
/** Tout le marché, attaché à une ficelle : décalages en z derrière `z0`, roues qui tournent, la vache suit. */
const CONVOI = { a: [-2.15, -4.0], v: [1.75, -3.7], b: [2.6, -7.4], m: [-2.5, -9.2], c: [1.35, -13.2], e: [-2.9, -14.8], f: [2.9, -18.6] } as const;
export function convoi(L: ListeO, z0: number, T: number, roule: number, main: V3 | null): void {
  const P = (k: keyof typeof CONVOI): V3 => [CONVOI[k][0] + 0.12 * h(T, 1.7, CONVOI[k][1]) * (roule ? 1 : 0), 0, z0 + CONVOI[k][1]], bo = (g: number) => (roule ? 0.025 * h(T, 17, g) : 0);
  const R = (p: V3, l: number, pr: number, g: number): M4 => { const M = tr(null, [p[0], Math.abs(bo(g)), p[2]], [0, 0, bo(g + 2)]); plateau(L, M, l, pr, roule); return tr(M, [0, 0.3, 0]); };
  etal(L, R(P("a"), 3.1, 1.9, 1), 3.0, ["#2EA85A", "#FFF6E6"], ["pomme", "orange", "citron"], ["1 €", "2 €", "3 €"], { dur: false }); etal(L, R(P("b"), 3.1, 1.9, 2), 3.0, ["#FF9A1E", "#FFF6E6"], ["tomate", "chou", "poire"], ["2 €", "2 €", "1 €"], { dur: false, g: 4 }); etal(L, R(P("e"), 3.1, 1.9, 3), 3.0, ["#2E7AE8", "#FFF6E6"], ["orange", "pasteque", "citron"], ["", "", ""], { dur: false, g: 7 }); etal(L, R(P("f"), 3.1, 1.9, 5), 3.0, ["#E0304A", "#FFF6E6"], ["citron", "tomate", "aubergine"], ["", "", ""], { dur: false, g: 9 });
  manege(L, tr(null, P("m")), T); plateau(L, tr(null, P("m")), 3.4, 3.4, roule); vache(L, tr(null, P("v"), [0, -0.12, 0], 0.92), T, roule ? T * 6 : 0); camion(L, tr(null, P("c"), [bo(4) * 0.4, 0, 0], 1.12), roule * 0.4);
  // l'enseigne du marché, arrachée elle aussi
  const E0 = pt(tr(null, P("c")), [0, 3.35, 0.6]); ardoise(L, tr(null, [E0[0], E0[1] + 0.95, E0[2]], [0, 0, 0.03 * h(T, 2.2)]), [3.0, 1.5], { avant: "", txt: "TOUT|POUR 1 €", k: 1, t0: -9 }, T, { pied: 0.9 });
  if (main) { const q = (k: keyof typeof CONVOI, y: number, dz: number): V3 => { const p = P(k); return [p[0], y, p[2] + dz]; }; for (const [a, b, c] of [[main, q("a", 0.4, 0.95), 0.12], [main, q("v", 1.35, 0.9), 0.12], [q("a", 0.4, -0.95), q("m", 0.35, 2.0), 0.08], [q("v", 1.2, -0.9), q("b", 0.4, 0.95), 0.06], [q("b", 0.4, -0.9), q("c", 0.7, 3.0), 0.06], [q("m", 0.35, -2.0), q("e", 0.4, 0.95), 0.05], [q("c", 0.8, -3.1), q("f", 0.4, 0.95), 0.05]] as Array<[V3, V3, number]>) ficelle(L, a, b, c, T, 0.085, 11, "#E0304A", "#FFFFFF"); }
  // les pigeons aussi : trois en l'air, au bout d'un fil
  [0, 1, 2].forEach((i) => { const p: V3 = [-0.7 + i * 1.05 + 0.2 * h(T, 1.6, i), 3.95 + 0.5 * (i % 2) + 0.16 * h(T, 2.3, i * 2), z0 - 5.2 - i * 0.5]; oiseau(L, tr(null, p, [-0.2, 0.2 * h(T, 1.1, i), 0], 0.8), PIGEONS[i], { ...vie(T, i * 3), aileG: 1, aileD: 1, bat: h(T, 40, i * 2) }); if (main) tube(L, [p[0], p[1] + 0.1, p[2]], main, 0.025, "#F2E2B8", "laine"); });
}
/** Le petit sac à roulettes : la poignée est dans la main droite de Mamie. */
function sac(L: ListeO, d: Donnees, T: number, roule: number, budget = false): V3 | null { const m = acteurs(d, T).find((a) => a.id === "mamie"); if (!m) return null; const M = tr(null, pt(tr(null, m.p, [0, m.ry, 0], ECH.mamie), [-0.62, 0, -0.76]), [0, m.ry, 0], 0.7); sacRoulettes(L, M, roule); if (budget) ardoise(L, tr(M, [-0.02, 0.62, 0.62], [-0.2, 0, 0.02 * h(T, 3)]), [0.86, 0.62], { avant: "", txt: "1 €", k: 1, t0: -9 }, T); return pt(M, [0, 0.4, -0.2]); }

export const DEF: DefMonde<Donnees> = {
  lieu: lieuDe, fixe: (ou) => decor(ou), mobile, acteurs,
  sujets: (d, T) => {
    const a = chien(d, T), p = H.seg(d, T); if (p === "s2p3") return [-0.5, 0.5].map((x, i) => ({ id: i ? "moineau" : "pigeon", boites: [{ c: [x, 1.0 + (i ? 0.62 : 0.86), Z_PIG + 0.1] as V3, h: [0.24, 0.2, 0.26] as V3 }, { c: [x, 1.0 + 0.36, Z_PIG] as V3, h: [0.26, 0.34, 0.36] as V3 }] }));
    if (!a) return []; const r = repereChien(a.p, a.ry, a.e, a.o), k = a.e; return [{ id: "chien", boites: [{ c: pt(r.tete, [0, 0.12, 0.12]), h: [0.36 * k, 0.4 * k, 0.42 * k] }, { c: pt(r.corps, [0, 0, -0.1]), h: [0.36 * k, 0.4 * k, 0.8 * k] }, { c: pt(r.sol, [0, 0.12, 0.2]), h: [0.34 * k, 0.12 * k, 0.6 * k] }] }];
  },
  effets: (d, T, cam, ou) => {
    const L = liste(), e = E(d), p = H.seg(d, T), s = scene(p); if (ou !== "salon" && ou !== "classe") DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.13;
    if (ou === "marche") leMarche(L, d, T, cam);
    if (ou === "classe") {
      const n = noteInes(d, T), [w, hh] = TAB.s, u = T - n.t0, z = u > 0 && u < 0.4 ? 0.02 * Math.exp(-u / 0.1) * h(u, 60) : 0; pq(L, [TAB.p[0] + z, TAB.p[1], TAB.p[2] + 0.012], [w, hh], texTableau(n.avant, n.txt, n.k), { rug: 0.95 }); poussiere(L, T, { c: [0, 3, 0.6], s: [6, 3.6, 4] }, 22, "#FFFFFF", 0.8); if (n.t0 > 0) eclats(L, T, n.t0 + 0.05, [0.2, 3.2, -2.45], { n: 16, v: 1.6, c: ["#FFFFFF", "#FFF6C0"], k: "mat", e: 0.05, sol: 0, plat: false, dir: [0, 0.3, 0.8] });
      if (s === "s3" && T > e.baisse) { const y = acteurs(d, T).find((a) => a.id === "yanis"); if (y) for (let i = 0; i < 6; i++) { const t0 = e.baisse + ((i + 0.3) * (e.neuf - e.baisse)) / 6, v = T - t0; if (v < 0 || v > 1.4) continue; const a0 = acteurs(d, t0).find((a) => a.id === "yanis")!, q: V3 = [a0.p[0] + (i % 2 ? 1 : -1) * (0.35 + 0.5 * v), Math.max(0.06, 1.35 + 1.4 * v - 3.0 * v * v), a0.p[2] + 0.75 + 0.35 * v]; etiquette(L, tr(null, q, [q[1] < 0.08 ? -PI / 2 : 0, 0, (i % 2 ? -1 : 1) * 2.0 * v]), "-1", [0.42, 0.3], "#E0202A", "#FFFFFF"); } }
    }
    if (ou === "trottoir") laRue(L, d, T);
    if (ou === "place") laPlace(L, d, T, cam);
    if (ou === "salon") leSalon(L, d, T, cam);
    return L;
  },
  lumiere, accroche: ["POUR UN", "EURO ?!"], jaune: [1], yAccroche: 0.13,
};
function leMarche(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T), s = scene(p); poussiere(L, T, { c: [cam.look[0], 3, cam.look[2] + 1], s: [6, 4, 6] }, 26, "#FFE9B8", 1.0);
  if (s !== "s2" && p !== "s6p1" && p !== "s1p3" && p !== "s1p1") ardoise(L, tr(null, ARD, [0, 0, 0.012 * h(T, 1.7)]), S_ARD, prixDe(d, T), T, { chaines: 2.3 });
  if (s === "s1") {
    // ce qui reste dans la caisse, et tout ce qui vole
    pyramide(L, [PYR[0], H_CAISSE + 0.0, PYR[2]], 1, 0.29, () => null); for (let i = 0; i < 15; i++) { const a = i * 0.43 + 0.3; pomme(L, [PYR[0] + 0.72 * Math.cos(a * 1.0) * (0.8 + 0.3 * alea(i)), H_CAISSE + 0.15 + 0.12 * alea(i * 3), PYR[2] + 0.62 * Math.sin(a) * (0.8 + 0.3 * alea(i * 5))], 0.27, [0, i, 0], null, i); }
    explosion(L, T, e.boum - 0.06, [PYR[0] + 0.75, 0.7, PYR[2] - 0.55], 62, [0.75, 2.9, -0.5], { v: 3.0, larg: 0.62 }); explosion(L, T, e.boum - 0.22, [PYR[0] + 0.2, 0.12, PYR[2] + 0.75], 62, [1.0, -0.7, 3.9], { v: 2.7, larg: 0.6, g: 300 }); explosion(L, T, e.tas - 0.04, [PYR[0], 0.4, PYR[2] + 0.5], 18, [0.4, 0.4, 2.0], { v: 2.0, larg: 0.7, g: 700 });
    const y = acteurs(d, T).find((a) => a.id === "yanis"); if (y && p !== "s1p3" && T > e.toc - 0.6) { const c = pt(acteurs(d, e.toc).find((a) => a.id === "yanis")!.sq.tete, [0, 1.08, 0.1]), v = T - e.toc; if (v < 0) pomme(L, [c[0], chute(T, e.toc, 2.6, c[1] + 0.12), c[2]], 0.3, [T * 6, 0, 0]); else pomme(L, [c[0] + 0.9 * v, Math.max(0.14, c[1] + 0.12 + 2.3 * v - 7 * v * v), c[2] + 1.0 * v], 0.3, [T * 9, 0, T * 5]); if (v > 0) eclats(L, T, e.toc, c, { n: 9, v: 1.7, c: ["#FFE21E", "#FFFFFF"], k: "lum", e: 0.045, sol: 0, plat: false }); }
    const b = p === "s1p3" ? acteurs(d, T).find((a) => a.id === "bruno") : null; if (b && T > e.tac - 0.7) { const c = pt(b.sq.tete, [0, 0.62, 0.42]), v = T - e.tac; if (v < 0) pomme(L, [c[0], chute(T, e.tac, 3.2, c[1] + 0.14), c[2]], 0.3, [T * 6, 0, 0], null, 1); else { const q = Math.min(v, 0.5); pomme(L, [c[0] + 1.1 * q, Math.max(0.6, c[1] + 0.14 + 2.0 * q - 6.5 * q * q), c[2] + 0.8 * q], 0.3, [T * 6, 0, T * 4], null, 1); } }
  }
  if (s === "s5" || s === "s6" || s === "s8") {
    const pas = p === "s6p1" ? pasDe(d, T) : 0, sa = p === "s6p1" ? (i: number) => 0.34 * pas * (0.4 + 0.8 * alea(i * 3)) * Math.abs(h(T, 13 + 5 * alea(i), i)) : undefined; tas(L, sa); if (p === "s6p1") { for (let i = 0; i < 16; i++) { const u = (T * (1.6 + alea(i)) + alea(i * 7)) % 1; pomme(L, [-2.1 + 4.2 * alea(i * 11), 0.13 + 1.1 * pas * alea(i * 5) * 4 * u * (1 - u), -1.4 - 6 * alea(i * 13)], 0.25, [T * 5 + i, 0, i], null, i); } eclats(L, T, e.c("s6p1") + 0.25, [0, 6.6, -4], { n: 40, v: 1.6, c: ["#FFF4DC", "#E8C890"], k: "mat", e: 0.06, sol: 0, plat: false, temps: 0.6 }); }
    if (p === "s6p1") { sac(L, d, T, T * 9); halo(L, [0, 2.6, -24], cam, 5.5, 0.55); }
    const ec = prixDe(d, T); if (ec.t0 > 0 && (s === "s5" || s === "s8")) eclats(L, T, ec.t0 + 0.1, [ARD[0], ARD[1] - 0.3, ARD[2] + 0.1], { n: 14, v: 1.4, c: ["#FFFFFF"], k: "mat", e: 0.045, sol: 0, plat: false });
  }
  if (s === "s5" && T > e.p100 && T < e.p100 + 1.2) halo(L, [ARD[0], ARD[1], ARD[2] - 0.3], cam, 2.6, 0.32 * fen(T, e.p100, e.p100 + 0.1, e.p100 + 0.5, e.p100 + 1.2));
  if (s === "s8") {
    // western : une salade sèche roule dans l'allée, un cageot se balance
    if (T > e.duel - 0.3 && T < e.cadeau) { const u = (T - e.duel + 0.3) / (e.cadeau - e.duel + 0.3), x = mel(-2.8, 2.9, u), y = 0.32 + 0.2 * Math.abs(h(T, 5)); for (let i = 0; i < 16; i++) { const a = i * 2.4, b = i * 1.3 + T * 5; bn(L, [x + 0.2 * Math.cos(a) * Math.cos(b), y + 0.24 * Math.sin(b), 1.05 + 0.2 * Math.sin(a) * Math.cos(b)], [0.24, 0.05, 0.2], ["#C8B45A", "#A8A048", "#8AA83E"][i % 3], "papier", [b, a, 0]); } }
    if (T > e.cadeau) { // avalanche : tout tombe du ciel, tout s'empile autour de lui
      for (let i = 0; i < 46; i++) { const g = i * 1.7, t0 = e.cadeau + 0.12 + 0.05 * i, x = [p === "s8p5" ? -2.2 : 0.12, 2.35][i % 2] + (alea(g) - 0.5) * (i % 2 ? 1.2 : 0.6), z = -1.05 + 1.9 * alea(g * 3) + (i % 2 ? -0.3 : 0.9) * 0.4, y = chute(T, t0, 5.2, 0.13 + 0.1 * Math.floor(i / 22), 0.4); if (T > t0 - 0.83) so(L, [x, y, z], [0.3, 0.29, 0.3], ["#E0202A", "#FF8A1E", "#FFE21E", "#7AC84A", "#B8D83E"][i % 5], "lisse", [T * 3, g, 0]); }
      [[2.25, -0.75, 0.0], [2.35, 0.75, 0.25], [-2.3, 0.55, 0.45], [2.25, -0.7, 0.75], [2.4, 0.7, 1.05]].forEach(([x, z, dt], i) => { const t0 = e.cadeau + 0.35 + dt, sol0 = i === 3 || i === 4 ? 0.52 : 0.02, y = chute(T, t0, 5, sol0, 0.18); if (T < t0 - 0.8) return; const M = tr(null, [x, y, z], [0, 0.4 * h(i, 3), T < t0 ? 0.3 * h(T, 5, i) : 0]); cageot(L, M, [0.95, 0.46, 0.7]); for (let k = 0; k < 9; k++) so(L, [-0.3 + 0.3 * (k % 3), 0.38, -0.2 + 0.2 * Math.floor(k / 3)], [0.27, 0.26, 0.27], ["#FF8A1E", "#5A2A7A", "#FFE21E", "#7AC84A", "#F0382A"][i], "lisse", undefined, M); });
      const u = k01(T, e.camion - 0.5, e.camion + 0.9), z = mel(-24, -4.6, u); if (T > e.camion - 0.5) { const C = tr(null, [0.05, 0, z], [0.02 * fen(T, e.camion + 0.7, e.camion + 0.9, e.camion + 0.95, e.camion + 1.2), 0, 0]); camion(L, C, -z * 2); bn(L, [0, 1.72, 2.22], [0.26, 0.06, 0.8], "#FFE21E", "tissu", undefined, C); bn(L, [0, 1.35, 2.62], [0.26, 0.8, 0.05], "#FFE21E", "tissu", undefined, C); for (const q of [-1, 1]) { so(L, [q * 0.32, 1.95, 2.36], [0.56, 0.4, 0.2], "#FFE21E", "tissu", [0, 0, q * 0.35], C); bn(L, [q * 0.24, 1.5, 2.66], [0.18, 0.5, 0.04], "#FFC81E", "tissu", [0, 0, q * 0.4], C); } so(L, [0, 1.9, 2.42], [0.22, 0.24, 0.24], "#FFC81E", "tissu", undefined, C); for (const x of [-0.75, 1.05]) halo(L, [x, 1.3, z + 2.7], cam, 0.85, 0.55); }
    }
  }
  if (s === "s2") {
    const st = (z: number, y: number, pas: Craie, w: number, hh: number, dz = -1.0) => ardoise(L, tr(null, [0, y, z + dz], [0, 0, 0.01 * h(T, 2)]), [w, hh], pas, T, { pied: y - hh * 0.1 });
    if (p === "s2p1") { st(Z_BEB, 3.25, craie(T, [[-9, "ÉCHANGE ?"], [e.troc + 0.16, "VENDU !"]], 0.24), 2.5, 1.05); for (let i = 0; i < 6; i++) so(L, [-0.9 + 0.36 * i, 0.12, Z_BEB + 0.95 + 0.15 * (i % 2)], [0.24, 0.23, 0.24], ["#FF8A1E", "#7AC84A", "#FFE21E"][i % 3], "peau"); if (T > e.troc) eclats(L, T, e.troc, [0, 1.0, Z_BEB + 0.5], { n: 12, v: 1.6, c: ["#FFE21E", "#FFFFFF"], k: "lum", e: 0.045, sol: 0, plat: false }); }
    if (p === "s2p2") { st(Z_MAR, 3.7, craie(T, [[-9, "OUI ?"], [e.oui, "+ VAISSELLE"]], 0.26), 2.7, 1.05, -1.75); for (let i = 0; i < 22; i++) { const u = (T * 0.5 + alea(i)) % 1; bn(L, [-1.7 + 3.4 * alea(i * 3) + 0.1 * h(T, 3, i), 3.6 * (1 - u), Z_MAR + 0.6 - 1.2 * alea(i * 7)], [0.08, 0.012, 0.06], ["#FFB0CC", "#FFFFFF", "#FFE21E"][i % 3], "papier", [T * 4 + i, i, T * 3]); } }
    if (p === "s2p3") {
      caisse(L, tr(null, [0, 0, Z_PIG]), [1.9, 1.0, 1.1], false); st(Z_PIG, 2.75, craie(T, [[-9, "1 MIETTE"], [e.miette, "1/2 MIETTE"]], 0.24), 2.5, 0.92, -0.85);
      const k = k01(T, e.miette, e.miette + 0.16), pic = fen(T, e.miette - 0.16, e.miette, e.miette + 0.04, e.miette + 0.22), M1 = tr(null, [-0.52, 1.03, Z_PIG + 0.02], [0, 1.05, 0], 0.98), M2 = tr(null, [0.5, 1.03, Z_PIG + 0.02], [0, -1.05, 0], 1.0); oiseau(L, M1, PIGEONS[0], { ...vers(M1, m3([0.5, 1.6, Z_PIG], [0, 1.0, Z_PIG + 0.1], k), vie(T, 1, { paupiere: 0.42, colere: 0.3 }, 0.5)), bec: 0.6 * Math.max(0, h(T, 16)) * (1 - k), corps: [0, 0.5 * pic, 0] }); oiseau(L, M2, MOINEAU, { ...vers(M2, m3([-0.5, 1.75, Z_PIG], [0, 1.0, Z_PIG + 0.1], k), vie(T, 4, { paupiere: 0.2, colere: 0.5 }, 0.5)), bec: 0.7 * Math.max(0, h(T, 19, 2)) * (1 - k), aileG: 0.5 * (1 - k), aileD: 0.5 * (1 - k), bat: h(T, 30) });
      for (const q of [-1, 1]) bn(L, [q * mel(0.055, 0.2, k), 1.09 + 0.12 * Math.sin(PI * k), Z_PIG + 0.2], [0.13, 0.14, 0.17], "#E8B45A", "laine", [0.1 * q, 0.3, 0.4 * q * k]); if (T > e.miette) eclats(L, T, e.miette, [0, 1.12, Z_PIG + 0.2], { n: 10, v: 1.0, c: ["#E8B45A", "#FFE2A0"], k: "laine", e: 0.05, sol: 1.03, plat: false });
    }
    if (p === "s2p4") tas(L); if (p === "s2p4") [[-2.1, -3.7, 1], [2.05, -6.0, -2]].forEach(([x, z, r], i) => oiseau(L, tr(null, [x, 0, z], [0, r + 0.4 * h(T, 0.7, i), 0], 0.62), PIGEONS[i + 1], vie(T, i * 5, {}, 0.8)));
  }
  // pigeons du marché : ils picorent, puis tout s'envole quand Bruno tombe ou quand le sol tremble
  if (s !== "s2") [[2.2, -4.4, 0.4], [-2.0, -5.6, -0.7], [1.6, -7.2, 1.6], [-1.4, -8.4, 2.4]].forEach(([x, z, r], i) => { const t0 = s === "s1" ? -0.12 + 0.05 * i : p === "s6p1" ? e.c("s6p1") + 0.35 + 0.08 * i : 999; if (T < t0) oiseau(L, tr(null, [x, 0, z], [0, r + 0.4 * h(T, 0.6, i), 0], 0.62), PIGEONS[i], vie(T, i * 3, {}, 0.9)); else if (T < t0 + 1.8) envol(L, T, t0, [x, 0, z], PIGEONS[i], { cap: x > 0 ? 0.7 : -0.7, ry0: r, g: i + 3, v: 0.9 }); });
}
/** force des pas de Mamie (le sol tremble) */
const pasDe = (d: Donnees, T: number): number => { const e = E(d), u = (T - e.pas0) * 1.9; return T < e.pas0 ? 0 : Math.exp(-(u - Math.floor(u)) / 0.35) * k01(T, e.pas0, e.pas0 + 0.6) * 0.8 + 0.2; };
export { pasDe };
function laRue(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = H.seg(d, T), s = scene(p), a = chien(d, T); let col: V3 | null = null; if (a) col = basset(L, a.p, a.ry, a.e, a.o).collier;
  if (s === "s4") {
    const n = croquettes(d, T), t0 = n === 3 ? e.cr3 : n === 2 ? e.cr2 : n === 1 ? e.cr1 : -9; ardoise(L, tr(null, [-0.62, 2.72, -1.15], [0, 0.08, 0.012 * h(T, 1.6)]), [1.95, 1.12], craie(T, [[-9, "ASSIS ?"], [e.cr1, "ASSIS|= 1"], [e.cr2, "ASSIS|= 2"], [e.cr3, "ASSIS|= 3"]], 0.22), T, { pied: 2.5 }); void t0;
    [e.cr1, e.cr2, e.cr3].forEach((q, i) => { if (T < q - 0.02) return; const u = T - q, y = 0.06 + (u < 0.2 ? 0.16 * Math.abs(Math.cos(u * 15)) * Math.exp(-u / 0.06) : 0); croquette(L, [CHIEN[0] + 0.28 + 0.36 * i, y, CHIEN[2] + 1.32 - 0.12 * i], 0.25); eclats(L, T, q, [CHIEN[0] + 0.28 + 0.36 * i, 0.1, CHIEN[2] + 1.32], { n: 6, v: 0.9, c: ["#E8C890"], k: "mat", e: 0.035, sol: 0, plat: false }); });
    [[-3.0, 0.4, 0.9], [2.4, -2.2, -0.6]].forEach(([x, z, r], i) => oiseau(L, tr(null, [x, 0, z], [0, r + 0.4 * h(T, 0.7, i), 0], 0.62), PIGEONS[i + 2], vie(T, i * 5, {}, 0.8)));
  }
  if (s === "s9" && a && col) {
    const z = Z9(d, T), M = tr(null, [X9, 0.03 * Math.abs(h(T, 13)), z], [0, 0.02 * h(T, 5), 0.015 * h(T, 11)]), at = bolide(L, M, z * 3.7, T); ardoise(L, tr(M, [0.3, 3.1, -0.72], [0, 0, 0.03 * h(T, 13)]), [1.5, 0.95], { avant: "", txt: "TOTAL|0 €", k: 1, t0: -9 }, T, { pied: 2.4 }); for (const q of [-1, 1]) ficelle(L, pt(M, [q * 0.5, 0.5, 0.96]), [col[0] + q * 0.2, col[1] - 0.12, col[2] - 0.1], 0.05, T, 0.045); void at;
    for (let i = 0; i < 18; i++) { const u = ((T * 2.2 + alea(i)) % 1), r = 0.26 * u * (1 - u) * 4 * (0.5 + alea(i * 3)); if (r > 0.03) so(L, [X9 + (i % 2 ? 0.8 : -0.8) + 0.3 * (alea(i * 5) - 0.5), 0.1 + 0.5 * u, z - 0.9 - 1.8 * u], [r, r * 0.8, r], "#F4E8D4", "laine"); }
    [[-2.2, -13.8, 0.9], [2.5, -11.2, -0.6], [-1.6, -10.0, 0.3]].forEach(([x, zz, r], i) => { const t0 = e.c("s9p1") + (zz + 19.5 - 3.6) / 2.5; if (T < t0) oiseau(L, tr(null, [x, 0, zz], [0, r, 0], 0.62), PIGEONS[i], vie(T, i * 5, {}, 0.8)); else if (T < t0 + 1.8) envol(L, T, t0, [x, 0, zz], PIGEONS[i], { cap: x > 0 ? 1.0 : -1.0, ry0: r, g: i + 5, v: 0.8 }); });
  }
  void HAUT_P;
}
function laPlace(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T), avance = p === "s6p3", roule = p === "s6p2" ? 0 : avance ? T * 9 : 0, a = sac(L, d, T, roule, p === "s6p2");
  if (p === "s6p2") { [[2.3, -1.6, -0.6], [-2.1, -0.9, 0.8], [1.5, -3.4, 1.5]].forEach(([x, z, r], i) => oiseau(L, tr(null, [x, 0, z], [0, r + 0.4 * h(T, 0.7, i), 0], 0.62), PIGEONS[i], vie(T, i * 5, {}, 0.8))); return; }
  const z0 = avance ? suit(jMamie3(d), T, ECH.mamie).p[2] : M7[2] - 0.3; convoi(L, z0, T, roule, a);
  if (avance) { for (let i = 0; i < 40; i++) { const u = (T * 1.4 + alea(i)) % 1, r = 0.55 * 4 * u * (1 - u) * (0.4 + alea(i * 3)); if (r > 0.05) so(L, [(alea(i * 5) - 0.5) * 8.4, 0.15 + 0.7 * u, z0 - 3 - 16 * alea(i * 7) - 1.2 * u], [r, r * 0.75, r], i % 3 ? "#F4E6CC" : "#E4D0AE", "laine"); } eclats(L, T, e.c("s6p3") + 0.02, [0, 5, z0 - 6], { n: 60, v: 5, c: ["#FFE21E", "#E0304A", "#2EA85A", "#FFFFFF"], k: "papier", e: 0.13, sol: 0, temps: 0.7 }); }
  if (scene(p) === "s7") { poussiere(L, T, { c: [0, 2, 0.6], s: [5, 3, 3] }, 26, "#FFE28A", 1.2); if (p !== "s7p1") halo(L, pt(acteurs(d, T).find((x) => x.id === "mamie")!.sq.tete, [0, 0.45, -0.3]), cam, 1.5, 0.34 * k01(T, e.lunettes, e.lunettes + 0.4)); } void M6;
}
function leSalon(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T), s = scene(p); poussiere(L, T, { c: [0, 2.6, 0.6], s: [6.4, 3.6, 4] }, 24, "#FFEBC0", 0.85); pendule(L, tr(null, PEND), T, (T - e.c("s9p3")) * 1.6);
  // l'ardoise des corvées : elle s'allonge toute seule
  const C = corvees(d, T), n = C.length, M = tr(null, ARD10, [0, 0, 0.012 * h(T, 1.5)]); if (s === "s12") ardoise(L, M, [2.0, 1.7], craie(T, [[-9, "TON|TOUR ?"], [e.attend - 0.1, "J'ATTENDS"]], 0.4), T, { chaines: 0.7 }); else { bn(L, [0, 0, -0.03], [2.0, 1.7, 0.05], "#1E2A2E", "mat", undefined, M); [0, 1, 2].forEach((i) => { const c = C[i]; const der = i === n - 1; ardoise(L, tr(M, [0, 0.56 - i * 0.56, 0.0]), [1.9, 0.5], c ? { avant: "", txt: c.txt, k: c.k, t0: der && c.k < 1 ? [e.chambre, e.vaisselle, e.cave][i] : -9 } : { avant: "", txt: "", k: 1, t0: -9 }, T, i ? {} : { chaines: 0.7 }); }); }
  if (s === "s9" || s === "s10" || p === "s11p1" || p === "s11p2") { const t = tasseAt(d, T); tasse(L, T < e.tasse ? [t[0], t[1] - 0.04, t[2] + 0.02] : [GUER[0], GUER[1], GUER[2]], "#FFFFFF", "#7A3E1E"); vapeur(L, [T < e.tasse ? t[0] : GUER[0], (T < e.tasse ? t[1] : GUER[1]) + 0.2, T < e.tasse ? t[2] : GUER[2]], T, cam.pos, { n: 3, h: 0.7, r: 0.16, force: 0.22 }); }
  if (s !== "s12" && p !== "s11p3") { const j = jCave(d), k = k01(T, e.cave - 0.35, e.cave + 0.05); let b: V3 = [2.35, 0, -0.75], ry = -0.6, a: V3 = [2.05, 1.32, -0.55], so0: V3 = [1.8, 0, -0.25]; const y = acteurs(d, T).find((x) => x.id === "yanis"); if (y && T > e.cave - 0.35 && s === "s11") { const g = pt(y.sq.coudeG, [0, -0.5, 0.1]), dd = pt(y.sq.coudeD, [0, -0.5, 0.1]), R = tr(null, y.p, [0, y.ry, 0]); a = m3(a, m3(g, dd, 0.5), k); so0 = m3(so0, pt(R, [0.1, 0, 1.35 + 0.25 * h(T, 7)]), k); b = m3(b, pt(R, [0.95, 0, -0.35]), k); ry = mel(ry, y.ry, k); } aspirateur(L, tr(null, b, [0, ry, 0]), a, so0, T); void j; }
  if (p === "s11p3" || s === "s12") { so(L, [-2.95, 0.24, -0.1], [0.46, 0.46, 0.46], "#8A2EC8", "laine"); for (let i = 0; i < 5; i++) tube(L, [-2.95 + 0.23 * Math.cos(i), 0.24 + 0.23 * Math.sin(i), -0.1], [-2.95 - 0.2 * Math.cos(i + 0.6), 0.24 - 0.2 * Math.sin(i + 0.6), 0.1], 0.03, "#A84AE0", "laine"); ficelle(L, [-2.8, 0.36, -0.1], [-2.36, 0.72, -0.62], 0.2, T, 0.025); }
  if (p === "s11p3" && T > e.tope11) eclats(L, T, e.tope11, [-1.56, 1.75, -0.6], { n: 18, v: 2.0, c: ["#FFE21E", "#FFFFFF"], k: "lum", e: 0.05, sol: 0, plat: false });
  if (p === "s10p3") halo(L, pt(acteurs(d, T).find((x) => x.id === "papa")!.sq.tete, [0, 0.45, -0.3]), cam, 1.5, 0.34 * k01(T, e.regard + 0.2, e.regard + 0.6));
}
void Y10; void H9; void lisse; void borne; void cy; void cn; void ({} as Cam); void jMamie1;
