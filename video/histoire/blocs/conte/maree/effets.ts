/** « La mer a sonné » — tout ce qui bouge sans être solide : le poisson, la cloche, les gouttes, le sable, le canapé qui dérive, le fauteuil sur l'eau, les gâteaux, le voile du n°26. PUR. */
import { bx, cable, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { ASSISE, canape, devant, eclats, gouttes, nuance, porte, poussiere, repere, vapeur } from "../atelier/decors";
import { pt, tr, type M4 } from "../fleurs/poses";
import { PM, FIN_M, bouteille, canapeA, loc } from "./acteurs";
import { CLOCHE, E, EL6, H, PI, PX, PY, YMER, ZMUR, alea, borne, cloche, fen, k01, lisse, mel, ouverture, solVille, trajetMamie, type Donnees, type V3 } from "./histoire";
import { SEAU, bouteilleA, coquilleA, gateauA, merA, poissonA, ressort, type Poisson } from "./jeu";
import { JETEE, YEAU, algue, boule, coquillage, flaque } from "./lieux";
import { poissonsDesMurs } from "./flots";
import { dedans, versMonde, yeuxDe, type Corps } from "./mer";
import { texEnseigne, texNumero, texRegle } from "./toile";

const N = false as const;
export type Cam = { pos: V3; look: V3; fov: number };
const bille = (L: ListeO, p: V3, s: V3, c: string, k: Fam, M: M4, r?: V3): void => { const n = L.s.length; sp(L, p, s, c, k, r, M); for (let i = n; i < L.s.length; i++) L.s[i] = { ...L.s[i], nom: false }; };
/** Le poisson : tout rond, orange, ventre crème, grandes nageoires, un gros œil qui dit tout. Museau vers +z local. */
export function poisson(L: ListeO, q: Poisson, T: number, simple = false, coul = "#FF8A1E"): void {
  const M = tr(null, q.p, [0, q.ry, q.rz], q.e, "YXZ"), nage = Math.sin(T * 9 + q.p[0]), c2 = nuance(coul, 0.82), c3 = "#FFD08A";
  bille(L, [0, 0, 0], [0.3, 0.44, 0.62], coul, "lisse", M); bille(L, [0, -0.07, 0.03], [0.275, 0.33, 0.55], c3, "lisse", M); bille(L, [0, 0.0, 0.29], [0.15, 0.16, 0.12], c2, "lisse", M);
  const Q = tr(M, [0, 0.01, -0.28], [0, 0.55 * nage, 0]); for (const s of [-1, 1]) bx(L, [0, s * 0.13, -0.17], [0.035, 0.3, 0.25], coul, "lisse", [s * 0.75, 0, 0], Q, undefined, N);
  bx(L, [0, 0.25, -0.03], [0.035, 0.2, 0.32], c2, "lisse", [-0.35, 0, 0], M, undefined, N); if (simple) { for (const s of [-1, 1]) { bille(L, [s * 0.125, 0.07, 0.18], [0.09, 0.13, 0.13], "#FFFFFF", "lisse", M); bille(L, [s * 0.158, 0.07, 0.2], [0.045, 0.08, 0.08], "#140A04", "lisse", M); } return; }
  for (const s of [-1, 1]) {
    bx(L, [s * 0.19, -0.05, 0.02], [0.03, 0.17, 0.22], c2, "lisse", [0.3 + 0.35 * nage, 0, s * (0.75 + 0.3 * nage)], M, undefined, N);
    const o = q.humeur === "ouf" ? 1.22 : q.humeur === "gene" ? 0.95 : 1.05, W = tr(M, [s * 0.115, 0.075, 0.17], [0, s * 0.62, 0], o); bille(L, [0, 0, 0], [0.19, 0.21, 0.13], "#FFFFFF", "lisse", W);
    bille(L, [s * -0.0 + q.reg[0] * 0.045 * s, q.reg[1] * 0.045, 0.048], [0.115, 0.13, 0.05], "#180C06", "lisse", W); bille(L, [0.025 + q.reg[0] * 0.045 * s, 0.032 + q.reg[1] * 0.045, 0.072], [0.036, 0.036, 0.016], "#FFFFFF", "lisse", W);
    if (q.humeur === "joie") bx(L, [0, -0.085, 0.045], [0.21, 0.09, 0.1], c3, "lisse", [0, 0, 0], W, undefined, N); if (q.humeur === "gene") bx(L, [0, 0.085, 0.04], [0.21, 0.075, 0.12], coul, "lisse", [0, 0, s * -0.25], W, undefined, N); if (q.humeur === "ouf") bx(L, [0, 0.15, 0.03], [0.15, 0.03, 0.05], c2, "lisse", [0, 0, s * -0.3], W, undefined, N);
  }
  if (q.bouche > 0.05) bille(L, [0, -0.055, 0.325], [0.1, 0.11 * q.bouche + 0.02, 0.07], "#6A1E14", "lisse", M); else bx(L, [0, -0.06, 0.335], [0.11, 0.022, 0.03], "#8A3A14", "lisse", undefined, M, undefined, N);
  for (let i = 0; i < 4; i++) { const u = (T * 0.8 + i / 4) % 1; bille(L, [0.05 * Math.sin(i * 3 + T * 3), 0.05 + u * 0.75, 0.36], [0.05 * (0.5 + u), 0.05 * (0.5 + u), 0.05 * (0.5 + u)], "#DDF8FF", "verre", M); }
}
/** Goutte qui tombe : enfle au bout, se détache, s'écrase au sol en couronne. */
function ploc(L: ListeO, T: number, t0: number, p: V3, sol: number, e = 0.13): void {
  const g = T - (t0 - 0.62); if (g < 0) return; const tc = Math.sqrt((2 * (p[1] - sol)) / 13), d = t0 - tc;
  if (T < d) { const k = lisse((T - (t0 - 0.62)) / Math.max(0.05, d - t0 + 0.62)); boule(L, [p[0], p[1] - 0.06 * k, p[2]], [e * k, e * 1.5 * k, e * k], "#8FE4E8", "lisse"); return; }
  if (T < t0) { const u = T - d; boule(L, [p[0], p[1] - 6.5 * u * u - 0.06, p[2]], [e * 0.85, e * 1.7, e * 0.85], "#A8EEF0", "lisse"); return; }
  const u = (T - t0) / 0.5; if (u > 1) return; for (let i = 0; i < 9; i++) { const a = i * 0.7; boule(L, [p[0] + Math.sin(a) * 0.42 * u, sol + 0.05 + 1.5 * u * (1 - u) * 0.5, p[2] + Math.cos(a) * 0.42 * u], 0.075 * (1 - u * 0.6), "#CFF6F4", "lisse"); }
  for (let i = 0; i < 14; i++) { const a = i * 0.449; bx(L, [p[0] + Math.sin(a) * 0.62 * u, sol + 0.018, p[2] + Math.cos(a) * 0.62 * u], [0.24 * u, 0.012, 0.03], "#D8F6F6", "sans", [0, a, 0], null, undefined, N); }
}
/** Filet d'eau et gouttelettes au pied et à la frange de la mer. */
function ruissellement(L: ListeO, T: number, C: Corps, n = 14, sol = C.p[1]): void {
  for (let i = 0; i < n; i++) { const v = 1.1 + 0.5 * alea(i), u = (T * v + alea(i * 7)) % 1, x = (alea(i * 3 + Math.floor(T * v + alea(i * 7)) * 5) - 0.5) * 1.9, q = versMonde(C, T, x * C.l * 0.8, 0.985, 0.0), y = q[1] - 4.2 * u * u; if (y < sol + 0.04) continue; boule(L, [q[0], y, q[2]], [0.05, 0.11, 0.05], "#BFF0EE", "lisse"); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2 * Math.sin(T + i), r = 1 + 0.08 * Math.sin(T * 2 + i * 2); boule(L, [C.p[0] + Math.sin(a) * C.l * 1.28 * r, sol + 0.05, C.p[2] + Math.cos(a) * (C.ep ?? 0.5) * 1.95 * r], [0.24, 0.12, 0.2], "#E2F2F2", "sans"); }
}
/** Fauteuil à franges, valise ficelée, boîte à gâteaux. */
function fauteuil(L: ListeO, M: M4, h: number): void {
  const c = "#D8703A", B = (p: V3, s: V3, k = c, r?: V3) => bx(L, p, s, k, "tissu", r, M, undefined, N); B([0, h / 2 - 0.02, 0], [1.5, h - 0.06, 1.24], nuance(c, 0.85)); B([0, h - 0.05, 0.05], [1.12, 0.18, 1.12]); B([0, h + 0.62, -0.64], [1.5, 1.75, 0.3], c, [-0.1, 0, 0]); B([0, h + 1.5, -0.7], [1.2, 0.26, 0.34], nuance(c, 1.1), [-0.1, 0, 0]); for (const s of [-1, 1]) { B([s * 0.78, h + 0.16, 0.0], [0.3, h + 0.5, 1.26], nuance(c, 0.95)); B([s * 0.78, h + 0.44, 0.06], [0.36, 0.2, 1.3], nuance(c, 1.12)); }
  for (let i = 0; i < 17; i++) { bx(L, [-0.8 + i * 0.1, 0.06, 0.66], [0.05, 0.26, 0.03], i % 2 ? "#F2D27A" : "#E8B84A", "laine", undefined, M, undefined, N); if (i < 13) for (const s of [-1, 1]) bx(L, [s * 0.95, 0.06, -0.6 + i * 0.1], [0.03, 0.26, 0.05], "#F2D27A", "laine", undefined, M, undefined, N); } for (let i = 0; i < 6; i++) boule(L, [-0.4 + (i % 3) * 0.4, h + 0.65 + 0.42 * Math.floor(i / 3), -0.47 - 0.04 * Math.floor(i / 3)], [0.09, 0.09, 0.05], "#F2D27A", "lisse", M);
}
export function valise(L: ListeO, M: M4): void {
  bx(L, [0, 0.42, 0], [1.02, 0.76, 0.36], "#8A4A2C", "cuir", undefined, M, undefined, N); for (const x of [-0.46, 0.46]) for (const y of [0.09, 0.75]) bx(L, [x, y, 0], [0.16, 0.14, 0.39], "#D8A24A", "metal", undefined, M, undefined, N); bx(L, [0, 0.86, 0], [0.34, 0.07, 0.09], "#5A2E1C", "cuir", undefined, M, undefined, N); for (const x of [-0.26, 0.26]) bx(L, [x, 0.42, 0], [0.05, 0.79, 0.39], "#F2E2B8", "laine", undefined, M, undefined, N); bx(L, [0, 0.44, 0], [1.05, 0.05, 0.39], "#F2E2B8", "laine", undefined, M, undefined, N); for (const [x, y, c] of [[-0.02, 0.6, "#2F9AA8"], [0.08, 0.24, "#F2B83A"]] as Array<[number, number, string]>) bx(L, [x, y, 0.186], [0.26, 0.18, 0.01], c, "papier", [0, 0, 0.12], M, undefined, N);
}
function crabe(L: ListeO, M: M4, T: number): void {
  const c = "#E8402A", w = Math.sin(T * 8); boule(L, [0, 0.14, 0], [0.42, 0.24, 0.32], c, "lisse", M); for (const s of [-1, 1]) { boule(L, [s * 0.09, 0.32, 0.1], 0.1, "#FFFFFF", "lisse", M); boule(L, [s * 0.09, 0.33, 0.145], 0.052, "#1A0A06", "lisse", M); tube(L, pt(M, [s * 0.09, 0.2, 0.08]), pt(M, [s * 0.09, 0.3, 0.09]), 0.035, c); for (let i = 0; i < 3; i++) bx(L, [s * 0.25, 0.08, -0.09 + i * 0.09], [0.18, 0.04, 0.04], nuance(c, 0.85), "lisse", [0, 0, s * (-0.5 - 0.1 * w * (i % 2 ? 1 : -1))], M, undefined, N); const y = 0.3 + (s > 0 ? 0.08 * w : -0.04 * w); boule(L, [s * 0.31, y, 0.1], [0.17, 0.21, 0.13], c, "lisse", M); bx(L, [s * 0.31, y + 0.1, 0.12], [0.035, 0.12, 0.14], "#FFE0C8", "lisse", undefined, M, undefined, N); }
}
function boite(L: ListeO, M: M4, ouvert: number): void {
  bx(L, [0, 0.15, 0], [0.86, 0.3, 0.62], "#F2D8E0", "papier", undefined, M, undefined, N); bx(L, [0, 0.32, -0.31 - 0.22 * ouvert], [0.9, 0.05, 0.66], "#E88AA8", "papier", [-1.35 * ouvert, 0, 0], tr(M, [0, 0.1 * ouvert, 0]), undefined, N); if (ouvert < 0.2) { bx(L, [0, 0.36, 0], [0.92, 0.03, 0.09], "#D8303A", "tissu", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.12, 0.42, 0], [0.24, 0.12, 0.05], "#D8303A", "tissu", [0, 0, s * 0.5], M, undefined, N); return; }
  for (let i = 0; i < 6; i++) gateau(L, tr(M, [-0.27 + (i % 3) * 0.27, 0.25, -0.13 + Math.floor(i / 3) * 0.27], undefined, 0.8), i);
}
function gateau(L: ListeO, M: M4, i = 0): void { cy(L, [0, 0.05, 0], [0.26, 0.14, 0.26], "#D8963E", "beton", undefined, M, undefined, N); boule(L, [0, 0.15, 0], [0.27, 0.16, 0.27], ["#FFF0D8", "#F2A0B4", "#8A4A2C"][i % 3], "lisse", M); boule(L, [0, 0.25, 0], 0.1, "#D8182E", "lisse", M); }

