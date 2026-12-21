/**
 * « La ville des bruitages humains » (humour) — bande son. MUSIQUE DE MARQUE version « rapide » (../marque, gain 0,30), très discrète,
 * fortement baissée sous les voix (duck 0,65), jamais coupée (coussin ≥ 0,3) ; ambiance de la place (oiseaux, murmure) et clapotis de
 * la fontaine en continu : jamais de silence total. Bruitages ORIGINAUX (src/audio/synth-bruitages.ts, video/public/sfx/bruitages/).
 * Règle du sketch : les VRAIS bruits des objets restent SOUS les bruits humains de la voix (serrure sous le « griiic », moteur sous le
 * « brrraaang », ding sous « ding »…) ; effets comiques sur les réactions (boing, swish, whoosh aux coupes, « pop » discret des bulles).
 * Silence stratégique : après le HURLEMENT (crash + vitres + pigeons), scratch de disque, la musique se retire (coussin) jusqu'à
 * « C'était quoi, cet objet ? ». Concert final : les CLAQUEMENTS de porte en rythme (instants `e.clacs`, ceux de l'image), le fouet
 * (swish), des sonnettes, puis le grondement de l'ESSORAGE. Sons forts plafonnés (0,3 à 0,5) : la voix reste toujours au-dessus.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { courbeMarque, musiqueMarque } from "../marque";
import { chef, duree, valides } from "../numbers";
import { BAT, R, bulles } from "./histoire";

const O = (n: string) => `sfx/bruitages/${n}.wav`;
const PLAFOND: Record<string, number> = {
  [O("claque")]: 0.4,
  [O("crash")]: 0.42,
  [O("vitres")]: 0.3,
  [O("pigeons")]: 0.32,
  [O("scratch")]: 0.32,
  [O("moteur-mixeur")]: 0.26,
  [O("sonnette")]: 0.26,
  [O("boing")]: 0.3,
  [O("whoosh")]: 0.24,
  [O("swish")]: 0.26,
  [O("pop")]: 0.12,
  [O("ding")]: 0.3,
  [O("bzzz")]: 0.22,
  [O("hochet")]: 0.24,
  [O("miaou")]: 0.3,
};

export function sonsBruitages(_r: RecitBlocs, m: Minutage, _p: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = R({ data });
  const e = d.e;
  const c = chef(m, d);
  const fin = d.fin;
  const S = (s: number) => (s >= e.cuts.scene.length ? fin : e.cuts.scene[s]);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; fade?: number; duree?: number } = {}) => {
    const src = O(n);
    if (!Number.isFinite(t0) || t0 < 0 || t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck, duree: dur, fade: Math.max(o.fade ?? 0, dur < duree(src) - 0.02 ? 0.06 : 0) });
  };
  const pas = (t0: number, t1: number, dt: number, vol: number) => {
    for (let i = 0, tp = t0; tp < t1; i++, tp += dt) H(i % 2 ? "pas-b" : "pas-a", tp, vol, { duck: 0.5 });
  };

  // ---------------------------------------------------------------- Musique (très discrète, jamais de trou) et ambiances
  // Creux (coussin 0,3) : sous le hurlement (le crash prend la place), puis le SILENCE stratégique jusqu'à « C'était quoi » (+0,3 s).
  musiqueMarque(c, "rapide", courbeMarque(fin, [[e.cri7 - 0.2, e.cetait + 0.3]]), { duck: 0.65 });
  c.piste(O("ambiance-place"), 0.42, 0.3, () => 0.55, { periode: duree(O("ambiance-place")) - 0.02 });
  c.piste(O("fontaine"), 0.3, 0.3, (x) => (x >= e.essore9 ? 0.25 : 0.4), { periode: duree(O("fontaine")) - 0.02 });
  // l'ESSORAGE : grondement de tambour à partir du « Essorage » (fondu d'entrée 0,4 s)
  c.piste(O("essorage"), 0.42, 0.35, (x) => (x < e.essore9 ? 0 : Math.min(1, (x - e.essore9) / 0.4) * 0.8), { periode: duree(O("essorage")) - 0.02 });

  // ---------------------------------------------------------------- « Pop » discret à l'apparition de chaque bulle d'onomatopée
  for (const b of bulles(e)) H("pop", b.t0, 0.1, { duck: 0.7 });
  // ---------------------------------------------------------------- Whoosh aux changements de scène
  for (let s = 1; s < e.cuts.scene.length; s++) if (s !== 7) H("whoosh", S(s) - 0.18, 0.18, { duck: 0.6 });

  // ---------------------------------------------------------------- S1 la brosse à dents (les passants passent)
  pas(0.3, 4.2, 0.36, 0.05);
  H("boing", e.manuelle + 0.55, 0.18, { duck: 0.6 });
  // ---------------------------------------------------------------- S2 la règle
  pas(S(1) + 0.2, e.sauf, 0.4, 0.04);
  // ---------------------------------------------------------------- S3 la porte neuve (serrure SOUS le « griiic », claquement SOUS le « clac »)
  H("serrure", e.ouvre3, 0.2, { duck: 0.6 });
  H("claque", e.claque3, 0.3, { duck: 0.5 });
  H("boing", e.claque3 + 0.08, 0.2, { duck: 0.55 });
  H("swish", e.caresse3 - 0.05, 0.14, { duck: 0.6 });
  // ---------------------------------------------------------------- S4 le vélo de course (pédalier en roue libre SOUS les « vroom »)
  for (let t0 = S(3) + 0.1; t0 < e.virage; t0 += duree(O("pedalier")) - 0.05) H("pedalier", t0, 0.16, { duck: 0.6 });
  H("derailleur", e.krrrk + 0.05, 0.22, { duck: 0.55 });
  H("sonnette", e.deux + 0.3, 0.2, { duck: 0.55 });
  H("sonnette", e.course + 0.45, 0.24, { duck: 0.5 });
  H("swish", e.virage + 0.1, 0.2, { duck: 0.5 });
  H("boing", e.finIiih, 0.24, { duck: 0.5 });
  // ---------------------------------------------------------------- S5 le mixeur (moteur et vitres SOUS le « brrraaang »)
  H("moteur-mixeur", e.mixe5, 0.2, { duck: 0.6, duree: Math.max(0.3, e.finMixe5 - e.mixe5 + 0.15) });
  H("vitres", e.mixe5 + 0.1, 0.18, { duck: 0.6, duree: Math.max(0.3, e.finMixe5 - e.mixe5 + 0.2) });
  H("swish", e.petales5, 0.16, { duck: 0.6 });
  H("miaou", e.chat5, 0.26, { duck: 0.5 });
  H("whoosh", e.chat5 + 0.05, 0.2, { duck: 0.5 });
  H("miaou", e.chatRetombe5 + 0.05, 0.2, { duck: 0.6 });
  H("boing", e.chatRetombe5 + 0.55, 0.2, { duck: 0.55 });
  // ---------------------------------------------------------------- S6 toute la ville (les vrais bruits SOUS les mots de Zoé)
  pas(S(5) + 0.1, e.hochet + 0.6, 0.38, 0.05);
  H("ding", e.toast6, 0.22, { duck: 0.55 });
  H("boing", e.toast6 + 0.05, 0.14, { duck: 0.6 });
  H("bzzz", e.bz6, 0.18, { duck: 0.6 });
  H("hochet", e.hochet6, 0.2, { duck: 0.6 });
  // ---------------------------------------------------------------- S7 le hurlement
  H("swish", e.stop - 0.05, 0.2, { duck: 0.5 });
  H("serrure", e.griiic7 + 0.05, 0.14, { duck: 0.6 });
  H("derailleur", e.vroom7 + 0.05, 0.14, { duck: 0.6 });
  H("moteur-mixeur", e.brrr7, 0.12, { duck: 0.6, duree: 0.7 });
  H("boing", e.non + 0.2, 0.16, { duck: 0.6 });
  H("crash", e.cri7, 0.4, { duck: 0.25 });
  H("vitres", e.cri7 + 0.05, 0.28, { duck: 0.4, duree: Math.max(0.3, e.finCri7 - e.cri7 + 0.5) });
  H("pigeons", e.pigeons7, 0.3, { duck: 0.4 });
  H("scratch", e.finCri7 + 0.08, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- S8 le plus beau bruit (silence stratégique, puis le chœur)
  H("boing", e.encore1 + 0.05, 0.14, { duck: 0.6 });
  H("crash", e.choeur8, 0.34, { duck: 0.35 });
  H("vitres", e.choeur8 + 0.05, 0.24, { duck: 0.45, duree: Math.max(0.3, e.meme8 - e.choeur8) });
  // ---------------------------------------------------------------- Les PORTES qui claquent en rythme (S8 fin, S9 : le concert)
  e.clacs.forEach((t0, i) => H("claque", t0 - 0.01, i % 2 ? 0.27 : 0.34, { duck: 0.45 }));
  // ---------------------------------------------------------------- S9 le concert
  pas(S(8) + 0.05, e.sur9, 0.22, 0.06);
  for (const t0 of e.fouet9) H("swish", t0 - 0.12, 0.24, { duck: 0.5 });
  H("sonnette", e.velos + 0.25, 0.22, { duck: 0.55 });
  for (let t0 = e.maintenant + 0.05 + BAT; t0 < e.essore9 - 0.2; t0 += 4 * BAT) H("sonnette", t0, 0.14, { duck: 0.6 });
  H("whoosh", e.essore9 - 0.1, 0.22, { duck: 0.5 });
  return valides(c.sons);
}
