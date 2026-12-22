/**
 * « La treize » (laverie) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, avec un creux stratégique (jamais
 * vide) du silence de la scène 8 jusqu'au PULL ROUGE. Bruitages synthétisés (video/public/sfx/laverie/, src/audio/synth-laverie.ts), aucun mot :
 * le tambour qui tourne et la pluie en boucle, la chaîne, l'eau, les vrais pas, tous calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { cut, t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { CLIENT, E, PAPI_CLIENT, PAPI_COURT, PAPI_SOIR, PERIODE, ZOE_HONTE, ZOE_VESTE, pas } from "./histoire";

const O = (n: string) => `sfx/laverie/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("explosion")]: 0.5, [O("motif")]: 0.4, [O("montee")]: 0.3, [O("impact")]: 0.36, [O("vague")]: 0.34, [O("coeur")]: 0.32, [O("lueur")]: 0.32, [O("chaleur")]: 0.28, [O("ombre")]: 0.28, [O("verre")]: 0.26, [O("charniere")]: 0.24, [O("glisse")]: 0.24 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsLaverie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(src) - 0.02 ? 0.08 : 0 });
  };
  const silence = t(d, 7, 14) - 0.05, rouge = cut(d, 10, 0);

  // ---------------------------------------------------------------- Musique : souffle avant l'explosion, creux du silence jusqu'au pull rouge
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.tire - 0.25, e.boum + 0.05], [silence, rouge - 0.1]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("tambour", 0.5, 0.45, fenetres([[0, cut(d, 1, 0), 0.34], [cut(d, 1, 0), cut(d, 1, 6), 0.1], [cut(d, 1, 6), cut(d, 1, 10), 0.18], [cut(d, 1, 10), cut(d, 2, 19), 0.28], [cut(d, 2, 19), cut(d, 4, 0), 0.18], [cut(d, 4, 0), cut(d, 5, 0), 0.26], [cut(d, 5, 0), cut(d, 5, 10), 0.14], [cut(d, 5, 10), e.boum - 0.28, 0.34]], fin));
  boucle("tambour-doux", 0.5, 0.45, fenetres([[cut(d, 13, 0), cut(d, 14, 0), 0.3], [cut(d, 14, 0), fin, 0.24]], fin));
  boucle("pluie", 0.5, 0.4, fenetres([[0, cut(d, 1, 0), 0.05], [cut(d, 1, 0), cut(d, 1, 6), 0.36], [cut(d, 1, 6), cut(d, 4, 0), 0.08], [cut(d, 4, 0), cut(d, 5, 12), 0.14], [cut(d, 7, 0), silence, 0.1], [silence, rouge, 0.12], [rouge, fin, 0.09]], fin));
  boucle("neon", 0.5, 0.45, fenetres([[cut(d, 1, 6), cut(d, 4, 0), 0.1], [cut(d, 5, 0), cut(d, 5, 10), 0.05]], fin));
  boucle("vide", 0.5, 0.45, fenetres([[cut(d, 7, 0), silence, 0.16], [silence, rouge, 0.26], [rouge, cut(d, 13, 0), 0.12]], fin));

  // ---------------------------------------------------------------- 1 L'impossible est déjà en train d'arriver
  H("chaine-tend", 0, 0.4, { duck: 0.6 });
  H("rale", 0, 0.28);
  H("gicle", 0.02, 0.3);
  // la machine retombe à chaque demi-période (saut0 = 0)
  for (let k = 1, x = PERIODE - 0.14; x < cut(d, 1, 0) - 0.1; k++, x += PERIODE) H(`bond-${1 + (k % 3)}`, x - 0.01, x < cut(d, 0, 8) ? 0.38 - 0.02 * Math.min(4, k) : 0.2, { duck: 0.5 });
  H("chaine-1", 0.78, 0.3); H("chaine-3", 1.24, 0.3); H("chaine-2", 1.7, 0.26); H("gicle", 1.35, 0.22);
  H("coeur", cut(d, 0, 8) + 0.35, 0.28); H("coeur", cut(d, 0, 8) + 1.35, 0.24);
  // ---------------------------------------------------------------- 2 La laverie
  H("whoosh", cut(d, 1, 0) - 0.18, 0.18);
  H("pas-1", cut(d, 1, 0) + 0.4, 0.1); H("pas-2", cut(d, 1, 0) + 0.85, 0.1); H("pas-1", cut(d, 1, 0) + 1.3, 0.1);
  H("ding", cut(d, 1, 6) - 0.02, 0.14); H("tissu", cut(d, 1, 6) + 0.25, 0.14); H("tissu", cut(d, 1, 6) + 0.95, 0.12);
  H("whoosh", cut(d, 1, 10) - 0.12, 0.16);
  H("chaine-1", t(d, 1, 12) - 0.05, 0.22); H("impact", t(d, 1, 13) - 0.02, 0.26); H("chaine-2", t(d, 2, 2), 0.18); H("bulle", t(d, 2, 4) + 0.2, 0.14);
  // ---------------------------------------------------------------- 3 Le panier
  pas(CLIENT(d)).filter((x) => x > cut(d, 2, 5) - 0.3).forEach((x, k) => H(`pas-${1 + (k % 2)}`, x, 0.2));
  H("panier-leve", e.pose - 0.85, 0.18);
  H("panier", e.pose - 0.03, 0.36);
  H("rale", e.pose + 0.25, 0.24, { duree: 0.8 }); H("chaine-2", e.pose + 0.32, 0.24);
  pas(PAPI_CLIENT(d)).forEach((x, k) => H(`pas-${1 + (k % 2)}`, x, 0.22));
  H("panier-leve", e.prend - 0.02, 0.26); H("tissu", e.leve + 0.2, 0.2);
  H("coeur", t(d, 2, 21) + 0.35, 0.24);
  H("tissu", cut(d, 3, 0) + 0.1, 0.12); H("bulle", t(d, 3, 2), 0.14); H("bulle", t(d, 3, 7) - 0.1, 0.16);
  // ---------------------------------------------------------------- 4 Le soir
  H("neon", cut(d, 4, 0) - 0.05, 0.16, { duree: 0.35 });
  pas(PAPI_SOIR(d)).filter((x) => x > cut(d, 4, 0)).forEach((x, k) => H(`pas-${1 + (k % 2)}`, x, 0.22));
  H("tabouret", t(d, 4, 8) + 0.2, 0.3); H("tissu", t(d, 4, 8) + 0.1, 0.14);
  H("tissu", cut(d, 4, 10) + 0.25, 0.1); H("bulle", cut(d, 4, 10) + 0.8, 0.12);
  H("tissu", cut(d, 4, 16) + 0.05, 0.14); H("coeur", t(d, 4, 17), 0.2); H("tissu", t(d, 4, 19) + 0.3, 0.12);
  // ---------------------------------------------------------------- 5 La clé, le cadenas
  pas(ZOE_VESTE(d), 0.86).filter((x) => x > cut(d, 5, 0) - 0.05).forEach((x, k) => H(`pas-${1 + (k % 2)}`, x, 0.16));
  H("laine", e.poche - 0.15, 0.2, { duree: 0.7 });
  H("cle", e.cle, 0.32); H("coeur", e.cle + 0.35, 0.2);
  H("cle-tourne", e.clic - 0.42, 0.26);
  H("cadenas", e.clic - 0.01, 0.4, { duck: 0.65 });
  H("chaine-tombe", e.clic + 0.16, 0.32);
  H("poignee", cut(d, 5, 12) + 0.02, 0.34);
  // montée coupée net, puis un souffle de silence juste avant l'explosion
  H("montee", e.boum - 1.35 - 0.12, 0.3, { duck: 0.55 });
  // ---------------------------------------------------------------- 6 Tout sort d'un coup
  H("explosion", e.boum - 0.01, 0.5, { duck: 0.62 });
  H("impact", e.boum, 0.36); H("verre", e.boum + 0.02, 0.26); H("charniere", e.boum + 0.1, 0.16);
  H("vague", e.boum + 0.5, 0.34);
  H("tissu", e.boum + 0.7, 0.14);
  [0.9, 1.25, 1.55, 1.9, 2.2, 2.45].forEach((x, k) => H(k % 2 ? "bulle" : `goutte-${1 + (k % 3)}`, e.boum + x, 0.16));
  H("glisse", e.boum + 2.05, 0.24); H("choc", e.boum + 3.05, 0.32);
  H("goutte-2", e.boum + 3.3, 0.2);
  // ---------------------------------------------------------------- 7 Papi arrive en courant
  H("rideau", e.rideau - 0.1, 0.3);
  pas(PAPI_COURT(d)).filter((x) => x > e.rideau - 0.1).forEach((x, k) => H(`pas-eau-${1 + (k % 2)}`, x, 0.34));
  H("pas-eau-2", e.arret - 0.1, 0.36); H("glisse", e.arret - 0.08, 0.14, { duree: 0.5 });
  H("goutte-1", t(d, 7, 8) + 0.1, 0.16); H("goutte-3", t(d, 7, 11), 0.18); H("charniere", t(d, 7, 12), 0.1);
  // le silence : trois gouttes, rien d'autre
  H("goutte-2", silence + 0.12, 0.3, { duck: 0.7 }); H("goutte-1", t(d, 7, 17) + 0.32, 0.28, { duck: 0.7 }); H("goutte-3", cut(d, 8, 0) + 0.18, 0.18);
  // ---------------------------------------------------------------- 8 Le dernier bouton
  H("goutte-1", t(d, 8, 5) + 0.5, 0.18); H("coeur", t(d, 8, 11) + 0.35, 0.22);
  H("caresse", cut(d, 8, 12) + 0.15, 0.26); H("bouton", e.caresse + 0.28, 0.32, { duck: 0.55 });
  H("renifle", t(d, 8, 18) + 0.32, 0.18); H("goutte-2", t(d, 8, 20), 0.14); H("coeur", t(d, 8, 22) + 0.4, 0.24);
  // ---------------------------------------------------------------- 9 Zoé, puis l'éclat rouge
  H("renifle", cut(d, 9, 0) + 0.02, 0.14); H("goutte-3", t(d, 9, 4) + 0.3, 0.16);
  pas(ZOE_HONTE(d), 0.86).forEach((x, k) => H(`pas-eau-${1 + (k % 2)}`, x, 0.24));
  H("charniere", e.porteM, 0.2, { duree: 0.8 });
  H("lueur", e.rouge - 0.2, 0.32, { duck: 0.55 }); H("goutte-1", t(d, 9, 15), 0.14);
  // ---------------------------------------------------------------- 10 Le pull : le motif
  H("laine", cut(d, 10, 0) - 0.02, 0.26); H("goutte-2", cut(d, 10, 0) + 0.3, 0.18);
  H("tissu", e.deplie + 0.15, 0.24);
  H("motif", t(d, 10, 4) - 0.05, 0.4, { duck: 0.55 });
  H("laine", cut(d, 10, 6) + 0.6, 0.14); H("goutte-3", t(d, 10, 9), 0.14); H("renifle", t(d, 10, 13) + 0.35, 0.12);
  // ---------------------------------------------------------------- 11 « Il est immense ! », et l'ombre de mamie
  H("aiguilles", t(d, 11, 2) - 0.1, 0.18); H("tissu", t(d, 11, 4), 0.14); H("whoosh", e.immense - 0.12, 0.26);
  H("ombre", cut(d, 11, 14) - 0.05, 0.28); H("aiguilles", cut(d, 11, 14) + 0.05, 0.28); H("aiguilles", t(d, 11, 17) + 0.55, 0.18, { duree: 1.2 });
  // ---------------------------------------------------------------- 12 Il me va pile
  H("laine", cut(d, 12, 0) + 0.02, 0.26); H("goutte-1", t(d, 12, 2), 0.18); H("goutte-3", t(d, 12, 3) + 0.35, 0.16);
  H("tissu", cut(d, 12, 4) + 0.05, 0.2); H("laine", cut(d, 12, 4) + 0.3, 0.2); H("chaleur", t(d, 12, 6) - 0.05, 0.28); H("coeur", t(d, 12, 7) + 0.25, 0.26);
  // ---------------------------------------------------------------- 13 Plus de chaîne
  H("chaine-1", cut(d, 13, 0) + 0.05, 0.22); H("cle", t(d, 13, 3), 0.16);
  H("whoosh", t(d, 13, 7) - 0.65, 0.12); H("tissu", t(d, 13, 9), 0.12); H("bulle", t(d, 13, 11), 0.14);
  H("tabouret", cut(d, 13, 12) + 0.2, 0.12); H("tissu", t(d, 13, 16), 0.1); H("bulle", t(d, 13, 19), 0.14); H("tissu", t(d, 13, 22) - 0.05, 0.14);
  // ---------------------------------------------------------------- 14 Et toi ?
  H("laine", cut(d, 14, 0) + 0.05, 0.14); H("coeur", t(d, 14, 3) - 0.05, 0.22); H("bulle", t(d, 14, 6), 0.12);
  H("motif", t(d, 14, 10) - 0.35, 0.34, { duck: 0.45 }); H("goutte-2", t(d, 14, 10) + 0.55, 0.14);
  return valides(c.sons);
}
