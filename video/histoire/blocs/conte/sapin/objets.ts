/**
 * « Sapin » — les accessoires en volume : costume de sapin (branches, boules, guirlande qui clignote, étoile), chat dodu, cadeaux, scie, arrosoir, chapeau du
 * tirage, éphéméride. Fonctions PURES du temps : la même liste de boules sert à les accrocher puis à les faire exploser.
 */
import * as THREE from "three";
import { PI, alea, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import type { squelette } from "../physique/mouvement";
import { nuance } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { texNom, texTicket } from "./toile";

export type SqP = ReturnType<typeof squelette>;
const Bx = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, false);
const Cy = (L: ListeO, M: M4 | null, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, lum?: number) => cy(L, p, s, c, k, r, M, lum, false);
/** échelle uniforme d'un repère */
const echM = (M: M4) => Math.hypot(M.elements[0], M.elements[1], M.elements[2]);

// ------------------------------------------------------------------ Étoile à cinq branches (cinq losanges et un cœur)
export function etoile(L: ListeO, M: M4, R = 0.42, o: { c?: string; lum?: number; ep?: number } = {}): void {
  const c = o.c ?? "#FFC21E", ep = o.ep ?? 0.12;
  for (let i = 0; i < 5; i++) {
    const A = tr(M, [0, 0, 0], [0, 0, (i * 2 * PI) / 5], [0.325 * R, R, 1]);
    Bx(L, A, [0, 0.5, 0], [0.7071, 0.7071, ep], c, "lisse", [0, 0, PI / 4]);
    const B = tr(M, [0, 0, 0], [0, 0, (i * 2 * PI) / 5], [0.2 * R, 0.78 * R, 1]);
    Bx(L, B, [0, 0.5, 0], [0.7071, 0.7071, ep + 0.05], "#FFE58A", "lum", [0, 0, PI / 4], o.lum ?? 1.0);
  }
  Cy(L, M, [0, 0, 0], [0.74 * R, ep + 0.01, 0.74 * R], c, "lisse", [PI / 2, 0, 0]);
  Cy(L, M, [0, 0, 0], [0.5 * R, ep + 0.055, 0.5 * R], "#FFE58A", "lum", [PI / 2, 0, 0], o.lum ?? 1.0);
}
/** Étoile plantée sur la tête (socle en ressort) ; `pen` = penchée. */
export function etoileTete(L: ListeO, sq: SqP, o: { pen?: number; haut?: number; lum?: number } = {}): void {
  const S = tr(sq.tete, [0, 0.92 + (o.haut ?? 0), 0], [0, 0, o.pen ?? 0]);
  Cy(L, S, [0, 0.07, 0], [0.16, 0.2, 0.16], "#C88A1E", "metal");
  etoile(L, tr(S, [0, 0.52, 0]), 0.45, { lum: o.lum });
}

