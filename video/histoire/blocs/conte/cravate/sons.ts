/**
 * « Le chat à la cravate » (cravate) — la partition. Musique de la marque, version mélancolique : elle retient son souffle quand le chat joue son pion,
 * puis quand on comprend (« il a continué »). Bruitages synthétisés (video/public/sfx/cravate/, src/audio/synth-cravate.ts), aucun mot : pattes et pas
 * viennent des vrais appuis des trajets, le reste des événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { f, t, type Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { posesChat } from "./chat";
import { CHAT_ACCUEIL, CHAT_CHAMBRE, CHAT_COULOIR, CHAT_PALIER, CHAT_PASSE, CHAT_RENTRE, CHAT_RUE, CHAT_TRAVERSE, DEUX_CHAT, DEUX_JADE, E, EC, EJ, EM, JADE_RUE, JADE_TIL, MARCEL_PART, pas } from "./histoire";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/cravate/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { montee: 0.3, carillon: 0.34, "coup-1": 0.42, "coup-2": 0.42, "coup-3": 0.42, "coup-4": 0.42, "coup-5": 0.44, saisons: 0.26, vide: 0.3, or: 0.26, motif: 0.36, "pion-pose": 0.52, tape: 0.3, "oh-1": 0.26, "oh-2": 0.22, rire: 0.22, applaudit: 0.3, canne: 0.2 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain]. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsCravate(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** pattes du chat, pas des gens : aux vrais appuis */
  const pattes = (j: Parameters<typeof posesChat>[0], a: number, b: number, vol: number, neige = false) => posesChat(j, EC).filter((x) => x.T > a && x.T < b).forEach((x, k) => J(`${neige ? "patte-n" : "patte"}-${1 + (k % 3)}`, x.T - 0.01, vol * (x.i < 2 ? 1 : 0.75)));
  const marche = (P: number[], a: number, b: number, vol: number, neige = false) => P.filter((x) => x > a && x < b).forEach((x, k) => J(`${neige ? "pas-n" : "pas"}-${1 + (k % 2)}`, x - 0.01, vol));

  // ---------------------------------------------------------------- Musique
  const base = courbeMarque(fin, [[e.touche - 0.35, q("retard") + 0.1], [q("quoi") + 0.5, q("dame") - 0.05], [q("tiroir") - 0.9, e.sortCravate + 0.3]]), silence = (x: number) => (x > e.touche - 0.25 && x < e.pose + 0.62 ? 0.12 : 1);
  musiqueMarque(c, "melancolique", (x) => base(x) * silence(x), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("maison", 0.5, fenetres([[-1, q("refuge"), 0.26], [q("rien"), q("reveillon"), 0.32], [q("vu"), q("tiroir"), 0.26]], fin));
  boucle("rue", 0.5, fenetres([[q("reveillon"), q("accueil"), 0.42], [q("deux"), q("perds"), 0.36]], fin));
  boucle("retraite", 0.5, fenetres([[q("refuge"), q("rien"), 0.16], [q("accueil"), e.touche - 0.2, 0.36], [q("retard"), q("cinquante"), 0.28], [q("patate"), q("vu"), 0.2], [q("chaise"), q("deux"), 0.3], [q("perds"), fin + 1, 0.3]], fin));
  boucle("infini", 0.5, fenetres([[q("cinquante"), q("chaton"), 0.42]], fin));

  // ---------------------------------------------------------------- 1 Le miroir
  J("tissu-1", 0, 0.34); [0.37, 0.74, 1.11].forEach((x, k) => J(k % 2 ? "tissu-1" : "tissu-2", x, 0.26 - 0.03 * k)); J("grelots", 0.3, 0.1);
  J("serre", e.serre - 0.36, 0.38, { duck: 0.4 }); J("miaou", e.serre + 0.26, 0.13);
  J("porte", q("sort") - 0.5, 0.2, { duree: 0.7 }); pattes(CHAT_PALIER(d), q("sort") - 0.05, q("jure"), 0.34);
  J("hoquet", q("jure") + 0.12, 0.2); J("tissu-2", e.jure + 0.05, 0.16);
  // ---------------------------------------------------------------- 2 Un an plus tôt
  J("flash", q("refuge") - 0.55, 0.2); J("grille", q("refuge") + 0.15, 0.28); J("tissu-1", q("refuge") + 1.1, 0.14); J("grille", t(d, 1, 8) - 0.05, 0.12); J("ronron", t(d, 1, 10) - 0.2, 0.2, { duree: 1.6 });
  J("ronron", q("rien") - 0.05, 0.36, { duree: Math.max(0.4, e.mange - q("rien") - 0.05) }); J("croque", e.mange + 0.04, 0.4); J("tic", e.rien + 0.12, 0.26); J("tic", e.rien + 0.62, 0.26); J("tic", e.rien + 1.12, 0.26); J("souffle", e.rien + 0.4, 0.1);
  J("tic", q("pile") + 0.2, 0.3); J("carillon", e.six - 0.06, 0.28, { duck: 0.45, duree: Math.max(0.8, e.cravate - e.six + 0.5) }); J("eveil", e.six + 0.1, 0.24);
  J("tissu-2", e.cravate + 0.06, 0.24); J("tire", e.tire - 0.06, 0.4, { duck: 0.4 });
  // ---------------------------------------------------------------- 3 Le réveillon
  J("porte", q("reveillon") - 0.55, 0.24); pattes(CHAT_RUE(d), q("reveillon") - 0.05, q("bonhomme"), 0.26, true); marche(pas(JADE_RUE(d), EJ), q("reveillon") + 0.1, q("bonhomme"), 0.2, true); J("grelots", t(d, 2, 2) + 0.1, 0.16); J("oh-2", q("reveillon") + 0.35, 0.13);
  J("neige-pouf", e.jaillit, 0.36); J("hoquet", e.jaillit + 0.3, 0.16); pattes(CHAT_PASSE(d), q("bonhomme"), q("bouton"), 0.26, true);
  for (let x = q("bouton") + 0.15, k = 0; x < e.leve - 0.1; x += 0.5, k++) J("bip", x, 0.17); J("tissu-1", e.leve + 0.02, 0.18); J("patte-n-2", e.leve + 0.2, 0.2); J("bouton", e.appuie - 0.01, 0.42, { duck: 0.35 }); J("vert", e.vert, 0.16); J("hoquet", e.appuie + 0.25, 0.16);
  pattes(CHAT_TRAVERSE(d), q("tranquille"), q("tilleuls"), 0.2, true); J("oh-1", q("tranquille") + 0.12, 0.24, { duck: 0.42 });
  // ---------------------------------------------------------------- 4 Les Tilleuls
  pattes(CHAT_RENTRE(d), q("tilleuls"), q("accueil"), 0.22, true); marche(pas(JADE_TIL(d), EJ), q("tilleuls"), q("accueil"), 0.14, true); J("glisse-porte", t(d, 3, 2) + 0.1, 0.26); J("motif-court", e.enseigne, 0.2);
  J("sonnette", q("accueil") + 0.02, 0.26); pattes(CHAT_ACCUEIL(d), q("accueil"), q("couloir"), 0.26); J("tissu-2", e.salue + 0.05, 0.16); J("canne", e.salue + 0.3, 0.17); J("canne", q("couloir") + 0.3, 0.15);
  J("grelots", q("accueil") + 0.7, 0.07);
  pattes(CHAT_COULOIR(d), q("couloir"), q("seul"), 0.34); J("porte", q("seul") - 0.45, 0.2); J("tic", q("seul") + 0.4, 0.2); J("tic", q("seul") + 1.4, 0.2); J("pion-pose", q("seul") + 1.75, 0.1); J("souffle", t(d, 4, 6) + 0.1, 0.2); J("tic", q("seul") + 2.4, 0.18);
  pattes(CHAT_CHAMBRE(d), q("assoit") - 0.05, e.saute, 0.32); J("saut", e.saute - 0.02, 0.34); J("atterrit", e.saute + 0.4, 0.4); J("tissu-1", e.saute + 0.62, 0.16);
  // ---------------------------------------------------------------- 5 Il JOUE
  J("coeur", e.touche - 0.5, 0.22); J("patte-1", e.touche - 0.01, 0.34); J("pion-glisse", e.glisse - 0.02, 0.4, { duck: 0.2 }); J("pion-pose", e.pose - 0.01, 0.52, { duck: 0.15 });
  J("tissu-2", e.leveYeux + 0.05, 0.16); J("hoquet", t(d, 5, 4) - 0.28, 0.24); J("porte", t(d, 5, 5) - 0.02, 0.24, { duree: 0.4 });
  J("pas-1", q("dame") - 0.15, 0.22); J("pas-2", q("dame") + 0.22, 0.18); J("photo", e.photo - 0.05, 0.3); J("tissu-1", e.photo + 0.4, 0.12);
  // ---------------------------------------------------------------- 6 Cinquante ans : montée coupée net, un souffle de silence, puis l'infini
  J("montee", q("cinquante") - duree("montee") - 0.1, 0.28, { duck: 0.45 }); J("coup-1", q("cinquante") - 0.01, 0.34, { duck: 0.4 }); J("saisons", q("cinquante") + 0.2, 0.16);
  e.coups.forEach((x, k) => { J(`coup-${k + 1}`, x - 0.01, 0.26 + 0.01 * k, { duck: 0.4 }); J("pion-glisse", x - 0.3, 0.14, { duree: 0.28 }); });
  J("vide", q("parti") + 0.12, 0.22, { duck: 0.4 }); J("souffle", f(d, 6, 17) + 0.05, 0.18); J("tissu-2", q("parti") + 0.6, 0.12); J("coeur", q("parti") + 1.2, 0.16);
  // ---------------------------------------------------------------- 7 Il avait un chat
  J("flash", q("chaton") - 0.5, 0.22); J("pion-pose", q("chaton") + 0.35, 0.12); J("miaou", e.descend + 0.45, 0.17); J("coeur", e.yeux + 0.15, 0.26); J("coeur", e.yeux + 1.1, 0.24); J("motif-court", f(d, 7, 5) - 0.1, 0.24);
  J("ronron", q("patate") + 0.1, 0.24, { duree: 1.5 }); J("tissu-1", q("patate") + 0.55, 0.12);
  J("flash", q("vu") - 0.5, 0.16); J("tissu-2", q("vu") + 0.12, 0.22); J("tissu-1", q("vu") + 0.42, 0.2); J("serre", t(d, 8, 9) - 0.42, 0.3); marche(pas(MARCEL_PART(d), EM), e.partir, q("revenu"), 0.26); J("porte", e.partir + 0.28, 0.3); J("souffle", t(d, 8, 14), 0.12);
  J("tic", q("revenu") + 0.15, 0.26); J("tic", q("revenu") + 0.65, 0.24); J("tic", q("revenu") + 1.15, 0.22); J("souffle", q("revenu") + 0.95, 0.2); J("tic", q("revenu") + 1.6, 0.18);
  J("tiroir", e.tiroir - 0.4, 0.36, { duck: 0.35 }); J("or", e.tiroir + 0.12, 0.26); J("tire", e.sortCravate - 0.02, 0.22); J("motif", e.sortCravate + 0.05, 0.26, { duck: 0.42 }); J("patte-1", e.sortCravate - 0.08, 0.2);
  // ---------------------------------------------------------------- 8 Une chaise de plus
  J("renifle", q("chaise") + 0.25, 0.2); J("pas-1", q("chaise") + 0.75, 0.18); J("chaise", e.chaise + 0.02, 0.36); J("assise", e.poseCh + 0.36, 0.32); J("tic", q("chaise") + 0.5, 0.14);
  J("tissu-2", e.leveTete + 0.02, 0.16); J("souffle", e.leveTete + 0.45, 0.12); J("coeur", e.tuJoues - 0.55, 0.18); J("pion-pose", e.tuJoues + 0.35, 0.16); J("tissu-1", f(d, 9, 14) + 0.05, 0.14);
  J("motif-court", q("deux") + 0.05, 0.2); pattes(DEUX_CHAT(d), q("deux"), q("perds"), 0.24, true); marche(pas(DEUX_JADE(d), EJ), q("deux"), q("perds"), 0.26, true); J("grelots", q("deux") + 0.5, 0.14); J("oh-2", q("deux") + 0.3, 0.14);
  J("roi-tombe", e.tombe + 0.38, 0.4, { duck: 0.35 }); J("hoquet", e.tombe + 0.5, 0.16); J("tissu-2", e.tombe + 0.3, 0.16); J("rire", e.tombe + 0.24, 0.18);
  J("patte-2", e.pousse - 0.03, 0.3); J("pion-glisse", e.pousse, 0.38, { duck: 0.35 }); J("eveil", e.pousse + 0.42, 0.16); J("miaou", e.pousse + 0.55, 0.08); J("prend", e.gagne + 0.2, 0.42, { duck: 0.35 }); J("tissu-1", e.bras - 0.02, 0.24); J("tape", e.bras + 0.3, 0.28); J("applaudit", e.bras + 0.16, 0.26); J("oh-2", e.bras + 0.05, 0.12);
  // ---------------------------------------------------------------- 9 Et toi ?
  J("ronron", q("question") + 0.1, 0.26); J("tissu-2", e.regard, 0.12); J("tic", t(d, 11, 3) + 0.3, 0.12); J("motif", f(d, 11, 11) - 0.25, 0.34, { duck: 0.42 }); J("ronron", f(d, 11, 11) + 0.1, 0.22, { duree: Math.max(0.3, fin - f(d, 11, 11) - 0.15) });
  return valides(c.sons);
}
