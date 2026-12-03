/**
 * « Danse miroir » — bande son. La musique de danse (120 BPM, boucles de 8 s alignées sur la chorégraphie : toutes démarrent à t = 0 ou à un
 * multiple de 8 s depuis la reprise) passe de claire à tendue quand le retard de la silhouette diminue (panneau lumineux : 1,0 → 0,5 → 0,0 s),
 * se déforme « à travers la vitre » quand le ciel se fissure, puis est COUPÉE NET quand Maya s'arrête (ev.stopM) : silence de la salle, grincement
 * de parquet, souffle, sanglots. La ville se fige un instant plus tard (ev.stop : gel). Elle repart, joyeuse, quand Maya sourit (ev.repart), applaudit
 * quand tout le monde rouvre les bras, puis la musique s'adoucit pour la dernière image (carillon quand les deux mains se touchent). Tous les instants
 * viennent des mots et des événements (histoire.ts) : jamais de temps fixes. La voix reste prioritaire (musique basse, bruitages brefs).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { hit, valides } from "../sonslib";

const D = (n: string) => `sfx/dansemiroir/${n}.wav`;

export function sonsDansemiroir(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const fin = d.finNarration;
  void m;
  const s: Son[] = [];

  // --- la musique avant l'arrêt : claire -> tendue (retard qui diminue) -> déformée (le ciel se fissure) ; coupure nette à stopM
  {
    const tA = ev.retard1 - 1.0;
    const tB = ev.retard0 + 0.8;
    const tC = ev.crack0 - 0.3;
    const fin0 = ev.stopM;
    const coupe: Array<[number, number]> = [[fin0 - 0.012, 1], [fin0, 0]];
    s.push({ src: D("danse-claire"), t: 0, volume: 0.2, duree: fin0, boucle: true, enveloppe: [[0, 1], [tA, 1], [tB, 0], [fin0, 0]] });
    s.push({ src: D("danse-tendue"), t: 0, volume: 0.21, duree: fin0, boucle: true, enveloppe: [[0, 0], [tA, 0], [tB, 1], [tC, 1], [ev.crack0 + 0.7, 0], [fin0, 0]] });
    s.push({ src: D("danse-deformee"), t: 0, volume: 0.2, duree: fin0, boucle: true, enveloppe: [[0, 0], [tC, 0], [ev.crack0 + 0.5, 1], ...coupe] });
    // piétinement de la foule sur le damier, sous la musique
    s.push({ src: D("pietine"), t: 0, volume: 0.1, duree: fin0, boucle: true, enveloppe: [[0, 1], [tB, 1], [ev.crack0, 0.6], ...coupe] });
  }

  // --- scène 1 : le panneau « interdit de s'arrêter » s'allume
  s.push(hit(D("enseigne"), ev.panneau, 0.3, 0.6));

  // --- scène 3 : le retard diminue (bips du panneau)
  s.push(hit(D("led-1"), ev.led1, 0.3, 0.3));
  s.push(hit(D("led-2"), ev.led2, 0.34, 0.3));
  s.push(hit(D("led-3"), ev.led3, 0.4, 0.3));

  // --- scène 4 : le piège de Lina (arrêt net, souffle, fil tendu)
  s.push(hit(D("arret-net"), ev.tente, 0.4, 0.7));
  s.push(hit(D("essouffle"), ev.echec + 0.1, 0.32, 3.0));
  s.push(hit(D("souffle"), ev.refus + 0.3, 0.28, 1.4));
  s.push(hit(D("montee-tension"), ev.fils - 1.4, 0.3, 1.4));
  s.push(hit(D("fil-tendu"), ev.fils, 0.5, 1.5));

  // --- scène 5 : le miroir (mains levées en symétrie, puis le miroir qui se forme)
  s.push(hit(D("ding-main"), ev.droite + 0.1, 0.28, 0.9));
  s.push(hit(D("ding-main"), ev.gauche, 0.3, 0.9));
  s.push(hit(D("carillon-miroir"), ev.vitreMiroir, 0.4, 2.4));

  // --- scène 6 : le ciel se fissure, les sanglots de Maya (lointains, sous la musique), puis la coupure nette
  s.push(hit(D("grondement"), ev.crack0 - 0.1, 0.45, 3.2));
  s.push(hit(D("craquement-verre"), ev.crack0, 0.6, 2.6));
  for (let t = ev.crack0 + 2.4, i = 0; t < ev.stopM - 0.5; t += 1.9, i++) s.push(hit(D(i % 2 ? "sanglot-b" : "sanglot-a"), t, 0.15, 1.5));
  s.push(hit(D("coupure"), ev.stopM, 0.5, 0.8));
  {
    // silence de la salle : ton de pièce, grincement, souffle, sanglots tout proches
    const t0 = ev.stopM + 0.05;
    const dur = ev.repart + 0.4 - t0;
    s.push({ src: D("salle"), t: t0, volume: 0.3, duree: dur, boucle: true, enveloppe: [[0, 0], [0.6, 1], [dur - 0.5, 1], [dur, 0]] });
    s.push(hit(D("parquet"), ev.stopM + 0.45, 0.35, 1.2));
    s.push(hit(D("souffle"), ev.stopM + 1.25, 0.3, 1.4));
    s.push(hit(D("sanglot-a"), ev.stopM + 1.9, 0.22, 1.5));
    if (ev.leve - 0.3 > ev.stopM + 3.6) s.push(hit(D("sanglot-b"), ev.stopM + 3.5, 0.18, 1.5));
  }
  s.push(hit(D("gel"), ev.stop, 0.45, 2.4));

  // --- scène 7 : Maya se relève (effort, parquet), sourit ; la musique reprend, joyeuse ; applaudissements ; dernière image
  s.push(hit(D("essouffle"), ev.leve - 0.05, 0.26, 3.0));
  s.push(hit(D("parquet"), ev.debout - 0.15, 0.3, 1.2));
  s.push(hit(D("souffle"), ev.sourit + 0.1, 0.22, 1.4));
  s.push(hit(D("reprise"), ev.repart - 1.0, 0.5, 2.0));
  {
    const dur = fin + 1.0 - ev.repart;
    const aCl = ev.cloture - ev.repart;
    s.push({ src: D("danse-joyeuse"), t: ev.repart, volume: 0.22, duree: dur, boucle: true, enveloppe: [[0, 1], [aCl - 0.4, 1], [aCl + 1.0, 0], [dur, 0]] });
    s.push({ src: D("danse-douce"), t: ev.repart, volume: 0.2, duree: dur, boucle: true, enveloppe: [[0, 0], [aCl - 0.4, 0], [aCl + 1.0, 1], [Math.max(aCl + 1.2, dur - 1.6), 0.8], [dur, 0]] });
    s.push({ src: D("pietine"), t: ev.repart, volume: 0.09, duree: aCl, boucle: true, enveloppe: [[0, 1], [aCl - 0.4, 1], [aCl, 0]] });
  }
  s.push(hit(D("applaudissements"), ev.ouvre - 0.25, 0.3, 3.4));
  s.push(hit(D("carillon-final"), ev.cloture + 0.3, 0.38, 3.8));
  s.push(hit(D("ding-main"), ev.cloture + 1.2, 0.26, 0.9));
  return valides(s);
}
