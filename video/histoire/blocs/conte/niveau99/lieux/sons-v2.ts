/**
 * Version 2 du film : les bruitages des moments ajoutés (l'ouverture, « On l'appelait Tonnerre », la promesse, Cendre dans la rue, « Non. », l'entraînement, « J'l'ai donnée. »).
 * Chaque lieu appelle les siens. Aucun mot, aucune musique. Tout est calé sur les instants des scènes, jamais sur une seconde écrite en dur.
 */
import { chef, lire, type Pt } from "../../numbers";
import { t, type Donnees } from "../commun";
import { trou, v2 } from "../temps";
import { DUREES_COMBAT, srcCombat, type Joue } from "./bako/duel-sons";
import { instantsE } from "./borne/entrainement";
import D_BORNE from "./borne/durees.json";
import { sonsDuel } from "./maison/duel-sons";
import D_MAISON from "./maison/durees.json";
import { cartonZero, debQuatre, finQuatre, morceaux } from "./maison/ouverture";
import { PR, depart } from "./maison/promesse";
import { CE, extinctions } from "./rue/cendre";
import D_RUE from "./rue/durees.json";
import { RAPPEL, debR } from "./sommet/rappel";

type C = ReturnType<typeof chef>;
type O = { duck?: number; duree?: number; fade?: number };
const L = { maison: D_MAISON, rue: D_RUE, borne: D_BORNE } as const;
const outils = (c: C) => {
  const S: Joue = (n, x, vol, o = {}) => { const D0 = DUREES_COMBAT[n], dur = Math.min(o.duree ?? D0, D0); if (Number.isFinite(x) && dur >= 0.06) c.hit(srcCombat(n), Math.max(0, x), vol, { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < D0 - 0.02 ? Math.min(0.2, dur * 0.35) : 0) }); };
  const V = (l: keyof typeof L, n: string, x: number, vol: number, o: O = {}): void => { const D0 = (L[l] as Record<string, number>)[n], dur = Math.min(o.duree ?? D0, D0); if (Number.isFinite(x) && dur >= 0.06) c.hit(`sfx/niveau99-${l}/${n}.wav`, Math.max(0, x), Math.min(vol, 0.62), { duck: o.duck ?? 0.35, duree: dur, fade: Math.max(o.fade ?? 0, dur < D0 - 0.02 ? Math.min(0.35, dur * 0.4) : 0) }); };
  const amb = (l: keyof typeof L, n: string, pts: Pt[]): void => { if (pts.every((p) => Number.isFinite(p[0]))) c.piste(`sfx/niveau99-${l}/${n}.wav`, 0.5, 0.4, (x) => (x < pts[0][0] || x > pts[pts.length - 1][0] ? 0 : lire(pts, x)), { periode: 8, t0: Math.max(0, pts[0][0]), t1: pts[pts.length - 1][0] }); };
  return { S, V, amb };
};

/** L'ouverture : les vrais sons du combat, dans les morceaux qu'on en montre ; tout est coupé net à chaque fin de morceau, et plus rien sur « Et moi ». */
export function sonsOuverture(d: Donnees, c: C): void {
  if (!v2(d)) return; const { S, V, amb } = outils(c), q = debQuatre(d), fin = finQuatre(d), Z = cartonZero(d), M = morceaux(d), froid = M.filter((m) => m.t0 < q - 1), b0 = froid[froid.length - 1].t0 + froid[froid.length - 1].duree;
  sonsDuel(d, (n, x, v, o = {}) => { for (const m of M) if (x >= m.x - 0.06 && x < m.x + m.duree - 0.05) { const y = m.t0 + x - m.x, dur = Math.min(o.duree ?? DUREES_COMBAT[n], (m.t0 < q - 1 ? b0 + 0.5 : m.fin) - y); S(n, y, v, { ...o, duree: dur, fade: Math.max(o.fade ?? 0, 0.03) }); } });
  // le salon : le vent par la porte, Elio, Cendre qui entre
  amb("maison", "amb-nuit", [[b0 - 0.2, 0], [b0 + 0.3, 0.5], [q - 0.05, 0.44], [q + 0.02, 0.05], [fin - 0.02, 0.02], [fin + 0.02, 0]]);
  V("maison", "tissu-2", b0 + 0.35, 0.3); const [ta, tz] = trou(d, "tonnerre"), fe = t(d, 5, 2) - 0.13; S("charge", fe - 0.55, 0.5, { duree: Math.min(DUREES_COMBAT.charge, tz - fe + 0.6), fade: 0.5, duck: 0.3 }); S("gants", ta + 0.35, 0.4, { duck: 0.3 }); S("onde", fe, 0.45);
  const e = t(d, 0, 11) - 0.19; V("maison", "lourd-1", e + 0.3, 0.56, { duck: 0.28 }); V("maison", "lourd-2", e + 1.02, 0.56, { duck: 0.28 }); V("maison", "tissu-2", e + 1.4, 0.34); V("maison", "grince", t(d, 0, 19) + 0.2, 0.36); V("maison", "eteint", t(d, 0, 19) + 1.6, 0.3, { duck: 0.25, duree: q - t(d, 0, 19) - 1.6 });
  // la bille sort de lui, puis plus un bruit
  const m = M[M.length - 1], bi = m.t0 + m.duree; V("maison", "sort", bi - 0.03, 0.6, { duck: 0.25, duree: fin - bi, fade: 0.05 }); S("bille-1", bi + 0.25, 0.4, { duree: fin - bi - 0.3 });
  // le carton de Nino
  S("carton", Z[0] - 0.08, 0.7, { duck: 0.22 }); V("maison", "coeur", Z[1] + 0.35, 0.36); V("maison", "grince", Z[1] + 1.2, 0.28);
}

