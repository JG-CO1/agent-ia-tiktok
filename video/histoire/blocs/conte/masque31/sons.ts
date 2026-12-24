/**
 * « Règle n°31 » (masque31) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, deux creux : le reflet doré (presque rien), et
 * « sa voix, dedans ». Bruitages synthétisés (video/public/sfx/masque31/, src/audio/synth-masque31.ts), aucun mot : tous calés sur les gestes de histoire.ts.
 * Les pensées sont des souffles et du papier ; le rire de façade de Jade est sec et mécanique (moque), le vrai n'arrive qu'une fois, au banc (vrai).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, t, type Donnees } from "./histoire";

const O = (n: string) => `sfx/masque31/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { or: 0.42, clac: 0.44, fonce: 0.4, plonge: 0.36, "casiers-1": 0.36, "casiers-2": 0.32, coeur: 0.3, tetes: 0.34, moque: 0.2, copines: 0.16, vrai: 0.34, rirelina: 0.24, montee: 0.24, papiers: 0.28, tourbillon: 0.3, "chuchote-1": 0.2, "chuchote-2": 0.2, "chuchote-3": 0.2, tourne: 0.34, panneau: 0.34, "motif-court": 0.26, etoile: 0.2, case: 0.32, confettis: 0.3, ouvre: 0.3, ferme: 0.34, boum: 0.34, verre: 0.28, fane: 0.28 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsMasque31(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const pas = (x: number, k: number, dt: number, vol: number) => { for (let i = 0; i < k; i++) H(`pas-${1 + (i % 3)}`, x + i * dt, vol); };
  /** Les casiers battent exactement quand ils gonflent à l'image (battement(T) de histoire.ts : un coup toutes les 0,8 s). */
  const bat = (a: number, b: number, v0: number, v1: number) => { let i = 0; for (let x = Math.ceil(a / 0.8) * 0.8; x < b; x += 0.8, i++) H(i % 2 ? "casiers-2" : "casiers-1", x, v0 + (v1 - v0) * ((x - a) / (b - a))); };

  // ---------------------------------------------------------------- Musique : un creux quand la voix de Jade commence, un vrai silence avant et pendant le reflet
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q("dedans") - 0.1, q("ilsvont") + 0.4], [q("yeux") + 0.5, e.moi + 0.5]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("dedans", 0.5, 0.45, fenetres([[0, q("dehors"), 0.42], [q("dehors"), q("entend"), 0.16], [q("entend"), q("regle"), 0.46], [q("voix"), q("dedans"), 0.22], [q("dedans"), q("peur1"), 0.5], [q("peur2"), q("journee"), 0.34], [q("yeux"), e.or - 0.25, 0.4]], fin));
  boucle("rue", 0.5, 0.45, fenetres([[q("regle"), q("celuila"), 0.42], [q("abonne"), q("question"), 0.4]], fin));
  boucle("cour", 0.5, 0.45, fenetres([[q("celuila"), q("vestiaire"), 0.4], [q("ilsvont"), q("nulle"), 0.16], [q("peur1"), q("jours"), 0.34], [q("repeter"), q("dit"), 0.36]], fin));
  boucle("vestiaire", 0.5, 0.45, fenetres([[0, q("regle"), 0.22], [q("vestiaire"), q("ilsvont"), 0.4], [q("passe"), q("yeux") + 0.4, 0.36], [q("enleve"), q("repeter"), 0.38], [q("dit"), q("quoi"), 0.38], [q("question"), fin, 0.36]], fin));
  boucle("soir", 0.5, 0.45, fenetres([[q("jours"), q("passe"), 0.4], [q("quoi"), q("abonne"), 0.42]], fin));
  boucle("lueur", 0.5, 0.45, fenetres([[e.or + 0.7, e.baisse + 0.2, 0.34], [e.tend, q("quoi"), 0.2], [e.ri + 0.5, q("abonne"), 0.26], [e.allume, fin, 0.28]], fin));

  // ---------------------------------------------------------------- 1 Le masque fonce sur nous ; on est dedans
  H("fonce", 0, 0.4, { duck: 0.42 }); H("chuchote-1", 0.02, 0.2); H("clac", e.entre - 0.03, 0.44, { duck: 0.42 }); H("papiers", e.entre + 0.05, 0.26); H("whoosh", q("dehors") - 0.12, 0.18); H("porcelaine-1", q("dehors") + 0.06, 0.2); H("papier-1", q("dehors") + 0.3, 0.2); H("tissu", q("dehors") + 0.12, 0.12);
  H("plonge", q("entend") - 0.12, 0.26); H("tetes", e.tourne0 - 0.14, 0.34); H("chuchote-2", e.tourne0 + 0.15, 0.2); H("papier-2", e.tourne0 + 0.4, 0.18); H("chuchote-3", e.tourne0 + 0.95, 0.18); H("coeur", e.tourne0 + 0.7, 0.2);
  // ---------------------------------------------------------------- 2 La règle n°31
  H("whoosh", q("regle") - 0.14, 0.16); H("panneau", t(d, 1, 3) - 0.05, 0.34); H("tissu", t(d, 1, 2) - 0.2, 0.12); H("etoile", t(d, 1, 6), 0.14);
  H("porcelaine-1", e.ajuste + 0.12, 0.26); H("porcelaine-2", e.ajuste + 0.2, 0.22); H("porcelaine-1", e.ajuste + 0.3, 0.16); H("tissu", e.ajuste - 0.15, 0.14);
  H("tissu", e.prend, 0.16); H("porcelaine-2", e.prend + 0.26, 0.2); H("whoosh", e.non - 0.12, 0.2); H("ferme", e.non + 0.02, 0.24); H("tissu", e.non + 0.35, 0.1);
  // ---------------------------------------------------------------- 3 Jade
  pas(q("celuila") + 0.05, 6, 0.36, 0.2); H("tissu", t(d, 2, 6) - 0.05, 0.12); H("tetes", e.ecarte - 0.1, 0.24); pas(e.ecarte + 0.05, 3, 0.16, 0.14); H("etoile", t(d, 2, 8), 0.16);
  H("whoosh", e.vise - 0.15, 0.18); H("moque", e.vise + 0.1, 0.2); H("copines", e.vise + 0.52, 0.14); H("whoosh", e.vise2 - 0.1, 0.18); H("moque", e.vise2 + 0.12, 0.2);
  H("rirelina", q("rire") + 0.02, 0.24); H("moque", e.imite + 0.3, 0.2); H("croque", e.croque, 0.3); H("whoosh", q("sandwich") + 0.05, 0.12); H("banc", q("chauss") + 0.12, 0.2); H("tissu", e.regarde - 0.08, 0.14); H("soupir", e.regarde + 0.45, 0.12);
  H("whoosh", e.pointe - 0.22, 0.22); H("banc", e.pointe + 0.1, 0.14); H("tissu", q("humains") + 0.1, 0.1); H("moque", e.retard - 0.2, 0.2); H("copines", e.retard + 0.2, 0.16); H("rirelina", e.retard + 0.45, 0.12, { duree: 0.6 });
  // ---------------------------------------------------------------- 4 Au vestiaire : le masque dépasse
  H("ouvre", q("vestiaire") - 0.1, 0.24); pas(q("vestiaire") + 0.1, 4, 0.27, 0.22); H("inspire", e.voit, 0.18); H("etoile", e.voit + 0.15, 0.16); H("ouvre", e.sort - 0.1, 0.28); H("porcelaine-1", e.sort + 0.32, 0.26);
  H("porcelaine-2", q("minute") + 0.08, 0.26); H("tissu", t(d, 3, 14) - 0.1, 0.12); H("inspire", q("lareine") - 0.05, 0.16); H("clac", e.met + 0.38, 0.4); H("tissu", e.reine, 0.16); H("etoile", e.reine + 0.12, 0.18); H("motif-court", e.reine + 0.2, 0.16, { duree: 0.9 });
  // ---------------------------------------------------------------- 5 Le ventre : les casiers battent comme un cœur
  H("gargouille", e.plie - 0.08, 0.32); H("tissu", e.plie, 0.2); H("boum", e.plie + 0.02, 0.28); bat(q("ventre") + 0.2, q("controle"), 0.16, 0.28); H("banc", e.assise + 0.02, 0.2); bat(q("controle"), q("arrete"), 0.24, 0.26); H("tremble", q("controle") + 0.35, 0.16);
  bat(q("arrete"), q("voix"), 0.28, 0.36); H("gargouille", e.encore - 0.05, 0.28);
  // ---------------------------------------------------------------- 6 Sa voix, dedans
  H("chuchote-2", e.ecoute - 0.05, 0.2); H("papier-3", e.ecoute + 0.2, 0.2); H("papiers", t(d, 5, 5) - 0.1, 0.24); H("tissu", e.ecoute, 0.14); H("plonge", e.plonge - 0.05, 0.36, { duck: 0.44 });
  H("tetes", e.bloc - 0.14, 0.34, { duck: 0.45 }); H("coeur", e.bloc + 0.25, 0.28); H("coeur", e.bloc + 0.95, 0.24); H("papiers", e.tombe - 0.15, 0.28); H("papier-1", e.tombe + 0.35, 0.2); H("soupir", e.tombe + 0.3, 0.12); H("boum", e.tombe + 0.12, 0.2);
  H("tissu", e.penche, 0.18); H("chuchote-1", e.penche + 0.15, 0.2); H("coeur", e.penche + 0.4, 0.28); H("tourbillon", e.tourbillon - 0.05, 0.3); H("chuchote-3", e.tourbillon + 0.35, 0.2); H("coeur", e.tourbillon + 0.2, 0.28); H("coeur", e.tourbillon + 0.75, 0.3);
  // ---------------------------------------------------------------- 7 La même moquerie, vue de l'intérieur
  H("whoosh", q("peur1") + 0.06, 0.18); H("moque", q("peur1") + 0.55, 0.12); H("tremble", q("peur2") + 0.04, 0.24); H("coeur", q("peur2") + 0.15, 0.28); H("coeur", q("peur2") + 0.8, 0.26); H("papier-2", q("peur2") + 0.5, 0.16);
  pas(q("journee") + 0.04, 4, 0.27, 0.2); H("papiers", q("journee") + 0.1, 0.2); H("tremble", q("jours") + 0.15, 0.18); H("soupir", q("jours") + 0.7, 0.16);
  // ---------------------------------------------------------------- 8 Le miroir : une montée, un silence, l'or
  pas(q("passe") + 0.08, 5, 0.33, 0.22); H("chuchote-3", q("passe") + 0.6, 0.12); H("inspire", q("yeux") + 0.1, 0.18); H("montee", e.or - 1.32, 0.22, { duree: 1.05 }); H("or", e.or, 0.42, { duck: 0.55 }); H("etoile", e.moi + 0.1, 0.16);
  H("rirelina", q("elle") + 0.2, 0.2); H("rirelina", e.rit + 0.5, 0.16); H("inspire", q("aimerais") + 0.1, 0.12); H("tissu", e.touche - 0.15, 0.12); H("verre", e.touche + 0.28, 0.28); H("coeur", e.touche + 0.9, 0.2);
  // ---------------------------------------------------------------- 9 Sans masque
  H("porcelaine-1", e.baisse - 0.02, 0.24); H("leve", e.baisse, 0.26); H("fane", e.baisse + 0.1, 0.26); H("pas-2", e.apparait - 0.05, 0.2); H("pas-1", e.apparait + 0.3, 0.18); H("coeur", e.apparait + 0.35, 0.26); H("tissu", q("sans") + 0.02, 0.14); H("soupir", t(d, 8, 9) + 0.2, 0.14); H("motif-court", t(d, 8, 12) - 0.05, 0.14);
  // ---------------------------------------------------------------- 10 J'aurais pu tout répéter ; j'ai dit : la moitié ?
  H("banc", q("repeter") + 0.08, 0.2); H("whoosh", e.crie - 0.25, 0.18); H("papiers", e.crie, 0.28); H("chuchote-2", e.crie + 0.2, 0.2); H("tourbillon", e.crie + 0.7, 0.24); H("tetes", t(d, 9, 5) - 0.1, 0.24);
  H("porcelaine-2", e.rend + 0.3, 0.26); H("tissu", e.rend, 0.14); H("coupe", e.coupe - 0.02, 0.3); H("papier-1", e.coupe + 0.3, 0.12); H("tissu", e.tend, 0.14); H("tissu", e.sprend + 0.25, 0.14); H("etoile", e.sprend + 0.42, 0.16);
  // ---------------------------------------------------------------- 11 Thon-banane, et LE rire
  H("banc", q("quoi") + 0.02, 0.18); H("croque", e.mord + 0.05, 0.34); H("etoile", t(d, 10, 5) + 0.2, 0.12); H("croque", e.grimace + 0.05, 0.16); H("soupir", e.grimace + 0.15, 0.14); H("tissu", q("ri") + 0.05, 0.12);
  H("vrai", e.ri, 0.34, { duck: 0.55 }); H("banc", e.ri + 0.3, 0.14); H("banc", e.ri + 0.55, 0.12); H("rirelina", e.ri + 0.75, 0.18); H("etoile", e.ri + 0.2, 0.14);
  // ---------------------------------------------------------------- 12 La ville. Règle n°32. Le masque de qui ?
  H("confettis", q("abonne") + 0.23, 0.3); H("rirelina", q("abonne") + 0.9, 0.18); H("tissu", t(d, 11, 2) - 0.2, 0.12); H("pas-1", t(d, 11, 5) + 0.22, 0.2); H("tissu", e.pan - 0.25, 0.12); H("tourne", e.pan - 0.02, 0.34); H("panneau", e.pan + 0.74, 0.18);
  H("porcelaine-1", q("question") + 0.12, 0.2); H("porcelaine-2", q("question") + 0.27, 0.18); H("porcelaine-1", q("question") + 0.45, 0.14); H("chuchote-3", q("question") + 0.5, 0.12); H("tissu", e.allume - 0.3, 0.12); H("ouvre", e.allume - 0.34, 0.22, { duree: 0.5 }); H("case", e.allume, 0.32); H("porcelaine-2", e.penchent + 0.1, 0.22); H("tetes", e.penchent - 0.05, 0.16); H("motif-court", e.penchent + 0.4, 0.24, { duck: 0.45 });
  return valides(c.sons);
}
