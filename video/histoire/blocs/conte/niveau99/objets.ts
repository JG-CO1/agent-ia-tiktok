/**
 * « Niveau 99 » : les objets qui reviennent, UNE fonction chacun. PUR. Tout ce qui se tourne vers la caméra se dessine dans `effets` (qui reçoit `cam`).
 *  chiffre(L, acteur | point, valeur, T, cam, { roule, clignote, k, taille, dx, dy }) · nombre(L, M, x, lum) (les mêmes chiffres, posés n'importe où)
 *  bille(L, p, { T, cam, k, doree, dedans, taille, etiquette }) · billes(L, points, T, cam) · eclat(L, p, T, t0, { cam, doree }) · onde(L, p, ry, T, t0, { r, sol })
 *  echarpe(L, sq, T, { etiquette }) · photo(L, p, ry, { noms, grand, M }) · lueur(L, p, cam, r, k, couleur)
 */
import { bx, cy, pq, sp, type ListeO } from "../atelier/dessin";
import type { ActeurM } from "../atelier/persos";
import { cadre, nuance } from "../atelier/decors";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type Sq, type V3 } from "../fleurs/poses";
import { RATIO_PHOTO, texAnneau, texBille, texEtiquette, texLueur, texPhoto, type Dedans } from "./toile";

export type Cam3 = { pos: V3; look: V3; fov: number };
export const IVOIRE = "#FFF8EA";
export const ROUGE_ECHARPE = "#D21F2B";
export const BLEU = "#9CCBFF";
export const DORE = "#FFC21F";
const CERNE = "#1E3A78";

/** Tourné vers la caméra : [tangage, lacet, 0], à utiliser avec l'ordre « YXZ ». */
export const versCam = (p: V3, c: V3, max = 0.7): V3 => { const dx = c[0] - p[0], dy = c[1] - p[1], dz = c[2] - p[2]; return [-borne(Math.atan2(dy, Math.hypot(dx, dz)), -max, max), Math.atan2(dx, dz), 0]; };
/** Halo doux tourné vers la caméra (rayon `rayon`, force `k` 0..1). */
export function lueur(L: ListeO, p: V3, cam: V3, rayon: number, k: number, c = BLEU): void {
  if (k < 0.02) return;
  pq(L, [0, 0, 0], [2 * rayon, 2 * rayon], texLueur(c), { M: tr(null, p, versCam(p, cam, 1.5), undefined, "YXZ"), additif: true, alpha: true, brut: Math.round(20 * k) / 20 });
}

