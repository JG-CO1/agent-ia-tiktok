/**
 * Lieu « madere » (vidéo Ronaldo) — instants clés calés sur les MOTS et repères des décors. Scènes couvertes : 0 (mots 59-72 : l'océan à
 * l'aube, l'île, l'enfant qui jongle ; mots 87-95 : la valise sur le quai), 1 (enfance à Madère, toute la scène) et 6 (mots 151-236 + queue :
 * conclusion au coucher du soleil, carton final, fondu au noir). Quatre décors indépendants, éloignés sur l'axe x (un seul est dessiné à la
 * fois, celui où se trouve la caméra) :
 *  - B (x ≈ 0)    : l'île de Madère et Funchal (océan, falaises vertes, montagnes, quartier en pente aux maisons blanches et toits de tôle,
 *                   ruelle en escalier, maison familiale, terrain de terre au bord de la mer, petit club au terrain synthétique, port et ferry) ;
 *  - M (x = 2000) : l'intérieur de la maison familiale (coin télévision, cuisine, table) ;
 *  - V (x = 3000) : le local du matériel d'un club de jeunes (bancs, filets de ballons, maillots génériques sans numéro) ;
 *  - S (x = 5000) : le survol symbolique de la conclusion (l'océan au couchant, des silhouettes de stades, puis des dunes).
 * Repère du décor B : x le long de la côte (port à l'est), z vers le sud (la mer commence en z = 30), y vers le haut (niveau de la mer = 0).
 */
import type { V3 } from "../../../../geo";
import type { Habitant } from "../../../../ville/foule";

type Mot = (s: number, k: number) => number;
export const PI = Math.PI;

export const MAI: V3 = [2000, 0, 0];
export const VES: V3 = [3000, 0, 0];
export const SYM: V3 = [5000, 0, 0];
export type Decor = "B" | "M" | "V" | "S";
export const decorDe = (x: number): Decor => (x < 1500 ? "B" : x < 2500 ? "M" : x < 4000 ? "V" : "S");

// ------------------------------------------------------------------ Décor B : Funchal
/** niveau de la promenade et des quais */
export const Y0 = 1.2;
/** la promenade s'étend de z = 18 à z = 30 (mur de mer) ; au nord, le quartier monte en pente */
export const Z_PROM = 18;
export const Z_MER = 30;
export const pente = (z: number) => Y0 + Math.max(0, Z_PROM - z) * 0.2;
/** ruelle en escalier (x ∈ ±RUELLE), de la promenade jusqu'en haut du quartier */
export const RUELLE = 2.4;
export const RUELLE_Z: [number, number] = [-62, Z_PROM];
/** maison familiale : x0, x1, z0 (nord), z1 (façade sud), sol ; terrasse devant jusqu'à zt */
export const MAISON = { x0: 3.4, x1: 12.4, z0: -15, z1: -7, y: 6.2, zt: -3, h: 5.2 };
/** chambre (partie ouest de la maison, x0 → CLOISON) ; fenêtre sur la façade sud (côté océan) : centre x, bas, haut, demi-largeur */
export const CLOISON = 7.8;
export const FEN = { x: 5.5, y0: 7.6, y1: 9.6, l: 0.95 };
/** porte d'entrée (façade sud, partie est) : centre x, demi-largeur */
export const PORTE = { x: 10.3, l: 0.85 };
/** terrain de terre au bord de la mer */
export const TERRE = { c: [-57, 0, 10] as V3, X: 19, Z: 10.5 };
/** petit club de Madère (terrain synthétique), au bord de la mer */
export const CLUB = { c: [-150, 0, 9.5] as V3, X: 24, Z: 11.5 };
/** jetée du port et ferry (amarré à l'est de la jetée, proue vers le sud) */
export const JETEE = { x0: 66, x1: 78, z0: Z_MER, z1: 104 };
export const FERRY = { x: 86, z0: 38, z1: 94, l: 6, pont: 6.0 };

