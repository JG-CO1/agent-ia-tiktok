/**
 * « Commentateurs sportifs » (humour, lot 33 C) — bande son. MUSIQUE DE MARQUE version « rapide » (../marque, gain 0,30), discrète, baissée
 * sous les voix (duck 0,65), jamais coupée (coussin ≥ 0,3 ; un peu plus bas pendant le SILENCE du lancer). Ambiances en boucle selon le
 * lieu : la rue-stade, le frigo de la cuisine, le néon des toilettes, le vent de la rue vide (S7), les tribunes (S9).
 * Bruitages ORIGINAUX (src/audio/synth-commentateurs.ts, video/public/sfx/commentateurs/), calés sur les événements de l'image.
 * Structure sonore : foule et corne pour le « match » de la vie de Norbert ; au STOP, disque rayé ; puis les micros posés (« poc »,
 * « poc »), et le SILENCE STRATÉGIQUE quand le papier vole et que personne ne crie (vent, un grillon) ; STING exactement sur
 * « ET IL LA MET DEDANS ! » ; la poubelle explose, foule en joie, confettis. Sons forts plafonnés (0,3 à 0,5) : la voix domine.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { R, cornes } from "./histoire";

const O = (n: string) => `sfx/commentateurs/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("sting")]: 0.45,
  [O("disque")]: 0.36,
  [O("splotch")]: 0.45,
  [O("jaillit")]: 0.42,
  [O("foule-joie")]: 0.3,
  [O("foule-ooh")]: 0.3,
  [O("corne")]: 0.24,
  [O("klaxon")]: 0.24,
  [O("sifflet")]: 0.18,
  [O("larsen")]: 0.12,
  [O("degringolade")]: 0.4,
  [O("coussin")]: 0.45,
  [O("whoosh")]: 0.24,
  [O("pop")]: 0.18,
  [O("bus-moteur")]: 0.32,
};

export function sonsCommentateurs(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const S = (s: number) => (s >= e.cuts.scene.length ? fin : e.cuts.scene[s]);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.55, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.08 : 0) });
  };
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };
  /** Ambiance bouclée, pleine sur les intervalles donnés (fondus de 0,15 s). */
  const boucle = (n: string, gain: number, zones: Array<[number, number, number]>) =>
    c.piste(O(n), gain, 0.35, (x) => zones.reduce((v, [a, b, k]) => Math.max(v, k * Math.min(1, Math.max(0, (x - a) / 0.15)) * Math.min(1, Math.max(0, (b - x) / 0.15))), 0), { periode: duree(O(n)) - 0.02 });

  // ---------------------------------------------------------------- Musique et ambiances
  const creux: Array<[number, number]> = [[e.stop - 0.05, e.laissez], [e.pose7, e.et8 - 0.1], [e.rate9, e.pouf9 + 0.1]];
  const base = courbeMarque(fin, creux);
  // silence stratégique : coussin encore plus bas pendant que le papier vole et que personne ne crie (jamais zéro)
  const bas = (x: number) => (x > e.vol0 - 0.4 && x < e.et8 ? 0.62 : 1);
  musiqueMarque(c, "rapide", (x) => base(x) * bas(x), { duck: 0.65 });
  boucle("ambiance-rue", 0.5, [[S(1), S(2), 0.8], [S(3), S(4), 0.7], [S(5), e.stop, 0.55], [e.degel, e.depart, 0.3], [e.jaillit, S(8), 0.8]]);
  boucle("ambiance-stade", 0.5, [[S(8), fin, 0.8]]);
  boucle("frigo", 0.2, [[S(2), S(3), 0.7]]);
  boucle("neon", 0.16, [[S(4), S(5), 0.7]]);
  boucle("vent", 0.5, [[e.depart, e.et8, 0.8], [S(0), S(1), 0.25]]);

  // ---------------------------------------------------------------- Whoosh aux changements de scène
  for (const s of [1, 2, 3, 4, 5, 8]) H("whoosh", S(s) - 0.18, 0.2, { duck: 0.6 });

  // ---------------------------------------------------------------- S1 l'œil
  H("pop", e.oeil - 0.05, 0.18);
  H("foule-ooh", e.oeil + 0.2, 0.12, { duck: 0.6 });
  H("sifflet", e.premier - 0.12, 0.12);
  H("rate", e.quel1b + 0.15, 0.12);
  // ---------------------------------------------------------------- S2 la rue-stade
  pas(S(1) + 0.1, e.sauf - 0.2, 0.42, 0.07);
  for (const t0 of cornes(e)) H("corne", t0, 0.22, { duck: 0.5 });
  H("foule-joie", e.tout - 0.05, 0.16, { duck: 0.5, duree: Math.max(0.4, e.sauf - e.tout) });
  H("boing", e.sauf + 0.12, 0.14);
  // ---------------------------------------------------------------- S3 la tartine
  H("grille-pain", e.toast3, 0.24);
  H("pop", e.lache3 + 0.02, 0.18);
  H("pop", (e.lache3 + e.tombe3) / 2, 0.16);
  H("ralenti", e.tombe3 - 0.32, 0.18, { duree: 1.0 });
  H("splotch", e.splat3, 0.44, { duck: 0.35 });
  H("foule-ooh", e.splat3 + 0.12, 0.18, { duck: 0.6 });
  H("rate", e.terrible - 0.1, 0.14);
  H("boing", e.cest3 + 0.02, 0.1);
  H("ralenti", e.rejoue3 - 0.05, 0.28, { duck: 0.5 });
  H("splotch", e.rejoue3 + ((e.splat3 - e.tombe3 + 0.05) / (e.splat3 + 0.3 - e.tombe3 + 0.05)) * (S(3) - e.rejoue3), 0.2, { duck: 0.6 });
  // ---------------------------------------------------------------- S4 le bus
  pas(S(3) + 0.02, e.demarre + 0.35, 0.17, 0.12);
  H("foule-joie", S(3) + 0.1, 0.12, { duck: 0.6 });
  H("bus-portes", e.ferme4, 0.28, { duck: 0.5 });
  H("bus-moteur", e.part4, 0.32, { duck: 0.5 });
  H("klaxon", e.demarre + 0.62, 0.2, { duck: 0.5 });
  H("foule-ooh", e.demarre + 0.5, 0.2, { duck: 0.6 });
  H("boing", e.neutres + 0.1, 0.12);
  // ---------------------------------------------------------------- S5 le vestiaire
  H("pop", e.ah5 - 0.2, 0.18);
  H("pop", e.ah5 - 0.08, 0.16);
  H("chasse-eau", e.ambiance + 0.55, 0.16, { duck: 0.6, fade: 0.4, duree: Math.max(0.5, S(5) - e.ambiance - 0.5) });
  // ---------------------------------------------------------------- S6 Clémence
  H("arrosoir", S(5), 0.2, { duck: 0.55 });
  H("harpe", e.clem6 - 0.12, 0.2, { duck: 0.45 });
  pas(S(5) + 0.05, e.enfin + 0.4, 0.4, 0.07);
  H("feuilles", e.il6 - 0.36, 0.34);
  H("sifflet", e.il6 - 0.22, 0.1);
  H("gouttes", e.sueur1, 0.2);
  H("gouttes", e.sueur2, 0.26);
  H("foule-ooh", e.oh6 + 0.35, 0.22, { duck: 0.6 });
  H("rate", e.boulette + 0.35, 0.16, { duree: Math.max(0.4, e.stop - e.boulette - 0.4) });
  // ---------------------------------------------------------------- S7 le craquage, puis le silence
  H("disque", e.stop - 0.04, 0.34, { duck: 0.4 });
  H("micro-pose", e.pose7, 0.4, { duck: 0.35 });
  H("micro-pose", e.pose7 + 0.42, 0.34, { duck: 0.35 });
  pas(e.depart + 0.1, e.vide - 0.05, 0.46, 0.1);
  H("papier-froisse", e.vide + 0.05, 0.24);
  H("whoosh", e.vol0 - 0.12, 0.2);
  H("papier-vol", e.vol0 + 0.05, 0.22, { duck: 0.45, duree: Math.max(0.5, e.vol1 - e.vol0) });
  H("toc-poubelle", e.vol1 + 0.06, 0.42, { duck: 0.3 });
  H("couvercle", e.couvercle7 - 0.3, 0.26, { duck: 0.45 });
  H("grillon", e.crie + 0.12, 0.2, { duck: 0.4 });
  // ---------------------------------------------------------------- S8 LE BUT
  H("larsen", e.et8 - 0.28, 0.1, { duck: 0.3 });
  H("sting", e.et8 - 0.02, 0.42, { duck: 0.5 });
  H("boing", e.saute8 + 0.3, 0.14);
  H("couvercle", e.toi8 + 0.1, 0.12);
  H("jaillit", e.jaillit, 0.42, { duck: 0.4 });
  H("confettis", e.jaillit + 0.18, 0.28);
  H("foule-joie", e.jaillit + 0.1, 0.24, { duck: 0.6 });
  H("harpe", e.main8, 0.2);
  H("foule-joie", e.on8 + 0.1, 0.2, { duck: 0.6 });
  H("confettis", e.on8 + 0.05, 0.2);
  H("gouttes", e.pleure - 0.05, 0.22);
  // ---------------------------------------------------------------- S9 à deux
  H("sifflet", e.depuis + 0.05, 0.1);
  pas(e.et9, e.rate9 - 0.1, 0.44, 0.09);
  H("foule-joie", e.et9 - 0.05, 0.12, { duck: 0.6 });
  H("degringolade", e.rate9, 0.34, { duck: 0.5 });
  H("coussin", e.pouf9, 0.44, { duck: 0.35 });
  H("foule-ooh", e.rate9 + 0.15, 0.16, { duck: 0.6 });
  H("ralenti", e.rejoue9 - 0.05, 0.28, { duck: 0.5 });
  H("coussin", e.rejoue9 + 0.88 * (e.finRejoue9 - e.rejoue9), 0.22, { duck: 0.55 });
  H("confettis", e.etToi - 0.25, 0.22);
  H("foule-joie", e.ralenti9b + 0.35, 0.26, { duck: 0.6 });
  return valides(c.sons);
}
