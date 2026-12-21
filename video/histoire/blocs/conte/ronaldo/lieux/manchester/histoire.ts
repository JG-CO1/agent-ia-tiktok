/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) — instants clés calés sur les MOTS (`npx tsx scripts/mots.ts sportif-ronaldo`).
 * Les personnages ne passent PAS par `Habitant` : ils sont chorégraphiés par jeu.ts (fonctions pures du temps), d'où `habitants` vide.
 * Scène 2 (mots 146 → 196) : 146 « Le 16 août 2003 » · 155 « match » · 163 « quatre à zéro » · 166 « Son entraîneur » · 175 « Le garçon de Madère »
 *   · 188 « un football plus rude » · 196 « pluie ».
 * Scène 3 (entière) : 0 « En Angleterre » · 8 « 2005 » · 9 « un drame » · 16 « meurt » · 17 « Ronaldo n'a que vingt ans » · 28 « Mais il continue »
 *   · 36 « marque » · 46 « trois titres » · 51 « Lors de la saison » · 55 « 2007-2008 » · 58 « trente-et-un » · 61 « trente-quatre » · 67 « meilleur buteur »
 *   · 69 « Puis arrive la finale » · 72 « finale » · 80 « Moscou » · 88 « Ronaldo ouvre le score » · 93 « tête » · 97 « un partout » · 99 « tirs au but »
 *   · 106 « Au bout du suspense » · 113 « six » · 118 « cinq » · 119 « champion d'Europe » · 130 « Ballon d'Or » · 139 « Après six saisons » · 157 « Et un nouveau défi ».
 * Scène 5 (mots 113 → 153) : 113 « Le 31 août 2021 » · 129 « Mais cette deuxième aventure » · 136 « novembre 2022 » · 140 « annonce » · 154 (agent D).
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";

/** avance d'une coupe sur son mot (identique à decoupage.ts) */
export const AV = 0.06;
/** plans du lieu : [identifiant, scène, mot de départ] (même ordre que plans.ts) */
export const DEBUTS: Array<[string, number, number]> = [
  ["c01", 2, 146], ["c02", 2, 155], ["c03", 2, 166], ["c04", 2, 175], ["c05", 2, 188],
  ["d01", 3, 0], ["d02", 3, 9], ["d03", 3, 28], ["d04", 3, 36], ["d05", 3, 51], ["d06", 3, 60], ["d07", 3, 69], ["d08", 3, 79],
  ["d09", 3, 88], ["d10", 3, 99], ["d11", 3, 110], ["d12", 3, 119], ["d13", 3, 130], ["d14", 3, 139], ["d15", 3, 157],
  ["r01", 5, 113], ["r02", 5, 129], ["r03", 5, 140],
];
/** fin de chaque bloc de plans (début du plan suivant, d'un autre lieu) */
export const FINS: Record<string, [number, number]> = { c05: [3, 0], d15: [4, 0], r03: [5, 154] };

export const habitants = (_mot: MotFn): Habitant[] => [];

export function evenements(mot: MotFn): Record<string, number> {
  const e: Record<string, number> = {};
  for (const [id, s, k] of DEBUTS) e[`man_${id}`] = mot(s, k) - AV;
  e.man_fin_c = mot(3, 0) - AV;
  e.man_fin_d = mot(4, 0) - AV;
  e.man_fin_r = mot(5, 154) - AV;
  const m2 = (k: number) => mot(2, k);
  const m3 = (k: number) => mot(3, k);
  const m5 = (k: number) => mot(5, k);
  Object.assign(e, {
    // scène 2
    man_aout03: m2(147),
    man_bolton: m2(159),
    man_40: m2(163),
    man_ferguson: m2(168),
    man_merveilleux: m2(173),
    man_angleterre: m2(181),
    man_langue: m2(184),
    man_rude: m2(191),
    man_pluie: m2(196),
    // scène 3
    man_2005: m3(8),
    man_drame: m3(10),
    man_meurt: m3(16),
    man_vingt: m3(17),
    man_continue: m3(28),
    man_avancer: m3(31),
    man_marque: m3(36),
    man_trois: m3(46),
    man_champion3: m3(49),
    man_0708: m3(55),
    man_31: m3(58),
    man_34: m3(61),
    man_meilleur: m3(67),
    man_finale: m3(72),
    man_moscou: m3(80),
    man_chelsea: m3(87),
    man_tete: m3(93),
    man_egalise: m3(96),
    man_11: m3(97),
    man_tab: m3(103),
    man_suspense: m3(109),
    man_65: m3(113),
    man_cinq: m3(118),
    man_champion: m3(119),
    man_europe: m3(122),
    man_annee: m3(124),
    man_ballon: m3(130),
    man_six: m3(140),
    man_monde: m3(156),
    man_defi: m3(160),
    man_espagne: m3(164),
    // scène 5
    man_aout21: m5(114),
    man_retour: m5(120),
    man_revele: m5(128),
    man_vite: m5(134),
    man_nov22: m5(136),
    man_accord: m5(145),
    man_contrat: m5(153),
  });
  return e;
}