// ------------------------------------------------------------------ Boules
export const ROUGE = "#E8202E", OR = "#FFB81E", BLEU = "#1E78F0", ROSE = "#F03A9A", ARGENT = "#E6ECF6", VIOLET = "#8A3AE0";
const PAL = [ROUGE, OR, BLEU, ROSE, OR, ROUGE, ARGENT, VIOLET];
export type Boule = { p: V3; c: string; r: number; /** point d'attache */ a: V3 };
export function boule(L: ListeO, p: V3, r: number, c: string, M: M4 | null = null): void {
  sp(L, p, [2 * r, 2 * r, 2 * r], c, "lisse", undefined, M);
  Cy(L, M, [p[0], p[1] + r * 1.02, p[2]], [r * 0.5, r * 0.34, r * 0.5], "#F2D27A", "metal");
}
/** Rayon d'un étage de branches : [hauteur (repère du torse), demi-largeur, demi-profondeur, longueur]. */
const ETAGES: Array<[number, number, number, number]> = [[-0.12, 0.47, 0.27, 0.66], [0.17, 0.46, 0.26, 0.5], [0.42, 0.45, 0.25, 0.33]];
const pointe = (e: number, a: number, k = 1): V3 => { const [y, ax, az, l] = ETAGES[e]; return [Math.sin(a) * (ax + l * 0.86 * k), y - 0.4 * l * k, Math.cos(a) * (az + l * 0.86 * k)]; };
/** Toutes les boules accrochées (monde), avec leur balancement ; `agite` 0..1 : elles s'entrechoquent. */
export function boules(sq: SqP, T: number, agite = 0): Boule[] {
  const e = echM(sq.torse), R: Boule[] = [];
  const met = (M: M4, q: V3, r: number, fil: number) => {
    const i = R.length, a = pt(M, q), w = (0.035 + 0.1 * agite) * e, v = 2.1 + 9 * agite;
    R.push({ a, c: PAL[i % PAL.length], r: r * e, p: [a[0] + w * Math.sin(T * v + i * 1.7), a[1] - (fil + r) * e, a[2] + w * 0.7 * Math.cos(T * v * 0.9 + i)] });
  };
  for (const s of [1, -1]) met(sq.tete, [s * 0.53, 0.26, 0.05], 0.12, 0.08); // oreilles
  for (const [b, k, s] of [[sq.brasG, sq.coudeG, 1], [sq.brasD, sq.coudeD, -1]] as Array<[M4, M4, number]>) {
    met(b, [-s * 0.15, -0.22, 0.12], 0.115, 0.16); met(k, [-s * 0.12, -0.03, 0.14], 0.135, 0.18); met(k, [-s * 0.1, -0.31, 0.1], 0.115, 0.15);
  }
  for (const a of [-0.95, -0.28, 0.42, 1.08, 2.3, -2.3]) met(sq.torse, pointe(0, a), 0.135, 0.04);
  for (const a of [-0.6, 0.06, 0.75, 1.7, -1.7]) met(sq.torse, pointe(1, a), 0.115, 0.04);
  for (const a of [-0.3, 0.42]) met(sq.torse, pointe(2, a), 0.1, 0.03);
  return R;
}

