/** « Règle n°29 » (retourne) — ce qui bouge : portail, porte, le reflet qui se détache, oreillers et crêpes, notes grises, paysage du train, et l'onde de couleurs du rire qui revient. PUR. */
import { eclats, feuilles, nuance, porte, poussiere, rai, vapeur } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { personnage, type ActeurM } from "../atelier/persos";
import { mainDe } from "../physique/mouvement";
import { pt, tr } from "../fleurs/poses";
import { AV, BALCON, CR_L, CR_P, FIN_B, OR_L, OR_P, TOURNE, Z_CHA, Z_DES, Z_LIT, acteurs, coup, reflet } from "./acteurs";
import { ARC, BLEU, JAUNE, N, ROUGE, bouton, carnet, cerfVolant, crayon, crepe, halo, livre, loc, note, oreiller, paillettes, rep, teinter, type Sq } from "./objets";
import { E, EL, H, HM, HP, LT, PANNEAU, PCH, PI, XG, ZG, Z_CH, alea, borne, fen, k01, lisse, mel, rayonOnde, t, type Donnees, type V3 } from "./histoire";
import { ETH, FEN, FH, FL, NET, XF, ZW, chambreVive, immeubleVif, pan } from "./lieux";
import { NB_DESSINS, texDessin, texHeures, texRegle } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
const VIVE = liste(); chambreVive(VIVE, true); const IMM = liste(); immeubleVif(IMM);
/** Rien ne passe devant un visage : les papiers de `src` qui couperaient la ligne caméra → tête sont retirés, les autres vont dans `L`. */
function sansCacher(L: ListeO, src: ListeO, cam: Cam, A: ActeurM[]): void {
  const T3 = A.map((a) => [pt(a.sq.tete, [0, 0.42, 0]), 0.66 * a.ech] as const);
  for (const x of src.b) {
    const m = x.m.elements, dz = m[14] - cam.pos[2];
    const cache = T3.some(([q, r]) => { const k = (q[2] - cam.pos[2]) / (Math.abs(dz) < 1e-3 ? 1e-3 : dz); return k > 0.96 && Math.hypot(cam.pos[0] + (m[12] - cam.pos[0]) * k - q[0], cam.pos[1] + (m[13] - cam.pos[1]) * k - q[1]) < r + 0.09 * k; });
    if (!cache) L.b.push(x);
  }
}
/** Centre de l'étreinte : d'où part l'onde. */
export const COEUR: V3 = [Z_CH[0] - 0.3, 1.45, Z_CH[2] + 0.15];
const d3 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Un étage s'allume, puis ses voisins. */
const ORDRE = [2, 1, 0, 1, 2, 3];
export const allume = (d: Donnees, e: number): number => E(d).etages + 0.05 + 0.24 * ORDRE[e] + (e < 2 ? 0.12 : 0);

function battant(L: ListeO, x: number, s: 1 | -1, k: number): void { const M = tr(null, [x, 0, ZG], [0, s > 0 ? -k * 1.5 : PI + k * 1.5, 0]); // k < 0 : vers le jardin
  for (let i = 0; i < 4; i++) { const h = 1.0 + 0.1 * i; bx(L, [0.14 + i * 0.255, h / 2 + 0.05, 0], [0.17, h, 0.08], "#2E8A7A", "bois", undefined, M, undefined, N); } for (const y of [0.3, 0.85]) bx(L, [0.52, y, s > 0 ? -0.06 : 0.06], [1.02, 0.1, 0.05], "#1F6A5E", "bois", undefined, M, undefined, y < 0.5 ? "portail" : N); }
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), pl = T >= 200 ? "meme" : H.seg(d, T);
  if (ou === "seuil" || ou === "facade") { const k = pl === "partait" ? 0 : pl === "valise" ? k01(T, e.portail - 0.3, e.portail + 0.35) : ou === "seuil" ? -1 : 1; battant(L, XG - 1.05, 1, k); if (T < 210) battant(L, XG + 1.05, -1, k); }
  if (ou === "jardin") pan(L, 1, borne((T - e.drap) / 0.26), T * 2 * (1 - k01(T, e.drap + 0.3, e.drap + 1)));
  if (ou === "chambre") porte(L, [PCH[0] - 0.06, 0, PCH[2]], -PI / 2, 0, { c: "#8FA6C8", h: 3.2 });
  if (ou === "chambreP" || ou === "chambreV") { const a = pl === "porte" ? 1.5 * k01(T, e.ouvre, e.ouvre + 0.4) : 1.5; const D = liste(); porte(D, [PCH[0] + 0.02, 0, PCH[2]], -PI / 2, a, { c: "#F07A5E", h: 3.2 }); const R = rayonOnde(d, T), q = teinter(D, (p) => k01(d3(p, COEUR), R - 0.5, R + 0.1)); L.b.push(...q.b); L.s.push(...q.s); L.c.push(...q.c); }
  if (ou === "chambreV") { const R = rayonOnde(d, T), q = teinter(VIVE, (p) => k01(d3(p, COEUR), R - 0.45, R + 0.1)); L.b.push(...q.b); L.c.push(...q.c); L.s.push(...q.s); }
  if (ou === "immeuble") { const q = teinter(IMM, (p) => { const f = Math.max(0, Math.min(NET - 1, Math.floor((p[1] + 0.05) / ETH))); return 1 - k01(T - Math.abs(p[0]) * 0.035, allume(d, f) - 0.05, allume(d, f) + 0.16); }); L.b.push(...q.b); L.c.push(...q.c); L.s.push(...q.s); }
  if (ou === "rueFin" && pl !== "reste") { const a = 0.16 + (pl === "abonne" ? 0 : PI * lisse(borne((T - e.pan) / 0.7))) + (T > e.pan + 0.7 ? 0.12 * Math.exp(-(T - e.pan - 0.7) / 0.25) * Math.sin((T - e.pan - 0.7) * 14) : 0), M = rep([PANNEAU[0], 0, PANNEAU[2]], a); cy(L, [PANNEAU[0], 1.95, PANNEAU[2]], [0.15, 3.9, 0.15], "#6A6E76", "metal", undefined, null, undefined, "poteau"); bx(L, [0, 2.62, 0], [2.04, 2.37, 0.18], "#E8E4DA", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.62, 0.095], [1.92, 2.25], texRegle("29"), { M, rug: 0.5 }); pq(L, [0, 2.62, -0.095], [1.92, 2.25], texRegle("30", true), { r: [0, PI, 0], M, rug: 0.5 }); }
  return L;
}

