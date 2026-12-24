/**
 * « Règle n°32 » (regle-vu) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, baissée sous la voix : elle s'efface sur « une seule personne », retient son souffle
 * juste avant la première paupière, et se tait presque sous les trois petits points. Bruitages synthétisés (video/public/sfx/vu/, src/audio/synth-vu.ts), aucun mot ; tout est calé sur `E(d)`.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, EC, ES, EP, J_COPINE, J_FACTEUR, J_PAPA, J_SUIT, J_VEDETTE, NVUS, RANG, ferme, mel, pas, t, type Plan } from "./histoire";
import type { Trajet } from "../physique/mouvement";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/vu/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { plop: 0.6, "plop-2": 0.5, claque: 0.46, volets: 0.4, tourne46: 0.5, montee: 0.24, assise: 0.34, sonnette: 0.32, bouton: 0.46 };
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsVu(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  /** Un son par appui, pendant le plan. */
  const foulees = (j: Trajet, ech: number, a: number, b: number, vol: number) => pas(j, ech).filter((x) => x > a + 0.03 && x < b - 0.02).forEach((x, k) => J(`pas-${1 + (k % 2)}`, x - 0.01, vol));
  /** Les petites pattes, entre a et b. */
  const trotte = (a: number, b: number, vol: number, dt = 0.12) => { for (let x = a, k = 0; x < b - 0.05; x += dt, k++) J(`trotte-${1 + ((k * 3) % 4)}`, x, vol * (k % 2 ? 0.8 : 1)); };
  const P = (p: Plan): [number, number] => [e.c(p), e.fc(p)], effet = ferme(d, 1);

  // ---------------------------------------------------------------- Musique : creux sous « C'était une seule » et sous les trois petits points
  const base = courbeMarque(fin, [[t(d, 8, 4) - 0.2, t(d, 8, 8) + 0.4], [t(d, 12, 0) + 0.3, e.aussi - 0.1]]);
  const souffle = (x: number) => (x > effet - 0.3 && x < effet ? 0 : x >= effet && x < effet + 0.6 ? (x - effet) / 0.6 : 1);
  musiqueMarque(c, "melancolique", (x) => (x < 1 ? Math.max(0.5, base(x)) : base(x)) * souffle(x), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const muet = (x: number) => x > effet - 0.28 && x < effet;
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.45, (x) => (muet(x) ? 0 : lire(pts, x)), { periode: duree(n) - 0.02 });
  boucle("cuisine", 0.5, fenetres([[-1, q("panneau"), 0.34], [q("douche"), q("bus"), 0.3]], fin));
  boucle("rue", 0.5, fenetres([[q("panneau"), q("douche"), 0.4], [q("copine"), q("soir"), 0.42]], fin));
  boucle("moteur", 0.5, fenetres([[q("bus"), q("copine"), 0.36]], fin));
  boucle("soir", 0.5, fenetres([[q("soir"), q("un"), 0.34], [q("grille"), q("ilDit"), 0.26], [q("ecrit"), fin + 1, 0.3]], fin));
  boucle("chantier", 0.5, fenetres([[q("un"), q("deux"), 0.36], [q("ilDit"), q("ecrit"), 0.34]], fin));
  boucle("pluie", 0.5, fenetres([[q("deux"), q("quarante") - 0.05, 0.34]], fin));
  boucle("neige", 0.5, fenetres([[q("quarante"), q("grille"), 0.4]], fin));

  // ---------------------------------------------------------------- 1 Il cligne pas
  J("plop", 0, 0.6, { duck: 0.3 }); J("cuillere", e.fige - 0.02, 0.42); J("chaise", 0.32, 0.24);
  for (let k = 0; k < 9; k++) J(`lait-${1 + (k % 3)}`, 0.17 + k * 0.42, 0.24);
  J("suit-1", e.g - 0.02, 0.3); J("suit-1", e.g + 0.12, 0.36); J("suit-2", e.dr - 0.02, 0.3); J("suit-2", e.dr + 0.12, 0.36); J("regard", e.nous - 0.02, 0.4, { duck: 0.4 });
  // ---------------------------------------------------------------- 2 La règle
  J("clochette", q("panneau") + 0.05, 0.22); J("colle", t(d, 1, 3), 0.24); J("clavier", q("reponds") + 0.05, 0.28, { duree: 0.6 }); J("envoie", e.envoie, 0.4); J("soupir", e.range - 0.3, 0.24); J("range", e.range + 0.02, 0.3); J("plop-2", e.plop, 0.5, { duck: 0.35 }); J("colle", e.plop + 0.4, 0.3);
  // ---------------------------------------------------------------- 3 Un message, un œil
  J("clavier", q("nait") + 0.02, 0.22, { duree: 0.35 }); J("plop", e.sort, 0.46, { duck: 0.4 }); J("colle", e.part + 0.48, 0.32); foulees(J_SUIT(d), ES, ...P("nait"), 0.26); trotte(e.part + 0.55, e.fc("nait"), 0.24);
  J("souffle", e.souffle, 0.38); J("suit-1", e.souffle + 0.3, 0.2); J("main", e.agite, 0.3); J("suit-2", e.fc("cligne") - 0.3, 0.24);
  // ---------------------------------------------------------------- 4 Les gens ; les volets ; quarante-six
  foulees(J_FACTEUR(d), 1, ...P("gens"), 0.22); trotte(q("gens") + 0.03, t(d, 3, 5), 0.22); for (let k = 0; k < 3; k++) J(`plopette-${1 + k}`, t(d, 3, 5) - 0.02 + k * 0.11, 0.26);
  J("volets", e.ouvre, 0.4, { duck: 0.4 }); J("tourne46", e.tourne, 0.5, { duck: 0.3 });
  J("claque", e.claque + 0.2, 0.46, { duck: 0.35 }); J("plopette-2", q("claque") + 0.02, 0.2);
  J("rideau", q("douche") + 0.02, 0.3); for (let k = 0; k < 6; k++) J(`plopette-${1 + (k % 4)}`, q("douche") + 0.06 + k * 0.05, 0.2); J("cartable", e.cart - 0.05, 0.38); J("plop-2", e.cart + 0.08, 0.34);
  J("ceinture", q("bus") + 0.1, 0.36); J("ceinture", q("bus") + 0.48, 0.24); J("colle", e.pris, 0.26); J("soupir", e.pris + 0.35, 0.24);
  // ---------------------------------------------------------------- 5 Quelqu'un d'important
  J("roue", q("copine") - 0.05, 0.32); J("sonnette", q("copine") + 0.35, 0.3); trotte(q("copine") + 1.2, q("copine") + 1.8, 0.14); J("col", e.col, 0.38); foulees(J_VEDETTE(d), ES, ...P("vedette"), 0.32); trotte(q("vedette") + 0.05, e.fc("vedette"), 0.2, 0.09); void J_COPINE; void EC;
  // ---------------------------------------------------------------- 6 Le premier ; le deuxième ; le quarantième
  J("soupir", q("soir") + 0.25, 0.28); J("trotte-1", e.touche - 0.6, 0.24); J("trotte-3", e.touche - 0.45, 0.24); J("colle", e.touche, 0.28); J("iris", e.iris - 0.02, 0.4, { duck: 0.4 });
  J("gamelle", mel(q("un"), t(d, 6, 8), 0.55), 0.26); J("fenetre-1", q("deux") - 0.01, 0.32); J("gamelle", q("deux") + 0.35, 0.22); J("fenetre-2", q("quarante") - 0.01, 0.32); J("gamelle", q("quarante") + 0.35, 0.2);
  // ---------------------------------------------------------------- 7 Une seule personne : les fenêtres s'allument toutes
  for (let k = 0; k < 14; k++) J(`fenetre-${1 + (k % 6)}`, mel(e.allume, e.compris, k / 13), 0.16 + 0.006 * k);
  for (let k = 0; k < 23; k++) J(`trotte-${1 + (k % 4)}`, q("midis") + 0.12 + (k / 23) * (e.fc("midis") - q("midis")) * 0.62, 0.16);
  // ---------------------------------------------------------------- 8 Il m'a jamais dit
  J("range", t(d, 9, 13), 0.2); J("larme", q("jamais") + 0.8, 0.26); J("larme", q("jamais") + 1.25, 0.2); J("larme", q("pasUne") + 0.1, 0.24);
  J("clavier", q("ilDit") + 0.02, 0.26, { duree: 0.3 }); J("efface", mel(q("ilDit"), t(d, 10, 15), 0.5), 0.3); J("clavier", t(d, 10, 15) - 0.05, 0.3, { duree: 0.6 });
  // ---------------------------------------------------------------- 9 Oui, papa. Et toi ? — l'effet
  J("clavier", t(d, 11, 1), 0.28); J("clavier", t(d, 11, 5), 0.24, { duree: 0.3 }); J("envoi", e.envoi - 0.02, 0.36, { duck: 0.4 }); J("montee", effet - 1.0, 0.2);
  for (let i = 0; i < NVUS; i++) { const r = RANG[i], a = ferme(d, i); if (r < 12 || r % 3 === 0 || r === NVUS - 1) { J(`paupiere-${1 + (r % 4)}`, a, r < 6 ? 0.3 : 0.16); J(`lampion-${1 + (r < 12 ? r : 11 - (Math.floor(r / 3) % 6))}`, a + 0.3, r < 6 ? 0.28 : r < 12 ? 0.2 : 0.13); } }
  J("assise", effet + 0.5, 0.32);
  for (let x = q("points") + 0.1, k = 0; x < e.voit; x += 0.6, k++) for (let j = 0; j < 3; j++) if (x + j * 0.2 < e.voit) J(`points-${1 + j}`, x + j * 0.2, 0.2 - 0.02 * k);
  // ---------------------------------------------------------------- 10 Moi aussi
  foulees(J_PAPA(d), EP, e.voit, e.fc("aussi"), 0.24); J("lampion-10", e.aussi + 0.7, 0.22); J("lampion-7", e.aussi + 0.85, 0.2);
  // ---------------------------------------------------------------- 11 Et chez toi ?
  J("plopette-1", q("abonne") - 0.02, 0.24); J("plopette-3", q("abonne") + 0.1, 0.24); J("bouton", e.pousse, 0.46, { duck: 0.35 }); J("panneau", e.tournePan, 0.36, { duck: 0.4 });
  J("frites", e.frite + 0.2, 0.28); J("frites", e.frite + 0.75, 0.18); J("clin", e.clin, 0.36); J("question", t(d, 13, 20) - 0.05, 0.26);
  return valides(c.sons);
}
