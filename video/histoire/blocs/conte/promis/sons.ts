/**
 * « Règle n°21 » (promis) — bande son. Musique de MARQUE mélancolique (../marque), un seul appel, sous la voix, avec deux creux : autour de la rupture du
 * fil, puis de la porte refermée jusqu'à la porte rouverte. Bruitages synthétisés (video/public/sfx/promis/, src/audio/synth-promis.ts) calés sur les gestes
 * visibles : le fil qui file, fouette, serre, grince, lâche et rampe ; la glissade dans la neige ; les ciseaux qui glissent ; la file qui tombe ; la pelote.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N } from "./histoire";

/** Durées des bruitages (s), données par scripts/gen-sfx-promis.ts. */
const DUREES: Record<string, number> = {
  "carillon": 3.7, "ciseaux-geants": 1.7, "ciseaux": 0.65, "claque": 1.45, "coeur": 0.85, "course-neige": 1.37, "course": 1.4, "craque": 0.3, "dominos": 2.7, "drap": 1, "effort": 1.3, "entree": 8, "epingles": 2.4,
  "etreinte": 2.4, "fesses": 1.1, "feuilles": 1.1, "fil-file": 1.9, "fouet": 1.2, "gerbe": 1.4, "glisse-sol-court": 1.1, "glisse-sol": 2.4, "grince-court": 0.8, "grince": 1.8, "guirlandes": 3.8, "lame": 0.85, "loquet": 1.2,
  "manteau": 0.5, "montee": 2, "noue": 2.8, "nuit": 8, "oiseau": 1.2, "pas-neige": 1.95, "pelote-roule": 2, "pelote": 2.8, "porte-ferme": 1.6, "porte": 1.7, "pose": 0.9, "pouf": 1.05, "rafale": 1.8, "renifle": 1,
  "retombe": 1.65, "rompt": 4.8, "rue-hiver": 8, "salon": 8, "serre": 0.5, "sonnette": 2.3, "sursaut": 0.46, "tendu-2": 1.15, "tendu": 1.5, "toit": 2, "traineau": 2.7, "valise": 1.05, "vide": 3.8, "whoosh": 0.6,
};
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { rompt: 0.7, dominos: 0.5, montee: 0.28, traineau: 0.36, "fil-file": 0.3, "ciseaux-geants": 0.4, sonnette: 0.36, "porte-ferme": 0.42, guirlandes: 0.26, carillon: 0.26, vide: 0.24, pelote: 0.36, coeur: 0.34 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsPromis(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const D = DUREES[n] - 0.01, dur = Math.min(o.duree ?? D, D, fin - t0);
    if (dur < 0.06) return;
    c.hit(`sfx/promis/${n}.wav`, t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < D - 0.02 ? 0.08 : 0 });
  };
  // ---------------------------------------------------------------- Musique : elle s'efface pour la rupture, puis pour la porte
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.rupture - 0.5, e.rupture + 1.5], [e.ferme - 0.1, e.ouvre + 0.3]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles) ; tout se tait juste avant la rupture
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(`sfx/promis/${n}.wav`, gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("rue-hiver", 0.5, 0.4, fenetres([[0, q.promet, 0.24], [q.promet, q.chaussettes, 0.09], [q.chaussettes, q.salon, 0.24], [q.vieux, q.dort, 0.24], [q.coupe, q.attrape, 0.24], [q.abonne, fin, 0.22]], fin));
  boucle("salon", 0.5, 0.4, fenetres([[q.salon, q.vieux, 0.26]], fin));
  boucle("nuit", 0.5, 0.4, fenetres([[q.dort, q.coupe, 0.18], [q.attrape, e.rupture - 0.32, 0.28], [e.rupture + 1.1, q.rentre + 0.2, 0.3], [q.rentre + 0.2, e.ferme, 0.14], [e.ouvre, q.poignets, 0.13]], fin));
  boucle("entree", 0.5, 0.35, fenetres([[e.ferme, e.poignee - 0.05, 0.36], [q.pelote, q.abonne, 0.12]], fin));

  // ---------------------------------------------------------------- 1 Traînée
  H("claque", 0, 0.4, { duck: 0.3, duree: 0.8 });
  H("traineau", 0, 0.36, { duck: 0.35, duree: 2.05 });
  H("fil-file", 0.1, 0.24);
  H("gerbe", 0.55, 0.2);
  H("sursaut", q.embarquee - 0.02, 0.24);
  H("traineau", q.embarquee + 0.35, 0.25, { duck: 0.45, duree: 1.5 });
  H("grince-court", q.embarquee + 0.75, 0.18);
  H("whoosh", q.panneau - 0.12, 0.16);
  H("traineau", q.panneau, 0.32, { duree: 1.35 });
  H("fil-file", q.panneau + 0.05, 0.2, { duree: 1.1 });
  H("gerbe", q.panneau + 0.85, 0.24);
  // ---------------------------------------------------------------- 2 Le nœud, l'homme tiré
  H("fouet", e.fouet - 0.05, 0.4, { duck: 0.35 });
  H("serre", e.serre - 0.17, 0.4, { duck: 0.35 });
  H("tendu-2", e.serre + 0.05, 0.22);
  H("grince-court", q.tirent + 0.02, 0.2);
  H("tendu", e.decroche - 0.02, 0.36, { duck: 0.35 });
  H("traineau", e.decroche + 0.02, 0.32, { duck: 0.45, duree: 1.35 });
  H("pouf", e.arrive - 0.02, 0.26);
  H("coeur", e.arrive + 0.3, 0.18);
  // ---------------------------------------------------------------- 3 « Promis » : le fil entre, elle part ; la sonnette
  H("fil-file", e.entre - 0.05, 0.26, { duree: 0.5 });
  H("claque", e.prend - 0.14, 0.38, { duck: 0.35, duree: 0.6 });
  H("tendu", e.sec - 0.02, 0.32, { duree: 0.6 });
  H("fesses", e.fesses - 0.01, 0.42, { duck: 0.3 });
  H("traineau", q.chaussettes - 0.02, 0.34, { duck: 0.45, duree: 1.35 });
  H("gerbe", q.chaussettes + 0.4, 0.2);
  H("whoosh", q.sonne - 0.05, 0.2);
  H("sonnette", e.ding - 0.03, 0.36, { duck: 0.3 });
  H("porte", e.ding + 0.14, 0.24, { duree: 0.9 });
  H("toit", e.ding + 0.02, 0.24, { duree: 0.9 });
  // ---------------------------------------------------------------- 4 Le salon du coiffeur
  H("epingles", q.salon + 0.05, 0.3, { duck: 0.4 });
  H("ciseaux", q.salon + 0.75, 0.2);
  H("grince", q.salon + 1.5, 0.18);
  H("ciseaux", q.salon + 2.55, 0.26);
  H("ciseaux", q.salon + 2.95, 0.22);
  H("epingles", q.mardi - 0.05, 0.2);
  H("whoosh", e.clac - 0.42, 0.18);
  H("claque", e.clac - 0.13, 0.42, { duck: 0.3 });
  H("epingles", e.clac + 0.12, 0.26);
  // ---------------------------------------------------------------- 5 Le vieux fil, la promesse de papa, les saisons
  H("tendu", q.vieux + 0.12, 0.26);
  H("grince-court", q.vieux + 1.1, 0.12);
  H("valise", q.depart + 0.1, 0.3);
  H("manteau", q.depart + 0.55, 0.2);
  H("noue", e.noue - 0.44, 0.26, { duck: 0.4 });
  const qs = (q.dort - q.saisons) / 4;
  H("whoosh", q.saisons - 0.1, 0.16); H("craque", q.saisons + 0.15, 0.2);
  H("whoosh", q.saisons + qs - 0.12, 0.14); H("oiseau", q.saisons + qs + 0.05, 0.2); H("drap", q.saisons + qs + 0.1, 0.16, { duree: 0.55 });
  H("whoosh", q.saisons + 2 * qs - 0.12, 0.14); H("feuilles", q.saisons + 2 * qs + 0.02, 0.24, { duree: 0.7 });
  H("whoosh", q.saisons + 3 * qs - 0.12, 0.14); H("rafale", q.saisons + 3 * qs - 0.05, 0.2, { duree: 0.8 });
  H("manteau", q.dort + 0.25, 0.18);
  H("tendu-2", q.dort + 0.85, 0.14);
  // ---------------------------------------------------------------- 6 Les ciseaux géants
  e.ciseaux.forEach((x, i) => H("ciseaux-geants", x - 0.28, [0.34, 0.36, 0.4][i], { duck: 0.35, duree: i < 2 ? 0.75 : 1.4 }));
  H("coeur", q.non + 0.25, 0.26);
  H("grince", q.non + 1.0, 0.16);
  H("coeur", q.non + 1.75, 0.26);
  // ---------------------------------------------------------------- 7 Le 24 au soir : elle tire
  H("tendu", q.attrape + 0.35, 0.2);
  H("serre", e.saisit - 0.17, 0.36);
  H("tendu-2", e.saisit + 0.05, 0.22);
  H("course-neige", q.renfort + 0.05, 0.26);
  H("effort", e.tire - 0.04, 0.34, { duck: 0.45 });
  H("grince", e.tire + 0.2, 0.22);
  H("effort", e.coif - 0.05, 0.32);
  H("tendu-2", e.coif + 0.02, 0.22);
  H("effort", e.vois - 0.05, 0.32);
  // ---------------------------------------------------------------- 8 Toute la ville ; 0,2 s de silence ; plus rien
  H("effort", q.ville + 0.02, 0.4, { duck: 0.45 });
  H("guirlandes", q.ville + 0.12, 0.26, { duck: 0.4, duree: 2.4 });
  H("toit", q.ville + 0.5, 0.26);
  H("effort", q.ville + 0.95, 0.36);
  H("montee", e.rupture - 2.2, 0.28, { duck: 0.4 });
  H("rompt", e.rupture - 0.005, 0.64, { duck: 0.2 });
  H("whoosh", e.rupture + 0.1, 0.26);
  H("dominos", e.rupture + 0.42, 0.4, { duck: 0.35 });
  H("gerbe", e.rupture + 0.75, 0.24);
  H("retombe", q.mou - 0.05, 0.32);
  H("vide", q.mou + 0.35, 0.24, { duck: 0.35 });
  H("craque", e.leve + 0.05, 0.12);
  H("glisse-sol-court", e.leve + 0.12, 0.22);
  H("pas-neige", q.fini + 0.02, 0.2, { duree: 0.7 });
  H("manteau", e.main, 0.22);
  H("coeur", e.main + 0.75, 0.26);
  // ---------------------------------------------------------------- 9 La porte refermée ; le fil bouge
  H("pas-neige", q.rentre - 0.1, 0.14, { duree: 0.75 });
  H("glisse-sol-court", q.rentre + 0.35, 0.22);
  H("porte-ferme", e.ferme - 0.3, 0.42, { duck: 0.35 });
  H("manteau", e.glisseMur, 0.24);
  H("renifle", q.bouge + 0.12, 0.18);
  H("lame", e.tic - 0.01, 0.34, { duck: 0.35 });
  H("lame", e.tic + 0.42, 0.24);
  H("glisse-sol", e.part + 0.02, 0.42, { duck: 0.35 });
  H("grince-court", e.part + 1.1, 0.12);
  H("pas-neige", e.ombre - 0.35, 0.24, { duree: 0.75 });
  H("coeur", q.retient + 0.02, 0.32);
  H("loquet", e.poignee - 0.02, 0.36, { duck: 0.35 });
  H("porte", e.ouvre - 0.02, 0.3);
  H("rafale", e.ouvre + 0.08, 0.26);
  // ---------------------------------------------------------------- 10-11 L'énorme pelote, le câlin
  H("pelote", q.pelote - 0.05, 0.36, { duck: 0.4 });
  H("craque", q.pelote + 0.42, 0.18);
  H("renifle", q.perdu + 0.2, 0.14);
  H("coeur", q.perdu + 1.2, 0.2);
  H("course", e.court + 0.2, 0.3, { duree: 0.85 });
  H("pelote-roule", e.lache + 0.24, 0.34);
  H("etreinte", e.contact - 0.02, 0.42, { duck: 0.35 });
  H("renifle", e.contact + 1.35, 0.18);
  H("noue", q.poignets + 0.02, 0.26, { duck: 0.45 });
  H("tendu-2", q.poignets + 0.95, 0.12);
  // ---------------------------------------------------------------- 12 La suite
  H("whoosh", q.abonne - 0.12, 0.16);
  H("pose", q.abonne + 0.42, 0.22);
  H("pas-neige", q.abonne + 0.5, 0.12);
  H("fil-file", e.fil22 - 0.1, 0.16, { duree: 0.7 });
  H("carillon", q.question - 0.05, 0.22, { duree: 1.9 });
  H("tendu", e.encore - 0.02, 0.24);
  H("fil-file", fin - 1.25, 0.16, { duree: 1.2 });
  return valides(c.sons);
}
