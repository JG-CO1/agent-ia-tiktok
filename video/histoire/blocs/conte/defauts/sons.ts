/**
 * « Le marché aux défauts » (marche-defauts) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel ; elle se tait sur « Plus personne me rattrapait », juste avant l'effet,
 * sur « chez des gens », et se coupe avant « Il m'a rattrapée. ». Bruitages synthétisés (video/public/sfx/defauts/, src/audio/synth-defauts.ts), aucun mot ; tout est calé sur `E(d)`.
 * LA MAIN a son motif : deux notes ; quand elle est vide, il n'en reste qu'une ; quand elle rattrape, les deux sonnent ensemble.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { parcouru, type Trajet } from "../physique/mouvement";
import { CHUTE, E, EM, TOUR, borne, t, trajets, type Plan } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/defauts/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Un instant par appui du pied. */
const pas = (j: Trajet, ech: number): number[] => { const n = 0.62 * ech * borne(0.72 + 0.13 * j.v, 0.7, 1.55), r: number[] = []; let s = n * 0.7; for (let T = j.t0; T <= j.t1; T += 1 / 60) if (parcouru(j, T) >= s) { r.push(T); s += n; } return r; };
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { tend: 0.62, clac: 0.68, cling: 0.56, rattrape: 0.54, suspens: 0.5, montee: 0.42, flash: 0.46, patatras: 0.46, parfait: 0.36, vide: 0.46 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsDefauts(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c, Z = trajets(d);
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const foulees = (j: Trajet, p: Plan, vol: number, net = false, ech: number = EM) => pas(j, ech).filter((x) => x > q(p) + 0.03 && x < e.fc(p) - 0.02).forEach((x, k) => J(net ? "pas-net" : `pas-${1 + (k % 2)}`, x - 0.01, vol));
  /** Les chutes de la maladresse qui marche en boucle : `u0` = où en est `demarche` au début du plan, `v` = son allure. */
  const chutes = (p: Plan, u0: number, v: number, vol: number) => { for (let n = 0; n < 4; n++) { const x = q(p) + (n * TOUR + CHUTE + 0.02 - u0) / v; if (x > q(p) + 0.05 && x < e.fc(p) - 0.15) J("patatras", x, vol); } };

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[q("soir"), e.fc("poche")], [q("reprise"), q("rattrape")]]);
  /** Silences : [disparue à, revenue à partir de, durée du retour]. */
  const S: Array<[number, number, number]> = [[q("personne") - 0.1, e.fc("personne") + 0.05, 0.7], [e.bond - 0.5, e.bond + 0.05, 0.4], [q("gens") - 0.05, e.fc("tienne"), 0.9]];
  const muet = (x: number) => S.reduce((g, [a, b, r]) => g * (x < a - 0.4 ? 1 : x < a ? (a - x) / 0.4 : x < b ? 0 : x < b + r ? (x - b) / r : 1), 1);
  /** Répliques dites plus bas : la musique leur laisse la place (voix 10 dB au-dessus au moins, mesuré). [premier mot, fin, niveau]. */
  const P: Array<[number, number, number]> = [[t(d, 4, 8), q("parfaite") - 0.3, 0.6], [t(d, 9, 0), t(d, 9, 7) + 0.6, 0.68], [t(d, 10, 0), t(d, 10, 10) + 0.4, 0.8], [t(d, 13, 0), t(d, 13, 8) + 0.1, 0.78]];
  const place = (x: number) => P.reduce((g, [a, b, n]) => g * (x < a - 0.4 || x > b + 0.5 ? 1 : x < a ? n + ((1 - n) * (a - x)) / 0.4 : x < b ? n : n + ((1 - n) * (x - b)) / 0.5), 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * muet(x) * place(x), { duck: 0.46, chute: t(d, 12, 7) }); // chute : « Il m'a rattrapée. »
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("marche", 0.5, fenetres([[0.3, q("suivait"), 0.4], [q("marche"), q("verre"), 0.5], [q("photo"), q("sure"), 0.34], [q("sure"), q("parfaite"), 0.4], [q("question"), fin + 1, 0.44]], fin));
  boucle("chemin", 0.5, fenetres([[q("suivait"), q("marche"), 0.46], [q("petite"), q("soir"), 0.46]], fin));
  boucle("cuisine", 0.5, fenetres([[q("verre"), q("photo"), 0.42], [q("parfaite"), q("petite"), 0.5], [q("soir"), q("personne"), 0.5], [q("ouvre"), q("question"), 0.42]], fin));
  boucle("nuit", 0.5, fenetres([[q("personne"), q("court"), 0.34], [q("court"), q("ouvre"), 0.46]], fin));

  // ---------------------------------------------------------------- 1 L'élastique, les pièces
  J("tend", 0, 0.62, { duck: 0.25, duree: Math.max(0.2, Math.min(0.62, e.clac + 0.02)) }); J("clac", e.clac, 0.68, { duck: 0.25 }); J("vrille", e.clac + 0.08, 0.34, { duree: Math.max(0.15, Math.min(0.5, e.plop - e.clac)) }); J("plop", e.plop - 0.03, 0.46, { duck: 0.35 }); J("couic-1", e.plop + 0.14, 0.26);
  e.piece.slice(0, 3).forEach((x, k) => J(`piece-${k + 1}`, x, 0.38, { duck: 0.4 })); J("roule", e.roule + 0.36, 0.34);
  // ---------------------------------------------------------------- 2 Ma maladresse
  J("osier", e.leve, 0.3); J("releve", e.leve + 0.12, 0.3); J("couic-3", e.coucou + 0.1, 0.3); J("rire-1", e.coucou + 0.5, 0.24); J("patatras", e.tombe1, 0.46, { duck: 0.35 }); J("releve", e.tombe1 + 0.52, 0.24);
  foulees(Z.margot1, "suivait", 0.26); J("lacet", e.lacet, 0.36); J("trebuche", e.trebuche, 0.34); J("patatras", e.trebuche + 0.08, 0.36); J("main", e.trebuche + 0.3, 0.3); J("rire-1", e.trebuche + 0.72, 0.24);
  // ---------------------------------------------------------------- 3 Le marché
  foulees(Z.margot2, "marche", 0.22); chutes("marche", 0.15, 1.25, 0.32); J("etiquette", q("etals") + 0.15, 0.26); J("couic-2", q("etals") + 0.55, 0.22);
  J("bouilloire", q("colere") + 0.02, 0.32, { duree: Math.max(0.3, e.caresse - q("colere") + 0.15) }); J("casseroles", q("colere") + 0.04, 0.32, { duree: Math.max(0.3, e.caresse - q("colere") + 0.2) }); J("ronron", e.caresse + 0.1, 0.4);
  J("etiquette", e.etiqR + 0.1, 0.36); J("ventouse", e.escargot, 0.3); J("reveil", e.escargot + 0.62, 0.32); J("chut", e.baisse, 0.32); J("couic-1", e.voit, 0.22); J("etiquette", e.remonte, 0.38);
  // ---------------------------------------------------------------- 4 Premier rang
  J("verre-tombe", e.verre + 0.1, 0.42, { duck: 0.35 }); J("eau", e.verre + 0.16, 0.36); J("glisse", e.rate - 0.02, 0.4, { duck: 0.35 }); J("boule", e.rate - 0.3, 0.34); J("main", e.rate + 0.24, 0.24);
  for (let k = 0; k < 5; k++) J(`domino-${1 + (k % 2)}`, e.domino + 0.24 + 0.085 * k, 0.36 - 0.02 * k); J("patatras", e.domino - 0.1, 0.3); J("flash", e.flash, 0.46, { duck: 0.35 });
  // ---------------------------------------------------------------- 5 Ni repris, ni échangé
  J("sourcil", e.sourcil, 0.34); J("panneau", e.montreP + 0.3, 0.32); J("couic-2", e.montreP + 0.95, 0.26); foulees(Z.part, "part", 0.3); J("releve", e.part + 0.14, 0.24); J("ficelle", e.tendu, 0.42, { duck: 0.35 }); J("couic-2", e.tendu + 0.2, 0.3);
  // ---------------------------------------------------------------- 6 Parfaite
  foulees(Z.parfaite, "parfaite", 0.3, true); J("parfait", t(d, 5, 3), 0.34); J("tink", e.pose, 0.4); J("goutte", e.goutte + 0.02, 0.26); J("tink", e.attrape, 0.32); foulees(Z.zmarche, "zmarche", 0.32, true); J("parfait", t(d, 5, 10) + 0.1, 0.28);
  // ---------------------------------------------------------------- 7 Une main derrière moi : deux notes, puis une seule
  J("main", t(d, 6, 0), 0.34); chutes("petite", 0.55, 1.25, 0.24); J("main", q("huit") + 0.08, 0.32); chutes("huit", 0.35, 1.25, 0.22); J("main", t(d, 6, 8), 0.36); chutes("douze", 0.2, 1.25, 0.24); J("trebuche", q("cas") + 0.08, 0.22); J("couic-1", q("cas") + 0.4, 0.2);
  J("tink", e.avance + 0.85, 0.28); J("vide", t(d, 6, 17) - 0.05, 0.46); J("poche", e.poche, 0.42);
  // ---------------------------------------------------------------- 8 Plus personne (ni musique, ni bruit de pas) ; vendue
  foulees(Z.court, "court", 0.36); J("plie", q("court") + 0.3, 0.32); J("plie", q("court") + 1.15, 0.28); J("etoffe", q("court") + 0.8, 0.24); J("pas-2", q("panier") + 0.12, 0.3); J("osier", e.vendu, 0.4); J("etoffe", e.haut, 0.26); J("etoffe", e.poignet + 0.28, 0.36); J("tictac", e.poignet + 0.5, 0.38, { duck: 0.65 });
  // ---------------------------------------------------------------- 9 Cling
  foulees(Z.rentre, "rentre", 0.36); foulees(Z.porte, "filet", 0.24); J("grince", e.roule9 - 0.12, 0.34); J("roulette", e.roule9 + 0.02, 0.34, { duree: Math.max(0.3, Math.min(1, e.tourne - e.roule9 + 0.05)) }); { const l = Math.min(1.35, e.cling - e.tourne); J("tourne", e.cling - l, 0.36, { duree: l }); } J("cling", e.cling, 0.56, { duck: 0.25 });
  // ---------------------------------------------------------------- 10 Sept assiettes : montée, silence, le temps s'arrête
  J("grince", e.ouvre + 0.02, 0.36); J("tesson-1", e.ouvre + 0.62, 0.24); J("montee", e.bond - 0.9, 0.42, { duree: 0.72 }); J("suspens", e.bond + 0.02, 0.5, { duck: 0.4 }); J("tessons", e.bond + 0.08, 0.36, { duree: Math.max(0.8, Math.min(3, e.retombe - e.bond)) }); J("assiette", e.bond + 0.1, 0.26); J("rire-1", e.bond + 0.5, 0.22); J("assiette", e.retombe - 1.0, 0.22);
  J("attrape", e.retombe, 0.42, { duck: 0.35 }); J("tesson-2", e.retombe + 0.16, 0.26); J("tesson-3", e.retombe + 0.34, 0.2);
  // ---------------------------------------------------------------- 11 Chez des gens (sans musique)
  J("etoffe", e.genee, 0.24); J("couic-1", t(d, 11, 5), 0.18); J("etoffe", e.tend, 0.28); J("couic-3", e.tend + 0.4, 0.28);
  // ---------------------------------------------------------------- 12 Un pas
  J("etoffe", e.prend, 0.26); J("serre", e.serre, 0.38); J("rire-2", e.serre + 0.4, 0.24); J("pas-1", e.marche12 + 0.3, 0.3); J("trebuche", e.emmele, 0.42, { duck: 0.35 }); J("rattrape", e.contact, 0.54, { duck: 0.35 }); J("rire-1", e.rit + 0.1, 0.24); J("rire-2", e.rit + 0.5, 0.24);
  // ---------------------------------------------------------------- 13 Et toi ?
  foulees(Z.qM, "question", 0.24); J("patatras", e.tombe13, 0.36); J("souleve", e.souleve, 0.4); J("rire-1", e.souleve + 0.36, 0.24); J("question", t(d, 13, 7), 0.32); J("applaudis", e.regard + 0.35, 0.26);
  return valides(c.sons);
}