// ------------------------------------------------------------------ Les chiffres
type Barre = readonly [number, number, number, number];
const S = 0.18, W = 0.62, H2 = 0.5 - S / 2, X2 = W / 2 - S / 2;
const HA: Barre = [0, H2, W, S], MI: Barre = [0, 0, W, S], BA: Barre = [0, -H2, W, S], GA: Barre = [-X2, 0, S, 1], DR: Barre = [X2, 0, S, 1];
const GH: Barre = [-X2, 0.25, S, 0.5], GB: Barre = [-X2, -0.25, S, 0.5], DH: Barre = [X2, 0.25, S, 0.5], DB: Barre = [X2, -0.25, S, 0.5];
export const BARRES: ReadonlyArray<ReadonlyArray<Barre>> = [
  [HA, BA, GA, DR], [[0.05, 0, S, 1], [-0.1, 0.33, 0.2, 0.15], [0.05, -H2, 0.46, S]], [HA, DH, MI, GB, BA], [HA, MI, BA, DR], [GH, MI, DR],
  [HA, GH, MI, DB, BA], [HA, GA, MI, DB, BA], [HA, DR], [HA, MI, BA, GA, DR], [HA, GH, MI, BA, DR],
];
/** Un chiffre en volume, hauteur 1, face vers +z du repère `M`. `lum` : 0 = éteint (pierre grise), 1 = plein. */
function glyphe(L: ListeO, M: M4, n: number, lum: number, cerne = true): void {
  for (const [x, y, l, h] of BARRES[n]) {
    bx(L, [x, y, 0], [l, h, 0.2], lum > 0.04 ? IVOIRE : "#A9B4C4", lum > 0.04 ? "lum" : "sans", undefined, M, 0.45 + 0.85 * lum, false);
    if (cerne) bx(L, [x, y, -0.1], [l + 0.12, h + 0.12, 0.16], CERNE, "sans", undefined, M, undefined, false);
  }
}
/** Nombre à rouleau : `x` peut être entre deux entiers (les roues tournent). `M` = centre du nombre, hauteur 1. Renvoie sa largeur. */
export function nombre(L: ListeO, M: M4, x: number, lum = 1, cerne = true): number {
  const roues: Array<{ pos: number; w: number }> = [], v = Math.max(0, x);
  for (let p = 2; p >= 0; p--) {
    const P = 10 ** p, q = Math.floor(v / P + 1e-6), reste = v - q * P, pos = p === 0 ? v : q + Math.max(0, reste - (P - 1));
    const w = p === 0 ? 1 : borne(pos * 1.6);
    if (w > 0.02) roues.push({ pos, w });
  }
  const PAS = 0.76, larg = roues.reduce((s, q) => s + q.w * PAS, 0); let cx = -larg / 2;
  for (const { pos, w } of roues) {
    const b = Math.floor(pos + 1e-6), f = pos - b < 1e-3 ? 0 : pos - b, x0 = cx + (w * PAS) / 2; cx += w * PAS;
    for (const [n, a] of f ? [[b, f], [b + 1, f - 1]] : [[b, 0]]) {
      const th = a * 1.35; if (Math.abs(th) > 1.28) continue;
      glyphe(L, tr(M, [x0, 0.66 * Math.sin(th), 0.66 * (Math.cos(th) - 1)], [-th, 0, 0], [w, w, 1]), ((n % 10) + 10) % 10, lum * Math.cos(th), cerne && !f);
    }
  }
  return larg;
}
/** Le compteur passe de `de` à `vers` à partir de `t0`, en `d` secondes (0,45 s pour un cran, 1,6 s au plus). */
export type Roule = { t0: number; de: number; vers: number; d?: number };
export const dureeRoule = (q: Roule): number => q.d ?? borne(0.42 + 0.035 * Math.abs(q.vers - q.de), 0.45, 1.6);
export function valeurA(T: number, valeur: number, roule?: Roule | Roule[]): number {
  const R = roule ? (Array.isArray(roule) ? roule : [roule]) : []; if (!R.length) return valeur;
  let x = R[0].de;
  for (const q of R) if (T >= q.t0) x = mel(q.de, q.vers, lisse((T - q.t0) / dureeRoule(q)));
  return Math.abs(x - Math.round(x)) < 0.004 ? Math.round(x) : x;
}
/** Mort douce du chiffre à partir de `t0` : il clignote trois fois (2 par seconde), puis s'éteint et s'efface. */
export const D_CLIGNOTE = 1.5;
export function clignotement(T: number, t0?: number): { lum: number; vu: number } {
  if (t0 === undefined || !(T >= t0)) return { lum: 1, vu: 1 };
  const u = T - t0; if (u >= D_CLIGNOTE) return { lum: 0, vu: 1 - lisse((u - D_CLIGNOTE - 0.25) / 0.6) };
  const v = (u % 0.5) / 0.5; return { lum: 0.12 + 0.88 * (1 - lisse(v / 0.3) + lisse((v - 0.62) / 0.3)), vu: 1 };
}
export type ChiffreVu = { id: string; p: V3; h: number; l: number; valeur: number };
const REHAUSSE = new WeakMap<object, number>();
/** Ce personnage porte quelque chose au-dessus de sa tête : son chiffre passe `dy` plus haut. */
export const rehausse = <A extends object>(a: A, dy: number): A => { if (dy) REHAUSSE.set(a, dy); return a; };
const RELEVE = new WeakMap<object, ChiffreVu[]>();
/** Les chiffres dessinés dans une liste : lus par le contrôle `npx tsx scripts/controle-chiffres.ts <id>`. */
export const chiffresDe = (L: object): ChiffreVu[] => RELEVE.get(L) ?? [];
/**
 * Le niveau de quelqu'un : ivoire lumineux, halo bleu clair, au-dessus de la tête (ou à un point du monde), tourné vers la caméra ; il grandit un peu quand la caméra
 * est loin. `roule` = compteur ; `clignote` = instant où il meurt ; `k` 0..1 = présence ; `taille` = hauteur (u) ; `fixe` = ne grandit pas ; `dx`/`dy` = décalage (u).
 */