/** Aplats du relief (terrain forcé à une hauteur dans un rectangle, raccord sur `m` mètres). */
const APLATS: Array<{ x0: number; x1: number; z0: number; z1: number; y: number; m: number }> = [
  { x0: MAISON.x0 - 0.6, x1: MAISON.x1 + 1.5, z0: MAISON.z0 - 1, z1: MAISON.zt, y: MAISON.y, m: 6 },
  { x0: TERRE.c[0] - TERRE.X - 3, x1: TERRE.c[0] + TERRE.X + 3, z0: TERRE.c[2] - TERRE.Z - 3, z1: Z_MER, y: Y0, m: 10 },
  { x0: CLUB.c[0] - CLUB.X - 5, x1: CLUB.c[0] + CLUB.X + 5, z0: CLUB.c[2] - CLUB.Z - 7, z1: Z_MER, y: Y0, m: 10 },
];
const lis = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Côte de l'île : en z = 30 dans la baie de Funchal, ellipse ailleurs. */
export function zCote(x: number): number {
  const e = Math.abs(x) < 650 ? -250 + 290 * Math.sqrt(1 - (x / 650) ** 2) : -400;
  return Math.abs(x) < 230 ? Z_MER : Math.min(Z_MER, e);
}
/** Relief de l'île (mètres) ; < 0 en mer. */
export function relief(x: number, z: number): number {
  const zc = zCote(x);
  if (z > zc + 0.01) return -4;
  const r = Math.hypot(x / 650, (z + 250) / 290);
  const u = Math.max(0, 1 - r);
  const baie = pente(z);
  const falaise = 2 + 34 * lis(0, 16, zc - z) + Math.max(0, zc - z - 16) * 0.25;
  const wb = lis(200, 270, Math.abs(x));
  const base = baie * (1 - wb) + falaise * wb;
  const bosses = 26 * Math.sin(x / 41 + 1) * Math.sin(z / 33) * lis(0.25, 0.5, u) + 14 * Math.sin(x / 17.3) * Math.cos(z / 23.1) * lis(0.3, 0.6, u);
  const mont = 235 * Math.pow(lis(0.2, 0.97, u), 1.4) + bosses * 0.6;
  let y = Math.max(base, mont);
  for (const a of APLATS) {
    const dx = Math.max(a.x0 - x, 0, x - a.x1);
    const dz = Math.max(a.z0 - z, 0, z - a.z1);
    const w = 1 - lis(0, a.m, Math.hypot(dx, dz));
    if (w > 0) y = y * (1 - w) + a.y * w;
  }
  return y;
}
/** Hauteur du sol où marchent les personnages dans le décor B. */
export function solB(x: number, z: number): number {
  if (x >= MAISON.x0 - 0.1 && x <= MAISON.x1 && z >= MAISON.z0 && z <= MAISON.zt) return MAISON.y;
  if (x >= JETEE.x0 && x <= JETEE.x1 && z >= Z_MER - 0.5) return Y0;
  if (z >= Z_PROM) return Y0;
  if (Math.abs(x - TERRE.c[0]) < TERRE.X + 3 && z > TERRE.c[2] - TERRE.Z - 2) return Y0 + 0.05;
  if (Math.abs(x - CLUB.c[0]) < CLUB.X + 5 && z > CLUB.c[2] - CLUB.Z - 4) return Y0 + 0.05;
  return pente(z) + (Math.abs(x) <= RUELLE ? 0.06 : 0);
}

// ------------------------------------------------------------------ Instants clés
export function evenements(mot: Mot): Record<string, number> {
  const a = (s: number, k: number) => mot(s, k);
  return {
    md0_enfant: a(0, 59),
    md0_ile: a(0, 63),
    md0_pensait: a(0, 68),
    md0_nom: a(0, 73),
    md0_depart: a(0, 87),
    md0_travail: a(0, 96),
    md1_debut: a(1, 0),
    md1_date: a(1, 7),
    md1_funchal: a(1, 10),
    md1_jeune: a(1, 18),
    md1_prenom: a(1, 26),
    md1_famille: a(1, 44),
    md1_toit: a(1, 56),
    md1_argent: a(1, 62),
    md1_mere: a(1, 65),
    md1_menage: a(1, 71),
    md1_pere: a(1, 78),
    md1_equipement: a(1, 87),
    md1_vite: a(1, 98),
    md1_parrain: a(1, 111),
    md1_repas: a(1, 118),
    md1_ou: a(1, 121),
    md1_fenetre: a(1, 126),
    md1_devoirs: a(1, 138),
    md1_dix: a(1, 139),
    md1_phenomene: a(1, 149),
    md1_dribble: a(1, 151),
    md1_tire: a(1, 153),
    md1_recommence: a(1, 155),
    md1_encore: a(1, 158),
    md1_nacional: a(1, 159),
    md1_talent: a(1, 169),
    md1_2001: a(1, 175),
    md1_lisbonne: a(1, 182),
    md1_reve: a(1, 183),
    md1_quitter: a(1, 190),
    md1_traverser: a(1, 197),
    md1_fin: a(2, 0),
    md6_ile: a(6, 151),
    md6_stades: a(6, 157),
    md6_arabie: a(6, 161),
    md6_jamais: a(6, 165),
    md6_fond: a(6, 172),
    md6_celui: a(6, 180),
    md6_fenetre: a(6, 188),
    md6_mer: a(6, 198),
    md6_celui3: a(6, 213),
    md6_finales: a(6, 215),
    md6_blessures: a(6, 218),
    md6_departs: a(6, 221),
    md6_enfant: a(6, 223),
    md6_football: a(6, 236),
    md6_queue: a(6, 237),
  };
}

export function habitants(_mot: Mot): Habitant[] {
  // les personnages animés sont dessinés directement par le Decor à partir de jeu.ts
  return [];
}
