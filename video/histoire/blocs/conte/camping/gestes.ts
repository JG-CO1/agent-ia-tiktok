/**
 * « Les tentes se souviennent » (camping-ombres) — LES GESTES : une seule fonction par geste, la même pour le vrai Marc, son ombre, les trois ombres de l'effet et Alma.
 * PUR. `u` = secondes depuis le début du geste ; chaque montée et chaque descente dure au moins 0,25 s : aucune pose ne saute. Un geste = un calque posé sur une pose de repos.
 */
import { PI, borne, k01, lisse, mel, mixM, pt, squelette, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { brasVers } from "../physique/mouvement";

const T0 = squelette([0, 0, 0], 0, { bg: [0], bd: [0], jg: [0], jd: [0] });
/** Bras dont la main touche un point du buste (repère du torse : cou à y = 1, visage vers +z, droite à x < 0). */
const vers = (cote: "g" | "d", p: V3): Mb => brasVers(T0, cote, [p[0], p[1] + 0.95, p[2]]).m;
/** `vise` : la main droite suit un point de la TÊTE (repère de la tête : visage vers +z, droite à x < 0), même quand elle s'incline ; `index` : doigt tendu 0..1 ; `pouce` : pouce levé ; `ouverte` : main à plat ; `lun` : montée des lunettes. */
export type Calque = { k: number; vise?: V3; ouverte?: number; bd?: Mb; bg?: Mb; torse?: number; tete?: [number, number, number]; index?: number; pouce?: number; lun?: number; avance?: number };
const RIEN: Calque = { k: 0 };

/** 1. Il remonte ses lunettes du bout du doigt, par le coin de la monture (jamais devant l'œil). */
export const D_LUNETTES = 1.1;
export function lunettes(u: number): Calque {
  if (u <= 0 || u >= D_LUNETTES) return RIEN;
  const k = k01(u, 0, 0.34) * (1 - k01(u, 0.72, D_LUNETTES)), p = k01(u, 0.34, 0.6);
  return { k, vise: [-0.5, mel(0.2, 0.29, p), 0.5], tete: [0, mel(0.14, -0.1, p), 0], torse: 0.02, index: k, lun: mel(-0.055, 0, k01(u, 0.34, 0.6)) };
}
/** Descente de la monture AVANT le geste : elle a glissé sur le nez, il la remonte. */
export const glisse = (u: number): number => (u < 0.34 ? -0.055 * k01(u, -1.4, -0.4) : u < D_LUNETTES ? -0.055 * (1 - k01(u, 0.34, 0.6)) : 0);

/** 2. La main dans les cheveux : elle gratte l'arrière du crâne, le coude en l'air. `tient` = durée du grattage. */
export function cheveux(u: number, tient = 1.0): Calque {
  const fin = 0.36 + tient; if (u <= 0 || u >= fin + 0.38) return RIEN;
  const k = k01(u, 0, 0.36) * (1 - k01(u, fin, fin + 0.38)), g = 0.13 * Math.sin(u * 15);
  return { k, vise: [-0.4, 0.84 + 0.2 * g, -0.12 + g], ouverte: k, tete: [0, 0.26, 0.12], torse: 0.07 };
}
/** 3. Le pouce levé, bras tendu, un petit coup de menton. */
export function pouce(u: number, tient = 0.4): Calque {
  const fin = 0.32 + tient; if (u <= 0 || u >= fin + 0.3) return RIEN;
  const k = k01(u, 0, 0.32) * (1 - k01(u, fin, fin + 0.3)), r = 0.09 * Math.sin(borne((u - 0.32) / 0.3) * PI);
  return { k, bd: [-1.5 - r, 0, -0.12], tete: [0, -0.12 + 1.4 * r, 0], torse: 0.05, pouce: k };
}
/** 4. Le check raté : la main se lève, part, ne rencontre personne ; le corps suit et il se rattrape. */
export const D_CHECK = 1.55;
export function check(u: number, rate = true): Calque {
  if (u <= 0 || u >= D_CHECK) return RIEN;
  const k = k01(u, 0, 0.36) * (1 - k01(u, 1.15, D_CHECK)), f = k01(u, 0.46, 0.76), r = rate ? k01(u, 0.66, 0.92) * (1 - k01(u, 0.98, 1.4)) : 0;
  return { k, bd: [mel(-2.75, rate ? -1.0 : -1.75, f), 0, mel(-0.35, -0.08, f)], bg: rate ? [mel(0, 0.75, r), 0.5 * r, -0.4] : undefined, ouverte: k, torse: 0.06 + 0.42 * r, tete: [0, -0.1 - 0.12 * r, 0], avance: 0.3 * r };
}
/** 5. La main sur le front : « n'importe quoi ». Elle claque, reste collée, la tête se secoue. `tient` = durée collée. */
export const T_FRONT = 0.4;
export function front(u: number, tient = 0.6): Calque {
  const fin = T_FRONT + tient; if (u <= 0 || u >= fin + 0.4) return RIEN;
  const k = k01(u, 0, T_FRONT) * (1 - k01(u, fin, fin + 0.4)), c = k01(u, T_FRONT - 0.05, T_FRONT + 0.22), s = 0.07 * Math.sin((u - T_FRONT) * 9) * k01(u, T_FRONT + 0.2, T_FRONT + 0.45);
  return { k, vise: [-0.46, 0.78, 0.42], ouverte: k, tete: [s, mel(-0.16, 0.3, c), 0], torse: mel(-0.02, 0.17, c) };
}
/** 6. « Non » de la tête. */
export function non(u: number, d = 1.0): Calque {
  if (u <= 0 || u >= d) return RIEN;
  const k = fenetre(u, d, 0.25); return { k, tete: [0.42 * Math.sin(u * 10), 0.12, 0] };
}
/** 7. La main tendue, paume ouverte (« je voulais te dire… », « si un jour… »). */
export function tend(u: number, tient = 1.0): Calque {
  const fin = 0.4 + tient; if (u <= 0 || u >= fin + 0.4) return RIEN;
  return { k: k01(u, 0, 0.4) * (1 - k01(u, fin, fin + 0.4)), bd: [-1.05 + 0.05 * Math.sin(u * 3), 0.05, -0.55], ouverte: 1, tete: [0, 0.04, 0], torse: 0.1 };
}
/** 8. La main sur le cœur, la tête basse (« je suis pas loin »). */
export function coeur(u: number, tient = 1.0): Calque {
  const fin = 0.45 + tient; if (u <= 0 || u >= fin + 0.45) return RIEN;
  return { k: k01(u, 0, 0.45) * (1 - k01(u, fin, fin + 0.45)), bd: vers("d", [-0.12, 0.66, 0.42]), ouverte: 1, tete: [0, 0.24, 0], torse: 0.09 };
}
const fenetre = (u: number, d: number, m: number): number => lisse(borne(u / m)) * (1 - lisse(borne((u - d + m) / m)));

/** Pose de repos + calques (le poids de chacun fait la transition). Les mains qui visent la tête sont résolues à la fin, sur la pose complète. */
export type Joue = { pose: Pose; index: number; pouce: number; ouverte: number; lun: number; avance: number };
export function jouer(base: Pose, C: Calque[]): Joue {
  let p: Pose = { ...base }, index = 0, pc = 0, lun = 0, avance = 0, ouverte = 0; const V: Calque[] = [];
  for (const c of C) {
    if (c.k <= 0.001) continue;
    const t = p.tete ?? [0, 0, 0], q = c.tete;
    p = { ...p, bd: c.bd ? mixM(p.bd, c.bd, c.k) : p.bd, bg: c.bg ? mixM(p.bg, c.bg, c.k) : p.bg, torse: (p.torse ?? 0) + (c.torse ?? 0) * c.k, tete: q ? [t[0] * (1 - 0.7 * c.k) + q[0] * c.k, t[1] * (1 - 0.7 * c.k) + q[1] * c.k, (t[2] ?? 0) + q[2] * c.k] : t };
    if (c.vise) V.push(c); index = Math.max(index, c.index ?? 0); pc = Math.max(pc, c.pouce ?? 0); ouverte = Math.max(ouverte, (c.ouverte ?? 0) * c.k); lun = Math.min(lun, c.lun ?? 0); avance = Math.max(avance, c.avance ?? 0);
  }
  if (V.length) { const sq = squelette([0, 0, 0], 0, p); for (const c of V) { const m = brasVers(sq, "d", pt(sq.tete, c.vise!)).m; p = { ...p, bd: mixM(p.bd, m[0] > 1 ? ([m[0] - 2 * PI, m[1], m[2]] as Mb) : m /* derrière la tête : on passe par le haut, jamais par le dos */, c.k) }; } }
  return { pose: p, index, pouce: pc, ouverte, lun, avance };
}
