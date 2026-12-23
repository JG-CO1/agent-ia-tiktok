/**
 * « Planétarium » — PUR : découpage calé sur les mots, dimensions de la salle ronde, de l'échelle, des étoiles, et l'horloge des deux cents téléphones.
 * Repères : la boule-projecteur est au centre (0, 0) ; azimut 0 = +z ; la porte est à l'azimut 180 (−z) ; l'échelle roulante monte de l'allée 140 vers le milieu du dôme.
 * 1 u ≈ 0,6 m. Le ciel est un demi-ellipsoïde (rayon RH, hauteur RV) posé sur le mur à la hauteur Y0.
 */
import { PI, alea, borne, fen, k01, lisse, mel, type V3 } from "../fleurs/poses";
import { f, horloge, t, type Donnees } from "../atelier/temps";

export const DECOUPE = [
  ["devisse", 0, 0], ["pop", 0, 4], ["recule", 1, 0], ["tourne", 1, 4], ["trois", 1, 8], ["grille", 1, 19],
  ["age", 2, 0], ["sandwich", 2, 5], ["toucher", 3, 0], ["sauf", 3, 7], ["pasCelle", 3, 15], ["photo", 4, 0], ["samedi", 4, 3], ["enHaut", 4, 12],
  ["plusCiel", 5, 3], ["entendue", 6, 0], ["respire", 6, 5], ["mayaOu", 6, 9], ["jamais", 7, 0], ["papi", 7, 11], ["noir", 7, 17], ["morte", 7, 28],
  ["allume", 8, 0], ["point", 8, 5], ["gamin", 9, 0], ["effet", 9, 13], ["regarde", 10, 0], ["enBas", 10, 3], ["tousLa", 10, 9],
  ["lendemain", 11, 0], ["deuxieme", 11, 6], ["question", 12, 0],
] as const satisfies ReadonlyArray<readonly [string, number, number]>;
export const H = horloge(DECOUPE);
export type Plan = (typeof DECOUPE)[number][0];

// ------------------------------------------------------------------ La salle
export const RH = 16.5, RV = 13.6, Y0 = 3.3;
const rad = (a: number) => (a * PI) / 180;
/** Point au sol à la distance r, azimut a (degrés). */
export const pol = (r: number, a: number, y = 0): V3 => [r * Math.sin(rad(a)), y, r * Math.cos(rad(a))];
/** Point du dôme : azimut et élévation (degrés) ; `q` < 1 : un peu à l'intérieur. */
export const dome = (az: number, el: number, q = 1): V3 => [RH * q * Math.cos(rad(el)) * Math.sin(rad(az)), Y0 + RV * q * Math.sin(rad(el)), RH * q * Math.cos(rad(el)) * Math.cos(rad(az))];
/** Hauteur du dôme au-dessus d'un point. */
export const plafond = (x: number, z: number) => Y0 + RV * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (RH * RH)));

// ------------------------------------------------------------------ L'échelle roulante
export const AL = 140, HP = 12.3;
export const U: V3 = [Math.sin(rad(AL)), 0, Math.cos(rad(AL))];
/** Vers la gauche de quelqu'un qui monte (il regarde le centre). */
export const V: V3 = [-Math.cos(rad(AL)), 0, Math.sin(rad(AL))];
/** Lacet de quelqu'un tourné vers le centre. */
export const RYC = Math.atan2(-U[0], -U[2]);
export const R0 = 7.4, KE = 4.8 / HP, PSI = Math.atan(KE), PAS_B = 0.5, LARG = 0.86, /** demi-largeur du plateau */ LP = 1.75;
/** Point de l'échelle à la hauteur h, écart latéral `lat`, décollé de `n` vers celui qui monte. */
export const surEchelle = (h: number, lat = 0, n = 0): V3 => {
  const r = R0 - KE * h + n * Math.cos(PSI);
  return [U[0] * r + V[0] * lat, h + n * Math.sin(PSI), U[2] * r + V[2] * lat];
};
/** Repère du plateau : `r` = distance au centre (0,9 à 2,6), `lat`, hauteur au-dessus du plateau. */
export const surPlateau = (r: number, lat = 0, y = 0): V3 => [U[0] * r + V[0] * lat, HP + y, U[2] * r + V[2] * lat];
export const PT = surPlateau(1.75);

// ------------------------------------------------------------------ La porte et la petite étoile
export const ZP = -16.5;
/** La petite étoile dorée, un peu décollée du ciel ; la seconde, le lendemain, à sa droite pour nous. */
export const PETITE: V3 = [0, 3.78, -15.72], DEUX: V3 = [0.54, 3.8, -15.72];
/** Boîte à pile, vissée au montant de la porte. */
export const BOITE: V3 = [1.72, 1.95, -16.02];
/** Planche entre deux escabeaux, devant la porte. */
export const PLANCHE = { y: 1.75, z: -14.95, x0: -4.5, x1: 2.15, l: 0.95 };
/** Ampoules du bas du ciel, à portée de main : Maya les touche l'une après l'autre. */
export const RANGEE: V3[] = [[-3.35, 3.54, -15.62], [-2.62, 3.46, -15.66], [-1.86, 3.56, -15.68]];

