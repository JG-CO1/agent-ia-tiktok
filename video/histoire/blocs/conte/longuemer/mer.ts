/**
 * LA MER de la version longue, la même partout. PUR (maths) : `Decor.tsx` en fait de la vraie eau, `def.ts` en fait des plaques pour les croquis.
 *   const M = mer(T, { gels: [[t0, t1]] })   une seule fonction : la mer respire, se fige à t0 (en 0,45 s), repart à t1. `M.fige` = 0..1.
 *   surface(M)                               la nappe d'eau du rivage (z ≈ 0) à l'horizon, vers −z, à y ≈ 0.
 *   lame({ … , T: M.tm })                    une vague géante avec sa crête qui s'enroule vers +z ; `leve` 0..1, `boucle` 0..1. Figée si M.fige = 1.
 *   suspendues(L, M, zone)                   les gouttes arrêtées en l'air (elles tombent quand la mer repart).
 * Un lieu montre de l'eau en exportant `eaux(d, T, ou): Eau[]` dans son `LIEU` : `[eau("mer", surface(M))]`. Rien d'autre à brancher.
 */
import { sp, type ListeO } from "../atelier/dessin";
import type { LieuAtelier } from "../atelier/longue";
import type { Donnees } from "../atelier/temps";
import { alea, borne, lisse, mel, type V3 } from "../fleurs/poses";
import type { Grille } from "../maree/flots";
import { hMer, type EtatMer } from "../plage/monde";

export type { Grille };
/** Une eau à dessiner : grille, échelle des motifs, opacité, ordre de dessin (du fond vers l'avant). */
export type Eau = { id: string; G: Grille; ech: number; opac: number; ordre: number };
export const eau = (id: string, G: Grille, o: Partial<Omit<Eau, "id" | "G">> = {}): Eau => ({ id, G, ech: o.ech ?? 0.55, opac: o.opac ?? 0.95, ordre: o.ordre ?? 12 });
/** Lieu de ce film : un lieu d'atelier + ses eaux + le sable modelé (`sable: true`) ou la dune (`dune: true`) si ce décor les montre. */
export type LieuLM = LieuAtelier & { eaux?: (d: Donnees, T: number, ou: string) => Eau[]; champs?: (ou: string) => { sable?: boolean; dune?: boolean } };

/** État de la mer : celui du Short, plus `fige` (0 respire, 1 arrêtée) et `cx` (où la grille est la plus fine : l'abscisse que regarde la caméra). */
export type Mer = EtatMer & { fige: number; cx: number };
export type SpecMer = { /** périodes où la mer est arrêtée : [début, fin] en secondes */ gels?: ReadonlyArray<readonly [number, number]>; /** durée de l'arrêt et de la reprise */ doux?: number; amp?: number; tempete?: number; geant?: number; zg?: number; cx?: number };
/** Intégrale d'un arrêt en douceur : temps « perdu » par la mer, x secondes après le début du gel. */
const perdu = (x: number, d: number): number => { if (x <= 0) return 0; const u = x / d; return u < 1 ? d * (u ** 3 - u ** 4 / 2) : d / 2 + (x - d); };
export function mer(T: number, o: SpecMer = {}): Mer {
  const d = o.doux ?? 0.45;
  let tm = T, fige = 0;
  for (const [a, b] of o.gels ?? []) { tm -= perdu(T - a, d) - perdu(T - b, d); fige = Math.max(fige, lisse((T - a) / d) * (1 - lisse((T - b) / d))); }
  return { tm, fige, amp: o.amp ?? 1, tempete: o.tempete ?? 0, geant: o.geant ?? 0, zg: o.zg ?? 0, cx: o.cx ?? 0 };
}
/** La nappe : fine près du rivage et de `cx`, large vers l'horizon. */
export function surface(m: Mer, o: { zMax?: number } = {}): Grille {
  const z0 = o.zMax ?? 6;
  return { nu: 160, nv: 120, f: (u, v) => {
    const a = (u - 0.5) * 2, x = m.cx + Math.sign(a) * (Math.abs(a) * 26 + Math.abs(a) ** 3.4 * 420), z = v < 0.74 ? z0 - (v / 0.74) ** 1.2 * (z0 + 40) : -40 - ((v - 0.74) / 0.26) ** 2.3 * 440;
    const q = hMer(x, z, m), large = lisse((-z - 4) / 34), y = z < -60 ? q.h * mel(1, 0.35, lisse((-z - 60) / 120)) : q.h;
    return { p: [x, y, z], l: [x, z * 0.9 - y * 1.2, 0], s: borne(mel(0.62, 0.17, large) + 0.55 * lisse((q.h - 0.35) / 4.5) + 0.05 * Math.sin(x * 0.3 + z * 0.5), 0, 1), e: q.ecume * (z < -120 ? 0.3 : 0.95) };
  } };
}

