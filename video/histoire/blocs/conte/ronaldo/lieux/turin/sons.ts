/**
 * Lieu « turin » (vidéo Ronaldo, agent C) — bande son : bruitages synthétisés par scripts/gen-sfx-ronaldo-c.ts
 * (video/public/sfx/ronaldo/turin/), AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique.
 * Instants calés sur les mots (histoire.ts) et sur la chorégraphie (jeu.ts : mêmes décalages t0 + …).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/ronaldo/turin/${n}.wav`;
/** durées des fichiers (affichées par le script de génération) */
const DUREE: Record<string, number> = {
  rugissement: 7, applaudir: 4.4, sifflet: 1.45, frappe: 1.3, touche: 1.3, filet: 1.9, "pas-a": 0.26, "pas-b": 0.26, "pave-a": 0.3, "pave-b": 0.3,
  "carrelage-a": 0.3, "carrelage-b": 0.3, tram: 7.1, cloches: 9.2, casier: 1.8, whoosh: 0.6, boum: 4.6, compteur: 2.4, "tintement-a": 4.2,
  "tintement-b": 4.2, "tintement-c": 4.4, drapeaux: 4, confettis: 5.3, flashs: 4, ovation: 9.4, avion: 8.9, sac: 1.8,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
const pas = (sol: string, t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(`${sol}-${i % 2 ? "b" : "a"}`, t, v * (i % 3 === 1 ? 0.9 : 1)));
  return s;
};

export function sonsTurin(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const e = d.ev as Record<string, number>;
  const s: Son[] = [];
  const L = (n: string, a: number, b: number, v: number, f = 1) => s.push(boucle(O(n), a, b, v, f));

  // T01 : vestiaire blanc, le casier, le sac, les pas
  L("vestiaire", e.tur_t01 - 0.1, e.tur_t02 + 0.3, 0.24, 0.4);
  s.push(H("casier", e.tur_t01 + 0.25, 0.3));
  s.push(H("sac", e.tur_t01 + 0.65, 0.3));
  s.push(...pas("carrelage", e.tur_t01 + 1.25, e.tur_t02 + 0.2, 0.48, 0.22));
  s.push(H("whoosh", e.tur_t02 - 0.3, 0.16));
  // T02 → T03 : Turin vue du ciel, la ville, les cloches, le tram
  L("vent", e.tur_t02 - 0.1, e.tur_t03 + 0.3, 0.24, 0.6);
  L("ville", e.tur_t02, e.tur_t04 + 0.2, 0.26, 0.8);
  s.push(H("cloches", e.tur_t02 + 0.4, 0.3));
  s.push(H("tram", e.tur_t02 + 0.8, 0.22));
  s.push(H("tram", e.tur_t03 - 2.2, 0.42));
  s.push(...pas("pave", e.tur_t03 + 0.1, e.tur_t04 - 0.1, 0.5, 0.2));
  // T04 → T07 : le stade, la défense, les coupes, les buts
  L("foule", e.tur_t04 - 0.15, e.tur_t08 + 0.2, 0.3, 0.5);
  s.push(...pas("pas", e.tur_t04 + 0.1, e.tur_t05 - 0.1, 0.24, 0.18));
  for (let t = e.tur_t04 + 0.15; t < e.tur_t05; t += 0.5) s.push(H("touche", t, 0.26));
  s.push(H("tintement-a", e.tur_super - 0.03, 0.3));
  s.push(H("tintement-b", e.tur_champ - 0.03, 0.3));
  s.push(H("tintement-c", e.tur_coupe - 0.03, 0.32));
  s.push(H("applaudir", e.tur_coupe + 0.3, 0.3));
  const tK = e.tur_t06 + 1.3;
  s.push(...pas("pas", tK - 0.8, tK - 0.25, 0.2, 0.18));
  s.push(H("frappe", tK - 0.02, 0.56));
  s.push(H("filet", tK + 0.93, 0.38));
  s.push(H("rugissement", tK + 0.95, 0.42));
  s.push(H("boum", e.tur_81 - 0.05, 0.4));
  s.push(...pas("pas", e.tur_t07 + 0.05, e.tur_t07 + 1.1, 0.22, 0.18));
  s.push(H("applaudir", e.tur_t07 + 1.2, 0.32));
  s.push(H("boum", e.tur_meilleur - 0.12, 0.38));
  // T08 : la nuit, drapeaux, trois souliers dorés
  L("vent", e.tur_t08 - 0.1, e.tur_t09 + 0.2, 0.2, 0.6);
  L("drapeaux", e.tur_t08, e.tur_t09 + 0.3, 0.3, 0.6);
  s.push(H("tintement-a", e.tur_angl - 0.03, 0.32));
  s.push(H("tintement-b", e.tur_esp - 0.03, 0.32));
  s.push(H("tintement-c", e.tur_ita - 0.03, 0.34));
  // T09 : compteurs au crépuscule
  L("foule", e.tur_t09 - 0.1, e.tur_fin + 0.3, 0.3, 0.6);
  s.push(H("compteur", e.tur_133 - 0.08, 0.26));
  s.push(H("compteur", e.tur_101 - 0.08, 0.26));
  s.push(H("compteur", e.tur_5 - 0.08, 0.26));
  s.push(H("ovation", e.tur_5 - 0.2, 0.3));
  return valides(s);
}
