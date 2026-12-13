/**
 * Lieu « qatar » (vidéo Messi, agent D) — instants clés calés sur les MOTS de la scène 5, mots 108 → 265 (`npx tsx scripts/mots.ts sportif-messi`).
 * Personnages chorégraphiés par jeu.ts (fonctions pures du temps) : `habitants` vide.
 *   108 « Puis vient la Coupe du monde 2022 » · 117 « Et tout commence mal » · 127 « perd deux à un » · 138 « Messi sur penalty » · 141 « L'équipe se relève »
 *   150 « du 18 décembre 2022 » · 158 « Messi ouvre le score » (1 – 0) · 164 « Di María double la mise » (2 – 0) · 169 « Mais à dix minutes de la fin » (80')
 *   178 « marque » (2 – 1) · 182 « une minute » (2 – 2) · 186 « En prolongation » · 189 « redonne » (3 – 2) · 193 « Mbappé égalise » (3 – 3)
 *   204 « Tout se joue aux tirs au but » · 212 « réussit » · 219 « arrête » · 226 « marque le dernier » · 230 « quatre tirs au but à deux »
 *   236 « Lionel Messi est champion du monde » · 242 « Il reçoit aussi » · 259 « Personne ne l'avait jamais gagné deux fois »
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";

export const S5 = 5;
export const AV = 0.06;

export const habitants = (_mot: MotFn): Habitant[] => [];

export function evenements(mot: MotFn): Record<string, number> {
  const m = (k: number) => mot(S5, k);
  const c = (k: number) => mot(S5, k) - AV;
  return {
    qatar_p01: c(108),
    qatar_p02: c(117),
    qatar_p03: c(127),
    qatar_p04: c(141),
    qatar_p05: c(150),
    qatar_p06: c(158),
    qatar_p07: c(169),
    qatar_p08: c(186),
    qatar_p09: c(193),
    qatar_p10: c(204),
    qatar_p11: c(223),
    qatar_p12: c(236),
    qatar_p13: c(242),
    qatar_p14: c(259),
    qatar_fin: mot(6, 0) - AV,
    qatar_2022: m(114),
    qatar_mal: m(118),
    qatar_12: m(128),
    qatar_pen1: m(138) + 0.05,
    qatar_date: m(151),
    qatar_france: m(154),
    qatar_tir10: m(158) + 0.2,
    qatar_tir20: m(165) + 0.05,
    qatar_80: m(171),
    qatar_tir21: m(178) - 0.15,
    qatar_tir22: m(182) - 0.15,
    qatar_tir32: m(189) - 0.2,
    qatar_tir33: m(193) + 0.15,
    qatar_trois: m(202),
    qatar_tab: m(207),
    qatar_tabMessi: m(212) - 0.25,
    qatar_tabArret: m(219) - 0.25,
    qatar_tabMontiel: m(226) - 0.2,
    qatar_42: m(230),
    qatar_champion: m(236),
    qatar_monde: m(239),
    qatar_meilleur: m(250),
    qatar_deux: m(264),
  };
}
