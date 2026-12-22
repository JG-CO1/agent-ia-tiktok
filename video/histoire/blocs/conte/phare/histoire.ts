/**
 * « Dans ce phare, la lumière s'éteint dix secondes chaque nuit » (phare, lot 34 A) — l'histoire, image par image.
 * Fichier PUR (aucun DOM, aucun tsx : chargé par node pour les sons).
 * TOUT est calé sur les mots de la voix : `t(d, s, k)` = début RÉEL (piste audio) du mot k de la scène s ; `cut(d, s, k)` = instant de la
 * coupe du plan qui démarre sur ce mot (minutage − 0,06 s). Aucun temps absolu écrit en dur.
 *
 * Le twist (la petite lampe rouge de Yanis, de l'autre côté de la baie) n'apparaît JAMAIS avant « rouge » (S7). Le faisceau du phare et la
 * lampe lointaine s'excluent : `lampes().vueY` vaut 0 quand le phare est allumé. Fin joyeuse, personne ne meurt, aucune mère.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import type { DonneesConte } from "../lib";
import { F, type Face } from "../projection/toile";
import {
  COL_Y, COLLINE, COMMODE, ECH_ENFANT, ECH_ROSE, GAL, INTER, MAIS, MALO_B, MALO_MOLE, PANNEAU, PI, QUAI_Y, ROCHER_M, ROC_Y, ROSE_B, TIROIR_Y, YANIS_4, solRampe, surEscalier, type V3,
} from "./monde";
import {
  agite, accable, borne, boude, compteDoigts, course, debout, epaule, fen, frotteHaut, hourra, k01, lampeDevant, levier, marche, mel, mixM, mixP, montreLoin, oreilles, pt, salue, serre, squelette, sursaut, tr, type M4, type Pose,
} from "./poses";

export type DonneesP = DonneesConte & {
  dec: number;
  mw: Array<Array<[number, number]>>;
  rep: Array<{ qui: string; mots: Array<[number, number]> }>;
};
export const C_ = (c: { data: unknown }) => c.data as DonneesP;
export function completer(base: DonneesConte, r: RecitBlocs, m: Minutage): DonneesP {
  const dec = -((r as unknown as { decalage_mots?: number }).decalage_mots ?? 0);
  const mw: DonneesP["mw"] = m.scenes.map(() => []);
  for (const w of m.mots) (mw[w.scene] ??= []).push([w.debut + dec, w.fin + dec]);
  const rep = ((m as unknown as { repliques?: Array<{ qui: string; mot0: number; mot1: number }> }).repliques ?? []).map((q) => ({
    qui: q.qui,
    mots: m.mots.slice(q.mot0, q.mot1 + 1).map((w) => [w.debut + dec, w.fin + dec] as [number, number]),
  }));
  return { ...base, dec, mw, rep };
}
/** Début réel du mot k de la scène s ; fin réelle. */
export const t = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[0] ?? 0;
export const f = (d: DonneesP, s: number, k: number) => d.mw[s]?.[Math.min(k, (d.mw[s]?.length ?? 1) - 1)]?.[1] ?? 0;
/** Instant de la coupe d'un plan qui démarre sur le mot [s, k]. */
export const cut = (d: DonneesP, s: number, k: number) => t(d, s, k) - d.dec - 0.06;
/** Vrai entre la coupe [a] et la coupe [b]. */
const en = (d: DonneesP, T: number, a: [number, number], b: [number, number]) => T >= cut(d, a[0], a[1]) && T < cut(d, b[0], b[1]);

/** Ouverture de la bouche (0..1) de `qui` à l'instant T (il parle). */
export function parle(d: DonneesP, T: number, qui: string): number {
  for (const r of d.rep) {
    if (r.qui !== qui) continue;
    for (const [a, b] of r.mots) if (T >= a - 0.03 && T <= b + 0.02) return Math.round((0.35 + 0.45 * Math.abs(Math.sin((T - a) * 17))) * 10) / 10;
  }
  return 0;
}

// ================================================================== Lieux et lumières
export type Amb = "nuit" | "lanterne" | "crepuscule" | "pluie" | "maison" | "maisonNuit" | "escalier";
export function ambiance(d: DonneesP, T: number): Amb {
  if (en(d, T, [2, 0], [2, 8]) || en(d, T, [2, 15], [3, 0]) || en(d, T, [7, 27], [7, 31])) return "lanterne";
  if (en(d, T, [3, 0], [4, 0])) return "crepuscule";
  if (en(d, T, [4, 0], [4, 11])) return "pluie";
  if (en(d, T, [4, 11], [5, 0])) return "maison";
  if (en(d, T, [5, 6], [5, 10]) || en(d, T, [8, 0], [8, 3])) return "escalier";
  if (en(d, T, [8, 3], [8, 5])) return "maisonNuit";
  return "nuit";
}
export const dedans = (a: Amb) => a === "maison" || a === "maisonNuit" || a === "escalier";