export function chiffre(L: ListeO, a: ActeurM | V3, valeur: number, T: number, cam: Cam3, o: { clignote?: number; roule?: Roule | Roule[]; k?: number; taille?: number; dx?: number; dy?: number; fixe?: boolean; halo?: number; id?: string; /** penché (rad), pour un choc */ pen?: number } = {}): V3 {
  const A = Array.isArray(a) ? null : a, e = A?.ech ?? 1, b: V3 = A ? pt(A.sq.tete, [0, 0.4, 0]) : (a as V3), x = valeurA(T, valeur, o.roule), c = clignotement(T, o.clignote);
  let t = o.taille ?? 0.4 + 0.3 * e;
  const dist = Math.hypot(cam.pos[0] - b[0], cam.pos[1] - b[1], cam.pos[2] - b[2]); if (!o.fixe) t = borne(0.105 * dist * Math.tan((cam.fov * PI) / 360), t, 1.6 * t);
  const k = borne(o.k ?? 1) * c.vu, p: V3 = [b[0] + (o.dx ?? 0), b[1] + (A ? 0.9 * e + (REHAUSSE.get(A) ?? 0) : 0) + 0.56 * t + (o.dy ?? 0) + 0.035 * Math.sin(T * 1.5 + b[0]), b[2]];
  if (k < 0.02) return p;
  const vc = versCam(p, cam.pos), M = tr(null, p, [vc[0], vc[1], o.pen ?? 0], t * (0.6 + 0.4 * k), "YXZ"), larg = nombre(L, M, x, c.lum * k);
  pq(L, [0, 0, -0.34], [larg + 1.7, 2.3], texLueur(BLEU), { M, additif: true, alpha: true, brut: Math.round(20 * (o.halo ?? 0.62) * c.lum * k) / 20 });
  (RELEVE.get(L) ?? RELEVE.set(L, []).get(L)!).push({ id: o.id ?? A?.id ?? "point", p, h: t * 1.12, l: (larg + 0.02) * t, valeur: Math.round(x) });
  return p;
}

