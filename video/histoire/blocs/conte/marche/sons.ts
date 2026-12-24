/**
 * « Je sais négocier » (marche) — bande son. Règle : chaque prix GRATTE à la craie, chaque marché conclu TINTE, et les deux duels de regards se jouent sur
 * NOTRE western (quatre notes de guitare grave, le vent, un volet) : la musique de marque s'efface alors complètement. Un seul appel de musique (version
 * rapide), silence d'un quart de seconde avant l'effet Mamie. Bruitages synthétisés (video/public/sfx/marche/, src/audio/synth-marche.ts), aucun mot.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/marche/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const MAXI: Record<string, number> = { avalanche: 0.66, convoi: 0.72, "foule-cri": 0.4, "foule-oh": 0.32, "foule-rire": 0.26, bravo: 0.26, sanglot: 0.32, klaxon: 0.28, moteur: 0.32, montee: 0.3, aspirateur: 0.26, vache: 0.36, pluie: 0.44, "pas-geant": 0.5, tremble: 0.4, western: 0.46, "western-b": 0.46, "western-c": 0.42, regard: 0.44, volet: 0.4, bonk: 0.46, envol: 0.3 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsMarche(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, MAXI[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const eff = q.s6p3; // elle revient avec le marché

  // ---------------------------------------------------------------- Musique : pleine partout, sauf pendant les deux silences
  const base = courbeMarque(fin, [[e.tarif - 0.3, e.tarif + 0.5], [e.neuf - 0.3, q.s4p1], [e.p100 - 0.25, e.p100 + 0.7], [e.vendu - 0.3, e.glisse], [e.tope11 - 0.25, e.tope11 + 0.5], [e.baisse12 - 0.2, fin]]);
  const entree = (x: number) => (x < 1.2 ? Math.max(0.55, base(x)) : base(x));
  const trou = (x: number, a: number, b: number) => (x < a - 0.35 ? 1 : x < a ? (a - x) / 0.35 : x < b ? 0 : Math.min(1, (x - b) / 0.2));
  const coupe = (x: number) => (x < q.s6p1 ? 1 : x < eff - 0.24 ? 1 - 0.7 * ((x - q.s6p1) / (eff - 0.24 - q.s6p1)) : x < eff + 0.04 ? 0 : Math.min(1, (x - eff - 0.04) / 0.2));
  const silences = (x: number) => Math.min(trou(x, e.lunettes, q.s8p1 - 0.1), trou(x, e.duel, e.cadeau), trou(x, e.range + 0.05, e.craque), trou(x, e.baisse12, fin + 9));
  musiqueMarque(c, "rapide", (x) => entree(x) * Math.max(0, coupe(x)) * Math.max(0, silences(x)), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : tout se tait avant l'effet
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= eff - 0.24 && x < eff ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("marche", 0.5, fenetres([[-1, q.s3p1, 0.42], [q.s5p1, e.p100, 0.4], [q.s5p7, q.s6p2, 0.3], [q.s8p1, e.duel, 0.36], [e.duel, e.cadeau, 0.07], [e.cadeau, q.s9p1, 0.42]], fin));
  boucle("classe", 0.5, fenetres([[q.s3p1, q.s4p1, 0.36]], fin));
  boucle("rue", 0.5, fenetres([[q.s4p1, q.s5p1, 0.38], [q.s6p2, q.s8p1, 0.34], [q.s9p1, q.s9p3, 0.36]], fin));
  boucle("maison", 0.5, fenetres([[q.s9p3, fin + 1, 0.36]], fin));

  // ---------------------------------------------------------------- 1 Le prix marqué : premier son, l'avalanche
  J("avalanche", 0, 0.66, { duck: 0.2 }); J("foule-cri", 0.03, 0.4, { duck: 0.3 }); J("envol", 0.1, 0.24); J("roule", 0.75, 0.2);
  J("fouet", q.s1p2 - 0.04, 0.16); J("bonk", e.toc - 0.01, 0.46, { duck: 0.25 }); J("roule", e.toc + 0.3, 0.16); J("fouet", q.s1p3 - 0.05, 0.16); J("oups", q.s1p3 + 0.4, 0.14); J("bonk", e.tac - 0.01, 0.4, { duck: 0.3 }); J("pomme-a", e.tac + 0.3, 0.24);
  // ---------------------------------------------------------------- 2 Toute la ville
  J("fouet", q.s2p1 - 0.05, 0.16); J("hochet", q.s2p1 + 0.06, 0.26); J("troc", e.troc - 0.02, 0.36); J("craie-a", e.troc + 0.16, 0.26); J("caisse", e.troc + 0.42, 0.18);
  J("fouet", q.s2p2 - 0.05, 0.16); J("cloches", q.s2p2 + 0.02, 0.28); J("assiette", e.oui - 0.02, 0.32); J("craie-b", e.oui + 0.04, 0.24);
  J("fouet", q.s2p3 - 0.05, 0.16); J("roucoule", q.s2p3 + 0.02, 0.3); J("moineau", q.s2p3 + 0.28, 0.22); J("croc-a", e.miette - 0.02, 0.34); J("craie-a", e.miette + 0.06, 0.24);
  J("fouet", q.s2p4 - 0.05, 0.14); J("foule-rire", q.s2p4 + 0.15, 0.14); J("etiquette", e.tarif - 0.01, 0.42, { duck: 0.25 }); J("oups", e.tarif + 0.3, 0.24);
  // ---------------------------------------------------------------- 3 Les notes
  J("craie-a", e.n2, 0.32); J("tope", e.n2 + 0.02, 0.2); J("efface", e.n18 - 0.16, 0.22); J("craie-b", e.n18, 0.34); J("foule-oh", e.n18 + 0.18, 0.14, { duree: 0.9 }); J("efface", e.n8 - 0.16, 0.22); J("craie-a", e.n8, 0.32);
  J("pomme-b", e.gomme, 0.2); J("tope", e.tope - 0.01, 0.42, { duck: 0.25 }); J("caisse", e.tope + 0.1, 0.24); J("bravo", e.tope + 0.2, 0.22, { duree: 0.6 }); [0.1, 0.42].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", q.s3p5 + x, 0.18));
  J("chute-note", e.baisse, 0.32, { duck: 0.4 }); J("journal", e.baisse + 0.2, 0.12); [0.4, 0.85, 1.3].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", q.s3p6 + x, 0.14));
  // ---------------------------------------------------------------- 4 Le chien
  J("wouf", q.s4p1 + 0.02, 0.3); J("fouet", q.s4p2 - 0.05, 0.14); J("pointe", q.s4p2 + 0.15, 0.2); J("queue", q.s4p2 + 0.7, 0.14); J("croc-a", e.cr1, 0.36); J("craie-a", e.cr1 + 0.02, 0.18); J("croc-b", e.cr2, 0.36); J("craie-a", e.cr2 + 0.02, 0.18); J("croc-c", e.cr3, 0.38); J("craie-a", e.cr3 + 0.02, 0.18); J("caisse", e.assis + 0.3, 0.26); J("queue", e.assis + 0.35, 0.22);
  // ---------------------------------------------------------------- 5 Un euro, dix, cent
  J("fouet", q.s5p1 - 0.05, 0.16); J("craie-a", q.s5p1 + 0.35, 0.22); J("piece", q.s5p2 + 0.02, 0.34); J("efface", e.p10 - 0.2, 0.26); J("craie-b", e.p10 - 0.02, 0.36); J("zip", e.ok2 + 0.0, 0.32); J("goutte", e.ok2 + 0.5, 0.18);
  J("efface", e.p100 - 0.18, 0.24); J("craie-c", e.p100 - 0.02, 0.38); J("foule-oh", e.p100 + 0.1, 0.32, { duck: 0.35 }); J("eventail", e.p100 + 0.35, 0.22); J("tirelire", q.s5p6 + 0.02, 0.38); J("sanglot", q.s5p7 - 0.02, 0.3); J("secoue", q.s5p7 + 0.1, 0.3); J("tirelire", q.s5p7 + 0.25, 0.22); J("sanglot", q.s5p7 + 1.2, 0.18, { duree: 0.7 });
  // ---------------------------------------------------------------- 6 Mamie : le sol tremble, une pièce, silence… TOUT LE MARCHÉ
  for (let k = 0; k < 3; k++) J("pas-geant", e.pas0 + k / 1.9, 0.38 + 0.05 * k, { duck: 0.3 }); J("tremble", e.pas0, 0.36); J("envol", q.s6p1 + 0.35, 0.22); J("foule-oh", q.s6p1 + 0.55, 0.18, { duree: 0.8 });
  J("fouet", q.s6p2 - 0.05, 0.16); J("roulettes", q.s6p2 + 0.02, 0.14, { duree: 0.6 }); J("piece", q.s6p2 + 0.62, 0.4); J("tourne", q.s6p2 + 0.75, 0.16, { duree: 0.7 }); J("montee", eff - 0.24 - duree("montee"), 0.3, { duck: 0.35 });
  J("convoi", eff - 0.01, 0.72, { duck: 0.1 }); J("vache", eff + 0.62, 0.34); J("manege", eff + 0.45, 0.18); J("klaxon", eff + 1.2, 0.2); J("envol", eff + 0.15, 0.22); J("roulettes", eff + 0.3, 0.18);
  // ---------------------------------------------------------------- 7 Le secret
  J("moteur", q.s7p1 - 0.35, 0.2, { duree: 1.4 }); J("piece", e.rend + 0.55, 0.38); J("vache", q.s7p1 + 1.15, 0.12, { duree: 0.6 }); J("glisse", e.lunettes - 0.12, 0.3); J("regard", e.lunettes + 0.12, 0.42, { duck: 0.2 }); J("western-c", e.lunettes + 0.35, 0.36); J("volet", q.s7p3 + 0.45, 0.2); J("genoux", e.craque7 + 0.22, 0.34); J("cles", e.craque7 + 0.3, 0.26);
  // ---------------------------------------------------------------- 8 Le silence
  J("fouet", q.s8p1 - 0.05, 0.16); J("craie-a", q.s8p1 + 0.3, 0.2); J("glisse", e.duel - 0.15, 0.32); J("western", e.duel + 0.02, 0.46, { duree: Math.max(1, e.cadeau - e.duel - 0.05) }); J("regard", e.duel + 0.1, 0.36, { duck: 0.2 }); J("volet", e.duel + 1.05, 0.3); J("efface", e.p4 - 0.2, 0.3); J("craie-a", e.p4, 0.34); J("herbe", e.p4 + 0.25, 0.2); J("grince", e.p4 + 0.55, 0.22); J("goutte", e.yeux + 0.25, 0.4); J("goutte", e.yeux + 0.9, 0.3); J("volet", e.yeux + 0.62, 0.26); J("efface", e.p2 - 0.2, 0.3); J("craie-a", e.p2, 0.34);
  J("efface", e.cadeau - 0.22, 0.24); J("craie-c", e.cadeau - 0.04, 0.36); J("caisse", e.cadeau + 0.05, 0.38, { duck: 0.25 }); J("pluie", e.cadeau + 0.12, 0.44, { duck: 0.35 }); J("foule-cri", e.cadeau + 0.1, 0.24); J("bravo", e.cadeau + 0.4, 0.18); J("pomme-c", e.cageot, 0.4); J("tope-b", e.cageot + 0.02, 0.24);
  J("genoux", q.s8p5 + 0.24, 0.32); J("cles", e.cles - 0.1, 0.38); J("moteur", e.camion - 0.45, 0.32); J("klaxon", e.camion + 0.85, 0.28); J("roule", q.s8p5 + 0.7, 0.16);
  // ---------------------------------------------------------------- 9 Trop fort… puis papa
  J("fouet-b", q.s9p1 - 0.05, 0.2); J("roulettes", q.s9p1 + 0.05, 0.2); J("roulettes", q.s9p1 + 1.45, 0.16, { duree: 0.6 }); for (let k = 0; k < 4; k++) { const x = Math.ceil(q.s9p1 / 1.05) * 1.05 + 1.05 * k + 0.89; if (x < q.s9p3 - 0.1) J("tope-b", x - 1.05 < q.s9p1 ? x : x - 1.05, 0.2); } J("wouf", q.s9p1 + 0.75, 0.2); J("wouf", q.s9p2 + 0.5, 0.18); J("envol", q.s9p1 + 1.0, 0.16); J("foule-oh", q.s9p1 + 0.7, 0.14, { duree: 0.9 });
  J("pas-a", q.s9p3 + 0.05, 0.22); J("pas-b", q.s9p3 + 0.3, 0.2); J("journal", e.range - 0.1, 0.2); J("craie-c", e.chambre, 0.3); J("oups", e.fige, 0.18);
  // ---------------------------------------------------------------- 10 Le même silence, dans l'autre sens
  J("glisse", e.baisse10 - 0.15, 0.32); J("western-b", e.baisse10 + 0.02, 0.44, { duree: Math.max(1, e.craque - e.baisse10 - 0.1) }); J("regard", e.baisse10 + 0.1, 0.28, { duck: 0.25 }); J("journal", e.tasse - 0.65, 0.24); J("tasse", e.tasse, 0.42, { duck: 0.3 }); J("regard", e.regard + 0.1, 0.44, { duck: 0.2 });
  for (let k = 0; k < 5; k++) { const x = e.pendule - 0.3 + 0.36 * k; if (x < e.craque - 0.1) J(k % 2 ? "tac" : "tic", x, 0.34); } J("goutte", e.sueur + 0.15, 0.4); J("goutte", e.sueur + 0.75, 0.3);
  // ---------------------------------------------------------------- 11 Vendu
  J("foule-rire", e.craque + 0.02, 0.06, { duree: 0.4 }); J("genoux", e.genoux - 0.05, 0.4); J("craie-c", e.genoux + 0.5, 0.2); J("craie-c", e.vaisselle, 0.32); J("assiette", e.vaisselle + 0.3, 0.2); J("craie-b", e.cave, 0.32); J("aspirateur", e.cave - 0.1, 0.26, { duree: 1.1 }); J("pas-a", e.cave + 0.12, 0.18); J("pas-b", e.cave + 0.36, 0.18);
  J("caisse", e.vendu + 0.34, 0.3); J("journal", e.vendu + 0.5, 0.26); J("fouet-b", e.glisse - 0.02, 0.24); J("aiguilles", e.glisse + 0.35, 0.3); J("aiguilles", e.glisse + 1.2, 0.18, { duree: 0.5 }); J("tope", e.tope11 - 0.01, 0.42, { duck: 0.25 }); J("piece", e.tope11 + 0.12, 0.24);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("fouet", q.s12p1 - 0.05, 0.16); J("plumeau", q.s12p1 + 0.08, 0.26); J("pointe", q.s12p1 + 0.3, 0.28); J("plumeau", t(d, 11, 5), 0.18); J("glisse", e.baisse12 - 0.15, 0.32); J("regard", e.baisse12 + 0.1, 0.34); J("tic", e.baisse12 + 0.55, 0.28); J("tac", e.baisse12 + 0.91, 0.26); J("fin", fin - 0.95, 0.3);
  return valides(c.sons);
}
