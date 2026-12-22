/**
 * « Personne ne finit ses phrases » (humour, lot 34 C) — bande son. MUSIQUE DE MARQUE « rapide » (../marque, 0,30), baissée sous les voix
 * (duck 0,65), jamais coupée ; coussin très bas quand la ville a disparu (S8). Ambiances en boucle : la place, le clapotis, le vent du champ.
 * Bruitages ORIGINAUX (src/audio/synth-phrases.ts), calés sur les événements de l'image. Gimmicks :
 *   — le « pouf » : TOUJOURS le même fichier, à peine audible en S2, énorme en S8 (volume lu dans la liste `disparitions`) ;
 *   — trois notes montantes suspendues à chaque « … » prononcé.
 * STING exactement au « pouf » de la boulangerie, précédé d'un silence (cœur, vent). Sons forts plafonnés : la voix domine.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { ECLAIRS, R, bulles } from "./histoire";

const O = (n: string) => `sfx/phrases/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("sting")]: 0.45,
  [O("boum")]: 0.48,
  [O("splash")]: 0.46,
  [O("disque")]: 0.34,
  [O("poing")]: 0.42,
  [O("violon")]: 0.2,
  [O("violon-stop")]: 0.26,
  [O("applaudissements")]: 0.28,
  [O("canard")]: 0.18,
  [O("ding")]: 0.2,
  [O("vache")]: 0.16,
  [O("whoosh")]: 0.22,
  [O("pouf")]: 0.48,
  [O("pop-retour")]: 0.42,
};

export function sonsPhrases(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const S = (s: number) => (s >= e.cuts.length ? fin : e.cuts[s]);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.36), { duck: o.duck ?? 0.55, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.08 : 0) });
  };
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };
  const boucle = (n: string, gain: number, zones: Array<[number, number, number]>) =>
    c.piste(O(n), gain, 0.35, (x) => zones.reduce((v, [a, b, k]) => Math.max(v, k * Math.min(1, Math.max(0, (x - a) / 0.15)) * Math.min(1, Math.max(0, (b - x) / 0.15))), 0), { periode: duree(O(n)) - 0.02 });

  // ---------------------------------------------------------------- Musique et ambiances
  const retour = e.retour.find((p) => p.id === "boulange")!.t;
  const base = courbeMarque(fin, [[e.boum4 - 0.02, e.ahoui4 - 0.1], [e.stop7 - 0.04, e.finissez7 - 0.1], [e.finAah7, S(7)], [e.un8 + 0.4, retour - 0.1]]);
  musiqueMarque(c, "rapide", base, { duck: 0.65 });
  boucle("place", 0.5, [[0, e.boum4, 0.7], [e.ahoui4, e.stop7, 0.6], [e.finissez7, e.aah7, 0.4], [e.retour.find((p) => p.id === "place")!.t, fin, 0.7]]);
  boucle("clapotis", 0.3, [[e.splash1, S(1), 0.8], [S(4), e.dispo.find((p) => p.id === "fontaine")!.t, 0.6], [e.pont6, e.roman6, 0.9], [e.retour.find((p) => p.id === "fontaine")!.t, S(8) + 8.9, 0.5]]);
  boucle("champ", 0.55, [[e.finAah7, e.pouf8, 0.35], [e.pouf8 + 0.1, retour, 0.9], [retour, fin, 0.25]]);

  // ---------------------------------------------------------------- GIMMICK 1 : le pouf, puis le pop du retour
  const rafale = e.dispo.find((p) => p.id === "tour3")!.t;
  for (const p of e.dispo) {
    if (p.id === "place" || p.id === "placeB" || p.id === "sud" || p.id === "riviere") continue;
    const enRafale = p.t >= rafale && p.t < rafale + 1.2;
    H("pouf", p.t, enRafale ? 0.16 : 0.07 + 0.4 * p.force ** 1.5, { duck: p.force > 0.55 ? 0.7 : 0.6 });
  }
  let dernier = -1;
  for (const p of e.retour) {
    if (p.id === "placeB" || p.id === "place" || p.t - dernier < 0.1) continue;
    dernier = p.t;
    H("pop-retour", p.t - 0.15, p.id === "boulange" ? 0.42 : 0.14 + 0.14 * p.force, { duck: 0.65 });
  }
  // ---------------------------------------------------------------- GIMMICK 2 : trois notes suspendues, puis la bulle qui tombe
  for (const b of bulles(e)) {
    H("trois-notes", b.t0 + 0.12, 0.2, { duck: 0.6 });
    H("bulle-tombe", b.t0 + 0.83, 0.2, { duck: 0.5 });
  }
  for (const t0 of [e.retour6 + 0.62, e.nepas6 + 0.55, e.assassin6 + 1.25, e.vous6 + 0.72]) H("trois-notes", t0, 0.18, { duck: 0.6 });
  H("trois-notes", e.finC9 + 0.02, 0.24, { duck: 0.6 });

  // ---------------------------------------------------------------- Whoosh aux changements de scène
  for (const s of [1, 2, 3, 4, 5, 6]) H("whoosh", S(s) - 0.18, 0.18, { duck: 0.6 });
  // ---------------------------------------------------------------- S1 le trou
  pas(0.12, e.quoi1 - 0.2, 0.34, 0.12);
  H("chute", e.chute1 - 0.02, 0.22);
  H("splash", e.splash1, 0.46, { duck: 0.4 });
  H("canard", e.sort1 + 0.12, 0.18);
  H("canard", e.trou1b + 0.42, 0.12);
  // ---------------------------------------------------------------- S3 la baguette
  H("croute", e.baguette3 + 0.1, 0.18);
  H("croute", e.croque3, 0.34, { duck: 0.35 });
  H("croute", e.croque3 + 0.2, 0.24, { duck: 0.4 });
  H("cheveux", e.effet3, 0.34, { duck: 0.45 });
  // ---------------------------------------------------------------- S4 le four
  H("porte-four", e.jamais4b + 0.36, 0.14);
  H("porte-four", e.claque4 - 0.01, 0.36, { duck: 0.35 });
  H("boum", e.boum4, 0.48, { duck: 0.4 });
  for (const t0 of [e.boum4 + 0.55, e.ahoui4 + 0.62, e.ca4 + 0.72]) H("cils", t0, 0.24, { duck: 0.35 });
  // ---------------------------------------------------------------- S5 Steeve : le violon ridicule… arrêt net
  const coupe = e.dispo.find((p) => p.id === "violon")!.t;
  H("violon", S(4) + 0.04, 0.2, { duck: 0.55, duree: Math.min(6.2, coupe - S(4) - 0.04) });
  H("violon-stop", coupe - 0.03, 0.26, { duck: 0.4 });
  H("petales", e.margot5 + 0.75, 0.14);
  H("coeur", e.je5 + 0.4, 0.3, { duck: 0.35 });
  H("coeur", e.oui5 + 0.85, 0.3, { duck: 0.35 });
  pas(e.bien5 + 0.22, S(5) - 0.2, 0.28, 0.1);
  // ---------------------------------------------------------------- S6 partout
  H("ding", e.retour6 - 0.1, 0.1);
  H("planche", e.danger6 + 0.1, 0.26, { duck: 0.5 });
  H("page", e.roman6 + 0.5, 0.18);
  H("page", e.assassin6 - 0.2, 0.26);
  for (let i = 0; i < 3; i++) H("tape", e.docteur6 + 0.2 + i * 0.45, 0.2, { duck: 0.5 });
  pas(e.vous6 + 0.1, S(6) - 0.15, 0.3, 0.12);
  // ---------------------------------------------------------------- S7 le craquage
  H("disque", e.stop7 - 0.05, 0.34, { duck: 0.4 });
  for (const t0 of [e.sujet7, e.verbe7, e.compl7, e.point7]) H("poing", t0 + 0.04, 0.38, { duck: 0.4 });
  H("montee", e.point7 - 1.45, 0.16, { duck: 0.6 });
  // ---------------------------------------------------------------- S8 la révélation
  for (const t0 of [e.margot8 + 0.5, e.un8 + 0.2, e.pouf8 - 0.42]) H("coeur", t0, 0.36, { duck: 0.35 });
  H("sting", e.pouf8, 0.42, { duck: 0.5 });
  H("grillon", e.ma8 + 1.0, 0.2, { duck: 0.35 });
  H("vache", e.cinema8 - 0.12, 0.14, { duck: 0.5 });
  H("grillon", e.piscine8 - 0.3, 0.12, { duck: 0.5 });
  // le flash-back : rembobinage et rafale de poufs
  H("rembobine", e.flash[0], 0.2, { duck: 0.6 });
  ECLAIRS.forEach((_, i) => H("pouf", e.flash[0] + ((e.flash[1] - e.flash[0]) * i) / ECLAIRS.length + 0.03, 0.3, { duck: 0.65 }));
  H("coeur", e.finQui8 + 0.02, 0.34, { duck: 0.3 });
  // ---------------------------------------------------------------- S9 bravo
  H("applaudissements", S(8) + 0.05, 0.24, { duck: 0.55 });
  H("applaudissements", e.bravo9 + 0.2, 0.2, { duck: 0.55 });
  H("petales", e.margot9 + 0.3, 0.16);
  H("violon", e.jeAussi9 + 0.35, 0.16, { duck: 0.55, duree: Math.max(0.5, S(8) + 8.85 - e.jeAussi9 - 0.35), fade: 0.2 });
  H("tape", e.cest9 + 0.4, 0.26, { duck: 0.4 });
  H("confettis", e.retour.find((p) => p.id === "coiff")!.t, 0.24, { duck: 0.6 });
  H("applaudissements", e.finC9 + 0.05, 0.28, { duck: 0.6 });
  H("ding", e.finC9 + 0.14, 0.2, { duck: 0.5 });
  return valides(c.sons);
}
