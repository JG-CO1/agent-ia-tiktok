/**
 * Lieu « quartier » — repères communs (module SANS React ni three : décor, personnages, plans et sons).
 *
 * Repère : origine au milieu de la rue, la rue file le long de l'axe x (est = +x), nord = -z. Un adulte (échelle 1) mesure ≈ 3 unités.
 *   - côté NORD (z < 0) : maisons dont la façade (z = -9) regarde vers le sud ; au milieu, la MAISON À LA PORTE ROUGE (x = 0, creuse, intérieur éclairé),
 *     à l'est le VOISIN (porche, x = 16), à l'ouest le TERRAIN VIDE (x de -30 à -8) où une maison a disparu ;
 *   - côté SUD (z > 0) : maisons de couleurs variées, façade à z = +9 qui regarde le nord ;
 *   - chaussée z ∈ [-5,5], trottoirs de 3,5 de large, lampadaires au bord.
 * Ambiances : « soir » (bleu nuit, fenêtres dorées), « tempete » (flash de la scène racontée), « matin » (le lendemain, terrain vide, lumière grise et or).
 */
export type V3 = [number, number, number];
export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Repère local d'un objet posé en `p` (lacet `ry`) : (lx, y, lz) → monde, lz > 0 vers l'avant de l'objet. */
export const loc = (p: V3, ry: number) => (lx: number, y: number, lz: number): V3 => [p[0] + lx * Math.cos(ry) + lz * Math.sin(ry), y, p[2] - lx * Math.sin(ry) + lz * Math.cos(ry)];

export type Amb = "soir" | "tempete" | "matin";
/** Ambiance d'un instant (secours) : le flash de la tempête (u. 41,7 → 44,6) et la matinée suivante (→ 51,4) sont définis par les événements. */
export function ambDe(T: number, ev: Record<string, number>): Amb {
  if (T >= ev["quartier.tempete"] && T < ev["quartier.matin"]) return "tempete";
  if (T >= ev["quartier.matin"] && T < ev["quartier.soir"]) return "matin";
  return "soir";
}

// ------------------------------------------------------------------ Géométrie
export const Z_FAC = 9; // |z| des façades
export const Z_CHAUSSEE = 5;
export const H_LAMPE = 6.6;
export type Maison = { x: number; cote: -1 | 1; w: number; d: number; h: number; mur: string; toit: string; volet: string; seed: number; porte: boolean; pignon: boolean };
const MURS = ["#E9C46A", "#7FB7BE", "#E5989B", "#9DC88D", "#F4A261", "#A6A2D8", "#F2E3C6", "#D9776B", "#8FB8DE", "#C9D57A"];
const TOITS = ["#8A4A3A", "#5C6B7E", "#9A5B3F", "#6A5470", "#4F5F55", "#7B6454"];
const VOLETS = ["#2F5F7A", "#7A3A3A", "#3F6E4C", "#6A5238", "#4A4A7A", "#B8793A"];
const mk = (x: number, cote: -1 | 1, w: number, i: number, o: Partial<Maison> = {}): Maison => ({
  x, cote, w, d: 11, h: 7.4 + Math.floor(alea(i * 3 + 1) * 3) * 1.1, mur: MURS[(i * 7 + (cote < 0 ? 3 : 0)) % MURS.length], toit: TOITS[(i * 5 + 1) % TOITS.length], volet: VOLETS[(i * 3 + 2) % VOLETS.length],
  seed: i + 1, porte: true, pignon: alea(i * 11) < 0.55, ...o,
});
/** Maison à la porte rouge (centre de la scène) et maison du voisin : couleurs fixes. */
export const ROUGE = { x: 0, w: 14, d: 11, h: 9.4 };
export const VOISIN = { x: 14.5, w: 11 };
export const TERRAIN = { x0: -30, x1: -8, cx: -19, w: 11, d: 10 };
export const MAISONS: Maison[] = (() => {
  const l: Maison[] = [];
  // côté nord : -78, -64, -50, -36 | terrain | rouge | voisin | 28, 41, 55, 69, 84
  [[-78, 12], [-64, 13], [-50, 12], [-36, 11]].forEach(([x, w], i) => l.push(mk(x, -1, w, i + 1)));
  l.push(mk(VOISIN.x, -1, VOISIN.w, 40, { mur: "#9CC5A4", toit: "#7A4A3A", volet: "#7A3A3A", pignon: true }));
  [[28, 12], [41, 13], [55, 12], [69, 13], [84, 12]].forEach(([x, w], i) => l.push(mk(x, -1, w, i + 20)));
  // côté sud
  [[-74, 12], [-60, 13], [-46, 12], [-33, 13], [-19, 12], [-6, 11], [7, 13], [21, 12], [35, 13], [49, 12], [63, 13], [77, 12], [91, 12]].forEach(([x, w], i) => l.push(mk(x, 1, w, i + 60)));
  return l;
})();

/** Lampadaires : pied. */
export const LAMPES: V3[] = (() => {
  const l: V3[] = [];
  for (let k = 0; k < 13; k++) {
    l.push([-82 + k * 15.5, 0, -6.0]);
    l.push([-74 + k * 15.5, 0, 6.0]);
  }
  return l;
})();

