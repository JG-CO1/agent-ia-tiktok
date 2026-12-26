/**
 * NIVEAU 99 (version 2) — l'ouverture à froid (docs/NIVEAU-99-COMBATS.md, partie 4, A). PUR.
 * Le tout premier plan : le poing d'Elio est déjà parti, il touche au bout d'un tiers de seconde, la porte s'envole. Puis, sur « Ça a duré quatre secondes », quatre vrais morceaux du combat :
 * la rafale, la rue qui explose derrière Cendre, le poing chargé, la bille qui sort. On coupe avant de savoir qui gagne. Rien n'est rejoué : c'est le combat lui-même (`duel.ts`), à d'autres instants :
 * `jouee(d, T)` dit quel instant du combat l'image montre à l'instant T du film ; `lieu.ts` y envoie tout le lieu, et chaque plan reprend la caméra du plan d'origine.
 */
import type { CtxGen } from "../../../../types";
import type { PlanLong } from "../../../atelier/longue";
import { t, type Donnees } from "../../commun";
import { trou, v2 } from "../../temps";
import { D } from "./duel";

/** [plan d'origine, ses bornes (secondes après « Une seconde »), instant où l'on entre, durée en images ; Infinity = jusqu'au bout] */
type Bout = readonly [id: string, x0: number, x1: number, de: number, images: number];
const FROID: Bout[] = [["QD-05", 3.08, 3.86, 3.1, 23], ["QD-06", 3.86, 4.52, 3.87, Infinity]];
const QUATRE: Bout[] = [
  ["QD-07", 4.52, 5.24, 4.58, 19], ["QD-15", 11.62, 12.36, 11.62, 22], // la rafale : de près, puis d'en haut
  ["QD-16", 12.36, 13.54, 12.92, 18], ["QD-17", 13.54, 14.72, 13.56, 33], // le coup de pied, et toute la rue qui explose
  ["QD-19", 15.62, 16.42, 15.62, 24], ["QD-22", 17.6, 17.88, 17.6, 8], ["QD-23", 17.88, 18.72, 17.88, 8], // tout dans un poing, plus un bruit, il tombe dessus… et on coupe
];
const E = 1e-4, duree = (n: number): number => n / 30;
/** Début de chaque morceau dans le film : `froid` = 0 ; `quatre` = sur « Ça ». La bille (plan QUA-4, la fin) prend tout le reste, jusqu'à « Et moi ». */
export const debQuatre = (d: Donnees): number => t(d, 0, 27) - 0.19, finFroid = (d: Donnees): number => t(d, 0, 5) - 0.19, finQuatre = (d: Donnees): number => t(d, 0, 32) - 0.19;
const cumul = (L: Bout[], i: number): number => L.slice(0, i).reduce((s, b) => s + duree(b[4]), 0);
export const BILLE = cumul(QUATRE, QUATRE.length);
/** Le plan « la bille sort » du film (QUA-4) : il part sur « sort ». */
const trois = (d: Donnees): number => t(d, 1, 329) - 0.19, ENTREE = 0;
export type Joue = { T: number; /** dans quel morceau : « froid » (tout début), « quatre » (les quatre morceaux), « bille » */ ou: "" | "froid" | "quatre" | "bille" };
export function jouee(d: Donnees, T: number): Joue {
  if (!v2(d) || T > finQuatre(d) - E) return { T, ou: "" };
  const a = D(d).a, dans = (L: Bout[], t0: number): number => { let i = L.length - 1; while (i > 0 && T < t0 + cumul(L, i) - E) i--; return a + L[i][3] + Math.max(0, T - t0 - cumul(L, i)); };
  if (T < finFroid(d) - E) return { T: dans(FROID, 0), ou: "froid" };
  const q = debQuatre(d); if (T < q - E) return { T, ou: "" };
  return T < q + BILLE - E ? { T: dans(QUATRE, q), ou: "quatre" } : { T: trois(d) + ENTREE + (T - q - BILLE), ou: "bille" };
}
/** Les plans de l'ouverture, à partir des plans du combat (`DUEL`) et du plan de la bille (`film`, QUA-4). */
export function ouverture(DUEL: PlanLong[], bille: PlanLong): PlanLong[] {
  const de = (L: Bout[], nom: string, scene: number, mot: number): PlanLong[] => L.map(([id, x0, x1], i) => { const P = DUEL.find((p) => p.id === id)!; return { ...P, id: `OV-${nom}${i + 1}`, titre: `L'ouverture : ${P.titre}`, scene, mot, dt: cumul(L, i) - (scene || mot ? 0 : 0.06), vif: true, etat: (c: CtxGen) => { const d = c.data as Donnees, T = jouee(d, c.T).T, a = D(d).a; return P.etat({ ...c, T, t: T - a - x0, p: Math.min(1, Math.max(0, (T - a - x0) / (x1 - x0))) }); } } as PlanLong; });
  return [...de(FROID, "F", 0, 0), ...de(QUATRE, "Q", 0, 27), { ...bille, id: "OV-Q8", titre: "L'ouverture : la bille dorée sort de lui", scene: 0, mot: 27, dt: BILLE, vif: true, etat: (c: CtxGen) => { const d = c.data as Donnees, T = jouee(d, c.T).T; return bille.etat({ ...c, T, t: T - trois(d), p: Math.min(1, (T - trois(d)) / 2.05) }); } } as PlanLong];
}
/** Les morceaux du combat rejoués dans l'ouverture (pour les sons) : x = instant du combat, t0 = instant du film, duree, fin de la série (« Ça… » : la bille coupe tout). */
export function morceaux(d: Donnees): Array<{ x: number; t0: number; duree: number; fin: number }> {
  const a = D(d).a, q = debQuatre(d), f = (L: Bout[], t0: number, fin: number) => L.map((b, i) => ({ x: a + b[3], t0: t0 + cumul(L, i), duree: Number.isFinite(b[4]) ? duree(b[4]) : fin - t0 - cumul(L, i), fin }));
  return [...f(FROID, 0, finFroid(d)), ...f(QUATRE, q, q + BILLE)];
}
/** Le carton de Nino : dans le trou qui suit « j'suis niveau zéro ». */
export const cartonZero = (d: Donnees): [number, number] => trou(d, "zero");
