/**
 * « T'as mangé ? » (humour-tas-mange) — bande son. La mécanique : UNE question, UN gong qui revient cinq fois, plus grand à chaque fois (onde, flou, recul : le dessin est calé sur les mêmes
 * instants `E(d)`), et deux VRAIS silences : dans la rue, on n'entend plus que les pantoufles (*frot, frot, frot*) puis un ventre ; sous la table, seulement le frigo et le ventre de Léo.
 * Musique de MARQUE rapide, coupée net dans les deux silences et 0,9 s avant « Et les amours ? » (elle ne repart qu'avec la fuite générale, à plein, jusqu'à la coupe sèche) ; la mélancolique, tout bas, pour l'assiette vide ; la rapide revient le dimanche.
 * Bruitages synthétisés (video/public/sfx/tasmange/, src/audio/synth-tasmange.ts), aucun mot.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, f, t } from "./histoire";
import { F0, F5, F7, F7b, F8, FB } from "./acteurs";
import { rebonds } from "./effets";
import { frots, type Frot } from "./persos";
import DUREES from "./durees.json";

const O = (n: string) => `sfx/tasmange/${n}.wav`;
const duree = (n: string) => (DUREES as Record<string, number>)[n] ?? 1;
/** Plafonds des sons forts (la voix reste toujours au-dessus). */
const PLAFOND: Record<string, number> = { "gong-1": 0.5, "gong-2": 0.52, "gong-3": 0.52, "gong-4": 0.44, "gong-5": 0.58, fuite: 0.5, grrr: 0.5, gloups: 0.5, cuillere: 0.46, pop: 0.5, course: 0.42, rires: 0.24, brille: 0.2 };

function fenetres(iv: Array<[number, number, number]>, fin: number): Pt[] {
  const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a + 0.15) / 0.3), Math.max(0, (b + 0.15 - x) / 0.3)))), pts: Pt[] = [];
  for (let x = 0; x <= fin + 0.05; x += 0.05) pts.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]);
  return pts;
}

