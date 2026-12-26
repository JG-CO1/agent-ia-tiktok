/**
 * Longue « le cimetière » (longuecimetiere) — l'assemblage : les cinq lieux + la table TEMPS → une seule `DefMonde`. PUR (aucun DOM).
 * Pour écrire un lieu : `lieux/<lieu>/lieu.ts` (export `LIEU: LieuLC`), `plans.ts` (export `PLANS`), `sons.ts` (une fonction `sons(recit, minutage, plans, data)`).
 */
import { assembler } from "../atelier/longue";
import type { DefMonde } from "../atelier/Scene";
import { TEMPS } from "./histoire";
import type { Donnees } from "./temps";
import { LIEU as COLLINE } from "./lieux/colline/lieu";
import { LIEU as ENTERREMENT } from "./lieux/enterrement/lieu";
import { LIEU as MAISON } from "./lieux/maison/lieu";
import { LIEU as NUIT } from "./lieux/nuit/lieu";
import { LIEU as RETOUR } from "./lieux/retour/lieu";

export const LIEUX = [COLLINE, MAISON, ENTERREMENT, NUIT, RETOUR];
const { DEF: BRUT } = assembler(LIEUX, TEMPS);
/** Le lieu, les gestes et les objets avancent image par image, même pour un contrôle qui échantillonne entre deux images : aucun flash à une frontière. */
const im = (T: number) => Math.round(T * 30) / 30;
export const DEF: DefMonde<Donnees> = { ...BRUT, lieu: (d, T) => BRUT.lieu(d, im(T)), acteurs: (d, T) => BRUT.acteurs(d, im(T)), mobile: (d, T, ou) => BRUT.mobile!(d, im(T), ou), effets: (d, T, cam, ou) => BRUT.effets!(d, im(T), cam, ou), lumiere: (d, T, ou) => BRUT.lumiere(d, im(T), ou) };
