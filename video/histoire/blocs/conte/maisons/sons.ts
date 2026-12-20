/**
 * « Règle n°16 » (maisons) — bande son. Musique de MARQUE (version mélancolique, ../marque), gain 0,30, toujours baissée
 * sous la voix, avec un SILENCE (coussin 0,3, jamais vide) juste avant « Tu as grandi, bonhomme ».
 * Bruitages synthétisés (video/public/sfx/maisons/, src/audio/synth-maisons.ts ; aucune voix intelligible) calés sur les MOTS réels et
 * sur les gestes visibles : chaque PAS de maison (grave, bois, vaisselle), les maisons qui se lèvent et se reposent, la neige soufflée,
 * la clochette de la boulangerie, la sonnette du facteur, le portail, l'oiseau, le mètre ruban, le bip, le marteau, le cœur, la montée,
 * le STING quand la maison passe la ligne, la porte de la cabane, les cartes, les pas de papa, le carillon ; boucles : ville d'hiver,
 * nuit d'hiver, lande, feu de la cabane.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, levees, tousLesPas } from "./histoire";

const O = (n: string) => `sfx/maisons/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("sting")]: 0.45, [O("pas-maison")]: 0.42, [O("pas-cabane")]: 0.36, [O("leve-maison")]: 0.4, [O("pose-maison")]: 0.34, [O("marteau")]: 0.34, [O("coeur")]: 0.36, [O("montee")]: 0.32, [O("bip")]: 0.26, [O("portail")]: 0.32, [O("clochette")]: 0.26, [O("velo-facteur")]: 0.28, [O("carillon")]: 0.26 };

/** Courbe 0/1 lissée (fondus de 0,3 s) à partir d'intervalles [a, b]. */
function fenetres(iv: Array<[number, number]>, g: number): Pt[] {
  const pts: Pt[] = [[0, 0]];
  for (const [a, b] of iv.sort((x, y) => x[0] - y[0])) {
    pts.push([Math.max(pts[pts.length - 1][0] + 0.01, a - 0.15), 0], [a + 0.15, g], [Math.max(a + 0.2, b - 0.15), g], [b + 0.15, 0]);
  }
  return pts;
}

