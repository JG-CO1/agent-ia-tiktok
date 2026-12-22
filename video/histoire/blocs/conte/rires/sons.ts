/**
 * « Règle n°19 : les rires » (rires) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, toujours baissée sous la
 * voix, avec un creux stratégique (jamais vide) devant la porte de la cave, jusqu'au STING sur « Tom ». Bruitages synthétisés
 * (video/public/sfx/rires/, src/audio/synth-rires.ts) : des RIRES sans aucun mot, la lumière qui s'allume (« fwoom ») et s'éteint, et tous
 * les gestes visibles, calés sur les événements de histoire.ts.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, t as mot } from "./histoire";

const O = (n: string) => `sfx/rires/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("sting")]: 0.45, [O("montee")]: 0.26, [O("coeur")]: 0.32, [O("rire-famille")]: 0.32, [O("rire-ville")]: 0.3, [O("fou-rire")]: 0.36, [O("cascade")]: 0.36, [O("vague")]: 0.36, [O("minuit")]: 0.3, [O("carillon")]: 0.26, [O("bois")]: 0.36, [O("porte")]: 0.34, [O("rire-papi")]: 0.32, [O("gloussement")]: 0.28 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsRires(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const q = e.c;
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(src) - 0.02 ? 0.08 : 0 });
  };

  // ---------------------------------------------------------------- Musique : creux de « pas envie de rire » jusqu'au STING (« Tom »)
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[q.s4p3 + 0.2, q.s5p1 - 0.2], [q.s6p5 + 0.3, e.tom - 0.1], [e.noir - 0.3, q.s8p1 - 0.2]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("crepuscule", 0.5, 0.4, fenetres([[0, q.s2p1, 0.26], [q.s2p2, q.s2p3, 0.22], [q.s3p5, q.s4p1, 0.24], [q.s4p1, q.s4p3, 0.08], [q.s4p3, q.s5p1, 0.28], [q.s5p2, q.s5p3, 0.2], [q.s8p3, q.s9p1, 0.16], [q.s9p7, q.s9p8, 0.2], [q.s10p1, q.s10p3, 0.22], [q.s10p4, fin, 0.24]], fin));
  boucle("maison-nuit", 0.5, 0.45, fenetres([[q.s4p1, q.s4p3, 0.24], [q.s5p1, q.s6p2, 0.26], [q.s6p2, q.s6p3, 0.1]], fin));
  boucle("cave", 0.5, 0.45, fenetres([[q.s6p2 + 0.3, q.s7p1, 0.26], [q.s7p1, q.s8p1, 0.3], [q.s8p1, q.s8p3, 0.24], [q.s9p1, e.ri - 0.2, 0.22]], fin));

  // ---------------------------------------------------------------- 1 La règle : une maison, puis deux, puis trois
  H("rire-boulangere", 0, 0.36, { duck: 0.45 });
  H("fwoom", 0.02, 0.38, { duck: 0.5 });
  H("fwoom-2", e.rire2 - 0.02, 0.3);
  H("fwoom-3", e.rire3 - 0.02, 0.28);
  H("bois", e.main + 0.33, 0.34);
  H("whoosh", q.s1p3 - 0.18, 0.16);
  H("rire-boulangere", q.s1p3 + 0.05, 0.18, { duree: 1.6 });
  [0.25, 0.7, 1.1, 1.45, 1.8].forEach((x, k) => H(["fwoom", "fwoom-2", "fwoom-3"][k % 3], q.s1p3 + x - 0.02, 0.24 - 0.02 * k));
  // ---------------------------------------------------------------- 2 Les gags
  H("baguette", q.s2p1 + 0.05, 0.3);
  H("rire-boulangere", q.s2p1 + 0.15, 0.28, { duree: 1.5 });
  H("fwoom", q.s2p2 - 0.02, 0.26);
  H("chaussons", q.s2p2 + 0.15, 0.12);
  H("gloussement", q.s2p3 + 0.02, 0.28);
  H("crayon", q.s2p4 + 0.02, 0.3, { duree: 0.85 });
  H("eteint", q.s2p4 + 0.15, 0.2, { duree: 0.7 });
  H("plume", e.chatouille2 - 0.12, 0.26);
  H("fwoom-2", e.chatouille2, 0.24);
  H("gloussement", e.chatouille2 + 0.05, 0.22, { duree: 0.75 });
  H("cuillere", q.s2p5 + 0.35, 0.24);
  H("cuillere", q.s2p5 + 1.25, 0.18, { duree: 0.4 });
  H("oreille", e.oreille - 0.03, 0.38, { duck: 0.6 });
  // ---------------------------------------------------------------- 3 Papi
  H("rire-papi", q.s3p1 + 0.1, 0.24, { duree: 1.9 });
  H("page", q.s3p1 + 1.75, 0.22);
  H("page", q.s3p2 + 0.1, 0.24);
  H("grogne", q.s3p3 + 0.0, 0.3);
  H("rire-famille", q.s3p4 + 0.02, 0.32, { duck: 0.45 });
  H("rire-papi", q.s3p4 + 0.1, 0.26, { duck: 0.45, duree: 1.5 });
  H("fwoom", e.explose3 - 0.05, 0.32);
  H("whoosh", q.s3p5 - 0.12, 0.16);
  H("rire-famille", q.s3p5 + 0.02, 0.14, { duree: 1.5 });
  // ---------------------------------------------------------------- 4 Le printemps
  H("eteint", q.s4p1 + 0.35, 0.34, { duck: 0.55 });
  H("coeur", e.mort + 0.45, 0.24);
  H("cuillere", q.s4p2 + 0.7, 0.08, { duree: 0.4 });
  H("rire-boulangere", q.s4p3 + 0.1, 0.07);
  // ---------------------------------------------------------------- 5 La lumière sous le plancher
  H("latte", q.s5p1 + 0.55, 0.2);
  H("fwoom", mot(d, 4, 6) - 0.05, 0.14);
  H("rire-tom", q.s5p2 + 0.25, 0.07);
  H("chaussons", q.s5p3 + 0.05, 0.2, { duree: 0.85 });
  H("latte", q.s5p3 + 0.8, 0.2);
  H("rire-tom", q.s5p4 + 0.1, 0.1);
  H("latte", q.s5p4 + 0.55, 0.18);
  // ---------------------------------------------------------------- 6 La cave
  H("minuit", e.minuit - 0.05, 0.28);
  H("chaussons", q.s6p1 + 0.15, 0.2);
  H("marches", q.s6p2 + 0.08, 0.3, { duree: 1.65 });
  H("rire-tom", e.riait6 - 0.55, 0.2, { duck: 0.6 });
  H("coeur", q.s6p3 + 0.35, 0.22);
  H("rire-tom", q.s6p4 + 0.55, 0.26, { duck: 0.6, duree: 1.6 });
  H("coeur", q.s6p5 + 0.35, 0.26);
  H("montee", q.s7p1 - 2.1, 0.22, { duck: 0.5 });
  H("coeur", q.s6p5 + 1.35, 0.3);
  H("poignee", e.poignee + 0.3, 0.32);
  // ---------------------------------------------------------------- 7 Tom
  H("porte", e.ouvre - 0.05, 0.32, { duree: 1.15 });
  H("sting", e.tom - 0.03, 0.45, { duck: 0.4 });
  H("rire-tom", q.s7p3 + 0.15, 0.18, { duck: 0.55 });
  H("rire-tom", q.s7p4 + 0.02, 0.24, { duck: 0.55, duree: 1.8 });
  H("renifle", q.s7p4 + 2.05, 0.3);
  H("renifle", e.dit1 + 0.05, 0.26);
  H("eteint", e.arrete + 0.1, 0.3, { duck: 0.55 });
  H("coeur", e.noir + 0.1, 0.28);
  // ---------------------------------------------------------------- 8 Toutes les nuits
  H("chaussettes", q.s8p1 + 0.02, 0.32, { duree: 0.88 });
  H("rire-tom", q.s8p2 + 0.02, 0.18, { duree: 0.75 });
  H("eteint", e.dort - 0.25, 0.16, { duree: 0.7 });
  H("secoue", e.secoue - 0.03, 0.28);
  H("rire-tom", e.secoue + 0.2, 0.2, { duree: 1.0 });
  // ---------------------------------------------------------------- 9 La blague
  H("chaussons", q.s9p1 + 0.02, 0.2, { duree: 0.8 });
  H("assise", e.assise - 0.1, 0.3);
  H("page", mot(d, 8, 6) - 0.05, 0.28);
  H("renifle", e.lit1 + 0.25, 0.18);
  H("pouffe", e.pouffe - 0.1, 0.34, { duck: 0.6 });
  H("fou-rire", e.ri - 0.25, 0.36, { duck: 0.45 });
  H("fwoom", e.ri - 0.2, 0.38, { duck: 0.5 });
  H("vague", q.s9p6 - 0.1, 0.36, { duck: 0.45, duree: 1.7 });
  H("rire-papa", e.papa, 0.28, { duck: 0.5 });
  H("cascade", e.ville - 0.02, 0.36, { duck: 0.45 });
  H("rire-ville", e.ville + 0.3, 0.26, { duck: 0.45 });
  H("savon", e.savon - 0.45, 0.32);
  H("fwoom-2", q.s9p8 - 0.03, 0.24);
  // ---------------------------------------------------------------- 10 L'appel, la fin
  H("rire-ville", q.s10p1 + 0.05, 0.16, { duree: 2.4 });
  H("whoosh", q.s10p2 - 0.15, 0.14);
  H("rire-famille", q.s10p3 + 0.02, 0.24, { duree: 1.6 });
  H("page", q.s10p3 + 0.6, 0.16);
  H("carillon", q.s10p4 + 0.02, 0.24);
  return valides(c.sons);
}
