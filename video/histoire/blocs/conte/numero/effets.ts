/** « Règle n°33 » (regle-numero) — ce qui bouge : LA tresse (tendue, qui claque, qui pend, qui se refait), le linge de souvenirs, les desserts, le feutre, le panneau, le chariot. PUR. */
import * as THREE from "three";
import type { ListeO } from "../atelier/Scene";
import { alea, pt, tr, type M4 } from "../fleurs/poses";
import { bx, chaise, cy, liste, poussiere, pq, tube } from "./outils";
import { poitrine, teteDe, unDe, ELEVES, PAIRES } from "./acteurs";
import type { ActeurM } from "../atelier/persos";
import { MINI, AGES, D1, E, H, PI, TB, XC, ageDe, borne, clarte, fen, k01, lisse, mel, place, pousse, refait, t, type Donnees, type V3 } from "./histoire";
import { arc, bout, brins, corde, envol, image, lien, linge, lueur } from "./fils";
import { GENS, MAISONS, H_MUR, MURET, PAN, chaises } from "./lieux";
import { B, S, assiette, chariot, creme, ecran, feutre, plateau, sac, verre } from "./objets";
import { texBouton, texCorbeille, texNote, texRegle, texRegle34 } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
/** Une miniature se reconnaît à son champ en « ,07 » (T est toujours arrondi à l'image entière). */
export const miniature = (cam: Cam): boolean => Math.abs((cam.fov % 1) - 0.07) < 1e-6;
const N = undefined, REC = new Set(["six", "neuf", "place", "desserts"]);

// ------------------------------------------------------------------ Solides mobiles
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), pl = H.seg(d, T), e = E(d);
  if (T >= MINI) return L;
  if (ou === "cour" && (pl === "duel" || pl === "feutre")) { bx(L, [MURET[0], (H_MUR - 0.08) / 2, MURET[2]], [0.96, H_MUR - 0.08, 0.5], "#C8694A", "brique", N, null, N, "muret"); bx(L, [MURET[0], H_MUR - 0.04, MURET[2]], [1.1, 0.08, 0.62], "#F2E6CE", "pierre", N, null, N, "muret"); }
  if (ou === "rue" && pl !== "abonne") {
    const w = T - e.tournePan, a = pl === "demain" ? PI * lisse(borne(w / 0.55)) + (w > 0.55 ? 0.13 * Math.exp(-(w - 0.55) / 0.22) * Math.sin((w - 0.55) * 14) : 0) : 0, M = tr(null, PAN, [0, -0.06 + a, 0]);
    cy(L, [PAN[0], 1.95, PAN[2]], [0.13, 3.9, 0.13], "#6A6E76", "metal", N, null, N, "poteau"); bx(L, [0, 2.35, 0], [1.72, 2.2, 0.14], "#E8E4DA", "tole", N, M, N, "panneau");
    pq(L, [0, 2.35, 0.077], [1.62, 2.1], texRegle(), { M, rug: 0.5 }); pq(L, [0, 2.35, -0.077], [1.62, 2.1], texRegle34(), { M, r: [0, PI, 0], rug: 0.5 });
  }
  if (ou === "cantine") {
    const age = ageDe(pl); chaises(L, age, pl === "plateau");
    if (pl === "place") { const q = place(-1, 13); sac(L, tr(null, [q.p[0], AGES[13].h, q.p[2]], [0, q.ry, 0.04])); }
    if (pl === "midi" || pl === "fond") { const a = unDe(d, "dame", T); if (a) chariot(L, tr(null, [a.p[0] - 1.42, 0, a.p[2]]), -T); }
  }
  return L;
}

