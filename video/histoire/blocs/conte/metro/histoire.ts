/**
 * « Avec papa, on prend l'petit déj ensemble… deux secondes par jour » (metro) — découpage calé sur les mots, événements nommés, positions des lieux. PUR.
 * Repère de la rame : x = la voie (elle avance vers +x), +z = le côté du quai, plancher et quai à y = 0. `gare(d, T)` = où est la station par rapport à la rame,
 * `rameX(d, T)` = où est la rame par rapport au quai. L'EXPLICATION est visible dès « il a mis une nappe » : le gros livre CONDUIRE UN MÉTRO près du bol.
 */
import { cut, dit, f, horloge, t, N, type Donnees } from "../atelier/temps";
import { borne, k01, lisse, mel, type V3 } from "../fleurs/poses";
export { N, cut, dit, f, t, type Donnees };

export const DECOUPE = [
  ["trinque", 0, 0], ["vitre", 0, 3], ["part", 0, 7],
  ["nuit", 1, 0], ["leve", 1, 7], ["croise", 1, 19],
  ["mot", 2, 0], ["lit", 2, 9],
  ["rame", 3, 0], ["fermee", 3, 5], ["noire", 3, 16],
  ["lampe", 4, 4], ["pere", 4, 8],
  ["pfiou", 5, 4],
  ["matins", 6, 0], ["duo", 6, 6], ["cafe", 6, 10], ["nappe", 6, 13], ["moustache", 6, 20], ["wagon", 6, 26],
  ["lundi", 7, 0], ["front", 7, 10],
  ["mercredi", 8, 0], ["roue", 8, 4], ["arret", 8, 5],
  ["voix", 9, 0], ["reveil", 9, 6],
  ["lui", 10, 0], ["cabine", 10, 10], ["rails", 10, 14],
  ["bols", 11, 0],
  ["question", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];
export const seg = (d: Donnees, T: number): Plan => H.seg(d, T);
export const ECH = { jade: 0.8, papa: 1.04, mamie: 0.92, journal: 1.0, livreur: 1.05, etudiante: 0.97, musicien: 1.03, col1: 0.78, col2: 0.76, bebe: 0.4 };

const calc = (d: Donnees) => {
  const c = Object.fromEntries(DECOUPE.map(([p, s, k]) => [p, cut(d, s, k)])) as Record<Plan, number>;
  return {
    c, /** les deux récipients se touchent à travers la vitre */ tinte: 0.42, /** la rame repart à toute vitesse */ file: t(d, 0, 6) + 0.12,
    /** il lève les yeux vers nous, tout seul */ seul: c.part + 0.55,
    /** la clé tourne ; l'étincelle */ cle: [c.nuit + 0.35, c.nuit + 1.15, c.nuit + 1.95],
    /** elle se lève ; la porte ; il rentre */ debout: t(d, 1, 9) - 0.25, sort: t(d, 1, 10) + 0.1, rentre: t(d, 1, 13) - 0.1, soir: cut(d, 1, 14), dort: t(d, 1, 17),
    /** les deux portes claquent ensemble */ clac: t(d, 1, 25) + 0.02,
    /** l'aimant claque sur le mot */ aimant: t(d, 2, 8) + 0.1, /** la lampe s'arrête sur le mot ; son visage */ arret: t(d, 2, 10) - 0.1, visage: cut(d, 2, 11) - 0.05,
    /** la lueur arrive ; elle la voit */ lueur: t(d, 4, 2) - 0.15, voit: t(d, 4, 4) - 0.1, 
    /** la table apparaît sous la lampe */ table: t(d, 4, 6) - 0.06, /** il lève son bol ; santé ! */ leve: t(d, 4, 13) - 0.35, sante: t(d, 5, 3) + 0.05, /** la vitre redevient noire */ pfiou: t(d, 5, 5) - 0.08, fini: t(d, 5, 6),
    /** la nappe vole */ nappe: t(d, 6, 17) - 0.1, posee: t(d, 6, 19) + 0.12, moust: t(d, 6, 23), /** tout le wagon */ tous: t(d, 6, 30) - 0.2, hourra: t(d, 6, 34) + 0.02,
    /** le noir revient ; les gobelets retombent un par un */ rien: t(d, 7, 5), noir: t(d, 7, 6), baisse: t(d, 7, 8), /** le front contre la vitre */ front: t(d, 7, 13) - 0.35,
    /** ça freine ; la roue ; l'arrêt */ secoue: t(d, 8, 3) - 0.12, stop: t(d, 8, 6) + 0.12, /** les portes s'ouvrent */ ouvre: t(d, 8, 8) - 0.05,
    /** elle reconnaît la voix */ reconnait: t(d, 9, 5) - 0.1, /** la station se réveille */ reveil: t(d, 9, 6) + 0.25, cinq: cut(d, 9, 6),
    /** la porte de la cabine */ porteC: cut(d, 10, 0) - 0.05, court: cut(d, 10, 0) + 0.55, saute: cut(d, 10, 4) + 0.1,
    /** la lumière du jour */ jour: t(d, 10, 18), /** la caméra recule sur les deux dos */ dos: cut(d, 11, 2), la: t(d, 11, 4), demande: t(d, 12, 0), tend: t(d, 12, 6) - 0.2,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ La rame
/** Grande fenêtre du milieu (x = 0) : plan de la vitre, bas, haut, largeur. */
export const VIT = { z: 2.2, y0: 1.18, y1: 3.14, l: 3.5 };
export const HP = 3.95, PAS = 7.2, PORTE = 3.6, BOUT = 12.2;
/** Bord du quai, mur du fond, demi-longueur de la station. */
export const QUAI = 2.74, FOND = 10.6, LONG = 17;
/** Jade à sa fenêtre. */
export const JADE_F: V3 = [0, 0, 1.5];
/** La petite table de papa : tout près le jour de l'image 0, plus loin la première fois. */
export const TAB: Record<string, V3> = { pres: [0.72, 0, 3.4], loin: [0.62, 0, 5.2], mid: [0.62, 0, 4.9], /** le jour où tout le wagon trinque */ wag: [-0.38, 0, 3.4] };
/** Où il est assis, par rapport au centre de sa table (il regarde la voie). */
export const PAPA_D: V3 = [-1.08, 0, 0.3];
/** Grande table du réveil. */
export const BANQ = { x0: -9.6, x1: 7.6, z: 6.35, l: 2.0, h: 1.14 };
/** L'horloge arrêtée (minutes depuis midi) : sept heures dix. */
export const HORLOGE_0 = 430;
/** Porte de la cabine de conduite, au bout de la rame, côté quai. */
export const CAB_X = 10.65;

// ------------------------------------------------------------------ Vitesses
/** Position de la rame le long du quai (plans vus du quai). */
export function rameX(d: Donnees, T: number): number {
  const e = E(d), s = seg(d, T);
  if (s === "trinque" || s === "vitre") { const u = Math.max(0, T - e.file), a = Math.max(0, 1 - T / e.tinte); return 0.28 + 0.1 * T - 0.55 * a ** 1.6 + 13 * u * u; } // la vitre de Jade arrive en vitesse, s'aligne sur papa au moment où les bols tintent, puis file
  if (s === "fermee") { const [a] = H.bornes(d, s); return -46 + 15 * (T - a - 0.15); }
  return 0;
}
/** Position de la station vue de la rame (plans dans la rame) ; null = dans le tunnel. */
export function gare(d: Donnees, T: number): number | null {
  const s = seg(d, T), k = H.k(d, T), e = E(d);
  if (s === "lampe") return 0.25;
  if (s === "vitre") return -rameX(d, T);
  if (s === "arret") return T < e.stop ? 1.7 * ((e.stop - T) / (e.stop - e.c.arret)) ** 2 : 0;
  if (s === "pere") return mel(0.25, -0.15, k) - 9 * Math.max(0, T - e.pfiou + 0.45) ** 2;
  if (s === "matins") { const u = 1 - 2 * borne(k * 1.02); return 8.5 * Math.sign(u) * Math.abs(u) ** 3.6 + 0.3 * u + 0.75; }
  if (s === "wagon" || s === "lundi") return mel(0.3, -0.3, k);
  if (s === "voix") return 0;
  return null;
}
/** Vitesse apparente (u/s) : poignées, lampes du tunnel, bruit. */
export function vitesse(d: Donnees, T: number): number {
  const s = seg(d, T), e = E(d);
  if (s === "voix") return 0;
  if (s === "mercredi") return mel(13, 11, k01(T, e.secoue, e.c.roue));
  if (s === "roue") return mel(11, 3, borne((T - e.c.roue) / (e.c.arret - e.c.roue)));
  if (s === "arret") return T < e.stop ? 3.4 * (e.stop - T) / (e.stop - e.c.arret) : 0;
  return 13;
}
/** Chemin parcouru depuis le début du plan (défilement du tunnel). */
export function chemin(d: Donnees, T: number): number {
  const [a] = H.bornes(d, seg(d, T)); let x = 0;
  for (let u = a; u < T; u += 1 / 60) x += vitesse(d, u) / 60;
  return x;
}
/** Instant entre deux images de la vidéo : réservé aux miniatures (pas d'accroche, pose et table préparées pour elles). */
export const horsGrille = (T: number): boolean => Math.abs(T * 30 - Math.round(T * 30)) > 0.02;
/** Angle des poignées (balancement le long de la voie) ; > 0 : elles partent vers l'avant. */
export function balance(d: Donnees, T: number, g = 0): number {
  const e = E(d), s = seg(d, T);
  const repos = 0.07 * Math.sin(T * 5.2 + g * 0.6) + 0.03 * Math.sin(T * 8.3 + g);
  if (s === "mercredi") return repos + 0.62 * k01(T, e.secoue, e.secoue + 0.4);
  if (s === "arret") { const u = T - e.stop; return u < 0 ? 0.78 + 0.05 * Math.sin(T * 17 + g) : 0.78 * Math.exp(-u / 0.55) * Math.cos(u * 7.5); }
  if (s === "voix") return 0.012 * Math.sin(T * 1.4 + g);
  return repos;
}
/** La rame penche (rad) quand tout le wagon est du même côté. */
export const penche = (d: Donnees, T: number): number => { const s = seg(d, T); return s === "wagon" ? 0.035 * k01(T, E(d).tous - 0.2, E(d).tous + 0.5) + 0.012 * Math.sin(T * 9) * k01(T, E(d).hourra - 0.1, E(d).hourra + 0.1) : 0; };
/** L'enseigne du quai tourne sur elle-même quand la station se réveille : FERMÉ (0) → OUVERT (π). */
export const tourne = (d: Donnees, T: number): number => { const s = seg(d, T); if (s === "lui" || s === "question") return Math.PI; if (s !== "reveil") return 0; const u = borne((T - E(d).reveil - 0.72) / 1.25); return Math.PI * 5 * (1 - (1 - u) ** 2.4); };
/** Ouverture des portes du quai (0..1). */
export const portes = (d: Donnees, T: number): number => { const s = seg(d, T), e = E(d); return s === "arret" ? k01(T, e.ouvre, e.ouvre + 0.75) : ["voix", "reveil", "lui", "question"].includes(s) ? 1 : 0; };
/** Front de la vague de néons (x le long du quai) : part de l'arrière, file jusqu'au bout. */
export const vague = (d: Donnees, T: number): number => { const s = seg(d, T); return s === "reveil" ? -11 + 17 * Math.max(0, T - E(d).reveil) ** 1.05 : ["lui", "question"].includes(s) ? 99 : -99; };
export const eveil = (d: Donnees, T: number): number => (seg(d, T) === "reveil" ? lisse(borne((T - E(d).reveil) / 1.7)) : 1);
