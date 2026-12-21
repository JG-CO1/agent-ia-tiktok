/**
 * Lieu « turin » (vidéo Ronaldo, agent C) — instants clés calés sur les MOTS (`npx tsx scripts/mots.ts sportif-ronaldo`).
 * Les personnages ne passent PAS par `Habitant` : ils sont chorégraphiés par jeu.ts (fonctions pures du temps), d'où `habitants` vide.
 * Scène 5 (mots 0 → 112) : 0 « Après neuf saisons à Madrid » · 12 « 10 juillet 2018 » · 19 « Juventus » · 22 « À trente-trois ans »
 *   · 33 « une nouvelle défense à battre » · 43 « Supercoupe » · 45 « championnat d'Italie » · 49 « Coupe d'Italie » · 51 « Lors de ses trois
 *   premières saisons » · 62 « quatre-vingt-un buts » · 64 « plus que n'importe quel autre » · 74 « meilleur buteur de Serie A » · 79 « Il devient
 *   ainsi le premier » · 91 « Angleterre » · 93 « Espagne » · 96 « Italie » · 97 « En trois ans » · 102 « cent trente-trois matchs » · 106 « cent un
 *   buts » · 111 « cinq trophées » · 113 (plan suivant : lieu « manchester »).
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";

/** avance d'une coupe sur son mot (identique à decoupage.ts) */
export const AV = 0.06;
/** plans du lieu : [identifiant, scène, mot de départ] (même ordre que plans.ts) */
export const DEBUTS: Array<[string, number, number]> = [
  ["t01", 5, 0], ["t02", 5, 11], ["t03", 5, 22], ["t04", 5, 33], ["t05", 5, 42], ["t06", 5, 51], ["t07", 5, 64], ["t08", 5, 79], ["t09", 5, 97],
];

export const habitants = (_mot: MotFn): Habitant[] => [];

export function evenements(mot: MotFn): Record<string, number> {
  const e: Record<string, number> = {};
  for (const [id, s, k] of DEBUTS) e[`tur_${id}`] = mot(s, k) - AV;
  e.tur_fin = mot(5, 113) - AV;
  const m = (k: number) => mot(5, k);
  Object.assign(e, {
    tur_date: m(12),
    tur_juve: m(19),
    tur_turin: m(39),
    tur_super: m(43),
    tur_champ: m(45),
    tur_coupe: m(49),
    tur_81: m(62),
    tur_plus: m(64),
    tur_meilleur: m(74),
    tur_angl: m(91),
    tur_esp: m(93),
    tur_ita: m(96),
    tur_133: m(102),
    tur_101: m(106),
    tur_5: m(111),
  });
  return e;
}