// ------------------------------------------------------------------ Le costume
export type Lum = /** 0..1 par groupe de couleur */ (g: number) => number;
export const COUL_LUM = ["#FF3A2E", "#FFD028", "#2EB4FF", "#4AF07A"];
export type OptSapin = { vert?: string; pointes?: string; boules?: Boule[] | null; lum?: Lum | null; /** branches perdues : 0 = complet, 1 = pelé */ pele?: number; g?: number; fil?: string; bandes?: string; /** guirlande défaite (elle pend) */ pend?: boolean };
/** Branches scotchées au pull, boules, guirlande électrique en spirale. */
export function sapin(L: ListeO, sq: SqP, T: number, o: OptSapin = {}): void {
  const v1 = o.vert ?? "#1F8A46", v2 = o.pointes ?? "#4CC46A", G = o.g ?? 0, pele = o.pele ?? 0;
  ETAGES.forEach(([y, ax, az, l], e) => {
    const n = [19, 17, 14][e];
    for (let i = 0; i < n; i++) {
      const g = G + e * 40 + i;
      if (alea(g * 3 + 1) < pele) continue;
      const a = ((i + 0.5 * (e % 2)) / n) * 2 * PI, li = l * (0.86 + 0.26 * alea(g * 5)) * (1 - 0.4 * pele), pen = 0.46 + 0.16 * (alea(g * 7) - 0.5) + 0.03 * Math.sin(T * 1.4 + i);
      const M = tr(sq.torse, [Math.sin(a) * ax * 0.94, y, Math.cos(a) * az * 0.94], [pen, a, 0], 1, "YXZ");
      Bx(L, M, [0, 0, li * 0.45], [0.2, 0.075, li * 0.92], i % 2 ? v1 : nuance(v1, 0.84), "herbe");
      Bx(L, M, [0, 0.012, li * 0.9], [0.13, 0.06, li * 0.3], v2, "herbe");
      for (const s of [-1, 1]) Bx(L, M, [s * 0.11, 0, li * 0.56], [0.05, 0.05, li * 0.42], i % 3 ? v1 : v2, "herbe", [0, s * 0.55, 0]);
    }
  });
  // branches des bras : elles pendent sous les manches et dépassent dessus
  for (const [b, k, s] of [[sq.brasG, sq.coudeG, 1], [sq.brasD, sq.coudeD, -1]] as Array<[M4, M4, number]>) for (let i = 0; i < 6; i++) {
    if (alea(G + i * 9 + s) < pele) continue;
    const M = i < 3 ? b : k, y = i < 3 ? -0.04 - i * 0.14 : 0.0 - (i - 3) * 0.12, l = 0.36 - 0.025 * i;
    Bx(L, M, [-s * (0.17 + l * 0.42), y - 0.06, 0.02], [l, 0.075, 0.3], i % 2 ? v1 : nuance(v1, 0.86), "herbe", [0, 0, s * 0.5]);
    Bx(L, M, [-s * (0.17 + l * 0.86), y - 0.14, 0.02], [l * 0.3, 0.06, 0.2], v2, "herbe", [0, 0, s * 0.5]);
    Bx(L, M, [s * 0.24, y - 0.04, -0.02], [0.2, 0.06, 0.2], v2, "herbe", [0, 0, -s * 0.7]);
  }
  // ruban adhésif : c'est du fait maison
  for (const [x, y, r] of [[-0.3, 0.6, 0.5], [0.34, 0.56, -0.4]]) Bx(L, sq.torse, [x, y, 0.272], [0.26, 0.09, 0.012], "#C8CCD4", "lisse", [0, 0, r]);
  for (const q of o.boules ?? []) { tube(L, q.a, [q.p[0], q.p[1] + q.r, q.p[2]], 0.014, "#F2D27A"); boule(L, q.p, q.r, q.c); }
  if (o.lum !== null) guirlande(L, sq, o.lum ?? (() => 0), o.fil, o.pend);
}
/** Guirlande électrique : spirale du bas des branches jusqu'aux épaules, puis sur les bras. */
function guirlande(L: ListeO, sq: SqP, lum: Lum, fil = "#0E5A30", pend = false): void {
  const N = pend ? 13 : 32, P: V3[] = [];
  for (let i = 0; i <= N; i++) {
    const k = i / N, th = (pend ? 0.4 : -0.9) + k * (pend ? 2.6 : 3.35) * 2 * PI, a = mel(0.98, 0.56, Math.pow(k, 0.8)), b = mel(0.8, 0.36, Math.pow(k, 0.8));
    P.push(pt(sq.torse, [Math.sin(th) * a, mel(-0.22, 0.84, k), Math.cos(th) * b]));
  }
  if (pend) { const q = P[0], e = echM(sq.torse); for (let i = 1; i <= 5; i++) P.unshift([q[0] + 0.05 * i * e, q[1] - 0.17 * i * e, q[2] + 0.04 * i * e]); }
  const bras: V3[][] = [];
  if (!pend) for (const [b, k, s] of [[sq.brasG, sq.coudeG, 1], [sq.brasD, sq.coudeD, -1]] as Array<[M4, M4, number]>) bras.push([pt(b, [s * 0.1, 0.02, 0.24]), pt(b, [s * 0.05, -0.26, 0.27]), pt(k, [s * 0.1, -0.02, 0.26]), pt(k, [-s * 0.02, -0.27, 0.27])]);
  let n = 0;
  for (const Q of [P, ...bras]) Q.forEach((q, i) => { if (i) tube(L, Q[i - 1], q, 0.026 * echM(sq.torse), fil); ampoule(L, q, 0.062 * echM(sq.torse), COUL_LUM[n % 4], lum(n % 4)); n++; });
}
export function ampoule(L: ListeO, p: V3, r: number, c: string, k: number): void {
  if (k > 0.08) sp(L, p, [2 * r, 2.3 * r, 2 * r], c, "lum", undefined, null, 0.5 + 1.9 * k);
  else sp(L, p, [2 * r, 2.3 * r, 2 * r], nuance(c, 0.42), "lisse");
}
/** Cheveux électrisés : mèches dressées tout autour du crâne. */
export function herisse(L: ListeO, sq: SqP, T: number, k: number, c = "#2C1B14"): void {
  if (k < 0.02) return;
  for (let i = 0; i < 26; i++) {
    const a = -1.45 + (2.9 * (i % 13)) / 12, z = i < 13 ? 0.24 : -0.2, l = (0.42 + 0.26 * alea(i * 3)) * k, tb = 0.03 * Math.sin(T * 40 + i * 2);
    const M = tr(sq.tete, [Math.sin(a) * 0.4, 0.5 + 0.38 * Math.cos(a * 0.9), z], [0, 0, -a + tb + 0.16 * (alea(i) - 0.5)]);
    Bx(L, M, [0, l * 0.5, 0], [0.13, l, 0.12], i % 3 ? c : nuance(c, 1.5)); Bx(L, M, [0, l * 0.98, 0], [0.07, l * 0.32, 0.07], nuance(c, 1.25));
  }
}
/** Pot en terre cuite, terre bombée, gros nœud rouge. Nommé pour le détecteur. */
export function pot(L: ListeO, p: V3, o: { c?: string; ruban?: string | null; terre?: number; mousse?: boolean } = {}, N: M4 | null = null): void {
  const c = o.c ?? "#C8643A", M = tr(N, p), nom = N ? false : "pot";
  cy(L, [0, 0.06, 0], [1.86, 0.12, 1.86], nuance(c, 0.8), "beton", undefined, M, undefined, false);
  cy(L, [0, 0.4, 0], [1.46, 0.68, 1.46], c, "beton", undefined, M, undefined, nom);
  cy(L, [0, 0.8, 0], [1.7, 0.22, 1.7], nuance(c, 1.08), "beton", undefined, M, undefined, nom);
  Cy(L, M, [0, 0.85, 0], [1.54, 0.14, 1.54], "#3E2818", "beton");
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.24 + 0.46 * alea(i * 3); sp(L, [Math.sin(a) * r, 0.9, Math.cos(a) * r], [0.22 + 0.12 * alea(i), 0.13, 0.22], i % 3 ? "#4A301C" : "#5E3E24", "beton", undefined, M); }
  if (o.mousse) for (let i = 0; i < 7; i++) { const a = i * 0.9 + 1; sp(L, [Math.sin(a) * 0.66, 0.92, Math.cos(a) * 0.66], [0.3, 0.1, 0.26], "#F2F6FA", "neige", undefined, M); }
  if (o.ruban !== null) {
    const r = o.ruban ?? "#E8202E";
    Cy(L, M, [0, 0.42, 0], [1.485, 0.17, 1.485], r, "tissu");
    for (const s of [-1, 1]) { sp(L, [s * 0.2, 0.46, 0.76], [0.36, 0.26, 0.14], r, "tissu", [0, s * 0.2, s * 0.35], M); Bx(L, M, [s * 0.12, 0.22, 0.75], [0.13, 0.34, 0.04], nuance(r, 0.86), "tissu", [0, 0, s * 0.3]); }
    sp(L, [0, 0.45, 0.8], [0.17, 0.17, 0.12], nuance(r, 0.82), "tissu", undefined, M);
  }
}