// ------------------------------------------------------------------ Tailles
export const EM = 0.8, EG = 0.86, EB = 0.56, EA = 0.76;

// ------------------------------------------------------------------ Les fauteuils : cinq rangs en cercle, quatre allées
export type Siege = { i: number; rang: number; r: number; az: number; p: V3; ry: number; vip: boolean };
export const ALLEES = [0, 140, 180, 270];
export const SIEGES: Siege[] = (() => {
  const S: Siege[] = [];
  for (let k = 0; k < 5; k++) {
    const r = 6.4 + 1.9 * k, demi = (1.5 / r) * (180 / PI), pas = (1.21 / r) * (180 / PI);
    for (let j = 0; j < 4; j++) {
      const a0 = ALLEES[j] + demi, a1 = (j < 3 ? ALLEES[j + 1] : 360) - demi, n = Math.floor((a1 - a0) / pas + 0.02);
      if (k === 0 && j === 1) continue; // devant le petit garçon et l'échelle, on laisse la place libre
      for (let m = 0; m < n; m++) {
        const az = (a0 + a1) / 2 + (m - (n - 1) / 2) * ((a1 - a0) / n);
        if (k > 2 && Math.abs(az - 180) < (k > 3 ? 23 : 26)) continue; // le dégagement devant la porte
        const p = pol(r, az);
        S.push({ i: S.length, rang: k, r, az, p, ry: Math.atan2(-p[0], -p[2]), vip: az > 98 && az < 236 && k < 3 });
      }
    }
  }
  return S;
})();
/** Le petit garçon au bonnet : deuxième rang, au bord de l'allée de l'échelle. */
export const GAMIN = SIEGES.filter((s) => s.rang === 1 && s.az > 140 && s.az < 180).sort((a, b) => a.az - b.az)[0];
/** Sièges de la dernière image : premier rang, face à nous, la porte derrière eux. */
export const DERNIERS = SIEGES.filter((s) => s.rang === 0 && s.az > 180).sort((a, b) => a.az - b.az).slice(0, 2);
/** Siège où Maya s'allonge pour compter les étoiles (en semaine). */
export const SIEGE_MAYA = SIEGES.filter((s) => s.rang === 1 && s.az > 140 && s.az < 180).sort((a, b) => b.az - a.az)[0];
/** La boule-projecteur, décalée du milieu pour laisser passer l'échelle. */
export const PROJ: V3 = pol(3.4, -40);
/** Là où Maya tient l'échelle. */
export const MAYA_SOL: V3 = pol(7.72, AL);

// ------------------------------------------------------------------ Instants
const calc = (d: Donnees) => {
  const c = (n: Plan) => H.bornes(d, n)[0];
  const clac = t(d, 4, 18) + 0.02;
  return {
    c, fin: d.fin,
    pop: t(d, 0, 4) + 0.02, neuve: t(d, 1, 5) - 0.1, hop: t(d, 1, 7) + 0.02, onde: t(d, 1, 16) - 0.1, tzz: t(d, 1, 23) - 0.25, clip: t(d, 1, 26) - 0.05,
    croque: t(d, 2, 7) - 0.1, touche: [t(d, 3, 2), t(d, 3, 4), t(d, 3, 6)].map((x) => x + 0.05),
    doigt: t(d, 3, 7) + 0.1, arrete: c("pasCelle") + 0.12, regard: f(d, 3, 18) - 0.15, ferme: c("photo") + 0.75,
    clac, coup: t(d, 5, 0), tremble: t(d, 6, 7) - 0.08, appel2: t(d, 6, 12) - 0.12,
    fil: t(d, 7, 7) - 0.35, etiquette: t(d, 7, 9) - 0.15, visse: t(d, 7, 14), eclaire: t(d, 7, 16) + 0.05, toujours: t(d, 7, 26) - 0.12, meurt: t(d, 7, 33) - 0.05,
    ecran: t(d, 8, 2) + 0.02, leve: t(d, 8, 4) - 0.05, sien: t(d, 9, 7) + 0.1, autre1: t(d, 9, 10) + 0.05, autre2: t(d, 9, 12) + 0.05, vague: t(d, 9, 13) - 0.35,
    baisse: t(d, 10, 1), enBas: t(d, 10, 8), lache: t(d, 10, 11), coucou: t(d, 10, 14) + 0.3,
    pile: t(d, 11, 5) - 0.1, visse2: t(d, 11, 9) - 0.2, allume2: t(d, 11, 11) + 0.1, cote: t(d, 11, 12) - 0.05, tourneTete: t(d, 12, 1) - 0.1,
  };
};
const memo = new WeakMap<Donnees, ReturnType<typeof calc>>();
export const E = (d: Donnees) => { let e = memo.get(d); if (!e) memo.set(d, (e = calc(d))); return e; };