// ------------------------------------------------------------------ Aides
const dosDe = (a: ActeurM): V3 => pt(a.sq.torse, [0, 0.56, -0.31]);
const mix = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const Z1 = new THREE.Vector3(0, 0, 1);
/** Repère dont l'axe z pointe vers `dir`. */
const vise = (p: V3, dir: V3, roulis = 0): M4 => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromUnitVectors(Z1, new THREE.Vector3(...dir).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(Z1, roulis)), new THREE.Vector3(1, 1, 1));
/** Les liens de tout le monde : un fil fin entre deux copains. */
function liens(L: ListeO, d: Donnees, T: number, P: Array<[string, string]>, k = 1, n = 3): void { P.forEach(([a, b], i) => { const A = poitrine(d, a, T), Q = poitrine(d, b, T); if (A && Q) lien(L, A, Q, 0.09, T, i * 3, { n, k, ep: 0.036, seg: 6 }); }); }
const TABLEES: Array<[string, string]> = ELEVES.map((q, i) => [q, i] as const).filter(([q]) => q.s < 0).map(([q, i]) => [`el${i}`, `el${ELEVES.findIndex((z) => z.k === q.k && z.s > 0)}`]);
/** La tresse entre les deux filles : un petit pont au-dessus de la table, ou une corde de linge dans la cour. */
function tresse(L: ListeO, A: V3, Q: V3, T: number, cam: V3, o: { creux: number; n?: number; imgs?: number; e?: number; r?: number; ep?: number; vib?: number; k?: (i: number) => number; g?: number; halo?: number; d0?: number }): V3[] {
  const P = arc(A, Q, o.creux, 22, o.vib ?? 0.006, T, o.vib ? 3 : 1), n = o.n ?? 8; brins(L, P, { n, r: o.r ?? 0.11, ep: o.ep ?? 0.045, tours: 2.6, pousse: o.k });
  if (o.imgs) linge(L, P, T, o.imgs, o.e ?? 0.6, o.g ?? 0, o.d0 ?? 0.1); if (o.halo !== 0) lueur(L, P, cam, o.halo ?? 0.12, 0.8, 4); return P;
}
/** Sur LA table : le repas d'Inès, le plateau de Zoé, les deux crèmes, le feutre. */
function couvert(L: ListeO, T: number, o: { d0?: V3; tremble?: number; plateau?: V3 | null; cuil?: boolean; feutre?: V3 | null; ry?: number; ines?: boolean }): void {
  const h = TB.h; if (o.ines !== false) { assiette(L, [-0.3, h, 0.27]); verre(L, [-0.5, h, -0.72], "#FF9A9A"); }
  const p = o.plateau === undefined ? ([0.33, h, -0.34] as V3) : o.plateau; if (p) { plateau(L, tr(null, p)); const a = o.d0 ?? ([p[0], p[1] + 0.035, p[2] - 0.22] as V3); creme(L, tr(null, a, [0, 0.4, 0]), o.tremble ?? 0, o.cuil !== false); creme(L, tr(null, [p[0] + 0.02, p[1] + 0.035, p[2] + 0.22], [0, 2.4, 0]), 0.5 * (o.tremble ?? 0), o.cuil !== false); }
  if (o.feutre) feutre(L, tr(null, o.feutre, [0, o.ry ?? 0.35, 0]));
}
const FEU: V3 = [-0.4, TB.h + 0.04, 0.02], FEU_M: V3 = [0, TB.h + 0.04, 0.3];
const notes = (L: ListeO, T: number, t0: number, c: V3, cam: V3, n = 6): void => { for (let i = 0; i < n; i++) { const w = ((T - t0) * 0.75 + i / n) % 1; if (T < t0 + i * 0.09) continue; const s = 0.42 * Math.sin(PI * Math.min(1, w * 1.05)), p: V3 = [c[0] + (i / (n - 1) - 0.5) * 2.3 + 0.12 * Math.sin(T * 4 + i), c[1] + 1.15 * w, c[2]]; if (s > 0.04) L.p.push({ m: tr(null, p, [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0.25 * Math.sin(T * 5 + i)], [s, s, 1]), tex: texNote(i), alpha: true, brut: 0.95 }); } };

