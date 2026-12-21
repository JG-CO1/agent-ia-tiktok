/**
 * Lieu « portugal » (vidéo Ronaldo, agent D) — instants clés calés sur les MOTS (`npx tsx scripts/mots.ts sportif-ronaldo`).
 * Scène 4, mots 166 → 275 (303,4 → 343,6 s) et scène 6, mots 0 → 90 (419,9 → 456,5 s). Personnages chorégraphiés par jeu.ts (fonctions pures
 * du temps) : `habitants` vide.
 *   S4 : 166 « Mais avec le Portugal » · 175 « En 2014 » · 184 « il souffre » · 189 « genou » · 193 « blessure » · 198 « Deux ans plus tard »
 *        203 « l'Euro 2016 » · 214 « Stade de France » · 217 « Mais en première période » · 224 « touché » · 227 « quitter » · 230 « Ses coéquipiers »
 *        236 « Le match va » · 240 « prolongations » · 241 « À la cent-neuvième » · 246 « marque » · 247 « Le Portugal gagne » · 254 « remporte »
 *        262 « Trois ans plus tard » · 267 « soulève » · 270 « Ligue des nations »
 *   S6 : 0 « En 2026 » · 6 « sixième » · 10 « Pendant l'été » · 16 / 18 / 21 (144e, 145e, 146e) · 27 « Il devient » · 35 « six » · 44-50 années
 *        51 « Le 5 novembre 2026 » · 56 « annonce » · 60 « Il quitte » · 69 « trente-quatre » · 73 « quarante-six » · 75 « Deux records »
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";

export const S4 = 4;
export const S6 = 6;
export const AV = 0.06;

export const habitants = (_mot: MotFn): Habitant[] => [];

/** Débuts des plans (mot du plan − 0,06 s, comme le découpage). */
export const MOTS_S4 = [166, 175, 184, 198, 217, 230, 241, 247, 262, 270];
export const MOTS_S6 = [0, 10, 17, 27, 43, 51, 60, 75];

export function evenements(mot: MotFn): Record<string, number> {
  const a = (k: number) => mot(S4, k);
  const b = (k: number) => mot(S6, k);
  const o: Record<string, number> = {};
  MOTS_S4.forEach((k, i) => (o[`portugal_p${String(i + 1).padStart(2, "0")}`] = a(k) - AV));
  MOTS_S6.forEach((k, i) => (o[`portugal_q${String(i + 1).padStart(2, "0")}`] = b(k) - AV));
  return {
    ...o,
    portugal_s4fin: mot(5, 0) - AV,
    portugal_s6fin: b(91) - AV,
    portugal_2014: a(176),
    portugal_genou: a(189),
    portugal_cuisse: a(196),
    portugal_euro: a(203),
    portugal_finale: a(209),
    portugal_stade: a(214),
    portugal_touche: a(224),
    portugal_quitter: a(227),
    portugal_prolong: a(239),
    portugal_109: a(243),
    portugal_marque: a(246),
    portugal_gagne: a(249),
    portugal_remporte: a(254),
    portugal_2019: a(262),
    portugal_souleve: a(267),
    portugal_ldn: a(270),
    portugal_2026: b(1),
    portugal_sixieme: b(6),
    portugal_b144: b(16),
    portugal_b145: b(18),
    portugal_b146: b(21),
    portugal_six: b(35),
    portugal_a2006: b(44),
    portugal_a2010: b(45),
    portugal_a2014: b(46),
    portugal_a2018: b(47),
    portugal_a2022: b(48),
    portugal_a2026: b(50),
    portugal_5nov: b(52),
    portugal_annonce: b(56),
    portugal_sel234: b(67),
    portugal_buts146: b(72),
    portugal_records: b(75),
    portugal_matchs: b(85),
    portugal_buts: b(90),
  };
}