// ------------------------------------------------------------------ Les ambiances
export type Ambiance = "jour" | "samedi" | "noir" | "jadis" | "habitude" | "chambre" | "lendemain" | "soir";
export function ambiance(d: Donnees, T: number): Ambiance {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "samedi" || (pl === "enHaut" && T < e.clac)) return "samedi";
  if (pl === "jamais") return "habitude";
  if (pl === "papi") return "jadis";
  if (pl === "noir" && T >= e.toujours) return "chambre";
  if (pl === "lendemain" || pl === "deuxieme") return "lendemain";
  if (pl === "question") return "soir";
  const i = H.index(d, T);
  return i >= DECOUPE.findIndex((q) => q[0] === "enHaut") ? "noir" : "jour";
}
/** Ciel allumé 0..1 (les ampoules refroidissent en 0,45 s après le « clac », sans flash). */
export function allume(d: Donnees, T: number): number {
  const a = ambiance(d, T), e = E(d);
  if (a === "jour" || a === "lendemain") return 1;
  if (a === "samedi") return 1.15;
  if (a === "jadis") return 0.9;
  if (a === "soir") return 0.34;
  if (a === "habitude") return 0;
  return Math.max(0, 1 - (T - e.clac) / 0.45) ** 2 * (T < e.clac + 0.5 ? 1 : 0);
}
/** La petite étoile (0..1,2) : toujours allumée, sauf le samedi, quand la pile est morte. */
export function luxPetite(d: Donnees, T: number): number {
  const e = E(d), a = ambiance(d, T), pl = H.seg(d, T), r = 1 + 0.06 * Math.sin(T * 2.1);
  if (a === "noir") {
    if (pl === "morte") return 0.5 * fen(T, e.c("morte") + 0.35, e.c("morte") + 0.8, e.meurt - 0.35, e.meurt + 0.25) * (0.75 + 0.25 * Math.sin(T * 6)); // un dernier effort, et plus rien
    return T < e.clac + 0.02 ? r : 0; // elle s'éteint en silence : personne ne le remarque
  }
  if (pl === "papi") return k01(T, e.eclaire - 0.1, e.eclaire + 0.25) * r;
  if (pl === "lendemain") return k01(T, e.pile + 0.18, e.pile + 0.4) * 1.1 * r;
  if (pl === "samedi" || pl === "enHaut") return 0.5 + 0.12 * Math.sin(T * 5.3); // elle faiblit déjà : la pile est presque vide
  return r;
}
export const luxDeux = (d: Donnees, T: number): number => { const pl = H.seg(d, T), e = E(d); return pl === "question" ? 1 + 0.06 * Math.sin(T * 1.7 + 2) : pl === "deuxieme" ? k01(T, e.allume2 - 0.08, e.allume2 + 0.22) : 0; };

// ------------------------------------------------------------------ Les deux cents téléphones
/** Instant où s'allume le téléphone du siège i (Maya : `e.ecran` ; le gamin : `e.sien` ; deux voisins ; puis des vagues). */
export function quand(d: Donnees, s: Siege): number {
  const e = E(d);
  if (s.i === GAMIN.i) return e.sien;
  const o = ORDRE.get(s.i)!;
  if (o === 0) return e.autre1;
  if (o === 1) return e.autre2;
  if (o < 7) return e.autre2 + 0.14 * (o - 1);
  // la vague part du petit garçon et fait le tour de la salle en 1,5 s
  const dd = Math.hypot(s.p[0] - GAMIN.p[0], s.p[2] - GAMIN.p[2]) / 23;
  return e.vague + 0.1 + 1.55 * dd ** 0.85 + 0.22 * alea(s.i * 7);
}
const ORDRE = new Map<number, number>();
[...SIEGES].filter((s) => s.i !== GAMIN.i).map((s) => ({ s, q: Math.hypot(s.p[0] - GAMIN.p[0], s.p[2] - GAMIN.p[2]) })).sort((a, b) => a.q - b.q).forEach(({ s }, k) => ORDRE.set(s.i, k));
/** Part des téléphones allumés 0..1 (lumière qui monte d'en bas). */
export function maree(d: Donnees, T: number): number {
  const e = E(d), i = H.index(d, T), a = DECOUPE.findIndex((q) => q[0] === "gamin"), b = DECOUPE.findIndex((q) => q[0] === "tousLa");
  if (i < a || i > b) return 0;
  return 0.06 * k01(T, e.autre1, e.vague) + 0.94 * k01(T, e.vague + 0.1, e.vague + 1.7);
}
export { PI, alea, borne, fen, k01, lisse, mel };
