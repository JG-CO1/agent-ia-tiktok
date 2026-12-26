/**
 * « Petit rugissement ? » (humour-lionceau) — bande son. Avant chaque cri : la question toute douce, une grande inspiration, 0,8 s de silence COMPLET (ni musique, ni ambiance), puis le cri (vraie voix créée avec
 * ElevenLabs, prises dans scripts/lots/cri/, doublée d'une basse courte), un cran plus fort à chaque fois : cheveux, vêtements, maison. Cinq secondes de vrai silence dans la rue : seulement les bottes, puis un téléphone.
 * Musique de MARQUE rapide, coupée dans tous les silences et juste avant la dernière question. Bruitages calculés (scripts/lots/sons_lionceau.py), aucun échantillon.
 */
import type { Minutage, PlanMinute, RecitBlocs } from "../../decoupage";
import type { Son } from "../../minuit/sons";
import type { PlanGen } from "../../types";
import type { Donnees } from "../atelier/temps";
import { chef, lire, valides, type Pt } from "../numbers";
import { courbeMarque, musiqueMarque } from "../marque";
import { E, f, t } from "./histoire";
import { JA, JB, JM, JV, pas } from "./acteurs";
import DUREES from "./durees.json";
import DTM from "../tasmange/durees.json";

const D = DUREES as Record<string, number>, M = DTM as Record<string, number>;
export function sonsLionceau(_r: RecitBlocs, m: Minutage, _plans: PlanMinute<PlanGen>[], data: unknown): Son[] {
  const d = data as Donnees, c = chef(m, d as never), fin = d.fin, e = E(d), q = e.c;
  const jeu = (dos: string, dur0: Record<string, number>) => (n: string, t0: number, vol: number, o: { duck?: number; duree?: number } = {}) => { if (t0 < 0) t0 = 0; if (t0 >= fin - 0.05) return; const b = dur0[n] ?? 1, dur = Math.min(o.duree ?? b, fin - t0); if (dur < 0.06) return; c.hit(`sfx/${dos}/${n}.wav`, t0, vol, { duck: o.duck ?? 0.55, duree: dur, fade: dur < b - 0.02 ? 0.07 : 0 }); };
  const J = jeu("lionceau", D), K = jeu("tasmange", M);

  // ---------------------------------------------------------------- Musique : [coupée net, muette jusqu'à, revenue en]
  const muets: Array<[number, number, number]> = [[q("question") - 0.1, q("facteur") - 0.1, 0.4], [e.sig1, q("boulanger") - 0.1, 0.25], [q("vide") - 0.25, q("miroir") - 0.1, 0.8], [q("dedans") + 0.1, q("non") + 0.0, 0.2], [q("inspire") - 0.1, q("cesttout") + 0.0, 0.3], [f(d, 8, 1) + 0.1, q("photo") - 0.1, 0.12], [f(d, 10, 3) - 0.1, fin + 9, 0.1]];
  const net = (x: number) => muets.reduce((v, [a, b, r]) => v * (x < a - 0.06 || x > b + r ? 1 : x < a ? (a - x) / 0.06 : x < b ? 0 : (x - b) / r), 1), base = courbeMarque(fin);
  const nuit = (x: number) => (x > q("miroir") - 0.2 && x < q("maison") ? 0 : 1);
  musiqueMarque(c, "rapide", (x) => (x < 1.2 ? Math.max(0.75, base(x)) : x > fin - 2 ? 1 : base(x)) * net(x) * nuit(x), { duck: 0.5, chute: fin + 5 });
  musiqueMarque(c, "melancolique", (x) => (1 - nuit(x)) * net(x) * Math.min(1, Math.max(0, (x - q("miroir")) / 0.8)) * (x > q("larme") - 0.3 ? 1 : 0.75), { duck: 0.45, t0: q("miroir") - 0.2, chute: fin + 5 });

  // ---------------------------------------------------------------- Ambiances : la rue, la nuit ; coupées dans les silences
  const fen = (iv: Array<[number, number, number]>): Pt[] => { const g = (x: number) => Math.max(0, ...iv.map(([a, b, v]) => v * Math.min(1, Math.max(0, (x - a) / 0.12), Math.max(0, (b - x) / 0.12)))), P: Pt[] = []; for (let x = 0; x <= fin + 0.04; x += 0.04) P.push([Math.round(x * 100) / 100, Math.round(g(x) * 1000) / 1000]); return P; };
  const amb = (src: string, per: number, iv: Array<[number, number, number]>, v: number) => { const P = fen(iv); c.piste(src, v, 0.6, (x) => lire(P, x), { periode: per }); };
  amb("sfx/tasmange/rue.wav", M.rue, [[-1, e.insp1 + 0.86, 1], [q("boulanger"), q("vide") + 0.1, 0.9]], 0.16);
  amb("sfx/tasmange/nuit.wav", M.nuit, [[q("miroir"), e.insp3 + 2.1, 1]], 0.13);
  amb("sfx/lionceau/grillons.wav", 4, [[q("maison") + 0.02, e.cri3 - 0.8, 1]], 0.6);

  // ---------------------------------------------------------------- 0-1 Le gardien. Le premier cri : les cheveux
  J("couic-1", 0.05, 0.3); J("couic-2", q("disnon") + 0.12, 0.3); J("tissu", e.sig1, 0.4); J("inspire", e.insp1, 0.62, { duck: 1 }); J("rugit-1", e.cri1, 0.98, { duck: 1 }); K("lettres", e.cri1 + 0.1, 0.24, { duck: 1 }); J("velo", e.cri1 + 0.55, 0.36, { duck: 1 }); J("gorge", e.gorge, 0.8, { duck: 1, duree: 0.52 });
  // ---------------------------------------------------------------- 2 Ça revient jamais en place
  for (const p of ["boulanger", "chien", "arbre", "clocher", "chauve"] as const) J(p === "clocher" ? "passe-2" : "passe-1", q(p) - 0.04, 0.2); J("peigne", e.peigne, 0.5); J("boing", e.boing, 0.55);
  // ---------------------------------------------------------------- 3 Les bottes, la fuite, le silence, le téléphone
  let n = 0; const B = (P: number[], v: number, a: number, b: number) => P.forEach((s) => { if (s >= a - 0.03 && s < b - 0.03) J(`couic-${1 + (n++ % 3)}`, s, v, { duck: 0.85 }); });
  B(pas(JB(e)), 0.5, q("bottes"), q("course")); K("course", q("course"), 0.36, { duree: q("vide") - q("course") }); B(pas(JV(e)), 0.42, q("vide"), q("monsieur")); B(pas(JM(e)), 0.52, q("monsieur"), q("tel")); J("vibreur", e.vibre, 0.62, { duck: 1, duree: 1.05 }); B(pas(JA(e)), 0.68, q("arret"), q("tourne"));
  // ---------------------------------------------------------------- 4 Hors champ. Le deuxième cri : les vêtements
  J("inspire", e.insp2, 0.6, { duck: 1 }); J("rugit-2", e.cri2, 0.95, { duck: 1 }); J("passe-1", e.chapeau + 0.3, 0.42, { duck: 1 }); J("passe-2", e.chaussure + 0.3, 0.44, { duck: 1 }); J("passe-3", e.vol + 0.2, 0.62, { duck: 1 });
  // ---------------------------------------------------------------- 5 La raie parfaite, le casque, l'armoire
  J("peigne", q("miroir") + 0.35, 0.34); J("peigne", q("miroir") + 1.1, 0.3); J("ting", q("raie") + 0.62, 0.5); J("casque", e.casque, 0.62, { duck: 0.8 }); J("armoire", e.ferme, 0.58, { duck: 0.8 });
  // ---------------------------------------------------------------- 6-7 Dans l'armoire
  J("yeux", e.yeux, 0.6, { duck: 1 }); J("tissu", e.ecarte, 0.4); J("larme", e.larme + 0.1, 0.5); J("larme", e.larme + 0.32, 0.4); J("tissu", e.sig3, 0.42); J("inspire-long", e.insp3, 0.8, { duck: 1 }); J("miaou", e.miaou, 0.95, { duck: 1 });
  // ---------------------------------------------------------------- 8 Le troisième cri : la maison
  J("rugit-3", e.cri3, 1, { duck: 1, duree: Math.min(D["rugit-3"], q("photo") - e.cri3 + 0.5) }); J("toit", e.cri3, 0.62, { duck: 1 }); J("lune", e.cri3 + 0.3, 0.5, { duck: 1 });
  // ---------------------------------------------------------------- 9-10 La photo ; la dernière question, l'inspiration, coupe nette
  J("flash", e.flash, 0.62, { duck: 0.9 }); J("rideau", e.ouvre, 0.6, { duck: 0.8 }); J("tissu", e.sigFin, 0.4, { duck: 1 }); J("inspire-fin", e.inspF, 0.8, { duck: 1 }); void t;
  return valides(c.sons);
}