// ------------------------------------------------------------------ Le reflet doré
/** Un personnage tout en lumière dorée, plus ou moins fondu dans ses couleurs (`k` : 1 = lumière). */
function dore(L: ListeO, a: ActeurM, T: number, k: number): void { const q = liste(); personnage(q, a, T); const C = ["#FFD67A", "#FFE6A8", "#FFC85A"]; const f = (x: { c: string; k?: string; lum?: number }, i: number) => { if (k > 0.5) { x.c = C[i % 3]; x.k = "lum"; x.lum = 0.75 + 0.35 * k; } }; q.b.forEach(f as never); q.c.forEach(f as never); q.s.forEach(f as never); L.b.push(...q.b); L.c.push(...q.c); L.s.push(...q.s); L.p.push(...q.p); }
/** Plumes blanches qui s'échappent puis tombent en se balançant. */
function plumes(L: ListeO, T: number, t0: number, p: V3, n: number, g: number): void { const u = T - t0; if (u < 0) return; for (let i = 0; i < n; i++) { const a = alea(g + i) * 2 * PI, v = 0.5 + 1.5 * alea(g + i * 3), q = 1 - Math.exp(-u * 3.5), y = p[1] + (0.2 + 1.3 * alea(g + i * 5)) * q - 0.62 * u * u * (0.4 + 0.5 * alea(g + i * 7)); if (y < 0.03) continue; bx(L, [p[0] + Math.sin(a) * v * q + 0.12 * Math.sin(T * 3 + i), y, p[2] + Math.cos(a) * v * q * 0.7], [0.16, 0.02, 0.07], "#FFFFFF", "papier", [Math.sin(T * 3 + i), i + T, Math.cos(T * 2 + i)], null, undefined, N); } }
/** Buste d'un voisin à sa fenêtre, les bras levés. */
function voisin(L: ListeO, p: V3, T: number, i: number, k: number): void { const r = Math.sin(T * 11 + i * 2), C = ["#E2352B", "#FFC61E", "#2A8BE8", "#35A85A", "#C8447A", "#8A4AC8"][i % 6], P = ["#F0C8A6", "#8E5E40", "#D8A078", "#EFC49E"][i % 4], M = tr(null, [p[0], p[1] + 0.05 * r, p[2]], [0, 0, 0.05 * r], k); bx(L, [0, 0.12, 0], [0.62, 0.56, 0.3], C, "tissu", undefined, M, undefined, N); bx(L, [0, 0.66, 0.02], [0.5, 0.5, 0.42], P, "peau", undefined, M, undefined, N); bx(L, [0, 0.93, 0], [0.54, 0.14, 0.46], ["#3E2418", "#C8B8A8", "#CF6426", "#1E1614"][(i * 3) % 4], "mat", undefined, M, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 0.11, 0.72, 0.235], [0.09, 0.035, 0.02], "#2A1E22", "mat", [0, 0, s * -0.35], M, undefined, N); bx(L, [s * 0.44, 0.56, 0.05], [0.16, 0.66, 0.18], C, "tissu", [0, 0, -s * (0.35 + 0.12 * r)], M, undefined, N); } bx(L, [0, 0.55, 0.235], [0.24, 0.1, 0.02], "#8A2A2A", "mat", undefined, M, undefined, N); }
/** Le paysage qui défile derrière les vitres du train. */
function paysage(L: ListeO, T: number, soir: number): void {
  const m = (x: number, l: number) => ((x % l) + l) % l - l / 2, v = 9, C = soir > 0.6 ? ["#5E7E9A", "#4E6E8A", "#6E8AA6"] : soir > 0.3 ? ["#C89A6A", "#B8885E", "#D8A878"] : ["#8AC46E", "#9AD07A", "#7AB45E"];
  for (let i = 0; i < 9; i++) sp(L, [-m(T * v * 0.22 + i * 7.3, 60), -2.4, -26 - 3 * (i % 3)], [13, 11 + 2 * (i % 3), 6], nuance(C[i % 3], 1.12), "sans");
  for (let i = 0; i < 12; i++) { const x = -m(T * v * 0.55 + i * 3.6, 42); sp(L, [x, 1.0 + 0.4 * (i % 3), -11 - (i % 2)], [2.0, 2.4, 2.0], C[i % 3], "sans"); bx(L, [x, -0.4, -11 - (i % 2)], [0.3, 2.4, 0.3], "#8A5A34", "sans", undefined, null, undefined, N); }
  bx(L, [0, -1.2, -9], [60, 0.6, 14], C[1], "sans", undefined, null, undefined, N); for (let i = 0; i < 5; i++) { const x = -m(T * v * 1.05 + i * 8.5, 42.5); bx(L, [x, 1.8, -4.6], [0.16, 6.4, 0.16], "#6A4A32", "sans", undefined, null, undefined, N); bx(L, [x, 4.0, -4.6], [1.4, 0.12, 0.12], "#6A4A32", "sans", undefined, null, undefined, N); }
  for (let i = 0; i < 6; i++) { const z = -m(T * v * 0.7 + i * 4.4, 26); if (z > -1.5 && z < 6) { sp(L, [6.5, 1.0, z], [2.2, 2.6, 2.2], C[i % 3], "sans"); } } bx(L, [8, -1.0, 1], [10, 0.6, 24], C[0], "sans", undefined, null, undefined, N);
}
/** Quai d'une gare qui passe derrière la vitre. */
function gare(L: ListeO, T: number, t0: number, n: number): void { const x = -(T - t0) * 9; if (Math.abs(x) > 14) return; bx(L, [x, 0.8, -3.4], [7, 0.5, 1.6], "#E0D6C4", "sans", undefined, null, undefined, N); bx(L, [x, 2.35, -3.8], [2.8, 0.8, 0.1], "#1F4E8C", "sans", undefined, null, undefined, N); bx(L, [x, 2.35, -3.74], [2.3, 0.16, 0.05], "#FFFFFF", "sans", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [x + s * 2.4, 2.2, -3.8], [0.18, 3.4, 0.18], ["#C8503E", "#2E8A7A"][n], "sans", undefined, null, undefined, N); }

