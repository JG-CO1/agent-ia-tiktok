/**
 * « Les objets ont la rage » (humour-objets) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix : elle se coupe net quand
 * la porte claque, quand tout le salon regarde Nour, retient son souffle avant le dégivrage et s'adoucit pour les excuses.
 * Bruitages synthétisés (video/public/sfx/objets/, src/audio/synth-objets.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, J_COULOIR, J_RUE, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/objets/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { craque: 0.6, cascade: 0.42, claque: 0.46, montee: 0.3, sonnerie: 0.32, ecrase: 0.42, larsen: 0.14, bouilloire: 0.16, choc: 0.36, regards: 0.34, grele: 0.3, pois: 0.26, suspens: 0.18, public: 0.26, porte: 0.34 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsObjets(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const porteT = t(d, 0, 1) + 0.12;

  // ---------------------------------------------------------------- Musique : elle s'efface pour la réunion, se tait avant le dégivrage
  const base = courbeMarque(fin, [[porteT, porteT + 0.5], [q("s8p2") - 0.1, q("s8p3") + 0.2], [e.fige, e.saute], [q("s11p1"), q("s11p3") - 0.1]]);
  const souffle = (x: number) => (x > e.craque - 0.3 && x < e.craque ? 0 : x >= e.craque && x < e.craque + 0.25 ? (x - e.craque) / 0.25 : 1), doux = (x: number) => (x > q("s10p1") && x < q("s11p2") ? 0.7 : 1), entree = (x: number) => (x < 1 ? Math.max(0.5, base(x)) : base(x));
  musiqueMarque(c, "rapide", (x) => entree(x) * souffle(x) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : tout retient son souffle un quart de seconde avant que ça lâche
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.craque - 0.25 && x < e.craque ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("nuit", 0.5, fenetres([[-1, q("s3p1"), 0.42], [q("s4p1"), q("s5p1"), 0.24], [q("s7p1"), q("s8p1"), 0.2], [q("s8p2"), e.craque - 0.25, 0.32]], fin));
  boucle("ville", 0.5, fenetres([[q("s3p1"), q("s3p3"), 0.44]], fin));
  boucle("maison", 0.5, fenetres([[q("s3p3"), q("s4p1"), 0.3], [q("s5p1"), q("s7p1"), 0.34], [q("s8p1"), q("s8p2"), 0.3]], fin));
  boucle("eau", 0.5, fenetres([[e.craque + 0.6, fin + 1, 0.44]], fin));

  // ---------------------------------------------------------------- 1 ENCORE TOI ?!
  J("ouvre", 0, 0.4); J("hoquet", 0.16, 0.28); J("cuillere", e.lache + 0.26, 0.34); J("grince-1", 0.62, 0.2); J("claque", porteT, 0.46, { duck: 0.35 }); J("glacons-1", porteT + 0.12, 0.2);
  J("choc", q("s1p2") - 0.02, 0.24); J("ferme-doux", q("s1p2") + 0.13, 0.34); J("craie", e.baton - 0.05, 0.4); J("tape-pied", t(d, 0, 8) + 0.12, 0.24); J("tape-pied", t(d, 0, 8) + 0.34, 0.24); J("glacons-2", t(d, 0, 8) + 0.3, 0.16);
  // ---------------------------------------------------------------- 2 Mon frigo m'parle. Y'a rien là-d'dans.
  J("clayette", q("s2p1") + 0.5, 0.2); J("glacons-1", t(d, 1, 4) + 0.2, 0.2); J("tape-pied", t(d, 1, 4) + 0.5, 0.18);
  J("ouvre", e.ouvre, 0.34); J("grince-2", e.ouvre + 0.05, 0.2); J("clayette", t(d, 1, 9), 0.18); J("glacons-2", q("s2p3") + 0.02, 0.16); J("citron", e.tourne - 0.02, 0.36); J("sting", t(d, 1, 15) + 0.35, 0.22, { duree: 0.7 });
  // ---------------------------------------------------------------- 3 En ville, les objets parlent
  pas(J_RUE(d)).filter((x) => x > q("s3p1") && x < q("s3p3")).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, 0.2));
  J("metal", e.cancan - 0.05, 0.24); J("chuchote", e.cancan + 0.25, 0.32); J("chuchote", e.cancan + 1.1, 0.2, { duree: 0.7 }); J("fige", q("s3p3") - 0.35, 0.3);
  J("yeux", q("s3p3") + 0.12, 0.28); pas(J_COULOIR(d)).filter((x) => x > q("s3p3") && x < q("s4p1")).forEach((x, k) => J(`chausson-${1 + (k % 2)}`, x - 0.01, 0.24)); J("choc", t(d, 2, 17) + 0.05, 0.26); J("chuchote", q("s4p1") - 0.75, 0.16, { duree: 0.6 });
  // ---------------------------------------------------------------- 4 Le canapé
  J("affaisse", q("s4p1") + 0.02, 0.36); J("hoquet", q("s4p1") + 0.5, 0.18); J("grince-3", q("s4p2") - 0.3, 0.18); J("ressort", e.ressort, 0.4, { duck: 0.4 }); J("miettes", e.ressort + 0.1, 0.32);
  J("affaisse", e.leve, 0.18, { duree: 0.5 }); J("pouf", e.pouf, 0.36); J("miettes", e.pouf + 0.2, 0.26);
  // ---------------------------------------------------------------- 5 La chaussette
  J("etire", q("s5p1") - 0.05, 0.28); J("balance", q("s5p1") + 0.55, 0.2); J("goutte", q("s5p1") + 0.95, 0.18); J("etire", e.crie1 - 0.1, 0.2); J("etire", e.etire, 0.36, { duck: 0.4 }); J("hoquet", e.etire + 0.3, 0.18);
  J("sifflote", q("s5p3") + 0.05, 0.26); J("slurp", e.slurp, 0.38); J("capuche", e.capuche, 0.28); J("sanglot", t(d, 4, 17) + 0.5, 0.2); J("goutte", t(d, 4, 18) + 0.4, 0.16);
  // ---------------------------------------------------------------- 6 La brosse
  J("projos", q("s6p1") - 0.02, 0.36); J("public", q("s6p1") + 0.05, 0.26); J("larsen", e.noir - 0.45, 0.12); J("projos", e.noir - 0.02, 0.3, { duree: 0.2 }); J("poils", e.noir + 0.04, 0.32); J("goutte", t(d, 5, 5) - 0.05, 0.14); J("vexee", t(d, 5, 6) + 0.42, 0.28);
  // ---------------------------------------------------------------- 7 Le réveil
  J("sonnerie", e.sonne, 0.32, { duck: 0.3, duree: Math.max(0.3, e.tape - e.sonne) }); J("tictac", e.sonne + 0.1, 0.18, { duree: 0.6 }); J("ecrase", e.tape - 0.02, 0.42, { duck: 0.35 }); J("las", e.soupir - 0.55, 0.24); J("tictac", e.soupir + 0.1, 0.16);
  // ---------------------------------------------------------------- 8 Ils sont en réunion
  J("chuchote", q("s8p1") + 0.1, 0.26); J("scotch", q("s8p1") + 0.35, 0.2); [0.55, 0.95].forEach((x, k) => J(`chausson-${1 + k}`, q("s8p1") + x, 0.22)); J("porte", e.entre, 0.34); J("regards", q("s8p2") + 0.02, 0.34);
  J("clic", e.lampe, 0.34); J("choc", e.lampe + 0.1, 0.2); J("hoquet", e.moi + 0.1, 0.24); J("choc", e.moi + 0.02, 0.3);
  J("tape-pied", q("s8p4") + 0.12, 0.26); J("clayette", t(d, 7, 12) + 0.3, 0.18); J("suspens", e.fige, 0.18, { duree: Math.max(0.3, e.saute - e.fige) }); J("grince-3", e.fige + 0.1, 0.16); J("chaise", e.saute + 0.25, 0.3);
  // ---------------------------------------------------------------- 9 Douze ans qu'on bosse
  J("glacons-1", t(d, 8, 0), 0.18); J("goutte", t(d, 8, 5), 0.18); J("tremble", t(d, 8, 7) + 0.05, 0.16); J("grince-1", t(d, 8, 9) - 0.15, 0.18); J("tictac", t(d, 8, 11) + 0.45, 0.24); J("chausson-1", e.pieds, 0.2); J("bouilloire", t(d, 8, 11) + 0.6, 0.12);
  // ---------------------------------------------------------------- 10 Merci
  J("grince-2", q("s10p1") + 0.3, 0.14); J("capuche", q("s10p1") + 1.0, 0.16);  J("chaise", q("s10p2") - 0.35, 0.24); J("tapote", e.m1 - 0.02, 0.28); J("coeur", e.m1 + 0.3, 0.26); J("tapote", e.m2 - 0.02, 0.26); J("affaisse", e.m2 + 0.15, 0.2); J("coeur", e.m2 + 0.35, 0.22); J("poils", e.m3 + 0.1, 0.24); J("larsen", e.micro + 0.3, 0.12); J("public", e.micro + 0.5, 0.2); J("fond", e.micro + 0.65, 0.26);
  // ---------------------------------------------------------------- 11 C'est l'dégivrage !
  J("goutte", e.goutte, 0.36, { duck: 0.35 }); J("filet", e.pleure + 0.3, 0.24); J("renifle", e.pleure + 0.75, 0.24); J("tremble", e.nie - 0.05, 0.34); J("montee", e.craque - 0.26 - duree("montee"), 0.3, { duck: 0.35 });
  J("craque", e.craque - 0.01, 0.6, { duck: 0.15 }); J("cascade", e.craque + 0.12, 0.42, { duck: 0.4 }); J("grele", e.craque + 0.25, 0.3); J("pois", e.craque + 0.5, 0.26); J("parapluie", e.craque + 0.75, 0.28); J("glacons-2", e.craque + 1.2, 0.2);
  // ---------------------------------------------------------------- 12 Tiens, prends mon yaourt
  J("renifle", e.renifle, 0.24); J("filet", e.renifle + 0.7, 0.18); J("clayette", e.tend, 0.26); J("fond", e.tend + 0.3, 0.2); J("tinte", e.cuillere + 0.05, 0.3); J("opercule", e.pardon - 0.08, 0.4, { duck: 0.35 }); J("choc", e.pardon + 0.55, 0.24);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("goutte", e.regard + 0.1, 0.2); J("yeux", e.regard + 0.3, 0.26); J("question", t(d, 12, 1) + 0.1, 0.24); J("ferme-doux", e.ferme, 0.34); J("glacons-1", e.ferme + 0.7, 0.18); J("goutte", fin - 0.9, 0.16);
  return valides(c.sons);
}