export function sonsMaisons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.5), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.05 : 0) });
  };

  // ---------------------------------------------------------------- Musique : MUSIQUE DE MARQUE, version mélancolique (gain 0,30 appliqué par l'aide)
  // entrée douce (1,2 s), plein niveau, SILENCE stratégique (coussin 0,3, jamais vide) de la fenêtre éclairée jusqu'à « Tu as grandi »,
  // retour au plein niveau ensuite (appel d'abonnement et question compris), fondu final de 1,5 s ; le STING reste un bruitage
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.eclairee - 0.2, e.tu + 0.15]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("nuit-hiver", 0.45, 0.3, fenetres([[0, e.s2], [e.mardiP, e.ligneP], [e.avanceP, e.partiP], [e.maisonP, e.lendemainP], [e.cabaneP, e.abonneP]], 0.18));
  boucle("ville-hiver", 0.42, 0.3, fenetres([[e.s2, e.mardiP], [e.ligneP, e.avanceP], [e.partiP, e.tableP], [e.s7, e.nagerP], [e.abonneP, e.etToiP]], 0.16));
  boucle("lande", 0.42, 0.3, fenetres([[e.s6, e.partiP], [e.nagerP, e.rangeP], [e.lendemainP, e.cabaneP], [e.etToiP, fin]], 0.14));
  boucle("feu", 0.45, 0.3, fenetres([[e.tableP, e.s7], [e.rangeP, e.maisonP]], 0.18));

  // ---------------------------------------------------------------- Les maisons qui marchent : chaque pas, chaque levée, chaque pose
  for (const p of tousLesPas(d)) {
    const loin = p.qui === "maire" ? 0.6 : p.qui === "voisine" ? 0.55 : 1;
    H(p.qui === "cabane" ? "pas-cabane" : "pas-maison", p.t - 0.03, 0.4 * loin, { duck: 0.35 });
    H("poussiere", p.t + 0.02, 0.12 * loin, { duck: 0.5 });
  }
  for (const l of levees(d)) H(l.monte ? "leve-maison" : "pose-maison", l.t - 0.05, l.monte ? 0.36 : 0.3, { duck: 0.4 });

  // ---------------------------------------------------------------- 1 La règle (nuit)
  H("whoosh", e.versP - 0.25, 0.1, { duck: 0.5 });
  // ---------------------------------------------------------------- 2 Le matin
  H("whoosh", e.s2 - 0.3, 0.14, { duck: 0.5 });
  H("clochette", e.boulP + 0.15, 0.22, { duck: 0.45 });
  H("velo-facteur", e.sourire - 0.6, 0.24, { duck: 0.45 });
  H("clochette", e.patiss - 0.3, 0.18, { duck: 0.5 });
  // ---------------------------------------------------------------- 3 Monsieur Joseph
  H("pas-papa", e.s3 + 0.15, 0.14, { duck: 0.5 });
  H("portail", e.portail - 0.05, 0.3, { duck: 0.4 });
  H("oiseau", e.portail + 0.2, 0.22, { duck: 0.45 });
  H("pas-papa", e.cimP + 0.1, 0.12, { duck: 0.5 });
  // ---------------------------------------------------------------- 4 Personne ; mardi
  H("whoosh", e.mardiP - 0.25, 0.12, { duck: 0.5 });
  H("coeur", e.leve - 0.55, 0.3, { duck: 0.4 });
  H("montee", e.leve - 2.2, 0.2, { duck: 0.45, duree: 2.3 });
  // ---------------------------------------------------------------- 5 La ligne blanche
  H("pas-papa", e.ligneP + 0.3, 0.14, { duck: 0.5 });
  H("metre", e.siP - 0.6, 0.26, { duck: 0.45 });
  H("bip", e.elleP + 0.2, 0.26, { duck: 0.4 });
  H("coeur", e.villeP + 0.05, 0.32, { duck: 0.4 });
  H("coeur", e.villeP + 1.05, 0.26, { duck: 0.4 });
  H("marteau", e.papaP + 0.22, 0.32, { duck: 0.4 });
  H("coeur", e.avanceP + 0.4, 0.26, { duck: 0.4 });
  H("montee", e.franchi - 2.4, 0.26, { duck: 0.45, duree: 2.4 });
  // ---------------------------------------------------------------- 6 Le STING ; la cabane ; le silence ; les souvenirs ; les cartes
  H("sting", e.franchi - 0.04, 0.45, { duck: 0.3 });
  H("coeur", e.arretP + 0.4, 0.24, { duck: 0.4 });
  H("porte-cabane", e.eclairee + 0.02, 0.3, { duck: 0.4 });
  H("whoosh", e.partiP - 0.28, 0.16, { duck: 0.5 });
  H("pas-papa", e.dispute - 0.2, 0.14, { duck: 0.5 });
  H("cartes", e.cartes - 0.3, 0.28, { duck: 0.45 });
  H("whoosh", e.tableP - 0.25, 0.1, { duck: 0.5 });
  // ---------------------------------------------------------------- 7 Il savait ; papa vient ; la cabane fait un pas ; l'appel ; la fin
  H("whoosh", e.s7 - 0.28, 0.14, { duck: 0.5 });
  H("velo-facteur", e.s7 + 0.4, 0.2, { duck: 0.45 });
  H("whoosh", e.nagerP - 0.2, 0.1, { duck: 0.5 });
  H("coeur", e.rangeP + 0.4, 0.22, { duck: 0.45 });
  H("pas-papa", e.lendemainP + 0.05, 0.22, { duck: 0.45 });
  H("porte-cabane", e.venuP + 0.05, 0.22, { duck: 0.45 });
  H("pas-papa", e.venuP + 0.2, 0.16, { duck: 0.5 });
  H("whoosh", e.abonneP - 0.28, 0.14, { duck: 0.5 });
  H("clochette", e.r17P + 0.1, 0.14, { duck: 0.5 });
  H("carillon", Math.max(e.marcheraitP, fin - 4.4), 0.24, { duck: 0.5 });
  return valides(c.sons);
}
