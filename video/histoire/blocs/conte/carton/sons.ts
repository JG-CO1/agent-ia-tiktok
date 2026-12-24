/**
 * « Règle n°27 » (carton) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, creux avant la révélation : elle se tait
 * quand la tour est retombée et revient quand le premier carton s'ouvre. Bruitages synthétisés (video/public/sfx/carton/, src/audio/synth-carton.ts),
 * aucun mot : tous calés sur les gestes de histoire.ts. Chaque « plus tard » a la même signature : sifflement, POUF de carton creux.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E, t, type Donnees } from "./histoire";

const O = (n: string) => `sfx/carton/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { pouf: 0.48, "pouf-2": 0.42, impact: 0.42, "impact-2": 0.36, tour: 0.46, boum: 0.42, eclot: 0.5, montee: 0.26, pluie: 0.32, siffle: 0.2, "siffle-2": 0.18, jappe: 0.28, gemit: 0.24, motif: 0.32, "motif-court": 0.26, porte: 0.3, scotch: 0.34, etoile: 0.2, craie: 0.28, bravo: 0.36, coeur: 0.3 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCarton(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  /** Un carton sur une tête : sifflement, POUF (le « plus tard » de la vidéo). */
  const tete = (x: number, vol: number, k = 0) => { H(k ? "siffle-2" : "siffle", x - (k ? 0.42 : 0.62), 0.16); H(k ? "pouf-2" : "pouf", x - 0.01, vol, { duck: 0.42 }); };
  /** Un carton par terre. */
  const sol = (x: number, vol: number, k = 0) => { H("siffle-2", x - 0.42, 0.12); H(k ? "impact-2" : "impact", x - 0.01, vol, { duck: 0.42 }); };
  const pas = (n: string, x: number, k: number, dt: number, vol: number) => { for (let i = 0; i < k; i++) H(`${n}-${1 + (i % (n === "pas" ? 3 : 2))}`, x + i * dt, vol); };

  // ---------------------------------------------------------------- Musique
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.boum + 0.3, e.ouvre + 0.1]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("rue", 0.5, 0.45, fenetres([[0, q("chien"), 0.42], [q("ville"), fin, 0.4]], fin));
  boucle("jardin", 0.5, 0.45, fenetres([[q("chien"), q("truc"), 0.42]], fin));
  boucle("maison", 0.5, 0.45, fenetres([[q("truc"), q("porte"), 0.4]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[q("porte"), q("plafond"), 0.36]], fin));
  boucle("chambre", 0.5, 0.45, fenetres([[q("plafond"), e.ouvre, 0.36], [e.ferme, q("ville"), 0.3]], fin));
  boucle("lueur", 0.5, 0.45, fenetres([[e.ouvre + 0.25, e.ferme + 0.2, 0.5], [q("soirs"), q("ville"), 0.24]], fin));

  // ---------------------------------------------------------------- 1 Un carton est tombé sur ma sœur
  H("pouf", 0, 0.48, { duck: 0.42 }); H("boum", 0, 0.28); H("papier", 0.12, 0.16); H("tissu", 0.34, 0.16); H("siffle", e.second - 0.62, 0.2); H("impact", e.second - 0.01, 0.42, { duck: 0.42 }); H("papier", e.second + 0.2, 0.12);
  H("souleve", e.leve - 0.08, 0.3); H("inspire", e.voit - 0.1, 0.16); H("whoosh", q("dehaut") - 0.14, 0.18); sol(e.dehaut, 0.42);
  // ---------------------------------------------------------------- 2 La règle n°27
  H("whoosh", q("regle") - 0.14, 0.16); H("panneau", e.montre + 0.08, 0.34); H("etoile", t(d, 1, 3) + 0.04, 0.16); pas("pas", q("regle") + 0.3, 6, 0.36, 0.08); H("tissu", t(d, 1, 5), 0.12);
  H("tasse", q("couple") + 0.08, 0.22); H("tissu", e.refus - 0.05, 0.14); tete(e.parle, 0.44); H("tasse", e.parle + 0.05, 0.28); H("inspire", e.parle + 0.16, 0.16);
  H("whoosh", q("duciel") - 0.12, 0.16); e.pluie.forEach((x, k) => sol(x, 0.4 - 0.05 * k, k % 2)); H("pluie", q("duciel") + 0.95, 0.26);
  H("etiquette", e.ombre + 0.05, 0.12); H("siffle", e.glisse - 0.1, 0.12); H("page", q("autre") + 0.3, 0.14); tete(e.papi, 0.46); H("inspire", e.papi + 0.12, 0.18);
  // ---------------------------------------------------------------- 3 Le chien du voisin
  H("whoosh", q("chien") - 0.1, 0.16, { duree: 0.5 }); H("collier", q("chien") + 1.1, 0.16); H("craque", q("chien") + 1.5, 0.14); H("gemit", t(d, 2, 8) + 0.35, 0.22);
  e.prom.forEach((x, k) => { H("collier", x - 0.32, 0.16 + 0.03 * k); if (k < 2) sol(x, 0.36 + 0.03 * k, k); else tete(x, 0.44); }); H("halete", e.prom[0] + 0.25, 0.16, { duree: 0.75 }); H("jappe", e.prom[1] + 0.3, 0.24); H("gemit", e.prom[2] + 0.28, 0.2);
  pas("pas", q("voisin") + 0.05, 6, 0.33, 0.14); H("collier", e.oui + 0.55, 0.12); H("tissu", t(d, 2, 14) - 0.12, 0.14); H("siffle-2", e.jette - 0.05, 0.12); H("gemit", e.jette + 0.12, 0.18, { duree: 0.7 });
  // ---------------------------------------------------------------- 4 Tu joues ? Tu r'gardes ? Mes lacets ?
  pas("parquet", q("truc") + 0.05, 5, 0.17, 0.16); H("bip", q("truc") + 0.45, 0.14); H("tissu", e.tire + 0.02, 0.2); H("bip", e.tire + 0.5, 0.12); H("tissu", e.tire + 0.95, 0.18); H("bip", q("truc") + 2.6, 0.12);
  H("ballon", t(d, 3, 10) - 0.05, 0.24, { duree: 0.28 }); tete(e.joue, 0.42, 1); H("ballon", e.joue + 0.16, 0.34);
  H("papier", q("regardes") + 0.02, 0.24); H("croque", q("regardes") + 0.42, 0.2); tete(e.regarde, 0.42, 1); H("papier", e.regarde + 0.16, 0.18);
  pas("parquet", q("lacets") + 0.2, 7, 0.42, 0.14); H("tissu", t(d, 3, 21), 0.14); H("bip", q("lacets") + 0.6, 0.1); tete(e.lacet, 0.44); H("soupir", e.lacet + 0.55, 0.16);
  // ---------------------------------------------------------------- 5 Elle râle même pas
  H("souleve", e.enleve - 0.05, 0.3); H("etiquette", e.enleve + 0.68, 0.2); H("tissu", e.enleve + 0.85, 0.14); H("motif-court", q("rale") + 0.25, 0.16);
  pas("parquet", q("senva") + 0.2, 7, 0.27, 0.17); H("frotte", q("senva") + 0.35, 0.12, { duree: 0.9 }); pas("parquet", q("jetait") + 0.1, 5, 0.3, 0.09); H("tissu", e.hausse, 0.14); H("porte", e.entre + 0.25, 0.1, { duree: 0.9 });
  // ---------------------------------------------------------------- 6 Hier soir, la porte
  H("parquet-1", q("porte") + 0.12, 0.16); H("coeur", q("porte") + 0.35, 0.18); H("porte", e.pousse - 0.02, 0.3); H("craque", e.pousse + 0.95, 0.14); H("inspire", e.yeux - 0.05, 0.22); H("etoile", e.yeux + 0.35, 0.16); H("coeur", e.wesh - 0.25, 0.22);
  H("whoosh", e.monte + 0.25, 0.18); H("bulles", e.monte + 0.5, 0.12, { duree: 1.6 }); H("craque", e.monte + 1.1, 0.2);
  H("craie", e.compte - 0.12, 0.2); H("tape", t(d, 6, 7) - 0.05, 0.22); H("tape", t(d, 6, 8), 0.14);
  H("ampoule", q("cabane") + 0.12, 0.18); H("ampoule", q("cabane") + 0.42, 0.14); H("ampoule", q("cabane") + 0.75, 0.12); H("page", e.tourne - 0.02, 0.26); H("motif-court", t(d, 6, 14) - 0.05, 0.2);
  // ---------------------------------------------------------------- 7 Mia… pourquoi tu gardes tout ça ?
  H("tissu", e.dem + 0.25, 0.14); H("page", q("pourquoi") + 1.2, 0.14); H("tape", q("pourquoi") + 2.15, 0.12); H("tissu", q("ben") + 0.02, 0.18); H("tape", t(d, 7, 10) - 0.05, 0.16); H("coeur", e.non - 0.15, 0.24); H("coeur", e.non + 0.75, 0.26); H("soupir", e.non + 0.55, 0.12);
  // ---------------------------------------------------------------- 8 Toute p'tite. Le tout premier
  H("inspire", q("petite") + 0.1, 0.16); H("tissu", e.pose + 0.05, 0.16); H("pose-tel", e.posee - 0.03, 0.36); H("tissu", q("premier") + 0.02, 0.2); H("frotte", e.tire0 + 0.05, 0.36); H("craque", e.tire0 + 0.18, 0.24, { duree: 0.7 });
  H("tour", e.boum - 0.01, 0.46, { duck: 0.44 }); H("etiquette", e.boum + 0.75, 0.2); H("tape", e.boum + 1.0, 0.18);
  H("montee", e.ouvre - 1.18, 0.24); H("scotch", e.ouvre - 0.5, 0.34); H("eclot", e.ouvre + 0.0, 0.5, { duck: 0.5 }); H("boum", e.ouvre, 0.24); H("souleve", e.ouvre + 0.05, 0.2);
  // ---------------------------------------------------------------- 9 Dedans, des lacets
  H("bulles", e.bulles + 0.1, 0.3); H("bulles", q("bulles") + 0.45, 0.24); [0.12, 0.5, 0.92].forEach((x, k) => H(`bulle-${k + 1}`, q("bulles") + x, 0.18)); H("motif", q("paire") - 0.1, 0.28, { duck: 0.45 }); H("tissu", e.prend, 0.14); H("noue", e.montreL, 0.24); H("bulle-2", q("paire") + 0.7, 0.14);
  // ---------------------------------------------------------------- 10 À genoux : la boucle, et l'autre
  H("parquet-2", e.genou - 0.05, 0.24); H("tissu", e.genou + 0.02, 0.2); H("noue", q("genoux") + 0.45, 0.16); H("bulles", e.ferme - 0.5, 0.18, { duree: 1.2 }); H("noue", e.croise, 0.28); H("noue", e.b1, 0.32); H("noue", e.b2, 0.32); H("serre", e.b2 + 0.42, 0.24);
  H("noue", e.serre - 0.1, 0.2); H("tissu", q("commeca") + 0.55, 0.12); H("serre", e.bravo - 0.28, 0.34); H("bravo", e.bravo, 0.36, { duck: 0.45 }); H("tape", e.bravo + 0.35, 0.22); H("tape", e.bravo + 0.72, 0.18);
  // ---------------------------------------------------------------- 11 Deux cent onze. Un tous les soirs
  H("efface", e.efface - 0.02, 0.32); H("craie", e.ecrit + 0.02, 0.28); H("etoile", e.ecrit + 0.62, 0.18); H("scotch", q("soirs") - 0.05, 0.2); H("bulle-1", q("soirs") + 0.35, 0.18); H("bulle-3", q("soirs") + 0.85, 0.16); H("page", q("soirs") + 0.72, 0.26); H("motif-court", t(d, 11, 10) - 0.1, 0.22);
  // ---------------------------------------------------------------- 12 La ville. Règle n°28. Et toi ?
  H("jappe", q("ville") + 0.06, 0.28); H("collier", q("ville") + 0.25, 0.2); pas("pas", q("ville") + 0.3, 7, 0.26, 0.16); H("halete", q("ville") + 0.7, 0.2); H("jappe", q("ville") + 1.55, 0.2); H("scotch", q("ville") + 0.62, 0.14);
  H("tissu", q("demain") + 0.15, 0.12); H("tourne", e.soulevePan - 0.02, 0.34); H("etoile", t(d, 12, 7) + 0.08, 0.18); H("tape", e.soulevePan + 1.05, 0.12);
  H("souleve", e.tend - 0.05, 0.24); H("etiquette", t(d, 12, 11), 0.12); H("coeur", t(d, 12, 13) - 0.1, 0.2); H("siffle", e.final - 0.62, 0.2); H("pouf", e.final - 0.01, 0.48, { duck: 0.44 }); H("papier", e.final + 0.16, 0.16); H("motif-court", e.final + 0.3, 0.24, { duck: 0.45 });
  return valides(c.sons);
}
