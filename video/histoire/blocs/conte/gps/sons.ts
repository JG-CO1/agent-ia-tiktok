/**
 * « Ici, on suit son GPS » (humour-gps) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix : elle retient son souffle avant la fontaine,
 * se coupe net quand Kenza appuie sur « éteint » (la ville n'a plus qu'un filet d'eau) et ne revient en entier qu'avec la ruelle qui s'ouvre comme un livre.
 * Bruitages synthétisés (video/public/sfx/gps/, src/audio/synth-gps.ts), aucun mot, calés sur les événements de histoire.ts : la flèche a sa voix de caoutchouc et ses baskets molles.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { E, J_BASSIN, J_DEMI, J_ELAN, J_VILLE, J_VIRAGES, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/gps/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { plouf: 0.56, surgit: 0.44, ding: 0.42, clic: 0.46, alarme: 0.26, panique: 0.28, laser: 0.22, tombe: 0.36, prise: 0.42, plongeon: 0.36, montee: 0.3, retombe: 0.36, fige: 0.38, micro: 0.24, livre: 0.36, stupeur: 0.3, pleurs: 0.22, degonfle: 0.34 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsGps(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, fq = e.fc;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Les pas d'un trajet, entre deux instants ; `mou` : les baskets de la flèche, juste après. */
  const marche = (P: number[], a: number, b: number, vol: number, mou = 0) => P.filter((x) => x > a && x < b).forEach((x, k) => { J(`pas-${3 + (k % 2)}`, x - 0.01, vol); if (mou) J(`pas-${1 + (k % 2)}`, x + 0.16, mou); });

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[q("special"), q("laser") + 0.3], [q("rallume"), e.surgit], [q("bruit") + 0.2, q("mamie")]]);
  const coupe = (x: number) => (x > e.appuie - 0.03 && x < q("perdue") ? 0 : x >= q("perdue") && x < e.livre + 0.3 ? 0.16 : 1);
  const souffle = (x: number) => (x > e.plouf - 0.34 && x < e.plouf - 0.02 ? 0.04 : x >= e.plouf - 0.02 && x < e.retombe ? 0.34 : x > e.laser - 0.1 && x < fq("laser") - 0.1 ? 0.3 : x > e.voit - 0.05 && x < e.voit + 0.9 ? 0.3 : 1);
  musiqueMarque(c, "rapide", (x) => (x < 1 ? Math.max(0.6, base(x)) : base(x)) * coupe(x) * souffle(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : plus un bruit dès qu'elle appuie, sauf un filet d'eau
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("rue", 0.5, fenetres([[-1, q("ballet"), 0.5], [q("ballet"), q("kevin"), 0.62], [q("kevin"), q("billet"), 0.42], [q("merci"), q("soupe"), 0.42], [q("demitour"), q("bassin"), 0.46], [q("demain"), e.recule + 0.8, 0.32], [q("question"), fin + 1, 0.36]], fin));
  boucle("place", 0.5, fenetres([[q("bassin"), e.plouf - 0.1, 0.46], [e.retombe, e.appuie - 0.12, 0.42], [e.vide + 0.4, q("perdue"), 0.09]], fin));
  boucle("salle", 0.5, fenetres([[q("soupe"), e.laser - 0.12, 0.56]], fin));
  boucle("ruelle", 0.5, fenetres([[e.livre + 0.25, e.surgit - 0.1, 0.66], [e.surgit + 0.4, q("demain"), 0.4]], fin));
  boucle("salon", 0.5, fenetres([[q("bruit") - 0.1, e.recule + 0.6, 0.26], [e.recule + 0.6, q("question"), 0.6]], fin));

  // ---------------------------------------------------------------- 1 La bêtise
  J("ding", 0, 0.42, { duck: 0.75 }); J("alarme", 0.08, 0.24); marche(pas(J_ELAN(d), 0.87), 0.02, q("stop"), 0.26); J("ressort", 0.42, 0.3); J("panneau", e.m2 - 0.24, 0.24);
  J("fouet", q("stop") - 0.04, 0.26); J("panneau", e.m1 - 0.24, 0.24); J("couine-1", q("stop") + 0.28, 0.24); J("ding", e.m1 + 0.02, 0.2); J("couine-2", q("stop") + 0.98, 0.2);
  J("freine", q("pasvrai"), 0.32); J("panique", q("pasvrai") + 0.28, 0.2); J("couine-3", q("pasvrai") + 0.95, 0.2);
  J("passe-1", q("wesh"), 0.26); J("jappe", q("wesh") + 0.42, 0.28); J("stupeur", e.grossi + 0.05, 0.3); J("couine-3", e.grossi + 0.1, 0.24); J("boude", e.chien + 0.22, 0.26); J("tremble", e.chien + 0.3, 0.14);
  J("fouet", q("arrivee") + 0.02, 0.24); J("plante", e.drapeau - 0.02, 0.38, { duck: 0.4 }); J("ding", e.drapeau + 0.06, 0.26); J("boude", e.boude + 0.25, 0.28);
  // ---------------------------------------------------------------- 2 Dans ma ville
  marche(pas(J_VILLE(d), 0.87), q("ville"), q("volant"), 0.16, 0.16); J("passe-1", q("ville") + 0.02, 0.2); J("couine-1", q("ville") + 1.2, 0.14);
  J("fouet", q("volant"), 0.2); J("couine-2", q("volant") + 0.3, 0.2); J("couine-2", q("volant") + 0.62, 0.18); J("volant", e.jette - 0.05, 0.32); J("recule", q("ballet") - 0.05, 0.26, { duree: 1.0 }); J("ballet", q("ballet") + 0.05, 0.36);
  // ---------------------------------------------------------------- 3 Kévin
  J("passe-2", q("kevin"), 0.24); J("coeurs", q("kevin") + 0.55, 0.2); J("couine-1", q("kevin") + 0.8, 0.16); J("eclat", q("kevin") + 1.5, 0.18);
  J("passe-1", q("billet"), 0.24); J("billet", e.ramasse - 0.04, 0.34); J("chiot", q("chiot") + 0.02, 0.34); J("coeurs", q("amour") + 0.02, 0.34); J("rires", q("amour") + 0.3, 0.1, { duree: 0.7 });
  J("chiot", q("merci") + 0.18, 0.22); J("pleurs", q("merci") + 0.4, 0.14); J("eclat", e.eclat - 0.01, 0.4, { duck: 0.35 }); J("couine-3", e.eclat + 0.3, 0.14);
  // ---------------------------------------------------------------- 4 Le mien
  J("passe-2", q("mien"), 0.2); J("soupir", q("mien") + 0.3, 0.32); J("eventail", q("mien") + 1.05, 0.12); J("soupir", 23.1, 0.24); J("tape", q("supplie") + 0.1, 0.26); J("tremble", q("supplie") + 0.05, 0.22); J("couine-3", q("supplie") + 0.85, 0.22); J("tape", q("supplie") + 1.15, 0.24);
  J("panique", q("pouce") + 0.05, 0.2); J("envoi", e.pouce - 0.01, 0.4, { duck: 0.35 }); J("couine-2", e.cache - 0.12, 0.26); J("pleurs", e.cache + 0.25, 0.2);
  // ---------------------------------------------------------------- 5 La soupe
  J("bouillon", q("soupe") + 0.02, 0.3); J("cuillere", q("soupe") + 0.62, 0.24); J("panneau", e.ecriteau - 0.12, 0.36); J("ding", e.ecriteau + 0.22, 0.2); J("couine-1", q("cestbon") + 0.95, 0.18);
  J("cuillere", e.goute + 0.02, 0.26); J("avale", e.goute + 0.36, 0.34); J("bouillon", q("special") + 0.55, 0.14); J("tombe", e.special + 0.16, 0.34); J("degonfle", e.souffle, 0.34, { duck: 0.45 });
  J("fige", e.laser - 0.04, 0.38, { duck: 0.3 }); J("laser", e.laser + 0.06, 0.2); J("tremble", e.laser + 0.5, 0.18);
  // ---------------------------------------------------------------- 6 J'fais c'que j'veux
  marche(pas(J_DEMI(d), 0.87), q("demitour"), q("non"), 0.14, 0.18); J("panneau", q("demitour") + 0.05, 0.3); J("ding", t(d, 5, 1) - 0.02, 0.14); J("couine-1", q("demitour") + 1.1, 0.16);
  J("fouet", e.non - 0.08, 0.34); J("couine-3", e.non + 0.06, 0.26); marche(pas(J_VIRAGES(d), 0.87), q("veux"), fq("gauche"), 0.24, 0.22); J("freine", q("veux") + 0.28, 0.26); J("freine", q("gauche") - 0.06, 0.28); J("panique", q("veux") + 0.55, 0.16); J("ressort", e.chaussure, 0.26); J("plante", e.chaussure + 0.68, 0.2); J("freine", q("gauche") + 0.72, 0.24);
  // ---------------------------------------------------------------- 7 La fontaine
  marche(pas(J_BASSIN(d), 0.87), q("bassin"), e.plouf - 0.05, 0.24); J("alarme", q("bassin") + 0.1, 0.18); J("panique", q("bassin") + 0.25, 0.18, { duree: 0.5 }); J("montee", e.plouf - 0.13 - duree("montee"), 0.28, { duck: 0.4 });
  J("plouf", e.plouf - 0.01, 0.56, { duck: 0.2 }); J("gouttes", e.plouf + 0.3, 0.26); J("poisson", e.plouf + 0.72, 0.24, { duree: 0.4 }); J("retombe", e.retombe - 0.02, 0.36, { duck: 0.35 }); J("poisson", e.retombe + 0.3, 0.3); J("essore", e.secoue, 0.28); J("rires", e.retombe + 0.95, 0.1);
  J("parapluie", q("ditbien") + 0.04, 0.34); J("poisson", q("ditbien") + 0.75, 0.16, { duree: 0.4 });
  // ---------------------------------------------------------------- 8 Éteint : le dernier bruit de la ville
  J("couine-2", e.appuie - 0.5, 0.26); J("tremble", e.appuie - 0.42, 0.2, { duree: 0.4 }); J("clic", e.appuie - 0.01, 0.46, { duck: 0.25 }); J("replie", e.appuie + 0.12, 0.3); J("efface", e.vide + 0.12, 0.24);
  // ---------------------------------------------------------------- 9 Perdue
  J("passe-1", q("perdue") + 0.05, 0.12); J("couine-2", q("perdue") + 0.4, 0.08); J("pas-3", q("perdue") + 0.9, 0.18); J("pas-4", q("perdue") + 1.35, 0.18); J("livre", e.livre - 0.03, 0.36, { duck: 0.35 }); J("eventail", e.livre + 0.85, 0.16);
  J("crepe", q("crepe") + 0.1, 0.26); J("croque", e.croque, 0.4); J("coeurs", e.croque + 0.3, 0.14); J("crepe", q("crepe") + 1.05, 0.14); J("passe-2", q("fille"), 0.16); J("billet", q("fille") + 0.1, 0.12, { duree: 0.34 }); J("rires", e.rire + 0.05, 0.28);
  // ---------------------------------------------------------------- 10 Où étiez-vous ?!
  J("jeton", e.jeton - 0.02, 0.4, { duck: 0.35 }); J("surgit", e.surgit - 0.01, 0.44, { duck: 0.3 }); J("alarme", e.surgit + 0.3, 0.14); J("panique", q("ouetiez") + 0.55, 0.16); J("serre", e.serre - 0.18, 0.36); J("pleurs", e.serre + 0.4, 0.2); J("couine-1", e.serre + 1.05, 0.16);
  // ---------------------------------------------------------------- 11 Demain…
  J("soupir", q("demain") + 0.1, 0.22); J("eventail", e.ou, 0.34); J("couine-1", e.ou + 0.75, 0.16); J("bouillon", q("bruit") + 0.02, 0.32); J("renifle", e.attends + 0.22, 0.32); J("bouillon", q("bruit") + 1.1, 0.34);
  J("recule", e.recule - 0.02, 0.36, { duck: 0.45 }); J("cuillere", e.recule + 0.75, 0.24); J("micro", q("mamie") - 0.35, 0.22); J("prise", e.voit - 0.02, 0.42, { duck: 0.35 }); J("micro", e.voit + 0.55, 0.14); J("cuillere", e.voit + 0.25, 0.2); J("plongeon", e.plonge, 0.36);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("passe-2", q("question"), 0.2); J("croise", q("question") + 0.12, 0.3); J("croise", q("question") + 0.34, 0.26); J("question", t(d, 11, 3) - 0.05, 0.24); J("couine-1", e.hoche + 0.12, 0.2); J("ding", fin - 0.9, 0.26);
  return valides(c.sons);
}
