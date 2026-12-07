/**
 * « Règle n°4 de la ville » — bande son. Musique ORIGINALE « Numbers » (stems de src/audio/synth-numbers.ts, boucle de 626 images) orchestrée pour cette histoire
 * + bruitages synthétisés (src/audio/synth-rives.ts). Tous les instants viennent des événements de l'histoire, eux-mêmes calés sur les MOTS de la voix
 * (jamais de temps fixes) ; la musique reste sous la voix (ducking sur la présence des mots).
 *
 * Plan sonore :
 *   1 le canal ocre / turquoise : eau, pas ; l'enseigne
 *   2 la main au mur, le tampon (coup sourd, onde), la barrière qui s'abaisse
 *   3 Léo choisit turquoise : tampon bleu plus clair
 *   4 le pont : la foule crie « Choisis ! », maman secoue la tête (tension)
 *   5 la maison de l'écluse : porte qui grince, nuit (grillons), maman sort avec son sac
 *   6 la barque : rames, clapotis, lettres glissées dans les boîtes des deux rives
 *   7 le grenier : caisse, lettres, photo, révélation
 *   8 le souvenir (sépia) : la musique se retire, cordes ; « c'est elle, le milieu »
 *   9 le choix : la barrière se lève, la foule se réjouit, lumière dorée, accord, note finale.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { NUM, STEM, chef, ech, valides, type Pt } from "../numbers";

const O = (n: string) => `sfx/rives/${n}.wav`;

export function sonsRives(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const c = chef(m, d);
  const ev = d.ev as Record<string, number>;
  const sc = (i: number) => m.scenes[i]?.debut ?? 0;
  const H = c.hit;
  const G = 0.9;
  const NIV: Pt[] = [[0, 1]];
  const tFinMus = d.fin - 0.5;
  const tFinNarr = d.finNarration;

  // ---------------------------------------------------------------- Ambiances
  // l'eau du canal : partout sauf dans le grenier et le souvenir (intérieur)
  c.piste(O("eau-canal"), G, 0.5, [
    [0, 0], [0.4, 0.34], [ev.s5 - 0.3, 0.34], [ev.s5 + 0.6, 0.2], [ev.glisse - 0.5, 0.2], [ev.glisse + 0.2, 0.34], [ev.s7 - 0.4, 0.34], [ev.s7 + 0.4, 0],
    [ev.retour - 0.2, 0], [ev.retour + 0.6, 0.3], [ev.prends, 0.3], [tFinMus - 1.0, 0.22], [d.fin, 0],
  ], { periode: 8 });
  // la nuit : grillons, de la porte de la maison jusqu'au grenier
  c.piste(O("grillons"), G, 0.55, [[0, 0], [ev.nuit - 0.3, 0], [ev.nuit + 0.6, 0.36], [ev.suis, 0.3], [ev.glisse, 0.22], [ev.familles, 0.2], [ev.s7 - 0.2, 0.12], [ev.s7 + 0.3, 0], [d.fin, 0]], { periode: 8 });
  // le grondement très bas de l'écluse : près de la maison et pendant les lettres
  c.piste(O("ecluse-gronde"), G, 0.55, [[0, 0], [ev.vit - 0.4, 0], [ev.vit + 0.5, 0.2], [ev.sort + 1.0, 0.18], [ev.suis + 0.6, 0.0], [d.fin, 0]], { periode: 8 });

  // ---------------------------------------------------------------- Musique (stems)
  c.piste(STEM("arpege"), G, 0.55, [
    [0, 0], [0.03, 0.55], [ev.tamponne - 0.1, 0.55], [ev.tamponne + 0.4, 0.4], [ev.s4, 0.45], [ev.crient - 0.2, 0.3], [ev.maman4, 0.3], [ev.vit - 0.3, 0.0],
    [ev.nuit, 0.0], [ev.nuit + 0.6, 0.4], [ev.sac, 0.4], [ev.s7 - 0.3, 0.35], [ev.s7 + 0.3, 0.0], [ev.retour, 0.0], [ev.retour + 0.4, 0.5], [ev.aucun, 0.45], [ev.et - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("pad"), G, 0.4, [
    [0, 0], [0.4, 0.45], [ev.tamponne, 0.4], [ev.s3, 0.4], [ev.s4, 0.35], [ev.s5, 0.4], [ev.s7, 0.35], [ev.fb0 - 0.3, 0.25], [ev.fb0 + 0.5, 0.2], [ev.retour - 0.2, 0.2], [ev.retour + 0.5, 0.4], [ev.prends, 0.3], ...ech(ev.prends + 0.1, 0.3, 0), [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("basse"), G, 0.5, [
    [0, 0], [0.1, 0.35], [ev.tamponne - 0.05, 0.5], [ev.s3, 0.35], [ev.s4, 0.45], [ev.maman4, 0.5], [ev.vit - 0.2, 0.0], [ev.sort, 0.0], [ev.sort + 0.6, 0.4], [ev.s7, 0.0],
    [ev.dos, 0.0], [ev.dos + 0.1, 0.45], [ev.fb0 - 0.2, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("ticks"), G, 0.55, [[0, 0], [ev.s2 + 0.4, 0], [ev.s2 + 1.0, 0.3], ...ech(ev.tamponne, 0.3, 0), [ev.s4 + 0.4, 0], [ev.s4 + 0.8, 0.3], ...ech(ev.crient + 0.2, 0.3, 0), [d.fin, 0]], { niveau: NIV });
  // la tension : le choix impossible
  c.piste(STEM("tension"), G, 0.45, [
    [0, 0], [ev.s4, 0], [ev.rives, 0.3], [ev.choisis, 0.4], [ev.maman4, 0.45], [ev.secoue + 1.2, 0.3], [ev.s5 - 0.1, 0.0],
    [ev.moitie - 0.3, 0.0], [ev.moitie + 0.3, 0.3], [ev.sort, 0.3], [ev.s6, 0.0], [ev.homme, 0.0], [ev.tirent - 0.2, 0.0], [ev.tirent + 0.3, 0.4], [ev.dos, 0.45], ...ech(ev.dos + 0.3, 0.45, 0), [d.fin, 0],
  ], { niveau: NIV });
  c.piste(STEM("sourd"), G, 0.35, [[0, 0], [ev.crient - 0.3, 0], [ev.crient + 0.2, 0.35], [ev.secoue, 0.35], [ev.s5 - 0.1, 0], [ev.tirent, 0], [ev.tirent + 0.3, 0.35], ...ech(ev.dos, 0.35, 0), [d.fin, 0]], { niveau: NIV });
  // le thème : maman qui s'en va, la photo, le milieu
  c.piste(STEM("theme"), G, 0.35, [
    [0, 0], [ev.s5, 0], [ev.moitie - 0.1, 0.0], [ev.moitie + 0.3, 0.3], [ev.sort + 0.6, 0.4], [ev.s6, 0.35], [ev.lettres, 0.4], [ev.s7 - 0.2, 0.3], [ev.photo - 0.1, 0.4], [ev.dos - 0.2, 0.3], [ev.dos + 0.2, 0],
    [ev.regle8, 0.0], [ev.seule - 0.2, 0.0], [ev.seule + 0.3, 0.35], [ev.milieu, 0.4], [ev.s9, 0.25], [ev.s9 + 0.5, 0.0],
    [ev.prends - 0.2, 0.0], [ev.prends + 0.4, 0.4], [ev.et, 0.4], [ev.saurais, 0.25], [tFinNarr, 0.2], [tFinMus, 0.05], [d.fin, 0],
  ], { niveau: NIV });
  // le souvenir : cordes douces, puis elles montent vers le choix
  c.piste(STEM("cordes"), G, 0.5, [
    [0, 0], [ev.fb0 - 0.1, 0], [ev.fb0 + 0.6, 0.4], [ev.batit0, 0.45], [ev.seule, 0.4], [ev.retour - 0.1, 0.25], [ev.milieu + 0.5, 0.3], [ev.aucun, 0.3], [ev.aucun + 0.5, 0.0], [d.fin, 0],
  ], { niveau: NIV });
  // la lumière dorée : tout en majeur
  c.piste(STEM("pad-majeur"), G, 0.3, [[0, 0], [ev.prends - 0.1, 0], [ev.prends + 0.6, 0.5], [ev.rive, 0.55], [ev.et, 0.5], [ev.saurais, 0.4], [tFinMus, 0.1], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("cordes-majeur"), G, 0.5, [[0, 0], [ev.prends - 0.1, 0], [ev.prends + 0.5, 0.4], [ev.rive, 0.5], [ev.et, 0.45], [ev.saurais, 0.3], [tFinMus, 0.06], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-majeur"), G, 0.6, [[0, 0], [ev.traverseL - 0.2, 0], [ev.traverseL + 0.4, 0.4], [ev.rive, 0.5], [ev.et - 0.2, 0.45], [ev.saurais - 0.2, 0.3], [tFinNarr, 0.0], [d.fin, 0]], { niveau: NIV });
  c.piste(STEM("arpege-rapide"), G, 0.6, [[0, 0], [ev.leoC - 0.3, 0], [ev.leoC + 0.1, 0.4], [ev.rive, 0.45], ...ech(ev.rive + 0.4, 0.45, 0), [d.fin, 0]], { niveau: NIV });

  // ---------------------------------------------------------------- Pas sur le bois / les quais (par pas alternés)
  const pas = (t0: number, t1: number, gap: number, vol: number) => {
    let k = 0;
    for (let t = t0; t < t1; t += gap, k++) H(O(k % 2 ? "pas-bois-b" : "pas-bois-a"), t, vol, { duck: 0.55 });
  };

  // ---------------------------------------------------------------- Scène 1 : le canal, l'enseigne, maman supplie
  H(NUM("vent"), ev.s1 + 0.1, 0.08, { duck: 0.5, fade: 0.8, duree: 3.0 });
  pas(ev.tour - 0.1, ev.tour + 1.2, 0.3, 0.1);
  H(O("note-seule"), ev.supplie - 0.3, 0.1, { duck: 0.45, fade: 1.2, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 2 : la main au mur, le tampon, la barrière
  H(O("main-mur"), ev.mur - 0.05, 0.3, { duck: 0.35 });
  H(O("tampon-ocre"), ev.tamponne - 0.04, 0.5, { duck: 0.2, fade: 0.8, duree: 3.7 });
  H(NUM("coup-basse"), ev.tamponne - 0.04, 0.22, { duck: 0.2 });
  H(O("papier"), ev.frotte - 0.1, 0.08, { duck: 0.5 });
  H(O("barriere-baisse"), ev.traverse - 0.2, 0.34, { duck: 0.35 });

  // ---------------------------------------------------------------- Scène 3 : Léo choisit turquoise
  pas(ev.s3 + 0.3, ev.choisi, 0.3, 0.08);
  H(O("main-mur"), ev.choisi - 0.05, 0.26, { duck: 0.35 });
  H(O("tampon-turquoise"), ev.turquoise - 0.04, 0.46, { duck: 0.2, fade: 0.8, duree: 3.7 });
  H(O("lanterne-eau"), ev.paumeb - 0.1, 0.08, { duck: 0.5 });

  // ---------------------------------------------------------------- Scène 4 : le pont, la foule
  H(O("foule-choisis"), ev.crient - 0.12, 0.5, { duck: 0.45, fade: 0.6, duree: 4.5 });
  H(NUM("swell-grave"), ev.maman4 - 0.2, 0.14, { duck: 0.3 });
  pas(ev.s4 + 0.1, ev.rives - 0.1, 0.43, 0.08);

  // ---------------------------------------------------------------- Scène 5 : la maison de l'écluse, la nuit, le sac
  pas(ev.s5 + 1.5, ev.vit - 0.1, 0.4, 0.1);
  H(O("porte-grince"), ev.vit - 0.1, 0.34, { duck: 0.4, fade: 0.5, duree: 3.2 });
  H(O("souvenir"), ev.moitie - 0.1, 0.06, { duck: 0.5, fade: 1.0, duree: 3.0 });
  H(O("porte-grince"), ev.sort - 0.5, 0.3, { duck: 0.4, fade: 0.5, duree: 3.2 });
  H(O("sac-toile"), ev.sac - 0.1, 0.24, { duck: 0.45 });
  pas(ev.sort + 0.3, ev.sort + 3.2, 0.4, 0.09);

  // ---------------------------------------------------------------- Scène 6 : la barque, les lettres
  pas(ev.suis, ev.barque - 0.3, 0.4, 0.09);
  H(O("barque-bois"), ev.barque - 0.1, 0.3, { duck: 0.4 });
  H(O("clapotis-barque"), ev.barque + 0.3, 0.26, { duck: 0.5, fade: 1.0, duree: Math.max(3, ev.separees - ev.barque) });
  H(O("rame"), ev.glisse - 0.2, 0.26, { duck: 0.45 });
  H(O("rame"), ev.glisse + 1.1, 0.24, { duck: 0.45 });
  H(O("enveloppes"), ev.lettres - 0.1, 0.22, { duck: 0.5 });
  for (let k = 0; k < 4; k++) H(O("lettre-boite"), ev.boites - 0.1 + k * 0.62, 0.2, { duck: 0.5 });
  H(O("lanterne-eau"), ev.rives6 - 0.1, 0.1, { duck: 0.5 });
  H(O("rame"), ev.familles - 0.2, 0.2, { duck: 0.5 });
  H(NUM("swell-grave"), ev.separees - 0.2, 0.14, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 7 : le grenier
  H(O("pas-bois-a"), ev.grenier - 0.4, 0.14, { duck: 0.5 });
  H(O("caisse-ouvre"), ev.grenier + 0.2, 0.3, { duck: 0.4 });
  H(O("enveloppes"), ev.photo - 0.6, 0.12, { duck: 0.5 });
  H(O("papier"), ev.photo - 0.1, 0.16, { duck: 0.5 });
  H(O("coeur"), ev.tirent + 0.1, 0.16, { duck: 0.35 });
  H(O("papier"), ev.main7 - 0.1, 0.14, { duck: 0.5 });
  H(O("revele"), ev.dos - 0.15, 0.4, { duck: 0.25, fade: 0.8, duree: 4.6 });
  H(O("note-seule"), ev.choisir7 - 0.2, 0.12, { duck: 0.4, fade: 1.2, duree: 4.0 });

  // ---------------------------------------------------------------- Scène 8 : le souvenir, puis le présent
  H(O("souvenir"), ev.fb0 - 0.1, 0.4, { duck: 0.3, fade: 0.8, duree: 5.3 });
  H(O("coeur"), ev.separe + 0.1, 0.16, { duck: 0.35 });
  H(O("papier"), ev.regle8 + 0.1, 0.1, { duck: 0.5 });
  H(O("retour"), ev.retour - 0.1, 0.4, { duck: 0.25, fade: 0.6, duree: 2.8 });
  H(O("coeur"), ev.milieu + 0.05, 0.22, { duck: 0.3 });

  // ---------------------------------------------------------------- Scène 9 : le choix
  pas(ev.s9 + 0.1, ev.aucun - 0.2, 0.28, 0.1);
  H(O("coeur"), ev.prends - 0.2, 0.22, { duck: 0.3 });
  H(O("barriere-leve"), ev.prends - 0.05, 0.4, { duck: 0.3 });
  for (let k = 0, t = ev.traverseL - 0.4; t < ev.rive - 0.2; k++, t += 0.19) H(O(k % 2 ? "pas-bois-b" : "pas-bois-a"), t, 0.14, { duck: 0.5 });
  H(O("foule-joie"), ev.rive - 0.2, 0.46, { duck: 0.45, fade: 1.0, duree: 6.8 });
  H(O("accord-final"), ev.et - 0.1, 0.34, { duck: 0.4, fade: 1.8, duree: Math.max(4, d.fin - ev.et) });
  H(O("note-finale"), ev.saurais - 0.1, 0.1, { duck: 0.45, fade: 1.8, duree: Math.max(3, d.fin - ev.saurais) });

  return valides(c.sons);
}