/** Instants où le phare s'éteint (E) et se rallume (R) à l'image : partagés avec les sons. */
export function bascules(d: DonneesP) {
  return {
    e1: t(d, 0, 5) - 0.12,
    e2: t(d, 1, 4) + 0.1,
    r2: t(d, 1, 17) - 0.05,
    e6: t(d, 5, 4) + 0.08,
    e8a: t(d, 7, 14) - 0.05,
    e8b: t(d, 7, 30) + 0.12,
    e8c: t(d, 7, 33) - 0.05,
    e9: t(d, 8, 12) + 0.05,
  };
}
/** Le phare : 1 allumé, 0 éteint (extinction nette en 0,16 s, rallumage en 0,5 s). */
export function allume(d: DonneesP, T: number): number {
  const b = bascules(d);
  const off = (u: number) => 1 - k01(T, u, u + 0.16);
  if (T < cut(d, 1, 0)) return off(b.e1);
  if (T < cut(d, 2, 0)) return T < b.r2 - 0.01 ? off(b.e2) : k01(T, b.r2, b.r2 + 0.5);
  if (T < cut(d, 3, 0)) return 1;
  if (T < cut(d, 5, 0)) return 0;
  if (T < cut(d, 7, 5)) return off(b.e6);
  if (T < cut(d, 7, 15)) return off(b.e8a);
  if (T < cut(d, 7, 27)) return 0;
  if (T < cut(d, 7, 31)) return off(b.e8b);
  if (T < cut(d, 8, 0)) return off(b.e8c);
  if (T >= cut(d, 8, 10)) return off(b.e9);
  return 0;
}
/** Azimut du faisceau (direction = (sin θ, 0, cos θ)) : point de départ choisi par plan, rotation lente. */
export function azimut(d: DonneesP, T: number): number {
  const seg: Array<[number, number, number]> = [
    [0, 2.55, 0.16],
    [cut(d, 1, 0), 2.2, 0.3],
    [cut(d, 1, 4), 2.72, -0.2],
    [cut(d, 1, 14), 2.25, 0.35],
    [cut(d, 2, 0), 0.4, 0.5],
    [cut(d, 2, 8), 4.2, 0.35],
    [cut(d, 2, 15), 1.2, 0.5],
    [cut(d, 5, 0), 1.85, 0.3],
    [cut(d, 7, 5), 2.5, 0.22],
    [cut(d, 7, 27), 0.6, 0.5],
    [cut(d, 7, 31), 4.35, 0.3],
    [cut(d, 8, 10), 2.6, -0.2],
  ];
  let k = 0;
  for (let i = 0; i < seg.length; i++) if (T >= seg[i][0]) k = i;
  return seg[k][1] + seg[k][2] * (T - seg[k][0]);
}

// ================================================================== Les deux lampes rouges
/** Une série d'éclairs : débuts, durée de chacun. */
const serie = (T: number, debuts: number[], dur: number) => debuts.reduce((m, u) => Math.max(m, fen(T, u, u + 0.03, u + dur, u + dur + 0.1)), 0);
/** Débuts des éclairs (partagés avec les sons) : m = Malo, y = Yanis. */
export function eclairs(d: DonneesP) {
  const tri = (u: number, e: number) => [u, u + e, u + 2 * e];
  const c = (s: number, k: number) => cut(d, s, k);
  return {
    m4a: tri(c(3, 6) + 0.2, 0.28),
    y4a: tri(c(3, 6) + 1.12, 0.28),
    m4b: tri(t(d, 3, 16) + 0.02, 0.34),
    y4b: tri(c(3, 18) + 0.25, 0.34),
    m5: tri(c(4, 5) + 0.15, 0.4),
    /** S7 : la lumière paraît sur « rouge », puis un éclair, deux, trois */
    y7on: t(d, 6, 16) - 0.02,
    y7: [t(d, 6, 18), t(d, 6, 19), t(d, 6, 20)],
    y8a: [c(7, 15) + 0.12, c(7, 15) + 0.52, c(7, 15) + 0.92],
    y8b: [c(7, 18) + 0.12, c(7, 18) + 0.5, c(7, 18) + 0.88],
    y8c: tri(t(d, 7, 24) - 0.05, 0.36),
    m9a: tri(t(d, 8, 5) - 0.02, 0.36),
    y9a: tri(c(8, 15) + 0.1, 0.34),
    m9b: tri(c(8, 18) + 0.15, 0.36),
    m9c: [0, 1.7].flatMap((u) => tri(c(8, 21) + 0.35 + u, 0.24)),
    y9c: [0, 1.7].flatMap((u) => tri(c(8, 21) + 1.2 + u, 0.24)),
  };
}
/** Niveaux des lampes (0..1) : `m` Malo, `y` Yanis ; `vueY` = la lampe lointaine telle qu'on la voit (jamais avec le phare allumé). */
export function lampes(d: DonneesP, T: number): { m: number; y: number; vueY: number } {
  const e = eclairs(d);
  let m = 0;
  let y = 0;
  if (en(d, T, [3, 0], [4, 0])) {
    m = Math.max(serie(T, e.m4a, 0.15), serie(T, e.m4b, 0.18));
    if (en(d, T, [3, 12], [3, 16])) m = k01(T, t(d, 3, 14) - 0.05, t(d, 3, 14) + 0.05);
    y = Math.max(serie(T, e.y4a, 0.15), serie(T, e.y4b, 0.18), T >= t(d, 3, 22) - 0.05 ? 0.8 : 0);
  } else if (en(d, T, [4, 5], [4, 11])) m = serie(T, e.m5, 0.22);
  else if (en(d, T, [6, 0], [7, 0])) y = Math.max(0.8 * fen(T, e.y7on, e.y7on + 0.06, e.y7on + 0.62, e.y7on + 0.76), serie(T, e.y7, 0.46));
  else if (en(d, T, [7, 0], [7, 5])) y = serie(T, [0.2, 0.6, 1.0].map((u) => cut(d, 7, 0) + u), 0.22) * 0.8;
  else if (en(d, T, [7, 5], [7, 15])) y = 1;
  else if (en(d, T, [7, 15], [7, 27])) y = Math.max(serie(T, e.y8a, 0.22), serie(T, e.y8b, 0.22), serie(T, e.y8c, 0.2), en(d, T, [7, 21], [7, 24]) ? 0.7 : 0);
  else if (en(d, T, [7, 31], [8, 0])) y = 0.9;
  else if (T >= cut(d, 8, 5)) {
    m = Math.max(serie(T, e.m9a, 0.2), serie(T, e.m9b, 0.2), serie(T, e.m9c, 0.14));
    y = Math.max(serie(T, e.y9a, 0.2), serie(T, e.y9c, 0.14));
    // la lampe s'agite comme une folle
    if (en(d, T, [8, 7], [8, 10])) y = 0.55 + 0.45 * Math.sign(Math.sin(T * 24));
    if (en(d, T, [8, 10], [8, 15])) {
      y = 0.9;
      m = 0.9;
    }
    // « dix pour lui, dix pour moi » : la lampe concernée ne s'éteint jamais tout à fait entre deux éclairs
    if (en(d, T, [8, 15], [8, 18])) y = Math.max(y, 0.4);
    if (en(d, T, [8, 18], [8, 21])) m = Math.max(m, 0.4);
    // plan final : les deux lampes restent allumées tout bas, et chacune bat à son tour ; jamais éteintes à la fin
    if (T >= cut(d, 8, 21)) {
      const fin = k01(T, e.y9c[5] + 0.3, e.y9c[5] + 0.7);
      m = Math.max(m, 0.45, fin * (0.7 + 0.3 * Math.sin(T * 5)));
      y = Math.max(y, 0.45, fin * (0.7 + 0.3 * Math.sin(T * 5 + PI)));
    }
  }
  return { m, y, vueY: y * Math.pow(1 - allume(d, T), 3) };
}
/** Décalage de la lampe de Yanis (vue de loin) quand il l'agite. */
export function secoueY(d: DonneesP, T: number): V3 {
  if (T < cut(d, 8, 5)) return [0, 0, 0];
  const k = en(d, T, [8, 7], [8, 18]) ? 1 : 0.25;
  return [2.6 * k * Math.sin(T * 11), 1.6 * k * Math.abs(Math.sin(T * 8)), 0];
}