// ------------------------------------------------------------------ Le chat dodu
export type VieChat = { pose: "assis" | "debout" | "vol"; /** tête : lacet, tangage, roulis */ tete: V3; /** paupières 0 (rond) .. 1 (fermé) */ oeil: number; regard: [number, number]; bouche: number; /** balancement de la queue (phase) */ q: number; /** queue devant (visage de Kenza) : 0..1 */ patte: number; pas: number; etoile?: boolean; queueBas?: boolean };
export const CHAT0: VieChat = { pose: "assis", tete: [0, 0, 0], oeil: 0.35, regard: [0, 0], bouche: 0, q: 0, patte: 0, pas: 0 };
export function chat(L: ListeO, M: M4, v: Partial<VieChat> = {}, c = "#F0953A"): void {
  const w = { ...CHAT0, ...v }, f = nuance(c, 0.7), cr = "#FFF2DC";
  const S = (p: V3, s: V3, k = c, r?: V3, N: M4 = M, fam: Fam = "laine") => sp(L, p, s, k, fam, r, N);
  let H: M4;
  if (w.pose === "assis") {
    S([0, 0.4, -0.04], [0.86, 0.82, 0.8]); S([0, 0.36, 0.2], [0.6, 0.62, 0.5], cr);
    for (const s of [-1, 1]) { S([s * 0.36, 0.2, 0.08], [0.36, 0.42, 0.56]); S([s * 0.33, 0.07, 0.34], [0.22, 0.15, 0.3], cr); }
    for (const s of [-1, 1]) { const lev = s < 0 ? w.patte : 0, N = tr(M, [s * 0.17, 0.36, 0.3], [-1.75 * lev, 0, -s * 0.5 * lev]); S([0, -0.14, 0.04], [0.2, 0.36, 0.22], c, undefined, N); S([0, -0.29, 0.09], [0.22, 0.15, 0.26], cr, undefined, N); }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) Bx(L, M, [s * 0.38, 0.6 - i * 0.16, -0.05], [0.1, 0.06, 0.42], f, "laine", [0, 0, s * -0.3 - s * 0.2 * i]);
    H = tr(M, [0, 0.86, 0.12], [w.tete[1], w.tete[0], w.tete[2]], 1, "YXZ");
    if (!w.queueBas) queue(L, M, [0.3, 0.12, -0.3], [[0.24, -0.02, 0], [0.22, 0.08, 0.12], [0.1, 0.2, 0.14], [-0.02, 0.22, 0.06], [-0.08, 0.16, 0]], w.q, c, f);
  } else {
    const vol = w.pose === "vol" ? 1 : 0;
    S([0, 0.52, -0.02], [0.72, vol ? 0.42 : 0.62, 1.16]); S([0, 0.42, 0.0], [0.56, vol ? 0.36 : 0.52, 0.94], cr);
    for (let i = 0; i < 4; i++) Bx(L, M, [0, 0.62 + (vol ? -0.06 : 0.06), 0.24 - i * 0.2], [0.62, vol ? 0.26 : 0.3, 0.07], f, "laine");
    for (const s of [-1, 1]) for (const z of [0.36, -0.38]) {
      const m = Math.sin(w.pas + (s > 0 ? 0 : PI) + (z > 0 ? 0 : PI / 2)) * 0.5, N = tr(M, [s * 0.24, 0.4, z], vol ? [z > 0 ? -0.75 : 0.75, 0, s * 1.35] : [m, 0, 0]);
      S([0, -0.15, 0], [0.2, 0.42, 0.22], c, undefined, N); S([0, -0.34, 0.05], [0.21, 0.14, 0.26], cr, undefined, N);
    }
    H = tr(M, [0, vol ? 0.56 : 0.72, 0.56], [w.tete[1], w.tete[0], w.tete[2]], 1, "YXZ");
    queue(L, M, [0, 0.62, -0.56], vol ? [[0, 0.1, -0.2], [0, 0.14, -0.2], [0, 0.2, -0.14], [0, 0.2, -0.04]] : [[0, 0.16, -0.14], [0, 0.22, -0.06], [0, 0.22, 0.04], [0.02, 0.2, 0.08]], w.q, c, f);
  }
  // tête
  S([0, 0.16, 0.04], [0.72, 0.6, 0.62], c, undefined, H); for (const s of [-1, 1]) S([s * 0.24, 0.06, 0.12], [0.34, 0.32, 0.38], c, undefined, H);
  for (const s of [-1, 1]) { Bx(L, H, [s * 0.23, 0.42, 0.0], [0.25, 0.25, 0.09], c, "laine", [0, 0, PI / 4 + s * 0.25]); Bx(L, H, [s * 0.225, 0.415, 0.03], [0.15, 0.15, 0.07], "#F2A8A0", "tissu", [0, 0, PI / 4 + s * 0.25]); }
  for (let i = -1; i <= 1; i++) Bx(L, H, [i * 0.1, 0.4 - 0.03 * Math.abs(i), 0.2], [0.05, 0.06, 0.2], f, "laine", [0.5, 0, 0]);
  for (const s of [-1, 1]) {
    S([s * 0.16, 0.2, 0.3], [0.2, 0.22, 0.12], "#E8F28A", undefined, H, "lisse"); S([s * 0.16 + 0.03 * w.regard[0], 0.2 + 0.03 * w.regard[1], 0.352], [w.oeil > 0.15 ? 0.07 : 0.12, 0.17, 0.04], "#16121A", undefined, H, "lisse"); S([s * 0.16 + 0.03, 0.25, 0.372], [0.04, 0.04, 0.02], "#FFFFFF", undefined, H, "lisse");
    if (w.oeil > 0.05) Bx(L, H, [s * 0.16, 0.315 - 0.12 * w.oeil, 0.325], [0.23, 0.02 + 0.22 * w.oeil, 0.13], nuance(c, 0.93), "laine", [0.1, 0, s * 0.12]);
    for (let i = 0; i < 2; i++) Bx(L, H, [s * 0.34, 0.07 - i * 0.06, 0.32], [0.34, 0.012, 0.012], "#FFFFFF", "sans", [0, s * 0.3, s * (0.12 - 0.22 * i)]);
    S([s * 0.085, 0.045, 0.36], [0.2, 0.15, 0.13], cr, undefined, H);
  }
  S([0, 0.11, 0.42], [0.09, 0.06, 0.05], "#E8687A", undefined, H, "lisse");
  if (w.bouche > 0.05) S([0, -0.045, 0.36], [0.16, 0.05 + 0.16 * w.bouche, 0.1], "#6A1822", undefined, H, "mat");
  if (w.etoile) { const E0 = tr(H, [0.02, 0.44, 0.02], [0, 0, 0.1]); Cy(L, E0, [0, 0.02, 0], [0.1, 0.16, 0.1], "#C88A1E", "metal"); etoile(L, tr(E0, [0, 0.4, 0]), 0.37); }
}
function queue(L: ListeO, M: M4, p0: V3, pas: V3[], q: number, c: string, f: string): void {
  let p = p0; const P: V3[] = [];
  pas.forEach((d, i) => { p = [p[0] + d[0] + 0.05 * i * Math.sin(q + i * 0.5), p[1] + d[1], p[2] + d[2]]; P.push(p); });
  const r0 = [0.2, 0.19, 0.18, 0.17, 0.16];
  let a = p0;
  P.forEach((b, i) => { for (let k = 0; k < 3; k++) { const u = (k + 0.5) / 3; sp(L, [mel(a[0], b[0], u), mel(a[1], b[1], u), mel(a[2], b[2], u)], [r0[i] + 0.05, r0[i] + 0.05, r0[i] + 0.05], i === P.length - 1 ? "#FFF2DC" : (i + k) % 3 === 1 ? f : c, "laine", undefined, M); } a = b; });
}
/** La queue seule, points donnés dans le monde : elle vient chatouiller le nez. */
export function queueDevant(L: ListeO, P: V3[], r: number, c = "#F0953A"): void {
  for (let i = 1; i < P.length; i++) for (let k = 0; k < 4; k++) { const u = k / 4, a = P[i - 1], b = P[i], x = (i - 1 + u) / (P.length - 1), e = 2 * r * (1 - 0.25 * x); sp(L, [mel(a[0], b[0], u), mel(a[1], b[1], u), mel(a[2], b[2], u)], [e, e, e], x > 0.78 ? "#FFF2DC" : i % 2 ? c : nuance(c, 0.72), "laine"); }
}

