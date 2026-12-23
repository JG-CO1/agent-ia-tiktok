/**
 * « La mer a sonné » (maree) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, creux avant la révélation : elle se tait de
 * « et là, j'te jure » jusqu'au moment où la mer s'ouvre. Bruitages synthétisés (video/public/sfx/maree/, src/audio/synth-maree.ts), aucun mot :
 * tous calés sur les gestes de histoire.ts. La mer a une « voix » faite d'eau : clapots, gelée, bulles.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, t, type Donnees } from "./histoire";

const O = (n: string) => `sfx/maree/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { "sonnette": 0.46, "sonnette-2": 0.36, "fend": 0.5, "boum": 0.44, "enfle": 0.34, "montee": 0.26, "vague": 0.36, "vague-2": 0.32, "cascade": 0.32, "motif": 0.32, "frisson": 0.26, "coeur": 0.3, "mouette": 0.18, "mouette-2": 0.16, "galet": 0.34, "coquillage": 0.34, "basket": 0.16, "goutte-1": 0.36, "goutte-2": 0.36, "goutte-3": 0.36 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsMaree(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  /** Elle bouge : un clapot, parfois de la gelée. */
  const clap = (x: number, vol: number, k = 0) => H(`clapot-${1 + (k % 3)}`, x, vol);

  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q("jure") - 0.1, e.fend + 0.15]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("rue", 0.5, 0.45, fenetres([[0, q("regle"), 0.3], [q("remonte"), q("baskets"), 0.32], [q("pris"), q("mamie"), 0.26], [q("rends"), q("jetee"), 0.32], [q("entrer"), fin, 0.32]], fin));
  boucle("mer", 0.5, 0.45, fenetres([[0, q("regle"), 0.12], [q("regle"), q("remonte"), 0.5], [q("remonte"), q("baskets"), 0.24], [q("rends"), q("jetee"), 0.14], [q("jetee"), q("jure"), 0.46], [q("jure"), e.souffle, 0.26], [q("entrer"), fin, 0.16]], fin));
  boucle("salon", 0.5, 0.45, fenetres([[q("baskets"), q("boulangere"), 0.42]], fin));
  boucle("boulangerie", 0.5, 0.45, fenetres([[q("boulangere"), q("pris"), 0.42]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[q("mamie"), q("rends"), 0.3]], fin));
  boucle("large", 0.5, 0.45, fenetres([[e.fend + 0.4, q("entrer"), 0.5]], fin));

  // ---------------------------------------------------------------- 1 La mer a sonné
  H("sonnette", 0, 0.46, { duck: 0.4 }); H("vague-2", 0.02, 0.3); H("sursaut", 0.12, 0.2); H("tremble", 0.42, 0.24); H("goutte-2", 0.74, 0.22);
  H("whoosh", q("doigt") - 0.12, 0.16); H("sonnette-2", e.ding2, 0.36, { duck: 0.42 }); clap(e.ding2 + 0.28, 0.24, 1);
  clap(q("voulait") + 0.06, 0.24, 2); H("tissu", q("voulait") + 0.3, 0.18); H("tremble", q("voulait") + 0.72, 0.2); H("tissu", q("voulait") + 1.0, 0.14); clap(q("voulait") + 1.35, 0.2);
  // ---------------------------------------------------------------- 2 La règle n°25
  H("mouette", q("regle") + 0.05, 0.16); H("tape", e.montre + 0.1, 0.3); H("etoile", t(d, 1, 3) + 0.04, 0.14); H("ressac", q("regle") + 1.0, 0.18);
  H("caillou", e.ramasse + 0.32, 0.24); clap(e.tape - 0.12, 0.26); H("goutte-1", e.tape + 0.06, 0.24); H("sursaut", e.tape + 0.24, 0.18); H("caillou", e.repose + 0.3, 0.28); H("tremble", e.merci, 0.22); H("mouette-2", q("caillou") + 1.6, 0.12);
  H("vague", q("remonte") - 0.05, 0.34, { duck: 0.42 }); clap(q("remonte") + 0.98, 0.3, 1); H("goutte-3", q("remonte") + 1.3, 0.24); H("blup", q("remonte") + 1.34, 0.16);
  H("tremble", q("chez") + 0.05, 0.24); H("frisson", q("chez") + 0.1, 0.18, { duree: 0.9 }); H("goutte-1", e.chezToi + 0.18, 0.3);
  // ---------------------------------------------------------------- 3 Le voisin, les baskets
  H("whoosh", q("baskets") - 0.12, 0.14); clap(q("baskets") + 0.15, 0.24, 2); H("basket", q("baskets") + 0.9, 0.14); H("sable", e.vide - 0.1, 0.36); H("seau", e.vide + 0.1, 0.24); H("blup", e.vide + 1.05, 0.16);
  H("sursaut", e.crie - 0.02, 0.18); H("tremble", e.crie + 0.08, 0.26); H("seau", e.crie + 0.32, 0.18); H("goutte-2", e.crie2 - 0.18, 0.28); clap(e.crie2 + 0.6, 0.18);
  // ---------------------------------------------------------------- 4 La boulangère, la queue
  H("sonnette-2", q("boulangere") - 0.02, 0.14); H("tissu", q("boulangere") + 0.2, 0.12); H("galet", e.galet + 0.15, 0.34); H("soupir", e.galet + 0.55, 0.16);
  H("whoosh", q("queue") - 0.12, 0.12); clap(q("queue") + 0.12, 0.2, 1); H("ticket", e.ticket - 0.05, 0.32); H("goutte-3", e.ticket + 0.55, 0.2);
  H("blup", e.poisson, 0.34); H("bulles", e.poisson + 0.32, 0.22); H("motif-court", t(d, 3, 17) + 0.02, 0.18, { duree: 1.2 });
  // ---------------------------------------------------------------- 5 Moi, le coquillage. Mamie.
  H("goutte-1", q("pris") + 0.2, 0.18); H("tissu", e.ouvre - 0.1, 0.2); H("coquillage", e.ouvre + 0.2, 0.18, { duree: 1.6 }); H("etoile", t(d, 4, 4) + 0.08, 0.14); clap(e.ouvre + 0.42, 0.22, 2);
  H("combine", q("mamie") + 0.02, 0.24); H("motif-court", t(d, 4, 11) - 0.05, 0.2); H("tissu", e.combine + 0.2, 0.12); H("combine", e.baisse + 0.02, 0.2); H("soupir", e.baisse + 0.25, 0.18);
  H("tissu", e.porte - 0.1, 0.14); H("coquillage", e.porte + 0.12, 0.36, { duck: 0.4 }); H("coeur", e.ecoute - 0.25, 0.2); H("coeur", e.ecoute + 0.65, 0.2);
  // ---------------------------------------------------------------- 6 Tiens. Pardon. Elle part pas
  H("flic-1", q("rends") + 0.08, 0.2); H("tissu", e.sort, 0.16); clap(e.tiens + 0.3, 0.22, 1); H("avale", e.prend + 0.1, 0.34); H("bulles", e.prend + 0.7, 0.22); H("motif-court", e.prend + 0.28, 0.14, { duree: 1.3 });
  clap(q("part") + 0.12, 0.18); H("tissu", e.salut + 0.05, 0.14); H("tremble", e.pas + 0.15, 0.24); H("blup", e.pas + 0.45, 0.18);
  e.plocs.forEach((x, k) => H(`goutte-${1 + (k % 3)}`, x, 0.36, { duck: 0.3 })); H("blup", q("goutte") + 0.62, 0.2); H("mouette-2", q("goutte") + 0.9, 0.08);
  // ---------------------------------------------------------------- 7 La bouteille, la lettre
  H("bulles", e.monte, 0.34); H("ruisselle", e.tend - 0.1, 0.22); H("verre", e.saisit + 0.04, 0.34); H("bouchon", t(d, 6, 5) - 0.02, 0.3); H("lettre", e.lettre - 0.1, 0.3);
  H("lettre", q("ecriture") + 0.02, 0.2); H("frisson", q("ecriture") + 0.05, 0.24, { duree: 1.8 }); H("coeur", q("ecriture") + 0.5, 0.26); H("inspire", q("sixans") + 0.1, 0.2); H("lettre", e.leve, 0.14); H("coeur", e.leve + 0.2, 0.24);
  // ---------------------------------------------------------------- 8 La jetée, six ans
  H("ressac", q("jetee") - 0.1, 0.24); H("lance", e.jette - 0.05, 0.3); H("plouf", e.jette + 1.14, 0.36); H("mouette", q("jetee") + 0.7, 0.12); H("goutte-2", e.jette + 1.7, 0.14);
  H("vague-2", q("pousser") - 0.05, 0.16); H("tissu", e.pousse, 0.2); H("motif-court", e.plait - 0.05, 0.22, { duck: 0.42 });
  // ---------------------------------------------------------------- 9 Elle s'est poussée : souffle, silence, le rideau d'eau
  H("coeur", q("jure") + 0.12, 0.28); clap(q("jure") + 0.3, 0.2, 2); H("enfle", e.ouvreMer - 0.98, 0.34, { duck: 0.45 }); H("montee", e.ouvreMer - 1.12, 0.22);
  H("inspire", e.ouvreMer + 0.02, 0.16); H("fend", e.fend - 0.01, 0.5, { duck: 0.5 }); H("boum", e.fend, 0.44, { duck: 0.5 }); H("rideau-eau", e.fend + 0.12, 0.34); H("cascade", e.fend + 0.55, 0.26); H("mouette-2", e.fend + 0.9, 0.12);
  // ---------------------------------------------------------------- 10 Derrière, ma mamie
  H("rideau-eau", q("derriere") - 0.06, 0.22); H("frisson", q("derriere") + 0.25, 0.22, { duree: 1.8 }); H("etoile", e.vue - 0.02, 0.2); H("coeur", e.vue + 0.3, 0.26);
  H("vague", q("fauteuil") - 0.05, 0.3); H("fauteuil", q("fauteuil") + 0.18, 0.3); H("motif", t(d, 9, 4) + 0.02, 0.22, { duck: 0.42 }); H("crabe", t(d, 9, 10) - 0.05, 0.3); H("crabe", t(d, 9, 10) + 0.62, 0.18); H("eclabousse", q("fauteuil") + 1.35, 0.22);
  // ---------------------------------------------------------------- 11 On m'fait pas entrer ?
  H("flic-1", q("entrer") + 0.02, 0.3); H("ruisselle", q("entrer") + 0.12, 0.24); H("valise", e.eh - 0.12, 0.26); H("sursaut", q("entrer") + 0.3, 0.16); H("flic-2", e.entre - 0.1, 0.2); clap(e.entre + 0.4, 0.18); H("crabe", e.entre + 0.7, 0.14);
  H("tissu", e.mesure, 0.16); H("blup", e.mesure + 0.5, 0.14); H("goutte-3", q("petite") + 1.4, 0.18);
  H("flic-2", q("serre") + 0.02, 0.2); H("etreinte", e.serre + 0.02, 0.4, { duck: 0.42 }); H("tremble", e.souleve + 0.1, 0.2); H("eclabousse", e.larme - 0.15, 0.32); H("cascade", e.larme, 0.32); H("coeur", e.serre + 0.35, 0.24);
  // ---------------------------------------------------------------- 12 T'es d'la ville. Demain. Et toi ?
  H("vague-2", q("abonne") - 0.05, 0.2); H("tissu", e.salue, 0.16); H("goutte-1", e.salue + 0.4, 0.2); H("blup", e.salue + 0.95, 0.16); H("mouette-2", q("abonne") + 1.1, 0.1);
  clap(e.voile - 0.3, 0.18, 1); H("voile", e.voile, 0.32); H("etoile", t(d, 11, 7) + 0.06, 0.16); H("caillou", e.voile + 0.5, 0.12);
  H("boite", e.gateau, 0.28); clap(e.prendG - 0.3, 0.2, 2); H("avale", e.prendG + 0.1, 0.28); H("croque", e.croque, 0.34); H("bulles", e.croque + 0.75, 0.2); H("motif-court", t(d, 11, 18) + 0.3, 0.24, { duck: 0.42 }); H("goutte-2", fin - 0.95, 0.24);
  return valides(c.sons);
}
