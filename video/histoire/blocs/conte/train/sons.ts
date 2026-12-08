/**
 * « Dans ce train de nuit… » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts) orchestrée pour cette histoire, sans chanson ni paroles,
 * + bruitages synthétisés discrets (src/audio/synth-train.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix
 * (jamais de temps fixes) ; la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1   la règle : roulis discret, arpège mineur très doux, couverture et pas feutrés, porte coulissante
 *   2   l'indice : roulis, pad ; murmure à la moufle et au ticket
 *   3   le couloir : roulis qui s'étire, gong de la gare vide, freinage, redémarrage
 *   4   le contrôleur : tension, sifflet, tunnel (lampes qui vacillent), basse
 *   5   le neuf : porte, silence, thème doux, la carte
 *   6   les moufles : cordes, accord discret à la paire
 *   7   la vérité : la musique se retire, vent du quai, thème
 *   8   la règle de la compagnie : cordes qui montent
 *   9   les retrouvailles : accord chaud, cordes majeures, aube
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, valides, type Pt } from "../numbers";

const O = (n: string) => `sfx/train/${n}.wav`;

export function sonsTrain(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;

  // ---------------------------------------------------------------- Ambiances
  // roulis : discret partout, plus bas à l'arrêt en gare, plus présent dans le tunnel
  c.piste(O("roulis"), G, 0.5, [
    [0, 0.16], [ev.arret - 0.8, 0.16], [ev.arret + 0.6, 0.03], [ev.repart - 0.3, 0.03], [ev.repart + 1.8, 0.16],
    [ev.pas - 0.2, 0.2], [ev.passe + 0.2, 0.22], [ev.passe + 1.2, 0.12], [ev.s5 + 6, 0.1], [ev.hug, 0.07], [tFinMus - 1.5, 0.14], [d.fin, 0],
  ], { periode: 4.4 });
  // vent du quai du souvenir
  c.piste(NUM("vent"), G, 0.55, [[0, 0], [ev.ilYa - 0.3, 0], [ev.ilYa + 0.4, 0.14], [ev.rien + 1.0, 0.14], [ev.depuis, 0], [d.fin, 0]], { periode: 5 });

  // ---------------------------------------------------------------- Musique (stems)
  c.piste(STEM("arpege"), G, 0.6, [[0, 0], [0.05, 0.28], [ev.s2 - 0.2, 0.26], [ev.s3 - 0.1, 0.16], [ev.s3 + 0.4, 0.0], [ev.s5 + 0.3, 0.0], [ev.s5 + 1.0, 0.22], [ev.ilYa - 0.3, 0.2], [ev.ilYa + 0.4, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.s3 - 0.2, 0], [ev.s3 + 0.4, 0.3], [ev.passe, 0.35], [ev.passe + 0.8, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [0.4, 0.3], [ev.s2 - 0.1, 0.28], [ev.arret, 0.3], [ev.repart, 0.2], [ev.s3, 0.0], [ev.passe + 0.6, 0.0],
    [ev.homme, 0.3], [ev.carte - 0.3, 0.32], [ev.s5 - 0.2, 0.3], [ev.s5, 0.0], [ev.s6 + 0.1, 0.0], [ev.compart8, 0.25], [ev.regle, 0.3], [ev.s8 - 0.1, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [[0, 0], [ev.pas - 0.3, 0], [ev.pas + 0.4, 0.35], [ev.passe, 0.4], [ev.passe + 0.7, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("tension"), G, 0.45, [[0, 0], [ev.s3 - 0.2, 0], [ev.s3 + 0.6, 0.3], [ev.doigts, 0.42], [ev.passe + 0.3, 0.3], [ev.passe + 1.4, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], [ev.sifflet - 0.2, 0], [ev.sifflet + 0.2, 0.3], [ev.passe, 0.3], [ev.passe + 0.5, 0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.homme + 0.5, 0], [ev.carte - 0.4, 0.3], [ev.noeM, 0.4], [ev.s5 - 0.1, 0.3], [ev.s5 + 0.4, 0.0],
    [ev.depuis, 0.0], [ev.chaqueNuit - 0.3, 0.3], [ev.monterait, 0.4], [ev.s7 - 0.1, 0.3], [ev.s7 + 0.6, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.s5 + 0.3, 0], [ev.moufle6, 0.3], [ev.paire, 0.4], [ev.s6 - 0.1, 0.3], [ev.s6 + 0.3, 0.0],
    [ev.s7 + 0.1, 0.0], [ev.compagnie - 0.4, 0.3], [ev.pourMoi, 0.45], [ev.s8 - 0.1, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("pad-majeur"), G, 0.4, [[0, 0], [ev.il9 - 0.4, 0], [ev.il9 + 0.5, 0.4], [ev.pendant, 0.45], [tFinNarr - 0.5, 0.3], [tFinMus, 0.05], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [ev.il9 - 0.2, 0], [ev.il9 + 0.8, 0.4], [ev.pendant, 0.5], [ev.saches, 0.4], [tFinMus, 0.06], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.pendant - 0.2, 0], [ev.pendant + 0.4, 0.3], [tFinNarr - 0.5, 0.22], [tFinMus, 0], [d.fin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Scène 1 : la règle
  H(O("porte"), 0.95, 0.2, { duck: 0.5 });
  for (let k = 0, t = 1.2; t < 3.0; k++, t += 0.42) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.08, { duck: 0.55 });
  H(O("couverture"), ev.couv - 0.15, 0.2, { duck: 0.45 });
  H(O("couverture"), ev.pain - 0.05, 0.08, { duck: 0.5 });
  for (let k = 0, t = ev.soir + 0.8; t < ev.s1 - 0.1; k++, t += 0.42) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.07, { duck: 0.55 });
  H(O("porte"), ev.soir + 0.85, 0.16, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 2 : l'indice
  H(NUM("souffle"), ev.moufle - 0.1, 0.1, { duck: 0.3 });
  H(NUM("toc"), ev.ticket + 0.1, 0.12, { duck: 0.4 });
  H(O("rail-clic"), ev.neuf - 0.1, 0.12, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 3 : le couloir, la gare vide
  for (let k = 0, t = ev.s2 + 0.2; t < ev.arret - 1.0; k++, t += 0.46) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.06, { duck: 0.55 });
  H(O("frein"), ev.arret - 1.1, 0.25, { duck: 0.35, fade: 1.2, duree: 3.2 });
  H(O("gong"), ev.personne - 0.1, 0.16, { duck: 0.4, fade: 1.4, duree: 4.5 });
  H(NUM("murmure"), ev.descend - 0.3, 0.1, { duck: 0.35 });
  H(O("rail-clic"), ev.repart + 0.2, 0.2, { duck: 0.45 });
  H(O("grincement"), ev.repart + 0.4, 0.16, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 4 : le contrôleur et le tunnel
  H(O("rail-clic"), ev.s3 + 0.2, 0.12, { duck: 0.45 });
  H(O("sifflet"), ev.sifflet + 0.05, 0.12, { duck: 0.3 });
  H(O("tunnel"), ev.pas - 0.35, 0.3, { duck: 0.35, fade: 1.2, duree: 3.2 });
  H(NUM("swell-grave"), ev.cetteNuit - 0.2, 0.12, { duck: 0.3 });
  H(O("lampe"), ev.guil - 0.1, 0.12, { duck: 0.4 });
  H(O("lampe"), ev.doigts + 0.3, 0.14, { duck: 0.4 });
  H(O("lampe"), ev.tremblent + 0.3, 0.12, { duck: 0.4 });

  // ---------------------------------------------------------------- Scène 5 : le neuf
  H(O("porte"), ev.passe + 0.3, 0.24, { duck: 0.45 });
  for (let k = 0, t = ev.passe + 0.5; t < ev.homme + 0.2; k++, t += 0.45) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.07, { duck: 0.55 });
  H(NUM("souffle"), ev.dort - 0.1, 0.12, { duck: 0.3 });
  H(O("couverture"), ev.couv5 - 0.05, 0.1, { duck: 0.5 });
  H(NUM("toc"), ev.carte, 0.12, { duck: 0.4 });
  H(O("gong"), ev.prenom - 0.1, 0.12, { duck: 0.4, fade: 1.2, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 6 : les moufles
  H(O("couverture"), ev.sors - 0.1, 0.1, { duck: 0.5 });
  H(NUM("tic"), ev.cote + 0.1, 0.1, { duck: 0.4 });
  H(O("accord"), ev.paire - 0.2, 0.12, { duck: 0.4, fade: 1.6, duree: 5.0 });

  // ---------------------------------------------------------------- Scène 7 : le souvenir
  H(NUM("murmure"), ev.ctrl7, 0.1, { duck: 0.35 });
  H(NUM("souffle"), ev.ilYa - 0.2, 0.14, { duck: 0.3 });
  for (let k = 0, t = ev.ilYa; t < ev.bebe - 0.3; k++, t += 0.6) H(O(k % 2 ? "pas-b" : "pas-a"), t, 0.05, { duck: 0.6 });
  H(NUM("swell-grave"), ev.laisse - 0.2, 0.12, { duck: 0.3 });
  H(O("gong"), ev.moufle7 - 0.1, 0.1, { duck: 0.4, fade: 1.2, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 8 : la règle de la compagnie
  H(O("rail-clic"), ev.s7 + 0.5, 0.1, { duck: 0.45 });
  H(O("grincement"), ev.compagnie, 0.12, { duck: 0.45 });

  // ---------------------------------------------------------------- Scène 9 : l'aube
  H(O("couverture"), ev.assieds + 0.2, 0.12, { duck: 0.5 });
  H(NUM("souffle"), ev.ouvre - 0.1, 0.12, { duck: 0.3 });
  H(O("accord"), ev.il9 + 0.1, 0.3, { duck: 0.4, fade: 1.8, duree: Math.max(4, d.fin - ev.il9 - 0.5) });
  void [tFinNarr];
  return valides(c.sons);
}
