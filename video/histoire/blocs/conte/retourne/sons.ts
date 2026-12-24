/**
 * « Règle n°29 » (retourne) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, deux creux : « c'est moi qui l'avais » (presque
 * rien), puis l'étreinte, juste avant l'onde. Bruitages synthétisés (video/public/sfx/retourne/, src/audio/synth-retourne.ts), aucun mot : tous calés sur les
 * gestes de histoire.ts. Le rire des deux Zoé a UNE signature (grelot) : la petite l'a, la grande ne l'a plus, puis il revient avec les couleurs.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, t, type Donnees } from "./histoire";

const O = (n: string) => `sfx/retourne/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { onde: 0.5, etages: 0.4, boum: 0.4, montee: 0.26, grelot: 0.3, "grelot-2": 0.24, coussin: 0.42, "coussin-2": 0.4, crepe: 0.42, portail: 0.36, roulettes: 0.3, "roulettes-2": 0.28, sonne: 0.24, carillon: 0.24, chanson: 0.28, "chanson-grise": 0.24, "motif-court": 0.26, sifflet: 0.16, etoile: 0.2, livre: 0.38, calin: 0.44, fausse: 0.26, coeur: 0.3, confettis: 0.3, freine: 0.2 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsRetourne(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const pas = (n: string, x: number, k: number, dt: number, vol: number) => { for (let i = 0; i < k; i++) H(`${n}-${1 + (i % (n === "pas" ? 3 : 2))}`, x + i * dt, vol); };

  // ---------------------------------------------------------------- Musique : elle se tait pour « c'est moi qui l'avais », et dans l'étreinte
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q("moi") + 0.9, q("la") - 0.1], [e.choc - 0.05, e.onde + 0.05]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("jardin", 0.5, 0.45, fenetres([[0, q("regle"), 0.4], [q("partait"), q("oreillers"), 0.4], [q("cabane"), q("crepes"), 0.4], [q("question"), fin, 0.36]], fin));
  boucle("rue", 0.5, 0.45, fenetres([[q("regle"), q("partait"), 0.42], [q("abonne"), q("question"), 0.4]], fin));
  boucle("maison", 0.5, 0.45, fenetres([[q("oreillers"), q("cabane"), 0.3], [q("crepes"), q("dodo"), 0.3], [q("soir"), q("grande"), 0.36], [q("jsais"), q("envie"), 0.36], [q("moi"), q("train"), 0.3]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[q("dodo"), q("soir"), 0.4]], fin));
  boucle("vide", 0.5, 0.45, fenetres([[q("grande"), q("jsais"), 0.46], [q("envie"), q("moi"), 0.46], [q("porte"), e.onde, 0.4]], fin));
  boucle("train", 0.5, 0.45, fenetres([[q("train"), q("porte"), 0.46]], fin));
  boucle("quai", 0.5, 0.45, fenetres([[q("partir"), q("abonne"), 0.42]], fin));
  boucle("lueur", 0.5, 0.45, fenetres([[e.detache, q("oreillers"), 0.24], [e.onde + 0.4, q("partir"), 0.34], [e.regardeB, fin, 0.26]], fin));

  // ---------------------------------------------------------------- 1 Partie ce matin. Encore là. Six ans
  H("roulettes", 0, 0.3, { duree: 1.2 }); H("grelot", 0.08, 0.22); H("whoosh", 0.02, 0.16); H("pas-1", 0.1, 0.14); H("pas-2", 0.58, 0.14); H("whoosh", q("partie") - 0.14, 0.16); H("roulettes-2", q("partie"), 0.26, { duree: 0.85 }); H("soupir", e.fane - 0.05, 0.16);
  H("whoosh", q("encore") - 0.12, 0.14); H("grelot", e.boing, 0.28); for (const k of [0, 0.44, 0.88]) H(`petits-${k === 0.44 ? 2 : 1}`, e.boing + 0.27 + k, 0.2);
  H("tissu", q("sixans"), 0.12); H("crayon", e.toise - 0.12, 0.24); H("etoile", t(d, 0, 13) + 0.05, 0.18); H("grelot-2", e.toise + 0.45, 0.16);
  // ---------------------------------------------------------------- 2 La règle n°29
  H("whoosh", q("regle") - 0.14, 0.16); H("panneau", e.montre + 0.08, 0.34); pas("pas", q("regle") + 0.3, 5, 0.46, 0.08); H("tissu", e.montre + 1.1, 0.12);
  pas("pas", q("marche") + 0.05, 7, 0.29, 0.18); H("pas-2", q("marche") + 0.42, 0.1); H("tissu", q("marche") + 0.9, 0.1);
  H("pas-1", q("sinon") + 0.05, 0.16); H("tissu", e.vire, 0.16); H("inspire", e.vire + 0.1, 0.18); H("detache", e.eclair - 0.12, 0.32); H("etoile", e.eclair + 0.3, 0.16);
  H("grelot-2", q("reste") + 0.12, 0.2); H("petits-1", q("reste") + 0.45, 0.16); H("petits-2", q("reste") + 0.95, 0.16); H("motif-court", t(d, 1, 18) - 0.05, 0.2);
  // ---------------------------------------------------------------- 3 Ses études, la valise, le portail ; elle s'est retournée
  H("whoosh", q("partait") - 0.12, 0.14); pas("parquet", q("partait") + 0.1, 4, 0.41, 0.2); H("roulettes", q("partait") + 0.02, 0.22, { duree: 1.6 });
  H("roulettes-2", q("valise") + 0.02, 0.24, { duree: 0.6 }); H("portail", e.portail - 0.22, 0.36); pas("pas", e.portail + 0.2, 4, 0.42, 0.18); H("roulettes", e.portail + 0.5, 0.26, { duree: 1.25 });
  H("valise-pose", q("tourne") + 0.02, 0.24); H("tissu", e.tourne + 0.1, 0.16); H("coeur", e.tourne + 0.55, 0.22); H("detache", e.detache - 0.02, 0.36); H("grelot", e.detache + 0.35, 0.2); H("pose", e.pose - 0.03, 0.34);
  // ---------------------------------------------------------------- 4 Sur le perron : elle
  H("parquet-1", q("perron") + 0.1, 0.18); H("inspire", e.voit + 0.05, 0.2); H("grelot", e.elle, 0.28); H("etoile", e.elle + 0.1, 0.16);
  H("bond", e.pirouette + 0.05, 0.24); H("petits-1", e.pirouette + 0.72, 0.24); H("petits-2", e.pirouette + 0.8, 0.18); H("tissu", q("dents") + 0.1, 0.12); H("etoile", e.dents, 0.18); H("etoile", e.dents + 0.16, 0.14); H("petits-1", q("joue") + 0.04, 0.2);
  // ---------------------------------------------------------------- 5 C'était trop bien
  H("whoosh", e.coussin - 0.32, 0.18, { duree: 0.4 }); H("coussin", e.coussin - 0.01, 0.42, { duck: 0.44 }); H("plumes", e.coussin + 0.05, 0.2); H("grelot-2", e.coussin + 0.35, 0.2); H("whoosh", e.coussin2 - 0.32, 0.18, { duree: 0.4 }); H("coussin-2", e.coussin2 - 0.01, 0.4, { duck: 0.44 }); H("grelot", e.coussin2 + 0.15, 0.2);
  H("drap", e.drap - 0.1, 0.36); H("confettis", e.drap + 0.24, 0.24); H("poele", e.crepe - 0.05, 0.28); H("crepe", e.retombe - 0.01, 0.42, { duck: 0.44 }); H("grelot", e.retombe + 0.15, 0.24);
  H("tissu", q("dodo") + 0.25, 0.14); H("tissu", e.tete - 0.1, 0.14); H("motif-court", e.tete + 0.3, 0.2);
  // ---------------------------------------------------------------- 6 L'autre m'a appelée
  H("sonne", e.sonne, 0.22); H("tissu", e.decroche - 0.15, 0.12); H("decroche", e.decroche, 0.18); H("inspire", q("grande") + 0.2, 0.12); H("soupir", t(d, 5, 9) + 0.25, 0.16); H("soupir", q("envie") + 0.1, 0.14); H("decroche", e.baisse + 0.3, 0.12);
  // ---------------------------------------------------------------- 7 Elle rigolait plus, elle dessinait plus. Sa chanson
  H("ressort", e.diable - 0.02, 0.32); H("soupir", e.diable + 0.65, 0.12); H("crayon", q("dessinait") + 0.2, 0.14); H("crayon-tombe", e.crayon + 0.3, 0.32);
  H("chanson-grise", q("chanson") + 0.15, 0.2, { duree: 1.25 }); for (const k of [0, 0.32, 0.62]) H("fausse", e.chante + k, 0.24 - 0.04 * (k > 0 ? 1 : 0), { duree: 0.9 }); H("tissu", e.oublie - 0.05, 0.12); H("coeur", e.oublie + 0.35, 0.22);
  // ---------------------------------------------------------------- 8 C'est moi qui l'avais : la chanson derrière elle, puis presque rien
  H("chanson", q("moi") + 0.02, 0.2, { duree: 1.3 }); H("coeur", e.comprend + 0.05, 0.26); H("coeur", e.comprend + 0.85, 0.22); H("motif-court", e.regarde - 0.05, 0.18); H("petits-1", e.regarde + 0.36, 0.14); H("tissu", e.regarde, 0.12);
  // ---------------------------------------------------------------- 9 Le train. Trois heures. Sa p'tite main
  H("whoosh", q("train") - 0.12, 0.16); H("grelot-2", q("train") + 0.35, 0.16); H("carillon", e.gare1 - 0.1, 0.22); H("decroche", e.gare1, 0.14); H("decroche", e.gare2, 0.14); H("tissu", e.serre - 0.05, 0.16); H("coeur", e.serre + 0.3, 0.22); H("tissu", q("rendre") + 0.25, 0.12); H("freine", q("rendre") + 0.7, 0.18);
  // ---------------------------------------------------------------- 10 C'est moi, ça ? Le rire qui revient
  H("porte", e.ouvre, 0.3); pas("petits", q("porte") + 0.1, 4, 0.17, 0.2); H("inspire", e.leve + 0.1, 0.18); H("livre", e.livre + 0.36, 0.36); H("coeur", e.livre + 0.6, 0.22);
  pas("petits", e.court + 0.05, 5, 0.18, 0.24); H("bond", e.choc - 0.46, 0.28); H("calin", e.choc - 0.02, 0.44, { duck: 0.45 }); H("montee", e.onde - 1.02, 0.18, { duree: 0.8 });
  H("onde", e.onde, 0.5, { duck: 0.5 }); H("boum", e.onde, 0.28); H("confettis", e.onde + 0.12, 0.24); H("grelot", e.eclate, 0.3); H("grelot-2", e.eclate + 0.42, 0.22); H("etages", e.etages - 0.02, 0.4, { duck: 0.5 }); H("confettis", e.etages + 0.1, 0.26); H("grelot", e.etages + 0.7, 0.24);
  // ---------------------------------------------------------------- 11 À moi d'partir. Tout droit
  H("whoosh", q("partir") - 0.12, 0.14); H("tissu", e.donne - 0.2, 0.14); H("etoile", e.donne + 0.05, 0.18); H("tissu", e.prend - 0.1, 0.12); H("sifflet", e.prend + 0.35, 0.14);
  pas("pas", q("droit") + 0.08, 4, 0.42, 0.24); H("coeur", t(d, 10, 9), 0.24); H("grelot", e.crie - 0.1, 0.22); H("tissu", q("file") + 0.1, 0.12); pas("pas", q("devant") + 0.05, 4, 0.42, 0.24); H("tissu", e.main, 0.14); H("motif-court", e.main + 0.45, 0.24);
  // ---------------------------------------------------------------- 12 La ville. Règle n°30. Et toi ?
  H("confettis", q("abonne") + 0.23, 0.3); H("grelot-2", q("abonne") + 0.3, 0.22); H("grelot", q("abonne") + 1.05, 0.2); pas("petits", q("abonne") + 0.5, 4, 0.22, 0.14);
  H("tissu", e.pan - 0.3, 0.12); H("tourne", e.pan - 0.02, 0.34); H("etoile", t(d, 11, 7) + 0.08, 0.18); H("panneau", e.pan + 0.78, 0.16);
  H("bouton", e.bouton, 0.34); H("tissu", e.bouton - 0.4, 0.14); H("coeur", e.revient + 0.1, 0.22); H("grelot", e.final, 0.26); H("motif-court", e.final + 0.35, 0.24, { duck: 0.45 });
  return valides(c.sons);
}