// ================================================================== Acteurs
export type Role = "malo" | "rose" | "yanis" | "pecheur";
export type Act = {
  id: string;
  role: Role;
  p: V3;
  ry: number;
  rx?: number;
  ech: number;
  pose: Pose;
  face: Face;
  ouv?: number;
  v?: number;
  /** lampe rouge dans la main droite : intensité 0..1 (absente si non définie) */
  lampe?: number;
  /** chiffon dans la main droite */
  chiffon?: boolean;
  /** doigts levés (0..10), joues gonflées (0..1), tête nue (bonnet lancé) */
  doigts?: number;
  joues?: number;
  nu?: boolean;
  /** reflet rouge dans les yeux (0..1) */
  reflet?: number;
};
const ac = (id: string, role: Role, p: V3, ry: number, pose: Pose, face: Face, o: Partial<Act> = {}): Act => ({
  id, role, p, ry, pose, face, ech: role === "malo" || role === "yanis" ? ECH_ENFANT : role === "rose" ? ECH_ROSE : 1, ...o,
});
export const versP = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export function melA(a: number, b: number, k: number): number {
  let x = b - a;
  while (x > PI) x -= 2 * PI;
  while (x < -PI) x += 2 * PI;
  return a + x * k;
}
/** Lacet de la tête pour regarder `cible` depuis `p` (personnage tourné de `ry`), borné. */
export function vers(p: V3, ry: number, cible: V3, max = 1.1): number {
  let a = Math.atan2(cible[0] - p[0], cible[2] - p[2]) - ry;
  while (a > PI) a -= 2 * PI;
  while (a < -PI) a += 2 * PI;
  return Math.max(-max, Math.min(max, a));
}
const lerp = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Hauteur du sol autour du phare (plateau, rampe vers le quai). */
export const solPhare = solRampe;

/** Place de Malo dans le plan final (côté est du balcon, visible depuis le port). */
export const MALO_FIN: V3 = [7.3, GAL, -3.4];
const FACE_BAIE = PI;
/** Image brute de miniature (aucun plan de la vidéo) : instant conventionnel, hors de la vidéo ; Malo au large du port, le phare derrière. */
export const T_MINI = 200;
export const P_MINI: V3 = [130, 14, 20.68];

