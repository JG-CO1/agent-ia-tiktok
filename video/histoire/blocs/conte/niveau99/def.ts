/**
 * NIVEAU 99 — le monde entier : six lieux assemblés selon le temps de la vidéo (film ou Short n°1). PUR.
 * Un seul monde, une seule définition : la vidéo est reconnue par `video(d)` (temps.ts). Tout est calculé à l'image entière : rendu, croquis et contrôles voient la même chose.
 */
import { assembler, type LieuAtelier } from "../atelier/longue";
import type { DefMonde } from "../atelier/Scene";
import { TEMPS, miniature, video, type Donnees } from "./commun";
import { ACCROCHES, brancher, duFilm, tFilm } from "./extraits";
import { ACCROCHES_V2, brancherV2 } from "./extraits2";
import { LIEU as BAKO } from "./lieux/bako/lieu";
import { LIEU as BORNE } from "./lieux/borne/lieu";
import { LIEU as ETAGES } from "./lieux/etages/lieu";
import { LIEU as MAISON, POSE } from "./lieux/maison/lieu";
import { LIEU as RUE } from "./lieux/rue/lieu";
import { LIEU as SOMMET } from "./lieux/sommet/lieu";
import { TENUES0, VESTIAIRE } from "./lieux/vestiaire";
import "./plans"; // déclare les coupes : les raccords (`doux.ts`) en ont besoin

const LIEUX: LieuAtelier[] = [MAISON, BORNE, RUE, BAKO, ETAGES, SOMMET];
/** Hors du film : T ≥ TENUES0 = la planche des tenues, T ≥ POSE = la scène posée des miniatures. */
const HORS = (T: number): LieuAtelier => (T >= TENUES0 ? VESTIAIRE : MAISON);
const A = { film: assembler(LIEUX, TEMPS.film).DEF, ep1: assembler(LIEUX, TEMPS.ep1).DEF };
const de = (d: Donnees) => A[video(d)], im = (T: number): number => Math.round(T * 30) / 30;
/** T ≥ POSE : hors du film, la scène posée des miniatures (toujours dans la maison). */
const pose = (T: number) => T >= POSE;
/** Le monde du film, à l'instant du film. Un Short tiré du film (extraits.ts) n'a rien à lui : il lit le même monde, aux mêmes images. */
const MONDE: DefMonde<Donnees> = {
  lieu: (d, T) => (T >= TENUES0 ? "vestiaire" : pose(T) ? "maison/base" : de(d).lieu(d, T)),
  acteurs: (d, T) => (pose(T) ? HORS(T) : de(d)).acteurs(d, T),
  fixe: (ou, d) => (ou === "vestiaire" ? VESTIAIRE.fixe(ou, d) : de(d).fixe(ou, d)),
  mobile: (d, T, ou) => (pose(T) ? HORS(T) : de(d)).mobile!(d, T, pose(T) ? "base" : ou),
  effets: (d, T, cam, ou) => (pose(T) ? HORS(T) : de(d)).effets!(d, T, cam, pose(T) ? "base" : ou),
  lumiere: (d, T, ou) => (pose(T) ? HORS(T) : de(d)).lumiere(d, T, pose(T) ? "base" : ou),
  prises: (d: Donnees, T: number) => { if (pose(T)) return []; const id = de(d).lieu(d, T).split("/")[0], l = LIEUX.find((x) => x.id === id) as LieuAtelier & { prises?: (d: Donnees, T: number) => never[] }; return l.prises?.(d, T) ?? []; },
} as DefMonde<Donnees>;
brancher((d, T) => MONDE.acteurs(d, T) as never); brancherV2((d, T) => MONDE.acteurs(d, T) as never);
/** Ce que lisent le rendu, les croquis et les contrôles : instant arrondi à l'image, puis reporté dans le film pour un extrait. */
const q = (d: Donnees, T: number): number => (pose(T) ? im(T) : tFilm(d, im(T)));
export const DEF: DefMonde<Donnees> = {
  lieu: (d, T) => MONDE.lieu(duFilm(d), q(d, T)),
  acteurs: (d, T) => MONDE.acteurs(duFilm(d), q(d, T)),
  fixe: (ou, d) => MONDE.fixe(ou, duFilm(d)),
  mobile: (d, T, ou) => MONDE.mobile!(duFilm(d), q(d, T), ou),
  effets: (d, T, cam, ou) => { { const id = (d as { id?: string }).id ?? ""; DEF.yAccroche = miniature(cam) ? 4 : ACCROCHES_V2[id] ? 0.72 : 0.125; /* version 2 : en bas, les chiffres sont au-dessus des têtes et personne ne parle encore */ DEF.accroche = ACCROCHES[id] ?? ACCROCHES_V2[id] ?? ["61 CONTRE 99"]; } return MONDE.effets!(duFilm(d), q(d, T), cam, ou); },
  lumiere: (d, T, ou) => MONDE.lumiere(duFilm(d), q(d, T), ou),
  prises: (d: Donnees, T: number) => (MONDE as unknown as { prises: (d: Donnees, T: number) => never[] }).prises(duFilm(d), q(d, T)),
  accroche: ["61 CONTRE 99"], jaune: [], yAccroche: 0.125,
} as DefMonde<Donnees>;
