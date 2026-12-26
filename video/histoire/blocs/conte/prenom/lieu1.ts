/** LE DERNIER PRÉNOM — épisode 1, le premier combat, assemblé pour le moteur. PUR. */
import type { LieuAtelier } from "../atelier/longue";
import { presents } from "./combat1";
import { effets, flash, lumieres, matiere } from "./combat1-decor";
import { rueFixe } from "./rue";

export const COMBAT1: LieuAtelier = { id: "rue", ou: () => "avant-casse", acteurs: (_d, T) => (flash(T) ? [] : presents(T)), fixe: (r) => rueFixe(r), mobile: (_d, T) => matiere(T), effets: (_d, T, cam) => effets(T, cam), lumiere: (_d, T) => lumieres(T) };