function malo(d: DonneesP, T: number): Act | null {
  const ou = parle(d, T, "narrateur");
  const L = lampes(d, T);
  const c = (s: number, k: number) => cut(d, s, k);
  if (T >= T_MINI) return ac("malo", "malo", P_MINI, PI / 2, { ...debout(0, 2), tete: [0.1, -0.05, 0.05] }, F("grand", "haut", "cri", [0.35, -0.05]), { ouv: 2 });
  // ------------------------------------------------------------ S1 : devant le panneau, à la porte du phare
  if (en(d, T, [0, 10], [1, 0])) {
    const p: V3 = [1.3, ROC_Y, 9.0];
    const pose = debout(T, 2);
    // il lit, puis il se tourne vers nous et hausse les épaules
    const k = k01(T, t(d, 0, 15), t(d, 0, 15) + 0.45);
    pose.tete = [mel(0.95, 0, k), mel(-0.1, 0.02, k), 0.1 * k];
    pose.bg = mixM(pose.bg, [-0.75, 0.55, -1.2], k);
    pose.bd = mixM(pose.bd, [-0.75, 0.55, -1.2], k);
    return ac("malo", "malo", p, mel(0.9, 0.15, k), pose, k < 0.5 ? F("grand", "inquiet", "serre", [0.5, 0]) : F("grand", "haut", "serre", [0, 0]));
  }
  // ------------------------------------------------------------ S3 : dans la lanterne, avec Rose ; au balcon
  if (en(d, T, [2, 0], [2, 8])) {
    const p: V3 = [1.95, GAL, -1.9];
    const pose = debout(T, 3);
    pose.bg = [-0.5, 0.1, -0.9];
    const ry = versP(p, [-2, 0, -0.8]);
    pose.tete = [0, -0.12, 0];
    return ac("malo", "malo", p, ry * 0.75 + PI * -0.25, pose, F("normal", "doux", "doux", [0.4, -0.2]));
  }
  if (en(d, T, [2, 8], [2, 15])) return ac("malo", "malo", [2.2, GAL, -7.6], PI - 0.35, salue(debout(T, 2), 1, T), F("doux", "doux", "sourire"));
  if (en(d, T, [2, 15], [3, 0])) {
    const p: V3 = [1.35, GAL, -2.9];
    const q: V3 = [-1.5, 0, -2.6];
    const k = k01(T, c(2, 15) + 0.2, c(2, 15) + 0.7) * (1 - k01(T, t(d, 2, 25) - 0.1, t(d, 2, 25) + 0.4));
    const pose = debout(T, 4);
    pose.bg = mixM(pose.bg, [-0.85, 0.45, -1.1], k);
    pose.bd = mixM(pose.bd, [-0.85, 0.45, -1.1], k);
    pose.tete = [0, -0.12, 0.08 * k];
    return ac("malo", "malo", p, versP(p, [q[0], 0, q[2] - 1.4]), pose, F("grand", "haut", k > 0.4 ? "o" : "serre", [0.2, -0.2]));
  }
  // ------------------------------------------------------------ S4 : le souvenir, au crépuscule
  if (en(d, T, [3, 0], [3, 6])) {
    const u = T - c(3, 0);
    const p = lerp([34.4, QUAI_Y, 25.0], [38.6, QUAI_Y, 27.4], u / 3);
    let pose = marche(u * 7.4, 0.8);
    pose = epaule(pose, 1, "g");
    pose.tete = [0.5 * Math.sin(u * 1.4 + 0.4), 0, 0.05];
    return ac("malo", "malo", p, Math.atan2(4.2, 2.4), pose, F("plisse", "haut", "sourire", [0.3, 0]), { ouv: 0.3 + 0.2 * Math.abs(Math.sin(u * 9)) });
  }
  if (en(d, T, [3, 6], [4, 0])) {
    const ry = versP(ROCHER_M, YANIS_4);
    const pose = lampeDevant(debout(T, 2), 1);
    const joie = T >= c(3, 18);
    return ac("malo", "malo", ROCHER_M, ry, pose, joie ? F("plisse", "haut", "sourire") : F("grand", "haut", "sourire"), { lampe: L.m });
  }
  // ------------------------------------------------------------ S5 : le camion s'en va ; seul au bout du môle ; un an ; le tiroir
  if (en(d, T, [4, 0], [4, 5])) {
    const u = T - c(4, 0);
    const p: V3 = [33.2 + 0.9 * k01(T, c(4, 0) + 0.3, c(4, 0) + 1.3), QUAI_Y, 26.4];
    let pose = u > 0.3 && u < 1.2 ? marche(u * 8, 0.6) : debout(T, 2);
    pose = salue(pose, 0.75, T);
    return ac("malo", "malo", p, 0.75, pose, F("triste", "triste", "triste", [0.3, 0], true));
  }
  if (en(d, T, [4, 5], [4, 11])) return ac("malo", "malo", MALO_MOLE, FACE_BAIE + 0.1, lampeDevant(accable(T, 2), 0.92), F("triste", "triste", "serre"), { lampe: L.m });
  if (en(d, T, [4, 11], [4, 14])) {
    const p: V3 = [MAIS[0] + 1.3, 0, -1.8];
    const pose = accable(T, 3);
    pose.tete = [-0.5, 0.1, 0];
    return ac("malo", "malo", p, 0.25, pose, F("triste", "triste", "triste", [-0.5, -0.2]));
  }
  if (en(d, T, [4, 14], [4, 21])) {
    // derrière le tiroir ouvert, tourné vers nous de trois quarts
    const p: V3 = [COMMODE[0] + 1.95, 0, COMMODE[2] - 1.75];
    const jet = t(d, 4, 15) + 0.05;
    let pose = debout(T, 2);
    // le bras armé, puis il jette ; puis il pousse le tiroir
    const arme = k01(T, c(4, 14), c(4, 14) + 0.3) * (1 - k01(T, jet, jet + 0.12));
    pose.bd = mixM(pose.bd, [-2.5, 0.05, -0.7], arme);
    pose.bd = mixM(pose.bd, [-1.15, 0, -0.1], fen(T, jet, jet + 0.12, jet + 0.35, jet + 0.6));
    const pousse = fen(T, t(d, 4, 20) - 0.3, t(d, 4, 20) - 0.05, t(d, 4, 20) + 0.3, t(d, 4, 20) + 0.6);
    pose.bg = mixM(pose.bg, [-1.15, 0, -0.15], pousse);
    pose.bd = mixM(pose.bd, [-1.15, 0, -0.15], pousse);
    pose.torse = 0.1 + 0.16 * pousse;
    pose.tete = [0, 0.22, 0];
    return ac("malo", "malo", p, -0.62, pose, F("mi", "fronce", "serre", [0, 0.3]), { lampe: T < jet + 0.08 ? 0 : undefined });
  }
  if (en(d, T, [4, 21], [5, 0])) {
    const p: V3 = [MAIS[0] + 1.1, 0, 0.4];
    const k = k01(T, t(d, 4, 23) - 0.1, t(d, 4, 23) + 0.25);
    const pose = oreilles(debout(T, 2), k);
    pose.tete = [0.22 * k * Math.sin(T * 8), 0.1, 0];
    return ac("malo", "malo", p, mel(-0.9, 0.45, k), pose, k > 0.4 ? F("ferme", "fronce", "serre") : F("triste", "triste", "serre", [-0.4, 0]));
  }
  // ------------------------------------------------------------ S6 : le phare s'éteint ; il grimpe ; il crie
  if (en(d, T, [5, 0], [5, 6])) {
    if (T < c(5, 2)) {
      // « Hier soir » : il boude, adossé à la rampe, le dos tourné au phare
      const pose = boude(debout(T, 2), 1);
      pose.tete = [-0.15, 0.1, 0];
      return ac("malo", "malo", [3.4, solPhare(15.5), 15.5], 0.35, pose, F("mi", "fronce", "triste", [-0.4, 0.1]));
    }
    const a = bascules(d).e6 + 0.1;
    const k = borne((T - a) / 0.6);
    const z = mel(15.5, 7.0, k);
    const p: V3 = [mel(3.4, 0.2, k), solPhare(z), z];
    const pose = k > 0 && k < 1 ? course(k * 21) : debout(T, 2);
    if (k <= 0) pose.tete = [0, -0.45, 0];
    return ac("malo", "malo", p, Math.atan2(-3.2, -8.5), pose, F("grand", "inquiet", "serre", [0, -0.4]));
  }
  if (en(d, T, [5, 6], [5, 10]) || en(d, T, [8, 0], [8, 3])) {
    const monte = T < c(6, 0);
    const u = T - (monte ? c(5, 6) : c(8, 0));
    const a = monte ? -0.85 + 1.5 * u : 0.95 - 2.1 * u;
    const pose = course(u * (monte ? 15 : 19));
    pose.torse = monte ? 0.24 : 0.02;
    pose.tete = [0, monte ? -0.35 : 0.2, 0];
    const p = surEscalier(a);
    return ac("malo", "malo", p, monte ? a + PI / 2 : a - PI / 2, pose, monte ? F("grand", "fronce", "serre", [0, -0.3]) : F("grand", "haut", "ouvert"));
  }
  if (en(d, T, [5, 10], [6, 0])) {
    const face = versP(MALO_B, ROSE_B);
    if (T < c(5, 14)) {
      // il débouche en courant du côté est du balcon, fait le tour et se plante, dos à la mer
      const k = borne((T - c(5, 10)) / 0.85);
      const a = mel(1.65, 2.95, k);
      const r = 7.7;
      const p: V3 = k < 1 ? [Math.sin(a) * r, GAL, Math.cos(a) * r] : MALO_B;
      const kk = k01(T, c(5, 10) + 0.8, c(5, 10) + 1.1);
      return ac("malo", "malo", p, melA(a + PI / 2, face, kk), k < 1 ? course(k * 17) : debout(T, 2), F("grand", "fronce", "ouvert"));
    }
    const crie = T >= t(d, 5, 14) - 0.08 && T < f(d, 5, 18) + 0.25;
    const pose = debout(T, 2);
    const kc = fen(T, t(d, 5, 14) - 0.15, t(d, 5, 14) + 0.05, f(d, 5, 18) + 0.2, f(d, 5, 18) + 0.7);
    pose.bg = mixM(pose.bg, [-0.7, 0.62, -0.75], kc);
    pose.bd = mixM(pose.bd, [-0.7, 0.62, -0.75], kc);
    pose.torse = 0.12 * kc;
    pose.tete = [0, -0.1 * kc, 0.03 * Math.sin(T * 20) * kc];
    // « Retourne-toi » : il commence à tourner la tête
    const kt = k01(T, t(d, 5, 20) + 0.2, t(d, 5, 20) + 0.9);
    pose.tete = [mel(0, 1.05, kt), pose.tete[1], 0];
    return ac("malo", "malo", MALO_B, face, pose, crie ? F("grand", "fronce", "cri", [0, 0], true) : F("grand", "inquiet", "o", [0, 0], true), { ouv: crie ? 2 : 0 });
  }
  // ------------------------------------------------------------ S7 : il se retourne ; la petite lumière rouge
  if (en(d, T, [6, 0], [7, 15])) {
    const k = k01(T, c(6, 0) + 0.15, c(6, 0) + 1.15);
    const pose = debout(T, 2);
    const vu = T >= eclairs(d).y7on;
    pose.bg = mixM(pose.bg, [-1.0, 0.1, -0.7], k);
    pose.bd = mixM(pose.bd, [-1.0, 0.1, -0.7], k);
    pose.torse = 0.05 * k - 0.1 * sursaut(T, eclairs(d).y7on + 0.1, 9, 0.3);
    if (T >= t(d, 6, 20) - 0.3) pose.bd = mixM(pose.bd, [-1.05, -0.62, -1.75], k01(T, t(d, 6, 20) - 0.3, t(d, 6, 20) + 0.2)); // la main sur le cœur
    let face = F("grand", "inquiet", "serre", [0, 0.1], true);
    if (vu) face = F("grand", "haut", "o", [0, 0], true);
    if (T >= c(7, 0)) {
      face = F("grand", "triste", "sourire", [0, 0], true);
      pose.tete = [0.35 * k01(T, c(7, 0) + 0.2, c(7, 0) + 0.7), -0.08, 0];
    }
    return ac("malo", "malo", MALO_B, melA(versP(MALO_B, ROSE_B), FACE_BAIE, k), pose, face, { reflet: vu ? lampes(d, T).y : 0 });
  }
  // ------------------------------------------------------------ S8 : avant, il boudait ; aujourd'hui, il comprend
  if (en(d, T, [7, 27], [7, 31])) {
    const pose = boude(debout(T, 2), 1);
    pose.tete = [0.1, 0.16, 0];
    return ac("malo", "malo", [1.25, GAL, -3.1], 2.55, pose, F("mi", "fronce", "triste", [0.5, 0.2]));
  }
  if (en(d, T, [7, 34], [8, 0])) {
    const k = k01(T, c(7, 34) + 0.1, c(7, 34) + 0.45);
    const p: V3 = [mel(1.55, 0.72, k), GAL, -6.6];
    const pose = serre(k < 1 ? marche(k * 5, 0.8) : debout(T, 2), k);
    pose.tete = [-0.55 * k, 0.0, -0.12 * k];
    return ac("malo", "malo", p, -PI / 2, pose, F("ferme", "doux", "sourire", [0, 0], true));
  }
  // ------------------------------------------------------------ S9 : le tiroir ; il répond ; la joie
  if (en(d, T, [8, 3], [8, 5])) {
    const p: V3 = [COMMODE[0] + 1.95, 0, COMMODE[2] - 1.75];
    const a = c(8, 3);
    let pose = debout(T, 2);
    pose.bd = mixM(pose.bd, [-1.1, 0, -0.15], 1);
    pose.torse = 0.2;
    const k = k01(T, a + 0.3, a + 0.55);
    pose = mixP(pose, { ...debout(T, 2), bd: [-2.8, 0.15, -0.15], bg: [-0.6, 0.4, -0.8], tete: [0, -0.35, 0] }, k);
    return ac("malo", "malo", p, -0.62 + 0.5 * k, pose, F("grand", "haut", "ouvert", [0, k > 0.5 ? -0.3 : 0.3]), { lampe: T > a + 0.28 ? 0.0 : undefined });
  }
  if (T >= c(8, 5) && T < c(8, 21)) {
    const pose = lampeDevant(debout(T, 2), 1);
    pose.bg = [-1.0, 0.1, -0.7];
    let face = F("plisse", "haut", "sourire", [0, 0], true);
    if (T >= c(8, 7)) face = F("plisse", "haut", "sourire");
    const saut = T >= c(8, 15) ? Math.abs(Math.sin(T * 7)) * 0.16 : 0;
    const rire = T >= c(8, 18);
    if (rire) pose.tete = [0.12 * Math.sin(T * 5), -0.12, 0];
    return ac("malo", "malo", [MALO_B[0], GAL + saut, MALO_B[2]], FACE_BAIE, pose, face, { lampe: L.m, ouv: rire ? 0.5 : 0, reflet: Math.max(L.vueY, 0) * 0.6 });
  }
  if (T >= c(8, 21)) return ac("malo", "malo", MALO_FIN, PI - 0.25, lampeDevant(debout(T, 2), 1), F("plisse", "doux", "sourire"), { lampe: L.m });
  void ou;
  return null;
}