// ------------------------------------------------------------------ La grande vague qui s'enroule
export type Lame = { /** milieu (x) et pied de la face, côté ville (z) */ x: number; z: number; /** longueur, hauteur */ l: number; h: number; /** 0 = à plat, 1 = debout */ leve?: number; /** 0 = mur, 1 = crête enroulée vers +z */ boucle?: number; /** niveau de l'eau à son pied */ y0?: number; T: number; g?: number; /** 0..1 : les deux bouts s'abaissent */ bouts?: number };
/** Profil (avant, haut), en parts de hauteur : dos, crête, lèvre, face creuse, pied. */
const PROFIL: Array<[number, number]> = [[-3.4, 0], [-2.1, 0.13], [-1.25, 0.42], [-0.66, 0.76], [-0.2, 0.96], [0.2, 1.01], [0.55, 0.93], [0.8, 0.73], [0.66, 0.74], [0.42, 0.8], [0.14, 0.75], [-0.1, 0.56], [-0.14, 0.34], [0.02, 0.14], [0.3, 0.03], [0.85, 0]];
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const profil = (s: number): [number, number] => { const n = PROFIL.length - 1, x = borne(s) * n, i = Math.min(n - 1, Math.floor(x)), k = x - i, P = (j: number) => PROFIL[Math.min(n, Math.max(0, j))]; return [cr(P(i - 1)[0], P(i)[0], P(i + 1)[0], P(i + 2)[0], k), cr(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1], k)]; };
/** Part du profil où se trouve le bout de la lèvre. */
const S_LEVRE = 7 / 15;
/** Hauteur locale (la crête n'est jamais une ligne droite). */
const hLame = (o: Lame, x: number): number => { const q = (x - o.x) / (o.l / 2), b = 1 - (o.bouts ?? 0.6) * lisse((Math.abs(q) - 0.45) / 0.55); return o.h * (o.leve ?? 1) * b * (1 + 0.06 * Math.sin(x * 0.21 + (o.g ?? 0)) + 0.035 * Math.sin(x * 0.63 + 1.7 * (o.g ?? 0))); };
/** Point de la surface : `x` monde, `s` 0..1 le long du profil (dos → crête → lèvre → face → pied). */
export function pointLame(o: Lame, x: number, s: number): V3 {
  const H = hLame(o, x), b = o.boucle ?? 1, [az, ay] = profil(s), pres = Math.max(0, 1 - Math.abs(s - S_LEVRE) / 0.13);
  // les doigts d'écume : la lèvre avance et tombe par mèches inégales
  const doigt = pres ** 1.5 * (0.1 * Math.sin(x * 1.15 + 2 * Math.sin(x * 0.37)) + 0.07 * Math.sin(x * 2.9 + 1) + 0.04 * Math.sin(x * 6.3));
  const z = mel(Math.min(az, 0.12 * ay + (s > S_LEVRE ? 0.1 * (1 - ay) : -0.02)), az, b), y = ay;
  const vit = 0.012 * Math.sin(x * 0.8 + s * 14 - o.T * 1.6) + 0.008 * Math.sin(x * 2.1 - s * 23 + o.T * 2.3);
  return [x + 0.25 * Math.sin(s * 9 + x * 0.5) * H * 0.02, (o.y0 ?? 0) - 0.15 + H * (y - 0.75 * doigt * b + vit), o.z + H * (z + 0.5 * doigt * b) + 0.5 * Math.sin(x * 0.17 + (o.g ?? 0))];
}
export function lame(o: Lame): Grille {
  return { nu: 150, nv: 64, f: (u, v) => {
    const x = o.x + (u - 0.5) * o.l, p = pointLame(o, x, v), H = Math.max(0.01, hLame(o, x)), hh = borne((p[1] - (o.y0 ?? 0)) / H), pres = Math.max(0, 1 - Math.abs(v - S_LEVRE) / 0.075);
    const face = v > S_LEVRE ? 1 : 0, fil = 0.5 + 0.5 * Math.sin(x * 1.7 + 1.6 * Math.sin(x * 0.6) + v * 3), traine = face * lisse((fil - 0.62) / 0.3) * lisse((hh - 0.2) / 0.5) * 0.62;
    return { p, l: [x * 0.8, v * 17, 0], s: borne(0.1 + 0.8 * hh + 0.1 * face), e: Math.max(0.98 * lisse(pres * 1.5), traine, 0.85 * lisse((v - 0.93) / 0.05), 0.5 * (1 - face) * lisse((hh - 0.86) / 0.12)) };
  } };
}
/** Bout de la lèvre à l'abscisse `x` : pour y accrocher des gouttes. */
export const levre = (o: Lame, x: number): V3 => pointLame(o, x, S_LEVRE);

// ------------------------------------------------------------------ Les gouttes arrêtées
/** Gouttes suspendues dans une zone (centre, taille). `chute` = secondes depuis que la mer repart (0 = toujours suspendues). Sphères instanciées, traversables. */
export function suspendues(L: ListeO, m: { tm: number; fige: number }, z: { c: V3; s: V3 }, o: { n?: number; e?: number; chute?: number; g?: number; c?: string[]; sol?: number; /** caméra : aucune goutte à moins de 0,8 u de l'objectif */ cam?: V3 } = {}): void {
  const n = o.n ?? 90, C = o.c ?? ["#BFEDEA", "#E8FAF8", "#7FD8D2"], ch = Math.max(0, o.chute ?? 0), g = o.g ?? 0;
  for (let i = 0; i < n; i++) {
    const q = g + i * 3, e = (o.e ?? 0.16) * (0.35 + 0.95 * alea(q + 1) ** 2), x = z.c[0] + (alea(q * 1.7) - 0.5) * z.s[0], y = z.c[1] + (alea(q * 2.3 + 5) - 0.5) * z.s[1], Z = z.c[2] + (alea(q * 3.1 + 9) - 0.5) * z.s[2];
    const d = Math.max(0, ch - 0.5 * alea(q + 7)), yy = y - 6.5 * d * d + 0.03 * Math.sin(m.tm * 1.3 + i) * (1 - m.fige); // figées : vraiment immobiles
    if (yy < (o.sol ?? -1) || (o.cam && Math.hypot(x - o.cam[0], yy - o.cam[1], Z - o.cam[2]) < 0.8)) continue;
    const et = 1 + Math.min(1.6, d * 2);
    sp(L, [x, yy, Z], [e / Math.sqrt(et), e * et * (1 + 0.35 * alea(q + 3)), e / Math.sqrt(et)], C[i % C.length], "lisse");
  }
}
