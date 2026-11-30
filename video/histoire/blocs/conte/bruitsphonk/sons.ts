/**
 * « Bruits phonk » — bande son : grondement de la rue, claquement de porte qui devient un kick (première image), pas → basse 808,
 * klaxon → cowbell, montée puis chute du groove phonk (140 BPM), toux et kick massif, rampe de ralentissement (140 → 70 BPM),
 * silence de la rue et cowbell isolé (« bip, bip, bip » tous les 0,6 s), groove étouffé dont le volume baisse à chaque pas de Kaï,
 * porte blanche qui s'ouvre : silence net, ambiance de chambre, goutte-à-goutte, bips du moniteur (le cowbell devenu bip),
 * « Son cœur repart » : bips qui s'emballent, montée, explosion de la ville et retour du groove. Tous les instants viennent des mots ou
 * des événements (voir histoire.ts et rythme.ts) : jamais de temps fixes. La voix reste prioritaire (volumes bas sous la voix).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { DonneesConte } from "../lib";
import { B, C, boucle, hit, repete, valides } from "../sonslib";
import { B_RAMP0, B_RAMP1, rythmeDe, tBeat } from "./rythme";

const M = (n: string) => `sfx/bruitsphonk/${n}.wav`;

export function sonsBruitsphonk(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], d: DonneesConte): Son[] {
  const ev = d.ev;
  const mot = d.mot;
  const R = rythmeDe(ev);
  const fin = d.finNarration;
  void m;
  void mot;
  const s: Son[] = [];

  // --- ambiances : grondement de la ville (coupé net à la porte blanche), ton de la chambre ensuite
  s.push({ src: M("rue-nuit"), t: 0, volume: 0.22, duree: ev.porteOuvre, boucle: true, enveloppe: [[0, 1], [ev.vague0 - 0.4, 1], [ev.vague1, 0.35], [ev.porteOuvre - 0.15, 0.3], [ev.porteOuvre, 0]] });
  s.push({ src: M("salle"), t: ev.porteOuvre + 0.12, volume: 0.25, duree: fin + 1.9 - ev.porteOuvre, boucle: true, enveloppe: [[0, 0], [0.5, 1], [fin + 1.0 - ev.porteOuvre, 1], [fin + 1.8 - ev.porteOuvre, 0]] });
  s.push(hit(M("porte-ouvre"), ev.porteOuvre - 0.05, 0.55, 1.9));

  // --- scène 1 : le claquement devient un kick (1re image), teaser, pas → 808, voiture, klaxon → cowbell, montée, chute du groove
  s.push(hit(M("claque-kick"), ev.hook, 0.7, 1.1));
  s.push(hit(M("808-teaser"), ev.teaser1, 0.5, 0.9));
  s.push(hit(M("cowbell-teaser"), ev.teaser2, 0.4, 0.9));
  s.push(...repete(B("pas"), ev.pas - 1.15, ev.pas + 0.1, 0.4, 0.2, 0.4));
  s.push(hit(M("pas-808"), ev.pas - 0.01, 0.6, 1.2));
  s.push(hit(M("drift"), 4.05, 0.4, 3.4));
  s.push(hit(M("claque-kick"), ev.claque, 0.7, 1.1));
  s.push(hit(M("klaxon-cow"), ev.klaxon, 0.7, 0.95));
  s.push(hit(M("montee"), ev.tg - 1.0, 0.5, 1.0));
  s.push(hit(M("chute"), ev.tg, 0.55, 2.0));

  // --- scènes 1-2 : le groove à 140 BPM, la rampe de ralentissement, la mesure grave à 70 BPM
  const tR0 = tBeat(B_RAMP0, R.g1);
  const tR1 = tBeat(B_RAMP1, R.g1);
  s.push({ src: M("groove-140"), t: ev.tg, volume: 0.24, duree: tR0 - ev.tg, boucle: true });
  s.push(hit(M("rampe"), tR0, 0.24, 3.2));
  s.push({ src: M("groove-70-b"), t: tR1, volume: 0.24, duree: ev.fin1 + 0.3 - tR1, enveloppe: [[0, 1], [ev.fin1 - tR1 - 0.05, 1], [ev.fin1 + 0.3 - tR1, 0]] });
  s.push(hit(M("toux"), ev.toux - 0.1, 0.4, 1.1));
  s.push(hit(M("kick-massif"), ev.kick - 0.02, 0.7, 2.6));

  // --- scène 3 : le cowbell isolé qui revient toujours au même rythme (le cœur de la ville) ; les pas de Kaï
  s.push(...repete(B("pas"), ev.part, ev.arriveEcoute, 0.4, 0.12, 0.4));
  s.push(...repete(B("pas"), ev.marche, ev.porteOuvre - 0.3, 0.4, 0.14, 0.4));
  for (const t of R.bips) {
    if (t < ev.porteOuvre - 0.05) s.push(hit(M("bip-cowbell"), t, t < ev.suit ? 0.4 : 0.55, 0.45));
  }

  // --- scène 4 : la ville baisse le volume pas à pas (le groove étouffé descend d'un cran à chaque pas)
  {
    const dur = ev.vague1 + 0.3 - R.tMuffled;
    const env: Array<[number, number]> = [[0, 0], [0.6, 1], [Math.max(0.7, ev.vague0 - R.tMuffled), 1]];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = ev.vague0 + (i * (ev.vague1 - ev.vague0)) / n - R.tMuffled;
      env.push([t + 0.05, Math.pow(1 - i / n, 1.4)], [t + 0.35, Math.pow(1 - (i + 1) / n, 1.4)]);
    }
    env.push([dur, 0]);
    s.push({ src: M("groove-70-sourd"), t: R.tMuffled, volume: 0.28, duree: dur, boucle: true, enveloppe: env });
  }

  // --- scènes 5-6 : la chambre. Pas, goutte-à-goutte, bips du moniteur (le cowbell devenu bip), cœur qui repart, explosion
  s.push(...repete(B("pas"), mot(4, 2), ev.ecran + 0.2, 0.4, 0.1, 0.4));
  for (let k = Math.ceil(ev.porteOuvre * 0.95); ; k++) {
    const t = (k + 0.9) / 0.95;
    if (t > fin + 0.3) break;
    if (t > ev.porteOuvre + 0.6) s.push(hit(C("goutte"), t, 0.16, 0.8));
  }
  let fusion = false;
  for (const t of R.bips) {
    if (t < ev.porteOuvre - 0.05 || t > fin + 0.35) continue;
    if (!fusion) {
      s.push(hit(M("bip-fusion"), t, 0.6, 0.6));
      fusion = true;
    } else {
      const v = t < ev.repart ? 0.34 : t < ev.explose ? 0.42 : 0.26;
      s.push(hit(M("bip-moniteur"), t, v, 0.25));
    }
  }
  s.push(hit(M("coeur-monte"), ev.explose - 1.43, 0.42, 1.45));
  s.push(hit(M("explosion"), ev.explose - 0.02, 0.7, 3.2));
  {
    const dur = fin + 0.7 - ev.explose;
    s.push({ src: M("groove-140"), t: ev.explose, volume: 0.24, duree: dur, boucle: true, enveloppe: [[0, 1], [1.5, 1], [2.1, 0.5], [Math.max(2.5, dur - 1.6), 0.4], [dur, 0]] });
  }
  return valides(s);
}