function rose(d: DonneesP, T: number): Act | null {
  const ou = parle(d, T, "rose");
  const c = (s: number, k: number) => cut(d, s, k);
  if (en(d, T, [2, 0], [2, 8])) {
    // elle frotte la lentille, puis se tourne vers nous sur « Rose »
    const p: V3 = [-1.6, GAL, -1.5];
    const k = k01(T, t(d, 2, 7) - 0.3, t(d, 2, 7) + 0.15);
    const pose = frotteHaut(debout(T, 5), 1, T);
    pose.tete = [mel(0.1, 1.15, k), mel(-0.25, -0.02, k), 0.06 * k];
    return ac("rose", "rose", p, versP(p, [0, 0, -0.4]) + 0.35, pose, k > 0.5 ? F("plisse", "haut", "sourire") : F("normal", "doux", "doux", [0, -0.3]), { chiffon: true });
  }
  if (en(d, T, [2, 8], [2, 15])) return ac("rose", "rose", [0.2, GAL, -7.4], PI - 0.35, epaule(debout(T, 5), 0.6, "g"), F("normal", "doux", "sourire"));
  if (en(d, T, [2, 15], [3, 0])) {
    const p: V3 = [-1.35, GAL, -2.7];
    const dit = T >= c(2, 25);
    // elle essuie ses mains, sourit ; « du bon côté » : elle regarde la baie du coin de l'œil
    const pose = debout(T, 5);
    pose.bg = [-0.95, -0.25, -1.25];
    pose.bd = [-0.95 + 0.08 * Math.sin(T * 8), -0.25, -1.25];
    const k = k01(T, t(d, 2, 29) - 0.2, t(d, 2, 29) + 0.2);
    const ry = dit ? 2.45 : versP(p, [1.5, 0, -4.0]);
    pose.tete = [mel(vers(p, ry, [1.5, 0, -2.9], 1.0), 0.15, k), -0.04, 0.07];
    const clin = T > f(d, 2, 31) + 0.05;
    return ac("rose", "rose", p, ry, pose, clin ? F("ferme", "haut", "sourire") : F("normal", "haut", ou ? "ouvert" : "sourire", [mel(0.3, -0.7, k), 0]), { ouv: ou, chiffon: true });
  }
  if (en(d, T, [4, 21], [5, 0])) {
    // elle ouvre la bouche pour dire le prénom, la main levée… et se ravise
    const p: V3 = [MAIS[0] - 1.1, 0, 0.0];
    const k = k01(T, c(4, 21) + 0.1, c(4, 21) + 0.5);
    const b = k01(T, t(d, 4, 27), t(d, 4, 27) + 0.4);
    const pose = debout(T, 5);
    pose.bd = mixM(pose.bd, [-1.15, 0.05, -0.7], k * (1 - b));
    pose.tete = [0.1, 0.18 * b, 0];
    return ac("rose", "rose", p, 0.95, pose, b > 0.5 ? F("triste", "triste", "serre", [0.4, 0.1]) : F("normal", "inquiet", "o", [0.5, 0]), { ouv: b < 0.4 && k > 0.5 ? 0.4 : 0 });
  }
  if (en(d, T, [5, 10], [7, 15])) {
    let p: V3 = ROSE_B;
    let ry = versP(ROSE_B, MALO_B);
    let pose = debout(T, 5);
    let face = F("normal", "doux", "doux", [0, 0]);
    if (T < c(5, 14)) pose.tete = [0, 0, 0];
    if (T >= t(d, 5, 19) - 0.25) {
      // le doigt tendu derrière lui, vers la baie
      const k = k01(T, t(d, 5, 19) - 0.2, t(d, 5, 19) + 0.25);
      pose = montreLoin(pose, k);
      ry = melA(ry, PI - 0.12, k * 0.7);
      pose.tete = [vers(p, ry, MALO_B, 0.8), -0.02, 0];
      face = F("normal", "haut", ou ? "ouvert" : "sourire", [0.2, 0]);
    }
    if (T >= c(6, 19)) {
      // elle est venue à côté de lui, un bras sur son épaule
      p = [-0.35, GAL, -7.45];
      ry = PI;
      pose = epaule(debout(T, 5), 1, "d");
      // face à la baie (ry = π), sa droite est à l'est : du côté de Malo
      pose.tete = [T >= c(7, 0) ? -0.5 : -0.1, 0.04, 0];
      face = F("normal", "doux", ou ? "ouvert" : "sourire", [-0.3, 0]);
    }
    return ac("rose", "rose", p, ry, pose, face, { ouv: ou });
  }
  if (en(d, T, [7, 27], [7, 31])) {
    const bas = leverBas(d, T);
    const p: V3 = [INTER[0] + 1.25, GAL, INTER[2] - 0.35];
    const pose = levier(debout(T, 5), 1, bas);
    pose.tete = [-1.1, 0.05, -0.05];
    pose.torse = 0.12 * bas;
    // du coin de l'œil, elle guette Malo
    return ac("rose", "rose", p, -PI / 2 - 0.25, pose, F("normal", "triste", "doux", [0.75, 0]));
  }
  if (en(d, T, [7, 34], [8, 0])) {
    const k = k01(T, c(7, 34) + 0.2, c(7, 34) + 0.6);
    const pose = serre(debout(T, 5), k);
    pose.tete = [0.5, 0.16 * k, 0.1 * k];
    return ac("rose", "rose", [-0.55, GAL, -6.6], PI / 2, pose, F("plisse", "doux", "sourire", [0, 0], true));
  }
  if (en(d, T, [8, 15], [8, 18])) return null; // par-dessus l'épaule de Malo : seul le bras de Rose dépassait du bord
  if (T >= c(8, 5) && T < c(8, 21)) {
    const pose = T < c(8, 7) ? debout(T, 5) : hourra(debout(T, 5), 0.85, T, 1);
    return ac("rose", "rose", [-1.35, GAL, -6.9], PI, pose, F("plisse", "haut", "sourire", [0, 0]), { ouv: T >= c(8, 18) ? 0.5 : 0 });
  }
  if (T >= c(8, 21)) return ac("rose", "rose", [5.6, GAL, -5.0], PI - 0.25, debout(T, 5), F("normal", "doux", "sourire"));
  return null;
}

