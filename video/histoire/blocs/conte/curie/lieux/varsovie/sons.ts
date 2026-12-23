/**
 * Bruitages du lieu « varsovie » : une ambiance par décor (limitée à ses plans, avec fondus) et chaque geste calé sur la table `K` de coupe.ts.
 * Aucun mot, aucune musique (posée au mixage). Le deuil reste presque silencieux : le vent, l'horloge, une bougie qui s'éteint.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { PlanGen } from "../../../../types";
import type { Donnees } from "../../../atelier/temps";
import { chef, lire, valides, type Pt } from "../../../numbers";
import { K, deb, finLieu, type Seg } from "./coupe";
import DUREES from "./durees.json";

type Nom = keyof typeof DUREES;
const src = (n: Nom) => `sfx/curie-varsovie/${n}.wav`;

export function sons(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d), k = K(d), a = (s: Seg) => deb(d, s), FIN = finLieu(d);
  const S = (n: Nom, t: number, vol: number, o: { duck?: number; duree?: number; fade?: number; bord?: number } = {}) => { // rien ne déborde de plus de 0,25 s sur la suite
    const dur = Math.min(o.duree ?? DUREES[n], DUREES[n], (o.bord ?? FIN) + 0.25 - t); if (dur < 0.08) return;
    c.hit(src(n), t, Math.min(vol, 0.68), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < DUREES[n] - 0.02 ? Math.min(0.35, dur * 0.4) : 0) });
  };
  const amb = (n: Nom, pts: Pt[]) => c.piste(src(n), 0.5, 0.4, (t) => (t < pts[0][0] || t > pts[pts.length - 1][0] ? 0 : lire(pts, t)), { periode: 8, t0: pts[0][0], t1: pts[pts.length - 1][0] });
  /** Ambiance d'un décor, de son premier plan au début du suivant. */
  const lit = (n: Nom, de: Seg, a2: number, v: number, ent = 0.3) => amb(n, [[a(de) - 0.05, 0], [a(de) + ent, v], [Math.max(a(de) + ent + 0.05, a2 - 0.3), v], [a2 + 0.05, 0]]);

  // ------------------------------------------------------------------ Ambiances
  lit("amb-neige", "VAR-01", a("VAR-02"), 0.6); lit("amb-foyer", "VAR-02", a("VAR-07"), 0.4);
  amb("amb-silence", [[a("VAR-07") - 0.05, 0], [a("VAR-07") + 0.6, 0.42], [k.typhus - 0.05, 0.42], [k.typhus + 0.3, 0.26], [k.lacher, 0.24], [k.accroche, 0.4], [a("VAR-12"), 0]]);
  lit("amb-classe", "VAR-12", a("VAR-13"), 0.44); amb("amb-parvis", [[a("VAR-13") - 0.05, 0], [a("VAR-13") + 0.25, 0.6], [a("VAR-15"), 0.5], [k.ferme - 0.05, 0.2], [k.ferme + 0.2, 0.5], [a("VAR-17"), 0]]);
  lit("amb-nuit", "VAR-17", a("VAR-19"), 0.55); amb("amb-secrete", [[a("VAR-19") - 0.05, 0], [a("VAR-19") + 0.3, 0.5], [k.souffle - 0.05, 0.5], [k.souffle + 0.12, 0.05], [k.rallume - 0.1, 0.05], [k.rallume + 0.35, 0.5], [a("VAR-22"), 0]]);
  lit("amb-chambre", "VAR-22", a("VAR-26"), 0.44); lit("amb-gare", "VAR-26", a("VAR-27"), 0.55, 0.12); lit("amb-toit", "VAR-27", a("VAR-28"), 0.42, 0.12); lit("amb-chambre", "VAR-28", a("VAR-29"), 0.4, 0.15);
  lit("amb-salon", "VAR-29", a("VAR-32"), 0.46, 0.15); lit("amb-toit", "VAR-32", a("VAR-38"), 0.46, 0.2); amb("amb-gare", [[a("VAR-38") - 0.1, 0], [a("VAR-38") + 0.2, 0.58], [FIN - 0.45, 0.5], [FIN, 0]]);

  // ------------------------------------------------------------------ Naissance, famille
  S("grelots", a("VAR-01") + 0.05, 0.34); S("sabots", a("VAR-01"), 0.34); S("pas-neige", a("VAR-01") + 1.5, 0.2); S("horloge", a("VAR-01") + 1.0, 0.16, { duree: 2.6 });
  S("berceau", a("VAR-02") + 0.1, 0.22); S("bebe", a("VAR-02") + 0.4, 0.26, { duree: 1.0 }); S("scintille", k.nom - 0.02, 0.24); k.tetes.forEach((t, i) => S((["pop-1", "pop-2", "pop-3", "pop-4"] as const)[i], t - 0.12, 0.32)); S("bebe", k.tetes[3] + 0.1, 0.24, { duree: 0.9 });
  S("craie", a("VAR-05") + 0.15, 0.32); S("globe", a("VAR-05") + 1.0, 0.22, { duree: 1.1 }); S("loupe", a("VAR-06") + 0.2, 0.26); S("scintille", k.curieuse, 0.14, { duree: 0.6 }); S("globe", k.tout - 0.05, 0.36, { bord: a("VAR-07") });
  // ------------------------------------------------------------------ Le deuil : presque rien
  S("chaise-bois", k.mere + 0.05, 0.12); S("souffle-bougie", k.typhus - 0.1, 0.24); S("nappe", a("VAR-10") + 0.5, 0.2); S("livre-serre", k.accroche - 0.5, 0.26);
  // ------------------------------------------------------------------ L'école, le refus
  S("doigt", k.doigt - 0.48, 0.34); S("plume", a("VAR-12") + 0.1, 0.18); S("papier", k.forte - 0.42, 0.34); S("tampon", k.forte + 0.02, 0.36);
  S("pas-pierre", a("VAR-13"), 0.4); S("non", k.non - 0.02, 0.5); S("porte-grince", a("VAR-15") + 0.05, 0.4, { duree: 1.75 }); S("porte-ferme", k.ferme - 0.02, 0.66, { duck: 0.5, bord: a("VAR-17") }); S("vide", k.ferme + 0.5, 0.26, { bord: a("VAR-17") }); S("souffle-froid", a("VAR-16") + 0.1, 0.24, { bord: a("VAR-17") });
  // ------------------------------------------------------------------ L'université volante
  S("pas-vite", a("VAR-17") + 0.05, 0.42, { duree: a("VAR-18") - a("VAR-17") }); S("sabots", a("VAR-17") + 0.3, 0.08, { duree: 1.3 }); S("escalier", a("VAR-18") + 0.02, 0.4, { duree: Math.max(0.3, k.cachette[0] - a("VAR-18") - 0.15) }); k.cachette.forEach((t, i) => S("toc", t - 0.015, 0.5 - 0.04 * i, { duck: 0.45 })); S("verrou", k.ouvre - 0.2, 0.34);
  S("craie-douce", a("VAR-19") + 0.1, 0.3, { duree: 1.7 }); S("ailes", k.volante - 0.05, 0.36); S("scintille", k.volante, 0.18, { duree: 0.9 });
  S("souffles", k.souffle - 0.02, 0.5); S("bottes", a("VAR-20") - 0.15, 0.4, { duree: a("VAR-21") - a("VAR-20") + 0.2, fade: 0.35 }); S("allumette", k.rallume - 0.16, 0.34); S("rallume", k.rallume - 0.06, 0.44); S("envol", a("VAR-21") + 0.02, 0.56, { bord: a("VAR-22") + 0.1, fade: 0.4 });
  // ------------------------------------------------------------------ Le pacte
  S("trait-carte", a("VAR-23") + 0.42, 0.3, { duree: k.etranger + 0.3 - a("VAR-23") - 0.42 }); S("figurine", k.etranger + 0.18, 0.24, { duree: 0.5 }); S("boite", a("VAR-24") + 0.12, 0.34); S("piece", k.argent - 0.05, 0.4); S("pieces", k.argent + 0.18, 0.2, { duree: 0.7 });
  S("pacte", k.pacte - 0.03, 0.44); S("sifflet-train", k.pars - 0.55, 0.3, { bord: a("VAR-27") }); S("train-part", a("VAR-26") + 0.05, 0.42, { bord: a("VAR-27") }); S("vapeur", a("VAR-26") + 0.02, 0.22, { duree: 0.9 });
  for (let t = a("VAR-27") + 0.54, i = 0; t < a("VAR-28") - 0.1; t += 0.42, i++) S("piece", t, 0.32 + 0.04 * (i % 2)); S("enveloppe", a("VAR-27") + 0.05, 0.22); S("figurine", k.echange - 0.42, 0.36); S("figurine", k.echange - 0.06, 0.38);
  // ------------------------------------------------------------------ La gouvernante
  S("course", a("VAR-29"), 0.4, { duree: a("VAR-30") - a("VAR-29") }); S("rires", a("VAR-29") + 0.1, 0.3, { duree: 1.6 }); S("page", a("VAR-30") + 0.3, 0.26); S("plume", k.cours - 0.1, 0.22); S("rires", k.cours + 0.3, 0.16, { duree: 0.9 });
  S("page", a("VAR-31") + 0.35, 0.26); S("course", a("VAR-31") + 0.1, 0.22, { duree: 1.5 }); S("souffle-froid", k.livres - 0.55, 0.14, { duree: 0.6 }); S("balle", k.livres - 0.01, 0.5);
  [k.physique, k.chimie, k.maths].forEach((t, i) => S("livre-lourd", t - 0.01, 0.5 + 0.03 * i)); S("page", k.maths + 0.35, 0.2);
  S("souffle-froid", a("VAR-33") + 0.1, 0.16, { duree: 1.1 }); S("cire", a("VAR-34") + 0.05, 0.3); S("feuilles", a("VAR-34") + 0.05, 0.4, { duree: a("VAR-35") - a("VAR-34") });
  // ------------------------------------------------------------------ Le départ
  S("page", a("VAR-35") - 0.02, 0.4); S("elan", k.an - 0.1, 0.34, { duree: 2.2 }); S("papier", a("VAR-36") + 0.1, 0.18, { duree: 0.4 }); S("scintille", k.tour, 0.16, { duree: 0.9 }); S("nappe", a("VAR-37") + 0.05, 0.22); S("valise-ferme", k.valise - 0.03, 0.54);
  S("vapeur", a("VAR-38") + 0.02, 0.36); S("pas-quai", a("VAR-38"), 0.32); S("sifflet-train", k.paris - 0.35, 0.3, { fade: 0.5 }); S("train-part", k.paris + 0.3, 0.26, { fade: 0.4 });
  return valides(c.sons);
}
