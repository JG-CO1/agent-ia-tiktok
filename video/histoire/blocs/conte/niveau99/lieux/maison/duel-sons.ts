/**
 * Version 2 : les bruitages de « quatre secondes », calés sur les instants de `duel.ts`. Chaque coup d'Elio a sa basse, puis ce qu'il casse DERRIÈRE Cendre (porte, mur, réverbères, rue).
 * Avant le grand coup : l'air aspiré, puis une demi-seconde sans rien. Après « Le mec a pas bougé » : presque plus un son, jusqu'aux deux doigts. Fichiers : scripts/longue/sons_combat.py.
 */
import type { Donnees } from "../../commun";
import { DUREES_COMBAT, srcCombat, type Joue, type NomCombat } from "../bako/duel-sons";
import { D } from "./duel";

export { DUREES_COMBAT, srcCombat };
/** Les bruitages de la version 1 se taisent pendant le combat (la pièce, elle, garde son souffle). */
export const remplace = (d: Donnees, t: number): boolean => { const k = D(d); return t > k.deb - 1.2 && t < k.fin - 0.02; };
export function sonsDuel(d: Donnees, S: Joue): void {
  const k = D(d), R = (i: number) => `rafale-${1 + ((i * 3) % 4)}` as NomCombat, petits = (t0: number, n: number, dt: number, v: number) => { for (let i = 0; i < n; i++) S(i % 2 ? "pierre-2" : "pierre-1", t0 + i * dt, v, { duck: 0.35, duree: 0.34, fade: 0.12 }); };
  const serie = (a: number, b: number, c: number, v: number, g: number) => { const n = Math.floor((b - a) * c); for (let i = 0; i <= n; i++) S(R(i + g), a + i / c, v, { duck: 0.22 }); };
  // ---------------------------------------------------------------- La table, le bond, le carton, le premier coup
  S("fuse-1", k.pousse - 0.12, 0.6, { duree: 0.4, fade: 0.08 }); S("onde", k.pousse, 0.5); S("racle", k.pousse + 0.05, 0.6, { duck: 0.25 }); S("saute", k.appel - 0.02, 0.85, { duck: 0.2 }); S("fuse-2", k.appel + 0.2, 0.6, { duree: Math.max(0.2, k.carton - k.appel - 0.24), fade: 0.04 });
  S("carton", k.carton - 0.08, 0.85, { duck: 0.22 }); S("fuse-1", k.reprise, 0.7, { duree: k.h1 - k.reprise - 0.02, fade: 0.02 });
  S("coup-geant-1", k.h1 - 0.01, 1, { duck: 0.06 }); S("onde", k.h1 + 0.04, 0.7); S("fend", k.porte - 0.02, 0.6, { duck: 0.2, duree: 0.6, fade: 0.2 }); S("pierre-1", k.porte + 0.5, 0.5);
  // ---------------------------------------------------------------- Soixante coups
  serie(k.a0, k.a1, 9.6, 0.85, 0); S("vitres", k.a0 + 0.55, 0.75, { duck: 0.25 }); S("craquelure", k.a0 + 1.1, 0.5, { duck: 0.3 });
  S("fuse-2", k.coude - 0.34, 0.6, { duree: 0.3, fade: 0.03 }); S("coup-geant-2", k.coude - 0.01, 1, { duck: 0.06 }); S("mur-geant", k.mur - 0.03, 1, { duck: 0.1 }); petits(k.mur + 0.5, 5, 0.11, 0.5);
  serie(k.b0, k.b1, 10, 0.8, 3); for (let i = 0; i < 8; i++) { S(i % 2 ? "coup-2" : "coup-1", k.lampe(i) - 0.01, 0.42 + 0.05 * i, { duck: 0.2, duree: 0.3, fade: 0.1 }); S("vitres", k.lampe(i) + 0.03, 0.3 + 0.035 * i, { duck: 0.3, duree: 0.5, fade: 0.2 }); }
  S("fuse-1", k.genou - 0.3, 0.55, { duree: 0.27, fade: 0.03 }); S("coup-geant-1", k.genou - 0.01, 0.95, { duck: 0.08 }); S("onde", k.genou + 0.03, 0.6);
  serie(k.c0, k.c1, 12, 0.85, 7); for (let i = 0; i < 6; i++) S("fuse-2", k.c0 + i * ((k.c1 - k.c0) / 6), 0.34, { duree: 0.2, fade: 0.08, duck: 0.4 });
  S("aspire", k.pied - 0.8, 0.5, { duck: 0.3, duree: 0.5, fade: 0.1 }); S("fuse-1", k.pied - 0.44, 0.7, { duree: 0.42, fade: 0.02 }); S("coup-geant-2", k.pied - 0.01, 1, { duck: 0.05 }); S("onde", k.pied + 0.03, 0.8); S("tourelle", k.rue - 0.05, 0.8, { duck: 0.16, duree: 1.5, fade: 0.6 }); petits(k.rue + 0.1, 9, 0.12, 0.5);
  // ---------------------------------------------------------------- Le plafond, tout dans un poing, plus rien
  S("coup-1", k.colle - 0.01, 0.7, { duck: 0.2 }); S("craquelure", k.colle + 0.06, 0.45); S("ciel", k.saute - 0.26 - DUREES_COMBAT.ciel, 0.72, { duck: 0.3 }); S("bille-1", k.charge + 0.35, 0.5, { duck: 0.35 }); S("bille-2", k.charge + 1.1, 0.55, { duck: 0.35 }); S("bille-3", k.charge + 1.85, 0.6, { duck: 0.35, duree: 0.75, fade: 0.05 });
  S("coup-geant-1", k.grand - 0.012, 1, { duck: 0.03 }); S("coup-geant-2", k.grand + 0.05, 0.9, { duck: 0.05 }); S("onde", k.grand + 0.08, 0.9); S("fend", k.sillon - 0.04, 1, { duck: 0.08 }); S("tremble", k.sillon + 0.3, 0.8, { duck: 0.3 }); petits(k.sillon + 0.2, 8, 0.12, 0.6);
  S("racle", k.leve - 0.1, 0.6, { duck: 0.25 }); S("vent", k.leve, 0.4, { duck: 0.5, duree: k.pose - k.leve, fade: 0.1 }); S("chute", k.pose - 0.02, 1, { duck: 0.12 }); S("vitres", k.pose + 0.02, 0.6, { duck: 0.3 }); S("tremble", k.pose + 0.1, 0.6, { duck: 0.35 }); petits(k.poussiere, 9, 0.21, 0.36); S("vent", k.poussiere, 0.22, { duck: 0.6, duree: k.deux - k.poussiere, fade: 0.8 });
  // ---------------------------------------------------------------- Il n'a pas bougé : la poussière, une tuile, une mèche
  petits(k.rueB + 0.5, 3, 0.62, 0.26); S("carton", k.nomme - 0.08, 0.5, { duck: 0.3 }); S("souffle", k.meche + 0.3, 0.3, { duck: 0.4 });
  // ---------------------------------------------------------------- Il recommence : trois coups qui se vident, et le quatrième que deux doigts arrêtent
  S("souffle", k.encore + 0.15, 0.45); S("coup-1", k.r1 - 0.01, 0.62, { duck: 0.2 }); S("onde", k.r1 + 0.03, 0.34); S("souffle", k.r2 - 0.32, 0.45); S("coup-2", k.r2 - 0.01, 0.48, { duck: 0.25 }); S("souffle", k.r3 - 0.34, 0.5); S("rafale-1", k.r3 - 0.01, 0.36, { duck: 0.3 });
  S("fuse-2", k.prend - 0.26, 0.45, { duree: 0.25, fade: 0.01 }); S("gants", k.prend - 0.01, 0.75, { duck: 0.1 }); S("souffle", k.tient + 0.1, 0.4);
}