// ------------------------------------------------------------------ La ville vue du ciel
const RESEAU: Array<[V3, V3, number]> = (() => { const R: Array<[V3, V3, number]> = []; GENS.forEach((a, i) => { const v = GENS.map((b, j) => ({ j, d: Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) })).filter((q) => q.j !== i).sort((x, y) => x.d - y.d).slice(0, 3); for (const q of v) if (q.j > i || q.d > 7) R.push([a.p, GENS[q.j].p, i + q.j]); }); return R; })();
/** Au-delà : de maison en maison, à perte de vue. */
const LOINTAINS: Array<[V3, V3, number]> = MAISONS.flatMap((m, i) => [1].map((k): [V3, V3, number] => { const q = MAISONS[(i + (i % 3 ? 1 : 7)) % MAISONS.length]; return [[m.p[0] + 0.8 * (k - 2), m.h + 1.4, m.p[2]], [q.p[0], q.h + 1.4, q.p[2]], i * 3 + k]; }));
function ciel(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), pres = H.seg(d, T) === "eteint";
  for (const q of GENS) { if (pres && q.g >= 100) continue; const y = 0.06 * Math.abs(Math.sin(T * 5 + q.g)), M = tr(null, [q.p[0], y, q.p[2]], [0, q.g * 1.3, 0.06 * Math.sin(T * 4 + q.g)]); B(L, [0, 0.42, 0], [0.42, 0.84, 0.3], "#3A4A6A", "tissu", M); B(L, [0, 1.25, 0], [0.86, 0.9, 0.5], q.c, "tissu", M); B(L, [0, 2.05, 0], [0.72, 0.72, 0.72], ["#F0C8A4", "#C98F63", "#8A5A3C"][q.g % 3], "peau", M); B(L, [0, 2.36, -0.04], [0.8, 0.24, 0.8], ["#17151C", "#8A4A2E", "#E8B84A", "#6A4A30"][q.g % 4], "mat", M); }
  // un fil par lien : au-dessus des toits, d'une personne à l'autre
  for (const [a, b, g] of RESEAU) { if (pres && g >= 100) continue; const l = Math.hypot(a[0] - b[0], a[2] - b[2]), haut = l > 5 ? -(1.7 + 0.5 * l * 0.35 + 1.6 * alea(g)) : -0.2; lien(L, [a[0], 1.45, a[2]], [b[0], 1.45, b[2]], haut, T, g, { n: pres ? 2 : 3, ep: pres ? 0.05 : 0.11, seg: 9, base: 1.08 }); }
  if (!pres) for (const [a, b, g] of LOINTAINS) lien(L, a, b, -(1.2 + 1.5 * alea(g)), T, g, { n: 2, ep: 0.11, seg: 9, base: 1.05 });
  // celui-là : il s'éteint, tout seul
  const A = poitrine(d, "femme", T), Q = poitrine(d, "homme", T), k = 1 - k01(T, e.eteint, e.eteint + 0.32);
  if (A && Q && k > 0.02) { const P = arc(A, Q, 0.12 + 0.2 * (1 - k), 14, 0.004, T, 1); brins(L, P, { n: 4, r: 0.07, ep: pres ? 0.045 : 0.09, tours: 1.8, lum: () => k }); }
  else if (A) { const w = T - e.eteint - 0.32; brins(L, corde(A, [0.8, 0, 0.6], 0.8, w + 0.25, T, 9), { n: 4, r: 0.06, ep: 0.034, eff: true, lum: () => 0.12, tours: 1.2, base: 0.8 }); if (w < 0.9) for (let i = 0; i < 9; i++) { const u = 0.35 + 0.075 * i, y = 1.4 - 0.25 * w - 1.1 * w * w - 0.2 * alea(i); if (y > 0.05) S(L, [mel(A[0], 1.0, u), y, 0.45 + 0.05 * Math.sin(i)], [0.06, 0.06, 0.06], "#8A8698", "mat"); } }
}