// ------------------------------------------------------------------ La porte rouge
/** Porte de la maison rouge : vantail de 3 de large (charnière à gauche vue de la rue, x = -1,5), 4,4 de haut. */
export const PORTE = { x0: -1.5, w: 3.0, h: 4.4, z: -Z_FAC, poigneeX: 2.45, poigneeY: 2.35, serrureY: 2.95 };
/** Salon de la maison rouge : de z = -9 (façade) à z = -20 (fond). */
export const SALON = { zFond: -20, xMur: 7 };
/** Point de la paroi du fond où apparaît l'inscription (centre) et sa taille. */
export const INSCR = { p: [0, 3.05, SALON.zFond + 0.32] as V3, w: 8.2, h: 3.7 };

// ------------------------------------------------------------------ Personnages : positions repères
export const PHONE_P: V3 = [-600, 0, 600];
export const NAR_VOISIN: V3 = [12.4, 0, -5.4];
export const VOISIN_P: V3 = [16.4, 0, -7.0];
export const NAR_SOIR: V3 = [-4.2, 0, 7.2];
export const NAR_SEUIL: V3 = [1.3, 0, -8.0];
export const FILLE_PORTE: V3 = [0.9, 0, -8.3];
export const FILLE_SALON: V3 = [0.5, 0, -14.6];
export const MERE_P: V3 = [0.3, 0, -10.8];

// ------------------------------------------------------------------ Événements (instants globaux, calés sur les mots de la scène 1)
export type MotFn = (scene: number, k: number) => number;
export function evenements(mot: MotFn): Record<string, number> {
  const S = 1;
  const ev: Record<string, number> = {};
  ev["quartier.debut"] = mot(S, 0);
  ev["quartier.regle"] = mot(S, 10);
  ev["quartier.voisin"] = mot(S, 27);
  ev["quartier.tempete"] = mot(S, 31); // « qu'autrefois, une famille avait verrouillé sa porte pendant une tempête »
  for (let k = 0; k < 3; k++) ev[`quartier.eclair${k}`] = mot(S, 35) + k * 0.78 - 0.1;
  ev["quartier.matin"] = mot(S, 41); // « Le lendemain matin »
  ev["quartier.disparait"] = mot(S, 48); // « disparu »
  ev["quartier.soir"] = mot(S, 58); // « Un soir »
  ev["quartier.essaie"] = mot(S, 65); // la petite fille essaie la poignée
  ev["quartier.verrou"] = mot(S, 73); // « verrouillée »
  ev["quartier.eteint"] = mot(S, 89); // « éteintes »
  ev["quartier.cle"] = mot(S, 97) - 0.45; // « finalement » : la clé tourne
  ev["quartier.ouvre"] = mot(S, 98); // « ouverte »
  ev["quartier.inscr"] = mot(S, 107);
  ev["quartier.mots0"] = mot(S, 113); // « Quelqu'un »
  ev["quartier.mots1"] = mot(S, 114); // « doit »
  ev["quartier.mots2"] = mot(S, 115); // « toujours »
  ev["quartier.mots3"] = mot(S, 116); // « pouvoir »
  ev["quartier.mots4"] = mot(S, 117); // « rentrer. »
  ev["quartier.photo"] = mot(S, 120) + 0.4;
  ev["quartier.tel"] = mot(S, 122);
  ev["quartier.galerie"] = mot(S, 128);
  ev["quartier.vieille"] = mot(S, 130);
  ev["quartier.maison"] = mot(S, 137);
  ev["quartier.cloche"] = mot(S, 137) + 0.1;
  return ev;
}

/** Vantail de la porte : angle d'ouverture (rad) à l'instant T. */
export function angleDePorte(T: number, ev: Record<string, number>): number {
  const u = Math.max(0, Math.min(1, (T - ev["quartier.ouvre"]) / 1.3));
  return 1.4 * (1 - Math.pow(1 - u, 3));
}
/** Les lumières de la maison rouge : 1 = allumées, 0 = éteintes (extinction instantanée avec un tressaillement). */
export function lumieresMaison(T: number, ev: Record<string, number>): number {
  const t = ev["quartier.eteint"];
  if (T < t) return 1;
  if (T < t + 0.06) return 0.15;
  if (T < t + 0.14) return 0.8;
  return 0;
}
/** Rotation de la clé (côté salon) : tournée (1) à « verrouillée », libérée juste avant l'ouverture. */
export function cleTournee(T: number, ev: Record<string, number>): number {
  const a = Math.max(0, Math.min(1, (T - ev["quartier.verrou"]) / 0.35));
  const b = Math.max(0, Math.min(1, (T - ev["quartier.cle"]) / 0.3));
  return a * (1 - b);
}

// ------------------------------------------------------------------ Éclair (intensité 0..1)
/** Intensité (0..1) de l'éclair à l'instant T. */
export function eclair(T: number, ev: Record<string, number>): number {
  let m = 0;
  for (let k = 0; k < 3; k++) {
    const t = ev[`quartier.eclair${k}`];
    if (t === undefined) continue;
    const u = T - t;
    if (u >= 0 && u < 0.45) m = Math.max(m, (u < 0.08 ? 1 : u < 0.16 ? 0.25 : u < 0.22 ? 0.8 : 0) * (1 - u / 0.6));
  }
  return m;
}

