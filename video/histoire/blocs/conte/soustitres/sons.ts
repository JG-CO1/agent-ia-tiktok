/**
 * « J'ai des sous-titres sous la tête » (soustitres) — bande son. Règle : chaque vérité CLAQUE dans un silence (la musique se creuse juste avant). Musique de
 * MARQUE (version rapide), un seul appel : creusée à chaque révélation, elle s'efface pendant que l'écharpe se déroule, se tait un quart de seconde, repart avec
 * la barre géante ; toute douce sous Lise. Bruitages synthétisés (video/public/sfx/soustitres/, src/audio/synth-soustitres.ts), aucun mot, calés sur histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/soustitres/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const MAXI: Record<string, number> = { geante: 0.74, "claque-geante": 0.55, claque: 0.5, "claque-b": 0.5, "claque-c": 0.5, boing: 0.46, porte: 0.4, crisse: 0.3, klaxon: 0.28, moteur: 0.3, montee: 0.3, "foule-oh": 0.32, envol: 0.32, "rires-classe": 0.28, miaou: 0.42, degonfle: 0.34, file: 0.42, "deplie-lent": 0.42 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsSoustitres(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data }), c = chef(m, d), fin = d.fin, e = E(d);
  const q = new Proxy({} as Record<string, number>, { get: (_o, k) => e.c(k as Parameters<typeof e.c>[0]) });
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, MAXI[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.tapis - 0.35, e.tapis + 0.7], [e.si - 0.3, e.celle + 0.6], [e.envers - 0.35, e.envers + 0.7], [e.file, q.s6p3], [q.s7p2, e.chef + 0.9], [q.s8p3, q.s8p4], [q.s9p2, q.s10p1], [q.s11p1, e.corrige + 0.6], [q.s12p1 + 0.3, e.aussi + 0.6]]);
  const entree = (x: number) => (x < 1.2 ? Math.max(0.55, base(x)) : base(x));
  // elle s'éteint avec l'écharpe qui se déroule ; plus rien juste avant l'effet ; pleine dessous
  const coupe = (x: number) => (x < q.s10p2 ? 1 : x < e.eff - 0.24 ? 1 - 0.75 * ((x - q.s10p2) / (e.eff - 0.24 - q.s10p2)) : x < e.eff + 0.04 ? 0 : Math.min(1, (x - e.eff - 0.04) / 0.2));
  const doux = (x: number) => (x > q.s9p1 && x < q.s9p2 ? 0.7 : x > q.s12p1 && x < q.s12p4 ? 0.65 : 1);
  musiqueMarque(c, "rapide", (x) => entree(x) * Math.max(0, coupe(x)) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : tout se tait avant l'effet
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (x >= e.eff - 0.24 && x < e.eff ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("sdb", 0.5, fenetres([[-1, q.s2p2, 0.36], [q.s13p1, fin + 1, 0.36]], fin));
  boucle("rue", 0.5, fenetres([[q.s2p2, q.s3p1, 0.38], [q.s6p1, q.s7p1, 0.38], [q.s8p2, q.s9p1, 0.36], [q.s10p1, q.s12p1, 0.34], [q.s12p4, q.s13p1, 0.34]], fin));
  boucle("dedans", 0.5, fenetres([[q.s3p1, q.s6p1, 0.32], [q.s7p1, q.s8p2, 0.32]], fin));
  boucle("dore", 0.5, fenetres([[q.s9p1, q.s10p1, 0.42], [q.s12p1, q.s13p1, 0.4]], fin));

  // ---------------------------------------------------------------- 1 La glace
  J("fouet-b", 0, 0.4); J("tremblote", 0.02, 0.34); J("clique", 0.46, 0.28); J("ressort-a", 0.88, 0.22);
  J("chiffon", e.pousse - 0.12, 0.2); J("enfonce", e.pousse, 0.36); J("boing", e.remonte - 0.02, 0.46, { duck: 0.3 }); J("clique", e.remonte + 0.36, 0.22);
  // ---------------------------------------------------------------- 2 Toute la ville
  J("fouet", q.s2p1 - 0.05, 0.18); J("tic", q.s2p1 + 0.42, 0.3); J("clique", q.s2p1 + 0.62, 0.24); J("tremblote", t(d, 1, 4), 0.18, { duree: 0.7 }); J("ressort-b", q.s2p1 + 1.75, 0.2);
  J("porte", e.ouvre - 0.02, 0.4, { duck: 0.35 }); [0.3, 0.55, 0.8].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", e.ouvre + x, 0.24)); J("gargouille", e.ouvre + 0.42, 0.42, { duck: 0.35 });
  J("fouet", q.s2p3 - 0.06, 0.2); [0.15, 0.52, 0.89, 1.26].forEach((x, k) => J(k % 2 ? "pas-b" : "pas-a", q.s2p3 + x, 0.18)); J("secoue", q.s2p3 + 0.2, 0.3); J("claque-c", q.s2p3 + 0.36, 0.2); J("ressort-c", q.s2p3 + 0.95, 0.16);
  // ---------------------------------------------------------------- 3 Tata
  J("clochette", q.s3p1 - 0.05, 0.16); J("bijoux", q.s3p1 + 0.1, 0.26); J("bravo", q.s3p1 + 0.35, 0.24); J("laine", q.s3p1 + 1.35, 0.2); J("bijoux", q.s3p1 + 1.7, 0.18);
  J("claque", e.tapis - 0.01, 0.5, { duck: 0.25 }); J("ressort-b", e.tapis + 0.5, 0.18); J("oups", e.tapis + 0.78, 0.16);
  J("laine", q.s3p3 + 0.1, 0.18); J("pop", q.s3p3 + 0.36, 0.24); J("tic", q.s3p3 + 1.0, 0.24); J("bijoux", q.s3p3 + 1.35, 0.18);
  // ---------------------------------------------------------------- 4 Le prof
  J("craie", q.s4p1, 0.3); J("fouet", q.s4p1 + 0.25, 0.14); J("clique", e.si - 0.02, 0.34); J("claque-b", e.celle - 0.01, 0.48, { duck: 0.25 }); J("ressort-c", e.celle + 0.5, 0.18);
  J("rires-classe", q.s4p3 + 0.02, 0.28); J("paf", q.s4p3 + 0.46, 0.3); J("tic", q.s4p3 + 0.95, 0.2); J("rires-classe", q.s4p3 + 1.35, 0.16, { duree: 0.95 });
  // ---------------------------------------------------------------- 5 La boutique
  J("clochette", q.s5p1 - 0.02, 0.28); J("cintre", q.s5p1 + 0.25, 0.26); J("bravo", q.s5p1 + 0.9, 0.18, { duree: 0.5 });
  J("claque-c", e.envers - 0.01, 0.5, { duck: 0.25 }); J("ressort-a", e.envers + 0.46, 0.18); J("poches", q.s5p3 + 0.22, 0.3); J("poches", q.s5p3 + 0.56, 0.26); J("oups", q.s5p3 + 1.1, 0.26);
  // ---------------------------------------------------------------- 6 Momo
  J("saute", q.s6p1 + 0.05, 0.28); J("saute", q.s6p1 + 0.85, 0.2, { duree: 0.55 });
  J("file", e.file - 0.02, 0.42, { duck: 0.25 }); J("claque-c", e.parti, 0.36); J("papiers", e.file + 0.3, 0.26); J("balance", e.file + 0.62, 0.3); J("tic", q.s6p3 + 0.42, 0.16); J("balance", q.s6p3 + 0.35, 0.22); J("ressort-b", q.s6p3 + 1.3, 0.16);
  // ---------------------------------------------------------------- 7 Le chat
  J("couronne", q.s7p1 + 0.05, 0.26); J("pointe", q.s7p1 + 0.5, 0.16); J("miaou", t(d, 6, 3) - 0.02, 0.4, { duck: 0 }); J("deplie-lent", e.chef - 0.02, 0.42, { duck: 0.2 }); J("couronne", e.chef + 0.62, 0.24); J("choeur", e.chef - 0.1, 0.16);
  // ---------------------------------------------------------------- 8 L'écharpe : cinq tours, cinq notes
  const pas5 = (e.tour1 - e.tour0) / 5; for (let k = 0; k < 5; k++) J(`tour-${k + 1}`, e.tour0 + k * pas5, 0.3); J("serre", e.tour1 - 0.15, 0.32);
  for (let k = 0; k < 9; k++) J(k % 2 ? "robot-b" : "robot-a", q.s8p2 + 0.08 + 0.37 * k, 0.24 - 0.012 * k); J("moteur", q.s8p2, 0.26, { duree: 1.6 }); J("klaxon", q.s8p2 + 0.42, 0.2);
  J("gonfle", e.bosse - 0.05, 0.42, { duck: 0.35 }); J("tic", e.bosse + 0.52, 0.2); J("serre", q.s8p4 + 0.5, 0.2);
  // ---------------------------------------------------------------- 9 Lise
  J("harpe", q.s9p1 - 0.08, 0.36, { duck: 0.4 }); J("battement", q.s9p1 + 0.9, 0.32); J("battement", q.s9p1 + 1.6, 0.3); J("gele", q.s9p2 - 0.05, 0.28); J("battement", q.s9p2 + 0.35, 0.34); J("gonfle", e.bosse2 + 0.05, 0.28); J("tissu-tendu", q.s9p3 - 0.1, 0.36, { duck: 0.35 }); J("battement", q.s9p3 + 0.45, 0.34); J("battement", q.s9p3 + 0.9, 0.36);
  // ---------------------------------------------------------------- 10 Elle glisse, elle se déroule, silence… ELLE JAILLIT
  J("glisse", e.glisse - 0.05, 0.34); J("fouet", e.glisse + 0.35, 0.14); J("laine", e.glisse + 0.75, 0.24); J("deroule", e.tombe - 0.02, 0.36, { duree: Math.max(0.3, e.eff - 0.24 - e.tombe) }); J("montee", e.eff - 0.24 - duree("montee"), 0.3, { duck: 0.35 });
  J("geante", e.eff - 0.01, 0.74, { duck: 0.1 }); J("tombe-laine", e.eff + 0.22, 0.2); J("envol", e.eff + 0.1, 0.32); J("crisse", e.eff + 0.12, 0.3); J("foule-oh", e.eff + 0.24, 0.32); J("klaxon", e.eff + 0.75, 0.24); J("ressort-c", e.eff + 1.15, 0.24);
  // ---------------------------------------------------------------- 11 Une pub
  J("ressort-a", q.s11p1 + 0.35, 0.18); J("oups", q.s11p1 + 0.62, 0.14); J("pointe", q.s11p2 + 0.1, 0.24); J("moulinet", e.corrige - 0.02, 0.44, { duck: 0.3 }); J("claque-geante", e.corrige + 0.33, 0.55, { duck: 0.2 }); J("ressort-c", e.corrige + 0.7, 0.22);
  J("degonfle", e.degonfle - 0.02, 0.34); J("ploc", e.degonfle + 0.52, 0.34); J("clique", e.degonfle + 0.62, 0.2);
  // ---------------------------------------------------------------- 12 Moi aussi
  J("chiffon", q.s12p1 + 0.15, 0.16); J("tic", e.lit, 0.14); J("mini-claque", e.coiffee - 0.01, 0.36, { duck: 0.2 }); J("coeur-a", e.coiffee + 0.3, 0.26); J("battement", e.coiffee + 0.75, 0.28); J("mini-claque", e.aussi - 0.01, 0.38, { duck: 0.2 }); J("coeur-b", e.aussi + 0.12, 0.34); J("souffle", e.souffle + 0.12, 0.34);
  for (let k = 0; k < 7; k++) J(k % 2 ? "pas-b" : "pas-a", q.s12p4 + 0.1 + 0.4 * k, 0.17); J("bijoux", q.s12p4 + 0.9, 0.08); J("ressort-b", q.s12p4 + 1.8, 0.12);
  // ---------------------------------------------------------------- 13 Et toi ?
  J("fouet", q.s13p1 - 0.05, 0.18); J("pointe", q.s13p1 + 0.12, 0.28); J("tic", t(d, 12, 4) + 0.1, 0.18); J("claque", e.com - 0.01, 0.42, { duck: 0.25 }); J("oups", e.voit, 0.26); J("chiffon", e.cache - 0.05, 0.3); J("clique", e.boucle, 0.3); J("fouet", e.boucle - 0.24, 0.3); J("fin", fin - 1.3, 0.24);
  return valides(c.sons);
}