// ------------------------------------------------------------------ Cadeaux
export type Cadeau = { p: V3; s: V3; ry: number; c: string; r: string; nom?: string; /** étiquette tournée vers l'avant */ i: number };
export function cadeau(L: ListeO, M: M4, s: V3, c: string, r: string, nom?: string, solide = false): void {
  bx(L, [0, s[1] / 2, 0], s, c, "papier", undefined, M, undefined, solide ? "~cadeau" : false);
  Bx(L, M, [0, s[1] / 2, 0], [s[0] * 0.17, s[1] + 0.02, s[2] + 0.02], r, "lisse"); Bx(L, M, [0, s[1] / 2, 0], [s[0] + 0.02, s[1] + 0.02, s[2] * 0.17], r, "lisse");
  for (const q of [-1, 1]) sp(L, [q * 0.13, s[1] + 0.07, 0], [0.26, 0.15, 0.13], r, "lisse", [0, 0, q * 0.45], M);
  sp(L, [0, s[1] + 0.05, 0], [0.11, 0.1, 0.12], nuance(r, 0.85), "lisse", undefined, M);
  if (nom) { const N = tr(M, [0, Math.min(s[1] * 0.52, s[1] - 0.2), s[2] / 2 + 0.03], [0, 0, 0.05]); const l = Math.min(0.72, s[0] * 0.92); Bx(L, N, [0, 0, 0], [l, l / 2, 0.02], "#FFFFFF", "papier"); pq(L, [0, 0, 0.013], [l, l / 2], texNom(nom), { M: N }); }
}