/** Porte de la maison (solide). */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(); if (ou === "ville") { const pl = H.seg(d, T), a = pl === "sonne" ? mel(0.35, 1.72, ressort(T, -0.08, 0.5, 0.1)) : 1.72; porte(L, [-PX + 0.02, 0, -0.14], 0, a, { l: 2 * PX - 0.06, h: PY - 0.06, c: "#C8382E" }); } return L;
}
/** Tout le reste. */
export function vie(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, C = merA(d, T)[0] as Corps | undefined, f = poissonA(d, T);
  if (f) poisson(L, f, T);
  if (ou === "ville") {
    // cloche de bord et sa corde
    const a = cloche(d, T), K = tr(null, [CLOCHE[0], CLOCHE[1] + 0.36, CLOCHE[2]], [a * 0.35, 0, a]); cy(L, [0, -0.06, 0], [0.16, 0.12, 0.16], "#8A6A2A", "metal", undefined, K, undefined, N); cy(L, [0, -0.2, 0], [0.36, 0.2, 0.36], "#E8B43A", "metal", undefined, K, undefined, N); cy(L, [0, -0.35, 0], [0.46, 0.14, 0.46], "#F2C24A", "metal", undefined, K, undefined, N); cy(L, [0, -0.43, 0], [0.56, 0.06, 0.56], "#D89E2E", "metal", undefined, K, undefined, N); const b = pt(K, [0.25 * a, -0.52, 0]); boule(L, b, 0.14, "#6A4A1E", "metal");
    if (["sonne", "doigt"].includes(pl)) for (const t0 of [0, e.ding2]) { const v = (T - t0) / 0.5; if (v >= 0 && v < 1) for (let i = 0; i < 8; i++) { const g = i * 0.785 + 0.2; bx(L, [CLOCHE[0] + Math.cos(g) * (0.42 + 0.35 * v), CLOCHE[1] + 0.02 + Math.sin(g) * (0.42 + 0.35 * v), CLOCHE[2] - 0.1], [0.2 * (1 - v), 0.05, 0.03], "#FFE27A", "lum", [0, 0, g], null, 1.3, N); } }
    if (C && !["poussee"].includes(pl)) ruissellement(L, T, C, ["jure"].includes(pl) ? 6 : 14);
    if (!["poussee", "jure", "derriere", "fauteuil", "remonte"].includes(pl)) { for (let i = 0; i < 5; i++) flaque(L, [(i % 2 ? 1 : -1) * (0.7 + 0.6 * alea(i)), 0.02, 1.9 + 0.35 * i], 0.34 + 0.2 * alea(i * 3), i * 2); algue(L, [1.55, 0.02, 1.7], 6, 2, 0.42); algue(L, [-1.7, 0.02, 2.4], 5, 7, 0.36); }
    // mouettes
    for (let i = 0; i < 4; i++) { const g = T * 0.5 + i * 1.6, q: V3 = [Math.sin(g) * (7 + i * 2), 9 + i * 1.1 + Math.sin(T * 0.9 + i), 26 + 6 * Math.cos(g) + i * 3], w = 0.5 * Math.sin(T * 6 + i * 2); boule(L, q, [0.24, 0.2, 0.62], "#F4F6F6", "mat"); for (const s of [-1, 1]) bx(L, [q[0] + s * 0.46, q[1] + 0.12 + 0.2 * w, q[2]], [0.9, 0.05, 0.28], "#DDE4E8", "mat", [0, 0, s * (0.2 + w)], null, undefined, N); }
  }
  switch (pl) {
    case "doigt": case "sonne": gouttes(L, T, pl === "sonne" ? 0.02 : e.ding2, [-0.95, 3.1, 0.62], { n: 16, v: 2.2, dir: [0, 0.6, -0.4], e: 0.1, sol: 0, c: "#BDF0F0", duree: 0.1, g: pl === "sonne" ? 0 : 40 }); break;
    case "voulait": for (let i = 0; i < 3; i++) { const w = 0.5 + 0.5 * Math.sin(T * 6 + i); void w; } break;
    case "regle": case "caillou": {
      if (pl === "caillou") { gouttes(L, T, e.tape, [1.42, 1.7, 1.2], { n: 12, v: 1.6, dir: [0, 0.8, -0.3], e: 0.08, sol: 0, c: "#BDF0F0", g: 9 }); gouttes(L, T, e.merci, [0.85, 3.4, 2.2], { n: 26, v: 2.4, dir: [0, 0.8, -0.5], e: 0.1, sol: 0, c: "#EAF8F8", g: 90 }); if (C) ruissellement(L, T, C, 10, -0.2); }
      const s = Math.sin(T * 7); boule(L, [3.4, 0.24 + 0.02 * s, 1.6], [0.26, 0.3, 0.44], "#F4F6F6", "mat"); boule(L, [3.34, 0.5, 1.42], 0.2, "#F4F6F6", "mat"); bx(L, [3.3, 0.48, 1.28], [0.06, 0.06, 0.16], "#F2A83A", "mat", undefined, null, undefined, N);
      for (let i = 0; i < 3; i++) { const g = T * 0.6 + i * 2.1, q: V3 = [Math.sin(g) * 6 - 2, 6 + i + Math.sin(T + i), 14 + 5 * Math.cos(g)], w = 0.5 * Math.sin(T * 6 + i * 2); boule(L, q, [0.24, 0.2, 0.62], "#F4F6F6", "mat"); for (const k of [-1, 1]) bx(L, [q[0] + k * 0.46, q[1] + 0.12 + 0.2 * w, q[2]], [0.9, 0.05, 0.28], "#DDE4E8", "mat", [0, 0, k * (0.2 + w)], null, undefined, N); }
      voilier(L, [-9, -0.45, 46], T); voilier(L, [13, -0.45, 60], T + 2, "#F2B83A"); break;
    }
    case "remonte": case "jure": if (C) for (let i = 0; i < 26; i++) { const k = (T * 1.5 + alea(i)) % 1, x = (alea(i * 3) - 0.5) * 3.2; boule(L, [C.p[0] + x, C.p[1] + 0.2 + 1.3 * k * (1 - k) * (1 + alea(i)), C.p[2] - 0.7 - 0.9 * k], 0.09 + 0.08 * alea(i * 5), "#DDF4F4", "lisse"); } break;
    case "baskets": case "parquet": chezVoisin(L, d, T); break;
    case "boulangere": case "queue": case "monde": {
      const C1 = C!, b = C1.bras![0], q = b.cible; const M = tr(null, [q[0] - 0.1, q[1] + 0.22, q[2] + 0.02], [0, -0.92, 0.08 * Math.sin(T * 3)]); bx(L, [0, 0, 0], [0.66, 0.5, 0.02], "#FFF6DC", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.016], [0.6, 0.44], texNumero("25", "#FFF6DC", "#C8303A"), { M });
      bx(L, [-5.0, 3.62, -3.2], [1.3, 0.9, 0.12], "#24180F", "tole", undefined, null, undefined, N); pq(L, [0, 0, 0], [1.14, 0.76], texNumero(pl === "boulangere" ? "22" : "23"), { M: tr(null, [-5.0, 3.62, -3.13]), lum: 0.9 }); ruissellement(L, T, C1, 8, 0); for (let i = 0; i < 4; i++) flaque(L, [2.05 + 0.8 * (alea(i) - 0.5) + i * 0.4, 0.01, 0.95 + 1.3 * (alea(i * 3) - 0.5)], 0.42, i); algue(L, [2.95, 0.02, 1.5], 5, 3, 0.36); vapeur(L, [-3.6, 2.1, -1.1], T, cam.pos, { n: 5, h: 1.3, r: 0.5, force: 0.16 }); break;
    }
    case "mamie": case "jamais": case "oreille": {
      // fil du téléphone, base sur la table de nuit, reflet de la lune
      bx(L, [-0.4, 1.22, -2.05], [0.56, 0.2, 0.44], "#D8303A", "lisse", undefined, null, undefined, N); cy(L, [-0.4, 1.34, -2.0], [0.3, 0.05, 0.3], "#F6EAD0", "lisse", [0.2, 0, 0], null, undefined, N); if (pl === "oreille") bx(L, [-0.4, 1.42, -2.1], [0.62, 0.13, 0.15], "#D8303A", "lisse", undefined, null, undefined, N); else cable(L, [-0.2, 1.22, -1.85], [0.55, 1.35 + 0.02 * Math.sin(T * 3), -0.1], 0.4, 0.045, "#A8202C", 12); poussiere(L, T, { c: [0, 2.2, 0.4], s: [5, 3, 3.4] }, 22, "#FFD9A0", 0.9); break;
    }
    case "rends": case "part": case "goutte": { const q = coquilleA(d, T); coquillage(L, q.p, q.e, q.r); if (pl === "rends") gouttes(L, T, e.prend + 0.1, q.p, { n: 14, v: 1.6, dir: [0.3, 0.8, 0], e: 0.08, sol: 0, c: "#BDF0F0", g: 30 });
      if (pl === "goutte" && C) { const G: Array<[number, number]> = [[0.35, 0.985], [-0.5, 0.985], [0.05, 0.985], [0.6, 0.985]]; e.plocs.forEach((t0, i) => { const p = versMonde(C, t0 - 0.35, G[i][0] * C.l, G[i][1], 0); ploc(L, T, t0, [p[0], p[1] - 0.12, p[2]], 0.02, 0.17); }); flaque(L, [0.35, 0.022, 1.95], 0.62 + 0.12 * u, 3); } break; }
    case "bouteille": { const b = bouteilleA(d, T)!; bouteille(L, b.p, b.r, b.e, true); const k = T - e.tend; if (k > 0) gouttes(L, T, e.tend + 0.1, b.p, { n: 16, v: 1.8, dir: [0, 0.7, -0.4], e: 0.09, sol: 0, c: "#BDF0F0", g: 60 }); break; }
    case "ecriture": case "sixans": bouteille(L, [-0.55, 0.17, 2.55], [0, 0.7, PI / 2], 0.5); break;
    case "jetee": case "pousser": lancee(L, d, T); break;
    case "poussee": case "derriere": case "fauteuil": grandeOuverture(L, d, T); break;
    case "entrer": case "petite": case "serre": bagages(L, d, T); break;
    case "abonne": case "demain": case "question": finale(L, d, T); break;
    default: break;
  }
  if (pl === "entrer" || pl === "petite") { for (let i = 0; i < 10; i++) { const v = 1.5 + alea(i), k = (T * v + alea(i * 5)) % 1; boule(L, [PM[0] + 0.7 * Math.sin(i * 2.1), 1.15 * (1 - k * k) + 0.03, (pl === "petite" ? 1.55 : PM[2]) + 0.35 * Math.cos(i * 2.1)], [0.045, 0.1, 0.045], "#CFF4F4", "lisse"); } flaque(L, [PM[0], 0.02, pl === "petite" ? 1.55 : PM[2]], 0.55, 5); }
  if (pl === "serre") { // l'émotion déborde : deux larmes d'écume, un peu trop d'eau
    if (C) { const y = yeuxDe(C, T); for (let i = 0; i < 9; i++) { const k = ((T - e.serre) * 0.75 + i / 9) % 1; if (T < e.serre + i * 0.09) continue; const q = y.c[i % 2]; boule(L, [q[0] + 0.05 * Math.sin(k * 9 + i), q[1] - y.r - 2.6 * k * k, q[2] + 0.1 + 0.3 * k], [0.15, 0.24, 0.13], "#EAF8F8", "lisse"); } } gouttes(L, T, e.larme - 0.2, [1.7, 4.0, 1.4], { n: 60, v: 3.6, dir: [-0.5, 0.7, 0.2], e: 0.15, sol: 0, c: "#C8F2F2", duree: 0.9, g: 200 }); gouttes(L, T, e.serre + 0.1, [1.8, 3.6, 1.3], { n: 26, v: 2.6, dir: [-0.4, 0.8, 0.2], e: 0.11, sol: 0, c: "#C8F2F2", duree: 0.5, g: 300 }); flaque(L, [0.2, 0.022, 1.7], 0.9 + 0.9 * k01(T, e.larme - 0.2, e.larme + 0.6), 1); }
  void devant; void borne; void ASSISE; void eclats; return L;
}
function voilier(L: ListeO, p: V3, T: number, c = "#E8503A"): void { const r = 0.06 * Math.sin(T * 0.9 + p[0]), M = tr(null, p, [0, 0.6, r]); bx(L, [0, 0.4, 0], [4.2, 0.9, 1.3], c, "bois", undefined, M, undefined, N); cy(L, [0.2, 3.6, 0], [0.12, 6, 0.12], "#F4EEDC", "bois", undefined, M, undefined, N); for (let i = 0; i < 6; i++) bx(L, [-0.95 + i * 0.12, 1.5 + i * 0.8, 0], [2.3 - i * 0.36, 0.78, 0.06], "#FBF4E4", "tissu", undefined, M, undefined, N); }
/** Le canapé, les meubles qui flottent, le seau, le sable qui coule. */
function chezVoisin(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), s = canapeA(d, T), M = tr(null, s.p, [0, s.ry, s.rz]), Q = liste(); canape(Q, M, 3.0, "#D8803A", 0.56, ["#3E8A9A", "#F2D27A"]); for (const k of ["b", "c", "s"] as const) for (const x of Q[k]) L[k].push({ ...x, nom: false });
  const [x, y, z] = SEAU, b = 0.03 * Math.sin(T * 1.6), S = tr(null, [x, y + b, z], [0, 0, 0.05 * Math.sin(T * 2)]); for (let i = 0; i < 5; i++) cy(L, [0, -0.22 + i * 0.1, 0], [0.5 + i * 0.035, 0.11, 0.5 + i * 0.035], i === 4 ? "#F2C23A" : "#E8A82A", "tole", undefined, S, undefined, N); cy(L, [0, 0.2, 0], [0.56, 0.05, 0.56], "#E3C692", "beton", undefined, S, undefined, N); boule(L, [0, 0.24, 0], [0.44, 0.22 + 0.1 * k01(T, e.vide, e.vide + 1.6), 0.44], "#E3C692", "beton", S);
  if (T > e.vide - 0.1 && T < e.crie + 0.05) for (let i = 0; i < 46; i++) { const k = (T * 2.1 + alea(i)) % 1; boule(L, [x + 0.05 + 0.09 * (alea(i * 3) - 0.5), y + 0.86 - 0.6 * k * (0.5 + 0.5 * k), z + 0.32 - 0.3 * k + 0.09 * (alea(i * 7) - 0.5)], 0.045 + 0.03 * alea(i * 5), i % 3 ? "#EBCF9A" : "#CDAE74", "sans"); }
  // ce qui flotte : chaise, livres, pantoufle, plante, coussin, cadre, canard
  const F = (p: V3, i: number, a = 0.25): M4 => tr(null, [p[0] + 0.1 * Math.sin(T * 0.7 + i), YEAU + p[1] + 0.06 * Math.sin(T * 1.7 + i * 2), p[2] + 0.08 * Math.cos(T * 0.6 + i)], [a * Math.sin(T * 0.9 + i), i + 0.2 * Math.sin(T * 0.5 + i), a * Math.cos(T * 1.1 + i)]);
  const Ch = F([-2.9, 0.12, -1.6], 1, 0.3); bx(L, [0, 0.0, 0], [0.86, 0.1, 0.8], "#B8703A", "bois", undefined, Ch, undefined, N); for (const q of [-1, 1]) { bx(L, [q * 0.37, 0.6, -0.4], [0.09, 1.2, 0.09], "#B8703A", "bois", undefined, Ch, undefined, N); bx(L, [0, 0.55 + q * 0.3, -0.4], [0.72, 0.17, 0.06], "#C8804A", "bois", undefined, Ch, undefined, N); }
  const Gu = F([3.35, 0.12, -0.4], 2, 0.16); cy(L, [0, 0, 0], [1.1, 0.12, 1.1], "#8A5030", "bois", undefined, Gu, undefined, N); cy(L, [0.1, 0.22, 0], [0.24, 0.3, 0.24], "#E8E4DA", "lisse", undefined, Gu, undefined, N); for (let i = 0; i < 4; i++) { const K = F([[-0.2, 0.06, 2.2], [2.9, 0.05, 0.7], [1.7, 0.05, 1.5], [-3.1, 0.06, 1.2]][i] as V3, 3 + i, 0.14); bx(L, [0, 0, 0], [0.62, 0.1, 0.46], ["#B84A3A", "#3A6A9A", "#4A8A5A", "#E8DCC4"][i], "papier", undefined, K, undefined, N); bx(L, [0, 0.0, 0.02], [0.58, 0.07, 0.46], "#F6F0E0", "papier", undefined, K, undefined, N); }
  // au premier plan : une paire de pantoufles, un bateau en journal, une lampe qui flotte, deux poissons qui font le tour du canapé
  for (const q of [-1, 1]) { const P = F([-0.75 + q * 0.3, 0.05, 2.75 + q * 0.12], 9.4 + q * 0.12, 0.1); bille(L, [0, 0, 0], [0.24, 0.14, 0.52], "#D8303A", "tissu", P); bille(L, [0, 0.08, 0.1], [0.25, 0.18, 0.3], "#E85A4A", "tissu", P); boule(L, [0, 0.19, 0.2], 0.09, "#F6F0E0", "laine", P); }
  const Ba = F([1.35, 0.1, 3.0], 6.1, 0.1); bx(L, [0, 0, 0], [0.34, 0.16, 0.74], "#F4EFE2", "papier", undefined, Ba, undefined, N); for (const q of [-1, 1]) bx(L, [0, 0.07, q * 0.44], [0.24, 0.14, 0.26], "#F4EFE2", "papier", [q * 0.5, 0, 0], Ba, undefined, N); bx(L, [0, 0.24, 0], [0.07, 0.42, 0.42], "#E6DEC8", "papier", [PI / 4, 0, 0], Ba, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0.175, 0.04 - i * 0.04, 0], [0.012, 0.018, 0.5 - i * 0.08], "#8A8478", "papier", undefined, Ba, undefined, N);
  for (let i = 0; i < 2; i++) { const g = T * 0.55 + i * PI, px = -0.2 + 2.3 * Math.cos(g), pz = 2.0 + 1.5 * Math.sin(g); poisson(L, { p: [px, YEAU + 0.02 + 0.05 * Math.sin(T * 3 + i), pz], ry: Math.atan2(-Math.sin(g) * 2.3, Math.cos(g) * 1.5), rz: 0, e: 0.62, reg: [0, 0], humeur: "calme", bouche: 0 }, T, true, i ? "#F2C23A" : "#FF8A1E"); }
  { // le panneau du voisin, fier de son parquet, flotte maintenant devant nous
    const cri = H.seg(d, T) === "parquet", dv = k01(T, e.c(cri ? "parquet" : "baskets"), e.c(cri ? "parquet" : "baskets") + (cri ? 2.3 : 3.4)), Pn = tr(null, [(cri ? -1.12 : 0.42) + 0.06 * Math.sin(T * 0.8), YEAU + 0.18 + 0.03 * Math.sin(T * 1.9), (cri ? 4.7 : 5.45) - 0.55 * dv], [-0.45 + 0.06 * Math.sin(T * 1.5), cri ? -0.24 : 0.05, 0.07 * Math.sin(T * 1.2)]);
    bx(L, [0, 0, 0], [0.92, 0.46, 0.05], "#E8B82A", "tole", undefined, Pn, undefined, N); pq(L, [0, 0, 0.03], [0.86, 0.4], texEnseigne("ATTENTION|PARQUET NEUF", "#FFE27A", "#2A2018", 1024, 476), { M: Pn, rug: 0.6 });
  }
  const D = F([0.55, 0.12, 1.95], 8, 0.12); boule(L, [0, 0, 0], [0.36, 0.28, 0.46], "#FFD02A", "lisse", D); boule(L, [0, 0.24, 0.14], 0.26, "#FFD02A", "lisse", D); bx(L, [0, 0.22, 0.3], [0.12, 0.05, 0.1], "#F08A2A", "lisse", undefined, D, undefined, N); for (const q of [-1, 1]) boule(L, [q * 0.08, 0.28, 0.25], 0.045, "#1A0A06", "lisse", D);
}
/** La petite lance sa bouteille ; elle retombe et flotte. */
function lancee(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), a: V3 = [-0.42, JETEE.y + 1.55, -0.3], du = 1.15, k = (T - e.jette) / du, z1 = 5.2, y0 = 0.1;
  if (k >= 0 && k < 1) bouteille(L, [mel(a[0], 0.5, k), mel(a[1], y0, k) + 3.4 * 4 * k * (1 - k) * 0.5, mel(a[2], z1, k)], [k * 11, 0.4, 0.5], 0.42);
  if (k >= 1) { const b = T - e.jette - du, p: V3 = [0.5 + 0.12 * b, y0 + 0.08 * Math.sin(T * 2.2) - 0.25 * Math.exp(-b * 4), z1 + 0.25 * b]; if (H.seg(d, T) === "pousser") { p[0] = 0.95; p[2] = 2.0 + 0.16 * b; } bouteille(L, p, [0.4 + 0.1 * Math.sin(T * 1.7), 0.7, 1.05 + 0.12 * Math.sin(T * 2.1)], 0.42); }
  gouttes(L, T, e.jette + du, [0.5, 0.05, z1], { n: 40, v: 3.4, dir: [0, 1.1, 0], e: 0.14, sol: -0.1, c: "#DDF4F6", g: 11 });
}
/** Les murs d'eau : poissons, embruns, sable découvert, mamie dans son fauteuil. */
function grandeOuverture(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), o = ouverture(d, T), pl = H.seg(d, T);
  if (pl === "poussee") { const f = T - e.fend; if (f > -0.05) { for (const s of [-1, 1]) gouttes(L, T, e.fend, [s * 0.4, 5.2 + solVille(0, 13), 12.2], { n: 70, v: 6.4, dir: [s * 0.9, 0.8, -0.35], e: 0.24, sol: solVille(0, 12), c: "#DDF6F6", duree: 0.5, g: s > 0 ? 500 : 700 }); for (let i = 0; i < 24; i++) { const k = (f * 1.2 + alea(i) * 0.5); if (k < 0 || k > 1) continue; const s = i % 2 ? 1 : -1; boule(L, [s * (0.3 + 3.2 * k), solVille(0, 12) + 0.3 + 1.2 * k * (1 - k) * 3, 12 - 0.8 * alea(i * 3)], 0.3 * (1 - 0.5 * k), "#E6F6F6", "lisse"); } } }
  if (o.w <= 0) return;
  // fond de la mer à nu : sable humide, coquillages, étoiles, algues, une ancre
  const w = o.w; bx(L, [0, YMER - 0.5, ZMUR + 45], [2 * w + 3, 0.8, 100], "#D8B67E", "sans", undefined, null, undefined, N);
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, x = s * (1.8 + (w - 2.6) * alea(i * 3)), z = ZMUR + 1 + 42 * alea(i * 7); if (Math.abs(x) > w - 0.6) continue; if (i % 4 === 0) algue(L, [x, YMER - 0.08, z], 6, i, 0.7, "#2E7A4A"); else if (i % 4 === 1) for (let j = 0; j < 5; j++) bx(L, [x + Math.sin(j * 1.2566) * 0.18, YMER - 0.06, z + Math.cos(j * 1.2566) * 0.18], [0.15, 0.08, 0.36], "#F08A4A", "mat", [0, j * 1.2566, 0], null, undefined, N); else boule(L, [x, YMER - 0.04, z], [0.3 + 0.3 * alea(i), 0.2, 0.3], ["#F2E6D2", "#B8A890", "#E8A584"][i % 3], "mat"); }
  // embruns au pied des murs et à la crête
  for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, k = (T * (0.8 + 0.5 * alea(i)) + alea(i * 3)) % 1, z = ZMUR + 1 + 40 * alea(i * 7) ** 1.4, haut = i % 3 === 0; boule(L, haut ? [s * (w - 3.4 - 1.2 * k), YMER - 0.7 + 26 * o.haut * 0.9 - 9 * k * k, z] : [s * (w - 0.9 - 1.0 * k), YMER + 0.1 + 2.2 * k * (1 - k), z], (haut ? 0.34 : 0.3) * (1 - 0.4 * k), "#E6F6F6", "lisse"); }
  poissonsDesMurs(T, o).forEach((q, i) => poisson(L, { p: q.p, ry: q.ry, rz: 0, e: q.e * 1.3, reg: [0, 0], humeur: "calme", bouche: 0 }, T, true, ["#FF8A1E", "#F2C23A", "#E8503A", "#FF9AB4", "#F6F0DC"][i % 5]));
  if (pl === "poussee") return;
  const p = trajetMamie(d, T), M = tr(null, [p[0], p[1] - 0.02, p[2] + 0.0], [0.05 * Math.sin(T * 2.6), PI, 0.05 * Math.sin(T * 2)]); fauteuil(L, M, 0.55);
  const V = tr(M, [-1.28, 0.0, 0.25], [0, 0.25, 0.06 * Math.sin(T * 3)]); valise(L, V); crabe(L, tr(V, [0, 0.88, 0], undefined, 1.0), T); boite(L, tr(M, [0.0, 0.92, 0.72], [0.0, 0, 0], 0.86), 0);
  for (let i = 0; i < 40; i++) { const k = (T * 1.7 + alea(i)) % 1, s = i % 2 ? 1 : -1; boule(L, [p[0] + s * (1.0 + 1.3 * k), YMER + 0.15 + 2.6 * k * (1 - k) * (0.5 + alea(i * 3)), p[2] - 0.7 + 1.8 * alea(i * 5)], 0.11 + 0.1 * alea(i * 9), "#E6F8F8", "lisse"); }
}
function bagages(L: ListeO, d: Donnees, T: number): void {
  const pl = H.seg(d, T), p: V3 = pl === "entrer" ? [1.15, 0, 1.35] : pl === "petite" ? [1.75, 0, 2.0] : [-2.3, 0, 1.3], V = tr(null, p, [0, pl === "petite" ? 0.9 : pl === "serre" ? 0.3 : PI - 0.3, 0]); valise(L, V); crabe(L, tr(V, [0, 0.88, 0]), T); boite(L, tr(null, [p[0] + (pl === "entrer" ? 0.0 : 0.1), 0, p[2] + 0.75], [0, 0.4, 0]), 0); if (pl !== "petite") algue(L, [PM[0] - 0.7, 0.03, PM[2] + 0.2], 4, 4, 0.3);
}
function finale(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), pl = H.seg(d, T);
  valise(L, repere([1.95, 0, 1.5], -0.35)); crabe(L, tr(repere([1.95, 0, 1.5], -0.35), [0, 0.88, 0]), T);
  if (pl === "demain") { // le panneau suivant, sous son voile
    const M = tr(null, [1.5, 0, 2.55], [0, -0.3, 0]), k = fen(T, e.c("demain") + 0.4, e.voile - 0.05, e.voile + 0.05, e.voile + 0.35); for (const s of [-1, 1]) bx(L, [s * 0.5, 1.1, -0.06], [0.13, 2.4, 0.11], "#8A6238", "bois", undefined, M, undefined, N); bx(L, [0, 1.95, 0], [1.62, 1.9, 0.09], "#F4EEDC", "tole", undefined, M, undefined, N); pq(L, [0, 1.95, 0.05], [1.5, 1.76], texRegle("26", true), { M, rug: 0.5 });
    for (let i = 0; i < 9; i++) { const x = -0.76 + i * 0.19, lev = k * Math.max(0, 1 - Math.abs(i - 1.2) / 5.5), h = 1.3 - 0.95 * lev, on = 0.035 * Math.sin(T * 3 + i * 0.9); bx(L, [x, 2.32 - h / 2, 0.1 + 0.03 * (i % 2) + 0.24 * lev + on], [0.205, h, 0.05], i % 2 ? "#2F8F9A" : "#3AA6AE", "tissu", [-0.32 * lev, 0, 0.02], M, undefined, N); } bx(L, [0, 2.36, 0.1], [1.8, 0.09, 0.12], "#2F8F9A", "tissu", undefined, M, undefined, N); return; }
  const B: V3 = pl === "abonne" ? [1.95, 0, 2.75] : [FIN_M[0], 0.82, FIN_M[2] + 0.62]; if (pl === "question") { cy(L, [B[0], 0.4, B[2]], [0.62, 0.8, 0.62], "#8A5A34", "bois", undefined, null, undefined, N); cy(L, [B[0], 0.8, B[2]], [0.98, 0.07, 0.98], "#A8703E", "bois", undefined, null, undefined, N); }
  boite(L, repere([B[0], B[1] + (pl === "question" ? 0.02 : 0), B[2]], -0.14), pl === "question" ? 1 : 0); const g = gateauA(d, T); if (pl === "question" && g.vu && g.e > 0.27) gateau(L, tr(null, g.p, g.r, g.e * 1.15), 1); if (pl === "question") gouttes(L, T, e.prendG + 0.5, [0.1, 2.6, 1.5], { n: 14, v: 1.6, dir: [0, 0.7, 0.4], e: 0.08, sol: 0, c: "#BDF0F0", g: 800 });
  if (pl === "question" && T > e.croque) for (let i = 0; i < 9; i++) { const k = borne((T - e.croque - i * 0.05) / 1.1), C = merA(d, T)[0], q = dedans(C, T, 0.2 + 0.25 * (alea(i) - 0.5), 0.55 - 0.18 * k, 0.5); if (k > 0 && k < 1) boule(L, q, 0.05, "#FFE0B0", "beton"); }
}
void EL6; void loc;
