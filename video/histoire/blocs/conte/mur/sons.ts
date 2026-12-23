/**
 * « Le mur » — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, vrais silences pendant « rien » et juste avant que le mur n'explose.
 * Bruitages synthétisés (video/public/sfx/mur/, src/audio/synth-mur.ts), aucun mot : tous calés sur les gestes de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E } from "./histoire";

const O = (n: string) => `sfx/mur/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { boum: 0.5, arret: 0.42, montee: 0.28, acclame: 0.3, gravats: 0.3, "frappe-1": 0.38, "frappe-2": 0.38, mur: 0.34, ding: 0.3, motif: 0.32, frisson: 0.24, coeur: 0.32, camion: 0.28, bourrasque: 0.34, sirene: 0.12, corbeau: 0.2, miaou: 0.24, roue: 0.26, lampe: 0.24 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsMur(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.36), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const marche = (a: number, b: number, pas: number, vol: number) => { for (let x = a, k = 0; x < b; x += pas, k++) H(`pas-${1 + (k % 3)}`, x, vol); };
  /** un tir du gauche et le ballon qui part */
  const tir = (x: number, vol: number, k = 1) => { H("tissu", x - 0.2, 0.1); H(`frappe-${k}`, x - 0.01, vol, { duck: 0.42 }); H("siffle", x + 0.06, vol * 0.45); };

  // ---------------------------------------------------------------- Musique : deux silences, « rien » puis l'instant avant l'explosion
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.rien - 0.1, q.grimpe - 0.1], [e.tirBoum - 0.35, e.boum]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("soir", 0.5, 0.45, fenetres([[0, q.pluie, 0.34], [q.creve, e.rien, 0.3], [e.rien, q.normal, 0.12], [q.normal, q.fauteuil, 0.22], [q.question, fin, 0.24]], fin));
  boucle("pluie", 0.5, 0.45, fenetres([[q.pluie, q.neige, 0.46]], fin));
  boucle("neige", 0.5, 0.45, fenetres([[q.neige, q.creve, 0.5]], fin));
  boucle("jardin", 0.5, 0.45, fenetres([[e.crete, q.gardienne, 0.34], [q.vu, q.boum, 0.3], [e.boum + 0.6, q.allez, 0.12]], fin));
  boucle("fete", 0.5, 0.45, fenetres([[e.couleur, q.vu, 0.36], [e.boum + 0.5, q.arrete, 0.3], [q.arrete, q.question, 0.36], [q.question, fin, 0.16]], fin));

  // ---------------------------------------------------------------- 1 Sur la crête
  H("gants", 0, 0.34, { duck: 0.42 }); H("siffle", 0.02, 0.34); H("sursaut", 0.1, 0.18); H("whoosh", 0.46, 0.24);
  H("rebond", q.personne + 0.6, 0.3); H("attrape", q.personne + 1.02, 0.26); H("feuille", q.personne + 0.2, 0.12);
  tir(e.renvoie, 0.36); H("attrape", e.recu - 0.01, 0.34); H("sursaut", e.recu + 0.08, 0.16); H("etoile", e.recu + 0.12, 0.14);
  // ---------------------------------------------------------------- 2 Tout seul
  tir(e.passe, 0.24, 2); H("mur", e.passe + 0.29, 0.22); H("roule", e.passe + 0.42, 0.14); H("tape", e.clap, 0.34, { duck: 0.42 }); H("soupir", e.clap + 0.3, 0.1);
  H("camion", q.pote + 0.02, 0.28, { duree: 1.65 }); H("feuille", q.pote + 0.8, 0.1); H("soupir", q.pote + 1.05, 0.16);
  tir(e.tape1, 0.3); H("mur", e.tape1 + 0.23, 0.32); H("rebond", e.tape1 + 0.56, 0.16); tir(e.tape2, 0.32, 2); H("mur", e.tape2 + 0.23, 0.34); H("rebond", e.tape2 + 0.56, 0.16);
  H("lampe", e.soir - 0.02, 0.24); tir(e.tape3, 0.38); H("whoosh", q.haut - 0.06, 0.2); H("inspire", q.haut + 0.2, 0.2); H("herbe", q.haut + 0.86, 0.12);
  // ---------------------------------------------------------------- 3 Un, deux, trois
  marche(q.compte + 0.05, e.un - 0.45, 0.42, 0.14); H("soupir", q.compte + 0.4, 0.18); for (const [k, x] of [e.un, e.deux, e.trois].entries()) { H("coeur", x - 0.03, 0.2 + 0.03 * k); H("tissu", x - 0.08, 0.1); }
  H("siffle", e.recu2 - 0.62, 0.26); H("attrape", e.recu2 - 0.01, 0.36, { duck: 0.42 }); H("sursaut", e.recu2 + 0.05, 0.22); H("frisson", e.oeil - 0.05, 0.22, { duree: 1.2 }); H("tissu", t(d, 3, 0) - 0.2, 0.14);
  // ---------------------------------------------------------------- 4 La maison vide, le lob
  H("whoosh", q.vide - 0.1, 0.14); H("corbeau", q.vide + 0.5, 0.18); H("pas-1", e.saut - 0.78, 0.14); H("pas-2", e.saut - 0.02, 0.16); H("saute", e.saut + 0.72, 0.12);
  H("herbe", q.herbe + 0.05, 0.22); H("herbe", e.jusque - 0.3, 0.16); tir(e.retire, 0.38, 2); H("montee", e.ding - 0.8, 0.1); H("siffle", q.lobe + 0.2, 0.2); H("ding", e.ding - 0.01, 0.3, { duck: 0.42 }); H("attrape", e.pied - 0.01, 0.2); H("rebond", e.propre - 0.28, 0.14); H("etoile", e.propre + 0.05, 0.16);
  // ---------------------------------------------------------------- 5 Tous les soirs
  tir(e.soir1, 0.34); H("attrape", e.soir1b - 0.01, 0.3); H("whoosh", q.pluie - 0.1, 0.14); H("eclabousse", e.pluie1, 0.32); tir(e.pluie1, 0.3, 2); H("whoosh", q.neige - 0.1, 0.14); H("attrape", e.neige1 - 0.01, 0.26); H("neige-pouf", e.neige1 + 0.02, 0.28); H("sursaut", e.neige1 + 0.1, 0.12);
  H("coeur", q.creve + 0.45, 0.14); H("degonfle", e.creve - 0.08, 0.32, { duck: 0.42, duree: 0.5 }); H("crepe", e.jette + 0.02, 0.24); H("siffle", e.jette + 0.05, 0.16);
  H("siffle", e.bond1 - 0.5, 0.22); H("rebond", e.bond1 - 0.01, 0.34); H("rebond", e.bond1 + 0.5, 0.22); H("roule", e.bond1 + 0.55, 0.22); H("etoile", e.rustine - 0.05, 0.24); H("motif-court", e.rustine + 0.1, 0.24, { duck: 0.42 }); H("tissu", e.rustine - 0.4, 0.12);
  // ---------------------------------------------------------------- 6 Rien
  marche(q.tire + 0.1, q.tire + 0.9, 0.4, 0.1); tir(e.tire, 0.38); H("feuille", e.tire + 0.35, 0.1); for (const [k, x] of [e.un2, e.deux2, e.trois2].entries()) { H("coeur", x - 0.03, 0.2 + 0.03 * k); H("tissu", x - 0.08, 0.1); }
  H("bourrasque", e.rien - 0.05, 0.3, { duck: 0.55 }); H("feuille", e.attend - 0.2, 0.14); H("lampe", e.toujours - 0.52, 0.2, { duree: 0.4 }); H("coeur", e.attend + 0.3, 0.2); H("lampe", e.toujours + 0.32, 0.2, { duree: 0.4 }); H("soupir", e.toujours + 0.45, 0.18);
  // ---------------------------------------------------------------- 7 Il grimpe
  for (let k = 0; k < 3; k++) H("tape", q.normal + 0.18 + k * 0.24, 0.08); H("inspire", q.normal + 0.75, 0.2); H("coeur", q.normal + 0.3, 0.26); H("coeur", q.normal + 0.95, 0.28);
  for (let k = 0; k < 4; k++) H("briques", q.grimpe + 0.08 + k * 0.26, 0.26 - 0.03 * k); H("whoosh", e.crete - 0.35, 0.22); H("frisson", e.crete - 0.05, 0.22, { duree: 1.9 }); H("sursaut", e.crete + 0.1, 0.18);
  // ---------------------------------------------------------------- 8 Le jardin
  H("roue", q.fauteuil + 0.15, 0.26); H("coeur", t(d, 7, 4) - 0.05, 0.24); H("tissu", e.saute - 0.1, 0.16); H("saute", e.saute + 0.6, 0.32);
  marche(q.traces + 0.15, q.traces + 1.5, 0.45, 0.08); H("herbe", q.traces + 0.2, 0.14); H("whoosh", q.traces + 0.1, 0.18); H("roue", q.traces + 0.7, 0.12); H("motif", t(d, 7, 11) - 0.1, 0.26, { duck: 0.42 }); H("frisson", t(d, 7, 14) - 0.05, 0.12);
  // ---------------------------------------------------------------- 9 Par terre
  H("herbe", q.terre + 0.05, 0.2); H("pas-2", q.terre + 0.2, 0.12); H("genou", e.genou + 0.1, 0.28); H("coeur", e.genou + 0.6, 0.26); H("coeur", e.genou + 1.25, 0.26); H("inspire", e.oeilR - 0.4, 0.14); H("etoile", e.oeilR - 0.02, 0.2); H("tissu", q.gaucher + 0.05, 0.16); H("coeur", e.gaucher + 0.1, 0.24); H("soupir", e.gaucher + 0.45, 0.14);
  // ---------------------------------------------------------------- 10 Madame Rosa
  H("whoosh", q.rosa - 0.1, 0.12); H("gants", q.rosa + 0.45, 0.2); H("gants", t(d, 9, 2) + 0.2, 0.22); H("etoile", t(d, 9, 1), 0.12);
  H("photo", q.gardienne - 0.03, 0.3, { duck: 0.42 }); H("whoosh", e.couleur - 0.08, 0.26); H("saute", e.couleur + 0.5, 0.22); H("gants", e.couleur + 0.22, 0.26);
  marche(q.vu + 0.05, q.moi - 0.1, 0.3, 0.13); H("coeur", t(d, 9, 13) - 0.03, 0.22); H("soupir", t(d, 9, 14) + 0.15, 0.14); H("coeur", q.moi + 0.1, 0.24); H("tissu", t(d, 9, 15) + 0.08, 0.12);
  H("sirene", q.pas + 0.1, 0.1, { duree: 2.8 }); H("tissu", q.pas + 0.2, 0.12); H("feuille", q.pas + 0.9, 0.1); H("motif-court", t(d, 9, 23) + 0.1, 0.2); H("herbe", q.pas + 1.6, 0.1);
  // ---------------------------------------------------------------- 11 Y'a plus d'mur
  H("pas-1", q.boum + 0.1, 0.12); H("montee", e.tirBoum - 0.86, 0.26, { duck: 0.5 }); tir(e.tirBoum, 0.36, 2);
  H("boum", e.boum - 0.01, 0.5, { duck: 0.45 }); H("gravats", e.boum + 0.75, 0.28); H("acclame", e.boum + 0.6, 0.24, { duree: Math.max(0.8, q.allez - e.boum - 0.5) }); H("gravats", e.boum + 0.2, 0.18, { duree: 0.7 });
  // ---------------------------------------------------------------- 12 Tire plus fort
  for (const k of [0, 0.42]) H("gants", e.allez - 0.1 + k, 0.26); H("sursaut", e.tireRosa - 0.05, 0.14); H("whoosh", q.chat - 0.1, 0.14); H("miaou", e.patte - 0.32, 0.22); H("pelote", e.patte - 0.03, 0.26); H("acclame", e.patte + 0.45, 0.16, { duree: 0.6 });
  tir(e.tirFin, 0.36); H("derape", e.tirFin + 0.14, 0.32); H("herbe", e.tirFin + 0.3, 0.2); H("arret", e.arret - 0.01, 0.42, { duck: 0.42 }); H("acclame", e.arret + 0.08, 0.28, { duree: Math.max(0.8, q.question - e.arret - 0.05) }); H("roue", e.arret + 0.35, 0.12, { duree: 0.9 }); H("gants", e.arret + 0.95, 0.2);
  // ---------------------------------------------------------------- 13 Et toi ?
  H("feuille", q.question + 0.1, 0.1); H("tissu", e.tourne + 0.02, 0.14); H("roue", e.tourne + 0.72, 0.12, { duree: 0.6 }); H("motif", t(d, 11, 6) - 0.05, 0.3, { duck: 0.42 }); H("coeur", t(d, 11, 5) - 0.05, 0.16); H("rebond", e.tourne + 1.9, 0.07);
  return valides(c.sons);
}
