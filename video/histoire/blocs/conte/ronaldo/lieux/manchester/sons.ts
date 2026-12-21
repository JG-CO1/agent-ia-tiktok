/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) — bande son : bruitages synthétisés par scripts/gen-sfx-ronaldo-c.ts
 * (video/public/sfx/ronaldo/manchester/), AUCUNE voix (foule = bruit filtré, sans parole ni chant), AUCUNE musique.
 * Instants calés sur les mots (histoire.ts) et sur la chorégraphie (jeu.ts : mêmes décalages t0 + …).
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../../../decoupage";
import type { Son } from "../../../../minuit/sons";
import type { DonneesConte } from "../../../lib";
import { boucle, hit, valides } from "../../../sonslib";
import type { PlanLongue } from "../../../longue/contrat";

const O = (n: string) => `sfx/ronaldo/manchester/${n}.wav`;
/** durées des fichiers (affichées par le script de génération) */
const DUREE: Record<string, number> = {
  rugissement: 7, ovation: 9.4, applaudir: 4.4, "applaudir-salle": 4.4, sifflet: 1.45, "sifflet-long": 2, frappe: 1.3, "frappe-mouillee": 1.3,
  touche: 1.3, "touche-mouillee": 1.3, tete: 1.5, arret: 1.3, filet: 1.9, "pas-a": 0.26, "pas-b": 0.26, "pave-a": 0.3, "pave-b": 0.3, "herbe-a": 0.3,
  "herbe-b": 0.3, "carrelage-a": 0.3, "carrelage-b": 0.3, bus: 6, "bus-sec": 6, casier: 1.8, lacets: 1.4, porte: 1.5, "souffle-grave": 6.8, coeur: 0.9,
  tension: 8, ralenti: 3, boum: 4.6, pastille: 1.8, "pastille-grave": 1.8, compteur: 2.4, "tintement-a": 4.2, "tintement-b": 4.2, "tintement-c": 4.4,
  confettis: 5.3, explosion: 5.7, flashs: 4, whoosh: 0.6, avion: 8.9, roule: 3, tonnerre: 6.6,
};
const H = (n: string, t: number, v: number) => hit(O(n), t, v, DUREE[n] ?? 3);
/** pas alternés (`sol` = pas | pave | herbe | carrelage) */
const pas = (sol: string, t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0, i = 0; t < t1; t += pe, i++) s.push(H(`${sol}-${i % 2 ? "b" : "a"}`, t, v * (0.88 + 0.12 * ((i * 7) % 3) / 2)));
  return s;
};
const touches = (nom: string, t0: number, t1: number, pe: number, v: number): Son[] => {
  const s: Son[] = [];
  for (let t = t0; t < t1; t += pe) s.push(H(nom, t, v));
  return s;
};

