/**
 * « On paye tout en compliments » (compliments) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix ; elle
 * s'efface quand Lina arrête de chercher, se tait pour le « truc vrai » et la larme, reste absente pendant que la machine tremble, et repart avec la vague.
 * Bruitages synthétisés (video/public/sfx/compliments/, src/audio/synth-compliments.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/compliments/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const MAXI: Record<string, number> = { boum: 0.72, avalanche: 0.5, faux: 0.42, gyro: 0.2, montee: 0.3, tremble: 0.36, jets: 0.32, klaxon: 0.32, sanglot: 0.26, porte: 0.42, larme: 0.4, coeur: 0.36, degonde: 0.42, sting: 0.28 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCompliments(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, MAXI[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : elle s'éteint pour le « truc vrai », et explose avec VRAI
  const base = courbeMarque(fin, [[e.faux, e.faux + 0.9], [e.mite, q.s3p1], [e.piece, e.bord + 0.5], [q.s5p2 + 0.4, q.s5p3], [q.s6p3, q.s6p5]]);
  const entree = (x: number) => (x < 1.2 ? Math.max(0.55, base(x)) : base(x));
  const coupe = (x: number) => (x < q.s7p1 ? 1 : x < q.s7p2 ? 1 - 0.65 * ((x - q.s7p1) / (q.s7p2 - q.s7p1)) : x < q.s7p3 + 0.3 ? 0.35 * Math.max(0, 1 - (x - q.s7p2) / (q.s7p3 + 0.3 - q.s7p2)) : x < e.boum + 0.05 ? 0 : x < e.boum + 0.35 ? (x - e.boum - 0.05) / 0.3 : 1);
  const doux = (x: number) => (x > q.s10p1 && x < q.s11p1 ? 0.7 : 1);
  musiqueMarque(c, "rapide", (x) => entree(x) * Math.max(0, coupe(x)) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : tout se tait un quart de seconde avant VRAI
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.boum - 0.2 && x < e.boum ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("fournil", 0.5, fenetres([[-1, q.s4p4, 0.34], [q.s7p1, q.s7p3, 0.24], [q.s7p3, e.boum - 0.2, 0.15]], fin));
  boucle("rue", 0.5, fenetres([[q.s4p4, q.s6p1, 0.36]], fin));
  boucle("palier", 0.5, fenetres([[q.s6p1, q.s7p1, 0.34]], fin));
  boucle("mie", 0.5, fenetres([[q.s9p2, fin + 1, 0.32]], fin));

  // ---------------------------------------------------------------- 1 T'as d'beaux cheveux
  J("brille", 0, 0.38); J("couine-a", 0.42, 0.24); J("couine-b", 0.95, 0.2); J("tic", 1.38, 0.18);
  J("mouche", q.s1p2 - 0.3, 0.2, { duree: 0.55 }); J("toc-a", e.mouche, 0.14); J("patine", e.mouche + 0.1, 0.34); J("chute-mouche", e.tombe - 0.02, 0.34);
  // ---------------------------------------------------------------- 2 FAUX ! puis la règle du monde
  J("faux", e.faux - 0.01, 0.42, { duck: 0.35 }); J("gyro", e.faux + 0.1, 0.2); J("hoquet", e.faux + 0.35, 0.22); J("toc-b", t(d, 1, 4) - 0.02, 0.3);
  J("hoquet", q.s2p2 - 0.05, 0.2); J("whoosh", q.s2p2 + 0.12, 0.12); J("tic", t(d, 1, 12) + 0.05, 0.14);
  J("avale", e.vrai - 0.42, 0.28); J("vrai", e.vrai - 0.01, 0.36); J("caisse", e.vrai + 0.14, 0.26); J("whoosh", e.donne - 0.4, 0.26); J("croque", e.donne - 0.02, 0.36); J("hourra", e.vrai + 0.12, 0.17); J("applaus", e.donne + 0.1, 0.13);
  J("pose", q.s2p4 + 0.2, 0.16); J("fermoir", e.mite - 0.14, 0.38); J("mite", e.mite + 0.05, 0.3); J("triste", e.mite + 0.28, 0.24);
  // ---------------------------------------------------------------- 3 Deux compliments. Des vrais.
  J("toc-a", q.s3p1 + 0.25, 0.22); J("croque", q.s3p1 + 0.55, 0.2); J("tic", t(d, 2, 3) - 0.02, 0.24); J("tic", t(d, 2, 3) + 0.16, 0.24); J("sting", e.vrais + 0.32, 0.24);
  J("goutte", q.s3p2 + 0.35, 0.2); J("pizz", q.s3p2 + 0.75, 0.2); J("goutte", q.s3p2 + 1.3, 0.18); J("pizz", q.s3p2 + 1.55, 0.2); J("whoosh", e.montre - 0.05, 0.2); J("degonde", e.degonde - 0.02, 0.4, { duck: 0.3 }); J("hoquet", e.degonde + 0.16, 0.18);
  J("cliquette", q.s3p3 - 0.1, 0.22, { duree: 0.4 }); J("piece-sort", e.piece - 0.1, 0.34); J("piece-roule", e.piece + 0.14, 0.32, { duree: Math.max(0.3, e.bord - e.piece - 0.12), duck: 0.35 }); J("piece-tombe", e.bord + 0.2, 0.34);
  // ---------------------------------------------------------------- 4 Mamie Rose
  J("clochette", q.s4p1 - 0.1, 0.26); [0.12, 0.42, 0.72, 1.02].forEach((x, k) => J(k % 2 ? "talon-b" : "talon-a", q.s4p1 + x, 0.3 - 0.03 * k)); J("paillettes", q.s4p1 + 0.3, 0.22);
  J("applaus", q.s4p1 + 0.55, 0.16); J("toc-b", e.accoude + 0.02, 0.24); J("extase", t(d, 3, 6), 0.16); J("paillettes", t(d, 3, 10) + 0.4, 0.2); J("vrai", t(d, 3, 10) + 0.55, 0.22); J("caisse", t(d, 3, 10) + 0.8, 0.18);
  J("sanglot", e.pleure - 0.05, 0.22); J("jets", e.pleure + 0.05, 0.32); J("jets", e.pleure + 0.95, 0.24, { duree: 0.9 });
  J("roulettes", e.pousse + 0.05, 0.34); J("lunettes", e.lunettes + 0.14, 0.38, { duck: 0.35 });
  J("caddie", q.s4p4 - 0.05, 0.28); J("klaxon", q.s4p4 + 0.12, 0.28); J("caddie", q.s4p4 + 1.35, 0.2); J("paillettes", e.milliard - 0.1, 0.24); J("caisse", e.milliard + 0.3, 0.22); J("applaus", q.s4p4 + 0.45, 0.15); J("applaus", q.s4p4 + 1.6, 0.13); J("hourra", e.milliard + 0.06, 0.2);
  // ---------------------------------------------------------------- 5 Kévin critique tout
  J("sting", q.s5p1 + 0.1, 0.2); J("soupir", q.s5p1 + 0.75, 0.16); [0.35, 0.85, 1.35].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", q.s5p1 + x, 0.1 - 0.02 * k)); J("tampon", e.colle1 - 0.02, 0.38); J("roucoule", e.colle1 + 0.28, 0.32); J("soupir", t(d, 4, 6) + 0.35, 0.18);
  J("carton", q.s5p2 + 0.02, 0.28); J("ronfle", e.dort + 0.35, 0.28); J("carton", q.s5p3 + 0.05, 0.2); J("tampon", e.colle2 - 0.02, 0.38); J("triste", t(d, 4, 18) + 0.35, 0.22);
  // ---------------------------------------------------------------- 6 Le loyer
  J("papier", q.s6p1 + 0.05, 0.3); J("goutte", q.s6p1 + 1.0, 0.16); J("papier", t(d, 5, 5), 0.18); J("porte", e.ouvre - 0.03, 0.42, { duck: 0.35 });
  J("sting", q.s6p2 + 0.12, 0.26); J("talon-a", q.s6p2 + 0.72, 0.2); J("talon-a", q.s6p2 + 0.94, 0.2);
  J("goutte", q.s6p3 + 0.3, 0.2); J("pizz", q.s6p3 + 0.75, 0.2);
  J("oreille-a", e.oreille1 + 0.3, 0.32); J("oreille-b", e.oreille2 + 0.36, 0.32); J("tic", e.oreille2 + 0.86, 0.12); J("flatte", e.oreille2 + 0.75, 0.3); J("extase", e.oreille2 + 1.1, 0.1);
  J("brille", q.s6p5 + 0.05, 0.22); J("goutte", q.s6p5 + 0.42, 0.18); J("soupir", e.ferme + 0.15, 0.2);
  // ---------------------------------------------------------------- 7 Un truc vrai : presque plus un bruit
  J("clochette", e.entre - 0.02, 0.24); [0.3, 0.66, 1.02, 1.38].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", e.entre + x, 0.2 - 0.02 * k)); J("pose", e.pose - 0.02, 0.32); J("chiffon", q.s7p2 - 0.05, 0.22);
  J("larme", e.larme + 0.1, 0.4, { duck: 0.35 }); J("tic", e.larme + 0.45, 0.14);
  // ---------------------------------------------------------------- 8 VRAI, l'avalanche
  J("cliquette", e.tremble - 0.02, 0.18); J("tremble", e.boum - 0.21 - duree("tremble"), 0.36, { duck: 0.35 }); J("montee", e.boum - 0.21 - duree("montee"), 0.28, { duck: 0.35 });
  J("boum", e.boum - 0.01, 0.72, { duck: 0.1 }); J("bond", e.saut - 0.02, 0.36, { duck: 0.2 }); J("hoquet", e.boum + 0.3, 0.2); J("hourra", e.surf + 0.12, 0.16); J("avalanche", e.vague - 0.12, 0.5, { duck: 0.45 }); J("croque", e.surf - 0.12, 0.34);
  J("glisse", e.surf + 0.05, 0.3); [0.42, 0.62, 1.0].forEach((x, k) => J("croque", e.surf + x, 0.24 - 0.03 * k)); J("sel", e.surf + 0.5, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- 9 La monnaie
  J("retombe", e.finVague - 0.05, 0.36); J("pop", e.tete - 0.03, 0.36); J("piece-sort", e.tete + 0.42, 0.26); J("croissant", e.finVague + 0.95, 0.22);
  J("croque", q.s9p3 + 0.1, 0.12); J("pizz", e.lina + 0.42, 0.16);
  // ---------------------------------------------------------------- 10 Pas d'poche assez grande
  J("coeur", e.serre - 0.02, 0.32); J("battement", e.serre + 0.45, 0.32); J("battement", e.serre + 1.2, 0.3); J("paillettes", e.grande + 0.15, 0.22); J("extase", e.grande + 0.3, 0.12);
  // ---------------------------------------------------------------- 11 Et toi ?
  J("whoosh", q.s11p1 - 0.05, 0.16); J("brille", e.toi - 0.05, 0.2); J("whoosh", e.pluie - 0.4, 0.16); J("croissant", e.pluie - 0.02, 0.32); J("applaus", e.pluie + 0.22, 0.11); J("croissant", t(d, 10, 10) + 0.12, 0.14); J("fin", fin - 1.2, 0.3);
  return valides(c.sons);
}
