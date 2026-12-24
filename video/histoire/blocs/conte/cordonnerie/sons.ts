/**
 * « Mes chaussures marchent toutes seules… » (cordonnerie-soeur) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle s'efface quand
 * les baskets se posent dans les empreintes (clé dans une serrure, silence), retient son souffle avant « tous les matins », puis revient toute douce sous les saisons.
 * Bruitages synthétisés (video/public/sfx/cordonnerie/, src/audio/synth-cordonnerie.ts), aucun mot ; chaque pas est calé sur les vrais appuis des pieds (`pas`), chaque geste sur `E(d)`.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, E6, EA, EG, EM, J_ARBRE, J_CACHE, J_COIN, J_COIN2, J_COLL, J_DEM, J_ENTRE, J_FILLE, J_P1, J_P2, J_P3, J_PART, J_Q1, J_Q2, mel, pas, t, type Plan } from "./histoire";
import type { Trajet } from "../physique/mouvement";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/cordonnerie/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { crisse: 0.6, derape: 0.42, marteau: 0.5, demarre: 0.44, accelere: 0.4, aboie: 0.3, sonnette: 0.36, montee: 0.24, assise: 0.36, joie: 0.2, oh: 0.24 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCordonnerie(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Un son par appui, pendant le plan. */
  const foulees = (j: Trajet, ech: number, a: number, b: number, vol: number, sorte = "trot", n = 4) => pas(j, ech).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`${sorte}-${1 + (k % n)}`, x - 0.01, vol));
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)], effet = e.sais[0];

  // ---------------------------------------------------------------- Musique : creux sous « deux pieds, creusés » et sous l'effet
  const base = courbeMarque(fin, [[e.cle1 - 0.25, q("s9p1") + 0.05]]);
  const souffle = (x: number) => (x > effet - 0.3 && x < effet ? 0 : x >= effet && x < effet + 0.5 ? (x - effet) / 0.5 : 1), doux = (x: number) => (x > q("s9p1") && x < effet ? 0.72 : x >= effet && x < e.fc("s10p3") ? 0.5 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * souffle(x) * doux(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles) : tout se tait quand la clé tourne et juste avant l'effet
  const muet = (x: number) => (x > e.cle1 - 0.2 && x < q("s9p1") - 0.05) || (x >= effet - 0.25 && x < effet);
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (muet(x) ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("rue", 0.5, fenetres([[-1, q("s3p1"), 0.4], [q("s5p1"), q("s7p1"), 0.42]], fin));
  boucle("atelier", 0.5, fenetres([[q("s4p1"), q("s5p1"), 0.4]], fin));
  boucle("arbre", 0.5, fenetres([[q("s7p1"), q("s9p1"), 0.34], [q("s10p1"), effet, 0.3], [e.sais[4], q("s12p1"), 0.26], [q("s12p2"), fin + 1, 0.24]], fin));
  boucle("cour", 0.5, fenetres([[q("s7p2"), q("s8p1"), 0.2], [q("s9p1"), q("s10p1"), 0.34], [e.recule + 0.3, q("s11p1"), 0.18], [q("s12p1"), q("s12p2"), 0.32], [q("s12p3"), fin + 1, 0.28]], fin));
  boucle("pluie", 0.5, fenetres([[e.sais[3], e.sais[4] - 0.05, 0.26]], fin));

  // ---------------------------------------------------------------- 1 Mes chaussures marchent toutes seules
  J("crisse", 0, 0.6, { duck: 0.3 }); J("feuilles", 0.12, 0.34); J("aboie", 0.34, 0.3); J("oh", 0.5, 0.2);
  foulees(J_P1(d), EM, ...P("s1p1"), 0.34); foulees(J_P2(d), EM, ...P("s1p2"), 0.42); foulees(J_P3(d), EM, ...P("s1p3"), 0.32);
  J("oreilles", q("s1p2") + 0.02, 0.3); J("feuilles", q("s1p2") + 0.45, 0.24); J("moulin", q("s1p1") + 0.55, 0.2); J("epaules", q("s1p3") + 0.45, 0.24); J("feuilles", q("s1p3") + 0.9, 0.2);
  // ---------------------------------------------------------------- 2 À gauche ?
  foulees(J_COIN(d), EM, ...P("s2p1"), 0.32); J("derape", e.vire - 0.02, 0.42, { duck: 0.4 }); J("moulin", e.vire + 0.2, 0.32); J("oh", e.vire + 0.35, 0.14); J("crisse-2", e.suitV - 0.02, 0.32); J("oreilles", e.suitV + 0.2, 0.2);
  foulees(J_COIN2(d), EM, ...P("s2p2"), 0.24); J("epaules", e.choix - 0.2, 0.34);
  // ---------------------------------------------------------------- 3 Ma grande sœur
  J("bouffee", q("s3p1") + 0.55, 0.34); J("beurk", q("s3p1") + 1.08, 0.32); J("main", q("s3p2") + 0.05, 0.3); J("valise", e.part + 0.08, 0.32); foulees(J_PART(d), EG, ...P("s3p2"), 0.24, "pas", 2); J("etoile", e.coucou + 0.25, 0.24);
  J("banc", q("s3p3") + 0.1, 0.2); J("sonnette", e.sonne, 0.36, { duck: 0.4 }); J("banc", q("s3p4") + 0.04, 0.22); J("orteil", e.orteil - 0.04, 0.42, { duck: 0.4 });
  // ---------------------------------------------------------------- 4 Le cordonnier : un seul coup
  J("marteau", e.coup - 0.005, 0.5, { duck: 0.3 }); J("sursaut", e.coup + 0.02, 0.36); J("clochette", q("s4p1") + 0.04, 0.2, { duree: 0.6 });
  J("saut", e.renifle - 0.42, 0.18); J("renifle", e.renifle + 0.02, 0.36); J("etoile", e.sourit, 0.24); for (let k = 0; k < 8; k++) J(`pas-or-${1 + (k % 4)}`, e.film + 0.12 + k * 0.23, 0.26 + 0.01 * k); for (let x = e.or, k = 0; x < e.fc("s4p3") - 0.1; x += (2 * Math.PI) / 6.6, k++) J(`tape-${1 + (k % 2)}`, x + 0.1, 0.32);
  // ---------------------------------------------------------------- 5 Tous ses secrets
  J("crayon", q("s5p1") + 0.35, 0.28); for (const x of e.hop) { J("saut", x, 0.3); J("reception", x + 0.55, 0.32); } J("oreilles", e.demarre - 0.3, 0.3); J("demarre", e.demarre - 0.03, 0.44, { duck: 0.35 }); J("oh", e.demarre + 0.2, 0.18); foulees(J_DEM(d), EM, e.demarre + 0.8, e.fc("s5p2"), 0.32); J("feuilles", e.demarre + 0.55, 0.26);
  // ---------------------------------------------------------------- 6 Le cinéma, l'amoureux
  J("marquise", e.cine - 0.05, 0.3); foulees(J_Q1(d), EM, ...P("s6p1"), 0.32); J("moulin", e.cine + 0.5, 0.2); J("oh", e.cine + 0.55, 0.14); J("goutte", q("s6p2") + 0.05, 0.28); J("fleur", q("s6p2") + 0.18, 0.32); foulees(J_Q1(d), EM, q("s6p2"), e.accel - 0.2, 0.28);
  J("accelere", e.accel - 0.05, 0.4, { duck: 0.35 }); foulees(J_Q2(d), EM, e.accel, e.fc("s6p2"), 0.34); J("feuilles", e.accel + 0.25, 0.28); J("goutte", e.accel + 0.6, 0.24); J("soupir", e.accel + 0.75, 0.22);
  // ---------------------------------------------------------------- 7 Derrière un arbre
  foulees(J_ARBRE(d), EM, q("s7p1"), e.arret - 0.1, 0.34, "pointe", 2); J("herbe", mel(q("s7p1"), e.arret, 0.62), 0.24); J("frein", e.arret - 0.04, 0.38, { duck: 0.4 }); J("oreilles", e.arret + 0.12, 0.24); J("cloche", e.decouvre - 0.1, 0.3); J("herbe", e.decouvre + 0.05, 0.2);
  // ---------------------------------------------------------------- 8 Deux pieds, creusés : une clé dans une serrure, puis plus rien
  J("herbe", e.baisse - 0.1, 0.24); J("herbe", e.cle1 - 0.42, 0.26); J("cle-1", e.cle1 - 0.02, 0.42, { duck: 0.3 }); J("herbe", e.cle2 - 0.4, 0.2); J("cle-2", e.cle2 - 0.01, 0.46, { duck: 0.25 });
  // ---------------------------------------------------------------- 9 Au CP
  J("joie", q("s9p1") + 0.3, 0.2); J("balance", q("s9p1") + 1.0, 0.22); J("joie", q("s9p1") + 1.7, 0.14); J("main", e.vaAller - 0.3, 0.28); J("soupir", e.sEnVa - 0.1, 0.18); foulees(J_COLL(d), EA, e.sEnVa, e.fc("s9p2"), 0.26, "pas", 2); J("balance", e.sEnVa + 1.2, 0.2);
  // ---------------------------------------------------------------- 10 TOUS LES MATINS (presque silencieux)
  foulees(J_CACHE(d), EA, ...P("s10p1"), 0.24, "pointe", 2); J("herbe", e.cachee - 0.1, 0.26); J("main", e.cachee + 0.25, 0.2);
  J("montee", effet - 0.27 - duree("montee"), 0.2, { duck: 0.35 }); for (let i = 0; i < 4; i++) J(`saison-${i + 1}`, e.sais[i] - 0.05, 0.22, { duck: 0.4 }); for (let i = 0; i < 12; i++) J(`or-${i + 1}`, mel(e.sais[0] + 0.15, e.fille, i / 12) + 0.05, 0.22 + 0.006 * i, { duck: 0.4 });
  foulees(J_FILLE(d), E6, e.fille - 0.2, e.assise - 0.1, 0.18, "pas", 2); J("assise", e.assise - 0.02, 0.36, { duck: 0.35 }); J("banc", e.assise, 0.2); J("soupir", e.soupir - 0.05, 0.32); J("file", e.file, 0.32); J("joie", e.assise + 0.7, 0.16);
  // ---------------------------------------------------------------- 11 Au téléphone
  J("vibre", q("s11p1") + 0.02, 0.3, { duree: Math.max(0.3, e.appel - q("s11p1") - 0.1) }); J("decroche", e.appel - 0.08, 0.34); J("main", q("s11p2") + 0.1, 0.18); J("herbe", q("s11p2") + 1.3, 0.16); J("feuilles", q("s11p3") + 0.05, 0.16); J("etoile", t(d, 10, 12) + 0.1, 0.2); J("soupir", e.fc("s11p4") - 0.9, 0.16);
  // ---------------------------------------------------------------- 12 Le petit du CP
  J("balance", q("s12p1") + 0.3, 0.2); J("joie", q("s12p1") + 1.1, 0.16); J("tourne-1", e.tourne - 0.08, 0.38, { duck: 0.4 }); J("tourne-2", e.tourne2 - 0.08, 0.38, { duck: 0.4 }); J("oreilles", e.tourne2 + 0.2, 0.26); foulees(J_ENTRE(d), EM, ...P("s12p3"), 0.26); J("grille", e.laisse + 0.2, 0.24); J("or-6", q("s12p3") + 0.4, 0.2);
  // ---------------------------------------------------------------- 13 Et toi ? Les baskets battent la mesure, exactement quand les semelles touchent
  J("banc", q("s13p1") + 0.03, 0.24); for (let k = Math.ceil((q("s13p1") * 7.2) / (2 * Math.PI)); ; k++) { const x = ((2 * k + 1) * Math.PI) / 7.2; if (x > fin - 0.25) break; if (x > q("s13p1") + 0.1) J("tape-1", x, 0.24); if (x + Math.PI / 7.2 < fin - 0.25) J("tape-2", x + Math.PI / 7.2, 0.2); } J("question", t(d, 12, 2) - 0.1, 0.22); J("or-9", e.ou - 0.1, 0.18); J("or-11", e.ou + 0.35, 0.16);
  return valides(c.sons);
}