export function sonsTasMange(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const J = (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => {
    if (t0 < 0) t0 = 0;
    if (t0 >= fin - 0.1) return;
    const dur = Math.min(o.duree ?? duree(n), fin - t0);
    if (dur < 0.06) return;
    c.hit(O(n), t0, Math.min(vol, PLAFOND[n] ?? 0.42), { duck: o.duck ?? 0.5, duree: dur, fade: dur < duree(n) - 0.02 ? 0.08 : 0 });
  };
  const F = (x: Frot, vol: number, a = -1, b = 1e9) => frots(x).forEach((s, k) => { if (s >= a - 0.05 && s < b) J(`frot-${1 + (k % 3)}`, s, vol, { duck: 0.7 }); });

  // ---------------------------------------------------------------- Musique : elle s'arrête quand on se cache, elle ne revient qu'après le rire
  const calme = q("dehaut") - 0.2, table = q("tablee") - 0.05;
  /** [coupée net, muette jusqu'à, revenue en] : chaque gong suspend la musique un instant ; les deux silences sont de vrais silences. */
  const muets: Array<[number, number, number]> = [[t(d, 14, 0) - 0.9, e.fuite14, 0.03], [e.gong1 - 0.02, e.gong1 + 0.45, 0.5], [e.gong2 - 0.02, e.gong2 + 0.35, 0.4], [q("vide") - 0.35, e.pop3 + 0.5, 0.6], [q("dessous") - 0.1, e.pop4 + 0.1, 0.5]];
  const net = (x: number) => muets.reduce((v, [a, b, r]) => v * (x < a - 0.06 || x > b + r ? 1 : x < a ? (a - x) / 0.06 : x < b ? 0 : (x - b) / r), 1);
  const base = courbeMarque(fin), sortie = (x: number, a: number, s: number) => Math.min(1, Math.max(0, (a - x) / s)), entree = (x: number, a: number, s: number) => Math.min(1, Math.max(0, (x - a) / s));
  musiqueMarque(c, "rapide", (x) => (x < 1.2 ? Math.max(0.7, base(x)) : x > e.fuite14 ? 1 : base(x)) * net(x) * Math.max(sortie(x, calme, 0.3), entree(x, table, 0.4)) , { duck: 0.5, chute: fin + 5 });
  musiqueMarque(c, "melancolique", (x) => entree(x, calme + 0.3, 1.1) * sortie(x, table, 0.6) * (x > e.clinc - 0.75 && x < q("personne") - 0.1 ? 0.0 : 1) * (x >= q("personne") - 0.1 && x < q("personne") + 0.8 ? (x - q("personne") + 0.1) / 0.9 : 1) * 0.85, { duck: 0.45, t0: calme, chute: fin + 5 });

  // ---------------------------------------------------------------- Ambiances (boucles)
  const boucle = (n: string, gain: number, pts: Pt[]) => c.piste(O(n), gain, 0.5, (x) => lire(pts, x), { periode: duree(n) - 0.02 });
  boucle("rue", 0.5, fenetres([[-1, q("ciel") - 0.1, 0.42], [q("oreilles"), q("vide"), 0.36], [q("vide"), q("ombre"), 0.16], [q("ombre"), q("porte") - 0.1, 0.36], [q("redescend"), table, 0.26]], fin));
  boucle("ciel", 0.5, fenetres([[q("ciel"), q("oreilles") - 0.05, 0.6]], fin));
  boucle("nuit", 0.5, fenetres([[q("porte"), q("ventre"), 0.42], [q("ventre"), e.gong4 - 0.05, 0.3], [e.pop4, q("redescend") - 0.05, 0.3]], fin));
  boucle("dimanche", 0.5, fenetres([[table, t(d, 14, 0) - 0.5, 0.42]], fin));

  // ---------------------------------------------------------------- 0-1 Les pantoufles, le gong, quatorze assiettes, le facteur s'envole
  J("lettres", 0.05, 0.16, { duree: 0.5 }); F(F0(e), 0.34, q("pieds"), q("frousse"));
  J("gong-1", e.gong1, 0.5, { duck: 0.75 }); J("assiettes", e.ass1, 0.4); J("gonfle", e.gonfle1, 0.34, { duree: Math.max(0.3, e.pop1 - e.gonfle1 + 0.02) }); J("pop", e.pop1, 0.46); J("envol", e.pop1 + 0.08, 0.34); J("lettres", q("envole") + 0.05, 0.28);
  // ---------------------------------------------------------------- 3 Le boulanger, deux fois plus vite
  F(FB(e), 0.28, q("boulanger"), q("mange")); J("gong-2", e.gong2, 0.52, { duck: 0.75, duree: 1.1 }); J("gonfle-vite", e.gonfle2, 0.36, { duree: Math.max(0.2, e.pop2 - e.gonfle2 + 0.02) }); J("assiettes-2", e.gonfle2 + 0.06, 0.3); J("pop", e.pop2, 0.46); J("auvent", e.creve, 0.42); J("envol", e.pop2 + 0.05, 0.26);
  // ---------------------------------------------------------------- 4 Le ciel : les cordes tirent sur les cheminées, un arrosoir
  J("cordes", q("ciel") + 0.1, 0.26); J("arrosoir", q("arrosoir") + 0.2, 0.3, { duree: Math.min(duree("arrosoir"), e.fc("arrosoir") - q("arrosoir") - 0.2) }); J("cordes", q("arrosoir") + 0.9, 0.16);
  // ---------------------------------------------------------------- 5 On se cache. Cinq secondes de silence.
  frots({ ...F0(e), t0: e.tend5, n: 2, per: 0.42 }).forEach((s, k) => J(`frot-${1 + k}`, s, 0.13)); J("course", e.fuit, 0.42); J("couvercle", q("vide") - 0.12, 0.3); rebonds(e).forEach((s, k) => J("rebond", s, 0.3 - 0.06 * k));
  F(F5(e), 0.42, q("vide"), e.stop5); J("gloups", e.gloups, 0.5, { duck: 1 });
  // ---------------------------------------------------------------- 6 On ne voit que le lampadaire, et une ombre ronde
  J("gong-3", e.gong3, 0.52, { duck: 0.75 }); J("gonfle", e.gonfle3, 0.34, { duree: Math.max(0.25, e.pop3 - e.gonfle3 + 0.02) }); J("pop", e.pop3, 0.42); J("envol", e.pop3 + 0.06, 0.34); J("assiettes-2", e.gong3 + 0.14, 0.24);
  // ---------------------------------------------------------------- 7 Chez Léo, la nuit
  J("porte", e.porteO, 0.34); F(F7(e), 0.32, q("porte"), q("frigo")); J("nappe", e.sort7 + 0.15, 0.14); J("frigo", e.ouvre7 - 0.05, 0.4); F(F7b(e), 0.36, q("dessous"), q("ventre"));
  // ---------------------------------------------------------------- 8 « Sauf que moi… j'avais pas mangé. » Le coussin, le chat, les deux mains.
  e.grogne.forEach((s, k) => J(`grogne-${k + 1}`, s, 0.34 + 0.03 * k, { duck: 0.8 })); J("coussin", q("coussin") + 0.03, 0.34); J("ronron", q("chat") + 0.06, 0.3); J("coussin", q("mains") + 0.03, 0.22);
  J("grrr", e.grrr - 0.3, 0.5, { duck: 1 }); F(F8(e), 0.4, q("demitour") - 0.7, e.stop8 + 0.02); J("frot-3", e.tourne8, 0.4); J("nappe", e.leve8, 0.24); J("nappe", e.leve8 + 0.8, 0.2);
  // ---------------------------------------------------------------- 9 Tout bas, et pourtant le plus grand
  J("gong-4", e.gong4, 0.44, { duck: 0.8 }); J("plats", e.ass4 - 0.04, 0.4); J("gonfle", e.gonfle4, 0.34, { duree: Math.max(0.3, e.pop4 - e.gonfle4 + 0.02) }); J("pop", e.pop4, 0.46); J("envol", e.pop4 + 0.06, 0.24);
  // ---------------------------------------------------------------- 10-12 L'assiette vide, la cuillère, la soupe, tout le monde redescend
  J("cuillere", e.clinc, 0.46, { duck: 1 }); J("brille", e.brille + 0.2, 0.2); J("louche", e.verse, 0.34); J("touche", e.touche - 0.1, 0.26);
  // ---------------------------------------------------------------- 13-14 Le dimanche. « Et les amours ? »
  J("couverts", q("tablee") + 0.1, 0.24); J("rires", q("tablee") + 0.5, 0.22); J("rires", q("nouvelle") - 0.4, 0.14); J("cuillere", e.pose14, 0.1, { duree: 0.5 });
  J("gong-5", e.gong5, 0.58, { duck: 0.8 }); J("fige", q("fige") + 0.02, 0.36); J("fuite", e.fuite14, 0.5);
  return valides(c.sons);
}
