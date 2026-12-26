/**
 * Version 2 : les bruitages de « Elle m'a mis par terre trois fois ». Elle, presque rien : une manche, une paume. Lui, tout : le bois, les marches, le mur, puis l'étage entier.
 * Le téléphone sonne pendant tout le combat (`sonneries`, coupe.ts) ; la paume le coupe net : une demi-seconde sans rien. Fichiers : scripts/longue/sons_combat.py.
 */
import type { Donnees } from "../../commun";
import { DUREES_COMBAT, srcCombat, type Joue, type NomCombat } from "../bako/duel-sons";
import { D, coups } from "./duel60";

export { DUREES_COMBAT, srcCombat };
export const remplace60 = (d: Donnees, t: number): boolean => { const k = D(d); return t > k.nomme - 0.2 && t < k.fin - 0.02; };
export function sonsDuel60(d: Donnees, S: Joue): void {
  const k = D(d), petits = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(i % 2 ? "pierre-2" : "pierre-1", t0 + i * dt, v, { duck: 0.35, duree: 0.34, fade: 0.12 }); }, bois = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S("madrier", t0 + i * dt, v, { duck: 0.3, duree: 0.3, fade: 0.14 }); };
  S("carton", k.nomme - 0.08, 0.85, { duck: 0.22 }); S("vent", k.nomme + 0.1, 0.3, { duck: 0.5, duree: k.reprise - k.nomme, fade: 0.2 });
  // ---------------------------------------------------------------- Une
  S("souffle", k.appel - 0.1, 0.4); S("saute", k.part - 0.02, 0.8, { duck: 0.2 }); S("fuse-1", k.part + 0.1, 0.7, { duree: k.p1 - k.part - 0.12, fade: 0.02 }); S("vent", k.p1 - 0.22, 0.45, { duree: 0.24, fade: 0.05 });
  S("gants", k.p1 - 0.01, 0.8, { duck: 0.1 }); S("onde", k.p1 + 0.02, 0.55); S("fuse-2", k.p1 + 0.16, 0.75, { duree: k.rampe - k.p1 - 0.14, fade: 0.02 }); S("coup-1", k.rampe - 0.01, 0.95, { duck: 0.08 }); bois(k.rampe, 4, 0.05, 0.85); S("coup-geant-2", k.mur1 - 0.01, 0.85, { duck: 0.08 }); S("etoile", k.mur1 + 0.01, 0.7); bois(k.mur1 + 0.35, 6, 0.13, 0.4);
  for (const [i, x] of [0, 0.42, 0.82, 1].entries()) S(i % 2 ? "ventre" : "coup-2", k.marche + (k.bas1 - k.marche) * x - 0.01, 0.62 - 0.05 * i, { duck: 0.18, duree: 0.45, fade: 0.15 }); S("souffle", k.bas1 + 0.12, 0.45);
  // ---------------------------------------------------------------- Deux : trente coups, une seule main
  S("saute", k.saut2 - 0.02, 0.85, { duck: 0.2 }); S("fuse-1", k.saut2 + 0.08, 0.55, { duree: Math.max(0.2, k.a0 - k.saut2 - 0.1), fade: 0.03 });
  coups(d, k.fin).forEach((c, i) => { S(`rafale-${1 + ((i * 3) % 4)}` as NomCombat, c.t - 0.008, 0.74, { duck: 0.22 }); if (i % 3 === 0) S("gants", c.t, 0.3, { duck: 0.3, duree: 0.2, fade: 0.06 }); }); for (const x of [k.a1, k.b1]) S("fuse-2", x + 0.02, 0.4, { duree: 0.16, fade: 0.05 });
  S("gants", k.paume - 0.012, 0.6, { duck: 0.1, duree: 0.09, fade: 0.05 }); // puis plus rien, pas même la sonnerie
  S("coup-geant-1", k.boum - 0.012, 1, { duck: 0.03 }); S("coup-geant-2", k.boum + 0.05, 0.85, { duck: 0.05 }); S("onde", k.boum + 0.05, 0.9); S("mur-geant", k.esc - 0.02, 1, { duck: 0.08 }); S("pilier-1", k.esc + 0.05, 0.85, { duck: 0.1 }); S("coup-2", k.mur2 - 0.01, 0.8, { duck: 0.12 }); petits(k.esc + 0.35, 10, 0.12, 0.55); petits(k.sort2 - 0.1, 4, 0.2, 0.34);
  S("ventre", k.sol2 - 0.01, 0.75, { duck: 0.16 }); S("souffle", k.sol2 + 0.16, 0.45); petits(k.sol2 + 0.5, 3, 0.42, 0.24);
  // ---------------------------------------------------------------- Il se relève
  S("pierre-2", k.coudes + 0.05, 0.36, { duck: 0.35 }); S("racle", k.genou - 0.1, 0.3, { duck: 0.35, duree: 0.5, fade: 0.2 }); S("pierre-1", k.debout - 0.05, 0.34, { duck: 0.35 }); S("souffle", k.rien + 0.12, 0.42, { duck: 0.35 });
  // ---------------------------------------------------------------- Trois : le mur se fend avec lui, elle tourne le poignet, l'étage tombe
  S("aspire", k.serre, 0.85, { duck: 0.25, duree: k.fonce - k.serre - 0.05, fade: 0.04 }); S("bille-2", k.serre + 0.3, 0.5, { duck: 0.35 }); S("saute", k.fonce - 0.01, 0.95, { duck: 0.16 }); S("fend", k.fonce + 0.03, 0.95, { duck: 0.12, duree: k.p3 - k.fonce - 0.02, fade: 0.02 }); S("fuse-1", k.fonce + 0.04, 0.6, { duree: k.p3 - k.fonce - 0.05, fade: 0.01 });
  S("gants", k.p3 - 0.01, 0.95, { duck: 0.06 }); S("tourne", k.p3 + 0.04, 0.7, { duree: k.choc3 - k.p3 - 0.1, fade: 0.04 }); S("fend", k.p3 + 0.06, 0.7, { duck: 0.16, duree: 0.4, fade: 0.06 });
  S("coup-geant-1", k.choc3 - 0.012, 1, { duck: 0.03 }); S("coup-geant-2", k.choc3 + 0.045, 0.95, { duck: 0.05 }); S("onde", k.choc3 + 0.06, 0.9); S("tourelle", k.tombe - 0.06, 1, { duck: 0.08, duree: 2.0, fade: 0.8 }); S("tremble", k.tombe, 0.9, { duck: 0.2 }); S("chute", k.pose3 - 0.02, 1, { duck: 0.08 }); S("vitres", k.choc3 + 0.12, 0.5, { duck: 0.3 }); petits(k.pose3 + 0.15, 12, 0.13, 0.5); petits(k.pose3 + 1.75, 7, 0.38, 0.24); S("vent", k.pose3 + 0.3, 0.26, { duck: 0.6, duree: 2.4, fade: 1.2 }); S("toux", k.pose3 + 1.15, 0.34, { duck: 0.35 });
}
