/**
 * « Cette année, le sapin de Noël… c'est MOI » (sapin) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, toujours baissée sous
 * la voix ; elle s'efface pendant l'inspiration, se tait dans le silence d'avant l'éternuement et après, et ne revient qu'avec « Bon. ». Bruitages
 * synthétisés (video/public/sfx/sapin/, src/audio/synth-sapin.ts), aucun mot, calés sur les événements de histoire.ts et les vrais instants de l'image.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { cadeaux } from "./acteurs";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/sapin/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { atchoum: 0.72, zap: 0.42, montee: 0.28, inspire: 0.42, hourra: 0.34, "pluie-verre": 0.42, date: 0.42, porte: 0.42, sting: 0.3, "miaou-vol": 0.32, grue: 0.3 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3)))), pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsSapin(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : elle retient son souffle avec Kenza, se tait, revient avec « Bon. »
  const base = courbeMarque(fin, [[e.clignotes, e.zap], [q.s6p4, e.fc("s6p4")], [q.s8p1, e.beau], [e.feuilles, q.s11p1]]);
  const entree = (t: number) => (t < 1.2 ? Math.max(0.55, base(t)) : base(t));
  const coupe = (t: number) => (t < q.s8p4 ? 1 : t < e.inspire + 0.5 ? 0.35 : t < e.silence ? 0.35 * (1 - (t - e.inspire - 0.5) / (e.silence - e.inspire - 0.5)) : t < e.bon + 0.55 ? 0 : t < e.bon + 1.4 ? (t - e.bon - 0.55) / 0.85 : 1);
  musiqueMarque(c, "rapide", (t) => entree(t) * Math.max(0, coupe(t)), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : tout se tait entre l'inspiration et l'éternuement
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.silence && x < e.boum ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("salon", 0.5, fenetres([[-1, q.s3p1, 0.34], [q.s3p1, q.s8p1, 0.22]], fin));
  boucle("nuit", 0.5, fenetres([[q.s8p1, e.silence, 0.32], [e.finBoum, e.janvier, 0.34]], fin));
  boucle("rue", 0.5, fenetres([[e.janvier, fin + 1, 0.42]], fin));
  boucle("courant", 0.3, fenetres([[-1, q.s2p1, 0.16], [e.zap + 0.6, e.fc("s6p4"), 0.13], [q.s7p1, e.silence, 0.1]], fin));

  // ---------------------------------------------------------------- 1 Le sapin, c'est moi
  J("grelots", 0, 0.38); J("claque", 0.05, 0.28); J("ampoules", 0.2, 0.28); J("oooh", 0.35, 0.18);
  J("boule-a", 1.35, 0.18); J("ampoules", 1.75, 0.16);
  J("branches", q.s1p2 - 0.02, 0.26); J("tadam", e.moi - 0.06, 0.26); J("boule-b", q.s1p2 + 0.4, 0.22);
  // ---------------------------------------------------------------- 2 Le tirage au sort
  J("secoue", q.s2p1 + 0.05, 0.32); J("pizz", q.s2p1 + 2.0, 0.22); J("tic", q.s2p1 + 2.35, 0.16);
  J("whoosh", q.s2p2 - 0.12, 0.12); J("papiers", e.triche - 0.02, 0.36); J("sting", e.triche + 0.42, 0.2);
  J("papiers", e.pioche + 0.1, 0.22, { duree: 0.45 }); J("ticket", e.sort - 0.02, 0.34); J("hourra", e.revele + 0.1, 0.32, { duck: 0.4 }); J("soupir", e.revele + 0.5, 0.2);
  J("diapo-1", q.s2p4 - 0.02, 0.36); J("diapo-2", q.s2p4 + 0.27, 0.36); J("diapo-3", q.s2p4 + 0.57, 0.38);
  // ---------------------------------------------------------------- 3 « Tu clignotes »
  [0.12, 0.4, 0.68, 0.96].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", q.s3p1 + x, 0.2 - 0.02 * k));
  J("chut", e.parles - 0.08, 0.24); J("branches", e.parles + 0.35, 0.16);
  J("fiche", q.s3p2 + 0.1, 0.24); J("clin", e.clignotes + 0.1, 0.16);
  J("branches", q.s3p3 + 0.12, 0.2); J("fiche", e.zap - 0.12, 0.34, { duck: 0.3 });
  J("zap", e.zap - 0.01, 0.42, { duck: 0.35 }); J("grelots", e.zap + 0.05, 0.26); J("gresille", e.zap + 0.7, 0.24);
  J("fumee", q.s3p4 - 0.04, 0.24);
  for (let k = 0; k < 7; k++) J(k % 2 ? "cligne-b" : "cligne-a", q.s3p4 + 0.22 + 0.24 * k, 0.26 - 0.015 * k, { duck: 0.4 });
  // ---------------------------------------------------------------- 4 Le chat
  J("patounes", q.s4p1 + 0.15, 0.16); J("miaou", q.s4p1 + 0.65, 0.2); J("patounes", e.saut - 0.62, 0.24);
  J("bond", e.saut - 0.02, 0.34); J("branches-fort", e.saut + 0.28, 0.36); J("griffes", e.saut + 0.5, 0.26); J("boule-c", e.saut + 0.46, 0.2);
  J("patounes-vite", q.s4p2 - 0.05, 0.24, { duree: 0.45 }); J("grelot", e.tete - 0.02, 0.28); J("etoile-tombe", e.pousse, 0.36); J("miaou-fier", e.pousse + 0.34, 0.26);
  J("griffes", e.griffe - 0.04, 0.38); J("boule-a", e.griffe + 0.2, 0.2); J("branches", e.griffe + 0.3, 0.22);
  // ---------------------------------------------------------------- 5 L'arrosoir
  J("metal", q.s5p1 + 0.12, 0.26); J("metal", e.verse - 0.72, 0.2); J("eau", e.verse - 0.02, 0.36); J("joues", e.verse + 0.42, 0.26); J("jet", e.jet - 0.03, 0.4, { duck: 0.4 });
  // ---------------------------------------------------------------- 6 Les cadeaux
  J("ruban", q.s6p1 + 0.05, 0.22);
  cadeaux(d).forEach((g, i) => J(["cadeau-a", "cadeau-b", "cadeau-c"][i % 3], g.t0 - 0.01, 0.3 - 0.008 * i, { duck: 0.45 }));
  J("ruban", q.s6p2 + 0.3, 0.16); J("ruban", q.s6p2 + 0.95, 0.15); J("whoosh", q.s6p2 + 1.45, 0.16); J("grelot", q.s6p2 + 2.0, 0.24); J("clin", q.s6p2 + 2.2, 0.16);
  J("sting", q.s6p3 + 0.75, 0.2); J("whoosh", e.lancer - 0.08, 0.24); J("cadeau-b", e.lancer + 0.4, 0.34); J("miaou-fier", e.lancer + 0.52, 0.28); J("ruban", e.lancer + 0.95, 0.24);
  J("ampoule-meurt", e.meurt - 0.03, 0.34, { duck: 0.3 }); J("triste", e.meurt + 0.42, 0.26); J("boule-c", q.s6p4 + 0.2, 0.14);
  // ---------------------------------------------------------------- 7 Elle penche
  J("clin", q.s7p1 + 0.12, 0.22); J("pizz", q.s7p1 + 0.6, 0.18); J("branches", q.s7p1 + 1.05, 0.14);
  J("lame", e.scie - 0.06, 0.32); J("boule-b", e.scie + 0.35, 0.18);
  J("scie", q.s7p2 - 0.05, 0.28, { duree: 0.42 }); J("boing", e.bondit - 0.01, 0.38, { duck: 0.4 }); J("terre", e.bondit + 0.04, 0.34); J("grelots", e.bondit + 0.24, 0.26); J("branches-fort", e.bondit + 0.3, 0.2);
  // ---------------------------------------------------------------- 8 Le nez, l'inspiration, le silence… et l'éternuement
  [0.05, 0.55, 1.05, 1.55].forEach((x, k) => J(k % 2 ? "tic-tac-b" : "tic-tac-a", q.s8p1 + x, 0.32 - 0.04 * k, { duck: 0.35 }));
  J("oooh", q.s8p2 + 0.1, 0.26); J("grelot", e.beau + 0.5, 0.16);
  J("demange", q.s8p3 + 0.5, 0.26); J("demange-b", q.s8p3 + 1.15, 0.3); J("demange", q.s8p3 + 1.75, 0.3); J("demange-b", q.s8p3 + 2.15, 0.26);
  J("sting", q.s8p4 + 0.08, 0.24); J("tic-tac-a", q.s8p4 + 0.8, 0.22); J("branches", q.s8p4 + 1.0, 0.2);
  J("inspire", e.silence - duree("inspire") + 0.01, 0.42, { duck: 0.25 }); J("montee", e.silence - duree("montee") + 0.01, 0.26, { duck: 0.35 });
  J("atchoum", e.boum - 0.09, 0.72, { duck: 0.1 });
  J("miaou-vol", e.boum + 0.22, 0.3, { duck: 0.2 }); J("siffle-a", e.boum + 0.24, 0.26); J("plante", e.boum + 0.41, 0.36); J("siffle-b", e.coupeFamille - 0.08, 0.32); J("siffle-a", e.coupeFamille + 0.12, 0.22);
  J("pluie-verre", e.coupeFamille - 0.2, 0.4, { duree: 1.2 }); J("pop", e.nez - 0.01, 0.42); J("ploc", e.buche + 0.09, 0.42); J("grelot", e.finBoum + 0.02, 0.2);
  J("roule", e.finBoum + 0.05, 0.3, { duck: 0.45 });
  // ---------------------------------------------------------------- 9 « Bon. »
  J("whoosh", t(d, 8, 1) - 0.16, 0.26, { duree: 0.45 }); J("tic", t(d, 8, 1) + 0.1, 0.22); J("boule-c", e.bon + 1.35, 0.16); J("grelot", q.s9p2 + 0.12, 0.18); J("miaou", q.s9p2 + 0.75, 0.16);
  J("branches-fort", e.ah - 0.02, 0.3); J("whoosh", e.ah - 0.1, 0.16); J("grelots", e.ah + 0.85, 0.16); J("boule-a", e.ah + 1.25, 0.16);
  // ---------------------------------------------------------------- 10 Le pire : le 6 janvier
  J("tic-tac-a", q.s10p1 + 0.1, 0.16); J("tic-tac-b", q.s10p1 + 1.1, 0.14); J("branches", q.s10p1 + 0.65, 0.16); J("boule-b", q.s10p1 + 1.7, 0.12);
  J("pages", e.feuilles - 0.03, 0.4, { duck: 0.4 }); J("date", e.feuilles + 0.9, 0.34);
  J("porte", e.janvier - 0.03, 0.42, { duck: 0.35 }); J("racle", e.janvier + 0.2, 0.26); J("corneille", e.janvier + 0.75, 0.24);
  // ---------------------------------------------------------------- 11 Le trottoir
  J("branches", q.s11p1 + 0.05, 0.22); J("grelot", q.s11p1 + 0.6, 0.12); J("soupir", q.s11p1 + 1.0, 0.18);
  J("grue", q.s11p2 - 0.04, 0.3, { duck: 0.4 }); J("camion", q.s11p2 + 0.1, 0.22);
  // ---------------------------------------------------------------- 12 La question
  J("branches", q.s12p1 + 0.1, 0.18); J("cligne-b", q.s12p1 + 1.3, 0.12); J("corneille", q.s12p1 + 1.7, 0.1);
  J("grelot", e.chute - 0.04, 0.22); J("boule-tombe", e.chute + 0.37, 0.4, { duck: 0.3 }); J("fin", fin - 0.92, 0.28);
  return valides(c.sons);
}
