/**
 * « Règle n°30 » (dessin) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, un creux : « Avec une couronne » et Zoé qui dort (presque rien).
 * Bruitages synthétisés (video/public/sfx/dessin/, src/audio/synth-dessin.ts), aucun mot : tous calés sur les gestes de histoire.ts. Le crayon est la voix du film (craie, scritch, griffonne) ;
 * la couronne a UNE signature : trois notes de boîte à musique, une par feuille, puis les trois ensemble à la fin.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, t, type Donnees } from "./histoire";

const O = (n: string) => `sfx/dessin/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { craie: 0.42, "scritch-1": 0.4, "scritch-2": 0.4, "scritch-3": 0.4, casse: 0.42, "boule-corbeille": 0.42, "corbeille-tremble": 0.36, "corbeille-gonfle": 0.36, armee: 0.5, boum: 0.36, panneau: 0.34, tourne: 0.34, couvercle: 0.4, gratte: 0.34, eau: 0.26, lion: 0.24, coucou: 0.28, "couronne-1": 0.2, "couronne-2": 0.2, "couronne-3": 0.2, couronne: 0.24, chaleur: 0.32, enveloppe: 0.42, sort: 0.4, etoile: 0.18, coeur: 0.28, griffonne: 0.34 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsDessin(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  /** Pas de papier (8 images par seconde : un pas toutes les 0,25 s), pas de grand, pas de petite. */
  const papier = (x: number, k: number, vol: number, dt = 0.25) => { for (let i = 0; i < k; i++) H(`papier-${1 + (i % 3)}`, x + i * dt, vol); }, pas = (n: "pas" | "petits", x: number, k: number, dt: number, vol: number) => { for (let i = 0; i < k; i++) H(`${n}-${1 + (i % 2)}`, x + i * dt, vol); };

  // ---------------------------------------------------------------- Musique : elle se tait pour « Avec une couronne », et revient quand les dessins remontent au mur
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q("couronne"), q("colle") - 0.15]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("couloir", 0.5, 0.45, fenetres([[0, q("regle"), 0.42], [q("nuit"), q("colle"), 0.42]], fin));
  boucle("rue", 0.5, 0.45, fenetres([[q("regle"), q("soeur"), 0.42], [q("demain"), q("question"), 0.4]], fin));
  boucle("chambre", 0.5, 0.45, fenetres([[q("soeur"), q("nuit"), 0.38], [q("colle"), q("demain"), 0.36], [q("question"), fin, 0.34]], fin));
  boucle("lueur", 0.5, 0.45, fenetres([[q("salut"), q("derriere"), 0.2], [e.serre, q("abonne"), 0.32], [e.regardeC, fin, 0.28]], fin));

  // ---------------------------------------------------------------- 1 Au bout du couloir : le crayon, puis des pas de papier
  H("craie", 0, 0.42); H("whoosh", 0.02, 0.18); papier(0.12, 5, 0.26); H("inspire", 0.2, 0.18); H("pas-1", e.recule + 0.2, 0.24); H("coucou", 0.62, 0.22);
  H("whoosh", q("attend") - 0.12, 0.12); H("papier-2", q("attend") + 0.3, 0.22); H("deplie-2", q("attend") + 0.84, 0.2); H("coucou", q("attend") + 1.1, 0.24);
  // ---------------------------------------------------------------- 2 La règle n°30, la ville
  H("whoosh", q("regle") - 0.14, 0.16); H("panneau", q("regle") + 0.42, 0.32); pas("pas", q("regle") + 0.2, 4, 0.46, 0.08); H("tissu", q("regle") + 1.0, 0.1);
  H("glisse", q("fait") + 0.32, 0.18); H("colle-1", q("fait") + 0.62, 0.24); H("etoile", q("fait") + 0.85, 0.12);
  H("couvercle", e.eclos - 0.12, 0.38); H("envol", e.eclos + 0.02, 0.26, { duree: 0.7 }); H("deplie", e.eclos + 0.18, 0.3); papier(e.eclos + 0.74, 2, 0.26, 0.22);
  papier(q("pied") + 0.02, 4, 0.26); H("gratte", e.gratte, 0.32); H("porte", e.gratte + 0.42, 0.22);
  // ---------------------------------------------------------------- 3 C'est ma sœur : un par jour ; mal… MAL !
  pas("petits", q("soeur") + 0.02, 3, 0.17, 0.22); H("tissu", e.donne - 0.1, 0.12); H("glisse", e.donne + 0.12, 0.2); for (let i = 0; i < 5; i++) H("glisse", q("jour") + 0.02 + i * 0.17, 0.28 - 0.02 * i);
  H("tissu", q("frerot") + 0.1, 0.12); H("griffonne", q("mal") + 0.04, 0.34); H("griffonne", q("casse") - 0.02, 0.3, { duree: Math.max(0.1, e.craque - q("casse")) }); H("casse", e.craque - 0.01, 0.42, { duck: 0.45 }); H("brandit", q("brandit") - 0.02, 0.32); H("petits-1", q("brandit") + 0.42, 0.24); H("etoile", q("brandit") + 0.35, 0.16);
  // ---------------------------------------------------------------- 4 Trois bras. Une jambe. Poubelle
  H("glisse", q("feuille") + 0.02, 0.18); H("couronne-1", t(d, 3, 7), 0.12); H("tissu", q("jambe") + 0.3, 0.14); H("pas-1", q("jambe") + 0.36, 0.14); H("papier-1", q("jambe") + 0.02, 0.18);
  H("froisse", e.froisse - 0.1, 0.36); H("boule-lance", e.lance - 0.04, 0.26); H("boule-corbeille", e.tombe - 0.01, 0.42, { duck: 0.45 }); pas("petits", q("poubelle") + 0.62, 2, 0.2, 0.12);
  // ---------------------------------------------------------------- 5 La nuit : scritch… scritch… scritch
  H("corbeille-tremble", e.tremble, 0.32); H("inspire", e.tremble + 0.2, 0.18); H("tissu", e.tremble + 0.12, 0.14);
  H("scritch-1", e.s0, 0.4, { duck: 0.6 }); H("scritch-2", e.s1, 0.4, { duck: 0.6 }); H("scritch-3", e.s2, 0.4, { duck: 0.6 });
  pas("pas", q("mur") + 0.12, 5, 0.42, 0.22); H("scritch-2", q("mur") + 1.3, 0.12); H("tissu", q("mur") + 0.6, 0.1); H("coeur", q("bout") + 0.25, 0.26); H("deplie-2", e.montre + 0.06, 0.28); H("coucou", e.montre + 0.45, 0.26);
  // ---------------------------------------------------------------- 6 Salut ! Désolé, il boite
  H("coucou", e.salut + 0.02, 0.24); papier(q("boite") + 0.04, 4, 0.28); H("papier-2", e.jambeD + 0.16, 0.2); H("papier-3", e.jambeD + 0.42, 0.18); H("papier-1", e.porteZ, 0.22); H("etoile", e.porteZ + 0.15, 0.12);
  // ---------------------------------------------------------------- 7 Les quarante
  H("corbeille-tremble", e.gonfle, 0.34); H("corbeille-gonfle", e.vol - 1.1, 0.34); H("armee", e.vol, 0.5, { duck: 0.55 }); H("boum", e.vol, 0.3); H("deplie", e.vol + 0.36, 0.3); papier(e.vol + 0.85, 5, 0.2, 0.08);
  H("eau", e.eau - 0.1, 0.24); H("papier-2", q("pompier") + 0.06, 0.18); H("envol", e.decolle - 0.1, 0.36); H("tissu", e.decolle + 0.5, 0.12); H("lion", q("maison") + 0.12, 0.18); H("papier-3", e.porte, 0.24); H("boum", e.main, 0.12, { duree: 0.5 }); H("papier-1", e.main + 0.02, 0.22);
  // ---------------------------------------------------------------- 8 Vous m'ressemblez pas ! Ben si
  H("whoosh", q("mais") - 0.12, 0.12); H("tissu", e.proteste + 0.1, 0.16); H("tissu", e.proteste + 0.75, 0.12); H("papier-2", q("bensi") + 0.1, 0.12); H("coeur", e.voit + 0.12, 0.26);
  // ---------------------------------------------------------------- 9 Avec une couronne : trois notes, et le silence
  H("couronne-1", q("couronne") + 0.06, 0.2); H("couronne-2", e.c1, 0.2); H("couronne-3", e.c2, 0.2); H("soupir", q("jours") + 0.35, 0.12); H("tissu", q("jours") + 1.2, 0.07);
  // ---------------------------------------------------------------- 10 Tous au mur, un par un
  H("whoosh", q("colle") - 0.1, 0.14); for (let i = 0; i < 8; i++) H(`colle-${1 + (i % 2)}`, e.colle + 0.12 + i * 0.2, 0.26 - 0.01 * i); H("colle-1", q("unparun") + 0.1, 0.32); H("tissu", q("unparun") + 0.4, 0.12); H("glisse", e.nez - 0.26, 0.18); H("colle-2", e.nez, 0.34); H("etoile", e.nez + 0.2, 0.16);
  // ---------------------------------------------------------------- 11 C'est moi qui dessine
  H("griffonne-doux", e.trace, 0.28); H("griffonne-doux", e.trace + 1.3, 0.26, { duree: 1.1 }); pas("petits", q("tour") + 0.6, 4, 0.22, 0.12); H("griffonne", q("cape") + 0.02, 0.32); H("griffonne-doux", e.cape, 0.24, { duree: 0.5 });
  H("brandit", q("pire") - 0.02, 0.26); H("tissu", e.tend - 0.05, 0.12); H("inspire", q("moi") + 0.02, 0.2); H("petits-1", t(d, 10, 21), 0.18); H("papier-1", t(d, 10, 21) + 0.1, 0.18);
  // ---------------------------------------------------------------- 12 Le dessin sort de sa feuille, et l'a prise dans ses bras
  H("sort", e.sort - 0.02, 0.4, { duck: 0.45 }); H("etoile", e.debout + 0.05, 0.16); H("papier-2", e.ouvre + 0.08, 0.2); H("enveloppe", e.serre - 0.3, 0.42, { duck: 0.45 }); H("chaleur", e.serre + 0.1, 0.3); H("coeur", e.clos + 0.1, 0.26); H("tissu", e.noah, 0.16);
  // ---------------------------------------------------------------- 13 La ville. Règle n°31. Et toi ?
  H("brandit", q("abonne") - 0.02, 0.22); H("coucou", q("abonne") + 0.3, 0.24); H("coucou", e.toi, 0.18); H("tissu", e.pan - 0.25, 0.1); H("tourne", e.pan - 0.02, 0.34); H("panneau", e.pan + 0.5, 0.14); papier(q("demain") + 0.3, 4, 0.12);
  H("tissu", e.crayon - 0.3, 0.12); H("crayon-use", e.crayon, 0.26); H("couronne-1", e.crayon + 0.2, 0.14); H("coeur", e.revient + 0.05, 0.2); H("coucou", e.final - 0.15, 0.22); H("couronne", e.final + 0.1, 0.24, { duck: 0.45 });
  return valides(c.sons);
}
