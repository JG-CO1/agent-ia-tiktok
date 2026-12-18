/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — squelette en blocs et poses. Fichier PUR.
 * Squelette et poses de base du monde « projection » (≈ 3 u de haut, bassin à 0,95) ; ce fichier ajoute : la main posée sur une plaque
 * ou sur le verre (avec tremblement), la lampe torche tenue, les mains devant la bouche (elle pleure), la main sur la poitrine de
 * quelqu'un, la main tenue (mère et enfant), l'escorte (main sur l'épaule), le sursaut de l'alarme.
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, accable, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../projection/poses";

export { G, HANCHE, PI, accable, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Main droite tendue à hauteur de poitrine (poser la main sur une plaque, sur le verre) ; `tremble` fait frémir la main. */
export function mainDevant(p: Pose, k: number, T = 0, tremble = 0, haut = 0): Pose {
  if (k <= 0.001) return p;
  const f = tremble * 0.05 * Math.sin(T * 31) * Math.sin(T * 7.3 + 1);
  return { ...p, bd: mixM(p.bd, [-1.25 - haut + f, -0.18, -0.5 + f], k) };
}
/** Main gauche tendue devant (même geste, de l'autre main). */
export function mainDevantG(p: Pose, k: number, T = 0, tremble = 0, haut = 0): Pose {
  if (k <= 0.001) return p;
  const f = tremble * 0.05 * Math.sin(T * 29) * Math.sin(T * 6.1 + 2);
  return { ...p, bg: mixM(p.bg, [-1.25 - haut + f, -0.18, -0.5 + f], k) };
}
/** Lampe torche tenue main gauche, faisceau vers le sol devant. */
export function torche(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.75, 0.12, -0.55], k) };
}
/** Torche levée (on éclaire devant soi, loin). */
export function torcheHaute(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.3, 0.1, -0.25], k) };
}
/** Les deux mains devant la bouche (elle pleure). */
export function mainsBouche(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, G.bouche(), k), bd: mixM(p.bd, G.bouche(), k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.18, k), 0] };
}
/** Une main sur le cœur (la sienne). */
export function mainCoeur(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.05, -0.62, -1.75], k) };
}
/** Tenir la main de quelqu'un à côté (bras gauche un peu écarté, vers le bas). */
export function tientMainG(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.2, 0.42, -0.1], k) };
}
export function tientMainD(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-0.2, 0.42, -0.1], k) };
}
/** Escorte : main droite sur l'épaule de quelqu'un devant/à côté. */
export function escorte(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.35, -0.55, -0.6], k) };
}
/** Sursaut (alarme) : `k` 0..1, épaules qui montent, bras écartés, buste en arrière. */
export function sursautP(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, y: (p.y ?? 0) + 0.06 * k, torse: mel(p.torse ?? 0, -0.16, k), bg: mixM(p.bg, [-0.5, 0.8, -0.6], k), bd: mixM(p.bd, [-0.5, 0.8, -0.6], k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, -0.2, k), 0] };
}
/** Regarder en l'air (les vitrines, le gyrophare). */
export function leveYeux(p: Pose, k: number, cote = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, tete: [mel(p.tete?.[0] ?? 0, cote, k), mel(p.tete?.[1] ?? 0, -0.45, k), 0] };
}
/** Assis bien droit (banc), mains sur les genoux, un objet tenu (casquette) dans les deux mains. */
export function assisTient(T: number, h: number): Pose {
  const p = assis(T, h, 0.3);
  p.bg = [-0.75, -0.25, -1.0];
  p.bd = [-0.75, -0.25, -1.0];
  p.torse = 0.12;
  p.tete = [0, 0.3, 0];
  return p;
}
/** Bras croisés (gardien qui surveille). */
export function croise(p: Pose): Pose {
  return { ...p, bg: G.croise(), bd: G.croise() };
}
/** Montrer du doigt (le guide montre les vitrines). */
export function montre(p: Pose, k: number, r = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-2.1 + r, -0.3, -0.1], k) };
}
