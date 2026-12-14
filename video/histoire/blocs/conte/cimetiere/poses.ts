/**
 * « Dans ce cimetière, les morts peuvent refuser leur enterrement » (cimetiere) — squelette en blocs et poses. Fichier PUR (maths seulement).
 * Squelette, maths et poses de base du monde « projection » (≈ 3 u de haut, bassin à 0,95) ; ce fichier ajoute : creuser à la pelle (cycle),
 * appui sur la pelle, lampe torche tenue devant soi, lanterne au bout du bras, agenouillé (poser une fleur), reculer en se protégeant,
 * arroser, retenir les cordes du cercueil, expliquer en montrant les tombes, casquette ôtée contre la poitrine.
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../projection/poses";

export { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Le dos voûté du vieux fossoyeur (s'ajoute à toute pose). */
export function voute(p: Pose, k = 0.16): Pose {
  return { ...p, torse: (p.torse ?? 0) + k, tete: [p.tete?.[0] ?? 0, (p.tete?.[1] ?? 0) - k * 0.6, p.tete?.[2] ?? 0] };
}
/** Debout, appuyé sur le manche de la pelle (main droite haute). */
export function appuiPelle(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bd = [-0.55, 0.05, -0.75];
  p.bg = [-0.35, 0.05, -0.9];
  return p;
}
/**
 * Creuser : `u` ∈ [0 ; 1[ dans le cycle (enfoncer, soulever, jeter de côté). Renvoie la pose ; la pelle suit l'avant-bras droit.
 */
export function creuse(u: number): Pose {
  const a = lisse(u / 0.35);
  const b = lisse((u - 0.35) / 0.3);
  const c = lisse((u - 0.65) / 0.25);
  const torse = mel(mel(0.2, 0.55, a), 0.15, Math.max(b, 0)) + 0.1 * c;
  const bras = (k: number): Mb => [mel(mel(-0.6, -0.45, a), -1.35, b) + 0.35 * c, mel(0.05, 0.3 * k, c), mel(-0.35, -0.6, b)];
  return { y: -0.06 * a, torse, roulis: -0.12 * c, tete: [0.2 * c, 0.25, 0], bd: bras(1), bg: [mel(-0.8, -1.25, b), 0.1, -0.9], jg: [-0.35, 0.05, 0.4], jd: [0.18, 0.02, 0.1] };
}
/** Lampe torche tenue devant soi, bras droit tendu (dir. un peu vers le bas). `baisse` 0..1 vise plus bas. */
export function torche(p: Pose, baisse = 0.3): Pose {
  return { ...p, bd: [mel(-1.35, -0.85, baisse), -0.08, -0.2] };
}
/** Lanterne tenue au bout du bras gauche, avant-bras en avant. */
export function lanterne(p: Pose): Pose {
  return { ...p, bg: [-0.45, 0.12, -0.95] };
}
/** Agenouillé (genou droit au sol) ; `k` 0 debout → 1 à genoux ; bras droit qui pose quelque chose devant (`pose` 0..1). */
export function agenouille(T: number, k: number, pose = 0): Pose {
  const a = debout(T, 0.4);
  const b: Pose = { y: -0.4, torse: 0.22, tete: [0, 0.3, 0], jg: [-1.5, 0.06, 1.5], jd: [0.1, -0.04, 1.6], bg: [-0.3, 0.12, -0.7], bd: [mel(-0.45, -1.05, pose), -0.05, mel(-0.6, -0.15, pose)] };
  return mixP(a, b, lisse(k));
}
/** Reculer en se protégeant le visage (`k` 0..1). */
export function protege(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return mixP(p, { ...p, torse: -0.12, tete: [0, -0.15, 0], bg: [-1.95, -0.35, -1.7], bd: [-1.85, -0.3, -1.75] }, k);
}
/** Arroser : bras droit tendu, arrosoir incliné. */
export function arrose(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bd = [-0.75 + 0.04 * Math.sin(T * 2 + g), 0.05, -0.35];
  p.bg = [0.1, 0.1, -0.4];
  p.torse = 0.1;
  p.tete = [0, 0.35, 0];
  return p;
}
/** Retenir les cordes du cercueil (deux bras en avant, un peu bas), `k` = avancement de la descente. */
export function cordes(T: number, k: number): Pose {
  const p = debout(T, 0.2);
  p.bg = [-0.85 + 0.25 * k, -0.05, -0.55];
  p.bd = [-0.85 + 0.25 * k, -0.05, -0.55];
  p.torse = 0.12 + 0.12 * k;
  p.jg = [-0.2, 0.06, 0.25];
  p.jd = [0.15, 0.06, 0.1];
  return p;
}
/** Explique en marchant : bras droit qui montre de côté, à intervalles. `k` = force du geste. */
export function explique(p: Pose, T: number, k: number): Pose {
  if (k <= 0.001) return p;
  const s = 0.5 + 0.5 * Math.sin(T * 2.3);
  return { ...p, bd: mixM(p.bd, [-1.25 - 0.2 * s, 0.75, -0.35], k), bg: mixM(p.bg, [-0.5, 0.1, -0.9 - 0.3 * s], k * 0.6) };
}
/** Casquette ôtée, tenue des deux mains contre la poitrine ; tête baissée. */
export function casquetteOtee(T: number, k: number): Pose {
  const p = debout(T, 0.7);
  const b: Pose = { ...p, torse: 0.2, tete: [0, 0.45, 0], bg: [-0.95, -0.45, -1.75], bd: [-0.95, -0.45, -1.75] };
  return mixP(p, b, k);
}
/** Assise sur un banc, mains jointes sur les genoux (la veuve), mouchoir qui monte aux yeux de temps en temps. */
export function veuve(T: number, h: number): Pose {
  const p = assis(T, h, 0.8);
  const u = 0.5 + 0.5 * Math.sin(T * 0.7);
  const k = lisse((u - 0.7) / 0.25);
  p.bd = mixM([-0.65, -0.25, -1.1], [-1.7, -0.45, -2.3], k);
  p.bg = [-0.6, -0.2, -1.0];
  p.tete = [0.18 * Math.sin(T * 0.4), 0.25 - 0.15 * k, 0];
  p.torse = 0.12;
  return p;
}
