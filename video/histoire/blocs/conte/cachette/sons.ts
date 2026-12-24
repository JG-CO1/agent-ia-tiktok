/**
 * « La ville qui joue à cache-cache » (humour-cache-cache) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix :
 * elle s'efface quand Gégé tourne la tête (une seconde de silence), retient son souffle avant la vague, et revient avec toute la ville.
 * Bruitages synthétisés (video/public/sfx/cachette/, src/audio/synth-cachette.ts), aucun mot, calés sur les événements de histoire.ts et sur les bornes de plan : aucune seconde en dur.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { E, J_BOUT, J_LAMPE, J_RUE, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/cachette/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { "frigo-ouvre": 0.5, "frigo-ferme": 0.42, claque: 0.46, "chut-ville": 0.44, chut: 0.34, corbeau: 0.42, gronde: 0.46, joie: 0.32, appel: 0.36, montee: 0.28, statue: 0.44, trappe: 0.36, tada: 0.4, bague: 0.3, choeur: 0.24, chat: 0.32, couvercle: 0.24 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCachette(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, fq = e.fc;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Les pas d'un trajet, entre deux instants. */
  const marche = (P: number[], a: number, b: number, vol: number) => P.filter((x) => x > a && x < b).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, vol));

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.CHUT, fq("chut")], [q("trait"), q("combien")], [q("seule"), e.trouvee]]);
  /** Il tourne la tête : plus rien, jusqu'à « Allez-y » ; puis le souffle retenu avant la vague. */
  const coupe = (x: number) => (x > e.tourne0 && x < q("tomber") ? 0 : x >= q("tomber") && x < e.allez ? 0.22 : x > e.pret && x < e.arrive ? 0.1 : x >= e.arrive && x < e.vague - 0.03 ? 0.05 : 1);
  const souffle = (x: number) => (x > e.claque - 0.05 && x < e.claque + 0.4 ? 0.35 : x > e.CHUT - 0.04 && x < fq("chut") ? 0.12 : x > e.tombe && x < e.trouvee - 0.05 ? 0.3 : 1);
  musiqueMarque(c, "rapide", (x) => (x < 1 ? Math.max(0.6, base(x)) : base(x)) * coupe(x) * souffle(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("cuisine", 0.5, fenetres([[-1, q("emmenage"), 0.42], [q("placard"), q("rideau"), 0.16], [q("quoi"), q("lampe"), 0.4]], fin));
  boucle("rue", 0.5, fenetres([[q("emmenage"), q("placard"), 0.5], [q("lampe"), q("bac"), 0.42], [q("bout"), e.tourne0, 0.34], [q("seule"), e.trouvee, 0.3], [q("craie"), fin + 1, 0.34]], fin));
  boucle("averse", 0.5, fenetres([[q("bac"), q("mariee"), 0.4]], fin));
  boucle("mur", 0.5, fenetres([[q("trait"), e.tourne0, 0.4], [e.tourne0, q("tomber"), 0.16], [q("tomber"), e.arrive, 0.36]], fin));
  boucle("foule", 0.5, fenetres([[e.vague + 0.1, q("seule") - 0.1, 0.62]], fin));

  // ---------------------------------------------------------------- 1 Le frigo
  J("frigo-ouvre", 0, 0.5, { duck: 0.8 }); J("buee", 0.06, 0.26); J("yaourt", q("frigo") + 0.34, 0.36); J("fouet", q("naya") - 0.06, 0.26); J("pas-1", q("naya") + 0.3, 0.26); J("pas-2", q("naya") + 0.5, 0.22);
  J("fouet", q("geste") - 0.05, 0.22); J("chut", e.chut - 0.04, 0.34, { duck: 0.65 }); J("laitue", q("geste") + 0.1, 0.24); J("chut", q("compte") + 0.02, 0.32, { duck: 0.6 }); J("yaourt", e.dehors + 0.1, 0.16); J("frigo-ferme", e.ferme + 0.13, 0.42, { duck: 0.4 });
  // ---------------------------------------------------------------- 2 La ville est vide
  marche(pas(J_RUE(d), 0.86), q("emmenage"), q("vide"), 0.24); J("feuilles", q("emmenage") + 0.25, 0.2); J("cligne", q("emmenage") + 0.75, 0.18); J("roulette", e.sac, 0.26); J("cligne", q("vide") + 0.3, 0.2); J("feuilles", e.rentre, 0.24); J("tape", e.rentre + 0.12, 0.2); J("volet", e.rentre + 0.42, 0.22);
  J("couvercle", q("chat") - 0.1, 0.14, { duree: 0.7 }); J("clapet", e.volet - 0.13, 0.38, { duck: 0.35 }); J("chat", e.volet + 0.18, 0.32, { duck: 0.6 }); J("cligne", e.volet + 0.75, 0.16);
  // ---------------------------------------------------------------- 3 Le placard, la chorale
  J("placard", e.placard, 0.34); J("cligne", e.placard + 0.55, 0.18); J("chut", q("pris") + 0.06, 0.24, { duck: 0.6, duree: 0.4 }); J("claque", e.claque, 0.46, { duck: 0.3 }); J("farine", e.claque + 0.03, 0.3);
  J("tapis", q("rideau") + 0.02, 0.2); J("anneaux", e.tire - 0.02, 0.38, { duck: 0.35 }); J("canard", q("rideau") + 1.0, 0.2); J("bulles", q("chorale") + 0.1, 0.22); J("choeur", q("chorale") + 0.05, 0.24, { duck: 0.45 });
  J("chut-ville", e.CHUT - 0.01, 0.44, { duck: 0.85 }); J("canard", e.CHUT + 0.42, 0.16);
  // ---------------------------------------------------------------- 4 La partie
  J("fouet", q("quoi") - 0.05, 0.24); J("tape", e.quoi + 0.24, 0.24); J("laitue", q("partie") + 0.1, 0.22); J("tada", e.partie, 0.22, { duck: 0.35 }); J("yaourt", q("partie") + 1.4, 0.16);
  // ---------------------------------------------------------------- 5 Les autres
  J("tape", q("douze") + 0.05, 0.26); marche(pas(J_LAMPE(d), 0.86), q("lampe"), fq("lampe"), 0.24); J("cligne", e.lampe - 0.3, 0.18); J("fouet", e.lampe - 0.3, 0.16); J("ampoule", e.lampe + 0.2, 0.2);
  J("gouttiere", q("bac"), 0.26); J("diplome", e.bac - 0.12, 0.36); J("gouttiere", q("bac") + 1.0, 0.18); J("ampoule", e.allume, 0.38, { duck: 0.35 }); J("tada", e.allume + 0.06, 0.24, { duck: 0.35 });
  J("rideau", e.voile - 0.02, 0.36); J("soupir", e.voile + 0.45, 0.22); J("bague", q("mariee") + 0.25, 0.12); J("rideau", e.marie - 0.02, 0.36); J("bague", e.bague, 0.3, { duck: 0.35 }); J("feuilles", e.bague + 0.25, 0.18);
  // ---------------------------------------------------------------- 6 Celui qui compte
  marche(pas(J_BOUT(d), 0.86), q("bout"), fq("bout"), 0.26); J("bois", e.voit, 0.18); J("feuilles", q("bout") + 0.7, 0.14); J("soupir", q("gege") + 0.25, 0.16); J("buee", q("gege") + 0.6, 0.18);
  J("craie-1", e.trait1 - 0.12, 0.38, { duck: 0.3 }); J("barbe", e.trait1 + 0.45, 0.16); J("craie-2", e.trait2 - 0.1, 0.38, { duck: 0.3 }); J("bois", e.trait2 + 0.55, 0.16);
  // ---------------------------------------------------------------- 7 Personne m'a dit : le silence, un craquement, un corbeau
  J("pas-1", q("combien") + 0.1, 0.22); J("tape", e.combien, 0.12); J("tete", e.tourne0 + 0.02, 0.3, { duck: 0.7 }); J("corbeau", e.corbeau - 0.2 + 0.0, 0.42, { duck: 0.5 }); J("barbe", e.corbeau + 0.3, 0.14);
  // ---------------------------------------------------------------- 8 Prêt ou pas
  J("pas-2", q("tomber") + 0.12, 0.2); J("pas-1", q("tomber") + 0.55, 0.2); J("soupir", q("tomber") + 0.7, 0.2); J("tape", e.bon, 0.18); J("tete", e.allez, 0.14); J("pas-3", e.allez + 0.2, 0.2);
  J("pas-3", e.pret - 0.02, 0.34); J("pas-4", e.pret + 0.18, 0.32); J("barbe", e.pret + 0.1, 0.22); J("appel", e.arrive, 0.36, { duck: 0.55 }); J("couvercle", e.arrive + 0.25, 0.2, { duree: 0.8 }); J("feuilles", e.arrive + 0.3, 0.24); J("montee", e.vague - 0.08 - duree("montee"), 0.28, { duck: 0.45 });
  // ---------------------------------------------------------------- 9 La vague
  J("gronde", e.vague - 0.01, 0.46, { duck: 0.35 }); J("joie", e.vague + 0.1, 0.32, { duck: 0.4 }); J("couvercle", e.vague + 0.5, 0.14, { duree: 0.6 }); J("volet", e.vague + 0.25, 0.22); J("joie", e.joie, 0.3, { duck: 0.45 });
  J("tronc", e.arbres - 0.04, 0.38, { duck: 0.35 }); J("jaillit", e.arbres + 0.14, 0.34); J("jaillit", e.arbres + 0.5, 0.26); J("notes", e.piano - 0.02, 0.38, { duck: 0.35 }); J("trappe", e.sous - 0.24, 0.36); J("jaillit", e.sous + 0.12, 0.28); J("statue", e.dedans - 0.46, 0.44, { duck: 0.3 }); J("joie", e.dedans + 0.1, 0.26, { duck: 0.45 }); J("jaillit", e.dedans + 0.12, 0.26);
  // ---------------------------------------------------------------- 10 La seule
  J("couvercle", e.tombe + 0.02, 0.24); J("poussiere", e.tombe, 0.26); J("feuilles", q("cachee") + 0.5, 0.12); J("cligne", q("cachee") + 1.0, 0.12); J("tape", e.trouvee, 0.38, { duck: 0.35 }); J("tada", e.trouvee + 0.04, 0.4, { duck: 0.4 });
  // ---------------------------------------------------------------- 11 À elle de compter
  J("donne", e.donne, 0.34); J("barbe", e.donne + 0.35, 0.16); J("soupir", e.lui + 0.35, 0.2); J("recule", q("untrois") + 0.2, 0.26); J("craie-1", e.un - 0.02, 0.26); J("craie-2", e.deux - 0.02, 0.26); J("feuilles", e.deux + 0.2, 0.22); J("cligne", e.deux + 0.55, 0.18); J("craie-1", e.trois - 0.02, 0.26); J("clapet", e.trois + 0.3, 0.2);
  // ---------------------------------------------------------------- 12 Et toi ?
  J("fouet", q("question") + 0.02, 0.2); J("question", t(d, 12, 1) - 0.05, 0.24); J("couvercle", q("question") + 0.7, 0.14, { duree: 0.6 }); J("main", e.barbe - 0.3, 0.34); J("barbe", e.barbe + 0.25, 0.26); J("cligne", fin - 1.15, 0.24); J("feuilles", fin - 0.8, 0.18); J("tada", fin - 0.5, 0.14, { duck: 0.3 });
  return valides(c.sons);
}
