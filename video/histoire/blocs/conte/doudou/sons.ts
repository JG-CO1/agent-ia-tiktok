/**
 * « Allo doudou » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, boucle de 626 images) orchestrée pour cette histoire, sans chanson ni paroles,
 * + bruitages synthétisés discrets (src/audio/synth-doudou.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix
 * (jamais de temps fixes) ; la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1-2 la place en fête : arpège majeur, fête lointaine, cloche, petits pas de danse, sonneries de téléphone jouet à l'oreille
 *   3   le banc : la fête se retire, soupir de Madame Lopez, silence à « maman est morte »
 *   4   la chambre : grillons, tiroir, plume du mot, thème doux
 *   5   la mairie : porte, pas, horloge arrêtée (toc sourd, cordes graves)
 *   6   la lettre : plume mot à mot, thème et cordes qui montent
 *   7   la vérité : la place danse pour lui, arpège majeur retrouvé, appels
 *   8   le souvenir : papier retourné, cuisine dorée, la musique se retire (cordes douces), sonnerie jouet
 *   9   l'appel : cloche, danse, toute la ville pleure, accord doré, note de piano pour maman, dernière note.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, ech, valides, type Pt } from "../numbers";
import { coups } from "./Decor";
import { motsLettre, motsNote } from "./histoire";

const O = (n: string) => `sfx/doudou/${n}.wav`;

export function sonsDoudou(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;

  // ---------------------------------------------------------------- Ambiances
  // la fête, au loin : scènes 1-2, la danse de la scène 7 et de la scène 9
  c.piste(O("fete"), G, 0.55, [
    [0, 0], [0.3, 0.3], [ev.s3 - 0.3, 0.3], [ev.s3 + 0.6, 0.0], [ev.s7 - 0.2, 0], [ev.s7 + 0.3, 0.22], [ev.personne, 0.22], [ev.personne + 0.6, 0],
    [ev.heures9 - 0.2, 0], [ev.heures9 + 0.2, 0.32], [ev.toute9 + 0.4, 0.3], [ev.ville9 + 1.5, 0.1], [tFinMus - 1.0, 0.0], [d.fin, 0],
  ], { periode: 8 });
  // la nuit de la chambre
  c.piste(O("grillons"), G, 0.55, [[0, 0], [ev.s4 - 0.1, 0], [ev.s4 + 0.4, 0.34], [ev.s5 - 0.3, 0.3], [ev.s5, 0], [d.fin, 0]], { periode: 8 });
  // le vent sur la place, le matin de la mairie
  c.piste(NUM("vent"), G, 0.55, [[0, 0], [ev.s5 - 0.1, 0], [ev.s5 + 0.3, 0.12], [ev.mairie + 0.2, 0.12], [ev.horloge, 0], [d.fin, 0]], { periode: 5 });

  // ---------------------------------------------------------------- Musique (stems)
  c.piste(STEM("arpege-majeur"), G, 0.6, [
    [0, 0], [0.03, 0.5], [ev.s3 - 0.2, 0.5], [ev.s3 + 0.5, 0.0],
    [ev.s7 - 0.1, 0.0], [ev.s7 + 0.4, 0.4], [ev.personne, 0.4], [ev.personne + 0.5, 0.0],
    [ev.heures9 - 0.1, 0.0], [ev.heures9 + 0.3, 0.5], [ev.toute9 + 0.5, 0.5], [tFinNarr - 0.5, 0.2], [tFinMus, 0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [ev.tout - 0.2, 0], [ev.tout + 0.1, 0.35], [ev.s3 - 0.2, 0.35], [ev.s3 + 0.4, 0], [ev.toute9, 0], [ev.toute9 + 0.3, 0.35], [ev.ville9 + 1.2, 0.1], [ev.souriant, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.tout - 0.3, 0], [ev.tout + 0.1, 0.3], [ev.s3 - 0.2, 0.3], [ev.s3 + 0.3, 0], [ev.s7 + 0.4, 0], [ev.s7 + 0.8, 0.25], [ev.personne, 0.25], [ev.personne + 0.4, 0], [ev.heures9, 0], [ev.heures9 + 0.4, 0.3], [ev.ville9, 0.3], [ev.ville9 + 1.0, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("pad-majeur"), G, 0.4, [
    [0, 0], [0.3, 0.35], [ev.s3 - 0.1, 0.3], [ev.s3 + 0.6, 0.0],
    [ev.s7, 0.0], [ev.s7 + 0.8, 0.3], [ev.personne, 0.3], [ev.personne + 0.5, 0.0],
    [ev.s8 + 3.0, 0.0], [ev.cest - 0.2, 0.35], [ev.s9, 0.0],
    [ev.toute9 - 0.1, 0.0], [ev.toute9 + 0.5, 0.5], [ev.voix, 0.5], [ev.saurais, 0.4], [tFinMus, 0.1], [d.fin, 0],
  ], { niveau: NIV });
  // le banc, la perte : le pad mineur, puis le silence à « maman est morte »
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [ev.s3 + 0.2, 0], [ev.s3 + 1.0, 0.4], [ev.maman3 - 0.3, 0.4], [ev.maman3 + 0.2, 0.0], [ev.s4 - 0.2, 0.0],
    [ev.s4 + 0.4, 0.3], [ev.tiroir, 0.3], [ev.s5 - 0.2, 0.3], [ev.s5 + 0.4, 0.3], [ev.horloge, 0.3], [ev.s6, 0.35], [ev.s7 - 0.1, 0.35], [ev.s7 + 0.4, 0.0],
    [ev.s8 + 0.1, 0.0], [ev.s8 + 0.6, 0.25], [ev.s9, 0.2], [ev.s9 + 0.6, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.s3 + 0.4, 0], [ev.s3 + 1.0, 0.3], [ev.maman3 - 0.3, 0.3], [ev.maman3 + 0.2, 0], [ev.horloge, 0], [ev.horloge + 0.3, 0.35], [ev.dansBureau, 0.35], [ev.s6, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.s4 + 0.6, 0], [ev.trouve, 0.3], [ev.pour, 0.4], [ev.s5 - 0.2, 0.3], [ev.s5, 0.0],
    [ev.s6, 0.0], [ev.s6 + 0.4, 0.3], [ev.refusera, 0.4], [ev.s7 - 0.1, 0.35], [ev.s7 + 0.4, 0],
    [ev.s7 + 4.5, 0.0], [ev.moi27 - 0.2, 0.3], [ev.s8, 0.3], [ev.s8 + 0.5, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [ev.horloge - 0.3, 0], [ev.horloge + 0.3, 0.35], [ev.enterrement, 0.4], [ev.bureau, 0.3], [ev.maman5 + 0.5, 0.0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], [ev.horloge, 0], [ev.horloge + 0.2, 0.35], [ev.dansBureau, 0.3], [ev.dansBureau + 0.5, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.s6 + 0.3, 0], [ev.s6 + 1.2, 0.35], [ev.celui6, 0.45], [ev.s7 - 0.1, 0.4], [ev.s7 + 0.3, 0.0],
    [ev.s8 + 0.2, 0.0], [ev.bebe, 0.0], [ev.cuisine - 0.4, 0.35], [ev.tel8, 0.4], [ev.cest, 0.35], [ev.s9 - 0.1, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [ev.toute9 - 0.2, 0], [ev.toute9 + 0.6, 0.45], [ev.voix, 0.5], [ev.saurais, 0.35], [tFinMus, 0.06], [d.fin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Cloche : trois coups qui s'éteignent à chaque sonnerie
  coups(ev).forEach((t0, i) => {
    const fort = i === 0 || i === 2 ? 1 : 0.75;
    H(O("cloche"), t0 + 0.1, 0.26 * fort, { duck: 0.4, fade: 1.6, duree: 5.5 });
    H(O("cloche"), t0 + 0.95, 0.14 * fort, { duck: 0.45, fade: 1.2, duree: 4.5 });
    H(O("cloche"), t0 + 1.75, 0.08 * fort, { duck: 0.5, fade: 1.0, duree: 3.5 });
  });

  // ---------------------------------------------------------------- Pas de danse : un tapotement discret à chaque temps de la danse (0,5 s), jamais de rythme musical
  const danse = (t0: number, t1: number, vol: number) => {
    for (let k = 0, t = t0; t < t1; k++, t += 0.5) H(O(k % 2 ? "pas-b" : "pas-a"), t, vol, { duck: 0.6 });
  };
  danse(ev.tout, ev.s2 + 0.05, 0.05);
  danse(ev.voisins, ev.lopezM, 0.05);
  danse(ev.toute, ev.personne, 0.045);
  danse(ev.heures9, ev.ville9 + 1.0, 0.05);
  // sonneries de téléphone jouet : les mains à l'oreille
  H(O("sonnerie"), ev.oreille - 0.05, 0.1, { duck: 0.5 });
  H(O("sonnerie"), ev.tout + 6.0, 0.08, { duck: 0.5 });
  H(O("sonnerie"), ev.appel - 0.05, 0.1, { duck: 0.5 });
  H(O("sonnerie"), ev.tel8 - 0.1, 0.1, { duck: 0.5 });
  H(O("sonnerie"), ev.leveMain - 0.05, 0.12, { duck: 0.5 });
  H(O("sonnerie"), ev.oreille9 + 0.1, 0.1, { duck: 0.5 });
  H(O("froissement"), ev.tous - 0.1, 0.12, { duck: 0.5 });
  H(O("froissement"), ev.toute9 + 0.05, 0.12, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 3 : Lopez, le soupir, le silence
  for (let k = 0, t = ev.s3 + 0.3; t < ev.s3 + 2.7; k++, t += 0.34) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.09, { duck: 0.55 });
  H(NUM("souffle"), ev.soupire - 0.1, 0.16, { duck: 0.3 });
  H(NUM("swell-grave"), ev.maman3 - 0.1, 0.14, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 4 : la chambre, le tiroir, le mot
  for (let k = 0, t = ev.s4 + 0.1; t < ev.tiroir - 0.1; k++, t += 0.4) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.07, { duck: 0.55 });
  H(O("tiroir"), ev.tiroir + 0.05, 0.3, { duck: 0.4 });
  H(O("froissement"), ev.telephone - 0.05, 0.1, { duck: 0.5 });
  motsNote(d.mot).forEach((w) => H(O("plume"), w.t - 0.02, 0.05, { duck: 0.3 }));
  H(O("note-or"), ev.doudou4 - 0.1, 0.12, { duck: 0.4, fade: 1.5, duree: 5.0 });

  // ---------------------------------------------------------------- Scène 5 : la mairie
  for (let k = 0, t = ev.s5 + 0.2; t < ev.horloge - 0.2; k++, t += 0.36) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.08, { duck: 0.55 });
  H(O("porte"), ev.mairie + 0.15, 0.24, { duck: 0.4 });
  H(O("horloge-arret"), ev.horloge - 0.05, 0.34, { duck: 0.3, fade: 1.2, duree: 2.6 });
  for (let k = 0, t = ev.horloge + 0.2; t < ev.enterrement + 0.6; k++, t += 0.45) H(O("pas-carrelage"), t, 0.07, { duck: 0.55 });
  for (let k = 0, t = ev.dansBureau + 0.1; t < ev.maire5 - 0.2; k++, t += 0.4) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.07, { duck: 0.55 });
  H(O("papier"), ev.lettre - 0.1, 0.1, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 6 : la plume écrit chaque mot de la lettre
  motsLettre(d.mot).forEach((w) => H(O("plume"), w.t - 0.02, 0.05, { duck: 0.3 }));

  // ---------------------------------------------------------------- Scène 8 : le souvenir
  H(O("papier"), ev.derriere - 0.1, 0.16, { duck: 0.45 });
  for (let k = 0, t = ev.bebe; t < ev.cest; k++, t += 0.5) H(O("pas-carrelage"), t, 0.04, { duck: 0.6 });
  H(O("note-or"), ev.cest - 0.1, 0.1, { duck: 0.4, fade: 1.4, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 9 : la lumière dorée
  H(O("accord-or"), ev.toute9 + 0.1, 0.3, { duck: 0.4, fade: 1.8, duree: Math.max(4, d.fin - ev.toute9 - 0.5) });
  H(O("note-or"), ev.voix - 0.58, 0.2, { duck: 0.45, fade: 1.6, duree: 5.0 });
  H(O("note-or-haute"), ev.fois - 0.1, 0.1, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.fois) });
  void [ech, tFinNarr];

  return valides(c.sons);
}
