/**
 * Lieu « epreuves » (vidéo Messi, agent D) — instants clés calés sur les MOTS de la scène 4 (`npx tsx scripts/mots.ts sportif-messi`).
 * Les personnages ne passent PAS par `Habitant` : ils sont chorégraphiés par jeu.ts (fonctions pures du temps), d'où `habitants` vide.
 *   0 « Mais avec l'Argentine » · 10 « En 2014, au Brésil » · 17 « capitaine » · 32 « Face à l'Allemagne » · 42 « un à zéro » · 45 « Messi reçoit »
 *   48 « trophée » · 54 « mais la coupe » · 59 « Un an plus tard » · 64 « 2015 » · 78 « Zéro à zéro » · 85 « Aux tirs au but » · 90 « réussit »
 *   93 « mais le Chili » · 97 « quatre à un » · 100 « En 2016 » · 111 « New York » · 113 « Encore zéro à zéro » · 117 « Encore les tirs au but »
 *   122 « Cette fois » · 128 « passe à côté » · 131 « et le Chili » · 135 « quatre à deux » · 138 « C'est la deuxième finale » · 148 « Après ce match »
 *   158 « Puis il revient » · 164 « En 2018 » · 169 « huitième » · 180 « quatre à trois » · 183 « Il est souvent critiqué » · 203 « Les années passent »
 *   213 « ce titre, le gagnera-t-il un jour ? »
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";

export const S4 = 4;
/** avance d'une coupe sur son mot (identique à decoupage.ts) */
export const AV = 0.06;

export const habitants = (_mot: MotFn): Habitant[] => [];

export function evenements(mot: MotFn): Record<string, number> {
  const m = (k: number) => mot(S4, k);
  const c = (k: number) => mot(S4, k) - AV;
  return {
    // coupes des plans (début des tableaux)
    epreuves_p01: c(0),
    epreuves_p02: c(10),
    epreuves_p03: c(32),
    epreuves_p04: c(45),
    epreuves_p05: c(59),
    epreuves_p06: c(78),
    epreuves_p07: c(100),
    epreuves_p08: c(122),
    epreuves_p09: c(131),
    epreuves_p10: c(148),
    epreuves_p11: c(164),
    epreuves_p12: c(183),
    epreuves_p13: c(203),
    epreuves_p14: c(213),
    epreuves_fin: mot(5, 0) - AV,
    // mots
    epreuves_2014: m(11),
    epreuves_capitaine: m(17),
    epreuves_prolong: m(39),
    epreuves_01: m(42),
    epreuves_trophee: m(48),
    epreuves_coupe: m(54),
    epreuves_2015: m(64),
    epreuves_santiago: m(74),
    epreuves_tab15: m(85),
    epreuves_tir15: m(90) - 0.15,
    epreuves_chili15: m(93),
    epreuves_14: m(97),
    epreuves_2016: m(101),
    epreuves_ny: m(111),
    epreuves_00b: m(114),
    epreuves_tab16: m(117),
    epreuves_tir16: m(125) + 0.05,
    epreuves_cote: m(128),
    epreuves_24: m(135),
    epreuves_perdue: m(140),
    epreuves_annonce: m(152),
    epreuves_revient: m(158),
    epreuves_decision: m(163),
    epreuves_2018: m(165),
    epreuves_huitieme: m(169),
    epreuves_score18: m(178),
    epreuves_34: m(180),
    epreuves_critique: m(186),
    epreuves_reproche: m(190),
    epreuves_annees: m(204),
    epreuves_question: m(208),
    epreuves_titre: m(214),
    epreuves_jour: m(218),
  };
}
