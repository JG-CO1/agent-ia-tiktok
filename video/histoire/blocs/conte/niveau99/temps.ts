/**
 * Le temps de « Niveau 99 », partagé par tous les lieux (aucun lieu importé ici : pas de boucle). PUR.
 * La table (film ou Short) est choisie d'après l'identifiant du récit ; à défaut (outils qui ne donnent que le minutage), d'après le nombre de scènes.
 *   passage(d, T) = nom du passage à l'image · bornes(d, "poing") = [début, fin] ([Infinity, Infinity] si ce passage n'existe pas dans cette vidéo)
 *   r(d, "frappe") = instant (s) du repère, Infinity s'il n'existe pas ici : un geste écrit dessus ne part donc jamais. Écrire ses fenêtres avec `apres(T, r(d, …))`.
 */
import { horloge, preparerAtelier, t as mot, type Donnees } from "../atelier/temps";
import type { Minutage, RecitBlocs } from "../../decoupage";
import { REPERES_EP1, REPERES_FILM, TEMPS_EP1, TEMPS_FILM, type Passage, type Repere } from "./histoire";

export { bavarde, cut, dit, f, horloge, t, type Donnees } from "../atelier/temps";
export type { Passage, Repere } from "./histoire";
export type Video = "film" | "ep1";
type Reps = Partial<Record<Repere, readonly [number, number]>>;
const REPS: Record<Video, Reps> = { film: REPERES_FILM, ep1: REPERES_EP1 };
export const TEMPS = { film: TEMPS_FILM, ep1: TEMPS_EP1 } as const;
const H = { film: horloge(TEMPS_FILM.map(([n, , s, k]) => [n, s, k] as const)), ep1: horloge(TEMPS_EP1.map(([n, , s, k]) => [n, s, k] as const)) };

/** Un Short tiré du film (n° 2 à 4) : la table des morceaux ([instant du Short, instant du film, vitesse]) et le film lui-même, pour rejouer exactement les mêmes gestes (extraits.ts). */
export type Morceau = { t0: number; f0: number; v: number };
export type Extrait = { table: Morceau[]; film: Donnees; recit: RecitBlocs; minutage: Minutage };
export const extrait = (d: Donnees): Extrait | undefined => (d as { extrait?: Extrait }).extrait;
/** Préparation du récit : celle de l'atelier, plus l'identifiant de la vidéo (et le film, pour un extrait). */
export function preparer(rec: RecitBlocs, m: Minutage): Donnees {
  const q = rec as unknown as { episode?: string; id?: string }, x = (m as { extrait?: { table: Morceau[]; film: { recit: RecitBlocs; minutage: Minutage } } }).extrait;
  return { ...preparerAtelier(rec, m), id: q.episode ?? q.id, trous: (m as { trous?: Record<string, [number, number]> }).trous, ...(x ? { extrait: { table: x.table, film: { ...preparer(x.film.recit, x.film.minutage), vertical: true } as Donnees, recit: x.film.recit, minutage: x.film.minutage } } : {}) } as Donnees;
}
/** Quelle vidéo : le film (et ses extraits) ou le Short n°1. */
export function video(d: Donnees): Video {
  const id = (d as { id?: string }).id;
  return id ? (id === "niveau99-ep1" ? "ep1" : "film") : d.mw.length > 5 ? "ep1" : "film";
}
/** La version 2 du film (combats rouverts, docs/NIVEAU-99-COMBATS.md) ? Mêmes mots, mêmes repères : seuls les instants bougent. */
export const v2 = (d: Donnees): boolean => (d as { id?: string }).id === "longue-niveau99-v2";
/** Version 2 : un trou ouvert dans la voix, par son nom (scripts/serie/monter_v2.py) : [début, fin] en secondes ; [Infinity, Infinity] ailleurs. */
export const trou = (d: Donnees, nom: string): [number, number] => { const x = (d as { trous?: Record<string, [number, number]> }).trous?.[nom]; return x ? [x[0], x[1]] : [Infinity, Infinity]; };
/** Le film 16:9 ? */
export const film = (d: Donnees): boolean => video(d) === "film";
export const passage = (d: Donnees, T: number): Passage => (film(d) ? H.film.seg(d, T) : H.ep1.seg(d, T)) as Passage;
export function bornes(d: Donnees, nom: Passage): [number, number] {
  const v = video(d);
  if (!(TEMPS[v] as ReadonlyArray<readonly [string, string, number, number]>).some((x) => x[0] === nom)) return [Infinity, Infinity];
  return v === "film" ? H.film.bornes(d, nom as never) : H.ep1.bornes(d, nom as never);
}
/** Instant (secondes) d'un repère nommé ; Infinity s'il n'existe pas dans cette vidéo. */
export function r(d: Donnees, nom: Repere): number {
  const q = REPS[video(d)][nom];
  return q ? mot(d, q[0], q[1]) : Infinity;
}
/** Le premier repère qui existe ici, parmi plusieurs (ex. `ra(d, "tienne", "vu99")`). */
export const ra = (d: Donnees, ...noms: Repere[]): number => { for (const n of noms) { const x = r(d, n); if (x < Infinity) return x; } return Infinity; };
/** [scène, mot] d'un repère ou d'un passage, décalé de `+n` ou `-n` mots (« frappe+2 ») : pour faire démarrer un plan dessus. */
export function ici(v: Video, nom: string): [number, number] {
  const m = /^(\w+?)([+-]\d+)?$/.exec(nom), n = m?.[1] ?? nom, q = REPS[v][n as Repere] ?? (TEMPS[v] as ReadonlyArray<readonly [string, string, number, number]>).filter((x) => x[0] === n).map((x) => [x[2], x[3]] as const)[0];
  if (!q) throw new Error(`niveau99 : ni repère ni passage « ${n} » dans la vidéo « ${v} »`);
  return [q[0], q[1] + Number(m?.[2] ?? 0)];
}
/** 0 avant `t0`, puis 0 → 1 en `dur` secondes (lissé). Sans danger si `t0` vaut Infinity. */
export function apres(T: number, t0: number, dur = 0.3): number { if (!(T > t0)) return 0; const x = Math.min(1, (T - t0) / Math.max(1e-4, dur)); return x * x * (3 - 2 * x); }
/** Monte en `m` s après `a`, tient, redescend en `m2` s après `b`. */
export const tenu = (T: number, a: number, b: number, m = 0.3, m2 = m): number => apres(T, a, m) * (1 - apres(T, b, m2));