/** La promesse : le col, la rue ouverte, les pas dans les gravats. */
export function sonsPromesse(d: Donnees, c: C): void {
  const o = PR(d); if (!v2(d) || !Number.isFinite(o.a)) return; const { S, V, amb } = outils(c), p = depart(d);
  amb("maison", "amb-nuit", [[o.a - 0.4, 0], [o.a + 0.4, 0.4], [o.rue - 0.05, 0.36], [o.rue + 0.3, 0.52], [o.b + 0.3, 0.46], [o.b + 1.6, 0]]);
  V("maison", "tissu-2", o.a + 0.5, 0.44, { duck: 0.25 }); V("maison", "tissu", o.a + 1.25, 0.32); V("maison", "tissu", o.rue + 0.1, 0.3); S("vent", o.rue + 0.1, 0.3, { duree: 2.4, fade: 0.9 }); V("maison", "coeur", o.coupe + 0.25, 0.34); V("maison", "tissu", o.coupe + 1.0, 0.28);
  for (let i = 0; i < 7; i++) { V("maison", i % 2 ? "pas-e2" : "pas-e1", p + 0.14 + 0.36 * i, 0.42 - 0.03 * i); if (i % 3 === 0) S("pierre-1", p + 0.2 + 0.36 * i, 0.16, { duree: 0.3 }); }
}

/** « Lui, c'est Cendre » : il descend la rue, les lampes meurent derrière lui. Puis « Non. ». */
export function sonsCendre(d: Donnees, c: C): void {
  const o = CE(d); if (!v2(d) || !Number.isFinite(o.dit)) return; const { S, V, amb } = outils(c);
  V("rue", "tissu", o.dit - 0.1, 0.3);
  amb("maison", "amb-gris", [[o.nuit - 0.08, 0], [o.nuit + 0.1, 0.54], [o.fin - 0.15, 0.5], [o.fin + 0.02, 0]]); S("vent", o.nuit, 0.34, { duree: o.fin - o.nuit, fade: 0.2 });
  for (let i = 0, x = o.nuit + 0.16; x < o.fin - 0.15; x = o.nuit + 0.16 + 0.52 * ++i) V("maison", i % 2 ? "lourd-2" : "lourd-1", x, 0.34 + 0.05 * i, { duck: 0.28, duree: Math.min(1.3, o.fin + 0.1 - x) });
  extinctions(d).filter((x) => x > o.nuit - 0.05 && x < o.fin - 0.2).forEach((x, i) => V("maison", "reverbere", x - 0.04, 0.34 + 0.05 * i, { duck: 0.3, duree: Math.min(1.2, o.fin - x) }));
  const n = trou(d, "non")[0]; if (Number.isFinite(n)) { V("rue", "tissu", n + 0.02, 0.32); V("rue", "poing", n + 0.55, 0.4, { duck: 0.25 }); S("vent", n - 0.3, 0.26, { duree: 1.9, fade: 0.8 }); }
}