// ------------------------------------------------------------------ Les billes
/** Un souvenir. Ordinaire : blanc-bleuté ; `doree` : LA bille, plus grosse, elle respire (0,5 battement par seconde) et contient la petite silhouette jaune. `k` = lumière 0..1. */
export function bille(L: ListeO, p: V3, o: { T: number; cam: Cam3; k?: number; doree?: boolean; dedans?: Dedans; taille?: number; halo?: number; etiquette?: string }): void {
  const k = borne(o.k ?? 1), s = 0.5 + 0.5 * Math.sin(PI * o.T), d = (o.taille ?? (o.doree ? 0.46 : 0.32)) * (o.doree ? 1 + 0.07 * s : 1), M = tr(null, p, versCam(p, o.cam.pos, 1.4), undefined, "YXZ");
  sp(L, p, [d, d, d], o.doree ? "#FFE9A8" : "#E2F0FF", "verre");
  pq(L, [0, 0, 0], [d * 0.97, d * 0.97], texBille(o.dedans ?? (o.doree ? "toi" : "vide"), o.doree), { M, alpha: true, brut: Math.round(20 * (0.5 + 0.55 * k)) / 20 });
  pq(L, [0, 0, -0.06], [d * 5.2, d * 5.2], texLueur(o.doree ? DORE : BLEU), { M, additif: true, alpha: true, brut: Math.round(20 * (o.halo ?? 0.75) * k * (o.doree ? 0.75 + 0.35 * s : 0.9)) / 20 });
  if (o.etiquette) { // un fil, une étiquette de tissu qui se lit de face
    const b = 0.05 * Math.sin(o.T * 2.1), R = tr(M, [0, -d * 0.5, 0.02], [0, 0, b]);
    bx(L, [0, -0.07, 0], [0.018, 0.16, 0.018], "#F4EFE0", "laine", undefined, R, undefined, false);
    pq(L, [0, -0.15 - 0.19 * d * 2.1, 0.012], [d * 2.1, d * 0.79], texEtiquette(o.etiquette), { M: R, rug: 0.9 }); bx(L, [0, -0.15 - 0.19 * d * 2.1, 0], [d * 2.13, d * 0.82, 0.014], "#F4EFE0", "tissu", undefined, R, undefined, false);
  }
}
/** Beaucoup de billes légères (essaim, rangées) : `t` = diamètre, `k` = lumière. Halos sur les 24 premières seulement. */
export function billes(L: ListeO, pts: Array<{ p: V3; t?: number; k?: number }>, _T: number, cam: Cam3): void {
  pts.forEach(({ p, t = 0.2, k = 1 }, i) => { sp(L, p, [t, t, t], "#D6E8FF", "lum", undefined, null, 0.5 + 0.75 * k); if (i < 24) lueur(L, p, cam.pos, t * 2.1, 0.5 * k); });
}
/** Éclat de lumière à `t0` : halo qui s'ouvre, fragments qui s'écartent et s'éteignent (0,9 s). `force` ≈ rayon en u. */
export function eclat(L: ListeO, p: V3, T: number, t0: number, o: { cam: Cam3; doree?: boolean; n?: number; force?: number; duree?: number; c?: string }): void {
  const u = (T - t0) / (o.duree ?? 0.9); if (!(u >= 0) || u >= 1) return;
  const F = o.force ?? 1, c = o.c ?? (o.doree ? DORE : BLEU), a = 1 - u;
  lueur(L, p, o.cam.pos, F * (0.5 + 1.1 * Math.sqrt(u)), 0.95 * a * a, c);
  for (let i = 0; i < (o.n ?? 16); i++) {
    const y = 1 - (2 * (i + 0.5)) / (o.n ?? 16), q = Math.sqrt(1 - y * y), f = i * 2.4, v = F * (0.6 + 0.6 * alea(i * 3)) * (1 - (1 - u) ** 3), e = 0.07 * F * a * (0.6 + alea(i));
    bx(L, [p[0] + Math.cos(f) * q * v, p[1] + y * v - 0.5 * F * u * u, p[2] + Math.sin(f) * q * v], [e, e, e], o.doree ? "#FFE27A" : "#E6F2FF", "lum", [f + u * 3, i, 0], null, 0.5 + a, false);
  }
}
/** Onde d'air : un anneau qui s'ouvre à `t0`. Debout, face à `ry` (coup de poing), ou `sol` : à plat par terre. */
export function onde(L: ListeO, p: V3, ry: number, T: number, t0: number, o: { r?: number; duree?: number; sol?: boolean; k?: number; n?: number } = {}): void {
  for (let i = 0; i < (o.n ?? 3); i++) {
    const u = (T - t0 - 0.07 * i) / (o.duree ?? 0.55); if (!(u > 0) || u >= 1) continue;
    const d = 2 * (o.r ?? 3) * (0.12 + 0.88 * (1 - (1 - u) ** 2.4)) * (1 - 0.16 * i), M = tr(null, [p[0] + (o.sol ? 0 : Math.sin(ry) * 0.5 * i * u), p[1] + (o.sol ? 0.03 + 0.02 * i : 0), p[2] + (o.sol ? 0 : Math.cos(ry) * 0.5 * i * u)], o.sol ? [-PI / 2, 0, 0] : [0, ry, 0], undefined, "YXZ");
    pq(L, [0, 0, 0], [d, d], texAnneau(), { M, alpha: true, brut: 1, opac: Math.round(10 * (o.k ?? 0.8) * (1 - u) * (1 - 0.25 * i)) / 10 });
  }
}