/** Le camion : avancée (u) le long du quai (S5). */
export const camionX = (d: DonneesP, T: number) => {
  const u = Math.max(0, T - cut(d, 4, 0));
  return 33.6 + 1.0 * u + 0.9 * u * u;
};
export const camionVisible = (d: DonneesP, T: number) => en(d, T, [4, 0], [4, 5]);

function yanis(d: DonneesP, T: number): Act | null {
  const L = lampes(d, T);
  const c = (s: number, k: number) => cut(d, s, k);
  if (en(d, T, [3, 0], [3, 6])) {
    const u = T - c(3, 0);
    const p = lerp([35.35, QUAI_Y, 23.9], [39.55, QUAI_Y, 26.3], u / 3);
    let pose = marche(u * 7.4 + 0.5, 0.8);
    pose = epaule(pose, 0.8, "d");
    pose.tete = [-0.5 * Math.sin(u * 1.4 + 0.4), -0.05, -0.05];
    return ac("yanis", "yanis", p, Math.atan2(4.2, 2.4), pose, F("plisse", "haut", "sourire", [-0.3, 0]), { ouv: 0.3 });
  }
  if (en(d, T, [3, 6], [4, 0])) {
    const la = T >= t(d, 3, 22) - 0.1;
    return ac("yanis", "yanis", YANIS_4, versP(YANIS_4, ROCHER_M), lampeDevant(debout(T, 6), 1), la ? F("plisse", "haut", "sourire") : F("grand", "haut", "sourire"), { lampe: L.y });
  }
  if (camionVisible(d, T)) {
    const pose = salue(debout(T, 6), 1, T);
    pose.tete = [0.45, 0.02, 0];
    return ac("yanis", "yanis", [camionX(d, T) + 3.3, QUAI_Y + 0.95, 30.15], PI + 0.25, pose, F("triste", "triste", "triste", [0.4, 0], true));
  }
  if (en(d, T, [7, 15], [7, 27])) {
    const ete = T >= c(7, 21);
    const pose = lampeDevant(debout(T, 6), 1);
    if (!ete) {
      // il grelotte (pluie, neige)
      pose.torse = 0.06;
      pose.tete = [0.02 * Math.sin(T * 40), 0.06, 0];
      pose.bg = [-0.8, -0.3, -1.5];
    }
    return ac("yanis", "yanis", COLLINE, ete ? 0 : 0.03, pose, ete ? F("doux", "doux", "sourire") : F("mi", "inquiet", "serre"), { lampe: L.y });
  }
  if (en(d, T, [8, 7], [8, 10])) {
    const s = Math.abs(Math.sin(T * 7.5)) * 0.7;
    return ac("yanis", "yanis", [COLLINE[0], COL_Y + s, COLLINE[2]], 0.1 * Math.sin(T * 6), agite(debout(T, 6), 1, T), F("plisse", "haut", "sourire", [0, 0], true), { ouv: 0.7, lampe: L.y });
  }
  if (T >= c(8, 21)) return ac("yanis", "yanis", COLLINE, 0, lampeDevant(debout(T, 6), 1), F("plisse", "haut", "sourire"), { lampe: L.y });
  return null;
}

