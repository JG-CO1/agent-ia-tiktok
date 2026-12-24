/**
 * « Le bus » — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel ; elle se tait quand le bus passe sans s'arrêter, jusqu'à la course.
 * Bruitages synthétisés (video/public/sfx/bus/, src/audio/synth-bus.ts), aucun mot : tous calés sur les gestes de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { t, type Donnees } from "../atelier/temps";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, lire, valides, type Pt } from "../numbers";
import { DUREES } from "./durees";
import { E } from "./histoire";

const O = (n: string) => `sfx/bus/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { freins: 0.48, klaxon: 0.36, vague: 0.46, rires: 0.32, "rire-1": 0.26, "rire-2": 0.26, oh: 0.32, bravo: 0.32, passe: 0.42, depart: 0.34, arrive: 0.36, saut: 0.4, portes: 0.36, reveil: 0.2, chat: 0.2, ronfle: 0.24, stop: 0.32, motif: 0.3, "motif-court": 0.24, frisson: 0.22, coeur: 0.3, cri: 0.24 };
/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3))));
  const pts: Pt[] = []; for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]); return pts;
}
export function sonsBus(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = m.duree, e = E(d), q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0; if (t0 >= fin - 0.1) return;
    const plein = DUREES[n] ?? 1, dur = Math.min(o.duree ?? plein, fin - t0); if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < plein - 0.02 ? 0.08 : 0 });
  };
  const suite = (n: string, a: number, b: number, pas: number, vol: number) => { for (let x = a, k = 0; x < b; x += pas, k++) H(`${n}-${1 + (k % 3)}`, x, vol); };
  const essuie = (a: number, b: number, vol: number) => { for (let x = a, k = 0; x < b; x += 0.42, k++) H(`essuie-${1 + (k % 2)}`, x, vol); };
  // ---------------------------------------------------------------- Musique : silence du bus qui passe, elle revient avec la course
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.accel - 0.1, q("couru") - 0.05]]), { duck: 0.5 });
  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: DUREES[n] - 0.02 });
  boucle("ralenti", 0.5, 0.45, fenetres([[0.4, q("pere"), 0.34], [e.phares + 0.9, q("repart"), 0.3], [e.arrive + 0.4, q("lendemain"), 0.32], [q("monte"), q("gars"), 0.26], [q("feu"), q("retro"), 0.26], [q("encore") + 0.7, e.recule + 0.2, 0.3]], fin));
  boucle("route", 0.5, 0.45, fenetres([[q("pere"), q("leve"), 0.4], [q("chaussettes"), q("effet"), 0.2], [q("gars") + 0.6, q("feu"), 0.36], [q("retro"), q("encore"), 0.38]], fin));
  boucle("nuit", 0.5, 0.45, fenetres([[0, q("pere"), 0.26], [q("leve"), q("gare"), 0.14], [q("gare"), q("potes"), 0.2], [q("lendemain"), q("monte"), 0.4], [q("ligne"), q("encore"), 0.16], [q("encore"), fin, 0.26]], fin));
  boucle("cabine", 0.5, 0.45, fenetres([[q("pere"), q("leve"), 0.12], [q("dame"), e.oh - 0.2, 0.18], [q("gars"), q("feu"), 0.3], [q("feu"), q("retro"), 0.2], [q("retro"), q("encore"), 0.1]], fin));
  // ---------------------------------------------------------------- 1 Un bus à ma fenêtre
  H("freins", 0, 0.48, { duck: 0.38 }); H("papiers", 0.06, 0.24); H("inspire", 0.32, 0.2); H("tissu", 0.5, 0.18); H("klaxon", 0.98, 0.2);
  H("whoosh", q("museau") - 0.1, 0.14); H("buee", e.essuie, 0.26); H("essuie-1", q("museau") + 0.12, 0.16); H("coucou", e.essuie + 0.7, 0.24); H("essuie-2", e.essuie + 1.0, 0.14);
  // ---------------------------------------------------------------- 2 Douze mètres, sous ma chambre
  H("whoosh", q("arret") - 0.12, 0.18); H("chat", q("arret") + 0.55, 0.18); H("neige-1", q("arret") + 0.95, 0.18); H("tissu", t(d, 1, 7), 0.16); H("neige-2", t(d, 1, 7) + 0.25, 0.16); H("coucou", t(d, 1, 8) + 0.3, 0.12);
  H("metre", q("douze") + 0.02, 0.24); suite("neige", q("douze") + 0.1, q("pere") - 0.35, 0.29, 0.22); H("metre", q("douze") + 0.95, 0.22); H("metre-clac", q("pere") - 0.3, 0.3);
  // ---------------------------------------------------------------- 3 C'est mon père
  H("whoosh", q("pere") - 0.1, 0.12); H("tissu", q("pere") + 0.55, 0.16); H("coucou", q("pere") + 0.8, 0.2); H("siege", q("pere") + 1.4, 0.14); H("clignote", q("pere") + 1.65, 0.16);
  H("ronfle", q("leve") + 0.05, 0.24, { duck: 0.42 }); suite("bois", q("leve") + 0.2, q("leve") + 1.4, 0.36, 0.12); H("planche", q("leve") + 0.75, 0.16); H("whoosh", e.part - 1.0, 0.12); H("fenetre", t(d, 2, 13) - 0.5, 0.12); suite("bois", t(d, 2, 14), t(d, 2, 14) + 0.85, 0.3, 0.16); H("sac", t(d, 2, 16) + 0.3, 0.16); H("soupir", t(d, 2, 17) + 0.1, 0.18); H("coeur", t(d, 2, 19) + 0.1, 0.18);
  // ---------------------------------------------------------------- 4 Vingt heures douze, trente secondes
  H("reveil", t(d, 3, 1) + 0.05, 0.18); H("tissu", q("gare") + 0.4, 0.12); H("arrive", e.phares - 0.35, 0.34); suite("bois", e.phares + 0.15, e.phares + 0.75, 0.22, 0.2); H("freins", e.phares + 0.55, 0.3, { duck: 0.42 });
  H("tissu", q("mains") + 0.05, 0.14); H("main-vitre", e.main, 0.34, { duck: 0.42 }); H("motif-court", e.main + 0.12, 0.22); H("coucou", e.coucou, 0.28, { duck: 0.42 }); essuie(e.coucou - 0.2, q("repart") - 0.15, 0.15);
  H("depart", q("repart") - 0.08, 0.32); H("clignote", q("repart") + 0.25, 0.16); H("essuie-1", q("repart") + 0.4, 0.12); H("soupir", q("repart") + 0.55, 0.12);
  // ---------------------------------------------------------------- 5 Mardi, mes potes
  H("lit", q("potes") + 0.1, 0.22); H("tissu", q("potes") + 0.35, 0.14); H("arrive", e.arrive - 0.55, 0.3); H("klaxon", e.arrive + 0.5, 0.26, { duck: 0.42 }); H("oh", e.arrive + 0.55, 0.28);
  H("rires", q("rire") - 0.05, 0.32, { duck: 0.42 }); H("lit", q("rire") + 0.3, 0.2); H("lit", q("rire") + 0.8, 0.18); H("rire-1", q("rire") + 1.0, 0.2); essuie(q("rire") + 0.2, q("crie") - 0.2, 0.1);
  H("fenetre", e.cri - 0.78, 0.32); H("inspire", e.cri - 0.4, 0.22); H("cri", e.cri, 0.22); H("rire-2", e.cri + 0.65, 0.14); H("cri", q("honte") + 0.02, 0.18); H("rire-1", q("honte") + 0.35, 0.16); H("tissu", e.baisse + 0.15, 0.2); H("coeur", e.baisse + 0.55, 0.26); H("soupir", e.baisse + 0.7, 0.16);
  // ---------------------------------------------------------------- 6 Le lendemain : il est passé
  H("whoosh", q("lendemain") - 0.1, 0.12); H("planche", q("lendemain") + 0.45, 0.16); H("tissu", q("lendemain") + 0.7, 0.12); H("reveil", t(d, 5, 2) - 0.08, 0.2); H("arrive", e.loin + 0.3, 0.18); H("arrive", e.ralenti - 0.8, 0.26);
  H("clignote", e.ralenti + 0.1, 0.18); H("passe", e.accel - 0.55, 0.42, { duck: 0.42 }); H("bois-1", e.accel + 0.1, 0.16); H("bois-2", e.accel + 0.4, 0.14); H("coeur", e.passe - 0.1, 0.22); H("coeur", e.noir + 0.25, 0.3); H("coeur", e.noir + 0.85, 0.26);
  // ---------------------------------------------------------------- 7 J'ai couru
  H("inspire", e.detale - 0.35, 0.26); H("fenetre", e.detale - 0.1, 0.3); H("whoosh", q("couru") - 0.02, 0.24); H("saut", q("couru") + 0.48, 0.4, { duck: 0.42 }); H("neige-1", q("couru") + 0.72, 0.28);
  suite("neige", q("chaussettes") + 0.04, q("effet") - 0.05, 0.21, 0.32); H("cri", q("chaussettes") + 0.5, 0.14); H("cri", q("chaussettes") + 1.1, 0.14); H("frisson", t(d, 6, 7) - 0.1, 0.2);
  H("vague", e.vague - 0.04, 0.46, { duck: 0.4 }); H("whoosh", e.vague, 0.24); H("inspire", e.vague + 0.25, 0.18); H("gouttes", e.vague + 0.8, 0.22); H("gouttes", q("monte") + 0.35, 0.18);
  // ---------------------------------------------------------------- 8 Je suis monté
  H("portes", e.ouvre - 0.02, 0.36, { duck: 0.42 }); H("bois-1", q("monte") + 0.34, 0.24); H("bois-2", q("monte") + 0.6, 0.24); H("pschitt", q("monte") + 0.72, 0.16);
  H("gouttes", q("dame") + 0.1, 0.24); H("ploc-1", q("dame") + 0.75, 0.2); H("ploc-2", q("dame") + 1.25, 0.18); H("frisson", t(d, 7, 7), 0.18); H("ploc-1", t(d, 7, 9) + 0.2, 0.16); H("sac", e.oh - 0.75, 0.2); H("siege", e.oh - 0.6, 0.22); H("ploc-2", e.oh - 1.1, 0.14);
  H("coucou", e.oh - 0.04, 0.24); H("tissu", e.oh + 0.2, 0.14); H("motif-court", e.nom + 0.25, 0.22);
  H("siege", q("gars") + 0.02, 0.22); H("bois-3", q("gars") + 0.2, 0.18); for (let i = 0; i < 4; i++) H("siege", e.but - 0.1 + i * 0.13, 0.16); H("oh", e.but + 0.45, 0.24); H("tissu", e.but + 0.05, 0.16); H("rire-2", t(d, 8, 9) + 0.1, 0.24); H("rires", q("maths") - 0.4, 0.2);
  H("tissu", e.maths - 0.2, 0.14); H("bois-1", q("maths") + 0.4, 0.14); H("ploc-1", q("maths") + 0.8, 0.14); H("rire-1", e.nous + 0.1, 0.24);
  // ---------------------------------------------------------------- 9 Il parle de moi
  H("whoosh", q("prenom") - 0.1, 0.18); H("bravo", q("prenom") + 0.08, 0.3); H("siege", q("prenom") + 0.3, 0.16);
  H("feu", q("feu") + 0.02, 0.28); H("pschitt", q("feu") + 0.08, 0.2); H("tissu", q("feu") + 0.35, 0.14); H("bois-2", q("feu") + 0.6, 0.14); H("rire-2", q("feu") + 1.3, 0.18); H("coeur", e.moi - 0.5, 0.2);
  H("photo", q("photos") + 0.25, 0.3); H("photo", q("photos") + 0.75, 0.2); H("feu", q("photos") + 1.0, 0.24); H("motif-court", q("photos") + 0.05, 0.2); H("depart", q("photos") + 1.05, 0.2);
  // ---------------------------------------------------------------- 10 J'voulais pas t'foutre la honte
  H("clignote", q("retro") + 0.2, 0.12); H("siege", q("retro") + 0.6, 0.12); H("coeur", e.honte + 0.3, 0.24); H("soupir", e.honte + 0.75, 0.16); suite("bois", q("assis") + 0.1, e.assis + 0.1, 0.32, 0.18); H("siege", e.assis + 0.32, 0.28); H("tissu", e.pose + 0.15, 0.14); H("motif-court", e.pose + 0.35, 0.18);
  H("whoosh", q("ligne") - 0.1, 0.16); H("stop", q("ligne") + 0.35, 0.28); essuie(q("ligne") + 0.7, q("encore") - 0.2, 0.12); H("motif", e.ligne - 0.1, 0.24);
  // ---------------------------------------------------------------- 11 Tout le bus me fait coucou
  H("arrive", q("encore") - 0.05, 0.3); suite("bois", q("encore") + 0.25, q("encore") + 1.05, 0.26, 0.18); H("freins", q("encore") + 0.5, 0.34, { duck: 0.42 }); H("fenetre", q("encore") + 1.5, 0.26); H("klaxon", e.stop + 0.2, 0.28); H("reveil", t(d, 11, 2), 0.14);
  H("bravo", q("tous") - 0.05, 0.32, { duck: 0.42 }); H("coucou", e.coucou2, 0.28); H("rires", e.coucou2 + 0.3, 0.18); H("ploc-1", q("tous") + 0.9, 0.18); essuie(q("tous") + 0.3, q("question") - 0.2, 0.1); H("bois-1", q("tous") + 0.5, 0.12);
  // ---------------------------------------------------------------- 12 Et toi ?
  H("bois-2", e.toi - 0.2, 0.14); H("bois-3", e.toi + 0.15, 0.12); H("depart", e.recule - 0.1, 0.3); H("clignote", e.recule + 0.4, 0.14); H("tissu", e.recule + 0.6, 0.12); H("klaxon", e.la + 0.45, 0.14); H("soupir", e.la + 0.95, 0.14);
  return valides(c.sons);
}