// ------------------------------------------------------------------ Outils
/** Scie de bricoleur : poignée au point M, lame vers +y local. */
export function scie(L: ListeO, M: M4, l = 1.5, eclat = 0): void {
  Bx(L, M, [0, 0.0, 0], [0.42, 0.13, 0.11], "#B8682E", "bois"); Bx(L, M, [-0.15, -0.16, 0], [0.12, 0.3, 0.11], "#B8682E", "bois"); Bx(L, M, [0.15, -0.16, 0], [0.12, 0.3, 0.11], "#B8682E", "bois"); Bx(L, M, [0, -0.32, 0], [0.42, 0.12, 0.11], "#B8682E", "bois");
  const n = 6; for (let i = 0; i < n; i++) Bx(L, M, [-0.02 * i, 0.06 + (l * (i + 0.5)) / n, 0], [0.42 - 0.035 * i, l / n + 0.004, 0.025], "#D2DAE4", "metal");
  for (let i = 0; i < 15; i++) Bx(L, M, [0.2 - 0.0135 * i * 1.2 - 0.0, 0.12 + (l - 0.12) * (i / 15), 0], [0.085, 0.085, 0.022], "#E8EEF6", "metal", [0, 0, PI / 4]);
  if (eclat > 0.02) { const E0 = tr(M, [0.05, l * 0.72, 0.05]); for (let i = 0; i < 4; i++) Bx(L, E0, [0, 0, 0], [0.025, (i % 2 ? 0.42 : 0.8) * eclat, 0.012], "#FFFFFF", "lum", [0, 0, (i * PI) / 4], 2.2); }
}
/** Arrosoir vert pomme : corps au point M, bec vers +z local. Renvoie le bout du bec (monde). */
export function arrosoir(L: ListeO, M: M4): V3 {
  Cy(L, M, [0, 0, 0], [0.5, 0.5, 0.5], "#38B0D8", "tole"); Cy(L, M, [0, 0.25, 0], [0.53, 0.05, 0.53], "#2488B0", "tole"); Cy(L, M, [0, -0.25, 0], [0.53, 0.05, 0.53], "#2488B0", "tole");
  const b0 = pt(M, [0, -0.12, 0.2]), b1 = pt(M, [0, 0.3, 0.92]), e = echM(M);
  tube(L, b0, b1, 0.1 * e, "#2488B0", "tole");
  const N = tr(M, [0, 0.33, 0.97], [1.05, 0, 0]); Cy(L, N, [0, 0, 0], [0.2, 0.1, 0.2], "#F2C23C", "metal");
  for (let i = 0; i < 6; i++) { const a = -0.3 + (i * 2.6) / 5, q = tr(M, [0, 0.12 + 0.36 * Math.sin(a), -0.08 - 0.34 * Math.cos(a)], [a, 0, 0]); Bx(L, q, [0, 0, 0], [0.09, 0.2, 0.07], "#2488B0", "tole"); }
  return pt(M, [0, 0.36, 1.03]);
}
/** Chapeau haut-de-forme retourné : fond au point M, ouverture vers +y local ; `plein` 0..1 = tickets qui dépassent, `fou` = ils jaillissent. */
export function chapeau(L: ListeO, M: M4, T: number, o: { plein?: number; fou?: number } = {}): void {
  Cy(L, M, [0, 0.28, 0], [0.78, 0.56, 0.78], "#23202C", "tissu"); Cy(L, M, [0, 0.45, 0], [0.8, 0.13, 0.8], "#C81E3A", "tissu"); Cy(L, M, [0, 0.56, 0], [1.2, 0.045, 1.2], "#23202C", "tissu"); Cy(L, M, [0, 0.583, 0], [0.72, 0.012, 0.72], "#0E0A12", "sans");
  const n = Math.round(12 * (o.plein ?? 0));
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = i < 4 ? 0.08 : 0.27, saut = (o.fou ?? 0) * (i % 4 === 1 ? 0.3 : 0.06) * (1 + 0.25 * Math.sin(T * 9 + i));
    const N = tr(M, [Math.sin(a) * r, 0.66 + 0.09 * alea(i * 3) + saut, Math.cos(a) * r * 0.8], [-0.75 - 0.25 * alea(i * 5), 0.35 * (alea(i * 7) - 0.5), 0.9 * (alea(i * 11) - 0.5)], 1, "YXZ");
    ticket(L, N, 0.42, i);
  }
}
export function ticket(L: ListeO, M: M4, l = 0.42, g = 0): void { Bx(L, M, [0, 0, 0], [l, l * 0.44, 0.012], "#FFFFFF", "papier"); pq(L, [0, 0, 0.009], [l, l * 0.44], texTicket("KENZA", g), { M }); pq(L, [0, 0, -0.009], [l, l * 0.44], texTicket("KENZA", g), { M, r: [0, PI, 0] }); }
/** Couronne en papier doré. */
export function couronne(L: ListeO, sq: SqP, c: string, h = 0.9): void {
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, x = Math.sin(a) * 0.46, z = Math.cos(a) * 0.46; Bx(L, sq.tete, [x, h + 0.02, z], [0.26, 0.2, 0.025], c, "papier", [0, a, 0]); Bx(L, sq.tete, [x, h + 0.13, z], [0.16, 0.16, 0.02], c, "papier", [0, a, PI / 4]); }
}
/** Guirlande de fil brillant enroulée autour de quelqu'un (après l'explosion). `n` tours. */
export function tinsel(L: ListeO, M: M4, a: number, b: number, y0: number, y1: number, tours: number, c: string, T = 0, g = 0): void {
  const n = Math.round(26 * tours);
  for (let i = 0; i < n; i++) { const k = i / n, th = g + k * tours * 2 * PI; Bx(L, M, [Math.sin(th) * a, mel(y0, y1, k) + 0.02 * Math.sin(T * 3 + i), Math.cos(th) * b], [0.17, 0.13, 0.17], i % 3 ? c : nuance(c, 1.35), "lisse", [i, i * 2, i * 0.7]); }
}
/** Une boule qui file : position physique d'un éclat numéro `i` parti de `p` au temps ralenti `s` ; étoile à cinq branches puis pesanteur. */
export function vole(p: V3, i: number, s: number, o: { v?: number; vers?: V3; sol?: number } = {}): V3 {
  const c: V3 = [0, 2.2, -0.5], d: V3 = [p[0] - c[0], (p[1] - c[1]) * 0.8 + 0.25, p[2] - c[2] + 0.9 + 0.8 * alea(i * 7)], l = Math.hypot(...d) || 1, v = (o.v ?? 9) * (0.75 + 0.5 * alea(i * 3));
  const q: V3 = [p[0] + (d[0] / l) * v * s, p[1] + (d[1] / l) * v * s + 1.2 * s - 3.2 * s * s, p[2] + (d[2] / l) * v * s];
  return [q[0], Math.max((o.sol ?? 0) + 0.13, q[1]), q[2]];
}
export { lisse, THREE };