/** Un bras de Zoé qui entre par le bord du cadre : poing au bout de `dir`, manche rayée longue de `n` rayures (elle sort toujours de l'image). */
function brasRaye(L: ListeO, main: V3, dir: V3, n: number, roulis = 0): void {
  const F = vise(main, dir, roulis); B(L, [0, 0, 0], [0.2, 0.17, 0.22], "#F6CDA8", "peau", F); for (let i = 0; i < 4; i++) B(L, [0.07 - 0.047 * i, -0.02, 0.12], [0.042, 0.13, 0.09], "#FAD6B4", "peau", F); B(L, [0, 0.075, 0.1], [0.07, 0.06, 0.13], "#FAD6B4", "peau", F);
  for (let i = 0; i < n; i++) B(L, [0, 0, -0.17 - 0.1 * i], [0.27 - 0.004 * (i % 2), 0.25 - 0.004 * (i % 2), 0.1], i % 2 ? "#FFFFFF" : "#2FA866", "laine", F);
}
/** Miniature 1 : la tresse claque entre les deux visages. Miniature 2 : le plateau orange, deux crèmes caramel, la main de Zoé. */
function mini(d: Donnees, T: number, cam: Cam): ListeO {
  const L = liste(), A = poitrine(d, "ines", T), Q = poitrine(d, "zoe", T); if (!A) return L;
  if (T < 201.5 && Q) {
    const m = mix(A, Q, 0.52), av = 0.42, P1 = arc([A[0] - 0.08, A[1] - 0.1, A[2] + 0.06], [m[0] - 0.08, m[1] + 0.1, m[2] + av], 0.12, 12), P2 = arc([Q[0] + 0.1, Q[1] - 0.12, Q[2] + 0.06], [m[0] + 0.2, m[1] + 0.12, m[2] + av], 0.14, 12);
    for (const P of [P1, P2]) { brins(L, P, { n: 8, r: 0.1, ep: 0.05, eff: true, tours: 0.9, base: 1.2 }); lueur(L, P, cam.pos, 0.16, 0.9, 3); }
    const c: V3 = [m[0] + 0.05, m[1] + 0.06, m[2] + av]; for (let i = 0; i < 14; i++) { const a = i * 0.449 + 0.15, r0 = 0.17, r1 = 0.27 + 0.08 * (i % 2); tube(L, [c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0, c[2]], [c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1, c[2]], 0.035, i % 2 ? "#FFE9A8" : "#FFC33E", "lum", 1.25); }
    ([[0.48, -0.5, 0.75, 0, 0.16], [-0.5, -0.62, 0.95, 1, -0.2], [0.06, -0.72, 0.95, 4, 0.1]] as Array<[number, number, number, number, number]>).forEach(([x, y, z, k, r]) => image(L, [m[0] + x, m[1] + y, m[2] + z], [0.1, 0.1 * r, r], 0.82, k, false));
    return L;
  }
  const h = TB.h; chaise(L, tr(null, [-0.3, 0, -1.44], [0, 0.12, 0], [0.92, 1, 0.92]), AGES[13].h, "#FF9A4A"); plateau(L, tr(null, [-0.1, h, 0.05], [0, PI / 2, 0]), 0.52, 0.94); creme(L, tr(null, [-0.32, h + 0.035, 0.06], [0, 0.4, 0], 0.92), 0, false); creme(L, tr(null, [0.1, h + 0.035, 0.05], [0, 2.4, 0], 0.92), 0, false);
  // la main de Zoé entre par le bord droit : poing, poignet blanc, manche rayée
  brasRaye(L, [0.385, h + 0.17, 0.1], [-1, -0.2, -0.05], 9);
  bout(L, A, T, 0.4, 0.8, 1, [0.5, 0, 0.7]); return L;
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  if (T >= MINI) return mini(d, T, cam);
  const L = liste(), e = E(d), pl = H.seg(d, T), u = T - e.c(pl), A = poitrine(d, "ines", T), Q = poitrine(d, "zoe", T), hz = teteDe(d, "zoe", T);
  if (ou === "cour") {
    if (pl !== "sens") liens(L, d, T, PAIRES);
    switch (pl) {
      case "claque": case "polie": case "prenom": if (A && Q) {
        const tau = T - e.casse, l = Math.hypot(Q[0] - A[0], Q[2] - A[2]) * 0.62, ch = Math.max(0, tau - 0.62), PI1 = corde(A, [0.93, 0, 0.36], l, tau, T, 16), dz: V3 = [Q[0], Q[1] - 5.2 * ch * ch, Q[2] + 0.35 * ch];
        brins(L, PI1, { n: 8, r: 0.12, ep: 0.052, eff: true, tours: 1.8, lum: () => mel(1, 0.62, k01(T, 0.5, 1.6)) });
        if (dz[1] > 0.12) brins(L, corde(dz, [-0.93, 0, 0.36], l * (1 - 0.5 * Math.min(1, ch * 2)), tau, T, 16, 1.4), { n: 8, r: 0.12, ep: 0.052, eff: true, tours: 1.8, lum: () => mel(1, 0.2, k01(T, 0.35, 0.95)) });
        else for (let i = 0; i < 6; i++) tube(L, [Q[0] - 0.7 + 0.22 * i, 0.04, Q[2] + 0.62 + 0.08 * Math.sin(i * 2)], [Q[0] - 0.5 + 0.22 * i, 0.04, Q[2] + 0.62 + 0.08 * Math.sin(i * 2 + 2)], 0.045, "#8E8A98", "mat");
        envol(L, A, Q, tau, 8, 0.86);
        // le claquement : les brins cassés giclent ; la corbeille saute du téléphone
        if (tau < 0.5) { const m = mix(A, Q, 0.5), w = tau / 0.5; for (let i = 0; i < 12; i++) { const a = i * 0.524 + 0.2, r = 0.25 + 1.05 * Math.sqrt(w); tube(L, [m[0] + Math.cos(a) * r * 0.75, m[1] + Math.sin(a) * r * 0.75, m[2] + 0.12], [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r, m[2] + 0.12], 0.05 * (1 - w), i % 2 ? "#FFE9A8" : "#FFC33E", "lum", 1.15); } }
        const w = T + 0.12; if (w < 0.95 && A) { const s = 0.46 * lisse(borne(w / 0.2)) * (1 - lisse(borne((w - 0.7) / 0.25))), p: V3 = [A[0] + 0.12, 0.98 - 0.3 * lisse(borne(w / 0.4)) + 0.06 * Math.sin(w * 9), A[2] + 0.85]; if (s > 0.03) L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0.12 * Math.sin(w * 8)], [s, s, 1]), tex: texCorbeille(), alpha: true, brut: 0.95 }); }
      } break;
      case "chanson": if (A && Q) { tresse(L, A, Q, T, cam.pos, { creux: 0.26 + 0.03 * Math.sin(T * 7.4), imgs: 3, e: 0.56 }); notes(L, T, e.c(pl) - 0.7, [0, 2.45, 0.2], cam.pos); } break;
      case "secrete": if (A && Q) { tresse(L, A, Q, T, cam.pos, { creux: 0.34, imgs: 0, g: 2 }); } break;
      case "duel": case "feutre": if (A && Q) {
        const a = unDe(d, "ines", T)!, b = unDe(d, "zoe", T)!, k = k01(T, e.tombe - 0.35, e.tombe), P1 = mix(A, dosDe(a), k), P2 = mix(Q, dosDe(b), k), l = P2[0] - P1[0];
        tresse(L, P1, P2, T, cam.pos, { creux: -0.05, vib: 0.018, imgs: 2, e: 0.5, r: 0.11 * mel(1, 0.45, borne((l - 1.9) / 4)), ep: 0.045 * mel(1, 0.75, borne((l - 1.9) / 4)), d0: 0.08 });
        // un feutre violet, minuscule, entre elles deux… il roule, il tombe, personne ne le ramasse
        const w = T - e.tombe, r = lisse(borne((w + 0.28) / 0.3)), ch = Math.max(0, w), y = H_MUR + 0.04 - 5.6 * ch * ch, sol = 0.045, t1 = Math.sqrt((H_MUR + 0.04 - sol) / 5.6), reb = ch > t1 ? Math.max(0, 0.22 * Math.sin((PI * (ch - t1)) / 0.26)) * (ch - t1 < 0.26 ? 1 : 0) : 0, z = MURET[2] + mel(0, 0.36, r) + 0.42 * Math.min(ch, t1 + 0.5);
        feutre(L, tr(tr(null, [0, ch > t1 ? sol + reb : y, z], [0, 0.18 + 0.6 * ch, 0]), [0, 0, 0], [6 * r + 5 * ch, 0, 0]), 1.5);
      } break;
      case "lendemain": case "nouvelle": case "expres": case "main": case "photos": case "chante": if (A) {
        const a = unDe(d, "ines", T)!; if (pl !== "photos") bout(L, A, T, 0.62, 0.6, a.p[0], [Math.sin(a.ry + 0.5), 0, Math.cos(a.ry + 0.5)]);
        if (pl === "chante" && T < t(d, 6, 20)) notes(L, T, e.c(pl) - 0.6, [XC - 0.9, 2.5, 0.4], cam.pos, 5);
      } break;
      case "remis": case "sens": if (A) {
        const but: V3 = Q && hz ? [Q[0] - 0.82, Q[1] + 0.12, Q[2] + 0.3] : [0.8, 1.4, 1.5], k = lisse(borne((T - e.jaillit) / (e.arrive - e.jaillit))), g = T - e.arrive, tom = lisse(borne((T - e.retombe - 0.12) / 0.55)); if (k <= 0) break;
        const cherche: V3 = [but[0] + 0.24 * Math.sin(Math.max(0, g) * 13), but[1] + 0.13 * Math.sin(Math.max(0, g) * 19), but[2] + 0.06], fin = mix(cherche, [but[0] - 0.2, 0.06, but[2] + 0.25], tom), PL = arc(A, fin, mel(-0.55, 0.5, tom), 26, 0.02 * (1 - tom), T, 3).map((p): V3 => [p[0], Math.max(0.05, p[1]), p[2]]), m = Math.max(2, Math.round(k * 26));
        brins(L, PL.slice(0, m + 1), { n: 3, r: 0.07, ep: 0.062, tours: 3, lum: () => mel(1, 0.45, tom), base: 1.2 }); const p = PL[m]; if (tom < 0.5) { S(L, p, [0.17, 0.17, 0.17], "#FFE9A8", "lum", null, 1.3); lueur(L, [p, p], cam.pos, 0.3, 0.8, 1); } else for (let i = 0; i < 3; i++) tube(L, p, [p[0] + 0.12 * Math.cos(i), p[1], p[2] + 0.12 * Math.sin(i * 2)], 0.03, "#C8B27A", "lum", 0.8);
        if (pl === "sens") { const z1 = poitrine(d, "fc22", T), z2 = poitrine(d, "fc23", T); if (Q && z1) lien(L, Q, z1, 0.1, T, 5, { n: 2 }); if (z1 && z2) lien(L, z2, z1, 0.12, T, 2, { n: 2, seg: 7 }); }
      } break;
    }
    return L;
  }
  if (ou === "rue") {
    liens(L, d, T, [["pa0", "pa1"]]);
    if (pl === "abonne") { // le bouton, pendu au bout d'un fil ; chacune tient un petit brin
      const k = 1 - (1 - borne((u + 0.05) / 0.5)) ** 3, x = 0.02 + 0.05 * Math.sin(T * 2.4), y = mel(4.6, 2.78, k) + 0.04 * Math.exp(-u * 3) * Math.sin(u * 20), z = 0.62, M = tr(null, [x, y, z], [0, 0, 0.035 * Math.sin(T * 2.4 + 0.6)]), ap = fen(T, e.bouton + 0.35, e.bouton + 0.62, e.bouton + 0.66, e.bouton + 0.95);
      brins(L, arc([x, 7.2, z - 0.1], [x, y + 0.24, z], 0, 14), { n: 6, r: 0.07, ep: 0.036, tours: 4 }); bx(L, [0, 0, -0.03 - 0.03 * ap], [1.42, 0.44, 0.1], "#A8241C", "lisse", N, M, N, false); pq(L, [0, 0, 0.055 - 0.03 * ap], [1.52, 0.445], texBouton(), { M, alpha: true, brut: 0.95 });
      for (const s of [-1, 1]) tube(L, [x + s * 0.55, y - 0.2, z], [s < 0 ? -0.5 : 0.54, 1.8, 0.72], 0.035, s < 0 ? "#FFC33E" : "#54D6C4", "lum", 1.0); if (A && Q) tresse(L, A, Q, T, cam.pos, { creux: 0.28, imgs: 3, e: 0.5, g: 3 });
    }
    return L;
  }
  if (ou === "toits") { ciel(L, d, T); return L; }
  if (ou === "chambre") {
    poussiere(L, T, { c: [0, 2.2, -0.4], s: [3.4, 2.4, 1.4] }, 16);
    if (pl === "nuit" && A) { // la tresse part par la fenêtre, jusque chez Zoé
      const P: V3[] = Array.from({ length: 23 }, (_, i) => { const w = i / 22, q = 1 - w; return [q * q * A[0] + 2 * q * w * 1.7 + w * w * 1.75, q * q * A[1] + 2 * q * w * 1.35 + w * w * 2.35, q * q * A[2] + 2 * q * w * -0.35 + w * w * -3.3]; }); brins(L, P, { n: 8, r: 0.1, ep: 0.042, tours: 3 }); linge(L, P, T, 3, 0.5, 1, 0.08); lueur(L, P, cam.pos, 0.1, 0.8, 4);
    } else if (pl === "ecran") {
      const w = T - e.clic, a = w > -0.03 && w < 0.34, M = tr(null, [0, 1.5, 3.0], [-0.02, 0.05, 0.02 * Math.sin(T * 3)]), k = lisse(borne((w + 0.34) / 0.32)) * (1 - lisse(borne((w - 0.32) / 0.4))), m = Math.min(4, Math.max(0, Math.floor((w - 0.12) / 0.14))); ecran(L, M, m, a);
      // la main entre par le bord droit du cadre : index au bord du poing, manche en jean
      const but: V3 = [0.16, 0.92, 3.05], p = mix([0.85, 0.35, 3.75], but, k), D: V3 = [-0.42, 0.52, -0.74], F = vise(p, D, 0.5); B(L, [0, 0, -0.16], [0.085, 0.08, 0.34], "#D39A70", "peau", F); B(L, [0.06, -0.06, -0.44], [0.27, 0.29, 0.28], "#D39A70", "peau", F); for (let i = 0; i < 3; i++) B(L, [0.09, -0.1 - 0.07 * i + 0.05, -0.29], [0.2, 0.06, 0.1], "#D9A47C", "peau", F); B(L, [0.06, -0.06, -1.35], [0.36, 0.38, 1.6], "#4A78B8", "tissu", F); B(L, [0.06, -0.06, -0.62], [0.38, 0.4, 0.1], "#FFF6E2", "tissu", F);
      if (w > 0.14) for (let i = 0; i < 26; i++) { const q = w - 0.14 - 0.02 * (i % 9); if (q < 0) continue; const s = 0.1 * (1 - borne(q / 0.9)); if (s > 0.01) B(L, [mel(-0.45, 0.45, alea(i * 3)) + 0.5 * q * (alea(i) - 0.5), mel(1.45, 2.3, alea(i * 7)) + 0.35 * q - 0.9 * q * q, 3.08 + 0.7 * q * alea(i * 11)], [s, s, 0.02], ["#FFD25E", "#2FA866", "#BFE6D4", "#F6CDA8", "#FFFFFF"][i % 5], "papier", null, [q * 6, q * 5 + i, q * 4]); }
    }
    return L;
  }
  // ---- la cantine
  const c = clarte(d, T); poussiere(L, T, { c: [0.6, 2.7, -4.0], s: [6, 2.4, 3] }, Math.round(18 + 20 * c)); liens(L, d, T, TABLEES, mel(0.75, 1, c));
  if (REC.has(pl)) {
    const age = ageDe(pl), k = age === 6 ? 0.7 : age === 9 ? 0.85 : 1, w = T - (pl === "six" ? e.p6 : pl === "neuf" ? e.p9 : e.p13), G = pousse(pl === "place" ? -9 : w); couvert(L, T, { d0: G.d, tremble: 1.3 * Math.sin(w * 24) * fen(w, 0.3, 0.45, 1.2, 1.6), ines: pl !== "place" });
    if (A && Q && pl !== "place") tresse(L, A, Q, T, cam.pos, { creux: -0.5 * k, n: age === 6 ? 3 : age === 9 ? 5 : 8, r: 0.1 * k, ep: 0.042 });
    return L;
  }
  if (pl === "midi" || pl === "fond") {
    const q = k01(T, e.poseFeutre - 0.2, e.poseFeutre), a = unDe(d, "ines", T); if (pl === "midi" && T < e.poseFeutre - 0.02 && a) { const m = a.sq.coudeD.elements, p: V3 = [m[12] - m[4] * 0.6 + 0.16, m[13] - m[5] * 0.6 - 0.02, m[14] - m[6] * 0.6]; if (T > e.poseFeutre - 0.55) feutre(L, tr(null, mix(p, FEU, q), [0, 0.35, 0])); } else feutre(L, tr(null, FEU, [0, 0.35, 0])); couvert(L, T, { plateau: null }); if (A) bout(L, A, T, 0.45, 0.6, 1, [0.9, 0, 0.45]);
    return L;
  }
  if (pl === "plateau") {
    const x = mel(1.35, 0, 1 - (1 - borne((T - e.entre) / 0.72)) ** 2.4), h = mel(0.3, 0, k01(T, e.pose - 0.4, e.pose)); couvert(L, T, { plateau: [0.33 + x * 0.9, TB.h + h, -0.34], tremble: 1.6 * Math.sin((T - e.pose) * 26) * fen(T, e.entre, e.entre + 0.2, e.pose + 0.15, e.pose + 0.6), feutre: FEU }); if (A) bout(L, A, T, 0.45, 0.6, 1, [0.9, 0, 0.45]);
    // ses deux mains tiennent le plateau par le bord, le posent, le lâchent et se retirent par la droite (la main de devant un peu plus bas : son ombre ne barre pas l'autre manche)
    const la = lisse(borne((T - e.pose - 0.16) / 0.42)); if (la < 0.98) for (const s of [-1, 1]) { const m: V3 = [0.33 + x * 0.9 + 0.33 + 1.15 * la, TB.h + h + (s > 0 ? 0.03 : 0.12) + 0.16 * Math.sin(PI * Math.min(1, la * 1.4)), -0.34 + 0.26 * s]; brasRaye(L, m, [-1, -0.3, -0.08 * s], 15); }
    return L;
  }
  const dep = pl === "effet", G = pousse(dep ? T - e.p : pl === "zoe" || pl === "recommence" || pl === "debut" || pl === "question" ? 99 : -9), R = refait(d, T), W = T - e.p;
  couvert(L, T, { d0: G.d, tremble: dep ? 1.3 * Math.sin(W * 24) * fen(W, 0.3, 0.45, 1.2, 1.6) : 0, feutre: pl === "question" ? FEU_M : FEU, ry: pl === "question" ? 0.0 : 0.35 });
  if (R <= 0) { if (A) bout(L, A, T, 0.45, 0.6, 1, [0.9, 0, 0.45]); return L; }
  // un fil entre les deux cuillères… puis dix, puis cent
  { const s1: V3 = [G.d[0] + 0.04, G.d[1] + 0.24, G.d[2] + 0.05], s2: V3 = [D1[0], D1[1] + 0.26, D1[2]], k = k01(T, e.fil1, e.fil1 + 0.3), P = arc(s2, s1, -0.16, 14, 0.008, T, 2).slice(0, Math.max(2, Math.round(14 * k) + 1)); if (pl === "effet" || pl === "zoe") { brins(L, P, { n: 2, r: 0.025, ep: 0.036, tours: 2, base: 1.35 }); lueur(L, P, cam.pos, 0.26 * k, 0.7, 2); } }
  if (A && Q) {
    const nb = 10, kk = (i: number): number => (i < 3 ? k01(T, e.dix + 0.07 * i, e.dix + 0.42 + 0.07 * i) : k01(T, e.cent + 0.05 * i, e.cent + 0.6 + 0.05 * i)), debout = pl === "recommence" || pl === "debut", im = k01(T, e.cent + 0.3, e.plein + 0.3);
    if (R > 0.1) { const P = arc(A, Q, debout ? 0.34 : -0.5, 22, 0.006, T, 1); brins(L, P, { n: nb, r: 0.13, ep: 0.046, tours: 2.6, pousse: kk, base: 1.18 }); lueur(L, P, cam.pos, 0.18 * R, 1.0, 5); if (!debout && im > 0.02) { /* les images reviennent se pendre, au-dessus, comme du linge */ const F = arc([-2.6, 3.35, -1.2], [2.6, 3.35, -1.2], 0.55, 20, 0.004, T, 1); brins(L, F, { n: 5, r: 0.06, ep: 0.036, tours: 4, pousse: () => im }); linge(L, F, T, 7, 0.78, 0, 0.06, im); } else if (debout) { const F = arc([-2.9, 3.5, 0.4], [2.9, 3.5, 0.4], 0.5, 20, 0.004, T, 1); brins(L, F, { n: 5, r: 0.06, ep: 0.036, tours: 4 }); linge(L, F, T, 7, 0.78, 0, 0.06); } }
  }
  // cent : la salle entière se relie
  const ce = k01(T, e.cent, e.plein); if (ce > 0.01) for (let i = 0; i < 22; i++) { const a: V3 = [-6.4 + 12.8 * ((i * 0.381) % 1), 3.2 + 1.3 * alea(i), -7.0 + 4.6 * alea(i + 40)], b: V3 = [-6.4 + 12.8 * ((i * 0.381 + 0.45) % 1), 3.2 + 1.3 * alea(i + 9), -7.0 + 4.6 * alea(i + 70)], P = arc(a, b, 0.7 + 0.5 * alea(i + 5), 12), m = Math.round(12 * lisse(borne(ce * 1.8 - 0.8 * alea(i + 3)))); for (let j = 0; j < m; j++) tube(L, P[j], P[j + 1], 0.045, ["#FFC33E", "#FF7F9C", "#54D6C4", "#FFE9A8", "#A98BFF"][i % 5], "lum", 1.1); }
  return L;
}
