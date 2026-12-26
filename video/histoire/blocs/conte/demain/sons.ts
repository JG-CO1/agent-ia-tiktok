/**
 * Le moi de demain (humour-demain) — bande son. Musique de MARQUE (version rapide, ../marque), un seul appel, baissée sous la voix : elle se coupe NET quand la sœur compte (« Sept ? »),
 * revient d'un coup pour les douze minutes avec un galop de casseroles deux fois plus rapide par-dessus, et se tait avant « J'le fais demain. ».
 * Bruitages synthétisés (video/public/sfx/demain/, src/audio/synth-demain.ts), aucun mot, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { E } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/demain/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { coup: 0.48, "claque-1": 0.42, "claque-2": 0.42, "claque-3": 0.42, cogne: 0.42, saute: 0.44, fige: 0.42, galop: 0.32, volee: 0.26, skate: 0.34, gresille: 0.16, grince: 0.26, ronfle: 0.34, yeux: 0.3, soeur: 0.4, siffle: 0.2 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsDemain(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const pas = (a: number, b: number, pasSec: number, vol: number, n = "pas") => { for (let k = 0, x = a; x < b; k++, x += pasSec) J(n === "pas" ? `pas-${1 + (k % 3)}` : n, x, vol); };

  // ---------------------------------------------------------------- Musique : coupée net sur « Sept ? », reprise au galop, en retrait à la fin
  const reprise = e.ballet - 0.05, base = courbeMarque(fin, [[e.age - 0.4, e.chute], [e.question, fin - 1.2]]);
  const porte = (x: number) => (x > e.sept - 0.06 && x < reprise ? 0 : x >= reprise ? Math.min(1, 0.6 + (x - reprise) / 0.4) : 1);
  musiqueMarque(c, "rapide", (x) => (x < 1 ? Math.max(0.6, base(x)) : base(x)) * porte(x), { duck: 0.6, chute: t(d, 10, 13) });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("cuisine", 0.5, fenetres([[0, e.sept, 0.32], [e.sept, e.ballet, 0.42]], fin));
  boucle("couloir", 0.5, fenetres([[0, q("s3p1"), 0.4], [e.porte4, q("s5p1"), 0.42], [e.jeudi, e.platre + 0.5, 0.36], [e.samedi, q("s7p1"), 0.42], [q("s9p1") + 0.2, e.ballet, 0.34], [q("s10p3"), q("s11p1"), 0.36], [e.porte11, q("s11p3"), 0.46], [e.question, fin + 1, 0.42]], fin));
  boucle("savon", 0.5, fenetres([[q("s9p1"), e.sept - 0.1, 0.42], [e.ballet, q("s10p3"), 0.5]], fin));
  boucle("soir", 0.5, fenetres([[q("s11p1"), fin + 1, 0.42]], fin));

  // ---------------------------------------------------------------- 1 La porte
  J("coup", 0, 0.48, { duck: 0.75 }); J("volet", 0.05, 0.3); J("ampoule", 0.12, 0.22); J("tangue", 0.3, 0.34); J("chausson", 0.55, 0.22); J("chausson", 0.92, 0.22); J("nez", q("s1p2") + 0.02, 0.36, { duck: 0.6 }); J("comment", q("s1p2") + 0.24, 0.24);
  J("page", e.page - 0.04, 0.38); J("colle", e.colle - 0.01, 0.4, { duck: 0.6 });
  // ---------------------------------------------------------------- 2 C'est moi
  J("lui", q("s2p1") + 0.18, 0.2); J("decolle", e.decolle, 0.36); J("glisseassiette", e.glisse, 0.34); J("attrape", e.attrape - 0.01, 0.38); J("glisseassiette", e.relance, 0.22); J("pose", e.repose - 0.01, 0.4); J("tangue", e.repose + 0.1, 0.2); J("moi", e.moi - 0.02, 0.4, { duck: 0.45 }); J("ah", e.ah + 0.1, 0.36);
  // ---------------------------------------------------------------- 3 Les trucs
  J("aveu", e.avoue + 0.1, 0.28); J("manche", q("s3p1") + 0.5, 0.16); J("evier", q("s3p2") + 0.02, 0.36); J("dossier", e.dossier - 0.06, 0.36); J("vide", e.dossier + 0.18, 0.24); J("yaourt", e.yaourt - 0.03, 0.36); J("comment", e.quel - 0.03, 0.3); J("moi", e.quel + 0.3, 0.2);
  J("radiateur", e.bouge - 0.02, 0.4, { duck: 0.35 }); J("chose", e.bouge + 0.2, 0.4, { duck: 0.35 }); J("recule", e.bouge + 0.22, 0.34); J("chose", e.bouge + 0.74, 0.24);
  // ---------------------------------------------------------------- 4 Après-demain
  J("grince", e.porte4 - 0.02, 0.18); J("volet", q("s4p1") + 0.3, 0.32); J("ampoule", q("s4p1") + 0.14, 0.26); pas(e.entre4 - 0.1, q("s4p2") - 0.1, 0.42, 0.24, "pantoufle"); J("oreiller", q("s4p2") + 0.05, 0.28); J("oreiller", t(d, 3, 12) - 0.1, 0.22); J("lui", e.lui1 - 0.12, 0.36); J("lui", e.lui2 - 0.12, 0.38); J("comment", e.lui2 + 0.42, 0.22);
  // ---------------------------------------------------------------- 5 Le plâtre
  J("volet", q("s5p1") + 0.02, 0.32); J("claque-1", e.claque1 + 0.17, 0.42); J("ampoule", e.jeudi - 0.16, 0.24); J("ouvre", e.jeudi - 0.04, 0.32); J("volet", e.jeudi - 0.1, 0.32); J("skate", e.jeudi - 0.08, 0.34); J("siffle", e.jeudi + 0.24, 0.2); J("claque-2", e.claque2 + 0.15, 0.42); J("ouvre", e.vendredi - 0.04, 0.28); J("volet", e.vendredi - 0.08, 0.32); pas(e.vendredi + 0.1, e.platre, 0.36, 0.22);
  J("platre", e.platre - 0.02, 0.38); J("claque-3", e.platre + 0.59, 0.4); J("skate", e.evite - 1.3, 0.3); J("platre", e.evite - 0.02, 0.32); J("comment", e.evite + 0.35, 0.2);
  // ---------------------------------------------------------------- 6 La pancarte
  J("ouvre", e.samedi - 0.02, 0.34); J("volet", e.samedi, 0.32); J("ampoule", e.samedi + 0.02, 0.22); J("cogne", e.cogne - 0.01, 0.42, { duck: 0.35 }); J("passe", e.passe, 0.32); J("leve", e.leve - 0.1, 0.38); J("manche", e.leve + 0.3, 0.2);
  // ---------------------------------------------------------------- 7 On a voté
  J("manche", q("s7p1") + 0.08, 0.2); J("maillet", e.tape1 - 0.01, 0.4, { duck: 0.35 }); J("maillet", e.tape2 - 0.01, 0.38, { duck: 0.4 }); J("vote", e.tape2 + 0.2, 0.28); J("manche", e.faute, 0.24); J("hierindex", e.hier - 0.14, 0.42, { duck: 0.45 }); J("volet", e.hier + 0.1, 0.26);
  // ---------------------------------------------------------------- 8 Hier
  J("nappe", e.nappe - 0.04, 0.38); J("ronfle", e.nappe + 0.45, 0.34, { duck: 0.35 }); J("oeil", e.oeil, 0.36, { duck: 0.35 }); J("croque", e.mange + 0.26, 0.4, { duck: 0.3 }); J("mache", e.mange + 0.4, 0.3, { duck: 0.35 }); J("oeil", e.referme + 0.04, 0.2); J("classique", e.classique - 0.02, 0.36); J("ronfle", e.classique + 0.4, 0.2);
  // ---------------------------------------------------------------- 9 Parfait : plus de musique, on n'entend que les yeux
  J("mousse", q("s9p1") + 0.02, 0.34); J("ouvre", q("s9p1") + 0.18, 0.32); J("volet", q("s9p1") + 0.2, 0.28); J("soeur", q("s9p1") + 0.5, 0.3, { duck: 0.4 }); J("tangue", e.soeur + 0.4, 0.16); J("yeux", e.sept - 0.2, 0.3, { duck: 0.3 }); J("mousse", e.sept + 0.35, 0.16); J("yeux", e.sept + 0.72, 0.26, { duck: 0.3 });
  J("sourire", e.parfait - 0.02, 0.26); J("balais", e.balais - 0.16, 0.4, { duck: 0.4 }); J("siffle", e.balais + 0.75, 0.1);
  // ---------------------------------------------------------------- 10 Douze minutes
  const db = Math.max(0.6, e.fige - e.ballet); J("galop", e.ballet, 0.32, { duck: 0.5, duree: Math.min(duree("galop"), db) }); J("volee", e.ballet + 0.08, 0.26, { duck: 0.5, duree: Math.min(duree("volee"), db - 0.1) }); [0.16, 0.3, 0.42, 0.54, 0.66, 0.78].forEach((x, k) => J(`bulle-${1 + (k % 4)}`, e.ballet + x * db, 0.28)); J("empile", e.fige - 0.5, 0.34);
  J("fige", e.fige - 0.01, 0.42, { duck: 0.45 }); J("brille", e.fige + 0.16, 0.32, { duck: 0.45 }); J("volet", e.fige - 0.2, 0.2); J("brille", e.rien, 0.18); J("bulle-3", e.rien + 0.5, 0.2);
  J("check", e.check + 0.02, 0.4, { duck: 0.45 }); J("calin", e.check + 0.52, 0.32); pas(e.check + 0.1, e.check + 1.2, 0.34, 0.14); J("ouvre", q("s10p3") - 0.02, 0.18);
  // ---------------------------------------------------------------- 11 Soixante-dix ans
  J("gresille", q("s11p1") + 0.06, 0.16); J("volet", q("s11p1") + 0.1, 0.28); J("volet", q("s11p1") + 0.36, 0.28); J("volet", q("s11p1") + 0.62, 0.28); J("volet", q("s11p1") + 0.9, 0.3); J("grince", e.porte11 - 0.08, 0.18); pas(e.porte11 + 0.6, e.age - 0.2, 0.5, 0.24, "pantoufle"); J("ampoule", e.age - 0.1, 0.2); J("gresille", e.age + 0.2, 0.12);
  J("manche", q("s11p3") + 0.02, 0.22); J("lunettes", e.lunettes, 0.34, { duck: 0.4 }); J("vide", t(d, 10, 12) + 0.35, 0.22); J("dents", e.sourire, 0.4, { duck: 0.35 }); J("saute", e.saute - 0.01, 0.44, { duck: 0.35 });
  // ---------------------------------------------------------------- 12 Et toi ?
  J("tetes", e.question + 0.02, 0.32); J("question", e.question + 0.2, 0.24); J("volet", e.question - 0.05, 0.2); J("chose", t(d, 11, 9) + 0.75, 0.2); J("tetes", t(d, 11, 9) + 1.1, 0.14);
  return valides(c.sons);
}
