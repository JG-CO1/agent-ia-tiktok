/**
 * « Règle n°6 » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, boucle de 626 images) orchestrée pour cette histoire, sans chanson ni paroles,
 * + bruitages synthétisés (src/audio/synth-frontiere.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix (jamais de temps fixes) ;
 * la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1   la règle : pad sombre, tic-tac de l'horloge qui approche de dix-huit heures
 *   2   deux zones : crépitement du feu côté rouge, vent glacé côté bleu
 *   3   grand-mère : thème doux, vent léger
 *   4   la ligne recule : craquements du sol et de la glace, basse, tension, dispute
 *   5   la ligne pulse : pouls grave de plus en plus faible (battements de l'histoire), pad
 *   6   17 h 59 : tic-tac, tension qui monte, feu, lumière qui s'éteint, pas de course, gong de dix-huit heures, traversée : tout se coupe
 *   7   le froid : frisson, vent, pas dans la neige, cordes douces
 *   8   la vérité : le VIDE (musique coupée) puis le souvenir (feu, givre), la ligne qui bat avec elle
 *   9   « Venez ! » : foule qui avance, braises, chaleur qui rejoint le froid (accord ému), embrasement de l'aurore, fonte
 *   10  l'appel : nappe majeure, notes d'aurore, dernière note.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, valides, type Pt } from "../numbers";
import { battements, fbDebut, fbFin } from "./histoire";

const O = (n: string) => `sfx/frontiere/${n}.wav`;

export function sonsFrontiere(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;
  const sv0 = fbDebut(ev);
  const sv1 = fbFin(ev);

  // ---------------------------------------------------------------- Ambiances
  // le feu : côté rouge (scène 2), la rue qui brûle (scène 6), le souvenir (scène 8), puis il s'éteint dans l'aurore
  c.piste(O("crepite"), G, 0.55, [
    [0, 0], [ev.cote1 - 0.3, 0], [ev.cote1 + 0.2, 0.3], [ev.cote2 - 0.2, 0.3], [ev.cote2 + 0.4, 0.05], [ev.s2, 0.04], [ev.s3, 0.12], [ev.s4, 0.08],
    [ev.feu - 0.1, 0.1], [ev.rue, 0.5], [ev.cours, 0.45], [ev.traverse - 0.2, 0.4], [ev.traverse + 0.5, 0.1], [ev.s7 - 0.2, 0.06],
    [sv0 - 0.05, 0.06], [sv0 + 0.1, 0.6], [sv1 - 0.1, 0.6], [sv1 + 0.2, 0.1], [ev.chaleur9, 0.1], [ev.embrase, 0.2], [ev.aurore + 0.8, 0.0], [d.fin, 0],
  ], { periode: 8 });
  // le vent glacé : côté bleu (scène 2), après la traversée, la glace du souvenir, jusqu'à la fonte
  c.piste(O("vent"), G, 0.55, [
    [0, 0], [ev.cote2 - 0.2, 0], [ev.cote2 + 0.5, 0.3], [ev.s2 - 0.1, 0.3], [ev.s2 + 0.6, 0.1], [ev.s3, 0.0],
    [ev.traverse + 0.1, 0], [ev.froid, 0.45], [ev.s7, 0.4], [ev.s7 + 0.6, 0.2],
    [ev.gele - 0.2, 0.0], [ev.gele + 0.2, 0.4], [sv1, 0.35], [sv1 + 0.4, 0.22], [ev.chaleur9 - 0.3, 0.2], [ev.embrase, 0.1], [ev.neige9, 0.18], [ev.fond, 0.0], [d.fin, 0],
  ], { periode: 8 });
  // la foule de la rue qui avance (pas pressés)
  c.piste(O("foule-pas"), G, 0.55, [
    [0, 0], [ev.voisin - 0.3, 0], [ev.voisin + 0.5, 0.18], [ev.dix, 0.3], [ev.rue9, 0.42], [ev.braises + 1.0, 0.36], [ev.chaleur9, 0.2], [ev.embrase - 0.3, 0.0], [d.fin, 0],
  ], { periode: 6 });
  // le feu qui fuit : les voisins qui courent (scène 6)
  c.piste(O("foule-pas"), G, 0.55, [[0, 0], [ev.feu + 0.1, 0], [ev.rue, 0.25], [ev.cote6 + 0.5, 0.2], [ev.eteint, 0.0], [d.fin, 0]], { periode: 6, t1: ev.eteint + 0.5 });

  // ---------------------------------------------------------------- Musique (stems)
  // pad mineur : toute la première moitié ; il s'efface avant la révélation et revient discrètement après
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [0.4, 0.32], [ev.s2, 0.3], [ev.s3, 0.32], [ev.s5, 0.28], [ev.s5 + 0.8, 0.0], [ev.traverse + 0.2, 0.0], [ev.s6 + 0.6, 0.0],
    [ev.s6 + 1.4, 0.26], [ev.sourit, 0.22], [ev.s7 - 0.6, 0.0], [sv1 + 0.2, 0.0], [ev.retient, 0.2], [ev.coute, 0.26], [ev.s8 - 0.1, 0.2], [ev.s8 + 0.4, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // arpège mineur : les deux zones, la ligne qui recule
  c.piste(STEM("arpege"), G, 0.6, [
    [0, 0], [ev.s1 - 0.1, 0], [ev.s1 + 0.4, 0.22], [ev.s2 - 0.2, 0.22], [ev.s2 + 0.5, 0.0], [ev.s3, 0.0], [ev.recule, 0.2], [ev.voisins - 0.3, 0.26], [ev.autres, 0.28], [ev.s4 - 0.1, 0.2], [ev.s4 + 0.6, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // le thème doux : grand-mère (scène 3), puis sa vérité et son sourire
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.mamie - 0.2, 0], [ev.mamie + 0.6, 0.28], [ev.signe, 0.3], [ev.s3 - 0.1, 0.22], [ev.s3 + 0.5, 0.0],
    [ev.sourit - 0.2, 0.0], [ev.sourit + 0.6, 0.28], [ev.tantmieux, 0.3], [ev.s7 - 0.5, 0.1], [ev.s7 - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // la basse et la tension : la ligne qui recule, 17 h 59
  c.piste(STEM("basse"), G, 0.5, [
    [0, 0], [ev.recule - 0.3, 0], [ev.recule + 0.4, 0.25], [ev.s4 - 0.2, 0.25], [ev.s4 + 0.5, 0.0], [ev.h1759 + 0.3, 0], [ev.h1759 + 1.2, 0.25], [ev.cours, 0.3], [ev.traverse - 0.05, 0.3], [ev.traverse + 0.12, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.accusent, 0], [ev.volent, 0.22], [ev.s4 - 0.1, 0.3], [ev.s4 + 0.3, 0.0],
    [ev.feu - 0.3, 0], [ev.rue, 0.25], [ev.eteint, 0.35], [ev.h18, 0.45], [ev.traverse - 0.05, 0.45], [ev.traverse + 0.12, 0.0],
    [ev.hurle - 0.2, 0], [ev.hurle + 0.3, 0.3], [ev.venez, 0.4], [ev.voisin - 0.1, 0.2], [ev.voisin + 0.6, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [
    [0, 0], [ev.apres - 0.2, 0], [ev.apres + 0.3, 0.24], [ev.s1 - 0.1, 0.24], [ev.s1 + 0.2, 0.0],
    [ev.h1759 + 0.4, 0], [ev.h1759 + 1.0, 0.3], [ev.cours, 0.34], [ev.traverse - 0.05, 0.34], [ev.traverse + 0.12, 0.0],
    [ev.s9 + 0.3, 0.0], [ev.abonne, 0], [ev.abonne + 0.3, 0.2], [ev.regle9 + 0.2, 0.2], [ev.regle9 + 0.8, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // les cordes : l'émotion de la scène 7, puis la révélation
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.mains - 0.3, 0], [ev.mains + 0.5, 0.3], [ev.givre, 0.38], [ev.desobei, 0.3], [ev.s7 - 0.4, 0.0],
    [ev.gele - 0.1, 0], [ev.gele + 0.5, 0.35], [ev.arreter + 0.6, 0.4], [sv1, 0.28], [sv1 + 0.4, 0.0],
    [ev.invente - 0.2, 0.0], [ev.regle8, 0.28], [ev.coute, 0.4], [ev.s8 - 0.1, 0.3], [ev.s8 + 0.4, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // « Venez ! » : le rythme s'accélère avec la foule
  c.piste(STEM("arpege-rapide"), G, 0.6, [
    [0, 0], [ev.voisin - 0.2, 0], [ev.voisin + 0.3, 0.3], [ev.dix, 0.34], [ev.rue9, 0.36], [ev.chaleur9 - 0.1, 0.3], [ev.chaleur9 + 0.4, 0.0],
    [ev.cours, 0], [ev.cours + 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // la chaleur rejoint le froid : l'harmonie devient majeure
  c.piste(STEM("pad-majeur"), G, 0.4, [
    [0, 0], [ev.chaleur9 - 0.3, 0], [ev.chaleur9 + 0.5, 0.35], [ev.s9 - 0.1, 0.35], [ev.s9 + 0.6, 0.3], [tFinNarr, 0.3], [tFinMus, 0.08], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [
    [0, 0], [ev.chaleur9 + 0.2, 0], [ev.chaleur9 + 1.1, 0.4], [ev.embrase, 0.5], [ev.s9 + 0.4, 0.4], [ev.toi, 0.42], [tFinNarr, 0.4], [tFinMus, 0.06], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [
    [0, 0], [ev.embrase - 0.2, 0], [ev.embrase + 0.3, 0.38], [ev.s9 - 0.1, 0.35], [ev.s9 + 0.4, 0.22], [ev.regle9 + 0.2, 0.2], [ev.et, 0.0], [ev.et + 0.8, 0.2], [tFinNarr - 0.5, 0.12], [tFinMus, 0], [d.fin, 0],
  ], { niveau: NIV });

  // ---------------------------------------------------------------- Scène 1 : l'horloge qui approche de dix-huit heures
  for (let t = ev.apres + 0.25, k = 0; t < ev.s1 - 0.1; t += 0.55, k++) H(NUM(k % 2 ? "toc" : "tic"), t, 0.1, { duck: 0.55 });

  // ---------------------------------------------------------------- Scène 4 : la ligne qui recule, la glace et le sol qui craquent
  H(O("fissure"), ev.recule + 0.2, 0.12, { duck: 0.5 });
  H(O("fissure"), ev.nuit + 0.5, 0.1, { duck: 0.5 });
  H(O("fissure"), ev.bleu + 0.2, 0.14, { duck: 0.5 });
  H(NUM("swell-grave"), ev.recule - 0.4, 0.2, { duck: 0.5, fade: 1.2, duree: 3.5 });

  // ---------------------------------------------------------------- Pouls de la ligne : un battement double à chaque battement de l'histoire
  for (const b of battements(ev)) {
    const fort = b.a > 1.1;
    const vol = Math.max(0.07, Math.min(0.62, 0.1 + 0.3 * b.a));
    H(O(fort ? "pouls-fort" : "pouls"), b.t - 0.02, vol, { duck: 0.35 });
  }

  // ---------------------------------------------------------------- Scène 6 : 17 h 59, le feu, la lumière qui s'éteint, la course, 18 h 00, la traversée
  for (let t = ev.h1759 + 0.15, k = 0; t < ev.h18 - 0.1; t += 0.5, k++) H(NUM(k % 2 ? "toc" : "tic"), t, 0.12, { duck: 0.5 });
  H(O("braises"), ev.feu - 0.2, 0.2, { duck: 0.5 });
  H(NUM("coup-basse"), ev.rue - 0.05, 0.16, { duck: 0.45 });
  H(O("extinction"), ev.eteint - 0.05, 0.4, { duck: 0.35 });
  const pas = (t0: number, t1: number, vol: number, dt: number, neige: boolean) => {
    for (let k = 0, t = t0; t < t1; k++, t += dt) H(O(`${neige ? "pas-neige" : "pas-cendre"}-${k % 2 ? "b" : "a"}`), t, vol, { duck: 0.55 });
  };
  pas(ev.cours, ev.traverse + 0.45, 0.16, 0.28, false);
  H(O("gong"), ev.h18 - 0.02, 0.4, { duck: 0.3, fade: 1.6, duree: 6.0 });
  H(O("etincelle"), ev.traverse - 0.05, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 7 : le froid, il la trouve, les mains sur la ligne
  H(O("frisson"), ev.froid - 0.1, 0.32, { duck: 0.4, fade: 1.0, duree: 3.2 });
  pas(ev.trouve + 0.1, ev.mains + 0.9, 0.12, 0.46, true);
  H(O("fissure"), ev.givre - 0.1, 0.1, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 8 : le vide, le souvenir
  H(O("vide"), ev.s7 - 0.9, 0.34, { duck: 0.2, fade: 1.4, duree: 5.2 });
  H(NUM("coup-basse-long"), sv0 - 0.02, 0.22, { duck: 0.4 });
  H(O("braises"), ev.devore - 0.1, 0.2, { duck: 0.45 });
  H(O("fissure"), ev.gele - 0.05, 0.22, { duck: 0.4 });
  H(O("fissure"), ev.moitie, 0.16, { duck: 0.4 });
  H(O("pouls-fort"), ev.arreter + 0.4, 0.3, { duck: 0.35 });
  H(NUM("coup-basse"), sv1 - 0.02, 0.2, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 9 : « Venez ! », la foule, les braises, la chaleur rejoint le froid, l'aurore, la fonte
  H(O("braises"), ev.braises - 0.3, 0.26, { duck: 0.5 });
  H(O("braises"), ev.rue9, 0.2, { duck: 0.5 });
  H(O("accord-emu"), ev.chaleur9 - 0.25, 0.3, { duck: 0.4, fade: 1.8, duree: 6.0 });
  H(O("etincelle"), ev.chaleur9 + 0.2, 0.18, { duck: 0.45 });
  H(O("embrasement"), ev.embrase - 1.0, 0.5, { duck: 0.3, fade: 2.0, duree: 7.0 });
  H(O("etincelle"), ev.neige9 - 0.1, 0.2, { duck: 0.45 });
  H(O("etincelle"), ev.lumiere9 - 0.1, 0.16, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 10 : l'appel
  H(O("note-aurore"), ev.s9 + 0.15, 0.16, { duck: 0.45, fade: 1.6, duree: 5.5 });
  H(O("note-aurore-haute"), ev.demain - 0.1, 0.12, { duck: 0.45, fade: 1.8, duree: 5.5 });
  H(O("note-aurore"), ev.ou - 0.1, 0.14, { duck: 0.45, fade: 2.2, duree: Math.max(3, d.fin - ev.ou + 0.3) });
  void [tFinNarr];

  return valides(c.sons);
}