// ------------------------------------------------------------------ Tout ce qui vit
const HALO_K = new Set(["petite", "reste0", "reste1", "reste2", "ville1", "ville3"]);
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), V = liste(), e = E(d), pl = T >= 200 ? "affiche" : H.seg(d, T), c = T >= 200 ? 200 : e.c(pl as never), u = T - c, A = acteurs(d, T), dehors = ["seuil", "facade", "perron", "rue", "rueFin", "jardin"].includes(ou);
  // la lumière de ceux qui sont restés : halo derrière eux, paillettes
  for (const a of A) if (HALO_K.has(a.id)) {
    const b = pt((a.sq as Sq).torse, [0, 0.62, 0]), dx = b[0] - cam.pos[0], dz = b[2] - cam.pos[2], n = Math.hypot(dx, dz) || 1, fort = ou === "chambreP" || ou === "chambreV" ? 1.5 : dehors ? 0.9 : 1.15;
    if (n > 1.8) halo(L, [b[0] + (dx / n) * 0.5, b[1], b[2] + (dz / n) * 0.5], cam.pos, 3.9 * a.ech, 0.34 * fort); paillettes(L, T, [a.p[0], a.p[1] + 0.05, a.p[2]], 0.62 * (a.ech / 0.58) ** 0.5, 1.9 * (a.ech / 0.58), 16, pl === "joue" ? 0.6 : 1.25);
  }
  if (ou === "seuil" || ou === "facade" || ou === "perron") { feuilles(V, T, { c: [0, 3.95, ou === "seuil" ? 2.2 : 3.2], s: [7, 2.8, 5] }, 18, ["#C2A4F0", "#A98AE0", "#E4D4FF"], 0.55); papillon(V, T, [2.6, 2.0, ou === "seuil" ? 4.4 : 2.3], 0); papillon(V, T, [-3.1, 1.4, 4.2], 3); }
  if (ou === "rue" || ou === "rueFin") { feuilles(V, T, { c: [0, 4.4, -4], s: [8, 3.4, 10] }, 18, ["#FFFFFF", "#F2A0B8", "#FFD98A"], 0.6); poussiere(L, T, { c: [0, 2, -3], s: [7, 4, 7] }, 24, "#FFF6E0", 1); }
  switch (pl) {
    case "sinon": case "reste": {
      if (pl === "sinon") { const k = borne((T - e.eclair) / 0.5); if (k > 0) { const f = A.find((a) => a.id === "facteur")!, b = pt((f.sq as Sq).torse, [0, 0.6, 0]), q: V3 = [mel(b[0], 2.9, k), mel(b[1], 1.0, k) + 1.3 * k * (1 - k), mel(b[2], -5.6, k)]; for (let i = 0; i < 14; i++) { const w = borne(k - i * 0.035), z: V3 = [mel(b[0], 2.9, w), mel(b[1], 1.0, w) + 1.3 * w * (1 - w), mel(b[2], -5.6, w)], s = 0.3 * (1 - i / 15); bx(L, z, [s, s, s], ["#FFD67A", "#FFF0C0", "#FFC24A"][i % 3], "lum", [T * 5 + i, i, 0], null, 1.3, N); } halo(L, q, cam.pos, 2.6, 0.75); eclats(V, T, e.eclair, b, { n: 26, v: 2.2, c: ["#FFD67A", "#FFF0C0"], k: "lum", e: 0.09, sol: 0 }); } }
      else { const f = A[0], q = pt(mainDe(f.sq as Sq, "g"), [0, -0.05, 0]); cerfVolant(L, [f.p[0] - 0.75 + 0.15 * Math.sin(T * 1.8), 3.5 + 0.15 * Math.sin(T * 2.6), f.p[2] - 0.6], q, T, 0.3, 1.15); }
      break; }
    case "seconde": {
      const g = reflet(d, T); if (g) { const b = pt((g.a.sq as Sq).torse, [0, 0.55, 0]); halo(L, [b[0], b[1], b[2] + 0.5], cam.pos, 3.2 * g.a.ech + 0.9, 0.85); dore(L, g.a, T, g.k); paillettes(L, T, [g.a.p[0], g.a.p[1], g.a.p[2]], 0.9 * g.a.ech, 2.4 * g.a.ech, 30, 1.7); for (let i = 1; i < 22; i++) { const v = reflet(d, T - i * 0.035); if (!v) break; const s = 0.13 * (1 - i / 22); bx(L, [v.a.p[0] + 0.3 * Math.sin(i * 2.4) * v.a.ech, v.a.p[1] + v.a.ech * (0.5 + 1.8 * alea(i)), v.a.p[2]], [s, s, s], ["#FFD67A", "#FFF0C0"][i % 2], "lum", [i, T * 4, 0], null, 1.3, N); } } break; }
    case "perron": case "ptite": case "dents": case "joue": break;
    case "oreillers": {
      const a0 = pt((A[1].sq as Sq).torse, [0, 1.9, 0.35]), a1: V3 = [OR_L[0] - 0.42, 1.55, OR_L[2] + 0.18], b0 = pt((A[0].sq as Sq).torse, [0, 1.95, 0.3]), b1: V3 = [OR_P[0] + 0.32, OR_P[1] + 1.0, OR_P[2] + 0.3];
      const vol = (t1: number, dt: number, p: V3, q: V3, col: string, prise: number): void => { if (T < prise) return; const k = borne((T - t1 + dt) / dt); if (T <= t1) { const x: V3 = [mel(p[0], q[0], k), mel(p[1], q[1], k) + 0.5 * k * (1 - k), mel(p[2], q[2], k)]; oreiller(L, tr(null, x, [0.4 + 3 * k, 0.4, 0.2 + 2 * k], 1), col); } else { const w = T - t1, y = Math.max(0.2, q[1] + 0.4 * w - 5 * w * w); oreiller(L, tr(null, [q[0] + 0.25 * Math.min(w, 0.55), y, q[2] + 0.75 * Math.min(w, 0.55)], [1.3, 0.4 + Math.min(w, 0.5), 0.2]), col); } };
      vol(e.coussin, 0.3, a0, a1, "#FFFFFF", c - 1); vol(e.coussin2, 0.3, b0, b1, "#FFD98A", e.coussin + 0.12); plumes(V, T, e.coussin, [a1[0], a1[1] - 0.45, a1[2] - 0.1], 26, 1); plumes(V, T, e.coussin2, [b1[0], b1[1] - 0.45, b1[2] - 0.1], 26, 200); plumes(V, T, c - 0.6, [-0.3, 1.8, -0.8], 26, 400); rai(L, [0.5, 4, -2.6], [0.1, 0, 1.0], 1.0, cam.pos, 0.18); break; }
    case "cabane": if (T > e.drap + 0.2) eclats(V, T, e.drap + 0.22, [0, 2.8, 1.0], { n: 50, v: 3.0, c: ARC, k: "papier", e: 0.13, sol: 0, dir: [0, 0.6, 0.25] }); papillon(V, T, [2.3, 2.4, 1.4], 2); break;
    case "crepes": {
      cy(L, [0.05, 0.03, 0.78], [0.86, 0.05, 0.86], "#FFFFFF", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) crepe(L, tr(null, [0.05 + 0.02 * Math.sin(i * 2), 0.08 + i * 0.05, 0.78 + 0.02 * Math.cos(i * 3)]), 0.7); for (const [x, z, r] of [[-0.45, 1.35, 0.6], [0.72, 1.5, 0.52], [1.62, 0.85, 0.56], [-1.55, 1.0, 0.5]] as const) crepe(L, tr(null, [x, 0.07, z], [0, x, 0]), r); cy(L, [0.55, 0.16, 1.0], [0.28, 0.32, 0.28], "#C8303A", "lisse", undefined, null, undefined, N); cy(L, [0.55, 0.34, 1.0], [0.3, 0.06, 0.3], "#FFF9EE", "lisse", undefined, null, undefined, N); cy(L, [-0.5, 0.14, 0.95], [0.5, 0.26, 0.5], "#2A8BE8", "lisse", undefined, null, undefined, N); cy(L, [-0.5, 0.25, 0.95], [0.42, 0.06, 0.42], "#FFF0C8", "lisse", undefined, null, undefined, N);
      const p0 = pt(tr(mainDe(A[1].sq as Sq, "d"), [0, 0, 0.08], [1.25, 0, 0]), [0, 0.06, 0.95]), p1 = pt((A[0].sq as Sq).tete, [0.02, 1.02, 0.02]), k = (T - e.crepe) / (e.retombe - e.crepe); if (k <= 0) crepe(L, tr(null, p0, [0.1, 0, 0]), 0.42); else if (k < 1) crepe(L, tr(null, [mel(p0[0], p1[0], k), mel(p0[1], p1[1], k) + 4 * 1.45 * k * (1 - k), mel(p0[2], p1[2], k)], [T * 11, T * 3, 0]), 0.66); if (T > e.retombe) eclats(V, T, e.retombe, p1, { n: 16, v: 1.2, c: ["#FFFFFF", "#FFE9B8"], k: "papier", e: 0.06, sol: 0 }); break; }
    case "dodo": {
      const C = ["#2A8BE8", "#FFC61E", "#E2352B", "#35A85A"]; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) bx(L, [-1.18 + i * 0.32, [0.72, 0.5, 0.18][j] + 0.03 * Math.sin(i * 1.7 + j) + 0.01 * Math.sin(T * 1.6 + i), [0.36, 0.74, 0.98][j]], [0.33, 0.07, [0.42, 0.5, 0.36][j]], C[(i + j) % 4], "laine", [[0.0, 0.62, 0.95][j], 0, 0.03 * Math.sin(i)], null, undefined, N); halo(L, [1.35, 0.42, 0.42], cam.pos, 2.0, 0.6); poussiere(L, T, { c: [0, 1.6, 1.0], s: [6, 3, 4] }, 40, "#FFF0A0", 1.6); for (let i = 0; i < 40; i++) { const s = 0.09 + 0.1 * alea(i * 3); bx(L, [-14 + 28 * alea(i), 7 + 13 * alea(i * 5), -20 - 6 * alea(i * 7)], [s, s, s], "#FFF6D8", "lum", undefined, null, 1.1 + 0.5 * Math.sin(T * 3 + i), N); } break; }
    case "soir": case "jsais": halo(L, [-2.92, 3.05, -1.9], cam.pos, 2.4, 0.4); poussiere(L, T, { c: [0, 1.8, 0], s: [5, 3, 3] }, 20, "#FFE0A0", 1.1); break;
    case "moi": case "la": {
      const g = pl === "la" ? 0 : 1 - k01(T, e.comprend, e.comprend + 0.55); // « c'est moi qui l'avais » : la chanson s'éteint, plus rien ne bouge
      if (g > 0.04) for (let i = 0; i < 9; i++) { const q = (T * 0.42 + i / 9) % 1, s = 0.62 * Math.sin(PI * borne(q * 1.1)) ** 0.7 * g; if (s > 0.05) note(L, [-1.35 + (0.9 + 0.5 * alea(i)) * Math.sin(i * 2.1 + T * 0.4) * (0.3 + q), 1.9 + 1.7 * q, -1.5 + 0.35 * Math.cos(i * 1.7)], s, 1, ARC[i % 7], 0.25 * Math.sin(T * 4 + i)); }
      break; }
    case "train": case "heures": case "main": case "rendre": {
      const n = pl === "rendre" && T > c + 0.95 ? "0" : T < e.gare1 ? "3" : T < e.gare2 ? "2" : "1", s = k01(T, e.c("train"), e.c("porte")); paysage(L, T, s); if (pl === "heures") { gare(L, T, e.gare1, 0); gare(L, T, e.gare2, 1); } if (pl === "main") gare(L, T, c + 1.1, 0);
      pq(L, [0.28, 3.62, -0.785], [1.8, 0.344], texHeures(n), { brut: 1.0 }); rai(L, [0.6, 3, ZW], [-0.4, 0.2, 1.2], 0.8, cam.pos, 0.12 + 0.08 * Math.sin(T * 5)); break; }
    case "partir": case "droit": case "file": case "devant": {
      feuilles(V, T, { c: [0.3, 3.7, -2], s: [5, 2.2, 12] }, 20, ["#FFD98A", "#F2A0B8", "#FFFFFF"], 0.6); vapeur(L, [-2.1, 0.1, -7.6], T, cam.pos, { n: 5, h: 1.5, r: 0.9, force: 0.35 }); vapeur(L, [-2.5, 0.05, -2.6], T + 0.4, cam.pos, { n: 5, h: 0.9, r: 0.6, force: 0.2 });
      if (pl === "partir" && T > e.donne - 0.3) { const s = T < e.prend ? A[0] : A[1], M = tr(mainDe(s.sq as Sq, T < e.prend ? "d" : "g"), [0, 0.0, 0.12], [0, 0, 0]), q = pt(M, [0, 0, 0.1]); bouton(L, tr(null, q, [-0.1, 0.02, 0.2 * Math.sin(T * 3)]), [0, 0.04, 0.12], 0.36); halo(L, [q[0], q[1], q[2] - 0.04], cam.pos, 1.0, 0.4); } break; }
    case "abonne": eclats(V, T, c + 0.25, [0, 3.6, -2.4], { n: 70, v: 3.4, c: ARC, k: "papier", e: 0.13, sol: 0, dir: [0, 0.5, 0.2] }); cerfVolant(L, [2.3, 4.5 + 0.2 * Math.sin(T * 2), -6.2], [2.9, 1.2, -5.0], T, -0.2, 1.3); break;
    case "question": {
      if (T >= e.bouton) { const q: V3 = [FIN_B[0], HP + 0.19, FIN_B[2] + 0.12], M = tr(null, q, [-0.34 + 0.4 * Math.exp(-(T - e.bouton) / 0.12) * Math.cos((T - e.bouton) * 22), 0.12, 0]); bouton(L, M, [0, 0, 0], 0.4); const g = fen(T, e.final, e.final + 0.25, d.fin - 0.2, d.fin + 0.5), r = 0.35 + 0.65 * g; halo(L, [q[0], q[1], q[2] - 0.12], cam.pos, 1.3 + 1.2 * g, 0.5 * r); paillettes(L, T, [q[0], q[1] - 0.15, q[2]], 0.3 + 0.25 * g, 0.9 + 0.7 * g, 14, 0.8 + 0.7 * g); } break; }
    default: break;
  }
  if (ou.startsWith("chambre")) chambre(L, d, T, cam, pl, c, u, A);
  if (ou === "immeuble") fete(L, V, d, T, cam);
  sansCacher(L, V, cam, A);
  return L;
}
function papillon(L: ListeO, T: number, p: V3, g: number): void { const M = tr(null, [p[0] + 0.9 * Math.sin(T * 0.9 + g), p[1] + 0.35 * Math.sin(T * 2.3 + g), p[2] + 0.4 * Math.cos(T * 1.1 + g)], [0, T * 0.8 + g, 0]), w = 0.9 * Math.sin(T * 17 + g); for (const s of [-1, 1]) bx(L, [s * 0.1 * Math.cos(w), 0.1 * Math.abs(Math.sin(w)), 0], [0.2, 0.02, 0.22], g ? "#F2A0B8" : "#FFD98A", "tissu", [0, 0, s * w], M, undefined, N); }