/** L'entraînement : le même mur ; à chaque plan le coup est plus gros. Au « quatre », le mur s'effondre. */
export function sonsEntrainement(d: Donnees, c: C): void {
  const o = instantsE(d); if (!v2(d) || !Number.isFinite(o.debut)) return; const { S, V, amb } = outils(c), n = o.coups.length;
  amb("borne", "amb-nuit", [[o.debut - 0.03, 0], [o.debut + 0.03, 0.46], [o.pluie[0] - 0.02, 0.4], [o.pluie[0] + 0.03, 0.1], [o.pluie[1] - 0.02, 0.1], [o.pluie[1] + 0.03, 0.46], [o.quatre - 0.5, 0.3], [o.quatre - 0.12, 0], [o.tombe + 1.4, 0], [o.tombe + 2.4, 0.42], [o.carton - 0.05, 0.4], [o.fin - 0.05, 0.4], [o.fin + 0.05, 0]]);
  amb("borne", "amb-pluie", [[o.pluie[0] - 0.03, 0], [o.pluie[0] + 0.03, 0.62], [o.pluie[1] - 0.03, 0.62], [o.pluie[1] + 0.03, 0]]);
  o.coups.forEach(([x, k], i) => { const f = 0.42 + 0.5 * k; if (i === n - 1) return; S("souffle", x - 0.3, 0.16 + 0.16 * k, { duree: 0.28, fade: 0.05 }); S(i % 2 ? "coup-2" : "coup-1", x - 0.01, f, { duck: 0.24 - 0.08 * k }); S(i % 2 ? "pierre-2" : "pierre-1", x + 0.06, 0.2 + 0.3 * k, { duree: 0.5, fade: 0.2 }); if (k > 0.3) S("craquelure", x + 0.05, 0.2 + 0.42 * k, { duck: 0.28, duree: 0.6 + 0.8 * k, fade: 0.3 }); if (k > 0.72) S("onde", x, 0.4 * k); });
  V("maison", "tissu", o.bande + 0.04, 0.5, { duck: 0.25 }); V("maison", "tissu", o.bande + 0.42, 0.42, { duck: 0.25 }); V("borne", "serre", o.bande + 0.62, 0.36, { duree: 0.3 });
  S("chute", o.chute - 0.01, 0.8, { duck: 0.2 }); S("toux", o.chute + 0.2, 0.3, { duree: 0.34 });
  // quatre : l'air est aspiré, un vrai silence, puis tout le mur
  S("aspire", o.quatre - 0.62, 0.5, { duck: 0.3, duree: 0.52, fade: 0.04 }); S("coup-geant-1", o.quatre - 0.01, 1, { duck: 0.06 }); S("onde", o.quatre + 0.03, 0.7); S("etoile", o.quatre + 0.02, 0.5, { duree: 0.9, fade: 0.4 });
  S("mur-geant", o.tombe - 0.02, 0.95, { duck: 0.1 }); S("pilier-2", o.tombe + 0.35, 0.7, { duck: 0.16 }); V("borne", "pan", o.tombe + 0.15, 0.6, { duck: 0.18 }); for (let i = 0; i < 9; i++) S(i % 2 ? "pierre-2" : "pierre-1", o.tombe + 0.4 + 0.17 * i, 0.55 - 0.045 * i, { duck: 0.32, duree: 0.5, fade: 0.2 }); V("borne", "gravats", o.tombe + 1.3, 0.44);
  S("vent", o.tombe + 1.7, 0.4, { duree: o.fin - o.tombe - 1.7, fade: 0.4 }); S("carton", o.carton - 0.08, 0.8, { duck: 0.22 });
}

/** « La quatrième seconde, j'l'ai pas prise. » : le poing qui s'arrête, presque sans bruit. */
export function sonsDonnee(d: Donnees, c: C): void {
  const a = debR(d); if (!Number.isFinite(a)) return; const { S, V } = outils(c), z = a + RAPPEL.d;
  S("fuse-2", a - 0.02, 0.4, { duree: 0.7, fade: 0.45 }); S("vent", a, 0.42, { duree: RAPPEL.d - 0.04, fade: 0.12 }); V("maison", "coeur", a + 1.0, 0.44, { duck: 0.25 }); V("maison", "tissu", z + 0.1, 0.32); V("maison", "coeur", z + 0.75, 0.36, { duck: 0.28 });
}
