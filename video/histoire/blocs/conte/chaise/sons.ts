/**
 * « Règle n°18 : la chaise vide » (chaise) — bande son. Musique de MARQUE (version mélancolique, ../marque), un seul appel, toujours baissée
 * sous la voix, avec un creux stratégique (jamais vide) de l'éclat de peinture à « bleu ». Bruitages synthétisés (video/public/sfx/chaise/,
 * src/audio/synth-chaise.ts ; aucune voix intelligible), calés sur les gestes visibles. Après la chute, les HORLOGES s'arrêtent : on
 * n'entend plus que le poêle ; elles repartent sur le STING.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import { chef, duree, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, N, noel } from "./histoire";

const O = (n: string) => `sfx/chaise/${n}.wav`;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { [O("sting")]: 0.45, [O("choc-chaise")]: 0.45, [O("poing")]: 0.34, [O("montee")]: 0.28, [O("coeur")]: 0.32, [O("cloche-ecole")]: 0.22, [O("acclamation")]: 0.3, [O("moqueries")]: 0.26, [O("carillon")]: 0.26, [O("eclat")]: 0.4, [O("nom-dore")]: 0.32 };

/** Courbe lissée (fondus de 0,3 s) à partir d'intervalles [a, b, gain], échantillonnée tous les 0,05 s. */
function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (t: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (t - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - t) / 0.3))));
  const pts: Pt[] = [];
  for (let t = 0; t <= fin + 0.05; t += 0.05) pts.push([Math.round(t * 100) / 100, Math.round(g(t) * 1000) / 1000]);
  return pts;
}