// ---------------------------------------------------------------- LES PÊCHEURS (ils retiennent leur souffle et comptent sur leurs doigts)
export const PECHEURS: V3[] = [[37.5, QUAI_Y, 29.2], [38.5, QUAI_Y, 27.9], [39.5, QUAI_Y, 26.6], [40.5, QUAI_Y, 25.3]];
const RY_PH = Math.atan2(-38, -26);
/** Les bonnets lancés (S9) : instant du lancer. */
export const lancer = (d: DonneesP) => t(d, 8, 12) + 0.15;
function pecheurs(d: DonneesP, T: number): Act[] {
  const s2 = en(d, T, [1, 0], [2, 0]);
  const s9 = en(d, T, [8, 10], [8, 15]);
  if (!s2 && !s9) return [];
  const b = bascules(d);
  return PECHEURS.map((p, i) => {
    let pose = debout(T, i * 1.7);
    let ry = RY_PH + (i - 1.5) * 0.08;
    let face = F("normal", "doux", "doux");
    const o: Partial<Act> = { v: i };
    if (s9) {
      const k = k01(T, lancer(d) - 0.25 + i * 0.05, lancer(d) + i * 0.05);
      pose = hourra(pose, k, T, i);
      pose.y = 0.12 * k * Math.abs(Math.sin(T * 9 + i));
      return ac(`pe${i}`, "pecheur", p, ry, pose, F("plisse", "haut", "sourire"), { ...o, ouv: 0.6 * k, nu: T > lancer(d) + i * 0.05 });
    }
    const souffle0 = b.e2 + 0.12 + i * 0.05;
    const souffle1 = b.r2 + 0.25 + i * 0.06;
    if (T < souffle0) {
      // il est vingt-deux heures : ils lèvent le nez vers l'horloge, puis vers le phare
      pose.tete = [vers(p, ry, [44, 0, 22], 0.8) * (1 - k01(T, t(d, 1, 2), t(d, 1, 3))) * 0.8, -0.2, 0];
      pose.bg = i % 2 ? [-0.7, 0.1, -0.9] : pose.bg;
      face = F("grand", "haut", "serre", [0, -0.3]);
    } else if (T < souffle1) {
      const kj = k01(T, souffle0, souffle0 + 0.35);
      pose = compteDoigts(pose, k01(T, t(d, 1, 7) - 0.4 + i * 0.05, t(d, 1, 7)), T, i);
      pose.tete = [0.05 * Math.sin(T * 11 + i), T < c1(d) ? 0.02 : -0.06, 0];
      const n = Math.floor(mel(1, 10.99, borne((T - t(d, 1, 8)) / Math.max(0.3, t(d, 1, 11) + 0.1 - t(d, 1, 8)))));
      o.doigts = T < t(d, 1, 8) ? 1 : n;
      o.joues = kj;
      face = i === 1 ? F("peur", "inquiet", "serre", [0, 0]) : i === 3 ? F("plisse", "fronce", "serre") : F("grand", "haut", "serre", [0, -0.1]);
    } else {
      // ils soufflent, puis reprennent comme si de rien n'était
      const u = T - souffle1;
      const s = fen(u, 0, 0.1, 0.45, 0.7);
      pose.torse = 0.22 * s;
      pose.tete = [0, 0.1 * s - 0.1 * (1 - s), 0];
      face = s > 0.4 ? F("ferme", "doux", "ouvert") : F("mi", "doux", i % 2 ? "doux" : "o", [i % 2 ? 0.6 : -0.6, -0.4]);
      const r = k01(u, 0.7, 1.1);
      ry = melA(ry, [2.6, 3.4, 2.9, 3.9][i], r);
      if (i === 0) pose.bd = mixM(pose.bd, [-1.2 + 0.25 * Math.sin(T * 5), 0, -0.8], r); // il ravaude
      if (i === 1) pose.bg = mixM(pose.bg, [-1.55, -0.45, -1.9], r); // il boit son café
      if (i === 2) pose.bd = mixM(pose.bd, [0.25, 0.55, -1.5], r); // une main sur la hanche, il sifflote
      if (i === 3) {
        pose.bg = mixM(pose.bg, [-1.0 + 0.3 * Math.sin(T * 6), 0.1, -0.5], r);
        pose.bd = mixM(pose.bd, [-1.0 - 0.3 * Math.sin(T * 6), 0.1, -0.5], r); // il tire un cordage
      }
    }
    return ac(`pe${i}`, "pecheur", p, ry, pose, face, o);
  });
}
const c1 = (d: DonneesP) => cut(d, 1, 12);