// ------------------------------------------------------------------ L'écharpe rouge (le seul rouge du film)
/** Tricot d'enfant : un seul tour de cou trop serré, deux bouts trop courts, mailles irrégulières. `etiquette` : 0 = vue de dos (blanche), 1 = retournée : « LOU ». `sq` = squelette de celui qui la porte. */
export function echarpe(L: ListeO, sq: Sq, T: number, o: { etiquette?: number; vent?: number; k?: number } = {}): void {
  const C = [ROUGE_ECHARPE, nuance(ROUGE_ECHARPE, 1.16), nuance(ROUGE_ECHARPE, 0.84)], M = sq.torse, v = o.vent ?? 0.35;
  for (let i = 0; i < 12; i++) { // le tour, maille par maille, un peu de travers
    const a = (i / 12) * 2 * PI, x = Math.sin(a), z = Math.cos(a), dx = 0.4 * x, dz = 0.37 * z;
    bx(L, [dx, 1.0 + 0.022 * Math.sin(i * 2.3) - 0.03 * z, dz], [0.25, 0.2 + 0.035 * alea(i), 0.1], C[i % 3], "laine", [0, a, 0.07 * (alea(i * 5) - 0.5)], M, undefined, false);
  }
  bx(L, [0.12, 0.94, 0.43], [0.2, 0.17, 0.12], C[1], "laine", [0, 0, 0.12], M, undefined, false); // le nœud
  for (const [s, l] of [[1, 0.27], [-1, 0.21]] as const) { // deux bouts qui n'arrivent pas à la poitrine
    let R = tr(M, [0.12 + s * 0.09, 0.88, 0.45], [-0.1, 0, s * 0.22]);
    for (let i = 0; i < 2; i++) { R = tr(R, [0, i ? -l / 2 : 0, 0], [v * (0.1 + 0.16 * Math.sin(T * 2.6 + s - i)), 0, 0.05 * Math.sin(T * 1.9 + s * 2 + i)]); bx(L, [0, -l / 4, 0], [0.17 + 0.02 * i, l / 2 + 0.03, 0.06], C[(i + (s > 0 ? 0 : 2)) % 3], "laine", undefined, R, undefined, false); }
    for (let k = 0; k < 3; k++) bx(L, [-0.06 + 0.06 * k, -l / 2 - 0.03, 0], [0.026, 0.07, 0.026], C[1], "laine", [0, 0, 0.1 * (k - 1)], R, undefined, false);
    if (s > 0) { const e = borne(o.etiquette ?? 0), q = tr(R, [0.02, -0.06, 0.036], [0, 0, 0.06]); bx(L, [0, 0, 0], [0.17, 0.075, 0.008], "#F4EFE0", "tissu", undefined, q, undefined, false); if (e > 0.02) pq(L, [0, 0, 0.008], [0.165 * Math.max(0.1, e), 0.066], texEtiquette("LOU"), { M: q, rug: 0.9 }); }
  }
}

// ------------------------------------------------------------------ La photo
/** Cadre d'Elio et Nino, face à +z tourné de `ry` ; `s` = largeur. `M` : dans un repère (tenue à la main). `noms` 2 → 1 → 0, `grand` 1 → 0 (Elio devient une silhouette grise). */
export function photo(L: ListeO, p: V3, ry: number, o: { noms?: number; grand?: number; s?: number; M?: M4 | null; pen?: number } = {}): void {
  const s = o.s ?? 1.1, tex = texPhoto(o.noms ?? 2, o.grand ?? 1);
  if (!o.M) return cadre(L, p, ry, [s, s * RATIO_PHOTO], tex, "#8A6A4C", o.pen ?? 0);
  const R = tr(o.M, p, [0, ry, 0]); bx(L, [0, 0, -0.025], [s + 0.09, s * RATIO_PHOTO + 0.09, 0.04], "#8A6A4C", "bois", undefined, R, undefined, false); pq(L, [0, 0, 0.002], [s, s * RATIO_PHOTO], tex, { M: R, rug: 0.5 });
}
export { cy };
