/**
 * NIVEAU 99 — le monde entier : six lieux assemblés selon le temps de la vidéo (film ou Short n°1). PUR.
 * Un seul monde, une seule définition : la vidéo est reconnue par `video(d)` (temps.ts). Tout est calculé à l'image entière : rendu, croquis et contrôles voient la même chose.
 */
import { assembler, type LieuAtelier } from "../atelier/longue";
import type { DefMonde } from "../atelier/Scene";
import { TEMPS, miniature, video, type Donnees } from "./commun";
import { LIEU as BAKO } from "./lieux/bako/lieu";
import { LIEU as BORNE } from "./lieux/borne/lieu";
import { LIEU as ETAGES } from "./lieux/etages/lieu";
import { LIEU as MAISON, POSE } from "./lieux/maison/lieu";
import { LIEU as RUE } from "./lieux/rue/lieu";
import { LIEU as SOMMET } from "./lieux/sommet/lieu";
import "./plans"; // déclare les coupes : les raccords (`doux.ts`) en ont besoin

const LIEUX: LieuAtelier[] = [MAISON, BORNE, RUE, BAKO, ETAGES, SOMMET];
const A = { film: assembler(LIEUX, TEMPS.film).DEF, ep1: assembler(LIEUX, TEMPS.ep1).DEF };
const de = (d: Donnees) => A[video(d)], im = (T: number): number => Math.round(T * 30) / 30;
/** T ≥ POSE : hors du film, la scène posée des miniatures (toujours dans la maison). */
const pose = (T: number) => T >= POSE;
export const DEF: DefMonde<Donnees> = {
  lieu: (d, T) => (pose(T) ? "maison/base" : de(d).lieu(d, im(T))),
  acteurs: (d, T) => (pose(T) ? MAISON : de(d)).acteurs(d, im(T)),
  fixe: (ou, d) => de(d).fixe(ou, d),
  mobile: (d, T, ou) => (pose(T) ? MAISON : de(d)).mobile!(d, im(T), pose(T) ? "base" : ou),
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return (pose(T) ? MAISON : de(d)).effets!(d, im(T), cam, pose(T) ? "base" : ou); },
  lumiere: (d, T, ou) => (pose(T) ? MAISON : de(d)).lumiere(d, im(T), pose(T) ? "base" : ou),
  prises: (d: Donnees, T: number) => { if (pose(T)) return []; const id = de(d).lieu(d, im(T)).split("/")[0], l = LIEUX.find((x) => x.id === id) as LieuAtelier & { prises?: (d: Donnees, T: number) => never[] }; return l.prises?.(d, im(T)) ?? []; },
  accroche: ["61 CONTRE 99"], jaune: [], yAccroche: 0.125,
} as DefMonde<Donnees>;