/** Tous les personnages présents à l'instant T. */
export function acteurs(d: DonneesP, T: number): Act[] {
  if (T >= T_MINI) return [malo(d, T)!];
  const out: Act[] = [];
  for (const a of [malo(d, T), rose(d, T), yanis(d, T)]) if (a) out.push(a);
  out.push(...pecheurs(d, T));
  return out;
}
export function acteur(d: DonneesP, T: number, id: string): Act | undefined {
  if (id === "malo") return malo(d, T) ?? undefined;
  if (id === "rose") return rose(d, T) ?? undefined;
  if (id === "yanis") return yanis(d, T) ?? undefined;
  return pecheurs(d, T).find((a) => a.id === id);
}
/** Bout de la lampe tenue par un acteur (monde) : là où naît la lumière rouge. */
export function boutLampe(a: Act): V3 {
  return pt(repereMain(a), [0, -1.38, 0]);
}
export const repereMain = (a: Act): M4 => squelette(a.p, a.ry, a.pose, a.ech, a.rx ?? 0).coudeD;

// ================================================================== Ce qui change dans le décor
/** Le grand levier : 0 = en haut (allumé), 1 = abaissé (éteint). */
export const leverBas = (d: DonneesP, T: number) => {
  if (en(d, T, [7, 27], [7, 31])) return k01(T, bascules(d).e8b - 0.32, bascules(d).e8b);
  return 1 - allume(d, T);
};
/** La porte du phare (0 fermée, 1 ouverte). */
export const porteOuverte = (d: DonneesP, T: number) => (en(d, T, [5, 0], [5, 6]) ? k01(T, bascules(d).e6 + 0.75, bascules(d).e6 + 1.0) : 0);
/** Le tiroir de la commode (0 fermé, 1 ouvert). */
export function tiroir(d: DonneesP, T: number): number {
  if (en(d, T, [4, 14], [4, 21])) return 1 - k01(T, t(d, 4, 20) - 0.2, t(d, 4, 20) + 0.02);
  if (en(d, T, [8, 3], [8, 5])) return k01(T, cut(d, 8, 3) + 0.02, cut(d, 8, 3) + 0.22);
  return 0;
}
/** La lampe hors des mains : en vol vers le tiroir, ou posée dedans. */
export function lampeLibre(d: DonneesP, T: number): { p: V3; r: V3 } | null {
  const fond: V3 = [COMMODE[0] - 0.15 + 0.85 * tiroir(d, T), TIROIR_Y + 0.01, COMMODE[2] - 0.1];
  if (en(d, T, [4, 14], [4, 21])) {
    const j = t(d, 4, 15) + 0.13;
    if (T < j) return null;
    const k = borne((T - j) / 0.28);
    const a: V3 = [COMMODE[0] + 1.05, 2.2, COMMODE[2] - 0.7];
    const p = lerp(a, fond, k);
    p[1] += 0.35 * Math.sin(k * PI);
    return { p, r: [0.2 * (1 - k), 0.5, PI / 2 + 5 * (1 - k)] };
  }
  if (en(d, T, [8, 3], [8, 5]) && T < cut(d, 8, 3) + 0.28) return { p: fond, r: [0, 0.5, PI / 2] };
  return null;
}
/** Temps qu'il fait sur la colline de Yanis (S8) et dans le monde. */
export type Meteo = "clair" | "pluie" | "neige" | "ete";
export function meteo(d: DonneesP, T: number): Meteo {
  if (en(d, T, [4, 0], [5, 0]) || en(d, T, [7, 15], [7, 18])) return "pluie";
  if (en(d, T, [7, 18], [7, 21])) return "neige";
  if (en(d, T, [7, 21], [7, 27])) return "ete";
  return "clair";
}
/** Le calendrier (S5) : mois affiché (0..12, partie entière) — un an en une seconde. */
export const mois = (d: DonneesP, T: number) => mel(0, 11.9, borne((T - cut(d, 4, 11) - 0.05) / Math.max(0.4, cut(d, 4, 14) - cut(d, 4, 11) - 0.2)));
void PANNEAU;
void tr;
