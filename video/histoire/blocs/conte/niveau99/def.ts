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
import { LIEU as MAISON } from "./lieux/maison/lieu";
import { LIEU as RUE } from "./lieux/rue/lieu";
import { LIEU as SOMMET } from "./lieux/sommet/lieu";

const LIEUX: LieuAtelier[] = [MAISON, BORNE, RUE, BAKO, ETAGES, SOMMET];
const A = { film: assembler(LIEUX, TEMPS.film).DEF, ep1: assembler(LIEUX, TEMPS.ep1).DEF };
const de = (d: Donnees) => A[video(d)], im = (T: number): number => Math.round(T * 30) / 30;
export const DEF: DefMonde<Donnees> = {
  lieu: (d, T) => de(d).lieu(d, im(T)),
  acteurs: (d, T) => de(d).acteurs(d, im(T)),
  fixe: (ou, d) => de(d).fixe(ou, d),
  mobile: (d, T, ou) => de(d).mobile!(d, im(T), ou),
  effets: (d, T, cam, ou) => { DEF.yAccroche = miniature(cam) ? 4 : 0.125; return de(d).effets!(d, im(T), cam, ou); },
  lumiere: (d, T, ou) => de(d).lumiere(d, im(T), ou),
  prises: (d: Donnees, T: number) => { const id = de(d).lieu(d, im(T)).split("/")[0], l = LIEUX.find((x) => x.id === id) as LieuAtelier & { prises?: (d: Donnees, T: number) => never[] }; return l.prises?.(d, im(T)) ?? []; },
  accroche: ["61 CONTRE 99"], jaune: [], yAccroche: 0.125,
} as DefMonde<Donnees>;
