/**
 * Lieu « riyad » (vidéo Ronaldo, agent D) — instants clés calés sur les MOTS (`npx tsx scripts/mots.ts sportif-ronaldo`).
 * Scène 5, mots 154 → 206 (396,6 → 419,8 s) et scène 6, mots 91 → 150 (456,6 → 476,3 s ; le mot 151 ouvre le retour à Madère).
 * Personnages chorégraphiés par jeu.ts (fonctions pures du temps) : `habitants` vide.
 *   S5 : 154 « Ronaldo choisit alors un nouveau défi » · 161 « 30 décembre 2022 » · 164 « le club saoudien » · 168 « annonce » · 171 « Fin janvier 2023 »
 *        175 « joue » · 182 « Un nouveau continent » · 189 « de nouveaux stades » · 192 « Une fois encore » · 196 « repart » · 198 « zéro »
 *        203 « il continue » · 206 « marquer »
 *   S6 : 91 « Il est aussi devenu » · 100 « neuf cents » · 102 « buts » · 105 « Avec Al-Nassr » · 113 « porte » · 115 « brassard »
 *        118 « Le 16 décembre 2026 » · 123 « marque » · 124 « deux fois » · 128 « Al Fayha » · 133 « quatre à deux »
 *        136 « Ce sont les buts » · 141 « neuf cent quatre-vingt-dix » · 145 « neuf cent quatre-vingt-onze »
 */
import type { Habitant } from "../../../../ville/foule";
import type { MotFn } from "../../../longue/contrat";

export const S5 = 5;
export const S6 = 6;
export const AV = 0.06;

export const habitants = (_mot: MotFn): Habitant[] => [];

/** Débuts des plans (mot du plan − 0,06 s, comme le découpage). */
export const MOTS_S5 = [154, 164, 171, 182, 192, 203];
export const MOTS_S6 = [91, 105, 118, 126, 136];

export function evenements(mot: MotFn): Record<string, number> {
  const a = (k: number) => mot(S5, k);
  const b = (k: number) => mot(S6, k);
  const o: Record<string, number> = {};
  MOTS_S5.forEach((k, i) => (o[`riyad_r${String(i + 1).padStart(2, "0")}`] = a(k) - AV));
  MOTS_S6.forEach((k, i) => (o[`riyad_s${String(i + 1).padStart(2, "0")}`] = b(k) - AV));
  return {
    ...o,
    riyad_s5fin: mot(6, 0) - AV,
    riyad_s6fin: b(151) - AV,
    riyad_30dec: a(161),
    riyad_annonce: a(168),
    riyad_janvier: a(172),
    riyad_joue: a(175),
    riyad_continent: a(184),
    riyad_stades: a(190),
    riyad_repart: a(196),
    riyad_zero: a(198),
    riyad_continue: a(204),
    riyad_marquer: a(206),
    riyad_900: b(100),
    riyad_buts900: b(102),
    riyad_porte: b(113),
    riyad_brassard: b(115),
    riyad_16dec: b(119),
    riyad_marque: b(123),
    riyad_deux: b(124),
    riyad_fayha: b(128),
    riyad_42: b(133),
    riyad_990: b(141),
    riyad_991: b(145),
  };
}