const MURS: Array<[V3, number, number, number]> = [[[-1.9, 2.75, -2.84], 0, 0.05, 0], [[-1.15, 1.9, -2.84], 0, -0.06, 1], [[-2.2, 1.85, -2.84], 0, 0.08, 2], [[-1.2, 3.05, -2.84], 0, 0.04, 4], [[1.95, 3.1, -2.84], 0, -0.07, 3], [[2.35, 2.2, -2.84], 0, 0.06, 5], [[-0.75, 3.95, -2.84], 0, -0.04, 7], [[1.0, 3.95, -2.84], 0, 0.05, 6], [[2.88, 2.9, -1.5], -PI / 2, 0.06, 1], [[2.88, 2.3, -0.5], -PI / 2, -0.06, 0], [[-2.88, 2.4, 0.7], PI / 2, 0.05, 5], [[-2.88, 3.6, -0.6], PI / 2, -0.05, 3], [[2.2, 1.5, -2.84], 0, -0.05, 2]];
function chambre(L: ListeO, d: Donnees, T: number, cam: Cam, pl: string, c: number, u: number, A: ActeurM[]): void {
  const e = E(d), R = rayonOnde(d, T), vif = k01(R, 2.6, 3.4), nuit = pl === "grande" || pl === "envie" ? 1 : 0;
  // dehors, la fenêtre et ses rideaux ; elle s'ouvre d'un coup quand l'onde l'atteint
  bx(L, [FEN[0], FEN[1], -3.75], [4.2, 3.6, 0.1], nuit ? "#5A72C0" : vif > 0.5 ? "#8AD8FF" : "#BFD4F2", "lum", undefined, null, nuit ? 0.55 : mel(0.8, 1.0, vif), N); for (let i = 0; i < 6; i++) { const h = 0.9 + 0.8 * alea(i * 3); bx(L, [FEN[0] - 1.7 + i * 0.68, FEN[1] - 1.5 + h / 2, -3.62], [0.62, h, 0.12], vif > 0.5 ? ["#FFB86A", "#F78A6A", "#FFD27A"][i % 3] : ["#8296C0", "#92A4CA", "#7488B4"][i % 3], "sans", undefined, null, undefined, N); }
  const o = vif * (1 + 0.1 * Math.sin(T * 5)); for (const s of [-1, 1]) { const M = tr(null, [FEN[0] + (s * FL) / 2, FEN[1], FEN[2] + 0.1], [0, s * 1.75 * o, 0]); for (const y of [-FH / 2 + 0.05, 0.1, FH / 2 - 0.05]) bx(L, [(-s * FL) / 4, y, 0], [FL / 2 - 0.05, 0.09, 0.07], "#FFFDF6", "bois", undefined, M, undefined, N); for (const x of [0.04, FL / 2 - 0.04]) bx(L, [-s * x, 0, 0], [0.09, FH - 0.06, 0.07], "#FFFDF6", "bois", undefined, M, undefined, N); }
  tube(L, [FEN[0] - 1.35, FEN[1] + 1.18, -2.72], [FEN[0] + 1.35, FEN[1] + 1.18, -2.72], 0.07, "#C8CCD4", "metal"); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const w = vif * (0.16 + 0.16 * j) * (0.7 + 0.3 * Math.sin(T * 7 + j * 0.9 + i)); bx(L, [FEN[0] + s * (1.18 - i * 0.13) + s * 0.2 * w, FEN[1] + 0.86 - j * 0.6, -2.68 + 0.05 * (i % 2) + 1.2 * w], [0.15, 0.62, 0.06], vif > 0.5 ? (i % 2 ? "#FF7A5E" : "#FF9A6A") : i % 2 ? "#B4C6E2" : "#C6D4EC", "tissu", [-0.55 * w, 0, 0], null, undefined, N); }
  // les dessins reviennent sur les murs, un à un
  if (R > 0) MURS.forEach(([p, ry, rz, k], i) => { const g = R - d3(p, COEUR); if (g < 0.02) return; const s = g > 1 ? 1 : lisse(borne(g * 2.2)) * (1 + 0.35 * Math.sin(PI * borne(g * 1.6)) * (1 - borne(g))), M = tr(null, p, [0, ry, rz + 0.03 * Math.sin(T * 6 + i) * vif], s); bx(L, [0, 0, 0], [0.76, 0.62, 0.02], "#FFFFFF", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.018], [0.7, 0.567], texDessin(k % NB_DESSINS), { M, rug: 0.9 }); });
  if (pl === "rigolait") { const B: V3 = loc(Z_LIT, 0.08, [-0.02, 0.56, 0.72]), k = T < e.diable ? 0 : 1 + 0.35 * Math.exp(-(T - e.diable) / 0.22) * Math.cos((T - e.diable) * 17), w = 0.16 * Math.sin(T * 11) * Math.exp(-Math.max(0, T - e.diable) / 0.9), M = rep(B, 0.08); bx(L, [0, 0.2, 0], [0.52, 0.4, 0.46], "#C8405A", "bois", undefined, M, undefined, N); pq(L, [0, 0.2, 0.236], [0.3, 0.3], texDessin(5), { M }); bx(L, [0, 0.42 + 0.16 * Math.min(1, k), -0.25], [0.52, 0.05, 0.4], "#FFC61E", "bois", [k > 0 ? -1.35 : 0, 0, 0], M, undefined, N); if (k > 0) { for (let i = 0; i < 5; i++) cy(L, [w * (i / 5), 0.42 + i * 0.05 * k, 0], [0.26, 0.035, 0.26], i % 2 ? "#FFC61E" : "#2A8BE8", "metal", undefined, M, undefined, N); const y = 0.44 + 0.24 * k; sp(L, [w, y + 0.12, 0], [0.32, 0.32, 0.3], "#F7D2A8", "lisse", undefined, M); sp(L, [w, y + 0.11, 0.16], [0.1, 0.1, 0.1], ROUGE, "lisse", undefined, M); for (const s of [-1, 1]) { sp(L, [w + s * 0.18, y + 0.16, -0.02], [0.17, 0.17, 0.17], "#35A85A", "laine", undefined, M); sp(L, [w + s * 0.07, y + 0.18, 0.14], [0.05, 0.07, 0.04], "#2A1E22", "lisse", undefined, M); } } }
  if (pl === "dessinait") { carnet(L, tr(null, [0.02, 0.09, Z_DES[2] + 1.12], [0.06, 0.04, 0]), -1, 1.1); const C = ARC; for (let i = 0; i < 6; i++) crayon(L, tr(null, [-1.15 + 0.13 * i, 0.08, Z_DES[2] + 0.95 + 0.06 * (i % 3)], [PI / 2, 0.25 * Math.sin(i * 4), 0]), C[i], 0.5); if (T >= e.crayon + 0.3) { const w = T - e.crayon - 0.3; crayon(L, tr(null, [-0.15 + Math.min(1.2, 1.5 * w), Math.max(0.12, 0.5 - 7 * w * w), Z_DES[2] + 0.95 + 0.6 * Math.min(0.8, w)], [PI / 2, 0.5, T * 9]), "#5A78B8", 0.5); } }
  if (pl === "chanson" || pl === "oubliee") { const b: V3 = [Z_CHA[0], 1.72, Z_CHA[2] + 0.55]; [0, 0.32, 0.62].forEach((dt, i) => { const w = T - e.chante - dt; if (w < 0) return; const k = borne(w / 0.85), x = b[0] + [0.62, -0.62, 0.7][i] + [0.35, -0.3, 0.55][i] * lisse(borne(k * 1.2)), y = Math.max(0.16, b[1] + 0.32 * Math.sin(PI * borne(w / 0.36)) - 7 * Math.max(0, w - 0.24) ** 2); note(L, [x, y, b[2] + [0.35, 0.3, 0.05][i] * k], 0.68 * borne(w / 0.12), w < 0.14 && pl === "chanson" ? 1 : 0, ARC[i * 2], y < 0.2 ? 1.35 : 0.3 * Math.sin(T * 5 + i)); }); }
  if (pl === "porte") { const p = loc(Z_CH, -1.12, [0, 1.42, 0.6]), w = T - e.livre; if (w >= 0) { const y = Math.max(0.09, p[1] - 7 * w * w), s = y <= 0.1; if (s) carnet(L, tr(null, [p[0], 0.06, p[2]], [0, 0.5, 0]), -1, 0.62); else livre(L, tr(null, [p[0], y, p[2]], [-0.5 - 4 * w, -1.12, 1.5 * w]), "#6A7AA8", [0.5, 0.62, 0.12]); } rai(L, [-3.0, 2.8, -2.2], [-0.6, 0.2, -1.9], 0.8, cam.pos, 0.22 * k01(T, e.ouvre, e.ouvre + 0.4)); }
  // l'étreinte, puis la gerbe : la petite redevient des couleurs
  if (pl === "saute" || pl === "une") { const h = k01(T, e.choc - 0.05, e.choc + 0.3), dx = COEUR[0] - cam.pos[0], dz = COEUR[2] - cam.pos[2], n = Math.hypot(dx, dz); halo(L, [COEUR[0] + (dx / n) * 0.8, COEUR[1] + 0.1, COEUR[2] + (dz / n) * 0.8], cam.pos, 2.4 + 2.2 * h, 0.42 * h * (1 - 0.8 * k01(T, e.onde + 0.2, e.onde + 0.8))); if (h > 0.1) paillettes(L, T, [COEUR[0], 0.3, COEUR[2]], 1.0, 2.6, 36, 1.7 * h, ["#FFE08A", ROUGE, "#FFF6D0"]); }
  if (T > e.onde && T < e.onde + 4) {
    const w = T - e.onde, V = liste(); eclats(V, T, e.onde, [COEUR[0] - 0.1, 1.2, COEUR[2] - 0.6], { n: 80, v: 4.2, c: [...ARC, ROUGE, JAUNE], k: "papier", e: 0.12, sol: 0.03, dir: [0, 0.6, -0.06] });
    // l'anneau de couleurs qui avance sur les murs, le sol, le plafond
    if (R < 5.2) for (let i = 0; i < 150; i++) { const a = i * 2.39996, b = Math.acos(1 - (2 * (i + 0.5)) / 150), r = R * (0.94 + 0.1 * alea(i)), p: V3 = [COEUR[0] + r * Math.sin(b) * Math.cos(a), COEUR[1] + r * Math.cos(b), COEUR[2] + r * Math.sin(b) * Math.sin(a)]; const x = borne(p[0], -2.86, 2.86), y = borne(p[1], 0.05, 4.4), z = Math.max(p[2], -2.8); if (z > 2.4 || (p[2] > COEUR[2] - 0.2 && Math.abs(p[0] - COEUR[0]) < 1.5 && p[1] > 0.7)) continue; const s = (0.14 + 0.16 * alea(i * 3)) * borne(w * 6); bx(L, [x, y, z], [s, s, s], ARC[i % 7], "lum", [T * 3 + i, i, T * 2], null, 0.9, N); }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 1 - Math.exp(-w * 2.6), r = (0.5 + 1.9 * alea(i * 3)) * q, y = 1.2 + 1.9 * q * alea(i * 5) + 0.12 * Math.sin(T * 2 + i) - 0.12 * w; bx(V, [COEUR[0] + Math.sin(a) * r, Math.max(0.05, y), COEUR[2] + Math.cos(a) * r * 0.7 - 0.2], [0.13, 0.13, 0.02], ARC[i % 7], "papier", [T * 2 + i, T * 3, i], null, undefined, N); }
    sansCacher(L, V, cam, A);
  }
  if (vif > 0.3) rai(L, [FEN[0], 3.8, -2.7], [0.2, 0, 0.8], 1.3, cam.pos, 0.28 * vif);
  if (!nuit) poussiere(L, T, { c: [0, 1.8, 0], s: [5, 3.4, 3.4] }, 22, vif > 0.5 ? "#FFE8A8" : "#E8F0FF", 1); void c; void u;
}
/** L'immeuble s'éclaire étage après étage, chacun à sa fenêtre. */
function fete(L: ListeO, V: ListeO, d: Donnees, T: number, cam: Cam): void {
  for (let e = 0; e < NET; e++) { const k = k01(T, allume(d, e), allume(d, e) + 0.12); for (const x of XF) { if (e === 2 && x === 0) { bx(L, [0, 2 * ETH + 1.1, -0.35], [3.2, 2.3, 0.1], "#FFD68A", "lum", undefined, null, 0.85, N); continue; } const y = e * ETH + 1.45; bx(L, [x, y, -0.16], [1.45, 1.46, 0.1], k > 0.5 ? "#FFD68A" : "#7E93BE", k > 0.5 ? "lum" : "lisse", undefined, null, 0.95, N); for (const s of [-0.7, 0.7]) bx(L, [x + s, y, 0.2], [0.1, 1.5, 0.12], "#FFFDF6", "bois", undefined, null, undefined, N); for (const s of [-0.72, 0.72]) bx(L, [x, y + s, 0.2], [1.5, 0.1, 0.12], "#FFFDF6", "bois", undefined, null, undefined, N); if (k > 0.05) voisin(L, [x, y - 0.6 - 0.5 * (1 - k), 0.06], T, e * 3 + Math.round(x) + 9, 0.95); } if (k > 0 && k < 1) halo(L, [0, e * ETH + 1.4, 1.0], cam.pos, 6, 0.4 * Math.sin(PI * k)); }
  eclats(V, T, E(d).etages + 0.1, [0, BALCON + 3.7, 0.9], { n: 90, v: 4.6, c: ARC, k: "papier", e: 0.2, sol: 0, dir: [0, 0.7, 0.3], temps: 0.8 }); void cam;
}
export { LT, AV, BLEU, CR_L, CR_P, EL, HM, TOURNE, alea, coup, fen, t };