export function sonsChaise(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = N({ data });
  const c = chef(m, d);
  const fin = d.fin;
  const e = E(d);
  const H = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    const src = O(n);
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(src), fin - t0);
    if (dur < 0.06) return;
    c.hit(src, t0, Math.min(vol, PLAFOND[src] ?? 0.4), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(src) - 0.02 ? 0.05 : 0 });
  };

  // ---------------------------------------------------------------- Musique : creux de l'éclat (S6) jusqu'au STING (« bleu »)
  musiqueMarque(c, "melancolique", courbeMarque(fin, [[e.eclatP + 0.2, e.bleu - 0.05]]), { duck: 0.5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, duck: number, pts: Pt[]) => c.piste(O(n), gain, duck, (x) => lire(pts, x), { periode: duree(O(n)) - 0.02 });
  boucle("bourg", 0.5, 0.35, fenetres([[0, e.noelP, 0.2], [e.s3, e.s4, 0.2], [e.hierP, e.memeP, 0.08], [e.s10, fin, 0.18]], fin));
  boucle("poele", 0.5, 0.4, fenetres([[e.noelP, e.s3, 0.14], [e.s4, e.s5, 0.2], [e.hierP, e.neigeP, 0.22], [e.entreP, e.ceP, 0.2], [e.s8, e.s10, 0.2], [e.etToiP, e.droitP, 0.1]], fin));
  // horloges : présentes dans l'atelier, ARRÊTÉES net au choc, reprises sur « bleu »
  boucle("horloges", 0.5, 0.45, [[0, 0], [e.s4 - 0.15, 0], [e.s4 + 0.15, 0.24], [e.s5 - 0.1, 0.24], [e.s5 + 0.1, 0], [e.hierP - 0.1, 0], [e.hierP + 0.1, 0.12], [e.memeP, 0.22], [e.choc - 0.02, 0.22], [e.choc + 0.03, 0], [e.bleu + 0.4, 0], [e.bleu + 1.2, 0.14], [e.neigeP, 0.14], [e.neigeP + 0.15, 0], [e.s8 - 0.1, 0], [e.s8 + 0.1, 0.2], [e.s10 - 0.1, 0.16], [e.s10 + 0.1, 0], [fin, 0]]);
  boucle("cour", 0.5, 0.35, fenetres([[e.s5, e.hierP, 0.2]], fin));
  boucle("vent-neige", 0.5, 0.35, fenetres([[e.neigeP, e.entreP, 0.26], [e.entreP, e.ceP, 0.12], [e.ceP, e.s8, 0.26], [e.s8, e.pourP8, 0.05]], fin));

  // ---------------------------------------------------------------- 1 La règle
  H("pas-neige", 0.35, 0.12);
  H("pas-neige", 1.3, 0.12);
  H("pas-bois", e.gardeP + 0.55, 0.16);
  H("chaise-tiree", e.assoit1 - 0.42, 0.24, { duck: 0.45 });
  H("acclamation", e.joie1 - 0.02, 0.28, { duck: 0.45 });
  H("nom-dore", e.nom1 - 0.02, 0.32, { duck: 0.45 });
  // ---------------------------------------------------------------- 2 La chaise bleue, le lacet, dix Noëls
  H("pas-neige", e.s2 + 0.35, 0.13);
  H("pas-neige", e.s2 + 1.05, 0.1);
  H("pas-bois", e.boulP + 0.4, 0.14);
  H("chaise-tiree", e.assise2 - 0.38, 0.2);
  H("lacet", e.justeP - 0.05, 0.26, { duck: 0.45 });
  H("grelots", e.noelP, 0.2);
  // un « clic » de cadre à chaque Noël
  let n = 0;
  for (let t = e.noelP; t < e.s3; t += 1 / 60) {
    const k = noel(d, t);
    if (k > n) {
      n = k;
      H("photo", t, 0.2);
    }
  }
  // ---------------------------------------------------------------- 3 On la peint en bleu
  H("pinceau", e.s3 + 0.1, 0.26, { duck: 0.45 });
  H("whoosh", e.saute3 - 0.05, 0.2);
  H("pas-neige", e.saute3 + 0.5, 0.14, { duree: 0.4 });
  H("whoosh", e.ilYP + 0.05, 0.1);
  H("coeur", e.saufP + 0.3, 0.2);
  // ---------------------------------------------------------------- 4 La cuisine-atelier
  H("pas-bois", e.s4 + 0.25, 0.14);
  H("vis", e.ilP + 0.25, 0.22);
  H("vis", e.ilP + 1.25, 0.2);
  H("chaise-tiree", e.tableP + 1.25, 0.2);
  H("accolade", e.sienneP + 0.6, 0.12);
  H("vis", e.elleP + 0.5, 0.16);
  H("coeur", e.priseP + 0.55, 0.24);
  // ---------------------------------------------------------------- 5 L'école, la dispute
  H("cloche-ecole", e.s5 + 0.05, 0.2);
  H("moqueries", e.s5 + 0.55, 0.24, { duck: 0.45 });
  H("pas-neige", e.croireP + 0.1, 0.14);
  H("pas-neige", e.croireP + 0.85, 0.12, { duree: 0.55 });
  H("poing", e.crie - 0.02, 0.32, { duck: 0.45 });
  H("poing", e.crie0 + 0.75, 0.24, { duck: 0.45 });
  // ---------------------------------------------------------------- 6 La chute, l'éclat, le silence, LE BLEU
  H("chaise-tiree", e.leve - 0.05, 0.28, { duck: 0.45 });
  H("whoosh", e.choc - 0.5, 0.18);
  H("choc-chaise", e.choc - 0.01, 0.45, { duck: 0.35 });
  H("eclat", e.choc + 0.02, 0.4, { duck: 0.4 });
  H("coeur", e.dessousP + 0.15, 0.28);
  H("montee", e.bleu - 2.4, 0.24, { duck: 0.45 });
  H("sting", e.bleu - 0.03, 0.45, { duck: 0.35 });
  // ---------------------------------------------------------------- 7 Bleue ; il neigeait
  H("grattement", e.s7 + 0.05, 0.3, { duck: 0.45, duree: 1.4 });
  H("accolade", e.assisP + 0.45, 0.2);
  H("souvenir", e.neigeP - 0.15, 0.22);
  H("pas-neige", e.neigeP + 0.15, 0.14, { duree: 0.7 });
  H("porte", e.entreP - 0.25, 0.2);
  H("petits-pas", e.entreP + 0.05, 0.2, { duree: 0.95 });
  H("chaise-tiree", e.assis7 - 0.2, 0.18);
  H("marmite", e.etP - 0.1, 0.24, { duree: 1.1 });
  H("nom-dore", e.nom7 - 0.2, 0.32, { duck: 0.45 });
  // ---------------------------------------------------------------- 8 Il a repeint ma chaise
  H("pinceau", e.repeintP + 0.05, 0.28, { duck: 0.45 });
  H("accolade", e.pourP8 + 0.4, 0.24);
  H("coeur", e.jamais, 0.2);
  // ---------------------------------------------------------------- 9 Une troisième ; bleue
  H("chaise-tiree", e.s9 + 0.35, 0.2);
  H("nom-dore", e.bleueP, 0.16);
  H("pinceau", e.peinteP + 0.02, 0.26, { duck: 0.45, duree: 1.2 });
  // ---------------------------------------------------------------- 10 L'appel ; la fin
  H("grelots", e.s10 + 0.05, 0.14);
  H("whoosh", e.r19P - 0.2, 0.12);
  H("carillon", Math.min(e.etToiP, fin - 3.7), 0.24);
  return valides(c.sons);
}