export function sonsManchester(_r: RecitBlocs, _m: Minutage, _p: PlanMinute<PlanLongue>[], d: DonneesConte): Son[] {
  const e = d.ev as Record<string, number>;
  const s: Son[] = [];
  const L = (n: string, a: number, b: number, v: number, f = 1) => s.push(boucle(O(n), a, b, v, f));

  // ============================================================ SCÈNE 2 — premier match, la ville sous la pluie, l'entraînement
  L("vent", e.man_c01 - 0.2, e.man_c02 + 0.6, 0.24, 0.8);
  L("foule", e.man_c01 + 0.4, e.man_c04 + 0.3, 0.3, 1.4);
  s.push(H("sifflet", e.man_c01 + 2.2, 0.3));
  // C02 : il entre, court, dribble ; « 4 – 0 »
  s.push(...pas("pas", e.man_c02 + 0.05, e.man_c02 + 1.1, 0.27, 0.22));
  s.push(...touches("touche", e.man_c02 + 1.15, e.man_c02 + 3.6, 0.55, 0.3));
  s.push(H("boum", e.man_40 - 0.03, 0.5));
  s.push(H("rugissement", e.man_40, 0.36));
  // C03 : l'entraîneur et le banc applaudissent
  s.push(H("applaudir", e.man_c03 + 0.1, 0.36));
  s.push(...touches("touche", e.man_c03 + 0.3, e.man_c04 - 0.2, 0.62, 0.18));
  // C04 : la rue de briques sous la pluie, pavés, bus
  L("pluie", e.man_c04 - 0.15, e.man_fin_c + 0.3, 0.34, 0.6);
  L("ville", e.man_c04 - 0.15, e.man_c05 + 0.5, 0.22, 0.6);
  s.push(...pas("pave", e.man_c04 + 0.15, e.man_c05 - 0.1, 0.5, 0.2));
  s.push(H("bus", e.man_c04 + 0.15, 0.42));
  // C05 : seul sur le terrain trempé, trois frappes
  [0.75, 2.55, 4.35].forEach((dt, i) => {
    const tK = e.man_c05 + dt;
    s.push(...pas("herbe", tK - 0.8, tK - 0.25, 0.17, 0.2));
    s.push(H("frappe-mouillee", tK - 0.02, 0.5));
    s.push(H("filet", tK + 0.46, 0.34 - i * 0.03));
  });
  s.push(H("whoosh", e.man_fin_c - 0.45, 0.16));

  // ============================================================ SCÈNE 3 — 2005, l'ascension, Moscou
  // D01 : vestiaire, lacets, casier ; la pluie dehors
  L("vestiaire", e.man_d01 - 0.1, e.man_d02 + 0.3, 0.26, 0.4);
  L("pluie-fine", e.man_d01, e.man_d02 + 0.2, 0.12, 0.5);
  s.push(H("lacets", e.man_d01 + 0.35, 0.34));
  s.push(H("casier", e.man_d01 + 1.1, 0.26));
  s.push(H("lacets", e.man_d01 + 1.9, 0.26));
  // D02 : le banc, la veste ; la pluie, le vent, un souffle grave, puis le silence
  L("pluie", e.man_d02 - 0.1, e.man_d04 + 0.2, 0.26, 0.8);
  L("vent", e.man_d02, e.man_d03 + 0.6, 0.16, 1.2);
  s.push(H("souffle-grave", e.man_meurt - 0.25, 0.42));
  // D03 : il se relève, s'éloigne dans l'herbe mouillée ; au loin la foule revient
  s.push(...pas("herbe", e.man_d03 + 0.9, e.man_d04 - 0.1, 0.55, 0.2));
  // D04 : deux buts, trois coupes
  L("foule", e.man_d03 + 1.6, e.man_d05 + 0.2, 0.3, 1.4);
  for (const dt of [0.75, 2.6]) {
    const tK = e.man_d04 + dt;
    s.push(...pas("pas", tK - 0.8, tK - 0.25, 0.2, 0.16));
    s.push(H("frappe", tK - 0.02, 0.5));
    s.push(H("filet", tK + 0.4, 0.36));
    s.push(H("rugissement", tK + 0.42, 0.26));
  }
  s.push(H("tintement-a", e.man_trois - 0.02, 0.3));
  s.push(H("tintement-b", e.man_trois + 0.43, 0.3));
  s.push(H("tintement-c", e.man_trois + 0.88, 0.32));
  // D05 : coup franc de nuit
  L("foule-nuit", e.man_d05 - 0.1, e.man_d07 + 0.2, 0.28, 0.5);
  s.push(H("sifflet", e.man_d05 + 0.55, 0.32));
  s.push(...pas("pas", e.man_d05 + 0.75, e.man_d05 + 1.3, 0.2, 0.18));
  s.push(H("frappe", e.man_d05 + 1.53, 0.58));
  s.push(H("filet", e.man_d05 + 2.33, 0.4));
  s.push(H("rugissement", e.man_d05 + 2.35, 0.42));
  // D06 : compteurs, meilleur buteur
  s.push(H("compteur", e.man_31 - 0.1, 0.26));
  s.push(H("compteur", e.man_34 - 0.05, 0.26));
  s.push(H("boum", e.man_meilleur - 0.08, 0.42));
  // D07 → D12 : Moscou, pluie fine, foule immense
  L("vent", e.man_d07 - 0.1, e.man_d08 + 0.5, 0.26, 0.5);
  L("pluie-fine", e.man_d07, e.man_d13 + 0.2, 0.2, 1);
  L("foule-nuit", e.man_d07 + 0.2, e.man_d13 + 0.3, 0.34, 1.2);
  s.push(H("sifflet-long", e.man_d08 + 2.1, 0.3));
  // D09 : la tête au ralenti, « 1 – 1 »
  s.push(H("touche", e.man_d09 - 0.08, 0.26));
  s.push(H("ralenti", e.man_d09 + 0.1, 0.5));
  s.push(H("tete", e.man_d09 + 1.88, 0.55));
  s.push(H("filet", e.man_d09 + 2.95, 0.36));
  s.push(H("rugissement", e.man_d09 + 2.98, 0.44));
  s.push(H("boum", e.man_11 - 0.05, 0.5));
  // D10 : tirs au but : battements de cœur, tension
  s.push(H("tension", e.man_d10 - 0.2, 0.34));
  for (let t = e.man_d10 + 0.3; t < e.man_d11 + 0.9; t += 0.78) s.push(H("coeur", t, 0.42));
  // D11 : le dernier tir est arrêté ; « 6 – 5 »
  s.push(...pas("pas", e.man_d11 + 0.15, e.man_d11 + 0.7, 0.2, 0.18));
  s.push(H("frappe", e.man_d11 + 0.93, 0.5));
  s.push(H("arret", e.man_d11 + 1.33, 0.5));
  s.push(H("pastille-grave", e.man_d11 + 1.5, 0.3));
  s.push(H("explosion", e.man_d11 + 1.45, 0.48));
  s.push(H("boum", e.man_65 - 0.05, 0.36));
  // D12 : champion d'Europe
  s.push(H("confettis", e.man_d12 + 0.05, 0.36));
  s.push(H("ovation", e.man_d12, 0.44));
  s.push(H("rugissement", e.man_d12 + 0.2, 0.34));
  // D13 : la salle de gala, la sphère dorée
  L("salle", e.man_d13 - 0.1, e.man_d14 + 0.2, 0.24, 0.4);
  s.push(H("flashs", e.man_d13 + 0.2, 0.26));
  s.push(H("tintement-c", e.man_ballon - 0.08, 0.36));
  s.push(H("applaudir-salle", e.man_ballon + 0.45, 0.36));
  // D14 : le stade au crépuscule, foule lointaine
  L("vent", e.man_d14 - 0.1, e.man_fin_d + 0.2, 0.22, 1);
  L("foule", e.man_d14 - 0.1, e.man_d15 + 0.6, 0.2, 0.8);
  s.push(H("applaudir", e.man_d14 + 1.6, 0.2));
  // D15 : le ballon roule vers l'avion qui décolle
  s.push(H("roule", e.man_d15 + 0.05, 0.36));
  s.push(H("avion", e.man_d15 + 0.2, 0.46));

  // ============================================================ SCÈNE 5 — retour (2021), puis départ (2022)
  L("foule", e.man_r01 - 0.1, e.man_r02 + 0.5, 0.3, 0.6);
  s.push(H("ovation", e.man_r01 + 0.25, 0.4));
  s.push(...pas("herbe", e.man_r01 + 0.1, e.man_r02 - 1.8, 0.5, 0.18));
  s.push(H("applaudir", e.man_r02 - 1.9, 0.3));
  // R02 : la pluie revient
  L("ville", e.man_r02 - 0.1, e.man_r03 + 0.3, 0.22, 0.6);
  L("pluie", e.man_r02 + 0.3, e.man_r03 + 0.3, 0.3, 1.8);
  s.push(H("tonnerre", e.man_r02 + 0.35, 0.32));
  s.push(H("bus-sec", e.man_r02 + 0.55, 0.3));
  // R03 : le vestiaire se vide, la porte se referme doucement
  L("vestiaire", e.man_r03 - 0.1, e.man_fin_r + 0.25, 0.24, 0.4);
  L("pluie-fine", e.man_r03, e.man_fin_r + 0.2, 0.12, 0.4);
  s.push(...pas("carrelage", e.man_r03 + 0.05, e.man_r03 + 1.85, 0.5, 0.22));
  s.push(H("porte", e.man_r03 + 2.4, 0.34));
  return valides(s);
}
